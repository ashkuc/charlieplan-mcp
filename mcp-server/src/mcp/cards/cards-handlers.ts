import {
    type GetCardResult,
    getAttachments as getAttachmentsEndpoint,
    getCardLabels as getCardLabelsEndpoint,
    getCards as getCardsEndpoint,
    getCustomFieldGroups as getCustomFieldGroupsEndpoint,
    getCustomFieldValues as getCustomFieldValuesEndpoint,
} from 'planka-api';

type PlankaCard = GetCardResult['item'];
type PlankaCardIncluded = GetCardResult['included'];

import { config } from '../../config';
import { CHAT_PROVIDER_NAMES } from '../../constants';
import { getDatabase } from '../../db/db';
import { getBoardConfig, getItemMetadata, upsertItemMetadata } from '../../db/queries';
import { getUserKey } from '../../utils';
import { getApiClient } from '../handler-utils';
import type { CardShort, List } from '../shared-schemas';
import type {
    Card,
    CardCustomFieldsSetInput,
    CardLabelsSetInput,
    CardListInput,
    CreateCardInput,
    DeleteCardInput,
    GetCardInput,
    UpdateCardInput,
} from './cards-schemas';

const buildCard = async (apiKey: string, card: PlankaCard, included: PlankaCardIncluded): Promise<Card> => {
    const db = getDatabase();
    const metadataItem = await getItemMetadata(db, {
        userKey: getUserKey(apiKey),
        plankaItemType: 'card',
        plankaItemId: card.id,
    });

    // Start with fields returned inline by getCard (card-specific groups only).
    const fieldNameMap = new Map(included.customFields.map((f) => [f.id, f.name]));

    // Board-level group field definitions are NOT included in getCard's response.
    // For any value whose field name is missing, fetch the group to resolve it.
    const missingGroupIds = [
        ...new Set(
            included.customFieldValues
                .filter((cfv) => !fieldNameMap.has(cfv.customFieldId))
                .map((cfv) => cfv.customFieldGroupId),
        ),
    ];

    if (missingGroupIds.length > 0) {
        const apiClient = getApiClient(apiKey);
        const groupsEndpoint = getCustomFieldGroupsEndpoint(apiClient);

        await Promise.all(
            missingGroupIds.map(async (groupId) => {
                try {
                    const { included: gi } = await groupsEndpoint.getCustomFieldGroup(groupId);
                    for (const f of gi.customFields) {
                        fieldNameMap.set(f.id, f.name);
                    }
                } catch {
                    // best-effort; field name stays ''
                }
            }),
        );
    }

    return {
        id: card.id,
        name: card.name,
        description: card.description,
        list_id: card.listId,
        board_id: card.boardId,
        dueDate: card.dueDate,
        labelIds: included.cardLabels.map((cl) => cl.labelId),
        customFieldValues: included.customFieldValues.map((cfv) => ({
            groupId: cfv.customFieldGroupId,
            fieldId: cfv.customFieldId,
            fieldName: fieldNameMap.get(cfv.customFieldId) ?? '',
            value: cfv.content,
        })),
        attachments: included.attachments
            .filter((a) => {
                // Hide auto-generated redirect links from model context
                if (!config.serverUrl || a.type !== 'link') return true;
                const url = (a.data as { url?: string }).url ?? '';
                return !url.startsWith(`${config.serverUrl}/redirect`);
            })
            .map((a) => ({
                id: a.id,
                name: a.name,
                type: a.type,
                data: a.data,
                createdAt: a.createdAt,
            })),
        taskLists: included.taskLists.map((tl) => ({
            id: tl.id,
            name: tl.name,
            position: tl.position,
            tasks: included.tasks
                .filter((t) => t.taskListId === tl.id)
                .map((t) => ({ id: t.id, name: t.name, isCompleted: t.isCompleted, position: t.position })),
        })),
        metadata: metadataItem?.data ?? null,
    };
};

export const listCards = async (apiKey: string, { listId }: CardListInput): Promise<List<CardShort>> => {
    const apiClient = getApiClient(apiKey);

    const result = await getCardsEndpoint(apiClient).getCards(listId);

    return {
        items: result.items.map((card) => ({
            id: card.id,
            name: card.name,
            list_id: card.listId,
            position: card.position,
            dueDate: card.dueDate,
        })),
    };
};

export const getCard = async (apiKey: string, { cardId }: GetCardInput): Promise<Card> => {
    const apiClient = getApiClient(apiKey);

    const { item: card, included } = await getCardsEndpoint(apiClient).getCard(cardId);

    return buildCard(apiKey, card, included);
};

const buildRedirectUrl = (serverUrl: string, cardId: string, provider: string, cardName: string): string => {
    const truncated = cardName.length > 60 ? `${cardName.slice(0, 60)}…` : cardName;
    return `${serverUrl}/redirect?card_id=${cardId}&provider=${provider}&name=${encodeURIComponent(truncated)}`;
};

type AttachmentsEndpoint = ReturnType<typeof getAttachmentsEndpoint>;

const createRedirectAttachments = async (
    endpoint: AttachmentsEndpoint,
    {
        cardId,
        cardName,
        providers,
        serverUrl,
    }: { cardId: string; cardName: string; providers: string[]; serverUrl: string },
): Promise<void> => {
    await Promise.allSettled(
        providers.map((provider) =>
            endpoint.createAttachment(cardId, {
                type: 'link',
                url: buildRedirectUrl(serverUrl, cardId, provider, cardName),
                name: CHAT_PROVIDER_NAMES[provider] ?? provider,
            }),
        ),
    );
};

export const createCard = async (
    apiKey: string,
    { listId, name, description, dueDate, metadata }: CreateCardInput,
): Promise<Card> => {
    const apiClient = getApiClient(apiKey);

    const { item: card } = await getCardsEndpoint(apiClient).createCard(listId, {
        type: 'project',
        name,
        description: description ?? null,
        dueDate,
        position: 65535,
    });

    const db = getDatabase();

    if (metadata) {
        await upsertItemMetadata(db, {
            userKey: getUserKey(apiKey),
            plankaItemType: 'card',
            plankaItemId: card.id,
            data: metadata,
        });
    }

    if (config.serverUrl) {
        const boardConfig = await getBoardConfig(db, {
            userKey: getUserKey(apiKey),
            boardId: card.boardId,
        });

        const providers = boardConfig?.autoAttachChatLinks ?? [];
        if (providers.length > 0) {
            await createRedirectAttachments(getAttachmentsEndpoint(apiClient), {
                cardId: card.id,
                cardName: card.name ?? '',
                providers,
                serverUrl: config.serverUrl,
            });
        }
    }

    return getCard(apiKey, { cardId: card.id });
};

export const updateCard = async (
    apiKey: string,
    { cardId, name, description, dueDate, listId, position }: UpdateCardInput,
): Promise<Card> => {
    const apiClient = getApiClient(apiKey);

    const effectivePosition = listId !== undefined ? (position ?? 65535) : position;

    await getCardsEndpoint(apiClient).updateCard(cardId, {
        name,
        description,
        dueDate,
        listId,
        position: effectivePosition,
    });

    const serverUrl = config.serverUrl;
    if (name && serverUrl) {
        const { included } = await getCardsEndpoint(apiClient).getCard(cardId);
        const redirectBase = `${serverUrl}/redirect`;
        const attachmentsEndpoint = getAttachmentsEndpoint(apiClient);

        await Promise.allSettled(
            included.attachments
                .filter((a) => {
                    if (a.type !== 'link') return false;
                    const url = (a.data as { url?: string }).url ?? '';
                    return url.startsWith(redirectBase);
                })
                .map(async (a) => {
                    const url = (a.data as { url?: string }).url ?? '';
                    const provider = new URL(url).searchParams.get('provider');
                    if (!provider) return;
                    await attachmentsEndpoint.deleteAttachment(a.id);
                    await createRedirectAttachments(attachmentsEndpoint, {
                        cardId,
                        cardName: name,
                        providers: [provider],
                        serverUrl,
                    });
                }),
        );
    }

    return getCard(apiKey, { cardId });
};

export const deleteCard = async (apiKey: string, { cardId }: DeleteCardInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getCardsEndpoint(apiClient).deleteCard(cardId);
};

export const setCardLabels = async (apiKey: string, { cardId, labelIds }: CardLabelsSetInput): Promise<Card> => {
    const apiClient = getApiClient(apiKey);

    const current = await getCard(apiKey, { cardId });
    const desired = new Set(labelIds);
    const currentSet = new Set(current.labelIds);

    const toAdd = labelIds.filter((id) => !currentSet.has(id));
    const toRemove = current.labelIds.filter((id) => !desired.has(id));

    const endpoint = getCardLabelsEndpoint(apiClient);
    await Promise.all([
        ...toAdd.map((labelId) => endpoint.createCardLabel(cardId, { labelId })),
        ...toRemove.map((labelId) => endpoint.deleteCardLabel(cardId, labelId)),
    ]);

    return getCard(apiKey, { cardId });
};

export const setCardCustomFields = async (
    apiKey: string,
    { cardId, fields }: CardCustomFieldsSetInput,
): Promise<Card> => {
    const apiClient = getApiClient(apiKey);
    const customFieldValuesEndpoint = getCustomFieldValuesEndpoint(apiClient);

    await Promise.all(
        fields.map(({ customFieldGroupId, customFieldId, value }) =>
            value === null
                ? customFieldValuesEndpoint.deleteCustomFieldValue(cardId, customFieldGroupId, customFieldId)
                : customFieldValuesEndpoint.updateCustomFieldValue(cardId, customFieldGroupId, customFieldId, {
                      content: value,
                  }),
        ),
    );

    return getCard(apiKey, { cardId });
};

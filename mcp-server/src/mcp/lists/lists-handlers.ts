import { getLists as getListsEndpoint } from 'planka-api';
import { getDatabase } from '../../db/db';
import { upsertItemMetadata } from '../../db/queries';
import { getUserKey } from '../../utils';
import { getApiClient } from '../handler-utils';
import type { ListShort } from '../shared-schemas';
import type { CreateListInput, DeleteListInput, UpdateListInput } from './lists-schemas';

export const createList = async (apiKey: string, { boardId, name, metadata }: CreateListInput): Promise<ListShort> => {
    const apiClient = getApiClient(apiKey);

    const { item: list } = await getListsEndpoint(apiClient).createList(boardId, {
        type: 'active',
        name,
        position: 65535,
    });

    if (metadata) {
        const db = getDatabase();
        await upsertItemMetadata(db, {
            userKey: getUserKey(apiKey),
            plankaItemType: 'list',
            plankaItemId: list.id,
            data: metadata,
        });
    }

    return {
        id: list.id,
        name: list.name ?? '',
        position: list.position ?? 0,
    };
};

export const updateList = async (apiKey: string, { listId, name, position }: UpdateListInput): Promise<ListShort> => {
    const apiClient = getApiClient(apiKey);

    const { item: list } = await getListsEndpoint(apiClient).updateList(listId, { name, position });

    return {
        id: list.id,
        name: list.name ?? '',
        position: list.position ?? 0,
    };
};

export const deleteList = async (apiKey: string, { listId }: DeleteListInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getListsEndpoint(apiClient).deleteList(listId);
};

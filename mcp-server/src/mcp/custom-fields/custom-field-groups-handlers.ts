import {
    getCustomFieldGroups as getCustomFieldGroupsEndpoint,
    getCustomFields as getCustomFieldsEndpoint,
} from 'planka-api';
import { getDatabase } from '../../db/db';
import { upsertItemMetadata } from '../../db/queries';
import { getUserKey } from '../../utils';
import { getApiClient } from '../handler-utils';
import type { CustomFieldGroupShort, CustomFieldShort } from '../shared-schemas';
import type {
    CreateCustomFieldGroupInput,
    DeleteCustomFieldGroupInput,
    UpdateCustomFieldGroupInput,
} from './custom-fields-schemas';

export const createCustomFieldGroup = async (
    apiKey: string,
    { boardId, name, fields, metadata }: CreateCustomFieldGroupInput,
): Promise<CustomFieldGroupShort> => {
    const apiClient = getApiClient(apiKey);

    const { item: group } = await getCustomFieldGroupsEndpoint(apiClient).createBoardCustomFieldGroup(boardId, {
        name,
        position: 65535,
    });

    const createdFields: CustomFieldShort[] = [];
    for (let i = 0; i < (fields ?? []).length; i++) {
        const { item: field } = await getCustomFieldsEndpoint(apiClient).createCustomFieldInGroup(group.id, {
            name: fields![i].name,
            position: (i + 1) * 65536,
            showOnFrontOfCard: fields![i].showOnCard,
        });
        createdFields.push({
            id: field.id,
            name: field.name,
            position: field.position,
            showOnCard: field.showOnFrontOfCard,
        });
    }

    if (metadata) {
        const db = getDatabase();
        await upsertItemMetadata(db, {
            userKey: getUserKey(apiKey),
            plankaItemType: 'customFieldGroup',
            plankaItemId: group.id,
            data: metadata,
        });
    }

    return {
        id: group.id,
        name: group.name ?? '',
        fields: createdFields,
    };
};

export const updateCustomFieldGroup = async (
    apiKey: string,
    { groupId, name }: UpdateCustomFieldGroupInput,
): Promise<CustomFieldGroupShort> => {
    const apiClient = getApiClient(apiKey);

    const { item: group } = await getCustomFieldGroupsEndpoint(apiClient).updateCustomFieldGroup(groupId, { name });

    return {
        id: group.id,
        name: group.name ?? '',
        fields: [],
    };
};

export const deleteCustomFieldGroup = async (
    apiKey: string,
    { groupId }: DeleteCustomFieldGroupInput,
): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getCustomFieldGroupsEndpoint(apiClient).deleteCustomFieldGroup(groupId);
};

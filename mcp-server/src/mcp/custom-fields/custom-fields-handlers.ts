import { getCustomFields as getCustomFieldsEndpoint } from 'planka-api';
import { getApiClient } from '../handler-utils';
import type { CustomFieldShort } from '../shared-schemas';
import type { CreateCustomFieldInput, DeleteCustomFieldInput, UpdateCustomFieldInput } from './custom-fields-schemas';

export const createCustomField = async (
    apiKey: string,
    { groupId, name, showOnCard }: CreateCustomFieldInput,
): Promise<CustomFieldShort> => {
    const apiClient = getApiClient(apiKey);

    const { item: field } = await getCustomFieldsEndpoint(apiClient).createCustomFieldInGroup(groupId, {
        name,
        position: 65535,
        showOnFrontOfCard: showOnCard,
    });

    return {
        id: field.id,
        name: field.name,
        position: field.position,
        showOnCard: field.showOnFrontOfCard,
    };
};

export const updateCustomField = async (
    apiKey: string,
    { fieldId, name, showOnCard }: UpdateCustomFieldInput,
): Promise<CustomFieldShort> => {
    const apiClient = getApiClient(apiKey);

    const { item: field } = await getCustomFieldsEndpoint(apiClient).updateCustomField(fieldId, {
        name,
        showOnFrontOfCard: showOnCard,
    });

    return {
        id: field.id,
        name: field.name,
        position: field.position,
        showOnCard: field.showOnFrontOfCard,
    };
};

export const deleteCustomField = async (apiKey: string, { fieldId }: DeleteCustomFieldInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getCustomFieldsEndpoint(apiClient).deleteCustomField(fieldId);
};

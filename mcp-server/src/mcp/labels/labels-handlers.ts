import { getLabels as getLabelsEndpoint } from 'planka-api';
import { getApiClient } from '../handler-utils';
import type { LabelShort, List } from '../shared-schemas';
import type { CreateLabelsInput, DeleteLabelInput, UpdateLabelInput } from './labels-schemas';

export const createLabels = async (
    apiKey: string,
    { boardId, labels }: CreateLabelsInput,
): Promise<List<LabelShort>> => {
    const apiClient = getApiClient(apiKey);

    const created: LabelShort[] = [];
    for (const { name, color } of labels) {
        const { item: label } = await getLabelsEndpoint(apiClient).createLabel(boardId, {
            name,
            color,
            position: 65535,
        });
        created.push({ id: label.id, name: label.name ?? '', color: label.color });
    }

    return { items: created };
};

export const updateLabel = async (apiKey: string, { labelId, name, color }: UpdateLabelInput): Promise<LabelShort> => {
    const apiClient = getApiClient(apiKey);

    const { item: label } = await getLabelsEndpoint(apiClient).updateLabel(labelId, { name, color });

    return {
        id: label.id,
        name: label.name ?? '',
        color: label.color,
    };
};

export const deleteLabel = async (apiKey: string, { labelId }: DeleteLabelInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getLabelsEndpoint(apiClient).deleteLabel(labelId);
};

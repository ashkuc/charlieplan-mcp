import { z } from 'zod';
import { zAttachmentShort, zTaskListFull } from '../shared-schemas';

export const zCustomFieldValue = z.object({
    groupId: z.string(),
    fieldId: z.string(),
    fieldName: z.string(),
    value: z.string(),
});
export type CustomFieldValue = z.infer<typeof zCustomFieldValue>;

export const zCard = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    list_id: z.string(),
    board_id: z.string(),
    dueDate: z.string().nullable(),
    labelIds: z.array(z.string()),
    customFieldValues: z.array(zCustomFieldValue),
    attachments: z.array(zAttachmentShort),
    taskLists: z.array(zTaskListFull),
    metadata: z.string().nullable(),
});
export type Card = z.infer<typeof zCard>;

export const zCardListInput = z.object({
    listId: z.string(),
});
export type CardListInput = z.infer<typeof zCardListInput>;

export const zGetCardInput = z.object({
    cardId: z.string(),
});
export type GetCardInput = z.infer<typeof zGetCardInput>;

export const zCreateCardInput = z.object({
    listId: z.string(),
    name: z.string(),
    description: z.string().optional(),
    dueDate: z.iso.datetime().optional(),
    metadata: z.string().optional(),
});
export type CreateCardInput = z.infer<typeof zCreateCardInput>;

export const zUpdateCardInput = z
    .object({
        cardId: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        dueDate: z.iso.datetime().nullable().optional(),
        listId: z.string().optional().describe('Move card to this list.'),
        position: z.number().optional().describe('Fractional position (e.g. 65535). Omit to place at end of list.'),
    })
    .refine(
        ({ name, description, dueDate, listId, position }) =>
            [name, description, dueDate, listId, position].some((v) => v !== undefined),
        {
            message: 'At least one field must be provided',
        },
    );
export type UpdateCardInput = z.infer<typeof zUpdateCardInput>;

export const zDeleteCardInput = z.object({
    cardId: z.string(),
});
export type DeleteCardInput = z.infer<typeof zDeleteCardInput>;

export const zCardLabelsSetInput = z.object({
    cardId: z.string(),
    labelIds: z.array(z.string()).describe('Full desired set of label IDs. Pass an empty array to remove all labels.'),
});
export type CardLabelsSetInput = z.infer<typeof zCardLabelsSetInput>;

export const zCardCustomFieldEntry = z.object({
    customFieldGroupId: z.string(),
    customFieldId: z.string(),
    value: z.string().nullable(),
});

export const zCardCustomFieldsSetInput = z.object({
    cardId: z.string(),
    fields: z.array(zCardCustomFieldEntry).min(1),
});
export type CardCustomFieldsSetInput = z.infer<typeof zCardCustomFieldsSetInput>;

export const zCustomFieldFilter = z
    .object({
        fieldId: z.string(),
        as: z.enum(['string', 'number', 'date']),
        op: z.enum(['eq', 'contains', 'gt', 'lt', 'gte', 'lte', 'between']),
        value: z.string(),
        valueTo: z.string().optional(),
    })
    .refine(({ op, valueTo }) => op !== 'between' || valueTo !== undefined, {
        message: 'valueTo is required for between operator',
    });
export type CustomFieldFilter = z.infer<typeof zCustomFieldFilter>;

export const zCardSearchInput = z
    .object({
        boardId: z.string(),
        query: z.string().optional(),
        dueDateFrom: z.iso.datetime().optional(),
        dueDateTo: z.iso.datetime().optional(),
        customFieldFilters: z.array(zCustomFieldFilter).optional(),
        offset: z.number().int().nonnegative().optional(),
    })
    .refine(
        ({ query, dueDateFrom, dueDateTo, customFieldFilters }) =>
            query !== undefined ||
            dueDateFrom !== undefined ||
            dueDateTo !== undefined ||
            (customFieldFilters && customFieldFilters.length > 0),
        { message: 'At least one filter must be provided' },
    );
export type CardSearchInput = z.infer<typeof zCardSearchInput>;

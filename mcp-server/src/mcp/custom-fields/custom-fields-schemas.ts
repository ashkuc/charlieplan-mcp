import { z } from 'zod';

export const zCustomFieldDef = z.object({
    name: z.string(),
    showOnCard: z.boolean().optional(),
});

export const zCreateCustomFieldGroupInput = z.object({
    boardId: z.string(),
    name: z.string(),
    fields: z.array(zCustomFieldDef).optional().describe('Fields to create immediately inside this group, in order.'),
    metadata: z.string().optional(),
});
export type CreateCustomFieldGroupInput = z.infer<typeof zCreateCustomFieldGroupInput>;

export const zUpdateCustomFieldGroupInput = z.object({
    groupId: z.string(),
    name: z.string(),
});
export type UpdateCustomFieldGroupInput = z.infer<typeof zUpdateCustomFieldGroupInput>;

export const zDeleteCustomFieldGroupInput = z.object({
    groupId: z.string(),
});
export type DeleteCustomFieldGroupInput = z.infer<typeof zDeleteCustomFieldGroupInput>;

export const zCreateCustomFieldInput = z.object({
    groupId: z.string(),
    name: z.string(),
    showOnCard: z.boolean().optional(),
});
export type CreateCustomFieldInput = z.infer<typeof zCreateCustomFieldInput>;

export const zUpdateCustomFieldInput = z
    .object({
        fieldId: z.string(),
        name: z.string().optional(),
        showOnCard: z.boolean().optional(),
    })
    .refine(({ name, showOnCard }) => name !== undefined || showOnCard !== undefined, {
        message: 'At least one of name or showOnCard must be provided',
    });
export type UpdateCustomFieldInput = z.infer<typeof zUpdateCustomFieldInput>;

export const zDeleteCustomFieldInput = z.object({
    fieldId: z.string(),
});
export type DeleteCustomFieldInput = z.infer<typeof zDeleteCustomFieldInput>;

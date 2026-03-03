import { z } from 'zod';

export const zCreateListInput = z.object({
    boardId: z.string(),
    name: z.string().min(1, 'List name must not be empty'),
    metadata: z.string().optional(),
});
export type CreateListInput = z.infer<typeof zCreateListInput>;

export const zUpdateListInput = z
    .object({
        listId: z.string(),
        name: z.string().optional(),
        position: z
            .number()
            .optional()
            .describe('Numeric position. Insert between two lists by using the average of their positions.'),
    })
    .refine(({ name, position }) => name !== undefined || position !== undefined, {
        message: 'At least one of name or position must be provided',
    });
export type UpdateListInput = z.infer<typeof zUpdateListInput>;

export const zDeleteListInput = z.object({
    listId: z.string(),
});
export type DeleteListInput = z.infer<typeof zDeleteListInput>;

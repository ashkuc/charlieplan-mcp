import { z } from 'zod';
import { zBoardShort, zCustomFieldGroupShort, zLabelShort, zListShort } from '../shared-schemas';

export const zBoardConfigData = z.object({
    autoAttachChatLinks: z.array(z.enum(['claude', 'chatgpt'])).optional(),
});
export type BoardConfigData = z.infer<typeof zBoardConfigData>;

export const zBoard = zBoardShort.extend({
    lists: z.array(zListShort),
    labels: z.array(zLabelShort),
    customFieldGroups: z.array(zCustomFieldGroupShort),
    metadata: z.string().nullable(),
    config: zBoardConfigData,
});
export type Board = z.infer<typeof zBoard>;

export const zGetBoardInput = z.object({
    boardId: z.string(),
});
export type GetBoardInput = z.infer<typeof zGetBoardInput>;

export const zCreateBoardInput = z.object({
    projectId: z.string(),
    name: z.string(),
    config: zBoardConfigData.optional(),
    lists: z
        .array(z.string().min(1))
        .optional()
        .describe('List names to create on the board in order, from left to right.'),
    metadata: z.string().optional(),
});
export type CreateBoardInput = z.infer<typeof zCreateBoardInput>;

export const zUpdateBoardInput = z
    .object({
        boardId: z.string(),
        name: z.string().optional(),
        config: zBoardConfigData.optional(),
    })
    .refine(({ name, config }) => name !== undefined || config !== undefined, {
        message: 'At least one of name or config must be provided',
    });
export type UpdateBoardInput = z.infer<typeof zUpdateBoardInput>;

export const zDeleteBoardInput = z.object({
    boardId: z.string(),
});
export type DeleteBoardInput = z.infer<typeof zDeleteBoardInput>;

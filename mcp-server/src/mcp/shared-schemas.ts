import { z } from 'zod';

export const zList = <T extends z.ZodTypeAny>(schema: T) => z.object({ items: z.array(schema) });
export type List<T> = { items: T[] };

export const zProjectShort = z.object({
    id: z.string(),
    name: z.string(),
});
export type ProjectShort = z.infer<typeof zProjectShort>;

export const zBoardShort = z.object({
    id: z.string(),
    name: z.string(),
});
export type BoardShort = z.infer<typeof zBoardShort>;

export const zListShort = z.object({
    id: z.string(),
    name: z.string(),
    position: z.number(),
});
export type ListShort = z.infer<typeof zListShort>;

export const zLabelShort = z.object({
    id: z.string(),
    name: z.string(),
    color: z.string(),
});
export type LabelShort = z.infer<typeof zLabelShort>;

export const zCustomFieldShort = z.object({
    id: z.string(),
    name: z.string(),
    position: z.number(),
    showOnCard: z.boolean(),
});
export type CustomFieldShort = z.infer<typeof zCustomFieldShort>;

export const zCustomFieldGroupShort = z.object({
    id: z.string(),
    name: z.string(),
    fields: z.array(zCustomFieldShort),
});
export type CustomFieldGroupShort = z.infer<typeof zCustomFieldGroupShort>;

export const zCardShort = z.object({
    id: z.string(),
    name: z.string(),
    list_id: z.string(),
    position: z.number().nullable(),
    dueDate: z.string().nullable(),
});
export type CardShort = z.infer<typeof zCardShort>;

export const zCardSearchResult = z.object({
    id: z.string(),
    name: z.string(),
    list_id: z.string(),
    list_name: z.string(),
    board_id: z.string(),
    board_name: z.string(),
    dueDate: z.string().nullable(),
});
export type CardSearchResult = z.infer<typeof zCardSearchResult>;

export const zCardSearchResponse = z.object({
    items: z.array(zCardSearchResult),
    total: z.number(),
    warnings: z.array(z.string()),
});
export type CardSearchResponse = z.infer<typeof zCardSearchResponse>;

export const zAttachmentShort = z.object({
    id: z.string(),
    name: z.string(),
    type: z.enum(['file', 'link']),
    data: z.record(z.string(), z.unknown()),
    createdAt: z.string().nullable(),
});
export type AttachmentShort = z.infer<typeof zAttachmentShort>;

export const zTaskShort = z.object({
    id: z.string(),
    name: z.string(),
    isCompleted: z.boolean(),
    position: z.number(),
});
export type TaskShort = z.infer<typeof zTaskShort>;

export const zTaskListFull = z.object({
    id: z.string(),
    name: z.string(),
    position: z.number(),
    tasks: z.array(zTaskShort),
});
export type TaskListFull = z.infer<typeof zTaskListFull>;

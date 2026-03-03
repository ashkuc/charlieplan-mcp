import { z } from 'zod';

export const zPlankaItemType = z.enum(['project', 'board', 'list', 'card', 'customFieldGroup']);

export const zMetadataRequest = z.object({
    itemType: zPlankaItemType,
    itemId: z.string(),
    data: z.string(),
});
export type MetadataRequest = z.infer<typeof zMetadataRequest>;

export const zMetadataResponse = z.object({
    itemType: zPlankaItemType,
    itemId: z.string(),
    data: z.string(),
});
export type MetadataResponse = z.infer<typeof zMetadataResponse>;

import { z } from 'zod';
import { zBoardShort, zProjectShort } from '../shared-schemas';

export const zProject = zProjectShort.extend({
    boards: z.array(zBoardShort),
    metadata: z.string().nullable(),
});
export type Project = z.infer<typeof zProject>;

export const zProjectListResponse = z.object({
    items: z.array(zProject),
    total: z.number(),
});
export type ProjectListResponse = z.infer<typeof zProjectListResponse>;

export const zListProjectsInput = z.object({
    projectId: z.string().optional().describe('If provided, returns only this project.'),
    search: z.string().optional().describe('Case-insensitive substring match on project name.'),
    offset: z.number().int().nonnegative().optional().default(0),
    limit: z.number().int().positive().max(50).optional().default(20),
});
export type ListProjectsInput = z.infer<typeof zListProjectsInput>;

export const zCreateProjectInput = z.object({
    name: z.string().min(1).max(128),
    type: z.enum(['public', 'private']).optional().default('private'),
    description: z.string().max(1024).optional(),
    metadata: z.string().optional(),
});
export type CreateProjectInput = z.infer<typeof zCreateProjectInput>;

import { z } from 'zod';

export const zCreateTaskListInput = z.object({
    cardId: z.string(),
    name: z.string().min(1),
    position: z.number().optional().describe('Numeric position. Defaults to end of list.'),
    tasks: z
        .array(z.string().min(1))
        .optional()
        .describe('Task names to create immediately inside this list, in order.'),
});
export type CreateTaskListInput = z.infer<typeof zCreateTaskListInput>;

export const zUpdateTaskListInput = z
    .object({
        taskListId: z.string(),
        name: z.string().optional(),
        position: z
            .number()
            .optional()
            .describe('Numeric position. Insert between two task lists by using the average of their positions.'),
    })
    .refine(({ name, position }) => name !== undefined || position !== undefined, {
        message: 'At least one of name or position must be provided',
    });
export type UpdateTaskListInput = z.infer<typeof zUpdateTaskListInput>;

export const zDeleteTaskListInput = z.object({
    taskListId: z.string(),
});
export type DeleteTaskListInput = z.infer<typeof zDeleteTaskListInput>;

export const zCreateTaskInput = z.object({
    taskListId: z.string(),
    name: z.string().min(1),
    position: z.number().optional().describe('Numeric position. Defaults to end of list.'),
    isCompleted: z.boolean().optional(),
});
export type CreateTaskInput = z.infer<typeof zCreateTaskInput>;

export const zUpdateTaskInput = z
    .object({
        taskId: z.string(),
        name: z.string().optional(),
        isCompleted: z.boolean().optional(),
        position: z.number().optional().describe('Numeric position within the task list.'),
        taskListId: z.string().optional().describe('Move task to a different task list.'),
    })
    .refine(
        ({ name, isCompleted, position, taskListId }) =>
            name !== undefined || isCompleted !== undefined || position !== undefined || taskListId !== undefined,
        { message: 'At least one field must be provided' },
    );
export type UpdateTaskInput = z.infer<typeof zUpdateTaskInput>;

export const zDeleteTaskInput = z.object({
    taskId: z.string(),
});
export type DeleteTaskInput = z.infer<typeof zDeleteTaskInput>;

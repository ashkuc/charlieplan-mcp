import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('task lists and tasks', () => {
    let taskListId: string;
    let taskId: string;

    test('task_list_create — with initial tasks', async ({ mcpClient, testCard }) => {
        const result = await mcpClient.callTool({
            name: 'task_list_create',
            arguments: {
                cardId: testCard.id,
                name: 'Checklist',
                tasks: ['Step one', 'Step two'],
            },
        });

        expect(result.isError).toBeFalsy();
        const taskList = result.structuredContent as {
            id: string;
            name: string;
            tasks: { id: string; name: string; isCompleted: boolean }[];
        };
        expect(taskList.id).toBeTruthy();
        expect(taskList.name).toBe('Checklist');
        expect(taskList.tasks).toHaveLength(2);
        expect(taskList.tasks.map((t) => t.name)).toEqual(['Step one', 'Step two']);
        expect(taskList.tasks[0].isCompleted).toBe(false);

        taskListId = taskList.id;
    });

    test('task_list visible on card_get', async ({ mcpClient, testCard }) => {
        const result = await mcpClient.callTool({
            name: 'card_get',
            arguments: { cardId: testCard.id },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as {
            taskLists: { id: string; name: string; tasks: { id: string }[] }[];
        };
        const taskList = card.taskLists.find((tl) => tl.id === taskListId);
        expect(taskList).toBeTruthy();
        expect(taskList?.tasks).toHaveLength(2);
    });

    test('task_list_update — rename', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'task_list_update',
            arguments: { taskListId, name: 'Renamed Checklist' },
        });

        expect(result.isError).toBeFalsy();
        const taskList = result.structuredContent as { id: string; name: string };
        expect(taskList.id).toBe(taskListId);
        expect(taskList.name).toBe('Renamed Checklist');
    });

    test('task_create', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'task_create',
            arguments: { taskListId, name: 'Step three' },
        });

        expect(result.isError).toBeFalsy();
        const task = result.structuredContent as { id: string; name: string; isCompleted: boolean };
        expect(task.id).toBeTruthy();
        expect(task.name).toBe('Step three');
        expect(task.isCompleted).toBe(false);

        taskId = task.id;
    });

    test('task_update — complete and rename', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'task_update',
            arguments: { taskId, name: 'Step three (done)', isCompleted: true },
        });

        expect(result.isError).toBeFalsy();
        const task = result.structuredContent as { id: string; name: string; isCompleted: boolean };
        expect(task.id).toBe(taskId);
        expect(task.name).toBe('Step three (done)');
        expect(task.isCompleted).toBe(true);
    });

    test('task_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'task_delete',
            arguments: { taskId },
        });

        expect(result.isError).toBeFalsy();
    });

    test('task_list_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'task_list_delete',
            arguments: { taskListId },
        });

        expect(result.isError).toBeFalsy();
    });
});

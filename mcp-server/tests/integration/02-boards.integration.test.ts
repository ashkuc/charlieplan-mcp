import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('boards', () => {
    let boardId: string;

    test('board_create', async ({ mcpClient, testProject }) => {
        const result = await mcpClient.callTool({
            name: 'board_create',
            arguments: { projectId: testProject.id, name: 'Test Board', lists: ['To Do', 'In Progress', 'Done'] },
        });

        expect(result.isError).toBeFalsy();
        const board = result.structuredContent as { id: string; name: string; lists: { id: string; name: string }[] };
        expect(board.id).toBeTruthy();
        expect(board.name).toBe('Test Board');
        expect(board.lists).toHaveLength(3);
        expect(board.lists.map((l) => l.name)).toEqual(['To Do', 'In Progress', 'Done']);

        boardId = board.id;
    });

    test('board_get — visible in project_list', async ({ mcpClient, testProject }) => {
        const result = await mcpClient.callTool({
            name: 'project_list',
            arguments: { projectId: testProject.id },
        });

        expect(result.isError).toBeFalsy();
        const response = result.structuredContent as { items: { id: string; boards: { id: string }[] }[] };
        const project = response.items.find((p) => p.id === testProject.id);
        const board = project?.boards.find((b) => b.id === boardId);
        expect(board).toBeTruthy();
    });

    test('board_update — rename', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'board_update',
            arguments: { boardId, name: 'Renamed Board' },
        });

        expect(result.isError).toBeFalsy();
        const board = result.structuredContent as { id: string; name: string };
        expect(board.id).toBe(boardId);
        expect(board.name).toBe('Renamed Board');
    });

    test('board_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'board_delete',
            arguments: { boardId },
        });

        expect(result.isError).toBeFalsy();
    });
});

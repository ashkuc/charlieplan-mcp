import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('lists', () => {
    let listId: string;

    test('list_create', async ({ mcpClient, testBoard }) => {
        const result = await mcpClient.callTool({
            name: 'list_create',
            arguments: { boardId: testBoard.id, name: 'To Do' },
        });

        expect(result.isError).toBeFalsy();
        const list = result.structuredContent as { id: string; name: string; position: number };
        expect(list.id).toBeTruthy();
        expect(list.name).toBe('To Do');
        expect(typeof list.position).toBe('number');

        listId = list.id;
    });

    test('list_get — visible in board_get', async ({ mcpClient, testBoard }) => {
        const result = await mcpClient.callTool({
            name: 'board_get',
            arguments: { boardId: testBoard.id },
        });

        expect(result.isError).toBeFalsy();
        const board = result.structuredContent as { lists: { id: string; name: string }[] };
        const list = board.lists.find((l) => l.id === listId);
        expect(list).toBeTruthy();
        expect(list?.name).toBe('To Do');
    });

    test('list_update — rename', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'list_update',
            arguments: { listId, name: 'Renamed List' },
        });

        expect(result.isError).toBeFalsy();
        const list = result.structuredContent as { id: string; name: string };
        expect(list.id).toBe(listId);
        expect(list.name).toBe('Renamed List');
    });

    test('list_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'list_delete',
            arguments: { listId },
        });

        expect(result.isError).toBeFalsy();
    });
});

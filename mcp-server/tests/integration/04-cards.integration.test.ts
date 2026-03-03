import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('cards', () => {
    let cardId: string;

    test('card_create', async ({ mcpClient, testList }) => {
        const result = await mcpClient.callTool({
            name: 'card_create',
            arguments: { listId: testList.id, name: 'Test Card', description: 'A test card' },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as {
            id: string;
            name: string;
            description: string;
            list_id: string;
        };
        expect(card.id).toBeTruthy();
        expect(card.name).toBe('Test Card');
        expect(card.description).toBe('A test card');
        expect(card.list_id).toBe(testList.id);

        cardId = card.id;
    });

    test('card_list — card appears in list', async ({ mcpClient, testList }) => {
        const result = await mcpClient.callTool({
            name: 'card_list',
            arguments: { listId: testList.id },
        });

        expect(result.isError).toBeFalsy();
        const response = result.structuredContent as { items: { id: string }[] };
        expect(response.items.find((c) => c.id === cardId)).toBeTruthy();
    });

    test('card_get', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'card_get',
            arguments: { cardId },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as { id: string; name: string; description: string };
        expect(card.id).toBe(cardId);
        expect(card.name).toBe('Test Card');
        expect(card.description).toBe('A test card');
    });

    test('card_update — rename and set due date', async ({ mcpClient }) => {
        const dueDate = '2025-12-31T23:59:59.000Z';
        const result = await mcpClient.callTool({
            name: 'card_update',
            arguments: { cardId, name: 'Renamed Card', dueDate },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as { id: string; name: string; dueDate: string | null };
        expect(card.id).toBe(cardId);
        expect(card.name).toBe('Renamed Card');
        expect(card.dueDate).toBeTruthy();
    });

    test('card_move — move to another list', async ({ mcpClient, testBoard }) => {
        const listResult = await mcpClient.callTool({
            name: 'list_create',
            arguments: { boardId: testBoard.id, name: 'In Progress' },
        });
        const secondList = listResult.structuredContent as { id: string };

        const result = await mcpClient.callTool({
            name: 'card_update',
            arguments: { cardId, listId: secondList.id },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as { id: string; list_id: string };
        expect(card.list_id).toBe(secondList.id);
    });

    test('card_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'card_delete',
            arguments: { cardId },
        });

        expect(result.isError).toBeFalsy();
    });
});

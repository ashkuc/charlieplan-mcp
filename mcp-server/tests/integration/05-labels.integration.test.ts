import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('labels', () => {
    let labelId: string;

    test('labels_create', async ({ mcpClient, testBoard }) => {
        const result = await mcpClient.callTool({
            name: 'labels_create',
            arguments: {
                boardId: testBoard.id,
                labels: [{ name: 'Bug', color: 'red-burgundy' }],
            },
        });

        expect(result.isError).toBeFalsy();
        const response = result.structuredContent as { items: { id: string; name: string; color: string }[] };
        expect(response.items).toHaveLength(1);
        expect(response.items[0].name).toBe('Bug');
        expect(response.items[0].color).toBe('red-burgundy');

        labelId = response.items[0].id;
    });

    test('labels_create — multiple at once', async ({ mcpClient, testBoard }) => {
        const result = await mcpClient.callTool({
            name: 'labels_create',
            arguments: {
                boardId: testBoard.id,
                labels: [
                    { name: 'Feature', color: 'morning-sky' },
                    { name: 'Urgent', color: 'autumn-leafs' },
                ],
            },
        });

        expect(result.isError).toBeFalsy();
        const response = result.structuredContent as { items: { id: string; name: string }[] };
        expect(response.items).toHaveLength(2);
        expect(response.items.map((l) => l.name)).toEqual(['Feature', 'Urgent']);
    });

    test('label_update — rename and recolor', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'label_update',
            arguments: { labelId, name: 'Critical Bug', color: 'pirate-gold' },
        });

        expect(result.isError).toBeFalsy();
        const label = result.structuredContent as { id: string; name: string; color: string };
        expect(label.id).toBe(labelId);
        expect(label.name).toBe('Critical Bug');
        expect(label.color).toBe('pirate-gold');
    });

    test('card_labels_set — assign label to card', async ({ mcpClient, testCard }) => {
        const result = await mcpClient.callTool({
            name: 'card_labels_set',
            arguments: { cardId: testCard.id, labelIds: [labelId] },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as { id: string; labelIds: string[] };
        expect(card.labelIds).toContain(labelId);
    });

    test('card_labels_set — remove all labels', async ({ mcpClient, testCard }) => {
        const result = await mcpClient.callTool({
            name: 'card_labels_set',
            arguments: { cardId: testCard.id, labelIds: [] },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as { id: string; labelIds: string[] };
        expect(card.labelIds).toHaveLength(0);
    });

    test('label_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'label_delete',
            arguments: { labelId },
        });

        expect(result.isError).toBeFalsy();
    });
});

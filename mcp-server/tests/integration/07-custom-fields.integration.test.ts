import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('custom field groups and fields', () => {
    let groupId: string;
    let fieldId: string;

    test('custom_field_group_create — with initial fields', async ({ mcpClient, testBoard }) => {
        const result = await mcpClient.callTool({
            name: 'custom_field_group_create',
            arguments: {
                boardId: testBoard.id,
                name: 'Sprint Info',
                fields: [{ name: 'Story Points' }, { name: 'Epic', showOnCard: true }],
            },
        });

        expect(result.isError).toBeFalsy();
        const group = result.structuredContent as {
            id: string;
            name: string;
            fields: { id: string; name: string; showOnCard: boolean }[];
        };
        expect(group.id).toBeTruthy();
        expect(group.name).toBe('Sprint Info');
        expect(group.fields).toHaveLength(2);
        expect(group.fields.map((f) => f.name)).toEqual(['Story Points', 'Epic']);
        expect(group.fields[1].showOnCard).toBe(true);

        groupId = group.id;
        fieldId = group.fields[0].id;
    });

    test('custom_field_group_update — rename', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'custom_field_group_update',
            arguments: { groupId, name: 'Renamed Group' },
        });

        expect(result.isError).toBeFalsy();
        const group = result.structuredContent as { id: string; name: string };
        expect(group.id).toBe(groupId);
        expect(group.name).toBe('Renamed Group');
    });

    test('custom_field_create', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'custom_field_create',
            arguments: { groupId, name: 'Owner', showOnCard: false },
        });

        expect(result.isError).toBeFalsy();
        const field = result.structuredContent as { id: string; name: string; showOnCard: boolean };
        expect(field.id).toBeTruthy();
        expect(field.name).toBe('Owner');
        expect(field.showOnCard).toBe(false);
    });

    test('custom_field_update — rename and show on card', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'custom_field_update',
            arguments: { fieldId, name: 'Points', showOnCard: true },
        });

        expect(result.isError).toBeFalsy();
        const field = result.structuredContent as { id: string; name: string; showOnCard: boolean };
        expect(field.id).toBe(fieldId);
        expect(field.name).toBe('Points');
        expect(field.showOnCard).toBe(true);
    });

    // Known bug: DELETE /custom-field-value (singular) returns 404 — swagger path typo in planka-swagger.json
    test.skip('card_custom_fields_set — set and clear value', async ({ mcpClient, testCard }) => {
        const setResult = await mcpClient.callTool({
            name: 'card_custom_fields_set',
            arguments: {
                cardId: testCard.id,
                fields: [{ customFieldGroupId: groupId, customFieldId: fieldId, value: '8' }],
            },
        });

        expect(setResult.isError).toBeFalsy();
        const card = setResult.structuredContent as {
            customFieldValues: { groupId: string; fieldId: string; value: string }[];
        };
        const cfv = card.customFieldValues.find((v) => v.fieldId === fieldId);
        expect(cfv?.value).toBe('8');

        // Clear the value
        const clearResult = await mcpClient.callTool({
            name: 'card_custom_fields_set',
            arguments: {
                cardId: testCard.id,
                fields: [{ customFieldGroupId: groupId, customFieldId: fieldId, value: null }],
            },
        });

        expect(clearResult.isError).toBeFalsy();
        const clearedCard = clearResult.structuredContent as {
            customFieldValues: { fieldId: string }[];
        };
        expect(clearedCard.customFieldValues.find((v) => v.fieldId === fieldId)).toBeUndefined();
    });

    test('custom_field_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'custom_field_delete',
            arguments: { fieldId },
        });

        expect(result.isError).toBeFalsy();
    });

    test('custom_field_group_delete', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'custom_field_group_delete',
            arguments: { groupId },
        });

        expect(result.isError).toBeFalsy();
    });
});

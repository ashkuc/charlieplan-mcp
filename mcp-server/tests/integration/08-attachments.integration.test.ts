import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('attachments', () => {
    let linkAttachmentId: string;
    let fileAttachmentId: string;

    test('attachment_link — add link', async ({ mcpClient, testCard }) => {
        const result = await mcpClient.callTool({
            name: 'attachment_link',
            arguments: { cardId: testCard.id, url: 'https://example.com', name: 'Example' },
        });

        expect(result.isError).toBeFalsy();
        const attachment = result.structuredContent as { id: string; name: string; type: string };
        expect(attachment.id).toBeTruthy();
        expect(attachment.name).toBe('Example');
        expect(attachment.type).toBe('link');

        linkAttachmentId = attachment.id;
    });

    test('attachment_link — visible on card_get', async ({ mcpClient, testCard }) => {
        const result = await mcpClient.callTool({
            name: 'card_get',
            arguments: { cardId: testCard.id },
        });

        expect(result.isError).toBeFalsy();
        const card = result.structuredContent as { attachments: { id: string }[] };
        expect(card.attachments.find((a) => a.id === linkAttachmentId)).toBeTruthy();
    });

    test('attachment_rename', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'attachment_rename',
            arguments: { attachmentId: linkAttachmentId, name: 'Renamed Link' },
        });

        expect(result.isError).toBeFalsy();
        const attachment = result.structuredContent as { id: string; name: string };
        expect(attachment.id).toBe(linkAttachmentId);
        expect(attachment.name).toBe('Renamed Link');
    });

    test('attachment_upload — upload file', async ({ mcpClient, testCard }) => {
        const content = Buffer.from('hello world').toString('base64');
        const result = await mcpClient.callTool({
            name: 'attachment_upload',
            arguments: { cardId: testCard.id, name: 'hello.txt', mimeType: 'text/plain', base64: content },
        });

        expect(result.isError).toBeFalsy();
        const attachment = result.structuredContent as { id: string; name: string; type: string };
        expect(attachment.id).toBeTruthy();
        expect(attachment.name).toBe('hello.txt');
        expect(attachment.type).toBe('file');

        fileAttachmentId = attachment.id;
    });

    test('attachment_delete — link', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'attachment_delete',
            arguments: { attachmentId: linkAttachmentId },
        });

        expect(result.isError).toBeFalsy();
    });

    test('attachment_delete — file', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'attachment_delete',
            arguments: { attachmentId: fileAttachmentId },
        });

        expect(result.isError).toBeFalsy();
    });
});

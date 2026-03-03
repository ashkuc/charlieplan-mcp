import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zAttachmentShort } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import { createAttachmentFile, createAttachmentLink, deleteAttachment, updateAttachment } from './attachments-handlers';
import {
    zCreateAttachmentFileInput,
    zCreateAttachmentLinkInput,
    zDeleteAttachmentInput,
    zUpdateAttachmentInput,
} from './attachments-schemas';

export const addAttachmentTools = (server: McpServer) => {
    server.registerTool(
        'attachment_upload',
        {
            description: 'Upload a file as attachment to a card. Pass base64-encoded file content.',
            inputSchema: zCreateAttachmentFileInput,
            outputSchema: zAttachmentShort,
        },
        async ({ cardId, name, mimeType, base64 }, extra) =>
            toolCall(extra, (token) => createAttachmentFile(token, { cardId, name, mimeType, base64 })),
    );

    server.registerTool(
        'attachment_link',
        {
            description: 'Add a link attachment to a card',
            inputSchema: zCreateAttachmentLinkInput,
            outputSchema: zAttachmentShort,
        },
        async ({ cardId, url, name }, extra) =>
            toolCall(extra, (token) => createAttachmentLink(token, { cardId, url, name })),
    );

    server.registerTool(
        'attachment_rename',
        {
            description: 'Rename an attachment',
            inputSchema: zUpdateAttachmentInput,
            outputSchema: zAttachmentShort,
        },
        async ({ attachmentId, name }, extra) =>
            toolCall(extra, (token) => updateAttachment(token, { attachmentId, name })),
    );

    server.registerTool(
        'attachment_delete',
        {
            description: 'Delete an attachment from a card',
            inputSchema: zDeleteAttachmentInput,
            annotations: { destructiveHint: true },
        },
        async ({ attachmentId }, extra) => toolCall(extra, (token) => deleteAttachment(token, { attachmentId })),
    );
};

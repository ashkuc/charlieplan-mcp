import { z } from 'zod';

export const zCreateAttachmentFileInput = z.object({
    cardId: z.string(),
    name: z.string().describe('File name with extension, e.g. "document.pdf"'),
    mimeType: z.string().describe('MIME type, e.g. "application/pdf" or "text/plain"'),
    base64: z.string().describe('Base64-encoded file content'),
});
export type CreateAttachmentFileInput = z.infer<typeof zCreateAttachmentFileInput>;

export const zCreateAttachmentLinkInput = z.object({
    cardId: z.string(),
    url: z.url(),
    name: z.string(),
});
export type CreateAttachmentLinkInput = z.infer<typeof zCreateAttachmentLinkInput>;

export const zUpdateAttachmentInput = z.object({
    attachmentId: z.string(),
    name: z.string(),
});
export type UpdateAttachmentInput = z.infer<typeof zUpdateAttachmentInput>;

export const zDeleteAttachmentInput = z.object({
    attachmentId: z.string(),
});
export type DeleteAttachmentInput = z.infer<typeof zDeleteAttachmentInput>;

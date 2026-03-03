import { getAttachments as getAttachmentsEndpoint } from 'planka-api';
import { getApiClient } from '../handler-utils';
import type { AttachmentShort } from '../shared-schemas';
import type {
    CreateAttachmentFileInput,
    CreateAttachmentLinkInput,
    DeleteAttachmentInput,
    UpdateAttachmentInput,
} from './attachments-schemas';

export const createAttachmentFile = async (
    apiKey: string,
    { cardId, name, mimeType, base64 }: CreateAttachmentFileInput,
): Promise<AttachmentShort> => {
    const apiClient = getApiClient(apiKey);

    // Use File (not Blob) so the multipart Content-Disposition includes `filename`.
    // Without a filename, Planka rejects the upload with 500.
    const file = new File([Buffer.from(base64, 'base64')], name, { type: mimeType });

    const { item } = await getAttachmentsEndpoint(apiClient).createAttachment(cardId, {
        type: 'file',
        file,
        name,
    });

    return {
        id: item.id,
        name: item.name,
        type: item.type,
        data: item.data,
        createdAt: item.createdAt,
    };
};

export const createAttachmentLink = async (
    apiKey: string,
    { cardId, url, name }: CreateAttachmentLinkInput,
): Promise<AttachmentShort> => {
    const apiClient = getApiClient(apiKey);

    const { item } = await getAttachmentsEndpoint(apiClient).createAttachment(cardId, {
        type: 'link',
        url,
        name,
    });

    return {
        id: item.id,
        name: item.name,
        type: item.type,
        data: item.data,
        createdAt: item.createdAt,
    };
};

export const updateAttachment = async (
    apiKey: string,
    { attachmentId, name }: UpdateAttachmentInput,
): Promise<AttachmentShort> => {
    const apiClient = getApiClient(apiKey);

    const { item } = await getAttachmentsEndpoint(apiClient).updateAttachment(attachmentId, { name });

    return {
        id: item.id,
        name: item.name,
        type: item.type,
        data: item.data,
        createdAt: item.createdAt,
    };
};

export const deleteAttachment = async (apiKey: string, { attachmentId }: DeleteAttachmentInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getAttachmentsEndpoint(apiClient).deleteAttachment(attachmentId);
};

import { getDatabase } from '../../db/db';
import { upsertItemMetadata } from '../../db/queries';
import { getUserKey } from '../../utils';

import type { MetadataRequest, MetadataResponse } from './metadata-schemas';

// Note: we intentionally skip existence validation against Planka here.
// Planka's project/list endpoints may return 403 for board-level users even when
// they legitimately own those items. Metadata is stored in our own DB, so an
// orphaned record on a bad ID is harmless.
export const updateItemMetadata = async (
    apiKey: string,
    metadataRequest: MetadataRequest,
): Promise<MetadataResponse> => {
    const db = getDatabase();

    await upsertItemMetadata(db, {
        userKey: getUserKey(apiKey),
        plankaItemType: metadataRequest.itemType,
        plankaItemId: metadataRequest.itemId,
        data: metadataRequest.data,
    });

    return {
        itemType: metadataRequest.itemType,
        itemId: metadataRequest.itemId,
        data: metadataRequest.data,
    };
};

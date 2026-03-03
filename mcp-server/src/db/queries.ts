import type { Db } from './db';
import { type BoardConfigData, boardConfigs as boardConfigsTable, itemsMetadata as itemsMetadataTable } from './schema';

type GetItemMetadataArgs = {
    userKey: string;
    plankaItemType: string;
    plankaItemId: string;
};

export const getItemMetadata = async (db: Db, { userKey, plankaItemType, plankaItemId }: GetItemMetadataArgs) => {
    const result = await db.query.itemsMetadata.findFirst({
        where: (itemsMetadata, { eq, and }) =>
            and(
                eq(itemsMetadata.userKey, userKey),
                eq(itemsMetadata.plankaItemType, plankaItemType),
                eq(itemsMetadata.plankaItemId, plankaItemId),
            ),
    });

    return result;
};

type UpsertItemMetadataArgs = {
    userKey: string;
    plankaItemType: string;
    plankaItemId: string;
    data: string;
};

export const upsertItemMetadata = async (
    db: Db,
    { userKey, plankaItemType, plankaItemId, data }: UpsertItemMetadataArgs,
) => {
    await db
        .insert(itemsMetadataTable)
        .values({
            userKey,
            plankaItemType,
            plankaItemId,
            data,
        })
        .onConflictDoUpdate({
            target: [itemsMetadataTable.userKey, itemsMetadataTable.plankaItemType, itemsMetadataTable.plankaItemId],
            set: {
                data,
                updatedAt: new Date(),
            },
        });
};

type GetMultipleItemsMetadataArgs = {
    userKey: string;
    plankaItemType: string;
    plankaItemIds: string[];
};

export const getBoardConfig = async (
    db: Db,
    { userKey, boardId }: { userKey: string; boardId: string },
): Promise<BoardConfigData | null> => {
    const result = await db.query.boardConfigs.findFirst({
        where: (boardConfigs, { eq, and }) => and(eq(boardConfigs.userKey, userKey), eq(boardConfigs.boardId, boardId)),
    });

    return result?.config ?? null;
};

export const upsertBoardConfig = async (
    db: Db,
    { userKey, boardId, config }: { userKey: string; boardId: string; config: BoardConfigData },
) => {
    await db
        .insert(boardConfigsTable)
        .values({
            userKey,
            boardId,
            config,
        })
        .onConflictDoUpdate({
            target: [boardConfigsTable.userKey, boardConfigsTable.boardId],
            set: { config },
        });
};

export const getMultipleItemsMetadata = async (
    db: Db,
    { userKey, plankaItemType, plankaItemIds }: GetMultipleItemsMetadataArgs,
) => {
    const results = await db.query.itemsMetadata.findMany({
        where: (itemsMetadata, { eq, and, inArray }) =>
            and(
                eq(itemsMetadata.userKey, userKey),
                eq(itemsMetadata.plankaItemType, plankaItemType),
                inArray(itemsMetadata.plankaItemId, plankaItemIds),
            ),
    });

    const asMap = new Map(results.map((result) => [result.plankaItemId, result]));

    return asMap;
};

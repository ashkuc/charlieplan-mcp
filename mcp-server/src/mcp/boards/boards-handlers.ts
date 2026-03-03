import { getBoards as getBoardsEndpoint, getLists as getListsEndpoint } from 'planka-api';

import { getDatabase } from '../../db/db';
import { getBoardConfig, getItemMetadata, upsertBoardConfig, upsertItemMetadata } from '../../db/queries';
import { getUserKey } from '../../utils';
import { getApiClient } from '../handler-utils';
import type { Board, CreateBoardInput, DeleteBoardInput, GetBoardInput, UpdateBoardInput } from './boards-schemas';

export const getBoard = async (apiKey: string, { boardId }: GetBoardInput): Promise<Board> => {
    const apiClient = getApiClient(apiKey);

    const { item: board, included } = await getBoardsEndpoint(apiClient).getBoard(boardId);

    const db = getDatabase();
    const [metadataItem, boardConfig] = await Promise.all([
        getItemMetadata(db, {
            userKey: getUserKey(apiKey),
            plankaItemType: 'board',
            plankaItemId: board.id,
        }),
        getBoardConfig(db, {
            userKey: getUserKey(apiKey),
            boardId: board.id,
        }),
    ]);

    const boardFieldGroups = included.customFieldGroups.filter((g) => g.boardId === board.id);

    return {
        id: board.id,
        name: board.name,
        metadata: metadataItem?.data ?? null,
        config: boardConfig ?? {},
        lists: included.lists
            .filter((list) => list.name)
            .map((list) => ({
                id: list.id,
                name: list.name ?? '',
                position: list.position ?? 0,
            })),
        labels: included.labels.map((label) => ({
            id: label.id,
            name: label.name ?? '',
            color: label.color ?? '',
        })),
        customFieldGroups: boardFieldGroups.map((group) => ({
            id: group.id,
            name: group.name ?? '',
            fields: included.customFields
                .filter((f) => f.customFieldGroupId === group.id)
                .map((f) => ({
                    id: f.id,
                    name: f.name,
                    position: f.position,
                    showOnCard: f.showOnFrontOfCard,
                })),
        })),
    };
};

export const createBoard = async (
    apiKey: string,
    { projectId, name, config: boardConfig, lists, metadata }: CreateBoardInput,
): Promise<Board> => {
    const apiClient = getApiClient(apiKey);

    const { item: board } = await getBoardsEndpoint(apiClient).createBoard(projectId, {
        name,
        position: 65535,
    });

    if (boardConfig && Object.keys(boardConfig).length > 0) {
        const db = getDatabase();
        await upsertBoardConfig(db, {
            userKey: getUserKey(apiKey),
            boardId: board.id,
            config: boardConfig,
        });
    }

    for (let i = 0; i < (lists ?? []).length; i++) {
        await getListsEndpoint(apiClient).createList(board.id, {
            type: 'active',
            name: lists![i],
            position: (i + 1) * 65536,
        });
    }

    if (metadata) {
        const db = getDatabase();
        await upsertItemMetadata(db, {
            userKey: getUserKey(apiKey),
            plankaItemType: 'board',
            plankaItemId: board.id,
            data: metadata,
        });
    }

    return getBoard(apiKey, { boardId: board.id });
};

export const updateBoard = async (
    apiKey: string,
    { boardId, name, config: boardConfig }: UpdateBoardInput,
): Promise<Board> => {
    const apiClient = getApiClient(apiKey);

    if (name !== undefined) {
        await getBoardsEndpoint(apiClient).updateBoard(boardId, { name });
    }

    if (boardConfig !== undefined) {
        const db = getDatabase();
        await upsertBoardConfig(db, {
            userKey: getUserKey(apiKey),
            boardId,
            config: boardConfig,
        });
    }

    return getBoard(apiKey, { boardId });
};

export const deleteBoard = async (apiKey: string, { boardId }: DeleteBoardInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getBoardsEndpoint(apiClient).deleteBoard(boardId);
};

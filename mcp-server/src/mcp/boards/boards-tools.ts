import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { toolCall } from '../tool-utils';
import { createBoard, deleteBoard, getBoard, updateBoard } from './boards-handlers';
import { zBoard, zCreateBoardInput, zDeleteBoardInput, zGetBoardInput, zUpdateBoardInput } from './boards-schemas';

export const addBoardTools = (server: McpServer) => {
    server.registerTool(
        'board_get',
        {
            title: 'Get board',
            description: 'Returns a board with its lists, labels, custom field groups, stored metadata and config.',
            inputSchema: zGetBoardInput,
            outputSchema: zBoard,
        },
        (args, extra) => toolCall(extra, (token) => getBoard(token, args)),
    );

    server.registerTool(
        'board_create',
        {
            title: 'Create board',
            description:
                'Creates a new board in a project. ' +
                'Pass optional lists array to create columns immediately in order, from left to right. ' +
                'Optional config.autoAttachChatLinks accepts an array of providers (e.g. ["claude", "chatgpt"]): ' +
                'when set, a redirect link is automatically attached to every new card on this board.',
            inputSchema: zCreateBoardInput,
            outputSchema: zBoard,
        },
        (args, extra) => toolCall(extra, (token) => createBoard(token, args)),
    );

    server.registerTool(
        'board_update',
        {
            title: 'Update board',
            description:
                'Renames a board and/or updates its config. ' +
                'config.autoAttachChatLinks controls which chat providers get an auto-attached redirect link on card creation. ' +
                'Pass an empty array [] to disable.',
            inputSchema: zUpdateBoardInput,
            outputSchema: zBoard,
        },
        (args, extra) => toolCall(extra, (token) => updateBoard(token, args)),
    );

    server.registerTool(
        'board_delete',
        {
            title: 'Delete board',
            description: 'Permanently deletes a board and all its contents.',
            inputSchema: zDeleteBoardInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteBoard(token, args)),
    );
};

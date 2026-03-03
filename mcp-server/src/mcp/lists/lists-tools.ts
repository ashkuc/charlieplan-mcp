import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zListShort } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import { createList, deleteList, updateList } from './lists-handlers';
import { zCreateListInput, zDeleteListInput, zUpdateListInput } from './lists-schemas';

export const addListTools = (server: McpServer) => {
    server.registerTool(
        'list_create',
        {
            title: 'Create list',
            description: 'Creates a new list (column) in a board.',
            inputSchema: zCreateListInput,
            outputSchema: zListShort,
        },
        (args, extra) => toolCall(extra, (token) => createList(token, args)),
    );

    server.registerTool(
        'list_update',
        {
            title: 'Update list',
            description:
                'Renames and/or repositions a list (column). ' +
                'To reorder, pass position as the average of the two neighbouring lists.',
            inputSchema: zUpdateListInput,
            outputSchema: zListShort,
        },
        (args, extra) => toolCall(extra, (token) => updateList(token, args)),
    );

    server.registerTool(
        'list_delete',
        {
            title: 'Delete list',
            description: 'Permanently deletes a list and all its cards.',
            inputSchema: zDeleteListInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteList(token, args)),
    );
};

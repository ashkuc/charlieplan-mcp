import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zCardSearchResponse } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import { searchCards } from './card-search-handlers';
import { zCardSearchInput } from './cards-schemas';

export const addCardSearchTools = (server: McpServer) => {
    server.registerTool(
        'card_search',
        {
            title: 'Search cards',
            description:
                'Searches cards in a board by name, due date range and/or custom field values. ' +
                'Returns up to 20 matches plus a total count; use offset for pagination. ' +
                'Custom field filters use AND logic and require only fieldId (no groupId needed). ' +
                'Parse warnings are included when a field value cannot be interpreted as the requested type.',
            inputSchema: zCardSearchInput,
            outputSchema: zCardSearchResponse,
        },
        (args, extra) => toolCall(extra, (token) => searchCards(token, args)),
    );
};

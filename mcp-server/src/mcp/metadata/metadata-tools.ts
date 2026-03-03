import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { toolCall } from '../tool-utils';
import { updateItemMetadata } from './metadata-handlers';
import { zMetadataRequest, zMetadataResponse } from './metadata-schemas';

export const addMetadataTools = (server: McpServer) => {
    server.registerTool(
        'metadata_set',
        {
            title: 'Set item metadata',
            description:
                'Stores a freeform string (JSON, notes, etc.) attached to any Planka item. ' +
                'Metadata is private to the current user and not visible in Planka.',
            inputSchema: zMetadataRequest,
            outputSchema: zMetadataResponse,
        },
        (args, extra) => toolCall(extra, (token) => updateItemMetadata(token, args)),
    );
};

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zLabelShort, zList } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import { createLabels, deleteLabel, updateLabel } from './labels-handlers';
import { zCreateLabelsInput, zDeleteLabelInput, zUpdateLabelInput } from './labels-schemas';

export const addLabelTools = (server: McpServer) => {
    server.registerTool(
        'labels_create',
        {
            title: 'Create labels',
            description: 'Creates one or more labels on a board.',
            inputSchema: zCreateLabelsInput,
            outputSchema: zList(zLabelShort),
        },
        (args, extra) => toolCall(extra, (token) => createLabels(token, args)),
    );

    server.registerTool(
        'label_update',
        {
            title: 'Update label',
            description: 'Renames a label or changes its color.',
            inputSchema: zUpdateLabelInput,
            outputSchema: zLabelShort,
        },
        (args, extra) => toolCall(extra, (token) => updateLabel(token, args)),
    );

    server.registerTool(
        'label_delete',
        {
            title: 'Delete label',
            description: 'Permanently deletes a label from a board.',
            inputSchema: zDeleteLabelInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteLabel(token, args)),
    );
};

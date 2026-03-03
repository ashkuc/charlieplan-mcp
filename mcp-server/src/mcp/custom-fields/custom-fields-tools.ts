import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zCustomFieldShort } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import { createCustomField, deleteCustomField, updateCustomField } from './custom-fields-handlers';
import { zCreateCustomFieldInput, zDeleteCustomFieldInput, zUpdateCustomFieldInput } from './custom-fields-schemas';

export const addCustomFieldTools = (server: McpServer) => {
    server.registerTool(
        'custom_field_create',
        {
            title: 'Create custom field',
            description: 'Creates a new custom field inside a custom field group.',
            inputSchema: zCreateCustomFieldInput,
            outputSchema: zCustomFieldShort,
        },
        (args, extra) => toolCall(extra, (token) => createCustomField(token, args)),
    );

    server.registerTool(
        'custom_field_update',
        {
            title: 'Update custom field',
            description: 'Renames a custom field or toggles its visibility on cards.',
            inputSchema: zUpdateCustomFieldInput,
            outputSchema: zCustomFieldShort,
        },
        (args, extra) => toolCall(extra, (token) => updateCustomField(token, args)),
    );

    server.registerTool(
        'custom_field_delete',
        {
            title: 'Delete custom field',
            description: 'Permanently deletes a custom field and all its values.',
            inputSchema: zDeleteCustomFieldInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteCustomField(token, args)),
    );
};

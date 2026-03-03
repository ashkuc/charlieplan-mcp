import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zCustomFieldGroupShort } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import { createCustomFieldGroup, deleteCustomFieldGroup, updateCustomFieldGroup } from './custom-field-groups-handlers';
import {
    zCreateCustomFieldGroupInput,
    zDeleteCustomFieldGroupInput,
    zUpdateCustomFieldGroupInput,
} from './custom-fields-schemas';

export const addCustomFieldGroupTools = (server: McpServer) => {
    server.registerTool(
        'custom_field_group_create',
        {
            title: 'Create custom field group',
            description:
                'Creates a new custom field group on a board. ' +
                'Pass optional fields array to populate the group immediately instead of calling custom_field_create separately.',
            inputSchema: zCreateCustomFieldGroupInput,
            outputSchema: zCustomFieldGroupShort,
        },
        (args, extra) => toolCall(extra, (token) => createCustomFieldGroup(token, args)),
    );

    server.registerTool(
        'custom_field_group_update',
        {
            title: 'Update custom field group',
            description: 'Renames a custom field group.',
            inputSchema: zUpdateCustomFieldGroupInput,
            outputSchema: zCustomFieldGroupShort,
        },
        (args, extra) => toolCall(extra, (token) => updateCustomFieldGroup(token, args)),
    );

    server.registerTool(
        'custom_field_group_delete',
        {
            title: 'Delete custom field group',
            description: 'Permanently deletes a custom field group and all its fields.',
            inputSchema: zDeleteCustomFieldGroupInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteCustomFieldGroup(token, args)),
    );
};

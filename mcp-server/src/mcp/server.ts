import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

import { MCP_SERVER_INSTRUCTIONS } from '../constants';
import { addAttachmentTools } from './attachments/attachments-tools';
import { addBoardTools } from './boards/boards-tools';
import { addCardSearchTools } from './cards/card-search-tools';
import { addCardTools } from './cards/cards-tools';
import { addCustomFieldGroupTools } from './custom-fields/custom-field-groups-tools';
import { addCustomFieldTools } from './custom-fields/custom-fields-tools';
import { addLabelTools } from './labels/labels-tools';
import { addListTools } from './lists/lists-tools';
import { addMetadataTools } from './metadata/metadata-tools';
import { addProjectTools } from './projects/projects-tools';
import { addTaskListTools } from './task-lists/task-lists-tools';

export const createServer = () => {
    const server = new McpServer(
        { name: 'charlieplan-mcp', version: '1.0.0' },
        { instructions: MCP_SERVER_INSTRUCTIONS },
    );

    addProjectTools(server);
    addBoardTools(server);
    addListTools(server);
    addCardTools(server);
    addCardSearchTools(server);
    addLabelTools(server);
    addCustomFieldGroupTools(server);
    addCustomFieldTools(server);
    addMetadataTools(server);
    addAttachmentTools(server);
    addTaskListTools(server);

    return server;
};

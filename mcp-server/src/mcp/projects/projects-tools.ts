import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { toolCall } from '../tool-utils';
import { createProject, listProjects } from './projects-handlers';
import { zCreateProjectInput, zListProjectsInput, zProject, zProjectListResponse } from './projects-schemas';

export const addProjectTools = (server: McpServer) => {
    server.registerTool(
        'project_list',
        {
            title: 'List projects',
            description:
                'Returns Planka projects visible to the current user. ' +
                'Pass projectId to fetch a single project with full details. ' +
                'Pass search to filter by name. Supports offset/limit pagination, sorted by id.',
            inputSchema: zListProjectsInput,
            outputSchema: zProjectListResponse,
        },
        (args, extra) => toolCall(extra, (token) => listProjects(token, args)),
    );

    server.registerTool(
        'project_create',
        {
            title: 'Create project',
            description: 'Creates a new Planka project. The current user automatically becomes project manager.',
            inputSchema: zCreateProjectInput,
            outputSchema: zProject,
        },
        (args, extra) => toolCall(extra, (token) => createProject(token, args)),
    );
};

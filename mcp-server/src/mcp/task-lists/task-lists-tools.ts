import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { zTaskListFull, zTaskShort } from '../shared-schemas';
import { toolCall } from '../tool-utils';
import {
    createTask,
    createTaskList,
    deleteTask,
    deleteTaskList,
    updateTask,
    updateTaskList,
} from './task-lists-handlers';
import {
    zCreateTaskInput,
    zCreateTaskListInput,
    zDeleteTaskInput,
    zDeleteTaskListInput,
    zUpdateTaskInput,
    zUpdateTaskListInput,
} from './task-lists-schemas';

export const addTaskListTools = (server: McpServer) => {
    server.registerTool(
        'task_list_create',
        {
            title: 'Create task list',
            description:
                'Creates a new checklist (task list) on a card. ' +
                'Pass optional tasks array to populate the list immediately instead of calling task_create separately.',
            inputSchema: zCreateTaskListInput,
            outputSchema: zTaskListFull,
        },
        (args, extra) => toolCall(extra, (token) => createTaskList(token, args)),
    );

    server.registerTool(
        'task_list_update',
        {
            title: 'Update task list',
            description: 'Renames or repositions a task list.',
            inputSchema: zUpdateTaskListInput,
            outputSchema: zTaskListFull,
        },
        (args, extra) => toolCall(extra, (token) => updateTaskList(token, args)),
    );

    server.registerTool(
        'task_list_delete',
        {
            title: 'Delete task list',
            description: 'Permanently deletes a task list and all its tasks.',
            inputSchema: zDeleteTaskListInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteTaskList(token, args)),
    );

    server.registerTool(
        'task_create',
        {
            title: 'Create task',
            description: 'Adds a task (checklist item) to a task list.',
            inputSchema: zCreateTaskInput,
            outputSchema: zTaskShort,
        },
        (args, extra) => toolCall(extra, (token) => createTask(token, args)),
    );

    server.registerTool(
        'task_update',
        {
            title: 'Update task',
            description:
                'Updates a task: rename, mark as completed/incomplete, reposition, or move to another task list.',
            inputSchema: zUpdateTaskInput,
            outputSchema: zTaskShort,
        },
        (args, extra) => toolCall(extra, (token) => updateTask(token, args)),
    );

    server.registerTool(
        'task_delete',
        {
            title: 'Delete task',
            description: 'Permanently deletes a task.',
            inputSchema: zDeleteTaskInput,
            annotations: { destructiveHint: true },
        },
        (args, extra) => toolCall(extra, (token) => deleteTask(token, args)),
    );
};

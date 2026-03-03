import { getTaskLists as getTaskListsEndpoint, getTasks as getTasksEndpoint } from 'planka-api';
import { getApiClient } from '../handler-utils';
import type { TaskListFull, TaskShort } from '../shared-schemas';
import type {
    CreateTaskInput,
    CreateTaskListInput,
    DeleteTaskInput,
    DeleteTaskListInput,
    UpdateTaskInput,
    UpdateTaskListInput,
} from './task-lists-schemas';

export const createTaskList = async (
    apiKey: string,
    { cardId, name, position, tasks }: CreateTaskListInput,
): Promise<TaskListFull> => {
    const apiClient = getApiClient(apiKey);

    const { item } = await getTaskListsEndpoint(apiClient).createTaskList(cardId, {
        name,
        position: position ?? 65535,
    });

    const createdTasks: TaskShort[] = [];
    for (let i = 0; i < (tasks ?? []).length; i++) {
        const { item: task } = await getTasksEndpoint(apiClient).createTask(item.id, {
            name: tasks![i],
            position: (i + 1) * 65536,
        });
        createdTasks.push({ id: task.id, name: task.name, isCompleted: task.isCompleted, position: task.position });
    }

    return { id: item.id, name: item.name, position: item.position, tasks: createdTasks };
};

export const updateTaskList = async (
    apiKey: string,
    { taskListId, name, position }: UpdateTaskListInput,
): Promise<TaskListFull> => {
    const apiClient = getApiClient(apiKey);

    await getTaskListsEndpoint(apiClient).updateTaskList(taskListId, { name, position });

    const { item, included } = await getTaskListsEndpoint(apiClient).getTaskList(taskListId);

    return {
        id: item.id,
        name: item.name,
        position: item.position,
        tasks: included.tasks.map((t) => ({
            id: t.id,
            name: t.name,
            isCompleted: t.isCompleted,
            position: t.position,
        })),
    };
};

export const deleteTaskList = async (apiKey: string, { taskListId }: DeleteTaskListInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getTaskListsEndpoint(apiClient).deleteTaskList(taskListId);
};

export const createTask = async (
    apiKey: string,
    { taskListId, name, position, isCompleted }: CreateTaskInput,
): Promise<TaskShort> => {
    const apiClient = getApiClient(apiKey);

    const { item } = await getTasksEndpoint(apiClient).createTask(taskListId, {
        name,
        position: position ?? 65535,
        isCompleted,
    });

    return { id: item.id, name: item.name, isCompleted: item.isCompleted, position: item.position };
};

export const updateTask = async (
    apiKey: string,
    { taskId, name, isCompleted, position, taskListId }: UpdateTaskInput,
): Promise<TaskShort> => {
    const apiClient = getApiClient(apiKey);

    const { item } = await getTasksEndpoint(apiClient).updateTask(taskId, { name, isCompleted, position, taskListId });

    return { id: item.id, name: item.name, isCompleted: item.isCompleted, position: item.position };
};

export const deleteTask = async (apiKey: string, { taskId }: DeleteTaskInput): Promise<void> => {
    const apiClient = getApiClient(apiKey);

    await getTasksEndpoint(apiClient).deleteTask(taskId);
};

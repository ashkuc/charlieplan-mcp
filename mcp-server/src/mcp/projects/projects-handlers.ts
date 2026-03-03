import { getProjects as getProjectsEndpoint } from 'planka-api';

import { getDatabase } from '../../db/db';
import { getItemMetadata, upsertItemMetadata } from '../../db/queries';
import { getUserKey } from '../../utils';
import { getApiClient } from '../handler-utils';
import type { CreateProjectInput, ListProjectsInput, Project, ProjectListResponse } from './projects-schemas';

type ProjectsEndpoint = ReturnType<typeof getProjectsEndpoint>;

const fetchProject = async (apiKey: string, endpoint: ProjectsEndpoint, projectId: string): Promise<Project> => {
    const { item: project, included } = await endpoint.getProject(projectId);

    const db = getDatabase();
    const metadataItem = await getItemMetadata(db, {
        userKey: getUserKey(apiKey),
        plankaItemType: 'board',
        plankaItemId: project.id,
    });

    return {
        id: project.id,
        name: project.name,
        metadata: metadataItem?.data ?? null,
        boards: included.boards.map((board) => ({
            id: board.id,
            name: board.name,
        })),
    };
};

export const createProject = async (
    apiKey: string,
    { name, type = 'private', description, metadata }: CreateProjectInput,
): Promise<Project> => {
    const apiClient = getApiClient(apiKey);

    const { item: project } = await getProjectsEndpoint(apiClient).createProject({ type, name, description });

    if (metadata) {
        const db = getDatabase();
        await upsertItemMetadata(db, {
            userKey: getUserKey(apiKey),
            plankaItemType: 'project',
            plankaItemId: project.id,
            data: metadata,
        });
    }

    return {
        id: project.id,
        name: project.name,
        metadata: metadata ?? null,
        boards: [],
    };
};

export const listProjects = async (
    apiKey: string,
    { projectId, search, offset = 0, limit = 20 }: ListProjectsInput,
): Promise<ProjectListResponse> => {
    const apiClient = getApiClient(apiKey);
    const endpoint = getProjectsEndpoint(apiClient);

    if (projectId) {
        const project = await fetchProject(apiKey, endpoint, projectId);
        return { items: [project], total: 1 };
    }

    const allProjects = await endpoint.getProjects();

    let candidates = allProjects.items as { id: string; name: string }[];

    if (search) {
        const lower = search.toLowerCase();
        candidates = candidates.filter((p) => p.name.toLowerCase().includes(lower));
    }

    candidates.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

    const total = candidates.length;
    const page = candidates.slice(offset, offset + limit);

    const items = await Promise.all(page.map((p) => fetchProject(apiKey, endpoint, p.id)));

    return { items, total };
};

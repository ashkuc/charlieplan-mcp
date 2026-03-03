import { describe } from 'vitest';
import { expect, test } from './fixtures';

describe('projects', () => {
    let projectId: string;

    test('project_create', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'project_create',
            arguments: { name: 'Integration Test Project', type: 'private' },
        });

        expect(result.isError).toBeFalsy();
        const project = result.structuredContent as { id: string; name: string };
        expect(project.id).toBeTruthy();
        expect(project.name).toBe('Integration Test Project');

        projectId = project.id;
    });

    test('project_list — finds created project by id', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'project_list',
            arguments: { projectId },
        });

        expect(result.isError).toBeFalsy();
        const response = result.structuredContent as { items: { id: string; name: string }[]; total: number };
        expect(response.items).toHaveLength(1);
        expect(response.items[0].id).toBe(projectId);
    });

    test('project_list — search by name', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'project_list',
            arguments: { search: 'Integration Test' },
        });

        expect(result.isError).toBeFalsy();
        const response = result.structuredContent as { items: { id: string }[]; total: number };
        const found = response.items.find((p) => p.id === projectId);
        expect(found).toBeTruthy();
    });

    test('project_list — pagination', async ({ mcpClient }) => {
        const result = await mcpClient.callTool({
            name: 'project_list',
            arguments: { limit: 1, offset: 0 },
        });

        expect(result.isError).toBeFalsy();
        const response = result.structuredContent as { items: unknown[]; total: number };
        expect(response.items.length).toBeLessThanOrEqual(1);
        expect(response.total).toBeGreaterThanOrEqual(1);
    });
});

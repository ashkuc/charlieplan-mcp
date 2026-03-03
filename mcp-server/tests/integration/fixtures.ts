import Axios, { type AxiosResponse } from 'axios';
import { test as baseTest } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createApiClient, createAxiosInstance, getAccessTokens, getBoards, getProjects, getUsers } from 'planka-api';
import type { ApiClient } from 'planka-api';

function getPlankaUrl(): string {
    const port = process.env.VITEST_PLANKA_PORT;
    if (!port) throw new Error('VITEST_PLANKA_PORT not set — globalSetup did not run');
    return `http://localhost:${port}`;
}

function getMcpUrl(): string {
    const port = process.env.VITEST_MCP_PORT;
    if (!port) throw new Error('VITEST_MCP_PORT not set — globalSetup did not run');
    return `http://localhost:${port}/mcp`;
}

async function loginAsAdmin(): Promise<ApiClient> {
    const plankaUrl = getPlankaUrl();
    const base = plankaUrl.replace(/\/+$/, '').replace(/\/api$/, '') + '/api';

    const anonAxios = Axios.create({ baseURL: base });
    const anonClient: ApiClient = (config) => anonAxios(config).then((r: AxiosResponse) => r.data);

    let token: string;
    try {
        const { item } = await getAccessTokens(anonClient).createAccessToken({
            emailOrUsername: 'admin@test.local',
            password: 'testpassword',
        });
        token = item;
    } catch (err: any) {
        const data = err?.response?.data;
        if (err?.response?.status === 403 && data?.pendingToken) {
            const signature = process.env.VITEST_TERMS_SIGNATURE;
            if (!signature) throw new Error('Terms acceptance required but VITEST_TERMS_SIGNATURE is not set');
            const { item } = await getAccessTokens(anonClient).acceptTerms({
                pendingToken: data.pendingToken,
                signature,
            });
            token = item;
        } else {
            throw err;
        }
    }

    const authedAxios = Axios.create({
        baseURL: base,
        headers: { Authorization: `Bearer ${token}` },
    });
    return (config) => authedAxios(config).then((r: AxiosResponse) => r.data);
}

type Fixtures = {
    adminClient: ApiClient;
    testUser: { id: string; apiKey: string };
    testUserClient: ApiClient;
    mcpClient: Client;
    testProject: { id: string; name: string };
    testBoard: { id: string; name: string };
    testList: { id: string; name: string; position: number };
    testCard: { id: string; name: string; list_id: string; board_id: string };
};

export const test = baseTest.extend<Fixtures>({
    adminClient: [
        async ({}, use) => {
            await use(await loginAsAdmin());
        },
        { scope: 'file' },
    ],

    testUser: [
        async ({ adminClient }, use) => {
            const { item: user } = await getUsers(adminClient).createUser({
                email: `testuser-${Date.now()}-${Math.random().toString(36).slice(2)}@test.local`,
                password: 'Test@1234!',
                role: 'projectOwner',
                name: 'Test User',
            });
            const { included } = await getUsers(adminClient).createUserApiKey(user.id);

            await use({ id: user.id, apiKey: included.apiKey });

            await getUsers(adminClient).deleteUser(user.id);
        },
        { scope: 'file' },
    ],

    testUserClient: [
        async ({ testUser }, use) => {
            await use(createApiClient(createAxiosInstance(getPlankaUrl(), testUser.apiKey)));
        },
        { scope: 'file' },
    ],

    mcpClient: [
        async ({ testUser }, use) => {
            const client = new Client({ name: 'integration-test', version: '1.0.0' });
            const transport = new StreamableHTTPClientTransport(new URL(getMcpUrl()), {
                requestInit: { headers: { Authorization: `Bearer ${testUser.apiKey}` } },
            });
            await client.connect(transport);

            await use(client);

            await client.close();
        },
        { scope: 'file' },
    ],

    testBoard: [
        async ({ mcpClient, testProject }, use) => {
            const result = await mcpClient.callTool({
                name: 'board_create',
                arguments: { projectId: testProject.id, name: 'Test Board' },
            });
            const board = result.structuredContent as { id: string; name: string };

            await use(board);

            await mcpClient.callTool({ name: 'board_delete', arguments: { boardId: board.id } }).catch(() => {});
        },
        { scope: 'file' },
    ],

    testList: [
        async ({ mcpClient, testBoard }, use) => {
            const result = await mcpClient.callTool({
                name: 'list_create',
                arguments: { boardId: testBoard.id, name: 'Test List' },
            });
            const list = result.structuredContent as { id: string; name: string; position: number };

            await use(list);
            // no teardown — board deletion cascades to lists
        },
        { scope: 'file' },
    ],

    testCard: [
        async ({ mcpClient, testList }, use) => {
            const result = await mcpClient.callTool({
                name: 'card_create',
                arguments: { listId: testList.id, name: 'Test Card' },
            });
            const card = result.structuredContent as { id: string; name: string; list_id: string; board_id: string };

            await use(card);

            await mcpClient.callTool({ name: 'card_delete', arguments: { cardId: card.id } }).catch(() => {});
        },
        { scope: 'file' },
    ],

    testProject: [
        async ({ mcpClient, testUserClient }, use) => {
            const result = await mcpClient.callTool({
                name: 'project_create',
                arguments: { name: 'Test Project', type: 'private' },
            });
            const project = result.structuredContent as { id: string; name: string };

            await use(project);

            // Delete any leftover boards, then the project
            const projectData = await getProjects(testUserClient).getProject(project.id).catch(() => null);
            if (projectData) {
                for (const board of projectData.included?.boards ?? []) {
                    await getBoards(testUserClient).deleteBoard(board.id).catch(() => {});
                }
                await getProjects(testUserClient).deleteProject(project.id).catch(() => {});
            }
        },
        { scope: 'file' },
    ],
});

export { expect } from 'vitest';

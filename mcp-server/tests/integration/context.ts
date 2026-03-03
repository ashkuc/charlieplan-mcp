export interface TestContext {
    plankaUrl: string;
    pgConnectionString: string;
    minioEndpoint: string;
}

export function getContext(): TestContext {
    const plankaPort = process.env.VITEST_PLANKA_PORT;
    const pgPort = process.env.VITEST_PG_PORT;
    const minioPort = process.env.VITEST_MINIO_PORT;

    if (!plankaPort || !pgPort || !minioPort) {
        throw new Error('Integration test context not initialized. Make sure globalSetup ran successfully.');
    }

    return {
        plankaUrl: `http://localhost:${plankaPort}`,
        pgConnectionString: `postgresql://postgres@localhost:${pgPort}/planka`,
        minioEndpoint: `http://localhost:${minioPort}`,
    };
}

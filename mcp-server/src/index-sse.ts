import { createApp } from './app';
import { config, oauthConfig } from './config';
import { getDatabase, initDatabase } from './db/db';
import { runMigrations } from './db/migrate';
import { logger } from './logger';

async function start() {
    await initDatabase();
    logger.info('Database initialized');

    const db = getDatabase();
    await runMigrations(db);
    logger.info('Database migrations applied');

    const app = await createApp();
    app.listen(config.port, () => {
        const baseUrl = oauthConfig?.serverUrl || `http://localhost:${config.port}`;

        logger.info(`MCP Server listening on port ${config.port}`);
        logger.info(`MCP endpoint: ${baseUrl}/mcp`);
    });
}

start().catch((error) => {
    logger.error('Failed to start server', error);
    process.exit(1);
});

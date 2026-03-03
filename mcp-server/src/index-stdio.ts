#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { initDatabase } from './db/db';
import { logger } from './logger';
import { createServer } from './mcp/server';
import { setStdioApiKey } from './mcp/tool-utils';

const apiKey = process.env.PLANKA_API_KEY;

if (!apiKey) {
    console.error('PLANKA_API_KEY environment variable is required.');
    process.exit(1);
}

setStdioApiKey(apiKey);

async function main() {
    try {
        await initDatabase();
        logger.info('Database initialized');

        const transport = new StdioServerTransport();
        const server = createServer();

        await server.connect(transport);
    } catch (error) {
        logger.error('Failed to start MCP server:', error);
        process.exit(1);
    }
}

main();

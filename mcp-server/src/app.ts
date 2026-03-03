import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import express from 'express';
import { z } from 'zod';
import { config, oauthConfig } from './config';
import { logger } from './logger';
import { createServer } from './mcp/server';
import { buildChatRedirectUrl, zRedirectQuery } from './utils';

export async function createApp() {
    const app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Conditionally enable OAuth endpoints — dynamic import avoids loading oauth/code.ts
    // (which throws at module level) when OAuth is not configured.
    if (oauthConfig) {
        const { oauthRouter } = await import('./oauth/routes');
        app.use(oauthRouter);
        logger.info('OAuth endpoints enabled');
    }

    app.get('/health', (_req, res) => {
        res.json({ ok: true });
    });

    app.get('/redirect', (req, res) => {
        if (!config.serverUrl) {
            res.status(404).json({ error: 'Redirect endpoint not enabled (SERVER_URL not configured)' });
            return;
        }

        const parsed = zRedirectQuery.safeParse(req.query);
        if (!parsed.success) {
            res.status(400).json({ error: z.treeifyError(parsed.error) });
            return;
        }

        const { card_id, provider, name } = parsed.data;
        res.redirect(302, buildChatRedirectUrl({ provider, cardId: card_id, cardName: name }));
    });

    app.all('/mcp', async (req, res) => {
        const header = req.headers.authorization;
        const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
        if (!token) {
            if (oauthConfig) {
                res.status(401)
                    .set(
                        'WWW-Authenticate',
                        `Bearer realm="charlieplan-mcp", resource_metadata="${oauthConfig.serverUrl}/.well-known/oauth-protected-resource"`,
                    )
                    .json({ error: 'unauthorized' });
            } else {
                res.status(401).json({ error: 'Authorization: Bearer <planka-api-key> required' });
            }
            return;
        }

        // Attach auth info so MCP tool handlers can access the Planka token via extra.authInfo.token
        (req as typeof req & { auth?: { token: string; clientId: string; scopes: string[] } }).auth = {
            token,
            clientId: '',
            scopes: ['mcp:tools'],
        };

        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined, // stateless — no session tracking, survives server restarts
        });

        const server = createServer();
        await server.connect(transport);
        await transport.handleRequest(req, res, req.body);
    });

    return app;
}

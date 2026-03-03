import type { RequestHandlerExtra } from '@modelcontextprotocol/sdk/shared/protocol.js';
import type { ServerNotification, ServerRequest } from '@modelcontextprotocol/sdk/types.js';
import { logger } from '../logger';

type Extra = RequestHandlerExtra<ServerRequest, ServerNotification>;

// For stdio transport: set once at startup from --api-key arg.
// SSE transport populates extra.authInfo.token per-request from Bearer header.
let stdioApiKey: string | undefined;
export const setStdioApiKey = (key: string) => {
    stdioApiKey = key;
};

export const toolCall = async <T>(extra: Extra, fn: (token: string) => Promise<T>) => {
    const token = extra.authInfo?.token ?? stdioApiKey;

    if (!token) {
        return {
            content: [{ type: 'text' as const, text: 'Planka API key not provided.' }],
            isError: true as const,
        };
    }

    try {
        const data = await fn(token);
        if (data === undefined) {
            return { content: [{ type: 'text' as const, text: 'OK' }] };
        }
        return {
            content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
            structuredContent: data as Record<string, unknown>,
        };
    } catch (e) {
        logger.error('toolCall error:', e instanceof Error ? e.stack : e);

        return {
            content: [{ type: 'text' as const, text: e instanceof Error ? e.message : String(e) }],
            isError: true as const,
        };
    }
};

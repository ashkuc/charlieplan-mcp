import { afterEach, describe, expect, it } from 'vitest';
import { setStdioApiKey, toolCall } from '../../../src/mcp/tool-utils';
import type { RequestHandlerExtra } from '@modelcontextprotocol/sdk/shared/protocol.js';

// extra with token from authInfo
const withAuthToken = (token: string) =>
    ({ authInfo: { token, clientId: 'test', scopes: [] } }) as unknown as RequestHandlerExtra<any, any>;

// extra with no authInfo
const noAuth = () => ({}) as Parameters<typeof toolCall>[0];

afterEach(() => {
    setStdioApiKey(''); // reset module-level state
});

describe('toolCall', () => {
    it('returns error response when no token available', async () => {
        const result = await toolCall(noAuth(), async () => 'data');
        expect(result.isError).toBe(true);
        expect(result.content[0].text).toContain('API key');
    });

    it('uses token from authInfo', async () => {
        let captured: string | undefined;
        await toolCall(withAuthToken('tok-123'), async (token) => {
            captured = token;
        });
        expect(captured).toBe('tok-123');
    });

    it('uses stdioApiKey when authInfo absent', async () => {
        setStdioApiKey('stdio-key');
        let captured: string | undefined;
        await toolCall(noAuth(), async (token) => {
            captured = token;
        });
        expect(captured).toBe('stdio-key');
    });

    it('authInfo token takes priority over stdioApiKey', async () => {
        setStdioApiKey('stdio-key');
        let captured: string | undefined;
        await toolCall(withAuthToken('auth-key'), async (token) => {
            captured = token;
        });
        expect(captured).toBe('auth-key');
    });

    it('returns OK text when fn returns undefined', async () => {
        const result = await toolCall(withAuthToken('tok'), async () => undefined);
        expect(result.isError).toBeUndefined();
        expect(result.content[0].text).toBe('OK');
    });

    it('returns JSON and structuredContent when fn returns data', async () => {
        const data = { id: 1, name: 'test' };
        const result = await toolCall(withAuthToken('tok'), async () => data);
        expect(result.content[0].text).toBe(JSON.stringify(data, null, 2));
        expect((result as { structuredContent: unknown }).structuredContent).toEqual(data);
    });

    it('returns error response when fn throws Error', async () => {
        const result = await toolCall(withAuthToken('tok'), async () => {
            throw new Error('something failed');
        });
        expect(result.isError).toBe(true);
        expect(result.content[0].text).toBe('something failed');
    });

    it('returns error response when fn throws non-Error', async () => {
        const result = await toolCall(withAuthToken('tok'), async () => {
            throw 'raw string error'; // eslint-disable-line no-throw-literal
        });
        expect(result.isError).toBe(true);
        expect(result.content[0].text).toBe('raw string error');
    });
});

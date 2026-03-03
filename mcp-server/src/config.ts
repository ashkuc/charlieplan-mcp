import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';
import { logger } from './logger';

const localEnvPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: localEnvPath, quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), '../.env'), quiet: true });
dotenv.config({ quiet: true });

const configSchema = z.object({
    databaseUrl: z.string().min(1),
    plankaUrl: z.url(),
    serverUrl: z.url().optional(),
    port: z.coerce.number().int().positive().default(3000),
});

export type Config = z.infer<typeof configSchema>;

export const config = configSchema.parse({
    databaseUrl: process.env.DATABASE_URL || '',
    plankaUrl: process.env.PLANKA_URL || '',
    serverUrl: process.env.SERVER_URL,
    port: process.env.PORT,
});

// --- OAuth configuration ---

const oauthConfigSchema = z.object({
    codeSecret: z.string().regex(/^[0-9a-f]{64}$/i, 'CODE_SECRET must be 64 hex characters (32 bytes)'),
    codeTtlSeconds: z.coerce.number().int().positive().default(300),
});

export type OAuthConfig = z.infer<typeof oauthConfigSchema> & { serverUrl: string };

function loadOAuthConfig(): OAuthConfig | null {
    const codeSecret = process.env.CODE_SECRET;

    if (!config.serverUrl && !codeSecret) {
        logger.warn('OAuth not configured (SERVER_URL and CODE_SECRET not set). Starting without OAuth support.');
        return null;
    }

    if (!config.serverUrl || !codeSecret) {
        throw new Error(
            'Invalid OAuth configuration: both SERVER_URL and CODE_SECRET must be set together. ' +
                `Missing: ${!config.serverUrl ? 'SERVER_URL' : 'CODE_SECRET'}`,
        );
    }

    return {
        serverUrl: config.serverUrl,
        ...oauthConfigSchema.parse({
            codeSecret,
            codeTtlSeconds: process.env.CODE_TTL_SECONDS,
        }),
    };
}

export const oauthConfig = loadOAuthConfig();

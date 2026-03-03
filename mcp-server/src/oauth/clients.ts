import { randomBytes, randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { getDatabase } from '../db/db';
import { oauthClients } from '../db/schema';

interface OAuthClient {
    clientId: string;
    clientSecret: string;
    clientName?: string;
    redirectUris: string[];
    grantTypes: string[];
    responseTypes: string[];
    tokenEndpointAuthMethod: string;
    registeredAt: number;
}

export async function registerClient(metadata: {
    client_name?: string;
    redirect_uris?: string[];
    grant_types?: string[];
    response_types?: string[];
    token_endpoint_auth_method?: string;
}): Promise<OAuthClient> {
    const db = getDatabase();
    const clientId = randomUUID();
    const clientSecret = randomBytes(32).toString('hex');
    const now = new Date();

    await db.insert(oauthClients).values({
        clientId,
        clientSecret,
        clientName: metadata.client_name,
        redirectUris: metadata.redirect_uris ?? [],
        grantTypes: metadata.grant_types ?? ['authorization_code'],
        responseTypes: metadata.response_types ?? ['code'],
        tokenEndpointAuthMethod: metadata.token_endpoint_auth_method ?? 'client_secret_post',
        registeredAt: now,
    });

    return {
        clientId,
        clientSecret,
        clientName: metadata.client_name,
        redirectUris: metadata.redirect_uris ?? [],
        grantTypes: metadata.grant_types ?? ['authorization_code'],
        responseTypes: metadata.response_types ?? ['code'],
        tokenEndpointAuthMethod: metadata.token_endpoint_auth_method ?? 'client_secret_post',
        registeredAt: now.getTime(),
    };
}

export async function getClient(clientId: string): Promise<OAuthClient | undefined> {
    const db = getDatabase();
    const rows = await db.select().from(oauthClients).where(eq(oauthClients.clientId, clientId));
    const row = rows[0];
    if (!row) return undefined;

    return {
        clientId: row.clientId,
        clientSecret: row.clientSecret,
        clientName: row.clientName ?? undefined,
        redirectUris: row.redirectUris,
        grantTypes: row.grantTypes,
        responseTypes: row.responseTypes,
        tokenEndpointAuthMethod: row.tokenEndpointAuthMethod,
        registeredAt: row.registeredAt.getTime(),
    };
}

export async function validateClient(clientId: string, clientSecret: string): Promise<boolean> {
    const client = await getClient(clientId);
    if (!client) return false;
    return client.clientSecret === clientSecret;
}

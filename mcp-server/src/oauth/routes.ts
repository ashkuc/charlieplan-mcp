import { type Request, type Response, Router } from 'express';
import { oauthConfig } from '../config';
import { renderAuthorizePage } from './authorize-page';
import { getClient, registerClient, validateClient } from './clients';
import { type CodePayload, createAuthCode, decryptAuthCode } from './code';
import { verifyPKCE } from './pkce';

if (!oauthConfig) {
    throw new Error('OAuth routes module loaded but OAuth is not configured');
}

const serverUrl = oauthConfig.serverUrl;

export const oauthRouter = Router();

// 1. Protected Resource Metadata (RFC 9728)
oauthRouter.get('/.well-known/oauth-protected-resource', (_req: Request, res: Response) => {
    res.json({
        resource: `${serverUrl}/mcp`,
        authorization_servers: [serverUrl],
        scopes_supported: ['mcp:tools'],
        bearer_methods_supported: ['header'],
    });
});

// 2. Authorization Server Metadata (RFC 8414)
oauthRouter.get('/.well-known/oauth-authorization-server', (_req: Request, res: Response) => {
    res.json({
        issuer: serverUrl,
        authorization_endpoint: `${serverUrl}/oauth/authorize`,
        token_endpoint: `${serverUrl}/oauth/token`,
        registration_endpoint: `${serverUrl}/oauth/register`,
        scopes_supported: ['mcp:tools'],
        response_types_supported: ['code'],
        grant_types_supported: ['authorization_code'],
        token_endpoint_auth_methods_supported: ['client_secret_post'],
        code_challenge_methods_supported: ['S256'],
        resource_registration_supported: true,
    });
});

// 3. Dynamic Client Registration (RFC 7591)
oauthRouter.post('/oauth/register', async (req: Request, res: Response) => {
    const client = await registerClient(req.body);

    res.status(201).json({
        client_id: client.clientId,
        client_secret: client.clientSecret,
        client_name: client.clientName,
        redirect_uris: client.redirectUris,
        grant_types: client.grantTypes,
        response_types: client.responseTypes,
        token_endpoint_auth_method: client.tokenEndpointAuthMethod,
    });
});

// 4. Authorization Endpoint — show form (GET)
oauthRouter.get('/oauth/authorize', async (req: Request, res: Response) => {
    const { client_id, redirect_uri, state, code_challenge, code_challenge_method, response_type } = req.query;

    if (response_type !== 'code') {
        res.status(400).send('Unsupported response_type. Expected: code');
        return;
    }

    const client = client_id ? await getClient(client_id as string) : undefined;
    if (!client_id || !client) {
        res.status(400).send('Invalid or unknown client_id');
        return;
    }

    if (!redirect_uri) {
        res.status(400).send('redirect_uri is required');
        return;
    }

    if (client.redirectUris.length > 0 && !client.redirectUris.includes(redirect_uri as string)) {
        res.status(400).send('redirect_uri not registered for this client');
        return;
    }

    if (!code_challenge || code_challenge_method !== 'S256') {
        res.status(400).send('PKCE required: code_challenge with S256');
        return;
    }

    res.type('html').send(
        renderAuthorizePage({
            clientId: client_id as string,
            redirectUri: redirect_uri as string,
            state: (state as string) || '',
            codeChallenge: code_challenge as string,
            codeChallengeMethod: code_challenge_method as string,
        }),
    );
});

// 5. Authorization Endpoint — handle form (POST)
oauthRouter.post('/oauth/authorize', async (req: Request, res: Response) => {
    const { client_id, redirect_uri, state, code_challenge, code_challenge_method, planka_token } = req.body;

    if (!planka_token) {
        res.status(400).send('Token is required');
        return;
    }

    const postClient = client_id ? await getClient(client_id) : undefined;
    if (!client_id || !postClient) {
        res.status(400).send('Invalid client_id');
        return;
    }

    if (!redirect_uri) {
        res.status(400).send('redirect_uri is required');
        return;
    }

    if (postClient.redirectUris.length > 0 && !postClient.redirectUris.includes(redirect_uri)) {
        res.status(400).send('redirect_uri not registered for this client');
        return;
    }

    const code = await createAuthCode({
        plankaToken: planka_token,
        clientId: client_id,
        redirectUri: redirect_uri,
        codeChallenge: code_challenge,
        codeChallengeMethod: code_challenge_method || 'S256',
    });

    const url = new URL(redirect_uri);
    url.searchParams.set('code', code);
    if (state) url.searchParams.set('state', state);

    res.redirect(302, url.toString());
});

// 6. Token Endpoint — exchange code for access_token
oauthRouter.post('/oauth/token', async (req: Request, res: Response) => {
    const { grant_type, code, redirect_uri, client_id, client_secret, code_verifier } = req.body;

    if (grant_type !== 'authorization_code') {
        res.status(400).json({ error: 'unsupported_grant_type' });
        return;
    }

    if (!code || !code_verifier) {
        res.status(400).json({ error: 'invalid_request', error_description: 'code and code_verifier required' });
        return;
    }

    if (!client_id || !client_secret || !(await validateClient(client_id, client_secret))) {
        res.status(401).json({ error: 'invalid_client' });
        return;
    }

    let payload: CodePayload;
    try {
        payload = await decryptAuthCode(code);
    } catch {
        res.status(400).json({ error: 'invalid_grant', error_description: 'Invalid or expired authorization code' });
        return;
    }

    if (payload.clientId !== client_id) {
        res.status(400).json({ error: 'invalid_grant', error_description: 'Code was issued to a different client' });
        return;
    }

    if (payload.redirectUri !== redirect_uri) {
        res.status(400).json({ error: 'invalid_grant', error_description: 'redirect_uri mismatch' });
        return;
    }

    if (!verifyPKCE(code_verifier, payload.codeChallenge, payload.codeChallengeMethod)) {
        res.status(400).json({ error: 'invalid_grant', error_description: 'PKCE verification failed' });
        return;
    }

    res.json({
        access_token: payload.plankaToken,
        token_type: 'bearer',
        scope: 'mcp:tools',
    });
});

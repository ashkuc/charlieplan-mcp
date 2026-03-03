import { EncryptJWT, jwtDecrypt } from 'jose';
import { oauthConfig } from '../config';

if (!oauthConfig) {
    throw new Error('OAuth code module loaded but OAuth is not configured');
}

const secret = new Uint8Array(Buffer.from(oauthConfig.codeSecret, 'hex'));

const codeTtlSeconds = oauthConfig.codeTtlSeconds;

export interface CodePayload {
    plankaToken: string;
    clientId: string;
    redirectUri: string;
    codeChallenge: string;
    codeChallengeMethod: string;
}

export async function createAuthCode(payload: CodePayload): Promise<string> {
    return new EncryptJWT(payload as unknown as Record<string, unknown>)
        .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
        .setIssuedAt()
        .setExpirationTime(`${codeTtlSeconds}s`)
        .encrypt(secret);
}

export async function decryptAuthCode(code: string): Promise<CodePayload> {
    const { payload } = await jwtDecrypt(code, secret);
    return payload as unknown as CodePayload;
}

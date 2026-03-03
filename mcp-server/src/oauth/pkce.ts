import { createHash } from 'node:crypto';

export function verifyPKCE(codeVerifier: string, codeChallenge: string, method: string = 'S256'): boolean {
    if (method !== 'S256') return false;

    const hash = createHash('sha256').update(codeVerifier).digest('base64url');

    return hash === codeChallenge;
}

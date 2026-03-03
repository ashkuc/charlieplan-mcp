import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyPKCE } from '../../src/oauth/pkce';

const makeChallenge = (verifier: string) => createHash('sha256').update(verifier).digest('base64url');

describe('verifyPKCE', () => {
    const verifier = 'dGhpcyBpcyBhIHRlc3QgdmVyaWZpZXI';

    it('returns true for matching S256 challenge', () => {
        expect(verifyPKCE(verifier, makeChallenge(verifier))).toBe(true);
    });

    it('returns false for wrong challenge', () => {
        expect(verifyPKCE(verifier, makeChallenge('other-verifier'))).toBe(false);
    });

    it('returns false for tampered challenge', () => {
        expect(verifyPKCE(verifier, makeChallenge(verifier) + 'x')).toBe(false);
    });

    it('returns false for unsupported method', () => {
        expect(verifyPKCE(verifier, makeChallenge(verifier), 'plain')).toBe(false);
    });
});

import { describe, expect, it } from 'vitest';
import { buildChatRedirectUrl, getUserKey } from '../src/utils';

describe('getUserKey', () => {
    it('returns the part before the first underscore', () => {
        expect(getUserKey('abc_def_ghi')).toBe('abc');
    });

    it('returns the whole string if no underscore', () => {
        expect(getUserKey('nounderscore')).toBe('nounderscore');
    });
});

describe('buildChatRedirectUrl', () => {
    it('builds claude URL without name', () => {
        const url = buildChatRedirectUrl({ provider: 'claude', cardId: '123' });
        expect(url).toContain('claude.ai');
        expect(url).toContain(encodeURIComponent('Restore context from Planka card 123'));
    });

    it('builds chatgpt URL', () => {
        const url = buildChatRedirectUrl({ provider: 'chatgpt', cardId: '456' });
        expect(url).toContain('chatgpt.com');
    });

    it('includes short card name in prompt', () => {
        const url = buildChatRedirectUrl({ provider: 'claude', cardId: '1', cardName: 'My Task' });
        expect(url).toContain(encodeURIComponent('My Task'));
    });

    it('truncates card name longer than 60 chars', () => {
        const longName = 'A'.repeat(80);
        const url = buildChatRedirectUrl({ provider: 'claude', cardId: '1', cardName: longName });
        // truncated to 60 chars + ellipsis
        expect(url).toContain(encodeURIComponent('A'.repeat(60) + '…'));
        expect(url).not.toContain(encodeURIComponent('A'.repeat(61)));
    });

    it('throws for unknown provider', () => {
        expect(() => buildChatRedirectUrl({ provider: 'unknown', cardId: '1' })).toThrow('Unknown provider');
    });
});

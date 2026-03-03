import { describe, expect, it } from 'vitest';
import { applyFilter, tryParseDate, tryParseNumber } from '../src/mcp/cards/field-parsers';

describe('tryParseDate', () => {
    it('parses ISO date', () => {
        const d = tryParseDate('2026-03-15');
        expect(d).toBeInstanceOf(Date);
        expect(d!.toISOString().startsWith('2026-03-15')).toBe(true);
    });

    it('parses ISO datetime', () => {
        const d = tryParseDate('2026-03-15T10:00:00Z');
        expect(d).toBeInstanceOf(Date);
        expect(d!.getUTCFullYear()).toBe(2026);
    });

    it('parses dd.mm.yyyy', () => {
        const d = tryParseDate('15.03.2026');
        expect(d).toBeInstanceOf(Date);
        expect(d!.toISOString().startsWith('2026-03-15')).toBe(true);
    });

    it('parses dd/mm/yyyy', () => {
        const d = tryParseDate('15/03/2026');
        expect(d).toBeInstanceOf(Date);
        expect(d!.toISOString().startsWith('2026-03-15')).toBe(true);
    });

    it('returns null for invalid string', () => {
        expect(tryParseDate('not a date')).toBeNull();
    });

    it('returns null for invalid date numbers', () => {
        expect(tryParseDate('32.13.2026')).toBeNull();
    });
});

describe('tryParseNumber', () => {
    it('parses plain integer', () => expect(tryParseNumber('42')).toBe(42));
    it('parses float', () => expect(tryParseNumber('1.5')).toBe(1.5));
    it('parses negative', () => expect(tryParseNumber('-5')).toBe(-5));

    it('parses k suffix', () => expect(tryParseNumber('150k')).toBe(150000));
    it('parses K suffix', () => expect(tryParseNumber('150K')).toBe(150000));
    it('parses m suffix', () => expect(tryParseNumber('2m')).toBe(2000000));
    it('parses M suffix', () => expect(tryParseNumber('2M')).toBe(2000000));

    it('strips currency symbols', () => expect(tryParseNumber('$1,234.56')).toBe(1234.56));

    it('returns null for non-numeric', () => expect(tryParseNumber('abc')).toBeNull());
    it('returns null for empty', () => expect(tryParseNumber('')).toBeNull());
});

describe('applyFilter — string', () => {
    const f = (op: string, value: string, stored: string) =>
        applyFilter(stored, { fieldId: 'x', as: 'string', op: op as never, value });

    it('eq match', () => expect(f('eq', 'hello', 'hello')).toBe(true));
    it('eq no match', () => expect(f('eq', 'hello', 'world')).toBe(false));
    it('eq case-insensitive', () => expect(f('eq', 'Hello', 'hello')).toBe(true));
    it('contains match', () => expect(f('contains', 'ell', 'hello')).toBe(true));
    it('contains no match', () => expect(f('contains', 'xyz', 'hello')).toBe(false));
    it('gt', () => expect(f('gt', 'a', 'b')).toBe(true));
    it('lt', () => expect(f('lt', 'b', 'a')).toBe(true));
    it('gte equal', () => expect(f('gte', 'a', 'a')).toBe(true));
    it('lte equal', () => expect(f('lte', 'a', 'a')).toBe(true));
    it('between in range', () => {
        const result = applyFilter('m', { fieldId: 'x', as: 'string', op: 'between', value: 'a', valueTo: 'z' });
        expect(result).toBe(true);
    });
    it('between out of range', () => {
        const result = applyFilter('z', { fieldId: 'x', as: 'string', op: 'between', value: 'a', valueTo: 'm' });
        expect(result).toBe(false);
    });
});

describe('applyFilter — number', () => {
    const f = (op: string, value: string, stored: string) =>
        applyFilter(stored, { fieldId: 'x', as: 'number', op: op as never, value });

    it('eq match', () => expect(f('eq', '42', '42')).toBe(true));
    it('gt', () => expect(f('gt', '10', '20')).toBe(true));
    it('lt', () => expect(f('lt', '20', '10')).toBe(true));
    it('gte equal', () => expect(f('gte', '5', '5')).toBe(true));
    it('lte equal', () => expect(f('lte', '5', '5')).toBe(true));
    it('between in range', () => {
        const result = applyFilter('50', { fieldId: 'x', as: 'number', op: 'between', value: '10', valueTo: '100' });
        expect(result).toBe(true);
    });
    it('between out of range', () => {
        const result = applyFilter('200', { fieldId: 'x', as: 'number', op: 'between', value: '10', valueTo: '100' });
        expect(result).toBe(false);
    });
    it('parse_error on invalid stored', () => expect(f('eq', '42', 'abc')).toBe('parse_error'));
    it('parse_error on invalid value', () => expect(f('eq', 'abc', '42')).toBe('parse_error'));
    it('handles k suffix in stored', () => expect(f('eq', '1000', '1k')).toBe(true));
});

describe('applyFilter — date', () => {
    it('eq same date', () => {
        const result = applyFilter('2026-03-15', { fieldId: 'x', as: 'date', op: 'eq', value: '2026-03-15' });
        expect(result).toBe(true);
    });
    it('gt later date', () => {
        const result = applyFilter('2026-03-16', { fieldId: 'x', as: 'date', op: 'gt', value: '2026-03-15' });
        expect(result).toBe(true);
    });
    it('lt earlier date', () => {
        const result = applyFilter('2026-03-14', { fieldId: 'x', as: 'date', op: 'lt', value: '2026-03-15' });
        expect(result).toBe(true);
    });
    it('between in range', () => {
        const result = applyFilter('2026-03-15', {
            fieldId: 'x',
            as: 'date',
            op: 'between',
            value: '2026-01-01',
            valueTo: '2026-12-31',
        });
        expect(result).toBe(true);
    });
    it('parse_error on invalid stored date', () => {
        const result = applyFilter('not-a-date', { fieldId: 'x', as: 'date', op: 'eq', value: '2026-03-15' });
        expect(result).toBe('parse_error');
    });
    it('accepts dd.mm.yyyy stored value', () => {
        const result = applyFilter('15.03.2026', { fieldId: 'x', as: 'date', op: 'eq', value: '2026-03-15' });
        expect(result).toBe(true);
    });
});

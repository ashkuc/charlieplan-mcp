export type FilterAs = 'string' | 'number' | 'date';
export type FilterOp = 'eq' | 'contains' | 'gt' | 'lt' | 'gte' | 'lte' | 'between';

export interface CustomFieldFilterResolved {
    fieldId: string;
    as: FilterAs;
    op: FilterOp;
    value: string;
    valueTo?: string;
}

export function tryParseDate(value: string): Date | null {
    // ISO 8601 (2026-03-15 or 2026-03-15T...)
    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
        const d = new Date(value);
        if (!Number.isNaN(d.getTime())) return d;
    }

    // dd.mm.yyyy
    const dotMatch = value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (dotMatch) {
        const d = new Date(`${dotMatch[3]}-${dotMatch[2].padStart(2, '0')}-${dotMatch[1].padStart(2, '0')}`);
        if (!Number.isNaN(d.getTime())) return d;
    }

    // dd/mm/yyyy
    const slashMatch = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashMatch) {
        const d = new Date(`${slashMatch[3]}-${slashMatch[2].padStart(2, '0')}-${slashMatch[1].padStart(2, '0')}`);
        if (!Number.isNaN(d.getTime())) return d;
    }

    return null;
}

export function tryParseNumber(value: string): number | null {
    // Handle k/K/m/M suffixes: 150k → 150000
    const normalized = value.trim().replace(/[kK]$/, '000').replace(/[mM]$/, '000000');
    const n = parseFloat(normalized.replace(/[^\d.-]/g, ''));
    return Number.isNaN(n) ? null : n;
}

export function applyFilter(storedValue: string, filter: CustomFieldFilterResolved): boolean | 'parse_error' {
    const { as, op, value, valueTo } = filter;

    if (as === 'string') {
        const stored = storedValue.toLowerCase();
        const v = value.toLowerCase();
        switch (op) {
            case 'eq':
                return stored === v;
            case 'contains':
                return stored.includes(v);
            case 'gt':
                return stored > v;
            case 'lt':
                return stored < v;
            case 'gte':
                return stored >= v;
            case 'lte':
                return stored <= v;
            case 'between':
                return stored >= v && stored <= (valueTo ?? value).toLowerCase();
        }
    }

    if (as === 'number') {
        const stored = tryParseNumber(storedValue);
        const v = tryParseNumber(value);
        if (stored === null || v === null) return 'parse_error';
        switch (op) {
            case 'eq':
            case 'contains':
                return stored === v;
            case 'gt':
                return stored > v;
            case 'lt':
                return stored < v;
            case 'gte':
                return stored >= v;
            case 'lte':
                return stored <= v;
            case 'between': {
                const vTo = valueTo ? tryParseNumber(valueTo) : null;
                if (vTo === null) return 'parse_error';
                return stored >= v && stored <= vTo;
            }
        }
    }

    if (as === 'date') {
        const stored = tryParseDate(storedValue);
        const v = tryParseDate(value);
        if (stored === null || v === null) return 'parse_error';
        switch (op) {
            case 'eq':
            case 'contains':
                return stored.getTime() === v.getTime();
            case 'gt':
                return stored > v;
            case 'lt':
                return stored < v;
            case 'gte':
                return stored >= v;
            case 'lte':
                return stored <= v;
            case 'between': {
                const vTo = valueTo ? tryParseDate(valueTo) : null;
                if (vTo === null) return 'parse_error';
                return stored >= v && stored <= vTo;
            }
        }
    }

    return 'parse_error';
}

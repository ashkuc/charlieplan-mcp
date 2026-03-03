import { describe, expect, it } from 'vitest';

describe('smoke', () => {
    it('planka is reachable', async () => {
        const port = process.env.VITEST_PLANKA_PORT;
        expect(port).toBeTruthy();
        const res = await fetch(`http://localhost:${port}`);
        expect(res.ok).toBe(true);
    });

    it('postgres port is mapped', () => {
        expect(process.env.VITEST_PG_PORT).toMatch(/^\d+$/);
    });

    it('minio port is mapped', () => {
        expect(process.env.VITEST_MINIO_PORT).toMatch(/^\d+$/);
    });

    it('terms signature was computed', () => {
        expect(process.env.VITEST_TERMS_SIGNATURE).toHaveLength(64);
    });
});

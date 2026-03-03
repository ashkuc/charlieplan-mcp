import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { config } from '../config';
import { schema } from './schema';

export type Db = NodePgDatabase<typeof schema>;

let pool: Pool;
let db: Db;
let initialized = false;

export async function initDatabase() {
    if (initialized) throw new Error('Database already initialized');

    pool = new Pool({
        connectionString: config.databaseUrl,
    });

    db = drizzle({
        client: pool,
        schema,
    });

    await pool.query('SELECT 1');

    initialized = true;
}

export function getDatabase() {
    if (!initialized) {
        throw new Error('Database not initialized');
    }
    return db;
}

export async function closeDatabase() {
    if (pool) {
        await pool.end();
        initialized = false;
    }
}

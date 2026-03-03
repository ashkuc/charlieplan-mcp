import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type { Db } from './db';

export const runMigrations = async (db: Db) => {
    await migrate(db, { migrationsFolder: 'drizzle' });
};

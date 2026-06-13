import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import * as schema from './schema';
import path from 'node:path';

const dbPath = path.resolve(import.meta.dir, './siabsen.sqlite');

const sqlite = new Database(dbPath);

export const db = drizzle(sqlite, { schema });

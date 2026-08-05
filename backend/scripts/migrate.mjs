import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import pg from 'pg';

const { Client } = pg;
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required');
const client = new Client({ connectionString: databaseUrl });
await client.connect();
await client.query('CREATE SCHEMA IF NOT EXISTS audit');
await client.query('CREATE TABLE IF NOT EXISTS audit.schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
const migrationDirectory = new URL('../migrations/', import.meta.url);
const files = (await readdir(migrationDirectory)).filter((file) => file.endsWith('.sql')).sort();
for (const file of files) {
  const applied = await client.query('SELECT 1 FROM audit.schema_migrations WHERE id = $1', [file]);
  if (applied.rowCount) continue;
  await client.query('BEGIN');
  try {
    await client.query(await readFile(join(migrationDirectory.pathname, file), 'utf8'));
    await client.query('INSERT INTO audit.schema_migrations (id) VALUES ($1)', [file]);
    await client.query('COMMIT');
    console.log(`Applied ${file}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}
await client.end();

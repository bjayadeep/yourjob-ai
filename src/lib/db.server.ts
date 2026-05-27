import { neon } from "@neondatabase/serverless";

let _sql: ReturnType<typeof neon> | null = null;
let _initialized = false;

export function getSql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    _sql = neon(url);
  }
  return _sql;
}

export async function ensureSchema() {
  if (_initialized) return;
  const sql = getSql();
  await sql`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone_number TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS candidates (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    linkedin_profile TEXT,
    targeted_role TEXT NOT NULL,
    resume_url TEXT,
    resume_data TEXT,
    resume_mime TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  // Backfill columns for existing deployments
  await sql`ALTER TABLE candidates ADD COLUMN IF NOT EXISTS resume_data TEXT`;
  await sql`ALTER TABLE candidates ADD COLUMN IF NOT EXISTS resume_mime TEXT`;
  _initialized = true;
}

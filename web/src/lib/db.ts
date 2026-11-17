import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
export const dbConfigured = Boolean(url);
export const sql = neon(url ?? "postgres://invalid");

let ready: Promise<void> | null = null;
/** Idempotent schema creation, run once per server instance. */
export function ensureSchema(): Promise<void> {
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS profiles (
      user_id text PRIMARY KEY, consent_at timestamptz, monthly_spend numeric, investable numeric,
      city text, created_at timestamptz DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS holdings (
      id serial PRIMARY KEY, user_id text NOT NULL, name text NOT NULL, asset_class text NOT NULL,
      value numeric NOT NULL, tag text NOT NULL DEFAULT 'User-entered', as_of date NOT NULL DEFAULT current_date,
      goal_id int, created_at timestamptz DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS liabilities (
      id serial PRIMARY KEY, user_id text NOT NULL, name text NOT NULL, outstanding numeric NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS goals (
      id serial PRIMARY KEY, user_id text NOT NULL, kind text NOT NULL, label text NOT NULL, years numeric NOT NULL,
      params jsonb NOT NULL DEFAULT '{}', current_amount numeric NOT NULL DEFAULT 0,
      monthly_invested numeric NOT NULL DEFAULT 0, created_at timestamptz DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS nw_snapshots (
      user_id text NOT NULL, day date NOT NULL, reported numeric NOT NULL, conservative numeric NOT NULL,
      PRIMARY KEY (user_id, day))`;
    await sql`CREATE TABLE IF NOT EXISTS digest_cache (
      id int PRIMARY KEY, fetched_at timestamptz NOT NULL, items jsonb NOT NULL, sources jsonb NOT NULL)`;
    await sql`CREATE INDEX IF NOT EXISTS holdings_user ON holdings(user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS goals_user ON goals(user_id)`;
  })().catch((e) => { ready = null; throw e; });
  return ready;
}

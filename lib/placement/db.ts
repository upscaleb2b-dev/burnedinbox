import { neon } from "@neondatabase/serverless";

// Postgres over HTTP (Neon, which is also what Vercel's Postgres integration
// provisions). Tables are created on first use, so a fresh database works
// with no migration step.

type Sql = ReturnType<typeof neon>;
let client: Sql | null = null;
let ready: Promise<void> | null = null;

function db(): Sql {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    client = neon(url);
  }
  return client;
}

async function ensureSchema() {
  const sql = db();
  await sql`CREATE TABLE IF NOT EXISTS placement_tests (
    id           uuid PRIMARY KEY,
    code         text UNIQUE NOT NULL,
    domain       text NOT NULL,
    ip_hash      text NOT NULL,
    seed_ids     text[] NOT NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    expires_at   timestamptz NOT NULL,
    checked_at   timestamptz,
    completed_at timestamptz
  )`;
  await sql`CREATE INDEX IF NOT EXISTS placement_tests_ip ON placement_tests (ip_hash, created_at)`;
  await sql`CREATE INDEX IF NOT EXISTS placement_tests_domain ON placement_tests (domain, created_at)`;
  await sql`CREATE TABLE IF NOT EXISTS placement_results (
    test_id      uuid NOT NULL REFERENCES placement_tests(id) ON DELETE CASCADE,
    seed_id      text NOT NULL,
    status       text NOT NULL,
    from_address text,
    subject      text,
    auth         jsonb,
    scl          integer,
    received_at  timestamptz,
    detail       text,
    updated_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (test_id, seed_id)
  )`;
}

export async function sql() {
  if (!ready) ready = ensureSchema().catch(e => { ready = null; throw e; });
  await ready;
  return db();
}

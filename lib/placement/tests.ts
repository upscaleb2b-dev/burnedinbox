import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sql } from "./db";
import { getSeeds, type PublicSeed } from "./seeds";
import { readSeed, type Placement } from "./readers";

// How long we wait for the email to arrive (PLACEMENT_WINDOW_MINUTES overrides, e.g. for tests).
export const WINDOW_MINUTES = Number(process.env.PLACEMENT_WINDOW_MINUTES) || 20;
const CHECK_EVERY_SECONDS = 12;         // seed inboxes are read at most this often per test
const MAX_PER_IP_PER_HOUR = 5;
const MAX_PER_DOMAIN_PER_DAY = 10;

export type ResultStatus = Placement | "pending" | "missing";

export interface SeedResult extends PublicSeed {
  status: ResultStatus;
  detail: string | null;
  fromAddress: string | null;
  auth: { spf: string | null; dkim: string | null; dmarc: string | null } | null;
  scl: number | null;
  receivedAt: string | null;
}

export interface PlacementTest {
  id: string;
  code: string;
  domain: string;
  createdAt: string;
  expiresAt: string;
  complete: boolean;
  results: SeedResult[];
  summary: { total: number; inbox: number; promotions: number; otherTab: number; spam: number; missing: number; pending: number };
  subject: string | null;
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function newCode(): string {
  const bytes = randomBytes(8);
  return "BI" + Array.from(bytes, b => ALPHABET[b % ALPHABET.length]).join("");
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`${process.env.PLACEMENT_SALT ?? "burnedinbox"}:${ip}`).digest("hex").slice(0, 32);
}

export class RateLimited extends Error {}

export async function createTest(domain: string, ipHash: string): Promise<{ id: string }> {
  const db = await sql();
  const [{ n: byIp }] = await db`SELECT count(*)::int AS n FROM placement_tests WHERE ip_hash = ${ipHash} AND created_at > now() - interval '1 hour'` as { n: number }[];
  if (byIp >= MAX_PER_IP_PER_HOUR) throw new RateLimited("You've started several tests in the last hour. Try again later.");
  const [{ n: byDomain }] = await db`SELECT count(*)::int AS n FROM placement_tests WHERE domain = ${domain} AND created_at > now() - interval '1 day'` as { n: number }[];
  if (byDomain >= MAX_PER_DOMAIN_PER_DAY) throw new RateLimited(`${domain} has had ${MAX_PER_DOMAIN_PER_DAY} tests today. Try again tomorrow.`);

  const seeds = getSeeds();
  const id = randomUUID();
  await db`INSERT INTO placement_tests (id, code, domain, ip_hash, seed_ids, expires_at)
           VALUES (${id}, ${newCode()}, ${domain}, ${ipHash}, ${seeds.map(s => s.id)}, now() + make_interval(mins => ${WINDOW_MINUTES}))`;
  return { id };
}

type TestRow = { id: string; code: string; domain: string; seed_ids: string[]; created_at: string; expires_at: string; completed_at: string | null };
type ResultRow = { seed_id: string; status: ResultStatus; detail: string | null; from_address: string | null; subject: string | null; auth: SeedResult["auth"]; scl: number | null; received_at: string | null };

export async function getTest(id: string): Promise<PlacementTest | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = await sql();
  const [t] = await db`SELECT id, code, domain, seed_ids, created_at, expires_at, completed_at FROM placement_tests WHERE id = ${id}` as TestRow[];
  if (!t) return null;
  const rows = await db`SELECT seed_id, status, detail, from_address, subject, auth, scl, received_at FROM placement_results WHERE test_id = ${id}` as ResultRow[];
  const byId = new Map(rows.map(r => [r.seed_id, r]));
  const seeds = new Map(getSeeds().map(s => [s.id, s]));

  const results: SeedResult[] = t.seed_ids.flatMap(sid => {
    const s = seeds.get(sid);
    if (!s) return [];   // a seed removed from config since the test started
    const r = byId.get(sid);
    return [{
      id: s.id, address: s.address, provider: s.provider,
      status: r?.status ?? "pending",
      detail: r?.detail ?? null,
      fromAddress: r?.from_address ?? null,
      auth: r?.auth ?? null,
      scl: r?.scl ?? null,
      receivedAt: r?.received_at ? new Date(r.received_at).toISOString() : null,
    }];
  });
  const count = (s: ResultStatus) => results.filter(r => r.status === s).length;
  return {
    id: t.id, code: t.code, domain: t.domain,
    createdAt: new Date(t.created_at).toISOString(),
    expiresAt: new Date(t.expires_at).toISOString(),
    complete: !!t.completed_at,
    results,
    summary: { total: results.length, inbox: count("inbox"), promotions: count("promotions"), otherTab: count("other_tab"), spam: count("spam"), missing: count("missing"), pending: count("pending") },
    subject: rows.find(r => r.subject)?.subject ?? null,
  };
}

/**
 * Reads the seed inboxes that haven't reported yet. Called while someone is
 * watching the results page, and by the daily sweep for abandoned tests.
 * At most one check per test runs every CHECK_EVERY_SECONDS.
 */
export async function checkTest(id: string): Promise<void> {
  const db = await sql();
  const claimed = await db`UPDATE placement_tests SET checked_at = now()
    WHERE id = ${id} AND completed_at IS NULL
      AND (checked_at IS NULL OR checked_at < now() - make_interval(secs => ${CHECK_EVERY_SECONDS}))
    RETURNING code, seed_ids, (expires_at < now()) AS expired` as { code: string; seed_ids: string[]; expired: boolean }[];
  if (!claimed.length) return;
  const { code, seed_ids, expired } = claimed[0];

  const done = new Set((await db`SELECT seed_id FROM placement_results WHERE test_id = ${id}` as { seed_id: string }[]).map(r => r.seed_id));
  const todo = getSeeds().filter(s => seed_ids.includes(s.id) && !done.has(s.id));

  const outcomes = await Promise.allSettled(todo.map(async seed => ({ seed, hit: await readSeed(seed, code) })));
  for (const o of outcomes) {
    if (o.status === "rejected") { console.error("placement seed read failed:", o.reason); continue; }
    const { seed, hit } = o.value;
    if (!hit) continue;
    await db`INSERT INTO placement_results (test_id, seed_id, status, detail, from_address, subject, auth, scl, received_at)
      VALUES (${id}, ${seed.id}, ${hit.status}, ${hit.detail}, ${hit.fromAddress}, ${hit.subject?.slice(0, 200) ?? null}, ${JSON.stringify(hit.auth)}, ${hit.scl}, ${hit.receivedAt})
      ON CONFLICT (test_id, seed_id) DO NOTHING`;
    done.add(seed.id);
  }

  const allIn = seed_ids.every(s => done.has(s));
  if (expired || allIn) {
    if (expired) {
      for (const sid of seed_ids.filter(s => !done.has(s))) {
        await db`INSERT INTO placement_results (test_id, seed_id, status) VALUES (${id}, ${sid}, 'missing') ON CONFLICT DO NOTHING`;
      }
    }
    await db`UPDATE placement_tests SET completed_at = now() WHERE id = ${id}`;
  }
}

/** Finishes tests whose visitors left before the window closed. */
export async function sweep(): Promise<number> {
  const db = await sql();
  const open = await db`SELECT id FROM placement_tests WHERE completed_at IS NULL AND created_at > now() - interval '3 days' ORDER BY created_at LIMIT 50` as { id: string }[];
  for (const { id } of open) await checkTest(id).catch(e => console.error("sweep", id, e));
  await db`DELETE FROM placement_tests WHERE created_at < now() - interval '90 days'`;
  return open.length;
}

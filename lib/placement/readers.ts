import { ImapFlow } from "imapflow";
import type { Seed, GmailApiSeed, GraphSeed, ImapSeed } from "./seeds";

// Each reader looks for the test message (by its code) in one seed inbox,
// reports which folder it landed in, then deletes it so seeds stay clean and
// no visitor email is kept. Readers never move mail between folders, because
// rescuing a message from spam would train the provider's filter.

export type Placement = "inbox" | "promotions" | "other_tab" | "spam";

export interface SeedHit {
  status: Placement;
  fromAddress: string | null;
  subject: string | null;
  auth: { spf: string | null; dkim: string | null; dmarc: string | null };
  scl: number | null;       // Microsoft spam confidence level, when present
  receivedAt: string | null;
  detail: string | null;    // e.g. "Gmail Updates tab", "Focused", "Other"
}

const TIMEOUT_MS = 12_000;

// ── header helpers ───────────────────────────────────────────────────────────

function parseAuth(authResults: string | null): SeedHit["auth"] {
  const pick = (k: string) => authResults?.match(new RegExp(`\\b${k}=([a-z]+)`, "i"))?.[1]?.toLowerCase() ?? null;
  return { spf: pick("spf"), dkim: pick("dkim"), dmarc: pick("dmarc") };
}

function parseScl(headers: Map<string, string>): number | null {
  const direct = headers.get("x-ms-exchange-organization-scl");
  if (direct && /^-?\d+$/.test(direct.trim())) return Number(direct.trim());
  const report = headers.get("x-forefront-antispam-report") ?? "";
  const m = report.match(/SCL:(-?\d+)/i);
  return m ? Number(m[1]) : null;
}

/** First occurrence wins: the topmost header was added by the receiving server. */
function headerMap(pairs: { name: string; value: string }[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const { name, value } of pairs) {
    const k = name.toLowerCase();
    if (!m.has(k)) m.set(k, value);
  }
  return m;
}

function parseRawHeaders(raw: string): Map<string, string> {
  const unfolded = raw.replace(/\r?\n[ \t]+/g, " ");
  return headerMap(unfolded.split(/\r?\n/).flatMap(line => {
    const i = line.indexOf(":");
    return i > 0 ? [{ name: line.slice(0, i).trim(), value: line.slice(i + 1).trim() }] : [];
  }));
}

function emailOnly(from: string | null | undefined): string | null {
  if (!from) return null;
  return from.match(/<([^>]+)>/)?.[1] ?? from.trim();
}

async function fetchJson(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
}

// ── OAuth access tokens (refresh tokens are long-lived; access tokens are cached briefly) ──

const tokenCache = new Map<string, { token: string; until: number }>();

async function accessToken(kind: "google" | "microsoft", refreshToken: string): Promise<string> {
  const hit = tokenCache.get(refreshToken);
  if (hit && hit.until > Date.now()) return hit.token;
  const body = kind === "google"
    ? new URLSearchParams({ client_id: process.env.GOOGLE_CLIENT_ID ?? "", client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "", refresh_token: refreshToken, grant_type: "refresh_token" })
    : new URLSearchParams({ client_id: process.env.MS_CLIENT_ID ?? "", client_secret: process.env.MS_CLIENT_SECRET ?? "", refresh_token: refreshToken, grant_type: "refresh_token", scope: "offline_access Mail.ReadWrite" });
  const url = kind === "google" ? "https://oauth2.googleapis.com/token" : "https://login.microsoftonline.com/common/oauth2/v2.0/token";
  const res = await fetchJson(url, { method: "POST", body });
  const data = await res.json() as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
  if (!res.ok || !data.access_token) throw new Error(`${kind} token refresh failed: ${data.error ?? res.status} ${data.error_description ?? ""}`.trim());
  tokenCache.set(refreshToken, { token: data.access_token, until: Date.now() + ((data.expires_in ?? 3600) - 120) * 1000 });
  return data.access_token;
}

// ── Gmail / Google Workspace via the Gmail API ───────────────────────────────

async function readGmailApi(seed: GmailApiSeed, code: string): Promise<SeedHit | null> {
  const token = await accessToken("google", seed.refreshToken);
  const auth = { Authorization: `Bearer ${token}` };
  const base = "https://gmail.googleapis.com/gmail/v1/users/me/messages";
  const list = await fetchJson(`${base}?q=${encodeURIComponent(`"${code}" in:anywhere -in:trash`)}&maxResults=5`, { headers: auth });
  if (!list.ok) throw new Error(`Gmail search failed: ${list.status}`);
  const ids = ((await list.json()) as { messages?: { id: string }[] }).messages ?? [];
  if (!ids.length) return null;

  const headers = ["From", "Subject", "Date", "Authentication-Results"].map(h => `metadataHeaders=${h}`).join("&");
  const msgRes = await fetchJson(`${base}/${ids[0].id}?format=metadata&${headers}`, { headers: auth });
  if (!msgRes.ok) throw new Error(`Gmail read failed: ${msgRes.status}`);
  const msg = await msgRes.json() as { labelIds?: string[]; internalDate?: string; payload?: { headers?: { name: string; value: string }[] } };
  const labels = new Set(msg.labelIds ?? []);
  const h = headerMap(msg.payload?.headers ?? []);

  let status: Placement; let detail: string | null = null;
  if (labels.has("SPAM")) status = "spam";
  else if (labels.has("CATEGORY_PROMOTIONS")) status = "promotions";
  else if (labels.has("CATEGORY_UPDATES") || labels.has("CATEGORY_SOCIAL") || labels.has("CATEGORY_FORUMS")) {
    status = "other_tab";
    detail = labels.has("CATEGORY_UPDATES") ? "Updates tab" : labels.has("CATEGORY_SOCIAL") ? "Social tab" : "Forums tab";
  } else if (labels.has("INBOX")) { status = "inbox"; detail = labels.has("CATEGORY_PERSONAL") ? "Primary tab" : null; }
  else { status = "other_tab"; detail = "Skipped the inbox (archived by a filter)"; }

  for (const { id } of ids) {
    await fetchJson(`${base}/${id}`, { method: "DELETE", headers: auth }).catch(() => undefined);
  }
  return {
    status, detail,
    fromAddress: emailOnly(h.get("from")),
    subject: h.get("subject") ?? null,
    auth: parseAuth(h.get("authentication-results") ?? null),
    scl: null,
    receivedAt: msg.internalDate ? new Date(Number(msg.internalDate)).toISOString() : null,
  };
}

// ── Outlook.com / Microsoft 365 via Microsoft Graph ──────────────────────────

const folderIds = new Map<string, { inbox: string; junk: string }>();

async function readGraph(seed: GraphSeed, code: string): Promise<SeedHit | null> {
  const token = await accessToken("microsoft", seed.refreshToken);
  const auth = { Authorization: `Bearer ${token}` };
  const g = "https://graph.microsoft.com/v1.0/me";

  let folders = folderIds.get(seed.id);
  if (!folders) {
    const [i, j] = await Promise.all(["inbox", "junkemail"].map(async f => {
      const r = await fetchJson(`${g}/mailFolders/${f}?$select=id`, { headers: auth });
      if (!r.ok) throw new Error(`Graph folder lookup failed: ${r.status}`);
      return ((await r.json()) as { id: string }).id;
    }));
    folders = { inbox: i, junk: j };
    folderIds.set(seed.id, folders);
  }

  const search = await fetchJson(`${g}/messages?$search=${encodeURIComponent(`"${code}"`)}&$select=id,parentFolderId,inferenceClassification,receivedDateTime&$top=5`, { headers: auth });
  if (!search.ok) throw new Error(`Graph search failed: ${search.status}`);
  const found = ((await search.json()) as { value?: { id: string; parentFolderId: string; inferenceClassification?: string; receivedDateTime?: string }[] }).value ?? [];
  if (!found.length) return null;
  const m = found[0];

  const full = await fetchJson(`${g}/messages/${m.id}?$select=internetMessageHeaders,subject,from`, { headers: auth });
  if (!full.ok) throw new Error(`Graph read failed: ${full.status}`);
  const data = await full.json() as { internetMessageHeaders?: { name: string; value: string }[]; subject?: string; from?: { emailAddress?: { address?: string } } };
  const h = headerMap(data.internetMessageHeaders ?? []);

  let status: Placement; let detail: string | null = null;
  if (m.parentFolderId === folders.junk) status = "spam";
  else if (m.parentFolderId === folders.inbox) {
    const other = m.inferenceClassification === "other";
    status = other ? "other_tab" : "inbox";
    detail = other ? "Other tab" : "Focused";
  } else { status = "other_tab"; detail = "Moved out of the inbox by a rule"; }

  for (const { id } of found) {
    await fetchJson(`${g}/messages/${id}`, { method: "DELETE", headers: auth }).catch(() => undefined);
  }
  return {
    status, detail,
    fromAddress: data.from?.emailAddress?.address ?? emailOnly(h.get("from")),
    subject: data.subject ?? null,
    auth: parseAuth(h.get("authentication-results") ?? null),
    scl: parseScl(h),
    receivedAt: m.receivedDateTime ?? null,
  };
}

// ── IMAP: Yahoo, AOL, iCloud, and Gmail with an app password ─────────────────

async function readImap(seed: ImapSeed, code: string): Promise<SeedHit | null> {
  const client = new ImapFlow({
    host: seed.host, port: seed.port ?? 993, secure: true,
    auth: { user: seed.user ?? seed.address, pass: seed.pass },
    logger: false, socketTimeout: TIMEOUT_MS, connectionTimeout: TIMEOUT_MS,
  });
  await client.connect();
  try {
    const isGmail = /(^|\.)gmail\.com$/i.test(seed.host);
    const boxes = await client.list();
    const junk = boxes.find(b => b.specialUse === "\\Junk")?.path
      ?? boxes.find(b => /^(bulk|spam|junk)/i.test(b.name))?.path;

    // Gmail: search All Mail with Gmail's own syntax so tabs can be told apart.
    if (isGmail) {
      const all = boxes.find(b => b.specialUse === "\\All")?.path ?? "[Gmail]/All Mail";
      const lock = await client.getMailboxLock(all);
      try {
        const q = async (extra: string) => (await client.search({ gmraw: `"${code}" ${extra}` }, { uid: true })) || [];
        const hits = await q("");
        if (!hits.length) {
          // Spam is not in All Mail; check it separately.
          if (!junk) return null;
        } else {
          const inInbox = (await q("in:inbox")).length > 0;
          const promo = (await q("category:promotions")).length > 0;
          const otherTab = inInbox && (await q("{category:updates category:social category:forums}")).length > 0;
          const status: Placement = promo ? "promotions" : otherTab ? "other_tab" : inInbox ? "inbox" : "other_tab";
          const detail = otherTab ? "Updates, Social or Forums tab" : status === "inbox" ? "Inbox" : !inInbox && !promo ? "Skipped the inbox (archived by a filter)" : null;
          const hit = await headersOf(client, hits[0], status, detail);
          await client.messageDelete(hits, { uid: true }).catch(() => undefined);
          return hit;
        }
      } finally { lock.release(); }
    }

    const folders: [string, Placement][] = [["INBOX", "inbox"], ...(junk ? [[junk, "spam"] as [string, Placement]] : [])];
    for (const [path, status] of isGmail ? folders.slice(1) : folders) {
      const lock = await client.getMailboxLock(path);
      try {
        const uids = (await client.search({ or: [{ subject: code }, { body: code }] }, { uid: true })) || [];
        if (uids.length) {
          const hit = await headersOf(client, uids[0], status, null);
          await client.messageDelete(uids, { uid: true }).catch(() => undefined);
          return hit;
        }
      } finally { lock.release(); }
    }
    return null;
  } finally {
    await client.logout().catch(() => undefined);
  }
}

async function headersOf(client: ImapFlow, uid: number, status: Placement, detail: string | null): Promise<SeedHit> {
  const msg = await client.fetchOne(String(uid), { headers: true, envelope: true, internalDate: true }, { uid: true });
  const h = msg && msg.headers ? parseRawHeaders(msg.headers.toString("utf8")) : new Map<string, string>();
  const from = msg ? msg.envelope?.from?.[0]?.address : undefined;
  const date = msg ? msg.internalDate : undefined;
  const subject = msg ? msg.envelope?.subject : undefined;
  return {
    status, detail,
    fromAddress: from ?? emailOnly(h.get("from")),
    subject: subject ?? h.get("subject") ?? null,
    auth: parseAuth(h.get("authentication-results") ?? null),
    scl: parseScl(h),
    receivedAt: date ? new Date(date).toISOString() : null,
  };
}

// ── dispatch ─────────────────────────────────────────────────────────────────

export function readSeed(seed: Seed, code: string): Promise<SeedHit | null> {
  switch (seed.kind) {
    case "gmail-api": return readGmailApi(seed, code);
    case "graph": return readGraph(seed, code);
    case "imap": return readImap(seed, code);
  }
}

/** Confirms a seed's credentials work, without touching any mail. */
export async function probeSeed(seed: Seed): Promise<void> {
  if (seed.kind === "gmail-api") {
    const t = await accessToken("google", seed.refreshToken);
    const r = await fetchJson("https://gmail.googleapis.com/gmail/v1/users/me/profile", { headers: { Authorization: `Bearer ${t}` } });
    if (!r.ok) throw new Error(`Gmail profile ${r.status}`);
  } else if (seed.kind === "graph") {
    const t = await accessToken("microsoft", seed.refreshToken);
    const r = await fetchJson("https://graph.microsoft.com/v1.0/me/mailFolders/inbox?$select=id", { headers: { Authorization: `Bearer ${t}` } });
    if (!r.ok) throw new Error(`Graph inbox ${r.status}`);
  } else {
    const c = new ImapFlow({ host: seed.host, port: seed.port ?? 993, secure: true, auth: { user: seed.user ?? seed.address, pass: seed.pass }, logger: false, connectionTimeout: TIMEOUT_MS });
    await c.connect();
    await c.logout();
  }
}

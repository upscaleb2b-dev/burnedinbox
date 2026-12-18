// Seed inboxes for the placement test. They are configured in one env var,
// PLACEMENT_SEEDS, holding a JSON array. Credentials live in that JSON, so it
// must only ever be set as an encrypted env var, never committed.
//
// Kinds:
//   gmail-api  Gmail or Google Workspace, read with the Gmail API (OAuth refresh token)
//   graph      Outlook.com, Hotmail or Microsoft 365, read with Microsoft Graph (OAuth refresh token)
//   imap       Anything with IMAP and an app password: Yahoo, AOL, iCloud, or Gmail
//              (imap.gmail.com gets Gmail's own search so Promotions can be detected)

export type SeedKind = "gmail-api" | "graph" | "imap";

export interface SeedBase {
  id: string;        // stable id, e.g. "gmail-1"; results are stored against it
  address: string;   // the address visitors send to
  provider: string;  // shown in results, e.g. "Gmail", "Google Workspace", "Outlook.com", "Microsoft 365", "Yahoo"
}
export interface GmailApiSeed extends SeedBase { kind: "gmail-api"; refreshToken: string }
export interface GraphSeed extends SeedBase { kind: "graph"; refreshToken: string }
export interface ImapSeed extends SeedBase {
  kind: "imap";
  host: string;
  port?: number;     // default 993
  user?: string;     // default: address
  pass: string;      // app password
}
export type Seed = GmailApiSeed | GraphSeed | ImapSeed;

/** What a seed must never expose to the browser. */
export type PublicSeed = Pick<SeedBase, "id" | "address" | "provider">;

let cached: Seed[] | null = null;

export function getSeeds(): Seed[] {
  if (cached) return cached;
  const raw = process.env.PLACEMENT_SEEDS;
  if (!raw) return (cached = []);
  try {
    const parsed = JSON.parse(raw) as Seed[];
    cached = parsed.filter(s =>
      s && typeof s.id === "string" && typeof s.address === "string" && typeof s.provider === "string" &&
      (s.kind === "gmail-api" || s.kind === "graph" ? typeof s.refreshToken === "string" : s.kind === "imap" && typeof s.host === "string" && typeof s.pass === "string"),
    );
  } catch {
    console.error("PLACEMENT_SEEDS is not valid JSON");
    cached = [];
  }
  return cached;
}

export function publicSeeds(): PublicSeed[] {
  return getSeeds().map(({ id, address, provider }) => ({ id, address, provider }));
}

/** The test is offered only when it is switched on and can actually run. */
export function placementEnabled(): boolean {
  return process.env.PLACEMENT_ENABLED === "1" && !!process.env.DATABASE_URL && getSeeds().length > 0;
}

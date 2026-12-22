// The placement test runs on a separate service. BurnedInbox shows it at its
// own address: these helpers pass a request through and the answer back.
// PLACEMENT_ENGINE_URL and PLACEMENT_PROXY_KEY are server-side only.

// Set to 1 once the test is open, and redeploy: pages built ahead of time stop
// saying "coming soon", and the test, plugin and partner pages join the menus.
export const PLACEMENT_LIVE = process.env.NEXT_PUBLIC_PLACEMENT_LIVE === "1";

export function engineUrl(): string | null {
  const u = (process.env.PLACEMENT_ENGINE_URL ?? "").trim().replace(/\/+$/, "");
  return /^https?:\/\/[^/]+$/.test(u) ? u : null;
}

// Seed sign-ins and partners' embeds belong to the service's own host.
const PRIVATE = /^\/placement\/(oauth|embed)(\/|$)/;

const SEND = ["accept", "content-type", "user-agent", "mcp-protocol-version"];
const RETURN = ["content-type", "content-disposition", "content-security-policy", "cache-control", "referrer-policy", "x-content-type-options", "x-robots-tag", "allow"];
const MAX_BODY = 64_000;

export async function toEngine(request: Request, path: string): Promise<Response> {
  const base = engineUrl();
  if (!base) return Response.json({ detail: "The placement test isn't open yet." }, { status: 503 });
  const url = new URL(path, base);
  if (url.origin !== new URL(base).origin || !url.pathname.startsWith("/placement") || PRIVATE.test(url.pathname)) return new Response("Not found", { status: 404 });
  url.search = new URL(request.url).search;

  const headers = new Headers();
  for (const h of SEND) { const v = request.headers.get(h); if (v) headers.set(h, v); }
  headers.set("x-placement-key", process.env.PLACEMENT_PROXY_KEY ?? "");
  // Vercel sets these itself, so a visitor can't choose their own.
  const ip = request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-real-ip") ?? "";
  headers.set("x-client-ip", ip.split(",")[0].trim());

  let body: ArrayBuffer | undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    body = await request.arrayBuffer();
    if (body.byteLength > MAX_BODY) return Response.json({ detail: "That's too large." }, { status: 413 });
  }
  let res: Response;
  try {
    res = await fetch(url, { method: request.method, headers, body: body?.byteLength ? body : undefined, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(50_000) });
  } catch {
    return Response.json({ detail: "The placement test isn't answering. Try again in a minute." }, { status: 502 });
  }
  const out = new Headers();
  for (const h of RETURN) { const v = res.headers.get(h); if (v) out.set(h, v); }
  return new Response(res.status === 204 || res.status === 304 ? null : res.body, { status: res.status, headers: out });
}

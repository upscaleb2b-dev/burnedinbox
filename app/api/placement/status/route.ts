import { toEngine } from "@/lib/engine";

export const dynamic = "force-dynamic";

// Lets /test decide whether to offer the placement test.
export async function GET(request: Request) {
  const res = await toEngine(request, "/placement/api/status");
  const s = res.ok ? await res.json().catch(() => null) : null;
  return Response.json({ live: s?.live === true });
}

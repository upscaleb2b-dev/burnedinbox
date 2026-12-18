import { NextRequest, NextResponse } from "next/server";
import { placementEnabled } from "@/lib/placement/seeds";
import { createTest, hashIp, RateLimited } from "@/lib/placement/tests";

const DOMAIN_RE = /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

// Starts a placement test: returns its id. Seed addresses and the test code are
// read from GET /api/placement/[id], so they are only handed out per test.
export async function POST(req: NextRequest) {
  if (!placementEnabled()) return NextResponse.json({ error: "Placement tests aren't live yet." }, { status: 503 });
  let domain = "";
  try {
    const body = await req.json() as { domain?: unknown };
    domain = typeof body.domain === "string" ? body.domain.trim().toLowerCase() : "";
  } catch { /* fall through */ }
  domain = domain.includes("@") ? domain.split("@")[1] : domain.replace(/^https?:\/\//, "").split("/")[0];
  if (!DOMAIN_RE.test(domain)) return NextResponse.json({ error: "Enter a valid domain, like yourcompany.com." }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  try {
    const { id } = await createTest(domain, hashIp(ip));
    return NextResponse.json({ id });
  } catch (e) {
    if (e instanceof RateLimited) return NextResponse.json({ error: e.message }, { status: 429 });
    console.error("placement create failed", e);
    return NextResponse.json({ error: "Couldn't start the test. Try again." }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getSeeds } from "@/lib/placement/seeds";
import { probeSeed } from "@/lib/placement/readers";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

// Admin check that every seed's credentials still work (tokens get revoked,
// app passwords get reset). Send "Authorization: Bearer $PLACEMENT_ADMIN_TOKEN".
export async function GET(req: NextRequest) {
  const token = process.env.PLACEMENT_ADMIN_TOKEN;
  if (!token || req.headers.get("authorization") !== `Bearer ${token}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const seeds = getSeeds();
  const results = await Promise.all(seeds.map(async s => {
    try { await probeSeed(s); return { id: s.id, provider: s.provider, address: s.address, ok: true }; }
    catch (e) { return { id: s.id, provider: s.provider, address: s.address, ok: false, error: e instanceof Error ? e.message : String(e) }; }
  }));
  return NextResponse.json({ enabled: process.env.PLACEMENT_ENABLED === "1", database: !!process.env.DATABASE_URL, seeds: results });
}

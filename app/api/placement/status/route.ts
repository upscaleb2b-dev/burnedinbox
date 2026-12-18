import { NextResponse } from "next/server";
import { placementEnabled, publicSeeds } from "@/lib/placement/seeds";

export const dynamic = "force-dynamic";

// Lets the test page decide whether to offer the placement test. Never
// returns addresses; those are handed out per test.
export function GET() {
  const enabled = placementEnabled();
  const providers = enabled ? [...new Set(publicSeeds().map(s => s.provider))] : [];
  return NextResponse.json({ enabled, providers, seeds: enabled ? publicSeeds().length : 0 });
}

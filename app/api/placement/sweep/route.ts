import { NextRequest, NextResponse } from "next/server";
import { placementEnabled } from "@/lib/placement/seeds";
import { sweep } from "@/lib/placement/tests";

export const maxDuration = 60;

// Daily cron (vercel.json): finishes tests whose visitors left early, which
// also deletes their messages from the seed inboxes. Vercel sends
// "Authorization: Bearer $CRON_SECRET" on cron calls.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!placementEnabled()) return NextResponse.json({ swept: 0, enabled: false });
  return NextResponse.json({ swept: await sweep() });
}

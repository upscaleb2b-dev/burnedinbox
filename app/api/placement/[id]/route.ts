import { NextRequest, NextResponse } from "next/server";
import { checkTest, getTest } from "@/lib/placement/tests";

export const maxDuration = 30;

// Returns a test's state. While the test is open, each call also reads the
// seed inboxes that haven't reported (throttled inside checkTest).
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const before = await getTest(id);
    if (!before) return NextResponse.json({ error: "Test not found." }, { status: 404 });
    if (!before.complete) await checkTest(id).catch(e => console.error("placement check failed", e));
    const test = await getTest(id);
    return NextResponse.json(test, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("placement read failed", e);
    return NextResponse.json({ error: "Couldn't load the test." }, { status: 500 });
  }
}

import { toEngine } from "@/lib/engine";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// The plugin's address for Claude and ChatGPT (MCP, no sign-in).
export function POST(request: Request) {
  return toEngine(request, "/placement/mcp");
}

// Someone who opens the address in a browser gets the set-up page.
export function GET(request: Request) {
  if ((request.headers.get("accept") ?? "").includes("text/html")) return Response.redirect(new URL("/plugin", request.url), 307);
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}

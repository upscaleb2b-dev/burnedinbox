import { engineUrl, toEngine } from "@/lib/engine";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Ctx = { params: Promise<{ path?: string[] }> };

async function pass(request: Request, { params }: Ctx) {
  const { path } = await params;
  // Until the service is connected, the domain check is the page to be on.
  if (!path && !engineUrl()) return Response.redirect(new URL("/test", request.url), 307);
  return toEngine(request, ["/placement", ...(path ?? []).map(encodeURIComponent)].join("/"));
}

export { pass as GET, pass as POST, pass as DELETE };

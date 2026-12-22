export const dynamic = "force-dynamic";

// OpenAI reads this to check we own the domain when the plugin is submitted.
export function GET() {
  const token = (process.env.OPENAI_APPS_CHALLENGE ?? "").trim();
  return new Response(token || "Not found", { status: token ? 200 : 404, headers: { "content-type": "text/plain; charset=utf-8" } });
}

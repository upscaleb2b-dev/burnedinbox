import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { engineUrl, toEngine } from "../lib/engine.ts";

const real = globalThis.fetch;
let calls;
beforeEach(() => {
  process.env.PLACEMENT_ENGINE_URL = "https://engine.test/";
  process.env.PLACEMENT_PROXY_KEY = "secret";
  calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), ...init });
    return new Response("ok", { status: 201, headers: { "content-type": "text/plain", "set-cookie": "a=b", server: "x", "content-security-policy": "default-src 'none'" } });
  };
});
afterEach(() => { globalThis.fetch = real; });
const req = (url, init) => new Request(`https://burnedinbox.com${url}`, init);

test("passes the request, the visitor's address and the key, and nothing else", async () => {
  const r = await toEngine(req("/placement/api/tests?x=1", { method: "POST", body: "{}", headers: { cookie: "s=1", authorization: "Bearer t", "content-type": "application/json", "x-client-ip": "6.6.6.6", "x-placement-key": "guess", "x-vercel-forwarded-for": "1.2.3.4" } }), "/placement/api/tests");
  const [c] = calls;
  assert.equal(c.url, "https://engine.test/placement/api/tests?x=1");
  assert.equal(c.headers.get("x-client-ip"), "1.2.3.4");
  assert.equal(c.headers.get("x-placement-key"), "secret");
  assert.equal(c.headers.get("cookie"), null);
  assert.equal(c.headers.get("authorization"), null);
  assert.equal(r.status, 201);
  assert.equal(r.headers.get("set-cookie"), null);
  assert.equal(r.headers.get("content-security-policy"), "default-src 'none'");
});

test("reaches only the placement pages", async () => {
  for (const p of ["/api/fleet/me", "/placement/../api/fleet/me", "/placement/%2e%2e/api/auth/login", "//evil.test/placement", "/placement/oauth/google", "/placement/embed"]) {
    const r = await toEngine(req("/x"), p);
    assert.equal(r.status, 404, p);
  }
  assert.equal(calls.length, 0);
});

test("says so when the service is missing, down or sent too much", async () => {
  assert.equal((await toEngine(req("/x", { method: "POST", body: "x".repeat(70_000) }), "/placement/mcp")).status, 413);
  globalThis.fetch = async () => { throw new Error("down"); };
  assert.equal((await toEngine(req("/x"), "/placement")).status, 502);
  delete process.env.PLACEMENT_ENGINE_URL;
  assert.equal(engineUrl(), null);
  assert.equal((await toEngine(req("/x"), "/placement")).status, 503);
});

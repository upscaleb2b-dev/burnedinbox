#!/usr/bin/env node
// Connects one seed inbox and prints its PLACEMENT_SEEDS entry.
//
//   GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… node scripts/placement-oauth.mjs google
//   MS_CLIENT_ID=… MS_CLIENT_SECRET=…         node scripts/placement-oauth.mjs microsoft
//
// Open the printed URL in a browser, sign in AS THE SEED INBOX (use a private
// window so you don't connect your own account), and approve. The script
// prints a JSON entry to paste into the PLACEMENT_SEEDS array. The refresh
// token in it is a secret: put it only in the Vercel env var, never in git.
//
// Register this redirect URI on the OAuth app first:
//   http://localhost:53682/callback
import http from "node:http";
import { randomBytes } from "node:crypto";

const PORT = 53682;
const REDIRECT = `http://localhost:${PORT}/callback`;
const which = process.argv[2];

const cfg = {
  google: {
    id: process.env.GOOGLE_CLIENT_ID, secret: process.env.GOOGLE_CLIENT_SECRET,
    auth: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    params: { scope: "https://www.googleapis.com/auth/gmail.modify", access_type: "offline", prompt: "consent" },
    kind: "gmail-api",
    whoami: async t => (await (await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", { headers: { Authorization: `Bearer ${t}` } })).json()).emailAddress,
  },
  microsoft: {
    id: process.env.MS_CLIENT_ID, secret: process.env.MS_CLIENT_SECRET,
    auth: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
    token: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    params: { scope: "offline_access Mail.ReadWrite User.Read", prompt: "select_account" },
    kind: "graph",
    whoami: async t => {
      const me = await (await fetch("https://graph.microsoft.com/v1.0/me", { headers: { Authorization: `Bearer ${t}` } })).json();
      return me.mail || me.userPrincipalName;
    },
  },
}[which];

if (!cfg) { console.error("Usage: node scripts/placement-oauth.mjs google|microsoft"); process.exit(1); }
if (!cfg.id || !cfg.secret) { console.error(`Set ${which === "google" ? "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET" : "MS_CLIENT_ID and MS_CLIENT_SECRET"} first.`); process.exit(1); }

const state = randomBytes(12).toString("hex");
const url = `${cfg.auth}?${new URLSearchParams({ client_id: cfg.id, redirect_uri: REDIRECT, response_type: "code", state, ...cfg.params })}`;

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, REDIRECT);
  if (u.pathname !== "/callback") { res.statusCode = 404; return res.end(); }
  if (u.searchParams.get("state") !== state) { res.end("State mismatch. Start again."); return; }
  const code = u.searchParams.get("code");
  if (!code) { res.end(`Error: ${u.searchParams.get("error_description") ?? u.searchParams.get("error")}`); return; }
  try {
    const tr = await fetch(cfg.token, { method: "POST", body: new URLSearchParams({ client_id: cfg.id, client_secret: cfg.secret, code, redirect_uri: REDIRECT, grant_type: "authorization_code", ...(which === "microsoft" ? { scope: cfg.params.scope } : {}) }) });
    const tok = await tr.json();
    if (!tok.refresh_token) throw new Error(JSON.stringify(tok));
    const address = await cfg.whoami(tok.access_token);
    res.end(`Connected ${address}. You can close this tab and go back to the terminal.`);
    const provider = which === "google" ? (address.endsWith("@gmail.com") ? "Gmail" : "Google Workspace") : (/@(outlook|hotmail|live)\./i.test(address) ? "Outlook.com" : "Microsoft 365");
    console.log("\nAdd this entry to PLACEMENT_SEEDS (rename id/provider if you like):\n");
    console.log(JSON.stringify({ id: `${provider.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${address.split("@")[0]}`, address, provider, kind: cfg.kind, refreshToken: tok.refresh_token }));
    console.log();
  } catch (e) {
    res.end("Token exchange failed; see the terminal.");
    console.error("Token exchange failed:", e.message);
  } finally {
    server.close();
  }
});

server.listen(PORT, () => {
  console.log(`Open this URL in a private browser window and sign in as the seed inbox:\n\n${url}\n`);
});

# Free inbox placement test

The visitor sends their real campaign email to BurnedInbox's seed inboxes with
a test code in it. BurnedInbox reads each seed inbox, records which folder the
email landed in and the authentication results the receiver saw, then deletes
the email.

The test stays switched off, and `/test` keeps its "coming soon" copy, until
`PLACEMENT_ENABLED=1`, a database and at least one seed are configured.

## How it works

| Piece | File |
|---|---|
| Seed config (env JSON) | `lib/placement/seeds.ts` |
| Mailbox readers: Gmail API, Microsoft Graph, IMAP | `lib/placement/readers.ts` |
| Test lifecycle: create, check, finish, sweep | `lib/placement/tests.ts` |
| Database (Postgres via Neon HTTP; tables created on first use) | `lib/placement/db.ts` |
| Start a test | `POST /api/placement` `{ domain }` |
| Read a test (also triggers a check while it is open) | `GET /api/placement/[id]` |
| Is it live? (no addresses) | `GET /api/placement/status` |
| Daily cleanup of abandoned tests | `GET /api/placement/sweep` (Vercel cron in `vercel.json`) |
| Seed credential check | `GET /api/placement/seeds-health` |
| Results page (noindex) | `/placement/[id]` |
| Connect a seed (gets the OAuth refresh token) | `scripts/placement-oauth.mjs` |

- A test gets a code like `BIK7X2M9QD`. Seed addresses and the code are only
  handed out per test.
- While someone watches the results page, it polls every 15 seconds. Each poll
  reads the seeds that haven't reported, at most once every 12 seconds per test.
- The window is 20 minutes (`PLACEMENT_WINDOW_MINUTES`). Seeds that haven't
  received the email by then count as "not received".
- Each seed's result is one of these:
  - **inbox**: Gmail Primary, or Outlook Focused.
  - **promotions**: Gmail Promotions tab.
  - **other_tab**: Gmail Updates, Social or Forums tab, Outlook Other, or skipped the inbox.
  - **spam**: Gmail Spam, Outlook Junk, or Yahoo Bulk.
  - **missing**: never arrived within the window.
- Readers never move mail. Moving a message out of spam would train the
  filter, so the email is read and deleted.
- Limits: 5 tests per IP per hour and 10 per domain per day. IPs are stored
  only as salted hashes.
- Stored per result: folder, From address, subject (first 200 characters),
  SPF/DKIM/DMARC verdicts and Microsoft SCL. Tests are deleted after 90 days.

## Environment variables

Set these in Vercel (Production). Mark the credential ones as sensitive.

| Variable | What |
|---|---|
| `PLACEMENT_ENABLED` | `1` to switch the test on |
| `DATABASE_URL` | Neon / Vercel Postgres connection string |
| `PLACEMENT_SEEDS` | JSON array of seeds (format below). **Contains secrets** |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth app for Gmail and Workspace seeds |
| `MS_CLIENT_ID`, `MS_CLIENT_SECRET` | Entra app for Outlook.com and Microsoft 365 seeds |
| `CRON_SECRET` | Any long random string. Vercel sends it to the sweep cron |
| `PLACEMENT_ADMIN_TOKEN` | Any long random string, for `seeds-health` |
| `PLACEMENT_SALT` | Any random string, used for hashing IPs |
| `PLACEMENT_WINDOW_MINUTES` | Optional. Default 20 |

`PLACEMENT_SEEDS` example:

```json
[
  {"id":"gmail-1","address":"x@gmail.com","provider":"Gmail","kind":"gmail-api","refreshToken":"…"},
  {"id":"gws-1","address":"x@seed-domain.com","provider":"Google Workspace","kind":"gmail-api","refreshToken":"…"},
  {"id":"outlook-1","address":"x@outlook.com","provider":"Outlook.com","kind":"graph","refreshToken":"…"},
  {"id":"m365-1","address":"x@seed-tenant.com","provider":"Microsoft 365","kind":"graph","refreshToken":"…"},
  {"id":"yahoo-1","address":"x@yahoo.com","provider":"Yahoo","kind":"imap","host":"imap.mail.yahoo.com","pass":"app-password"},
  {"id":"aol-1","address":"x@aol.com","provider":"AOL","kind":"imap","host":"imap.aol.com","pass":"app-password"},
  {"id":"icloud-1","address":"x@icloud.com","provider":"iCloud","kind":"imap","host":"imap.mail.me.com","user":"x","pass":"app-specific-password"}
]
```

The `provider` value is what visitors see. Seeds can be added or removed at any
time; a test only uses the seeds that existed when it started.

## Setup, step by step

1. **Database.** In Vercel, open Storage, create a Neon Postgres database, and
   connect it to the project. That sets `DATABASE_URL`.
2. **Seed inboxes.** A good first set is about 10–12:
   - 2 personal Gmail
   - 2 Google Workspace, on a domain used for nothing else
   - 2 Outlook.com or Hotmail
   - 2 Microsoft 365, on a tenant used for nothing else
   - 1–2 Yahoo
   - 1 AOL
   - 1 iCloud

   Rules for seeds:
   - Never run warmup on them, never reply from them, and never sign them up for anything.
   - Leave the Gmail inbox tabs at their defaults.
   - Use a long random-looking local part, so the addresses aren't guessable.
3. **Google OAuth app** (Google Cloud Console → APIs & Services):
   - Enable the Gmail API.
   - Create an OAuth client of type *Web application* with the redirect URI
     `http://localhost:53682/callback`.
   - Consent screen: set the app to **In production**. In *Testing* mode,
     refresh tokens expire after 7 days. The app will be unverified, which is
     fine: only you sign in to it, and you'll click through a warning.
   - For the Workspace seeds, you can make a second, *Internal* app inside that
     Workspace org instead. Internal apps need no verification.
4. **Microsoft app** (Entra admin center → App registrations):
   - Supported account types: *any org directory and personal Microsoft accounts*.
   - Redirect URI (Web): `http://localhost:53682/callback`.
   - Create a client secret.
   - API permissions: delegated `Mail.ReadWrite`, `offline_access`, `User.Read`.
   - Client secrets expire (24 months at most). Put a renewal in the calendar.
5. **Connect each OAuth seed.** For each one, run the matching command, open
   the URL it prints in a private window, and sign in as that seed:

   ```bash
   GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… node scripts/placement-oauth.mjs google
   MS_CLIENT_ID=… MS_CLIENT_SECRET=… node scripts/placement-oauth.mjs microsoft
   ```

   Paste the printed entry into `PLACEMENT_SEEDS`.
6. **IMAP seeds** (Yahoo, AOL, iCloud): turn on two-step verification, create
   an app password, and add an `imap` entry. Outlook.com no longer accepts IMAP
   passwords, so Outlook seeds must use `graph`.
7. **Check the seeds:**

   ```bash
   curl -H "Authorization: Bearer $PLACEMENT_ADMIN_TOKEN" https://burnedinbox.com/api/placement/seeds-health
   ```

   Every seed should say `"ok": true`.
8. **Run one test yourself**, then set `PLACEMENT_ENABLED=1` and redeploy.
9. **Update the copy that says "coming soon":**
   - the homepage banner and hero (`app/page.tsx`)
   - `lib/faqs.ts`
   - `app/llms.txt/route.ts`
   - the `/test` metadata (`app/test/layout.tsx`)

## Running it

- Check `seeds-health` weekly. Tokens get revoked, app passwords get reset, and
  consumer accounts sometimes get locked.
- Rotate seed addresses every few months. Bulk senders learn and suppress known
  seed lists, which would make results look better than real placement.
- The sweep cron runs daily at 04:17 UTC, which the Vercel Hobby plan allows.
  It finishes tests whose visitors left early and deletes their messages.

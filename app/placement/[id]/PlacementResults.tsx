"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Flame, ArrowLeft, Copy, Check, RefreshCw, AlertTriangle, Clock, Inbox, ArrowRight } from "lucide-react";
import { track } from "@/lib/track";
import type { PlacementTest, SeedResult, ResultStatus } from "@/lib/placement/tests";

const POLL_MS = 15_000;

const STATUS: Record<ResultStatus, { label: string; color: string; bg: string }> = {
  inbox:      { label: "Inbox",        color: "var(--green)",  bg: "var(--green-dim)" },
  promotions: { label: "Promotions",   color: "var(--yellow)", bg: "var(--yellow-dim)" },
  other_tab:  { label: "Other tab",    color: "var(--yellow)", bg: "var(--yellow-dim)" },
  spam:       { label: "Spam / Junk",  color: "var(--red)",    bg: "var(--red-dim)" },
  missing:    { label: "Not received", color: "var(--ink-3)",  bg: "var(--paper-3)" },
  pending:    { label: "Waiting",      color: "var(--ink-4)",  bg: "var(--paper-3)" },
};

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="btn btn-ghost"
      style={{ fontSize: 12, padding: "6px 10px" }}
      onClick={() => { navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); }).catch(() => undefined); }}
    >
      {done ? <Check size={12} /> : <Copy size={12} />} {done ? "Copied" : label}
    </button>
  );
}

function AuthBadge({ name, value }: { name: string; value: string | null }) {
  if (!value) return null;
  const ok = value === "pass";
  return (
    <span className="mono" style={{ fontSize: 10, fontWeight: 600, padding: "2px 6px", borderRadius: 4, color: ok ? "var(--green)" : "var(--red)", background: ok ? "var(--green-dim)" : "var(--red-dim)", textTransform: "uppercase" }}>
      {name} {value}
    </span>
  );
}

function ResultRow({ r }: { r: SeedResult }) {
  const s = STATUS[r.status];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 180px", minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>{r.provider}</p>
        <p style={{ fontSize: 12, color: "var(--ink-4)", marginTop: 2 }}>
          {[r.detail ?? (r.status === "pending" ? "Looking for your email…" : r.status === "missing" ? "Didn't arrive within the test window" : null), r.scl !== null ? `Microsoft SCL ${r.scl}` : null].filter(Boolean).join(" · ")}
        </p>
      </div>
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
        <AuthBadge name="SPF" value={r.auth?.spf ?? null} />
        <AuthBadge name="DKIM" value={r.auth?.dkim ?? null} />
        <AuthBadge name="DMARC" value={r.auth?.dmarc ?? null} />
      </div>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 100, color: s.color, background: s.bg, whiteSpace: "nowrap" }}>
        {r.status === "pending" && <span className="spin" style={{ width: 10, height: 10, border: "2px solid var(--border-2)", borderTopColor: "var(--ink-3)", borderRadius: "50%" }} />}
        {s.label}
      </span>
    </div>
  );
}

function minutesLeft(expiresAt: string, now: number) {
  const ms = Math.max(0, new Date(expiresAt).getTime() - now);
  const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Turns results into next steps on the matching /problems pages. */
function nextSteps(t: PlacementTest) {
  const received = t.results.filter(r => r.status !== "pending" && r.status !== "missing");
  const authFail = received.some(r => (["spf", "dkim", "dmarc"] as const).some(k => r.auth?.[k] && r.auth[k] !== "pass" && r.auth[k] !== "none"));
  const spamAt = (re: RegExp) => received.some(r => r.status === "spam" && re.test(r.provider));
  const steps: { href: string; label: string }[] = [];
  if (authFail) steps.push({ href: "/problems/spf-dkim-dmarc-failing", label: "Authentication failed on at least one provider: fix SPF, DKIM or DMARC first" });
  if (spamAt(/gmail|google/i)) steps.push({ href: "/problems/google-workspace-emails-going-to-spam", label: "Landed in Gmail spam: work through the Gmail checks" });
  if (spamAt(/outlook|microsoft|hotmail|365/i)) steps.push({ href: "/problems/outlook-emails-going-to-junk", label: "Landed in Outlook junk: read the SCL and Microsoft checks" });
  if (received.some(r => r.status === "spam") && !steps.length) steps.push({ href: "/problems/cold-email-going-to-spam", label: "Landed in spam: work the causes cheapest first" });
  if (t.summary.missing > 0) steps.push({ href: "/problems/high-bounce-rate", label: "Some never arrived: check your sending tool for bounces and read the codes" });
  if (!steps.length) steps.push({ href: "/problems/reply-rate-dropped", label: "Placement looks fine: if replies are still low, look at list, offer and copy" });
  return steps;
}

export default function PlacementResults({ id }: { id: string }) {
  const [test, setTest] = useState<PlacementTest | null>(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [restarting, setRestarting] = useState(false);
  const reported = useRef(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/placement/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Couldn't load this test."); return; }
      setTest(data as PlacementTest);
    } catch { setError("Couldn't reach the server. Retrying…"); }
  }, [id]);

  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);
  useEffect(() => {
    if (test?.complete) return;
    const poll = setInterval(load, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(poll); clearInterval(tick); };
  }, [load, test?.complete]);

  useEffect(() => {
    if (!test?.complete || reported.current) return;
    reported.current = true;
    const { summary: s } = test;
    const inboxShare = s.total ? (s.inbox + s.promotions + s.otherTab) / s.total : 0;
    track("bi_diagnostic_complete", { tool_name: "placement_test", inbox_band: inboxShare >= 0.8 ? "80+" : inboxShare >= 0.5 ? "50-79" : "0-49", spam: s.spam, missing: s.missing });
  }, [test]);

  const runAgain = async () => {
    if (!test) return;
    setRestarting(true);
    track("bi_diagnostic_start", { tool_name: "placement_test", repeat: true });
    const res = await fetch("/api/placement", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: test.domain }) });
    const data = await res.json();
    if (res.ok) location.href = `/placement/${data.id}`;
    else { setError(data.error ?? "Couldn't start another test."); setRestarting(false); }
  };

  const s = test?.summary;
  const received = s ? s.total - s.pending - s.missing : 0;
  const mismatched = test?.results.find(r => r.fromAddress && !r.fromAddress.toLowerCase().endsWith("@" + test.domain) && !r.fromAddress.toLowerCase().endsWith("." + test.domain));

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper-2)" }}>
      <nav style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.96)", position: "sticky", top: 0, zIndex: 50, padding: "0 16px", height: 54, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <div style={{ width: 26, height: 26, background: "var(--red)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}><Flame size={13} color="#fff" /></div>
          <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.3px", color: "var(--ink)" }}>burned<span style={{ color: "var(--red)" }}>inbox</span></span>
        </Link>
        <Link href="/test" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--ink-3)", textDecoration: "none" }}><ArrowLeft size={13} /> Domain check</Link>
      </nav>

      <main style={{ maxWidth: 680, margin: "0 auto", padding: "32px 16px 64px", display: "flex", flexDirection: "column", gap: 12 }}>
        {error && !test && (
          <div className="card" style={{ padding: 24, display: "flex", gap: 10, alignItems: "center", color: "var(--red)" }}><AlertTriangle size={16} /> {error}</div>
        )}
        {!test && !error && <div className="card" style={{ padding: 24, color: "var(--ink-4)", fontSize: 14 }}>Loading test…</div>}

        {test && s && (
          <>
            <div>
              <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--red)", marginBottom: 8 }}>Inbox placement test</p>
              <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.5rem, 3.4vw, 2rem)", color: "var(--ink)", letterSpacing: "-0.02em", lineHeight: 1.2 }}>
                {test.complete ? <>Where {test.domain} landed</> : <>Send your email to {s.total} seed inboxes</>}
              </h1>
            </div>

            {/* Instructions, until the window closes */}
            {!test.complete && (
              <div className="card" style={{ padding: 22 }}>
                <ol style={{ margin: "0 0 16px 18px", display: "flex", flexDirection: "column", gap: 8 }}>
                  <li style={{ fontSize: 14, color: "var(--ink-3)", lineHeight: 1.6 }}>From the inbox you send campaigns with, send your <strong>real campaign email</strong>: same copy, links and signature.</li>
                  <li style={{ fontSize: 14, color: "var(--ink-3)", lineHeight: 1.6 }}>Put this code anywhere in the <strong>subject or body</strong>, so we can find it.</li>
                  <li style={{ fontSize: 14, color: "var(--ink-3)", lineHeight: 1.6 }}>Send <strong>one email per address</strong>, as a campaign would. Don&apos;t CC or BCC them together.</li>
                </ol>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", padding: "12px 14px", borderRadius: 10, background: "var(--paper-2)", border: "1px dashed var(--border-2)", marginBottom: 14 }}>
                  <span className="mono" style={{ fontSize: 22, fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink)" }}>{test.code}</span>
                  <CopyButton text={test.code} label="Copy code" />
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--ink-4)" }}>Seed addresses</p>
                  <CopyButton text={test.results.map(r => r.address).join(", ")} label="Copy all" />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {test.results.map(r => (
                    <div key={r.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                      <span className="mono" style={{ color: "var(--ink)", wordBreak: "break-all" }}>{r.address}</span>
                      <span style={{ color: "var(--ink-4)", whiteSpace: "nowrap" }}>{r.provider}</span>
                    </div>
                  ))}
                </div>
                <p style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ink-4)", marginTop: 14 }}>
                  <Clock size={12} style={{ flexShrink: 0 }} /> We check every 15 seconds. Window closes in {minutesLeft(test.expiresAt, now)}; anything that hasn&apos;t arrived by then counts as not received.
                </p>
              </div>
            )}

            {/* Summary */}
            {received > 0 || test.complete ? (
              <div className="card" style={{ padding: 22 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
                  <span className="mono" style={{ fontSize: 34, fontWeight: 700, color: s.spam > s.inbox ? "var(--red)" : "var(--green)", lineHeight: 1 }}>{s.inbox}/{s.total}</span>
                  <span style={{ fontSize: 14, color: "var(--ink-3)" }}>reached the main inbox</span>
                </div>
                <div style={{ display: "flex", height: 10, borderRadius: 100, overflow: "hidden", background: "var(--paper-3)", marginBottom: 12 }}>
                  {(["inbox", "promotions", "other_tab", "spam", "missing"] as const).map(k => {
                    const n = test.results.filter(r => r.status === k).length;
                    return n ? <div key={k} title={`${STATUS[k].label}: ${n}`} style={{ width: `${(n / s.total) * 100}%`, background: STATUS[k].color }} /> : null;
                  })}
                </div>
                <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.6 }}>
                  {s.inbox} inbox · {s.promotions} Promotions · {s.otherTab} other tab · {s.spam} spam · {s.missing} not received{s.pending ? ` · ${s.pending} waiting` : ""}
                </p>
                {test.subject && <p style={{ fontSize: 12, color: "var(--ink-4)", marginTop: 8 }}>Subject seen: “{test.subject}”</p>}
              </div>
            ) : null}

            {mismatched && (
              <div className="card" style={{ padding: "14px 18px", display: "flex", gap: 10, alignItems: "flex-start", background: "var(--yellow-dim)", border: "1px solid var(--border)" }}>
                <AlertTriangle size={15} style={{ color: "var(--yellow)", flexShrink: 0, marginTop: 2 }} />
                <p style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
                  This test was started for {test.domain}, but the email came from <strong>{mismatched.fromAddress}</strong>. Results describe the domain that actually sent it.
                </p>
              </div>
            )}

            {/* Per-seed results */}
            <div className="card" style={{ overflow: "hidden" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 16px" }}>
                <Inbox size={14} style={{ color: "var(--red)" }} />
                <p style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>Results by provider</p>
              </div>
              {test.results.map(r => <ResultRow key={r.id} r={r} />)}
            </div>

            {test.complete && (
              <>
                <div className="card" style={{ padding: 22 }}>
                  <p style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)", marginBottom: 12 }}>What to do next</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {nextSteps(test).map(step => (
                      <Link key={step.href} href={step.href} data-cta="placement-next" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "12px 14px", borderRadius: 9, border: "1px solid var(--border)", background: "var(--paper-2)", textDecoration: "none", fontSize: 13, color: "var(--ink)", lineHeight: 1.5 }}>
                        {step.label} <ArrowRight size={13} style={{ flexShrink: 0, color: "var(--ink-4)" }} />
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="card" style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.6, flex: "1 1 280px" }}>
                    One test is a sample. Run it <strong>three times</strong> and go with the majority before you change anything.
                  </p>
                  <button onClick={runAgain} disabled={restarting} className="btn btn-red" style={{ fontSize: 13 }}>
                    <RefreshCw size={13} /> {restarting ? "Starting…" : "Run another test"}
                  </button>
                </div>
              </>
            )}

            {error && test && <p style={{ fontSize: 12, color: "var(--red)" }}>{error}</p>}

            <p style={{ fontSize: 12, color: "var(--ink-4)", lineHeight: 1.6, padding: "0 4px" }}>
              Seed inboxes are real mailboxes at the providers above, run by BurnedInbox only for testing. We read only where your email landed and its authentication headers, then delete it. Placement varies by recipient, so a prospect&apos;s inbox can filter differently.
            </p>
          </>
        )}
      </main>
    </div>
  );
}

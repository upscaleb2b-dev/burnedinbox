import Link from "next/link";
import { ArrowRight, Wrench, RefreshCw, Replace } from "lucide-react";
import type { Outcome } from "@/lib/problems";

// The only three ways a BurnedInbox problem page ends. Change the copy here
// and every problem page follows.
const OUTCOMES: Record<Outcome, {
  title: string;
  line: string;
  Icon: typeof Wrench;
  cta: { href: string; label: string; external?: boolean };
}> = {
  fix: {
    title: "Fix it",
    line: "Setup or sending behaviour is wrong. Correct it and keep the domain.",
    Icon: Wrench,
    cta: { href: "/test", label: "Run the free domain check" },
  },
  recover: {
    title: "Recover it",
    line: "Reputation is damaged but recoverable. Pause, clean, rest, ramp back.",
    Icon: RefreshCw,
    cta: { href: "/problems/recover-burned-domain", label: "Follow the recovery plan" },
  },
  replace: {
    title: "Replace it",
    line: "The evidence says it is burned, or you can't afford the wait. Retire only what meets the line.",
    Icon: Replace,
    cta: { href: "https://warminboxes.com", label: "See pre-warmed inboxes", external: true },
  },
};

const ORDER: Outcome[] = ["fix", "recover", "replace"];

export default function ThreeOutcomes({ notes, primary, slug }: { notes: Record<Outcome, string>; primary: Outcome; slug: string }) {
  return (
    <section aria-labelledby="outcomes-heading" style={{ marginTop: 44 }}>
      <h2 id="outcomes-heading" style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--ink)", marginBottom: 6, letterSpacing: "-0.2px" }}>
        Where this ends: fix it, recover it, or replace it
      </h2>
      <p style={{ fontSize: 14, color: "var(--ink-3)", lineHeight: 1.65, marginBottom: 18 }}>
        Every deliverability problem ends in one of these three. Start at the left and only move right on evidence.
      </p>
      <div className="outcomes-grid">
        {ORDER.map(key => {
          const o = OUTCOMES[key];
          const isPrimary = key === primary;
          // On the recovery page itself, point "Recover it" at the time estimate instead of back to the same page.
          const cta = key === "recover" && slug === "recover-burned-domain"
            ? { href: "/tools/recovery-time", label: "Estimate recovery time", external: false }
            : o.cta;
          return (
            <div key={key} className={`outcome-card${isPrimary ? " outcome-primary" : ""}`}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 700, color: "var(--ink)" }}>
                  <o.Icon size={15} style={{ color: "var(--red)" }} /> {o.title}
                </span>
                {isPrimary && <span className="outcome-badge">Most common here</span>}
              </div>
              <p style={{ fontSize: 13, color: "var(--ink-2)", fontWeight: 500, lineHeight: 1.55, marginBottom: 8 }}>{o.line}</p>
              <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.6, marginBottom: 16, flex: 1 }}>{notes[key]}</p>
              {cta.external ? (
                <a href={cta.href} target="_blank" rel="noopener" data-cta={`problem-${key}`} className="outcome-cta">
                  {cta.label} <ArrowRight size={13} />
                </a>
              ) : (
                <Link href={cta.href} data-cta={`problem-${key}`} className="outcome-cta">
                  {cta.label} <ArrowRight size={13} />
                </Link>
              )}
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: 12, color: "var(--ink-4)", lineHeight: 1.6, marginTop: 12 }}>
        Not sure which one you&apos;re in? The <Link href="/tools/repair-or-replace" style={{ color: "var(--ink-3)" }}>repair or replace calculator</Link> weighs the cost of waiting against the cost of new inboxes.
      </p>
    </section>
  );
}

import Link from "next/link";
import { FAQS } from "@/lib/faqs";
import { PLACEMENT_LIVE } from "@/lib/engine";
import { allPosts } from "./blog/all-posts";
import {
  ArrowRight, Flame, CheckCircle2, XCircle, AlertTriangle,
  Shield, Zap, Globe, Lock, BarChart3, Mail, ExternalLink,
  Users, Building2, TrendingUp, Settings2
} from "lucide-react";

// ── Shared styles ─────────────────────────────────────────────────────────────
const S = {
  eyebrow: { fontSize: 11, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.1em", color: "var(--red)", marginBottom: 12 },
  h2: { fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 3.2vw, 2.375rem)", fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.03em", marginBottom: 0 },
  body: { fontSize: 15, color: "var(--ink-3)", lineHeight: 1.7 },
  label: { fontSize: 11, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.07em" },
  section: { padding: "80px 24px", borderBottom: "1px solid var(--border)" },
  wrap: { maxWidth: 1040, margin: "0 auto" },
};

export const metadata = {
  alternates: { canonical: "/" },
};

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://burnedinbox.com/#org",
      name: "BurnedInbox",
      url: "https://burnedinbox.com",
      logo: "https://burnedinbox.com/icon.png",
      description: `Free email authentication and blacklist check for cold emailers, agencies and outbound teams. ${PLACEMENT_LIVE ? "Free inbox placement tests at Google and Microsoft." : "Free placement tests coming soon."}`,
    },
    {
      "@type": "WebSite",
      "@id": "https://burnedinbox.com/#site",
      name: "BurnedInbox",
      url: "https://burnedinbox.com",
      inLanguage: "en-US",
      publisher: { "@id": "https://burnedinbox.com/#org" },
    },
    {
      "@type": "WebApplication",
      "@id": "https://burnedinbox.com/#domain-check",
      name: "BurnedInbox Email Authentication & Blacklist Check",
      url: "https://burnedinbox.com/test",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": "https://burnedinbox.com/#org" },
    },
    {
      "@type": "FAQPage",
      "@id": "https://burnedinbox.com/#faq",
      mainEntity: FAQS.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

export default function Home() {
  return (
    <div style={{ background: "var(--paper)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />

      {/* Announcement banner */}
      <div style={{ background: "var(--ink)", color: "#fff", textAlign: "center", padding: "9px 16px", fontSize: 13, lineHeight: 1.4 }}>
        <span style={{ fontWeight: 600 }}>Free placement tests</span>
        <span style={{ margin: "0 8px", padding: "2px 8px", borderRadius: 100, background: "var(--red)", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{PLACEMENT_LIVE ? "New" : "Coming soon"}</span>
        <span className="banner-sub" style={{ color: "rgba(255,255,255,0.65)" }}>See where your email lands at Google and Microsoft.</span>
        {PLACEMENT_LIVE && <Link href="/placement" prefetch={false} style={{ color: "#fff", fontWeight: 600, marginLeft: 8 }}>Run a test</Link>}
      </div>

      {/* ── 1. HEADER ── */}
      <header style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)" }}>
        <style>{`
          .nav-item { position: relative; }
          .nav-item > a, .nav-item > button {
            font-size: 13px; color: var(--ink-3); background: none; border: none;
            cursor: pointer; text-decoration: none; padding: 5px 11px; border-radius: 7px;
            white-space: nowrap; transition: color 0.12s, background 0.12s;
            display: flex; align-items: center; gap: 4px; font-family: inherit; font-weight: 400;
          }
          .nav-item > a:hover, .nav-item > button:hover { color: var(--ink); background: var(--paper-2); }
          .nav-item:hover .drop, .nav-item:focus-within .drop {
            opacity: 1 !important; pointer-events: auto !important; transform: translateY(0) !important;
          }
          .drop { position: absolute; top: calc(100% + 8px); left: 0; background: var(--paper);
            border: 1px solid var(--border); border-radius: 12px; box-shadow: var(--shadow-3);
            padding: 8px; min-width: 220px; opacity: 0; pointer-events: none;
            transform: translateY(-6px); transition: opacity 0.15s, transform 0.15s; z-index: 200; }
          .drop-wide { min-width: 680px; padding: 20px 20px 16px; }
          .drop-item { display: flex; align-items: baseline; justify-content: space-between;
            gap: 10px; padding: 6px 10px; border-radius: 7px; text-decoration: none; }
          .drop-item:hover { background: var(--paper-2); }
          .drop-item .di-label { font-size: 13px; font-weight: 500; color: var(--ink); white-space: nowrap; }
          .drop-item .di-desc { font-size: 11px; color: var(--ink-4); white-space: nowrap; flex-shrink: 0; }
          .drop-head { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.09em;
            color: var(--red); margin-bottom: 6px; padding: 0 10px; }
          .chevron { width: 10px; height: 10px; opacity: 0.5; }
          .agent-cta {
            display: flex; flex-direction: column; align-items: flex-start; gap: 0;
            padding: 5px 12px; margin: 0 10px; border-radius: 8px; text-decoration: none;
            border: 1px solid var(--border-2); background: var(--paper); flex-shrink: 0;
            transition: border-color 0.15s, background 0.15s;
          }
          .agent-cta:hover { border-color: var(--ink); background: var(--paper-2); }
          .agent-cta .ac-top { font-size: 10px; color: var(--ink-4); white-space: nowrap; line-height: 1.3; }
          .agent-cta .ac-main { font-size: 12px; font-weight: 600; color: var(--ink); white-space: nowrap; line-height: 1.3; }
          .agent-cta-mobile { display: none; }
          .nav-toggle { display: none; }
          .nav-burger { display: none; }
          @media (max-width: 640px) { .banner-sub { display: none; } }

          /* ── Mobile navigation ── */
          @media (max-width: 1180px) {
            /* backdrop-filter would make the header the containing block for the
               fixed-position menu panel, collapsing it — disable on mobile */
            header { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
            .agent-cta { display: none; }
            header .btn-red { margin-left: auto; }
            .main-nav .agent-cta-mobile {
              display: block; margin-top: 16px; padding: 14px 16px; border-radius: 10px;
              background: var(--ink); color: #fff; text-decoration: none; font-size: 14px; font-weight: 600;
            }
            .main-nav .agent-cta-mobile span { display: block; font-size: 12px; font-weight: 400; color: rgba(255,255,255,0.65); margin-top: 2px; }
            .nav-burger {
              display: flex; align-items: center; justify-content: center;
              width: 40px; height: 40px; margin-left: 8px; border-radius: 8px;
              color: var(--ink); cursor: pointer; flex-shrink: 0;
            }
            .nav-burger:active { background: var(--paper-2); }
            .nav-burger .ic-close { display: none; }
            .nav-toggle:checked ~ .nav-burger .ic-open { display: none; }
            .nav-toggle:checked ~ .nav-burger .ic-close { display: block; }

            .main-nav { display: none !important; }
            .nav-toggle:checked ~ .main-nav {
              display: block !important; position: absolute; top: 100%; left: 0; right: 0;
              height: calc(100dvh - 54px); max-height: calc(100vh - 54px);
              background: var(--paper); overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
              padding: 8px 16px 40px; z-index: 100; border-top: 1px solid var(--border);
            }
            .main-nav .nav-item { width: 100%; position: static; }
            .main-nav .nav-item > a, .main-nav .nav-item > button {
              width: 100%; justify-content: space-between; padding: 14px 6px;
              font-size: 15px; font-weight: 500; color: var(--ink);
              border-bottom: 1px solid var(--border); border-radius: 0;
            }
            .main-nav .chevron { width: 14px; height: 14px; }
            .main-nav .drop, .main-nav .drop-wide {
              display: none; position: static !important; opacity: 1 !important;
              pointer-events: auto !important; transform: none !important;
              min-width: 0 !important; width: 100%; box-shadow: none; border: none;
              border-radius: 0; padding: 4px 0 12px; background: var(--paper-2);
            }
            .main-nav .nav-item:focus-within .drop { display: block; }
            .main-nav .drop [style*="grid-template-columns"] { grid-template-columns: 1fr !important; gap: 0 !important; }
            .main-nav .drop-item { padding: 9px 12px; }
            .main-nav .di-label, .main-nav .di-desc { white-space: normal !important; }
          }
          @media (max-width: 480px) {
            .nav-burger { margin-left: 4px; }
          }
        `}</style>

        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px", height: 54, display: "flex", alignItems: "center", gap: 0 }}>

          {/* Mobile nav toggle (CSS-only) */}
          <input type="checkbox" id="nav-toggle" className="nav-toggle" aria-label="Toggle navigation menu" />

          {/* Logo */}
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", flexShrink: 0, marginRight: 20 }}>
            <div style={{ width: 26, height: 26, background: "var(--red)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Flame size={13} color="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.3px", color: "var(--ink)" }}>
              burned<span style={{ color: "var(--red)" }}>inbox</span>
            </span>
          </Link>

          {/* Nav */}
          <nav className="main-nav" style={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>

            {/* 1. PLACEMENT */}
            <div className="nav-item">
              <button>
                Placement
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop">
                <p className="drop-head">BurnedInbox</p>
                {[
                  { href: "/test",               label: "Free domain check",     desc: "Auth & blacklists" },
                  ...(PLACEMENT_LIVE ? [{ href: "/placement", label: "Placement test", desc: "Inbox, tab or spam" }] : []),
                  { href: "/tools/burn-score",   label: "Burn score calculator", desc: "Domain health" },
                  { href: "/tools/warmup-ready", label: "Warmup readiness",      desc: "Ready to send?" },
                ].map(({ href, label, desc }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">{desc}</span>
                  </Link>
                ))}
                <div style={{ margin: "8px 0 4px", borderTop: "1px solid var(--border)" }} />
                <p className="drop-head" style={{ marginTop: 8 }}>Free checkers on WarmInboxes</p>
                {[
                  { href: "/tools/blacklist",    label: "Blacklist checker",     desc: "20+ lists" },
                  { href: "/tools/email-spam",   label: "Spam checker",          desc: "Subject & body" },
                  { href: "/tools/subject-check",label: "Subject line tester",   desc: "Trigger words" },
                  { href: "/tools/link-check",   label: "Link & pixel scanner",  desc: "URL blocklists" },
                  { href: "/tools/header-parser",label: "Header analyzer",       desc: "Routing & auth" },
                ].map(({ href, label, desc }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">{desc}</span>
                  </Link>
                ))}
                <div style={{ margin: "8px 0 4px", borderTop: "1px solid var(--border)" }} />
                <p className="drop-head" style={{ marginTop: 8 }}>Diagnose a problem</p>
                {[
                  { href: "/problems/cold-email-going-to-spam", label: "Cold email going to spam" },
                  { href: "/problems/reply-rate-dropped",       label: "Reply rate suddenly dropped" },
                  { href: "/problems/high-bounce-rate",         label: "High bounce rate" },
                  { href: "/problems/domain-blacklisted",       label: "Domain blacklisted" },
                  { href: "/problems/is-my-domain-burned",      label: "Is my domain burned?" },
                  { href: "/problems/recover-burned-domain",    label: "Recover a burned domain" },
                  { href: "/problems",                          label: "All problems" },
                  { href: "/errors",                            label: "Bounce & error code library" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">Guide →</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 2. AUTH & DNS */}
            <div className="nav-item">
              <button>
                Auth & DNS
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop">
                <p className="drop-head">Free checkers on WarmInboxes</p>
                {[
                  { href: "/test",                  label: "All-in-one auth test", desc: "BurnedInbox" },
                  { href: "/tools/spf",            label: "SPF checker",       desc: "Build & validate" },
                  { href: "/tools/dkim",            label: "DKIM checker",      desc: "Auto-discover" },
                  { href: "/tools/dmarc",           label: "DMARC lookup",      desc: "Policy & reports" },
                  { href: "/dns",                   label: "DNS checker",       desc: "All record types" },
                  { href: "/tools/mx",              label: "MX records",        desc: "Mail routing" },
                  { href: "/tools/rdns",            label: "Reverse DNS / PTR", desc: "FCrDNS check" },
                  { href: "/tools/tracking-domain", label: "Tracking domain",   desc: "CNAME & SSL" },
                  { href: "/tools/redirect",        label: "Redirect checker",  desc: "Tracked links" },
                  { href: "/tools/domain-expiry",   label: "Domain expiry",     desc: "Renewal dates" },
                  { href: "/tools/bimi",            label: "BIMI lookup",        desc: "Logo & VMC" },
                  { href: "/tools/mta-sts",         label: "MTA-STS checker",    desc: "TLS enforcement" },
                ].map(({ href, label, desc }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">{desc}</span>
                  </Link>
                ))}
                <div style={{ margin: "8px 0 4px", borderTop: "1px solid var(--border)" }} />
                <p className="drop-head" style={{ marginTop: 8 }}>Guides</p>
                {[
                  { href: "/blog/spf-dkim-dmarc-cold-email-fix-guide", label: "SPF, DKIM & DMARC explained" },
                  { href: "/blog/dns-error-killing-deliverability",     label: "Is a DNS error the problem?" },
                  { href: "/blog/dmarc-cold-email-what-it-does-why-it-matters", label: "DMARC for cold email" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">Guide →</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 3. CHECKLISTS */}
            <div className="nav-item">
              <button>
                Checklists
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop">
                <p className="drop-head">Interactive tools</p>
                {[
                  { href: "/tools/launch-checklist", label: "Pre-launch checklist",    desc: "Before first send" },
                  { href: "/tools/warmup-ready",     label: "Warmup readiness check",  desc: "Is inbox ready?" },
                ].map(({ href, label, desc }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">{desc}</span>
                  </Link>
                ))}
                <div style={{ margin: "8px 0 4px", borderTop: "1px solid var(--border)" }} />
                <p className="drop-head" style={{ marginTop: 8 }}>Written checklists</p>
                {[
                  { href: "/blog/cold-email-setup-checklist-domain-dns-tracking", label: "Domain & DNS setup" },
                  { href: "/blog/cold-email-spam-checklist-21-reasons",            label: "21 reasons you're in spam" },
                  { href: "/blog/m365-setup-checklist-inboxing",                   label: "M365 setup checklist" },
                  { href: "/blog/cold-email-domain-readiness-check-15-minutes",    label: "15-min domain audit" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">Checklist →</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 4. CALCULATORS */}
            <div className="nav-item">
              <button>
                Calculators
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop drop-wide" style={{ left: "auto", right: 0, minWidth: 640 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
                  <div style={{ paddingRight: 16, borderRight: "1px solid var(--border)" }}>
                    <p className="drop-head">Infra planning</p>
                    {[
                      { href: "/tools/inbox-count",      label: "Inbox count calc",      desc: "Active + backup + warmup" },
                      { href: "/tools/domain-count",     label: "Domain count calc",     desc: "All domain types" },
                      { href: "/tools/sending-capacity", label: "Sending capacity",      desc: "Leads per month" },
                      { href: "/tools/client-capacity",  label: "Client capacity planner", desc: "Agency · all clients" },
                      { href: "/tools/infra-calc",       label: "Infrastructure calc",   desc: "Full infra model" },
                      { href: "/tools/send-limits",      label: "Sending limits",        desc: "Safe daily caps" },
                      { href: "/tools/backup-budget",    label: "Backup infra budget",   desc: "Cost vs risk" },
                    ].map(({ href, label, desc }) => (
                      <Link key={href} href={href} className="drop-item">
                        <span className="di-label">{label}</span>
                        <span className="di-desc">{desc}</span>
                      </Link>
                    ))}
                  </div>
                  <div style={{ paddingLeft: 16 }}>
                    <p className="drop-head">Recovery & risk</p>
                    {[
                      { href: "/tools/repair-or-replace",         label: "Repair or replace",         desc: "Make the call" },
                      { href: "/tools/recovery-time",             label: "Recovery time est.",         desc: "How long?" },
                      { href: "/tools/replacement-vs-downtime",   label: "Replace vs downtime cost",   desc: "True cost compare" },
                      { href: "/tools/burn-cost",                 label: "Burn cost calculator",       desc: "True cost of burning" },
                      { href: "/tools/warmup-time-saved",         label: "Warm-up time saved",         desc: "DIY vs pre-warmed" },
                      { href: "/tools/deliverability-risk",       label: "Deliverability risk planner", desc: "8-factor risk score" },
                      { href: "/tools/emergency",                 label: "Emergency calculator",       desc: "Infra burned now" },
                    ].map(({ href, label, desc }) => (
                      <Link key={href} href={href} className="drop-item">
                        <span className="di-label">{label}</span>
                        <span className="di-desc">{desc}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. TEMPLATES */}
            <div className="nav-item">
              <button>
                Templates
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop">
                <p className="drop-head">Client comms</p>
                {[
                  { href: "/blog/explain-deliverability-problems-to-clients", label: "Explain deliverability to clients" },
                  { href: "/blog/keep-client-campaigns-running-when-infra-breaks", label: "When infra breaks mid-campaign" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">Template →</span>
                  </Link>
                ))}
                <div style={{ margin: "8px 0 4px", borderTop: "1px solid var(--border)" }} />
                <p className="drop-head" style={{ marginTop: 8 }}>Setup templates</p>
                {[
                  { href: "/blog/google-workspace-setup-cold-email-correctly", label: "GWS setup guide" },
                  { href: "/blog/microsoft-365-cold-email-setup",              label: "M365 setup guide" },
                  { href: "/blog/domain-warmup-after-infra-reset",             label: "Infra reset template" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">Template →</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 6. SOPs */}
            <div className="nav-item">
              <button>
                SOPs
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop">
                <p className="drop-head">Emergency SOPs</p>
                {[
                  { href: "/blog/first-24-hours-after-inboxes-burned",         label: "First 24 hours after burning" },
                  { href: "/blog/cold-email-deliverability-collapsed-triage",   label: "Full deliverability triage" },
                  { href: "/blog/disaster-recovery-sop-agency",                 label: "Agency disaster recovery SOP" },
                  { href: "/blog/cold-email-disaster-recovery-sop",             label: "Cold email disaster recovery" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">SOP →</span>
                  </Link>
                ))}
                <div style={{ margin: "8px 0 4px", borderTop: "1px solid var(--border)" }} />
                <p className="drop-head" style={{ marginTop: 8 }}>Operational SOPs</p>
                {[
                  { href: "/blog/weekly-deliverability-monitoring-sop",          label: "Weekly monitoring SOP" },
                  { href: "/blog/new-domain-cold-email-provisioning-sop",        label: "New domain provisioning SOP" },
                  { href: "/blog/inbox-rotation-sop-cold-email",                 label: "Inbox rotation SOP" },
                  { href: "/blog/client-onboarding-deliverability-sop",          label: "Client onboarding audit SOP" },
                  { href: "/blog/blacklist-delisting-sop",                       label: "Blacklist delisting SOP" },
                  { href: "/blog/replace-inboxes-without-pausing-campaigns",    label: "Replace inboxes without pausing" },
                  { href: "/blog/agency-rotate-inboxes-deliverability-slipping", label: "Agency inbox rotation" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">SOP →</span>
                  </Link>
                ))}
                <div style={{ margin: "8px 0 4px", borderTop: "1px solid var(--border)" }} />
                <p className="drop-head" style={{ marginTop: 8 }}>Pre-Warmed Inboxes</p>
                {[
                  { href: "/blog/what-are-prewarmed-inboxes",            label: "What are prewarmed inboxes?" },
                  { href: "/blog/best-place-to-buy-pre-warmed-inboxes",  label: "Where to buy pre-warmed inboxes" },
                  { href: "/blog/are-pre-warmed-inboxes-worth-it",        label: "Are pre-warmed inboxes worth it?" },
                  { href: "/blog/pre-warmed-inboxes-vs-diy-warmup",       label: "Pre-warmed vs DIY warmup" },
                  { href: "/blog/pre-warmed-email-accounts-reddit",       label: "What Reddit says about pre-warmed" },
                ].map(({ href, label }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">Guide →</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 7. GUIDES */}
            <div className="nav-item">
              <button>
                Guides
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop drop-wide" style={{ left: "auto", right: 0 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
                  <div>
                    <p className="drop-head">Google Workspace</p>
                    {[
                      { href: "/problems/google-workspace-emails-going-to-spam",          label: "GWS emails going to spam" },
                      { href: "/blog/google-workspace-deliverability-problems-causes-fixes", label: "GWS deliverability guide" },
                      { href: "/blog/google-workspace-spam-after-scaling",               label: "GWS spam after scaling" },
                      { href: "/blog/recover-damaged-google-workspace-setup",            label: "Recover a damaged GWS setup" },
                      { href: "/blog/gws-warmup-not-translating",                        label: "Warmup not working" },
                    ].map(({ href, label }) => (
                      <Link key={href} href={href} className="drop-item">
                        <span className="di-label">{label}</span>
                      </Link>
                    ))}
                  </div>
                  <div>
                    <p className="drop-head">Microsoft 365</p>
                    {[
                      { href: "/problems/outlook-emails-going-to-junk",        label: "Outlook / M365 going to junk" },
                      { href: "/blog/microsoft-365-deliverability-fixes",    label: "M365 deliverability fixes" },
                      { href: "/blog/outlook-spam-diagnosis-fixes",           label: "Outlook spam diagnosis" },
                      { href: "/blog/why-outlook-filters-harder-than-gmail", label: "Why Outlook is harder" },
                      { href: "/blog/m365-when-to-replace",                  label: "When to replace M365" },
                      { href: "/blog/m365-reply-rates-fall-before-bounces",  label: "Reply rates fall silently" },
                    ].map(({ href, label }) => (
                      <Link key={href} href={href} className="drop-item">
                        <span className="di-label">{label}</span>
                      </Link>
                    ))}
                  </div>
                  <div>
                    <p className="drop-head">Recovery & Warmup</p>
                    {[
                      { href: "/blog/how-long-to-recover-burned-email-domain", label: "How long does recovery take?" },
                      { href: "/blog/recover-burned-inbox-or-replace",          label: "Recover or replace?" },
                      { href: "/blog/warm-up-new-inboxes-without-burning-them", label: "Warmup without burning" },
                      { href: "/blog/is-cold-email-domain-permanently-burned",  label: "Is my domain permanently burned?" },
                      { href: "/blog/when-to-abandon-domain",                   label: "When to abandon a domain" },
                    ].map(({ href, label }) => (
                      <Link key={href} href={href} className="drop-item">
                        <span className="di-label">{label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
                <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--border)", textAlign: "right" }}>
                  <Link href="/blog" style={{ fontSize: 12, color: "var(--red)", textDecoration: "none", fontWeight: 600 }}>
                    View all {allPosts.length} guides →
                  </Link>
                </div>
              </div>
            </div>

            {/* 8. CHEAT SHEETS */}
            <div className="nav-item">
              <button>
                Cheat Sheets
                <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6"/></svg>
              </button>
              <div className="drop" style={{ left: "auto", right: 0 }}>
                <p className="drop-head">Quick references</p>
                {[
                  { href: "/blog/spf-vs-dkim-vs-dmarc-which-breaking-emails",  label: "SPF vs DKIM vs DMARC",        desc: "Which one is broken?" },
                  { href: "/blog/cold-email-spam-checklist-21-reasons",          label: "21 spam reasons",             desc: "Full checklist" },
                  { href: "/blog/cold-email-domain-readiness-check-15-minutes",  label: "15-min domain audit",         desc: "Quick checklist" },
                  { href: "/blog/burned-domain-vs-burned-inbox",                 label: "Domain vs inbox burned",      desc: "How to tell" },
                  { href: "/blog/placement-vs-deliverability-difference",        label: "Placement vs deliverability", desc: "The difference" },
                  { href: "/blog/how-to-tell-if-inboxes-burned-or-something-else", label: "Burned or just broken?",   desc: "Diagnosis" },
                ].map(({ href, label, desc }) => (
                  <Link key={href} href={href} className="drop-item">
                    <span className="di-label">{label}</span>
                    <span className="di-desc">{desc}</span>
                  </Link>
                ))}
              </div>
            </div>

            <a href="https://warminboxes.com/deliverability-tools" target="_blank" rel="noopener" className="agent-cta-mobile">
              Turn your AI Agent into a Deliverability Engineer →
              <span>Free deliverability tools your agent can call</span>
            </a>
          </nav>

          <a href="https://warminboxes.com/deliverability-tools" target="_blank" rel="noopener" className="agent-cta">
            <span className="ac-top">Turn your AI Agent into a</span>
            <span className="ac-main">Deliverability Engineer →</span>
          </a>

          <Link href="/test" className="btn btn-red" style={{ padding: "7px 16px", fontSize: 13, flexShrink: 0 }}>
            Test my inbox
          </Link>

          {/* Hamburger (mobile only) */}
          <label htmlFor="nav-toggle" className="nav-burger" aria-hidden="true">
            <svg className="ic-open" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            <svg className="ic-close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </label>
        </div>
      </header>

      {/* ── 2. HERO ── */}
      <section style={{ padding: "96px 24px 88px", borderBottom: "1px solid var(--border)", background: "var(--paper-2)" }}>
        <div style={{ ...S.wrap, maxWidth: 780, textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 100, background: "var(--red-dim)", border: "1px solid var(--red-border)", marginBottom: 28 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--red)", display: "inline-block" }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: "var(--red)" }}>World’s first free Cold Email Placement Tester</span>
          </div>

          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(2.25rem, 5.2vw, 3.75rem)", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.035em", marginBottom: 22 }}>
            Check if your inbox<br />
            <span style={{ color: "var(--red)" }}>is burned?</span>
          </h1>

          <p style={{ ...S.body, fontSize: 17, maxWidth: 540, margin: "0 auto 36px" }}>
            BurnedInbox checks your SPF, DKIM, DMARC and domain blacklists in seconds, so you can spot setup issues before they hurt campaigns. {PLACEMENT_LIVE ? "Then send one email and see where it lands." : "Free inbox placement tests are coming soon."}
          </p>

          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href={PLACEMENT_LIVE ? "/placement" : "/test"} prefetch={false} className="btn btn-red" style={{ padding: "12px 26px", fontSize: 15 }}>
              <Flame size={15} /> Test my inbox
            </Link>
            <Link href="/test" className="btn btn-ghost" style={{ padding: "12px 22px", fontSize: 15 }}>
              Check my domain free <ArrowRight size={14} />
            </Link>
          </div>

          {/* Hero mockup */}
          <div style={{ marginTop: 56, display: "flex", justifyContent: "center" }}>
            <div className="card" style={{ width: "100%", maxWidth: 480, textAlign: "left", overflow: "hidden", boxShadow: "var(--shadow-3)" }}>
              {/* Result banner */}
              <div style={{ padding: "14px 20px", background: "#fff0f0", borderBottom: "2px solid var(--red)", display: "flex", alignItems: "center", gap: 10 }}>
                <XCircle size={18} style={{ color: "var(--red)" }} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14, color: "var(--red)" }}>Spam Folder</p>
                  <p style={{ fontSize: 12, color: "var(--ink-4)" }}>yourcompany.com · Score: 28/100</p>
                </div>
                <div style={{ marginLeft: "auto", fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 800, color: "var(--red)", lineHeight: 1 }}>F</div>
              </div>
              {/* Check rows */}
              {[
                { l: "SPF Record", s: "pass" }, { l: "DKIM Signature", s: "fail" },
                { l: "DMARC Policy", s: "fail" }, { l: "Blacklist Status", s: "fail" },
              ].map(({ l, s }) => {
                const col = s === "pass" ? "var(--green)" : s === "fail" ? "var(--red)" : "var(--yellow)";
                const bg  = s === "pass" ? "var(--green-dim)" : s === "fail" ? "var(--red-dim)" : "var(--yellow-dim)";
                const Ic  = s === "pass" ? CheckCircle2 : s === "fail" ? XCircle : AlertTriangle;
                return (
                  <div key={l} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderBottom: "1px solid var(--border)" }}>
                    <Ic size={13} style={{ color: col }} />
                    <span style={{ fontSize: 13, flex: 1, color: "var(--ink-2)" }}>{l}</span>
                    <span style={{ ...S.label, fontSize: 10, color: col, background: bg, padding: "2px 8px", borderRadius: 100 }}>{s}</span>
                  </div>
                );
              })}

            </div>
          </div>
        </div>
      </section>

      {/* ── 3. PROCESS ── */}
      <section id="how" style={S.section}>
        <div style={S.wrap}>
          <p style={S.eyebrow}>Simple process</p>
          <h2 style={{ ...S.h2, marginBottom: 48 }}>Three steps to know where you stand</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
            {[
              { n: "01", title: "Enter your domain", desc: "Type your domain or email address. No account, no email to send." },
              { n: "02", title: "Get your results", desc: "SPF, DKIM, DMARC and domain blacklists checked live, with a health score and what to fix first." },
              PLACEMENT_LIVE
                ? { n: "03", title: "See where you land", desc: "Send one real email to our Google and Microsoft inboxes. See inbox, tab or spam for each." }
                : { n: "03", title: "Check your own inbox", desc: "Send a test to your own Gmail and Outlook to see where it lands. Free seed placement tests are coming soon." },
            ].map(({ n, title, desc }, i) => (
              <div key={n} style={{ padding: "40px 36px", background: "var(--paper)", borderRight: i < 2 ? "1px solid var(--border)" : "none" }}>
                <p style={{ fontFamily: "'Geist Mono', monospace", fontSize: 12, fontWeight: 600, color: "var(--red)", marginBottom: 20 }}>{n}</p>
                <h3 style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.2px", marginBottom: 12, color: "var(--ink)" }}>{title}</h3>
                <p style={{ ...S.body, fontSize: 14 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. DIAGNOSTIC ── */}
      <section id="checks" style={{ ...S.section, background: "var(--paper-2)" }}>
        <div style={S.wrap}>
          <p style={S.eyebrow}>Comprehensive analysis</p>
          <h2 style={{ ...S.h2, marginBottom: 14 }}>The signals that decide placement</h2>
          <p style={{ ...S.body, maxWidth: 520, marginBottom: 48 }}>
            Every check covers authentication and the domain blacklists that matter for cold email. The rest have their own free tool. Nothing here can read Gmail’s or Outlook’s private reputation data, and no honest tool claims to.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
            {[
              { icon: Shield, label: "SPF Record", tag: "In every test", desc: "Authorizes your sending servers", href: "/tools/spf" },
              { icon: Lock, label: "DKIM Signature", tag: "In every test", desc: "Cryptographic email authentication", href: "/tools/dkim" },
              { icon: Shield, label: "DMARC Policy", tag: "In every test", desc: "Tells receivers how to treat failures", href: "/tools/dmarc" },
              { icon: Globe, label: "Domain blacklists", tag: "In every test", desc: "SURBL and Spamhaus DBL", href: "/tools/blacklist" },
              { icon: Mail, label: "MX Records", tag: "Free tool", desc: "Mail routing and provider", href: "/tools/mx" },
              { icon: Zap, label: "Reverse DNS", tag: "Free tool", desc: "PTR record for your sending IP", href: "/tools/rdns" },
              { icon: Lock, label: "MTA-STS / TLS", tag: "Free tool", desc: "Enforced in-transit encryption", href: "/tools/mta-sts" },
              { icon: BarChart3, label: "Email content", tag: "Free tool", desc: "Spam triggers, links and formatting", href: "/tools/email-spam" },
            ].map(({ icon: I, label, tag, desc, href }) => {
              const critical = tag === "In every test";
              return (
                <Link key={label} href={href} className="card" style={{ padding: "20px", background: "var(--paper)", textDecoration: "none", display: "block" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--red-dim)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <I size={14} style={{ color: "var(--red)" }} />
                    </div>
                    <span style={{ ...S.label, fontSize: 10, color: critical ? "var(--red)" : "var(--ink-4)", background: critical ? "var(--red-dim)" : "var(--paper-3)", padding: "2px 8px", borderRadius: 100 }}>{tag}</span>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginBottom: 4 }}>{label}</p>
                  <p style={{ fontSize: 12, color: "var(--ink-4)", lineHeight: 1.55 }}>{desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. WHY THIS MATTERS ── */}
      <section style={S.section}>
        <div style={S.wrap}>
          <p style={S.eyebrow}>Why setups fail</p>
          <h2 style={{ ...S.h2, marginBottom: 14 }}>Most inbox problems do not<br />look broken at first</h2>
          <p style={{ ...S.body, maxWidth: 520, marginBottom: 48 }}>
            Cold email setups often keep sending even when something underneath is off. Missing authentication, weak reputation, bad DNS, or poor placement can quietly drag down performance before most teams notice.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 10 }}>
            {[
              { title: "Authentication gaps", desc: "Missing or weak SPF, DKIM, or DMARC can reduce trust and hurt inboxing." },
              { title: "Placement issues", desc: "Messages may send successfully while landing in promotions or spam." },
              { title: "Burned infrastructure", desc: "Old or overused inboxes can drag reply rates down fast." },
              { title: "Bad scaling decisions", desc: "Scaling weak infrastructure usually makes deliverability worse." },
            ].map(({ title, desc }) => (
              <div key={title} className="card" style={{ padding: "24px", borderLeft: "3px solid var(--red)" }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", marginBottom: 8 }}>{title}</p>
                <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.65 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. VERDICT ── */}
      <section style={{ ...S.section, background: "var(--paper-2)" }}>
        <div style={S.wrap}>
          <p style={S.eyebrow}>Clear output</p>
          <h2 style={{ ...S.h2, marginBottom: 14 }}>A simple verdict you can act on</h2>
          <p style={{ ...S.body, maxWidth: 520, marginBottom: 48 }}>
            No vague deliverability advice. Just a clear read on whether to keep sending, fix your setup, or replace weak infrastructure.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
            {[
              { verdict: "Healthy", icon: CheckCircle2, color: "var(--green)", bg: "var(--green-dim)", desc: "Your setup looks stable. Keep sending and keep monitoring." },
              { verdict: "Needs attention", icon: AlertTriangle, color: "var(--yellow)", bg: "var(--yellow-dim)", desc: "Your setup has weak points that may reduce deliverability." },
              { verdict: "Critical", icon: XCircle, color: "var(--red)", bg: "var(--red-dim)", desc: "Your infrastructure may be hurting campaigns already." },
            ].map(({ verdict, icon: I, color, bg, desc }) => (
              <div key={verdict} className="card" style={{ padding: "28px 24px", borderTop: `3px solid ${color}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <I size={18} style={{ color }} />
                  <p style={{ fontSize: 15, fontWeight: 700, color }}>{verdict}</p>
                </div>
                <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.65 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 8. USE CASES ── */}
      <section style={{ ...S.section, background: "var(--paper-2)" }}>
        <div style={S.wrap}>
          <p style={S.eyebrow}>Who it's for</p>
          <h2 style={{ ...S.h2, marginBottom: 48 }}>Built for people who rely on outbound</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
            {[
              { icon: Building2, title: "Agencies", desc: "Check client setups before campaigns go live." },
              { icon: TrendingUp, title: "Founders", desc: "Avoid wasting lead lists on weak infrastructure." },
              { icon: Users, title: "Outbound teams", desc: "Catch setup issues before scaling." },
              { icon: Settings2, title: "Operators", desc: "Use BurnedInbox as a fast first-pass diagnostic." },
            ].map(({ icon: I, title, desc }) => (
              <div key={title} className="card" style={{ padding: "24px", background: "var(--paper)" }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: "var(--paper-3)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  <I size={15} style={{ color: "var(--ink-3)" }} />
                </div>
                <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, color: "var(--ink)" }}>{title}</p>
                <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 9. FAQ ── */}
      <section style={S.section}>
        <div style={{ ...S.wrap, maxWidth: 680 }}>
          <h2 style={{ ...S.h2, marginBottom: 40 }}>Common questions</h2>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {FAQS.map(({ q, a }) => (
              <div key={q} style={{ padding: "22px 0", borderBottom: "1px solid var(--border)" }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)", marginBottom: 8 }}>{q}</h3>
                <p style={{ fontSize: 14, color: "var(--ink-3)", lineHeight: 1.7 }}>{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 10. FINAL CTA ── */}
      <section id="test-cta" style={{ padding: "96px 24px", background: "var(--ink)", textAlign: "center" }}>
        <div style={{ maxWidth: 620, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.85rem, 4vw, 2.75rem)", fontWeight: 700, letterSpacing: "-0.03em", color: "#fff", lineHeight: 1.12, marginBottom: 18 }}>
            Check your setup before<br /><span style={{ color: "rgba(255,255,255,0.6)" }}>your campaigns pay for it</span>
          </h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.5)", marginBottom: 36, lineHeight: 1.7, maxWidth: 480, margin: "0 auto 36px" }}>
            Run a free inbox test, see where your messages land, and find out whether your infrastructure is helping you scale or quietly holding you back.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginBottom: 20 }}>
            <Link href="/test" className="btn" style={{ background: "#fff", color: "var(--ink)", padding: "13px 28px", fontSize: 15, fontWeight: 600 }}>
              <Flame size={15} style={{ color: "var(--red)" }} /> Test my inbox
            </Link>
            <Link href="/test" className="btn" style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)", padding: "13px 24px", fontSize: 15 }}>
              Check my domain free
            </Link>
          </div>
          <a href="https://warminboxes.com" target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>
            Need a faster fix? Explore WarmInboxes →
          </a>
        </div>
      </section>

      {/* ── WARMINBOXES BRIDGE — end of page ── */}
      <section style={{ ...S.section, background: "var(--paper-2)" }}>
        <div style={S.wrap}>
          <div style={{ maxWidth: 700, padding: "48px", background: "var(--paper)", border: "1px solid var(--border)", borderRadius: 16, boxShadow: "var(--shadow-2)" }}>
            <p style={S.eyebrow}>When fixing is not enough</p>
            <h2 style={{ ...S.h2, marginBottom: 16 }}>Some setups should be repaired.<br />Others should be replaced.</h2>
            <p style={{ ...S.body, marginBottom: 12 }}>
              If your inboxes are underperforming, patching DNS is not always the fastest move. Sometimes the infrastructure itself is the problem — old domains, overused IPs, or inboxes that have accumulated too much damage to recover quickly.
            </p>
            <p style={{ ...S.body, marginBottom: 28 }}>
              In those cases, starting fresh with pre-warmed infrastructure is usually faster than waiting for a recovery that may never fully land.
            </p>
            <a href="https://warminboxes.com" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              Explore prewarmed inboxes <ExternalLink size={13} />
            </a>
            <Link href="/blog/what-are-prewarmed-inboxes" className="btn btn-ghost" style={{ marginLeft: 10 }}>
              What are prewarmed inboxes? <ArrowRight size={13} />
            </Link>
            <p style={{ fontSize: 13, color: "var(--ink-4)", marginTop: 16, lineHeight: 1.6 }}>
              WarmInboxes provides prewarmed inboxes on free domains, sending within 48–72 hours, with quarterly billing up to 25% cheaper than monthly. <Link href="/blog/what-are-prewarmed-inboxes" style={{ color: "var(--ink-3)" }}>Read how prewarmed inboxes work and what they cost</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid var(--border)", background: "var(--paper-2)", padding: "56px 24px 28px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>

          {/* AI agent banner */}
          <a href="https://warminboxes.com/deliverability-tools" target="_blank" rel="noopener" className="agent-banner">
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.09em", color: "rgba(255,255,255,0.55)", marginBottom: 6 }}>For Claude, ChatGPT, Cursor &amp; other agents</p>
              <p style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", color: "#fff" }}>Turn your AI Agent into a Deliverability Engineer</p>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", marginTop: 6 }}>Free deliverability tools your agent can call — SPF, DKIM, DMARC, blacklists and more.</p>
            </div>
            <span className="agent-banner-btn">Get the tools →</span>
          </a>

          <div className="foot-grid" style={{ display: "grid", gridTemplateColumns: "1.6fr repeat(4, 1fr)", gap: 32, margin: "48px 0 40px" }}>

            {/* Brand */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 26, height: 26, background: "var(--red)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Flame size={13} color="#fff" />
                </div>
                <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.3px", color: "var(--ink)" }}>
                  burned<span style={{ color: "var(--red)" }}>inbox</span>
                </span>
              </div>
              <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.65, maxWidth: 240, marginBottom: 16 }}>
                The world’s first free Cold Email Placement Tester. No account required.
              </p>
              <Link href="/test" className="btn btn-red" style={{ fontSize: 12, padding: "7px 14px" }}>Test my inbox</Link>
            </div>

            {[
              { title: "BurnedInbox", links: [
                { href: "/test",                  label: "Free domain check" },
                ...(PLACEMENT_LIVE ? [{ href: "/placement", label: "Placement test" }, { href: "/plugin", label: "Claude and ChatGPT plugin" }, { href: "/partners", label: "Partners" }] : []),
                { href: "/problems",              label: "Deliverability problems" },
                { href: "/problems/is-my-domain-burned", label: "Is my domain burned?" },
                { href: "/tools/burn-score",      label: "Burn score" },
                { href: "/tools/warmup-ready",    label: "Warmup readiness" },
                { href: "/errors",                label: "Error code library" },
              ]},
              { title: "Free checkers", links: [
                { href: "/tools/spf",             label: "SPF checker" },
                { href: "/tools/dkim",            label: "DKIM checker" },
                { href: "/tools/dmarc",           label: "DMARC checker" },
                { href: "/tools/blacklist",       label: "Blacklist checker" },
                { href: "/tools/email-spam",      label: "Spam checker" },
                { href: "/tools/header-parser",   label: "Header analyzer" },
                { href: "/dns",                   label: "DNS lookup" },
                { href: "https://warminboxes.com/deliverability-tools", label: "All 50+ checkers →", external: true },
              ]},
              { title: "Planning", links: [
                { href: "/tools/infra-calc",        label: "Infrastructure calculator" },
                { href: "/tools/inbox-count",       label: "Inbox count" },
                { href: "/tools/send-limits",       label: "Sending limits" },
                { href: "/tools/repair-or-replace", label: "Repair or replace" },
                { href: "/tools/recovery-time",     label: "Recovery time" },
                { href: "/tools/launch-checklist",  label: "Launch checklist" },
              ]},
              { title: "Resources", links: [
                { href: "/blog",                                       label: "All guides" },
                { href: "/blog/weekly-deliverability-monitoring-sop",  label: "Monitoring SOP" },
                { href: "/blog/blacklist-delisting-sop",               label: "Delisting SOP" },
                { href: "/blog/what-are-prewarmed-inboxes",            label: "What are prewarmed inboxes?" },
                { href: "/blog/best-place-to-buy-pre-warmed-inboxes",  label: "Buying pre-warmed inboxes" },
                { href: "https://warminboxes.com",                     label: "WarmInboxes", external: true },
              ]},
            ].map(col => (
              <div key={col.title}>
                <p style={{ fontSize: 11, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.09em", color: "var(--ink-4)", marginBottom: 12 }}>{col.title}</p>
                {col.links.map(l => (
                  "external" in l
                    ? <a key={l.href} href={l.href} target="_blank" rel="noopener" className="footer-link">{l.label}</a>
                    : <Link key={l.href} href={l.href} className="footer-link">{l.label}</Link>
                ))}
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, paddingTop: 20, borderTop: "1px solid var(--border)" }}>
            <p style={{ fontSize: 12, color: "var(--ink-4)" }}>
              © {new Date().getFullYear()} BurnedInbox · Free authentication & blacklist check · No account, no credit card
            </p>
            <a href="https://warminboxes.com" target="_blank" rel="noopener" style={{ fontSize: 12, color: "var(--ink-4)", textDecoration: "none" }}>
              Infrastructure by WarmInboxes
            </a>
          </div>
        </div>
        <style>{`
          .footer-link { display: block; font-size: 13px; color: var(--ink-3); text-decoration: none; padding: 4px 0; transition: color 0.12s; }
          .footer-link:hover { color: var(--ink); }
          .agent-banner {
            display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap;
            padding: 26px 30px; border-radius: 14px; text-decoration: none; background: var(--ink);
            transition: transform 0.15s, box-shadow 0.15s;
          }
          .agent-banner:hover { transform: translateY(-1px); box-shadow: var(--shadow-3); }
          .agent-banner-btn {
            flex-shrink: 0; padding: 10px 18px; border-radius: 8px; background: #fff; color: var(--ink);
            font-size: 13px; font-weight: 600; white-space: nowrap;
          }
          @media (max-width: 900px) { .foot-grid { grid-template-columns: repeat(3, 1fr) !important; } .foot-grid > div:first-child { grid-column: 1 / -1; } }
          @media (max-width: 560px) { .foot-grid { grid-template-columns: 1fr 1fr !important; } .agent-banner { padding: 22px; } }
        `}</style>
      </footer>
    </div>
  );
}

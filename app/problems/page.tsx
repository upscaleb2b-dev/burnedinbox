import Link from "next/link";
import { ArrowRight, Wrench, RefreshCw, Replace } from "lucide-react";
import { PROBLEMS } from "@/lib/problems";
import { ProblemNav } from "@/components/ProblemArticle";

const BASE = "https://burnedinbox.com";
const TITLE = "Cold Email Deliverability Problems, Diagnosed";
const DESCRIPTION = "In-depth fixes for cold email going to spam, Outlook junk, dropped reply rates, high bounces, blacklists, failing SPF, DKIM or DMARC, and burned domains.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/problems" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${BASE}/problems`, siteName: "Burned Inbox", type: "website", locale: "en_US", images: ["/opengraph-image"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: TITLE,
      description: DESCRIPTION,
      url: `${BASE}/problems`,
      isPartOf: { "@type": "WebSite", "@id": `${BASE}/#website`, url: BASE },
    },
    {
      "@type": "ItemList",
      itemListElement: PROBLEMS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: BASE + p.path, name: p.title })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE },
        { "@type": "ListItem", position: 2, name: "Deliverability problems", item: `${BASE}/problems` },
      ],
    },
  ],
};

const STEPS = [
  { Icon: Wrench, title: "Fix it", text: "Setup or sending behaviour is wrong. Correct it and keep the domain." },
  { Icon: RefreshCw, title: "Recover it", text: "Reputation is damaged but recoverable. Pause, clean, rest, ramp back." },
  { Icon: Replace, title: "Replace it", text: "Burned on the evidence, or the wait costs more than new inboxes." },
];

export default function ProblemsHub() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper-2)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProblemNav back={{ href: "/", label: "Home" }} />
      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "44px 16px 80px" }}>
        <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--red)", marginBottom: 10 }}>Deliverability problems</p>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.75rem, 3.6vw, 2.5rem)", color: "var(--ink)", letterSpacing: "-0.025em", lineHeight: 1.15, marginBottom: 14, maxWidth: 720 }}>
          What&apos;s wrong with your cold email, and what to do about it
        </h1>
        <p style={{ fontSize: 16, color: "var(--ink-3)", lineHeight: 1.7, maxWidth: 680, marginBottom: 28 }}>
          Start from the symptom you can see. Each page walks the checks cheapest first, cites the data behind every threshold, and ends in one of three outcomes.
        </p>

        <div className="outcomes-grid" style={{ marginBottom: 40 }}>
          {STEPS.map(s => (
            <div key={s.title} className="outcome-card" style={{ padding: 16 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 700, color: "var(--ink)", marginBottom: 6 }}>
                <s.Icon size={14} style={{ color: "var(--red)" }} /> {s.title}
              </span>
              <span style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.55 }}>{s.text}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 14 }}>
          {PROBLEMS.map(p => (
            <Link key={p.slug} href={p.path} className="problem-card">
              <span style={{ fontSize: 16, fontWeight: 700, color: "var(--ink)", lineHeight: 1.35 }}>{p.label}</span>
              <span style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.6, flex: 1 }}>{p.summary}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 600, color: "var(--red)", marginTop: 6 }}>Diagnose it <ArrowRight size={12} /></span>
            </Link>
          ))}
        </div>

        <div style={{ marginTop: 44, padding: "20px 22px", background: "var(--paper)", border: "1px solid var(--border)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
          <span style={{ fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6, maxWidth: 560 }}>
            Have a bounce code? The <Link href="/errors" style={{ color: "var(--red)" }}>email error library</Link> explains Gmail and Microsoft codes one by one.
          </span>
          <Link href="/test" data-cta="problems-hub" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "#fff", background: "var(--red)", padding: "10px 16px", borderRadius: 8, textDecoration: "none" }}>
            Run the free domain check <ArrowRight size={13} />
          </Link>
        </div>
      </main>
    </div>
  );
}

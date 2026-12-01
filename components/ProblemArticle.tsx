import Link from "next/link";
import { Flame, ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { PROBLEMS, PROBLEMS_PUBLISHED, type Problem, type Outcome } from "@/lib/problems";
import ThreeOutcomes from "@/components/ThreeOutcomes";

const BASE = "https://burnedinbox.com";

type P = Problem & { path: string; primary: Outcome; label: string };

const PUBLISHED_LABEL = new Date(PROBLEMS_PUBLISHED + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export function readTime(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.round(words / 230));
}

export function problemJsonLd(p: P) {
  const url = BASE + p.path;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: p.title,
        description: p.description,
        url,
        inLanguage: "en-US",
        datePublished: PROBLEMS_PUBLISHED,
        dateModified: PROBLEMS_PUBLISHED,
        image: `${BASE}/opengraph-image`,
        about: p.keyword,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        author: { "@type": "Organization", name: "BurnedInbox", url: BASE },
        publisher: { "@type": "Organization", "@id": `${BASE}/#org`, name: "BurnedInbox", url: BASE, logo: { "@type": "ImageObject", url: `${BASE}/icon.png` } },
        citation: p.sources.map(s => s.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: BASE },
          { "@type": "ListItem", position: 2, name: "Deliverability problems", item: `${BASE}/problems` },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: p.faq.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}

export function problemMetadata(p: P) {
  return {
    title: p.metaTitle,
    description: p.description,
    keywords: p.keyword,
    alternates: { canonical: p.path },
    openGraph: { title: p.title, description: p.description, url: BASE + p.path, siteName: "Burned Inbox", type: "article", locale: "en_US", images: ["/opengraph-image"], publishedTime: PROBLEMS_PUBLISHED },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images: ["/twitter-image"] },
  };
}

export function ProblemNav({ back }: { back: { href: string; label: string } }) {
  return (
    <nav style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.96)", position: "sticky", top: 0, zIndex: 50, padding: "0 16px", height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", flexShrink: 0 }}>
        <div style={{ width: 26, height: 26, background: "var(--red)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center" }}><Flame size={13} color="#fff" /></div>
        <span style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.3px", color: "var(--ink)" }}>burned<span style={{ color: "var(--red)" }}>inbox</span></span>
      </Link>
      <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
        <Link href={back.href} className="pnav-back" style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--ink-3)", textDecoration: "none", whiteSpace: "nowrap" }}><ArrowLeft size={13} /> {back.label}</Link>
        <Link href="/test" style={{ display: "inline-flex", alignItems: "center", fontSize: 13, fontWeight: 600, color: "#fff", background: "var(--red)", padding: "7px 12px", borderRadius: 8, textDecoration: "none", whiteSpace: "nowrap" }}>Check my domain</Link>
      </div>
    </nav>
  );
}

export default function ProblemArticle({ problem: p }: { problem: P }) {
  const related = p.related
    .map(s => PROBLEMS.find(x => x.slug === s))
    .filter((x): x is (typeof PROBLEMS)[number] => !!x && x.slug !== p.slug)
    .slice(0, 3);

  return (
    <div style={{ minHeight: "100vh", background: "var(--paper-2)" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(problemJsonLd(p)) }} />
      <ProblemNav back={{ href: "/problems", label: "All problems" }} />

      <article style={{ maxWidth: 760, margin: "0 auto", padding: "36px 16px 80px" }}>
        <p style={{ fontSize: 12, color: "var(--ink-4)", marginBottom: 18 }}>
          <Link href="/" style={{ color: "var(--ink-4)", textDecoration: "none" }}>Home</Link>
          {" / "}
          <Link href="/problems" style={{ color: "var(--ink-4)", textDecoration: "none" }}>Deliverability problems</Link>
        </p>

        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.6rem, 3.6vw, 2.3rem)", lineHeight: 1.15, color: "var(--ink)", marginBottom: 14, letterSpacing: "-0.02em" }}>{p.title}</h1>
        <p style={{ fontSize: 16, color: "var(--ink-3)", lineHeight: 1.7, marginBottom: 14 }}>{p.description}</p>
        <p style={{ fontSize: 12, color: "var(--ink-4)", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 26 }}>
          By the BurnedInbox team · Updated <time dateTime={PROBLEMS_PUBLISHED}>{PUBLISHED_LABEL}</time> · <Clock size={11} /> {readTime(p.html)} min read
        </p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", padding: "16px 20px", background: "var(--paper)", border: "1px solid var(--border)", borderLeft: "3px solid var(--red)", borderRadius: 10, marginBottom: 32 }}>
          <span style={{ fontSize: 14, color: "var(--ink-2)", fontWeight: 500 }}>Rule out setup first: SPF, DKIM, DMARC and blacklists in one free check.</span>
          <Link href="/test" data-cta="problem-top" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, color: "#fff", background: "var(--ink)", padding: "9px 16px", borderRadius: 8, textDecoration: "none" }}>
            Check my domain <ArrowRight size={13} />
          </Link>
        </div>

        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />

        <section className="problem-faq" aria-labelledby="faq-heading" style={{ marginTop: 40 }}>
          <h2 id="faq-heading" style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--ink)", marginBottom: 14 }}>Frequently asked questions</h2>
          {p.faq.map(f => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section aria-labelledby="sources-heading" style={{ marginTop: 32 }}>
          <h2 id="sources-heading" style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink-4)", marginBottom: 10 }}>Sources</h2>
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
            {p.sources.map(s => (
              <li key={s.url} style={{ fontSize: 13, lineHeight: 1.5 }}>
                <a href={s.url} target="_blank" rel="noopener" style={{ color: "var(--ink-3)" }}>{s.title}</a>
              </li>
            ))}
          </ul>
        </section>

        <ThreeOutcomes notes={p.outcomes} primary={p.primary} slug={p.slug} />

        <aside style={{ marginTop: 28, padding: "14px 18px", background: "var(--paper)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12, color: "var(--ink-4)", lineHeight: 1.65 }}>
          <strong style={{ color: "var(--ink-3)" }}>About this page.</strong> BurnedInbox is free and built by the team behind{" "}
          <a href="https://warminboxes.com" target="_blank" rel="noopener" style={{ color: "var(--ink-3)" }}>WarmInboxes</a>, which sells pre-warmed and fresh inboxes. Studies and operating rules cited here are WarmInboxes&apos; own fleet data and are labelled as such. Mailbox providers don&apos;t publish their filtering rules, so treat thresholds and timelines as working ranges, not guarantees.
        </aside>

        {related.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink-4)", marginBottom: 14 }}>Related problems</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {related.map(r => (
                <Link key={r.slug} href={r.path} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 16px", background: "var(--paper)", border: "1px solid var(--border)", borderRadius: 9, textDecoration: "none" }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)" }}>{r.title}</span>
                  <ArrowRight size={13} style={{ color: "var(--ink-4)", flexShrink: 0 }} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

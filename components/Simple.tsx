import Link from "next/link";
import { ProblemNav } from "@/components/ProblemArticle";

// A plain page: a heading, a line, then sections. Used by /plugin and /partners.
export function SimplePage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper-2)" }}>
      <ProblemNav back={{ href: "/", label: "Home" }} />
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "48px 16px 80px" }}>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.08, marginBottom: 14 }}>{title}</h1>
        <p style={{ fontSize: 18, color: "var(--ink-3)", lineHeight: 1.6, marginBottom: 32 }}>{intro}</p>
        {children}
        <p style={{ marginTop: 32, fontSize: 14, color: "var(--ink-3)" }}><Link href="/test" style={{ color: "var(--red)", fontWeight: 600 }}>Check your domain free</Link></p>
      </main>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card" style={{ padding: 24, marginBottom: 14 }}>
      <h2 style={{ fontSize: 19, marginBottom: 12 }}>{title}</h2>
      <div style={{ fontSize: 15, color: "var(--ink-2)", lineHeight: 1.7 }}>{children}</div>
    </section>
  );
}

export function Steps({ items }: { items: React.ReactNode[] }) {
  return <ol style={{ paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 }}>{items.map((t, i) => <li key={i}>{t}</li>)}</ol>;
}

export function Code({ children }: { children: string }) {
  return <pre className="mono" style={{ background: "var(--paper-3)", borderRadius: 8, padding: "12px 14px", fontSize: 13, overflowX: "auto", margin: "10px 0", userSelect: "all" }}>{children}</pre>;
}

export function Soon() {
  return <p style={{ background: "var(--ink)", color: "#fff", borderRadius: 10, padding: "12px 16px", fontSize: 14, marginBottom: 14 }}>Placement tests open soon. The domain check works today.</p>;
}

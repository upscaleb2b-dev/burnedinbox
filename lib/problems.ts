// Canonical problem pages: one page per problem-first query, each ending in
// one of three outcomes (fix it, recover it, replace it). The page content
// lives in problems-data.ts; ordering, labels and the primary outcome live here.
import { PROBLEM_DATA } from "./problems-data";

export type Outcome = "fix" | "recover" | "replace";

export interface Problem {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  keyword: string;
  summary: string;
  html: string;
  outcomes: Record<Outcome, string>;
  faq: { q: string; a: string }[];
  sources: { title: string; url: string }[];
  related: string[];
}

export const PROBLEMS_PUBLISHED = "2026-12-01";

// Hub order, short nav label, and which outcome most readers of the page land on.
export const PROBLEM_META: { slug: string; label: string; primary: Outcome }[] = [
  { slug: "cold-email-going-to-spam",              label: "Cold email going to spam",         primary: "fix" },
  { slug: "google-workspace-emails-going-to-spam", label: "Google Workspace going to spam",   primary: "fix" },
  { slug: "outlook-emails-going-to-junk",          label: "Outlook going to junk",            primary: "fix" },
  { slug: "reply-rate-dropped",                    label: "Reply rate suddenly dropped",      primary: "recover" },
  { slug: "high-bounce-rate",                      label: "High bounce rate",                 primary: "fix" },
  { slug: "domain-blacklisted",                    label: "Domain blacklisted",               primary: "recover" },
  { slug: "one-inbox-not-getting-replies",         label: "One inbox stopped getting replies", primary: "fix" },
  { slug: "spf-dkim-dmarc-failing",                label: "SPF, DKIM or DMARC failing",       primary: "fix" },
  { slug: "tracking-domain-problems",              label: "Tracking domain problems",         primary: "fix" },
  { slug: "is-my-domain-burned",                   label: "Is my domain burned?",             primary: "recover" },
  { slug: "recover-burned-domain",                 label: "Recover a burned domain",          primary: "recover" },
];

const bySlug = new Map((PROBLEM_DATA as Problem[]).map(p => [p.slug, p]));

export const PROBLEMS: (Problem & { label: string; primary: Outcome; path: string })[] = PROBLEM_META
  .filter(m => bySlug.has(m.slug))
  .map(m => ({ ...bySlug.get(m.slug)!, label: m.label, primary: m.primary, path: `/problems/${m.slug}` }));

export function getProblem(slug: string) {
  return PROBLEMS.find(p => p.slug === slug);
}

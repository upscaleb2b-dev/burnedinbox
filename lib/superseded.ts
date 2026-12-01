// Older pages that answered the same query as a canonical /problems page.
// Each one 301s to its replacement (next.config.ts) and is dropped from the
// guide list, blog index, sitemap and llms.txt so only one URL competes.
export const SUPERSEDED: Record<string, string> = {
  "/burned-domain-checker": "/problems/is-my-domain-burned",
  "/cold-email-no-replies": "/problems/reply-rate-dropped",
  "/email-blacklist-checker": "/problems/domain-blacklisted",
  "/microsoft-365-emails-going-to-junk": "/problems/outlook-emails-going-to-junk",
  "/blog/google-workspace-emails-go-to-spam": "/problems/google-workspace-emails-going-to-spam",
  "/blog/why-cold-emails-suddenly-going-to-spam": "/problems/cold-email-going-to-spam",
};

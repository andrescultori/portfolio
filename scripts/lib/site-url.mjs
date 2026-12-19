const DEFAULT_SITE_URL = "https://andrescultori.pages.dev";

/* Priority: SITE_URL (explicit override) -> CF_PAGES_URL (set automatically
   by Cloudflare Pages at build time, so in practice this is what runs in
   production) -> the hardcoded production URL, kept only as a last-resort
   default so a local/manual build never fails for lack of a site URL. */
/* A host typed without a scheme ("example.com", the usual way to fill the Cloudflare
   variable) becomes https://example.com; otherwise canonicals, the sitemap and og:url
   would be relative and invalid. */
export function normalizeSiteUrl(raw) {
  const v = String(raw).trim();
  return /^https?:\/\//i.test(v) ? v : `https://${v.replace(/^\/+/, "")}`;
}

export function resolveSiteUrl(env = {}) {
  if (env.SITE_URL) {
    return { url: normalizeSiteUrl(env.SITE_URL), source: "SITE_URL" };
  }
  if (env.CF_PAGES_URL) {
    return { url: normalizeSiteUrl(env.CF_PAGES_URL), source: "CF_PAGES_URL" };
  }
  return { url: DEFAULT_SITE_URL, source: "default" };
}

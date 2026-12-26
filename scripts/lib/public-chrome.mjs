import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { escapeHtml, safeJsonLd } from "./html.mjs";
import { t } from "./public-strings.mjs";
import { HOME_SECTIONS } from "./home-sections.mjs";

/* Fingerprint of css/site.css: a changed stylesheet gets a new URL, so a browser or edge
   cache can never keep serving old CSS against new HTML (stale layout after a publish). */
const CSS_VERSION = createHash("sha256")
  .update(readFileSync(new URL("../../css/site.css", import.meta.url)))
  .digest("hex")
  .slice(0, 10);

const FONTS_LINK =
  '<link rel="preload" href="/css/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/css/fonts/space-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>';

/* <head>: title/description, canonical + hreflang alternates (en, pt-BR,
   x-default -> en), OG/Twitter, optional JSON-LD. assetBase lets project
   pages (one directory deep) and the home/work pages (root) share this. */
export function renderHead({ lang, title, description, canonicalUrl, altUrls, ogImage, jsonLd, robots }) {
  // Every page gets a share card: its own image when it has one, else the site-wide default
  // (so LinkedIn/WhatsApp/Slack previews are never a bare link).
  ogImage = ogImage || new URL("/img/og-default.png", canonicalUrl).href;
  const ogImageTag = ogImage ? `\n  <meta property="og:image" content="${escapeHtml(ogImage)}">` : "";
  const jsonLdTag = (Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [])
    .map((j) => `\n  <script type="application/ld+json">${safeJsonLd(j)}</script>`)
    .join("");
  const robotsTag = robots ? `\n  <meta name="robots" content="${escapeHtml(robots)}">` : "";
  return `<meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#0A0C10">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">${robotsTag}
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="alternate" hreflang="en" href="${altUrls.en}">
  <link rel="alternate" hreflang="pt-BR" href="${altUrls.pt}">
  <link rel="alternate" hreflang="x-default" href="${altUrls.en}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonicalUrl}">${ogImageTag}
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
  ${FONTS_LINK}
  <link rel="stylesheet" href="/css/site.css?v=${CSS_VERSION}">${jsonLdTag}`;
}

/* Inline bootstrap: adds "js" before motion.js runs any observer, and a
   1.5s safety net in case motion.js never finishes — see css/site.css's
   "Motion" block and README.md for why this exists. */
export const BOOTSTRAP_SCRIPT = `<script>
    (function () {
      document.documentElement.classList.add("js");
      if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        document.documentElement.classList.add("story-pre");
      }
      setTimeout(function () {
        if (!document.documentElement.classList.contains("story-ready")) {
          document.documentElement.classList.remove("story-pre");
        }
        if (!document.documentElement.classList.contains("motion-ready")) {
          document.documentElement.classList.add("reveal-fallback");
        }
      }, 1500);
    })();
  </script>`;

/* EN-only, home-page-only inline redirect: if the visitor hasn't already
   picked a language (no "lang-pref" in localStorage) and their browser
   reports a Portuguese locale, send them to /pt/ before paint. Cloudflare
   Pages' _redirects can't read Accept-Language, so this is done client-side.
   Never added to PT pages (nothing to redirect to) or to work/project pages
   (only the home page should auto-redirect). Callers append this string to
   renderHead()'s own return value. */
export function homeLangRedirectScript(lang) {
  if (lang !== "en") return "";
  return `
  <script>
    (function () {
      try {
        if (localStorage.getItem("lang-pref")) return;
        if (navigator.language && navigator.language.toLowerCase().indexOf("pt") === 0) {
          sessionStorage.setItem("lang-auto", "1");
          location.replace("/pt/");
        }
      } catch (e) {}
    })();
  </script>`;
}

/* Stores the visitor's explicit choice so homeLangRedirectScript() above
   never overrides it again. Inline onclick (not a motion.js listener) so it
   fires synchronously before the browser follows the link's href — same
   reasoning as any plain <a>, no SPA router involved. */
function langPrefOnclick(lang) {
  return `try{localStorage.setItem('lang-pref','${lang}')}catch(e){}`;
}

/* PT home only: explains the automatic redirect above and offers the way
   back. Prerendered hidden; js/motion.js (initLangNotice) shows it once. */
export function langNoticeHtml(lang) {
  if (lang !== "pt") return "";
  const s = (key) => t(lang, key);
  return `<div class="lang-notice" data-lang-notice role="status" hidden>
    <p>${escapeHtml(s("lang_notice_text"))}</p>
    <a href="/" lang="en" onclick="${langPrefOnclick("en")}">${escapeHtml(s("lang_notice_switch"))}</a>
    <button type="button" class="lang-notice-close" data-lang-notice-close aria-label="${escapeHtml(s("lang_notice_close"))}">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>`;
}

/* The switcher keeps visitors on the current host (previews, localhost);
   absolute URLs stay in hreflang only. */
const hostRelative = (href) => {
  try { const u = new URL(href); return u.pathname + u.search + u.hash; } catch { return href; }
};

export function renderHeader({ lang, homeHref, workHref, altHrefs, bookingUrl, activeNav }) {
  const s = (key) => t(lang, key);
  altHrefs = { en: hostRelative(altHrefs.en), pt: hostRelative(altHrefs.pt) };
  const bookBtn = bookingUrl
    ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(bookingUrl)}" target="_blank" rel="noopener">${escapeHtml(s("nav_book_call"))}</a>`
    : "";
  const contactHref = `${homeHref}#contact`;
  const getInTouchBtn = `<a class="btn btn-outline btn-sm nav-get-in-touch" href="${contactHref}">${escapeHtml(s("nav_get_in_touch"))}</a>`;
  /* Phones hide the long button; this short one keeps contact one tap away. */
  const contactShortBtn = `<a class="btn btn-outline btn-sm nav-contact-short" href="${contactHref}">${escapeHtml(s("nav_contact_short"))}</a>`;
  const navLinks = (forPanel) => `
      <a class="nav-link"${activeNav === "work" ? ' aria-current="page"' : ""} href="${workHref}">${escapeHtml(s("nav_work"))}</a>
      ${HOME_SECTIONS.process ? `<a class="nav-link" href="${homeHref}#process">${escapeHtml(s("nav_process"))}</a>` : ""}
      <a class="nav-link" href="${homeHref}#about">${escapeHtml(s("nav_about"))}</a>
      <a class="nav-link" href="${homeHref}#services">${escapeHtml(s("nav_services"))}</a>${
    forPanel ? `\n      <a class="nav-link" href="${contactHref}">${escapeHtml(s("nav_get_in_touch"))}</a>` : ""
  }`;

  return `<header class="site-header">
    <div class="wrap site-header-inner">
      <a class="brand" href="${homeHref}">André Scultori</a>
      <nav class="nav-links" aria-label="Primary">${navLinks(false)}
        <span class="lang-switch">
          <a href="${altHrefs.en}" lang="en" onclick="${langPrefOnclick("en")}"${lang === "en" ? ' aria-current="page"' : ""}>EN</a>
          <a href="${altHrefs.pt}" lang="pt-BR" onclick="${langPrefOnclick("pt")}"${lang === "pt" ? ' aria-current="page"' : ""}>PT</a>
        </span>
        ${getInTouchBtn}
        ${contactShortBtn}
        ${bookBtn}
        <button type="button" class="nav-toggle" aria-label="${escapeHtml(s("nav_menu"))}" aria-expanded="false" aria-controls="nav-panel">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </nav>
    </div>
    <div class="nav-panel" id="nav-panel">${navLinks(true)}</div>
  </header>`;
}

/* The address as text, with a copy button: webmail users and ATS forms
   can't use a mailto: button. Renders nothing without an email. */
export function emailLineHtml(lang, social) {
  if (!social || !social.email) return "";
  const s = (key) => t(lang, key);
  const addr = escapeHtml(social.email);
  return `<p class="email-line">${escapeHtml(s("email_or"))} <a class="u" href="mailto:${addr}">${addr}</a>
        <button type="button" class="email-copy" data-copy="${addr}" data-copied="${escapeHtml(s("email_copied"))}">${escapeHtml(s("email_copy"))}</button>
        <span class="sr-only" role="status" aria-live="polite" data-copy-status></span></p>`;
}

export function renderFooter({ lang, social }) {
  const s = (key) => t(lang, key);
  const githubLink = social.github
    ? `<a class="u" href="${escapeHtml(social.github)}" target="_blank" rel="noopener">${escapeHtml(s("footer_github"))}</a>`
    : "";
  const linkedinLink = social.linkedin
    ? `<a class="u" href="${escapeHtml(social.linkedin)}" target="_blank" rel="noopener">${escapeHtml(s("footer_linkedin"))}</a>`
    : "";
  return `<div class="site-footer-bottom">
      <span>
        ${escapeHtml(s("footer_copyright"))}
        <span class="site-footer-credit">${escapeHtml(s("footer_credit"))}
          <a href="https://github.com/andrescultori" target="_blank" rel="noopener">André Scultori</a>
          &nbsp;·&nbsp;
          <a href="https://github.com/andrescultori/portfolio" target="_blank" rel="noopener">${escapeHtml(s("footer_source"))}</a>
        </span>
      </span>
      <span class="footer-links">
        ${githubLink}
        ${linkedinLink}
      </span>
    </div>`;
}

export function skipLink(lang) {
  return `<a class="skip-link" href="#main">${escapeHtml(t(lang, "skip_link"))}</a>`;
}

export function pageShell({ lang, head, bodyHtml, scripts = [] }) {
  const extra = scripts.map((src) => `\n  <script src="${src}" defer></script>`).join("");
  return `<!doctype html>
<html lang="${t(lang, "html_lang")}">
<head>
  ${head}
  ${BOOTSTRAP_SCRIPT}
</head>
<body>
  ${skipLink(lang)}
${bodyHtml}
  <script src="/js/motion.js" defer></script>${extra}
</body>
</html>
`;
}

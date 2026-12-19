import { escapeHtml } from "./html.mjs";
import { ICON_PATHS } from "./stack-icon-paths.mjs";

/* Icons for the "stack" lists. A label is matched after lowercasing and
   dropping everything that is not a letter or digit ("Tailwind CSS" ->
   "tailwindcss"). Tools with no logo get a two-letter badge so every item
   still has the same shape. */
const ALIASES = {
  react: "react",
  typescript: "typescript",
  vite: "vite",
  tailwindcss: "tailwind",
  supabase: "supabase",
  vercel: "vercel",
  html: "html",
  html5: "html",
  javascript: "javascript",
  js: "javascript",
  css: "css",
  cloudflarepages: "cfpages",
  cloudflareworkers: "cfworkers",
  make: "make",
  makecom: "make",
  clickup: "clickup",
  googlesheets: "sheets",
  appsscript: "appsscript",
  googleappsscript: "appsscript",
  chartjs: "chartjs",
  claude: "claude",
  resend: "resend",
  githubpages: "ghpages",
  nodejs: "node",
  tanstackstart: "tanstack",
  tanstack: "tanstack",
  vitest: "vitest",
  googleoauth: "google",
  googledriveapi: "drive",
  googledrive: "drive",
  postgresql: "postgres",
  postgres: "postgres",
  n8n: "n8n",
  netlify: "netlify",
  github: "github",
};

const normalize = (label) => String(label ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

function badgeText(label) {
  const words = String(label ?? "").split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || "?").slice(0, 2).toUpperCase();
}

/* The icon alone, decorative (the name is always next to it or in a title). */
export function stackIconHtml(label) {
  const key = ALIASES[normalize(label)];
  const path = key && ICON_PATHS[key];
  if (path) {
    return `<svg class="stack-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
  }
  return `<span class="stack-icon stack-icon--badge" aria-hidden="true">${escapeHtml(badgeText(label))}</span>`;
}

/* Icon + name, used where there is room (project page, card tags). */
/* Plain text chip, used on project pages: mixing brand logos with
   two-letter monograms for tools without a logo read as unfinished. */
export function stackPlainTagHtml(label) {
  return `<span class="tag">${escapeHtml(label)}</span>`;
}

export function stackTagHtml(label) {
  return `<span class="tag tag--icon">${stackIconHtml(label)}${escapeHtml(label)}</span>`;
}

/* Icons only, for tight rows. Each item keeps its name as text for screen
   readers and as a tooltip; items past `max` collapse into "+N". */
/* Plain-text tool names ("Power BI · n8n · SharePoint") for cards, where
   recruiters keyword-scan and icons alone are unreadable. Project pages keep
   the icon tags, which already sit beside their names. */
export function stackTextHtml(stack, max = 4) {
  const items = Array.isArray(stack) ? stack.filter(Boolean) : [];
  if (!items.length) return "";
  const shown = items.slice(0, max).map((s) => escapeHtml(s)).join(" · ");
  const rest = items.length - max;
  return `<p class="stack-text">${shown}${rest > 0 ? ` <span class="stack-text-more">+${rest}</span>` : ""}</p>`;
}

export function stackIconRowHtml(stack, max = 6) {
  const items = Array.isArray(stack) ? stack : [];
  if (!items.length) return "";
  const shown = items.slice(0, max);
  const rest = items.slice(max);
  const lis = shown
    .map((s) => `<li title="${escapeHtml(s)}">${stackIconHtml(s)}<span class="sr-only">${escapeHtml(s)}</span></li>`)
    .join("");
  const more = rest.length
    ? `<li class="stack-more" title="${escapeHtml(rest.join(", "))}">+${rest.length}<span class="sr-only">${escapeHtml(rest.join(", "))}</span></li>`
    : "";
  return `<ul class="stack-icons">${lis}${more}</ul>`;
}

import { isValidUrl, isHttpsUrl, isValidCvValue } from "./validate.mjs";
import { escapeHtml } from "./html.mjs";

/* Only these i18n keys can ever be overridden from portfolio_site_settings —
   anything else in the stored JSON is ignored. Mirrored by hand in
   js/i18n.js (browser classic script, can't import this Node module). Keep
   the two lists in sync if a new overridable text is added. */
export const SITE_SETTINGS_TEXT_KEYS = [
  "hero_role",
  "hero_bio",
  "projects_title",
  "projects_subtitle",
  "contact_title",
  "contact_subtitle",
  "footer_tagline",
];

export const SITE_SETTINGS_LINK_KEYS = ["github", "linkedin", "instagram"];

/* Added for the public-site redesign's Contact section. booking must be
   https:// (an external scheduler link); cv_en/cv_pt accept either an
   https:// URL or a path under /cv/ (a file committed to this repo).
   Mirrored by hand in the hub's site settings editor
   (andrescultori/hub, src/lib/site-settings-form.ts). */
export const SITE_SETTINGS_HTTPS_ONLY_LINK_KEYS = ["booking"];
export const SITE_SETTINGS_CV_KEYS = ["cv_en", "cv_pt"];

/* Metrics strip (home page KPIs) — mirrored by hand in js/motion.js
   (browser classic script, can't import this Node module). */
export const SITE_SETTINGS_METRICS_MAX = 6;
export const METRIC_VALUE_MAX = 999999;
export const METRIC_LABEL_MAX = 40;
export const METRIC_AFFIX_PATTERN = /^[~+%xkMh]{0,3}$/;

/* Keeps only whitelisted keys with a non-empty string value. An empty
   string (or a missing key) means "no override" — that's how "Restaurar
   padrão" in the hub works: it just clears the field. */
export function filterI18nOverrides(rawOverrides) {
  const result = { pt: {}, en: {} };
  if (!rawOverrides || typeof rawOverrides !== "object") return result;

  for (const lang of ["pt", "en"]) {
    const langOverrides = rawOverrides[lang];
    if (!langOverrides || typeof langOverrides !== "object") continue;
    for (const key of SITE_SETTINGS_TEXT_KEYS) {
      const value = langOverrides[key];
      if (typeof value === "string" && value.trim()) {
        result[lang][key] = value.trim();
      }
    }
  }
  return result;
}

/* Keeps only github/linkedin/instagram values that are non-empty https(s)
   URLs — anything else (empty, javascript:, plain text) is dropped
   silently, same contract as isValidUrl() elsewhere in this build. */
export function filterLinks(rawLinks) {
  const result = {};
  if (!rawLinks || typeof rawLinks !== "object") return result;

  for (const key of SITE_SETTINGS_LINK_KEYS) {
    const value = rawLinks[key];
    if (typeof value === "string" && isValidUrl(value)) {
      result[key] = value.trim();
    }
  }
  for (const key of SITE_SETTINGS_HTTPS_ONLY_LINK_KEYS) {
    const value = rawLinks[key];
    if (typeof value === "string" && isHttpsUrl(value)) {
      result[key] = value.trim();
    }
  }
  for (const key of SITE_SETTINGS_CV_KEYS) {
    const value = rawLinks[key];
    if (typeof value === "string" && isValidCvValue(value)) {
      result[key] = value.trim();
    }
  }
  return result;
}

function isValidMetricItem(raw) {
  if (!raw || typeof raw !== "object") return false;
  if (!Number.isInteger(raw.value) || raw.value < 0 || raw.value > METRIC_VALUE_MAX) return false;
  const prefix = raw.prefix ?? "";
  const suffix = raw.suffix ?? "";
  if (typeof prefix !== "string" || !METRIC_AFFIX_PATTERN.test(prefix)) return false;
  if (typeof suffix !== "string" || !METRIC_AFFIX_PATTERN.test(suffix)) return false;
  const label = raw.label;
  if (!label || typeof label !== "object") return false;
  const labelPt = label.pt ?? "";
  const labelEn = label.en ?? "";
  if (typeof labelPt !== "string" || labelPt.length > METRIC_LABEL_MAX) return false;
  if (typeof labelEn !== "string" || labelEn.length > METRIC_LABEL_MAX) return false;
  // A hidden item's label never shows anywhere, so only a visible one must
  // actually have a PT label — otherwise it'd render as a bare number.
  const visible = raw.visible !== false;
  if (visible && !labelPt.trim()) return false;
  return true;
}

function sanitizeMetricItem(raw) {
  return {
    value: raw.value,
    prefix: raw.prefix ?? "",
    suffix: raw.suffix ?? "",
    label: { pt: (raw.label.pt ?? "").trim(), en: (raw.label.en ?? "").trim() },
    visible: raw.visible !== false,
  };
}

/* Validates/cleans the metrics-strip override: drops individually invalid
   items (never the whole array for one bad entry — same discard-don't-fail
   precedent as link validation elsewhere in this build), caps at
   SITE_SETTINGS_METRICS_MAX. Returns null — "no override, use the code's 4
   defaults" — when the input is empty, not an array, or every item turned
   out invalid, exactly like "Restaurar padrão" clearing other fields. */
export function filterMetrics(rawMetrics) {
  if (!Array.isArray(rawMetrics) || rawMetrics.length === 0) return null;
  const cleaned = rawMetrics.filter(isValidMetricItem).slice(0, SITE_SETTINGS_METRICS_MAX).map(sanitizeMetricItem);
  return cleaned.length ? cleaned : null;
}

/* Builds the metrics-strip's inner HTML (the <div class="metric"> items)
   from an override array — only called when filterMetrics() didn't return
   null. Hidden items (visible: false) are simply not rendered. Composes
   the aria-label inline (prefix+value+suffix+label) instead of going
   through the fixed I18N-table keys the 4 built-in defaults use, since
   these are arbitrary admin-authored items — marked data-custom-metric so
   the browser's language toggle knows to re-derive text/aria-label from
   data-metric-label-pt/en instead of the I18N table. */
export function renderMetricsHtml(metrics) {
  return metrics
    .filter((m) => m.visible)
    .map((m) => {
      const prefix = m.prefix || "";
      const suffix = m.suffix || "";
      const labelPt = (m.label && m.label.pt) || "";
      const labelEn = (m.label && m.label.en) || "";
      const display = `${escapeHtml(prefix)}${m.value}${escapeHtml(suffix)}`;
      const ariaLabel = `${prefix}${m.value}${suffix} ${labelPt}`.trim();
      return `<div class="metric" data-reveal data-custom-metric aria-label="${escapeHtml(ariaLabel)}">
        <span class="metric-value" aria-hidden="true" data-count-to="${m.value}" data-count-prefix="${escapeHtml(prefix)}" data-count-suffix="${escapeHtml(suffix)}">${display}</span>
        <span class="metric-label" aria-hidden="true" data-metric-label-pt="${escapeHtml(labelPt)}" data-metric-label-en="${escapeHtml(labelEn)}">${escapeHtml(labelPt)}</span>
      </div>`;
    })
    .join("\n");
}

const METRICS_MARKER = /<!-- PRERENDER:METRICS:START -->[\s\S]*?<!-- PRERENDER:METRICS:END -->/;

/* Replaces the <!-- PRERENDER:METRICS:START/END --> block in a prerendered
   HTML string with freshly rendered metric items — but only when
   metricsOverride is non-null (filterMetrics() already returned null for
   "no override"), so the 4 built-in defaults between the markers are left
   completely untouched otherwise. Throws if the markers are missing from
   an override that needs applying (same contract as the CARDS/NOSCRIPT
   markers in scripts/build.mjs) — never silently drops the override. */
export function substituteMetrics(html, metricsOverride) {
  if (!metricsOverride) return html;
  if (!METRICS_MARKER.test(html)) {
    throw new Error("Marcadores <!-- PRERENDER:METRICS:START/END --> não encontrados em index.html.");
  }
  const metricsHtml = renderMetricsHtml(metricsOverride);
  return html.replace(METRICS_MARKER, `<!-- PRERENDER:METRICS:START -->\n${metricsHtml}\n<!-- PRERENDER:METRICS:END -->`);
}

/* Builds the public Storage URL for the profile photo, with a ?v=<updatedAt>
   cache-buster so a re-upload (same path, upsert) doesn't serve a stale
   cached image. Returns "" when there's no photo configured. */
export function resolvePhotoUrl({ supabaseUrl, bucket, photoPath, updatedAt }) {
  if (!photoPath || !supabaseUrl || !bucket) return "";

  const base = String(supabaseUrl).replace(/\/+$/, "");
  const cleanPath = String(photoPath).replace(/^\/+/, "");
  const url = `${base}/storage/v1/object/public/${bucket}/${cleanPath}`;

  if (!updatedAt) return url;
  const version = encodeURIComponent(new Date(updatedAt).getTime());
  return `${url}?v=${version}`;
}

/* Replaces the text content of the first element with a matching
   data-i18n="key" attribute in a prerendered HTML string — the same
   substitution the browser's applyStaticI18n() performs at runtime, but
   baked into the static build output. rawText is HTML-escaped internally,
   so callers must always pass the raw override/default string, never
   pre-escaped markup. A no-op (returns html unchanged) when the key isn't
   found, so calling it for an untouched default is always safe. */
export function substituteDataI18n(html, key, rawText) {
  const tagRe = new RegExp(`<([a-zA-Z0-9]+)([^>]*\\bdata-i18n="${key}"[^>]*)>([\\s\\S]*?)(</\\1>)`);
  if (!tagRe.test(html)) return html;
  const escaped = escapeHtml(rawText);
  return html.replace(tagRe, (_match, tag, attrs, _oldText, closeTag) => `<${tag}${attrs}>${escaped}${closeTag}`);
}

/* Replaces the href of the first <a id="..."> found in a prerendered HTML
   string. No-op when the id isn't found or newHref isn't a valid https(s)
   URL — leaves the existing (default) href untouched either way. */
export function replaceHrefById(html, id, newHref) {
  if (!newHref || !isValidUrl(newHref)) return html;
  const tagRe = new RegExp(`<a\\b[^>]*\\bid="${id}"[^>]*>`);
  const match = html.match(tagRe);
  if (!match) return html;
  const originalTag = match[0];
  const updatedTag = originalTag.replace(/href="[^"]*"/, `href="${escapeHtml(newHref)}"`);
  return html.replace(originalTag, updatedTag);
}

/* Replaces the src of the first <img id="..."> found in a prerendered HTML
   string. No-op when the id isn't found or newSrc is empty. */
export function replaceImgSrcById(html, id, newSrc) {
  if (!newSrc) return html;
  const tagRe = new RegExp(`<img\\b[^>]*\\bid="${id}"[^>]*>`);
  const match = html.match(tagRe);
  if (!match) return html;
  const originalTag = match[0];
  const updatedTag = originalTag.replace(/src="[^"]*"/, `src="${escapeHtml(newSrc)}"`);
  return html.replace(originalTag, updatedTag);
}

/* Replaces the text content of the first element with a matching id — used
   for the contact page's GitHub item, whose visible label *is* the URL
   itself (unlike the generic "LinkedIn"/"Instagram" labels, which never
   change). No-op when the id isn't found or newText is empty. */
export function replaceTextById(html, id, newText) {
  if (!newText) return html;
  const tagRe = new RegExp(`(<[a-zA-Z0-9]+\\b[^>]*\\bid="${id}"[^>]*>)([\\s\\S]*?)(</[a-zA-Z0-9]+>)`);
  if (!tagRe.test(html)) return html;
  const escaped = escapeHtml(newText);
  return html.replace(tagRe, (_match, open, _oldText, close) => `${open}${escaped}${close}`);
}

/**
 * Fetches the single portfolio_site_settings row, Supabase-first, falling
 * back to "use the code's own defaults" (source: "default") on any failure
 * — there is no JSON-file equivalent for site settings, unlike projects.
 */
export async function fetchSiteSettings({ supabaseUrl, supabaseKey, fetchImpl, timeoutMs = 10000, source }) {
  const fetchFn = fetchImpl || fetch;

  if (source === "json") {
    return {
      settings: null,
      source: "default",
      warnings: [],
    };
  }

  if (!supabaseUrl || !supabaseKey) {
    return {
      settings: null,
      source: "default",
      warnings: ["SUPABASE_URL/SUPABASE_ANON_KEY não configurados — settings do site usam os padrões do código."],
    };
  }

  const endpoint = `${supabaseUrl}/rest/v1/portfolio_site_settings?select=*&id=eq.1&limit=1`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchFn(endpoint, { headers: { apikey: supabaseKey }, signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Supabase respondeu HTTP ${res.status}`);
    }
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return {
        settings: null,
        source: "default",
        warnings: ["Supabase não retornou a linha de site settings — usando os padrões do código."],
      };
    }

    const row = rows[0];
    return {
      settings: {
        photoPath: row.photo_path || "",
        links: filterLinks(row.links),
        i18nOverrides: filterI18nOverrides(row.i18n_overrides),
        metrics: filterMetrics(row.metrics),
        updatedAt: row.updated_at || null,
      },
      source: "supabase",
      warnings: [],
    };
  } catch (err) {
    const reason = err && err.name === "AbortError" ? "timeout" : err.message;
    return {
      settings: null,
      source: "default",
      warnings: [`Supabase inacessível para site settings (${reason}) — usando os padrões do código.`],
    };
  } finally {
    clearTimeout(timer);
  }
}

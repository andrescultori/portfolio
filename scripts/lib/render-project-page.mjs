import { getProjectVisualHtml, hasAuthoredVisual } from "./project-visuals.mjs";
import { stackPlainTagHtml } from "./stack-icons.mjs";
import { t, categoryLabel } from "./public-strings.mjs";
import { homePath, workIndexPath, projectPath, absoluteUrl, assetSrc, OTHER_LANG, whatsappUrl } from "./public-urls.mjs";
import { renderHead, renderHeader, renderFooter, emailLineHtml, pageShell } from "./public-chrome.mjs";
import { escapeHtml } from "./html.mjs";
import { scenarioChartHtml } from "./scenario-chart.mjs";

const ICON_GITHUB =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.73.5.98 5.24.98 11.5c0 4.98 3.23 9.2 7.71 10.69.56.1.77-.24.77-.54 0-.27-.01-1.16-.02-2.1-3.14.68-3.8-1.34-3.8-1.34-.51-1.31-1.25-1.66-1.25-1.66-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.51-.29-5.15-1.26-5.15-5.6 0-1.24.44-2.25 1.16-3.04-.12-.29-.5-1.45.11-3.02 0 0 .95-.3 3.12 1.16a10.8 10.8 0 0 1 5.68 0c2.16-1.46 3.11-1.16 3.11-1.16.62 1.57.23 2.73.11 3.02.73.79 1.16 1.8 1.16 3.04 0 4.35-2.65 5.31-5.17 5.59.4.35.76 1.03.76 2.08 0 1.5-.01 2.71-.01 3.08 0 .3.2.65.78.54A10.52 10.52 0 0 0 23.02 11.5C23.02 5.24 18.27.5 12 .5Z"/></svg>';
const ICON_EXTERNAL =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>';

function resolveAbsoluteImageUrl(src, siteUrl) {
  if (!src) return "";
  if (/^https?:\/\//i.test(src)) return src;
  return `${siteUrl}/${String(src).replace(/^\/+/, "")}`;
}

/* Picks the current language's text, falling back to the other language's
   when the current one is empty — returning which language was actually
   used, so the caller can set lang="pt"/"en" on that element when it
   differs from the page's own html lang. Returns null when both are
   empty, so the caller can skip the whole block/section. */
function pickText(field, lang) {
  if (!field || typeof field !== "object") return null;
  const other = OTHER_LANG[lang];
  const primary = typeof field[lang] === "string" ? field[lang].trim() : "";
  if (primary) return { text: primary, lang };
  const fallback = typeof field[other] === "string" ? field[other].trim() : "";
  if (fallback) return { text: fallback, lang: other };
  return null;
}

function langAttr(pageLang, textLang) {
  if (textLang === pageLang) return "";
  return ` lang="${textLang === "pt" ? "pt-BR" : "en"}"`;
}

function hasCaseStudyContent(caseStudy) {
  if (!caseStudy || typeof caseStudy !== "object") return false;
  const textFields = ["problem", "data", "approach", "insights", "impact"];
  const hasText = textFields.some((key) => {
    const f = caseStudy[key];
    return f && ((f.pt && f.pt.trim()) || (f.en && f.en.trim()));
  });
  const hasMetrics = Array.isArray(caseStudy.metrics) && caseStudy.metrics.length > 0;
  return hasText || hasMetrics;
}

function metaRowHtml(lang, project) {
  if (!project.stack || !project.stack.length) return "";
  return `<div class="cs-meta-row">
      <div class="cs-meta-item"><span class="k">${escapeHtml(t(lang, "cs_meta_tools"))}</span><span class="tag-row">${project.stack.map((s) => stackPlainTagHtml(s)).join("")}</span></div>
    </div>`;
}

function resultStripHtml(lang, metrics) {
  if (!Array.isArray(metrics) || !metrics.length) return "";
  const items = metrics
    .slice(0, 3)
    .map((m) => {
      const label = pickText(m.label, lang);
      if (!label) return "";
      const kind = m.kind === "estimated" ? t(lang, "cs_metric_estimated") : t(lang, "cs_metric_measured");
      return `<div class="cs-result">
          <span class="val mono">${escapeHtml(m.value)}</span>
          <span class="label"${langAttr(lang, label.lang)}>${escapeHtml(label.text)}</span>
          <span class="kind">${escapeHtml(kind)}</span>
        </div>`;
    })
    .filter(Boolean)
    .join("");
  if (!items) return "";
  return `<section class="cs-results"><div class="wrap cs-results-row">${items}</div></section>`;
}

function visualHtml(lang, project) {
  if (project.powerbiUrl) {
    return `<section class="cs-visual"><div class="wrap">
        <div class="cs-visual-embed">
          <iframe src="${escapeHtml(project.powerbiUrl)}" title="${escapeHtml(project.title)} — Power BI" loading="lazy" referrerpolicy="no-referrer" allowfullscreen></iframe>
        </div>
        <p class="cs-visual-caption">${escapeHtml(t(lang, "cs_demo_caption"))}</p>
      </div></section>`;
  }
  const src = project.screenshots && project.screenshots[0] ? project.screenshots[0] : project.cardImage;
  if (!src) return "";
  return `<section class="cs-visual"><div class="wrap">
      <div class="cs-visual-frame"><img src="${escapeHtml(assetSrc(src))}" alt="${escapeHtml(project.title)}" loading="lazy"></div>
    </div></section>`;
}

/* An authored chart leads the page, ahead of any screenshot. */
function chartSectionHtml(lang, project) {
  const chart = scenarioChartHtml(lang, project.slug);
  return chart ? `<section class="cs-visual"><div class="wrap">${chart}</div></section>` : "";
}

/* The case study as a 3-step timeline: Before (problem + data) → What I did
   (approach + insights) → Today (impact). Each step is optional; a step with
   no text is left out. before_images / after_images are optional keys inside
   case_study (no schema change) shown under steps 1 and 3. */
export const TIMELINE_IMAGES_MAX = 4;

/* before_images / after_images: up to 4 images per step (arrays inside
   case_study). The older single before_image / after_image strings still work. */
export function timelineImageList(list, single) {
  const items = Array.isArray(list) ? list : [];
  const all = [...items, ...(items.length ? [] : [single])];
  return all.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim()).slice(0, TIMELINE_IMAGES_MAX);
}

function timelineImageHtml(images, alt) {
  if (!images || !images.length) return "";
  const figures = images
    .map((src, i) => {
      const label = images.length > 1 ? `${alt} (${i + 1}/${images.length})` : alt;
      return `<figure class="cs-step-figure"><img src="${escapeHtml(assetSrc(src))}" alt="${escapeHtml(label)}" loading="lazy"></figure>`;
    })
    .join("");
  return `<div class="cs-step-figures cs-step-figures--${images.length}">${figures}</div>`;
}

function caseStudySectionsHtml(lang, caseStudy, title = "") {
  const paras = (items) =>
    items
      .filter(Boolean)
      .map((p) => `<p${langAttr(lang, p.lang)}>${escapeHtml(p.text)}</p>`)
      .join("\n            ");

  const steps = [
    {
      key: "before",
      label: t(lang, "cs_step_before"),
      texts: [pickText(caseStudy.problem, lang), pickText(caseStudy.data, lang)],
      image: timelineImageList(caseStudy.before_images, caseStudy.before_image),
    },
    {
      key: "did",
      label: t(lang, "cs_step_did"),
      texts: [pickText(caseStudy.approach, lang), pickText(caseStudy.insights, lang)],
    },
    {
      key: "today",
      label: t(lang, "cs_step_today"),
      texts: [pickText(caseStudy.impact, lang)],
      image: timelineImageList(caseStudy.after_images, caseStudy.after_image),
    },
  ].filter((step) => step.texts.some(Boolean));

  if (!steps.length) return "";
  const items = steps
    .map(
      (step) => `<li class="cs-step cs-step--${step.key}" data-reveal>
          <span class="cs-step-marker" aria-hidden="true"></span>
          <div class="cs-step-content">
            <h2>${escapeHtml(step.label)}</h2>
            <div class="cs-section-body">${paras(step.texts)}</div>
            ${timelineImageHtml(step.image, `${step.label}: ${title}`)}
          </div>
        </li>`
    )
    .join("\n        ");
  return `<ol class="cs-timeline">
        ${items}
      </ol>`;
}

/* A case-study page shows screenshots[0] as the hero. The other screenshots
   (minus any already used in the timeline) go in a gallery after the story,
   so images uploaded in the hub aren't silently dropped. */
function galleryHtml(lang, project, caseStudy) {
  const used = new Set([
    ...timelineImageList(caseStudy.before_images, caseStudy.before_image),
    ...timelineImageList(caseStudy.after_images, caseStudy.after_image),
  ]);
  const hero = project.screenshots && project.screenshots[0] ? project.screenshots[0] : project.cardImage;
  const rest = [...new Set((project.screenshots || []).slice(1))].filter((src) => src && src !== hero && !used.has(src));
  if (!rest.length) return "";
  const figures = rest
    .map((src, i) => `<figure class="cs-gallery-item"><img src="${escapeHtml(assetSrc(src))}" alt="${escapeHtml(`${project.title} (${i + 1}/${rest.length})`)}" loading="lazy"></figure>`)
    .join("\n        ");
  return `<section class="cs-gallery"><div class="wrap">
      <h2>${escapeHtml(t(lang, "cs_gallery"))}</h2>
      <div class="cs-gallery-grid">
        ${figures}
      </div>
    </div></section>`;
}

export function ctaHtml(lang, social) {
  const cvHref = lang === "pt" ? social.cv_pt : social.cv_en;
  const buttons = [
    social.email && { href: `mailto:${social.email}`, label: t(lang, "contact_email"), ext: false },
    social.linkedin && { href: social.linkedin, label: t(lang, "contact_linkedin"), ext: true },
    whatsappUrl(social.whatsapp, t(lang, "contact_whatsapp_text")) && { href: whatsappUrl(social.whatsapp, t(lang, "contact_whatsapp_text")), label: t(lang, "contact_whatsapp"), ext: true },
    cvHref && { href: cvHref, label: t(lang, "contact_cv"), ext: true },
  ]
    .filter(Boolean)
    .map(
      (btn, i) =>
        `<a class="btn ${i === 0 ? "btn-on-dark" : "btn-outline-on-dark"}" href="${escapeHtml(btn.href)}"${btn.ext ? ' target="_blank" rel="noopener"' : ""}>${escapeHtml(btn.label)}</a>`
    )
    .join("\n        ");
  return `<section class="cs-cta">
      <div class="wrap cs-cta-inner">
        <h2>${escapeHtml(t(lang, "cs_cta_h2"))}</h2>
        <div class="contact-actions">${buttons}</div>
        ${emailLineHtml(lang, social)}
        ${renderFooter({ lang, social })}
      </div>
    </section>`;
}

function noteHtml(lang, project) {
  const note = pickText(project.note, lang);
  if (!note) return "";
  return `<p class="note-box"${langAttr(lang, note.lang)}>${escapeHtml(note.text)}</p>`;
}

/* "Next step" / "Earlier step" links between projects that continue one
   another (see project-series.mjs). */
function seriesHtml(lang, series) {
  return [["series_previous", series.previous], ["series_next", series.next]]
    .filter(([, other]) => other)
    .map(([key, other]) => `<p class="series-link">${escapeHtml(t(lang, key))} <a href="${projectPath(lang, other.slug)}">${escapeHtml(other.title)}</a></p>`)
    .join("");
}

function fallbackLayoutHtml(lang, project, series) {
  const desc = pickText(project.description, lang);
  const descHtml = desc ? `<p${langAttr(lang, desc.lang)}>${escapeHtml(desc.text)}</p>` : "";
  const noteHtmlStr = noteHtml(lang, project);

  const shots = project.screenshots || [];
  const chart = scenarioChartHtml(lang, project.slug);
  const shotsHtml = shots.length
    ? `<div class="fallback-shots">
        ${shots.map((src) => `<img src="${escapeHtml(assetSrc(src))}" alt="${escapeHtml(project.title)}" loading="lazy">`).join("\n        ")}
      </div>`
    : "";

  const tags = (project.stack || []).map((s) => stackPlainTagHtml(s)).join("");
  const liveLink = project.links && project.links.live
    ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(project.links.live)}" target="_blank" rel="noopener">${ICON_EXTERNAL} ${escapeHtml(t(lang, "link_live"))}</a>`
    : "";
  const githubLink = project.links && project.links.github
    ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(project.links.github)}" target="_blank" rel="noopener">${ICON_GITHUB} ${escapeHtml(t(lang, "link_github"))}</a>`
    : "";
  const commercialBadge = project.commercial
    ? `<span class="badge-soft">${escapeHtml(t(lang, "badge_commercial"))}</span>`
    : "";

  return `<div class="fallback-body"><div class="wrap" style="display:flex;gap:56px;flex-wrap:wrap;width:100%">
      <div class="fallback-main">
        ${!chart && !shots.length && hasAuthoredVisual(project) ? `<div class="fallback-visual">${getProjectVisualHtml(lang, project)}</div>` : ""}
        ${descHtml}
        ${seriesHtml(lang, series)}
        ${chart}
        ${noteHtmlStr}
        ${shotsHtml}
      </div>
      <aside class="fallback-side">
        ${commercialBadge}
        <div>
          <h2>${escapeHtml(t(lang, "fallback_stack"))}</h2>
          <div class="tag-row">${tags}</div>
        </div>${liveLink || githubLink ? `
        <div>
          <h2>${escapeHtml(t(lang, "fallback_links"))}</h2>
          <div style="display:flex;flex-direction:column;gap:10px">${liveLink}${githubLink}</div>
        </div>` : ""}
      </aside>
    </div></div>`;
}

/* Full case-study layout when the project has any case_study content
   (text fields and/or metrics), otherwise a clean fallback layout with
   just description/screenshots/stack/links. Both are fully prerendered,
   one language per build (lang: "en" | "pt") — no runtime toggle. */
function topNavHtml(lang, workHref, nextProject) {
  const next = nextProject
    ? `<a class="u cs-next" href="${projectPath(lang, nextProject.slug)}">${escapeHtml(t(lang, "cs_cta_next"))}</a>`
    : "";
  return `<div class="cs-topnav"><a class="u cs-back" href="${workHref}">${escapeHtml(t(lang, "cs_back"))}</a>${next}</div>`;
}

export function renderProjectPage({ lang, project, siteUrl, social, nextProject, series = {} }) {
  const homeHref = homePath(lang);
  const workHref = workIndexPath(lang);
  const pagePath = projectPath(lang, project.slug);
  const altHrefs = {
    en: absoluteUrl(siteUrl, projectPath("en", project.slug)),
    pt: absoluteUrl(siteUrl, projectPath("pt", project.slug)),
  };
  const canonicalUrl = absoluteUrl(siteUrl, pagePath);

  const descForMeta = pickText(project.description, lang);
  const imageCandidate = project.cardImage || (project.screenshots && project.screenshots[0]) || "";
  const imageUrl = resolveAbsoluteImageUrl(imageCandidate, siteUrl);
  const hasImage = Boolean(imageUrl);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: descForMeta ? descForMeta.text : "",
    url: canonicalUrl,
    author: { "@type": "Person", name: "André Scultori", url: social.github || "https://github.com/andrescultori" },
  };
  if (hasImage) jsonLd.image = imageUrl;
  if (project.links && project.links.github) jsonLd.codeRepository = project.links.github;
  const sameAs = [project.links && project.links.live, project.links && project.links.github].filter(Boolean);
  if (sameAs.length) jsonLd.sameAs = sameAs;

  const head = renderHead({
    lang,
    title: `${project.title} | André Scultori`,
    description: descForMeta ? descForMeta.text : project.title,
    canonicalUrl,
    altUrls: altHrefs,
    ogImage: imageUrl || undefined,
    jsonLd,
  });
  const header = renderHeader({ lang, homeHref, workHref, altHrefs, bookingUrl: social.booking, activeNav: "work" });

  const useCaseStudy = hasCaseStudyContent(project.caseStudy);
  const lede = pickText(project.description, lang);

  let body;
  if (useCaseStudy) {
    const cs = project.caseStudy || {};
    body = `<main id="main">
      <section class="cs-header">
        <div class="wrap" style="display:flex;flex-direction:column;gap:32px">
          ${topNavHtml(lang, workHref, nextProject)}
          <div class="cs-title-block">
            <h1>${escapeHtml(project.title)}</h1>
            <p class="title-meta">${escapeHtml(t(lang, "cs_eyebrow"))} · ${escapeHtml(categoryLabel(lang, project.category))}</p>
            ${lede ? `<p class="cs-lede"${langAttr(lang, lede.lang)}>${escapeHtml(lede.text)}</p>` : ""}
            ${seriesHtml(lang, series)}
            ${noteHtml(lang, project)}
          </div>
          ${metaRowHtml(lang, project)}
        </div>
      </section>
      ${resultStripHtml(lang, cs.metrics)}
      ${chartSectionHtml(lang, project)}
      ${visualHtml(lang, project)}
      <section class="cs-body"><div class="wrap">
        ${caseStudySectionsHtml(lang, cs, project.title)}
      </div></section>
      ${galleryHtml(lang, project, cs)}
      ${ctaHtml(lang, social)}
    </main>`;
  } else {
    body = `<main id="main">
      <section class="fallback-header"><div class="wrap">
        ${topNavHtml(lang, workHref, nextProject)}
        <h1>${escapeHtml(project.title)}</h1>
        <p class="title-meta">${escapeHtml(categoryLabel(lang, project.category))}</p>
      </div></section>
      ${fallbackLayoutHtml(lang, project, series)}
      ${ctaHtml(lang, social)}
    </main>`;
  }

  const html = pageShell({ lang, head, bodyHtml: `${header}\n${body}` });
  return { html, hasImage };
}

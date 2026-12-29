#!/usr/bin/env node
import { localizeProject, localizeProjects } from "./lib/project-title.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";

import { getProjects } from "./lib/data.mjs";
import { loadSupabaseConfig } from "./lib/config.mjs";
import { loadSocialLinks } from "./lib/social.mjs";
import { validateProject, isValidUrl, BuildValidationError } from "./lib/validate.mjs";
import { slugify } from "./lib/slug.mjs";
import { resetDist, copySiteFiles } from "./lib/copy.mjs";
import { renderHomePage } from "./lib/render-home.mjs";
import { renderUnderConstructionPage } from "./lib/render-under-construction.mjs";
import { renderWorkIndexPage } from "./lib/render-work-index.mjs";
import { renderNotFoundPage } from "./lib/render-not-found.mjs";
import { renderProjectPage } from "./lib/render-project-page.mjs";
import { seriesNeighbours } from "./lib/project-series.mjs";
import { buildSitemapWithAlternates, buildRobotsTxt, buildPersonJsonLd, buildServiceJsonLd } from "./lib/seo.mjs";
import { buildRedirects } from "./lib/redirects.mjs";
import { resolveSiteUrl } from "./lib/site-url.mjs";
import { homePath, workIndexPath, projectPath, absoluteUrl } from "./lib/public-urls.mjs";
import { fetchSiteSettings, resolvePhotoUrl } from "./lib/site-settings.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const SITE_SETTINGS_STORAGE_BUCKET = "portfolio-images";
const LANGS = ["en", "pt"];

/* The real home page is live. To bring the "Under construction" page back
   (for example while redesigning), build with HOME_UNDER_CONSTRUCTION=1 — in
   Cloudflare Pages that is a Production build variable. Only / and /pt/ are
   affected: /work/ and the project pages always render normally.
   PREVIEW_HOME is no longer used (kept in the preview branch's build settings
   harmlessly). See README.md/README.en.md. */
const HOME_UNDER_CONSTRUCTION = process.env.HOME_UNDER_CONSTRUCTION === "1";

/* Static folders copied as-is — every public page (home, /work/, project
   pages, both languages) is fully rendered from scripts/lib/render-*.mjs
   below, no HTML template file. The admin and the client view ("follow")
   both live in the private hub (/hub redirects there), not in this repo. */
const INCLUDE = ["css", "js", "img", "data"];

function log(msg) {
  console.log(`[build] ${msg}`);
}

function trimSlashes(p) {
  return p.replace(/^\/+|\/+$/g, "");
}

function writePage(relUrlPath, html) {
  const outPath = path.join(DIST, trimSlashes(relUrlPath), "index.html");
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, html, "utf8");
}

function readJson(relPath, fallback) {
  try {
    return JSON.parse(readFileSync(path.join(ROOT, relPath), "utf8"));
  } catch (e) {
    return fallback;
  }
}

const JOB_TITLE = { en: "BI & AI Project Manager", pt: "Gerente de Projetos de BI & IA" };

async function main() {
  const warnings = [];

  const { url: rawSiteUrl, source: siteUrlSource } = resolveSiteUrl(process.env);
  const SITE_URL = rawSiteUrl.replace(/\/+$/, "");
  log(`SITE_URL: ${SITE_URL} (fonte: ${siteUrlSource})`);
  if (siteUrlSource === "default") {
    warnings.push(
      `SITE_URL/CF_PAGES_URL não configurados — usando o padrão fixo ${SITE_URL}. Configure SITE_URL para o domínio real de produção.`
    );
  }

  const supabaseConfigPath = path.join(ROOT, "js", "supabase-config.js");
  const socialPath = path.join(ROOT, "js", "social.js");
  const jsonPath = path.join(ROOT, "data", "projects.json");

  const { url: supabaseUrl, key: supabaseKey } = loadSupabaseConfig(supabaseConfigPath);
  log(`Supabase configurado: ${supabaseUrl && supabaseKey ? "sim" : "não"}`);

  const forcedSource = process.env.PRERENDER_SOURCE === "json" ? "json" : null;

  const {
    projects: rawProjects,
    source,
    warnings: sourceWarnings,
  } = await getProjects({
    supabaseUrl,
    supabaseKey,
    jsonPath,
    source: forcedSource,
    timeoutMs: 10000,
    log,
  });
  warnings.push(...sourceWarnings);

  // Defensive draft filter — independent of the Supabase query's own filter
  // or RLS/view policy, per spec: never rely only on the backend for this.
  const beforeDraftFilter = rawProjects.length;
  const projects = rawProjects.filter((p) => !p.draft);
  const draftDiscarded = beforeDraftFilter - projects.length;

  // Required-field validation (now includes case_study.metrics) — fatal on
  // the first invalid project.
  projects.forEach((p, i) => validateProject(p, `índice ${i}`));

  // Slug normalization + collision detection.
  const seenSlugs = new Set();
  projects.forEach((p) => {
    const normalized = slugify(p.slug);
    if (normalized !== p.slug) {
      warnings.push(`Slug "${p.slug}" normalizado para "${normalized}".`);
    }
    p.slug = normalized;
    if (seenSlugs.has(p.slug)) {
      throw new BuildValidationError(`Slug duplicado após normalização: "${p.slug}"`);
    }
    seenSlugs.add(p.slug);
  });

  // Link validation — discard, never fail the build.
  let discardedLinks = 0;
  projects.forEach((p) => {
    for (const field of ["live", "github"]) {
      const value = p.links && p.links[field];
      if (value && !isValidUrl(value)) {
        warnings.push(`Projeto "${p.slug}": links.${field}="${value}" não começa com http(s):// — descartado.`);
        delete p.links[field];
        discardedLinks++;
      }
    }
  });

  // EN coverage — informational only; renderProjectPage falls back to PT
  // (with the correct lang attribute) wherever EN text is missing.
  const missingEn = [];
  projects.forEach((p) => {
    const descEnMissing = !p.description.en || !p.description.en.trim();
    const noteEnMissing = p.note && p.note.pt && (!p.note.en || !p.note.en.trim());
    if (descEnMissing || noteEnMissing) missingEn.push(p.slug);
  });
  if (missingEn.length) {
    warnings.push(`Projetos sem versão EN completa (description.en e/ou note.en): ${missingEn.join(", ")}`);
  }

  // Default listing order; render-home.mjs/render-work-index.mjs re-sort
  // by category/sortOrder as needed for their own sections.
  projects.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  // --- Write dist/ ---
  resetDist(DIST);
  copySiteFiles(ROOT, DIST, INCLUDE);

  const services = readJson("data/services.json", []);
  const processSteps = readJson("data/process.json", []);
  const clients = readJson("data/clients.json", []);

  let social;
  try {
    social = loadSocialLinks(socialPath);
  } catch (e) {
    warnings.push(`Não consegui ler js/social.js (${e.message}).`);
    social = {
      linkedin: "",
      instagram: "",
      github: "https://github.com/andrescultori",
      email: "",
      resume: "",
      booking: "",
      whatsapp: "",
      cv_en: "",
      cv_pt: "",
    };
  }

  // Site settings (admin-editable text/photo/links) — Supabase-first, same
  // pattern as projects, falling back to "use the code's own defaults"
  // (no JSON-file equivalent exists for this one).
  const {
    settings: siteSettings,
    source: siteSettingsSource,
    warnings: siteSettingsWarnings,
  } = await fetchSiteSettings({ supabaseUrl, supabaseKey, source: forcedSource, timeoutMs: 10000 });
  warnings.push(...siteSettingsWarnings);
  log(`Site settings: ${siteSettingsSource}`);

  const effectiveLinks = {
    github: (siteSettings && siteSettings.links.github) || social.github,
    linkedin: (siteSettings && siteSettings.links.linkedin) || social.linkedin,
    instagram: (siteSettings && siteSettings.links.instagram) || social.instagram,
    booking: (siteSettings && siteSettings.links.booking) || social.booking,
    cv_en: (siteSettings && siteSettings.links.cv_en) || social.cv_en,
    cv_pt: (siteSettings && siteSettings.links.cv_pt) || social.cv_pt,
    email: social.email,
    whatsapp: social.whatsapp,
  };

  const photoUrl = siteSettings
    ? resolvePhotoUrl({
        supabaseUrl,
        bucket: SITE_SETTINGS_STORAGE_BUCKET,
        photoPath: siteSettings.photoPath,
        updatedAt: siteSettings.updatedAt,
      })
    : "";
  if (!photoUrl) {
    warnings.push("Home: og:image/foto do About omitidos — nenhuma foto configurada em portfolio_site_settings.");
  }

  const heroOverrides = { en: {}, pt: {} };
  for (const lang of LANGS) {
    const langOverrides = (siteSettings && siteSettings.i18nOverrides[lang]) || {};
    heroOverrides[lang] = { role: langOverrides.hero_role, bio: langOverrides.hero_bio };
  }

  const sitemapEntries = [];
  function addSitemapPair(pathFn) {
    sitemapEntries.push({
      loc: absoluteUrl(SITE_URL, pathFn("en")),
      altEn: absoluteUrl(SITE_URL, pathFn("en")),
      altPt: absoluteUrl(SITE_URL, pathFn("pt")),
    });
    sitemapEntries.push({
      loc: absoluteUrl(SITE_URL, pathFn("pt")),
      altEn: absoluteUrl(SITE_URL, pathFn("en")),
      altPt: absoluteUrl(SITE_URL, pathFn("pt")),
    });
  }

  // Home page (both languages).
  if (HOME_UNDER_CONSTRUCTION) {
    log("Home: HOME_UNDER_CONSTRUCTION=true — rendering the placeholder instead of the real home page.");
  }
  for (const lang of LANGS) {
    const html = HOME_UNDER_CONSTRUCTION
      ? renderUnderConstructionPage({ lang, siteUrl: SITE_URL, social: effectiveLinks })
      : renderHomePage({
          lang,
          projects: localizeProjects(projects, lang),
          services,
          process: processSteps,
          clients,
          siteUrl: SITE_URL,
          social: effectiveLinks,
          photoUrl,
          heroOverrides: heroOverrides[lang],
          jsonLd: [buildPersonJsonLd({
            siteUrl: SITE_URL,
            social: effectiveLinks,
            image: photoUrl || undefined,
            jobTitle: JOB_TITLE[lang],
            knowsAbout: services.map((svc) => (svc.title && (svc.title[lang] || svc.title.en)) || "").filter(Boolean),
          }), buildServiceJsonLd({ siteUrl: SITE_URL, lang, services })],
        });
    writePage(homePath(lang), html);
  }
  addSitemapPair(homePath);

  // /work/ index (both languages).
  for (const lang of LANGS) {
    const html = renderWorkIndexPage({ lang, projects: localizeProjects(projects, lang), siteUrl: SITE_URL, social: effectiveLinks });
    writePage(workIndexPath(lang), html);
  }
  addSitemapPair(workIndexPath);

  // Project pages (both languages each).
  const imagesMissing = [];
  projects.forEach((project, i) => {
    const next = projects.length > 1 ? projects[(i + 1) % projects.length] : null;
    const series = seriesNeighbours(projects, project.slug);
    LANGS.forEach((lang) => {
      const { html, hasImage } = renderProjectPage({
        lang,
        project: localizeProject(project, lang),
        siteUrl: SITE_URL,
        social: effectiveLinks,
        nextProject: next && localizeProject(next, lang),
        series: {
          previous: series.previous && localizeProject(series.previous, lang),
          next: series.next && localizeProject(series.next, lang),
        },
      });
      if (!hasImage && lang === "en") imagesMissing.push(project.slug);
      writePage(projectPath(lang, project.slug), html);
    });
    addSitemapPair((lang) => projectPath(lang, project.slug));
  });
  if (imagesMissing.length) {
    warnings.push(`Sem imagem para og:image (cardImage/screenshots vazios): ${imagesMissing.join(", ")}`);
  }

  // The hiring card and project CTAs lose their CV button while these are empty.
  const cvMissing = ["cv_en", "cv_pt"].filter((k) => !effectiveLinks[k]);
  if (cvMissing.length) {
    warnings.push(`Sem link de currículo (${cvMissing.join(", ")}): o card de contratação mostra só LinkedIn e e-mail`);
  }

  // 404 pages: Cloudflare Pages serves the nearest 404.html up the path, so
  // /pt/... gets the Portuguese one. Not in the sitemap (noindex).
  for (const lang of LANGS) {
    const html = renderNotFoundPage({ lang, siteUrl: SITE_URL, social: effectiveLinks });
    const outPath = path.join(DIST, trimSlashes(homePath(lang)), "404.html");
    mkdirSync(path.dirname(outPath), { recursive: true });
    writeFileSync(outPath, html, "utf8");
  }

  // sitemap.xml + robots.txt + _redirects
  writeFileSync(path.join(DIST, "sitemap.xml"), buildSitemapWithAlternates(sitemapEntries), "utf8");
  writeFileSync(path.join(DIST, "robots.txt"), buildRobotsTxt(SITE_URL), "utf8");
  writeFileSync(path.join(DIST, "_redirects"), buildRedirects(projects.map((p) => p.slug)), "utf8");

  // --- Summary ---
  log(`Fonte de dados usada: ${source}`);
  log(`Projetos gerados: ${projects.length} (x2 idiomas = ${projects.length * 2} páginas de projeto)`);
  log(`Rascunhos descartados (draft=true): ${draftDiscarded}`);
  log(`Links inválidos descartados: ${discardedLinks}`);
  warnings.forEach((w) => console.warn(`[build] AVISO: ${w}`));
  log("Build concluído em dist/.");
}

main().catch((err) => {
  console.error(`[build] ERRO FATAL: ${err.message}`);
  process.exit(1);
});

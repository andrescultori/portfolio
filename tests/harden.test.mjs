import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderHomePage } from "../scripts/lib/render-home.mjs";
import { renderWorkIndexPage } from "../scripts/lib/render-work-index.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";
import { homeLangRedirectScript } from "../scripts/lib/public-chrome.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://example.com";

function home(lang) {
  return renderHomePage({
    lang, projects: [], services: [], process: [], clients: [], siteUrl: SITE,
    social: {}, photoUrl: "", heroOverrides: {}, jsonLd: null,
  });
}

function project(overrides = {}) {
  return {
    slug: "demo", title: "Demo", category: "apps", cardImage: "", screenshots: [],
    description: { en: "A demo.", pt: "Uma demo." }, stack: ["React"], links: {},
    note: null, commercial: false, featured: false, sortOrder: 1, caseStudy: null,
    ...overrides,
  };
}

test("story: screen readers get the dashboard's result as text, in each language", () => {
  assert.match(home("en"), /<p class="sr-only">Demo dashboard result: R\$[^<]+received, R\$[^<]+outstanding, average ticket R\$[^<]+, across 8 fictional clients\.<\/p>/);
  assert.match(home("pt"), /<p class="sr-only">Resultado do painel de demonstração: R\$[^<]+recebidos, R\$[^<]+em aberto, ticket médio de R\$[^<]+, entre 8 clientes fictícios\.<\/p>/);
});

test("/work/: the filter group is labelled for what it does, and rows use h2 under the page h1", () => {
  const en = renderWorkIndexPage({ lang: "en", projects: [project()], siteUrl: SITE, social: {} });
  const pt = renderWorkIndexPage({ lang: "pt", projects: [project()], siteUrl: SITE, social: {} });
  assert.match(en, /role="group" aria-label="Filter by category"/);
  assert.match(pt, /role="group" aria-label="Filtrar por categoria"/);
  assert.match(en, /<h2 class="work-title"/);
  assert.doesNotMatch(en, /<h3/);
});

test("project page (fallback layout): sidebar headings are h2, and the Links block only renders with a link", () => {
  const none = renderProjectPage({ lang: "en", project: project(), siteUrl: SITE, social: {} }).html;
  assert.doesNotMatch(none, /<h4/);
  assert.match(none, /<h2>Stack<\/h2>/);
  assert.doesNotMatch(none, /<h2>Links<\/h2>/);
  const withLive = renderProjectPage({ lang: "en", project: project({ links: { live: "https://example.org" } }), siteUrl: SITE, social: {} }).html;
  assert.match(withLive, /<h2>Links<\/h2>/);
});

test("language redirect: the EN home flags the automatic redirect, and only the PT home carries the hidden notice", () => {
  assert.match(homeLangRedirectScript("en"), /sessionStorage\.setItem\("lang-auto", "1"\);\s*location\.replace\("\/pt\/"\)/);
  const pt = home("pt");
  assert.match(pt, /<div class="lang-notice" data-lang-notice role="status" hidden>/);
  assert.match(pt, /<a href="\/" lang="en" onclick="try\{localStorage\.setItem\('lang-pref','en'\)\}catch\(e\)\{\}">Read in English<\/a>/);
  assert.match(pt, /data-lang-notice-close aria-label="Fechar"/);
  assert.doesNotMatch(home("en"), /data-lang-notice/);
});

test("js/motion.js wires the section scroll-spy and the one-shot language notice", () => {
  const src = readFileSync(path.join(REPO_ROOT, "js", "motion.js"), "utf8");
  assert.match(src, /function initSectionSpy\(\)/);
  assert.match(src, /setAttribute\("aria-current", "location"\)/);
  assert.match(src, /function initLangNotice\(\)/);
  assert.match(src, /sessionStorage\.removeItem\("lang-auto"\)/);
  assert.match(src, /initSectionSpy\(\);\s*initLangNotice\(\);/);
});

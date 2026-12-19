import test from "node:test";
import assert from "node:assert/strict";
import { getProjectVisualHtml, hasAuthoredVisual } from "../scripts/lib/project-visuals.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";
import { renderHomePage } from "../scripts/lib/render-home.mjs";

const SITE = "https://example.com";

function project(overrides = {}) {
  return {
    slug: "demo", title: "Demo", category: "apps", cardImage: "", screenshots: [],
    description: { en: "A demo.", pt: "Uma demo." }, stack: ["React"], links: {},
    note: null, commercial: false, featured: true, sortOrder: 1, caseStudy: null,
    ...overrides,
  };
}

test("projects without screenshots show a before/now outcome, not grey skeletons", () => {
  const en = getProjectVisualHtml("en", project({ slug: "sistema-de-orcamentos" }));
  const pt = getProjectVisualHtml("pt", project({ slug: "agape-multimidia" }));
  assert.match(en, /class="project-visual outcome-visual"/);
  assert.match(en, />Before</);
  assert.match(en, /outcome-step is-now"><span class="outcome-k">Now</);
  assert.match(pt, />Antes</);
  assert.match(pt, />Agora</);
  assert.doesNotMatch(en + pt, /quote-card|wireframe/);
});

test("the BI mock labels its KPI tiles instead of masking them", () => {
  const en = getProjectVisualHtml("en", project({ slug: "dashboard-financeiro" }));
  const pt = getProjectVisualHtml("pt", project({ slug: "dashboard-financeiro" }));
  for (const label of ["Revenue", "Expenses", "Balance"]) assert.match(en, new RegExp(`>${label}<`));
  for (const label of ["Receitas", "Despesas", "Saldo"]) assert.match(pt, new RegExp(`>${label}<`));
  assert.doesNotMatch(en + pt, /•/);
});

test("a screenshot still wins over the authored visual", () => {
  const html = getProjectVisualHtml("en", project({ slug: "sistema-de-orcamentos", cardImage: "img/x.png" }));
  assert.match(html, /project-visual-image/);
  assert.doesNotMatch(html, /outcome-visual/);
});

test("project pages without screenshots show the authored visual; others don't", () => {
  assert.equal(hasAuthoredVisual(project({ slug: "processo-seletivo" })), true);
  assert.equal(hasAuthoredVisual(project()), false);
  const withVisual = renderProjectPage({ lang: "en", project: project({ slug: "sistema-de-orcamentos" }), siteUrl: SITE, social: {} }).html;
  const without = renderProjectPage({ lang: "en", project: project(), siteUrl: SITE, social: {} }).html;
  assert.match(withVisual, /fallback-visual/);
  assert.match(withVisual, /outcome-visual/);
  assert.doesNotMatch(without, /fallback-visual/);
});

test("home project links say what they open", () => {
  const args = { projects: [project()], services: [], process: [], clients: [], siteUrl: SITE, social: {}, photoUrl: "", heroOverrides: {}, jsonLd: null };
  assert.match(renderHomePage({ ...args, lang: "en" }), /Project details/);
  assert.match(renderHomePage({ ...args, lang: "pt" }), /Detalhes do projeto/);
});

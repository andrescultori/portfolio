import test from "node:test";
import assert from "node:assert/strict";

import {
  isValidCategory,
  isValidPowerBiUrl,
  validateProject,
  BuildValidationError,
} from "../scripts/lib/validate.mjs";
import { mapJsonProject } from "../scripts/lib/json-source.mjs";
import { mapSupabaseRow } from "../scripts/lib/supabase-source.mjs";
import { renderCardHtml, categoryLabelPt } from "../scripts/lib/render-card.mjs";
import { renderWorkIndexPage } from "../scripts/lib/render-work-index.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";


function baseProject(overrides = {}) {
  return {
    slug: "demo",
    title: "Demo",
    cardImage: "",
    screenshots: [],
    description: { pt: "Descrição", en: "Description" },
    stack: ["Python"],
    links: {},
    note: null,
    commercial: false,
    featured: false,
    sortOrder: 0,
    draft: false,
    category: "apps",
    caseStudy: null,
    powerbiUrl: "",
    ...overrides,
  };
}

// --- validate.mjs: category ------------------------------------------------

test("isValidCategory accepts the five known categories, rejects anything else", () => {
  assert.equal(isValidCategory("data-bi"), true);
  assert.equal(isValidCategory("automation"), true);
  assert.equal(isValidCategory("websites"), true);
  assert.equal(isValidCategory("business-systems"), true);
  assert.equal(isValidCategory("apps"), true);
  assert.equal(isValidCategory("other"), false);
  assert.equal(isValidCategory(""), false);
  assert.equal(isValidCategory(null), false);
  assert.equal(isValidCategory(undefined), false);
});

test("validateProject rejects an invalid category", () => {
  assert.throws(
    () => validateProject(baseProject({ category: "bi" }), "test"),
    BuildValidationError
  );
});

test("validateProject accepts a project with no category set (defaulting happens in the source mappers, not here)", () => {
  assert.doesNotThrow(() => validateProject(baseProject({ category: undefined }), "test"));
});

// --- validate.mjs: powerbi_url ----------------------------------------------

test("isValidPowerBiUrl accepts only https:// on app.powerbi.com exactly", () => {
  assert.equal(isValidPowerBiUrl("https://app.powerbi.com/view?r=abc"), true);
  assert.equal(isValidPowerBiUrl("http://app.powerbi.com/view?r=abc"), false, "must be https");
  assert.equal(isValidPowerBiUrl("https://evil.com/app.powerbi.com"), false, "host must match exactly");
  assert.equal(isValidPowerBiUrl("https://app.powerbi.com.evil.com/x"), false, "no suffix tricks");
  assert.equal(isValidPowerBiUrl("not a url"), false);
  assert.equal(isValidPowerBiUrl(""), false);
  assert.equal(isValidPowerBiUrl(null), false);
});

test("validateProject rejects a powerbiUrl on the wrong host", () => {
  assert.throws(
    () => validateProject(baseProject({ powerbiUrl: "https://notpowerbi.com/x" }), "test"),
    BuildValidationError
  );
});

test("validateProject accepts an empty powerbiUrl (optional field)", () => {
  assert.doesNotThrow(() => validateProject(baseProject({ powerbiUrl: "" }), "test"));
});

// --- source mappers ----------------------------------------------------------

test("mapJsonProject defaults category to 'apps' and caseStudy/powerbiUrl to empty when absent", () => {
  const mapped = mapJsonProject({ slug: "x", title: "X" });
  assert.equal(mapped.category, "apps");
  assert.equal(mapped.caseStudy, null);
  assert.equal(mapped.powerbiUrl, "");
});

test("mapJsonProject passes through an explicit category, caseStudy and powerbiUrl", () => {
  const caseStudy = { problem: { pt: "P", en: "P" } };
  const mapped = mapJsonProject({
    slug: "x",
    title: "X",
    category: "data-bi",
    caseStudy,
    powerbiUrl: "https://app.powerbi.com/view?r=1",
  });
  assert.equal(mapped.category, "data-bi");
  assert.deepEqual(mapped.caseStudy, caseStudy);
  assert.equal(mapped.powerbiUrl, "https://app.powerbi.com/view?r=1");
});

test("mapSupabaseRow defaults category to 'apps' and caseStudy/powerbiUrl to empty when absent", () => {
  const mapped = mapSupabaseRow({ slug: "x", title: "X" });
  assert.equal(mapped.category, "apps");
  assert.equal(mapped.caseStudy, null);
  assert.equal(mapped.powerbiUrl, "");
});

test("mapSupabaseRow reads category, case_study and powerbi_url from their snake_case columns", () => {
  const caseStudy = { problem: { pt: "P", en: "P" } };
  const mapped = mapSupabaseRow({
    slug: "x",
    title: "X",
    category: "automation",
    case_study: caseStudy,
    powerbi_url: "https://app.powerbi.com/view?r=1",
  });
  assert.equal(mapped.category, "automation");
  assert.deepEqual(mapped.caseStudy, caseStudy);
  assert.equal(mapped.powerbiUrl, "https://app.powerbi.com/view?r=1");
});

// --- render-card.mjs ---------------------------------------------------------

test("categoryLabelPt maps the five categories to their PT labels, falling back to 'apps'", () => {
  assert.equal(categoryLabelPt("data-bi"), "Dados & BI");
  assert.equal(categoryLabelPt("automation"), "Automação");
  assert.equal(categoryLabelPt("websites"), "Sites e Portais");
  assert.equal(categoryLabelPt("business-systems"), "Sistemas de Gestão");
  assert.equal(categoryLabelPt("apps"), "Apps");
  assert.equal(categoryLabelPt("unknown"), "Apps");
  assert.equal(categoryLabelPt(undefined), "Apps");
});

test("renderCardHtml always includes a category badge with the right class and label", () => {
  const html = renderCardHtml(baseProject({ category: "data-bi" }));
  assert.match(html, /badge-category badge-category--data-bi/);
  assert.match(html, /Dados &amp; BI/);
});

test("renderCardHtml defaults to the 'apps' badge when category is missing", () => {
  const html = renderCardHtml(baseProject({ category: undefined }));
  assert.match(html, /badge-category badge-category--apps/);
});

// --- render-project-page.mjs: case study + Power BI embed --------------------

const SOCIAL = { github: "https://github.com/andrescultori" };

function renderPage(overrides, lang = "en") {
  return renderProjectPage({
    lang,
    project: baseProject(overrides),
    siteUrl: "https://example.com",
    social: SOCIAL,
  }).html;
}

test("renderProjectPage uses the fallback layout (not case-study) when caseStudy is null", () => {
  const html = renderPage({ caseStudy: null });
  assert.doesNotMatch(html, /class="cs-header"/);
  assert.doesNotMatch(html, /class="cs-section"/);
});

test("renderProjectPage uses the fallback layout when caseStudy has only empty blocks", () => {
  const html = renderPage({
    caseStudy: { problem: { pt: "", en: "" }, data: { pt: "  ", en: "" } },
  });
  assert.doesNotMatch(html, /class="cs-header"/);
});

test("renderProjectPage renders only the non-empty case-study sections", () => {
  const html = renderPage({
    caseStudy: {
      problem: { pt: "Problema real", en: "Real problem" },
      data: { pt: "", en: "" },
      impact: { pt: "Impacto real", en: "" },
    },
  });
  assert.match(html, /class="cs-header"/);
  assert.match(html, /Before<\/h2>[\s\S]*?<p>Real problem<\/p>/);
  assert.match(html, /Today<\/h2>[\s\S]*?<p lang="pt-BR">Impacto real<\/p>/);
  // The "What I did" step must not render — approach and insights are empty.
  assert.doesNotMatch(html, /What I did<\/h2>/);
});

test("renderProjectPage falls back to PT text (with lang attr) for a case-study section missing EN", () => {
  const html = renderPage({
    caseStudy: { approach: { pt: "Abordagem em PT", en: "" } },
  });
  assert.match(html, /What I did<\/h2>[\s\S]*?<p lang="pt-BR">Abordagem em PT<\/p>/);
});

test("renderProjectPage omits the Power BI embed when powerbiUrl is empty, showing the cover image instead", () => {
  const html = renderPage({
    powerbiUrl: "",
    cardImage: "img/cover.jpg",
    caseStudy: { problem: { pt: "x", en: "x" } },
  });
  assert.doesNotMatch(html, /cs-visual-embed/);
  assert.doesNotMatch(html, /<iframe/);
  assert.match(html, /cs-visual-frame/);
});

test("renderProjectPage renders a lazy-loaded, referrer-stripped Power BI iframe when powerbiUrl is set", () => {
  const html = renderPage({
    powerbiUrl: "https://app.powerbi.com/view?r=abc",
    caseStudy: { problem: { pt: "x", en: "x" } },
  });
  assert.match(html, /class="cs-visual-embed"/);
  assert.match(html, /<iframe src="https:\/\/app\.powerbi\.com\/view\?r=abc"[^>]*loading="lazy"/);
  assert.match(html, /referrerpolicy="no-referrer"/);
  assert.match(html, /title="Demo — Power BI"/);
});

test("renderProjectPage shows the category right under the title on both layouts (no kicker above it)", () => {
  const csHtml = renderPage({ category: "automation", caseStudy: { problem: { pt: "x", en: "x" } } });
  assert.match(csHtml, /<\/h1>\s*<p class="title-meta">Project · Automation<\/p>/);
  const fallbackHtml = renderPage({ category: "automation", caseStudy: null });
  assert.match(fallbackHtml, /<\/h1>\s*<p class="title-meta">Automation<\/p>/);
  assert.doesNotMatch(fallbackHtml, /<p class="eyebrow">Automation<\/p>/);
});


test("renderProjectPage renders the case study as a Before / What I did / Today timeline, with optional images", () => {
  const html = renderPage({
    caseStudy: {
      problem: { pt: "Antes era manual.", en: "It used to be manual." },
      approach: { pt: "Construí um sistema.", en: "I built a system." },
      impact: { pt: "Hoje é automático.", en: "Now it runs itself." },
      before_image: "img/before.png",
      after_image: "img/after.png",
    },
  });
  assert.match(html, /<ol class="cs-timeline">/);
  const order = ["Before", "What I did", "Today"].map((label) => html.indexOf(`<h2>${label}</h2>`));
  assert.ok(order.every((i) => i > 0) && order[0] < order[1] && order[1] < order[2]);
  assert.match(html, /before\.png" alt="Before: /);
  assert.match(html, /after\.png" alt="Today: /);
  const pt = renderPage({ caseStudy: { impact: { pt: "Hoje é automático.", en: "Now it runs itself." } } }, "pt");
  assert.match(pt, /<h2>Hoje<\/h2>/);
  assert.doesNotMatch(pt, /<h2>Antes<\/h2>/);
});

test("timeline steps accept up to 4 images each, and still accept the older single image", () => {
  const html = renderPage({
    caseStudy: {
      problem: { pt: "a", en: "a" },
      impact: { pt: "b", en: "b" },
      before_images: ["img/b1.png", "img/b2.png"],
      after_images: ["img/a1.png", "img/a2.png", "img/a3.png", "img/a4.png", "img/a5.png"],
    },
  });
  assert.match(html, /cs-step-figures--2/);
  assert.match(html, /b2\.png" alt="Before: Demo \(2\/2\)"/);
  assert.match(html, /cs-step-figures--4/);
  assert.match(html, /a4\.png/);
  assert.doesNotMatch(html, /a5\.png/);
  const legacy = renderPage({ caseStudy: { problem: { pt: "a", en: "a" }, before_image: "img/old.png" } });
  assert.match(legacy, /cs-step-figures--1/);
  assert.match(legacy, /old\.png/);
});

test("a case-study page lists the other screenshots in a gallery, skipping the hero and timeline images", () => {
  const html = renderPage({
    screenshots: ["img/hero.png", "img/tl.png", "img/g1.png", "img/g2.png", "img/g1.png"],
    caseStudy: { problem: { pt: "a", en: "a" }, after_images: ["img/tl.png"] },
  });
  assert.match(html, /<h2>Screenshots<\/h2>/);
  assert.match(html, /g1\.png" alt="Demo \(1\/2\)"/);
  assert.match(html, /g2\.png" alt="Demo \(2\/2\)"/);
  const gallery = html.slice(html.indexOf('class="cs-gallery"'));
  assert.ok(!gallery.includes("hero.png") && !gallery.includes("tl.png"));
  const none = renderPage({ screenshots: ["img/hero.png"], caseStudy: { problem: { pt: "a", en: "a" } } });
  assert.doesNotMatch(none, /class="cs-gallery"/);
});

test("/work/ shows the five filter chips in the approved order, with counts, in both languages", () => {
  const projects = ["data-bi", "websites", "websites", "business-systems", "apps"].map((category, i) =>
    baseProject({ slug: `p${i}`, category })
  );
  const labels = {
    en: ["All (5)", "Data &amp; BI (1)", "Automation (0)", "Websites &amp; Portals (2)", "Business Systems (1)", "Apps (1)"],
    pt: ["Todas (5)", "Dados &amp; BI (1)", "Automação (0)", "Sites e Portais (2)", "Sistemas de Gestão (1)", "Apps (1)"],
  };
  for (const [lang, expected] of Object.entries(labels)) {
    const html = renderWorkIndexPage({ lang, projects, siteUrl: "https://example.com", social: SOCIAL });
    const chips = [...html.matchAll(/data-filter="[^"]+" aria-pressed="[^"]+">([^<]+)</g)].map((m) => m[1]);
    assert.deepEqual(chips, expected);
  }
});

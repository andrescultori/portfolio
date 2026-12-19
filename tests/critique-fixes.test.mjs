import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { heroStoryStageHtml } from "../scripts/lib/hero-story.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";
import { t } from "../scripts/lib/public-strings.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CSS = readFileSync(path.join(REPO_ROOT, "css", "site.css"), "utf8");

test("story: the static (no-JS / reduced-motion) caption stands on its own, in each language", () => {
  assert.match(heroStoryStageHtml("en"), /<p class="story-cap" data-story-cap role="status"><strong>From loose data to a decision\.<\/strong>/);
  assert.match(heroStoryStageHtml("pt"), /<p class="story-cap" data-story-cap role="status"><strong>De dados soltos a uma decisão\.<\/strong>/);
});

test("project pages list tools as plain text chips (no logo/monogram mix)", () => {
  const project = {
    slug: "x", title: "X", category: "apps", cardImage: "", screenshots: [], description: { en: "d", pt: "d" },
    stack: ["React", "Kommo CRM"], links: {}, note: null, commercial: false, featured: false, sortOrder: 1, caseStudy: null,
  };
  const html = renderProjectPage({ lang: "en", project, siteUrl: "https://example.com", social: {} }).html;
  assert.match(html, /<span class="tag">Kommo CRM<\/span>/);
  assert.doesNotMatch(html, /tag--icon/);
});

test("PT uses one label for the contact destination (header and hero)", () => {
  assert.equal(t("pt", "hero_cta_secondary"), t("pt", "nav_get_in_touch"));
});

test("CSS: 12px floor in the story, visible skip button, no dangling pipeline arrow, readable line length", () => {
  assert.doesNotMatch(CSS, /\.story-[a-z-]+[^{}]*\{[^}]*font-size: (9|10|11)px/);
  assert.match(CSS, /\.story-skip \{\s*display: inline-flex;[^}]*min-height: 44px;/);
  assert.match(CSS, /\.flow-visual \.cs-pipeline-arrow \{ display: none; \}/);
  assert.match(CSS, /\.fallback-main p \{ max-width: 66ch;/);
  assert.match(CSS, /\.work-index-desc \{ margin: 0; max-width: 62ch;/);
});

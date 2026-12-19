import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderHeader } from "../scripts/lib/public-chrome.mjs";
import { heroStoryStageHtml } from "../scripts/lib/hero-story.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(path.join(ROOT, "css", "site.css"), "utf8");

test("dashboard tiles are a three-column grid that can shrink, so phones never scroll sideways", () => {
  assert.match(css, /\.dash-tiles \{ display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.dash-tile \{\s*min-width: 0;/);
});

test("the language switch keeps visitors on the current host", () => {
  const html = renderHeader({
    lang: "en", homeHref: "/", workHref: "/work/", bookingUrl: "", activeNav: null,
    altHrefs: { en: "https://example.com/", pt: "https://example.com/pt/" },
  });
  assert.match(html, /<a href="\/" lang="en"/);
  assert.match(html, /<a href="\/pt\/" lang="pt-BR"/);
  assert.doesNotMatch(html, /href="https:\/\/example\.com/);
});

test("story bar labels have a three-letter form for narrow screens", () => {
  const html = heroStoryStageHtml("en");
  assert.match(html, /<span class="lbl-full">Padaria<\/span><span class="lbl-short" aria-hidden="true">Pad<\/span>/);
  assert.match(css, /@media \(max-width: 640px\) \{ \.story-bar-lbl \.lbl-full \{ display: none; \}/);
});

test("touch targets and text floors", () => {
  assert.match(css, /\.lang-switch a::after \{ content: ""; position: absolute; inset: -4px -3px; \}/);
  assert.match(css, /\.link-arrow \{[^}]*min-height: 44px/);
  assert.match(css, /\.cs-pipeline-step \.k \{[^}]*font-size: 12px/);
});

test("story: the table is gone before the dashboard starts to appear", () => {
  const js = readFileSync(path.join(ROOT, "js", "story.js"), "utf8");
  assert.match(js, /k\.el\.style\.opacity = 1 - storyClamp\(t2 \* 3\)/);
  assert.match(js, /dash\.style\.opacity = storyEase\(storyClamp\(\(t2 - 0\.3\) \/ 0\.4\)\)/);
});

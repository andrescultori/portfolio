import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { readFileSync } from "node:fs";

import { renderHomePage, highlightHtml } from "../scripts/lib/render-home.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";
import { STORY_ROWS, storyTotals, storyPayload, heroStoryStageHtml } from "../scripts/lib/hero-story.mjs";
import { STRINGS } from "../scripts/lib/public-strings.mjs";

const TESTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.join(TESTS_DIR, "..");
const SOCIAL = { github: "https://github.com/andrescultori", email: "amscultori@gmail.com" };

function home(lang = "en") {
  return renderHomePage({
    lang,
    projects: [],
    services: [],
    process: [],
    clients: [],
    siteUrl: "https://example.com",
    social: SOCIAL,
    photoUrl: "",
    heroOverrides: {},
    jsonLd: null,
  });
}

// --- data -------------------------------------------------------------------

test("story data: totals are derived from the rows, and paid + open is the sum of every row", () => {
  const t = storyTotals();
  const sum = STORY_ROWS.reduce((s, r) => s + r.amount, 0);
  assert.equal(t.paid + t.open, sum);
  assert.equal(t.average, sum / STORY_ROWS.length);
  assert.equal(t.max, Math.max(...STORY_ROWS.map((r) => r.amount)));
});

test("story data: every row has 4 messy and 4 clean cells, in both languages", () => {
  for (const lang of ["en", "pt"]) {
    const payload = storyPayload(lang);
    assert.equal(payload.rows.length, STORY_ROWS.length);
    payload.rows.forEach((r) => {
      assert.equal(r.messy.length, 4);
      assert.equal(r.clean.length, 4);
    });
    assert.equal(payload.stages.length, 4);
    assert.equal(payload.th.length, 4);
  }
});

// --- markup -----------------------------------------------------------------

test("home renders the story: one h1, the finished dashboard as plain HTML, and a JSON block js/story.js can parse", () => {
  for (const lang of ["en", "pt"]) {
    const html = home(lang);
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.match(html, /<section class="story" data-story>/);
    assert.equal((html.match(/class="story-bar-fill"/g) || []).length, 8);
    // Final KPI values are in the HTML (no JS needed).
    const t = storyTotals();
    for (const key of ["paid", "open", "average"]) {
      assert.match(html, new RegExp(`data-kpi="${key}">[^<]*\\d`), `${lang}: ${key} KPI`);
    }
    const json = html.match(/<script type="application\/json" data-story-json>([\s\S]*?)<\/script>/);
    assert.ok(json, "JSON block missing");
    const parsed = JSON.parse(json[1]);
    assert.equal(parsed.totals.paid, t.paid);
    // Not "live" until JS decides it is.
    assert.doesNotMatch(html, /story-live/);
  }
});

test("only the home page loads js/story.js; project pages do not", () => {
  assert.match(home("en"), /<script src="\/js\/story\.js" defer><\/script>/);
  const project = renderProjectPage({
    lang: "en",
    project: { slug: "x", title: "X", category: "apps", description: { en: "d", pt: "d" }, stack: [], screenshots: [], links: [] },
    siteUrl: "https://example.com",
    social: SOCIAL,
    jsonLd: null,
  }).html;
  assert.doesNotMatch(project, /story\.js/);
});

test("story markup does not reuse the project visuals' .dash* classes", () => {
  const stage = heroStoryStageHtml("en");
  assert.doesNotMatch(stage, /class="dash/);
});

// --- copy changes -----------------------------------------------------------

test("About headline highlights the two words, with a wide-screen line break after the first", () => {
  const pt = home("pt");
  assert.match(pt, /decisão que os <span class="hl">dados<\/span><br class="hl-break"> precisam sustentar, não da <span class="hl">ferramenta<\/span>\./);
  const en = home("en");
  assert.match(en, /the decision the <span class="hl">data<\/span><br class="hl-break"> has to support, not from the <span class="hl">tool<\/span>\./);
});

test("highlightHtml escapes everything and leaves text alone when there is nothing to highlight", () => {
  assert.equal(highlightHtml("a <b> c", ""), "a &lt;b&gt; c");
  assert.equal(highlightHtml("x <script> y", "y"), 'x &lt;script&gt; <span class="hl">y</span><br class="hl-break">');
});

test("contact text keeps only the 'tell me what you're trying to decide' sentence", () => {
  assert.equal(STRINGS.pt.contact_p, "Me conte o que você está tentando decidir ou parar de fazer manualmente.");
  assert.equal(STRINGS.en.contact_p, "Tell me what you are trying to decide or stop doing by hand.");
});

// --- the placeholder stays live -------------------------------------------------

test("HOME_UNDER_CONSTRUCTION still defaults to true: production keeps the placeholder", () => {
  const build = readFileSync(path.join(REPO_ROOT, "scripts", "build.mjs"), "utf8");
  assert.match(build, /const HOME_UNDER_CONSTRUCTION = process\.env\.PREVIEW_HOME === "1" \? false : true;/);
});

// --- js/story.js pure helpers -------------------------------------------------

function loadStory() {
  const sandbox = {
    document: { addEventListener: () => {}, querySelector: () => null },
    window: { matchMedia: () => ({ matches: false }) },
    Math,
    Intl,
  };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(path.join(REPO_ROOT, "js", "story.js"), "utf8"), sandbox);
  return sandbox;
}

test("storyProgress: 0 before the stage pins, 1 once the section ends, linear in between", () => {
  const { storyProgress } = loadStory();
  // wide screen: headerH 65, viewport 800, section 3520 tall, copy pins too (startOffset 0)
  const range = 3520 - (800 - 65);
  assert.equal(storyProgress(500, 65, 800, 3520, 0), 0);
  assert.equal(storyProgress(65, 65, 800, 3520, 0), 0);
  assert.equal(storyProgress(65 - range / 2, 65, 800, 3520, 0), 0.5);
  assert.equal(storyProgress(65 - range, 65, 800, 3520, 0), 1);
  assert.equal(storyProgress(-9999, 65, 800, 3520, 0), 1);
  // phone: the copy (400px) scrolls away first, so progress starts 400px later
  assert.equal(storyProgress(65 - 400, 65, 800, 3520, 400), 0);
  assert.ok(storyProgress(65 - 400 - 100, 65, 800, 3520, 400) > 0);
});

test("storyStageIndex maps progress to the four stages", () => {
  const { storyStageIndex } = loadStory();
  assert.equal(storyStageIndex(0), 0);
  assert.equal(storyStageIndex(0.2), 1);
  assert.equal(storyStageIndex(0.5), 2);
  assert.equal(storyStageIndex(0.9), 3);
});

test("storyRandom is deterministic; storyColumns narrows on phones and sums to 1", () => {
  const { storyRandom, storyColumns } = loadStory();
  const a = storyRandom(7);
  const b = storyRandom(7);
  assert.deepEqual([a(), a(), a()], [b(), b(), b()]);
  for (const w of [300, 1200]) {
    const sum = storyColumns(w).reduce((s, v) => s + v, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9);
  }
  assert.notDeepEqual(Array.from(storyColumns(300)), Array.from(storyColumns(1200)));
});

test("js/story.js does nothing under prefers-reduced-motion and animates only transform/opacity", () => {
  const src = readFileSync(path.join(REPO_ROOT, "js", "story.js"), "utf8");
  assert.match(src, /prefers-reduced-motion: reduce/);
  // No layout properties are animated by the script.
  assert.doesNotMatch(src, /style\.(width|height|left|top|margin)\s*=\s*[^"'\n]*(p|e|t1|t2)\b/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";

const render = (lang, project) =>
  renderProjectPage({ lang, project: { title: "T", screenshots: [], ...project }, siteUrl: "https://example.com", social: {} }).html;

test("the admissions page shows its 13 scenarios in the page language", () => {
  for (const [lang, first] of [["en", "Interest form"], ["pt", "Formulário de interesse"]]) {
    const html = render(lang, { slug: "processo-seletivo" });
    assert.equal(html.match(/class="scenario-name"/g).length, 13);
    assert.ok(html.includes(first));
    assert.doesNotMatch(html, /flow-visual/);
  }
});

test("a case study keeps the chart, ahead of its screenshots", () => {
  const html = render("en", { slug: "processo-seletivo", screenshots: ["img/a.png"], caseStudy: { impact: { en: "x" } } });
  assert.ok(html.indexOf("scenario-chart") < html.indexOf("img/a.png", html.indexOf("cs-visual-frame")));
});

test("other projects have no chart", () => {
  assert.doesNotMatch(render("en", { slug: "other" }), /scenario-chart/);
});

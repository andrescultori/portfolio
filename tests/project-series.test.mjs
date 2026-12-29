import test from "node:test";
import assert from "node:assert/strict";
import { seriesNeighbours } from "../scripts/lib/project-series.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";

const projects = [{ slug: "old", title: "Old" }, { slug: "new", title: "New" }];
const series = [["old", "new"]];
const render = (lang, slug, list) =>
  renderProjectPage({
    lang,
    project: list.find((p) => p.slug === slug),
    siteUrl: "https://example.com",
    social: {},
    series: seriesNeighbours(list, slug, series),
  }).html;

test("each step links to the other in both languages", () => {
  assert.match(render("en", "old", projects), /Next step: <a href="\/projects\/new\/">New<\/a>/);
  assert.match(render("pt", "new", projects), /Etapa anterior: <a href="\/pt\/projetos\/old\/">Old<\/a>/);
});

test("no link while the other project is unpublished", () => {
  assert.doesNotMatch(render("en", "old", [projects[0]]), /series-link/);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { localizeProject, localizeProjects } from "../scripts/lib/project-title.mjs";
import { mapJsonProject } from "../scripts/lib/json-source.mjs";
import { mapSupabaseRow } from "../scripts/lib/supabase-source.mjs";
import { buildRedirects, RENAMED_SLUGS } from "../scripts/lib/redirects.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("localizeProject: EN uses titleEn when set; PT and missing/blank titleEn keep the PT title", () => {
  const p = { slug: "x", title: "Dashboard Financeiro", titleEn: "Financial Dashboard" };
  assert.equal(localizeProject(p, "en").title, "Financial Dashboard");
  assert.equal(localizeProject(p, "pt").title, "Dashboard Financeiro");
  assert.equal(localizeProject({ ...p, titleEn: "" }, "en").title, "Dashboard Financeiro");
  assert.equal(localizeProject({ ...p, titleEn: "   " }, "en").title, "Dashboard Financeiro");
  assert.equal(localizeProject({ slug: "y", title: "Só PT" }, "en").title, "Só PT");
  assert.equal(p.title, "Dashboard Financeiro", "does not mutate the source project");
  assert.deepEqual(localizeProjects([p], "en").map((x) => x.title), ["Financial Dashboard"]);
});

test("both sources map the English title: JSON titleEn and Supabase title_en", () => {
  assert.equal(mapJsonProject({ slug: "a", title: "T", titleEn: "E" }).titleEn, "E");
  assert.equal(mapJsonProject({ slug: "a", title: "T" }).titleEn, "");
  assert.equal(mapSupabaseRow({ slug: "a", title: "T", title_en: "E" }).titleEn, "E");
  assert.equal(mapSupabaseRow({ slug: "a", title: "T", title_en: null }).titleEn, "");
});

test("an EN project page prints the English title in h1, <title> and JSON-LD; the PT page keeps the PT title", () => {
  const project = {
    slug: "dashboard-financeiro", title: "Dashboard Financeiro", titleEn: "Financial Dashboard", category: "data-bi",
    cardImage: "", screenshots: [], description: { pt: "Painel.", en: "Dashboard." }, stack: [], links: {},
    note: null, commercial: false, featured: false, sortOrder: 1, caseStudy: null,
  };
  const en = renderProjectPage({ lang: "en", project: localizeProject(project, "en"), siteUrl: "https://example.com", social: {} }).html;
  const pt = renderProjectPage({ lang: "pt", project: localizeProject(project, "pt"), siteUrl: "https://example.com", social: {} }).html;
  assert.match(en, /<h1>Financial Dashboard<\/h1>/);
  assert.match(en, /<title>Financial Dashboard \| André Scultori<\/title>/);
  assert.match(en, /"name":"Financial Dashboard"/);
  assert.match(pt, /<h1>Dashboard Financeiro<\/h1>/);
});

test("data/projects.json: every project has an English title, except those whose title is already English", () => {
  const ALREADY_ENGLISH = new Set(["js-utils-automation", "agape-multimidia"]);
  const projects = JSON.parse(readFileSync(path.join(REPO_ROOT, "data", "projects.json"), "utf8"));
  for (const p of projects) {
    if (ALREADY_ENGLISH.has(p.slug)) continue;
    assert.ok(typeof p.titleEn === "string" && p.titleEn.trim(), `${p.slug}: titleEn`);
  }
});

test("renamed slug: old body shop URLs 301 to the new page, only while the new slug is built", () => {
  assert.equal(RENAMED_SLUGS["orcamentos-felipe-blaya"], "sistema-de-orcamentos");
  const out = buildRedirects(["sistema-de-orcamentos"]);
  assert.ok(out.includes("/projects/orcamentos-felipe-blaya/ /projects/sistema-de-orcamentos/ 301"));
  assert.ok(out.includes("/pt/projetos/orcamentos-felipe-blaya/ /pt/projetos/sistema-de-orcamentos/ 301"));
  assert.ok(out.includes("/projeto/orcamentos-felipe-blaya/ /pt/projetos/sistema-de-orcamentos/ 301"));
  assert.ok(!buildRedirects(["dashboard-financeiro"]).includes("orcamentos-felipe-blaya"), "no rule without the new page");
  assert.ok(!buildRedirects(["orcamentos-felipe-blaya", "sistema-de-orcamentos"]).includes("/projects/orcamentos-felipe-blaya/ "), "no rule while the old page still exists");
});

test("migration: adds title_en idempotently, never overwrites a hub-edited title, guards the slug rename", () => {
  const dir = path.join(REPO_ROOT, "supabase", "migrations");
  const file = readdirSync(dir).find((f) => f.endsWith("_portfolio_title_en.sql"));
  assert.ok(file, "migration file");
  const sql = readFileSync(path.join(dir, file), "utf8");
  assert.match(sql, /add column if not exists title_en text;/);
  assert.match(sql, /p\.title_en is null or btrim\(p\.title_en\) = ''/);
  assert.match(sql, /where slug = 'orcamentos-felipe-blaya'\s+and not exists \(select 1 from public\.portfolio_projects where slug = 'sistema-de-orcamentos'\)/);
  assert.match(sql, /\('dashboard-financeiro', 'Financial Dashboard'\)/);
  assert.match(sql, /\('sistema-de-orcamentos', 'Quote System — Blaya Funilaria'\)/);
});

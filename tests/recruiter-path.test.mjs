import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderHomePage } from "../scripts/lib/render-home.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";
import { renderHeader } from "../scripts/lib/public-chrome.mjs";
import { t } from "../scripts/lib/public-strings.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://example.com";
const SOCIAL = { linkedin: "https://www.linkedin.com/in/example", email: "someone@example.com" };

function home(lang, extra = {}) {
  return renderHomePage({
    lang, projects: [], services: [], process: [], clients: [], siteUrl: SITE,
    social: SOCIAL, photoUrl: "", heroOverrides: {}, jsonLd: null, ...extra,
  });
}

test("hiring card: LinkedIn first, then email, while the CV links are empty", () => {
  const html = home("en");
  const card = html.slice(html.indexOf("For hiring teams"), html.indexOf("For organizations"));
  assert.match(card, /<a class="btn btn-on-dark" href="https:\/\/www\.linkedin\.com\/in\/example"[^>]*>LinkedIn</);
  assert.match(card, /<a class="btn btn-outline-on-dark" href="mailto:[^"]+">Email me</);
});

test("hero: the availability line sits right under the H1", () => {
  for (const lang of ["en", "pt"]) {
    assert.match(home(lang), /<\/h1>\s*<p class="hero-note">/);
  }
  const css = readFileSync(path.join(REPO_ROOT, "css", "site.css"), "utf8");
  assert.match(css, /\.hero-note \{[^}]*color: var\(--ink\);/);
});

test("eyebrow matches the BI & AI title, and PT no longer reads as Brazil-only", () => {
  assert.equal(t("en", "hero_eyebrow_default"), "BI & AI · Automation · Remote from Brazil");
  assert.equal(t("pt", "hero_eyebrow_default"), "BI & IA · Automação · Remoto, Brasil e exterior");
});

test("header: a compact Contact button stays visible on phones", () => {
  const args = { homeHref: "/", workHref: "/work/", altHrefs: { en: "/", pt: "/pt/" }, bookingUrl: "", activeNav: null };
  assert.match(renderHeader({ ...args, lang: "en" }), /class="btn btn-outline btn-sm nav-contact-short" href="\/#contact">Contact</);
  assert.match(renderHeader({ ...args, lang: "pt", homeHref: "/pt/" }), /nav-contact-short" href="\/pt\/#contact">Contato</);
  const css = readFileSync(path.join(REPO_ROOT, "css", "site.css"), "utf8");
  assert.match(css, /@media \(max-width: 520px\) \{\s*\.nav-contact-short \{ display: inline-flex;/);
});

test("project CTA offers LinkedIn to hiring readers", () => {
  const project = {
    slug: "demo", title: "Demo", category: "apps", cardImage: "", screenshots: [],
    description: { en: "A demo.", pt: "Uma demo." }, stack: [], links: {}, note: null,
    commercial: false, featured: false, sortOrder: 1, caseStudy: null,
  };
  const html = renderProjectPage({ lang: "en", project, siteUrl: SITE, social: SOCIAL }).html;
  const cta = html.slice(html.indexOf('class="cs-cta"'));
  assert.match(cta, />Email me</);
  assert.match(cta, /href="https:\/\/www\.linkedin\.com\/in\/example"[^>]*>LinkedIn</);
});

test("About uses the full width when there is no photo", () => {
  assert.match(home("en"), /<section id="about" class="section about--solo">/);
  assert.match(home("en", { photoUrl: "img/me.jpg" }), /<section id="about" class="section">/);
});

test("build warns while the CV links are empty", () => {
  const build = readFileSync(path.join(REPO_ROOT, "scripts", "build.mjs"), "utf8");
  assert.match(build, /\["cv_en", "cv_pt"\]\.filter\(\(k\) => !effectiveLinks\[k\]\)/);
});

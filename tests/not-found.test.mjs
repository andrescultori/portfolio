import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderNotFoundPage } from "../scripts/lib/render-not-found.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://example.com";

test("404: a #REF! page in both languages, noindex, pointing to projects and home", () => {
  const cases = [
    ["en", "This link points to a page that isn&#39;t here.", 'href="/work/"', 'href="/"', "=PAGE("],
    ["pt", "Este link aponta para uma página que não está aqui.", 'href="/pt/trabalhos/"', 'href="/pt/"', "=PÁGINA("],
  ];
  for (const [lang, h1, work, home, fn] of cases) {
    const html = renderNotFoundPage({ lang, siteUrl: SITE, social: {} });
    assert.match(html, /<meta name="robots" content="noindex">/, lang);
    assert.ok(html.includes(`<h1>${h1}</h1>`), `${lang}: h1`);
    assert.ok(html.includes("#REF!"), `${lang}: #REF!`);
    assert.ok(html.includes(fn), `${lang}: formula`);
    assert.ok(html.includes(`class="btn btn-primary" ${work}`), `${lang}: projects button`);
    assert.ok(html.includes(`class="btn btn-outline" ${home}`), `${lang}: home button`);
  }
});

test("404: the 'tell me which link broke' link appears only with an email, and the path is set with textContent", () => {
  const without = renderNotFoundPage({ lang: "en", siteUrl: SITE, social: {} });
  assert.ok(!without.includes('class="u nf-report"'));
  const withEmail = renderNotFoundPage({ lang: "en", siteUrl: SITE, social: { email: "someone@example.com" } });
  assert.match(withEmail, /href="mailto:someone@example\.com\?subject=Broken%20link%3A"/);
  assert.match(withEmail, /f\.textContent = p;/);
  assert.doesNotMatch(withEmail, /innerHTML/);
});

test("404: the build writes dist/404.html and dist/pt/404.html", () => {
  const build = readFileSync(path.join(REPO_ROOT, "scripts", "build.mjs"), "utf8");
  assert.match(build, /renderNotFoundPage\(/);
  assert.match(build, /"404\.html"/);
});

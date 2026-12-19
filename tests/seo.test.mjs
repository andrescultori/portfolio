import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { resolveSiteUrl } from "../scripts/lib/site-url.mjs";
import { fileURLToPath } from "node:url";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");

function htmlPages(dir = DIST) {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) return n === "css" || n === "img" || n === "js" || n === "data" ? [] : htmlPages(p);
    return n.endsWith(".html") ? [p] : [];
  });
}

test("every built page has the SEO essentials", { skip: !existsSync(DIST) && "run the build first" }, () => {
  const pages = htmlPages().filter((p) => !/404\.html$/.test(p));
  assert.ok(pages.length > 20, "expected the home, work and project pages");
  for (const f of pages) {
    const h = readFileSync(f, "utf8");
    const rel = path.relative(DIST, f);
    assert.match(h, /<title>[^<]{5,}<\/title>/, `${rel}: title`);
    assert.match(h, /<meta name="description" content="[^"]{30,}"/, `${rel}: description`);
    assert.match(h, /<link rel="canonical" href="https?:\/\//, `${rel}: canonical`);
    assert.match(h, /<meta property="og:image" content="https?:\/\//, `${rel}: og:image`);
    assert.match(h, /<meta name="twitter:card" content="summary_large_image">/, `${rel}: twitter:card`);
    assert.ok(!h.includes("fonts.googleapis.com") && !h.includes("fonts.gstatic.com"), `${rel}: no Google Fonts`);
  }
});

test("the default share card and the self-hosted fonts are shipped", { skip: !existsSync(DIST) && "run the build first" }, () => {
  for (const f of ["img/og-default.png", "css/fonts/inter-latin-wght-normal.woff2", "css/fonts/space-grotesk-latin-wght-normal.woff2"]) {
    assert.ok(existsSync(path.join(DIST, f)), f);
  }
});

test("the home has Person and ProfessionalService JSON-LD, with services from the data", { skip: !existsSync(DIST) && "run the build first" }, () => {
  const h = readFileSync(path.join(DIST, "index.html"), "utf8");
  const blocks = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const types = blocks.map((b) => b["@type"]);
  assert.ok(types.includes("Person") && types.includes("ProfessionalService"), types.join());
  const svc = blocks.find((b) => b["@type"] === "ProfessionalService");
  assert.ok(svc.hasOfferCatalog.itemListElement.length >= 1);
});

test("robots.txt and sitemap.xml are built and agree on the host", { skip: !existsSync(DIST) && "run the build first" }, () => {
  const robots = readFileSync(path.join(DIST, "robots.txt"), "utf8");
  const host = robots.match(/Sitemap: (https?:\/\/[^/]+)\/sitemap\.xml/);
  assert.ok(host, "robots.txt names the sitemap");
  assert.ok(readFileSync(path.join(DIST, "sitemap.xml"), "utf8").includes(`<loc>${host[1]}/</loc>`));
});

test("SITE_URL typed without a scheme still yields an absolute https URL", () => {
  assert.equal(resolveSiteUrl({ SITE_URL: "andrescultori.pages.dev" }).url, "https://andrescultori.pages.dev");
  assert.equal(resolveSiteUrl({ SITE_URL: " example.com/ " }).url, "https://example.com/");
  assert.equal(resolveSiteUrl({ SITE_URL: "http://localhost:8788" }).url, "http://localhost:8788");
  assert.equal(resolveSiteUrl({ CF_PAGES_URL: "abc.pages.dev" }).url, "https://abc.pages.dev");
});

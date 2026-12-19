import test from "node:test";
import assert from "node:assert/strict";
import { renderHomePage } from "../scripts/lib/render-home.mjs";
import { renderWorkIndexPage } from "../scripts/lib/render-work-index.mjs";
import { renderProjectPage } from "../scripts/lib/render-project-page.mjs";
import { buildRedirects } from "../scripts/lib/redirects.mjs";
import { t } from "../scripts/lib/public-strings.mjs";

const SITE = "https://example.com";
const SOCIAL = { linkedin: "https://www.linkedin.com/in/example", email: "someone@example.com", whatsapp: "5500000000000" };

function home(lang, social = SOCIAL) {
  return renderHomePage({
    lang, projects: [], services: [], process: [], clients: [], siteUrl: SITE,
    social, photoUrl: "", heroOverrides: {}, jsonLd: null,
  });
}
function project(slug, category) {
  return {
    slug, title: slug, category, cardImage: "img/x.png", screenshots: [],
    description: { en: "A demo.", pt: "Uma demo." }, stack: [], links: {}, note: null,
    commercial: false, featured: false, sortOrder: 1, caseStudy: null,
  };
}

test("hero: 'See projects' goes to the selected projects, not the full index", () => {
  assert.match(home("en"), /<a class="btn btn-primary" href="#work">See projects</);
});

test("hero: the second button is the CV once it is set, otherwise Get in touch", () => {
  assert.match(home("en", { ...SOCIAL, cv_en: "https://example.com/cv.pdf" }), /<a class="btn btn-outline" href="https:\/\/example\.com\/cv\.pdf"[^>]*>Download CV</);
  assert.match(home("en"), /<a class="btn btn-outline" href="#contact">Get in touch</);
});

test("contact: PT shows the organizations card (WhatsApp) first, EN the hiring card", () => {
  const en = home("en"); const pt = home("pt");
  assert.ok(en.indexOf("For hiring teams") < en.indexOf("For organizations"));
  assert.ok(pt.indexOf("Chamar no WhatsApp") < pt.indexOf("Para quem está contratando"));
});

test("WhatsApp is named as WhatsApp", () => {
  assert.equal(t("en", "contact_whatsapp"), "WhatsApp");
  assert.equal(t("pt", "contact_whatsapp"), "Chamar no WhatsApp");
});

test("the email address is shown as text with a copy button, and only when there is one", () => {
  const html = home("en");
  assert.match(html, /Or write to <a class="u" href="mailto:someone@example\.com">someone@example\.com<\/a>/);
  assert.match(html, /<button type="button" class="email-copy" data-copy="someone@example\.com" data-copied="Copied">Copy<\/button>/);
  assert.doesNotMatch(home("en", { linkedin: SOCIAL.linkedin }), /email-line/);
  assert.match(home("pt"), /Ou escreva para/);
});

test("/work/: filter counts, no thumbnails, and a contact section at the end", () => {
  const projects = [project("a", "data-bi"), project("b", "data-bi"), project("c", "apps")];
  const html = renderWorkIndexPage({ lang: "en", projects, siteUrl: SITE, social: SOCIAL });
  assert.match(html, />All \(3\)</);
  assert.match(html, />Data &amp; BI \(2\)</);
  assert.match(html, />Apps \(1\)</);
  assert.doesNotMatch(html, /work-index-cover/);
  assert.match(html, /<section class="cs-cta">/);
  assert.match(html, /Dashboards, automations and the apps around them\./);
});

test("project pages: 'Next project' is a text link next to the back link, not a contact button", () => {
  const html = renderProjectPage({ lang: "en", project: project("a", "apps"), siteUrl: SITE, social: SOCIAL, nextProject: project("b", "apps") }).html;
  assert.match(html, /<div class="cs-topnav"><a class="u cs-back"[^>]*>← All projects<\/a><a class="u cs-next" href="\/projects\/b\/">Next project →<\/a><\/div>/);
  const cta = html.slice(html.indexOf('class="cs-cta"'));
  assert.doesNotMatch(cta, /Next project/);
  assert.match(cta, /email-line/);
});

test("redirects: the EN project segment under /pt/ and /pt/work/ reach their PT pages", () => {
  const txt = buildRedirects([]);
  assert.match(txt, /^\/pt\/projects\/\* \/pt\/projetos\/:splat 301$/m);
  assert.match(txt, /^\/pt\/work\/ \/pt\/trabalhos\/ 301$/m);
});

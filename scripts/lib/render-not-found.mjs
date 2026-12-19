import { escapeHtml } from "./html.mjs";
import { t } from "./public-strings.mjs";
import { homePath, workIndexPath, absoluteUrl } from "./public-urls.mjs";
import { renderHead, renderHeader, renderFooter, pageShell } from "./public-chrome.mjs";

/* The 404 page, written to dist/404.html (EN) and dist/pt/404.html (PT).
   Cloudflare Pages serves the nearest 404.html up the requested path, so a
   missing /pt/... URL gets the Portuguese one.

   The page is a spreadsheet #REF! error: a formula that points to a cell
   that no longer exists. The formula bar shows the address the visitor
   asked for (filled in by a small inline script; "?" without JS), and the
   actions sit under "Suggested fixes", like the menu on an error cell.
   It's the same #REF! that floats among the loose entries of the home
   page's data story. */

/* Fills the formula bar with the requested path and, when an email link
   exists, puts the path in its subject. textContent and encodeURIComponent
   only: the path is visitor-controlled. */
function pathScript() {
  return `<script>
    (function () {
      var p = location.pathname + location.search;
      var f = document.querySelector("[data-nf-path]");
      if (f) f.textContent = p;
      var m = document.querySelector("[data-nf-report]");
      if (m) m.href = m.href + encodeURIComponent(" " + p);
    })();
  </script>`;
}

export function renderNotFoundPage({ lang, siteUrl, social }) {
  const s = (key) => t(lang, key);
  const homeHref = homePath(lang);
  const workHref = workIndexPath(lang);
  const altHrefs = { en: homePath("en"), pt: homePath("pt") };

  const head = renderHead({
    lang,
    title: `${s("nf_title")} | André Scultori`,
    description: s("nf_lede"),
    canonicalUrl: absoluteUrl(siteUrl, homeHref),
    altUrls: { en: absoluteUrl(siteUrl, homePath("en")), pt: absoluteUrl(siteUrl, homePath("pt")) },
    robots: "noindex",
  });
  const header = renderHeader({ lang, homeHref, workHref, altHrefs, bookingUrl: social.booking, activeNav: null });

  const report = social.email
    ? `<a class="u nf-report" data-nf-report href="mailto:${escapeHtml(social.email)}?subject=${encodeURIComponent(s("nf_report_subject"))}">${escapeHtml(s("nf_report"))}</a>`
    : "";

  const body = `<main id="main" class="nf">
    <div class="wrap nf-inner">
      <div class="nf-sheet" aria-hidden="true">
        <div class="nf-formula">
          <span class="nf-fx">fx</span>
          <code>=${escapeHtml(s("nf_formula_fn"))}("<span data-nf-path>?</span>")</code>
        </div>
        <div class="nf-grid">
          <span class="nf-corner"></span><span class="nf-col">A</span><span class="nf-col is-active">B</span><span class="nf-col">C</span>
          <span class="nf-row">1</span><span class="nf-cell"></span><span class="nf-cell"></span><span class="nf-cell"></span>
          <span class="nf-row is-active">2</span><span class="nf-cell"></span><span class="nf-cell is-error">#REF!</span><span class="nf-cell"></span>
          <span class="nf-row">3</span><span class="nf-cell"></span><span class="nf-cell"></span><span class="nf-cell"></span>
        </div>
      </div>
      <div class="nf-copy">
        <h1>${escapeHtml(s("nf_h1"))}</h1>
        <p class="nf-lede">${escapeHtml(s("nf_lede"))}</p>
        <p class="nf-fix-label">${escapeHtml(s("nf_fix_label"))}</p>
        <div class="nf-actions">
          <a class="btn btn-primary" href="${workHref}">${escapeHtml(s("nf_cta_work"))}</a>
          <a class="btn btn-outline" href="${homeHref}">${escapeHtml(s("nf_cta_home"))}</a>
        </div>
        ${report}
      </div>
    </div>
    <section class="contact-band">
      <div class="wrap" style="padding-block:56px">
        ${renderFooter({ lang, social })}
      </div>
    </section>
  </main>
  ${pathScript()}`;

  return pageShell({ lang, head, bodyHtml: `${header}\n${body}` });
}

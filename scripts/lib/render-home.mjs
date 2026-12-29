import { stackIconRowHtml, stackTextHtml } from "./stack-icons.mjs";
import { escapeHtml } from "./html.mjs";
import { t, categoryLabel, CATEGORIES } from "./public-strings.mjs";
import { homePath, workIndexPath, projectPath, absoluteUrl, assetSrc, whatsappUrl } from "./public-urls.mjs";
import { renderHead, renderHeader, renderFooter, emailLineHtml, pageShell, homeLangRedirectScript, langNoticeHtml } from "./public-chrome.mjs";
import { getProjectVisualHtml } from "./project-visuals.mjs";
import { heroStoryStageHtml } from "./hero-story.mjs";
import { HOME_SECTIONS } from "./home-sections.mjs";

/* Wraps the words listed in a "a|b" string in <span class="hl">, escaping
   everything else. A line break is offered after the first highlighted word
   (wide screens only, via CSS) so both highlighted words land at the end of
   their own line. */
export function highlightHtml(text, wordList) {
  const words = String(wordList || "").split("|").filter(Boolean);
  if (!words.length) return escapeHtml(text);
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  let first = true;
  return String(text)
    .split(re)
    .map((part, i) => {
      if (i % 2 === 0) return escapeHtml(part);
      const out = `<span class="hl">${escapeHtml(part)}</span>`;
      if (first) {
        first = false;
        return `${out}<br class="hl-break">`;
      }
      return out;
    })
    .join("");
}

function clientsStripHtml(lang, clients) {
  const approved = (clients || []).filter((c) => c && c.approved === true && c.logo);
  if (!approved.length) return "";
  const logos = approved
    .map((c) => {
      const img = `<img src="${escapeHtml(assetSrc(c.logo))}" alt="${escapeHtml(c.name || "")}" loading="lazy">`;
      return c.url
        ? `<a href="${escapeHtml(c.url)}" target="_blank" rel="noopener">${img}</a>`
        : `<span>${img}</span>`;
    })
    .join("");
  return `<section class="clients-strip">
      <div class="wrap clients-row">
        <p class="eyebrow" style="margin:0;color:var(--muted)">${escapeHtml(t(lang, "worked_with"))}</p>
        <div class="clients-logos">${logos}</div>
      </div>
    </section>`;
}

function serviceCardHtml(lang, service, index) {
  const title = (service.title && service.title[lang]) || (service.title && service.title.en) || "";
  const pain = (service.pain && service.pain[lang]) || (service.pain && service.pain.en) || "";
  const bullets = (service.bullets || [])
    .map((b) => `<li>${escapeHtml((b && b[lang]) || (b && b.en) || "")}</li>`)
    .join("");
  const timeline = (service.timeline && service.timeline[lang]) || "";
  const timelineHtml = timeline
    ? `<p class="timeline">${escapeHtml(t(lang, "timeline_prefix"))}${escapeHtml(timeline)}</p>`
    : "";
  return `<div class="service-card" data-reveal data-reveal-delay="${index * 80}">
      <h3>${escapeHtml(title)}</h3>
      <p class="pain">${escapeHtml(pain)}</p>
      <ul>${bullets}</ul>
      ${timelineHtml}
    </div>`;
}

/* Up to 6 featured projects (featured: true in data/projects.json or the
   portfolio_projects table — any category): a decorative visual
   (scripts/lib/project-visuals.mjs) with copy and a "View project" link,
   stacked in two columns on wide screens (css/site.css, .work-rows). The hub
   mirrors the limit in src/lib/portfolio-slots.ts: change both together. */
/* The home card keeps the first sentence; the project page has the full text,
   so the click adds information instead of repeating the card. */
export function firstSentence(text) {
  const s = String(text || "").trim();
  const m = s.match(/^.+?[.!?](?=\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ"“(]|$)/s);
  return m ? m[0] : s;
}

function workRowHtml(lang, project, index) {
  const title = project.title || "";
  const desc = (project.description && (project.description[lang] || project.description.en)) || "";
    const href = projectPath(lang, project.slug);
  const visual = getProjectVisualHtml(lang, project);
  return `<div class="work-row" data-reveal data-reveal-delay="${(index % 2) * 60}">
      <div class="work-row-visual">${visual}</div>
      <div class="work-row-body">
        <h3 class="work-title">${escapeHtml(title)}</h3>
        <p class="title-meta">${escapeHtml(categoryLabel(lang, project.category))}</p>
        <p class="work-row-desc">${escapeHtml(firstSentence(desc))}</p>
        ${stackTextHtml(project.stack, 4)}
        <a class="u link-arrow" href="${href}">${escapeHtml(t(lang, "view_project_link"))} <span class="arrow" aria-hidden="true">→</span></a>
      </div>
    </div>`;
}

/* Links under the grid to the /work/ list filtered by category (js/motion.js
   reads ?category=). A category shows only when it holds projects that are not
   already on the home; the count is the category's total, as on /work/. */
function moreByTypeHtml(lang, projects, shown) {
  const links = CATEGORIES.map((cat) => {
    const inCat = projects.filter((p) => (p.category || "apps") === cat);
    if (!inCat.some((p) => !shown.includes(p))) return "";
    return `<li><a class="filter-chip" href="${workIndexPath(lang)}?category=${cat}">${escapeHtml(categoryLabel(lang, cat))} (${inCat.length}) <span class="arrow" aria-hidden="true">→</span></a></li>`;
  }).filter(Boolean);
  if (!links.length) return "";
  return `<nav class="work-more" aria-labelledby="work-more-title" data-reveal>
          <h3 id="work-more-title">${escapeHtml(t(lang, "work_more_by_type"))}</h3>
          <ul>
            ${links.join("\n            ")}
          </ul>
        </nav>`;
}

function processStepHtml(lang, step, index) {
  const title = (step.title && step.title[lang]) || (step.title && step.title.en) || "";
  const desc = (step.description && step.description[lang]) || (step.description && step.description.en) || "";
  return `<div class="process-step" data-reveal data-reveal-delay="${index * 80}">
      <span class="num mono">${escapeHtml(step.number || "")}</span>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(desc)}</p>
    </div>`;
}

function appsRowHtml(lang, project) {
  const href = projectPath(lang, project.slug);
  return `<a class="apps-row" href="${href}">
      <span class="title">${escapeHtml(project.title || "")}</span>
      <span class="stack">${stackIconRowHtml(project.stack, 6)}</span>
      <span class="arrow" aria-hidden="true">→</span>
    </a>`;
}

export function renderHomePage({ lang, projects, services, process, clients, siteUrl, social, photoUrl, heroOverrides, jsonLd }) {
  const s = (key) => t(lang, key);
  const homeHref = homePath(lang);
  const workHref = workIndexPath(lang);
  const altHrefs = { en: absoluteUrl(siteUrl, homePath("en")), pt: absoluteUrl(siteUrl, homePath("pt")) };
  const canonicalUrl = absoluteUrl(siteUrl, homeHref);

  const heroEyebrow = (heroOverrides && heroOverrides.role) || s("hero_eyebrow_default");
  const heroSub = (heroOverrides && heroOverrides.bio) || s("hero_sub_default");

  const head =
    renderHead({
      lang,
      title: lang === "pt" ? "André Scultori | Gerente de Projetos de BI & IA" : "André Scultori | BI & AI Project Manager",
      description: heroSub,
      canonicalUrl,
      altUrls: altHrefs,
      ogImage: photoUrl || undefined,
      jsonLd,
    }) + homeLangRedirectScript(lang);

  const header = renderHeader({ lang, homeHref, workHref, altHrefs, bookingUrl: social.booking, activeNav: null });

  const featuredWork = (projects || [])
    .filter((p) => p.featured)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .slice(0, 6);

  const appsProjects = (projects || [])
    .filter((p) => p.category === "apps")
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const aboutPhoto = photoUrl
    ? `<div class="about-photo"><img src="${escapeHtml(photoUrl)}" alt="André Scultori" loading="lazy"></div>`
    : "";

  const cvHref = lang === "pt" ? social.cv_pt : social.cv_en;
  /* Two paths: hiring teams get the CV, LinkedIn and email, organizations
     get WhatsApp and email. Each button renders only when its link is set;
     the first one in each card is the primary. Email closes the hiring card
     so it never dead-ends while the CV links are empty. */
  const btnsHtml = (items) =>
    items
      .filter(Boolean)
      .map(
        (b, i) =>
          `<a class="btn ${i === 0 ? "btn-on-dark" : "btn-outline-on-dark"}" href="${escapeHtml(b.href)}"${b.ext ? ' target="_blank" rel="noopener"' : ""}>${escapeHtml(b.label)}</a>`
      )
      .join("\n            ");
  const emailBtn = social.email && { href: `mailto:${social.email}`, label: s("contact_email"), ext: false };
  const waHref = whatsappUrl(social.whatsapp, s("contact_whatsapp_text"));
  const hireItems = [
    cvHref && { href: cvHref, label: s("contact_cv"), ext: true },
    social.linkedin && { href: social.linkedin, label: s("contact_linkedin"), ext: true },
    emailBtn,
  ].filter(Boolean);
  const orgItems = [
    waHref && { href: waHref, label: s("contact_whatsapp"), ext: true },
    emailBtn,
  ].filter(Boolean);
  const hireButtons = btnsHtml(hireItems);
  const orgButtons = btnsHtml(orgItems);

  const aboutLinks = [
    social.linkedin ? `<a class="u" href="${escapeHtml(social.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : "",
    social.github ? `<a class="u" href="${escapeHtml(social.github)}" target="_blank" rel="noopener">GitHub</a>` : "",
  ]
    .filter(Boolean)
    .join("\n          ");

  const aboutDetailsHtml = HOME_SECTIONS.aboutDetails
    ? `<dl class="about-dl">
            <div class="about-dl-row"><dt>${escapeHtml(s("about_experience_label"))}</dt><dd>${escapeHtml(s("about_experience_value"))}</dd></div>
            <div class="about-dl-row"><dt>${escapeHtml(s("about_education_label"))}</dt><dd>${escapeHtml(s("about_education_value"))}</dd></div>
            <div class="about-dl-row"><dt>${escapeHtml(s("about_tools_label"))}</dt><dd>${escapeHtml(s("about_tools_value"))}</dd></div>
            <div class="about-dl-row"><dt>${escapeHtml(s("about_languages_label"))}</dt><dd>${escapeHtml(s("about_languages_value"))}</dd></div>
            <div class="about-dl-row"><dt>${escapeHtml(s("about_location_label"))}</dt><dd>${escapeHtml(s("about_location_value"))}</dd></div>
          </dl>`
    : "";

  const processSection = HOME_SECTIONS.process
    ? `<section id="process" class="section">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <p class="eyebrow">${escapeHtml(s("process_eyebrow"))}</p>
          <h2>${escapeHtml(s("process_h2"))}</h2>
        </div>
        <div class="process-row">
          ${(process || []).map((step, i) => processStepHtml(lang, step, i)).join("\n          ")}
        </div>
      </div>
    </section>`
    : "";

  const appsSection = HOME_SECTIONS.sideProjects && appsProjects.length
    ? `<section class="section">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <p class="eyebrow">${escapeHtml(s("apps_eyebrow"))}</p>
          <h2 style="font-size:30px">${escapeHtml(s("apps_h2"))}</h2>
        </div>
        <div class="apps-list">
          ${appsProjects.map((p) => appsRowHtml(lang, p)).join("\n          ")}
        </div>
      </div>
    </section>`
    : "";

  /* PT visitors are mostly small organizations looking for WhatsApp, so
     that card comes first on /pt/; hiring teams read the EN page first. */
  const hireCard = `<div class="contact-path" data-reveal>
            <p class="contact-path-who">${escapeHtml(s("contact_hire_who"))}</p>
            <h3>${escapeHtml(s("contact_hire_h3"))}</h3>
            <p>${escapeHtml(s("contact_hire_p"))}</p>
            <div class="contact-actions">
            ${hireButtons}
            </div>
          </div>`;
  const orgCard = `<div class="contact-path" data-reveal data-reveal-delay="80">
            <p class="contact-path-who">${escapeHtml(s("contact_org_who"))}</p>
            <h3>${escapeHtml(s("contact_org_h3"))}</h3>
            <p>${escapeHtml(s("contact_p"))}</p>
            <div class="contact-actions">
            ${orgButtons}
            </div>
          </div>`;

  const body = `<main id="main">
    <section class="story" data-story>
      <div class="wrap story-copy-wrap">
        <div class="hero-copy" data-reveal>
          <p class="eyebrow">${escapeHtml(heroEyebrow)}</p>
          <h1>${escapeHtml(s("hero_h1_plain"))}<br><span class="accent-text">${escapeHtml(s("hero_h1_accent"))}</span></h1>
          <p class="hero-note">${escapeHtml(s("hero_note"))}</p>
          <p class="hero-sub">${escapeHtml(heroSub)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#work">${escapeHtml(s("hero_cta_primary"))}</a>
            ${cvHref
              ? `<a class="btn btn-outline" href="${escapeHtml(cvHref)}" target="_blank" rel="noopener">${escapeHtml(s("contact_cv"))}</a>`
              : `<a class="btn btn-outline" href="#contact">${escapeHtml(s("hero_cta_secondary"))}</a>`}
          </div>
        </div>
      </div>
      <div class="story-stage">${heroStoryStageHtml(lang)}</div>
    </section>

    ${clientsStripHtml(lang, clients)}

    <section id="work" class="section section--surface">
      <div class="wrap">
        <div class="section-head-row">
          <div class="section-head" data-reveal>
            <h2>${escapeHtml(s("work_h2"))}</h2>
          </div>
          <a class="u link-arrow" href="${workHref}">${escapeHtml(s("work_all_link"))} <span class="arrow" aria-hidden="true">→</span></a>
        </div>
        <div class="work-rows">
          ${featuredWork.map((p, i) => workRowHtml(lang, p, i)).join("\n          ")}
        </div>
        ${moreByTypeHtml(lang, projects || [], featuredWork)}
      </div>
    </section>

    ${processSection}

    <section id="about" class="section${aboutPhoto ? "" : " about--solo"}">
      <div class="wrap about-row">
        ${aboutPhoto}
        <div class="about-copy" data-reveal>
          <h2>${highlightHtml(s("about_h2"), s("about_h2_highlight"))}</h2>
          <p>${escapeHtml(s("about_p"))}</p>
          ${aboutDetailsHtml}
          ${aboutLinks ? `<div class="about-links">${aboutLinks}</div>` : ""}
        </div>
      </div>
    </section>

    <section id="services" class="section section--surface">
      <div class="wrap">
        <div class="section-head" data-reveal>
          <h2>${escapeHtml(s("services_h2"))}</h2>
        </div>
        <div class="cards-row">
          ${(services || []).map((svc, i) => serviceCardHtml(lang, svc, i)).join("\n          ")}
        </div>
      </div>
    </section>

    ${appsSection}

    <section id="contact" class="contact-band">
      <div class="wrap contact-inner">
        <div class="contact-copy" data-reveal>
          <h2>${escapeHtml(s("contact_h2"))}</h2>
        </div>
        <div class="contact-paths">
          ${lang === "pt" ? [orgCard, hireCard].join("\n          ") : [hireCard, orgCard].join("\n          ")}
        </div>
        ${emailLineHtml(lang, social)}
        ${renderFooter({ lang, social })}
      </div>
    </section>
  </main>`;

  return pageShell({ lang, head, bodyHtml: `${header}\n${body}${langNoticeHtml(lang)}`, scripts: ["/js/story.js"] });
}

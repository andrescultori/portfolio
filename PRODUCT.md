# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: recruiters and hiring managers** screening for remote data roles, in Brazil and abroad, often in a 30-second first pass on desktop. Job: decide whether André fits the role and how to contact him. Target roles:
  - BI / Data Analyst
  - Analytics / automation engineer
  - Data Scientist (junior)
  - Data lead in education, operations or nonprofits
- **Secondary: small teams and organizations** looking for consulting: BI, automation and apps, and help thinking through business decisions. Job: see relevant past work and get in touch.
- Visitors read in English (default) or Brazilian Portuguese (`/pt/`).

## Product Purpose

A bilingual personal portfolio for André Scultori. It is mainly a portfolio: the work leads. It also supports his move from education management into Data Science/BI and his search for remote roles. Success: a recruiter understands within one screen that André is a data/BI professional open to remote roles, sees real work, and reaches his CV, LinkedIn or email; a prospective client still finds the freelance offer.

## Positioning

Fifteen years running operations, people and student data in education (Pedagogical Director at UniMissional), now applying that to BI, automation and data work. He starts from the decision the data must support, and cares about definitions, data quality and handover as much as the dashboard. As a consultant he also helps clients think through business decisions, not only build the data behind them. That is why the hero headline stays "Smart solutions to run your business." / "Soluções inteligentes para gerir seu negócio." (André, 2026-12-19). The hero "data story" shows the approach by turning messy spreadsheet entries into a decision dashboard.

## Operating Context

- Static site rendered by `scripts/build.mjs` into `dist/`, hosted on Cloudflare Pages (`main` = production).
- Content (projects, site settings, links, photo, CV) is edited in the private hub (`andrescultori/hub`) and stored in Supabase (`portfolio_*` tables); `data/projects.json` is only a fallback. Publishing in the hub triggers a deploy.
- Recruiters may arrive from LinkedIn, ATS links or a forwarded URL; link previews and crawlers read the prerendered HTML.

## Capabilities and Constraints

- Pages: home (`/`, `/pt/`), project index (`/work/`), one page per project (EN and PT), sitemap and robots.
- Fully bilingual: every visitor-facing string exists in EN and pt-BR. Code, comments and commits in English.
- Shared visual tokens with the hub live in `design/tokens.json`; they outrank design suggestions.
- Lowest running cost: free tiers, no new paid services.
- Schema changes only through reviewed migrations in `supabase/migrations/`, with RLS.
- **Open decision:** which real client and organization names may appear (UniMissional, Ágape Multimídia, Ônica Perfumaria, Portas Abertas, the body shop). André decides per project; until then, leave existing names as they are and add no new ones.

## Brand Commitments

- Name: André Scultori. Based in Maringá-PR, Brazil; works remotely.
- Voice: direct, concrete, no hype; plain verbs; numbers over adjectives.
- Footer credit "Developed by André Scultori" on English pages, "Desenvolvido por" on Portuguese ones (project rule `rodape-assinatura`).

## Evidence on Hand

- 14 projects in Supabase / `data/projects.json` (Data & BI, Automation, Websites & Portals, Business Systems, Apps). Screenshots exist for 3; none has a written case study yet.
- André has material for case studies of **processo-seletivo** (admissions automation) and **portal-aluno**; screenshots are on his computer and will be added later.
- Confirmed facts: Postgraduate degree in Data Science (completed); Portuguese native, English fluent; tools: Power BI, Power Query, Excel, Google Sheets, Make.com, n8n, Apps Script, Supabase, JavaScript, React.
- Automation evidence already published: 16 scenarios, 10+ tools, ~80% fewer operations (processo-seletivo).
- Do not invent results, metrics, testimonials, clients or case-study content. Hero story data is fictional and labelled "Demo data".

## Product Principles

1. The work leads; every section also answers a recruiter's question (role, availability, proof, contact).
2. Show, don't claim: real screenshots and real numbers over adjectives and placeholders.
3. Data work first; apps and landing pages are supporting evidence.
4. Equal quality in English and Portuguese.
5. Never promise what a click doesn't deliver.

## Accessibility & Inclusion

WCAG 2.1 AA as the target: keyboard access, visible focus, 4.5:1 text contrast, reduced-motion support, and content reachable without JavaScript (prerendered HTML).

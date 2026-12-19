# Handoff

## Done

- **Critique 1** (2026-12-19, score 17/32): fixed across #63–#77 (clarify, layout, story, harden, bilingual titles, polish). `PRODUCT.md` written by `/impeccable init`.
- **Critique 2** (2026-12-19, score 24/36, 30 findings, 0 P0): fixed in #80 (quick fixes: 12px story text, visible skip button, 44px targets, 404 height, line lengths), #81 (before/now outcome panels, labelled BI mock, visual on project pages without screenshots, "Project details") and #82 (hiring card CV → LinkedIn → email, CV build warning, availability line under the H1, phone Contact button, LinkedIn on project CTAs, two-column About without a photo, eyebrow aligned with the title). Reports live in `.impeccable/critique/` (git-ignored, local to that session).
- Hub: CV upload shipped (André, 2026-12-19). The site reads `cv_en` / `cv_pt` from `portfolio_site_settings.links`; any https:// URL (such as a Supabase Storage link) or a `/cv/` path is accepted.
- CLAUDE.md updated (#78); SEO and analytics (#79).

## Next (one session and one PR per row)

1. **Check production after the CV upload**: the hiring card should show "Download CV" first in both languages, and the build log should no longer print the CV warning.
2. **Content in the hub (André)**: featured mix of 3 data/automation projects + 1 app (F5); data projects first on `/work/` (F9); outcome-first descriptions without jargon (F21); optional em-dash cleanup (F30); a photo for About and og:image (F7); `hero_role` empty or matching the new eyebrow.
3. **Screenshots (André)**: real captures replace the authored visuals automatically (F3). Portal do Aluno: 2–4 desktop captures at 16:10, fictional or blurred student data only (LGPD).
4. **UniMissional website project**: when it's live, add it with a short muted video of its scroll animation; needs a small PR to support a video in the project hero, honouring reduced motion.
5. **`/impeccable audit`** once the content above is in.

## Decisions

- Title "BI & AI Project Manager" / "Gerente de Projetos de BI & IA"; eyebrow "BI & AI · Automation · Remote from Brazil" / "BI & IA · Automação · Remoto, Brasil e exterior".
- The story stays as it is (300vh, three stages); a visible "Skip to projects" button covers the length concern (F2).
- F20 (hero subtitle leads with "AI") skipped: AI is part of the title.
- About details on; SQL left out until André writes it unaided. Languages PT, EN, ES (fluent), DE (B2).
- The body shop is "Blaya Funilaria"; slug `sistema-de-orcamentos` with 301s from the old one.
- Positioning: mainly a portfolio, also built for the job search (`PRODUCT.md`). Target roles: BI/Data Analyst, analytics/automation engineer, junior Data Scientist, data lead in education or operations.
- Off limits: the story concept and its place at the top, the palette and tokens, the EN/PT structure, the hub/Supabase content model.

## Open questions

- **Client names:** which ones stay (F22).

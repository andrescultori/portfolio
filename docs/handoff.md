# Handoff

## Done

- `/impeccable critique` of the home page, `/work/`, `/pt/` and a project page (2026-12-19). Score 17/32, 31 findings (3 P0, 7 P1, 11 P2, 10 P3). The full report is in `.impeccable/critique/`, which is git-ignored, so it is local to that session.
- `/impeccable doctor`: one finding. The design hook is not wired (see Open questions).
- `/impeccable init`: `PRODUCT.md` written.
- Merged: #64 (hero copy, "Projects" naming, contact), #65 (story in three stages, 300vh, skip link), #66 (original hero headline restored).

## Next (one session and one PR per row, in order)

1. **`/impeccable clarify`**:
   - Hero copy: small label "Data & BI · Automation · Remote from Brazil", an H1 about turning operational data into decisions, and an always-visible "Open to remote roles · selected freelance" badge in EN and PT (F1, F2).
   - One name for the project section: "Projects" / "Projetos" (F12).
   - "Case studies" becomes "Projects" until case studies exist (F4).
   - Contact and project-page calls to action aimed at recruiters too (F21, F28).
   - Money formatted in en-US on the EN page (F23).
   - Footer copy (F13). Keep the "Desenvolvido por" credit; it is a project rule.
2. **`/impeccable layout`**:
   - Home order: data story, Work (data first), About (career arc, tools, languages, postgrad; turn `aboutDetails` on), Services (short, "also available for freelance"), Contact (CV, LinkedIn, email; first button primary).
   - Text labels for the tools (F9), descriptions on `/work/` rows (F8), About (F11).
   - Footer and grid alignment (F13, F16, F27); remove the public Hub link (F18); a smaller "Commercial" badge (F15).
3. **`/impeccable animate`**:
   - Story: **merge stages 2 "Limpar/Clean" and 3 "Organizar/Organize" into one "Organizar/Organize" stage**, leaving 3 stages: Coletar, Organizar, Decidir (André, 2026-12-19: "Limpar" is too subtle).
   - Cut the pinned height from 440vh to about 250vh (3 stages need less); add "Skip to projects ↓"; hold the final dashboard in view (F3, F26).
   - Nav shows the current section (F14): done in the harden PR (home scroll-spy, `aria-current="location"`).
   - Keep the story first and keep its concept and look.
4. **`/impeccable harden`**: done. 404 page (#REF!); story result as screen-reader text (F24); filter label (F25); heading levels on `/work/` and project pages (F29); one-time notice on the PT home after the automatic redirect (F10). F20: no build-time liveness check (deploys would depend on other sites being up); instead the project sidebar drops the empty "Links" block, and projects without a demo say so in their note.
5. **UniMissional pair (André, then code if needed)**:
   - Feature Portal do Aluno and Processo Seletivo together as the education case studies, in place of Sistema de Orçamentos and Ágape in the 4 home slots (hub toggle).
   - Screenshots for Portal do Aluno: 2–4 desktop captures at 16:10, fictional or blurred student data only (LGPD). Consider moving it from "Apps" to "Data & BI" if the screens show student data or dashboards.
   - New project when it's live: the redesigned UniMissional website with its scroll-driven student-journey animation (Pixar-style frames made with Nano Banana). Project pages show screenshots only today; showing the animation needs a short muted video (or a link to the live site), which is a small code PR: support a video in the project hero, honouring reduced motion.
   - Once both case studies are live, "Projects" can go back to "Case studies".
6. **Content (André)**: case studies and screenshots for processo-seletivo and portal-aluno (F4–F6); in the hub, feature data projects first (F17); LinkedIn and CV links (F21).
7. **Bilingual titles (F7)**: portfolio side done (PR from 2026-12-19): nullable `portfolio_projects.title_en`, EN pages fall back to `title`; English titles approved by André; body shop slug `orcamentos-felipe-blaya` → `sistema-de-orcamentos` with 301s (`RENAMED_SLUGS`). Still to do: André runs `supabase/migrations/20261219200000_portfolio_title_en.sql`; the hub gets an "English title" field (prompt given in chat).
8. **`/impeccable polish`**: done (PR from 2026-12-19). `text-wrap: balance` on headings and `pretty` on text (F30); section labels above Projects/About/Services removed, project categories moved under the title, service-card numbers removed (F31). Kept on purpose: the hero eyebrow (positioning André approved) and the numbered pipeline steps in the Processo Seletivo visual (they show order). Left for content: em-dashes in titles/descriptions on `/work/` (hub text).

## Decisions

- About details are on (André, 2026-12-19): experience, education, tools, languages, location with UTC−3. SQL removed (André, 2026-12-19): he uses it only through Claude; add it back once he writes it unaided.
- CV and site aligned (André, 2026-12-19): title "BI & AI Project Manager" / "Gerente de Projetos de BI & IA"; languages PT, EN, ES (fluent), DE (B2); "15+ years leading teams, programs and operations"; the body shop is named "Blaya Funilaria" on both; Portal do Aluno uses the CV numbers; featured projects stay as they are.

- Positioning: mainly a portfolio, also built for the job search (see `PRODUCT.md`).
- Target roles: BI/Data Analyst, analytics/automation engineer, junior Data Scientist, data lead in education or operations.
- Data Science postgrad: completed.
- Client names: decided per project by André; until then keep the existing names and add no new ones.
- Off limits: the story concept, its place at the top, the palette and tokens, the EN/PT structure, the hub/Supabase content model.

## Open questions

- **Live content:** the project texts edited in `data/projects.json` (Blaya Funilaria, Portal do Aluno numbers) are only the fallback; the same text must go into the hub for production.

- **Design hook:** turned on in the 2026-12-19 session (local `.claude/settings.local.json`, not committed). A fresh cloud container needs `impeccable hooks on` again, or sessions run `impeccable detect` by hand.
- **CLAUDE.md is out of date:** it still says production shows "Em construção". `scripts/build.mjs` and the README say the real home is live and the placeholder is opt-in (`HOME_UNDER_CONSTRUCTION=1`).
- **Client names:** which ones stay (F22).

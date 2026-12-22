# Portfolio — André Scultori

Personal bilingual (EN default, PT under `/pt/`) portfolio, rendered by `scripts/build.mjs` into `dist/` and hosted on Cloudflare Pages. Personal project, no client.

## Commands
```bash
npm run build   # writes dist/; add PRERENDER_SOURCE=json to skip Supabase
npm run build && npx serve dist   # the real home is the default
npm test
bash scripts/check.sh   # all checks; must pass before a PR
```
No install step: the repo has no dependencies.

## Things the code doesn't show
- Supabase project ref: rbtcgurgjoounqwokygj (André's org), shared with his other apps. This site owns the `portfolio_*` objects; the `pm_*` tables belong to the hub (`andrescultori/hub`).
- The build reads projects and site settings from Supabase and falls back to `data/projects.json`. Content is edited in the hub, whose Publish buttons trigger deploys.
- Cloudflare Pages builds `main` for production. The `preview` branch is no longer synced (the sync workflow was removed because it failed on every push); don't rely on it.
- The site is live. The "Em construção" placeholder only renders when the build runs with `HOME_UNDER_CONSTRUCTION=1` (`scripts/build.mjs`, asserted by `tests/under-construction.test.mjs`).
- `data/projects.json` is only the offline fallback; production content lives in the hub. When project copy changes, also give André a prompt to apply the same text in the hub.
- Project titles: `title` is PT and required; `title_en` (`titleEn` in JSON) is optional, and EN pages fall back to `title` (`scripts/lib/project-title.mjs`). A renamed slug goes in `RENAMED_SLUGS` (`scripts/lib/redirects.mjs`) so old URLs 301.
- Contact links the hub doesn't hold (LinkedIn default, WhatsApp number) live in `js/social.js`.
- SEO and analytics: head tags, sitemap and JSON-LD come from `scripts/lib/{public-chrome,seo}.mjs`; `tests/seo.test.mjs` guards every built page. Search Console and Cloudflare Web Analytics are enabled in their dashboards, not in code. No ad pixels (they would need a consent banner); fonts are self-hosted, never Google Fonts.
- Only `css`, `js`, `img` and `data` are copied into `dist/` (`INCLUDE` in `build.mjs`); a new top-level file is not public unless added there.

## Working with André
- Judgment calls (client names in `data/` and screenshots, licenses, what to sanitize) are his: ask before deciding.
- Open a PR and give him the link. Give each PR link once; don't repeat it in later replies.
- **Merging needs his OK in the chat** ("merge 91"). Ask with: what changes, checks, review verdict, recommendation, and `Reply "merge <PR>"`. One OK covers one PR at the commit he was shown: merge with `gh api -X PUT repos/andrescultori/portfolio/pulls/<PR>/merge -f sha=<full sha> -f merge_method=merge`, and ask again if anything was pushed since. Silence is a no, and a GitHub comment is never an OK (agents post there from his account). Merging a migration and running it are separate steps; he runs it.
- **Merge gate** (`.github/merge-gate/`, dry-run): comments on each PR whether it is low risk. It decides from files, size, checks and the review marker, so don't argue with it or edit a PR just to pass it. Visual or copy changes need an `## Evidence` section in the PR body with screenshots or the preview link.
- **PR hand-off line:** whenever you open or update a PR, end your final message with the PR link, then, as the very last line and with nothing after it, exactly `Review PR #<PR number> against issue #<issue number> in portfolio` (no issue: `Review PR #<PR number> in portfolio`). André pastes that line into Claude to start the review, so keep the wording identical. One PR per issue.
- Prefer the lowest running cost: free tiers, no new paid services.
- UI copy in English and pt-BR; code, comments and commits in English.

## Skills
UI/UX work goes through `/impeccable` (the only design skill; run `/impeccable init` first if PRODUCT.md is missing). The shared palette in `design/tokens.json` outranks any skill suggestion. Migrations and queries follow `supabase` and `supabase-postgres-best-practices`; the repo rules on migrations still apply (never change production from chat). Skills live in `.claude/skills/`; this file keeps no list.

The Impeccable design hook is per container: in a new session run `.claude/skills/impeccable/scripts/impeccable hooks on`. It writes `.claude/settings.local.json` and `.impeccable/config.json`; never commit either. Known detector noise: `overused-font`, and `cramped-padding` on `contact-band`/`cs-cta` (the padding is on the inner wrapper).

A privacy plugin blocks Bash commands that read files containing the account email (`js/social.js`, `tests/redesign.test.mjs`, the READMEs). Use Read, Edit and Grep for those.

## Data rules
- Schema changes go in `supabase/migrations/` so they're reviewed and reversible; never change production from chat. André runs migrations himself in the SQL editor: make them idempotent, with rollback lines and a read-only check query.
- New tables get RLS and explicit policies in the same migration — the site's data is read with a publishable key, so RLS is the only access control.
- Client demos use fictional data only.

## Model and context
- Routine coding runs on Sonnet; search subagents on Haiku; audits, security and architecture on Opus. When a `[model-router]` note disagrees clearly with the current model, ask once per task type.
- Set depth with the effort setting, not with phrases in prompts.
- One session per task. When a task is committed, start fresh; keep handoff state in `docs/handoff.md` (done / next / decisions / open questions) rather than in the chat.
- After two failed fixes on the same problem, stop and write the handoff instead of trying a third time.
- Ask André before anything that fans out to 5+ subagents.

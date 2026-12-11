[🇧🇷 Português](README.md) | 🇺🇸 English

# 💼 Portfolio — André Scultori

**Showcase of my BI, automation and systems-integration projects, with its own admin panel to edit everything without an IDE or a manual redeploy.**

Static site (vanilla HTML/CSS/JS, no build step) published via Cloudflare Pages at **https://andrescultori.pages.dev/**, with content (projects, descriptions, images) served live from a Supabase database and editable through an admin panel authenticated with my own GitHub account.

## Structure

```
index.html              Home (hero, stack filter, project grid)
projeto.html             Project detail page (?slug=...)
contato.html              Contact form + channels
css/site.css               Styles
js/
  i18n.js                  PT/EN UI strings + language toggle
  main.js                  Home page logic
  project.js               Project detail page logic
  projects-data.js          Reads projects from Supabase, falls back to data/projects.json
  supabase-config.js         Supabase project URL and publishable key
  contact.js                Contact form submission
  social.js                 Social links (one place to edit)
data/projects.json         Static snapshot of the projects — only used as a fallback if Supabase is unreachable
supabase/schema.sql         Reference of the schema deployed on Supabase (tables, RLS, Storage, Auth Hook)
img/
  profile/                  Profile photo (andre.jpg)
  projects/<slug>/           Real screenshots, where they exist
```

## Editing projects

### Through the hub (normal way)

Projects and site settings (photo, links, texts, metrics) are edited in the private hub (`andrescultori/hub`): open `/hub` (or the "Hub" link in the footer), sign in with the authorized account and use the **Portfolio** area: create, edit and delete projects, upload images, order the 4 home slots, and **Site settings**. Edits are saved to Supabase at once, but the prerendered HTML only reflects them after the next deploy: use **Publish preview** / **Publish to production** in that same area.

### Editing `data/projects.json` by hand (fallback / emergency mode)

This file is only read when the site can't reach Supabase. Editing it manually **does not update the live site while Supabase is up** — Supabase remains the actual source of truth. It's only useful as a safety net, or to rebuild the data from scratch if ever needed.

## Build and deploy

Cloudflare Pages builds the site on every push with `npm run build` (`scripts/build.mjs`, build command/output directory set in the Cloudflare Pages dashboard: `npm run build` / `dist`), which generates a **prerendered** version in `dist/` — real HTML (home, each project page, sitemap, robots.txt) that doesn't depend on JavaScript running in the browser. This exists so crawlers, link previews (LinkedIn, etc.) and recruiting ATS systems see the real content, since the interactive UI (stack filter, PT/EN toggle) stays fully client-side and unchanged.

- **Build-time data source**: tries Supabase first (same table and filter the site uses at runtime); on failure (network, HTTP error, invalid JSON, 10s timeout) or an empty result, it falls back to `data/projects.json`. Drafts (`draft: true`) are always discarded, even if Supabase returns one.
- The same applies to the "Site" tab's settings (`portfolio_site_settings`): if Supabase doesn't respond, the build uses the defaults already baked into the code (there's no separate JSON fallback for this one).
- **`PRERENDER_SOURCE=json`**: forces the build to skip Supabase and use only `data/projects.json` — useful for tests and fully offline/deterministic builds.
- **`PREVIEW_HOME=1`**: local use only — makes the build render the real home page (`renderHomePage()`) instead of the "Under construction" placeholder, even with `HOME_UNDER_CONSTRUCTION = true` in `scripts/build.mjs`. Never set this in Cloudflare Pages: production always gets the placeholder until that flag is flipped back to `false` for good.
- **`SUPABASE_URL` / `SUPABASE_ANON_KEY`**: override the values read from `js/supabase-config.js`, if you need to point at a different project (e.g. CI).
- The static HTML only reflects Supabase as of build time — an edit made in the hub won't show up in the prerendered HTML until the next deploy. The *dynamic* content (what a visitor sees once JS loads) stays live as it does today.
- To rebuild after editing, use **Publish preview** / **Publish to production** in the hub's Portfolio area (it calls the `publish-site` Edge Function, which triggers a Cloudflare Pages Deploy Hook).

Local commands: `npm run build` (generates `dist/`) and `npm test` (build tests, no network).

## Backend (Supabase)

Content lives in a Supabase project shared with other apps of mine, with every table and function prefixed with `portfolio_` so nothing collides. Full details — schema, RLS policies, the image storage bucket and the Auth Hook that restricts sign-in to my own GitHub account — are documented in [`supabase/schema.sql`](supabase/schema.sql).

## Pending setup

- `img/profile/andre.jpg` — your photo (shows at the top of the home page). The space stays empty without this file.
- `js/social.js` — fill in `SOCIAL_LINKS.linkedin`, `SOCIAL_LINKS.instagram` and, optionally, `SOCIAL_LINKS.resume` (resume PDF).
- `js/contact.js` — fill in `WEBHOOK_URL` with your Make.com or n8n scenario URL to receive contact form messages.

## Tech stack

| Layer | Technology |
|---|---|
| UI | Plain HTML, CSS, JavaScript (no framework, no build step) |
| Hosting | Cloudflare Pages |
| Data + Auth + Storage | Supabase (Postgres, Auth, Storage) |
| Admin | Private hub (`andrescultori/hub`): GitHub OAuth via Supabase Auth |

---

*License: all rights reserved — see [LICENSE](LICENSE).*

Built by [André Scultori](https://github.com/andrescultori) · © 2026 · [GitHub](https://github.com/andrescultori/portfolio)

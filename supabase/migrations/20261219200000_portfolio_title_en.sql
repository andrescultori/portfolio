-- Bilingual project titles, and the body shop project's slug.
--
-- Not applied automatically: André reviews and runs this himself (SQL
-- editor or `supabase db push`). Idempotent: safe to run more than once.
-- Mirrors data/projects.json (the build's offline fallback).
--
-- 1. portfolio_projects.title_en (nullable). `title` stays the Portuguese
--    title and remains required; EN pages use title_en when it is set and
--    fall back to `title` otherwise (scripts/lib/project-title.mjs). The
--    table's existing RLS policies cover the new column; no policy change.
--    Rollback: alter table public.portfolio_projects drop column title_en;
-- 2. English titles approved by André (2026-12-19). Only filled where
--    title_en is still empty, so titles edited later in the hub are kept.
--    Matched by slug; a slug that doesn't exist simply updates nothing.
-- 3. Slug orcamentos-felipe-blaya -> sistema-de-orcamentos (the client is
--    now named "Blaya Funilaria", not a person). Old URLs 301 to the new
--    page via RENAMED_SLUGS in scripts/lib/redirects.mjs. Skipped if a row
--    with the new slug already exists.
--    Rollback: update public.portfolio_projects set slug = 'orcamentos-felipe-blaya' where slug = 'sistema-de-orcamentos';

-- 1. Column ------------------------------------------------------------

alter table public.portfolio_projects add column if not exists title_en text;

comment on column public.portfolio_projects.title_en is
  'English title. Optional: EN pages fall back to title (Portuguese) when empty.';

-- 3. Slug (before the titles, so step 2 can match the new slug) ---------

update public.portfolio_projects set slug = 'sistema-de-orcamentos'
  where slug = 'orcamentos-felipe-blaya'
    and not exists (select 1 from public.portfolio_projects where slug = 'sistema-de-orcamentos');

-- 2. English titles ----------------------------------------------------

update public.portfolio_projects as p set title_en = v.title_en
from (values
  ('lgnd-checklist', 'Legendários — Gear Checklist'),
  ('dashboard-financeiro', 'Financial Dashboard'),
  ('processo-seletivo', 'End-to-End Admissions Automation'),
  ('strava-dashboard', 'Sports Dashboard | Strava'),
  ('brasileirao-tracker', 'Brasileirão Série A Stats Tracker'),
  ('teste-vocacional', 'Interactive Career Test'),
  ('mapa-mundial-perseguicao', 'World Persecution Map — Open Doors'),
  ('timoteo-app', 'Timóteo App — Interactive Bible Study'),
  ('apuracao-eleicoes', 'Election 2026 — Live Results'),
  ('portal-aluno', 'Student Portal — UniMissional'),
  ('onica-perfumaria', 'Ônica Perfumaria — Scent Profile Form'),
  ('sistema-de-orcamentos', 'Quote System — Blaya Funilaria')
) as v(slug, title_en)
where p.slug = v.slug
  and (p.title_en is null or btrim(p.title_en) = '');

-- Check (read-only): every project, its EN title and whether it falls back.
-- select slug, title, title_en, coalesce(nullif(btrim(title_en), ''), title) as shown_on_en
--   from public.portfolio_projects order by sort_order;

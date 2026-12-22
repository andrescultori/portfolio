-- Two more project categories: 'websites' and 'business-systems' (issue #92).
--
-- Not applied automatically: André reviews and runs this himself (SQL
-- editor or `supabase db push`), before the hub saves the new values.
-- Idempotent: safe to run more than once. No row is updated here; projects
-- are moved to the new categories in the hub.
--
-- Rollback (rows first, or the old constraint will not apply):
--   update public.portfolio_projects set category = 'apps'
--     where category in ('websites', 'business-systems');
--   alter table public.portfolio_projects
--     drop constraint if exists portfolio_projects_category_check;
--   alter table public.portfolio_projects
--     add constraint portfolio_projects_category_check
--     check (category = any (array['data-bi', 'automation', 'apps']));
--   comment on column public.portfolio_projects.category is
--     'Project category for the home page filter and the card/page badge: data-bi, automation, or apps. Defaults to apps.';

alter table public.portfolio_projects
  drop constraint if exists portfolio_projects_category_check;
alter table public.portfolio_projects
  add constraint portfolio_projects_category_check
  check (category = any (array['data-bi', 'automation', 'websites', 'business-systems', 'apps']));

comment on column public.portfolio_projects.category is
  'Project category for the /work/ filter and the card/page badge: data-bi, automation, websites, business-systems, or apps. Defaults to apps.';

-- Check (read-only): the constraint lists five values; counts per category.
-- select pg_get_constraintdef(oid) from pg_constraint
--   where conname = 'portfolio_projects_category_check';
-- select category, count(*) from public.portfolio_projects group by category order by category;

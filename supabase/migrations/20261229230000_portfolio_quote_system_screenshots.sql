-- Content only: adds sample-data screenshots to the "Quote System" project and says so
-- in its note. Apply after the images are deployed, then publish from the hub.
-- Safe to re-run (only fills an entry that still has no screenshots).
--
-- Rollback:
--   update public.portfolio_projects set card_image = '', screenshots = '[]'::jsonb,
--     note = '{"pt": "Sistema real em uso na Blaya Funilaria — sem link de demonstração pública.", "en": "Real system in use at Blaya Funilaria — no public demo link."}'::jsonb
--   where slug = 'sistema-de-orcamentos';
--
-- Check (read-only):
--   select slug, card_image, jsonb_array_length(screenshots) as shots, note
--   from public.portfolio_projects where slug = 'sistema-de-orcamentos';

update public.portfolio_projects
set card_image = 'img/projects/sistema-de-orcamentos/01-lista.png',
    screenshots = '["img/projects/sistema-de-orcamentos/01-lista.png", "img/projects/sistema-de-orcamentos/02-orcamento.png", "img/projects/sistema-de-orcamentos/03-novo-orcamento.png", "img/projects/sistema-de-orcamentos/04-celular.png", "img/projects/sistema-de-orcamentos/05-pdf.png"]'::jsonb,
    note = '{"pt": "Sistema real em uso na Blaya Funilaria — sem link de demonstração pública. As imagens usam dados fictícios: clientes, veículos, orçamentos e contatos da oficina são inventados.", "en": "Real system in use at Blaya Funilaria — no public demo link. The screenshots use sample data: clients, vehicles, quotes and the shop''s contact details are made up."}'::jsonb
where slug = 'sistema-de-orcamentos' and screenshots = '[]'::jsonb;

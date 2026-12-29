-- Content only: adds the "Financial Dashboard in Power BI" project as a DRAFT, so
-- nothing goes public until André unticks Draft in the hub and publishes.
-- Run it in the SQL editor. Safe to re-run (an existing slug is left alone).
--
-- Rollback:
--   delete from public.portfolio_projects where slug = 'dashboard-financeiro-powerbi';
--
-- Check (read-only):
--   select slug, draft, sort_order, jsonb_array_length(screenshots) as shots
--   from public.portfolio_projects where slug = 'dashboard-financeiro-powerbi';

insert into public.portfolio_projects
  (slug, title, title_en, category, card_image, screenshots, description, stack, links, note, case_study, commercial, featured, sort_order, draft)
select
  'dashboard-financeiro-powerbi', 'Dashboard Financeiro em Power BI', 'Financial Dashboard in Power BI', 'data-bi',
  'img/projects/dashboard-financeiro-powerbi/01-fluxo-anual.png',
  '["img/projects/dashboard-financeiro-powerbi/01-fluxo-anual.png", "img/projects/dashboard-financeiro-powerbi/02-fluxo-mensal.png", "img/projects/dashboard-financeiro-powerbi/03-detalhe.png"]'::jsonb,
  '{"pt": "A UniMissional tinha extratos bancários e um relatório de contas a pagar, mas nenhuma visão financeira completa. Reuni os dados e criei um relatório em Power BI que se atualiza toda semana e é enviado automaticamente à diretoria e ao presidente.", "en": "UniMissional had bank statements and an accounts payable report, but no full financial picture. I brought the data together and built a Power BI report that updates every week and is sent automatically to the directors and the president."}'::jsonb,
  '["Power BI", "Power Query", "DAX", "Nibo", "SharePoint", "Power BI Service"]'::jsonb,
  '{}'::jsonb,
  '{"pt": "As imagens usam dados fictícios. Os nomes, os valores e o nome da escola que aparecem nelas são inventados.", "en": "The screenshots use sample data. All names, amounts and the school name shown in them are made up."}'::jsonb,
  '{"problem": {"pt": "Só existiam relatórios das contas bancárias e um relatório diário de contas a pagar. Não havia uma visão completa de receitas, despesas e saldo.", "en": "The only reports were bank account statements and a daily accounts payable report. There was no complete view of income, expenses and balance."}, "approach": {"pt": "Reuni todos os dados financeiros e montei um fluxo: a exportação do Nibo é salva em uma pasta no SharePoint, o Power Query combina os arquivos e relaciona os pagamentos aos alunos, e medidas em DAX calculam fluxo de caixa, saldo, categorias e médias por aluno.", "en": "I gathered all the financial data and set up a pipeline: the Nibo export is saved to a SharePoint folder, Power Query combines the files and matches payments to students, and DAX measures calculate cash flow, balance, categories and per-student averages."}, "insights": {"pt": "Mostra o fluxo de caixa mensal e anual, as principais receitas e despesas por categoria e os valores por aluno.", "en": "It shows monthly and annual cash flow, the main sources of income and expense by category, and figures per student."}, "impact": {"pt": "O relatório se atualiza toda semana e o Power BI Service o envia à diretoria e ao presidente sem trabalho manual. Depois, o projeto virou um dashboard na web.", "en": "The report refreshes weekly and Power BI Service sends it to the directors and the president with no manual work. The project later became a web dashboard."}}'::jsonb,
  false, false,
  (select coalesce(max(sort_order), 0) + 1 from public.portfolio_projects),
  true
where not exists (select 1 from public.portfolio_projects where slug = 'dashboard-financeiro-powerbi');

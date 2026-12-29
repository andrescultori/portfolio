-- Content only: adds the "Academic Dashboard" project as a DRAFT, so nothing
-- goes public until André unticks Draft in the hub and publishes.
-- Run it in the SQL editor. Safe to re-run (an existing slug is left alone).
--
-- Rollback:
--   delete from public.portfolio_projects where slug = 'dashboard-academico';
--
-- Check (read-only):
--   select slug, draft, sort_order, jsonb_array_length(screenshots) as shots
--   from public.portfolio_projects where slug = 'dashboard-academico';

insert into public.portfolio_projects
  (slug, title, title_en, category, card_image, screenshots, description, stack, links, note, case_study, commercial, featured, sort_order, draft)
select
  'dashboard-academico', 'Dashboard Acadêmico em Power BI', 'Academic Dashboard in Power BI', 'data-bi',
  'img/projects/dashboard-academico/01-geral.png',
  '["img/projects/dashboard-academico/01-geral.png", "img/projects/dashboard-academico/02-academico.png", "img/projects/dashboard-academico/03-competencias.png", "img/projects/dashboard-academico/04-semestres.png", "img/projects/dashboard-academico/05-geral-detalhe.png"]'::jsonb,
  '{"pt": "A UniMissional não tinha histórico dos alunos, só dados soltos em papel. Criei o modelo de avaliação, digitalizei os registros, montei a base de dados e publiquei um painel em Power BI para a diretoria acompanhar a jornada de cada aluno.", "en": "UniMissional had no student history, only scattered paper records. I designed the evaluation model, digitized the records, built the dataset and published a Power BI dashboard where the directors can follow each student''s journey."}'::jsonb,
  '["Power BI", "Power Query", "DAX", "Excel", "SharePoint"]'::jsonb,
  '{}'::jsonb,
  '{"pt": "As imagens usam dados fictícios. Os nomes de alunos, as notas e o nome de escola que aparecem nelas são inventados.", "en": "The screenshots use sample data. The student names, grades and school name shown in them are made up."}'::jsonb,
  '{"problem": {"pt": "A UniMissional não tinha registros históricos dos alunos. Havia dados espalhados e algumas notas, tudo em papel, sem como gerar relatórios ou enxergar a jornada de cada um.", "en": "UniMissional had no historical student records. There was scattered data and some grades, all on paper, with no way to report on them or see each student''s journey."}, "approach": {"pt": "Criei o modelo de avaliação, reuni os registros em papel, passei tudo para o digital e montei a base completa. Com Power Query, os arquivos de cada semestre são combinados automaticamente. Criei as medidas em DAX e publiquei o relatório, com filtros, mapa por estado e detalhamento por aluno. A base fica em planilhas Excel no SharePoint: cadastro, atividades, competências, listas de chamada e avaliação 360.", "en": "I designed the evaluation model, gathered the paper records, digitized them and built the whole dataset. Power Query combines each semester''s files automatically. I wrote the DAX measures and published the report, with slicers, a map by state and student drill-through. The data lives in Excel files on SharePoint: student records, assignments, competencies, attendance sheets and a 360 review."}, "insights": {"pt": "Mostra o perfil dos alunos, a evolução das médias por semestre, os pontos fortes e fracos por competência e quem precisa de acompanhamento.", "en": "It shows the student profile, how averages change each semester, strengths and gaps by competency, and who needs follow-up."}, "impact": {"pt": "A diretoria tem um painel publicado com o histórico dos alunos e consegue acompanhar a jornada de cada um.", "en": "The directors have a published dashboard with the students'' history and can follow each one''s journey."}}'::jsonb,
  false, false,
  (select coalesce(max(sort_order), 0) + 1 from public.portfolio_projects),
  true
where not exists (select 1 from public.portfolio_projects where slug = 'dashboard-academico');

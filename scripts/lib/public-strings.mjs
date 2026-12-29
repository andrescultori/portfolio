/* Centralized bilingual UI copy for the public site's new pages
   (home, /work/ index, project/case-study pages). Keeping every new
   string in one place makes PT review straightforward — see the PR
   description for the full list.

   Project content itself (titles, descriptions, case studies, services,
   process steps) stays in data/projects.json and data/*.json, already
   bilingual there. This file is only for fixed page chrome: nav labels,
   section eyebrows/headings not sourced from data, buttons, footer. */

export const CATEGORY_LABELS = {
  en: { "data-bi": "Data & BI", automation: "Automation", websites: "Websites & Portals", "business-systems": "Business Systems", apps: "Apps" },
  pt: { "data-bi": "Dados & BI", automation: "Automação", websites: "Sites e Portais", "business-systems": "Sistemas de Gestão", apps: "Apps" },
};

/* Display order of the categories, for the /work/ filter and the home links. */
export const CATEGORIES = Object.keys(CATEGORY_LABELS.en);

export function categoryLabel(lang, category) {
  const table = CATEGORY_LABELS[lang] || CATEGORY_LABELS.en;
  return table[category] || table.apps;
}

export const STRINGS = {
  en: {
    html_lang: "en",
    skip_link: "Skip to content",
    nav_services: "Services",
    nav_work: "Projects",
    nav_process: "Process",
    nav_about: "About",
    nav_book_call: "Book a call",
    nav_get_in_touch: "Get in touch",
    nav_contact_short: "Contact",
    nav_menu: "Menu",

    hero_eyebrow_default: "BI & AI · Automation · Remote from Brazil",
    hero_h1_plain: "Smart solutions to ",
    hero_h1_accent: "run your business.",
    hero_sub_default:
      "Fifteen years running operations in education. Today I use AI to build dashboards, automations and web apps for teams and organizations in Brazil and abroad.",
    hero_cta_primary: "See projects",
    hero_cta_secondary: "Get in touch",
    hero_note: "Open to full-time remote roles · selected freelance",

    worked_with: "Worked with",

    services_h2: "Three ways I can help your team work with better data.",
    timeline_prefix: "Typical timeline: ",

    work_h2: "Selected projects",
    work_all_link: "All projects",
    work_more_by_type: "More projects by type",
    view_project_link: "Project details",

    process_eyebrow: "How I work",
    process_h2: "Four steps, with something to look at after each one.",

    about_h2: "I start from the decision the data has to support, not from the tool.",
    about_h2_highlight: "data|tool",
    about_p:
      "I spent fifteen years managing programs, people and student data in education before moving into BI. That is why I care about definitions, data quality and handover as much as the dashboard itself.",
    about_experience_label: "Experience",
    about_experience_value: "Pedagogical Director, UniMissional · 15+ years leading teams, programs and operations",
    about_tools_label: "Tools",
    about_tools_value: "Power BI, Power Query, Excel, Google Sheets, Make.com, n8n, Apps Script, Supabase",
    about_location_label: "Based in",
    about_location_value: "Maringá, Brazil · UTC−3 · remote",
    about_education_label: "Education",
    about_education_value: "Postgraduate degree in Data Science",
    about_languages_label: "Languages",
    about_languages_value: "Portuguese (native), English (fluent), Spanish (fluent), German (B2)",

    apps_eyebrow: "Side projects",
    apps_h2: "Personal projects built to practice with real-world scenarios.",

    contact_h2: "Two ways to work together.",
    contact_hire_who: "For hiring teams",
    contact_hire_h3: "Hiring for a data or BI role?",
    contact_hire_p: "Remote, full-time. Power BI, automation, and 15+ years running operations.",
    contact_org_who: "For organizations",
    contact_org_h3: "Have a decision to make, or data to sort out?",
    contact_whatsapp: "WhatsApp",
    email_or: "Or write to",
    email_copy: "Copy",
    email_copied: "Copied",
    contact_whatsapp_text: "Hi André, I saw your portfolio.",
    contact_p: "Tell me what you are trying to decide or stop doing by hand.",
    contact_book: "Book a 30-minute call",
    contact_email: "Email me",
    contact_cv: "Download CV",
    contact_linkedin: "LinkedIn",

    footer_copyright: "© 2026 André Scultori · Maringá, Brazil",
    footer_github: "GitHub",
    footer_linkedin: "LinkedIn",
    footer_hub: "Hub",
    footer_credit: "Developed by",
    footer_source: "Source code",

    work_index_h1: "Projects",
    work_index_sub: "Dashboards, automations and the apps around them.",
    filter_all: "All",
    filter_label: "Filter by category",
    lang_notice_text: "This page is in English because of your browser's language.",
    lang_notice_switch: "Ler em português",
    lang_notice_close: "Close",

    cs_eyebrow: "Project",
    cs_meta_tools: "Tools",
    cs_section_context: "Context and problem",
    cs_section_approach: "Approach",
    cs_section_insights: "What the data showed",
    cs_section_results: "Results",
    cs_step_before: "Before",
    cs_step_did: "What I did",
    cs_step_today: "Today",
    cs_gallery: "Screenshots",
    cs_back: "← All projects",
    cs_cta_h2: "Hiring, or have a similar problem?",
    cs_cta_next: "Next project →",
    cs_metric_measured: "measured",
    cs_metric_estimated: "estimated",
    cs_demo_caption: "Demo with fictional data.",

    fallback_screenshots: "Screenshots",
    fallback_stack: "Stack",
    fallback_links: "Links",
    link_live: "View live",
    series_previous: "Earlier step:",
    series_next: "Next step:",
    link_github: "View on GitHub",
    badge_commercial: "Commercial product",

    nf_title: "Page not found",
    nf_formula_fn: "PAGE",
    nf_h1: "This link points to a page that isn't here.",
    nf_lede: "In a spreadsheet, #REF! means a formula points to a cell that no longer exists. Same here: the page was moved, deleted, or never existed.",
    nf_fix_label: "Suggested fixes",
    nf_cta_work: "See projects",
    nf_cta_home: "Back to home",
    nf_report: "Tell me which link broke",
    nf_report_subject: "Broken link:",
  },
  pt: {
    html_lang: "pt-BR",
    skip_link: "Pular para o conteúdo",
    nav_services: "Serviços",
    nav_work: "Projetos",
    nav_process: "Processo",
    nav_about: "Sobre",
    nav_book_call: "Agendar conversa",
    nav_get_in_touch: "Fale comigo",
    nav_contact_short: "Contato",
    nav_menu: "Menu",

    hero_eyebrow_default: "BI & IA · Automação · Remoto, Brasil e exterior",
    hero_h1_plain: "Soluções inteligentes para ",
    hero_h1_accent: "gerir seu negócio.",
    hero_sub_default:
      "Quinze anos gerindo operações na área de educação. Hoje uso IA para construir dashboards, automações e sistemas web para times e organizações no Brasil e no exterior.",
    hero_cta_primary: "Ver projetos",
    hero_cta_secondary: "Fale comigo",
    hero_note: "Aberto a vagas remotas CLT/PJ · freelas selecionados",

    worked_with: "Já trabalhei com",

    services_h2: "Três formas de ajudar seu time a trabalhar melhor com dados.",
    timeline_prefix: "Prazo típico: ",

    work_h2: "Projetos selecionados",
    work_all_link: "Todos os projetos",
    work_more_by_type: "Mais projetos por tipo",
    view_project_link: "Detalhes do projeto",

    process_eyebrow: "Como eu trabalho",
    process_h2: "Quatro etapas, com algo concreto para ver depois de cada uma.",

    about_h2: "Eu parto da decisão que os dados precisam sustentar, não da ferramenta.",
    about_h2_highlight: "dados|ferramenta",
    about_p:
      "Passei quinze anos gerindo programas, pessoas e dados de alunos na área de educação antes de migrar para BI. Por isso me importo tanto com definições, qualidade de dados e entrega quanto com o dashboard em si.",
    about_experience_label: "Experiência",
    about_experience_value: "Diretor Pedagógico, UniMissional · mais de 15 anos liderando equipes, programas e operações",
    about_tools_label: "Ferramentas",
    about_tools_value: "Power BI, Power Query, Excel, Google Sheets, Make.com, n8n, Apps Script, Supabase",
    about_location_label: "Localização",
    about_location_value: "Maringá, Brasil · UTC−3 · remoto",
    about_education_label: "Formação",
    about_education_value: "Pós-graduação em Data Science",
    about_languages_label: "Idiomas",
    about_languages_value: "Português (nativo), inglês (fluente), espanhol (fluente), alemão (B2)",

    apps_eyebrow: "Projetos pessoais",
    apps_h2: "Projetos pessoais construídos para praticar com cenários reais.",

    contact_h2: "Duas formas de trabalharmos juntos.",
    contact_hire_who: "Para quem está contratando",
    contact_hire_h3: "Contratando para uma vaga de dados ou BI?",
    contact_hire_p: "Remoto, CLT ou PJ. Power BI, automação e mais de 15 anos à frente de operações.",
    contact_org_who: "Para organizações",
    contact_org_h3: "Tem uma decisão a tomar ou dados para organizar?",
    contact_whatsapp: "Chamar no WhatsApp",
    email_or: "Ou escreva para",
    email_copy: "Copiar",
    email_copied: "Copiado",
    contact_whatsapp_text: "Olá, André! Vi seu portfólio.",
    contact_p: "Me conte o que você está tentando decidir ou parar de fazer manualmente.",
    contact_book: "Agendar uma conversa de 30 minutos",
    contact_email: "Enviar e-mail",
    contact_cv: "Baixar currículo",
    contact_linkedin: "LinkedIn",

    footer_copyright: "© 2026 André Scultori · Maringá, Brasil",
    footer_github: "GitHub",
    footer_linkedin: "LinkedIn",
    footer_hub: "Hub",
    footer_credit: "Desenvolvido por",
    footer_source: "Código-fonte",

    work_index_h1: "Projetos",
    work_index_sub: "Dashboards, automações e os apps ao redor deles.",
    filter_all: "Todas",
    filter_label: "Filtrar por categoria",
    lang_notice_text: "Abrimos a versão em português por causa do idioma do seu navegador.",
    lang_notice_switch: "Read in English",
    lang_notice_close: "Fechar",

    cs_eyebrow: "Projeto",
    cs_meta_tools: "Ferramentas",
    cs_section_context: "Contexto e problema",
    cs_section_approach: "Abordagem",
    cs_section_insights: "O que os dados mostraram",
    cs_section_results: "Resultados",
    cs_step_before: "Antes",
    cs_step_did: "O que fiz",
    cs_step_today: "Hoje",
    cs_gallery: "Capturas de tela",
    cs_back: "← Todos os projetos",
    cs_cta_h2: "Contratando, ou com um problema parecido?",
    cs_cta_next: "Próximo projeto →",
    cs_metric_measured: "medido",
    cs_metric_estimated: "estimado",
    cs_demo_caption: "Demonstração com dados fictícios.",

    fallback_screenshots: "Capturas de tela",
    fallback_stack: "Stack",
    fallback_links: "Links",
    link_live: "Ver ao vivo",
    series_previous: "Etapa anterior:",
    series_next: "Próxima etapa:",
    link_github: "Ver no GitHub",
    badge_commercial: "Produto comercial",

    nf_title: "Página não encontrada",
    nf_formula_fn: "PÁGINA",
    nf_h1: "Este link aponta para uma página que não está aqui.",
    nf_lede: "Numa planilha, #REF! quer dizer que a fórmula aponta para uma célula que não existe mais. Aqui é igual: a página foi movida, apagada ou nunca existiu.",
    nf_fix_label: "Correções sugeridas",
    nf_cta_work: "Ver projetos",
    nf_cta_home: "Voltar ao início",
    nf_report: "Me avise qual link quebrou",
    nf_report_subject: "Link quebrado:",
  },
};

export function t(lang, key) {
  const table = STRINGS[lang] || STRINGS.en;
  return table[key] != null ? table[key] : STRINGS.en[key] || key;
}

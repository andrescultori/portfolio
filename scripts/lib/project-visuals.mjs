import { escapeHtml } from "./html.mjs";
import { assetSrc } from "./public-urls.mjs";

/* Decorative, aria-hidden visuals for the home page's "Selected projects"
   rows (and the hero, which reuses biMockVisualHtml for its own generic
   dashboard graphic). Picking order: a real image (cardImage/screenshots[0])
   always wins; otherwise a small per-slug hand-drawn mock; otherwise a
   neutral dashed placeholder. Every mock is pure CSS/divs — no invented
   numbers in any visible text, only decorative sizing. Bars animate via
   [data-grow] once visible (see js/motion.js + README's Motion section). */

const BI_MOCK_CAPTION = { en: "Demo data", pt: "Dados fictícios" };
/* KPI names instead of masked "R$ •••" values: masked numbers read as a
   loading skeleton, and real figures would be invented. */
const BI_MOCK_KPIS = { en: ["Revenue", "Expenses", "Balance"], pt: ["Receitas", "Despesas", "Saldo"] };
/* Fictional round figures (the visual is captioned as demo data). */
const BI_MOCK_VALUES = ["184k", "126k", "58k"];

export function biMockVisualHtml(lang) {
  const s = BI_MOCK_CAPTION[lang] || BI_MOCK_CAPTION.en;
  const kpis = BI_MOCK_KPIS[lang] || BI_MOCK_KPIS.en;
  const barHeights = [40, 64, 52, 88, 72, 104, 84, 124];
  const bars = barHeights
    .map((h, i) => {
      const accent = i === 5 || i === 7 ? " accent" : "";
      return `<div class="dash-bar${accent}" data-grow style="height:${h}px"></div>`;
    })
    .join("");
  return `<div class="project-visual bi-mock" aria-hidden="true">
      <div class="dash">
        <div class="dash-tiles">
          <div class="dash-tile"><span class="dash-tile-label">${escapeHtml(kpis[0])}</span><span class="dash-tile-value">${BI_MOCK_VALUES[0]}</span></div>
          <div class="dash-tile"><span class="dash-tile-label">${escapeHtml(kpis[1])}</span><span class="dash-tile-value">${BI_MOCK_VALUES[1]}</span></div>
          <div class="dash-tile"><span class="dash-tile-label">${escapeHtml(kpis[2])}</span><span class="dash-tile-value accent">${BI_MOCK_VALUES[2]}</span></div>
        </div>
        <div class="dash-chart">
          <div class="dash-bars" data-grow-stagger="60">${bars}</div>
        </div>
      </div>
      <p class="dash-caption">${escapeHtml(s)}</p>
    </div>`;
}

const FLOW_STEPS = {
  en: ["Form", "Make.com", "CRM + WhatsApp", "Contract PDF"],
  pt: ["Formulário", "Make.com", "CRM + WhatsApp", "PDF do contrato"],
};
const FLOW_STATS = {
  en: ["16 scenarios", "10+ tools", "~80% fewer operations"],
  pt: ["16 cenários", "10+ ferramentas", "~80% menos operações"],
};

function flowVisualHtml(lang) {
  const steps = FLOW_STEPS[lang] || FLOW_STEPS.en;
  const stats = FLOW_STATS[lang] || FLOW_STATS.en;
  const stepsHtml = steps
    .map((step, i) => {
      const arrow = i < steps.length - 1 ? '<span class="cs-pipeline-arrow" aria-hidden="true">→</span>' : "";
      return `<div class="cs-pipeline-step"><span class="k">${String(i + 1).padStart(2, "0")}</span>${escapeHtml(step)}</div>${arrow}`;
    })
    .join("");
  const statsHtml = stats.map((stat) => `<span class="flow-stat">${escapeHtml(stat)}</span>`).join("");
  return `<div class="project-visual flow-visual" aria-hidden="true">
      <div class="cs-pipeline">${stepsHtml}</div>
      <div class="flow-stats">${statsHtml}</div>
    </div>`;
}

function placeholderVisualHtml() {
  return `<div class="project-visual placeholder-visual" aria-hidden="true"></div>`;
}

/* Before / now: the change each project made, taken from its own
   description. Used where no screenshot exists, in place of grey skeletons
   that read as "loading". */
const OUTCOMES = {
  "sistema-de-orcamentos": {
    en: { before: "Quotes written by hand and sent over WhatsApp, with no record to follow up on.", now: "Every quote in a database: searchable, status tracked, emailed as a PDF with a copy in Drive." },
    pt: { before: "Orçamentos feitos à mão e enviados pelo WhatsApp, sem registro para acompanhar.", now: "Cada orçamento em um banco de dados: consultável, com status acompanhado e PDF por e-mail com cópia no Drive." },
  },
  "agape-multimidia": {
    en: { before: "An outdated WordPress site that was hard to edit.", now: "New landing pages for each service, a redesigned identity, and lower running costs." },
    pt: { before: "Um site em WordPress desatualizado e difícil de editar.", now: "Landing pages novas para cada serviço, identidade redesenhada e custos menores." },
  },
};
const OUTCOME_LABELS = { en: ["Before", "Now"], pt: ["Antes", "Agora"] };

function outcomeVisualHtml(lang, slug) {
  const o = OUTCOMES[slug][lang] || OUTCOMES[slug].en;
  const [b, n] = OUTCOME_LABELS[lang] || OUTCOME_LABELS.en;
  return `<div class="project-visual outcome-visual" aria-hidden="true">
      <div class="outcome-step"><span class="outcome-k">${escapeHtml(b)}</span><p>${escapeHtml(o.before)}</p></div>
      <div class="outcome-step is-now"><span class="outcome-k">${escapeHtml(n)}</span><p>${escapeHtml(o.now)}</p></div>
    </div>`;
}

const SLUG_VISUALS = {
  "processo-seletivo": flowVisualHtml,
  "dashboard-financeiro": (lang) => biMockVisualHtml(lang),
  "sistema-de-orcamentos": (lang) => outcomeVisualHtml(lang, "sistema-de-orcamentos"),
  "agape-multimidia": (lang) => outcomeVisualHtml(lang, "agape-multimidia"),
};

/* True when a project has its own authored visual (used by project pages
   that have no screenshots, so the page shows at least what its card does). */
export function hasAuthoredVisual(project) {
  return !!(project && SLUG_VISUALS[project.slug]);
}

/* Main entry point used by render-home.mjs for each featured project row. */
export function getProjectVisualHtml(lang, project) {
  const image = (project && (project.cardImage || (project.screenshots && project.screenshots[0]))) || "";
  if (image) {
    return `<div class="project-visual project-visual-image" aria-hidden="true"><img src="${escapeHtml(assetSrc(image))}" alt="" loading="lazy"></div>`;
  }
  const builder = project && SLUG_VISUALS[project.slug];
  return builder ? builder(lang) : placeholderVisualHtml();
}

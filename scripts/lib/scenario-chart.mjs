import { escapeHtml } from "./html.mjs";

/* The admissions automation, scenario by scenario, redrawn from the chart in
   the andrescultori/automacao-processoseletivo README. Drawn in HTML so it
   reads on a phone and follows the page language. The entry counts 16
   scenarios: the 3 small follow-ups are left out on purpose, and the note
   under the chart says so. */
const SCENARIOS = [
  { en: ["Interest form", "Kommo, email, Google Sheets"], pt: ["Formulário de interesse", "Kommo, e-mail, Google Sheets"] },
  { en: ["Financial proposal", "Excel, ClickUp, PDF, email"], pt: ["Proposta financeira", "Excel, ClickUp, PDF, e-mail"] },
  { en: ["Application form", "Excel, Google Sheets, PDF, email"], pt: ["Formulário de inscrição", "Excel, Google Sheets, PDF, e-mail"] },
  { en: ["Personal form", "Excel, Google Sheets, PDF, email"], pt: ["Formulário pessoal", "Excel, Google Sheets, PDF, e-mail"] },
  { en: ["Pastoral reference form", "Excel, Google Sheets, PDF, email"], pt: ["Formulário pastoral", "Excel, Google Sheets, PDF, e-mail"] },
  { en: ["Interview scheduling", "Email to the mentor"], pt: ["Agendamento de entrevista", "E-mail ao mentor"] },
  { en: ["Interview assessment", "ClickUp, Kommo, PDF"], pt: ["Parecer da entrevista", "ClickUp, Kommo, PDF"] },
  { en: ["Document submission", "OneDrive, ClickUp"], pt: ["Envio de documentos", "OneDrive, ClickUp"] },
  { en: ["Student ID and statement", "Excel, Google Sheets, PDF"], pt: ["Registro do RA e declaração", "Excel, Google Sheets, PDF"] },
  { en: ["Contract issuing", "PDF, OneDrive, email"], pt: ["Emissão de contrato", "PDF, OneDrive, e-mail"] },
  { en: ["Payment confirmed", "Excel, ClickUp"], pt: ["Pagamento confirmado", "Excel, ClickUp"] },
  { en: ["Check-in", "Excel, ClickUp"], pt: ["Check-in", "Excel, ClickUp"] },
  { en: ["Candidate withdrawal", "ClickUp, Excel"], pt: ["Desistência do candidato", "ClickUp, Excel"] },
];

const COPY = {
  en: {
    title: "The main scenarios, in order",
    note: "13 of the 16 scenarios. The other 3 are small follow-ups, such as updating a task after a reply.",
  },
  pt: {
    title: "Os cenários principais, em ordem",
    note: "13 dos 16 cenários. Os outros 3 são pequenos acompanhamentos, como atualizar uma tarefa depois de uma resposta.",
  },
};

const CHARTS = { "processo-seletivo": SCENARIOS };

export function scenarioChartHtml(lang, slug) {
  const steps = CHARTS[slug];
  if (!steps) return "";
  const copy = COPY[lang] || COPY.en;
  const items = steps
    .map((step) => {
      const [name, tools] = step[lang] || step.en;
      return `<li><span class="scenario-name">${escapeHtml(name)}</span><span class="scenario-tools">${escapeHtml(tools)}</span></li>`;
    })
    .join("\n        ");
  return `<figure class="scenario-chart">
      <figcaption>${escapeHtml(copy.title)}</figcaption>
      <ol>
        ${items}
      </ol>
      <p class="scenario-note">${escapeHtml(copy.note)}</p>
    </figure>`;
}

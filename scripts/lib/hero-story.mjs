import { escapeHtml, safeJsonLd } from "./html.mjs";

/* Home hero "data story": loose, messy spreadsheet entries that — as the
   visitor scrolls — snap into a clean table and then become a dashboard.

   Everything here is fictional demo data, labelled as such on the page.

   This module renders the *final* state (the dashboard) as plain HTML, so
   no-JS visitors, crawlers and prefers-reduced-motion users get a correct,
   readable page. js/story.js reads the JSON block rendered below and, only
   when motion is allowed, builds the scroll-driven animation on top of that
   markup — see README.md's "Motion" section. */

/* Fictional clients. `messy` is how the same record looks before cleaning:
   [client, date, amount, status] typed four different ways. */
export const STORY_ROWS = [
  { client: "Padaria Aurora", date: "03/11/2026", amount: 1250, open: false, messy: ["padaria aurora ", "3/11", "1250", "ok"] },
  { client: "Clínica Vita", date: "07/11/2026", amount: 3480, open: false, messy: ["CLINICA VITA", "07-11-26", "R$3480,00", "pago"] },
  { client: "Oficina Prado", date: "12/11/2026", amount: 890.5, open: true, messy: ["oficina  prado", "12 nov", "890,5", "?? "] },
  { client: "Mercado Lume", date: "15/11/2026", amount: 2210, open: false, messy: ["mercado lume ltda?", "15.11.2026", "duas mil e duzentas", "pg"] },
  { client: "Ateliê Ká", date: "19/11/2026", amount: 640, open: true, messy: ["atelie ka", "19/11", "640 reais", "PENDENTE"] },
  { client: "Escola Brisa", date: "22/11/2026", amount: 5200, open: false, messy: ["esc. brisa", "novembro 22", "5.2k", "pago!"] },
  { client: "Café Nativo", date: "27/11/2026", amount: 780, open: false, messy: ["cafe nativo", "27/11/26", "780", "ok ok"] },
  { client: "Studio Mira", date: "30/11/2026", amount: 1530, open: true, messy: ["studio mira", "30 NOV", "1530,00", "falta"] },
];

const JUNK = ["#REF!", "#N/D", "Planilha_final_v7_NOVO.xlsx", "total?", "cópia de cópia (2)", "???"];

const COPY = {
  en: {
    label: "What happens to loose data",
    demo: "Demo data",
    skip: "Skip to projects ↓",
    staticCap: ["From loose data to a decision", "Entries typed four different ways (“1250”, “R$3480,00”, “duas mil e duzentas”) cleaned into one table and turned into this dashboard."],
    stages: [
      ["Collect", "Spreadsheets, notes and messages: everyone writes things down differently. Dates, amounts and names don't match."],
      ["Organize", "Every field follows one standard and each record lands in its place, with the right type, ready to sum and filter. Errors and duplicate files go."],
      ["Decide", "The same numbers become a dashboard that answers: what came in, what is left, who owes."],
    ],
    th: ["Client", "Date", "Amount", "Status"],
    paid: "Paid",
    open: "Open",
    kpis: ["Received", "Outstanding", "Average ticket"],
    chart: "Amount per client (November)",
    legend: ["Paid", "Open"],
    summary: (t) => `Demo dashboard result: ${t.paid} received, ${t.open} outstanding, average ticket ${t.average}, across ${t.count} fictional clients.`,
  },
  pt: {
    label: "O que acontece com dados soltos",
    demo: "Dados fictícios",
    skip: "Ir para os projetos ↓",
    staticCap: ["De dados soltos a uma decisão", "Registros digitados de quatro jeitos (“1250”, “R$3480,00”, “duas mil e duzentas”) organizados em uma tabela e transformados neste painel."],
    stages: [
      ["Coletar", "Planilhas, notas e mensagens: cada pessoa anota de um jeito. Datas, valores e nomes não combinam."],
      ["Organizar", "Cada campo passa por um padrão único e cada registro vai para o seu lugar, com tipo certo, pronto para somar e filtrar. Erros e arquivos duplicados saem."],
      ["Decidir", "Os mesmos números viram um painel que responde: quanto entrou, quanto falta e quem deve."],
    ],
    th: ["Cliente", "Data", "Valor", "Status"],
    paid: "Pago",
    open: "Pendente",
    kpis: ["Recebido", "Em aberto", "Ticket médio"],
    chart: "Valor por cliente (novembro)",
    legend: ["Pago", "Pendente"],
    summary: (t) => `Resultado do painel de demonstração: ${t.paid} recebidos, ${t.open} em aberto, ticket médio de ${t.average}, entre ${t.count} clientes fictícios.`,
  },
};

/* The amounts are BRL on both language versions; the separators follow the
   page language so "R$ 12.920,00" is not misread as 12.92 on the EN page. */
export function formatBrl(n, lang = "pt") {
  return new Intl.NumberFormat(lang === "en" ? "en-US" : "pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

/* KPI figures are always derived from the same rows the chart draws, so the
   tiles and the bars can never disagree. */
export function storyTotals(rows = STORY_ROWS) {
  const paid = rows.filter((r) => !r.open).reduce((s, r) => s + r.amount, 0);
  const open = rows.filter((r) => r.open).reduce((s, r) => s + r.amount, 0);
  const average = rows.length ? (paid + open) / rows.length : 0;
  return { paid, open, average, max: Math.max(...rows.map((r) => r.amount)) };
}

/* The JSON that js/story.js reads. Strings only; no markup. */
export function storyPayload(lang) {
  const c = COPY[lang] || COPY.en;
  const totals = storyTotals();
  return {
    stages: c.stages,
    th: c.th,
    junk: JUNK,
    totals: { paid: totals.paid, open: totals.open, average: totals.average },
    rows: STORY_ROWS.map((r) => ({
      messy: r.messy,
      clean: [r.client, r.date, formatBrl(r.amount, lang), r.open ? c.open : c.paid],
      open: r.open,
    })),
  };
}

/* The two stacked pieces of the story. Copy (the hero text) is rendered by
   renderHomePage() and passed in; this returns the section's visual stage. */
export function heroStoryStageHtml(lang) {
  const c = COPY[lang] || COPY.en;
  const totals = storyTotals();
  const bars = STORY_ROWS.map((r) => {
    const pct = (r.amount / totals.max).toFixed(4);
    return `<div class="story-bar${r.open ? " is-open" : ""}">
              <div class="story-bar-track"><div class="story-bar-fill" style="--p:${pct}" data-pct="${pct}"></div></div>
              <div class="story-bar-lbl"><span class="lbl-full">${escapeHtml(r.client.split(" ")[0])}</span><span class="lbl-short" aria-hidden="true">${escapeHtml(r.client.split(" ")[0].slice(0, 3))}</span></div>
            </div>`;
  }).join("\n            ");
  return `<div class="wrap story-stage-inner">
      <div class="story-viz">
        <div class="story-label"><span>${escapeHtml(c.label)}</span><span>${escapeHtml(c.demo)}</span></div>
        <p class="sr-only">${escapeHtml(c.summary({
          paid: formatBrl(totals.paid, lang),
          open: formatBrl(totals.open, lang),
          average: formatBrl(totals.average, lang),
          count: STORY_ROWS.length,
        }))}</p>
        <div class="story-data" aria-hidden="true">
          <div class="story-dash">
            <div class="story-kpis">
              <div class="story-kpi"><span>${escapeHtml(c.kpis[0])}</span><b data-kpi="paid">${escapeHtml(formatBrl(totals.paid, lang))}</b></div>
              <div class="story-kpi is-open"><span>${escapeHtml(c.kpis[1])}</span><b data-kpi="open">${escapeHtml(formatBrl(totals.open, lang))}</b></div>
              <div class="story-kpi"><span>${escapeHtml(c.kpis[2])}</span><b data-kpi="average">${escapeHtml(formatBrl(totals.average, lang))}</b></div>
            </div>
            <div class="story-chart">
              <div class="story-chart-top">
                <span>${escapeHtml(c.chart)}</span>
                <span class="story-legend"><span><i></i>${escapeHtml(c.legend[0])}</span><span><i class="is-open"></i>${escapeHtml(c.legend[1])}</span></span>
              </div>
              <div class="story-bars">
            ${bars}
              </div>
            </div>
          </div>
        </div>
        <div class="story-rail" data-story-rail></div>
        <p class="story-cap" data-story-cap role="status"><strong>${escapeHtml(c.staticCap[0])}.</strong> ${escapeHtml(c.staticCap[1])}</p>
        <a class="story-skip" href="#work">${escapeHtml(c.skip)}</a>
      </div>
      <script type="application/json" data-story-json>${safeJsonLd(storyPayload(lang))}</script>
    </div>`;
}

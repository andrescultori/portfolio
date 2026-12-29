/* Projects that continue one another, oldest first. Each page links to the
   step before and after it, and only when both projects are published. The
   pairs live here because the hub has no field for them. */
export const PROJECT_SERIES = [
  ["dashboard-financeiro-powerbi", "dashboard-financeiro"],
  ["processo-seletivo", "sistema-de-admissao"],
];

export function seriesNeighbours(projects, slug, series = PROJECT_SERIES) {
  const chain = series.find((c) => c.includes(slug));
  if (!chain) return {};
  const at = chain.indexOf(slug);
  const bySlug = (s) => projects.find((p) => p.slug === s) || null;
  return { previous: bySlug(chain[at - 1]), next: bySlug(chain[at + 1]) };
}

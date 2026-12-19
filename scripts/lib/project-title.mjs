/* Projects carry one title per language: `title` is the Portuguese one
   (the original field, always required) and `titleEn` the optional English
   one (portfolio_projects.title_en). EN pages use titleEn when it is set and
   fall back to the PT title otherwise, so a project without a translation
   still renders. Applied once in build.mjs, before any renderer runs, so
   every place that prints project.title (cards, /work/, project pages,
   meta tags, JSON-LD, image alt text) follows the page language. */
export function localizeProject(project, lang) {
  if (lang !== "en" || !project || typeof project.titleEn !== "string" || !project.titleEn.trim()) return project;
  return { ...project, title: project.titleEn.trim() };
}

export function localizeProjects(projects, lang) {
  return (projects || []).map((p) => localizeProject(p, lang));
}

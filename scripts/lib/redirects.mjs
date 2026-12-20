/* Cloudflare Pages _redirects file for the old single-language URL
   scheme. One rule per old project page (old /projeto/<slug>/ -> new
   PT /pt/projetos/<slug>/, since the pre-redesign site was PT-primary),
   plus the two retired standalone pages (all 301s), and /hub, a 302 to
   the private project hub, which lives in its own Pages project (302 so
   browsers don't cache it before the hub moves to a custom subdomain). */
export const HUB_URL = "https://amshub.pages.dev";

/* Projects whose slug changed: old slug -> new slug. Each old URL (EN, PT
   and the pre-redesign /projeto/) gets a 301 to the new page, emitted only
   while the new slug is actually built, so a rule never points at a 404.
   orcamentos-felipe-blaya: renamed when the client was named "Blaya
   Funilaria" instead of a person (André, 2026-12-19). */
export const RENAMED_SLUGS = {
  "orcamentos-felipe-blaya": "sistema-de-orcamentos",
};

function renamedSlugRules(slugs) {
  const built = new Set(slugs);
  return Object.entries(RENAMED_SLUGS)
    .filter(([oldSlug, newSlug]) => built.has(newSlug) && !built.has(oldSlug))
    .flatMap(([oldSlug, newSlug]) => [
      `/projects/${oldSlug}/ /projects/${newSlug}/ 301`,
      `/projects/${oldSlug} /projects/${newSlug}/ 301`,
      `/pt/projetos/${oldSlug}/ /pt/projetos/${newSlug}/ 301`,
      `/pt/projetos/${oldSlug} /pt/projetos/${newSlug}/ 301`,
      `/projeto/${oldSlug}/ /pt/projetos/${newSlug}/ 301`,
    ]);
}

export function buildRedirects(slugs) {
  const projectRules = slugs
    .map((slug) => `/projeto/${slug}/ /pt/projetos/${slug}/ 301`)
    .concat(renamedSlugRules(slugs))
    .join("\n");
  return `/contato.html /#contact 301
/pt/projects/* /pt/projetos/:splat 301
/pt/work/ /pt/trabalhos/ 301
/pt/work /pt/trabalhos/ 301
/projeto.html /work/ 301
/hub ${HUB_URL}/ 302
/hub/* ${HUB_URL}/:splat 302
${projectRules}
`;
}

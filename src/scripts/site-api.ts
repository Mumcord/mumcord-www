// The crash service's public API for this site (crashreports/src/site.ts and reactions.ts).
// It is reached on the site's own origin: the proxy in front routes /api/site on mumcord.app to
// the service, and the dev server forwards it to the live site (astro.config.mjs).
export const SITE_API = "/api/site";

import { de, type Dict } from "./de";
import { en } from "./en";
import { bundles } from "./locales";
import { EXTRA_LANGS, LANGS, LANG_INFO, langTag, type Lang } from "./langs";

export { LANGS, EXTRA_LANGS, LANG_INFO, langTag };
export type { Lang };
export type { ExtraLang } from "./langs";
export type PageId = "home" | "features" | "games" | "themes" | "roadmap" | "changelog" | "download" | "server" | "mumbot" | "plugins" | "mumpeer" | "mumquiz" | "mobile" | "hwcodec" | "protocol" | "bgmatte" | "languages" | "compare" | "imprint" | "privacy" | "appPrivacy";

/** Builds a per-language record: German and English as given, the others from their translation file. */
export function localized<T>(base: { de: T; en: T }, extra: (lang: (typeof EXTRA_LANGS)[number]) => T): Record<Lang, T> {
  return Object.fromEntries(LANGS.map((l) => [l, l === "de" || l === "en" ? base[l] : extra(l)])) as Record<Lang, T>;
}

// Missing keys in a translation fall back to English at every depth, so a new key never breaks a language.
const deep = (base: unknown, tr: unknown): unknown => {
  if (tr === undefined || tr === null) return base;
  if (!base || typeof base !== "object" || Array.isArray(base) || typeof tr !== "object" || Array.isArray(tr)) return tr;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(tr as Record<string, unknown>)) out[k] = deep(out[k], v);
  return out;
};
const mergeDict = (lang: string, tr: Partial<Dict> | undefined): Dict => {
  if (!tr) return { ...en, lang, locale: LANG_INFO[lang as Lang].og };
  const out: Record<string, unknown> = { ...en };
  for (const [k, v] of Object.entries(tr)) {
    const base = (en as Record<string, unknown>)[k];
    out[k] = deep(base, v);
  }
  return { ...(out as Dict), lang, locale: LANG_INFO[lang as Lang].og };
};

export const dicts: Record<Lang, Dict> = localized({ de, en }, (l) => mergeDict(l, bundles[l]?.dict));

const base: Record<PageId, { de: string; en: string }> = {
  home: { de: "/", en: "/en" },
  features: { de: "/funktionen", en: "/en/features" },
  games: { de: "/spiele", en: "/en/games" },
  themes: { de: "/themes", en: "/en/themes" },
  roadmap: { de: "/roadmap", en: "/en/roadmap" },
  changelog: { de: "/changelog", en: "/en/changelog" },
  download: { de: "/download", en: "/en/download" },
  server: { de: "/server", en: "/en/server" },
  mumbot: { de: "/mumbot", en: "/en/mumbot" },
  plugins: { de: "/plugins", en: "/en/plugins" },
  mumpeer: { de: "/mumpeer", en: "/en/mumpeer" },
  mumquiz: { de: "/mumquiz", en: "/en/mumquiz" },
  mobile: { de: "/mobile", en: "/en/mobile" },
  hwcodec: { de: "/hwcodec", en: "/en/hwcodec" },
  compare: { de: "/vergleich", en: "/en/comparison" },
  bgmatte: { de: "/bgmatte", en: "/en/bgmatte" },
  languages: { de: "/sprachen", en: "/en/languages" },
  protocol: { de: "/mumble-client-protocol", en: "/en/mumble-client-protocol" },
  imprint: { de: "/impressum", en: "/en/legal-notice" },
  privacy: { de: "/datenschutz", en: "/en/privacy" },
  // The mobile app's privacy policy, linked from the app stores: one English page at /privacy.
  appPrivacy: { de: "/privacy", en: "/privacy" },
};

/** Pages only in German and English; the other languages link to the English ones. Legal pages stay
 * binding in those two, and the library docs are for developers, who read English. */
const legal = new Set<PageId>(["imprint", "privacy", "hwcodec", "protocol", "bgmatte", "languages"]);
/** Pages only in English: every language links to the one page. */
const englishOnly = new Set<PageId>(["appPrivacy"]);

export const routes = Object.fromEntries(
  (Object.keys(base) as PageId[]).map((page) => [
    page,
    localized(base[page], (l) => (legal.has(page) ? base[page].en : base[page].en.replace(/^\/en/, `/${l}`))),
  ]),
) as Record<PageId, Record<Lang, string>>;

/** The languages a page really exists in (legal pages and library docs only in German and English). */
export const pageLangs = (page: PageId): readonly Lang[] => (englishOnly.has(page) ? (["en"] as const) : legal.has(page) ? (["de", "en"] as const) : LANGS);

// The languages page: which countries can use Mumcord in their main language, on a world map
// with Europe enlarged next to it (most of the languages live there, in small countries).
// Country outlines: Natural Earth 1:50m (public domain) via world-atlas, simplified and projected
// once: the world with Equal Earth (84° N to 57.5° S), Europe with a Lambert azimuthal equal-area
// projection centred on 13° E, 53° N. Each outline comes with the point deepest inside it, where a
// tooltip can point. Tiny countries are dots at their capital.
import world from "./world-map.json";
import { LANGS, LANG_INFO, type Lang } from "../i18n/langs";
import { bundles } from "../i18n/locales";

export type LangStatus = "reviewed" | "machine" | "missing";

/** Translations a native speaker has gone through. */
const REVIEWED = new Set<string>(["de", "en", "it"]);
/** Languages the site offers but the app does not (yet). */
const SITE_ONLY = new Set<string>([]);

export const langStatus = (code: string): LangStatus =>
  REVIEWED.has(code) ? "reviewed" : (LANGS as readonly string[]).includes(code) ? "machine" : "missing";

/**
 * The main language of each country, by the Natural Earth name (or the dot key): the official
 * language most people use, only where it is one Mumcord offers. Every other country is shown as
 * not translated yet.
 */
const MAIN: Record<string, string> = {
  // English
  Australia: "en", Bahamas: "en", Belize: "en", Botswana: "en", Canada: "en", "Falkland Is.": "en", Fiji: "en",
  Gambia: "en", Ghana: "en", Guyana: "en", Ireland: "en", Jamaica: "en", Kenya: "en", Lesotho: "en", Liberia: "en",
  Malawi: "en", Namibia: "en", "New Zealand": "en", Nigeria: "en", "Papua New Guinea": "en", "S. Sudan": "en",
  "Sierra Leone": "en", "Solomon Is.": "en", "South Africa": "en", "Trinidad and Tobago": "en", Uganda: "en",
  "United Kingdom": "en", "United States of America": "en", Zambia: "en", Zimbabwe: "en", eSwatini: "en", SG: "en",
  // German
  Germany: "de", Austria: "de", Switzerland: "de", Luxembourg: "de", LI: "de",
  // French
  France: "fr", Haiti: "fr", "Côte d'Ivoire": "fr", Senegal: "fr", Mali: "fr", "Burkina Faso": "fr", Niger: "fr",
  Guinea: "fr", Benin: "fr", Togo: "fr", Gabon: "fr", Congo: "fr", "Dem. Rep. Congo": "fr", "Central African Rep.": "fr",
  Chad: "fr", Cameroon: "fr", Madagascar: "fr", Djibouti: "fr", Burundi: "fr", "New Caledonia": "fr",
  "Fr. S. Antarctic Lands": "fr", MC: "fr",
  // Spanish
  Spain: "es", Mexico: "es", Guatemala: "es", Honduras: "es", "El Salvador": "es", Nicaragua: "es", "Costa Rica": "es",
  Panama: "es", Cuba: "es", "Dominican Rep.": "es", "Puerto Rico": "es", Colombia: "es", Venezuela: "es", Ecuador: "es",
  Peru: "es", Bolivia: "es", Chile: "es", Argentina: "es", Uruguay: "es", Paraguay: "es", "Eq. Guinea": "es",
  // Portuguese
  Portugal: "pt", Brazil: "pt", Angola: "pt", Mozambique: "pt", "Guinea-Bissau": "pt", "Timor-Leste": "pt",
  // Italian
  Italy: "it", SM: "it", VA: "it",
  // Dutch
  Netherlands: "nl", Belgium: "nl", Suriname: "nl",
  // The other EU languages
  Bulgaria: "bg", Czechia: "cs", Denmark: "da", Greece: "el", Cyprus: "el", Estonia: "et", Finland: "fi", Croatia: "hr",
  Hungary: "hu", Lithuania: "lt", Latvia: "lv", MT: "mt", Poland: "pl", Romania: "ro", Moldova: "ro", Slovakia: "sk",
  Slovenia: "sl", Sweden: "sv",
  // Europe, outside the EU
  Turkey: "tr", Ukraine: "uk", Norway: "nb", Iceland: "is", Serbia: "sr", "Bosnia and Herz.": "bs",
  // Asia
  China: "zh", India: "hi", Japan: "ja", "South Korea": "ko", "North Korea": "ko", Taiwan: "zh-tw", HK: "zh-hk",
};

/** An outline in one of the two maps and the point deepest inside it. */
export interface MapShape {
  d: string;
  at: [number, number];
}

export interface MapCountry {
  /** Unique: the ISO 3166-1 code in lower case, or the Natural Earth name where there is none. */
  key: string;
  /** ISO 3166-1 alpha-2, for the country's name and flag. */
  cc?: string;
  /** Natural Earth's English name: the key into MAIN and the fallback label. */
  name: string;
  world: MapShape;
  /** Set when the country (or a good part of it) lies in the Europe panel. */
  europe?: MapShape;
  /** The Europe panel shows the whole country, so that is where to read it. */
  whole: boolean;
  dot: boolean;
  lang?: string;
  status: LangStatus;
}

export const MAP = { world: world.world, europe: world.europe };

const dot = ([x, y]: number[], r: number): MapShape => ({
  d: `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`,
  at: [x, y],
});
const point = (p: number[]): [number, number] => [p[0], p[1]];

export const mapCountries: MapCountry[] = [
  ...world.countries.map((c) => ({
    key: c.cc?.toLowerCase() ?? c.name,
    cc: c.cc ?? undefined,
    name: c.name,
    world: { d: c.d, at: point(c.c) },
    europe: c.e && c.ec ? { d: c.e, at: point(c.ec) } : undefined,
    whole: c.whole === true,
    dot: false,
  })),
  ...Object.entries(world.dots as Record<string, { w: number[]; e?: number[] }>).map(([cc, p]) => ({
    key: cc.toLowerCase(),
    cc,
    name: cc,
    world: dot(p.w, 3.4),
    europe: p.e ? dot(p.e, 3.6) : undefined,
    whole: p.e !== undefined,
    dot: true,
  })),
].map((c) => {
  const lang = MAIN[c.name];
  return { ...c, lang, status: lang ? langStatus(lang) : "missing" };
});

/** Countries that have a flag in public/flags: one per language, the country of its locale. */
const FLAGS = new Set<string>(LANGS.filter((l) => l !== "tlh").map((l) => LANG_INFO[l].intl.split("-").pop()!.toLowerCase()));
export const flagOf = (c: MapCountry): string | undefined => (c.cc && FLAGS.has(c.cc.toLowerCase()) ? c.cc.toLowerCase() : undefined);

export interface LanguageRow {
  code: Lang;
  name: string;
  status: LangStatus;
  siteOnly: boolean;
  countries: number;
}

export const languageRows: LanguageRow[] = LANGS.map((code) => ({
  code,
  name: LANG_INFO[code].name,
  status: langStatus(code),
  siteOnly: SITE_ONLY.has(code),
  countries: mapCountries.filter((c) => c.lang === code).length,
})).sort((a, b) => (a.status === b.status ? b.countries - a.countries : a.status === "reviewed" ? -1 : 1));

export interface LanguagesText {
  label: string;
  title: string;
  description: string;
  intro: string;
  status: Record<LangStatus, string>;
  statusLong: Record<LangStatus, string>;
  mapTitle: string;
  mapNote: string;
  summary: string;
  tableTitle: string;
  head: { language: string; code: string; status: string; countries: string };
  siteOnly: string;
  noCountry: string;
  mainLanguage: string;
  notOffered: string;
  helpTitle: string;
  helpBody: string;
  helpLink: string;
}

const text: Record<"de" | "en", LanguagesText> = {
  de: {
    label: "Sprachen",
    title: "Mumcord in deiner Sprache",
    description: "Welche Länder Mumcord in ihrer Hauptsprache nutzen können. Weltkarte und Liste aller Sprachen, mit dem Stand jeder Übersetzung.",
    intro:
      "Mumcord und diese Website gibt's in vielen Sprachen. Auf der Karte siehst du, wo die Hauptsprache eines Landes schon dabei ist und wie gründlich jemand die Übersetzung geprüft hat.",
    status: { reviewed: "Geprüft", machine: "KI-übersetzt", missing: "Fehlt noch" },
    statusLong: {
      reviewed: "Von Menschen geprüft",
      machine: "Mit KI übersetzt, noch nicht geprüft",
      missing: "Noch nicht übersetzt",
    },
    mapTitle: "Länder nach Hauptsprache",
    mapNote:
      "Pro Land zählt die Amtssprache, die dort die meisten sprechen. Hat ein Land mehrere große Sprachen, wie Belgien, die Schweiz oder Kanada, ist das eben nur eine davon. Kleine Länder sind ein Punkt.",
    summary: "{reviewed} Länder geprüft, {machine} KI-übersetzt, {missing} fehlen noch.",
    tableTitle: "Alle Sprachen",
    head: { language: "Sprache", code: "Code", status: "Stand", countries: "Länder" },
    siteOnly: "bisher nur Website",
    noCountry: "kein Land, zum Spaß",
    mainLanguage: "Hauptsprache",
    notOffered: "Hauptsprache noch nicht übersetzt",
    helpTitle: "Hilf beim Prüfen",
    helpBody:
      "Eine der gelben Sprachen ist deine Muttersprache? Lies die Texte durch und sag uns, wo's holpert. Schon ein paar Korrekturen helfen. Fehlt deine Sprache ganz, wünsch sie dir in einem Issue.",
    helpLink: "Issue öffnen",
  },
  en: {
    label: "Languages",
    title: "Mumcord in your language",
    description: "Which countries can use Mumcord in their main language. A world map and a list of every language, with the state of each translation.",
    intro:
      "Mumcord and this website come in lots of languages. The map shows where a country's main language is already in, and how carefully its translation has been checked.",
    status: { reviewed: "Reviewed", machine: "AI-translated", missing: "Missing" },
    statusLong: {
      reviewed: "Reviewed by people",
      machine: "Translated with AI, not reviewed yet",
      missing: "Not translated yet",
    },
    mapTitle: "Countries by main language",
    mapNote:
      "Each country counts with the official language most people there speak. If a country has several big ones, like Belgium, Switzerland or Canada, that's only one of them. Small countries show up as a dot.",
    summary: "{reviewed} countries reviewed, {machine} AI-translated, {missing} still missing.",
    tableTitle: "All languages",
    head: { language: "Language", code: "Code", status: "State", countries: "Countries" },
    siteOnly: "website only so far",
    noCountry: "no country, for fun",
    mainLanguage: "Main language",
    notOffered: "Main language not translated yet",
    helpTitle: "Help review",
    helpBody:
      "Is one of the yellow languages your native one? Read through the texts and tell us where it sounds off. Even a few corrections help. If your language is missing entirely, ask for it in an issue.",
    helpLink: "Open an issue",
  },
};

/** The other languages replace the English texts key by key; anything missing stays English. */
export const languagesText = (lang: Lang): LanguagesText => {
  if (lang === "de" || lang === "en") return text[lang];
  const tr = (bundles as Record<string, { languages?: Partial<LanguagesText> } | undefined>)[lang]?.languages;
  if (!tr) return text.en;
  const pick = <T extends object>(en: T, t: Partial<T> | undefined): T =>
    Object.fromEntries(Object.entries(en).map(([k, v]) => [k, typeof (t as Record<string, unknown> | undefined)?.[k] === "string" ? (t as Record<string, unknown>)[k] : v])) as T;
  return {
    ...pick(text.en, tr),
    status: pick(text.en.status, tr.status),
    statusLong: pick(text.en.statusLong, tr.statusLong),
    head: pick(text.en.head, tr.head),
  };
};

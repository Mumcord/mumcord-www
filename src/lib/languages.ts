// The languages page: which countries can use Mumcord in their main language, on a world map.
// Country outlines: Natural Earth 1:110m (public domain) via world-atlas, projected once with
// Equal Earth; tiny countries the map lacks are dots at their capital.
import world from "./world-map.json";
import { LANGS, LANG_INFO, type Lang } from "../i18n/langs";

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

export interface MapCountry {
  name: string;
  d?: string;
  dot?: [number, number];
  lang?: string;
  status: LangStatus;
}

export const MAP_SIZE = { width: world.width, height: world.height };

export const mapCountries: MapCountry[] = [
  ...world.countries.map((c) => ({ name: c.name, d: c.d, lang: MAIN[c.name] })),
  ...Object.entries(world.dots as unknown as Record<string, [number, number]>).map(([k, dot]) => ({ name: k, dot, lang: MAIN[k] })),
].map((c) => ({ ...c, status: c.lang ? langStatus(c.lang) : "missing" }));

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
    description: "Welche Länder Mumcord in ihrer Hauptsprache nutzen können: Weltkarte und Liste aller Sprachen, mit Stand der Übersetzung.",
    intro:
      "Mumcord und diese Website gibt es in vielen Sprachen. Die Karte zeigt, wo die Hauptsprache eines Landes schon dabei ist und wie gut die Übersetzung geprüft ist.",
    status: { reviewed: "Geprüft", machine: "KI-übersetzt", missing: "Fehlt noch" },
    statusLong: {
      reviewed: "Von Menschen geprüft",
      machine: "Mit KI übersetzt, noch nicht geprüft",
      missing: "Noch nicht übersetzt",
    },
    mapTitle: "Länder nach Hauptsprache",
    mapNote:
      "Je Land zählt die Amtssprache, die die meisten Menschen dort sprechen. In Ländern mit mehreren großen Sprachen, etwa Belgien, der Schweiz oder Kanada, ist das nur eine davon. Kleine Länder sind als Punkt eingezeichnet.",
    summary: "{reviewed} Länder geprüft, {machine} KI-übersetzt, {missing} fehlen noch.",
    tableTitle: "Alle Sprachen",
    head: { language: "Sprache", code: "Code", status: "Stand", countries: "Länder" },
    siteOnly: "bisher nur Website",
    noCountry: "kein Land, zum Spaß",
    mainLanguage: "Hauptsprache",
    notOffered: "Hauptsprache noch nicht übersetzt",
    helpTitle: "Hilf beim Prüfen",
    helpBody:
      "Du sprichst eine der gelben Sprachen als Muttersprache? Schau dir die Texte an und melde, was holpert. Schon ein paar Korrekturen helfen. Fehlt deine Sprache ganz, wünsch sie dir als Issue.",
    helpLink: "Issue öffnen",
  },
  en: {
    label: "Languages",
    title: "Mumcord in your language",
    description: "Which countries can use Mumcord in their main language: a world map and a list of every language, with the state of each translation.",
    intro:
      "Mumcord and this website come in many languages. The map shows where a country's main language is already there and how well its translation has been checked.",
    status: { reviewed: "Reviewed", machine: "AI-translated", missing: "Missing" },
    statusLong: {
      reviewed: "Reviewed by people",
      machine: "Translated with AI, not reviewed yet",
      missing: "Not translated yet",
    },
    mapTitle: "Countries by main language",
    mapNote:
      "Each country counts with the official language most people there speak. Where a country has several large languages, such as Belgium, Switzerland or Canada, that is only one of them. Small countries are drawn as a dot.",
    summary: "{reviewed} countries reviewed, {machine} AI-translated, {missing} still missing.",
    tableTitle: "All languages",
    head: { language: "Language", code: "Code", status: "State", countries: "Countries" },
    siteOnly: "website only so far",
    noCountry: "no country, for fun",
    mainLanguage: "Main language",
    notOffered: "Main language not translated yet",
    helpTitle: "Help review",
    helpBody:
      "Is one of the yellow languages your native language? Look through the texts and report what reads wrong; even a few corrections help. If your language is missing entirely, ask for it in an issue.",
    helpLink: "Open an issue",
  },
};

export const languagesText = (lang: Lang): LanguagesText => (lang === "de" ? text.de : text.en);

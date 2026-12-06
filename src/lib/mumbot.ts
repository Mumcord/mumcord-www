// Mumbot, the bots for Mumble servers in their own repo. Content of the Mumbot page, following
// the Mumbot README; the release comes from the GitHub API at build time like Mumcord's.
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import { atLeast, MUMBOT_MODULES_FROM } from "./compose";
import { isCandidate } from "./release";

export const MUMBOT_REPO = "Mumcord/mumbot";
export const MUMBOT_REPO_URL = `https://github.com/${MUMBOT_REPO}`;
export const MUMBOT_RELEASES_URL = `${MUMBOT_REPO_URL}/releases`;
export const MUMBOT_ISSUES_URL = `${MUMBOT_REPO_URL}/issues`;
export const MUMBOT_IDEA_URL = `${MUMBOT_ISSUES_URL}/new`;
export const MUMBOT_DOCS_URL = `${MUMBOT_REPO_URL}/blob/main/docs/README.md`;
export const MUMBOT_CLI_URL = `${MUMBOT_REPO_URL}/blob/main/docs/cli.md`;
export const mumbotDoc = (name: string) => `${MUMBOT_REPO_URL}/blob/main/docs/${name}.md`;
export const MUMBOT_EXAMPLES_URL = `${MUMBOT_REPO_URL}/tree/main/examples`;
export const MUMBOT_IMAGE = "ghcr.io/mumcord/mumbot";

export type BotPlatform = "linux" | "linuxArm" | "windows" | "macos";

export interface BotAsset {
  name: string;
  url: string;
  size: number;
}

export interface BotRelease {
  version: string;
  url: string;
  publishedAt: string;
  prerelease: boolean;
  assets: Partial<Record<BotPlatform, BotAsset>>;
  checksums?: BotAsset;
}

function platformOf(name: string): BotPlatform | null {
  const n = name.toLowerCase();
  if (n.includes("linux-x86_64")) return "linux";
  if (n.includes("linux-aarch64")) return "linuxArm";
  if (n.includes("windows")) return "windows";
  if (n.includes("macos")) return "macos";
  return null;
}

interface GhRelease {
  tag_name: string;
  html_url: string;
  published_at: string;
  prerelease: boolean;
  draft: boolean;
  assets: { name: string; browser_download_url: string; size: number }[];
}

let cached: Promise<BotRelease | null> | undefined;

async function load(): Promise<BotRelease | null> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "mumcord-www-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${MUMBOT_REPO}/releases?per_page=10`, { headers });
    if (!res.ok) {
      console.warn(`[mumbot] GitHub API answered ${res.status}; building without release data`);
      return null;
    }
    const rel = ((await res.json()) as GhRelease[]).find((r) => !r.draft && !isCandidate(r.tag_name));
    if (!rel) return null;
    const assets: BotRelease["assets"] = {};
    let checksums: BotAsset | undefined;
    for (const a of rel.assets) {
      const asset = { name: a.name, url: a.browser_download_url, size: a.size };
      if (/sha256sums/i.test(a.name)) checksums = asset;
      const p = platformOf(a.name);
      if (p) assets[p] = asset;
    }
    return {
      version: rel.tag_name.replace(/^v/, ""),
      url: rel.html_url,
      publishedAt: rel.published_at,
      prerelease: rel.prerelease,
      assets,
      checksums,
    };
  } catch (err) {
    console.warn("[mumbot] could not reach GitHub; building without release data", err);
    return null;
  }
}

/** The newest published Mumbot release, or null without one (or without network). */
export function getMumbotRelease(): Promise<BotRelease | null> {
  cached ??= load();
  return cached;
}

/** The image tag for the configurator's one bot with modules: the release, but at least 0.2.0 where modules arrive. */
export async function getBotImageVersion(): Promise<string> {
  const v = await getMumbotVersion();
  return atLeast(v, MUMBOT_MODULES_FROM) ? v : MUMBOT_MODULES_FROM;
}

/** The Mumbot image tag the configurator and server guide use: the newest release, 0.1.0 before any. */
export async function getMumbotVersion(): Promise<string> {
  return (await getMumbotRelease())?.version ?? "0.1.0";
}

export interface MumbotPage {
  title: string;
  description: string;
  label: string;
  intro: string;
  toc: { bots: string; download: string };
  botsTitle: string;
  botsBody: string;
  webhook: { title: string; body: string; points: string[] };
  peer: { title: string; body: string; points: string[] };
  music: { title: string; body: string; points: string[] };
  history: { title: string; body: string; points: string[] };
  plugins: { title: string; body: string; points: string[] };
  testbot: { title: string; body: string; points: string[] };
  downloadTitle: string;
  downloadBody: string;
  platforms: Record<BotPlatform, string>;
  docker: string;
  examples: string;
  checksums: string;
  noRelease: string;
  prerelease: string;
  copy: string;
  copied: string;
  ideaTitle: string;
  ideaBody: string;
  idea: string;
  source: string;
  docs: string;
}

/** Shown as is in every language: commands do not get translated. */
export const MUMBOT_CODE = {
  webhook: `curl -X POST http://127.0.0.1:8080/message \\
  -H 'X-API-Key: <your key>' \\
  -d '{"channel": 1, "message": "**deploy** finished"}'`,
  peer: (version: string) => `services:
  mumbot:
    image: ${MUMBOT_IMAGE}:${version}
    command: ["run"]
    network_mode: "service:mumpeer"
    environment:
      MUMBOT_MODULES: peer`,
  music: `curl -X POST http://127.0.0.1:8081/play \\
  -H "X-API-Key: <your key>" \\
  -d '{"file": "jingle.mp3"}'`,
  history: `[history]
channels = ["*"]
retention_days = 365
link = "relay"`,
  plugins: `[[plugins.announce]]
id = "dice"
min = "1.0.0"
source = "official"
for = "board game nights"`,
  testbot: `printf '%s\\n' 'join Lobby' 'say "<b>hello</b>"' \\
  'expect message --from Alice --contains hi' \\
  | mumbot --port 44738 --name Bob script`,
  docker: (version: string) => `docker run -d --name mumbot \\
  -v "$PWD/bot.toml:/config/bot.toml:ro" \\
  -v mumbot-data:/data -p 127.0.0.1:8080:8080 \\
  ${MUMBOT_IMAGE}:${version}`,
};

const source: Record<"de" | "en", MumbotPage> = {
  de: {
    title: "Mumbot",
    description:
      "Mumbot bringt Bots auf jeden normalen Mumble-Server. Ein Webhook-Bot schreibt Nachrichten von außen in deine Kanäle, ein Test-Bot prüft Mumble-Clients automatisch.",
    label: "Bots für Mumble",
    intro:
      "Mumbot meldet sich an wie ein Mensch, mit eigenem Zertifikat. Darum läuft er auf jedem normalen Mumble-Server, ohne Plugin und ohne dass du an der Serverkonfiguration was änderst. Er gehört zur Mumcord-Familie und ist Open Source unter AGPL-3.0.",
    toc: { bots: "Die Bots", download: "Download" },
    botsTitle: "Ein Bot, fünf Module",
    botsBody: "Mumbot ist ein Programm aus Modulen und läuft auf Linux, Windows, macOS und als Docker-Image. Du nimmst die Module, die du brauchst, und die laufen zusammen als ein Bot über eine einzige Verbindung. Der Test-Bot hat einen eigenen Build.",
    webhook: {
      title: "Webhook-Bot",
      body: "Dein Monitoring, die CI oder ein eigenes Skript schickt eine HTTP-Anfrage mit API-Schlüssel, und der Bot schreibt den Text in einen Mumble-Kanal. Praktisch, wenn um drei Uhr nachts die Platte vollläuft und alle im Kanal es mitkriegen sollen.",
      points: [
        "Pro Schlüssel festlegen, in welche Kanäle er schreiben darf",
        "Fett, kursiv, Code, Listen und Links per Markdown",
        "Kanal-Passwörter, Wiederverbinden nach Abbrüchen und eine feste Identität per Zertifikat",
        "Rate-Limit und eine klare Antwort, ob die Nachricht angekommen ist",
      ],
    },
    peer: {
      title: "Relay (Peer)",
      body: "Verbindet deinen Server mit einem mumpeer-Relay. Der Bot kündigt das Relay bei Mumcord an und verteilt die Tokens für direkte Verbindungen.",
      points: [
        "Bildschirm teilen und große Bilder auch hinter CGNAT oder ohne die eigene IP zu zeigen",
        "Läuft im Netz des Relays, die API bleibt intern",
        "Nur registrierte Nutzer des eigenen Servers bekommen Tokens",
        "Vergibt auch Tokens für Kameras und Plugin-Daten, wenn das Relay sie erlaubt",
        "Auf Wunsch nur für Mitglieder bestimmter Mumble-Gruppen",
      ],
    },
    music: {
      title: "Musik",
      body: "Spielt MP3s als ganz normale Sprache in einen Kanal, gesteuert über eine HTTP-API und mit Warteschlange.",
      points: [
        "Dateien aus einem Ordner, als Upload oder von freigegebenen Adressen",
        "Warteschlange, Überspringen, Lautstärke und Kanal pro Titel",
        "Die Bitrate richtet sich nach dem Limit des Servers",
      ],
    },
    history: {
      title: "Verlauf",
      body: "Hebt den Chat der Kanäle auf, die du auswählst, und gibt ihn an Mumcord-Nutzer weiter, die weg waren. Stell dir einen Mumcord-Client vor, der rund um die Uhr online ist. War er mal kurz weg, holt er danach nach, was er verpasst hat.",
      points: [
        "Kanäle frei wählbar, so lange du willst, auch für immer",
        "Private Nachrichten nie",
        "Ab Mumcord 0.11 mit Suche, Bildern und bearbeiteten oder gelöschten Nachrichten",
        "Seit Mumcord 0.12 gibt's Reaktionen, und ab der nächsten Mumbot-Version hebt er sie auch auf und reicht sie weiter",
        "Schnell über das Relay oder eine direkte Verbindung, 500 Nachrichten pro Seite",
      ],
    },
    plugins: {
      title: "Plugins",
      body: "Sagt Mumcord, welche Plugins eure Community nutzt. Wer den Server betritt, bekommt dann einen Vorschlag zum Installieren. Plugins kommen mit Mumcord 0.6.0.",
      points: [
        "Bis zu 8 Plugins mit Mindestversion und wofür ihr sie nutzt",
        "Nur an Mumcord-Clients, die danach fragen, höchstens einmal pro Minute",
        "Braucht einen registrierten Bot-Nutzer und den Fingerabdruck des Server-Zertifikats",
      ],
    },
    testbot: {
      title: "Test-Bot (eigener Build)",
      body: "Ein geskripteter zweiter Teilnehmer, mit dem du Mumble-Clients automatisch testest. Mumcords eigene Tests laufen auch damit.",
      points: [
        "Chat, Status, Rechte und Moderation steuern und auf Bedingungen warten",
        "Sprache abspielen, aufnehmen und den Pegel prüfen, mit echtem Opus",
        "Ein Lasttest füllt einen lokalen Server mit bis zu 1000 Nutzern",
        "Exit-Code 0 heißt bestanden, das passt in jede CI",
      ],
    },
    downloadTitle: "Download",
    downloadBody: "Im Archiv stecken das Programm `mumbot`, die README und eine Beispielkonfiguration `bot.example.toml`.",
    platforms: { linux: "Linux x86_64", linuxArm: "Linux ARM64", windows: "Windows", macos: "macOS" },
    docker: "Oder als Docker-Image für amd64 und arm64:",
    examples: "Fertige Docker-Compose-Beispiele gibt's für den Webhook-Bot, den Webhook-Bot mit eigenem Mumble-Server zum Ausprobieren und den Test-Bot in der CI",
    checksums: "Prüfsummen",
    noRelease: "Die Downloads stehen auf GitHub.",
    prerelease: "Vorabversion",
    copy: "Kopieren",
    copied: "Kopiert",
    ideaTitle: "Idee für einen Bot?",
    ideaBody: "Wünsche gern in die Issues von Mumbot auf GitHub.",
    idea: "Idee vorschlagen",
    source: "Quellcode auf GitHub",
    docs: "Doku",
  },
  en: {
    title: "Mumbot",
    description:
      "Mumbot brings bots to any standard Mumble server. A webhook bot posts messages from outside into your channels, and a test bot checks Mumble clients automatically.",
    label: "Bots for Mumble",
    intro:
      "Mumbot logs in like a person, with its own certificate. That's why it runs on any standard Mumble server, no plugin and no server config changes needed. It's part of the Mumcord family and open source under AGPL-3.0.",
    toc: { bots: "The bots", download: "Download" },
    botsTitle: "One bot, five modules",
    botsBody: "Mumbot is one program made of modules, for Linux, Windows, macOS and as a Docker image. You pick the modules you need, and they run together as one bot over a single connection. The test bot lives in a build of its own.",
    webhook: {
      title: "Webhook bot",
      body: "Your monitoring, CI or your own script sends an HTTP request with an API key, and the bot posts the text into a Mumble channel. Handy when the disk fills up at 3 a.m. and everyone in the channel should know.",
      points: [
        "Set per key which channels it may write to",
        "Bold, italic, code, lists and links in Markdown",
        "Channel passwords, reconnects after drops and a fixed identity through its certificate",
        "Rate limit and a clear answer whether the message arrived",
      ],
    },
    peer: {
      title: "Relay (peer)",
      body: "Hooks your server up to a mumpeer relay. The bot announces the relay to Mumcord and hands out the tokens for direct connections.",
      points: [
        "Screen sharing and large images even behind CGNAT or without showing your IP",
        "Runs in the relay's network, the API stays internal",
        "Only registered users of your own server get tokens",
        "Also hands out tokens for cameras and plugin data when the relay allows them",
        "If you like, only for members of chosen Mumble groups",
      ],
    },
    music: {
      title: "Music",
      body: "Plays MP3s into a channel as regular voice, controlled over an HTTP API, with a queue.",
      points: [
        "Files from a folder, as an upload or from allowed addresses",
        "Queue, skip, volume and a channel per track",
        "The bitrate follows the server's limit",
      ],
    },
    history: {
      title: "History",
      body: "Keeps the chat of the channels you pick and passes it on to Mumcord users who were away. Think of a Mumcord client that's online around the clock. If it drops out for a bit, it catches up on what it missed afterwards.",
      points: [
        "Any channels you like, for as long as you want, even forever",
        "Never private messages",
        "From Mumcord 0.11 with search, pictures and edited or deleted messages",
        "Mumcord 0.12 brought reactions, and from the next Mumbot version on it keeps them too and passes them on",
        "Fast over the relay or a direct connection, 500 messages per page",
      ],
    },
    plugins: {
      title: "Plugins",
      body: "Tells Mumcord which plugins your community uses. Members who join then get a suggestion to install them. Plugins arrive with Mumcord 0.6.0.",
      points: [
        "Up to 8 plugins with a minimum version and what you use them for",
        "Only to Mumcord clients that ask for it, at most once a minute",
        "Needs a registered bot user and the fingerprint of the server's certificate",
      ],
    },
    testbot: {
      title: "Test bot (own build)",
      body: "A scripted second participant for testing Mumble clients automatically. Mumcord's own tests run on it too.",
      points: [
        "Drive chat, state, permissions and moderation, and wait for conditions",
        "Play, record and check the level of voice, with real Opus",
        "A load test fills a local server with up to 1000 users",
        "Exit code 0 means passed, so it fits into any CI",
      ],
    },
    downloadTitle: "Download",
    downloadBody: "Inside the archive you'll find the `mumbot` program, the README and an example config, `bot.example.toml`.",
    platforms: { linux: "Linux x86_64", linuxArm: "Linux ARM64", windows: "Windows", macos: "macOS" },
    docker: "Or as a Docker image for amd64 and arm64:",
    examples: "Ready-made Docker Compose examples for the webhook bot, the webhook bot with its own Mumble server to try it out, and the test bot in CI",
    checksums: "Checksums",
    noRelease: "The downloads are on GitHub.",
    prerelease: "Pre-release",
    copy: "Copy",
    copied: "Copied",
    ideaTitle: "An idea for a bot?",
    ideaBody: "Drop your wishes into Mumbot's issues on GitHub.",
    idea: "Suggest an idea",
    source: "Source on GitHub",
    docs: "Docs",
  },
};

/** The words of the Mumbot page in one extra language (see i18n/bundle.ts). */
export type MumbotText = Omit<MumbotPage, "platforms">;

// Words from the translation over English.
const mergeMumbot = (en: MumbotPage, tr: MumbotText | undefined): MumbotPage => (tr ? { ...en, ...tr } : en);

export const mumbotPage = localized(source, (l) => mergeMumbot(source.en, bundles[l]?.mumbot));

// The smaller Mumcord tools in their own repos: mumpeer (the relay) and mumquiz (the quiz bot).
// Content follows each repo's README; the latest release comes from the GitHub API at build time.
// Texts may contain `code` in backticks; code, commands and links are never translated.
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import type { ToolsText } from "../i18n/bundle";
import { isCandidate } from "./release";

export type ToolId = "mumpeer" | "mumquiz";

export const TOOL_REPO: Record<ToolId, string> = { mumpeer: "Mumcord/mumpeer", mumquiz: "Mumcord/mumquiz" };
export const toolRepoUrl = (id: ToolId) => `https://github.com/${TOOL_REPO[id]}`;

/** Code blocks and command names: the same in every language. */
export const TOOL_CODE: Record<ToolId, { file: string; code: string; terms?: string[] }> = {
  mumpeer: {
    file: "docker-compose.yml",
    code: `services:
  mumpeer:
    image: ghcr.io/mumcord/mumpeer:0.5.1
    restart: unless-stopped
    environment:
      MUMPEER_API_SECRET: \${PEER_API_SECRET:?set PEER_API_SECRET in .env}
    ports: ["443:443/udp", "443:443/tcp"]
    volumes:
      - ./mumpeer.toml:/config/mumpeer.toml:ro
      - mumpeer-data:/var/lib/mumpeer
  mumbot:
    image: ghcr.io/mumcord/mumbot:0.8.0
    command: ["peer"]
    restart: unless-stopped
    network_mode: "service:mumpeer"
    environment:
      MUMBOT_CONFIG: /config/bot.toml
      MUMBOT_PEER_API_SECRET: \${PEER_API_SECRET:?set PEER_API_SECRET in .env}
    volumes:
      - ./bot.toml:/config/bot.toml:ro
      - mumbot-data:/data
    healthcheck:
      disable: true
volumes:
  mumpeer-data:
  mumbot-data:`,
  },
  mumquiz: {
    file: "Terminal",
    code: `git clone https://github.com/Mumcord/mumquiz && cd mumquiz
cp examples/bot.example.toml bot.toml
cp data/questions.example.toml questions.toml
cargo build --release
./target/release/mumquiz --config bot.toml --questions questions.toml`,
    terms: ["!help", "!score", "!hiscore", "!botsnack", "!reload", "!join", "!op / !deop"],
  },
};

export interface ToolPage {
  title: string;
  description: string;
  lead: string;
  features: { title: string; body: string }[];
  listTitle: string;
  /** For mumquiz each line belongs to the command in TOOL_CODE.terms at the same place. */
  list: string[];
  startTitle: string;
  startBody: string;
  startNote: string;
  credit?: string;
}

export interface ToolsPage {
  label: string;
  release: string;
  noRelease: string;
  copy: string;
  copied: string;
  source: string;
  issues: string;
  readme: string;
  pages: Record<ToolId, ToolPage>;
}

const source: Record<"de" | "en", ToolsPage> = {
  de: {
    label: "Tools",
    release: "Aktuelle Version",
    noRelease: "Noch kein Release",
    copy: "Kopieren",
    copied: "Kopiert",
    source: "Quellcode",
    issues: "Ideen und Fehler",
    readme: "Ganze Anleitung im README",
    pages: {
      mumpeer: {
        title: "mumpeer",
        description: "mumpeer ist ein kleines Relay für Mumcords direkte Verbindungen. Für den Fall, dass sich zwei Leute nicht direkt erreichen oder ihre IP-Adresse verbergen wollen.",
        lead: "Ein kleines Relay für Mumcords direkte Verbindungen zwischen Nutzern. Die stecken etwa hinter Bildschirm teilen, Kameras, Dateien oder Bildern in voller Größe. Manchmal kommen zwei Leute nicht direkt zueinander durch, weil CGNAT, eine strenge Firewall oder ein Netz ohne UDP im Weg ist. Oder sie wollen ihre IP-Adresse nicht zeigen. Dann verbinden sich beide mit dem Relay, und das reicht die verschlüsselten Pakete nur weiter, wie ein TURN-Server.",
        features: [
          { title: "Neben deinem Mumble-Server", body: "Eine Community betreibt mumpeer neben ihrem Mumble-Server, zusammen mit dem Relay-Bot `mumbot peer`. Der Bot kündigt das Relay an und verteilt kurzlebige Tokens. Am Mumble-Server selbst änderst du nichts." },
          { title: "Nur für verifizierte Nutzer", body: "Ein Token gilt nur für genau zwei Zertifikate, einmal pro Seite und standardmäßig 120 Sekunden lang. Das Relay leitet nirgendwo anders hin und baut selbst keine Verbindungen auf. Ein offener Proxy ist es also nicht." },
          { title: "Ende-zu-Ende verschlüsselt", body: "Durchs Relay läuft eine eigene verschlüsselte Verbindung zwischen den beiden, gebunden an ihre Mumble-Zertifikate. Das Relay kann sie weder lesen noch ändern. Ab Mumcord 0.13.0 sind die Schlüssel dabei auch gegen künftige Quantencomputer geschützt. Wer heute eine Übertragung mitschneidet, kann sie also auch in Jahren nicht entschlüsseln." },
          { title: "Durch fast jede Firewall", body: "QUIC über UDP. Wo UDP blockiert ist, TLS über TCP. Beides läuft auf Port 443 mit TLS 1.3." },
          { title: "Komplett freiwillig", body: "Mumcord läuft auch ohne Bot und Relay. Ob du das Relay nutzt, stellst du in Mumcord ein. Aus, nur wenn's direkt nicht klappt, oder immer." },
          { title: "Bildschirm, Kameras und Plugin-Daten", body: "Eine Person sendet einmal, und das Relay verteilt's an alle Zuschauer, ohne reinzuschauen. Das gilt für Bildschirm und Kameras. Bis zu 18 Kameras gehen gleichzeitig, jede mit höchstens 2500 kbit/s Upload, und pro Übertragung schauen bis zu 25 Leute zu. Plugin-Daten gehen auch, sind aber standardmäßig aus und haben die niedrigste Priorität." },
          { title: "Chatverlauf in Sekunden", body: "Ab mumpeer 0.4 und Mumcord 0.11 holen sich Mumcord-Nutzer älteren Chatverlauf übers Relay, voneinander oder vom Verlaufs-Bot. Das sind 500 Nachrichten pro Seite statt ein paar Kilobyte pro Sekunde über den Mumble-Server. Ein Verlaufs-Bot schafft viele Leute gleichzeitig." },
          { title: "Du bestimmst, was erlaubt ist", body: "Im Abschnitt `[uses]` schaltest du Bilder, Dateien, Bildschirm, Kamera, Chatverlauf und Plugin-Daten einzeln an oder aus. Limits für Bandbreite, Sitzungen und Übertragungen kannst du auch setzen." },
        ],
        listTitle: "Was der Betreiber sieht",
        list: [
          "Die IP-Adressen beider Nutzer einer Sitzung",
          "Welche zwei Zertifikate miteinander sprechen",
          "Wie viele Daten wann fließen",
          "Nicht die Inhalte, die sind Ende-zu-Ende verschlüsselt. Mumcord sagt dir das, bevor du ein Relay nutzt",
          "Volle IP-Adressen, volle Zertifikat-Hashes, Tokens und Paketinhalte landen nie im Log",
        ],
        startTitle: "Starten mit Docker",
        startBody: "Schreib ein langes, zufälliges Secret als `PEER_API_SECRET` in die `.env`, zum Beispiel aus `openssl rand -hex 32`. Aus Mumbots Relay-Beispiel speicherst du `mumpeer.example.toml` als `mumpeer.toml` und setzt darin `public_host`. Dazu kommt `bot.example.toml` als `bot.toml`. Dann startest du Relay und Bot zusammen:",
        startNote: "Beim ersten Start steht der Fingerabdruck des Relays im Log. Den kündigt der Bot bei Mumcord an, weitergeben musst du sonst nichts. Mach UDP und TCP auf Port 443 auf. Die API bleibt zwischen Relay und Bot. Mumcord nutzt das Relay ab Version 0.5.0.",
      },
      mumquiz: {
        title: "mumquiz",
        description: "mumquiz ist ein Quiz-Bot für Mumble-Server. Er stellt Fragen, liest die Antworten im Chat, gibt Tipps und verteilt Punkte.",
        lead: "Ein Quiz-Bot für Mumble-Server. Er stellt Fragen, liest im Chat die Antworten mit, gibt Tipps, verteilt Punkte und merkt sich, wer gewonnen hat. Anmelden tut er sich wie ein Mensch, mit eigenem Zertifikat. Deshalb läuft er auf jedem normalen Mumble-Server, ohne Plugin und ohne dass du an der Konfiguration was änderst.",
        features: [
          { title: "Das Spiel", body: "Sobald genug Leute im Kanal sind, geht's los. Nach einer Weile kommt ein Tipp mit ein paar Buchstaben, nach fünf Tipps die Auflösung. Wer zuerst die Punktzahl der Runde erreicht, gewinnt." },
          { title: "Großzügig bei Antworten", body: "Groß- und Kleinschreibung und Satzzeichen sind egal. Auch ae und ä oder ss und ß zählen gleich." },
          { title: "Schön in Mumcord", body: "In Mumcord erscheinen die Spielnachrichten als Nachrichtenkarten. Im offiziellen Mumble-Client kommen sie als normaler Chat-Text an." },
          { title: "Eigene Fragen", body: "Die Fragen stehen in einer einfachen TOML-Datei. Wenn du willst, holt ein Skript die Fragen des ursprünglichen Bots rüber." },
        ],
        listTitle: "Befehle im Chat",
        list: [
          "Die Hilfe, privat an dich",
          "Die besten fünf dieser Runde",
          "Die besten fünf aller Zeiten",
          "Den Bot füttern, sonst wird er hungrig",
          "Die Fragen neu laden (Spielleitung)",
          "In einen anderen Kanal wechseln (Spielleitung)",
          "Spielleitung hinzufügen oder entfernen",
        ],
        startTitle: "Selbst bauen und starten",
        startBody: "Mit Rust baust du den Bot so:",
        startNote: "Dann den Kanal „Quiz“ betreten und `!help` schreiben. Sobald zwei Leute da sind, geht das Spiel los.",
        credit: "Spiel und Texte stammen von zorgch/irc-quizbot (GPL-3.0). Wir haben es nach Rust und aufs Mumble-Protokoll portiert, mit derselben Protokoll-Schicht wie Mumcord.",
      },
    },
  },
  en: {
    label: "Tools",
    release: "Latest version",
    noRelease: "No release yet",
    copy: "Copy",
    copied: "Copied",
    source: "Source code",
    issues: "Ideas and bugs",
    readme: "Full guide in the README",
    pages: {
      mumpeer: {
        title: "mumpeer",
        description: "mumpeer is a small relay for Mumcord's direct connections, for when two people can't reach each other directly or want to keep their IP address hidden.",
        lead: "A small relay for Mumcord's direct connections between users, the ones behind screen sharing, cameras, files or full-size images. Sometimes two people can't get through to each other directly, because CGNAT, a strict firewall or a network without UDP is in the way. Or they'd rather not show their IP address. Then both connect to the relay, which just passes the encrypted packets along, like a TURN server.",
        features: [
          { title: "Next to your Mumble server", body: "A community runs mumpeer next to its Mumble server, together with the relay bot `mumbot peer`. The bot announces the relay and hands out short-lived tokens. You don't change anything on the Mumble server itself." },
          { title: "Verified users only", body: "A token only works for exactly two certificates, once per side, for 120 seconds by default. The relay never forwards anywhere else and never opens connections on its own. So it's not an open proxy." },
          { title: "End-to-end encrypted", body: "Through the relay runs a separate encrypted connection between the two users, pinned to their Mumble certificates. The relay can't read it or change it. From Mumcord 0.13.0 the keys are protected against future quantum computers too, so a share recorded today can't be decrypted years from now." },
          { title: "Through almost any firewall", body: "QUIC over UDP, and where UDP is blocked, TLS over TCP. Both run on port 443 with TLS 1.3." },
          { title: "Entirely optional", body: "Mumcord works fine without bot and relay. Whether you use the relay is up to you in Mumcord. Off, only when a direct connection fails, or always." },
          { title: "Screen, cameras and plugin data", body: "One person sends once, and the relay hands it out to all viewers without looking inside. That goes for screen sharing and cameras. Up to 18 cameras can run at once, each with at most 2500 kbit/s upload, and up to 25 people can watch each broadcast. Plugin data works too, but it's off by default and gets the lowest priority." },
          { title: "Chat history in seconds", body: "From mumpeer 0.4 and Mumcord 0.11, Mumcord users fetch older chat history through the relay, from each other or from the history bot. That's 500 messages per page instead of a few kilobytes per second over the Mumble server. One history bot can serve lots of people at once." },
          { title: "You decide what is allowed", body: "In the `[uses]` section you switch images, files, screen sharing, camera, chat history and plugin data on or off one by one. You can also set limits for bandwidth, sessions and broadcasts." },
        ],
        listTitle: "What the operator can see",
        list: [
          "The IP addresses of both users of a session",
          "Which two certificates talk to each other",
          "How much data flows and when",
          "Not the contents, those are encrypted end to end. Mumcord tells you this before you use a relay",
          "Full IP addresses, full certificate hashes, tokens and packet contents never end up in the logs",
        ],
        startTitle: "Run it with Docker",
        startBody: "Put a long random secret into `.env` as `PEER_API_SECRET`, for example from `openssl rand -hex 32`. From Mumbot's relay example, save `mumpeer.example.toml` as `mumpeer.toml` and set `public_host` in it. Save `bot.example.toml` as `bot.toml` too. Then start relay and bot together:",
        startNote: "On first start the relay's fingerprint shows up in the log. The bot announces it to Mumcord, so there's nothing else to share. Open UDP and TCP on port 443. The API stays between relay and bot. Mumcord uses the relay from version 0.5.0.",
      },
      mumquiz: {
        title: "mumquiz",
        description: "mumquiz is a quiz bot for Mumble servers. It asks questions, reads the answers in chat, gives hints and hands out points.",
        lead: "A quiz bot for Mumble servers. It asks questions, reads the answers in chat, gives hints, hands out points and remembers who won. It logs in like a person, with its own certificate. That's why it runs on any standard Mumble server, no plugin and no config changes needed.",
        features: [
          { title: "The game", body: "Once enough people are in the channel, it kicks off. After a while you get a hint with a few letters, after five hints the answer. First to reach the round's score wins." },
          { title: "Generous with answers", body: "Case and punctuation don't matter. Spellings like ae and ä or ss and ß count as the same too." },
          { title: "Nice in Mumcord", body: "In Mumcord the game messages show up as message cards. In the official Mumble client they arrive as plain chat text." },
          { title: "Your own questions", body: "The questions live in a simple TOML file. If you want, a script brings over the original bot's questions." },
        ],
        listTitle: "Commands in the chat",
        list: [
          "The help, privately to you",
          "Top five of this round",
          "Top five of all time",
          "Feed the bot, or it gets hungry",
          "Reload the questions (game masters)",
          "Move to another channel (game masters)",
          "Add or remove a game master",
        ],
        startTitle: "Build and run it yourself",
        startBody: "With Rust you build the bot like this:",
        startNote: "Then join the channel “Quiz” and type `!help`. Once two people are there, the game starts.",
        credit: "The game and its messages come from zorgch/irc-quizbot (GPL-3.0). We ported it to Rust and the Mumble protocol, using the same protocol layer as Mumcord.",
      },
    },
  },
};

// Words from the translation; anything a translation lacks comes from English.
const mergeTools = (en: ToolsPage, tr: ToolsText | undefined): ToolsPage => {
  if (!tr) return en;
  const { pages, ...words } = tr;
  return {
    ...en,
    ...words,
    pages: {
      mumpeer: { ...en.pages.mumpeer, ...pages?.mumpeer },
      mumquiz: { ...en.pages.mumquiz, ...pages?.mumquiz },
    },
  };
};

export const toolsPage = localized(source, (l) => mergeTools(source.en, bundles[l]?.tools));

export interface ToolRelease {
  version: string;
  url: string;
}

const cache = new Map<string, Promise<ToolRelease | null>>();

async function load(repo: string): Promise<ToolRelease | null> {
  const id = repo;
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "mumcord-www-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=5`, { headers });
    if (!res.ok) {
      console.warn(`[tools] GitHub API answered ${res.status} for ${id}; building without release data`);
      return null;
    }
    const list = (await res.json()) as { tag_name: string; html_url: string; draft: boolean }[];
    const rel = list.find((r) => !r.draft && !isCandidate(r.tag_name));
    return rel ? { version: rel.tag_name.replace(/^v/, ""), url: rel.html_url } : null;
  } catch (err) {
    console.warn(`[tools] could not reach GitHub for ${id}; building without release data`, err);
    return null;
  }
}

/** The newest published release of a tool, or null before the first one. */
export const getToolRelease = (id: ToolId) => getRepoRelease(TOOL_REPO[id]);

/** The newest published release of any Mumcord repo ("Mumcord/hwcodec"), or null before the first one. */
export function getRepoRelease(repo: string): Promise<ToolRelease | null> {
  if (!cache.has(repo)) cache.set(repo, load(repo));
  return cache.get(repo)!;
}

// The home page: what a voice client has to get right, what Mumble alone cannot do, and privacy.
// German and English are written here; other languages come from their locale file (key "home")
// and fall back to English field by field.
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";

export interface HomeSection {
  title: string;
  body: string;
  points: string[];
}

export interface HomeCard {
  title: string;
  body: string;
}

export interface HomeText {
  hero: {
    title: string;
    lead: string;
    download: string;
    more: string;
    /** {version} and {date} are filled in from the latest release. */
    meta: string;
    chips: [string, string, string];
    shotAlt: string;
  };
  newIn: string;
  sound: HomeSection & { alt: string };
  talk: HomeSection & { alt: string };
  hear: HomeSection & { alt: string };
  any: { title: string; body: string; cols: [HomeCard, HomeCard, HomeCard] };
  more: { title: string; body: string; tag: string; cards: [HomeCard, HomeCard, HomeCard]; alts: [string, string, string]; note: string };
  privacy: { title: string; lead: string; facts: HomeCard[]; caption: string; alt: string };
  langs: { title: string; body: string; soon: string };
  download: { title: string; body: string; note: string; all: string; repo: string };
  admins: { title: string; body: string; tools: [string, string, string] };
  open: [HomeCard, HomeCard, HomeCard, HomeCard];
  final: { title: string; body: string; source: string };
}

const source: Record<"de" | "en", HomeText> = {
  de: {
    hero: {
      title: "Sprachchat für deine Leute",
      lead: "Mumcord ist ein Client für Mumble-Server: klare Sprache mit kaum Verzögerung, Push-to-Talk überall und Lautstärke für jede Person. Kostenlos, Open Source, ohne Konto und ohne Abo.",
      download: "Herunterladen",
      more: "Was Mumcord kann",
      meta: "Version {version} vom {date}, für Windows, macOS, Linux und FreeBSD",
      chips: ["Opus, 48 kHz", "Kameras Ende-zu-Ende verschlüsselt", "Bis zu 15 Server gleichzeitig"],
      shotAlt: "Das Mumcord-Fenster: Kanäle links, Chat in der Mitte, Mitglieder rechts",
    },
    newIn: "Neu in 0.11.0",
    sound: {
      title: "Klingt wie nebenan",
      body: "Mumble überträgt Sprache mit Opus und kaum Verzögerung. Mumcord filtert dazu, was nicht nach dir klingt: Lüfter, Tastatur, Hall aus den Lautsprechern.",
      points: [
        "Rauschunterdrückung in drei Stufen, die stärkste mit RNNoise",
        "Echounterdrückung, auch ohne Kopfhörer",
        "Neu in 0.11.0: Musik und Spiele aus deinen Lautsprechern bleiben aus dem Mikrofon (Beta)",
        "Musikqualität und ein Modus für niedrige Latenz",
      ],
      alt: "Einstellungen für Rauschunterdrückung, Echounterdrückung und Musikqualität",
    },
    talk: {
      title: "Sprich, wie du willst",
      body: "Push-to-Talk, Sprachaktivierung oder „Immer an“. Den Pegel für die Sprachaktivierung stellst du live am Mikrofontest ein, oder Mumcord findet ihn selbst.",
      points: [
        "Push-to-Talk mit Tasten und Maustasten, auch unter Wayland",
        "Flüstern und Rufen an einzelne Leute oder ganze Kanäle",
        "Tastenkürzel, die auch im Hintergrund und im Spiel greifen",
      ],
      alt: "Spracheinstellungen mit Mikrofontest, Sprachaktivierung und Push-to-Talk",
    },
    hear: {
      title: "Hör, wen du willst",
      body: "Jede Person hat ihre eigene Lautstärke, und wer nervt, ist nur für dich stumm. Seit 0.11.0 hörst du in einen zweiten Kanal hinein, ohne deinen zu verlassen.",
      points: [
        "Lautstärke pro Person von 0 bis 200 %, für jede Person gemerkt",
        "Zugehörte Kanäle mit eigener Lautstärke, leiser, während dein Kanal spricht",
        "Auf Wunsch eine Aufnahme, nur auf deinem Rechner",
      ],
      alt: "Kanalbaum mit dem Fenster zum Zuhören in einem anderen Kanal und Lautstärkeregler",
    },
    any: {
      title: "Läuft auf jedem Mumble-Server",
      body: "Du brauchst keinen neuen Server und kein neues Konto. Mumcord verbindet sich mit dem Mumble-Server, den deine Leute schon haben.",
      cols: [
        { title: "Nichts installieren", body: "Auf dem Server ändert sich nichts. Mumcord spricht das normale Mumble-Protokoll." },
        { title: "Gemischt im Kanal", body: "Wer beim offiziellen Mumble-Client bleibt, sitzt im selben Kanal und hört und liest alles." },
        { title: "Gleich ausprobieren", body: "Unser Testserver: `server.mumcord.app`, mit Relay und Verlaufs-Bot." },
      ],
    },
    more: {
      title: "Mehr als Mumble",
      body: "Der offizielle Mumble-Client kann Sprache und Text. Für alles andere brauchst du sonst ein zweites Programm. Mumcord hat es eingebaut.",
      tag: "Kann Mumble nicht",
      cards: [
        { title: "Bildschirm teilen", body: "Ein Fenster oder der ganze Bildschirm, mit Ton. Direkt sehen bis zu 8 Leute zu, über das Relay bis zu 25." },
        { title: "Kameras", body: "Ende-zu-Ende verschlüsselt. Direkt sehen bis zu 8 Leute zu, übers Relay gehen bis zu 18 Kameras. Den Hintergrund zeichnet Mumcord auf deinem Rechner weich." },
        { title: "Dateien teilen", body: "Zieh eine Datei bis 2 GB in den Chat. Sie geht verschlüsselt übers Relay und nie über den Mumble-Server." },
      ],
      alts: ["Ein geteilter Bildschirm in Mumcord", "Mehrere Kameras in einem Kanal", "Eine Datei im Chat, die gerade heruntergeladen wird"],
      note: "Bildschirm und Kameras laufen über eine direkte Verbindung oder über das Relay mumpeer neben dem Server, Dateien immer übers Relay. Sprache und Chat bleiben auf dem Mumble-Server, wie bei allen anderen.",
    },
    privacy: {
      title: "Deine Daten bleiben bei dir",
      lead: "Mumcord hat keine eigene Cloud. Es verbindet sich mit dem Mumble-Server deiner Leute. Womit sonst noch, zeigt dir der erste Start, und du kannst alles davon abschalten.",
      facts: [
        { title: "Kein Konto", body: "Du meldest dich mit einem Zertifikat an, das auf deinem Rechner liegt. Keine E-Mail, keine Telefonnummer." },
        { title: "Keine Telemetrie", body: "Mumcord schickt keine Nutzungsdaten. Ein Absturzbericht verlässt deinen Rechner nur, wenn du ihn selbst bestätigst." },
        { title: "IP-Adresse verborgen", body: "Direkte Verbindungen nur mit deiner Zustimmung. Mit „immer Relay“ sieht niemand im Kanal deine IP-Adresse." },
        { title: "Ende-zu-Ende verschlüsselt", body: "Kameras, Bildschirm und Dateien zwischen Mumcord-Nutzern. Das Relay leitet weiter und kann nichts lesen." },
        { title: "Private Nachrichten lokal", body: "Gespeichert nur auf deinem Rechner, je Server abschaltbar, und nie im geteilten Verlauf." },
        { title: "Plugins abgeschottet", body: "Mumcord-Plugins laufen in einer Sandbox und bekommen nur die Rechte, die du ihnen gibst." },
      ],
      caption: "Du entscheidest, wie Mumcord sich mit anderen verbindet: direkt, nur über das Relay oder gar nicht.",
      alt: "Einstellung für Verbindungen: direkt und Relay, nur Relay oder aus",
    },
    langs: {
      title: "Spricht deine Sprache",
      body: "Diese Website gibt es in 37 Sprachen, die App heute in 27 und mit 0.12.0 ebenfalls in 37. Deutsch, Englisch und Italienisch haben Muttersprachler geprüft, die anderen sind maschinell übersetzt und warten auf dich.",
      soon: "0.12",
    },
    download: {
      title: "Holen und loslegen",
      body: "Für jedes System, signiert, ohne Konto und ohne Werbung. Unter Linux und FreeBSD kommen Updates über die Paketverwaltung.",
      note: "Prüfsummen, Signaturen und SBOMs liegen bei jedem Release auf GitHub.",
      all: "Alle Downloads",
      repo: "Paket-Repository einrichten",
    },
    admins: {
      title: "Für Leute mit eigenem Server",
      body: "Mumcord braucht nichts davon. Wer einen Mumble-Server betreibt, kann ihn mit drei kleinen Diensten erweitern, jeder als Docker-Image.",
      tools: [
        "Bots für deinen Server: Musik, ein Verlauf, der nichts vergisst, Webhooks für Alarme und Ansagen für Plugins.",
        "Das Relay neben dem Server: verbirgt IP-Adressen, trägt Dateien und große Zuschauerrunden, klappt auch hinter CGNAT.",
        "Ein Quiz-Bot: stellt Fragen, gibt Tipps, zählt Punkte und merkt sich, wer gewinnt.",
      ],
    },
    open: [
      { title: "Open Source", body: "Der ganze Code liegt auf GitHub, unter AGPL-3.0. Jeder kann nachsehen, was Mumcord tut." },
      { title: "Kostenlos", body: "Kein Abo, keine Werbung, keine Bezahlfunktionen." },
      { title: "Aus der EU", body: "Gebaut in der EU, Testserver und Website stehen in der EU." },
      { title: "Website ohne Cookies", body: "Diese Seite setzt keine Cookies und lädt nichts von Dritten." },
    ],
    final: { title: "Heute Abend auf Mumcord?", body: "Lad Mumcord, trag deinen Mumble-Server ein und rede los.", source: "Quellcode" },
  },
  en: {
    hero: {
      title: "Voice chat for your people",
      lead: "Mumcord is a client for Mumble servers: clear voice with hardly any delay, push-to-talk everywhere and a volume for every person. Free, open source, no account and no subscription.",
      download: "Download",
      more: "What Mumcord does",
      meta: "Version {version} from {date}, for Windows, macOS, Linux and FreeBSD",
      chips: ["Opus, 48 kHz", "Cameras end-to-end encrypted", "Up to 15 servers at once"],
      shotAlt: "The Mumcord window: channels on the left, chat in the middle, members on the right",
    },
    newIn: "New in 0.11.0",
    sound: {
      title: "Sounds like next door",
      body: "Mumble sends voice with Opus and hardly any delay. Mumcord filters out what doesn't sound like you: fans, keyboard, echo from the speakers.",
      points: [
        "Noise suppression in three levels, the strongest with RNNoise",
        "Echo cancellation, even without headphones",
        "New in 0.11.0: music and games from your speakers stay out of the microphone (beta)",
        "Music quality and a low-latency mode",
      ],
      alt: "Settings for noise suppression, echo cancellation and music quality",
    },
    talk: {
      title: "Talk the way you like",
      body: "Push-to-talk, voice activation or “Always on”. You set the voice activation level live on the microphone test, or Mumcord finds it on its own.",
      points: [
        "Push-to-talk with keys and mouse buttons, on Wayland too",
        "Whisper and shout to single people or whole channels",
        "Hotkeys that work in the background and in games",
      ],
      alt: "Voice settings with microphone test, voice activation and push-to-talk",
    },
    hear: {
      title: "Hear who you want",
      body: "Every person has their own volume, and whoever annoys you is muted just for you. Since 0.11.0 you can listen in on a second channel without leaving yours.",
      points: [
        "Volume per person from 0 to 200 %, remembered for each person",
        "Listened channels with their own volume, quieter while your channel talks",
        "A recording if you want one, only on your computer",
      ],
      alt: "Channel tree with the popover for listening to another channel and its volume slider",
    },
    any: {
      title: "Runs on any Mumble server",
      body: "You need no new server and no new account. Mumcord connects to the Mumble server your people already have.",
      cols: [
        { title: "Nothing to install", body: "Nothing changes on the server. Mumcord speaks the standard Mumble protocol." },
        { title: "Mixed in one channel", body: "Whoever stays with the official Mumble client sits in the same channel and hears and reads everything." },
        { title: "Try it now", body: "Our test server: `server.mumcord.app`, with relay and history bot." },
      ],
    },
    more: {
      title: "More than Mumble",
      body: "The official Mumble client does voice and text. For everything else you would need a second program. Mumcord has it built in.",
      tag: "Mumble can't",
      cards: [
        { title: "Screen sharing", body: "One window or the whole screen, with sound. Up to 8 people watch over a direct connection, up to 25 through the relay." },
        { title: "Cameras", body: "End-to-end encrypted. Up to 8 people watch over a direct connection, up to 18 cameras work through the relay. Mumcord blurs the background on your computer." },
        { title: "File sharing", body: "Drop a file of up to 2 GB into the chat. It goes encrypted through the relay and never through the Mumble server." },
      ],
      alts: ["A shared screen in Mumcord", "Several cameras in one channel", "A file in the chat being downloaded"],
      note: "Screens and cameras use a direct connection or the mumpeer relay next to the server, files always the relay. Voice and chat stay on the Mumble server, as for everyone else.",
    },
    privacy: {
      title: "Your data stays with you",
      lead: "Mumcord has no cloud of its own. It connects to your people's Mumble server. What else it connects to, the first start shows you, and you can switch all of it off.",
      facts: [
        { title: "No account", body: "You log in with a certificate that lives on your computer. No email, no phone number." },
        { title: "No telemetry", body: "Mumcord sends no usage data. A crash report leaves your computer only after you confirm it yourself." },
        { title: "IP address hidden", body: "Direct connections only with your consent. With “always relay”, nobody in the channel sees your IP address." },
        { title: "End-to-end encrypted", body: "Cameras, screens and files between Mumcord users. The relay passes them on and can't read anything." },
        { title: "Private messages stay local", body: "Stored only on your computer, can be switched off per server, and never in the shared history." },
        { title: "Plugins sandboxed", body: "Mumcord plugins run in a sandbox and only get the rights you give them." },
      ],
      caption: "You decide how Mumcord connects to others: directly, only through the relay or not at all.",
      alt: "Connection setting: direct and relay, relay only or off",
    },
    langs: {
      title: "Speaks your language",
      body: "This website comes in 37 languages, the app in 27 today and in 37 with 0.12.0. German, English and Italian are reviewed by native speakers; the others are machine-translated and waiting for you.",
      soon: "0.12",
    },
    download: {
      title: "Get it and go",
      body: "For every system, signed, no account and no ads. On Linux and FreeBSD, updates come through the package manager.",
      note: "Checksums, signatures and SBOMs come with every release on GitHub.",
      all: "All downloads",
      repo: "Set up the package repository",
    },
    admins: {
      title: "For people with their own server",
      body: "Mumcord needs none of this. If you run a Mumble server, you can extend it with three small services, each a Docker image.",
      tools: [
        "Bots for your server: music, a history that forgets nothing, webhooks for alerts and announcements for plugins.",
        "The relay next to the server: hides IP addresses, carries files and big audiences, works behind CGNAT too.",
        "A quiz bot: asks questions, gives hints, counts points and remembers who wins.",
      ],
    },
    open: [
      { title: "Open source", body: "All the code is on GitHub, under AGPL-3.0. Anyone can check what Mumcord does." },
      { title: "Free", body: "No subscription, no ads, no paid features." },
      { title: "From the EU", body: "Built in the EU; the test server and this website are hosted in the EU." },
      { title: "No cookies here", body: "This website sets no cookies and loads nothing from third parties." },
    ],
    final: { title: "Tonight on Mumcord?", body: "Get Mumcord, add your Mumble server and start talking.", source: "Source code" },
  },
};

export type HomeTextBundle = DeepPartial<HomeText>;
type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? U[] | DeepPartial<U>[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

/** Objects merge key by key; arrays and strings from the translation replace English when present. */
function merge<T>(en: T, tr: unknown): T {
  if (tr === undefined || tr === null) return en;
  if (Array.isArray(en)) return (Array.isArray(tr) && tr.length === en.length ? en.map((x, i) => merge(x, tr[i])) : en) as T;
  if (typeof en === "object" && en !== null) {
    const out: Record<string, unknown> = { ...(en as Record<string, unknown>) };
    for (const k of Object.keys(out)) out[k] = merge(out[k], (tr as Record<string, unknown>)[k]);
    return out as T;
  }
  return (typeof tr === typeof en ? tr : en) as T;
}

export const homeText = localized(source, (l) => merge(source.en, bundles[l]?.home));

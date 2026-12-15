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
  more: { title: string; body: string; tag: string; cards: HomeCard[]; alts: string[]; note: string };
  privacy: { title: string; lead: string; facts: HomeCard[]; caption: string; alt: string };
  langs: { title: string; body: string; soon: string };
  download: { title: string; body: string; note: string; all: string; repo: string };
  admins: { title: string; body: string; tools: [string, string, string] };
  open: [HomeCard, HomeCard, HomeCard, HomeCard];
  final: { title: string; body: string; source: string };
  /** The block that points to the share page. */
  tell: { title: string; body: string; cta: string };
}

const source: Record<"de" | "en", HomeText> = {
  de: {
    hero: {
      title: "Mumble, aber in <em>geil</em>",
      lead: "Mumcord ist ein Client für Mumble-Server. Die Sprache kommt klar und fast ohne Verzögerung an, Push-to-Talk geht überall, und jede Person bekommt ihre eigene Lautstärke. Kostenlos und Open Source, ohne Konto und ohne Abo.",
      download: "Herunterladen",
      more: "Was Mumcord kann",
      meta: "Version {version} vom {date}, für Windows, macOS, Linux und FreeBSD",
      chips: ["Opus, 48 kHz", "Kameras Ende-zu-Ende verschlüsselt", "Bis zu 15 Server gleichzeitig"],
      shotAlt: "Das Mumcord-Fenster: Kanäle links, Chat in der Mitte, Mitglieder rechts",
    },
    newIn: "Neu in 0.11.0",
    sound: {
      title: "Klingt wie nebenan",
      body: "Sprache läuft bei Mumble über Opus und kommt fast ohne Verzögerung an. Mumcord filtert obendrein raus, was nicht nach dir klingt. Den Lüfter, der beim Zocken hochdreht, zum Beispiel, oder den Hall aus den Lautsprechern und das Klappern der Tastatur.",
      points: [
        "Rauschunterdrückung in drei Stufen, die stärkste mit RNNoise",
        "Echounterdrückung, auch ohne Kopfhörer",
        "Neu in 0.11.0: Musik und Spielsound aus deinen Lautsprechern landen nicht mehr im Mikrofon",
        "Musikqualität und ein Modus für niedrige Latenz",
      ],
      alt: "Einstellungen für Rauschunterdrückung, Echounterdrückung und Musikqualität",
    },
    talk: {
      title: "Sprich, wie du willst",
      body: "Push-to-Talk, Sprachaktivierung oder „Immer an“, such's dir aus. Den Pegel für die Sprachaktivierung stellst du live beim Mikrofontest ein. Oder du lässt Mumcord ihn selbst finden.",
      points: [
        "Push-to-Talk mit jeder Taste und Maustaste, auch unter Wayland",
        "Flüstern und Rufen an einzelne Leute oder ganze Kanäle",
        "Tastenkürzel greifen auch, wenn Mumcord im Hintergrund liegt und du mitten im Spiel bist",
      ],
      alt: "Spracheinstellungen mit Mikrofontest, Sprachaktivierung und Push-to-Talk",
    },
    hear: {
      title: "Hör, wen du willst",
      body: "Jede Person hat ihre eigene Lautstärke. Und wer nervt, ist eben nur für dich stumm. Seit 0.11.0 kannst du außerdem in einen zweiten Kanal reinhören, ohne deinen zu verlassen.",
      points: [
        "Lautstärke pro Person von 0 bis 200 %, für jede Person gemerkt",
        "Zugehörte Kanäle haben eine eigene Lautstärke und werden leiser, wenn in deinem Kanal jemand redet",
        "Aufnehmen, wenn du willst, und zwar nur auf deinem Rechner",
      ],
      alt: "Kanalbaum mit dem Fenster zum Zuhören in einem anderen Kanal und Lautstärkeregler",
    },
    any: {
      title: "Läuft auf jedem Mumble-Server",
      body: "Neuer Server, neues Konto? Brauchst du beides nicht. Mumcord verbindet sich mit dem Mumble-Server, den deine Leute sowieso schon haben.",
      cols: [
        { title: "Nichts installieren", body: "Am Server ändert sich nichts. Mumcord spricht ganz normales Mumble-Protokoll." },
        { title: "Gemischt im Kanal", body: "Der Kumpel, der beim offiziellen Mumble-Client bleibt, sitzt mit im selben Kanal und hört und liest alles." },
        { title: "Gleich ausprobieren", body: "Unser Testserver ist `server.mumcord.app`. Relay und Verlaufs-Bot laufen da schon." },
      ],
    },
    more: {
      title: "Mehr als Mumble",
      body: "Der offizielle Mumble-Client kann Sprache und Text. Für alles andere brauchst du sonst noch ein zweites Programm. Bei Mumcord ist es schon eingebaut.",
      tag: "Kann Mumble nicht",
      cards: [
        { title: "Bildschirm teilen", body: "Ein Fenster oder gleich der ganze Bildschirm, mit Ton. Über eine direkte Verbindung schauen bis zu 8 Leute zu, übers Relay bis zu 25." },
        { title: "Kameras", body: "Ende-zu-Ende verschlüsselt. Direkt schauen bis zu 8 Leute zu, übers Relay gehen bis zu 18 Kameras. Den Hintergrund zeichnet Mumcord weich, und zwar auf deinem Rechner." },
        { title: "Dateien teilen", body: "Zieh eine Datei bis 2 GB in den Chat. Sie geht verschlüsselt übers Relay, nie über den Mumble-Server." },
        { title: "Emoji und Reaktionen", body: "Seit 0.12.0 reagierst du mit einem Emoji auf eine Nachricht, im Kanal und im privaten Chat. Wer mit dem Mumble-Client da ist, sieht davon nichts." },
      ],
      alts: ["Ein geteilter Bildschirm in Mumcord", "Mehrere Kameras in einem Kanal", "Eine Datei im Chat, die gerade heruntergeladen wird", "Chat mit Reaktions-Chips unter zwei Nachrichten"],
      note: "Bildschirm und Kameras laufen direkt oder über mumpeer, das Relay neben dem Server. Dateien gehen immer übers Relay. Sprache und Chat bleiben wie bei allen anderen auf dem Mumble-Server.",
    },
    privacy: {
      title: "Deine Daten bleiben bei dir",
      lead: "Eine eigene Cloud hat Mumcord nicht. Es redet mit dem Mumble-Server deiner Leute. Womit sonst noch, zeigt dir der erste Start, und alles davon kannst du abschalten.",
      facts: [
        { title: "Kein Konto", body: "Du meldest dich mit einem Zertifikat an, das auf deinem Rechner liegt. E-Mail oder Telefonnummer will niemand von dir." },
        { title: "Telemetrie nur mit deinem Ja", body: "Nutzungsdaten schickt Mumcord nur, wenn du die Datenspende einschaltest, und die ist anfangs aus. Ein Absturzbericht verlässt deinen Rechner nur, wenn du ihn selbst bestätigst." },
        { title: "IP-Adresse verborgen", body: "Direkte Verbindungen gibt's nur, wenn du zustimmst. Mit „immer Relay“ sieht niemand im Kanal deine IP-Adresse." },
        { title: "Ende-zu-Ende verschlüsselt", body: "Gilt für Kameras, Bildschirm und Dateien zwischen Mumcord-Nutzern. Das Relay reicht nur weiter und kann nichts davon lesen." },
        { title: "Private Nachrichten lokal", body: "Die liegen nur auf deinem Rechner und landen nie im geteilten Verlauf. Abschalten kannst du das Speichern je Server." },
        { title: "Plugins abgeschottet", body: "Mumcord-Plugins laufen in einer Sandbox und bekommen nur die Rechte, die du ihnen gibst." },
      ],
      caption: "Du entscheidest, wie Mumcord sich mit anderen verbindet. Direkt, nur über das Relay oder gar nicht.",
      alt: "Einstellung für Verbindungen: direkt und Relay, nur Relay oder aus",
    },
    langs: {
      title: "Spricht deine Sprache",
      body: "Diese Website gibt's in 37 Sprachen, und seit 0.12.0 spricht auch die App alle 37. Deutsch, Englisch und Italienisch haben Muttersprachler geprüft. Der Rest ist maschinell übersetzt und wartet darauf, dass du mal drüberschaust.",
      soon: "0.12",
    },
    download: {
      title: "Holen und loslegen",
      body: "Gibt's für jedes System, signiert, ohne Konto und ohne Werbung. Unter Linux und FreeBSD kommen die Updates über die Paketverwaltung.",
      note: "Prüfsummen, Signaturen und SBOMs findest du bei jedem Release auf GitHub.",
      all: "Alle Downloads",
      repo: "Paket-Repository einrichten",
    },
    admins: {
      title: "Für Leute mit eigenem Server",
      body: "Mumcord selbst braucht nichts davon. Aber wenn du einen Mumble-Server betreibst, kannst du ihn mit drei kleinen Diensten aufbohren. Jeder kommt als Docker-Image.",
      tools: [
        "Bots für deinen Server. Die spielen Musik, führen einen Verlauf, der nichts vergisst, und bringen Webhooks für Alarme und Ansagen für Plugins mit.",
        "Das Relay neben dem Server. Es verbirgt IP-Adressen, trägt Dateien und große Zuschauerrunden und klappt auch hinter CGNAT.",
        "Ein Quiz-Bot, der Fragen stellt, Tipps gibt, Punkte zählt und sich merkt, wer gewinnt.",
      ],
    },
    open: [
      { title: "Open Source", body: "Der ganze Code liegt unter AGPL-3.0 auf GitHub. Wer will, kann nachsehen, was Mumcord tut." },
      { title: "Kostenlos", body: "Kein Abo, keine Werbung, nichts, wofür du extra zahlst." },
      { title: "Aus der EU", body: "In der EU gebaut. Testserver und Website stehen auch in der EU." },
      { title: "Website ohne Cookies", body: "Diese Seite setzt keine Cookies und lädt nichts von Dritten nach." },
    ],
    final: { title: "Heute Abend auf Mumcord?", body: "Lad dir Mumcord, trag deinen Mumble-Server ein und leg los.", source: "Quellcode" },
    tell: { title: "Sag's deinen Leuten", body: "Mumcord hat kein Werbebudget. Wenn's dir gefällt, erzähl es weiter. Links, Texte und Bilder dafür liegen schon bereit.", cta: "Mumcord teilen" },
  },
  en: {
    hero: {
      title: "Mumble got a <em>glow-up</em>",
      lead: "Mumcord is a client for Mumble servers. Voice comes through clear with hardly any delay, push-to-talk works everywhere, and everyone gets their own volume. Free and open source, no account, no subscription.",
      download: "Download",
      more: "What Mumcord does",
      meta: "Version {version} from {date}, for Windows, macOS, Linux and FreeBSD",
      chips: ["Opus, 48 kHz", "Cameras end-to-end encrypted", "Up to 15 servers at once"],
      shotAlt: "The Mumcord window: channels on the left, chat in the middle, members on the right",
    },
    newIn: "New in 0.11.0",
    sound: {
      title: "Sounds like next door",
      body: "Mumble sends voice with Opus, with hardly any delay. On top of that, Mumcord filters out whatever doesn't sound like you. The fan that spins up mid-game, say, or echo from your speakers and the clatter of your keyboard.",
      points: [
        "Noise suppression in three levels, the strongest one using RNNoise",
        "Echo cancellation, even without headphones",
        "New in 0.11.0: music and game audio from your speakers stays out of your mic",
        "Music quality and a low-latency mode",
      ],
      alt: "Settings for noise suppression, echo cancellation and music quality",
    },
    talk: {
      title: "Talk the way you like",
      body: "Push-to-talk, voice activation or “Always on”, your pick. You set the voice activation level live during the microphone test, or let Mumcord find it on its own.",
      points: [
        "Push-to-talk on any key or mouse button, on Wayland too",
        "Whisper and shout to single people or whole channels",
        "Hotkeys work with Mumcord in the background and you in the middle of a game",
      ],
      alt: "Voice settings with microphone test, voice activation and push-to-talk",
    },
    hear: {
      title: "Hear who you want",
      body: "Everyone gets their own volume, and whoever's annoying you is muted just for you. Since 0.11.0 you can also listen in on a second channel without leaving yours.",
      points: [
        "Volume per person from 0 to 200 %, remembered for each of them",
        "Listened channels have their own volume and get quieter when someone in your channel talks",
        "Record if you want to, only on your computer",
      ],
      alt: "Channel tree with the popover for listening to another channel and its volume slider",
    },
    any: {
      title: "Runs on any Mumble server",
      body: "New server, new account? You don't need either. Mumcord connects to the Mumble server your people already use.",
      cols: [
        { title: "Nothing to install", body: "Nothing changes on the server. Mumcord speaks the regular Mumble protocol." },
        { title: "Mixed in one channel", body: "Your friend who sticks with the official Mumble client sits in the same channel and hears and reads everything." },
        { title: "Try it now", body: "Our test server is `server.mumcord.app`. The relay and the history bot are already running there." },
      ],
    },
    more: {
      title: "More than Mumble",
      body: "The official Mumble client does voice and text. For anything else you'd usually need a second program. Mumcord has it built in.",
      tag: "Mumble can't",
      cards: [
        { title: "Screen sharing", body: "One window or the whole screen, with sound. Up to 8 people can watch over a direct connection, up to 25 through the relay." },
        { title: "Cameras", body: "End-to-end encrypted. Up to 8 people watch over a direct connection, and up to 18 cameras work through the relay. Mumcord blurs your background right on your computer." },
        { title: "File sharing", body: "Drop a file of up to 2 GB into the chat. It travels encrypted through the relay, never through the Mumble server." },
        { title: "Emoji and reactions", body: "Since 0.12.0 you can react to a message with an emoji, in channels and in private chats. People on the Mumble client don't see any of it." },
      ],
      alts: ["A shared screen in Mumcord", "Several cameras in one channel", "A file in the chat being downloaded", "Chat with reaction chips under two messages"],
      note: "Screens and cameras go over a direct connection or through mumpeer, the relay next to the server. Files always take the relay. Voice and chat stay on the Mumble server, same as for everyone else.",
    },
    privacy: {
      title: "Your data stays with you",
      lead: "There's no Mumcord cloud. The app talks to your people's Mumble server. Anything else it connects to is shown to you on first start, and you can switch all of it off.",
      facts: [
        { title: "No account", body: "You log in with a certificate that lives on your computer. Nobody asks for your email or phone number." },
        { title: "Telemetry only if you say yes", body: "Mumcord only sends usage data if you turn on the data donation, and that's off to start with. A crash report only leaves your computer once you've confirmed it yourself." },
        { title: "IP address hidden", body: "Direct connections only happen with your consent. With “always relay”, nobody in the channel sees your IP address." },
        { title: "End-to-end encrypted", body: "Covers cameras, screens and files between Mumcord users. The relay just passes them on and can't read any of it." },
        { title: "Private messages stay local", body: "They're stored only on your computer and never end up in the shared history. You can turn storing them off per server." },
        { title: "Plugins sandboxed", body: "Mumcord plugins run in a sandbox and only get the permissions you give them." },
      ],
      caption: "You decide how Mumcord connects to others. Directly, only through the relay, or not at all.",
      alt: "Connection setting: direct and relay, relay only or off",
    },
    langs: {
      title: "Speaks your language",
      body: "This website comes in 37 languages, and since 0.12.0 the app speaks all 37 too. Native speakers checked German, English and Italian. The rest is machine-translated and could use a look from you.",
      soon: "0.12",
    },
    download: {
      title: "Get it and go",
      body: "For every system, signed, no account and no ads. On Linux and FreeBSD, updates come through your package manager.",
      note: "You'll find checksums, signatures and SBOMs with every release on GitHub.",
      all: "All downloads",
      repo: "Set up the package repository",
    },
    admins: {
      title: "For people with their own server",
      body: "Mumcord doesn't need any of this. But if you run a Mumble server, you can add three small services to it, each one a Docker image.",
      tools: [
        "Bots for your server. They play music, keep a history that forgets nothing, and bring webhooks for alerts and announcements for plugins.",
        "The relay that sits next to your server. It hides IP addresses, carries files and big audiences, and works behind CGNAT too.",
        "A quiz bot that asks questions, gives hints, keeps score and remembers who won.",
      ],
    },
    open: [
      { title: "Open source", body: "All the code is on GitHub under AGPL-3.0, so anyone can check what Mumcord does." },
      { title: "Free", body: "No subscription, no ads, nothing you have to pay extra for." },
      { title: "From the EU", body: "Built in the EU. The test server and this website are hosted in the EU too." },
      { title: "No cookies here", body: "This website sets no cookies and loads nothing from third parties." },
    ],
    final: { title: "Tonight on Mumcord?", body: "Grab Mumcord, add your Mumble server and start talking.", source: "Source code" },
    tell: { title: "Tell your friends", body: "Mumcord has no ad budget. If you like it, pass it on. The links, texts and images for that are ready.", cta: "Share Mumcord" },
  },
};

export type HomeTextBundle = DeepPartial<HomeText>;
type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? U[] | DeepPartial<U>[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

/** Objects merge key by key; arrays and strings from the translation replace English when present. */
function merge<T>(en: T, tr: unknown): T {
  if (tr === undefined || tr === null) return en;
  // A translation made before an item was appended keeps its items; English fills in the new ones.
  if (Array.isArray(en)) return (Array.isArray(tr) && tr.length <= en.length ? en.map((x, i) => merge(x, tr[i])) : en) as T;
  if (typeof en === "object" && en !== null) {
    const out: Record<string, unknown> = { ...(en as Record<string, unknown>) };
    for (const k of Object.keys(out)) out[k] = merge(out[k], (tr as Record<string, unknown>)[k]);
    return out as T;
  }
  return (typeof tr === typeof en ? tr : en) as T;
}

export const homeText = localized(source, (l) => merge(source.en, bundles[l]?.home));

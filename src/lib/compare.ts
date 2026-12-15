// The feature comparison: the official Mumble client, Mumcord on any Mumble server, Mumcord
// with a mumpeer relay next to the server, and the phone app. Cells are the same in every language; the words come
// from German, English or a translation (missing rows fall back to English).
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";

/** y = yes, p = partly, s = coming soon (the note says when), n = no, for Mumble · Mumcord · Mumcord with mumpeer. */
type Cell = "y" | "p" | "s" | "n";
export type Cells = `${Cell}${Cell}${Cell}`;

export const COMPARE_CELLS: Record<string, Record<string, Cells>> = {
  voice: {
    "low-latency-opus-voice-through-the-mumbl": "yyy",
    "push-to-talk-with-keys-and-mouse-buttons": "yyy",
    "noise-suppression-and-echo-cancellation": "yyy",
    "whisper-and-shout-to-people-or-channels": "yyy",
    "music-quality-and-low-latency-mode": "yyy",
    "always-transmit": "yyy",
    "listen-to-a-channel-s-voice-without-join": "yyy",
    "recording-conversations": "yyy",
    "keep-other-applications-out-of-the-mic": "nyy",
    "lower-other-applications-while-people-t": "yyy",
  },
  chat: {
    "text-chat-with-images": "yyy",
    "markdown-formatting": "yyy",
    "link-previews-and-youtube-twitch-music-e": "nyy",
    "replies-and-quotes": "nyy",
    "mentions-with-their-own-notification": "nyy",
    "read-and-write-in-channels-you-are-not-i": "nyy",
    "edit-and-delete-your-own-messages": "nyy",
    "emoji-picker-and-reactions": "nyy",
    "chat-history-from-before-you-joined": "npp",
    "private-conversations-kept-across-sessio": "nyy",
    "text-to-speech-for-messages": "yyy",
  },
  media: {
    "full-size-images": "npy",
    "file-sharing": "nny",
    "screen-sharing-with-sound": "npy",
    "camera": "npy",
    "youtube-watch-party": "nyy",
  },
  privacy: {
    "several-servers-connected-at-once": "nyy",
    "ip-address-hidden-from-other-users": "yyy",
    "sharing-works-behind-cgnat-or-strict-fir": "npy",
    "several-identities-certificates": "pyy",
    "block-people-across-servers": "pyy",
    "control-who-may-send-private-messages": "nyy",
    "no-telemetry": "pyy",
  },
  plugins: {
    "positional-audio-in-games": "yyy",
    "in-game-overlay": "yyy",
    "mumble-plugins": "yyy",
    "mumcord-plugins": "nyy",
    "polls-dice-and-mini-games-in-the-channel": "nyy",
    "large-plugin-game-data": "npy",
    "control-from-scripts": "yyy",
  },
  admin: {
    "permissions-acl-and-groups-editor": "yyy",
    "kick-ban-and-ban-list": "yyy",
    "ban-by-certificate-or-ip-address-alone": "pyy",
    "access-tokens-per-server": "yyy",
    "registered-users": "yyy",
    "create-edit-link-and-move-channels": "yyy",
    "admin-commands-in-the-chat-kick-move": "nyy",
    "server-defined-actions-in-the-menus": "yyy",
    "notice-about-outdated-mumbot-and-mumpeer": "nyy",
  },
  platforms: {
    "windows": "yyy",
    "macos": "yyy",
    "linux": "yyy",
    "freebsd": "pyy",
    "android-and-ios": "nyy",
    "works-with-any-standard-mumble-server": "yyy",
  },
};

/** The phone app, the fourth column: y, p or n per row id (Mumcord Mobile 0.2.0). A row that is missing counts as no. */
export const MOBILE_COLUMN = "Mumcord Mobile";
export const COMPARE_MOBILE: Record<string, Cell> = {
  "low-latency-opus-voice-through-the-mumbl": "y",
  "push-to-talk-with-keys-and-mouse-buttons": "p",
  "noise-suppression-and-echo-cancellation": "y",
  "whisper-and-shout-to-people-or-channels": "y",
  "music-quality-and-low-latency-mode": "y",
  "always-transmit": "y",
  "text-chat-with-images": "y",
  "markdown-formatting": "y",
  "link-previews-and-youtube-twitch-music-e": "y",
  "replies-and-quotes": "y",
  "mentions-with-their-own-notification": "y",
  "edit-and-delete-your-own-messages": "y",
  "emoji-picker-and-reactions": "y",
  "private-conversations-kept-across-sessio": "y",
  "file-sharing": "y",
  "screen-sharing-with-sound": "p",
  "camera": "y",
  "ip-address-hidden-from-other-users": "y",
  "sharing-works-behind-cgnat-or-strict-fir": "y",
  "several-identities-certificates": "y",
  "block-people-across-servers": "y",
  "control-who-may-send-private-messages": "y",
  "no-telemetry": "y",
  "kick-ban-and-ban-list": "p",
  "ban-by-certificate-or-ip-address-alone": "p",
  "access-tokens-per-server": "p",
  "android-and-ios": "y",
  "works-with-any-standard-mumble-server": "y",
};

/** Cells with a footnote mark (column 0 Mumble, 1 Mumcord, 2 with mumpeer); the row note is the footnote. */
export const COMPARE_FOOT: Record<string, number[]> = { "ip-address-hidden-from-other-users": [1] };

export interface CompareRow {
  id: string;
  feature: string;
  note?: string;
  /** What is different in the phone app, shown under the note. */
  mobile?: string;
}

export interface CompareGroup {
  id: string;
  title: string;
  rows: CompareRow[];
}

export interface ComparePage {
  title: string;
  description: string;
  label: string;
  intro: string;
  /** Column heads: name and one line under it. */
  columns: { name: string; sub: string }[];
  yes: string;
  partly: string;
  no: string;
  soon: string;
  legend: string;
  groups: CompareGroup[];
  outroTitle: string;
  outroBody: string;
  download: string;
  relay: string;
  asOf: string;
}

const source: Record<"de" | "en", ComparePage> = {
  de: {
    title: "Mumble, Mumcord und mumpeer im Vergleich",
    description: "Was der offizielle Mumble-Client kann, was Mumcord auf jedem Server dazulegt und wofür du das Relay mumpeer brauchst. Sprache, Chat, Teilen, Privatsphäre.",
    label: "Vergleich",
    intro: "Mumcord läuft auf jedem normalen Mumble-Server. Dein Kumpel, der beim offiziellen Client bleibt, sitzt also trotzdem mit im Kanal. Für ein paar Sachen brauchst du zusätzlich das Relay mumpeer neben dem Server, zum Beispiel um Dateien zu teilen oder deine IP-Adresse zu verbergen.",
    columns: [
      { name: "Mumble", sub: "Offizieller Client 1.5" },
      { name: "Mumcord", sub: "Auf jedem Mumble-Server" },
      { name: "Mumcord + mumpeer", sub: "Mit Relay neben dem Server" },
    ],
    yes: "Ja",
    partly: "Teilweise",
    no: "Nein",
    soon: "Kommt bald",
    legend: "Teilweise heißt, es gibt einen Haken. Der steht unter der Zeile.",
    groups: [
      { id: "voice", title: "Sprache", rows: [
        { id: "low-latency-opus-voice-through-the-mumbl", feature: "Sprache mit Opus und niedriger Latenz über den Mumble-Server", note: "Sprache läuft nie übers Relay." },
        { id: "push-to-talk-with-keys-and-mouse-buttons", feature: "Push-to-Talk mit Tasten und Maustasten", note: "Mumcord kann das auch unter Wayland, übers Shortcuts-Portal.", mobile: "Auf dem Handy ist das ein Knopf auf dem Bildschirm, den du gedrückt hältst. Tasten oder Maustasten kannst du nicht belegen." },
        { id: "noise-suppression-and-echo-cancellation", feature: "Rauschunterdrückung und Echounterdrückung", note: "Mumble nimmt Speex oder RNNoise. In Mumcord wählst du zwischen Leicht, Standard und Erweitert (RNNoise-Modell von 2024)." },
        { id: "whisper-and-shout-to-people-or-channels", feature: "Flüstern und Rufen an Leute oder Kanäle" },
        { id: "music-quality-and-low-latency-mode", feature: "Musikqualität und Modus für niedrige Latenz", note: "In Mumble stellst du Bitrate und Paketgröße in den Audio-Einstellungen ein. In Mumcord ist es ein Schalter, und Kanäle können eigene Vorgaben haben." },
        { id: "always-transmit", feature: "Dauerhaft senden", note: "Heißt in Mumble „Kontinuierlich“ und in Mumcord seit 0.10.0 „Immer an“." },
        { id: "listen-to-a-channel-s-voice-without-join", feature: "Einem Kanal zuhören, ohne ihn zu betreten", note: "In Mumble heißt das Channel Listener. Mumcord kann's seit 0.11.0, mit eigener Lautstärke je Kanal, die auf Wunsch leiser wird, während in deinem Kanal jemand spricht." },
        { id: "recording-conversations", feature: "Gespräche aufnehmen", note: "Mumble hat einen Mehrspur-Rekorder eingebaut. Mumcord nimmt seit 0.11.0 auf, als eine Datei oder eine pro Person, und zwar nur auf deinem Computer." },
        { id: "keep-other-applications-out-of-the-mic", feature: "Ton anderer Programme aus dem Mikrofon halten", note: "Musik, Videos und Spiele auf deinem Rechner hören die anderen nicht mit, auch wenn du ohne Kopfhörer dasitzt. Unter Linux seit 0.11.0, unter Windows und macOS seit 0.12.0." },
        { id: "lower-other-applications-while-people-t", feature: "Andere Programme leiser, während jemand spricht", note: "Im offiziellen Client heißt das „Attenuate other applications“. Mumcord kann's seit 0.12.0, unter Linux und Windows. macOS lässt es nicht zu." },
      ] },
      { id: "chat", title: "Chat", rows: [
        { id: "text-chat-with-images", feature: "Text-Chat mit Bildern", note: "In Mumble muss ein Bild unter die Nachrichtengrenze des Servers passen." },
        { id: "markdown-formatting", feature: "Markdown-Formatierung", note: "Mumcord hebt dazu Code hervor und hat eine Formatierungsleiste." },
        { id: "link-previews-and-youtube-twitch-music-e", feature: "Link-Vorschauen und eingebettete YouTube-, Twitch- und Musik-Player", note: "Die lädt Mumcord selbst. Willst du das nicht, schaltest du es ab." },
        { id: "replies-and-quotes", feature: "Antworten und Zitate", note: "Wer den offiziellen Client nutzt, sieht ein lesbares Zitat." },
        { id: "mentions-with-their-own-notification", feature: "@Erwähnungen mit eigener Benachrichtigung", note: "Andere Mumble-Clients sehen nur den Text.", mobile: "Benachrichtigungen kommen nur, solange du verbunden bist." },
        { id: "read-and-write-in-channels-you-are-not-i", feature: "In Kanälen lesen und schreiben, in denen du nicht bist", note: "Klick aufs Augen-Symbol, dann folgst du dem Kanal." },
        { id: "edit-and-delete-your-own-messages", feature: "Eigene Nachrichten bearbeiten und löschen", note: "Seit 0.11.0, 24 Stunden lang. Wer offline war, bekommt später die neue Fassung. Offizielle Clients sehen nur die erste." },
        { id: "emoji-picker-and-reactions", feature: "Emoji-Auswahl und Reaktionen auf Nachrichten", note: "Seit Mumcord 0.12.0, in Kanälen und privaten Chats. Mumble-Nutzer sehen Emoji als normale Zeichen und Reaktionen gar nicht." },
        { id: "chat-history-from-before-you-joined", feature: "Chatverlauf von vor deinem Beitritt", note: "Mumcord-Nutzer und der Verlaufs-Bot von Mumbot reichen den Kanalverlauf weiter. Seit 0.11.0 ohne 7-Tage-Grenze und mit Suche. Über eine direkte Verbindung oder das Relay ist er in Sekunden da statt in Minuten." },
        { id: "private-conversations-kept-across-sessio", feature: "Private Unterhaltungen bleiben erhalten", note: "Liegen nur auf deinem Computer. Pro Server kannst du das abschalten." },
        { id: "text-to-speech-for-messages", feature: "Nachrichten vorlesen lassen", note: "Mumcord seit 0.11.0. Nutzt die Sprachausgabe deines Systems statt eines Cloud-Diensts und liest auch Ereignisse vor." },
      ] },
      { id: "media", title: "Medien und Teilen", rows: [
        { id: "full-size-images", feature: "Bilder in voller Größe", note: "Ohne Relay geht das nur über eine direkte Verbindung, und dabei sieht der Absender deine IP-Adresse. Offizielle Clients sehen die Vorschau." },
        { id: "file-sharing", feature: "Dateien teilen", note: "Bis 2 GB, immer übers Relay. Die Datei landet nie auf dem Mumble-Server." },
        { id: "screen-sharing-with-sound", feature: "Bildschirm teilen mit Ton", note: "Direkt können bis zu 8 Leute zuschauen. Jeder bekommt eine eigene Kopie und sieht deine IP-Adresse. Übers Relay sind es bis zu 25, und deine IP-Adresse bleibt verborgen.", mobile: "Du kannst Bildschirmfreigaben mit Ton zuschauen, aber den Bildschirm des Handys nicht teilen." },
        { id: "camera", feature: "Kamera", note: "Direkt bis zu 8 Zuschauer. Übers Relay bis zu 18 Kameras mit je 25 Zuschauern. Ende-zu-Ende-verschlüsselt ist beides.", mobile: "Du siehst Kameras und teilst die vordere oder hintere Kamera des Handys. Sie pausiert, solange die App im Hintergrund ist." },
        { id: "youtube-watch-party", feature: "YouTube-Watch-Party", note: "Läuft synchron über den Mumble-Server, ein Relay braucht's nicht." },
      ] },
      { id: "privacy", title: "Server und Privatsphäre", rows: [
        { id: "several-servers-connected-at-once", feature: "Mehrere Server gleichzeitig verbunden", note: "Standardmäßig bis zu 5, du kannst bis 15 hochgehen.", mobile: "Immer nur ein Server gleichzeitig." },
        { id: "ip-address-hidden-from-other-users", feature: "IP-Adresse vor anderen verborgen", note: "Mumcord verbindet nur direkt, wenn du zustimmst. Dann sieht die andere Person deine IP-Adresse. Mit „immer Relay“ sieht sie niemand. Mumble kennt keine direkten Verbindungen." },
        { id: "sharing-works-behind-cgnat-or-strict-fir", feature: "Teilen klappt auch hinter CGNAT und strengen Firewalls", note: "Ohne Relay braucht Teilen einen direkten Weg, also IPv6 oder eine Portweiterleitung am Router." },
        { id: "several-identities-certificates", feature: "Mehrere Identitäten (Zertifikate)", note: "Mumble nutzt ein Zertifikat zur Zeit. Mumcord nimmt je Server ein eigenes." },
        { id: "block-people-across-servers", feature: "Leute serverübergreifend blockieren", note: "In Mumble kannst du Leute lokal stummschalten und ihre Nachrichten ignorieren." },
        { id: "control-who-may-send-private-messages", feature: "Festlegen, wer dir privat schreiben darf" },
        { id: "no-telemetry", feature: "Telemetrie nur mit deinem Ja", note: "Mumble kann anonyme Nutzungsstatistiken senden. Das kannst du abschalten. Mumcord sendet seit 0.14.0 Berichte, aber nur, wenn du die Datenspende einschaltest." },
      ] },
      { id: "plugins", title: "Plugins und Spiele", rows: [
        { id: "positional-audio-in-games", feature: "Positional Audio in Spielen", note: "Mumcord nutzt Mumble Link und Mumbles offizielle Spiel-Plugins (Beta). Seit 0.11.0 gibt's eine Karte mit den Positionen und Tastenkürzel dazu." },
        { id: "in-game-overlay", feature: "Overlay im Spiel", note: "Mumcord nutzt unter Linux einen Vulkan-Layer und unter Windows ein Fenster, durch das du durchklicken kannst. Auf macOS und FreeBSD gibt's das nicht." },
        { id: "mumble-plugins", feature: "Mumble-Plugins", note: "Native Plugins, in Mumble ohne Sandbox. Mumcord lädt sie seit 0.11.0 (Beta), aber jedes erst, wenn du zustimmst, und jedes Recht hat seinen eigenen Schalter. Seit 0.12.0 bekommen sie auch Tastendrücke, solange das Mumcord-Fenster vorne ist. Seit 0.14.0 kannst du jedes in einer Sandbox laufen lassen." },
        { id: "mumcord-plugins", feature: "Mumcord-Plugins", note: "Signierte WebAssembly-Plugins in einer Sandbox, mit eigenem Verzeichnis. Da findest du Umfragen, Würfel, Spiele, ein Whiteboard und mehr." },
        { id: "polls-dice-and-mini-games-in-the-channel", feature: "Umfragen, Würfel und Mini-Spiele im Kanal", note: "Läuft über den Mumble-Server. Wer den offiziellen Client hat, stimmt mit !poll ab." },
        { id: "large-plugin-game-data", feature: "Große Spieldaten von Plugins", note: "Ohne Relay gehen nur kleine Nachrichten über den Mumble-Server. Mit Relay sind es bis 64 KB pro Nachricht, Ende-zu-Ende-verschlüsselt." },
        { id: "control-from-scripts", feature: "Aus Skripten steuern (Kommandozeile, D-Bus)", note: "Zum Beispiel Push-to-Talk vom Stream Deck. Mumcord kann das seit 0.11.0, mit denselben Befehlen wie der offizielle Client und nur lokal." },
      ] },
      { id: "admin", title: "Verwaltung", rows: [
        { id: "permissions-acl-and-groups-editor", feature: "Rechte (ACL) und Gruppen bearbeiten", note: "Mumcord erklärt jede Antwort und warnt dich, bevor du dich selbst aussperrst." },
        { id: "kick-ban-and-ban-list", feature: "Kicken, Bannen und Bannliste", mobile: "Kicken und Bannen gehen, eine Bannliste gibt's nicht." },
        { id: "ban-by-certificate-or-ip-address-alone", feature: "Nur das Zertifikat oder nur die IP-Adresse bannen", note: "Braucht Mumble 1.6 und klappt nur auf Mumble-1.6-Servern. Mumcord kann's seit 0.11.0.", mobile: "Ein Bann trifft immer auch die IP-Adresse. Nur nach Zertifikat bannen geht nicht." },
        { id: "access-tokens-per-server", feature: "Zugangstokens je Server", note: "Mumcord legt sie seit 0.10.0 im sicheren Speicher deines Systems ab.", mobile: "Die App fragt beim Betreten nach dem Kanalpasswort. Eine Tokenliste je Server gibt's nicht." },
        { id: "registered-users", feature: "Registrierte Nutzer" },
        { id: "create-edit-link-and-move-channels", feature: "Kanäle anlegen, bearbeiten, verknüpfen und verschieben" },
        { id: "admin-commands-in-the-chat-kick-move", feature: "Admin-Befehle im Chat (/kick, /move …)" },
        { id: "server-defined-actions-in-the-menus", feature: "Aktionen, die Server und Bots festlegen, in den Menüs", note: "Mumcord zeigt sie seit 0.11.0 unter „Server-Aktionen“." },
        { id: "notice-about-outdated-mumbot-and-mumpeer", feature: "Hinweis, wenn Mumbot oder mumpeer veraltet sind", note: "Sehen nur die Admins des Servers, seit 0.11.0." },
      ] },
      { id: "platforms", title: "Plattformen", rows: [
        { id: "windows", feature: "Windows", note: "Mumcord gibt's auch als portables Zip." },
        { id: "macos", feature: "macOS" },
        { id: "linux", feature: "Linux" },
        { id: "freebsd", feature: "FreeBSD", note: "Mumble kommt über die Ports der Community. Mumcord läuft dort ohne Kamera, Overlay und Ton beim Bildschirmteilen." },
        { id: "android-and-ios", feature: "Android und iOS", note: "Für Mumble gibt's Apps von Dritten, zum Beispiel Mumla. Mumcord hat jetzt eigene: eine APK für Android, TestFlight für iOS." },
        { id: "works-with-any-standard-mumble-server", feature: "Läuft auf jedem normalen Mumble-Server", note: "Mumcord- und Mumble-Nutzer reden und schreiben miteinander. Auf Mumble-1.6-Servern läuft Mumcord auch schon." },
      ] },
    ],
    outroTitle: "Kein Entweder-oder",
    outroBody: "Mumcord und der offizielle Client sprechen dasselbe Protokoll, an deinem Server änderst du also nichts. Das Relay ist optional. Betreibt eine Community mumpeer mit dem Relay-Bot, kommen Dateien, mehr Zuschauer und verborgene IP-Adressen dazu.",
    download: "Mumcord laden",
    relay: "mumpeer einrichten",
    asOf: "Stand: Mumcord 0.14.0, Mumcord Mobile 0.2.0, mumpeer 0.5 und Mumble 1.5.",
  },
  en: {
    title: "Mumble, Mumcord and mumpeer compared",
    description: "What the official Mumble client does, what Mumcord adds on any Mumble server, and what needs the mumpeer relay. Voice, chat, sharing and privacy side by side.",
    label: "Comparison",
    intro: "Mumcord runs on any standard Mumble server, so your friend who sticks with the official client still sits in the same channel. A few things also need the mumpeer relay next to the server, like sharing files or hiding your IP address.",
    columns: [
      { name: "Mumble", sub: "Official client 1.5" },
      { name: "Mumcord", sub: "On any Mumble server" },
      { name: "Mumcord + mumpeer", sub: "With a relay next to the server" },
    ],
    yes: "Yes",
    partly: "Partly",
    no: "No",
    soon: "Coming soon",
    legend: "Partly means there's a catch. You'll find it below the row.",
    groups: [
      { id: "voice", title: "Voice", rows: [
        { id: "low-latency-opus-voice-through-the-mumbl", feature: "Low-latency Opus voice through the Mumble server", note: "Voice never goes through the relay." },
        { id: "push-to-talk-with-keys-and-mouse-buttons", feature: "Push-to-talk with keys and mouse buttons", note: "Mumcord does this on Wayland too, through the shortcuts portal.", mobile: "On the phone it's a hold-to-talk button on screen. There are no keys or mouse buttons to bind." },
        { id: "noise-suppression-and-echo-cancellation", feature: "Noise suppression and echo cancellation", note: "Mumble uses Speex or RNNoise. In Mumcord you pick Light, Standard or Advanced (2024 RNNoise model)." },
        { id: "whisper-and-shout-to-people-or-channels", feature: "Whisper and shout to people or channels" },
        { id: "music-quality-and-low-latency-mode", feature: "Music quality and low-latency mode", note: "In Mumble you set bitrate and frame size in the audio settings. In Mumcord it's one switch, and channels can have their own presets." },
        { id: "always-transmit", feature: "Always transmit", note: "Mumble calls it “Continuous”, Mumcord calls it “Always on” (since 0.10.0)." },
        { id: "listen-to-a-channel-s-voice-without-join", feature: "Listen to a channel's voice without joining", note: "Mumble calls these channel listeners. Mumcord has them since 0.11.0, with a volume per channel that can drop while your own channel talks." },
        { id: "recording-conversations", feature: "Recording conversations", note: "Mumble has a multichannel recorder built in. Mumcord records since 0.11.0, as one file or one per person, and only on your computer." },
        { id: "keep-other-applications-out-of-the-mic", feature: "Keep other applications' sound out of the microphone", note: "Your music, videos and games don't reach the others, even if you're not wearing headphones. On Linux since 0.11.0, on Windows and macOS since 0.12.0." },
        { id: "lower-other-applications-while-people-t", feature: "Lower other applications while people talk", note: "The official client calls it “attenuate other applications”. Mumcord since 0.12.0, on Linux and Windows. macOS doesn't allow it." },
      ] },
      { id: "chat", title: "Chat", rows: [
        { id: "text-chat-with-images", feature: "Text chat with images", note: "In Mumble an image has to fit under the server's message size limit." },
        { id: "markdown-formatting", feature: "Markdown formatting", note: "Mumcord also highlights code and has a formatting toolbar." },
        { id: "link-previews-and-youtube-twitch-music-e", feature: "Link previews and YouTube/Twitch/music embeds", note: "Mumcord fetches these itself. You can switch that off." },
        { id: "replies-and-quotes", feature: "Replies and quotes", note: "People on the official client see a readable quote." },
        { id: "mentions-with-their-own-notification", feature: "@mentions with their own notification", note: "Other Mumble clients just see the text.", mobile: "Notifications only arrive while you're connected." },
        { id: "read-and-write-in-channels-you-are-not-i", feature: "Read and write in channels you are not in", note: "Click the eye icon to follow a channel." },
        { id: "edit-and-delete-your-own-messages", feature: "Edit and delete your own messages", note: "Since 0.11.0, for 24 hours. Anyone who was offline gets the new version later. Official clients only see the first one." },
        { id: "emoji-picker-and-reactions", feature: "Emoji picker and reactions on messages", note: "Since Mumcord 0.12.0, in channels and private chats. Mumble users see emoji as plain characters and don't see reactions at all." },
        { id: "chat-history-from-before-you-joined", feature: "Chat history from before you joined", note: "Mumcord users and Mumbot's history bot hand the channel history on. Since 0.11.0 there's no 7-day limit and you can search it. Over a direct connection or the relay it shows up in seconds rather than minutes." },
        { id: "private-conversations-kept-across-sessio", feature: "Private conversations kept across sessions", note: "Stored only on your computer. You can turn this off per server." },
        { id: "text-to-speech-for-messages", feature: "Text-to-speech for messages", note: "Mumcord since 0.11.0. It uses your system's speech engine, not a cloud service, and reads out events too." },
      ] },
      { id: "media", title: "Media & sharing", rows: [
        { id: "full-size-images", feature: "Full-size images", note: "Without the relay this needs a direct connection, which shows your IP to the sender. Official clients see the preview." },
        { id: "file-sharing", feature: "File sharing", note: "Up to 2 GB, always through the relay. The file never touches the Mumble server." },
        { id: "screen-sharing-with-sound", feature: "Screen sharing with sound", note: "Direct, up to 8 people can watch. Each gets their own copy and sees your IP. Through the relay it's up to 25, and your IP stays hidden.", mobile: "You can watch screen shares with their sound, but you can't share the phone's screen." },
        { id: "camera", feature: "Camera", note: "Direct, up to 8 viewers. Through the relay, up to 18 cameras with 25 viewers each. End-to-end encrypted either way.", mobile: "You watch cameras and share the phone's front or back camera. It pauses while the app is in the background." },
        { id: "youtube-watch-party", feature: "YouTube watch party", note: "Stays in sync over the Mumble server, no relay needed." },
      ] },
      { id: "privacy", title: "Servers & privacy", rows: [
        { id: "several-servers-connected-at-once", feature: "Several servers connected at once", note: "Up to 5 by default, and you can raise it to 15.", mobile: "One server at a time." },
        { id: "ip-address-hidden-from-other-users", feature: "IP address hidden from other users", note: "Mumcord only connects directly if you say yes, and then the other person sees your IP address. With “always relay” nobody does. Mumble has no direct connections." },
        { id: "sharing-works-behind-cgnat-or-strict-fir", feature: "Sharing works behind CGNAT or strict firewalls", note: "Without the relay, sharing needs a direct path, meaning IPv6 or port mapping on your router." },
        { id: "several-identities-certificates", feature: "Several identities (certificates)", note: "Mumble uses one certificate at a time. Mumcord picks one per server." },
        { id: "block-people-across-servers", feature: "Block people across servers", note: "In Mumble you can mute people locally and ignore their messages, per session." },
        { id: "control-who-may-send-private-messages", feature: "Control who may send private messages" },
        { id: "no-telemetry", feature: "Telemetry only if you say yes", note: "Mumble can send anonymous usage statistics. You can turn that off. Mumcord sends reports since 0.14.0, but only if you turn on the data donation." },
      ] },
      { id: "plugins", title: "Plugins & games", rows: [
        { id: "positional-audio-in-games", feature: "Positional audio in games", note: "Mumcord uses Mumble Link and Mumble's official game plugins (beta). Since 0.11.0 there's a map of the positions and hotkeys too." },
        { id: "in-game-overlay", feature: "In-game overlay", note: "Mumcord uses a Vulkan layer on Linux and a click-through window on Windows. Not on macOS or FreeBSD." },
        { id: "mumble-plugins", feature: "Mumble plugins", note: "Native plugins, with no sandbox in Mumble. Mumcord loads them since 0.11.0 (beta), each one only after you agree, with a switch for every right. Since 0.12.0 they also get key presses while the Mumcord window is in front. Since 0.14.0 you can run each one in a sandbox." },
        { id: "mumcord-plugins", feature: "Mumcord plugins", note: "Signed WebAssembly plugins in a sandbox, with a directory to browse. You'll find polls, dice, games, a whiteboard and more." },
        { id: "polls-dice-and-mini-games-in-the-channel", feature: "Polls, dice and mini-games in the channel", note: "Runs over the Mumble server. People on the official client vote in polls with !poll." },
        { id: "large-plugin-game-data", feature: "Large plugin game data", note: "Without the relay only small messages fit through the Mumble server. With it, up to 64 KB per message, end-to-end encrypted." },
        { id: "control-from-scripts", feature: "Control from scripts (command line, D-Bus)", note: "Say, push-to-talk from a Stream Deck. Mumcord since 0.11.0, with the official client's commands, local only." },
      ] },
      { id: "admin", title: "Admin", rows: [
        { id: "permissions-acl-and-groups-editor", feature: "Permissions (ACL) and groups editor", note: "Mumcord explains every answer and warns you before you lock yourself out." },
        { id: "kick-ban-and-ban-list", feature: "Kick, ban and ban list", mobile: "Kick and ban work, but there's no ban list." },
        { id: "ban-by-certificate-or-ip-address-alone", feature: "Ban only the certificate or only the IP address", note: "Needs Mumble 1.6 and only works on Mumble 1.6 servers. Mumcord since 0.11.0.", mobile: "A ban always covers the IP address too. Banning by certificate alone isn't possible." },
        { id: "access-tokens-per-server", feature: "Access tokens per server", note: "Since 0.10.0, Mumcord keeps them in your system's secure storage.", mobile: "The app asks for a channel password when you join. There's no token list per server." },
        { id: "registered-users", feature: "Registered users" },
        { id: "create-edit-link-and-move-channels", feature: "Create, edit, link and move channels" },
        { id: "admin-commands-in-the-chat-kick-move", feature: "Admin commands in the chat (/kick, /move …)" },
        { id: "server-defined-actions-in-the-menus", feature: "Actions that servers and bots define, in the menus", note: "Mumcord shows them under “Server actions” since 0.11.0." },
        { id: "notice-about-outdated-mumbot-and-mumpeer", feature: "Notice when Mumbot or mumpeer are outdated", note: "Only the server's admins see it, since 0.11.0." },
      ] },
      { id: "platforms", title: "Platforms", rows: [
        { id: "windows", feature: "Windows", note: "Mumcord also comes as a portable zip." },
        { id: "macos", feature: "macOS" },
        { id: "linux", feature: "Linux" },
        { id: "freebsd", feature: "FreeBSD", note: "Mumble comes through the community ports tree. Mumcord runs there without camera, overlay or sound when you share your screen." },
        { id: "android-and-ios", feature: "Android and iOS", note: "There are third-party Mumble apps, like Mumla. Mumcord has its own now: an APK for Android, TestFlight for iOS." },
        { id: "works-with-any-standard-mumble-server", feature: "Works with any standard Mumble server", note: "Mumcord and Mumble users talk and chat with each other. Mumcord already runs on Mumble 1.6 servers too." },
      ] },
    ],
    outroTitle: "Not either-or",
    outroBody: "Mumcord and the official client speak the same protocol, so your server stays exactly as it is. The relay is optional. If your community runs mumpeer with the relay bot, you get files, more viewers and hidden IP addresses on top.",
    download: "Get Mumcord",
    relay: "Set up mumpeer",
    asOf: "As of Mumcord 0.14.0, Mumcord Mobile 0.2.0, mumpeer 0.5 and Mumble 1.5.",
  },
};

/** A translation's words merged onto English by group and row id. */
const merge = (en: ComparePage, tr: CompareText | undefined): ComparePage => {
  if (!tr) return en;
  const { groups, ...words } = tr;
  return {
    ...en,
    ...words,
    groups: en.groups.map((g) => {
      const tg = groups?.find((x) => x.id === g.id);
      return { ...g, title: tg?.title ?? g.title, rows: g.rows.map((r) => ({ ...r, ...tg?.rows?.find((x) => x.id === r.id) })) };
    }),
  };
};

export type CompareText = Partial<Omit<ComparePage, "groups">> & { groups?: { id: string; title?: string; rows?: CompareRow[] }[] };

/** The fourth column: the phone app. Its sub line is the name of the "Android and iOS" row. */
const withMobile = (p: ComparePage): ComparePage => ({
  ...p,
  columns: [...p.columns.slice(0, 3), { name: MOBILE_COLUMN, sub: p.groups.flatMap((g) => g.rows).find((r) => r.id === "android-and-ios")?.feature ?? "" }],
});

export const comparePage = localized({ de: withMobile(source.de), en: withMobile(source.en) }, (l) => withMobile(merge(source.en, bundles[l]?.compare)));

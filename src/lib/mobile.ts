// Mumcord for Android and iOS, built in its own repo (Mumcord/mumcord-mobile). Content of the
// phone app's page: what the first version does (pull request #29 there), shown with its own
// screenshots. The newest release comes from the GitHub API at build time; when GitHub can't be
// reached, the page links the release named in MOBILE_VERSION.
// Texts may contain `code` in backticks; code, links and UI labels are never translated.
import { localized, type Lang } from "../i18n";
import { bundles } from "../i18n/locales";
import type { MobileText } from "../i18n/bundle";
import { isCandidate } from "./release";

export const MOBILE_REPO = "Mumcord/mumcord-mobile";
export const MOBILE_REPO_URL = `https://github.com/${MOBILE_REPO}`;
export const MOBILE_RELEASES_URL = `${MOBILE_REPO_URL}/releases`;
/** The roadmap epic the phone app belongs to. */
export const MOBILE_EPIC = "epic-5";
/** The release the page links when the GitHub API can't be reached at build time. The APK's file name carries the version. */
export const MOBILE_VERSION = "0.1.0";
const MOBILE_FALLBACK_TAG = `${MOBILE_RELEASES_URL}/download/v${MOBILE_VERSION}`;
/** The app's Google Play listing. */
export const MOBILE_PLAY_URL = "https://play.google.com/store/apps/details?id=app.mumcord.mobile";
/** The public TestFlight beta for iPhone and iPad. */
export const MOBILE_TESTFLIGHT_URL = "https://testflight.apple.com/join/nXS15tyr";

/** The app's own screenshots (docs/images/screenshots in the mobile repo), by file name in src/assets/shots. */
export const MOBILE_SHOTS = {
  channels: "mobile-android-channels-voice-bar-dark",
  voice: "mobile-android-voice-view-ptt-dark",
  chat: "mobile-ios-chat-dark",
  servers: "mobile-ios-server-list-dark",
  person: "mobile-android-person-sheet-dark",
  activity: "mobile-android-voice-view-activity-dark",
  output: "mobile-android-audio-output-dark",
  settings: "mobile-android-settings-dark",
  /** Not a whole screen: the call notification, cut out of the notification shade. */
  call: "mobile-android-call-notification",
  reply: "mobile-android-chat-reply-dark",
  messages: "mobile-ios-messages-list-dark",
  tile: "mobile-ios-streams-tile-dark",
  mini: "mobile-android-streams-mini-window-dark",
  scan: "mobile-android-identities-scan-dark",
  preview: "mobile-ios-identities-scan-preview-dark",
  tablet: "mobile-ios-tablet-stream-landscape-dark",
  light: "mobile-android-channels-voice-bar-light",
  moderation: "mobile-android-moderation-person-sheet-dark",
  largeText: "mobile-android-large-text-chat-dark",
  german: "mobile-android-lang-de-channels-dark",
} as const;
export type MobileShot = keyof typeof MOBILE_SHOTS;

/** The three phones in the page's hero, left to right. */
export const MOBILE_HERO: MobileShot[] = ["channels", "voice", "chat"];
/** What stands next to each entry of `parts`, at the same place: the phones in the well, its colour, and a cut-out laid over them. */
export const MOBILE_PARTS: { id: string; tone: 1 | 2 | 3 | 4; shots: MobileShot[]; card?: MobileShot }[] = [
  { id: "servers", tone: 1, shots: ["servers", "person"] },
  { id: "voice", tone: 2, shots: ["activity", "output"] },
  { id: "background", tone: 3, shots: ["settings"], card: "call" },
  { id: "chat", tone: 1, shots: ["reply", "messages"] },
  { id: "streams", tone: 4, shots: ["tile", "mini"] },
];
/** The phones of the identity part. */
export const MOBILE_ID_SHOTS: MobileShot[] = ["scan", "preview"];
/** The screenshot of each entry of `more`, at the same place; the first one is the tablet. */
export const MOBILE_MORE: MobileShot[] = ["tablet", "light", "moderation", "largeText", "german"];

export interface MobilePage {
  label: string;
  /** The page's name, plain (browser title, structured data). */
  title: string;
  /** The same as the headline on the page; <em>…</em> marks the word that becomes a sticker. */
  headline: string;
  /** Meta description. */
  description: string;
  lead: string;
  release: string;
  repo: string;
  /** The link from the roadmap epic to this page. */
  epicLink: string;
  /** Three short facts stuck around the phones in the hero. */
  stickers: string[];
  /** The product, part by part; each belongs to the entry of MOBILE_PARTS at the same place. */
  parts: { title: string; body: string }[];
  anyTitle: string;
  anyBody: string;
  idTitle: string;
  idBody: string;
  idSteps: { title: string; body: string }[];
  idNote: string;
  moreTitle: string;
  /** Each belongs to the screenshot in MOBILE_MORE at the same place. */
  more: { title: string; body: string }[];
  getTitle: string;
  /** "{version}" is replaced with the released version. */
  getBody: string;
  androidBody: string;
  iosBody: string;
  stores: string;
  apk: string;
  checksum: string;
  notes: string;
  allReleases: string;
  /** The label of the Google Play link. */
  play: string;
  /** What each screenshot shows, as a plain description. */
  alt: Record<MobileShot, string>;
}

const source: Record<"de" | "en", MobilePage> = {
  de: {
    label: "Android und iOS",
    title: "Mumcord fürs Handy",
    headline: "Mumcord fürs <em>Handy</em>",
    description: "Mumcord fürs Handy, ein Mumble-Client für Android und iOS für jeden normalen Mumble-Server. Jetzt verfügbar, als signierte APK und über TestFlight.",
    lead: "Kanäle, Sprache, Chat und Streams, wie du's vom Desktop kennst, nur eben in der Hosentasche. Eine richtige App für Android und iOS, auf beiden nativ gebaut.",
    release: "Aktuelle Version",
    repo: "Repo auf GitHub",
    epicLink: "Zur Seite der Handy-App",
    stickers: ["Push-to-Talk", "Läuft im Hintergrund", "37 Sprachen"],
    parts: [
      { title: "Deine Server, deine Kanäle", body: "Die Serverliste zeigt gleich, wie viele Leute online sind und wie hoch die Latenz ist. Neue Server findest du in der öffentlichen Liste. Im Kanalbaum heißt Antippen beitreten, und um den, der gerade spricht, liegt ein Ring. Tippst du eine Person an, stellst du ihre Lautstärke nur für dich ein." },
      { title: "Halten zum Sprechen", body: "Push-to-Talk ist ein großer Knopf zum Gedrückthalten. Mit Sprachaktivität geht das Mikro auf, sobald du redest, und auf Android gibt's dazu noch „Immer an“. Die Rauschunterdrückung läuft wie am Desktop. Hängt ein Headset dran, kommt der Ton dort raus, sonst wählst du zwischen Lautsprecher und Hörmuschel. Flüstern und in einen Kanal rufen geht auch." },
      { title: "Handy in der Tasche", body: "Die Stimme läuft weiter, wenn die App im Hintergrund ist oder der Bildschirm gesperrt. Das Handy behandelt die Sitzung wie einen Anruf, auf Android mit einer Benachrichtigung für Stumm, Taub und Verlassen. Nimmst du einen echten Anruf an, bist du so lange stumm und taub. Wechselt das Netz zwischen WLAN und mobilen Daten, landest du wieder im selben Kanal, und für mobile Daten gibt's eigene Schalter." },
      { title: "Chat und private Nachrichten", body: "Der Kanal-Chat kann Antworten, Erwähnungen, Bilder und GIFs aus deinen Favoriten. Private Unterhaltungen haben einen eigenen Tab, mit Nachrichtenanfragen und Blockieren. Bei privaten Nachrichten und Erwähnungen meldet sich das Handy, solange du verbunden bist." },
      { title: "Streams schauen, Kamera teilen", body: "Teilt jemand im Kanal den Bildschirm oder die Kamera, taucht unter dem Namen eine Live-Kachel auf. Die gibt's auch im Vollbild und als kleines Fenster, das über Chat und Kanälen schwebt. Deine eigene Kamera siehst du erst in einer Vorschau, bevor irgendwas gesendet wird." },
    ],
    anyTitle: "Läuft auf jedem Mumble-Server",
    anyBody: "Du verbindest dich mit ganz normalen Mumble-Servern, am Server ändert sich nichts. Drin steckt dieselbe Rust-Engine wie in der Desktop-App. Kostenlos und Open Source unter AGPL-3.0 ist sie auch.",
    idTitle: "Deine Identität zieht mit um",
    idBody: "An deinem Zertifikat erkennen dich die Server. Holst du es vom Desktop aufs Handy, bleiben Name, Freunde und Rechte, wie sie sind. Am Desktop geht das ab Mumcord 0.10.0.",
    idSteps: [
      { title: "Am Desktop anstoßen", body: "In Mumcord unter „Konto & Identität“ auf „An dein Handy senden …“ klicken. Du wählst aus, welche Identitäten mitkommen und ob deine Serverliste dabei sein soll." },
      { title: "QR-Codes und ein Code", body: "Mumcord zeigt QR-Codes an und dazu einen 8-stelligen Code, der 2 Minuten gilt. Übers Netz geht dabei nichts, und gespeicherte Passwörter oder Kanal-Tokens sind nie dabei." },
      { title: "Am Handy scannen", body: "Die App scannt die Codes, dann tippst du den Code ein. Sie zeigt dir, was ankommt, und übernimmt es erst, wenn du zustimmst. Das ist ein einmaliger Import und kein Abgleich." },
    ],
    idNote: "Ohne Desktop geht's auch. Du legst am Handy eine neue Identität an oder importierst eine `.p12`-Datei samt Passwort. Auf dem Handy liegt sie im sicheren Speicher des Systems.",
    moreTitle: "Auch noch drin",
    more: [
      { title: "Zwei Spalten auf dem Tablet", body: "Auf Tablets und in breiten Fenstern stehen links die Kanäle mit der Sprachleiste, rechts der Chat oder ein Stream. Das geht hochkant wie quer, auch auf dem iPad." },
      { title: "Hell, dunkel oder bunt", body: "Das Aussehen folgt dem System oder bleibt hell oder dunkel. Die eingebauten Themes sind dabei, und einen Theme-Code vom Desktop fügst du einfach ein." },
      { title: "Moderation", body: "Verschieben, auf dem Server stummschalten, kicken und bannen, aber nur, wo der Server es dir erlaubt. Das Aktivitätsprotokoll zeigt, wer kam, ging oder einen Stream gestartet hat." },
      { title: "Bedienungshilfen", body: "Bedienbar mit TalkBack und VoiceOver. Die Schrift wächst mit der Größe, die du im System eingestellt hast." },
      { title: "37 Sprachen", body: "Die Übersetzungen kommen aus der Desktop-App, und die App richtet sich nach der Sprache deines Handys. Was es nur am Handy gibt, steht vorerst auf Englisch oder Deutsch da." },
    ],
    getTitle: "So kommst du dran",
    getBody: "Version {version} ist draußen. Die App zählt ihre eigenen Versionsnummern, und welche Engine drinsteckt, steht in den Release Notes.",
    androidBody: "Für Android 12 und neuer. Eine signierte APK für arm64 in den GitHub-Releases des Repos, mit SHA-256-Prüfsumme. Gibt's eine neue Version, sagt dir die App Bescheid und öffnet den Download. Sie schaut höchstens einmal am Tag nach, und abschalten kannst du das auch.",
    iosBody: "Für iOS 17 und neuer, auf iPhone und iPad. Die App gibt's als öffentliche Beta über TestFlight: Apples TestFlight-App installieren, dann den Link öffnen.",
    stores: "App Store und F-Droid kommen später.",
    apk: "APK herunterladen",
    checksum: "SHA-256-Prüfsumme",
    notes: "Release Notes",
    allReleases: "Alle Releases",
    play: "Jetzt bei Google Play",
    alt: {
      channels: "Kanalbaum des Servers Nordlicht mit fünf Leuten in der Lobby und der Sprachleiste darunter, Android",
      voice: "Sprachansicht der Lobby mit fünf Leuten und dem großen Push-to-Talk-Knopf, Android",
      chat: "Kanal-Chat mit einem Bild, einem Link, einer Erwähnung und einer Antwort, iPhone",
      servers: "Serverliste mit vier Favoriten, den Leuten online und der Latenz, iPhone",
      person: "Blatt zu einer Person mit Lautstärke nur für dich, Stummschalten, privater Nachricht und Flüstern, Android",
      activity: "Sprachansicht mit Sprachaktivität und dem Pegel des Mikrofons, Android",
      output: "Auswahl der Tonausgabe mit Lautsprecher, Hörmuschel, Bluetooth-Kopfhörern und Kabel-Headset, Android",
      settings: "Einstellungen mit den Schaltern für mobile Daten und dem Trennen nach 30 Minuten allein im Kanal, Android",
      call: "Android-Benachrichtigung von Mumcord zur laufenden Sprachsitzung mit Knöpfen für Auflegen, Stumm und Taub",
      reply: "Kanal-Chat, in dem gerade eine Antwort auf eine Nachricht geschrieben wird, Android",
      messages: "Private Nachrichten mit vier Unterhaltungen und einer Nachrichtenanfrage, iPhone",
      tile: "Kanalbaum mit der Live-Kachel einer Bildschirmfreigabe unter dem Namen, iPhone",
      mini: "Kanal-Chat mit dem kleinen Stream-Fenster, das über den Nachrichten schwebt, Android",
      scan: "Die App scannt die QR-Codes vom Desktop, Code 3 von 7, Android",
      preview: "Vorschau vor dem Import mit einer Identität und vier Servern, iPhone",
      tablet: "Zwei Spalten auf dem iPad, links der Kanalbaum, rechts ein Stream mit dem Chat darunter",
      light: "Kanalbaum im hellen Aussehen, Android",
      moderation: "Blatt zu einer Person mit Verschieben, Server-Stumm, Kicken und Bannen, Android",
      largeText: "Kanal-Chat mit großer Systemschrift, Android",
      german: "Kanalbaum mit deutscher Oberfläche, Android",
    },
  },
  en: {
    label: "Android and iOS",
    title: "Mumcord on your phone",
    headline: "Mumcord on your <em>phone</em>",
    description: "Mumcord on your phone, a Mumble client for Android and iOS that runs on any standard Mumble server. Out now as a signed APK and on TestFlight.",
    lead: "Channels, voice, chat and streams like you know them from the desktop, except it fits in your pocket. A proper app for Android and iOS, built natively on both.",
    release: "Latest version",
    repo: "Repo on GitHub",
    epicLink: "The phone app's page",
    stickers: ["Push-to-talk", "Runs in the background", "37 languages"],
    parts: [
      { title: "Your servers, your channels", body: "The server list shows right away how many people are online and what the latency is. New servers are in the public list. In the channel tree a tap means join, and whoever's talking gets a ring. Tap a person and you set their volume just for you." },
      { title: "Hold to talk", body: "Push-to-talk is one big button you hold down. With voice activity the mic opens when you speak, and Android has “Always on” as well. Noise suppression works like on the desktop. With a headset connected the sound goes there, otherwise you pick loudspeaker or earpiece. You can whisper to people and shout into a channel too." },
      { title: "Phone in your pocket", body: "Voice keeps running when the app is in the background or the screen is locked. The phone treats the session like a call, on Android with a notification for mute, deafen and leave. Take a real phone call and you're muted and deafened until it's over. When the network switches between Wi-Fi and mobile data you land in the same channel again, and mobile data has switches of its own." },
      { title: "Chat and private messages", body: "Channel chat does replies, mentions, images and GIFs from your favourites. Private conversations get a tab of their own, with message requests and blocking. Your phone notifies you about private messages and mentions for as long as you're connected." },
      { title: "Watch streams, share your camera", body: "When someone in the channel shares a screen or a camera, a live tile shows up under their name. It goes full screen too, or into a small window that floats above chat and channels. Your own camera shows you a preview first, before anything is sent." },
    ],
    anyTitle: "Runs on any Mumble server",
    anyBody: "You connect to plain standard Mumble servers, and nothing changes on the server. Inside is the same Rust engine as in the desktop app. It's free and open source under AGPL-3.0, too.",
    idTitle: "Bring your identity along",
    idBody: "Your certificate is how servers recognise you. Bring it over from the desktop and your name, friends and permissions stay as they are. On the desktop you need Mumcord 0.10.0 or newer.",
    idSteps: [
      { title: "Start on the desktop", body: "In Mumcord, go to “Account & Identity” and click “Send to your phone…”. Pick the identities to send and whether your server list comes along." },
      { title: "QR codes and a code", body: "Mumcord shows QR codes along with an 8-digit code that's valid for 2 minutes. Nothing goes over the network, and saved passwords and channel tokens are never included." },
      { title: "Scan on the phone", body: "The app scans the codes, then you type in the code. It shows you what's arriving and only imports it once you agree. It's a one-time import, not a sync." },
    ],
    idNote: "It works without a desktop too. Create a new identity on the phone, or import a `.p12` file with its password. On the phone it's kept in the system's secure storage.",
    moreTitle: "Also in there",
    more: [
      { title: "Two columns on a tablet", body: "On tablets and in wide windows the channels and the voice bar sit on the left, chat or a stream on the right. It works in portrait and landscape, on the iPad too." },
      { title: "Light, dark or colourful", body: "Appearance follows the system or stays light or dark. The built-in themes are there, and a theme code from the desktop is one paste away." },
      { title: "Moderation", body: "Move, server mute, kick and ban, but only where the server lets you. The activity log shows who came, who left and who started a stream." },
      { title: "Accessibility", body: "Works with TalkBack and VoiceOver. Text grows with the size you've set in the system." },
      { title: "37 languages", body: "The translations come from the desktop app, and the app follows your phone's language. Texts that only the phone has are in English or German for now." },
    ],
    getTitle: "How you get it",
    getBody: "Version {version} is out. The app counts its own version numbers, and the release notes say which engine is inside.",
    androidBody: "For Android 12 and newer. A signed arm64 APK in the repo's GitHub releases, with a SHA-256 checksum. When a new version is out the app tells you and opens the download. It checks once a day at most, and you can switch that off.",
    iosBody: "For iOS 17 and newer, on iPhone and iPad. The app is a public beta on TestFlight: install Apple's TestFlight app, then open the link.",
    stores: "The App Store and F-Droid come later.",
    apk: "Download the APK",
    checksum: "SHA-256 checksum",
    notes: "Release notes",
    allReleases: "All releases",
    play: "Get it on Google Play",
    alt: {
      channels: "Channel tree of the server Nordlicht with five people in the lobby and the voice bar below, Android",
      voice: "Voice view of the lobby with five people and the big push-to-talk button, Android",
      chat: "Channel chat with an image, a link, a mention and a reply, iPhone",
      servers: "Server list with four favourites, people online and latency, iPhone",
      person: "A person's sheet with volume just for you, mute, private message and whisper, Android",
      activity: "Voice view with voice activity and the microphone level, Android",
      output: "Audio output choice with speaker, earpiece, Bluetooth earbuds and wired headset, Android",
      settings: "Settings with the mobile data switches and disconnecting after 30 minutes alone in a channel, Android",
      call: "Mumcord's Android notification for the running voice session, with buttons to hang up, mute and deafen",
      reply: "Channel chat while a reply to a message is being written, Android",
      messages: "Private messages with four conversations and one message request, iPhone",
      tile: "Channel tree with the live tile of a screen share under the person's name, iPhone",
      mini: "Channel chat with the small stream window floating above the messages, Android",
      scan: "The app scanning the QR codes from the desktop, code 3 of 7, Android",
      preview: "Preview before the import with one identity and four servers, iPhone",
      tablet: "Two columns on an iPad, the channel tree on the left, a stream with the chat below it on the right",
      light: "Channel tree in the light appearance, Android",
      moderation: "A person's sheet with move, server mute, kick and ban, Android",
      largeText: "Channel chat with large system text, Android",
      german: "Channel tree with the German interface, Android",
    },
  },
};

// Words from the translation; anything a translation lacks comes from English. Lists are matched
// by position, so a list of another length falls back to English as a whole.
const mergeMobile = (en: MobilePage, tr: MobileText | undefined): MobilePage => {
  if (!tr) return en;
  const same = <T>(a: T[], b: T[] | undefined) => (b && b.length === a.length ? b : a);
  return {
    ...en,
    ...tr,
    stickers: same(en.stickers, tr.stickers),
    parts: same(en.parts, tr.parts),
    idSteps: same(en.idSteps, tr.idSteps),
    more: same(en.more, tr.more),
    alt: { ...en.alt, ...tr.alt },
  };
};

export const mobilePage = localized(source, (l) => mergeMobile(source.en, bundles[l]?.mobile));

/** Three phones that look good side by side, for a teaser elsewhere (the home page): shot name and alt text. */
export const mobileTeaser = (lang: Lang) => MOBILE_HERO.map((k) => ({ shot: MOBILE_SHOTS[k], alt: mobilePage[lang].alt[k] }));

export interface MobileAsset {
  name: string;
  url: string;
  /** Unknown for the fallback release. */
  size?: number;
}

export interface MobileRelease {
  version: string;
  url: string;
  /** Unknown for the fallback release. */
  publishedAt?: string;
  /** The signed APK; a release without one does not count. */
  apk: MobileAsset;
  checksum?: MobileAsset;
}

interface GhRelease {
  tag_name: string;
  html_url: string;
  published_at: string;
  draft: boolean;
  assets: { name: string; browser_download_url: string; size: number }[];
}

let cached: Promise<MobileRelease | null> | undefined;

async function load(): Promise<MobileRelease | null> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "mumcord-www-build" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    // The list answers 200 with [] before the first release (releases/latest would answer 404).
    const res = await fetch(`https://api.github.com/repos/${MOBILE_REPO}/releases?per_page=10`, { headers });
    if (res.status === 404) return null;
    if (!res.ok) {
      console.warn(`[mobile] GitHub API answered ${res.status}; building without release data`);
      return null;
    }
    const list = (await res.json()) as GhRelease[];
    if (!Array.isArray(list)) return null;
    for (const rel of list) {
      if (rel.draft || isCandidate(rel.tag_name)) continue;
      const asset = (a: GhRelease["assets"][number]): MobileAsset => ({ name: a.name, url: a.browser_download_url, size: a.size });
      const apks = (rel.assets ?? []).filter((a) => /\.apk$/i.test(a.name));
      const apk = apks.find((a) => /arm64|aarch64/i.test(a.name)) ?? apks[0];
      if (!apk) continue;
      const sums = (rel.assets ?? []).filter((a) => /sha-?256/i.test(a.name));
      const checksum = sums.find((a) => a.name.toLowerCase().startsWith(apk.name.toLowerCase())) ?? sums[0];
      return {
        version: rel.tag_name.replace(/^v/, ""),
        url: rel.html_url,
        publishedAt: rel.published_at,
        apk: asset(apk),
        checksum: checksum && asset(checksum),
      };
    }
    return null;
  } catch (err) {
    console.warn("[mobile] could not reach GitHub; building without release data", err);
    return null;
  }
}

const fallback: MobileRelease = {
  version: MOBILE_VERSION,
  url: `${MOBILE_RELEASES_URL}/tag/v${MOBILE_VERSION}`,
  apk: { name: `mumcord-mobile-${MOBILE_VERSION}-arm64.apk`, url: `${MOBILE_FALLBACK_TAG}/mumcord-mobile-${MOBILE_VERSION}-arm64.apk` },
  checksum: { name: "SHA256SUMS", url: `${MOBILE_FALLBACK_TAG}/SHA256SUMS` },
};

/** The newest published release of the phone app that carries an APK; MOBILE_VERSION when GitHub can't be reached. */
export async function getMobileRelease(): Promise<MobileRelease> {
  cached ??= load();
  return (await cached) ?? fallback;
}

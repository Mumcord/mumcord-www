// The "share Mumcord" page: buttons that open the share dialogs of the usual places, texts to
// copy, and the share images from the app's repo (assets/brand/social there, pull request #622).
// German and English are written here; other languages come from their locale file (key "share")
// and fall back to English. Platform names are never translated.
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import type { ShareText } from "../i18n/bundle";

/**
 * The share images, in the order of `images` in the texts. `file` is the name in src/assets/share
 * (preview) and, with "mumcord-" in front, in public/share (the download, the PNG as it was made).
 * `shape` decides how much room the card gets in the gallery.
 */
export const SHARE_IMAGES = [
  { file: "og-1200x630", width: 1200, height: 630, shape: "wide", tone: 1 },
  { file: "x-post-1600x900", width: 1600, height: 900, shape: "wide", tone: 3 },
  { file: "instagram-square-1080x1080", width: 1080, height: 1080, shape: "tall", tone: 2 },
  { file: "instagram-portrait-1080x1350", width: 1080, height: 1350, shape: "tall", tone: 4 },
  { file: "story-1080x1920", width: 1080, height: 1920, shape: "tall", tone: 1 },
  { file: "facebook-cover-1640x624", width: 1640, height: 624, shape: "wide", tone: 4 },
  { file: "linkedin-banner-1584x396", width: 1584, height: 396, shape: "wide", tone: 2 },
] as const;
export type ShareImage = (typeof SHARE_IMAGES)[number];
export const shareDownload = (file: string) => `/share/mumcord-${file}.png`;
/** The three images shown as a fan in the page's hero and on the home page: index into SHARE_IMAGES. */
export const SHARE_FAN = [2, 0, 4] as const;
/** The app icon, 512×512 (the same file as src/assets/mumcord-icon.png). */
export const SHARE_ICON = "/share/mumcord-icon-512.png";

/**
 * Where a share button leads. {url} and {text} are filled in URL-encoded; nothing else is sent,
 * and nothing is loaded from these sites before the click.
 */
export const SHARE_TARGETS = [
  { id: "x", name: "X", href: "https://x.com/intent/post?text={text}&url={url}" },
  { id: "facebook", name: "Facebook", href: "https://www.facebook.com/sharer/sharer.php?u={url}" },
  { id: "linkedin", name: "LinkedIn", href: "https://www.linkedin.com/sharing/share-offsite/?url={url}" },
  { id: "reddit", name: "Reddit", href: "https://www.reddit.com/submit?url={url}&title={text}" },
  { id: "whatsapp", name: "WhatsApp", href: "https://wa.me/?text={both}" },
  { id: "telegram", name: "Telegram", href: "https://t.me/share/url?url={url}&text={text}" },
] as const;

export const shareHref = (template: string, url: string, text: string) =>
  template
    .replace("{url}", encodeURIComponent(url))
    .replace("{text}", encodeURIComponent(text))
    .replace("{both}", encodeURIComponent(`${text} ${url}`));

export interface ShareCard {
  title: string;
  body: string;
}

export interface SharePage {
  label: string;
  title: string;
  description: string;
  /** May mark one word with <em>: the sticker word. */
  headline: string;
  lead: string;
  cta: string;
  stickers: string[];
  buttonsTitle: string;
  buttonsBody: string;
  /** The short text the share buttons send along. */
  message: string;
  mailSubject: string;
  mail: string;
  native: string;
  copyLink: string;
  copied: string;
  copyFailed: string;
  mastodonBody: string;
  mastodonLabel: string;
  mastodonGo: string;
  buttonsNote: string;
  textsTitle: string;
  textsBody: string;
  /** Title: who it is for. Body: the text to copy; the link is added after it. */
  texts: ShareCard[];
  copyText: string;
  imagesTitle: string;
  imagesBody: string;
  /** In the order of SHARE_IMAGES. Title: the platform. Body: what it is for and what gets cropped. */
  images: ShareCard[];
  /** {name} is the image's title. */
  imageAlt: string;
  imagesNote: string;
  download: string;
  iconTitle: string;
  iconBody: string;
  iconAlt: string;
}

const source: Record<"de" | "en", SharePage> = {
  de: {
    label: "Weitersagen",
    title: "Mumcord teilen",
    description: "Dir gefällt Mumcord? Sag's deinen Leuten. Hier gibt's Knöpfe zum Teilen, fertige Texte zum Kopieren und sieben Bilder für Social Media zum Herunterladen.",
    headline: "Sag's deinen <em>Leuten</em>",
    lead: "Mumcord hat kein Werbebudget. Es hat dich. Wenn's dir gefällt, erzähl es deiner Gruppe, deiner Gilde oder dem Menschen, dem euer Mumble-Server gehört.",
    cta: "Jetzt teilen",
    stickers: ["Ohne Tracking", "Sieben Bilder", "Texte zum Kopieren"],
    buttonsTitle: "Ein Klick, fertig",
    buttonsBody: "Die Knöpfe sind ganz normale Links. Sie öffnen das Teilen-Fenster der jeweiligen Seite, mit dem Link zu Mumcord und einem kurzen Text, den du dort noch ändern kannst.",
    message: "Mumcord: Mumble hat ein Glow-up bekommen. Kostenlos, Open Source, ohne Konto.",
    mailSubject: "Schau dir Mumcord an",
    mail: "E-Mail",
    native: "Teilen …",
    copyLink: "Link kopieren",
    copied: "Kopiert",
    copyFailed: "Kopieren hat nicht geklappt",
    mastodonBody: "Mastodon hat viele Server. Sag uns, auf welchem du bist, dann öffnen wir dort das Teilen-Fenster.",
    mastodonLabel: "Dein Mastodon-Server",
    mastodonGo: "Auf Mastodon teilen",
    buttonsNote: "Diese Seite lädt nichts von den Netzwerken nach und hängt nichts zum Nachverfolgen an den Link. Erst wenn du klickst, landest du dort.",
    textsTitle: "Lieber selbst schreiben?",
    textsBody: "Hier sind drei Texte zum Kopieren. Nimm einen, wie er ist, oder bau ihn um. Der Link hängt schon dran.",
    texts: [
      { title: "Kurz", body: "Mumcord: Mumble hat ein Glow-up bekommen. Kostenlos, Open Source, ohne Konto." },
      {
        title: "Für deine Gruppe",
        body: "Probiert mal Mumcord aus. Das ist ein neuer Client für unseren Mumble-Server, mit klarer Stimme, Bildschirm, Kamera und Dateien teilen. Am Server muss niemand etwas ändern, und wer beim alten Client bleibt, sitzt weiter im selben Kanal.",
      },
      {
        title: "Für Leute mit eigenem Server",
        body: "Mumcord ist ein freier Client für jeden normalen Mumble-Server, für Windows, macOS, Linux und FreeBSD. Auf dem Server gibt's nichts zu installieren. Der Code liegt unter AGPL-3.0 auf GitHub.",
      },
    ],
    copyText: "Text kopieren",
    imagesTitle: "Sieben Bilder zum Posten",
    imagesBody: "Für jedes Format eins, in der richtigen Größe. Lad dir die PNG-Datei herunter und poste sie, wo du magst. Die Schrift auf den Bildern ist Englisch.",
    images: [
      { title: "Facebook und LinkedIn, Beitrag", body: "Auch als Vorschaubild für Links (Open Graph). Der Text steht links, weil manche Vorschauen die Seiten abschneiden." },
      { title: "X, Beitrag", body: "X zeigt das Bild im Format 16:9 ganz." },
      { title: "Instagram, quadratischer Beitrag", body: "Im Feed ganz zu sehen. Das Profilraster schneidet auf 3:4 zu, darum steht alles in der Mitte." },
      { title: "Instagram, Beitrag im Hochformat", body: "Das Hochformat nimmt im Feed am meisten Platz ein." },
      { title: "Story, Reel und TikTok", body: "Für Storys auf Instagram und Facebook und als Titelbild für Reels und TikTok. Oben und unten ist Platz für Profilname und Antwortleiste." },
      { title: "Facebook, Titelbild", body: "Für das Titelbild einer Seite. Handys schneiden links und rechts ab, das Wichtige steht in der Mitte." },
      { title: "LinkedIn, Banner", body: "Für das Banner einer Seite oder eines Profils. Unten links bleibt frei, da liegt das Profilbild." },
    ],
    imageAlt: "Bild zum Teilen für {name}: die Überschrift „Mumble got a glow-up“, daneben Mumcord auf einem Monitor und die Handy-App",
    imagesNote: "Die Bilder kommen aus dem Mumcord-Repository. Dort liegen auch die HTML-Vorlagen, falls du eins umbauen willst.",
    download: "PNG herunterladen",
    iconTitle: "Das Icon",
    iconBody: "Für deinen Beitrag, dein Wiki oder die Linkliste eures Servers: das Mumcord-Icon als PNG mit 512 × 512 Pixeln und durchsichtigem Hintergrund.",
    iconAlt: "Das Mumcord-Icon",
  },
  en: {
    label: "Spread the word",
    title: "Share Mumcord",
    description: "Like Mumcord? Tell your friends. Here are share buttons, ready-made texts to copy and seven images for social media to download.",
    headline: "Tell your <em>friends</em>",
    lead: "Mumcord has no ad budget. It has you. If you like it, tell your group, your guild or whoever runs your Mumble server.",
    cta: "Share now",
    stickers: ["No tracking", "Seven images", "Texts to copy"],
    buttonsTitle: "One click, done",
    buttonsBody: "The buttons are plain links. Each one opens that site's share window with the link to Mumcord and a short text, which you can still change there.",
    message: "Mumcord: Mumble got a glow-up. Free, open source, no account.",
    mailSubject: "Have a look at Mumcord",
    mail: "E-mail",
    native: "Share …",
    copyLink: "Copy link",
    copied: "Copied",
    copyFailed: "Copying didn't work",
    mastodonBody: "Mastodon has many servers. Tell us which one you're on and we'll open its share window.",
    mastodonLabel: "Your Mastodon server",
    mastodonGo: "Share on Mastodon",
    buttonsNote: "This page loads nothing from those networks and adds nothing to the link to follow you around. You only end up there once you click.",
    textsTitle: "Rather write it yourself?",
    textsBody: "Here are three texts to copy. Take one as it is or change it. The link is already attached.",
    texts: [
      { title: "Short", body: "Mumcord: Mumble got a glow-up. Free, open source, no account." },
      {
        title: "For your group",
        body: "Give Mumcord a try. It's a new client for our Mumble server, with clear voice and screen, camera and file sharing. Nobody has to change anything on the server, and anyone who sticks with the old client stays in the same channel.",
      },
      {
        title: "For people with their own server",
        body: "Mumcord is a free client for any standard Mumble server, for Windows, macOS, Linux and FreeBSD. There's nothing to install on the server. The code is on GitHub under AGPL-3.0.",
      },
    ],
    copyText: "Copy text",
    imagesTitle: "Seven images to post",
    imagesBody: "One for each format, in the right size. Download the PNG and post it wherever you like. The words on the images are in English.",
    images: [
      { title: "Facebook and LinkedIn, post", body: "Also works as the preview image for links (Open Graph). The text sits on the left because some previews crop the sides." },
      { title: "X, post", body: "X shows the image in full at 16:9." },
      { title: "Instagram, square post", body: "Shown in full in the feed. The profile grid crops to 3:4, so everything sits in the middle." },
      { title: "Instagram, portrait post", body: "Portrait takes up the most room in the feed." },
      { title: "Story, Reel and TikTok", body: "For stories on Instagram and Facebook and as a cover for Reels and TikTok. The top and bottom leave room for the profile name and the reply bar." },
      { title: "Facebook, cover", body: "For a page's cover. Phones crop the left and right, so what matters sits in the middle." },
      { title: "LinkedIn, banner", body: "For the banner of a page or a profile. The lower left stays empty, because the profile photo covers it." },
    ],
    imageAlt: "Share image for {name}: the headline “Mumble got a glow-up” next to Mumcord on a monitor and the phone app",
    imagesNote: "The images come from the Mumcord repository. The HTML sources are there too, in case you want to change one.",
    download: "Download PNG",
    iconTitle: "The icon",
    iconBody: "For your post, your wiki or your server's link list: the Mumcord icon as a PNG, 512 × 512 pixels with a transparent background.",
    iconAlt: "The Mumcord icon",
  },
};

// Words from the translation; anything a translation lacks comes from English. Lists are matched
// by position, so a list of another length falls back to English as a whole.
const mergeShare = (en: SharePage, tr: ShareText | undefined): SharePage => {
  if (!tr) return en;
  const same = <T,>(a: T[], b: T[] | undefined) => (b && b.length === a.length ? b : a);
  return {
    ...en,
    ...tr,
    stickers: same(en.stickers, tr.stickers),
    texts: same(en.texts, tr.texts),
    images: same(en.images, tr.images),
  };
};

export const sharePage = localized(source, (l) => mergeShare(source.en, bundles[l]?.share));

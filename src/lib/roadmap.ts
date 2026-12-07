// Content of the detailed roadmap page. It follows the Mumcord spec (specs/01-foundation-specification.md,
// section 2 and the epic table) and the wiki's Roadmap page; the short version lives in the i18n dicts.
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import type { RoadmapText } from "../i18n/bundle";

export type Status = "done" | "now" | "planned" | "later";

export interface Stage {
  id: string;
  tag: string;
  title: string;
  status: Status;
  version?: string;
  summary: string;
  items?: string[];
  groups?: StageGroup[];
}

// A themed block inside an epic, released with the given version.
export interface StageGroup {
  title: string;
  /** Shown as a pill; left out when the whole epic ships as one version. */
  version?: string;
  items: string[];
  /** Items already built on main (indexes into items), ticked off on the page. */
  done?: number[];
  /** Design sketches from the issues, by file name in src/assets/mockups (without .png). */
  mockups?: Mockup[];
}

export interface Mockup {
  shot: string;
  issue: number;
  caption: string;
}

export interface RoadmapPage {
  title: string;
  description: string;
  label: string;
  intro: string;
  status: Record<Status, string>;
  doneTitle: string;
  nextTitle: string;
  laterTitle: string;
  /** "{n}" is replaced with the number of delivered items. */
  delivered: string;
  showAll: string;
  statDone: string;
  statReleases: string;
  statNext: string;
  mockupsTitle: string;
  mockupsNote: string;
  ideaTitle: string;
  ideaBody: string;
  idea: string;
  changelog: string;
  /** Epic subpages. "{done}" and "{total}" are replaced in epicProgress. */
  epicOpen: string;
  epicBack: string;
  epicPrev: string;
  epicNext: string;
  epicProgress: string;
  epicItems: string;
  epics: Stage[];
}

const source: Record<"de" | "en", RoadmapPage> = {
  de: {
    title: "Roadmap",
    description:
      "Die Roadmap von Mumcord im Detail: was jedes Epic bringt, was schon fertig ist und was als Nächstes kommt.",
    label: "Wohin es geht",
    intro:
      "Mumcord wächst in Epics. Das sind große Etappen, und jede erscheint mit einer eigenen Version. Hier siehst du, was wir schon geschafft haben, woran wir gerade bauen und was danach kommt. Alles hier ist ein Vorschlag, Reihenfolge und Umfang können sich noch ändern.",
    status: { done: "fertig", now: "in Arbeit", planned: "als Nächstes", later: "später" },
    doneTitle: "Geschafft",
    nextTitle: "Als Nächstes",
    laterTitle: "Danach",
    delivered: "{n} Punkte geliefert",
    showAll: "Alle anzeigen",
    statDone: "Epics fertig",
    statReleases: "Releases",
    statNext: "Nächstes Ziel",
    mockupsTitle: "Entwürfe aus den Issues",
    mockupsNote: "Nur Skizzen, nichts davon ist final. Namen und Inhalte sind ausgedacht.",
    ideaTitle: "Fehlt dir was?",
    ideaBody: "Schreib's in die Issues auf GitHub. Wir lesen mit und planen danach.",
    idea: "Feature wünschen",
    changelog: "Was schon erschienen ist, steht im Changelog",
    epicOpen: "Zum Epic",
    epicBack: "Zur Roadmap",
    epicPrev: "Vorheriges Epic",
    epicNext: "Nächstes Epic",
    epicProgress: "{done} von {total} erledigt",
    epicItems: "{n} Punkte",
    epics: [
      {
        id: "epic-1",
        tag: "Epic 1",
        title: "Der Client für jeden Tag",
        status: "done",
        version: "0.3.0",
        summary: "Alles für die Runde am Abend. Kam in drei Versionen raus, mit 0.3.0 war Epic 1 abgeschlossen.",
        groups: [
          {
            title: "Für jeden Tag",
            version: "0.1.0",
            items: [
            "In einer Minute eingerichtet. Identität, Mikrofon und Sprechmodus, fertig",
            "Server-Leiste, mumble://-Links und eine Zertifikatsprüfung, wenn du einen Server zum ersten Mal besuchst",
            "Ein Fenster mit Server-Leiste, Kanalliste, Chat und Mitgliederliste",
            "Push-to-Talk mit Tasten oder Maustasten, auch unter Wayland. Wer lieber nicht drückt, nimmt Sprachaktivierung",
            "Rausch- und Echounterdrückung, dazu die Lautstärke für jede Person einzeln",
            "Chat im Kanal und privat, mit Markdown und Bildern. Der Verlauf liegt auf deinem Rechner",
            "Kanälen folgen, ohne drin zu sein, samt Ungelesen-Zähler",
            "Registrieren, Avatare und Profile. Nach einem Abbruch verbindet sich alles wieder",
            "Hell und dunkel, auf Deutsch, Englisch und Spanisch, mit Tray-Symbol und Diagnosedatei",
            "Musikqualität bis 510 kbit/s (kam mit 0.1.1 nach)",
            ],
          },
          {
            title: "Mehr Chat",
            version: "0.2.0",
            items: [
            "Link-Vorschauen. Pro Nachricht wegklickbar, im Wizard und in den Einstellungen ganz abschaltbar",
            "Karten für YouTube, Twitch und Spotify, die erst laden, wenn du draufklickst",
            "Externe Bilder im Chat und ein Bildbetrachter mit Zoom",
            "GIF-Favoriten, mit Quellenangabe für Giphy und Tenor",
            "@Erwähnungen mit Autovervollständigung und eigenem Ton und eigener Benachrichtigung",
            "Code mit Syntax-Hervorhebung, dazu eine Formatierungsleiste und Kürzel",
            "Die Schwelle für die Sprachaktivierung von Hand einstellen",
            "„Läuft gerade“ zeigt, welche Musik du hörst (Linux und Windows)",
            "Vorschauen und alte Verläufe räumen sich selbst auf",
            ],
          },
          {
            title: "Im Spiel",
            version: "0.3.0",
            items: [
            "Positional Audio (Beta) über Mumble Link und die offiziellen Spiel-Plugins von Mumble, auch in den Schnelleinstellungen schaltbar. Wer gerade Positionsdaten sendet, hat ein „3D“-Symbol",
            "Overlay direkt im Spiel, auch im exklusiven Vollbild. Unter Linux läuft es als Vulkan-Layer (wie MangoHud), auch in Steam- und Proton-Spielen, getestet etwa mit Tyr und Supermarket Simulator. Windows bekommt es später über die Grafikschnittstelle des Spiels, bis dahin gibt's das Overlay-Fenster",
            "Für jedes Spiel einzeln an- und ausschaltbar, mit Position, Größe und Deckkraft. Bevor du es einschaltest, gibt's einen Hinweis zu Anti-Cheat",
            "Startet von selbst mit dem Spiel. Global „Aus“ oder „An“, mit Ausnahmen pro Spiel, im Wizard wählbar und standardmäßig aus",
            "Spiele, deren Anti-Cheat Overlays sperrt oder meldet, bleiben standardmäßig außen vor, mit Begründung. Das sind VALORANT und League of Legends (Riot Vanguard), Call of Duty mit Modern Warfare II/III, Warzone und Black Ops 6 (Ricochet), Counter-Strike 2 in FACEIT-Matches (FACEIT Anti-Cheat), PUBG: BATTLEGROUNDS (BattlEye) und Apex Legends (Easy Anti-Cheat)",
            "Wo kein Overlay im Spiel geht, zeigt ein schwebendes Fenster, wer spricht. Klicks gehen einfach durch. Unter macOS gibt's kein Overlay",
            "„Spielt gerade“, wenn du willst. Erkennt das Spiel über Mumble Link, bekannte Programme und Steam, und über Steam können andere dir ins Spiel folgen",
            "@Erwähnungen zum Anklicken. Drüberfahren zeigt eine Vorschau, Klick öffnet das Profil, Rechtsklick ein Menü",
            "Rechtsklick auf Leute öffnet ein Menü mit Symbolen und Schaltern. Dazu ein neues Profil, in dem Änderungen sofort gelten",
            "Schnelleinstellungen hinterm Zahnrad, für Vorschauen, Design, Overlay, das Teilen von Musik und Spiel, dein Profil und die Registrierung auf dem Server",
            "Einstellungen mit Suche. Sie findet Bereiche und einzelne Einstellungen, springt hin und hebt sie hervor. Die Seitenleiste scrollt nicht mit",
            "Neuer Bereich Barrierefreiheit mit sichtbaren Tastaturhinweisen, Ansagen für Screenreader und Sprunglinks, alles einzeln schaltbar",
            "Unter KDE Wayland legt Mumcord die Fensterregel fürs Overlay mit einem Klick an",
            "Feinschliff. Weniger runde Ecken, und gesendete Bilder sind so scharf, wie das Server-Limit es zulässt",
            "Alle 24 Amtssprachen der EU, auch im Tray-Menü. In der Auswahl steht jede Sprache unter ihrem eigenen Namen",
            "Ein Schritt im Wizard zum Datenschutz, der zeigt, womit sich Mumcord wann verbindet",
            ],
          },
          {
            title: "Mumcord unter sich",
            version: "0.3.0",
            items: [
            "Geteilter Chatverlauf. Mumcord-Clients reichen bis zu 7 Tage Kanalverlauf weiter, so liest du nach, was vor deinem Beitreten geschrieben wurde. Private Nachrichten nie. Die Nachrichten sind als „aus dem Verlauf von …“ markiert, und das Ganze lässt sich abschalten",
            "Du bekommst nur, was vor deinem Beitreten oder Folgen geschrieben wurde, und nichts doppelt",
            "Liest du weiter oben, bringt dich „Zu den neuesten“ wieder runter",
            "Ein Abzeichen für Leute, die Mumcord nutzen",
            "Doppelklick auf eine Person öffnet den privaten Chat, ein Klick heftet ihre Karte an",
            "Ein neues Profil, in dem alles steht, was du für die Person eingestellt hast",
            "Freunde mit Online-Status. Mumcord erkennt sie am Zertifikat, auch auf anderen Servern und nach Umbenennungen",
            "Der private Verlauf mit Freunden bleibt erhalten",
            "Die Freundesliste in der rechten Spalte zeigt, in welchem Kanal sie gerade sind",
            "Rechtsklick auf eine Person oder einen Freund, dann „‹Kanal› beitreten“",
            "Die rechte Spalte hat einklappbare Bereiche „In ‹Kanal›“, „In anderen Kanälen“ und „Freunde“",
            "Bilder reinziehen und einfügen klappt jetzt zuverlässig. Du siehst vorher eine Vorschau, kannst mehrere auf einmal schicken, und sie werden aufs Server-Limit komprimiert",
            "Bilder in voller Größe (Beta). Offizielle Clients bekommen eine Vorschau im Rahmen des Server-Limits, Mumcord-Nutzer laden das ganze Bild im Bildbetrachter direkt vom Absender. Anbieten und Laden lassen sich einzeln abschalten",
            ],
          },
        ],
      },
      {
        id: "epic-2",
        tag: "Epic 2",
        title: "Mehrere Server, Themes und Feinschliff",
        status: "done",
        version: "0.4.0",
        summary: "Kam komplett als Version 0.4.0. Mehrere Server gleichzeitig, eigene Themes, das Overlay im Spiel für Windows und die ersten direkten Verbindungen zwischen Mumcord-Nutzern. Positional Audio, Spiel-Plugins und Bilder in voller Größe bleiben vorerst Beta.",
                groups: [
          {
            title: "Mehrere Server gleichzeitig",
            items: [
              "Bis zu 5 Server gleichzeitig, einstellbar von 1 bis 15. Reden kannst du auf einem, mitlesen, schreiben und Benachrichtigungen kriegen auf allen",
              "Server mit „Beim Start immer verbinden“ und die zuletzt offenen verbinden sich von selbst. Bricht einer ab, verbindet er sich für sich neu",
              "Benachrichtigungen und private Nachrichten tragen den Servernamen, und du kannst Benachrichtigungen pro Server stummschalten",
              "„Kanal beitreten“ geht auch bei Freunden auf einem anderen Server. Ein mumble://-Link zu einem Server, mit dem du schon verbunden bist, springt direkt hin",
            ],
          },
          {
            title: "Themes und Look",
            items: [
              "Eigene Themes aus ein paar Grundfarben, mit Vorlagen und Live-Vorschau. Jedes gibt's dunkel und hell, die zweite Version rechnet Mumcord selbst aus und achtet auf gut lesbaren Kontrast",
              "Themes wählst du als Farbkreise. Eigene kannst du speichern, umbenennen und löschen und die helle und dunkle Version nebeneinander bearbeiten",
              "Themes als Text teilen. Im Chat taucht eine Vorschaukarte auf, und ein Klick übernimmt das Theme für die App oder für einen Server",
              "Wenn du magst, ein eigenes Theme pro Server",
              "Der Look dieser Website in der App, mit leuchtenden Knöpfen, Farbverläufen, Glas und etwas Filmkorn. Lässt sich abschalten",
            ],
          },
          {
            title: "Feinschliff und große Server",
            items: [
              "Eigene Auswahllisten statt Browser-Optik, und alle Eingabefelder in den Einstellungen stehen sauber untereinander",
              "Während ein Bild im Chat in voller Größe lädt, läuft darunter ein schmaler Fortschrittsbalken",
              "Große Server frieren beim ersten Anzeigen nicht mehr ein. Neu sind die Schalter „Leere Kanäle ausblenden“ und „Sprechende zuerst“",
              "Gesendete Nachrichten stehen sofort da, leicht grau, bis der Server sie bestätigt. Klappt das nicht, kannst du sie nochmal senden oder löschen",
              "Der Profilkommentar kann Fett, Kursiv, Links und Listen",
              "Ein eigener Regler für die Bitrate, bis zum höchsten Wert, den Server und Mumble mitmachen",
              "Falsches Passwort? Dann fragt gleich ein Fenster nach dem richtigen und speichert es, wenn du willst",
              "Wer im Kanal nur zuhört, steht mit einem Ohr-Symbol in der normalen Liste und nicht mehr in einer eigenen Gruppe",
              "Was du für eine Person eingestellt hast, etwa Lautstärke oder Stummschalten, steht eingeklappt im Profil. Ist etwas verstellt, siehst du einen kurzen Hinweis",
              "Kanäle mit Passwort. Mumcord fragt danach und merkt es sich pro Server, gesperrte Kanäle haben ein Schloss",
              "Tooltips passen jetzt zum Theme, statt grau vom System zu kommen",
            ],
          },
          {
            title: "Chat",
            items: [
              "Auf Nachrichten antworten, im Kanal und privat. Dabei steht ein kurzes Zitat, das auch der offizielle Mumble-Client lesen kann, und ein Klick darauf springt zum Original",
              "Bei langen Nachrichten sitzt das Profilbild oben am Namen, und beides bleibt beim Scrollen sichtbar",
              "Antwortet jemand auf deine Nachricht, zählt das wie eine @Erwähnung",
              "Aus „> Text“ wird ein Zitat, auch per Knopf. „>_>“ und ähnliche Smileys bleiben in Ruhe",
              "Die Willkommensnachricht des Servers und die Kanalbeschreibung kannst du wegklicken. Ändern sie sich, tauchen sie wieder auf",
              "Rechtsklick auf einen Link im Chat zum Kopieren oder Öffnen",
              "Behoben: YouTube- und Twitch-Videos laufen jetzt auch in den fertigen Versionen unter Linux und macOS direkt im Chat",
            ],
          },
          {
            title: "Wie gut ist die Verbindung?",
            items: [
              "Im Profil siehst du die Verbindung auf einen Blick (gut, mittel, schwach). Aufgeklappt gibt's Ping, Paketverlust, Bandbreite und UDP oder TCP, auch für dich selbst. Im Menü einer Person stehen kurz Ping und Verbindungsart. Admins sehen außerdem Client und Betriebssystem",
              "Leute mit schwacher Verbindung bekommen ein kleines Signal-Symbol. Lässt sich abschalten",
            ],
          },
          {
            title: "Overlay",
            items: [
              "Das Overlay im Spiel gibt's jetzt auch unter Windows, als eigenes Fenster über dem Spiel, durch das Klicks durchgehen. Es lädt nichts ins Spiel und geht deshalb auch bei Anti-Cheat. Nur im exklusiven Vollbild siehst du es nicht",
              "Geprüft haben wir richtige Farben in HDR-Spielen, Spiele aus Flatpak-Steam und randloses Vollbild unter KDE und GNOME",
              "Behoben: Wenn du Mumcord schließt oder aktualisierst, stürzt ein laufendes Spiel nicht mehr ab",
              "Overlay im Spiel auch in nativen Linux-Spielen mit OpenGL, zum Beispiel Project Hospital, Euro Truck Simulator 2 und Hearts of Iron IV. Mumcord zeigt dir die passende Steam-Startoption zum Kopieren, und die hält auch nach Updates",
              "Das Overlay-Fenster fällt weg. Wer es genutzt hat, sieht einmal einen Hinweis und landet in den Einstellungen fürs Overlay im Spiel",
              "„Spiel beitreten“ geht auch bei Spielen, die ihre Serveradresse über Mumble Link mitteilen",
            ],
          },
          {
            title: "Direkt von Mumcord zu Mumcord",
            items: [
              "Direkte, verschlüsselte Verbindungen zwischen Mumcord-Nutzern, ohne fremden Server. Das läuft über IPv6, die Portfreigabe im Router oder das eigene Netz",
              "Weil die anderen dabei deine IP-Adresse sehen, fragt Mumcord vorher einmal. Ändern kannst du das in den Einstellungen",
              "Bilder in voller Größe kommen so viel schneller an. Klappt keine direkte Verbindung, läuft es wie bisher",
              "Machst du den Bildbetrachter zu, lädt das Bild im Hintergrund weiter. Abbrechen geht mit dem × am Fortschrittsbalken",
            ],
          },
          {
            title: "Zusammen schauen (Beta)",
            items: [
              "YouTube-Watch-Party. Alle im Sprachkanal sehen dasselbe Video zur selben Zeit, jeder darf pausieren und spulen, und alle füllen eine gemeinsame Playlist",
              "Bildschirm oder Fenster teilen, für bis zu 8 Zuschauer, standardmäßig in 720p mit 30 Bildern pro Sekunde. Unter Windows und macOS auf Wunsch mit dem Ton der geteilten App, unter Linux ohne Ton",
              "Beides startest du über den Apps-Knopf im Chat deines Sprachkanals",
              "Watch-Party und geteilte Bildschirme laufen in schwebenden Fenstern in der App. Die kannst du verschieben, größer ziehen und einklappen. Oben im Chat steht, was im Kanal gerade läuft",
              "Teilst du deinen Bildschirm, siehst du einen roten Balken mit „Beenden“, und bei den anderen hat dein Bild einen roten Ring mit „LIVE“",
              "Wer später in den Kanal kommt, sieht laufende Watch-Partys und geteilte Bildschirme sofort. Eine neue Watch-Party wartet pausiert, bis jemand auf Play drückt",
              "Spricht jemand, wird der Ton von Video und geteiltem Bildschirm leiser. Wie viel, stellst du ein",
              "Kurze Töne, wenn jemand eine Watch-Party startet, beitritt oder verlässt und wenn jemand den Bildschirm teilt. Jeder Ton lässt sich einzeln abschalten",
            ],
          },
          {
            title: "Installation unter Linux und Updates",
            items: [
              "Pakete für Debian und Ubuntu (.deb), Fedora und openSUSE (.rpm), Arch (AUR: mumcord-bin) und das AppImage, jeweils für x86_64 und ARM64",
              "Installation mit einer Zeile im Terminal, samt Menüeintrag und mumble://-Links",
              "„Mumcord beim Anmelden starten“ auf allen Systemen",
              "Wenn du willst, sagt Mumcord Bescheid, sobald eine neue Version da ist. Dafür fragt es höchstens einmal am Tag bei GitHub nach",
            ],
          },
        ],
      },
      {
        id: "epic-3",
        tag: "Epic 3",
        title: "Komfort",
        status: "done",
        version: "0.5.0",
        summary: "Für alle, die jeden Abend drin hängen. Mehr Ruhe durch Blockieren, Nachrichtenfilter und eine Benachrichtigungszentrale. Dazu mehrere Identitäten, Server-Info, ein neues Design für Assistent, Einstellungen, Watch-Party und Kanalbaum, Audio pro Kanal, ein Low-Latency-Modus zum Musikmachen, Updates in der App und ein optionales Relay für direkte Verbindungen.",
        groups: [
          {
            title: "Komfort im Alltag",
            items: [
              "Globale Tastenkürzel, nicht nur für Push-to-Talk",
              "Ein Tray-Menü, das alles kann",
              "Einstellungen aus dem offiziellen Mumble-Client übernehmen",
              "In andere Kanäle flüstern und rufen",
              "Öffentlicher Server-Browser",
              "„Bitte nicht stören“. Ein Schalter, und Benachrichtigungen, Töne und Pop-ups sind still. Stimmen hörst du weiter",
              "@all und @channel erwähnen alle auf dem Server oder im Kanal",
              "Rechtsklick auf Stumm und Taub wechselt Mikrofon und Kopfhörer, mit Lautstärke und Pegelanzeige",
              "Rechtsklick auf Auflegen. Nur die Sprache verlassen und weiter mitlesen, einen Server trennen oder alle",
              "Den Einrichtungsassistenten nochmal starten, ohne dass deine Identität angefasst wird",
              "mumble://-Links im Chat werden zur Karte für Server oder Kanal, ein Klick und du bist verbunden",
              "Eigene Töne, wenn du gekickt oder gebannt wirst",
              "Audiodateien im Chat bekommen einen eigenen Player. Abspielen, spulen und Lautstärke gehen direkt in der Nachricht",
              "Links zu Spotify, Apple Music, Tidal und anderen Musikdiensten werden zur Musikkarte. Die spielt erst nach einem Klick, über den offiziellen Player des Dienstes",
            ],
            done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
            mockups: [
              { shot: "epic3-64-hotkeys-settings-dark", issue: 64, caption: "Globale Tastenkürzel in den Einstellungen" },
              { shot: "epic3-65-tray-menu-and-icon-states-dark", issue: 65, caption: "Das Tray-Menü und die Zustände des Symbols" },
              { shot: "66-import-wizard-dark", issue: 66, caption: "Einstellungen aus Mumble übernehmen" },
              { shot: "67-whisper-live-dark", issue: 67, caption: "In einen anderen Kanal flüstern" },
              { shot: "68-server-browser-dark", issue: 68, caption: "Der öffentliche Server-Browser" },
              { shot: "epic3-69-dnd-quick-settings-dark", issue: 69, caption: "„Bitte nicht stören“ in den Schnelleinstellungen" },
              { shot: "70-mentions-dark", issue: 70, caption: "@channel und @all im Eingabefeld" },
              { shot: "io-devices-dark", issue: 153, caption: "Geräte wechseln an Stumm und Taub" },
              { shot: "disconnect-menu-dark", issue: 154, caption: "Das Menü am Auflegen-Knopf" },
              { shot: "epic3-rerun-wizard-dark", issue: 149, caption: "Den Einrichtungsassistenten nochmal starten" },
              { shot: "mumble-link-card-dark", issue: 175, caption: "Ein mumble://-Link als Karte" },
              { shot: "audio-embed-dark", issue: 260, caption: "Ein Audio-Link mit Player im Chat" },
              { shot: "music-embed-dark", issue: 262, caption: "Eine Musikkarte im Chat" },
            ],
          },
          {
            title: "Neues Design",
            items: [
              "Ein neuer Einrichtungsassistent, ruhig und klar. Voreinstellungen von „Alles an“ bis „Maximale Privatsphäre“, in etwa zwei Minuten durch",
              "Die Einstellungen neu sortiert. Weniger und klarere Bereiche, überall die gleichen Karten und eine Suche, die jede Einstellung findet",
              "Watch-Party und Bildschirm teilen bekommen eine eigene Kino-Ansicht. Mit Zeitleiste, Lautstärke, Playlist und der Info, wer gerade zuschaut",
              "Video oder geteilten Bildschirm in ein eigenes Fenster holen, etwa auf den zweiten Monitor oder über ein Spiel, auf Wunsch immer im Vordergrund",
              "Die Mitgliederspalte rechts einklappen, ganz oder zu einer schmalen Leiste mit Profilbildern. Dann hat der Chat mehr Platz",
              "Die Übersicht der privaten Nachrichten sieht neu aus",
              "Hinter dem Kanalnamen steckt ein Menü mit allen Aktionen und einer Kanal-Info",
              "Server- und Kanalbaum neu gestaltet. Jeder Kanal hat ein Rechtsklick-Menü, das Nutzerlimit steht am Namen, und die Status-Symbole sind eindeutig",
              "Schnelleinstellungen überarbeitet",
              "Das Nutzer-Panel unten links sieht neu aus",
            ],
            done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
            mockups: [
              { shot: "wizard-1-welcome-dark", issue: 159, caption: "Der neue Einrichtungsassistent" },
              { shot: "wizard-0-presets-dark", issue: 159, caption: "Voreinstellungen im Assistenten" },
              { shot: "settings-a-voice-audio-dark", issue: 161, caption: "Neue Einstellungen für Stimme und Audio" },
              { shot: "settings-b-privacy-connections-dark", issue: 161, caption: "Neue Einstellungen für Privatsphäre und Verbindungen" },
              { shot: "watch-together-dark", issue: 163, caption: "Zusammen schauen in der neuen Ansicht" },
              { shot: "screen-share-viewer-dark", issue: 163, caption: "Einen geteilten Bildschirm anschauen" },
              { shot: "pop-out-dark", issue: 164, caption: "Video im eigenen Fenster" },
              { shot: "layout-b-dark", issue: 165, caption: "Die Mitgliederspalte als schmale Leiste" },
              { shot: "pm-dark", issue: 173, caption: "Die neue Übersicht der privaten Nachrichten" },
              { shot: "channel-menu-dark", issue: 170, caption: "Das Menü hinter dem Kanalnamen" },
              { shot: "tree-dark", issue: 172, caption: "Der neue Server- und Kanalbaum" },
              { shot: "quick-settings-dark", issue: 234, caption: "Die überarbeiteten Schnelleinstellungen" },
              { shot: "user-panel-dark", issue: 246, caption: "Das neue Nutzer-Panel" },
            ],
          },
          {
            title: "Ruhe und Privatsphäre",
            items: [
              "Leute blockieren. Von ihnen kommen dann keine Nachrichten, keine Stimme und keine Einladungen mehr, und Mumcord erkennt sie am Zertifikat statt am Namen",
              "Private Nachrichten nur von Freunden, von allen oder von niemandem, auch pro Server. Was von Fremden kommt, landet bei den Nachrichtenanfragen",
              "Die Glocke öffnet eine Benachrichtigungszentrale. Da sammeln sich Erwähnungen, Antworten, Anfragen und Einladungen von allen Servern, und bei „Bitte nicht stören“ auch alles, was sonst aufpoppen würde",
              "Solange eingebettete Inhalte aus sind, lädt eine Watch-Party nichts von YouTube oder Twitch",
              "Sind Link-Vorschauen und eingebettete Inhalte aus, sagt dir ein Hinweis im Chat Bescheid, statt nur stumm den Link zu zeigen",
            ],
            done: [0, 1, 2, 3, 4],
            mockups: [
              { shot: "block-menu-dark", issue: 140, caption: "Jemanden blockieren" },
              { shot: "pm-chat-request-dark", issue: 141, caption: "Eine Nachrichtenanfrage von jemand Fremdem" },
              { shot: "notification-centre-dark", issue: 143, caption: "Die Benachrichtigungszentrale" },
              { shot: "embed-hint-dark", issue: 261, caption: "Der Hinweis bei ausgeschalteten Vorschauen" },
            ],
          },
          {
            title: "Server und Identitäten",
            items: [
              "Mehrere Identitäten, und pro Server wählst du, mit welcher du dich verbindest",
              "Server hinzufügen und bearbeiten in einem aufgeräumten Dialog, mit Identität und „Verbindung testen“",
              "Server-Info mit Version, Limits, Zertifikat und deinen Rechten auf einen Blick. Am Server muss dafür nichts geändert werden",
              "Bei gespeicherten Kanal-Passwörtern siehst du, zu welchem Kanal sie gehören, und kannst ihnen Namen geben",
              "Die Server-Info zeigt auch, ob ein Mumbot oder ein mumpeer-Relay angekündigt ist",
            ],
            done: [0, 1, 2, 3, 4],
            mockups: [
              { shot: "epic3-ids-dark", issue: 148, caption: "Mehrere Identitäten verwalten" },
              { shot: "server-dialog-dark", issue: 151, caption: "Der neue Dialog für Server" },
              { shot: "server-info-dark", issue: 147, caption: "Die Server-Info" },
            ],
          },
          {
            title: "Klang und Musik",
            items: [
              "Rechtsklick auf die Verbindungsinfo, und du stellst Bitrate, Musikqualität und Low-Latency-Modus mitten im Gespräch ein",
              "Ein Low-Latency-Modus zum gemeinsamen Musikmachen. Vom Mund zum Ohr sind's dann rund 40 statt 90 ms, auch auf normalen Mumble-Servern",
              "Audio pro Kanal. Jeder Kanal merkt sich Musikqualität, Low-Latency-Modus und Bitrate selbst",
              "Bessere Rauschunterdrückung mit dem RNNoise-Modell von 2024, als Beta",
            ],
            done: [0, 1, 2, 3],
            mockups: [
              { shot: "connection-quick-panel-dark", issue: 155, caption: "Sprachqualität direkt an der Verbindungsinfo" },
              { shot: "low-latency-dark", issue: 156, caption: "Der Low-Latency-Modus" },
              { shot: "channel-audio-dark", issue: 171, caption: "Audio-Einstellungen für einen Kanal" },
            ],
          },
          {
            title: "Direkte Verbindungen über ein Relay",
            items: [
              "Wenn keine direkte Verbindung klappt, etwa hinter CGNAT, oder du deine IP-Adresse nicht zeigen willst, reicht ein mumpeer-Relay die Daten weiter",
              "Der Inhalt bleibt Ende-zu-Ende verschlüsselt. Das Relay schiebt nur Bytes durch und lässt nur Leute vom eigenen Server rein",
              "Ist optional. Eine Community kann das Relay zusammen mit Mumbot betreiben, und ohne Relay geht alles wie bisher",
              "Du stellst ein, ob das Relay aus ist, nur einspringt, wenn's direkt nicht klappt, oder immer läuft, damit deine IP-Adresse verborgen bleibt",
            ],
            done: [0, 1, 2, 3],
            mockups: [
              { shot: "epic3-62-relay-setting-and-connection-info-dark", issue: 62, caption: "Die Relay-Einstellung und die Verbindungsinfo" },
            ],
          },
          {
            title: "Updates und Installation",
            items: [
              "Updates direkt in der App. Mumcord prüft, lädt herunter, checkt die Signatur und startet neu",
              "Unter Windows gibt's neben dem Installer eine portable Mumcord.exe",
            ],
            done: [0, 1],
            mockups: [
              { shot: "update-available-dark", issue: 168, caption: "Ein Update ist da" },
            ],
          },
        ],
      },
      {
        id: "epic-3.1",
        tag: "Epic 3.1",
        title: "Plugins",
        status: "done",
        version: "0.6.0",
        summary: "Kleine, sichere Plugins für Mumcord. Du installierst sie aus einem offiziellen Verzeichnis in den Einstellungen, am Server ändert sich nichts, und ein Backend von uns braucht's auch nicht. Das erste Plugin sind die Echolings.",
        groups: [
          {
            title: "Plugins in Mumcord",
            done: [0, 1, 2, 3],
            items: [
              "Ein Bereich „Plugins“ in den Einstellungen. Dort stöberst du, installierst, schaltest ein und aus, stellst ein, aktualisierst und entfernst. Konten und Bewertungen gibt's nicht",
              "Bevor du installierst, steht in klaren Worten da, was ein Plugin darf. Optionale Teile kannst du ablehnen und später noch ändern",
              "Plugins zeigen ihre Oberfläche nur an festen Stellen und nie als eigenes HTML. Gezeichnet wird sie von Mumcord, in deinem Theme und barrierefrei",
              "Ein Server kann über Mumbot empfehlen, welche Plugins seine Community nutzt. Das taucht ganz ruhig in der Benachrichtigungszentrale auf",
            ],
            mockups: [
              { shot: "plugins-installed-dark", issue: 277, caption: "Installierte Plugins in den Einstellungen" },
              { shot: "plugins-prompt-dark", issue: 275, caption: "Was ein Plugin darf, vor der Installation" },
              { shot: "plugins-server-suggestion-dark", issue: 283, caption: "Ein Server empfiehlt ein Plugin" },
            ],
          },
          {
            title: "Sicher und ohne Backend",
            done: [0, 1, 2, 3, 4],
            items: [
              "Plugins laufen abgeschottet in einer Sandbox. An Netz, Dateien, Mikrofon oder dein Zertifikat kommen sie nicht ran",
              "Nur signierte, geprüfte Pakete. Inoffizielle Plugins sind deutlich gekennzeichnet",
              "Updates ohne Überraschungen. Ein Plugin bekommt nie heimlich mehr Rechte, und ein schädliches lässt sich schnell für alle abschalten",
              "Ein offizielles Plugin-Verzeichnis auf GitHub, öffentlich nachvollziehbar und ohne Server von Mumcord",
              "Verzeichnisse von Communities kannst du per URL dazunehmen. Sie sind klar als nicht geprüft markiert",
            ],
            mockups: [
              { shot: "plugins-unofficial-dark", issue: 276, caption: "Ein inoffizielles Plugin" },
              { shot: "plugins-updates-dark", issue: 278, caption: "Updates für Plugins" },
            ],
          },
          {
            title: "Für Entwickler",
            done: [0, 1, 2, 3, 4],
            items: [
              "Ein kleines, strenges Manifest und klare Regeln für Versionen",
              "Eine Schnittstelle für Ereignisse, Speicher, Timer, Benachrichtigungen und das Theme. Für jedes davon braucht's eine Erlaubnis",
              "Über Mumble-Plugin-Daten redet ein Plugin mit demselben Plugin bei anderen Mumcord-Nutzern",
              "Vorlage, Kommandozeilen-Tool, SDK und Test-Umgebung. Damit steht ein Plugin an einem Nachmittag",
              "Auf der Website stehen die Plugins aus dem offiziellen Verzeichnis",
            ],
          },
          {
            title: "Die ersten Plugins",
            done: [0, 1, 2, 3],
            items: [
              "Umfragen als erstes Test-Plugin. Frage stellen, abstimmen und zusehen, wie das Ergebnis live mitläuft, im Kanal oder privat",
              "Würfeln als zweites Test-Plugin. /roll im Chat mit der üblichen Würfelnotation, dazu eine animierte Würfelkarte und Würfe, die alle nachprüfen können",
              "Echolings. Ein kleines Wesen aus Klang, das in Mumcord wohnt, mit dir und deinen Freunden wächst und im Sprachkanal neben dir auftaucht. Es drängelt nicht, straft nicht und will dir nichts verkaufen",
              "Gebaut nur auf der öffentlichen Plugin-Schnittstelle. Das zeigt, dass sie reicht, und dient als Beispiel in der Doku",
            ],
            mockups: [
              { shot: "plugin-poll-dark", issue: 284, caption: "Eine Umfrage im Chat" },
              { shot: "plugin-dice-dark", issue: 285, caption: "Ein Wurf im Chat" },
              { shot: "echolings-dark", issue: 264, caption: "Ein Echoling zu Hause" },
              { shot: "plugins-slot-dark", issue: 279, caption: "Ein Plugin an seinem Platz in Mumcord" },
            ],
          },
        ],
      },
      {
        id: "epic-4.1",
        tag: "Epic 4.1",
        title: "Dateien, Bildschirm, Kamera und Plugins",
        status: "now",
        version: "0.7.0",
        summary: "Dateien teilen, ohne dass jemand deine IP-Adresse sieht. Eine Bildschirmübertragung, die mehr Leute in besserer Qualität sehen. Deine Kamera mit unscharfem Hintergrund, und Plugins, die im Kanal zeichnen und spielen. Das alles läuft über das Relay des Servers, am Mumble-Server ändert sich nichts.",
        groups: [
          {
            title: "Dateien teilen",
            done: [0, 1, 2, 3, 4, 5],
            items: [
              "Dateien bis 2 GB in den Chat ziehen oder mit der Büroklammer anhängen. Ordner werden vorher gezippt",
              "Läuft immer übers Relay und ist Ende-zu-Ende-verschlüsselt. Deine IP-Adresse sieht niemand, und die Datei kommt nie auf den Mumble-Server",
              "Nichts lädt von allein. Jeder Download braucht deinen Klick, danach prüft Mumcord die SHA-256-Prüfsumme, die du auch kopieren kannst",
              "Bei riskanten Dateitypen wie Programmen und Skripten warnt Mumcord, bevor du sie öffnest",
              "Eine Datei bleibt verfügbar, solange die Person online ist, aber höchstens 24 Stunden",
              "Im offiziellen Mumble-Client steht eine kurze Zeile, dass hier eine Datei geteilt wurde",
            ],
            mockups: [
              { shot: "files-offer-dark", issue: 348, caption: "Eine geteilte Datei im Chat" },
              { shot: "files-drop-dark", issue: 348, caption: "Eine Datei in den Chat ziehen" },
              { shot: "files-risky-dark", issue: 348, caption: "Die Warnung vor einem Programm" },
            ],
          },
          {
            title: "Bildschirm teilen, nur besser",
            done: [0, 1, 2, 3, 4],
            items: [
              "Vor dem Start wählst du Auflösung bis 4K und Bildrate bis 60 fps, und während der Übertragung änderst du beides, ohne neu zu starten",
              "Auf scharfen Text oder flüssige Bewegung optimieren, dazu ein Upload-Limit",
              "Mehr Zuschauer. Übers Relay lädst du nur einmal hoch, und bis zu 25 Leute schauen zu",
              "AV1 auf der Grafikkarte oder in Software, für scharfen Text bei weniger Bandbreite. VP9 bleibt als Rückfall",
              "Zuschauer wählen ihre eigene Bildrate und sehen, in welcher Qualität die Übertragung bei ihnen ankommt",
            ],
            mockups: [
              { shot: "share-start-dark", issue: 355, caption: "Auflösung, Bildrate und Codec wählen" },
              { shot: "share-live-bar-dark", issue: 355, caption: "Die Qualität während der Übertragung ändern" },
              { shot: "share-viewers-dark", issue: 355, caption: "Bis zu 25 Zuschauer übers Relay" },
            ],
          },
          {
            title: "Kamera",
            done: [0, 1, 2, 3, 4],
            items: [
              "Deine Kamera für alle in deinem Sprachkanal, nur übers Relay und Ende-zu-Ende-verschlüsselt",
              "Ein Kameraraum mit bis zu 9 Kameras im Raster über dem Chat, auch neben einer Bildschirmübertragung oder Watch-Party",
              "Hintergrund unscharf oder ein Bild dahinter, berechnet auf deinem PC. Deine eigenen Bilder verlassen das Gerät nie",
              "Die Kamera ist am Anfang immer aus, und du siehst erst mal eine Vorschau. Gesendet wird erst, wenn du sie einschaltest",
              "Es gibt keine Aufnahme-Funktion, Blockierte sehen deine Kamera nie, und wer will, bleibt ganz ohne Video",
            ],
            mockups: [
              { shot: "camera-preview-blur-dark", issue: 388, caption: "Vorschau mit unscharfem Hintergrund" },
              { shot: "camera-room-4-dark", issue: 388, caption: "Der Kameraraum mit vier Kameras" },
              { shot: "camera-room-share-dark", issue: 388, caption: "Kameras neben einer Bildschirmübertragung" },
            ],
          },
          {
            title: "Bild und Chat, wie du willst",
            done: [0, 1, 2],
            items: [
              "Zwischen Bild und Chat sitzt ein Griff. Damit ziehst du Bildschirmübertragung, Watch-Party und Kameraraum größer oder kleiner",
              "Ziehst du ganz nach oben, wird das Bild zur Mini-Leiste. Doppelklick holt die alte Größe zurück",
              "Geht auch mit der Tastatur und mit Screenreader, und Mumcord merkt sich deine Höhe",
            ],
            mockups: [
              { shot: "resize-small-dark", issue: 386, caption: "Das Bild kleiner ziehen, mehr Chat sehen" },
              { shot: "resize-mini-bar-dark", issue: 386, caption: "Ganz klein wird es zur Mini-Leiste" },
            ],
          },
          {
            title: "Plugins auf der Bühne",
            done: [0, 1],
            items: [
              "Plugins bekommen den Medienbereich. Spiele und Whiteboards laufen dort, wo sonst Bildschirm, Watch-Party und Kameras sind",
              "Plugins öffnen sich auch übers Apps-Menü, in der Seitenleiste oder in einem Dialog. Große Datenmengen gehen Ende-zu-Ende-verschlüsselt übers Relay",
            ],
            mockups: [
              { shot: "whiteboard-live-dark", issue: 397, caption: "Das Whiteboard im Kanal" },
              { shot: "skyloom-weave-dark", issue: 394, caption: "Skyloom, alle setzen einen Stern" },
              { shot: "skyloom-reveal-dark", issue: 394, caption: "Skyloom, das Sternbild wird aufgelöst" },
            ],
          },
          {
            title: "Plugins von anderen, mit klaren Regeln",
            done: [0, 1, 2, 3],
            items: [
              "Auch Plugins außerhalb des offiziellen Verzeichnisses dürfen eigene Web-Inhalte zeigen, aber nur in einem abgeschotteten Rahmen",
              "Jede Website, mit der ein Plugin redet, steht bei der Installation da. Kommt eine neue dazu, musst du zustimmen",
              "Inoffizielle Plugins bekommen einen Sicherheits-Score von 0 bis 100, berechnet auf deinem Rechner. Offizielle tragen „Offiziell · geprüft“",
              "Plugins sagen, welche Mumcord-Version sie brauchen. Wer eine ältere hat, bekommt automatisch die neueste Plugin-Version, die noch passt",
            ],
            mockups: [
              { shot: "plugin-score-browse-dark", issue: 393, caption: "Plugins mit Sicherheits-Score" },
              { shot: "plugin-score-install-dark", issue: 393, caption: "Eine Installation mit hohem Risiko" },
              { shot: "plugin-origins-install-dark", issue: 395, caption: "Die Websites eines Plugins bei der Installation" },
            ],
          },
          {
            title: "Whiteboard und Skyloom",
            items: [
              "Whiteboard, das offizielle Plugin zum gemeinsamen Rumdenken. Eine endlose Fläche mit Stiften, Zetteln und Laserpointer. Gespeichert wird auf deinem Gerät, exportieren kannst du als PNG, SVG oder PDF",
              "Skyloom, ein Spiel nur mit der Stimme, für 2 bis 12 Leute. Eine Person beschreibt ein verborgenes Sternbild, und alle anderen setzen je einen Stern",
            ],
          },
        ],
      },
      {
        id: "epic-4",
        tag: "Epic 4",
        title: "Admin",
        status: "done",
        version: "0.8.0",
        summary: "Damit Mumcord den offiziellen Client ganz ersetzen kann. Du verwaltest Kanäle, Rechte, Banns und Leute, nur mit normalen Mumble-Nachrichten und ohne Änderung am Server.",
        groups: [
          {
            title: "Admin, wo du sowieso suchst",
            done: [0, 1, 2],
            items: [
              "Admin-Aktionen tauchen nur auf, wo der Server sie dir erlaubt. Ohne Rechte siehst du nichts davon",
              "Alles steckt im Rechtsklick-Menü von Kanälen und Personen und im Server-Menü. Einen eigenen Admin-Modus gibt's nicht",
              "Ein privates Protokoll auf deinem Rechner, falls du nicht mehr weißt, wen du letzte Woche gebannt hast und warum",
            ],
            mockups: [
              { shot: "admin-menus-dark", issue: 249, caption: "Admin-Aktionen im Rechtsklick-Menü" },
            ],
          },
          {
            title: "Kanäle und Rechte",
            done: [0, 1, 2, 3],
            items: [
              "Kanäle anlegen, umbenennen, beschreiben, verschieben, sortieren und löschen. Auch temporäre Kanäle, Nutzerlimits und Verknüpfungen",
              "Kanal-Passwörter setzen, ändern und entfernen, genau wie im offiziellen Client",
              "Ein Editor für Rechte (ACLs) und Gruppen, den auch Nicht-Profis lesen können. Er zeigt, was vererbt wird, welche Regel gewinnt und wer am Ende was darf",
              "Server-Infos für Admins und die Willkommensnachricht bearbeiten, soweit das Protokoll mitspielt",
            ],
            mockups: [
              { shot: "admin-channel-edit-dark", issue: 250, caption: "Einen Kanal bearbeiten" },
              { shot: "admin-acl-rules-dark", issue: 252, caption: "Die Rechte eines Kanals" },
            ],
          },
          {
            title: "Leute und Banns",
            done: [0, 1, 2, 3, 4],
            items: [
              "Leute vom Server werfen, mit Grund, und auf Wunsch für eine Weile bannen, nach Zertifikat, IP-Adresse oder beidem",
              "Die Bannliste ansehen, durchsuchen und bearbeiten. Das geht auch für Leute, die gerade nicht online sind",
              "Leute schnell verschieben, eine Person zu dir oder alle aus einem Kanal in einen anderen",
              "Registrierte Nutzer verwalten. Du siehst, wann sie zuletzt da waren, kannst sie umbenennen und abmelden und Leute registrieren, die gerade online sind",
              "Für alle stumm oder taub schalten, jemandem Vorrang beim Sprechen geben und unerwünschte Kommentare oder Profilbilder zurücksetzen",
            ],
            mockups: [
              { shot: "admin-ban-dialog-dark", issue: 253, caption: "Jemanden bannen" },
              { shot: "admin-registered-users-dark", issue: 256, caption: "Registrierte Nutzer" },
            ],
          },
          {
            title: "Windows",
            items: ["Signierte Windows-Builds, Installer und App"],
            done: [0],
          },
          {
            title: "Befehle im Chat",
            done: [0, 1, 2],
            items: [
              "Admin-Befehle direkt im Chat, also /kick, /ban, /mute, /deaf und /move, neben den Befehlen der Plugins",
              "Beim Tippen kommen Vorschläge für Namen und Kanäle, und in der Liste steht nur, was du auf diesem Server darfst",
              "Kick und Bann fragen trotzdem nochmal nach. Fehler wie ein unbekannter Name stehen direkt über dem Eingabefeld",
            ],
            mockups: [
              { shot: "admin-commands-list-dark", issue: 378, caption: "Die Befehlsliste im Chat" },
              { shot: "admin-commands-names-dark", issue: 378, caption: "Vorschläge für Namen" },
            ],
          },
        ],
      },
      {
        id: "epic-4.2",
        tag: "Epic 4.2",
        title: "Alles, was Mumble kann",
        status: "done",
        version: "0.11.0",
        summary: "Hier hat Mumcord nachgeholt, was der offizielle Client schon lange kann. Mit 0.10.0 ging's los, mit dauerhaftem Senden, Zugangstokens je Server, einem Sprung zurück in den vorherigen Kanal und der Option, lokale Stummschaltungen beim Start zu vergessen. 0.11.0 bringt Zuhören in anderen Kanälen, Aufnahmen, Vorlesen, Mumble-Plugins von Dritten und eine Ansicht für Positional Audio. Außerdem kannst du eigene Nachrichten bearbeiten und löschen, und der Chatverlauf lädt schnell und ohne 7-Tage-Grenze. 0.12.0 macht andere Programme leiser, während jemand redet, gibt Mumble-Plugins deine Tastendrücke und bringt Emoji und Reaktionen in den Chat.",
        groups: [
          {
            title: "Zuhören und Sprechen",
            done: [0, 1, 2, 3, 4],
            items: [
              "In einen anderen Kanal reinhören, ohne ihn zu betreten, mit eigener Lautstärke je Kanal (#873, #863)",
              "Dauerhaft senden als eigener Sprachmodus (#862)",
              "Ein Tastenkürzel, das dich zurück in den vorherigen Kanal bringt (#871)",
              "Lokale Stummschaltungen beim Start zurücksetzen, wenn du willst (#872)",
              "Der Ton anderer Programme landet nicht im Mikrofon, auch ohne Kopfhörer (#900)",
            ],
            mockups: [
              { shot: "listen-channel-dark", issue: 873, caption: "Einem Kanal zuhören, mit eigener Lautstärke" },
            ],
          },
          {
            title: "Chat und Verlauf",
            done: [0, 1],
            items: [
              "Eigene Nachrichten bearbeiten und löschen. Wer offline war, sieht später die neue Fassung (#971)",
              "Der Chatverlauf lädt schnell über eine direkte Verbindung oder das Relay, reicht weiter zurück als 7 Tage und hat eine Suche (#970)",
            ],
            mockups: [
              { shot: "edit-message-dark", issue: 971, caption: "Eine eigene Nachricht bearbeiten" },
            ],
          },
          {
            title: "Aufnehmen und Vorlesen",
            done: [0, 1],
            items: [
              "Gespräche lokal aufnehmen, als eine Mischung oder als eine Datei pro Person (#860)",
              "Chat und Ereignisse vorlesen lassen (#861)",
            ],
            mockups: [
              { shot: "record-calls-dark", issue: 860, caption: "Eine Aufnahme aus dem Menü starten" },
              { shot: "read-aloud-dark", issue: 861, caption: "Vorlesen in den Einstellungen" },
            ],
          },
          {
            title: "Spiele und Plugins",
            done: [0, 1],
            items: [
              "Mumble-Plugins von Dritten über Mumbles Plugin-Schnittstelle. Jedes läuft erst, wenn du zustimmst (#869)",
              "Positional Audio mit eigener Ansicht und Tastenkürzeln (#868)",
            ],
            mockups: [
              { shot: "positional-viewer-dark", issue: 868, caption: "Wo die anderen im Spiel stehen" },
            ],
          },
          {
            title: "Für Admins und Skripte",
            done: [0, 1, 2, 3, 4],
            items: [
              "Zugangs-Tokens je Server verwalten (#870)",
              "Aktionen, die der Server festlegt, tauchen in den Menüs auf (#867)",
              "Auf Mumble-1.6-Servern nur das Zertifikat oder nur die IP-Adresse bannen (#963)",
              "Läuft auf dem Server ein veraltetes Mumbot oder mumpeer, bekommen Admins einen Hinweis (#962)",
              "Mumcord aus Skripten steuern, über die Kommandozeile und D-Bus (#865)",
            ],
            mockups: [
              { shot: "context-actions-dark", issue: 867, caption: "Aktionen eines Bots im Personenmenü" },
            ],
          },
          {
            title: "Leiser, Tasten und Emoji",
            version: "0.12.0",
            done: [0, 1, 2, 3, 4, 5],
            items: [
              "Andere Programme werden leiser, während jemand spricht (#866)",
              "Der Ton anderer Programme bleibt auch unter Windows und macOS aus dem Mikrofon (#978)",
              "Mumble-Plugins bekommen deine Tastendrücke, solange das Mumcord-Fenster vorne ist (#980)",
              "Emoji-Auswahl und Reaktionen auf Nachrichten (#991)",
              "Ein Klick auf eine Benachrichtigung öffnet die Nachricht (#1006)",
              "Zehn neue Sprachen, 37 insgesamt",
            ],
          },
        ],
      },
      {
        id: "epic-5",
        tag: "Epic 5",
        title: "Mumcord fürs Handy",
        status: "done",
        summary: "Mumcord als App für Android und iOS, die wie am Desktop mit normalen Mumble-Servern klarkommt. Mumcord Mobile 0.1.0 ist draußen, in Google Play, als signierte APK auf GitHub und für iPhone und iPad über TestFlight, bis die App im App Store ist. Die nächste Version der App macht hier weiter, mit Dateien, deinem eigenen Kamerabild, Bots, dem Mumcord-Abzeichen, Link-Vorschauen und Server-Infos.",
        groups: [
          {
            title: "Grundlage und Verteilung",
            done: [0, 1, 2],
            items: [
              "Android- und iOS-App auf Basis der Rust-Engine, die wir schon haben, im eigenen Repo Mumcord/mumcord-mobile und gebaut in der CI",
              "Signierte APK in den GitHub-Releases und in Google Play, iOS über TestFlight",
              "Wir schreiben klar dazu, welche Desktop-Funktionen in der ersten Version fehlen und warum",
            ],
          },
          {
            title: "Server, Kanäle und Identität",
            done: [0, 1, 2],
            items: [
              "Server finden, hinzufügen und verbinden, mit einer Navigation, die mit einer Hand geht",
              "Eine neue Identität anlegen oder die vom Desktop sicher aufs Handy holen. Dann bleiben Name, Freunde und Rechte erhalten",
              "Kanäle und Leute übersichtlich auf dem kleinen Bildschirm, mit denselben Infos wie am Desktop",
            ],
            mockups: [
              { shot: "mobile-servers-voice-dark", issue: 228, caption: "Serverliste, Kanalbaum und Push-to-Talk am Handy" },
            ],
          },
          {
            title: "Reden und Chatten",
            done: [0, 1, 2, 3],
            items: [
              "Ein großer Push-to-Talk-Knopf und Sprachaktivierung, auf die du dich verlassen kannst. Der Ton kommt da raus, wo du ihn erwartest, aus Hörmuschel, Lautsprecher oder Bluetooth",
              "Bei ausgeschaltetem Bildschirm läuft die Sprache weiter, und auf dem Sperrbildschirm hast du Stumm und Auflegen",
              "Kanal-Chat und private Nachrichten, die sich am Handy gut anfühlen",
              "Benachrichtigungen für Erwähnungen, Nachrichten und Anfragen, ganz ohne Push-Server",
            ],
            mockups: [
              { shot: "mobile-chat-lock-dark", issue: 228, caption: "Chat, Sperrbildschirm und Einstellungen am Handy" },
            ],
          },
          {
            title: "Alltag am Handy",
            done: [0, 1, 2],
            items: [
              "Kurze, klare Einstellungen, nur mit dem, was am Handy Sinn ergibt",
              "Bleibt verbunden, wenn das Netz wechselt, und geht sparsam mit Akku und mobilen Daten um",
              "Komplett bedienbar mit TalkBack, VoiceOver und großer Systemschrift",
            ],
          },
        ],
      },
      {
        id: "epic-6",
        tag: "Epic 6",
        title: "Auslieferung",
        status: "now",
        summary: "Installieren ohne Warnungen, danach immer aktuell, und Mumcord gibt's da, wo du deine Apps sowieso holst. Signierte Installer, automatische Updates und Absturzberichte nur mit deiner Zustimmung sind fertig, und die Handy-App ist in Google Play. Noch offen sind der App Store für iPhone und iPad, F-Droid, Flathub, Homebrew, der Mac App Store, winget und das öffentliche AUR.",
        groups: [
          {
            title: "Auf deinem Computer",
            done: [0, 1, 2],
            items: [
              "Signierte Installer, für macOS seit 0.4.1 und für Windows seit 0.6.1",
              "Automatische Updates. Seit 0.5.0 findet Mumcord neue Versionen selbst und installiert sie direkt aus der App",
              "Absturzberichte, nur wenn du zustimmst. Seit 0.7.1 bleibt ein Bericht auf deinem Computer und geht erst raus, wenn du es bestätigst",
              "Mumcord auf Flathub, damit jede Linux-Distribution es aus dem Software-Center holen kann (#178)",
              "Mumcord als Homebrew-Cask für macOS",
              "Die Mac-App im Mac App Store",
              "Mumcord in winget, dem Paketmanager, der in Windows eingebaut ist",
              "Mumcord im öffentlichen AUR für Arch Linux",
            ],
          },
          {
            title: "Auf deinem Handy",
            done: [0],
            items: [
              "Mumcord Mobile in Google Play",
              "Mumcord Mobile im App Store für iPhone und iPad. Version 0.1.0 geht gerade in Apples Prüfung, bis dahin gibt's die App über TestFlight",
              "Mumcord Mobile bei F-Droid",
            ],
          },
        ],
      },
      {
        id: "epic-future",
        tag: "Epic Future",
        title: "Ideen für später",
        status: "later",
        summary: "Ideen, die noch kein festes Epic haben. GIF-Suche, Kamera-Filter als Plugins, ein Malware-Check für geteilte Dateien und das Overlay auch in Vollbild-Spielen.",
        items: [
          "GIF-Suche, ohne einen API-Schlüssel in die App zu packen, den jemand auslesen könnte",
          "Denkbar wäre ein kleiner Vermittlungsdienst oder ein eigener Schlüssel. Das entscheiden wir später",
          "Kamera-Filter als Plugins, mit Hüten, Bärten, Brillen und Stickern. Die Gesichtserkennung läuft auf deinem PC, das Plugin sieht dein Kamerabild nie, und die anderen brauchen kein Plugin",
          "Ein offizielles Plugin „Malware-Check“. Es schlägt die Prüfsumme geteilter Dateien bei einem Malware-Dienst nach und blockt gefährliche Downloads. Mumcord selbst fragt so einen Dienst nicht an",
          "Overlay auch in Vollbild-Spielen unter Windows und auf macOS (#864)",
        ],
      },
    ],
  },
  en: {
    title: "Roadmap",
    description:
      "Mumcord's roadmap in detail: what each epic brings, what's done and what's coming next.",
    label: "Where it's going",
    intro:
      "Mumcord grows in epics. Each one is a big step that ships as its own version. Here you can see what's done, what we're building right now and what comes after. Think of it as a plan, not a promise. Order and scope can still change.",
    status: { done: "done", now: "in progress", planned: "up next", later: "later" },
    doneTitle: "Done",
    nextTitle: "Up next",
    laterTitle: "After that",
    delivered: "{n} things shipped",
    showAll: "Show all",
    statDone: "Epics done",
    statReleases: "Releases",
    statNext: "Next target",
    mockupsTitle: "Sketches from the issues",
    mockupsNote: "Design sketches, not the final thing. Names and content are made up.",
    ideaTitle: "Missing something?",
    ideaBody: "Open an issue on GitHub. Requests end up in the planning.",
    idea: "Request a feature",
    changelog: "What's already out is in the changelog",
    epicOpen: "Open the epic",
    epicBack: "Back to the roadmap",
    epicPrev: "Previous epic",
    epicNext: "Next epic",
    epicProgress: "{done} of {total} done",
    epicItems: "{n} items",
    epics: [
      {
        id: "epic-1",
        tag: "Epic 1",
        title: "The everyday client",
        status: "done",
        version: "0.3.0",
        summary: "Everything your group needs for a night on voice. It shipped over three versions, and 0.3.0 wrapped up Epic 1.",
        groups: [
          {
            title: "Everyday client",
            version: "0.1.0",
            items: [
            "Set up in a minute: pick an identity, a microphone and how you want to talk",
            "Server bar, mumble:// links, and a certificate check the first time you connect",
            "One window with the server bar, channel list, chat and member list",
            "Push-to-talk with any key or mouse button, on Wayland too, or voice activation if you prefer",
            "Noise suppression, echo cancellation and volume per person",
            "Channel and private chat with Markdown and images, history stays on your computer",
            "Follow channels without sitting in them, with unread counts",
            "Registration, avatars, profiles, and reconnect puts you right back where you were",
            "Light and dark, English, German and Spanish, a tray icon and a diagnostic file",
            "Music quality up to 510 kbit/s (added in 0.1.1)",
            ],
          },
          {
            title: "More chat",
            version: "0.2.0",
            items: [
            "Link previews you can hide per message, or switch off in the wizard and in settings",
            "YouTube, Twitch and Spotify cards that only load when you click",
            "External images in the chat and an image viewer with zoom",
            "GIF favorites, with source credits for Giphy and Tenor",
            "@mentions with autocomplete, plus their own sound and notification",
            "Code with syntax highlighting, a formatting toolbar and shortcuts",
            "Set the voice activation threshold by hand",
            "“Now playing” shows what music you're listening to (Linux and Windows)",
            "Old previews and history get cleaned up automatically",
            ],
          },
          {
            title: "In game",
            version: "0.3.0",
            items: [
            "Positional audio (beta) through Mumble Link and Mumble's official game plugins, also in quick settings. A “3D” icon shows who's sending positional data right now",
            "An overlay right inside the game, even in exclusive fullscreen. On Linux it's a Vulkan layer (like MangoHud) and works in Steam and Proton games too, tested with Tyr and Supermarket Simulator among others. On Windows it'll come later through the game's graphics API. Until then there's the overlay window",
            "Turn it on or off per game and set position, size and opacity. Before you switch it on, you get a note about anti-cheat",
            "Starts with the game by itself. Global “Off” or “On” with exceptions per game. The wizard offers it, and it's off by default",
            "Games whose anti-cheat blocks or flags overlays are left out by default, and you see why. That's VALORANT and League of Legends (Riot Vanguard), Call of Duty with Modern Warfare II/III, Warzone and Black Ops 6 (Ricochet), Counter-Strike 2 in FACEIT matches (FACEIT Anti-Cheat), PUBG: BATTLEGROUNDS (BattlEye) and Apex Legends (Easy Anti-Cheat)",
            "For games without the in-game overlay there's a floating, click-through window that shows who's talking. No overlay on macOS",
            "Optional “Now gaming” picks up your game through Mumble Link, known programs and Steam, and friends can join through Steam",
            "Clickable @mentions. Hover for a preview, click for the profile, right-click for the menu",
            "A right-click menu on people with icons and switches, and a new profile where changes apply right away",
            "Click the gear for quick settings: previews, theme, overlay, sharing music and game, editing your profile and registering on the server",
            "Search in the settings. It finds sections and single settings, jumps there and highlights them. The sidebar stays put while you scroll",
            "A new Accessibility section with visible keyboard hints, screen reader announcements and skip links, each with its own switch",
            "On KDE Wayland Mumcord sets up the window rule for the overlay in one click",
            "Small touches, like less rounded corners and sent images as sharp as the server limit allows",
            "All 24 official EU languages, tray menu included, each listed in its own name",
            "A privacy step in the wizard that tells you what Mumcord connects to and when",
            ],
          },
          {
            title: "Mumcord to Mumcord",
            version: "0.3.0",
            items: [
            "Shared chat history. Mumcord clients pass on up to 7 days of channel history, so you can read what was said before you got there. Never private messages, marked as “from …'s history”, and you can switch it off",
            "You only get what was written before you joined or followed, no duplicate messages",
            "A “Jump to newest” button when you've scrolled up",
            "A badge for people who use Mumcord",
            "Double-click someone to open a private chat, click to pin their card",
            "A redesigned profile with everything you've set for that person",
            "Friends, recognised by certificate across servers and name changes, with online status",
            "Private history with friends sticks around",
            "Friends list in the right column, showing the channel they're in",
            "“Join ‹channel›” when you right-click a person or a friend",
            "Right column with sections you can collapse: “In ‹channel›”, “In other channels” and “Friends”",
            "Dropping and pasting images just works now. You get a preview before sending, can send several at once, and they're compressed to the server limit",
            "Full-size images (beta). Official clients get a preview within the server limit, while Mumcord users load the whole image in the image viewer straight from the sender. Offering and loading can each be switched off",
            ],
          },
        ],
      },
      {
        id: "epic-2",
        tag: "Epic 2",
        title: "More servers, themes and polish",
        status: "done",
        version: "0.4.0",
        summary: "All of this shipped together in 0.4.0. Several servers at once, your own themes, the in-game overlay on Windows and the first direct connections between Mumcord users. Positional audio, game plugins and full-size images are still beta.",
                groups: [
          {
            title: "Several servers at once",
            items: [
              "Up to 5 servers connected at once, adjustable from 1 to 15. You talk on one, but read, write and get notified on all of them",
              "Servers marked “Always connect at start” and the ones you had open last time connect by themselves. If one drops, it reconnects on its own",
              "Notifications and private messages show the server name, and you can mute notifications per server",
              "“Join channel” works for friends on another server too. A mumble:// link to a server you're already on takes you straight there",
            ],
          },
          {
            title: "Themes and look",
            items: [
              "Make your own themes from a few key colours, with presets and a live preview. Each comes in dark and light, Mumcord makes the second one for you and keeps the contrast readable",
              "Pick themes as colour circles. Save, rename and delete your own, and edit the light and dark versions side by side",
              "Share themes as text. The chat shows a preview card, and one click applies the theme to the app or to a server",
              "A different theme per server, if you want",
              "This website's look in the app, with glowing buttons, gradients, glass effects and a light film grain. You can switch it off",
            ],
          },
          {
            title: "Polish and big servers",
            items: [
              "Dropdowns that match your theme instead of the browser's, and every input in the settings lined up properly",
              "A thin progress bar under chat images while the full size loads",
              "Big servers don't freeze anymore when they first show up. There are also “Hide empty channels” and “Talking people first” switches",
              "Sent messages show up right away, a bit grey until the server confirms them. If that fails, you can send them again or delete them",
              "Profile comments with bold, italic, links and lists",
              "A separate bitrate slider that goes up to the highest value the server and Mumble allow",
              "Wrong password? A window asks for the right one straight away and can save it",
              "People who only listen to a channel show up in the normal list with an ear icon, not in a group of their own",
              "Per-person settings like volume and mute are tucked away in their profile, with a short hint when something's changed",
              "Channels with a password. Mumcord asks for it and remembers it per server, and locked channels get a lock icon",
              "Tooltips that match your theme instead of the grey system ones",
            ],
          },
          {
            title: "Chat",
            items: [
              "Reply to messages in channels and in private. You get a short quote that reads fine in the official Mumble client too, and clicking it jumps to the original",
              "On long messages the profile picture sits at the top next to the name, and both stay in view while you scroll",
              "A reply to your message counts as an @mention",
              "“> text” turns into a quote, and there's a button for it. “>_>” and similar smileys stay as they are",
              "You can close the server's welcome message and the channel description. They come back when they change",
              "Right-click a link in the chat to copy or open it",
              "Fixed: YouTube and Twitch videos now play right in the chat in the released versions on Linux and macOS too",
            ],
          },
          {
            title: "Connection quality",
            items: [
              "See someone's connection at a glance in their profile (good, fair, weak). Expand it for ping, packet loss, bandwidth and UDP or TCP, for yourself too. Their menu just shows ping and transport. Admins also see the client and operating system",
              "A small signal icon next to people with a weak connection, which you can switch off",
            ],
          },
          {
            title: "Overlay",
            items: [
              "The in-game overlay on Windows too, as a separate click-through window on top of the game. Nothing gets loaded into the game, so it works in games with anti-cheat. Only exclusive fullscreen hides it",
              "Right colours in HDR games, games from Flatpak Steam work, and borderless fullscreen games are checked on KDE and GNOME",
              "Fixed: closing or updating Mumcord doesn't crash a running game anymore",
              "The in-game overlay in native Linux games that use OpenGL too, like Project Hospital, Euro Truck Simulator 2 and Hearts of Iron IV. Mumcord shows you the right Steam launch option to copy, and it keeps working after updates",
              "The overlay window is gone. If you used it, a one-time notice takes you to the in-game overlay settings",
              "“Join game” also works for games that share their server address through Mumble Link",
            ],
          },
          {
            title: "Straight from Mumcord to Mumcord",
            items: [
              "Direct, encrypted connections between Mumcord users over IPv6, your router's port mapping or your own network. No one else's server in between",
              "Mumcord asks once before it does this, because the others can see your IP address. You can change it in the settings",
              "Full-size images arrive a lot faster that way. If a direct connection doesn't work out, it works like before",
              "Close the image viewer and the image keeps loading in the background. The × on the progress bar cancels it",
            ],
          },
          {
            title: "Watching together (beta)",
            items: [
              "YouTube watch party. Everyone in the voice channel watches the same video at the same time, anyone can pause and seek, and there's a shared playlist everyone can add to",
              "Share a screen or window with up to 8 viewers, 720p at 30 frames per second by default. On Windows and macOS you can include the app's sound, on Linux there's no sound",
              "Start either one from the Apps button in your voice channel's chat",
              "Watch parties and shared screens run in floating windows inside the app. Move them, resize them, collapse them. A hint at the top of the chat shows what's running in the channel",
              "While you're sharing your screen, a red bar with “End” makes it obvious, and others see a red ring with “LIVE” around your picture",
              "Join the channel later and you see running watch parties and shared screens right away. A new watch party waits, paused, until someone hits Play",
              "Video and screen share audio gets quieter while someone talks, and you can adjust how much",
              "Short sounds when someone starts, joins or leaves a watch party and when someone shares their screen. Each one can be switched off",
            ],
          },
          {
            title: "Installing on Linux and updates",
            items: [
              "Packages for Debian and Ubuntu (.deb), Fedora and openSUSE (.rpm), Arch (AUR: mumcord-bin) and the AppImage, each for x86_64 and ARM64",
              "Install with one line in the terminal, and you get a menu entry and mumble:// link support",
              "“Start Mumcord when I log in” on every system",
              "If you want, a hint when a new version is out. Mumcord checks GitHub at most once a day",
            ],
          },
        ],
      },
      {
        id: "epic-3",
        tag: "Epic 3",
        title: "Comfort",
        status: "done",
        version: "0.5.0",
        summary: "Polish for people who live in it. Blocking that gives you more peace, a message filter and a notification centre, several identities and server info. A fresh design for the wizard, settings, watch party and channel tree. Audio per channel, a low-latency mode for making music, updates inside the app and an optional relay for direct connections.",
        groups: [
          {
            title: "Everyday comfort",
            items: [
              "Global shortcuts for more than just push-to-talk",
              "A full tray menu",
              "Import your settings from the official Mumble client",
              "Whisper and shout to other channels",
              "A public server browser",
              "Do Not Disturb. One switch mutes notifications, sounds and pop-ups, and you still hear people talking",
              "@all and @channel to ping everyone on the server or in the channel",
              "Right-click mute or deafen to switch microphone and headphones, with volume and a level meter",
              "Right-click hang up to leave voice and keep reading, or disconnect from one server or all of them",
              "Run the setup wizard again without touching your identity",
              "mumble:// links in the chat show up as a card for the server or channel, and one click connects",
              "Separate sounds for when you get kicked or banned",
              "Audio files in the chat get their own player. Play, seek and set the volume right in the message",
              "Links to Spotify, Apple Music, Tidal and other music services turn into a music card that plays through the service's official player, only after you click",
            ],
            done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
            mockups: [
              { shot: "epic3-64-hotkeys-settings-dark", issue: 64, caption: "Global shortcuts in the settings" },
              { shot: "epic3-65-tray-menu-and-icon-states-dark", issue: 65, caption: "The full tray menu and icon states" },
              { shot: "66-import-wizard-dark", issue: 66, caption: "Importing settings from Mumble" },
              { shot: "67-whisper-live-dark", issue: 67, caption: "Whispering to another channel" },
              { shot: "68-server-browser-dark", issue: 68, caption: "The public server browser" },
              { shot: "epic3-69-dnd-quick-settings-dark", issue: 69, caption: "Do Not Disturb in the quick settings" },
              { shot: "70-mentions-dark", issue: 70, caption: "@channel and @all in the message box" },
              { shot: "io-devices-dark", issue: 153, caption: "Switching devices from mute and deafen" },
              { shot: "disconnect-menu-dark", issue: 154, caption: "The hang-up menu" },
              { shot: "epic3-rerun-wizard-dark", issue: 149, caption: "Running the setup wizard again" },
              { shot: "mumble-link-card-dark", issue: 175, caption: "A mumble:// link as a card" },
              { shot: "audio-embed-dark", issue: 260, caption: "An audio link with a player in the chat" },
              { shot: "music-embed-dark", issue: 262, caption: "A music card in the chat" },
            ],
          },
          {
            title: "A fresh coat of paint",
            items: [
              "A new setup wizard that's calm and easy to follow. Presets go from “Everything on” to “Maximum privacy”, and you're through in about two minutes",
              "Settings sorted out, with fewer and clearer sections, matching cards and a search that finds every setting",
              "Watch party and screen sharing get their own cinema-style view with a timeline, volume, playlist and who's watching",
              "Pop a video or shared screen out into its own window, onto a second monitor or over a game, and keep it on top if you want",
              "Collapse the member column on the right, all the way or down to a slim strip of avatars, and the chat gets more room",
              "A redesigned private messages overview",
              "A menu behind the channel name with every action and channel info",
              "A redesigned server and channel tree. Every channel has a right-click menu, the user limit sits next to the name and the status icons are clear",
              "Quick settings, reworked",
              "A redesigned user panel at the bottom left",
            ],
            done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
            mockups: [
              { shot: "wizard-1-welcome-dark", issue: 159, caption: "The new setup wizard" },
              { shot: "wizard-0-presets-dark", issue: 159, caption: "Presets in the wizard" },
              { shot: "settings-a-voice-audio-dark", issue: 161, caption: "New settings: voice and audio" },
              { shot: "settings-b-privacy-connections-dark", issue: 161, caption: "New settings: privacy and connections" },
              { shot: "watch-together-dark", issue: 163, caption: "Watching together in the new view" },
              { shot: "screen-share-viewer-dark", issue: 163, caption: "Watching a shared screen" },
              { shot: "pop-out-dark", issue: 164, caption: "A video in its own window" },
              { shot: "layout-b-dark", issue: 165, caption: "The member column as a slim strip" },
              { shot: "pm-dark", issue: 173, caption: "The new private messages overview" },
              { shot: "channel-menu-dark", issue: 170, caption: "The menu behind the channel name" },
              { shot: "tree-dark", issue: 172, caption: "The redesigned server and channel tree" },
              { shot: "quick-settings-dark", issue: 234, caption: "The reworked quick settings" },
              { shot: "user-panel-dark", issue: 246, caption: "The new user panel" },
            ],
          },
          {
            title: "Peace and privacy",
            items: [
              "Block people. You won't get messages, voice or invites from them anymore, and they're recognised by their certificate, not their name",
              "Private messages from friends only, from everyone or from nobody, per server too. Strangers land in message requests",
              "A notification centre behind a bell. It collects mentions, replies, requests and invites from every server, plus everything that would have popped up during Do Not Disturb",
              "Watch parties don't load anything from YouTube or Twitch while embedded content is off",
              "When link previews and embeds are off, the chat tells you so instead of quietly showing just the link",
            ],
            done: [0, 1, 2, 3, 4],
            mockups: [
              { shot: "block-menu-dark", issue: 140, caption: "Blocking someone" },
              { shot: "pm-chat-request-dark", issue: 141, caption: "A message request from a stranger" },
              { shot: "notification-centre-dark", issue: 143, caption: "The notification centre" },
              { shot: "embed-hint-dark", issue: 261, caption: "The hint when previews are off" },
            ],
          },
          {
            title: "Servers and identities",
            items: [
              "Keep several identities and pick per server which one you connect with",
              "A tidy dialog for adding and editing servers, with identity and “Test connection”",
              "Server info shows version, limits, certificate and your permissions at a glance, and the server doesn't need any changes",
              "Saved channel passwords show which channel they're for, and you can name them",
              "Server info tells you if a Mumbot or a mumpeer relay is announced",
            ],
            done: [0, 1, 2, 3, 4],
            mockups: [
              { shot: "epic3-ids-dark", issue: 148, caption: "Managing several identities" },
              { shot: "server-dialog-dark", issue: 151, caption: "The new server dialog" },
              { shot: "server-info-dark", issue: 147, caption: "Server info" },
            ],
          },
          {
            title: "Sound and music",
            items: [
              "Right-click the connection info to set bitrate, music quality and low-latency mode without leaving the conversation",
              "Low-latency mode for making music together. About 40 instead of 90 ms from mouth to ear, on standard Mumble servers too",
              "Audio per channel. Each channel remembers its own music quality, low-latency mode and bitrate",
              "Better noise suppression with the 2024 RNNoise model, as a beta",
            ],
            done: [0, 1, 2, 3],
            mockups: [
              { shot: "connection-quick-panel-dark", issue: 155, caption: "Voice quality right at the connection info" },
              { shot: "low-latency-dark", issue: 156, caption: "Low-latency mode" },
              { shot: "channel-audio-dark", issue: 171, caption: "Audio settings per channel" },
            ],
          },
          {
            title: "Direct connections through a relay",
            items: [
              "If a direct connection won't work, say behind CGNAT, or you'd rather not show your IP address, a mumpeer relay passes the data along",
              "Everything stays end-to-end encrypted. The relay only moves bytes and only lets in users of its own server",
              "It's optional. A community can run the relay alongside Mumbot, and without one everything works like before",
              "You decide: relay off, only when a direct connection fails, or always, which keeps your IP address hidden",
            ],
            done: [0, 1, 2, 3],
            mockups: [
              { shot: "epic3-62-relay-setting-and-connection-info-dark", issue: 62, caption: "Relay setting and connection info" },
            ],
          },
          {
            title: "Updates and installing",
            items: [
              "Updates right in the app. It checks, downloads, verifies the signature and restarts",
              "On Windows there's a portable Mumcord.exe next to the installer",
            ],
            done: [0, 1],
            mockups: [
              { shot: "update-available-dark", issue: 168, caption: "An update is ready" },
            ],
          },
        ],
      },
      {
        id: "epic-3.1",
        tag: "Epic 3.1",
        title: "Plugins",
        status: "done",
        version: "0.6.0",
        summary: "You can add small, safe plugins to Mumcord. Install them from an official repository in Settings. The server doesn't need to change and there's no Mumcord backend. The first plugin is Echolings.",
        groups: [
          {
            title: "Plugins in Mumcord",
            done: [0, 1, 2, 3],
            items: [
              "A Plugins section in Settings where you browse, install, switch on and off, configure, update and remove them. No accounts, no ratings",
              "Before you install a plugin, you see in plain words what it's allowed to do. Say no to the optional parts and change your mind later",
              "Plugins only show UI in fixed places and never bring their own HTML. Mumcord draws it in your theme, accessibly",
              "A server can use Mumbot to recommend the plugins its community uses. Mumcord mentions it quietly in the notification centre",
            ],
            mockups: [
              { shot: "plugins-installed-dark", issue: 277, caption: "Installed plugins in Settings" },
              { shot: "plugins-prompt-dark", issue: 275, caption: "What a plugin can do, shown before you install" },
              { shot: "plugins-server-suggestion-dark", issue: 283, caption: "A server recommends a plugin" },
            ],
          },
          {
            title: "Safe, and no backend",
            done: [0, 1, 2, 3, 4],
            items: [
              "Plugins run sealed off in a sandbox. No access to the network, files, microphone or your certificate",
              "Only signed, verified packages. Unofficial plugins are clearly marked",
              "Updates without surprises. A plugin never quietly gets more permissions, and a harmful one can be switched off for everyone fast",
              "An official plugin repository on GitHub that anyone can review, with no Mumcord server involved",
              "Add more repositories from communities by URL. They're clearly marked as not reviewed",
            ],
            mockups: [
              { shot: "plugins-unofficial-dark", issue: 276, caption: "An unofficial plugin" },
              { shot: "plugins-updates-dark", issue: 278, caption: "Plugin updates" },
            ],
          },
          {
            title: "For developers",
            done: [0, 1, 2, 3, 4],
            items: [
              "A small, strict manifest and clear version rules",
              "An interface for events, storage, timers, notifications and the theme, each behind a permission",
              "Plugins talk to the same plugin on other Mumcord clients through Mumble plugin data",
              "A template, a command-line tool, an SDK and a test host. You can build a plugin in an afternoon",
              "The website lists the plugins from the official repository",
            ],
          },
          {
            title: "The first plugins",
            done: [0, 1, 2, 3],
            items: [
              "Polls, the first test plugin. Ask a question, vote and watch the result come in live, in a channel or in private messages",
              "Dice, the second test plugin. Type /roll in the chat with standard dice notation, get an animated dice card, and everyone can check the roll",
              "Echolings, a small creature made of sound that lives in Mumcord. It grows with you and your friends and shows up next to you in voice. It never nags, punishes or tries to sell you anything",
              "Built only on the public plugin interface, to prove that's enough and to serve as the example in the docs",
            ],
            mockups: [
              { shot: "plugin-poll-dark", issue: 284, caption: "A poll in the chat" },
              { shot: "plugin-dice-dark", issue: 285, caption: "A dice roll in the chat" },
              { shot: "echolings-dark", issue: 264, caption: "An Echoling at home" },
              { shot: "plugins-slot-dark", issue: 279, caption: "A plugin in its spot in Mumcord" },
            ],
          },
        ],
      },
      {
        id: "epic-4.1",
        tag: "Epic 4.1",
        title: "Files, screen, camera and plugins",
        status: "now",
        version: "0.7.0",
        summary: "Send files without anyone seeing your IP address, share your screen in better quality with more people watching, turn on your camera with a blurred background, and use plugins that draw and play in the channel. It all goes through the server's relay, and the Mumble server stays as it is.",
        groups: [
          {
            title: "Sending files",
            done: [0, 1, 2, 3, 4, 5],
            items: [
              "Drag files into the chat or attach them with the paperclip, up to 2 GB. Folders get zipped first",
              "Always through the relay and end-to-end encrypted. Nobody sees your IP address, and the file never touches the Mumble server",
              "Nothing downloads by itself. Every download needs your click, and then Mumcord checks the SHA-256 checksum, which you can also copy",
              "You get a warning for risky file types like programs and scripts before you open them",
              "A file stays available while the sender is online, for up to 24 hours",
              "People on the official Mumble client see a short line saying a file was shared",
            ],
            mockups: [
              { shot: "files-offer-dark", issue: 348, caption: "A shared file in the chat" },
              { shot: "files-drop-dark", issue: 348, caption: "Dragging a file into the chat" },
              { shot: "files-risky-dark", issue: 348, caption: "A warning for a program" },
            ],
          },
          {
            title: "Better screen sharing",
            done: [0, 1, 2, 3, 4],
            items: [
              "Pick a resolution up to 4K and a frame rate up to 60 fps before you start, and change them while you're live without restarting",
              "Go for sharp text or smooth motion, and set an upload limit",
              "More viewers. Through the relay you upload once, and up to 25 people can watch",
              "AV1 on the graphics card or in software for sharp text with less bandwidth, and VP9 as the fallback",
              "Viewers pick their own frame rate and can see what quality they're getting",
            ],
            mockups: [
              { shot: "share-start-dark", issue: 355, caption: "Choosing resolution, frame rate and codec" },
              { shot: "share-live-bar-dark", issue: 355, caption: "Changing the quality while live" },
              { shot: "share-viewers-dark", issue: 355, caption: "Up to 25 viewers through the relay" },
            ],
          },
          {
            title: "Camera",
            done: [0, 1, 2, 3, 4],
            items: [
              "Your camera for everyone in your voice channel, only through the relay and end-to-end encrypted",
              "A camera room with up to 9 cameras in a grid above the chat, also next to a screen share or watch party",
              "Blur your background or put an image behind you. It's all worked out on your PC, and your own images never leave your device",
              "The camera always starts off and shows you a preview first. Nothing goes out until you switch it on",
              "There's no recording, blocked people never see your camera, and you can skip video altogether if you want",
            ],
            mockups: [
              { shot: "camera-preview-blur-dark", issue: 388, caption: "Preview with a blurred background" },
              { shot: "camera-room-4-dark", issue: 388, caption: "The camera room with four cameras" },
              { shot: "camera-room-share-dark", issue: 388, caption: "Cameras next to a screen share" },
            ],
          },
          {
            title: "Picture and chat, your way",
            done: [0, 1, 2],
            items: [
              "A handle between picture and chat. Drag it to make the screen share, watch party and camera room bigger or smaller",
              "Drag it all the way up and the picture turns into the mini bar. Double-click to get the old size back",
              "Works with the keyboard and screen readers, and Mumcord remembers how tall you left it",
            ],
            mockups: [
              { shot: "resize-small-dark", issue: 386, caption: "A smaller picture, more chat" },
              { shot: "resize-mini-bar-dark", issue: 386, caption: "Dragged all the way, it becomes the mini bar" },
            ],
          },
          {
            title: "Plugins take the stage",
            done: [0, 1],
            items: [
              "Plugins get the media area, so games and whiteboards run where the screen share, watch party and cameras usually go",
              "Plugins also open from the Apps menu, in the side panel or in a dialog. Bigger chunks of data go end-to-end encrypted through the relay",
            ],
            mockups: [
              { shot: "whiteboard-live-dark", issue: 397, caption: "The whiteboard in the channel" },
              { shot: "skyloom-weave-dark", issue: 394, caption: "Skyloom: everyone places a star" },
              { shot: "skyloom-reveal-dark", issue: 394, caption: "Skyloom: the constellation is revealed" },
            ],
          },
          {
            title: "Plugins from others, with clear rules",
            done: [0, 1, 2, 3],
            items: [
              "Plugins from outside the official repository can show their own web content too, but only inside a sealed frame",
              "When you install a plugin, you see every website it talks to. New websites need your OK",
              "Unofficial plugins get a security score from 0 to 100, worked out on your computer. Official plugins show \"Official · reviewed\"",
              "Plugins say which Mumcord version they need, and older versions automatically get the newest plugin version that fits",
            ],
            mockups: [
              { shot: "plugin-score-browse-dark", issue: 393, caption: "Plugins with a security score" },
              { shot: "plugin-score-install-dark", issue: 393, caption: "Installing a high-risk plugin" },
              { shot: "plugin-origins-install-dark", issue: 395, caption: "A plugin's websites, shown at install" },
            ],
          },
          {
            title: "Whiteboard and Skyloom",
            items: [
              "Whiteboard, the official plugin for thinking things through together. An endless canvas with pens, sticky notes and a laser pointer, saved on your device and exportable as PNG, SVG or PDF",
              "Skyloom, a voice-only game for 2 to 12 people. One person describes a hidden constellation, and everyone else places one star each",
            ],
          },
        ],
      },
      {
        id: "epic-4",
        tag: "Epic 4",
        title: "Admin",
        status: "done",
        version: "0.8.0",
        summary: "This is what lets Mumcord fully replace the official client. Manage channels, permissions, bans and people, using standard Mumble messages only, with no change to the server.",
        groups: [
          {
            title: "Admin where you already look",
            done: [0, 1, 2],
            items: [
              "Admin actions only show up where the server gives you the rights. Without them you won't see any of it",
              "It all lives in the right-click menus of channels and people and in the server menu. There's no separate admin mode",
              "A private log on your computer, for when you can't remember who you banned last week and why",
            ],
            mockups: [
              { shot: "admin-menus-dark", issue: 249, caption: "Admin actions in the right-click menu" },
            ],
          },
          {
            title: "Channels and permissions",
            done: [0, 1, 2, 3],
            items: [
              "Create, rename, describe, move, reorder and delete channels, temporary channels, user limits and links included",
              "Set, change and remove channel passwords, the same way the official client does it",
              "An editor for permissions (ACLs) and groups that you can read without being an expert. You see what's inherited, which rule wins and, in the end, who can do what",
              "Server info for admins, and editing the welcome text as far as the protocol allows",
            ],
            mockups: [
              { shot: "admin-channel-edit-dark", issue: 250, caption: "Editing a channel" },
              { shot: "admin-acl-rules-dark", issue: 252, caption: "A channel's permissions" },
            ],
          },
          {
            title: "People and bans",
            done: [0, 1, 2, 3, 4],
            items: [
              "Kick people from the server with a reason, and ban them for as long as you choose if you want, by certificate, IP address or both",
              "See, search and edit the ban list, including bans for people who aren't online",
              "Move people quickly. Pull one person over to you, or move everyone in a channel to another one",
              "Manage registered users. See when they were last around, rename, unregister, and register people who are online",
              "Mute or deafen someone for everyone, make them priority speaker, and reset a comment or avatar that shouldn't be there",
            ],
            mockups: [
              { shot: "admin-ban-dialog-dark", issue: 253, caption: "Banning someone" },
              { shot: "admin-registered-users-dark", issue: 256, caption: "Registered users" },
            ],
          },
          {
            title: "Windows",
            items: ["Signed Windows builds, for the installer and the app"],
            done: [0],
          },
          {
            title: "Commands in the chat",
            done: [0, 1, 2],
            items: [
              "Admin commands right in the chat, /kick, /ban, /mute, /deaf and /move, next to the plugin commands",
              "Names and channels get suggested as you type, and the list only shows what you're allowed to do on this server",
              "Kick and ban still ask first. Errors like an unknown name show up right above the message box",
            ],
            mockups: [
              { shot: "admin-commands-list-dark", issue: 378, caption: "The command list in the chat" },
              { shot: "admin-commands-names-dark", issue: 378, caption: "Name suggestions" },
            ],
          },
        ],
      },
      {
        id: "epic-4.2",
        tag: "Epic 4.2",
        title: "Everything Mumble does",
        status: "done",
        version: "0.11.0",
        summary: "Catching up on the stuff the official client has done for years. 0.10.0 made the start with always transmit, access tokens per server, jumping back to the previous channel and forgetting local mutes on start. 0.11.0 adds listening to a channel, recording calls, having messages read aloud, third-party Mumble plugins and a positional audio viewer. On top of that you can edit and delete your own messages, and chat history loads fast without the 7-day limit. 0.12.0 turns other apps down while people talk, passes your key presses to Mumble plugins and brings emoji and reactions to the chat.",
        groups: [
          {
            title: "Listening and talking",
            done: [0, 1, 2, 3, 4],
            items: [
              "Listen in on another channel without joining it, with its own volume (#873, #863)",
              "Always transmit as a voice mode of its own (#862)",
              "A hotkey to jump back to the previous channel (#871)",
              "Clear local mutes on start, if you want (#872)",
              "Sound from other apps stays out of your microphone, even without headphones (#900)",
            ],
            mockups: [
              { shot: "listen-channel-dark", issue: 873, caption: "Listening to a channel, with its own volume" },
            ],
          },
          {
            title: "Chat and history",
            done: [0, 1],
            items: [
              "Edit and delete your own messages. People who were offline see the new version later (#971)",
              "Chat history loads fast over a direct connection or the relay, goes back further than 7 days and has search (#970)",
            ],
            mockups: [
              { shot: "edit-message-dark", issue: 971, caption: "Editing your own message" },
            ],
          },
          {
            title: "Recording and reading aloud",
            done: [0, 1],
            items: [
              "Record calls locally, as one mixdown or one file per person (#860)",
              "Have the chat and events read aloud (#861)",
            ],
            mockups: [
              { shot: "record-calls-dark", issue: 860, caption: "Starting a recording from the menu" },
              { shot: "read-aloud-dark", issue: 861, caption: "Read aloud in the settings" },
            ],
          },
          {
            title: "Games and plugins",
            done: [0, 1],
            items: [
              "Third-party Mumble plugins through Mumble's plugin API, each one only after you allow it (#869)",
              "Positional audio with a viewer and hotkeys (#868)",
            ],
            mockups: [
              { shot: "positional-viewer-dark", issue: 868, caption: "Where everyone's standing in the game" },
            ],
          },
          {
            title: "For admins and scripts",
            done: [0, 1, 2, 3, 4],
            items: [
              "Manage access tokens per server (#870)",
              "Actions defined by the server, right in the menus (#867)",
              "Ban just the certificate or just the IP address on Mumble 1.6 servers (#963)",
              "Admins get a notice when their server runs an outdated Mumbot or mumpeer (#962)",
              "Control Mumcord from scripts, via command line and D-Bus (#865)",
            ],
            mockups: [
              { shot: "context-actions-dark", issue: 867, caption: "A bot's actions in the person menu" },
            ],
          },
          {
            title: "Quieter apps, keys and emoji",
            version: "0.12.0",
            done: [0, 1, 2, 3, 4, 5],
            items: [
              "Other apps get quieter while people talk (#866)",
              "Other apps' sound stays out of the microphone on Windows and macOS too (#978)",
              "Mumble plugins get your key presses while the Mumcord window is in front (#980)",
              "Emoji picker and reactions on messages (#991)",
              "Clicking a notification opens the message (#1006)",
              "Ten new languages, 37 in all",
            ],
          },
        ],
      },
      {
        id: "epic-5",
        tag: "Epic 5",
        title: "Mumcord on your phone",
        status: "done",
        summary: "Mumcord as an app for Android and iOS, working with standard Mumble servers just like on the desktop. Mumcord Mobile 0.1.0 is out, in Google Play, as a signed APK on GitHub and for iPhone and iPad on TestFlight until it's in the App Store. The next version of the app picks up from here, with files, your own camera picture, bots, the Mumcord badge, link previews and server info.",
        groups: [
          {
            title: "Groundwork and getting it out",
            done: [0, 1, 2],
            items: [
              "An Android and iOS app on the existing Rust engine, in its own repo Mumcord/mumcord-mobile and built in CI",
              "A signed APK in the GitHub releases and in Google Play, and iOS through TestFlight",
              "A clear list of which desktop features the first version leaves out, and why",
            ],
          },
          {
            title: "Servers, channels and identity",
            done: [0, 1, 2],
            items: [
              "Find, add and connect to servers, with navigation you can handle with one thumb",
              "Make a new identity or safely bring your desktop one over, so your name, friends and permissions come with you",
              "Channels and people laid out clearly on a small screen, with the same info as on the desktop",
            ],
            mockups: [
              { shot: "mobile-servers-voice-dark", issue: 228, caption: "Server list, channel tree and push-to-talk on the phone" },
            ],
          },
          {
            title: "Talking and chatting",
            done: [0, 1, 2, 3],
            items: [
              "A big push-to-talk button, voice activity you can rely on, and sound where you'd expect it, whether that's the earpiece, speaker or Bluetooth",
              "Voice keeps going with the screen off, and mute and leave sit on the lock screen",
              "Channel chat and private messages that feel comfortable on a phone",
              "Notifications for mentions, messages and requests, without any push server",
            ],
            mockups: [
              { shot: "mobile-chat-lock-dark", issue: 228, caption: "Chat, lock screen and settings on the phone" },
            ],
          },
          {
            title: "Everyday on the phone",
            done: [0, 1, 2],
            items: [
              "Short, clear settings with only what makes sense on a phone",
              "Stays connected when your network changes, and goes easy on battery and mobile data",
              "Fully usable with TalkBack, VoiceOver and large system text",
            ],
          },
        ],
      },
      {
        id: "epic-6",
        tag: "Epic 6",
        title: "Getting it to you",
        status: "now",
        summary: "Install it without warnings, stay up to date and get Mumcord where you already get your apps. Signed installers, automatic updates and opt-in crash reports are done, and the phone app is in Google Play. Still to come are the App Store for iPhone and iPad, F-Droid, Flathub, Homebrew, the Mac App Store, winget and the public AUR.",
        groups: [
          {
            title: "On your computer",
            done: [0, 1, 2],
            items: [
              "Signed installers, on macOS since 0.4.1 and on Windows since 0.6.1",
              "Automatic updates. Since 0.5.0 Mumcord finds new versions by itself and installs them from inside the app",
              "Crash reports, only if you agree. Since 0.7.1 a report stays on your computer and is only sent after you confirm",
              "Mumcord on Flathub, so every Linux distribution gets it from the software centre (#178)",
              "Mumcord as a Homebrew cask for macOS",
              "The Mac app in the Mac App Store",
              "Mumcord in winget, the package manager built into Windows",
              "Mumcord in the public AUR for Arch Linux",
            ],
          },
          {
            title: "On your phone",
            done: [0],
            items: [
              "Mumcord Mobile in Google Play",
              "Mumcord Mobile in the App Store for iPhone and iPad. Version 0.1.0 is about to go into Apple's review, until then it's on TestFlight",
              "Mumcord Mobile on F-Droid",
            ],
          },
        ],
      },
      {
        id: "epic-future",
        tag: "Epic Future",
        title: "Ideas for later",
        status: "later",
        summary: "Ideas that don't have an epic yet. GIF search, camera filters as plugins, a malware check for shared files, and the overlay in fullscreen games too.",
        items: [
          "GIF search, without putting an API key in the app that anyone could pull out",
          "That could be a small relay service or your own key. We'll decide later",
          "Camera filters as plugins, like hats, beards, glasses and stickers. Face tracking runs on your PC, the plugin never sees your camera picture, and the others don't need the plugin",
          "An official \"Malware check\" plugin that looks up the checksum of shared files at a malware service and blocks dangerous downloads. Mumcord itself never contacts a service like that",
          "Overlay in exclusive fullscreen games on Windows and on macOS (#864)",
        ],
      },
    ],
  },
};

// Words from the translation; ids, tags, statuses and versions from English.
const mergeRoadmap = (en: RoadmapPage, tr: RoadmapText | undefined): RoadmapPage => {
  if (!tr) return en;
  const { epics: _epics, ...words } = tr;
  return {
    ...en,
    ...words,
    epics: en.epics.map((e) => {
      const te = tr.epics.find((x) => x.id === e.id);
      if (!te) return e;
      return {
        ...e,
        title: te.title,
        summary: te.summary,
        items: e.items && (te.items ?? e.items),
        groups: e.groups?.map((g, i) => ({
          ...g,
          title: te.groups?.[i]?.title ?? g.title,
          items: te.groups?.[i]?.items ?? g.items,
          mockups: g.mockups?.map((m, j) => ({ ...m, caption: te.groups?.[i]?.mockups?.[j] ?? m.caption })),
        })),
      };
    }),
  };
};

export const roadmapPage = localized(source, (l) => mergeRoadmap(source.en, bundles[l]?.roadmap));

/** Epics with their status as of the given releases: an epic is done once its version is out. */
export function resolveEpics(page: RoadmapPage, released: Set<string>): Stage[] {
  return page.epics.map((s) => (s.version && released.has(s.version) ? { ...s, status: "done" as const } : s));
}

/** "epic-4" → "04", "epic-3.1" → "3.1"; Epic Future has no number and gets the infinity sign. */
export function epicNum(s: Stage): string {
  const n = s.id.replace("epic-", "");
  return n === "future" ? "∞" : n.includes(".") ? n : n.padStart(2, "0");
}

/** Items and ticked items of an epic; a done epic counts everything as ticked. */
export function epicProgress(s: Stage): { done: number; total: number } {
  const total = (s.items?.length ?? 0) + (s.groups ?? []).reduce((n, g) => n + g.items.length, 0);
  if (s.status === "done") return { done: total, total };
  const done = (s.groups ?? []).reduce((n, g) => n + (g.done?.length ?? 0), 0);
  return { done, total };
}

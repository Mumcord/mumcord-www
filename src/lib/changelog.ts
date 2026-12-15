// Hand-written release notes. GitHub's generated notes only list pull requests, so the
// changelog page tells people what changed for them. The date and download link come from
// the matching GitHub release once it is published (see pages/changelog).
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import { REPO_URL } from "./release";
import { handlesIn, linkHandles } from "./handles";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** The people the English changelog thanks; a translation links the same names (see handles.ts). */
let thanked: Set<string> | undefined;
const people = () => (thanked ??= new Set(handlesIn(JSON.stringify(source.en))));
/** A changelog line as HTML: escaped, with every "#123" linked to its GitHub issue and every thanked "@name" to that person. */
export const issueLinks = (text: string) =>
  linkHandles(
    esc(text).replace(/(^|[\s(（、，])#(\d{1,5})\b/g, (_, pre: string, n: string) => `${pre}<a href="${REPO_URL}/issues/${n}" rel="noopener">#${n}</a>`),
    people(),
  );

export interface ChangeGroup {
  title: string;
  items: string[];
}

export interface ChangelogEntry {
  version: string;
  summary: string;
  // One line for the header menu; falls back to the summary.
  teaser?: string;
  groups: ChangeGroup[];
  known?: string[];
}

const source: Record<"de" | "en", ChangelogEntry[]> = {
  de: [
    {
      version: "0.14.0",
      teaser: "Mumble-Plugins in einer Sandbox, eine freiwillige Datenspende, Mumcords Aussehen für Plugin-Seiten, und drei Funktionen sind keine Beta mehr.",
      summary: "0.14.0 bringt drei neue Dinge: Mumble-Plugins von Dritten können in einer Sandbox laufen, du kannst Mumcord mit einer freiwilligen Datenspende helfen, und Plugin-Seiten können aussehen wie Mumcord. Bilder in voller Größe, die stärkste Rauschunterdrückung und der Schalter, der den Ton anderer Programme aus dem Mikrofon hält, sind keine Beta mehr. Dazu kommen eine Gruppe „Teilen“ in den Schnelleinstellungen, eine Audio-Bewertung, die nicht mehr fälschlich der CPU die Schuld gibt, und zwei ersetzte Bibliotheken.",
      groups: [
        {
          title: "Neu",
          items: [
            "Mumble-Plugins können in einer Sandbox laufen (#981). Schalte in den Details eines Plugins „In einer Sandbox ausführen“ ein (anfangs aus), und das Plugin kann keine Netzwerkverbindungen mehr öffnen, keine anderen Programme starten und deine Dateien nicht mehr ändern. Unter Linux mit Landlock und unter macOS kann es deine Dateien auch nicht lesen. Plugins mit „Positionsdaten“ lesen weiterhin den Speicher des Spiels, für sie lässt die Sandbox deshalb etwas mehr offen, und unter Windows bleibt das Netzwerk offen. Plugins mit Audio-Zugriff verändern deinen Ton auch in der Sandbox. Die Details zeigen genau, was die Sandbox auf deinem Rechner sperrt, das Etikett lautet „Nativ · Sandbox“, und ein Plugin, das mit eingeschalteter Sandbox stehen bleibt, sagt dir, dass die Sandbox der Grund sein kann.",
            "„Hilf mit, Mumcord zu verbessern“: eine freiwillige Datenspende mit zwei Schaltern, beide anfangs aus (#908). „Installations- und Update-Berichte“ schickt einmal pro Installation oder Update die Mumcord-Version, das Betriebssystem, den Prozessortyp und ob es eine neue Installation war oder ein Update von welcher Version, ohne Kennung pro Installation. „Nutzungsmessungen“ schickt einen Bericht, wenn eine Verbindung endet: das System (Betriebssystem mit Version und Edition, Modell von Prozessor und Grafikkarte, Arbeitsspeicher gerundet), die Sprachqualität als Zahlen, Dauer der Verbindung, Neuverbindungen und Fehlercodes, die Versionen von mumpeer und mumbot auf dem Server und die Qualität der Bildschirmfreigaben und Kameras, die du gesendet hast. Namen, Serveradressen, Chat, Ton, Bilder oder Video, Zertifikats-Hashes und alles über Plugins werden nie gesendet. Die Einrichtung fragt in einem neuen letzten Schritt, wer aktualisiert, wird einmal gefragt, und unter Einstellungen → Privatsphäre & Verbindungen findest du beide Schalter und „Gesendete Daten anzeigen“ mit den echten Werten. Das Senden bremst Mumcord nie: Ist der Dienst nicht erreichbar, wird der Bericht verworfen. Die Datenschutzerklärung beschreibt, was gesendet wird, wohin und wie lange es gespeichert bleibt.",
            "Plugin-Seiten können aussehen wie Mumcord, ohne dessen Design nachzubauen (#691). Jede Plugin-Seite bekommt Mumcords Theme als CSS-Variablen (Farben, Eckenradien, Fokusrahmen, Schriften, Abstände, den Modus Dunkel, Hell oder Hoher Kontrast und die Textgröße), und sie ändern sich mit, wenn du das Theme wechselst, ohne dass die Seite neu lädt. Seiten können außerdem Mumcords UI-Kit einbinden, ein Stylesheet, das mit der App kommt (nie aus dem Internet) und einfachem HTML Mumcords Knöpfe, Auswahlfelder, Schalter, Textfelder und Dialoge gibt. Seiten, die es nicht nutzen, sehen aus wie bisher.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Bilder in voller Größe sind keine Beta mehr (#1068). „Meine Bilder in Originalgröße anbieten“ und „Bilder anderer in Originalgröße laden“ haben ihre Beta-Markierung unter Einstellungen → Privatsphäre & Verbindungen, im Bildbetrachter und in den Schnelleinstellungen verloren und stehen nicht mehr in der Karte „Beta-Funktionen“. Was sie tun und wie sie voreingestellt sind, bleibt gleich.",
            "Die Schnelleinstellungen haben eine aufklappbare Gruppe „Teilen“, direkt über „Beta“ (#1068). Darin stecken Link-Vorschauen, was du gerade hörst, das Spiel, das du spielst, und die beiden Schalter für Bilder in voller Größe. Wie die Beta-Gruppe ist sie anfangs zugeklappt und zeigt neben dem Namen, wie viele Schalter sie hat. Die Beta-Gruppe listet jetzt genau die Funktionen der Karte „Beta-Funktionen“ in den Einstellungen: Positional Audio (mit seiner Karte), den Modus für niedrige Latenz und Spiel-Plugins.",
            "Die stärkste Rauschunterdrückung, „Erweitert (KI)“, und „Auch den Ton anderer Apps entfernen“ sind keine Beta mehr (#1069). Beide laufen inzwischen zuverlässig. Weg ist nur die Markierung, die Voreinstellungen und die empfohlene Stufe bleiben gleich.",
            "Der Vulkan-Layer, der OpenGL-Hook und der lokale Kanal zu den Spielen des In-Game-Overlays für Linux liegen jetzt in einem eigenen Open-Source-Crate, ingame-overlay (MIT oder Apache-2.0), das auch andere Programme nutzen können (#456). Was das Overlay zeigt und seine Einstellungen bleiben bei Mumcord. Für dich ändert sich nichts. Spiele, die beim Update schon laufen, zeigen das Overlay wieder, sobald du sie das nächste Mal startest.",
            "Das Projekt hat jetzt aufgeschrieben, wer was entscheidet, einen Verhaltenskodex, eine Übersicht, was Mumcord schützt und was nicht, und ein Bedrohungsmodell (#1079). Die Testabdeckung wird bei jedem Pull Request gemessen, und die Prüfung schlägt fehl, wenn sie sinkt (#1078).",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Einträge, die Plugins ins Apps-Menü und in die Befehlspalette setzen, können jetzt in deiner Sprache erscheinen (#1064). Bisher blieben sie immer englisch, auch wenn der Rest des Plugins übersetzt war. Sie wechseln mit der Spracheinstellung, und ein Plugin ohne Übersetzung für seinen Eintrag sieht aus wie bisher. Für Plugin-Autoren: Tragt den Schlüssel app_menu.<id>.label in eure i18n-Dateien ein.",
            "Ein Plugin, das Mumcord abgeschaltet hat, weil es immer wieder abgestürzt ist, startet jetzt wirklich, wenn du es sofort wieder einschaltest (#1061). Bisher sah das Einschalten in genau diesem Moment erfolgreich aus, das Plugin blieb aber aus, bis du es ein zweites Mal eingeschaltet hast.",
            "Die Audio-Bewertung in der Verbindungsinfo zeigt nicht mehr „Mittel“ oder „Schlecht“ mit „hohe CPU-Last“, während dein Rechner nichts zu tun hat (#1070). Mikrofone an Linux-Soundservern, die Ton in größeren Blöcken liefern, galten dauernd als zu spät, und ein einziger langsamer Moment hielt die Bewertung zwei Minuten lang auf „Mittel“. Jetzt senken nur wiederholte Verzögerungen die Bewertung, der Text sagt, was gemessen wurde („Deine Audioverarbeitung ist manchmal zu spät dran“), und die Details nennen die wahrscheinlichen Ursachen. In der ersten Minute nach dem Start der Sprachverbindung steht dort „Wird gemessen…“, und Aussetzer beim Öffnen der Geräte zählen nicht mehr. Außerdem wird die Rauschunterdrückung vorgewärmt, bevor sie gebraucht wird, damit ihre ersten Momente seltener zu spät dran sind.",
          ],
        },
        {
          title: "Sicherheit",
          items: [
            "Die App nutzt paste 1.0.15 nicht mehr, das nicht mehr gepflegt wird (RUSTSEC-2024-0436) (#1075). Es kam über specta und tauri-specta herein, die jetzt aktualisiert sind und es nicht mehr brauchen. Ein Sicherheitsproblem in paste ist nicht bekannt, und es lief nur beim Bauen von Mumcord. Betroffen war also niemand.",
            "Das In-Game-Overlay nutzt ttf-parser 0.25.1 und owned_ttf_parser 0.25.3 nicht mehr, die nicht mehr gepflegt werden (RUSTSEC-2026-0192) (#1076). Das Overlay liest seine Schrift jetzt mit skrifa 0.50 statt mit ab_glyph, der Text sieht genauso aus wie vorher. Ein Sicherheitsproblem in ttf-parser ist nicht bekannt, und es hat nur die Schrift gelesen, die mit Mumcord kommt. Betroffen war also niemand.",
          ],
        },
        {
          title: "Noch in Arbeit",
          items: [
            "Der Modus für niedrige Latenz soll keine Beta mehr sein (#1099).",
            "In der Kanalkopfzeile soll der Knopf „Mithören“ bei schmalem Fenster nicht mehr die Symbole rechts daneben überdecken (#1098).",
            "Die Emoji-Auswahl soll nicht mehr hinter der Seitenleiste mit Mitgliedern und Aktivität verschwinden (#1100).",
            "Die Nachrichten im Chat sollen nicht mehr springen, wenn du ins Nachrichtenfeld klickst (#1101).",
          ],
        },
      ],
    },
    {
      version: "0.13.0",
      teaser: "Verschlüsselung, die auch künftigen Quantencomputern standhalten soll, für die Verbindung zum Server, für direkte Verbindungen und fürs Relay.",
      summary: "0.13.0 dreht sich um Sicherheit. Verschlüsselte Verbindungen nutzen jetzt zusätzlich einen Schlüsselaustausch, der auch künftigen Quantencomputern standhalten soll, und Übertragungen übers Relay schützen ihre Schlüssel genauso. Dazu kommen Sicherheitsupdates für zwei Bibliotheken und ein Fix für den springenden Cursor im Fenster „Profil bearbeiten“.",
      groups: [
        {
          title: "Sicherheit",
          items: [
            "Verschlüsselte Verbindungen nutzen jetzt auch einen Schlüsselaustausch, der künftigen Quantencomputern standhalten soll (X25519MLKEM768), wann immer die Gegenseite ihn kann (#1044). Das gilt für die Verbindung zum Mumble-Server, direkte Verbindungen zwischen Mumcord-Nutzern, das Relay, Link-Vorschauen, Downloads, Plugins und den Updater. Das offizielle Image des Mumble-1.6-Servers kann das schon, ganz ohne Einstellung. Ältere Server und ältere Mumcord-Versionen funktionieren weiter, weil beide Seiten auf die bisherigen Verfahren zurückfallen. Unter der Haube sind diese Verbindungen von der Krypto-Bibliothek ring auf aws-lc-rs umgezogen, die rustls inzwischen empfiehlt, und rustls ist auf 0.23.49 aktualisiert.",
            "Bildschirmfreigaben, Kameras und Plugin-Daten, die übers Relay des Servers laufen, schützen ihre Schlüssel jetzt auch gegen künftige Quantencomputer (#1060). Wer zuschaut und wer teilt, einigen sich mit X25519 und ML-KEM-768 zusammen auf den Schlüssel. Wer das Relay betreibt, kann also nicht heute eine Übertragung mitschneiden und sie in Jahren entschlüsseln. Dafür brauchen beide Seiten Mumcord 0.13.0. Hat eine Seite eine ältere Version, läuft alles wie bisher. Alle Zuschauer einer Übertragung nutzen denselben Schlüssel, ein einziger Zuschauer mit älterer Version macht sie also nur so sicher wie bisher.",
            "Bovnar 2.2.1 behebt drei Probleme mit präparierten Daten. Bovnar ist die Bibliothek, die die Daten von Übertragungen, Kameras und Plugin-Nachrichten liest. Beim schlimmsten (GHSA-4j76-9w83-hf89, hoch) hält ein kleines Dokument mit sehr breiten Zahlen den Prozessor viele Sekunden lang beschäftigt. GHSA-pfrf-mfhm-36pj (mittel) ist ein ähnliches Problem beim Umrechnen von Einheiten, und bei GHSA-r7c3-97mv-9vgw (mittel) kann ein Lesevorgang von einem Netzwerk-Socket ewig warten. Mumcord liest solche Daten von anderen Leuten, jemand hätte es damit also ausbremsen können. Für Plugin-Autoren: Die Bibliothek steckt in jeder Plugin-Datei. Baut Plugins, die Nachrichten von anderen lesen, mit dem neuen SDK neu.",
            "Das In-Game-Overlay nutzt nicht mehr owned_ttf_parser 0.25.1, das seine Autoren aus der Paket-Registry zurückgezogen haben. Jetzt ist es 0.25.3 mit ab_glyph 0.2.33. Ein Sicherheitsproblem in der zurückgezogenen Version ist nicht bekannt.",
            "css-what 8.1.0 behebt drei Probleme mit manipulierten CSS-Selektoren (GHSA-2xp8-p559-r942, GHSA-4x64-245j-54h4, GHSA-9j36-46c5-8qff). Das Paket nutzen nur Mumcords automatische Tests, in der App steckt es nicht. Betroffen war also niemand.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Der Cursor springt im Fenster „Profil bearbeiten“ nicht mehr aus dem Textfeld zu „Bild auswählen“, während du schreibst (#1051). Das Fenster hat den Cursor jedes Mal auf seinen ersten Knopf zurückgesetzt, wenn sich das Nutzer-Panel dahinter aktualisiert hat, etwa wenn du angefangen oder aufgehört hast zu reden. Jetzt passiert das nur noch einmal, beim Öffnen. Dasselbe ist für die anderen Fenster behoben, die genauso gebaut sind, zum Beispiel das Registrieren auf einem Server. Danke an @darthzapp für die Meldung.",
          ],
        },
      ],
    },
    {
      version: "0.12.1",
      teaser: "Aufnahmen ohne Knackser, Links zur Handy-App und ein Sicherheitsupdate fürs Lesen von JSON.",
      summary: "0.12.1 ist ein kleines Update. Aufnahmen von Gesprächen knacken und stottern nicht mehr, Mumcord zeigt dir, wo du die App fürs Handy bekommst, und ein Sicherheitsupdate schließt drei Lücken beim Lesen von JSON.",
      groups: [
        {
          title: "Neu",
          items: [
            "Links zur Handy-App (#1037). „Ans Handy senden“ sagt dir jetzt, wo du Mumcord für Android und iOS bekommst: „Google Play“ und „App Store“ stehen direkt unter den Codes. Dieselben Links findest du unter Einstellungen → Über, unter „Was ist neu“. Sie öffnen sich im Browser. Solange Apple die Version für den App Store noch prüft, führt „App Store“ zur TestFlight-Einladung.",
          ],
        },
        {
          title: "Sicherheit",
          items: [
            "Mumcord nutzt jetzt serde_json 1.0.157. Das behebt drei Probleme beim Lesen von JSON (RUSTSEC-2026-0649, RUSTSEC-2026-0650, RUSTSEC-2026-0659). Beim schlimmsten konnte tief verschachteltes JSON aus einer fremden Quelle, etwa ein Serverkommentar oder ein Plugin, Mumcord zum Absturz bringen, weil der Stack überlief. Außerdem ist serde aktualisiert, die bisherige Version war zurückgezogen worden.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Aufnahmen von Gesprächen knacken und stottern nicht mehr (#1041). Audiogeräte reichen Mumcord mehrere 10-ms-Stücke Ton auf einmal. Die Aufnahme hat jedes Stück nach dem Moment einsortiert, in dem es ankam, und dabei manche verloren und zwischen anderen kurze stille Lücken gelassen. Jetzt folgen die Stücke jeder Stimme lückenlos aufeinander, und auch in langen Gesprächen bleiben alle im Takt.",
          ],
        },
      ],
    },
    {
      version: "0.12.0",
      teaser: "Emoji-Auswahl und Reaktionen auf Nachrichten, andere Programme leiser, während jemand redet, und zehn neue Sprachen.",
      summary: "0.12.0 bringt Emoji und Reaktionen in den Chat. Andere Programme werden auf Wunsch leiser, während jemand redet, wie beim offiziellen Client. Den Ton anderer Apps aus dem Mikrofon rausfiltern klappt jetzt auch unter Windows und macOS, und Mumcord spricht zehn Sprachen mehr, 37 insgesamt. Ein Klick auf eine Benachrichtigung bringt dich direkt zur Nachricht.",
      groups: [
        {
          title: "Neu",
          items: [
            "Emoji-Auswahl im Eingabefeld (#991). Du suchst in deiner Sprache, englische Namen gehen immer auch. Dazu gibt's Kategorien, zuletzt verwendete Emoji und eine Hautfarbe, die überall gilt. Tippst du : und zwei Buchstaben, schlägt Mumcord passende Emoji vor (:thu → 👍), und ein ganzer Code wie :thumbs_up: oder :+1: wird sofort zum Emoji. In Nachrichten, Antwortköpfen, Titeln von Linkvorschauen und der Liste der privaten Chats zeichnet Mumcord Emoji mit dem mitgelieferten Noto-Satz. Sie sehen also unter Windows, macOS und Linux gleich aus, auch auf Linux-Systemen ohne Farb-Emoji-Schrift. Kopierst du eine Nachricht, bekommst du weiterhin die Emoji-Zeichen. Mumble-Nutzer sehen die Emoji als ganz normale Zeichen.",
            "Reaktionen auf Chatnachrichten, in Kanälen und privaten Chats (#991). „Reaktion hinzufügen“ (oder + auf einer ausgewählten Nachricht) öffnet eine Reihe mit deinen sechs meistgenutzten Emoji, „Weitere Reaktionen“ die ganze Auswahl. Reaktionen stehen als Chips unter der Nachricht. Ein Klick auf einen Chip setzt oder entfernt deine, und wenn du drüberfährst oder ihn auswählst, siehst du, wer reagiert hat. „Reaktionen ansehen“ im Kontextmenü listet alle auf. Andere Mumcord-Nutzer sehen sie innerhalb einer Sekunde. Ist dein Gegenüber im privaten Chat offline, kommen deine Reaktionen an, wenn es innerhalb von 30 Tagen wieder da ist. Reaktionen benachrichtigen nie jemanden, bleiben an bearbeiteten Nachrichten und verschwinden mit gelöschten. Niemand kann in fremdem Namen reagieren, und eine Nachricht nimmt höchstens 20 verschiedene Emoji, 10 pro Person. Mumble-Nutzer und ältere Mumcord-Versionen sehen davon nichts.",
            "Wer offline war, bekommt die Reaktionen auf Kanalnachrichten über den Verlauf nach (#991). Sie kommen vom Client der Person, die reagiert hat, von jemandem, der sie gesehen hat, oder vom Verlaufs-Bot. Hat jemand anderes eine Reaktion weitergereicht, steht sein Name im Tooltip, bis der Client der reagierenden Person sie bestätigt. So eine Reaktion ersetzt nie, was du selbst gesehen hast, und Mumcord reicht sie nicht weiter.",
            "Andere Programme werden leiser, während jemand redet (#866), so wie das Dämpfen anderer Anwendungen im offiziellen Mumble-Client. Musik, Spiele und Browser werden leiser, sobald in deinem Sprachkanal jemand spricht, und kommen danach sanft zurück. Die neue Karte „Andere Anwendungen“ unter Einstellungen → Sprache & Audio hat den Schalter (standardmäßig aus), die „Gesenkte Lautstärke“ (standardmäßig 30 %, derselbe Regler wie bei „Videoton“), „Auch leiser stellen, während ich spreche“ (standardmäßig aus) und „Diese Apps nie leiser stellen“. Diese Liste füllst du mit Apps, die gerade Ton spielen, oder du tippst einen Namen ein. Leute, die du stummgeschaltet hast, und andere Kanäle zählen nicht, und solange du taub geschaltet bist, wird nichts leiser. Mumcord ändert nur die Lautstärke je App, die auch der Lautstärkemixer deines Systems zeigt. Seinen eigenen Ton, dein Mikrofon und die Gesamtlautstärke fasst es nie an. Stellst du eine gesenkte App selbst lauter oder leiser, lässt Mumcord sie in Ruhe. Die Lautstärken kommen zurück, wenn du den Kanal verlässt oder Mumcord beendest. Stürzt Mumcord ab, stellt es sie beim nächsten Start wieder her, auch für eine App, die in der Zwischenzeit geschlossen wurde. Das geht unter Linux mit PipeWire oder PulseAudio und unter Windows. macOS lässt eine App nicht die Lautstärke einer anderen ändern, deshalb steht dort (und unter FreeBSD) „Nicht verfügbar“.",
            "„Auch den Ton anderer Apps entfernen“ gibt's jetzt auch unter Windows und macOS (Beta, #978). Unter Windows 10 und 11 liest Mumcord zurück, was das Ausgabegerät abspielt, ohne Nachfrage. Ab macOS 14.2 nutzt es einen System-Audio-Tap. Beim ersten Einschalten erklärt Mumcord, dass macOS gleich um Erlaubnis fragt, den Systemton aufzunehmen, und macOS fragt genau einmal. Hat macOS es nicht erlaubt, steht das unter dem Schalter, zusammen mit „Systemeinstellungen öffnen“. Bis dahin entfernt Mumcord wie bisher nur seinen eigenen Ton. Auf älteren macOS-Versionen steht am Schalter „Benötigt macOS 14.2 oder neuer“. Wie unter Linux richtet sich das nach dem Ausgabegerät, auf dem Mumcord spielt. Der mitgeschnittene Ton dient nur dazu, ihn von deinem Mikrofon abzuziehen, und wird nie gesendet, aufgenommen, gespeichert oder protokolliert. Klappt das Mitschneiden nicht mehr, entfernt Mumcord still wieder nur seinen eigenen Ton.",
            "Zehn neue Sprachen für die Oberfläche, in der Sprachauswahl und im Tray-Menü: Bosnisch (Bosanski), Isländisch (Íslenska), Japanisch (日本語), Koreanisch (한국어), Norwegisch Bokmål (Norsk bokmål), Serbisch (Српски, in kyrillischer Schrift), traditionelles Chinesisch für Hongkong (繁體中文（香港）) und für Taiwan (繁體中文（台灣）), Türkisch (Türkçe) und Ukrainisch (Українська). Damit spricht Mumcord 37 Sprachen. Folgt die Sprache dem System, wählt Mumcord jede davon automatisch. Allgemeines Norwegisch (no) und Nynorsk (nn) bekommen Bokmål. Chinesisch für Taiwan (zh-TW, zh-Hant-TW) und schlichtes traditionelles Chinesisch (zh-Hant) bekommen die Taiwan-Variante, Chinesisch für Hongkong und Macau (zh-HK, zh-MO, zh-Hant-HK, zh-Hant-MO) die Hongkong-Variante. Bisher fielen Systeme mit traditionellem Chinesisch auf ihre nächste bevorzugte Sprache zurück. Vereinfachtes Chinesisch (zh-CN, zh-Hans-HK) bleibt vereinfacht, und fehlt ein Text auf traditionellem Chinesisch, kommt Englisch, nie vereinfachtes Chinesisch. Serbisch steht in kyrillischer Schrift und wird auch gewählt, wenn dein System auf Serbisch in lateinischer Schrift steht. Ein russisches System wählt nie Ukrainisch. Alle zehn sind maschinell übersetzt und warten noch auf eine Durchsicht durch Muttersprachler.",
            "Mumble-Plugins mit eingeschaltetem „Tastatur“-Schalter bekommen jetzt deine Tastendrücke mit, wie im offiziellen Mumble-Client (#980). Allerdings nur Tasten, die du drückst, während das Mumcord-Fenster vorne ist, und nie, während du in einem Textfeld von Mumcord tippst, etwa im Chat oder in einem Passwortfeld. Tasten in anderen Programmen beobachtet Mumcord nicht, und es fragt nach keiner Systemberechtigung. Ein Tastatur-Chip im Benutzerbereich zeigt, welche Plugins Tasten bekommen, und öffnet ihre Einstellungen.",
            "Ein Klick auf eine Systembenachrichtigung zu einer neuen Nachricht öffnet jetzt genau diese Nachricht (#1006). Mumcord kommt nach vorn, auch wenn es minimiert, im Tray oder hinter anderen Fenstern war, und zeigt den Kanalchat, in dem die Nachricht steht, oder den privaten Chat mit der Person, zur Nachricht gescrollt und hervorgehoben. Wurde die Nachricht inzwischen gelöscht, öffnet sich der Chat ohne Sprung. Gibt's den Kanal nicht mehr, kommt Mumcord nur nach vorn. Das klappt jetzt auch unter Windows und macOS, wo ein Klick bisher gar nichts tat.",
          ],
        },
        {
          title: "Sicherheit",
          items: [
            "Mumcord-Plugins laufen jetzt auf wasmtime 51.0.1. Das behebt 13 Sicherheitsprobleme in der Plugin-Sandbox (RUSTSEC-2026-0633 bis RUSTSEC-2026-0648). Unter anderem konnte ein bösartiges Plugin Mumcord zum Absturz bringen, Speicher außerhalb seiner Sandbox lesen oder beschädigen oder Mumcord trotz der Zeitlimits hängen lassen. In der Sandbox laufen nur Plugins, die du installiert hast. Am meisten zählt das Update also bei Plugins aus Repositories von Dritten.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Die Kamera einer Person bleibt nicht mehr für immer schwarz, wenn sie sie schnell aus- und wieder einschaltet. Kam eine Verbindung für die vorige Kamera zu spät an und schloss sich sofort, konnte die Kachel trotzdem auf Wiedergabe springen und auf ein Bild warten, das nie kam, ohne nach der neuen Kamera zu fragen. Die Person mit der Kamera sah dich dann auch nicht unter ihren Zuschauern. Jetzt fragt die Kachel noch mal nach der neuen Kamera.",
            "Nachrichten, die der Verlauf in früheren Versionen doppelt gezeigt hat, räumt Mumcord nach dem Update einmal auf. Eine Kopie aus dem Verlauf einer anderen Person fliegt nur raus, wenn sie zu einer anderen Kopie derselben Nachricht von derselben Person passt und höchstens ein paar Sekunden abweicht. Jede Kopie, die bleibt, steht dabei für höchstens eine Kopie aus dem Verlauf jeder anderen Person. Eine Nachricht, die wirklich zweimal geschickt wurde, behält also beide. Eine Kopie, die Dutzende Sekunden danebenliegt, fliegt nur raus, wenn die Uhr dieser Person bei vielen Nachrichten um genau so viel falsch ging. Nachrichten, die du selbst empfangen hast, entfernt Mumcord nie. Ausgeblendete Linkvorschauen und fertige Downloads wandern zur Kopie, die bleibt. Danke an @timothysu für die Korrektur.",
            "Die Stimme hakt nicht mehr so schnell, wenn Steam oder eine andere App die ganze Leitung belegt (#1000). Mumcord markiert seine Sprache jetzt als Echtzeit-Verkehr, wie der ursprüngliche Mumble-Client, damit dein Computer, dein WLAN und dein Router sie vor großen Downloads schicken können. Das geht unter Linux, macOS und Windows, unter Windows über den eingebauten Quality-of-Service-Dienst des Systems. Eine Internetleitung, die beim Anbieter schon voll ist, macht das nicht schneller. Da hilft es, die Download-Geschwindigkeit in Steam zu begrenzen oder im Router QoS einzuschalten (oft SQM oder „Gaming-Priorität“ genannt).",
            "Eine Bildschirmfreigabe füllt den Viewer in „Einpassen“ jetzt aus, wenn sie kleiner ist als der Viewer, etwa eine 720p-Freigabe im Vollbild auf einem größeren Monitor. Bisher blieb sie in ihrer eigenen Größe in der Mitte, mit schwarzen Balken an allen vier Seiten. Jetzt wächst sie, bis sie zwei gegenüberliegende Ränder berührt, und schwarze Balken bleiben nur noch auf einer Achse, wenn die Formate nicht passen. „Füllen“ und „1:1“ bleiben, wie sie sind. Danke an @timothysu für die Korrektur.",
            "Ein Bild, das ohne Text geschickt wurde, taucht über den Verlauf nicht mehr doppelt auf, wenn eine Kopie vom Verlaufs-Bot des Servers kommt. Der Bot hebt eine Nachricht genau so auf, wie sie ankam, Mumcord dagegen eine bereinigte Fassung. Bei Nachrichten mit Text werden nur die Wörter verglichen, ein Bild ohne Text hat aber keine, also sahen die beiden Kopien verschieden aus. Jetzt vergleicht Mumcord die bereinigte Form jeder Kopie, die ankommt. Wer so eine Extra-Kopie schon hat, hat die Nachricht einmal live gesehen und einmal aus dem Verlauf von jemand anderem bekommen. Die weitergereichte Kopie bleibt jetzt außen vor, wenn sie höchstens ein paar Sekunden neben der live gesehenen liegt, und verbreitet sich so nicht weiter. Danke an @timothysu für die Korrektur.",
            "„Zuschauen beenden“ im Viewer für Bildschirmfreigaben ist in hellen Themes wieder lesbar. Der Knopf hatte dunkle Schrift auf der dunklen Leiste über dem Bild und war kaum zu sehen, vor allem im Vollbild. Jetzt hat er in jedem Theme helle Schrift, wie die anderen Bedienelemente auf dem Bild. Danke an @timothysu für die Korrektur.",
            "Einer Bildschirmfreigabe zuzuschauen, füllt nicht mehr den Speicher und friert Mumcord nicht mehr ein, wenn dein Computer mit dem Bild nicht hinterherkommt (#995). Bilder, die schneller ankamen, als sie gezeigt werden konnten, stauten sich auf, bis zu mehreren Gigabyte, und die App reagierte noch lange nach dem Ende der Freigabe nicht auf Klicks. Jetzt überspringt Mumcord die verspäteten Bilder und macht beim nächsten vollständigen Bild weiter.",
          ],
        },
      ],
    },
    {
      version: "0.11.0",
      teaser: "Anderen Kanälen zuhören, Gespräche aufnehmen, Nachrichten vorlesen lassen, eigene Nachrichten bearbeiten, im Chat suchen und Mumble-Plugins von Dritten nutzen.",
      summary: "Mit 0.11.0 holt Mumcord fast alles nach, was der offizielle Client noch voraushatte. Du kannst anderen Kanälen zuhören, Gespräche aufnehmen, dir Nachrichten vorlesen lassen und Mumble-Plugins von Dritten nutzen. Skripte können Mumcord fernsteuern, und was der Server in die Menüs einträgt, taucht jetzt auch auf. Außerdem lassen sich eigene Nachrichten bearbeiten und löschen, und der Chatverlauf reicht weiter zurück, kommt schneller an und ist durchsuchbar.",
      groups: [
        {
          title: "Neu",
          items: [
            "Du kannst einem anderen Kanal zuhören, ohne ihn zu betreten (#873). Das geht über „Kanal zuhören“ im Rechtsklickmenü oder den Knopf „Zuhören“ neben dem Kanalnamen. Deine Stimme landet weiterhin nur in deinem eigenen Kanal, und ein Ohr in der Kanalliste zeigt, wem du gerade zuhörst.",
            "Jeder Kanal, dem du zuhörst, bekommt seine eigene Lautstärke von 0 bis 150 %. Wenn du willst, wird er leiser, sobald in deinem Kanal jemand redet (#863).",
            "Gespräche aufnehmen, und zwar nur auf deinem eigenen Rechner (#860). Starten kannst du das über den Aufnahmeknopf in der Sprachleiste, im Sprachmenü oder per Tastenkürzel. Raus kommt eine Datei (Opus oder WAV) oder eine Datei pro Person, praktisch etwa für einen Podcast.",
            "Vorlesen (#861). Mumcord liest dir neue Nachrichten vor, auf Wunsch auch Ereignisse wie Beitritte, mit einer Stimme deines Systems und ohne Cloud-Dienst. Einstellen kannst du das unter Chat & Benachrichtigungen und in den Schnelleinstellungen. Läuft ein Screenreader, liest Mumcord jede Nachricht nur einmal.",
            "Eigene Nachrichten kannst du bis zu 24 Stunden lang bearbeiten und löschen (#971), sie bekommen dann den Hinweis „(bearbeitet)“. Wer gerade offline war, kriegt die Änderungen später über den Verlauf mit.",
            "„Ältere Nachrichten laden“ blättert jetzt Seite für Seite zurück, die 7-Tage-Grenze ist weg (#970). Zwischen zwei Mumcord-Nutzern kommt der Verlauf über die direkte Verbindung oder das Relay. 500 Nachrichten dauern ungefähr eine Sekunde, die Bilder kommen gleich hinterher.",
            "Suche im Chat (#970). Die Lupe oben im Chat durchsucht Kanäle und private Chats auf deinem Gerät, im Kanal auf Wunsch auch den Verlauf des Verlaufs-Bots. Gelöschte Nachrichten tauchen über den Verlauf nie wieder auf.",
            "Mumble-Plugins von Dritten (Beta, #869) findest du unter Einstellungen → Plugins. Installiert wird nur aus einer Datei, die du selbst auswählst, und erst, wenn du zustimmst. Jedes Recht, etwa in deinem Namen handeln oder auf Audio zugreifen, hat einen eigenen Schalter und ist nach der Installation aus.",
            "Positional-Audio-Ansicht (Beta, #868). Auf einer Karte siehst du, wo die Leute, die du hörst, im Spiel um dich herum stehen. Mit zwei neuen Tastenkürzeln schaltest du Positional Audio um und öffnest die Ansicht.",
            "„Auch Ton anderer Programme entfernen“ (Beta, #900) hält Musik, Videos und Spiele aus deinen Lautsprechern aus deinem Mikrofon raus. Den Schalter findest du unter Einstellungen → Sprache, direkt unter der Echounterdrückung.",
            "Läuft auf deinem Server ein veralteter Mumbot oder mumpeer, erfährst du das als Admin jetzt (#962). Es gibt einen ruhigen Hinweis mit Link zu den Release Notes, und die Serverinfo hat die neue Zeile „Mumbot-Version“.",
            "Auf Mumble-1.6-Servern legst du im Bann-Dialog fest, was ein Bann trifft. Zertifikat und IP-Adresse, nur die IP-Adresse oder nur das Zertifikat (#963).",
            "Menüeinträge vom Server (#867). Was Server-Skripte in die Menüs für Personen, Kanäle und den Server eintragen, steht jetzt unter „Server-Aktionen“. Nachrichten, die vom Server selbst kommen, erscheinen im Chat als „Server“.",
            "Mumcord lässt sich aus Skripten fernsteuern (#865), mit mumcord rpc mute, starttalking und den anderen Befehlen des offiziellen Clients, dazu show, hide und status. Unter Linux und FreeBSD geht das auch über D-Bus, praktisch etwa für Push-to-Talk unter Wayland. Das Ganze funktioniert nur lokal und nur, wenn du es erlaubst.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Auf Intel- und AMD-Prozessoren braucht Mumcord jetzt SSE4.2. Das haben Intel Core i ab 2008 und AMD ab Bulldozer (2011). Intel Core 2, AMD Phenom II und Athlon II werden nicht mehr unterstützt.",
            "Spiel-Plugins laufen jetzt in einem eigenen Prozess, ein kaputtes Plugin reißt Mumcord also nicht mehr mit (#869). Plugins, die du eingeschaltet hattest, laufen ohne Nachfrage weiter.",
            "Linux: Das Ersatz-Symbol im Tray kommt ohne die veraltete AppIndicator-Bibliothek aus (#822).",
            "Plugin-SDK 0.11 mit Bovnar 2.2. Bestehende Plugins musst du nicht anfassen.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Windows: Mumcord stürzt nicht mehr ein paar Sekunden nach dem Start einer Bildschirmfreigabe ab (#931). Danke an @Opllat fürs Melden und an @timothysu für die Korrektur.",
            "Geht die Uhr der anderen Person falsch, zeigt der Verlauf Nachrichten nicht mehr doppelt.",
            "Ruft jemand von außen in einen Kanal, dem du zuhörst, hörst du das jetzt auch.",
            "Einen Ordner gleich nach dem Start zu teilen, klappt jetzt.",
            "Bei Banns nur auf ein Zertifikat zeigt die Bannliste keine erfundene IP-Adresse mehr an (#963).",
          ],
        },
      ],
    },
    {
      version: "0.10.1",
      teaser: "Klingonisch als Sprache der Oberfläche und eine verständliche Meldung, wenn ein Mumble-1.6-Server gerade niemanden reinlässt.",
      summary: "0.10.1 ist ein kleines Update. Mumcord spricht jetzt Klingonisch, für alle, die das wollen, und versteht die erste Neuerung von Mumble-1.6-Servern.",
      groups: [
        {
          title: "Neu",
          items: [
            "Klingonisch (tlhIngan Hol, in lateinischer Umschrift) gibt's jetzt als Sprache der Oberfläche, im Sprachwähler und im Tray-Menü (#947). Mumcord nimmt es nur, wenn du es unter Einstellungen → Allgemein auswählst, nie automatisch über die Systemsprache. Ist eher zum Spaß gedacht, Korrekturen von Leuten, die Klingonisch sprechen, nehmen wir gern.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Lässt ein Mumble-1.6-Server gerade keine neuen Verbindungen zu, etwa weil seine Datenbank nur lesbar ist, sagt Mumcord dir das jetzt klar, statt dich mit einer allgemeinen Absage abzuspeisen (#955).",
          ],
        },
      ],
    },
    {
      version: "0.10.0",
      teaser: "Signiertes Paket-Repository für Linux und FreeBSD, „Immer an“ als Sprachmodus, Zugangstokens, zurück zum vorherigen Kanal, Chinesisch und flüssigeres Bildschirm teilen.",
      summary: "Mit 0.10.0 landet Mumcord in deiner Paketverwaltung. Unter Linux und FreeBSD kommt jedes neue Release über ein signiertes Repository, zusammen mit dem normalen Systemupdate. Dazu gibt's ein paar Dinge, die der offizielle Client schon lange kann, nämlich „Immer an“ als Sprachmodus, Zugangstokens pro Server und den Weg zurück in den vorherigen Kanal. Außerdem spricht Mumcord jetzt vereinfachtes Chinesisch, Bildschirm teilen frisst deutlich weniger CPU, und Server mit SRV-Eintrag erreichst du über ihre Domain.",
      groups: [
        {
          title: "Neu",
          items: [
            "Paket-Repository für Linux und FreeBSD (#620). Unter Debian, Ubuntu und Mint (APT), Fedora (DNF), openSUSE (zypper), Arch (pacman) und FreeBSD 15.x (pkg) richtest du es einmal ein und bekommst danach jedes stabile Release mit dem normalen Systemupdate. Pakete und Metadaten sind mit einem eigenen Mumcord-Schlüssel signiert, ein verändertes Paket wird abgelehnt.",
            "Das Installskript fragt jetzt, wie du Mumcord haben willst. Aus dem Paket-Repository (der Standard, wo das System es kann), als heruntergeladenes Paket oder als AppImage. Mit --method repo|package|appimage entscheidest du das ohne Nachfrage, und --uninstall räumt auch die Einrichtung des Repositorys wieder weg.",
            "Hast du Mumcord aus dem Paket-Repository, zeigt dir der Update-Dialog den passenden Befehl für deine Paketverwaltung, statt dich auf die Release-Seite zu schicken.",
            "Zurück zum vorherigen Kanal (#871), per Tastenkürzel oder über den neuen Eintrag im Servermenü. Egal, ob du selbst gewechselt bist oder verschoben wurdest. Gibt's den vorherigen Kanal nicht mehr oder darfst du nicht rein, sagt dir ein Hinweis Bescheid.",
            "„Immer an“ ist der dritte Sprachmodus neben Sprachaktivierung und Push-to-Talk (#862), so wie „Kontinuierlich“ in Mumble. Stumm- und Taubschalten beenden das Senden weiterhin. Beim Import aus Mumble wird dieser Modus jetzt mit übernommen.",
            "Zugangstokens pro Server (#870). Im Dialog zum Bearbeiten eines Servers trägst du die Tokens ein, die du von einem Serverbetreiber bekommst, etwa für eine Moderatorenrolle oder einen privaten Kanal. Sie liegen im sicheren Speicher deines Systems, gehen bei jeder Verbindung mit raus und werden danach nur noch maskiert angezeigt.",
            "Lokale Stummschaltungen beim Start vergessen (#872). Schaltest du das ein, hebt Mumcord bei jedem Start alle lokalen Stummschaltungen auf, auf allen Servern. Lautstärken, Blockierte und Freunde bleiben erhalten. Standardmäßig ist es aus.",
            "Wird jemand gekickt oder gebannt, steht im Aktivitätsprotokoll und in den Hinweisen jetzt, wer das war, und nicht nur „getrennt“.",
            "Vereinfachtes Chinesisch (简体中文) gibt's jetzt als Sprache der Oberfläche, im Sprachwähler und im Tray-Menü. Ist dein System auf Chinesisch (China, Singapur oder vereinfachte Schrift) eingestellt, wählt Mumcord es von selbst. Danke an zenggetothere für die Übersetzung (#933).",
            "„An dein Handy senden …“ unter Konto & Identität ist für die kommende Android-App gedacht. Mumcord zeigt die Identitäten, die du auswählst, und auf Wunsch deine Serverliste als QR-Codes an, mit einem 8-stelligen Code, der 2 Minuten gilt. Dabei geht nichts übers Netz, und gespeicherte Passwörter oder Kanal-Tokens sind nie dabei.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Bildschirm teilen hält jetzt auch auf langsameren Rechnern die Bildrate. Das Bild wird in einem Rutsch ins Format des Encoders gebracht, ohne Umweg über eine Kopie in voller Größe. Ein 6144×3456-Desktop in 1080p braucht so etwa 8 statt 19 ms pro Bild, und das Bild bleibt Byte für Byte dasselbe.",
            "Wayland: Einen großen Bildschirm zu teilen kostet viel weniger CPU, weil nicht mehr jedes Bild vom Compositor komplett kopiert wird.",
            "FreeBSD: Bildschirm teilen schafft etwa 19 % mehr Bilder pro Sekunde, und die Suche nach Spielen für Plugins kommt mit rund 77 % weniger Abfragen aus.",
            "Die Hintergrundeffekte der Kamera (Weichzeichnen und Hintergrundbilder) stammen jetzt aus der Open-Source-Bibliothek bgmatte, die das Mumcord-Team in einem eigenen Repository pflegt (#454). Für dich sieht alles aus wie vorher und verhält sich auch so.",
            "Ein Muttersprachler hat die italienische Übersetzung durchgesehen (#291). Die letzten englischen Texte sind übersetzt, und die Begriffe passen jetzt zusammen.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Server, die ihre Adresse als DNS-SRV-Eintrag veröffentlichen, erreichst du jetzt allein über die Domain, wie im offiziellen Client (#859). Ohne Eintrag verbindet sich Mumcord wie gehabt auf Port 64738.",
            "Scrollleisten liegen nicht mehr über Menüs, Popovers und Dialogen (#875). Jede Liste hat jetzt eine schmale Scrollleiste in den Farben des Themes, neben dem Inhalt statt darüber.",
            "Windows: Bildschirm teilen lässt Mumcord nicht mehr nach ein paar Sekunden abstürzen (STATUS_HEAP_CORRUPTION, #931). Zwei wahrscheinliche Ursachen sind behoben.",
            "FreeBSD: Wer einem geteilten Bildschirm zuschaut, fliegt nicht mehr wegen Speichermangels raus. Mumcord dekodiert geteilte Bildschirme und Kameras dort jetzt selbst, mit einem festen Speicherbudget.",
            "Raspberry Pi 4: Unter Raspberry Pi OS mit WebKitGTK 2.54 besteht das Fenster nicht mehr aus verzerrten Streifen.",
            "FreeBSD: Das Paket hängt jetzt von der Tray-Bibliothek libayatana-appindicator ab. Fehlte die, hat sich Mumcord direkt nach dem Start wieder beendet.",
            "Tippst du beim Import einer Identitätsdatei das falsche Passwort ein, sagt Mumcord dir das jetzt auch so.",
            "Der MUMCORD-Schriftzug oben im Installskript steht wieder gerade.",
          ],
        },
        {
          title: "Sicherheit",
          items: [
            "Die Rauschunterdrückung (RNNoise) lehnt ein beschädigtes oder manipuliertes Rauschmodell schon beim Laden ab und stürzt nicht erst später mitten im Gespräch ab.",
            "Die Plugin-Laufzeit Wasmtime ist auf 50.0.2 aktualisiert. Damit sind acht Sicherheitsmeldungen (RUSTSEC-2026-0566 bis 0573) behoben, die ein Plugin hätte auslösen können. Sandbox und Plugin-Schnittstelle bleiben, wie sie sind.",
            "Gepatchte Versionen von url (RUSTSEC-2026-0592) und cookie (RUSTSEC-2026-0594). Mumcord war praktisch nicht betroffen.",
          ],
        },
      ],
    },
    {
      version: "0.9.0",
      teaser: "Kamera und Bildschirm im neuen Medienformat mit eigenem Weg je Zuschauer, direkt oder übers Relay, Berichte bei Hängern unter Linux, FreeBSD im Installskript und viele Korrekturen.",
      summary: "Mit 0.9.0 laufen Kamera und Bildschirm teilen über ein neues Medienformat. Jeder Zuschauer bekommt seinen eigenen Weg, direkt oder übers Relay, und im Kameraraum siehst du, welchen. Unter Linux hinterlassen Hänger und Abbrüche jetzt einen Bericht, das Installskript kann FreeBSD, und Flüstern erreicht nur noch genau die Leute, die du ausgesucht hast. Dazu kommen viele Korrekturen für Windows und Linux.",
      groups: [
        {
          title: "Neu",
          items: [
            "Kamera und Bildschirm im neuen Medienformat (#492, #814). Bild und Ton von Kamera und Bildschirmfreigabe laufen jetzt in einem neuen Medienstrom, direkt zwischen euch oder übers Relay. Die Beschreibung des Stroms ist auf dem Relay verschlüsselt. Ältere Mumcord-Versionen bekommen weiter das alte Format, und wo das nicht reicht, sagt dir ein Hinweis, dass ein neueres Mumcord nötig ist.",
            "Direkt oder übers Relay, für jeden Zuschauer einzeln. Den Weg für deine Kamera wählst du pro Sitzung, und der Kameraraum zeigt bei jedem Zuschauer, ob das Bild direkt oder übers Relay ankommt. Sieht jemand deine Kamera nicht, erklärt Mumcord dir den Grund, auch per Tastatur und Screenreader.",
            "Der Paket-Inspektor versteht den neuen Medienstrom und zeigt Format, Beschreibung, Kanäle und Frames.",
            "Berichte bei Hängern (Linux). Reagiert das Fenster etwa 8 Sekunden lang nicht, speichert Mumcord einen Bericht der Art „Hänger“ mit den Stacks aller Threads. Die App läuft dabei weiter, und hochgeladen wird der Bericht nur, wenn du das willst.",
            "Berichte bei Zeitüberschreitung (Linux). Läuft ein Audio-Thread über sein Echtzeit-Budget hinaus, zeigt dir ein Bericht unter Einstellungen → Absturzberichte, womit er beschäftigt war. Abgestürzt ist dabei nichts, die App läuft weiter.",
            "„Beendet durch“ (Linux). Wurde Mumcord beendet, ohne sauber herunterzufahren, nennt der Bericht, was das System dazu festgehalten hat, zum Beispiel den Out-of-Memory-Killer oder ein SIGKILL von außen.",
            "Das Installskript kann jetzt FreeBSD (#781). Auf FreeBSD 15.x (amd64) lädt es das Paket herunter, prüft es per SHA256 und installiert es mit pkg add. Führst du es nochmal aus, aktualisiert es Mumcord, und --uninstall wirft es wieder runter.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Lange Unterhaltungen scrollen flüssiger, und die Mitgliederlisten sortieren sich nicht mehr bei jeder Sprechanzeige neu.",
            "Bilder und Medien werden schneller dekodiert, und die Ersatz-Umrechnung für Bildschirm und Kamera braucht weniger Speicher.",
            "Die Video-Encoder und -Decoder für Bildschirm und Kamera kommen jetzt aus der offenen Bibliothek hwcodec, die das Mumcord-Team in einem eigenen Repository pflegt (#449). Beim Teilen merkst du davon nichts.",
            "Das Mumble-Protokoll steckt jetzt in der offenen Bibliothek mumble-client-protocol (#455). Server sehen Mumcord weiterhin als „Mumcord“ mit seiner Version.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Windows: Eingebettete Player von YouTube, Twitch, Spotify und SoundCloud und die Watch Party waren seit 0.8.0 schwarz. Jetzt spielen sie wieder.",
            "Windows: Kam von einer Kamera kein Bild, hing Mumcord beim Verlassen der Kamera-Einstellungen, beim Kamerawechsel oder beim Schließen („Keine Rückmeldung“). Jetzt gibt das Stoppen nach zwei Sekunden auf.",
            "Linux: Antwortet PipeWire nicht, friert Mumcord beim Auflegen nicht mehr dauerhaft ein.",
            "Linux: Ist der Rechner stark ausgelastet, verschwindet Mumcord nicht mehr ohne Absturzdialog (#844). Echtzeit-Priorität haben jetzt nur noch die Audio-Threads.",
            "Linux: Ein Sprach-Thread, der kurz viel zu tun hat, verliert seine Echtzeit-Priorität nicht mehr. Mumcord stellt während eines Gesprächs den vorgesehenen Spielraum von 100 ms wieder her.",
            "Linux: Der Hinweis „libayatana-appindicator is deprecated“ taucht nicht mehr bei jedem Start im Terminal und im Log auf (#822).",
            "AppImage: Fehlt die H.264-Wiedergabe, schlägt der Player ein Update oder das Paket deiner Distribution vor. Bisher empfahl er gst-libav, und damit kann die AppImage nichts anfangen (#567).",
            "Trennt ein Server direkt nach der Anmeldung, etwa weil dein Zertifikat gesperrt ist, verbindet sich Mumcord nicht mehr endlos neu. Nach 10 kurzen Verbindungen ist Schluss, und Mumcord sagt dir, was los war.",
            "Bricht die Verbindung ab, endet auch ein laufendes Flüstern, und eine gedrückt gehaltene Push-to-Talk-Taste gilt als losgelassen.",
            "Paket-Inspektor: Enthält ein Name einen Backslash, zerreißt der Markdown-Export die Tabellenzeile nicht mehr (#771).",
          ],
        },
        {
          title: "Sicherheit",
          items: [
            "Flüstern geht nur noch an die Leute, die du ausgewählt hast. Bisher wurde das Ziel jedes Mal neu über den Namen gesucht, und jemand mit demselben Namen hätte mithören können. Jetzt hängt ein Flüstern fest an genau diesen Personen. Wer später dazukommt, hört nichts, egal wie er heißt.",
            "Chat-HTML und Plugin-SVGs laufen über eine abgesicherte Version von ammonia (RUSTSEC-2026-0533, #819).",
            "Neue Identitätsschlüssel entstehen mit der korrigierten Bibliothek rsa 0.10 (#131). Bestehende Identitäten und Zertifikate bleiben, wie sie sind.",
          ],
        },
      ],
    },
    {
      version: "0.8.0",
      teaser: "Admin-Befehle im Chat, registrierte Nutzer, Kanäle per Ziehen verschieben, ein neuer Texteditor und Aaron, der dir Mumcord zeigt.",
      summary: "Mit 0.8.0 ist der Admin-Teil komplett. Admin-Befehle tippst du direkt in den Chat, registrierte Nutzer verwaltest du in einem eigenen Reiter, Kanäle verschiebst du per Ziehen, und die Server-Infos haben einen Admin-Bereich. Außerdem gibt's Benachrichtigungen pro Art, #Kanal-Erwähnungen und einen neuen Editor für Kommentare und Beschreibungen. Aaron begleitet dich beim ersten Start, und für Macs mit Apple Silicon und Intel gibt's jetzt eigene Downloads.",
      groups: [
        {
          title: "Neu",
          items: [
            "Admin-Befehle im Chat (#378). Tippst du „/“ ins Eingabefeld, siehst du die Admin-Befehle, die dir der Server erlaubt, über den Plugin-Befehlen und als „Eingebaut“ markiert. Das sind /kick, /ban, /mute, /unmute, /deaf, /undeaf, /priority, /register, /move, /moveall und /unban. Namen und Kanäle ergänzt Mumcord beim Tippen. Kick, Bann, Entbannen und „Alle verschieben“ fragen trotzdem noch mal nach, und nach jedem Befehl kommt eine kurze Ergebniszeile, die nur du siehst. Der Befehlstext selbst wird nie gesendet.",
            "Registrierte Nutzer (#256). Über „Registrierte Nutzer“ im Server-Menü öffnest du einen Reiter neben der Bannliste mit allen Konten des Servers, samt Konto-ID, wann zuletzt gesehen und letztem Kanal. Du kannst suchen, nach „Online“ oder „Seit 90+ Tagen inaktiv“ filtern, umbenennen, abmelden und Leute registrieren, die gerade online sind. Gespeichert wird alles auf einmal, und übernimmt der Server eine Änderung nicht, sagt Mumcord dir das klar. Du brauchst dafür das Recht „Registrieren“.",
            "Admin-Bereich in den Server-Infos (#258). Hast du Admin-Rechte, erklären dir die Server-Infos deine Rechte in normalen Worten und zeigen die Grenzen des Servers und die Willkommensnachricht. Dazu kommt der Server-Hinweis (die Beschreibung des Hauptkanals), den du dort auch gleich bearbeiten kannst, und ein Link zur Server-Verwaltung.",
            "Kanäle ziehen (#676). Zieh einen Kanal auf einen anderen, dann wandert er mit allen Unterkanälen und Leuten dorthin. Ziehst du ihn zwischen zwei Kanäle, änderst du die Reihenfolge. Bekommt er einen neuen Elternkanal, fragt Mumcord vorher und zeigt dir den Pfad davor und danach. Lehnt der Server ab, erklärt ein Hinweis den Grund, und der Baum bleibt, wie er war.",
            "Neuer Texteditor für deinen Profilkommentar und Kanalbeschreibungen (#666). Er kann fett, kursiv, unterstrichen, durchgestrichen, Textfarbe, Links, Bilder und Listen und hat eine Quelltext-Ansicht. Bilder werden so weit verkleinert, bis alles ins Limit des Servers passt, und unter dem Text siehst du, wie viel Platz noch übrig ist. Andere Mumble-Clients zeigen dieselbe Formatierung.",
            "#Kanal-Erwähnungen. Tippst du „#“ ins Eingabefeld, schlägt Mumcord die Kanäle des Servers vor. Ein #Kanal in einer Nachricht wird zum Link, über den du „Kanal betreten“, „In der Kanalliste zeigen“ oder „Namen kopieren“ wählen kannst.",
            "Benachrichtigungen pro Art (#660). Für neue Nachrichten und jede Art von Aktivität stellst du einzeln ein, ob sie Aus, In der App, System oder Beides sein sollen. Das geht in den Einstellungen und in einem neuen Schritt der Einrichtung.",
            "Aaron ist ein Axolotl in Mumcords Farben. Nach der Einrichtung zeigt er neuen Leuten in einer kurzen Tour das Hauptfenster (#637), Tipp für Tipp, mit Zurück, Weiter und Überspringen. In der Einrichtung sitzt er neben dem Feld jedes Schritts. Unter Einstellungen → Über → Tipps kannst du die Tour jederzeit noch mal starten.",
            "Weniger Schreibzugriffe auf die Festplatte. Unter Diagnose kannst du das Log auf der Festplatte abschalten, und die neue Karte „Schreibzugriffe reduzieren“ fasst sichere Speicherungen, Linkvorschauen und den Plugin-Cache zusammen. Log und Chatverlauf schreibt Mumcord jetzt gesammelt statt bei jeder einzelnen Zeile.",
            "Bildschirmübertragung: Die Live-Leiste nennt jetzt das geteilte Fenster, etwa „Fenster · VS Code“ (#558), unter Windows und macOS 15.2 und neuer. Der Titel bleibt auf deinem Gerät.",
            "„Läuft gerade“ auf macOS (#658). Mumcord holt sich den Titel von derselben Stelle wie das Kontrollzentrum, also aus Musik, Spotify, Browsern und anderen Playern, und muss dafür nicht nach Rechten fragen.",
            "Homebrew (#662). Auf macOS mit brew install --cask mumcord/tap/mumcord, auf Linux mit brew install mumcord/tap/mumcord.",
            "Release-Kandidaten (#686). Kommende Versionen kannst du vorab als Vorabversion ausprobieren. Updater, Homebrew und AUR bieten weiterhin nur fertige Versionen an.",
            "Plugin-Rechte auf einmal erlauben (#708). Beim Installieren schaltet „Alle erlauben“ alle optionalen Rechte mit einem Klick ein. Sind riskante dabei, fragt Mumcord vorher nach und sagt dir, welche.",
            "Update-Kanal (#741). Unter Einstellungen → Updates wählst du Stabil (nur fertige Versionen, der Standard) oder Release-Kandidaten (frühe Builds der nächsten Version). Release-Kandidaten haben ein eigenes Abzeichen, und der Updater bietet sie nur noch an, wenn du diesen Kanal gewählt hast.",
            "Plugin-Links im Chat (#755). Ein mumcord://plugins/…-Link zu einem offiziellen Plugin wird zu einer Karte mit Symbol, Name und Kurzbeschreibung. Darauf gibt's Knöpfe zum Installieren, zum Öffnen und für die Details.",
            "FreeBSD 15 (amd64) ist jetzt eine Desktop-Plattform. Es gibt ein .pkg, das du mit pkg add installierst und mit pkg upgrade aktualisierst. Mit dabei sind Sprache, Chat, Dateien, Watch-Party, Plugins, Push-to-Talk, Positionsaudio und Bildschirmübertragung unter X11.",
            "Jedes Release bringt seine signierte Build-Herkunft (mumcord-<version>.intoto.jsonl) mit. Damit kannst du die Downloads auch offline mit gh attestation verify prüfen.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Für macOS gibt's jetzt zwei Downloads statt einer Universal-App (#663), „macOS (Apple Silicon)“ und „macOS (Intel)“. Beide sind nativ gebaut, signiert und notarisiert. Download und App sind ungefähr halb so groß, und eine schon installierte Universal-App aktualisiert sich auf den Build, der zu ihrem Mac passt.",
            "Linux: H.264-Videos (Twitch, .mp4-Links) und AAC-Ton laufen auf jeder Distribution ohne Zusatzpakete (#678). AppImage, .deb und .rpm haben ihre eigenen Decoder dabei, und Fedora braucht kein RPM Fusion mehr.",
            "Aktivitätsverlauf nur, wenn du willst (#661). Nach einem Neustart ist der Verlauf nur noch da, wenn du „Aktivitätsverlauf nach Neustart behalten“ einschaltest. Standardmäßig ist das aus, und beim Ausschalten wird gelöscht, was gespeichert war.",
            "Dateien teilen (#673). Die Dateidaten reisen jetzt als Bovnar-Dokumente. Mit Mumcord 0.7.x klappt Senden und Empfangen weiter wie gehabt.",
            "Mumcord erkennt andere Mumcord-Nutzer auch dann, wenn ihr erstes Hallo verloren gegangen ist, und fragt bis zu dreimal nach. Mumble-Clients bekommen davon nichts mit.",
            "Fehlermeldungen als Benachrichtigung haben jetzt einen eigenen Ton.",
            "Sicherheit: Die Willkommensnachricht des Servers wird in der Oberfläche noch ein zweites Mal bereinigt, und die Content-Security-Policy der App ist strenger.",
            "Die Übersetzungen in allen 23 Sprachen sind überarbeitet (#687). Sie klingen natürlicher, duzen überall locker und nehmen in jeder Sprache ein Wort pro Begriff.",
            "Kanal-Rechte sind leichter zu lesen (#711). Am Reiter siehst du sofort, welche Ansicht offen ist („Wer darf was“, „Regeln“ oder „Gruppen“) und wie viele Regeln und Gruppen es gibt. Gruppen fangen mit einem gut sichtbaren Knopf „Neue Gruppe“ an.",
            "Die Mitgliederspalte öffnet jetzt mit dem Reiter „Aktivität“ (#709). Wechselst du zu „Mitglieder“, bleibt das so, bis du dich trennst.",
            "„Bots auf diesem Server“ zeigt bei jedem Bot den Kanal an, auch bei Bots, die nie etwas sagen.",
            "Blockierte Leute lösen keine Benachrichtigungen für Beitritt, Austritt und Wechsel mehr aus, alle anderen höchstens eine alle 30 Sekunden.",
            "Hält dein Rechner mit der KI-Rauschunterdrückung nicht mit, wird deine Stimme nicht mehr zu Rauschen (#753). Braucht sie zu lange, schaltet Mumcord von selbst aufs Standard-Modell um.",
            "Sicherheit: „Testen“ im Serverdialog schickt kein Passwort mehr an einen Server mit fremdem Zertifikat. Ein präpariertes Sprachpaket oder eine Kanalliste mit Schleifen lassen Mumcord nicht mehr abstürzen, und Bilder über 8K werden abgelehnt. Speichern und Anhängen klappt nur noch mit Dateien und Ordnern, die du selbst ausgewählt hast. Und auf Hallo-Anfragen derselben Person antwortet Mumcord höchstens alle 30 Sekunden.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Windows: Absturzberichte nennen den Absturz jetzt öfter, auch nach Stapelüberlauf, Heap-Beschädigung oder abort() und wenn eine Bibliothek Mumcords Absturzbehandlung ersetzt hat (#699).",
            "Windows: Virtuelle Kameras wie die OBS Virtual Camera tauchen in der Kameraliste auf und funktionieren wie echte, Hintergrundeffekte inklusive (#631).",
            "Linux: Kameras über das Kamera-Portal brechen nicht mehr mit „Die Kamera sendet unlesbare Bilder“ ab.",
            "Plugin-Bühnen schicken wieder Nachrichten bis 64 KiB an ihr Plugin (#692).",
            "Der Aktivitätsverlauf bietet dir nicht mehr „Ansehen“ für deine eigene Übertragung oder „Beitreten“ für deine eigene Watch-Party an (#664).",
            "Screenreader sagen jetzt an, wie viele Vorschläge es für @-Erwähnungen und /-Befehle gibt, statt eine kaputte Liste vorzulesen.",
            "Die Symbole in der Rechteliste eines Plugins sind jetzt gezeichnet und sehen überall gleich aus. Neben einem langen Namen schrumpft ein Plugin-Abzeichen nicht mehr.",
            "macOS: Plugin-Inhalte in Dialogen und Panels sitzen wieder genau im Rahmen, und nach einem eingefrorenen Plugin startet das Fenster wieder neu.",
            "Kopieren geht wieder im Paket-Inspektor und beim Absturzbericht auch dann, wenn Windows die Zwischenablage verweigert.",
            "Bilder im Profilkommentar, in Kanalbeschreibungen und im Server-Hinweis werden wieder gespeichert und brechen nicht mehr mit „Zu groß für den Server“ ab (#712).",
            "Beim Beenden oder Neustarten von Mumcord werden Plugins sauber gestoppt, damit nichts verloren geht, zum Beispiel die letzten Striche auf dem Whiteboard (#704).",
            "Eine Fehlermeldung über dem Eingabefeld wie „Es können nur Bilder gesendet werden.“ verschwindet nach ein paar Sekunden von allein (#707).",
            "Linux: Kameras über das Kamera-Portal bekommen jetzt das Format und die Größe, die Mumcord wählt, und nicht mehr oft nur 640×480.",
            "Admin-Befehle wie /mute Bob Smith treffen genau die Person mit diesem Namen und nicht „Bob“. Tippst du einen Namen nur halb, geht die Auswahl auf.",
            "Rechte → „Wer darf was“: Die geprüfte Person wählst du mit einem kleinen „×“ wieder ab, und die Prüfung endet, sobald sie den Server verlässt (#710).",
            "Linux: Auch beim Abmelden, Herunterfahren, kill oder Strg+C werden Plugins sauber gestoppt (#748).",
            "macOS: Plugin-Dialoge, Panels und Bühnen gehen nicht mehr nach fünf Sekunden zu. Tray-Symbol und Benachrichtigungen holen das Fenster zurück, auch wenn ein Plugin offen ist (#705). Und Plugin-Inhalte bleiben genau im Rahmen, wenn sich die Fensterhöhe ändert (#706).",
          ],
        },
      ],
    },
    {
      version: "0.7.2",
      teaser: "Admin im Rechtsklick-Menü mit Kanäle verwalten, Rechten und Passwörtern, Leute verschieben, stumm und taub schalten, dazu eine neue Nachrichtenleiste.",
      summary: "Mumcord bekommt die ersten Admin-Werkzeuge. Du kannst Kanäle verwalten, Rechte ansehen und bearbeiten, Kanal-Passwörter setzen, Leute verschieben und moderieren, und zwar nur da, wo der Server es dir erlaubt. Außerdem gibt's Benachrichtigungen für Aktivität, eine neue Nachrichtenleiste und verständlichere Meldungen, wenn etwas abgelehnt wird.",
      groups: [
        {
          title: "Neu",
          items: [
            "Leute verschieben findest du unter Admin ▸ im Personen- und Kanalmenü. Mit „In meinen Kanal verschieben“ holst du jemanden zu dir, „Verschieben nach“ hat eine filterbare Kanalliste mit Nutzerlimit, und „Alle verschieben nach“ nimmt einen ganzen Kanal mit. Per Strg-Klick (oder Strg+Leertaste) und Umschalt-Klick wählst du mehrere Leute aus und ziehst sie zusammen rüber. Hinterher steht da, wie viele angekommen sind („28 von 30 Leuten nach Raid verschoben. Die übrigen wurden abgelehnt.“).",
            "Moderation im Personenmenü unter „Admin ▸“. Für alle stumm schalten, für alle taub schalten, Vorrang beim Sprechen (ein Stern neben dem Namen) und Stummschaltung aufheben wirken sofort. Bevor Kommentar oder Profilbild zurückgesetzt werden, fragt Mumcord nach. Jede Aktion siehst du nur, wenn der Server dir das Recht dazu gibt.",
            "Kanal-Passwort. Im Reiter „Passwort“ des Kanalfensters setzt oder löschst du das Passwort zum Betreten, genau wie im offiziellen Mumble-Client.",
            "Kanal-Rechte. Im Reiter „Rechte“ siehst du, wer im Kanal was darf (✓, ✗ oder ? pro Gruppe und Person). Admins bearbeiten dort Regeln und Gruppen, und ein „Warum?“-Fenster erklärt jede Antwort. Bevor du dich selbst aussperrst, warnt Mumcord dich. Vor Änderungen an den Regeln des ganzen Servers fragt es nach, und es überschreibt nie, was jemand anderes geändert hat.",
            "Kanäle verwalten. Im Kanalmenü unter „Admin ▸“ legst du einen Unterkanal oder temporären Kanal an und bearbeitest einen Kanal (Name, Beschreibung, Eltern, Position, Nutzerlimit) samt seinen Verknüpfungen. Du kannst ihn mit deinem Kanal verknüpfen oder löschen, wobei Mumcord vorher nachfragt und die betroffenen Unterkanäle und Leute nennt. F2 bearbeitet den gewählten Kanal, Entf löscht ihn.",
            "Menüs haben jetzt Untermenüs. Admin-Aktionen im Server-Menü ⋯ stehen unter „Admin ▸“ (vorerst „Bannliste“), aber nur, wenn du ein Recht dafür hast. Rote Aktionen kommen zuletzt, hinter einem Trenner. Mit → öffnest du ein Untermenü, mit ← oder Esc geht's zurück.",
            "Wechselt das Relay eines Servers, sagt Mumcord dir das in der Benachrichtigungszentrale und per Benachrichtigung, mit „Neuem Relay vertrauen“ und „Details“. In den Details siehst du alten und neuen Fingerabdruck nebeneinander.",
            "Aktivitätsverlauf. Jede Art von Ereignis hat ein Symbol, und der Verlauf bleibt auf diesem Gerät, auch über einen Neustart hinweg. Unter Einstellungen → Privatsphäre löschst du ihn für alle Server.",
            "Aktivitäts-Benachrichtigungen. Startet jemand eine Bildschirmübertragung, eine Watch-Party oder eine Plugin-Aktivität, meldet Mumcord das wie eine Nachricht. Unter Einstellungen → Chat & Benachrichtigungen schaltest du jede Art einzeln. Beitritte, Austritte und Wechsel sind standardmäßig aus.",
            "Windows: Mumcord hält native Abstürze fest (Ausnahmecode, Modul und Stack), damit man sie im Absturzbericht auswerten kann.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Menüeinträge hören in keiner Sprache mehr mit „…“ auf.",
            "Lehnt der Server etwas ab, sagt Mumcord dir klar, was und wo („Du darfst in Raid keine Leute verschieben.“). Ändert ein Admin deine Rechte, während du verbunden bist, gelten sie sofort, ohne dass du neu verbinden musst.",
            "Lehnt das Relay Kamera, Bildschirmübertragung oder Dateien ab, nennt Mumcord den Grund. Etwa, dass du nicht registriert bist, nicht in einer erlaubten Gruppe, nicht im selben Kanal, oder dass du neu verbinden musst. Dazu gibt's einen Ausweg wie „So registrierst du dich“ oder „Neu verbinden“. Auf einem Relay nur für Registrierte sehen Gäste schon vorher, warum Kamera und Büroklammer nicht gehen.",
            "Radiobuttons und Kontrollkästchen haben überall Mumcords eigenes Design, mit gut sichtbarem Fokusring und Unterstützung für hohen Kontrast. Auswahlkarten wie „Private Nachrichten von“ leuchten als ganze Karte auf.",
            "Einrichtung, „Wie möchtest du sprechen?“. Es gibt jetzt zwei klare Karten mit kurzer Erklärung. Die Empfindlichkeit sitzt unter der Sprachaktivierung, die Push-to-Talk-Taste direkt in ihrer Karte, und „Weiter“ wartet, bis eine Taste gesetzt ist.",
            "Peer-to-Peer: „Direkt + Relay (immer Relay, verbirgt meine IP)“ ist jetzt der empfohlene Modus und der Standard bei neuen Installationen. Hast du schon einen Modus gewählt, bleibt der.",
            "Den Hinweis „Dieser Server hat kein Relay, daher gibt es kein Dateiteilen“ kannst du pro Server wegklicken. Er kommt wieder, wenn der Server ein Relay bekommt und es dann wieder verliert.",
            "„Bots auf diesem Server“ ist am Anfang eingeklappt, und Mumcord merkt sich, ob du es aufgemacht hast.",
            "Plugin-Leiste: Plugin-Symbole haben keinen Rahmen mehr, das eigene Bild oder die Farbkachel füllt das ganze Symbol.",
            "Neue Nachrichtenleiste. Der Text fängt am linken Rand in einer Zeile an, wächst bis etwa sechs Zeilen und scrollt dann. Die Symbole für Apps, Datei, Bild und GIF passen jetzt zusammen. Der Senden-Knopf ist erst gedämpft und wird zum Hauptknopf, sobald es etwas zu senden gibt. Die Formatierung sitzt in einer kleinen Leiste am oberen Rand, solange der Cursor im Feld ist. Darfst du in einem Kanal nicht schreiben, siehst du einen Hinweis statt eines leeren Felds.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Das Kanal-Suchfeld oben in der Seitenleiste steht jetzt bündig mit dem Kanalnamen im Chat-Kopf.",
            "Aktivitätsverlauf: Namen funktionieren wie im Chat (ein Klick öffnet Profil und Menü, ein Doppelklick eine private Nachricht), und Bots tauchen nicht mehr bei Beitritten, Austritten und Wechseln auf.",
            "Eingebettete Player für YouTube und Twitch: Vollbild und „Link kopieren“ funktionieren. Twitch läuft nur auf einer Website, und Mumcords Fenster ist auf macOS und Linux keine. Die Karte behält deshalb ihr Bild, erklärt das, und „Abspielen“ öffnet den Stream im Browser (#419).",
            "Einstellungen: Karten nebeneinander sind gleich hoch, und ein „?“ bleibt bei seiner langen Beschriftung.",
            "Einstellungen → Bildschirmübertragung → Hardwarebeschleunigung: Ein langer Status wie „Software, hält bis zu 1080p30“ bleibt rechtsbündig.",
            "Kamera- und Bildschirmdialoge: Die Auswahllisten sehen jetzt aus wie der Rest der App, so wie in den Einstellungen.",
            "Einstellungen → Plugins: Die Karten haben denselben Abstand wie auf den anderen Seiten, und jede hat ein Symbol.",
            "Die Reiter „Mitglieder“ und „Aktivität“ bleiben oben in der rechten Spalte stehen, wenn eine lange Liste scrollt.",
          ],
        },
      ],
    },
    {
      version: "0.7.1",
      teaser: "Absturzberichte, die du selbst ansiehst und nur auf Wunsch hochlädst, und Fixes für Kameras, die vorher kein Bild lieferten.",
      summary: "Ein kleines Update. Schließt sich Mumcord unerwartet, bleibt ein Bericht auf deinem Computer, und rausgeschickt wird er nur, wenn du das willst. Außerdem starten mehr Kameras, auch über das Kamera-Portal, und die Hintergrundbilder in der Vorschau sind sofort da.",
      groups: [
        {
          title: "Neu",
          items: [
            "Absturzberichte. Schließt sich Mumcord unerwartet, speichert es einen kurzen Bericht auf deinem Computer und sagt dir beim nächsten Start Bescheid. Drin steht, was schiefging, welche Funktionen gerade liefen, die Systemdaten und die letzten Logzeilen.",
            "Unter Einstellungen → Erweitert & Entwickler → Absturzberichte findest du die letzten 10. Du kannst sie kopieren, ansehen, exportieren oder löschen.",
            "Einen einzelnen Bericht kannst du ans Mumcord-Team schicken. Vorher siehst du genau, was gesendet wird, und kannst einen Kommentar dazuschreiben. Solange du nicht auf „Senden“ klickst, geht nichts raus.",
            "Unter Diagnose kopierst du die letzten 200 Logzeilen oder das ganze Log und kommst direkt zum Log-Ordner.",
            "Im Log stehen mehr Ursachen. Zum Beispiel, welche Kameramodi probiert wurden, ob die AppImage H.264 (Twitch) abspielen kann und wann die Hintergrundeffekte niemanden im Bild finden.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Manche Kameras bieten einen Modus an, in dem sie nie Bilder schicken (etwa eine Logitech StreamCam mit 720p und 30 fps). Die starten jetzt trotzdem, weil Mumcord eine niedrigere Bildrate oder ein kleineres Bild probiert, statt mit „Die Kamera sendet keine Bilder“ aufzugeben.",
            "Kameras über das Kamera-Portal des Desktops brechen nicht mehr mit „Die Kamera sendet unlesbare Bilder“ ab.",
            "Kameravorschau: Wählst du „Bild“, sind die eingebauten Hintergrundbilder sofort da und nicht bei jedem Öffnen erst mal kurz leer.",
          ],
        },
      ],
    },
    {
      version: "0.7.0",
      teaser: "Dateien teilen, deine Kamera, Bildschirmübertragung mit Ton und AV1 für bis zu 25 Zuschauer, Plugins im Medienbereich, Kick, Bann und Bannliste.",
      summary: "Ein großes Update. Du teilst Dateien bis 2 GB im Kanal, immer übers Relay, und zeigst deine Kamera, gern auch mit unscharfem Hintergrund. Deine Bildschirmübertragung bekommt Ton, AV1 und bis zu 25 Zuschauer, und wie viel Platz Bild und Chat bekommen, regelst du mit einem Griff. Plugins dürfen in den Medienbereich und haben klare Sicherheitsregeln. Und Admins können Leute vom Server werfen, bannen und die Bannliste pflegen.",
      groups: [
        {
          title: "Dateien teilen",
          items: [
            "Zieh Dateien und Ordner in den Chat oder häng sie über die Büroklammer an, bis 2 GB. Gibt es kein Relay oder erlaubt es keine Dateien, sagt dir die Büroklammer, woran es liegt.",
            "Dateien gehen immer über das Relay des Servers. Deine IP-Adresse sieht dabei niemand, und die Datei kommt nie am Mumble-Server vorbei.",
            "Vor jedem Download fragt Mumcord nach und zeigt dir den Ordner, in dem gespeichert wird. Danach prüft es, ob die Datei unverändert angekommen ist.",
            "Bei Programmen und Skripten gibt's vor dem Download und vor dem Öffnen noch eine zusätzliche Warnung.",
            "Bei deinen geteilten Dateien siehst du, wer sie geladen hat, und es gibt einen Knopf „Nicht mehr teilen“.",
            "Bilder, die du in einen Kanal ziehst, kannst du als Bilder schicken oder als Dateien teilen. Alle anderen Dateien werden direkt geteilt.",
            "Neu unter Einstellungen → Privatsphäre & Verbindungen. Dateien empfangen an oder aus, die maximale Größe zwischen 100 MB und 2 GB und der Ordner für empfangene Dateien.",
          ],
        },
        {
          title: "Bildschirmübertragung",
          items: [
            "Ton beim Teilen. Teilst du den ganzen Bildschirm, geht aller Ton außer Mumcord mit, bei einem Fenster nur der Ton dieser App. Das klappt unter Windows 10 (ab 2004), macOS 13 und Linux mit PipeWire.",
            "Vor dem Start wählst du Auflösung, Bildrate, scharfen Text oder flüssige Bewegung, Codec und Upload-Limit. Während der Übertragung änderst du das im Qualitätsmenü, ohne neu starten zu müssen.",
            "Den Encoder sucht Mumcord selbst aus, also AV1 auf der Grafikkarte, AV1 im Prozessor oder VP9. Die Leiste deiner Übertragung zeigt Qualität, Encoder und ob sie übers Relay läuft.",
            "Teilst du ein Fenster, fragt Mumcord „Welche App soll zu hören sein?“. Du kannst auch „Kein Ton“ wählen.",
            "Übers Relay lädst du nur einmal hoch, und bis zu 25 Leute schauen zu, Ende-zu-Ende-verschlüsselt.",
            "AV1 auf der Grafikkarte oder im Prozessor bringt scharfen Text bei weniger Bandbreite. VP9 bleibt als Rückfall, auch für Zuschauer mit älterem Mumcord.",
            "Zuschauer sehen Codec, Weg und Qualität und können ihre Bildrate runterdrehen. In der Zuschauerliste siehst du, wer was bekommt.",
            "Neuer Tab „Bildschirmübertragung“ in den Einstellungen, mit deinen Standardwerten und dem Encoder deines Computers.",
            "Wie viel Platz Bild und Chat bekommen, entscheidest du selbst. Zieh einfach den Griff zwischen Bildschirmübertragung oder Watch-Party und Chat. Ganz nach oben gezogen wird das Bild zur Mini-Leiste, und Mumcord merkt sich die Höhe.",
          ],
        },
        {
          title: "Kamera",
          items: [
            "Deine Kamera für alle in deinem Sprachkanal, nur übers Relay und Ende-zu-Ende-verschlüsselt.",
            "Der Kameraraum sitzt über dem Chat, mit bis zu neun Kacheln im Raster oder dem Layout „Sprecher“ mit einer großen Kachel. Jede Kachel zeigt den Namen, ein Mikrofon-aus-Symbol und einen grünen Rahmen, wenn die Person spricht.",
            "Die Kamera startet mit einer Vorschau, die nur du siehst. Du suchst Kamera und Hintergrund aus, und gesendet wird erst, wenn du sie einschaltest.",
            "Als Hintergrund nimmst du keinen, einen unscharfen (leicht oder stark), eins von 18 Bildern aus Mumcord oder ein eigenes. Berechnet wird das auf deinem Computer, und wechseln kannst du auch, während die Kamera läuft.",
            "Über das ⋯ an einer Kachel gibt's „Für mich anheften“, „Groß zeigen“, „Video von … ausblenden“ (dann wird es gar nicht erst geladen) und „Qualität für mich“. Alles geht auch per Tastatur.",
            "Neben einer Bildschirmübertragung oder Watch-Party bleibt das Bild groß, und die Kameras stehen als Streifen daneben oder darüber. Du kannst sie auch ausblenden, dann werden sie nicht geladen.",
            "Der Kamera-Knopf in der Benutzerleiste und „Kamera einschalten“ im Apps-Menü öffnen die Vorschau. Läuft die Kamera, wird der Knopf rot, und im Kanalbaum erscheint ein Kamera-Symbol.",
            "Neuer Tab „Kamera“ in den Einstellungen. Dort findest du Vorschau, Kamera, Sendequalität, gespiegelte Eigenansicht, Standard-Hintergrund und wie du die Kameras der anderen siehst. Dazu gibt's ein Tastenkürzel zum Ein- und Ausschalten.",
            "Läuft die Kamera, hat das Tray-Symbol ein rotes Kamera-Abzeichen, und im Menü steht „Kamera ausschalten“. Sperrst du den Bildschirm, kann sich die Kamera von selbst abschalten.",
            "Geht die Kamera nicht an oder hört sie von selbst auf, sagt Mumcord dir warum, etwa wenn das Relay des Servers keine Kameras erlaubt.",
          ],
        },
        {
          title: "Plugins",
          items: [
            "Plugins bekommen den Medienbereich, eine Seitenleiste neben dem Chat, Dialoge und Einträge im Apps-Menü. Laufen mehrere, wechselst du per Tabs.",
            "Spieldaten gehen Ende-zu-Ende-verschlüsselt übers Relay, an eine Person oder den ganzen Kanal.",
            "Inoffizielle Plugins bekommen einen Sicherheits-Score von 0 bis 100. Bei Installation und Updates siehst du ihn samt Begründung.",
            "Jede Website, mit der ein Plugin redet, steht bei der Installation dabei, und für neue Websites braucht es deine Zustimmung.",
            "Plugin-Seiten laufen abgeschottet. Sie kommen nicht an Kamera, Mikrofon oder Zwischenablage und erreichen nur die Websites, die du erlaubt hast. Hängt eine Seite, friert Mumcord nicht mehr mit ein.",
            "Braucht ein Plugin ein neueres Mumcord, sagt es das, statt sich zu installieren. Updates warten, bis dein Mumcord passt.",
            "Jedes Plugin darf bis zu zwei Einträge ins Apps-Menü legen, unter „Plugins“ mit Symbol und Name. Dieselben Einträge findest du in der Befehlspalette (Strg+Umschalt+P).",
            "Plugins können kurze Töne abspielen, die nur du hörst. Spricht gerade jemand, sind sie leiser, und wenn du taub geschaltet bist, ganz still.",
            "Ein Plugin kann eine Datei speichern, ein Bild öffnen oder ein Bild in den Chat stellen, aber nur direkt nach deinem Klick und mit deiner Erlaubnis. Wo deine Dateien liegen, erfährt es nie.",
            "Unter Einstellungen → Plugins siehst du, wie viele Daten jedes Plugin übers Relay schickt. Dort gibt's auch den Schalter „Plugin-Sicherheit“ gegen riskante Plugins und eine Liste der Plugins, die beim Laden abgelehnt wurden.",
            "Beim Update-Check siehst du den Sicherheits-Score vorher und nachher und warum ein Update noch wartet. Gibt es Release-Notizen, öffnet „Was ist neu“ sie im Browser.",
          ],
        },
        {
          title: "Admin",
          items: [
            "Kick… und Bann… im Admin-Menü einer Person, jeweils mit Grund. Ein Bann gilt 1 Stunde, 1 Tag, 7 Tage, 30 Tage, für immer oder bis zu einem Datum.",
            "Die Bannliste im Server-Menü. Du kannst sie durchsuchen und filtern, Grund und Ende bearbeiten, Banns aufheben und auch Leute bannen, die gerade nicht online sind.",
          ],
        },
        {
          title: "Bots",
          items: [
            "Bots haben jetzt ihren eigenen Platz. Unter der Kanalliste zeigt ein Abschnitt „Bots auf diesem Server“ jeden Bot mit dem, was er kann. Bots ohne Stimme stehen nicht mehr zwischen den Leuten.",
            "Ein Mumbot heißt in Profil und Verbindungsdetails jetzt „Mumbot <Version>“ statt „Mumcord <Version>“.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Der Chatverlauf zwischen Leuten mit 0.7.0 holt schneller auf. Jedes Bild kommt nur einmal, und Bilder, die du schon hast, lädt Mumcord nicht noch mal.",
            "Mumcord hält sich an das, was das Relay des Servers erlaubt, und in den Server-Infos siehst du, was das ist.",
            "Schalter bleiben im Hochkontrastmodus sichtbar.",
            "Im Apps-Menü haben „Bildschirm teilen“ und „Zusammen schauen“ jetzt Symbole, und Plugins ohne Symbol bekommen eine eigene farbige Kachel.",
            "Die Latenzkarte erklärt, warum die Zeit länger ist, als der Niedrig-Latenz-Modus gern hätte, zum Beispiel wenn der Tonserver unter Linux größere Blöcke braucht.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Auf älteren Prozessoren ohne AVX2 stürzt Mumcord beim Start nicht mehr ab. Die Bildschirmübertragung nimmt dort VP9.",
            "Der Chatverlauf gesperrter Kanäle geht nur noch an Leute, die wirklich im Kanal sind, und nicht mehr an die, die ihm nur folgen oder zuhören.",
            "Nutzt jemand „Immer über das Relay“, bekommt er deine Netzwerkadresse nicht mehr geschickt.",
            "Ein Profil von einem neueren Mumcord lässt die App nicht mehr abstürzen. Mumcord erklärt, was los ist, und bietet dir die neueste Version zum Download an.",
            "Gesendete Nachrichten stehen sofort und dauerhaft an der richtigen Stelle im Verlauf.",
            "Ein Mittelklick auf einen Link, oder ein Klick mit Strg, Cmd oder Umschalt, öffnet ihn im Browser statt in Mumcord.",
            "Bist du auf einem Server nicht registriert, dessen Relay nur Registrierte bedient, sagt Mumcord dir genau das und nicht mehr „Relay nicht erreichbar“.",
            "Kick und Bann reagieren jetzt auf Mausklicks.",
            "Startest du eine Watch-Party aus dem Apps-Menü, lädt die App nicht mehr neu.",
            "Die Bildschirmübertragung ist jetzt in alle Sprachen übersetzt.",
            "Spielt gleichzeitig eine andere App Ton ab, ruckelt der Ton nicht mehr.",
            "Endet eine Bildschirmübertragung, die du gerade schaust, bleibt kein leeres Bild zurück, und die Kameras gehen zurück ins Raster.",
            "Unter Linux (X11) bleibt die Zwischenablage nach Strg+C auf markiertem Chattext nicht mehr leer.",
            "Ein Plugin kann seinen Dialog nicht mehr einfach selbst öffnen, sondern nur kurz nach deinem Klick. Nachrichten einer Plugin-Seite kommen in der richtigen Reihenfolge an.",
          ],
        },
      ],
    },
    {
      version: "0.6.2",
      teaser: "Schnellere Fenster im Linux-AppImage, „Was ist neu“ zeigt die richtige Version, dazu kleine Korrekturen.",
      summary: "Ein kleines Update. Im Linux-AppImage gehen Fenster viel schneller auf, und „Was ist neu“ zeigt die Notizen deiner Version und bleibt nicht mehr beim Laden hängen. Außerdem sitzen die Plugin-Leiste und das Menü am Auflegen-Knopf wieder richtig.",
      groups: [
        {
          title: "Verbessert",
          items: [
            "Linux-AppImage: Das Hauptfenster und andere Fenster wie „Was ist neu“ und der Paketinspektor gehen viel schneller auf.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "„Was ist neu“ fängt mit den Notizen der Version an, die du gerade nutzt, danach kommen die älteren. Notizen neuerer Versionen tauchen dort nicht mehr auf.",
            "„Was ist neu“ hat seine Notizen jetzt dabei und bleibt nicht mehr beim Laden hängen.",
            "Die Plugin-Symbole in der Leiste unter der Kanalliste sind größer und sitzen mittig.",
            "Das Menü am Auflegen-Knopf geht über dem Knopf auf, statt unten aus dem Fenster zu rutschen, und der Eintrag zum Wechseln des Sprachservers hat ein Symbol bekommen.",
          ],
        },
      ],
    },
    {
      version: "0.6.1",
      teaser: "Plugins auf dem Mac, eigene Lautstärke für Bildschirmübertragungen, feste Menühintergründe und „Klassisch“ als Standardklang.",
      summary: "Ein kleines Update nach 0.6.0. Plugins laufen jetzt auch auf dem Mac, eine Bildschirmübertragung hat ihre eigene Lautstärke, und Menüs und Karten haben einen festen Hintergrund. Neue Installationen starten mit dem Klangthema „Klassisch“, und unter Windows sind App und Installer jetzt signiert.",
      groups: [
        {
          title: "Verbessert",
          items: [
            "Neue Installationen starten mit dem Klangthema „Klassisch“. Hast du schon „Reich“ gewählt, bleibt es dabei (#339).",
            "Kontextmenüs, Popovers, Hover-Karten und die Profilkarte haben jetzt einen festen Hintergrund statt Milchglas. Text bleibt dadurch auch da gut lesbar, wo der Weichzeichner fehlt, etwa unter Linux (#337).",
            "Windows: App und Installer sind jetzt mit einem Code-Signing-Zertifikat signiert (#340).",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Drehst du an der Lautstärke einer Bildschirmübertragung, ändert sich die Stimme der Person nicht mehr mit. Beide haben ihren eigenen Regler, und Mumcord merkt sich beide pro Person (#333).",
            "macOS: Mumcord stürzt nicht mehr ab, sobald ein Plugin startet, zum Beispiel die Echolinge.",
          ],
        },
      ],
    },
    {
      version: "0.6.0",
      teaser: "Plugins wie Umfragen, Würfel, Echolinge, Mumbot Music und EVE Fit, sicher in einer Sandbox und ohne Änderung am Server.",
      summary: "Mumcord kann jetzt Plugins. Das sind kleine, sichere Extras, die du aus den Einstellungen installierst. Sie laufen abgeschottet in einer Sandbox, und am Server muss sich nichts ändern. Zum Start gibt's Umfragen, faire Würfel, die Echolinge, eine Fernbedienung für den Mumbot-Musikbot und EVE Fit. Dazu kommen ein neues Klangthema, ein Abschiedston und ein schnellerer Start mit Startbildschirm.",
      groups: [
        {
          title: "Neu",
          items: [
            "Plugins sind kleine Erweiterungen, die Mumcord neue Funktionen geben. Unter Einstellungen → Plugins gibt's die Reiter Installiert, Durchsuchen, Updates, Repositories und im Entwicklermodus noch Entwickler. Vorinstalliert ist nichts, Plugins laufen auch ohne Serververbindung, und „Plugins“ findest du auch in der Befehlspalette.",
            "Vor jeder Installation sagt dir Mumcord in klaren Worten, was ein Plugin vorhat. Jede Berechtigung ist grün, gelb oder rot markiert, nötige sind fest, optionale haben einen Schalter. Du kannst Berechtigungen später ändern, und das gilt sofort. An deinen Chat, deine Dateien, dein Mikrofon, Zertifikate und Passwörter kommt ein Plugin nie.",
            "Beim Installieren und Aktualisieren siehst du einen Fortschrittsbalken mit Größe, danach „Signatur prüfen“, „Entpacken“ und „Starten“. Schlägt ein Download fehl, kannst du ihn wiederholen.",
            "Plugins tauchen da auf, wo du Mumcord benutzt. Es gibt eine Plugin-Leiste unter der Kanalliste, Karten im Chat, Slash-Befehle wie /roll, ein kleines Abzeichen neben Namen, einen Bereich in Profilkarten, Einträge im Rechtsklick-Menü einer Person und eigene Fenster. Nachrichten von einem Plugin sind mit „via“ markiert.",
            "Eine Plugin-Karte ersetzt die Chatnachricht, zu der sie gehört, etwa ein eingefügtes Fitting oder eine Umfrage. Ersetzte Nachrichten zeigen Icon und Name des Plugins, und über „Originaltext anzeigen“ holst du sie zurück. Auch ältere Nachrichten bekommen ihre Karten, ohne dass Stimmen doppelt zählen.",
            "Ein Plugin kann bestimmte Chatnachrichten erkennen, etwa ein eingefügtes Spiel-Fitting. Was es erkennt, steht bei der Installation in den Worten des Plugins. Es bekommt dann nur passende Nachrichten aus deinem Kanal, nie von Leuten, die du blockiert hast, und sonst keinen Chattext.",
            "Plugins tauschen Daten mit demselben Plugin bei anderen im Kanal aus, zum Beispiel für eine gemeinsame Umfrage. Das läuft über den normalen Sprachserver. Standard-Mumble-Server brauchen dafür nichts, andere Clients ignorieren es, und du bestimmst, wer es sieht. Plugin-Funktionen im Chat laufen auf jedem verbundenen Server.",
            "Plugins können Benachrichtigungen schicken. Die landen in der Benachrichtigungszentrale unter „Plugins“, lassen sich pro Plugin abschalten und bleiben bei „Nicht stören“ still.",
            "Für Plugin-Updates gibt's eine eigene Einstellung, nämlich automatisch (Standard), nur benachrichtigen oder aus. Will ein Update mehr Rechte oder kommt es von jemand anderem, wartet es immer auf dein Okay. Startet ein Plugin nach einem Update nicht, geht es auf die alte Version zurück, und du kannst jedes Plugin auf seine Version festpinnen. Neue optionale Rechte bleiben aus und werden dir unter Updates angeboten.",
            "Server können Plugins empfehlen. Der Mumbot eines Servers schlägt Plugins vor, die dann in der Benachrichtigungszentrale auftauchen, mit Installieren, Details, Nicht jetzt und Für diesen Server nicht mehr fragen. Ohne dein Okay wird nichts installiert.",
            "Eigene Repositories, bis zu zehn, trägst du unter Einstellungen → Plugins → Repositories mit Name und Schlüssel-Fingerabdruck ein. Ihre Plugins sind überall als „Inoffiziell“ markiert, bei der ersten Installation gibt's eine Warnung, und ändert sich der Signaturschlüssel, pausiert das Repository, bis du es bestätigst.",
            "Der Entwicklermodus (Einstellungen → Erweitert) schaltet den Reiter Entwickler frei. Dort lädst du ein Plugin aus einem Ordner, lädst es neu oder entlädst es, mit Log. Für Autoren gibt's das Plugin-SDK, eine Vorlage und das Kommandozeilen-Tool mumcord-plugin auf crates.io (cargo install mumcord-plugin).",
            "Links mit mumcord://plugins/<id> öffnen die Details eines offiziellen Plugins. Installiert wird dabei nie etwas.",
            "Die offiziellen Plugins gibt's jeweils in allen 24 Sprachen. Umfrage hat 2 bis 10 Antworten, ein Live-Ergebnis und eine Stimme pro Person. Würfel kann /roll mit d20, 2d6+3, Vorteil und Nachteil, gemeinsam gewürfelt und geprüft. Die Echolinge sind ein Wesen mit 5 Arten, 4 Stufen und 3 Farben, das nie stirbt und dir nichts verkauft, mit zwei Minispielen. Mumbot Music zeigt, was läuft, und kann Überspringen, Lautstärke, Warteschlange und Titel hinzufügen (Rechtsklick auf den Bot → „Bot einrichten“). EVE Fit zeigt Schiffskarte und Fitting-Rad für eingefügte EVE-Online-Fittings.",
            "Mumbot stellt sich Mumcord vor. Mumcord weiß also, welche Nutzer Bots sind und was sie können, und „Bot einrichten“ taucht nur bei Bots mit Musik auf.",
            "Sicherheit: Plugins laufen in einer abgeschotteten Sandbox mit Grenzen für Speicher und Zeit. Stürzt eins ständig ab, wird es abgeschaltet, und deine Sprache bleibt davon unberührt. „Alle Plugins ausschalten“ (in den Einstellungen und der Befehlspalette) stoppt alle auf einmal, und mumcord --no-plugins startet ganz ohne. Offizielle Plugins sind signiert und werden bei der Installation und nach jedem Update geprüft. Für ein schädliches Plugin gibt's einen Notschalter, der täglich geprüft wird.",
            "Privatsphäre: Die Suche nach Plugins schickt keine Kennungen und keine Liste deiner Plugins mit. Plugin-Daten bleiben auf deinem Rechner, nach dem Entfernen noch 30 Tage, wenn du sie nicht löschst.",
            "Ein zweites Klangthema. „Reich“ mit neuen, volleren Tönen für Verbinden, Nachrichten, Erwähnungen, Stummschalten, Kommen und Gehen, Kick und Bann ist jetzt der Standard. Unter Einstellungen → Töne wechselst du mit Vorschau zu „Klassisch“, den vertrauten kurzen Tönen (#325).",
            "Beendest du Mumcord mitten im Sprachkanal, verabschiedet es sich mit einem kurzen Ton, damit du merkst, dass du raus bist. Der spielt nur beim echten Beenden, nie beim Minimieren in den Tray, und hat einen eigenen Schalter (#325).",
            "Wechselst du im Sprachkanal den Kanal, gibt's dafür jetzt einen eigenen kurzen Ton statt des Verbindungstons, mit eigenem Schalter und in beiden Klangthemen (#325).",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Mumcord startet schneller, weil der Code vor dem ersten Bild etwa ein Drittel kleiner ist. Einstellungen, Einrichtungsassistent, Zusammen schauen, Bildschirm teilen, Serverbrowser und Codehervorhebung laden erst, wenn du sie öffnest (#323).",
            "Statt eines leeren weißen Fensters mit „Laden …“ gibt's jetzt einen Startbildschirm. Das Logo erscheint auf deinem Theme mit einem schmalen Ladebalken und blendet dann ins Programm über. Mit reduzierter Bewegung läuft das ohne Animation (#323).",
            "Der Eintrag „Plugins“ in der Einstellungsleiste zeigt, wie viele Updates und neue optionale Rechte warten.",
            "Höhere Plugin-Karten haben keinen eigenen Scrollbalken mehr. Sie werden weich abgeschnitten, und „Mehr anzeigen“ klappt sie auf.",
            "Screenreader lesen eine ersetzte Chatzeile als Karte vor (etwa „Karte von Umfrage: Mittag um zwölf?“) und überspringen versteckte Zeilen.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Einfügen mit Strg+V klappt auf einigen Linux-Desktops wieder.",
            "Der Link „Ändern“ in der Karte „Aktives Preset“ der Einstellungsleiste ragt bei langen Namen nicht mehr aus der Karte raus (#321).",
            "Das Zahlenfeld für gleichzeitig verbundene Server unter Einstellungen → Server zieht sich nicht mehr über die ganze Karte (#320).",
            "In Dialogen, die ihren Inhalt wechseln, bleibt der Fokus jetzt im Dialog, Escape und Tab funktionieren also weiter.",
            "Schließt du eine Profilkarte direkt nach einem Knopfdruck darin mit Escape, geht sie danach auch wieder auf.",
          ],
        },
      ],
    },
    {
      version: "0.5.0",
      teaser: "Benachrichtigungszentrale, alle privaten Nachrichten an einem Ort, Blockieren, mehrere Identitäten und Import aus Mumble.",
      summary: "Ein großes Update für Chat und Privatsphäre. Es gibt eine Benachrichtigungszentrale, alle privaten Nachrichten an einem Ort und deine eigenen Regeln, wer dir schreiben darf. Du kannst Leute blockieren, mehrere Identitäten nutzen und mit ein paar Klicks aus Mumble umziehen. Außerdem neu sind ein Community-Relay für Bilder und Bildschirm teilen, Musik und Audio im Chat, ein Browser für öffentliche Server und ein Modus mit niedriger Latenz, um zusammen Musik zu machen.",
      groups: [
        {
          title: "Neu",
          items: [
            "Hinter der Glocke im Chat-Kopf (Strg+Umschalt+N) sitzt jetzt eine Benachrichtigungszentrale. Sie sammelt alles von allen verbundenen Servern, was deine Aufmerksamkeit will. Erwähnungen, Antworten, Chat- und Nachrichtenanfragen mit Annehmen und Ablehnen, Einladungen zu Watch-Partys und Bildschirmfreigaben und Server, die nicht mehr erreichbar sind. Ein Klick bringt dich zur Nachricht.",
            "„Nicht stören“. Ein Schalter in den Schnelleinstellungen, den Einstellungen und im Tray-Menü schaltet Benachrichtigungstöne und -fenster auf allen Servern stumm. Sprache läuft weiter, und ungelesene Nachrichten werden weiter gezählt. Wenn du willst, hält sich Mumcord an das „Nicht stören“ des Systems, unter KDE Plasma, GNOME und Windows.",
            "Im Tray-Menü steht jeder verbundene Server mit Kanal, dazu Stummschalten, Taubschalten und „Nicht stören“. Von dort wechselst du mit der Sprache auf einen anderen Server oder Kanal und öffnest deine letzten privaten Chats. Am Tray-Symbol siehst du, wenn jemand spricht, du stumm bist oder Nachrichten ungelesen sind.",
            "Alle privaten Nachrichten an einem Ort. Der Knopf „Nachrichten“ oben in der Serverleiste listet jede Unterhaltung von jedem verbundenen Server, mit Suche, Filtern, Anheften und Stummschalten. Er ersetzt die Liste „Direktnachrichten“ unter dem Kanalbaum. Im Menü einer Person stehen jetzt Nachricht senden, Kanal beitreten und Freund hinzufügen ganz oben.",
            "Du entscheidest, wer dir privat schreiben darf, also alle, nur Freunde oder niemand, auf Wunsch pro Server. Leute in deinem Kanal und Unterhaltungen, die du angenommen hast, kommen immer durch. Alle anderen landen unter „Nachrichtenanfragen“, und Mumcord-Nutzer können dir eine Chatanfrage mit kurzer Notiz schicken. Gefiltert wird bei dir, der Absender merkt davon nichts. Eine angenommene Unterhaltung kannst du später auch wieder zurücknehmen.",
            "Leute blockieren. Ihre privaten Nachrichten und Anfragen verschwinden, ihre Nachrichten im Kanal werden eingeklappt, und ihre Stimme ist für dich stumm. Die Sperre hängt am Zertifikat der Person, gilt also auf jedem Server, und ein neuer Name hilft ihr nicht. Weder der Server noch die Person erfahren davon. Unter Einstellungen → Datenschutz findest du alle Sperren.",
            "@channel und @all erreichen alle in einem Kanal und zählen wie eine persönliche Erwähnung. Andere Mumble-Clients sehen einfach die Wörter, und du kannst sie pro Server stummschalten.",
            "Audio und Musik im Chat. Direkte Links zu Audiodateien wie mp3, ogg, wav oder flac bekommen einen kleinen Player. Links zu Spotify, SoundCloud und YouTube Music spielen im Player des Dienstes, sobald du auf Play drückst. Apple Music, Tidal, Deezer und Bandcamp bekommen eine Karte mit Link. Nichts spielt von selbst los, und ohne Link-Vorschauen wird nichts geladen.",
            "Links mit mumble:// im Chat werden zu einer Karte mit Server, Kanal, Ping und wie viele online sind, dazu Beitreten und Zu Servern hinzufügen. Steht ein Passwort im Link, wird es nie angezeigt.",
            "Kanäle besser im Griff. Ein Rechtsklick auf einen Kanal öffnet ein Menü mit Beitreten, Folgen, Kanallink kopieren, Kanalinfo und mehr. Kanäle zeigen ihr Limit, etwa Raid (1/10), und volle sind abgeblendet. Hast du das passende Recht, ziehst du Leute in einen anderen Kanal. Die Kanalinfo zeigt Beschreibung, Leute, deine Rechte und verlinkte Kanäle.",
            "Modus für niedrige Latenz zum gemeinsamen Musikmachen (Beta). Vom Mund bis zum Ohr sind es etwa 40 statt 100 Millisekunden, plus Netzwerk. Er schaltet ohne Neuverbinden um und läuft mit normalen Servern. Kopfhörer sind empfohlen.",
            "Audio pro Kanal. Mit „Audio für diesen Kanal…“ bekommt ein Kanal eigene Einstellungen, mit den Vorlagen Sprache, Musik und Jam. Die gelten, sobald du beitrittst, und wenn du gehst, sind deine normalen Einstellungen wieder da.",
            "Schnellmenüs in der Sprachleiste. Ein Rechtsklick auf Mikrofon oder Kopfhörer bringt dich zu Geräten, Lautstärke und Pegelanzeige, einer auf die Verbindungsinfo zu Sprachqualität und Bitrate. Auf Auflegen gibt's „Sprache verlassen“ (verbunden bleiben und weiter chatten) oder „Von allen Servern trennen“.",
            "Ein Server-Browser in der Serverleiste listet öffentliche Mumble-Server, mit Suche und Filtern nach Land und Ping. „Verbinden“ speichert und verbindet mit einem Klick. Geladen wird die Liste erst, wenn du den Browser öffnest.",
            "Der Server-Dialog ist in vier Tabs aufgeteilt und hat „Verbindung testen“. Das prüft Ping, Serverversion und Zertifikat, ohne etwas zu speichern. Die Server-Info zeigt Version, Grenzen, deine Rechte und das TLS-Zertifikat. Bei gespeicherten Kanalpasswörtern siehst du, zu welchem Kanal sie gehören.",
            "Mehrere Identitäten. Unter Einstellungen → Identität verwaltest du mehrere Zertifikate, mit Import, Export, Umbenennen und einem Standard. Jeder Server kann seine eigene Identität nutzen. Deine bisherige heißt dann „Standard“, und alles verbindet sich wie gewohnt.",
            "Aus Mumble importieren. Ist der offizielle Mumble-Client installiert, holt der Einrichtungsassistent (oder Einstellungen → Server) deine Lieblingsserver, gespeicherten Passwörter, dein Zertifikat, die Audiogeräte und die Push-to-Talk-Taste rüber. Überschrieben wird nichts, Mumbles Dateien werden nur gelesen, und du kannst den Import rückgängig machen.",
            "Community-Relay. Bilder in voller Größe und Bildschirm teilen können über ein Relay laufen, das die Community eines Servers neben ihrem Mumble-Server betreibt. Es reicht nur die verschlüsselte Verbindung weiter und versteckt auf Wunsch deine IP-Adresse vor der anderen Person. Bildschirm teilen klappt damit auch ohne direkte Verbindung. Sprache läuft nie über das Relay.",
            "Unter Windows gibt's Mumcord auch als portables Zip. Auspacken, starten, fertig, ohne Installation. Daten und Einstellungen bleiben im Ordner neben dem Programm.",
            "Die Mitgliederspalte lässt sich ausblenden, dann hat der Chat die volle Breite. Das geht per Knopf im Chat-Kopf oder mit Strg+Umschalt+M. Im schmalen Fenster schiebt sie sich über den Chat.",
            "Gekickt oder gebannt? Dann spielt Mumcord einen Ton dazu, eine Ohrfeige beim Kick und einen Slapstick-Tritt beim Bann. Beide kannst du abschalten.",
            "Die Server-Info zeigt, ob der Server ein Relay oder einen Mumbot ankündigt, und warnt dich, wenn sich das Relay geändert hat.",
            "Flüstern und Rufen. Du sprichst mit ausgewählten Leuten oder mit allen in einem Kanal, ohne dorthin zu wechseln. Jedes Ziel bekommt seine eigene Taste, und ein Banner über dem Chat zeigt, mit wem du gerade sprichst.",
            "Updates in der App. Mumcord sucht nach neuen Versionen, zeigt dir, was sich geändert hat, und installiert sie mit einem Klick. Jeder Download wird gegen Signatur und Prüfsummen geprüft.",
            "Rauschunterdrückung in vier Stufen, nämlich Leicht, Standard, Erweitert (KI, Beta, mit dem RNNoise-Modell von 2024) und Aus. Jede wird hinter einem „?“ erklärt.",
            "Globale Tastenkürzel unter Einstellungen → Tastenkürzel. Neben Push-to-Talk gibt's Tasten für Stumm, Taub, „Nicht stören“, Sprachkanal betreten und verlassen, Server oder Kanal wechseln, die Mitgliederspalte, die Schnelleinstellungen und Mumcord öffnen. Ab Werk ist nichts belegt, und eine schon vergebene Taste legst du mit einem Klick um.",
            "Watch Together öffnet eine Kinoansicht. Oben läuft der Player, darunter der Kanalchat, die Steuerung liegt auf dem Bild, und eine Liste zeigt, wer synchron ist, puffert oder hinterherhängt. Verlässt du die Ansicht, bleibt ein Mini-Player oben im Chat.",
            "Die Bildschirmfreigabe ist in die Hauptspalte umgezogen, mit Auflösung, Bildrate und „Stream-Details“. Wer teilt, bekommt oben im Chat eine Steuerleiste mit Pause, Ton, Fenster wechseln, Zuschauern und Beenden.",
            "„Chat-Freigabe zurückziehen…“ im Personenmenü und in der Übersicht der privaten Nachrichten. Danach muss die Person erst eine neue Nachrichtenanfrage schicken, bevor ihre Nachrichten dich wieder erreichen.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Das Benutzerfeld unter der Kanalliste ist neu gestaltet. Es bleibt in jedem Zustand gleich hoch, damit die Liste darüber nicht springt, hat eine klare Statuszeile und an jedem Sprach-Knopf einen kleinen Menüpfeil.",
            "Die Schnelleinstellungen sind ruhiger geworden. Eine Zeile pro Einstellung in klaren Gruppen, Erklärungen hinter einem kleinen ?, und die Beta-Gruppe ist am Anfang eingeklappt.",
            "Sind Link-Vorschauen aus, verschwinden sie nicht mehr kommentarlos. Eine leise Zeile unter der Nachricht sagt, was ausgeblendet ist, und bringt dich zur passenden Einstellung.",
            "„Einrichtung erneut ausführen“ unter Einstellungen → Über geht die Einrichtung noch einmal mit dir durch. Deine Identität bleibt, wie sie ist, und gespeichert wird nur, was du änderst.",
            "Der Paketinspektor folgt neuen Paketen, hält an, wenn du nach oben scrollst, und zeichnet nur auf, solange er offen ist.",
            "Der Server- und Kanalbaum ist standardmäßig ein Viertel breiter, damit auch längere Kanalnamen passen. Breiten, die du selbst eingestellt hast, bleiben.",
            "Einstellungen und Einrichtungsassistent sind neu gestaltet. Es gibt zehn Gruppen mit Abschnittskarten und eine Suche, die auch Beschreibungen und Synonyme findet. Markierungen zeigen Beta, Geändert und Empfohlen, und mit „Abschnitt zurücksetzen“ stellst du einen Abschnitt auf den Anfang zurück. Der Assistent bietet Einrichtungsstile, die sinnvolle Entscheidungen auf einmal treffen, und die Sprache suchst du dir aus einer durchsuchbaren Liste aus.",
            "Der Kanalkopf ist aufgeräumter. Ein Auge vor dem Kanalnamen zeigt, ob du dem Kanal folgst, und schaltet das um. Ein Klick auf den Namen öffnet ein Menü mit Kanallink kopieren, Kanalpasswort…, Kanalinfo und Chatverlauf leeren….",
            "Im Personenmenü stehen Nachricht senden, ‹Kanal› beitreten und Freund hinzufügen ganz oben. Ist der Kanal voll oder gesperrt, sagt Beitreten dir, warum es nicht geht.",
            "Ein neues Mumcord-Logo. Ein M aus zwei Personen, eine mit Cap und eine mit Mütze.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Deine eigenen Nachrichten spielen nie mehr den Erwähnungston, lösen keine Benachrichtigung aus und zählen nicht als ungelesen.",
            "Die Watch-Party hält sich an „Linkvorschauen und eingebettete Videos anzeigen“. Ist das aus, wird nichts von YouTube oder Twitch geladen, und ein Hinweis bringt dich zur Einstellung.",
            "Linux mit PipeWire: Die Gerätelisten zeigen jeden Ein- und Ausgang so wie die Toneinstellungen des Desktops. Bei einem RØDECaster Pro II siehst du also „System“ und „Chat“ statt eines einzigen „USB Audio“.",
            "Das Server-Info-Fenster ist jetzt in allen 24 Sprachen übersetzt.",
            "Der Kanalpasswort-Dialog springt nicht mehr dauernd auf, während jemand anderes in einem geschützten Kanal ist. Er kommt nur noch, wenn du selbst beitreten willst.",
            "Ist das „Nicht stören“ des Desktops an, steht der Hinweis im Benutzerfeld jetzt hinter einem kleinen ? statt in einer langen Extrazeile.",
            "Die Zeile mit der geschätzten Bandbreite im Sprachqualitäts-Panel läuft in langen Sprachen nicht mehr in ihren Wert hinein.",
          ],
        },
      ],
      known: ["Der Windows-Installer ist weiterhin unsigniert."],
    },
    {
      version: "0.4.4",
      teaser: "Code kopieren und herunterladen, Bilder per Rechtsklick speichern, Cache leeren und stabilere Sprache unter Last.",
      summary: "Ein Update für den Chat-Alltag. Code-Blöcke kannst du kopieren und herunterladen, und sie kennen mehr Sprachen. Bilder kopierst und speicherst du per Rechtsklick, und für den Cache gibt's einen Leeren-Knopf. Außerdem knackt die Sprache unter Last weniger, und Kopieren und Einfügen klappen wieder zuverlässig.",
      groups: [
        {
          title: "Neu",
          items: [
            "Code-Blöcke haben in der Ecke Knöpfe zum Kopieren und Herunterladen. Die Sprache hinter den drei Backticks, etwa sql, rust oder php, wird genau so hervorgehoben und in der Ecke angezeigt. Neu dabei sind unter anderem PHP, Ruby, Kotlin, Swift, Lua, PowerShell, cmd, Dockerfile, TOML, nginx und Hex-Dumps.",
            "Ein Rechtsklick auf ein Bild im Chat bietet Bild kopieren, Bild speichern, Bildadresse kopieren und Öffnen im Bildbetrachter. Der Bildbetrachter hat dieselben Knöpfe. Gespeichert wird immer das Original, bei einem GIF also mit Animation.",
            "Unter Einstellungen → Datenschutz siehst du, wie viel Platz die Caches belegen, und leerst sie per Knopfdruck, auch einzeln. Chatverlauf, Einstellungen, Server, Zertifikate, Freunde und Notizen bleiben dabei, wie sie sind.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Unter hoher Last knackt die Sprache seltener und bricht seltener ab. Mumcord bittet das System für Aufnahme und Wiedergabe um Echtzeit-Priorität, und ein kurzer Aussetzer startet nicht mehr den ganzen Ton neu. In Verbindungsinfo und Diagnosedatei siehst du Aussetzer, verspätete Pakete und ob Echtzeit-Audio aktiv ist.",
            "Große GIFs von GIPHY bremsen die App nicht mehr aus, weil der Chat eine kleinere, passende Version zeigt.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Markierten Text im Chat kopieren klappt wieder. Der Rechtsklick bietet als Erstes „Kopieren“, Strg+C kopiert den reinen Text mit Zeilenumbrüchen, und die Markierung bleibt dabei sichtbar.",
            "Eingefügte Bilddaten, etwa ein Screenshot aus Spectacle oder „Bild kopieren“ im Browser, landen unter Linux wieder im Chat.",
            "Die Kopieren-Knöpfe an Code-Blöcken, im Paketinspektor und beim Teilen von Themes funktionieren jetzt auch unter Linux.",
            "Gelöschter Chatverlauf kommt nicht mehr über den Verlaufsabgleich zurück, wenn du einem Kanal wieder beitrittst.",
            "In der kompakten Ansicht liegt der Titel der Theme-Karte nicht mehr über dem Vorschaubild, und Nachrichtenkarten verrutschen nicht mehr.",
          ],
        },
      ],
      known: ["Der Windows-Installer ist weiterhin unsigniert."],
    },
    {
      version: "0.4.3",
      teaser: "Nachrichtenkarten für Bots, Bilder per Strg+V und Fehlerbanner, die sich schließen lassen.",
      summary: "Die Nachrichtenkarten kommen früher als geplant. Bots und Menschen posten damit kompakte Karten mit Status, Bild und Link. Außerdem landen Bilder aus der Zwischenablage im Chat, das Banner nach einem Verbindungsfehler bleibt nicht mehr ewig stehen, und Nachrichten kurz vor dem Trennen gehen nicht mehr verloren.",
      groups: [
        {
          title: "Neu",
          items: [
            "Nachrichtenkarten. Bots und Menschen posten eine kompakte Karte mit Titel, Statusfarbe (Info, Erfolg, Warnung, Fehler, immer auch als Text), Symbol, formatiertem Text, Bild und Link. Geschrieben wird sie als einfacher [card]-Block. Offizielle Mumble-Clients sehen dieselbe Nachricht als lesbaren Text. Bilder laden nur, wenn Link-Vorschauen an sind, und nur über Mumcord.",
          ],
        },
        {
          title: "Verbessert",
          items: [
            "Bilder aus der Zwischenablage einfügen. Mit Strg+V hängst du einen Screenshot, ein „Bild kopieren“ aus dem Browser oder eine kopierte Bilddatei an, genau wie ein hineingezogenes Bild und mit denselben Größengrenzen.",
            "Das Banner nach einem Verbindungsfehler verschwindet nach 60 Sekunden, mit ✕ auch sofort. Es nennt den Namen des Servers und kommt erst beim nächsten Fehlschlag wieder. In der Serverliste siehst du den Fehler weiterhin.",
            "Der Linux-Installer fragt nur noch nach gst-libav (für H.264-Videos), wenn es fehlt, und installiert es auf Wunsch gleich mit. Außerdem sieht er neu aus, mit Banner, nummerierten Schritten samt Fortschritt und einer Zusammenfassung am Ende.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Nachrichten, die du direkt vor dem Trennen oder Beenden abschickst, gehen nicht mehr verloren. Mumcord schickt erst noch alles raus, was in der Warteschlange steht.",
          ],
        },
        {
          title: "Für die Fehlersuche",
          items: [
            "Ein versteckter Paketinspektor. Klick sieben Mal auf die Version unter Einstellungen → Über, dann ist er freigeschaltet. In einem eigenen Fenster zeigt er die Mumcord-Daten, die gesendet und empfangen werden, mit Filtern, Zählern und Export als JSON oder Markdown. Das bleibt alles lokal, verschickt wird nichts.",
          ],
        },
        {
          title: "Für Entwickler",
          items: [
            "Die Bibliotheken für das Mumble-Protokoll, Sprache, Speicher und direkte Verbindungen erscheinen mit jedem Release auf crates.io, nämlich mumcord-protocol, mumcord-codec, mumcord-audio, mumcord-store und mumcord-p2p. Mumbot baut schon darauf auf.",
            "Jedes Release bekommt eine Stückliste (SBOM) aller Bibliotheken, und die Hinweise zu Drittanbietern unter Einstellungen → Über werden automatisch erzeugt.",
          ],
        },
      ],
      known: ["Der Windows-Installer ist weiterhin unsigniert."],
    },
    {
      version: "0.4.2",
      teaser: "YouTube im Linux-AppImage repariert und keine Schlüsselbund-Flut mehr unter macOS.",
      summary: "Ein kleines Update mit drei Fixes. YouTube spielt im Linux-AppImage wieder, unter macOS gibt's nach einem Update keine Flut von Schlüsselbund-Abfragen mehr, und wer später in einen Kanal kommt, sieht laufende Bildschirmfreigaben und Watch-Partys zuverlässiger.",
      groups: [
        {
          title: "Behoben",
          items: [
            "YouTube-Videos in Watch-Partys spielen im Linux-AppImage wieder und zeigen nicht mehr „Dieses Video kann in deinem Browser nicht abgespielt werden“. Das AppImage hat jetzt den Opus-Audio-Parser dabei, den YouTube braucht.",
            "Unter macOS gibt's nach einem Update keine Flut von Schlüsselbund-Abfragen mehr. Ein abgelehnter oder fehlgeschlagener Zugriff wird nicht mehr bei jeder Aktualisierung der Serverliste, jeder Benachrichtigung und jedem Neuverbinden wiederholt, und die Identität wird nur einmal pro Sitzung gelesen.",
            "Trittst du einem Sprachkanal bei, während jemand seinen Bildschirm teilt oder eine Watch-Party läuft, siehst du das jetzt zuverlässiger. Die Ankündigung geht ein zweites Mal raus, falls der Server die erste verschluckt hat.",
          ],
        },
      ],
      known: ["Der Windows-Installer ist weiterhin unsigniert."],
    },
    {
      version: "0.4.1",
      teaser: "Für macOS signiert und notarisiert, Verbindungen repariert.",
      summary: "Ein kleines Update, vor allem für macOS. Die Builds sind jetzt signiert und von Apple notarisiert, Verbindungen zu Servern im Heimnetz klappen wieder, und Mumcord fragt viel seltener nach dem Schlüsselbund.",
      groups: [
        {
          title: "macOS",
          items: [
            "Verbindungen klappen wieder, weil Mumcord jetzt um Erlaubnis für das lokale Netzwerk fragt. Ohne die hat macOS 15 und neuer Verbindungen zu Servern im Heimnetz blockiert.",
            "Scheitert eine Verbindung, nennt Mumcord in der App und im Log einen klaren Grund. Zum Beispiel „Keine Route zum Host“ mit dem Hinweis auf Systemeinstellungen → Datenschutz & Sicherheit → Lokales Netzwerk.",
            "Viel weniger Schlüsselbund-Abfragen. Jedes gespeicherte Geheimnis wird nur einmal pro Sitzung gelesen, und Mumcord braucht weniger Einträge. Einträge älterer Versionen werden beim ersten Mal zusammengeführt.",
            "Die Frage nach dem Mikrofon kommt nur noch einmal, wenn es zum ersten Mal gebraucht wird, und nicht schon beim Auflisten der Geräte im Einrichtungsassistenten oder in den Einstellungen.",
            "Die Diagnose-Seite zeigt die Audiogeräte wieder an, auch wenn gerade kein Ton läuft.",
            "Signiert und von Apple notarisiert. Mumcord öffnet sich ohne Gatekeeper-Warnung, und deine Antworten auf die Fragen nach Mikrofon und Schlüsselbund bleiben über Updates hinweg bestehen.",
          ],
        },
        {
          title: "Behoben",
          items: ["Scheitern zwei Server gleichzeitig, kommen sich ihre Fragen nach Passwort und Zertifikat nicht mehr in die Quere."],
        },
      ],
      known: ["Der Windows-Installer ist weiterhin unsigniert."],
    },
    {
      version: "0.4.0",
      teaser: "Mehrere Server gleichzeitig, eigene Themes, Overlay unter Windows und Zusammen schauen.",
      summary:
        "Damit ist Epic 2 abgeschlossen. Du bist mit mehreren Servern gleichzeitig verbunden, baust dir eigene Themes in Hell und Dunkel, und das Overlay im Spiel läuft jetzt auch unter Windows. Im Chat kannst du antworten, und zwischen Mumcord-Nutzern gibt's die ersten direkten Verbindungen, mit Watch-Party und Bildschirm teilen.",
      groups: [
        {
          title: "Mehrere Server gleichzeitig",
          items: [
            "Bis zu 5 Server gleichzeitig verbunden, einstellbar von 1 bis 15. Sprechen kannst du auf einem, mitlesen, schreiben und Benachrichtigungen bekommen auf allen.",
            "Server mit „Beim Start immer verbinden“ und die zuletzt offenen verbinden sich von selbst. Bricht eine Verbindung ab, verbindet sich jeder Server für sich neu.",
            "Benachrichtigungen und private Nachrichten zeigen den Servernamen, und Benachrichtigungen lassen sich pro Server stummschalten.",
            "„Kanal beitreten“ geht auch bei Freunden auf einem anderen Server. Links mit mumble:// zu einem verbundenen Server springen direkt dorthin.",
          ],
        },
        {
          title: "Themes und Look",
          items: [
            "Eigene Themes aus ein paar Grundfarben, mit Vorlagen und Live-Vorschau, jedes in einer dunklen und einer hellen Version. Die zweite Version erzeugt Mumcord selbst und achtet dabei auf gut lesbaren Kontrast.",
            "Themes wählst du als Farbkreise aus. Eigene Themes speicherst, benennst um und löschst du, und die helle und dunkle Version bearbeitest du nebeneinander.",
            "Themes als Text teilen. Im Chat erscheint dann eine Vorschaukarte, und ein Klick übernimmt das Theme für die App oder für einen Server.",
            "Auf Wunsch bekommt jeder Server sein eigenes Theme.",
            "Der Look dieser Website in der App, mit leuchtenden Knöpfen, Farbverläufen, Glas-Effekten und leichtem Filmkorn. Lässt sich abschalten.",
          ],
        },
        {
          title: "Feinschliff und große Server",
          items: [
            "Eigene Auswahllisten statt der Browser-Optik, und alle Eingabefelder in den Einstellungen sind sauber ausgerichtet.",
            "Unter Bildern im Chat läuft ein schmaler Fortschrittsbalken, während die volle Größe lädt.",
            "Große Server frieren beim ersten Anzeigen nicht mehr ein. Dazu gibt's die Schalter „Leere Kanäle ausblenden“ und „Sprechende zuerst“.",
            "Gesendete Nachrichten erscheinen sofort, leicht grau, bis der Server sie bestätigt. Klappt das nicht, kannst du sie noch mal senden oder löschen.",
            "Profilkommentar mit Fett, Kursiv, Links und Listen.",
            "Ein eigener Regler für die Bitrate, bis zum höchsten Wert, den Server und Mumble zulassen.",
            "Falsches Passwort? Dann fragt gleich ein Fenster nach dem richtigen und speichert es auf Wunsch.",
            "Wer einem Kanal nur zuhört, steht mit einem Ohr-Symbol in der normalen Liste statt in einer eigenen Gruppe.",
            "Die Einstellungen für eine Person, etwa Lautstärke und Stummschalten, stehen eingeklappt im Profil. Ist etwas verstellt, gibt's einen kurzen Hinweis.",
            "Kanäle mit Passwort. Mumcord fragt danach und merkt es sich pro Server, und gesperrte Kanäle zeigen ein Schloss.",
            "Tooltips im Look des Themes statt der grauen System-Tooltips.",
          ],
        },
        {
          title: "Chat",
          items: [
            "Auf Nachrichten antworten, im Kanal und privat. Dabei steht ein kurzes Zitat dabei, das auch im offiziellen Mumble-Client lesbar ist, und ein Klick darauf springt zum Original.",
            "Bei langen Nachrichten steht das Profilbild oben beim Namen, und beim Scrollen bleiben Bild und Name sichtbar.",
            "Antwortet jemand auf deine Nachricht, zählt das wie eine @Erwähnung.",
            "„> Text“ wird zum Zitat, das geht auch per Knopf. „>_>“ und ähnliche Smileys bleiben, wie sie sind.",
            "Die Willkommensnachricht des Servers und die Kanalbeschreibung kannst du wegklicken. Sie tauchen wieder auf, wenn sie sich ändern.",
            "Rechtsklick auf einen Link im Chat zum Kopieren oder Öffnen.",
            "Behoben: YouTube- und Twitch-Videos spielen auch in den fertigen Versionen unter Linux und macOS direkt im Chat.",
          ],
        },
        {
          title: "Verbindungsqualität",
          items: [
            "Im Profil siehst du die Verbindung auf einen Blick (gut, mittel, schwach). Aufgeklappt gibt's Ping, Paketverlust, Bandbreite und UDP oder TCP, auch für dich selbst. Im Menü einer Person stehen kurz Ping und Verbindungsart. Admins sehen zusätzlich Client und Betriebssystem.",
            "Leute mit schwacher Verbindung bekommen ein kleines Signal-Symbol. Lässt sich abschalten.",
          ],
        },
        {
          title: "Overlay",
          items: [
            "Das Overlay im Spiel gibt's jetzt auch unter Windows, als eigenes Fenster über dem Spiel, durch das du durchklicken kannst. Es lädt nichts ins Spiel und funktioniert deshalb auch in Spielen mit Anti-Cheat. Nur im exklusiven Vollbild bleibt es unsichtbar.",
            "Geprüft sind richtige Farben in HDR-Spielen, Spiele aus Flatpak-Steam und randlose Vollbildspiele unter KDE und GNOME.",
            "Behoben: Schließt oder aktualisierst du Mumcord, stürzt ein laufendes Spiel nicht mehr ab.",
            "Das Overlay im Spiel klappt auch in nativen Linux-Spielen mit OpenGL, zum Beispiel Project Hospital, Euro Truck Simulator 2 und Hearts of Iron IV. Mumcord zeigt dir die passende Steam-Startoption zum Kopieren, und die gilt auch nach Updates.",
            "Das Overlay-Fenster fällt weg. Wer es genutzt hat, bekommt einmal einen Hinweis und landet in den Einstellungen für das Overlay im Spiel.",
            "„Spiel beitreten“ geht auch bei Spielen, die ihre Serveradresse über Mumble Link mitteilen.",
          ],
        },
        {
          title: "Direkt von Mumcord zu Mumcord",
          items: [
            "Direkte, verschlüsselte Verbindungen zwischen Mumcord-Nutzern über IPv6, die Portfreigabe des Routers oder das eigene Netz, ohne fremden Server dazwischen.",
            "Mumcord fragt vorher einmal nach, weil die anderen dabei deine IP-Adresse sehen. In den Einstellungen kannst du das ändern.",
            "Bilder in voller Größe kommen so viel schneller an. Klappt keine direkte Verbindung, läuft alles wie bisher.",
            "Schließt du den Bildbetrachter, lädt das Bild im Hintergrund weiter. Abbrechen kannst du mit dem × am Fortschrittsbalken.",
          ],
        },
        {
          title: "Zusammen schauen (Beta)",
          items: [
            "YouTube-Watch-Party. Alle im Sprachkanal schauen dasselbe Video zur selben Zeit, jeder kann pausieren und spulen, und es gibt eine gemeinsame Playlist, zu der alle etwas beitragen.",
            "Bildschirm oder Fenster teilen, für bis zu 8 Zuschauer, standardmäßig in 720p mit 30 Bildern pro Sekunde. Unter Windows und macOS geht auf Wunsch der Ton der geteilten App mit, unter Linux gibt's keinen Ton.",
            "Beides startest du über den Apps-Knopf im Chat deines Sprachkanals.",
            "Watch-Party und geteilte Bildschirme laufen in schwebenden Fenstern in der App, die du verschieben, größer ziehen und einklappen kannst. Ein Hinweis oben im Chat zeigt, was im Kanal gerade läuft.",
            "Teilst du deinen Bildschirm, zeigt dir ein roter Balken mit „Beenden“ das deutlich an. Bei den anderen hat dein Bild einen roten Ring mit „LIVE“.",
            "Wer später in den Kanal kommt, sieht laufende Watch-Partys und geteilte Bildschirme sofort. Eine neue Watch-Party wartet pausiert, bis jemand auf Play drückt.",
            "Der Ton von Video und geteiltem Bildschirm wird leiser, solange jemand spricht. Wie stark, stellst du selbst ein.",
            "Kurze Töne, wenn jemand eine Watch-Party startet, beitritt oder verlässt und wenn jemand seinen Bildschirm teilt. Jeden Ton kannst du einzeln abschalten.",
          ],
        },
        {
          title: "Installation unter Linux und Updates",
          items: [
            "Pakete für Debian und Ubuntu (.deb), Fedora und openSUSE (.rpm), Arch (AUR: mumcord-bin) und das AppImage, jeweils für x86_64 und ARM64.",
            "Installation mit einer Zeile im Terminal, mit Menüeintrag und Unterstützung für Links mit mumble://",
            "„Mumcord beim Anmelden starten“ gibt's auf allen Systemen.",
            "Auf Wunsch sagt Mumcord dir, wenn eine neue Version da ist. Dafür fragt es höchstens einmal am Tag bei GitHub nach.",
          ],
        },
      ],
      known: [
        "Positional Audio, die Spiel-Plugins, Bilder in voller Größe, Zusammen schauen und Bildschirm teilen sind noch Beta.",
        "Unter Windows bleibt das Overlay im exklusiven Vollbild unsichtbar. Stell das Spiel auf randloses Vollbild oder Fenstermodus.",
        "Bildschirm teilen braucht eine direkte Verbindung. Klappt keine, etwa hinter CGNAT, geht es nicht, und einen Relay-Server gibt es mit Absicht nicht. Unter Linux wird kein Ton mitgeteilt, und unter X11 nur der ganze Bildschirm.",
      ],
    },
    {
      version: "0.3.1",
      teaser: "Musikqualität und Links im Chat repariert.",
      summary: "Ein kleines Update mit zwei Fixes aus den ersten Stunden mit 0.3.0.",
      groups: [
        {
          title: "Behoben",
          items: [
            "Mit Musikqualität hören dich die anderen wieder. Auf Servern mit hohem Bandbreiten-Limit wurden deine Sprachpakete zu groß und gingen verloren, und die anderen sahen dich nur kurz aufblinken. Jetzt bleibt jedes Paket innerhalb von Mumbles Größengrenze.",
            "Links im Chat gehen wieder im Browser auf, auch aus dem Linux-AppImage.",
          ],
        },
      ],
      known: [
        "Schließt du Mumcord, während ein Spiel mit Overlay läuft, kann das Spiel abstürzen. Schließ also zuerst das Spiel oder schalte das Overlay im Spiel aus. Behoben wird das mit 0.4.0.",
        "Die Installer sind weiterhin unsigniert.",
      ],
    },
    {
      version: "0.3.0",
      teaser: "Overlay im Spiel, Positional Audio, Freunde, geteilter Verlauf und 24 Sprachen.",
      summary:
        "Damit ist Epic 1 abgeschlossen. Mumcord kommt mit Positional Audio und Overlay ins Spiel, und zwischen Mumcord-Nutzern geht jetzt einiges mehr, vom geteilten Chatverlauf bis zu Freunden. Dazu spricht Mumcord alle 24 Amtssprachen der EU.",
      groups: [
        {
          title: "Im Spiel",
          items: [
            "Positional Audio (Beta). Stimmen von Leuten im selben Spiel kommen aus ihrer Richtung und werden mit der Entfernung leiser. Die Positionen kommen über Mumble Link oder die offiziellen Spiel-Plugins von Mumble, die du einzeln schalten kannst. In den Einstellungen siehst du, woher die Positionen gerade kommen.",
            "Ein „3D“-Symbol zeigt, wer gerade Positionsdaten sendet, auch bei offiziellen Mumble-Clients und bei dir selbst. Positional Audio kannst du auch in den Schnelleinstellungen schalten.",
            "Overlay im Spiel unter Linux, als Vulkan-Layer mit OpenGL als Ausweichweg, auch in Steam- und Proton-Spielen. Getestet haben wir es unter anderem mit Tyr und Supermarket Simulator. Du schaltest es pro Spiel oder global auf „An“ oder „Aus“, kannst es im Wizard wählen, und standardmäßig ist es aus. Bevor du es einschaltest, gibt's einen Hinweis zu Anti-Cheat.",
            "Manche Spiele haben standardmäßig kein Overlay, weil ihr Anti-Cheat Overlays sperrt oder meldet. Das sind VALORANT und League of Legends (Riot Vanguard), Call of Duty mit Modern Warfare II/III, Warzone und Black Ops 6 (Ricochet), Counter-Strike 2 in FACEIT-Matches (FACEIT Anti-Cheat), PUBG: BATTLEGROUNDS (BattlEye) und Apex Legends (Easy Anti-Cheat). Mumcord zeigt dir den Grund an, und einschalten geht nur, wenn du es ausdrücklich bestätigst.",
            "Overlay-Fenster unter Linux und Windows. Es ist durchsichtig, lässt sich durchklicken und bleibt immer im Vordergrund. Ecke, Größe und Deckkraft stellst du ein, schalten kannst du es im Tray. Es zeigt nur Leute aus deinem Kanal. Unter KDE Wayland legt Mumcord die passende Fensterregel mit einem Klick an.",
            "„Spielt gerade“, wenn du willst. Andere sehen, was du spielst, mit Steam-Bild und Spielzeit. Für Steam-Spiele, die das unterstützen, gibt's „Spiel beitreten“.",
          ],
        },
        {
          title: "Mumcord unter sich",
          items: [
            "Geteilter Chatverlauf. Mumcord-Clients geben bis zu 7 Tage Kanalverlauf weiter, damit du nachlesen kannst, was vor deinem Beitreten geschrieben wurde. Private Nachrichten sind nie dabei. Die Nachrichten sind als „aus dem Verlauf von …“ markiert, kommen nicht doppelt, und du kannst das Ganze abschalten.",
            "Liest du weiter oben, bringt dich ein Knopf „Zu den neuesten“ mit Zähler wieder runter.",
            "Ein Mumcord-Abzeichen zeigt, wer Mumcord nutzt, auch bei dir selbst.",
            "Bilder in voller Größe (Beta). Offizielle Clients bekommen eine Vorschau im Rahmen des Server-Limits, Mumcord-Nutzer laden das ganze Bild im Bildbetrachter direkt vom Absender. Anbieten und Laden lassen sich einzeln abschalten.",
            "Freunde werden am Zertifikat wiedererkannt, auch über Server und Umbenennungen hinweg. Die Freunde-Liste in der rechten Spalte zeigt, wer online ist und in welchem Kanal. Der private Verlauf mit Freunden bleibt erhalten.",
          ],
        },
        {
          title: "Leute",
          items: [
            "Ein Doppelklick auf eine Person öffnet den privaten Chat. Ein einfacher Klick heftet ihre Karte an, mit Knöpfen für private Nachricht und Profil.",
            "Neues Profil mit Banner, Abzeichen, Musik oder Spiel und allen Einstellungen für die Person. Änderungen gelten sofort, und kurz erscheint „Gespeichert“.",
            "Das Rechtsklick-Menü auf Leute hat Symbole und Schalter statt Beschriftungen wie „Stummschalten“ und „Lautschalten“.",
            "@Erwähnungen sind anklickbar. Fährst du drüber, gibt's eine Vorschau, per Klick das Profil und per Rechtsklick das Menü.",
            "„‹Kanal› beitreten“ im Menü einer Person oder eines Freundes bringt dich in ihren Kanal. Lässt der Server das nicht zu, steht der Grund daneben.",
            "Die rechte Spalte hat einklappbare Bereiche, nämlich „In ‹Kanal›“, „In anderen Kanälen“ mit allen anderen auf dem Server und „Freunde“. Mumcord merkt sich, was offen ist. Links steht „Serverübersicht“ über dem Kanalbaum.",
          ],
        },
        {
          title: "Einstellungen und Komfort",
          items: [
            "Alle 24 Amtssprachen der EU, auch im Tray-Menü. In der Auswahl steht jede Sprache unter ihrem eigenen Namen, und du findest sie unter jedem Namen. Übersetzt hat das Team ohne Prüfung durch Muttersprachler, Fehler meldest du also gern als Issue.",
            "Ein neuer Schritt im Wizard zeigt, bevor du die Link-Vorschauen wählst, womit sich Mumcord verbindet und wann. Ein Link führt zur vollständigen Datenschutzerklärung.",
            "Ein Klick aufs Zahnrad öffnet die Schnelleinstellungen mit Vorschauen, Design, Overlay, Musik und Spiel teilen, Profil bearbeiten und auf dem Server registrieren. Positional Audio und die anderen Beta-Funktionen stehen in einer eigenen, einklappbaren Gruppe.",
            "Die Einstellungen haben eine Suche, die zur Einstellung springt und sie hervorhebt. Die Seitenleiste bleibt beim Scrollen stehen.",
            "Neuer Bereich Barrierefreiheit mit sichtbaren Tastaturhinweisen, Ansagen für Screenreader und Sprunglinks, jeweils einzeln schaltbar.",
            "Unter „Über“ findest du Links zum Changelog und zum Melden von Fehlern und Wünschen.",
            "Kompatibilitätsmodus unter KDE. Ein Knopf richtet die „Unterstützung für ältere X11-Anwendungen“ ein, damit Push-to-Talk mit Maustasten auch im Hintergrund klappt.",
          ],
        },
        {
          title: "Behoben",
          items: [
            "Bilder reinziehen und einfügen klappt zuverlässig. Vor dem Senden siehst du eine Vorschau, du kannst mehrere Bilder auf einmal schicken, und im Eingabefeld landen keine file://-Links mehr.",
            "Gesendete Bilder sind scharf. Sie gehen bis 1920 px, als PNG oder JPEG je nach Bild, und das Server-Limit wird voll ausgenutzt.",
            "Ein GIF zu den Favoriten zu ziehen ruckelt nicht mehr, und die Favoritenauswahl bleibt auch mit vielen GIFs flüssig.",
          ],
        },
      ],
      known: [
        "Positional Audio, die Spiel-Plugins und Bilder in voller Größe sind Beta. Wie gut es klappt, hängt vom Spiel ab.",
        "Das Overlay im Spiel unter Windows kommt später, bis dahin gibt's dort das Overlay-Fenster. Unter macOS gibt es kein Overlay.",
        "„Kanal beitreten“ für Freunde auf einem anderen Server kommt mit Epic 2, wenn Mumcord mehrere Server gleichzeitig kann.",
        "Die Installer sind weiterhin unsigniert. Die Signierung für Windows und macOS ist vorbereitet und startet, sobald die Zertifikate eingerichtet sind.",
      ],
    },
    {
      version: "0.2.0",
      summary:
        "Der Chat kann jetzt deutlich mehr. Links, Videos, Bilder und GIFs erscheinen direkt im Chat, und es gibt @Erwähnungen, Code-Hervorhebung und eine Formatierungsleiste. Ab dieser Version steht Mumcord unter der GNU AGPL v3.",
      groups: [
        {
          title: "Chat",
          items: [
            "Link-Vorschauen mit Titel, Beschreibung und Bild. Standardmäßig sind sie an, abschalten kannst du sie im Wizard und in den Einstellungen, und pro Nachricht lassen sie sich wegklicken.",
            "Karten für YouTube, Twitch und Spotify. Der Player lädt erst, wenn du draufklickst.",
            "Externe Bilder und Bildlinks direkt im Chat. Ein Klick öffnet den Bildbetrachter mit Zoom und Verschieben. Mit den Pfeiltasten blätterst du durch alle Bilder des Chats, und es gibt „Bild speichern“.",
            "GIFs. Links zu Giphy und Tenor spielen direkt ab, mit Hinweis auf die Quelle. Per Rechtsklick speicherst du sie als Favorit und schickst sie über den GIF-Knopf wieder. Eine GIF-Suche gibt es mit Absicht nicht, dafür müsste ein API-Schlüssel in die App.",
            "@Erwähnungen mit Autovervollständigung. Erwähnungen werden hervorgehoben, benachrichtigen dich auch in stillen Kanälen und haben einen eigenen Ton. Ton und Benachrichtigung schaltest du getrennt.",
            "Code-Blöcke und Inline-Code mit Syntax-Hervorhebung.",
            "Formatierungsleiste und Kürzel, also Strg+B fett, Strg+I kursiv, Strg+Shift+X durchgestrichen, Strg+E Code und Strg+K Link.",
            "Aufräumen. Vorschauen und Bilder werden nach einer einstellbaren Zahl von Tagen gelöscht (Standard 7), auf Wunsch auch alte Chatverläufe.",
          ],
        },
        {
          title: "Sprache und Audio",
          items: [
            "Sprachaktivierung mit manueller Schwelle. Ein Regler sitzt über der Live-Pegelanzeige, und eine kurze Haltezeit sorgt dafür, dass Wortenden nicht abgeschnitten werden.",
            "„Läuft gerade“, standardmäßig aus. Andere Mumcord-Nutzer sehen Titel, Cover und Fortschritt der Musik, die du hörst, offizielle Clients eine Zeile im Kommentar. Das geht unter Linux und Windows, macOS noch nicht.",
            "Ist das gewählte Audiogerät weg, startet Mumcord die Streams nicht mehr ständig neu und versucht es stattdessen im Hintergrund weiter.",
          ],
        },
        {
          title: "Kleinigkeiten",
          items: [
            "Der Einstellungen-Knopf ist jetzt ein Zahnrad.",
            "Bei Push-to-Talk ist das Mikrofon unten links durchgestrichen, solange die Taste nicht gedrückt ist.",
            "Im Chat, den du gerade offen hast, blitzt kein Ungelesen-Zähler mehr kurz auf.",
          ],
        },
        {
          title: "Lizenz",
          items: [
            "Ab 0.2.0 steht Mumcord unter der GNU AGPL v3. Versionen bis 0.1.1 bleiben MIT.",
          ],
        },
      ],
      known: [
        "Die Installer sind weiterhin unsigniert.",
        "„Läuft gerade“ funktioniert unter macOS noch nicht.",
        "Positional Audio, Overlay, „Spielt gerade“, geteilter Chatverlauf und Freunde kommen mit 0.3.0.",
      ],
    },
    {
      version: "0.1.1",
      summary:
        "Ein kleines Update für alle, die über Mumble Musik hören oder machen. Es gibt jetzt einen Schalter für Musikqualität.",
      groups: [
        {
          title: "Sprache und Audio",
          items: [
            "Neuer Schalter „Musikqualität“ unter Einstellungen → Audio, standardmäßig aus. Schaltest du ihn ein, darf die Bitrate bis zum Limit des Servers steigen, höchstens 510 kbit/s statt 96 kbit/s, und der Opus-Encoder ist auf Musik statt Sprache eingestellt.",
            "Mit Musikqualität sind Rauschunterdrückung und automatische Lautstärke aus, damit die Musik nicht verfälscht wird. Am besten nimmst du dazu Push-to-Talk.",
            "Die Bitrate passt sich weiterhin an Paketverlust an und geht bei schlechter Verbindung runter.",
          ],
        },
      ],
    },
    {
      version: "0.1.0",
      summary:
        "Die erste öffentliche Alpha, der Alltags-Client aus Epic 1. Er läuft mit jedem normalen Mumble-Server, ohne dass dort etwas installiert werden muss.",
      groups: [
        {
          title: "Verbinden",
          items: [
            "Server-Leiste mit deinen gespeicherten Servern. Du fügst sie per Adresse oder mumble://-Link hinzu, bearbeitest, sortierst und entfernst sie.",
            "mumble://-Links aus dem Browser öffnen Mumcord und springen direkt in den Kanal.",
            "Beim ersten Kontakt wird das Zertifikat mit Fingerabdruck geprüft, und ändert es sich, gibt's eine klare Warnung.",
            "Automatisches Wiederverbinden mit Kanal, Stumm/Taub-Status und gefolgten Kanälen. Nach einem Neustart bietet Mumcord an, wieder in den letzten Sprachkanal zu gehen.",
            "Beim Verbinden bist du erst mal nur Zuhörer und Leser (stumm und taub), bis du einem Kanal beitrittst. Lässt sich in den Einstellungen abschalten.",
          ],
        },
        {
          title: "Kanäle und Chat",
          items: [
            "Kanälen folgst du per Auge oder über das Server-Menü gleich allen. Ungelesenes zeigt ein Zähler, auch für den eigenen Kanal.",
            "Chat mit Avataren und gruppierten Nachrichten, wahlweise kompakt. Dazu Markdown, und Bilder fügst du ein oder ziehst sie rein.",
            "Kanalbeschreibung und Willkommensnachricht sind oben im Chat angeheftet.",
            "Eingeklappte und volle Kanäle zeigen einen Avatar-Stapel, und beim Drüberfahren gibt's eine Profilvorschau.",
            "Rechtsklick auf Personen für Profil, für mich stummschalten, Lautstärke 0–200 % und private Nachricht.",
            "Status-Icons mit Tooltip für Gast, registriert, stumm, taub, vom Server stummgeschaltet und unterdrückt.",
            "Große Server. Suche mit Strg+K, „Zu meinem Kanal springen“ und eingeklappter Start ab etwa 50 Kanälen. Getestet mit 1000 Personen in 305 Kanälen.",
            "Kanal- und Mitgliederliste lassen sich in der Breite ziehen.",
          ],
        },
        {
          title: "Sprache und Audio",
          items: [
            "Taste drücken, reden, loslassen. Oder Sprachaktivierung. Push-to-Talk geht mit Tasten und Maustasten, auch wenn Mumcord im Hintergrund ist. Unter Wayland läuft das übers Shortcut-Portal oder im Kompatibilitätsmodus.",
            "KI-Rauschunterdrückung, Echounterdrückung und automatische Verstärkung.",
            "Die Bitrate passt sich dem Netz an. Sprache geht verschlüsselt über UDP, mit TCP als Ausweichweg.",
            "Geräte wechseln, ohne neu zu verbinden, und ein Mikrofontest, der dir deine eigene Stimme vorspielt.",
          ],
        },
        {
          title: "Komfort",
          items: [
            "Einrichtung in etwa einer Minute, mit Identität, Mikrofon und Sprechmodus.",
            "Benachrichtigungen für neue Nachrichten als Pop-up in der App, als Systembenachrichtigung, beides oder gar nicht.",
            "Kurze Töne pro Ereignis, auch beim Beitreten und Auflegen.",
            "Tray-Symbol und Start beim Anmelden, auf Wunsch minimiert.",
            "Helles und dunkles Design, auf Deutsch, Englisch und Spanisch.",
            "Deine Identität liegt im sicheren Speicher des Systems, Import und Export gehen als PKCS#12.",
            "Diagnosedatei ohne Chatinhalte oder persönliche Daten. Keine Telemetrie.",
          ],
        },
      ],
      known: [
        "Die Installer sind unsigniert, deshalb warnen Windows SmartScreen und macOS Gatekeeper beim ersten Start.",
        "Eine Serververbindung zur selben Zeit. Mehrere Server kommen mit Epic 2.",
        "Chat-Extras wie Link-Vorschauen und @Erwähnungen kommen mit 0.2.0, Positional Audio, Overlay, geteilter Chatverlauf und Freunde mit 0.3.0.",
      ],
    },
  ],
  en: [
    {
      version: "0.14.0",
      teaser: "Mumble plugins in a sandbox, an optional data donation, Mumcord's look for plugin pages, and three features leave beta.",
      summary: "0.14.0 brings three new things: third-party Mumble plugins can run in a sandbox, you can help Mumcord with an optional data donation, and plugin pages can look like Mumcord. Full-size images, the strongest noise suppression and the switch that keeps other apps' sound out of your microphone are no longer beta. On top come a Sharing group in the quick settings, an audio rating that stops blaming the CPU when it isn't at fault, and two replaced libraries.",
      groups: [
        {
          title: "New",
          items: [
            "Mumble plugins can run in a sandbox (#981). Switch on “Run in a sandbox” in a plugin's details (off to start with) and the plugin can no longer open network connections, start other programs or change your files. On Linux with Landlock and on macOS it can't read your files either. Plugins with “Positional data” still read the game's memory, so the sandbox leaves a bit more open for them, and on Windows the network stays open. Plugins with audio access keep changing your audio inside the sandbox. The details list exactly what the sandbox blocks on your computer, the chip reads “Native · sandboxed”, and a plugin that stops while its sandbox is on tells you the sandbox may be the cause.",
            "“Help improve Mumcord”: an optional data donation with two switches, both off to start with (#908). “Install and update reports” sends once per install or update the Mumcord version, the operating system, the processor type and whether it was a new install or an update from which version, with no ID per install. “Usage measurements” sends one report when a connection ends: the system (operating system with its version and edition, processor and graphics card model, memory rounded), voice quality as numbers, connection length, reconnects and error codes, the versions of mumpeer and mumbot on the server, and the quality of the screen shares and cameras you sent. Names, server addresses, chat, audio, pictures or video, certificate hashes and anything about plugins are never sent. Setup asks in a new last step, people who update are asked once, and Settings → Privacy & Connections has both switches and “Show what's sent” with the real values. Sending never slows Mumcord down: when the service can't be reached, the report is dropped. The privacy policy describes what is sent, where to and how long it is kept.",
            "Plugin pages can look like Mumcord without copying its design (#691). Every plugin page gets Mumcord's theme as CSS variables (colours, corner radii, focus ring, fonts, spacing, the mode dark, light or high contrast, and the text size), and they change along when you switch the theme, without the page reloading. Pages can also link Mumcord's UI kit, a stylesheet that comes with the app (never from the internet) and gives plain HTML Mumcord's buttons, radio buttons, checkboxes, switches, selects, text fields and dialogs. Pages that don't use it look as before.",
          ],
        },
        {
          title: "Improved",
          items: [
            "Full-size images are no longer beta (#1068). “Offer my full-size images” and “Load full-size images from others” lost their Beta badge in Settings → Privacy & Connections, the image viewer and the quick settings, and they left the “Beta features” card. What they do and their defaults stay the same.",
            "The quick settings have a collapsible “Sharing” group, right above “Beta” (#1068). It holds link previews, what you're listening to, the game you're playing and the two switches for full-size images. Like the Beta group it starts closed and shows the number of its switches next to the name. The Beta group now lists exactly the features of the “Beta features” card in the settings: positional audio (with its map), low-latency mode and game plugins.",
            "The strongest noise suppression, “Advanced (AI)”, and “Also remove other apps' sound” are no longer beta (#1069). Both work reliably now. Only the badge is gone, the defaults and the recommended level stay the same.",
            "The Vulkan layer, the OpenGL hook and the local channel to games of the in-game overlay for Linux now live in an open-source crate of their own, ingame-overlay (MIT or Apache-2.0), which other programs can use too (#456). Mumcord keeps what the overlay shows and its settings. Nothing changes for you. Games that are already running during the update show the overlay again the next time you start them.",
            "The project now has it in writing who decides what, a code of conduct, an overview of what Mumcord protects and what it can't, and a threat model (#1079). Test coverage is measured on every pull request, and the check fails when it drops (#1078).",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Entries that plugins add to the Apps menu and the command palette can now show up in your language (#1064). They always stayed English, even when the rest of the plugin was translated. They change with the language setting, and a plugin without a translation for its entry looks as before. Plugin authors: add the key app_menu.<id>.label to your i18n files.",
            "A plugin that Mumcord turned off because it kept crashing now really starts when you switch it back on right away (#1061). Before, switching it on at that very moment looked successful, but the plugin stayed off until you switched it on a second time.",
            "The audio rating in the connection info no longer shows Fair or Poor with “high CPU load” while your computer is idle (#1070). Microphones on Linux sound servers that deliver audio in larger blocks counted as running late all the time, and a single slow moment kept the rating at Fair for two minutes. Now only repeated delays lower the rating, the text says what was measured (“Your audio processing sometimes runs late”), and the details name the likely causes. For the first minute after voice starts the rating shows “Measuring…”, and hiccups while the devices open no longer count. Noise suppression is also warmed up before it's used, so its first moments are less likely to run late.",
          ],
        },
        {
          title: "Security",
          items: [
            "The app no longer uses paste 1.0.15, which is no longer maintained (RUSTSEC-2024-0436) (#1075). It came in through specta and tauri-specta, which are updated now and no longer need it. No security problem is known in paste, and it only ran while building Mumcord. So nobody was affected.",
            "The in-game overlay no longer uses ttf-parser 0.25.1 and owned_ttf_parser 0.25.3, which are no longer maintained (RUSTSEC-2026-0192) (#1076). The overlay now reads its font with skrifa 0.50 instead of ab_glyph, and the text looks exactly as before. No security problem is known in ttf-parser, and it only read the font that comes with Mumcord. So nobody was affected.",
          ],
        },
        {
          title: "Still in the works",
          items: [
            "Low-latency mode is meant to leave beta too (#1099).",
            "In the channel header, the “Listen in” button is meant to stop covering the icons to its right when the window is narrow (#1098).",
            "The emoji picker is meant to stop slipping behind the side panel with members and activity (#1100).",
            "The messages in the chat are meant to stop jumping when you click into the message field (#1101).",
          ],
        },
      ],
    },
    {
      version: "0.13.0",
      teaser: "Encryption that's meant to hold up against future quantum computers, for the connection to the server, direct connections and the relay.",
      summary: "0.13.0 is all about security. Encrypted connections now also use a key exchange that's meant to withstand future quantum computers, and shares that run through the relay protect their keys the same way. On top come security updates for two libraries and a fix for the jumping cursor in the Edit profile window.",
      groups: [
        {
          title: "Security",
          items: [
            "Encrypted connections now also use a key exchange that's meant to withstand future quantum computers (X25519MLKEM768), whenever the other side supports it (#1044). That covers the connection to the Mumble server, direct connections between Mumcord users, the relay, link previews, downloads, plugins and the updater. The official Mumble 1.6 server image supports it already, without any setting. Older servers and older Mumcord versions keep working, because both sides fall back to the methods used so far. Under the hood these connections moved from the crypto library ring to aws-lc-rs, which rustls now recommends, and rustls is updated to 0.23.49.",
            "Screen shares, cameras and plugin data that run through the server's relay now protect their keys against future quantum computers too (#1060). The viewer and the person sharing agree on the key with X25519 and ML-KEM-768 together. So whoever runs the relay can't record a share today and decrypt it years later. Both sides need Mumcord 0.13.0 for that. With an older version on one side, everything works as before. All viewers of a share use the same key, so a single viewer on an older version makes that share only as safe as it was until now.",
            "Bovnar 2.2.1 fixes three problems with crafted input. Bovnar is the library that reads the data of shares, cameras and plugin messages. The worst one (GHSA-4j76-9w83-hf89, high) lets a small document with very wide numbers keep the processor busy for many seconds. GHSA-pfrf-mfhm-36pj (medium) is a similar problem when converting units, and GHSA-r7c3-97mv-9vgw (medium) can make a read from a network socket wait forever. Mumcord reads such data from other people, so someone could have tried to slow it down this way. Plugin authors: the library is part of every plugin file, so rebuild plugins that read messages from other people with the new SDK.",
            "The in-game overlay no longer uses owned_ttf_parser 0.25.1, which its authors withdrew from the package registry. It now uses 0.25.3 with ab_glyph 0.2.33. No security problem is known in the withdrawn version.",
            "css-what 8.1.0 fixes three problems with manipulated CSS selectors (GHSA-2xp8-p559-r942, GHSA-4x64-245j-54h4, GHSA-9j36-46c5-8qff). Only Mumcord's automated tests use this package. It isn't part of the app, so nobody was affected.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "The cursor no longer jumps out of the text field to “Choose picture” while you write in the Edit profile window (#1051). The window moved the cursor back to its first button whenever the user panel behind it refreshed, for example when you started or stopped talking. Now it does that only once, when it opens. The same is fixed for the other windows built the same way, like registering on a server. Thanks to @darthzapp for the report.",
          ],
        },
      ],
    },
    {
      version: "0.12.1",
      teaser: "Recordings without clicks, links to the phone app and a security update for reading JSON.",
      summary: "0.12.1 is a small one. Call recordings no longer click or stutter, Mumcord tells you where to get the phone app, and a security update fixes three problems in reading JSON.",
      groups: [
        {
          title: "New",
          items: [
            "Links to the phone app (#1037). “Send to your phone” now tells you where to get Mumcord for Android and iOS: “Google Play” and “App Store” sit right under the codes. You'll find the same links in Settings → About, under “What's new”. They open in your browser. Until Apple has approved the App Store release, “App Store” opens the TestFlight invitation.",
          ],
        },
        {
          title: "Security",
          items: [
            "Mumcord now uses serde_json 1.0.157, which fixes three problems in reading JSON (RUSTSEC-2026-0649, RUSTSEC-2026-0650, RUSTSEC-2026-0659). The worst one let deeply nested JSON from an untrusted source, like a server comment or a plugin, crash Mumcord by overflowing its stack. serde is updated too, because the release used before had been yanked.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Call recordings no longer click or stutter (#1041). Audio devices hand Mumcord several 10 ms pieces of sound at once. The recording placed each piece by the moment it arrived, so it dropped some and left short silent gaps between others. Now the pieces of each voice follow each other without gaps, and everyone still stays in step over long calls.",
          ],
        },
      ],
    },
    {
      version: "0.12.0",
      teaser: "An emoji picker and reactions on messages, other apps turned down while people talk, and ten new languages.",
      summary: "0.12.0 brings emoji and reactions to the chat. If you like, other apps get quieter while someone talks, like in the official client. Keeping other apps' sound out of your mic now works on Windows and macOS too, and Mumcord speaks ten more languages, 37 in all. Clicking a notification takes you straight to the message.",
      groups: [
        {
          title: "New",
          items: [
            "An emoji picker in the message field (#991). Search in your own language (English names always work too), browse categories, find your recently used emoji and pick a skin tone that applies everywhere. Type : and two letters and Mumcord suggests emoji (:thu → 👍), and a full code like :thumbs_up: or :+1: turns into its emoji right away. In chat messages, reply headers, link preview titles and the private chat list, emoji are drawn with the bundled Noto set, so they look the same on Windows, macOS and Linux, even on Linux systems without a colour emoji font. Copying a message still gives you the emoji characters. Mumble users see the emoji as ordinary characters.",
            "Reactions on chat messages, in channels and private chats (#991). “Add reaction” (or + on a focused message) opens a row of your six most-used emoji, and “More reactions” opens the full picker. Reactions show up as chips under the message. Click a chip to add or remove yours, and hover or focus it to see who reacted. “View reactions” in the context menu lists everyone. Other Mumcord users see them within a second. If your private chat partner is offline, your reactions reach them when they're back within 30 days. Reactions never notify anyone, stay on edited messages and go away with deleted ones. Nobody can react in someone else's name, and a message takes at most 20 different emoji, 10 per person. Mumble users and older Mumcord versions see none of it.",
            "If you were offline, you get the reactions on channel messages through history sync (#991). They come from the reactor's own client, from anyone who saw them, or from the history bot. A reaction someone else passed on shows that person's name in the tooltip until the reactor's own client confirms it. It never replaces what you saw yourself, and Mumcord never passes it on.",
            "Other apps get quieter while people talk (#866), like the official Mumble client's “attenuate other applications”. Music, games and browsers turn down while someone in your voice channel talks and come back smoothly afterwards. The new “Other applications” card in Settings → Voice & Audio has the switch (off by default), the “Lowered volume” (30 % by default, the same slider as “Video sound”), “Also lower them while I talk” (off by default) and “Never lower these apps”. You fill that list from the apps making sound right now, or by typing a name. People you muted and other channels don't count, and nothing gets lowered while you're deafened. Mumcord only changes the per-app volume your system's volume mixer shows. It never touches its own sound, your microphone or the master volume. If you change a lowered app's volume yourself, Mumcord leaves it alone. Volumes come back when you leave the channel or quit, and if Mumcord crashes they're restored at the next start, even for an app that was closed while lowered. It works on Linux with PipeWire or PulseAudio and on Windows. macOS doesn't let one app change another app's volume, so the card says “Not available” there (and on FreeBSD).",
            "“Also remove other apps' sound” now works on Windows and macOS too (beta, #978). On Windows 10 and 11 Mumcord reads back what the output device plays, without a prompt. On macOS 14.2 and newer it uses a system audio tap. The first time you switch it on, Mumcord explains that macOS will ask to “record system audio”, and macOS asks once. If macOS hasn't allowed it, the line below the switch says so and offers “Open System Settings”. Until then only Mumcord's own sound is removed, as before. On older macOS versions the switch says “Needs macOS 14.2 or newer”. As on Linux, it follows the output device Mumcord plays to. The captured sound is only used to subtract it from your microphone and is never sent, recorded, stored or logged. If the capture stops working, Mumcord quietly goes back to removing only its own sound.",
            "Ten new interface languages, in the language picker and the tray menu: Bosnian (Bosanski), Icelandic (Íslenska), Japanese (日本語), Korean (한국어), Norwegian Bokmål (Norsk bokmål), Serbian (Српски, in the Cyrillic script), Traditional Chinese for Hong Kong (繁體中文（香港）) and for Taiwan (繁體中文（台灣）), Turkish (Türkçe) and Ukrainian (Українська). That makes 37 languages. When the language follows the system, Mumcord picks each of them automatically. Generic Norwegian (no) and Nynorsk (nn) get Norwegian Bokmål. Chinese for Taiwan (zh-TW, zh-Hant-TW) and plain Traditional Chinese (zh-Hant) get the Taiwan variant, Chinese for Hong Kong and Macau (zh-HK, zh-MO, zh-Hant-HK, zh-Hant-MO) the Hong Kong variant. Before, Traditional Chinese systems fell back to their next preferred language. Simplified Chinese (zh-CN, zh-Hans-HK) stays Simplified, and a text missing in Traditional Chinese falls back to English, never to Simplified Chinese. Serbian is written in Cyrillic and is also picked for a system set to Serbian in the Latin script. A Russian system language never selects Ukrainian. All ten are machine translations still waiting for a review by native speakers.",
            "Mumble plugins with the “Keyboard” switch on now get your key presses, as in the official Mumble client (#980). Only keys you press while the Mumcord window is in front, though, and never while you type in a Mumcord text field like the chat or a password field. Mumcord doesn't watch keys in other programs and asks for no system permission. A keyboard chip in the user panel shows which plugins get keys and opens their settings.",
            "Clicking a system notification for a new message now opens that message (#1006). Mumcord comes to the front, even when it's minimised, in the tray or behind other windows, and shows the channel chat the message was written in, or the private chat with that person, scrolled to the message and highlighted. If the message was deleted in the meantime, the chat opens without the jump. If the channel is gone, Mumcord just comes to the front. This works on Windows and macOS now too, where a click used to do nothing.",
          ],
        },
        {
          title: "Security",
          items: [
            "Mumcord plugins now run on wasmtime 51.0.1, which fixes 13 security problems in the plugin sandbox (RUSTSEC-2026-0633 to RUSTSEC-2026-0648). Among them, a malicious plugin could crash Mumcord, read or corrupt memory outside its sandbox, or stall it despite the time limits. Only plugins you installed run in the sandbox, so this matters most for plugins from third-party repositories.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Someone's camera no longer stays black forever after they turn it off and on again quickly. When a connection meant for their previous camera arrived late and closed right away, the camera tile could still switch to playing and wait for a picture that never came, without asking for the new camera. The person sending didn't see you among their viewers either. The tile now asks to join the new camera again.",
            "Messages that history sync showed twice in earlier versions get cleaned up once after the update. A copy from someone's history is only removed when it matches another copy of the same message from the same person within a few seconds, and each copy you keep stands in for at most one copy from each other person's history. So a message that really was sent twice keeps both copies. A copy that's tens of seconds off is only removed when that person's clock was wrong by the same amount on many messages. Messages you received yourself are never removed. Link previews you hid and finished downloads move to the copy that stays. Thanks to @timothysu for the fix.",
            "Voice doesn't turn laggy as easily anymore while Steam or another app uses the whole connection (#1000). Mumcord now marks its voice as real-time traffic, like the original Mumble client, so your computer, Wi-Fi and router can send it ahead of large downloads. This works on Linux, macOS and Windows, where it uses the system's built-in quality-of-service service. It can't speed up an internet line that's already full at your provider. There, limiting the download speed in Steam or turning on QoS in your router (often called SQM or “gaming priority”) helps.",
            "A screen share now fills the viewer in “Fit” mode when it's smaller than the viewer, say a 720p share in full screen on a bigger monitor. It used to sit at its own size in the middle with black bars on all four sides. Now it grows until it touches two opposite edges, so black bars only remain on one axis when the shapes differ. “Fill” and “1:1” are unchanged. Thanks to @timothysu for the fix.",
            "A picture sent on its own no longer shows up twice through history sync when one copy comes from the server's history bot. The bot keeps a message exactly as it arrived, while Mumcord keeps a cleaned-up copy. For a message with text only the words are compared, but a picture without text has no words, so the two copies looked different. Mumcord now compares the cleaned-up form of every copy it receives. If you already picked up such an extra copy, you hold the message once as seen live and once as passed on from someone else's history. The passed-on copy is now left out when it sits within a few seconds of the one you saw live, so it doesn't spread any further. Thanks to @timothysu for the fix.",
            "“Stop watching” in the screen share viewer is readable again in light themes. It had dark text on the dark bar over the picture, so it was nearly invisible, most of all in full screen. Now it has light text in every theme, like the other controls on the picture. Thanks to @timothysu for the fix.",
            "Watching a screen share no longer fills up memory and freezes Mumcord when your computer can't keep up with the picture (#995). Frames that came in faster than they could be shown piled up, to several gigabytes, and the app ignored clicks until long after the share ended. Mumcord now skips the late frames and picks up again at the next full picture.",
          ],
        },
      ],
    },
    {
      version: "0.11.0",
      teaser: "Listen in on other channels, record calls, have messages read aloud, edit your own messages, search the chat and use third-party Mumble plugins.",
      summary: "0.11.0 catches up on nearly everything the official client still had over us. You can listen in on other channels, record calls, have messages read aloud and use third-party Mumble plugins. Scripts can remote-control Mumcord, and whatever the server adds to the menus now shows up. You can also edit and delete your own messages, and chat history goes further back, arrives faster and can be searched.",
      groups: [
        {
          title: "New",
          items: [
            "You can listen to another channel without joining it (#873). Use “Listen to channel” in the right-click menu or the “Listen” button next to the channel name. Your voice still only goes to your own channel, and an ear in the channel list shows who you're listening to.",
            "Every channel you listen to gets its own volume, from 0 to 150 %. If you like, it gets quieter whenever someone in your own channel talks (#863).",
            "Record calls, only on your own computer (#860). Start it from the record button in the voice bar, the voice menu or a hotkey. You get one file (Opus or WAV) or one file per person, handy for a podcast.",
            "Read aloud (#861). Mumcord reads new messages to you with a voice from your system, no cloud service involved, and events like joins too if you want. Set it up under Chat & Notifications and in the quick settings. If a screen reader is running, Mumcord reads each message only once.",
            "You can edit and delete your own messages for up to 24 hours (#971), and edited ones get marked “(edited)”. Anyone who was offline picks up the changes later through the history.",
            "“Load earlier messages” now pages back as far as you like, the 7-day limit is gone (#970). Between two Mumcord users the history comes over the direct connection or the relay. 500 messages take about a second, and the pictures follow right after.",
            "Chat search (#970). The magnifier in the chat header searches channels and private chats on your device, and in a channel it can search the history bot's history too. Deleted messages never come back through the history.",
            "Third-party Mumble plugins (beta, #869) live under Settings → Plugins. They only install from a file you pick yourself, and only after you say yes. Every right, like acting for you or getting at audio, has its own switch and starts out off.",
            "Positional audio viewer (beta, #868). A map shows where the people you hear are standing around you in the game. Two new hotkeys toggle positional audio and open the viewer.",
            "“Also remove other apps' sound” (beta, #900) keeps music, videos and games from your speakers out of your microphone. You'll find the switch under Settings → Voice, right below echo cancellation.",
            "If the Mumbot or mumpeer on your server is out of date, you'll now hear about it as an admin (#962). You get a quiet notice with a link to the release notes, and the server info has a new “Mumbot version” row.",
            "On Mumble 1.6 servers the ban dialog lets you choose what a ban covers. Certificate and IP address, IP address only or certificate only (#963).",
            "Menu entries from the server (#867). Whatever server scripts add to the person, channel and server menus now shows up under “Server actions”. Messages from the server itself appear in the chat as “Server”.",
            "Scripts can remote-control Mumcord (#865) with mumcord rpc mute, starttalking and the other commands of the official client, plus show, hide and status. On Linux and FreeBSD it works over D-Bus too, which is nice for push-to-talk on Wayland. It's local only, and only when you allow it.",
          ],
        },
        {
          title: "Improved",
          items: [
            "On Intel and AMD processors Mumcord now needs SSE4.2. That means Intel Core i from 2008 on, or AMD from Bulldozer (2011) on. Intel Core 2, AMD Phenom II and Athlon II are no longer supported.",
            "Game plugins now run in their own process, so a broken plugin can't take Mumcord down with it any more (#869). Plugins you'd already turned on keep running without asking.",
            "Linux: the fallback tray icon no longer needs the deprecated AppIndicator library (#822).",
            "Plugin SDK 0.11 with Bovnar 2.2. Your existing plugins don't need any changes.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Windows: Mumcord no longer crashes a few seconds into a screen share (#931). Thanks to @Opllat for reporting it and @timothysu for the fix.",
            "If the other person's clock is off, the history no longer shows messages twice.",
            "When someone shouts from outside into a channel you're listening to, you now actually hear it.",
            "Sharing a folder right after starting Mumcord works now.",
            "For bans on a certificate only, the ban list no longer shows a made-up IP address (#963).",
          ],
        },
      ],
    },
    {
      version: "0.10.1",
      teaser: "Klingon as a UI language, and a clear message when a Mumble 1.6 server isn't letting anyone in.",
      summary: "0.10.1 is a small one. Mumcord now speaks Klingon, for anyone who wants that, and understands the first new thing Mumble 1.6 servers do.",
      groups: [
        {
          title: "New",
          items: [
            "Klingon (tlhIngan Hol, in the Latin transcription) is now a UI language, in the language picker and the tray menu (#947). Mumcord only uses it if you pick it in Settings → General, never based on your system language. It's mostly for fun, and we'd be glad of corrections from actual Klingon speakers.",
          ],
        },
        {
          title: "Improved",
          items: [
            "When a Mumble 1.6 server isn't taking new connections right now, say because its database is read-only, Mumcord tells you so plainly instead of showing a generic refusal (#955).",
          ],
        },
      ],
    },
    {
      version: "0.10.0",
      teaser: "A signed package repository for Linux and FreeBSD, \"Always on\" talk mode, access tokens, back to the previous channel, Chinese and smoother screen sharing.",
      summary: "With 0.10.0 Mumcord moves into your package manager. On Linux and FreeBSD each new release now comes from a signed repository along with your normal system update. There are also a few things the official client has had for ages, like \"Always on\" as a talk mode, access tokens per server and a way back to the previous channel. On top of that, Mumcord speaks Simplified Chinese, screen sharing uses a lot less CPU, and you can join servers with an SRV record by their domain.",
      groups: [
        {
          title: "New",
          items: [
            "Package repository for Linux and FreeBSD (#620). On Debian, Ubuntu and Mint (APT), Fedora (DNF), openSUSE (zypper), Arch (pacman) and FreeBSD 15.x (pkg) you set it up once, and after that every stable release comes with your normal system update. Packages and metadata are signed with a dedicated Mumcord key, so a tampered package gets rejected.",
            "The install script now asks how you want Mumcord. From the package repository (the default, where your system supports it), as a downloaded package or as an AppImage. --method repo|package|appimage picks without asking, and --uninstall also removes the repository setup.",
            "If you got Mumcord from the package repository, the update dialog shows you the right package manager command instead of sending you to the release page.",
            "Back to the previous channel (#871), by hotkey or from the new entry in the server menu. It doesn't matter whether you switched yourself or someone moved you. If the previous channel is gone or you're not allowed in, a notice tells you.",
            "\"Always on\" is a third talk mode next to voice activation and push-to-talk (#862), like Mumble's \"Continuous\". Muting or deafening yourself still stops sending, and importing from Mumble now brings this mode along.",
            "Access tokens per server (#870). In the edit-server dialog you add the tokens a server owner gives you, say for a moderator role or a private channel. They're kept in your system's secure storage, sent on every connect and only shown masked after that.",
            "Forget local mutes on start (#872). Turn this on and Mumcord clears every local mute on all servers each time it starts. Volumes, blocked users and friends stay put. It's off by default.",
            "When someone gets kicked or banned, the activity log and notices now say who did it, not just \"disconnected\".",
            "Simplified Chinese (简体中文) is now a UI language, in the language picker and the tray menu. Mumcord picks it on its own when your system language is Chinese (China, Singapore or Simplified script). Thanks to zenggetothere for the translation (#933).",
            "\"Send to your phone…\" under Account & Identity is there for the upcoming Android app. Mumcord shows the identities you choose, and your server list if you want, as QR codes with an 8-digit code that's valid for 2 minutes. Nothing goes over the network, and saved passwords and channel tokens are never included.",
          ],
        },
        {
          title: "Improved",
          items: [
            "Screen sharing keeps its frame rate on slower computers too. The picture gets converted for the encoder in one pass, without a full-size copy in between. A 6144×3456 desktop shared at 1080p now takes about 8 ms per frame instead of 19 ms, and the picture comes out the same, byte for byte.",
            "Wayland: sharing a big screen costs much less CPU, because the compositor's frames aren't copied in full every time any more.",
            "FreeBSD: screen sharing sends about 19 % more frames per second, and the game scan for plugins gets by with about 77 % fewer lookups.",
            "The camera background effects (blur and background images) now come from the open-source bgmatte library, which the Mumcord team maintains in its own repository (#454). They look and behave just like before.",
            "A native speaker went over the Italian translation (#291). The last English strings are translated, and the terms are consistent now.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Servers that publish their address as a DNS SRV record can now be joined with just the domain, like in the official client (#859). Without a record, Mumcord connects on port 64738 as before.",
            "Scrollbars no longer sit on top of menus, popovers and dialogs (#875). Every list now has a slim scrollbar in the theme's colours, next to the content instead of over it.",
            "Windows: screen sharing no longer crashes Mumcord within seconds (STATUS_HEAP_CORRUPTION, #931). Two likely causes are fixed.",
            "FreeBSD: watching a screen share no longer gets Mumcord killed for running out of memory. Mumcord now decodes shared screens and cameras itself there, within a fixed memory budget.",
            "Raspberry Pi 4: on Raspberry Pi OS with WebKitGTK 2.54 the window no longer shows up as garbled stripes.",
            "FreeBSD: the package now depends on the tray icon library libayatana-appindicator. Without it, Mumcord quit right after starting.",
            "Type the wrong password when importing an identity file, and Mumcord now actually tells you that's what happened.",
            "The MUMCORD lettering at the top of the install script lines up again.",
          ],
        },
        {
          title: "Security",
          items: [
            "Noise suppression (RNNoise) now rejects a damaged or tampered noise model as soon as it loads, instead of crashing later in the middle of a call.",
            "The plugin runtime Wasmtime is updated to 50.0.2. That fixes eight advisories (RUSTSEC-2026-0566 to 0573) a plugin could have triggered. The sandbox and the plugin API stay the same.",
            "Patched versions of url (RUSTSEC-2026-0592) and cookie (RUSTSEC-2026-0594). In practice Mumcord wasn't affected.",
          ],
        },
      ],
    },
    {
      version: "0.9.0",
      teaser: "Camera and screen share in a new media format with a direct or relay path per viewer, freeze reports on Linux, FreeBSD in the install script and lots of fixes.",
      summary: "0.9.0 moves camera and screen sharing to a new media format. Every viewer gets their own path, direct or through the relay, and the camera room shows you which. On Linux, freezes and abrupt exits now leave a report behind, the install script handles FreeBSD, and a whisper only reaches the exact people you picked. Plus lots of fixes for Windows and Linux.",
      groups: [
        {
          title: "New",
          items: [
            "Camera and screen share in a new media format (#492, #814). Picture and sound from your camera and screen share now travel in a new media stream, directly between you or through the relay. The stream description is encrypted on the relay. Older Mumcord versions still get the old format, and where that isn't enough, a note tells you a newer Mumcord is needed.",
            "Direct or relay, per viewer. You pick the path for your camera per session, and the camera room shows for each viewer whether the picture arrives directly or through the relay. If someone can't see your camera, Mumcord tells you why, by keyboard and screen reader too.",
            "The packet inspector understands the new media stream and shows format, description, channels and frames.",
            "Freeze reports (Linux). If the window hasn't responded for about 8 seconds, Mumcord saves a report of kind \"freeze\" with the stacks of all threads. The app keeps running, and the report only gets uploaded if you want it to.",
            "Real-time overrun reports (Linux). When an audio thread runs over its real-time budget, a report under Settings → Crash reports shows what it was busy with. Nothing crashed, the app keeps running.",
            "\"Ended by\" (Linux). If Mumcord was closed without shutting down properly, the report names what the system recorded about it, like the out-of-memory killer or a SIGKILL from outside.",
            "The install script now handles FreeBSD (#781). On FreeBSD 15.x (amd64) it downloads the package, checks it against SHA256 and installs it with pkg add. Run it again to update Mumcord, and --uninstall removes it.",
          ],
        },
        {
          title: "Improved",
          items: [
            "Long conversations scroll more smoothly, and member lists no longer re-sort every time a talking indicator lights up.",
            "Images and media decode faster, and the fallback conversion for screen share and camera needs less memory.",
            "The video encoders and decoders for screen share and camera now come from the open-source hwcodec library, which the Mumcord team maintains in its own repository (#449). You won't notice a difference when sharing.",
            "The Mumble protocol now lives in the open-source mumble-client-protocol library (#455). Servers still see Mumcord as \"Mumcord\" with its version.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Windows: embedded YouTube, Twitch, Spotify and SoundCloud players and the watch party had been black since 0.8.0. They play again.",
            "Windows: when a camera sent no picture, Mumcord hung on leaving the camera settings, switching cameras or closing (\"Not responding\"). Stopping now gives up after two seconds.",
            "Linux: hanging up while PipeWire isn't answering no longer freezes Mumcord for good.",
            "Linux: Mumcord no longer vanishes without a crash dialog when the computer is under heavy load (#844). Only the audio threads keep real-time priority now.",
            "Linux: a voice thread that's busy for a moment keeps its real-time priority, because Mumcord restores the intended 100 ms margin during a call.",
            "Linux: the notice \"libayatana-appindicator is deprecated\" no longer turns up in the terminal and the log on every start (#822).",
            "AppImage: if H.264 playback is missing, the player now suggests an update or your distribution's package. It used to suggest gst-libav, which the AppImage can't use (#567).",
            "If a server drops you right after login, say because your certificate is banned, Mumcord no longer reconnects forever. After 10 short connections it stops and tells you what happened.",
            "When the connection drops, any running whisper ends too, and a push-to-talk key you're holding counts as released.",
            "Packet inspector: if a name contains a backslash, the Markdown export no longer breaks the table row (#771).",
          ],
        },
        {
          title: "Security",
          items: [
            "A whisper now only reaches the people you picked. Until now the target was looked up by name every time, so someone with the same name could have listened in. A whisper is now tied to exactly those people. Anyone who joins later hears nothing, whatever they're called.",
            "Chat HTML and plugin SVGs go through a patched version of ammonia (RUSTSEC-2026-0533, #819).",
            "New identity keys are created with the fixed rsa 0.10 library (#131). Existing identities and certificates stay as they are.",
          ],
        },
      ],
    },
    {
      version: "0.8.0",
      teaser: "Admin commands in the chat, registered users, drag-and-drop channels, a new text editor, and Aaron to show you around.",
      summary: "0.8.0 finishes the admin side of things. You type admin commands straight into the chat, manage registered users in their own tab, move channels by dragging them, and the server info has an admin section. There are also notifications per kind, #channel mentions and a new editor for comments and descriptions. Aaron keeps you company on first start, and Apple Silicon and Intel Macs now get separate downloads.",
      groups: [
        {
          title: "New",
          items: [
            "Admin commands in the chat (#378). Type “/” and you’ll see the admin commands the server allows you, above the plugin commands and marked “Built-in”. They are /kick, /ban, /mute, /unmute, /deaf, /undeaf, /priority, /register, /move, /moveall and /unban. Mumcord fills in names and channels as you type. Kick, ban, unban and move-everyone still ask before they go, and every command ends with a short result line only you can see. The command text itself is never sent.",
            "Registered users (#256). “Registered users” in the server menu opens a tab next to the ban list with every account the server knows, showing account id, last seen and last channel. You can search, filter by “Online” or “Inactive 90+ days”, rename, unregister, and register people who are online right now. Everything gets saved in one go, and if the server didn’t take a change, Mumcord tells you clearly. You need the Register right for this.",
            "Admin section in the server info (#258). If you have admin rights, the server info explains your rights in plain words and shows the server’s limits and the welcome text. You also get the server notice (the root channel’s description), which you can edit right there, and a link to the server administration.",
            "Drag channels (#676). Drop a channel onto another one and it moves there with all its sub-channels and people. Drop it between two channels to change the order. If it’s getting a new parent, Mumcord asks first and shows you the path before and after. If the server says no, a notice tells you why and the tree stays as it was.",
            "New text editor for your profile comment and channel descriptions (#666). It does bold, italic, underline, strikethrough, text colour, links, images and lists, and has a source view. Images get scaled down until everything fits the server’s limit, and a meter under the text shows how much room you’ve got left. Other Mumble clients see the same formatting.",
            "#channel mentions. Type “#” and Mumcord suggests the server’s channels. A #Channel in a message turns into a link with Join channel, Show in channel list and Copy name.",
            "Notifications per kind (#660). For new messages and each kind of activity you pick Off, In-app, System or Both, in Settings and in a new step of the setup wizard.",
            "Aaron is an axolotl in Mumcord’s colours. After setup it gives new people a short tour of the main window (#637), one tip at a time, with Back, Next and Skip. In the setup wizard it sits next to the field of each step. Settings → About → Tips starts the tour again whenever you like.",
            "Fewer disk writes. Under Diagnostics you can turn off the log on disk, and a new “Reduce disk writes” card groups durable saves, link previews and the plugin cache. Mumcord now writes the log and chat history in batches instead of on every single line.",
            "Screen share: the live bar now names the shared window, e.g. “Window · VS Code” (#558), on Windows and macOS 15.2 and newer. The title stays on your device.",
            "Now playing on macOS (#658). Mumcord reads the track from the same place Control Center does, so Music, Spotify, browsers and other players all work, without a permission prompt.",
            "Homebrew (#662). On macOS it’s brew install --cask mumcord/tap/mumcord, on Linux brew install mumcord/tap/mumcord.",
            "Release candidates (#686). You can try upcoming versions early as pre-releases. The updater, Homebrew and the AUR still only offer final releases.",
            "Allow all plugin permissions at once (#708). When you install, “Allow all” turns on every optional permission in one click. If high-risk ones are in there, Mumcord asks first and tells you which.",
            "Update channel (#741). Under Settings → Updates you choose Stable (final releases only, the default) or Release candidates (early builds of the next version). Release candidates get their own badge, and the updater only offers them if you picked that channel.",
            "Plugin links in chat (#755). A mumcord://plugins/… link to an official plugin turns into a card with icon, name and short description, plus buttons to install, open or see the details.",
            "FreeBSD 15 (amd64) is now a desktop platform. There’s a .pkg you install with pkg add and update with pkg upgrade. It comes with voice, chat, files, watch party, plugins, push-to-talk, positional audio and screen sharing under X11.",
            "Every release comes with its signed build provenance (mumcord-<version>.intoto.jsonl), so you can check the downloads offline with gh attestation verify.",
          ],
        },
        {
          title: "Improved",
          items: [
            "macOS now comes as two downloads instead of one universal app (#663), “macOS (Apple Silicon)” and “macOS (Intel)”. Each is built natively, signed and notarized. Download and app are about half the size, and an installed universal app updates to the build for its own Mac.",
            "Linux: H.264 videos (Twitch, .mp4 links) and AAC sound play on every distribution without extra packages (#678). The AppImage, .deb and .rpm bring their own decoders, so Fedora doesn’t need RPM Fusion any more.",
            "Activity history only if you want it (#661). The history only survives a restart if you turn on “Keep activity history after a restart”. It’s off by default, and turning it off deletes whatever was saved.",
            "File sharing (#673). File data now travels as Bovnar documents. Sending to and receiving from Mumcord 0.7.x works just like before.",
            "Mumcord recognises other Mumcord users even when their first hello got lost, and asks again up to three times. Mumble clients don’t notice any of this.",
            "Error notifications have their own sound now.",
            "Security: the server’s welcome text gets sanitized a second time in the interface, and the app’s content security policy is stricter.",
            "All 23 languages got their translations reviewed (#687). The wording is more natural, it’s the informal “you” everywhere, and each language uses one word per term.",
            "Channel permissions are easier to read (#711). The tab makes it obvious which view is open (“Who can do what”, “Rules” or “Groups”) and how many rules and groups there are. Groups starts with a prominent “New group” button.",
            "The members column now opens on the Activity tab (#709). If you switch to Members, it stays that way until you disconnect.",
            "“Bots on this server” shows every bot’s channel, even for bots that never say a word.",
            "People you’ve blocked no longer trigger join, leave and move notifications, and everyone else triggers at most one every 30 seconds.",
            "If your computer can’t keep up with Advanced (AI) noise suppression, your voice no longer turns into static (#753). When it takes too long, Mumcord switches to the Standard model on its own.",
            "Security: “Test” in the server dialog no longer sends a password to a server with a different certificate. A crafted voice packet or a channel list with loops can’t crash Mumcord any more, and pictures larger than 8K are refused. Saving and attaching only works with files and folders you picked yourself. And Mumcord answers hello requests from the same person at most once every 30 seconds.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Windows: crash reports name the crash in more cases, including stack overflows, heap corruption, abort() and a library replacing Mumcord’s crash handler (#699).",
            "Windows: virtual cameras like the OBS Virtual Camera show up in the camera list and work like real ones, background effects included (#631).",
            "Linux: cameras through the camera portal no longer stop with “the camera sends unreadable pictures”.",
            "Plugin stage pages can send messages of up to 64 KiB to their plugin again (#692).",
            "The activity feed no longer offers “Watch” on your own screen share or “Join” on your own watch party (#664).",
            "Screen readers now announce how many suggestions there are for @mentions and /commands, instead of a broken list announcement.",
            "The icons in a plugin’s permission list are drawn now and look the same everywhere. A plugin badge next to a long name doesn’t shrink any more.",
            "macOS: plugin content in dialogs and panels sits exactly in its frame again, and the window restarts properly after a plugin froze it.",
            "Copy works again in the packet inspector, and for crash reports too when Windows refuses the clipboard.",
            "Pictures in your profile comment, channel descriptions and the server notice save again instead of failing with “too large for the server” (#712).",
            "Plugins get stopped properly when Mumcord quits or restarts, so nothing gets lost, like your last Whiteboard edits (#704).",
            "An error above the message box, such as “Only images can be sent.”, goes away on its own after a few seconds (#707).",
            "Linux: cameras through the camera portal get the format and size Mumcord picks, instead of often just 640×480.",
            "Admin commands like /mute Bob Smith now hit exactly the person with that name, not “Bob”, and a half-typed name opens the picker.",
            "Permissions → “Who can do what”: you can uncheck the person you’re checking with a small “×”, and the check ends when they leave the server (#710).",
            "Linux: plugins also get stopped properly on logout, shutdown, kill or Ctrl+C (#748).",
            "macOS: plugin dialogs, panels and stage pages no longer close after five seconds. The tray icon and notifications bring the window back while a plugin is open (#705), and plugin content stays exactly in its frame when the window height changes (#706).",
          ],
        },
      ],
    },
    {
      version: "0.7.2",
      teaser: "Admin in the right-click menu for managing channels, permissions and passwords, moving people, server-mute and deafen, plus a new message bar.",
      summary: "Mumcord gets its first admin tools. You can manage channels, see and edit permissions, set channel passwords, move people and moderate, but only where the server lets you. There are also notifications for activity, a new message bar and clearer messages when something gets refused.",
      groups: [
        {
          title: "New",
          items: [
            "Moving people lives under Admin ▸ in the person and channel menus. “Move to my channel” brings someone over, “Move to” has a filterable channel list that shows the user limit, and “Move everyone to” takes a whole channel. Ctrl-click (or Ctrl+Space) and Shift-click select several people so you can drag them together. Afterwards it tells you how many made it (“Moved 28 of 30 people to Raid. The rest were refused.”).",
            "Moderation in the person menu under “Admin ▸”. Server mute, server deafen, priority speaker (a star next to their name) and un-suppress happen right away. Reset comment and reset avatar ask first. You only see an action if the server gives you the right for it.",
            "Channel password. In the Password tab of the channel window you set or clear the password for joining a channel, the same way as in the official Mumble client.",
            "Channel permissions. The Permissions tab shows who can do what in the channel (✓, ✗ or ? per group and person). Admins edit rules and groups there, and a “Why?” panel explains every answer. Mumcord warns you before you’d lock yourself out, asks before changing the whole server’s rules and never overwrites a change someone else made.",
            "Channel management. In the channel menu under “Admin ▸” you create a sub-channel or a temporary channel, and edit a channel (name, description, parent, position, user limit) and its links. You can link it with your channel, or delete it after a confirmation that names the sub-channels and people affected. F2 edits the selected channel, Delete deletes it.",
            "Menus can have sub-menus now. Admin actions in the server ⋯ menu sit under “Admin ▸” (“Ban list” for now), and only show up if you have a right in there. Red actions come last, behind a divider. → opens a sub-menu, ← or Escape goes back.",
            "When a server’s relay changes, Mumcord tells you in the notification centre and with a notification, offering “Trust new relay” and “Details”. The details put the old and new fingerprint side by side.",
            "Activity history. Each kind of event has an icon, and the history stays on this device, even across restarts. In Settings → Privacy you clear it for all servers.",
            "Activity notifications. When someone starts a screen share, a watch party or a plugin activity, Mumcord notifies you just like for a message. Settings → Chat & Notifications has a switch for each kind. Joins, leaves and moves are off by default.",
            "Windows: Mumcord records native crashes (exception code, module and stack) so they can be analysed in the crash report.",
          ],
        },
        {
          title: "Improved",
          items: [
            "Menu entries no longer end in “…”, in any language.",
            "When the server refuses something, Mumcord tells you plainly what and where (“You may not move people in Raid.”). If an admin changes your rights while you’re connected, they apply right away, no reconnect needed.",
            "When the relay refuses the camera, screen sharing or files, Mumcord tells you why. Maybe you’re not registered, not in an allowed group or not in the same channel, or you need to reconnect. It also shows you a way out, like “How to register” or “Reconnect”. On a relay for registered users only, guests can see why the camera and the paperclip are unavailable before they even try.",
            "Radio buttons and checkboxes have Mumcord’s own design everywhere, with a clear focus ring and high-contrast support. Option cards like “Private messages from” light up as a whole card.",
            "Setup, “How do you want to talk?”. There are now two clear cards with a short explanation each. The sensitivity sits under voice activation, the push-to-talk key right in its card, and Continue waits until a key is set.",
            "Peer-to-peer: “Direct + relay (always relay, hides my IP)” is now the recommended mode and the default for new installs. If you already use a mode, it stays as it is.",
            "You can close the hint “This server has no relay, so file sharing isn’t available” per server. It comes back if the server gets a relay and then loses it again.",
            "“Bots on this server” starts collapsed, and Mumcord remembers whether you opened it.",
            "Plugins strip: plugin icons have no frame any more, the plugin’s own image or colour tile fills the whole icon.",
            "New message bar. The text starts at the left edge on one line, grows to about six lines and then scrolls. The icons for Apps, file, picture and GIF finally match, and the send button stays muted until there’s something to send. The formatting buttons sit in a small pill on the top edge while the cursor is in the field. In a channel you may not write in, you see a note instead of an empty field.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "The channel search field at the top of the sidebar now lines up with the channel name in the chat header.",
            "Activity history: names work like in the chat (a click opens the profile and menu, a double-click a private message), and bots no longer show up with joins, leaves and moves.",
            "Embedded YouTube and Twitch players: full screen and copy link work. Twitch only runs on a website, and on macOS and Linux Mumcord’s window isn’t one. So the card keeps its picture, explains why, and Play opens the stream in your browser (#419).",
            "Settings: cards side by side are the same height, and a “?” stays next to its long label.",
            "Settings → Screen sharing → Hardware acceleration: a long status like “Software, keeps up to 1080p30” stays right-aligned.",
            "Camera and screen share dialogs: the dropdowns now look like the rest of the app, same as in Settings.",
            "Settings → Plugins: the cards have the same spacing as on the other pages, and every card has its icon.",
            "The Members and Activity tabs stay at the top of the right column while a long list scrolls.",
          ],
        },
      ],
    },
    {
      version: "0.7.1",
      teaser: "Crash reports you look at yourself and only upload if you want to, and fixes for cameras that used to show no picture.",
      summary: "A small update. If Mumcord closes unexpectedly, a report stays on your computer and only gets sent if you want it to. More cameras start now too, also through the camera portal, and the background pictures in the preview show up right away.",
      groups: [
        {
          title: "New",
          items: [
            "Crash reports. If Mumcord closes unexpectedly, it saves a short report on your computer and lets you know at the next start. It contains what went wrong, which features were in use, the system details and the last log lines.",
            "In Settings → Advanced & Developer → Crash reports you’ll find the last 10. You can copy, view, export or delete them.",
            "You can send a single report to the Mumcord team. Before it goes, you see exactly what gets sent and can add a comment. Nothing leaves your computer until you hit “Send”.",
            "Under Diagnostics you can copy the last 200 log lines or the whole log, and open the log folder.",
            "The log names more causes now, like which camera modes were tried, whether the AppImage can play H.264 (Twitch), and when the background effects can’t find anyone in the picture.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Some cameras list a mode they never actually send pictures in (a Logitech StreamCam at 720p and 30 fps, for example). Those start now, because Mumcord tries a lower frame rate or a smaller picture instead of giving up with “the camera sends no pictures”.",
            "Cameras through the desktop camera portal no longer stop with “the camera sends unreadable pictures”.",
            "Camera preview: when you choose Image, the built-in background images show up right away instead of leaving the tiles empty for a moment every time the preview opens.",
          ],
        },
      ],
    },
    {
      version: "0.7.0",
      teaser: "File sharing, your camera, screen sharing with sound and AV1 for up to 25 viewers, plugins in the media area, kick, ban and the ban list.",
      summary: "A big one. You can share files up to 2 GB in the channel, always through the relay, and show your camera, with a blurred background if you like. Your screen share gets sound, AV1 and up to 25 viewers, and one handle decides how much room the picture and the chat get. Plugins can use the media area and play by clear safety rules. And admins can kick, ban and keep the ban list tidy.",
      groups: [
        {
          title: "File sharing",
          items: [
            "Drag files and folders into the chat or attach them with the paperclip, up to 2 GB. If there’s no relay or it doesn’t allow files, the paperclip tells you why.",
            "Files always go through the server’s relay. Nobody sees your IP address, and the file never touches the Mumble server.",
            "Every download asks first and shows you the folder it’ll save to. Afterwards Mumcord checks that the file arrived unchanged.",
            "Programs and scripts get an extra warning before you download them and before you open them.",
            "Your shared files show who downloaded them, and there’s a “Stop sharing” button.",
            "Images you drop into a channel can go out as images or be shared as files. Every other file gets shared straight away.",
            "New in Settings → Privacy & Connections: receiving files on or off, a maximum size from 100 MB to 2 GB, and the folder received files go to.",
          ],
        },
        {
          title: "Screen sharing",
          items: [
            "Sound while sharing. Share a whole screen and all sound except Mumcord’s goes along. Share a window and only that app’s sound does. Works on Windows 10 (2004 or newer), macOS 13 and Linux with PipeWire.",
            "Before you start, you pick resolution, frame rate, sharp text or smooth motion, codec and upload limit. The Quality menu lets you change them mid-share without restarting.",
            "Mumcord picks the encoder itself, AV1 on the graphics card, AV1 on the processor or VP9. Your share’s bar shows quality, encoder and whether it goes through the relay.",
            "When you share a window, “Which app’s sound?” asks whose sound should go along. “No sound” is an option too.",
            "Through the relay you upload once and up to 25 people can watch, end-to-end encrypted.",
            "AV1 on the graphics card or the processor gives you sharp text with less bandwidth. VP9 stays as the fallback, also for viewers on an older Mumcord.",
            "Viewers see codec, path and quality, and can lower their frame rate. The viewer list shows who gets what.",
            "New “Screen sharing” tab in Settings, with your defaults and the encoder your computer uses.",
            "You decide how much room the picture and the chat get. Just drag the handle between a screen share or watch party and the chat. Drag it all the way up and the picture shrinks to a mini bar, and Mumcord remembers the height.",
          ],
        },
        {
          title: "Camera",
          items: [
            "Your camera for everyone in your voice channel, only through the relay and end-to-end encrypted.",
            "The camera room sits above the chat, with up to nine tiles in a grid or the Speaker layout with one large tile. Each tile shows the name, a microphone-off icon and a green frame while the person talks.",
            "The camera starts with a preview nobody else sees. You pick the camera and the background, and nothing goes out until you turn it on.",
            "For the background you can pick none, blur (light or strong), one of 18 built-in images or your own. It’s all worked out on your computer, and you can switch while the camera is running.",
            "The ⋯ on a tile has “Pin for me”, “Show large”, “Hide …’s video” (then it isn’t downloaded at all) and “Quality for me”. All of it works with the keyboard too.",
            "Next to a screen share or watch party the picture stays large, and the cameras sit in a strip beside or above it. You can also hide them, and then they aren’t downloaded.",
            "The camera button in the user panel and “Turn on camera” in the Apps menu open the preview. While the camera is on, the button turns red and a camera icon shows up in the channel tree.",
            "New “Camera” tab in Settings with preview, camera, send quality, mirrored self-view, default background and how you see other people’s cameras. There’s also a hotkey to turn the camera on and off.",
            "While the camera is on, the tray icon gets a red camera badge and its menu offers “Turn off camera”. When your screen locks, the camera can turn itself off.",
            "If the camera won’t start or stops by itself, Mumcord tells you why, for example when the server’s relay doesn’t allow cameras.",
          ],
        },
        {
          title: "Plugins",
          items: [
            "Plugins get the media area, a side panel next to the chat, dialogs and items in the Apps menu. If more than one is running, tabs switch between them.",
            "Game data goes through the relay end-to-end encrypted, to one person or the whole channel.",
            "Unofficial plugins get a security score from 0 to 100, and you see it with its reasons at install and on updates.",
            "Every website a plugin talks to is listed at install, and new websites need your OK.",
            "Plugin pages are locked down. They get no camera, no microphone, no clipboard and only the websites you allowed. A page that hangs no longer freezes Mumcord.",
            "A plugin that needs a newer Mumcord says so instead of installing, and updates wait until your Mumcord can run them.",
            "Each plugin can add up to two items to the Apps menu, under “Plugins” with its icon and name. The same items show up in the command palette (Ctrl+Shift+P).",
            "Plugins can play short sounds only you hear. They get quieter while anyone talks and go silent while you’re deafened.",
            "A plugin can save a file, open a picture or post an image to the chat, but only right after you click and with your permission. It never finds out where your files are.",
            "Settings → Plugins shows how much data each plugin sends through the relay. There’s also a “Plugin safety” switch against risky plugins and a list of plugins that were refused at load.",
            "The update review shows the security score before and after, and why an update is waiting. If there are release notes, a link opens them in your browser.",
          ],
        },
        {
          title: "Admin",
          items: [
            "Kick… and Ban… in a person’s Admin menu, each with a reason. Bans last 1 hour, 1 day, 7 days, 30 days, forever or until a date.",
            "The ban list in the server menu. You can search and filter it, edit reason and end, lift bans and ban people who aren’t online right now.",
          ],
        },
        {
          title: "Bots",
          items: [
            "Bots get their own spot. A “Bots on this server” section under the channel list shows every bot and what it does. Bots without a voice no longer show up among the people.",
            "A mumbot now shows as “Mumbot <version>” in its profile and the connection details instead of “Mumcord <version>”.",
          ],
        },
        {
          title: "Improved",
          items: [
            "Chat history between people on 0.7.0 catches up faster. Each picture travels only once, and pictures you already have don’t get downloaded again.",
            "Mumcord sticks to what the server’s relay allows, and the server info shows you what that is.",
            "Switches stay visible in high-contrast mode.",
            "The Apps menu has icons for “Share your screen” and “Watch together” now, and plugins without an icon get a coloured tile of their own.",
            "The latency card tells you why the time is longer than low-latency mode would like, for example when the sound server on Linux needs larger blocks.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "On older processors without AVX2, Mumcord no longer crashes at start-up. Screen sharing uses VP9 there.",
            "Chat history of locked channels only goes to people who are actually in the channel, not to people who just follow or listen to it.",
            "If someone uses “Always use relay”, Mumcord no longer sends them your network address.",
            "A profile from a newer Mumcord no longer crashes the app. Mumcord explains what’s going on and offers to download the latest version.",
            "Sent messages land in the right place in the history right away and stay there.",
            "A middle click on a link, or a click with Ctrl, Cmd or Shift held, opens it in your browser instead of inside Mumcord.",
            "If you’re not registered on a server whose relay only serves registered users, Mumcord now says exactly that instead of “relay could not be reached”.",
            "Kick and Ban respond to mouse clicks now.",
            "Starting a watch party from the Apps menu no longer reloads the app.",
            "Screen sharing is now translated into every language.",
            "Audio no longer stutters when another app plays sound at the same time.",
            "When a screen share you’re watching ends, no empty picture is left behind, and the cameras go back to the room grid.",
            "On Linux (X11), Ctrl+C on selected chat text no longer leaves the clipboard empty.",
            "A plugin can’t open its dialog by itself any more, only shortly after you click. Messages from a plugin page arrive in the right order.",
          ],
        },
      ],
    },
    {
      version: "0.6.2",
      teaser: "Faster windows in the Linux AppImage, “What’s new” shows the right version, and a few small fixes.",
      summary: "A small update. In the Linux AppImage windows open a lot faster, and “What’s new” shows the notes for your version and doesn’t get stuck loading any more. The plugin strip and the hang-up button’s menu sit where they should again too.",
      groups: [
        {
          title: "Improved",
          items: [
            "Linux AppImage: the main window and other windows like “What’s new” and the packet inspector open a lot faster.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "“What’s new” opens on the notes for the version you’re running, with the older ones after it. Notes for newer versions don’t show up there any more.",
            "“What’s new” has its notes built in now and no longer gets stuck loading.",
            "Plugin icons in the strip under the channel list are bigger and centred.",
            "The hang-up button’s menu opens above the button instead of running off the bottom of the window, and the entry for switching voice servers got an icon.",
          ],
        },
      ],
    },
    {
      version: "0.6.1",
      teaser: "Plugins on the Mac, a separate volume for screen shares, solid menu backgrounds and “Classic” as the default sound.",
      summary: "A small update after 0.6.0. Plugins now run on the Mac too, a screen share gets its own volume, and menus and cards have a solid background. New installs start with the “Classic” sound theme, and on Windows the app and installer are signed now.",
      groups: [
        {
          title: "Improved",
          items: [
            "New installs start with the “Classic” sound theme. If you already picked “Rich”, you keep it (#339).",
            "Right-click menus, popovers, hover cards and the profile card now have a solid background instead of frosted glass. Text stays easy to read even where the blur is missing, on Linux for example (#337).",
            "Windows: the app and installer are now signed with a code signing certificate (#340).",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Turning a screen share up or down no longer changes the person’s voice too. Each has its own slider, and Mumcord remembers both per person (#333).",
            "macOS: Mumcord no longer crashes the moment a plugin starts, Echolings for example.",
          ],
        },
      ],
    },
    {
      version: "0.6.0",
      teaser: "Plugins like polls, dice, Echolings, Mumbot Music and EVE Fit, safe in a sandbox and with no server changes.",
      summary: "Mumcord gets plugins. They’re small, safe extras you install from Settings. They run sealed off in a sandbox, and the server doesn’t need to change at all. To start with there are polls, fair dice, Echolings, a remote for the Mumbot music bot and EVE Fit. You also get a new sound theme, a goodbye sound and a faster start with a start screen.",
      groups: [
        {
          title: "New",
          items: [
            "Plugins are small add-ons that give Mumcord new features. Settings → Plugins has the tabs Installed, Browse, Updates, Repositories and, in Developer mode, Developer. Nothing comes preinstalled, plugins work even when you’re not connected, and “Plugins” is in the command palette too.",
            "Before every install Mumcord tells you in plain words what a plugin wants to do. Each permission is marked green, yellow or red, required ones are fixed and optional ones get a switch. You can change permissions later and it applies right away. A plugin never gets your chat, files, microphone, certificates or passwords.",
            "Installing and updating show a progress bar with the size, then “Checking signature”, “Unpacking” and “Starting”. If a download fails, you can retry it.",
            "Plugins show up wherever you use Mumcord. There’s a plugins strip under the channel list, cards in the chat, slash commands like /roll, a small badge next to names, a section in profile cards, entries in a person’s right-click menu and windows of their own. Messages sent by a plugin are marked “via”.",
            "A plugin card replaces the chat message it belongs to, like a pasted fit or a poll. Replaced messages show the plugin’s icon and name, and “Show original text” brings them back. Older messages get their cards too, without votes counting twice.",
            "A plugin can recognise certain chat messages, like a pasted game fit. The install prompt tells you in the plugin’s own words what it recognises. After that it only gets matching messages in your channel, never from people you’ve blocked, and no other chat text.",
            "Plugins exchange data with the same plugin on other people’s Mumcord in your channel, say for a shared poll. It travels over the normal voice server. Standard Mumble servers need nothing for it, other clients ignore it, and you decide who sees it. Plugin chat features work on every server you’re connected to.",
            "Plugins can send notifications. They land in the notification centre under “Plugins”, can be switched off per plugin and keep quiet on Do Not Disturb.",
            "Plugin updates have their own setting, either automatic (the default), notify only, or off. An update that wants more permissions or comes from someone else always waits for your OK. If a plugin won’t start after an update, it gets rolled back, and you can pin any plugin to its version. New optional permissions stay off and get offered to you under Updates.",
            "Servers can suggest plugins. A server’s Mumbot recommends plugins, and they show up in the notification centre with Install, Details, Not now and Don’t ask again for this server. Nothing gets installed without your OK.",
            "You can add up to ten repositories of your own in Settings → Plugins → Repositories, with name and key fingerprint. Their plugins are marked “Unofficial” everywhere, the first install comes with a warning, and if the signing key changes the repository is paused until you confirm.",
            "Developer mode (Settings → Advanced) adds a Developer tab where you load, reload and unload a plugin from a folder, with its log. For authors there’s the plugin SDK, a template and the mumcord-plugin command-line tool on crates.io (cargo install mumcord-plugin).",
            "mumcord://plugins/<id> links open the details of an official plugin. They never install anything.",
            "The official plugins each come in all 24 languages. Poll has 2 to 10 options, live results and one vote per person. Dice roller does /roll with d20, 2d6+3, advantage and disadvantage, rolled together and verified. Echolings is a creature with 5 species, 4 stages and 3 colours that never dies and never tries to sell you anything, with two mini-games. Mumbot Music shows what’s playing and does skip, volume, queue and adding tracks (right-click the bot → “Configure bot”). EVE Fit shows a ship card and fitting wheel for pasted EVE Online fits.",
            "Mumbot introduces itself to Mumcord. So Mumcord knows which users are bots and what they can do, and “Configure bot” only shows up on bots that offer music.",
            "Safety: plugins run in a sealed sandbox with limits on memory and time. One that keeps crashing gets turned off, and your voice is never affected. “Turn off all plugins” (in Settings and the command palette) stops them all at once, and mumcord --no-plugins starts without any. Official plugins are signed and checked on install and after every update. There’s also a kill switch for a harmful plugin, checked daily.",
            "Privacy: checking for plugins sends no identifiers and no list of your plugins. Plugin data stays on your computer, and sticks around for 30 days after you remove a plugin unless you delete it.",
            "A second sound theme. “Rich” has new, fuller sounds for connecting, messages, mentions, muting, people coming and going, kicks and bans, and it’s now the default. In Settings → Sounds you can switch to “Classic”, the familiar short tones, with a preview (#325).",
            "If you quit Mumcord while you’re in voice, it plays a short goodbye sound so you notice you just left. It only plays on a real quit, never when minimising to the tray, and has its own switch (#325).",
            "Switching channels while in voice now has its own short sound instead of the connect sound, with its own switch and in both sound themes (#325).",
          ],
        },
        {
          title: "Improved",
          items: [
            "Mumcord starts faster, because the code before the first screen is about a third smaller. Settings, the setup wizard, watch together, screen sharing, the server browser and code highlighting only load when you open them (#323).",
            "Instead of an empty white window saying “Loading…” you now get a start screen. The logo sits on your theme with a slim loading bar and then fades into the app. With reduced motion it switches over without any movement (#323).",
            "The Plugins entry in the Settings sidebar shows how many updates and new optional permissions are waiting.",
            "Taller plugin cards don’t get a scrollbar of their own any more. They’re cut off with a soft fade, and “Show more” expands them.",
            "Screen readers read a replaced chat line as its card (for example “Card from Poll: Lunch at noon?”) and skip hidden lines.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Pasting with Ctrl+V works again on some Linux desktops.",
            "The “Change” link in the Settings sidebar’s “Active preset” card no longer sticks out of the card when the name is long (#321).",
            "The number field for simultaneously connected servers in Settings → Server isn’t stretched across the whole card any more (#320).",
            "In dialogs that swap their content, focus now stays in the dialog, so Escape and Tab keep working.",
            "If you close a profile card with Escape right after pressing a button in it, it opens again afterwards.",
          ],
        },
      ],
    },
    {
      version: "0.5.0",
      teaser: "Notification centre, all private messages in one place, blocking, several identities and import from Mumble.",
      summary: "A big update for chat and privacy. There’s a notification centre, all your private messages in one place and your own rules for who may write to you. You can block people, use several identities and move over from Mumble in a few clicks. Also new are a community relay for images and screen sharing, music and audio in the chat, a browser for public servers and a low-latency mode for making music together.",
      groups: [
        {
          title: "New",
          items: [
            "Behind the bell in the chat header (Ctrl+Shift+N) there’s now a notification centre. It collects everything that wants your attention from all connected servers. Mentions, replies, chat and message requests with Accept and Decline, invites to watch parties and screen shares, and servers that can’t be reached any more. One click takes you to the message.",
            "Do Not Disturb. One switch in quick settings, the settings and the tray menu silences notification sounds and pop-ups on all servers. Voice keeps working and unread messages keep counting. If you like, Mumcord follows the system’s Do Not Disturb on KDE Plasma, GNOME and Windows.",
            "The tray menu shows every connected server with its channel, plus Mute, Deafen and Do Not Disturb. From there you can move your voice to another server or channel and open your recent private chats. The tray icon shows when someone’s talking, when you’re muted and when there are unread messages.",
            "All private messages in one place. The Messages button at the top of the server bar lists every conversation from every connected server, with search, filters, pinning and muting. It replaces the Direct messages list under the channel tree. A person’s menu now starts with Send message, Join channel and Add friend.",
            "You decide who can message you privately, whether that’s everyone, friends only or nobody, per server if you like. People in your channel and conversations you’ve accepted always get through. Everyone else waits under Message requests, and Mumcord users can send you a chat request with a short note. The filtering happens on your side, so the sender isn’t told. You can also take back an accepted conversation later.",
            "Block people. Their private messages and requests disappear, their channel messages get collapsed, and their voice is muted for you. A block follows the person’s certificate, so it covers every server and a new name won’t get around it. Neither the server nor the person finds out. Settings → Privacy lists all your blocks.",
            "@channel and @all reach everyone in a channel and count like a personal mention. Other Mumble clients just see the words, and you can mute them per server.",
            "Audio and music in the chat. Direct links to audio files like mp3, ogg, wav or flac get a small player. Links to Spotify, SoundCloud and YouTube Music play in the service’s own player once you hit Play. Apple Music, Tidal, Deezer and Bandcamp get a card with a link. Nothing plays by itself, and with link previews off nothing gets loaded.",
            "mumble:// links in the chat turn into a card with the server, channel, ping and how many people are online, plus Join and Add to servers. A password in the link is never shown.",
            "Channels are easier to handle. Right-click a channel for a menu with Join, Follow, Copy channel link, Channel info and more. Channels show their user limit, like Raid (1/10), and full ones are dimmed. With the right permission you can drag people into another channel. Channel info shows the description, users, your permissions and linked channels.",
            "Low-latency mode for making music together (Beta). It’s about 40 instead of 100 milliseconds from mouth to ear, plus the network. It switches without reconnecting and works with standard servers. Headphones recommended.",
            "Audio per channel. “Audio for this channel…” gives a channel its own settings, with the presets Voice, Music and Jam. They kick in when you join, and your normal settings come back when you leave.",
            "Quick menus in the voice bar. Right-click the microphone or headphones for devices, volume and a level meter, or the connection info for voice quality and bitrate. The hang-up button gives you Leave voice (stay connected and keep chatting) or Disconnect from all servers.",
            "A server browser in the server bar lists public Mumble servers, with search and filters for country and ping. Connect saves and connects in one click. The list only loads when you open the browser.",
            "The server dialog is split into four tabs and has Test connection, which checks ping, server version and certificate without saving anything. Server info shows the version, limits, your permissions and the TLS certificate. Saved channel passwords show which channel they belong to.",
            "Several identities. Settings → Identity manages several certificates, with import, export, renaming and a default. Each server can use its own identity. Your current one becomes “Default”, and everything connects just like before.",
            "Import from Mumble. If the official Mumble client is installed, the setup wizard (or Settings → Servers) brings over your favourite servers, saved passwords, your certificate, audio devices and push-to-talk key. Nothing gets overwritten, Mumble’s files are only read, and you can undo the import.",
            "Community relay. Full-size images and screen sharing can go through a relay that a server’s community runs next to its Mumble server. It only passes the encrypted connection along and, if you like, hides your IP address from the other person. Screen sharing then works without a direct connection too. Voice never goes through the relay.",
            "On Windows Mumcord also comes as a portable zip. Unpack it, start it, no installation needed. Data and settings stay in the folder next to the program.",
            "You can hide the member column to give the chat the full width, with a button in the chat header or Ctrl+Shift+M. In a narrow window it slides in over the chat.",
            "Kicked or banned? Mumcord plays a sound for that, a slap for a kick and a slapstick kick for a ban. You can turn both off.",
            "Server info shows whether the server announces a relay or a Mumbot, and warns you when the relay has changed.",
            "Whisper and shout. Talk to chosen people or to everyone in a channel without moving there. Each target gets its own hold-to-talk key, and a banner above the chat shows who you’re talking to.",
            "Updates in the app. Mumcord checks for new versions, shows you what changed and installs them in one click. Every download is checked against its signature and checksums.",
            "Noise suppression comes in four levels, Light, Standard, Advanced (AI, beta, with the 2024 RNNoise model) and Off. Each one is explained behind a “?”.",
            "Global hotkeys in Settings → Hotkeys. Besides push-to-talk there are keys for mute, deafen, Do Not Disturb, joining and leaving voice, switching server or channel, the member column, quick settings and opening Mumcord. Nothing is set by default, and you can move a key that’s already taken in one click.",
            "Watch together opens a cinema view. The player sits on top with the channel chat below, the controls are on the picture, and a panel shows who’s in sync, buffering or behind. Leave the view and a mini player stays at the top of the chat.",
            "Screen sharing moved into the main column, with resolution, frame rate and a Stream details popover. Whoever’s sharing gets a control bar at the top of the chat with pause, sound, change window, viewers and stop.",
            "“Revoke chat consent…” in the person menu and in the private messages overview. After that, the person needs a new message request before their messages reach you again.",
          ],
        },
        {
          title: "Improved",
          items: [
            "The user panel under the channel list got a redesign. It keeps the same height in every state so the list above it never jumps, shows one clear status line and has a small menu arrow on every voice button.",
            "Quick settings are calmer now. One row per setting in clear groups, explanations behind a small ?, and the Beta group starts collapsed.",
            "With link previews off, they no longer just vanish. A quiet line under the message says what was hidden and takes you to the setting.",
            "“Run setup wizard again” in Settings → About walks you through setup once more. Your identity stays untouched, and only what you change gets saved.",
            "The packet inspector follows new packets, pauses when you scroll up, and only records while it’s open.",
            "The server and channel tree is a quarter wider by default, so longer channel names fit. Widths you’ve set yourself stay.",
            "Settings and the setup wizard got a redesign. There are ten groups with section cards and a search that also finds descriptions and synonyms. Badges mark Beta, Changed and Recommended, and Reset section puts a section back to its defaults. The wizard offers setup styles that make sensible choices for you in one go, and you pick the language from a searchable list.",
            "The channel header is tidier. An eye in front of the channel name shows whether you follow the channel and toggles it. The name opens a menu with Copy channel link, Channel password…, Channel info and Clear chat history….",
            "The person menu starts with Send message, Join ‹channel› and Add friend. If the channel is full or locked, Join tells you why.",
            "A new Mumcord logo. It’s an M made of two people, one in a cap and one in a beanie.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Your own messages never play the mention sound, never show a notification and don’t count as unread.",
            "The watch party respects “Show link previews and embeds”. With it off, nothing loads from YouTube or Twitch, and a hint takes you to the setting.",
            "Linux with PipeWire: the device lists show every input and output the way your desktop’s sound settings do. On a RØDECaster Pro II you get “System” and “Chat” instead of a single “USB Audio”.",
            "The server info window is now translated into all 24 languages.",
            "The channel password dialog no longer keeps popping up while someone else is in a protected channel. It only appears when you try to join yourself.",
            "With the desktop’s Do Not Disturb on, the hint in the user panel now sits behind a small ? instead of taking up a long extra line.",
            "The estimated bandwidth row in the voice quality panel no longer runs into its value in long languages.",
          ],
        },
      ],
      known: ["The Windows installer is still unsigned."],
    },
    {
      version: "0.4.4",
      teaser: "Copy and download code, save images with a right-click, clear the cache, and steadier voice under load.",
      summary: "An update for everyday chatting. Code blocks can be copied and downloaded and know more languages. You copy and save images with a right-click, and there’s a button to clear the cache. On top of that, voice crackles less under load, and copy and paste work reliably again.",
      groups: [
        {
          title: "New",
          items: [
            "Code blocks have Copy and Download buttons in their corner. The language after the three backticks, like sql, rust or php, gets highlighted as exactly that and shown in the corner. New ones include PHP, Ruby, Kotlin, Swift, Lua, PowerShell, cmd, Dockerfile, TOML, nginx and hex dumps.",
            "Right-click an image in the chat for copy image, save image, copy image address and open in the image viewer. The image viewer has the same buttons. Saving always keeps the original, so a GIF keeps its animation.",
            "Settings → Privacy shows how much space the caches take up and clears them with one button, or one at a time. Chat history, settings, servers, certificates, friends and notes are never touched.",
          ],
        },
        {
          title: "Improved",
          items: [
            "Voice crackles and drops out less under heavy load. Mumcord asks the system for real-time priority for capture and playback, and a short hiccup no longer restarts all audio. Connection info and the diagnostic file show dropouts, late packets and whether real-time audio is on.",
            "Large GIFs from GIPHY no longer slow the app down, because the chat shows a smaller version that fits.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Copying selected chat text works again. The right-click menu offers “Copy” first, Ctrl+C copies the plain text with its line breaks, and the selection stays visible.",
            "Pasted image data, like a Spectacle screenshot or “Copy image” in a browser, lands in the chat again on Linux.",
            "The Copy buttons on code blocks, in the packet inspector and for sharing themes now work on Linux too.",
            "Deleted chat history no longer comes back through history sync when you rejoin a channel.",
            "In the compact layout the theme card’s title no longer covers its thumbnail, and message cards stay put.",
          ],
        },
      ],
      known: ["The Windows installer is still unsigned."],
    },
    {
      version: "0.4.3",
      teaser: "Message cards for bots, paste images with Ctrl+V, and error banners you can close.",
      summary: "Message cards showed up earlier than planned. Bots and people can post compact cards with a status, an image and a link. Images from the clipboard now land in the chat too, the banner after a connection error doesn’t hang around forever, and messages sent right before disconnecting no longer get lost.",
      groups: [
        {
          title: "New",
          items: [
            "Message cards. Bots and people post a compact card with a title, a status colour (info, success, warning, error, always named in text too), an icon, formatted text, an image and a link. You write it as a simple [card] block. Official Mumble clients see the same message as readable text. Images only load with link previews on, and through Mumcord.",
          ],
        },
        {
          title: "Improved",
          items: [
            "Paste images from the clipboard. Ctrl+V with a screenshot, a “Copy image” from a browser or a copied image file attaches it just like a dropped image, within the same size limits.",
            "The banner after a connection error goes away after 60 seconds, or right away with ✕. It names the server and only comes back on the next failure. The server list keeps showing the error.",
            "The Linux installer only asks about gst-libav (for H.264 videos) if it’s missing, and installs it right away if you like. It also got a new look, with a banner, numbered steps with progress and a summary at the end.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Messages you send right before disconnecting or quitting no longer get lost. Mumcord first sends everything still waiting in the queue.",
          ],
        },
        {
          title: "For debugging",
          items: [
            "A hidden packet inspector. Click the version under Settings → About seven times to unlock it. In a window of its own it shows the Mumcord data being sent and received, with filters, counters and export as JSON or Markdown. It’s local only, nothing gets sent anywhere.",
          ],
        },
        {
          title: "For developers",
          items: [
            "The libraries for the Mumble protocol, voice, storage and direct connections go up on crates.io with every release. They’re mumcord-protocol, mumcord-codec, mumcord-audio, mumcord-store and mumcord-p2p, and Mumbot already builds on them.",
            "Every release gets a bill of materials (SBOM) of all libraries, and the third-party notices under Settings → About are generated automatically.",
          ],
        },
      ],
      known: ["The Windows installer is still unsigned."],
    },
    {
      version: "0.4.2",
      teaser: "YouTube fixed in the Linux AppImage, and no more flood of keychain prompts on macOS.",
      summary: "A small update with three fixes. YouTube plays in the Linux AppImage again, there’s no more flood of keychain prompts after updating on macOS, and people who join a channel later see a running screen share or watch party more reliably.",
      groups: [
        {
          title: "Fixed",
          items: [
            "YouTube videos in watch parties play in the Linux AppImage again instead of showing “This video can't be played in your browser”. The AppImage now ships the Opus audio parser YouTube needs.",
            "No more flood of keychain prompts after updating on macOS. A denied or failed keychain read isn’t repeated for every server list refresh, notification or reconnect any more, and the identity is read only once per session.",
            "If you join a voice channel while someone is sharing their screen or a watch party is running, you now see it more reliably. The announcement goes out a second time in case the server dropped the first one.",
          ],
        },
      ],
      known: ["The Windows installer is still unsigned."],
    },
    {
      version: "0.4.1",
      teaser: "Signed and notarized for macOS, connections fixed.",
      summary: "A small update, mostly for macOS. The builds are now signed and notarized by Apple, connections to servers on your home network work again, and Mumcord asks for the keychain a lot less often.",
      groups: [
        {
          title: "macOS",
          items: [
            "Connections work again, because Mumcord now asks for the Local Network permission. Without it, macOS 15 and later blocked connections to servers on your home network.",
            "When a connection fails, Mumcord gives you a clear reason in the app and in the log. For example “No route to host” with a pointer to System Settings → Privacy & Security → Local Network.",
            "Far fewer keychain prompts. Each saved secret is read only once per session, and Mumcord uses fewer keychain items. Items from older versions get merged the first time.",
            "The microphone prompt only shows up once, when the microphone is first used, and not while listing devices in the setup wizard or settings.",
            "The diagnostics page lists audio devices again, even when no audio is running.",
            "Signed and notarized by Apple. Mumcord opens without a Gatekeeper warning, and your answers to the microphone and keychain prompts stick across updates.",
          ],
        },
        {
          title: "Fixed",
          items: ["When two servers fail at the same time, their password and certificate prompts no longer collide."],
        },
      ],
      known: ["The Windows installer is still unsigned."],
    },
    {
      version: "0.4.0",
      teaser: "Several servers at once, your own themes, the overlay on Windows and watching together.",
      summary:
        "This wraps up Epic 2. You can be on several servers at once, build your own themes in light and dark, and the in-game overlay now runs on Windows too. You can reply in the chat, and Mumcord users get their first direct connections to each other, with a watch party and screen sharing.",
      groups: [
        {
          title: "Several servers at once",
          items: [
            "Up to 5 servers connected at once, adjustable from 1 to 15. You talk on one and read, write and get notified on all of them.",
            "Servers marked “Always connect at start” and the ones you had open last time connect by themselves. If a connection drops, each server reconnects on its own.",
            "Notifications and private messages show the server name, and you can mute notifications per server.",
            "“Join channel” works for friends on another server too, and mumble:// links to a connected server jump straight there.",
          ],
        },
        {
          title: "Themes and look",
          items: [
            "Your own themes from a few key colours, with presets and a live preview, each in a dark and a light version. Mumcord makes the second version itself and keeps the contrast readable.",
            "Pick themes as colour circles. You can save, rename and delete your own, and edit the light and dark versions side by side.",
            "Share themes as text. The chat shows a preview card, and one click applies the theme to the app or to a server.",
            "Each server can have its own theme if you like.",
            "This website’s look in the app, with glowing buttons, gradients, glass effects and a light film grain. You can switch it off.",
          ],
        },
        {
          title: "Polish and big servers",
          items: [
            "Themed dropdowns instead of the browser’s, and every input in the settings is neatly aligned.",
            "A slim progress bar runs under chat images while the full size loads.",
            "Big servers no longer freeze when they first show up, and there are new “Hide empty channels” and “Talking people first” switches.",
            "Sent messages show up right away, slightly grey until the server confirms them. If that fails, you can send them again or delete them.",
            "Profile comment with bold, italic, links and lists.",
            "A bitrate slider of its own, up to the highest value the server and Mumble allow.",
            "Wrong password? A window asks for the right one straight away and saves it if you like.",
            "People who only listen to a channel show up in the normal list with an ear icon instead of in a group of their own.",
            "Settings for a person, like volume and mute, sit collapsed in their profile, with a short hint if something’s been changed.",
            "Channels with a password. Mumcord asks for it and remembers it per server, and locked channels show a lock.",
            "Tooltips in the theme’s look instead of the grey system ones.",
          ],
        },
        {
          title: "Chat",
          items: [
            "Reply to messages, in channels and in private. A short quote comes along that also reads fine in the official Mumble client, and clicking it jumps to the original.",
            "On long messages the profile picture sits at the top next to the name, and both stay in view while you scroll.",
            "A reply to your message counts like an @mention.",
            "“> text” turns into a quote, and there’s a button for it too. “>_>” and similar smileys stay as they are.",
            "You can close the server’s welcome message and the channel description. They come back when they change.",
            "Right-click a link in the chat to copy or open it.",
            "Fixed: YouTube and Twitch videos play right in the chat in the released versions on Linux and macOS too.",
          ],
        },
        {
          title: "Connection quality",
          items: [
            "A person’s profile shows their connection at a glance (good, fair, weak). Expand it for ping, packet loss, bandwidth and UDP or TCP, for yourself too. A person’s menu shows just ping and transport. Admins also see the client and operating system.",
            "People with a weak connection get a small signal icon. You can switch it off.",
          ],
        },
        {
          title: "Overlay",
          items: [
            "The in-game overlay now works on Windows too, as a separate window over the game that you can click through. Nothing gets loaded into the game, so it also works in games with anti-cheat. Only exclusive fullscreen hides it.",
            "Checked: correct colours in HDR games, games from Flatpak Steam, and borderless fullscreen games on KDE and GNOME.",
            "Fixed: closing or updating Mumcord no longer crashes a running game.",
            "The in-game overlay also works in native Linux games that use OpenGL, like Project Hospital, Euro Truck Simulator 2 and Hearts of Iron IV. Mumcord shows you the right Steam launch option to copy, and it keeps working after updates.",
            "The overlay window is gone. If you used it, a one-time notice takes you to the in-game overlay settings.",
            "“Join game” also works for games that share their server address through Mumble Link.",
          ],
        },
        {
          title: "Straight from Mumcord to Mumcord",
          items: [
            "Direct, encrypted connections between Mumcord users over IPv6, your router’s port mapping or your own network, with nobody else’s server in between.",
            "Mumcord asks you once first, because the others get to see your IP address. You can change that in the settings.",
            "Full-size images arrive much faster this way. If no direct connection works, everything works like before.",
            "If you close the image viewer, the image keeps loading in the background. The × on the progress bar cancels it.",
          ],
        },
        {
          title: "Watching together (beta)",
          items: [
            "YouTube watch party. Everyone in the voice channel watches the same video at the same time, anyone can pause and seek, and there’s a shared playlist everyone can add to.",
            "Share a screen or a window with up to 8 viewers, at 720p and 30 frames per second by default. On Windows and macOS the shared app’s sound can come along if you like, on Linux there’s no sound.",
            "You start both from the Apps button in your voice channel’s chat.",
            "The watch party and shared screens run in floating windows inside the app that you can move, resize and collapse. A hint at the top of the chat shows what’s running in the channel.",
            "While you share your screen, a red bar with “End” makes that very clear, and the others see a red ring with “LIVE” around your picture.",
            "Anyone joining the channel later sees running watch parties and shared screens right away. A new watch party waits, paused, until someone hits Play.",
            "The sound of the video and the shared screen gets quieter while someone talks. You set how much.",
            "Short sounds when someone starts, joins or leaves a watch party and when someone shares their screen. You can switch each sound off separately.",
          ],
        },
        {
          title: "Installing on Linux and updates",
          items: [
            "Packages for Debian and Ubuntu (.deb), Fedora and openSUSE (.rpm), Arch (AUR: mumcord-bin) and the AppImage, each for x86_64 and ARM64.",
            "Install with one line in the terminal, with a menu entry and support for mumble:// links.",
            "“Start Mumcord when I log in” works on every system.",
            "If you like, Mumcord tells you when a new version is out. It asks GitHub at most once a day.",
          ],
        },
      ],
      known: [
        "Positional audio, game plugins, full-size images, watching together and screen sharing are still beta.",
        "On Windows, exclusive fullscreen hides the overlay. Set the game to borderless fullscreen or windowed mode.",
        "Screen sharing needs a direct connection. If none works, for example behind CGNAT, it isn’t available, and there’s deliberately no relay server. On Linux no sound gets shared, and on X11 only the whole screen.",
      ],
    },
    {
      version: "0.3.1",
      teaser: "Music quality and chat links fixed.",
      summary: "A small update with two fixes from the first few hours of 0.3.0.",
      groups: [
        {
          title: "Fixed",
          items: [
            "With Music quality on, people can hear you again. On servers with a high bandwidth limit your voice packets got too big and were lost, so the others only saw you flicker for a moment. Every packet now stays within Mumble’s size limit.",
            "Links in the chat open in the browser again, from the Linux AppImage too.",
          ],
        },
      ],
      known: [
        "If you close Mumcord while a game with the overlay is running, the game can crash. Close the game first or turn the in-game overlay off. This gets fixed in 0.4.0.",
        "Installers are still unsigned.",
      ],
    },
    {
      version: "0.3.0",
      teaser: "In-game overlay, positional audio, friends, shared history and 24 languages.",
      summary:
        "This wraps up Epic 1. Mumcord gets into your games with positional audio and an overlay, and Mumcord users can do a lot more together, from shared chat history to friends. On top of that, all 24 official EU languages.",
      groups: [
        {
          title: "In game",
          items: [
            "Positional audio (beta). Voices of people in the same game come from their direction and get quieter with distance. Positions come from Mumble Link or Mumble’s official game plugins, which you can switch one by one. Settings show where the positions are currently coming from.",
            "A “3D” icon shows who’s sending positional data right now, for official Mumble clients and yourself too. You can also switch positional audio in quick settings.",
            "In-game overlay on Linux, as a Vulkan layer with OpenGL as a fallback, in Steam and Proton games too. We tested it with Tyr and Supermarket Simulator, among others. You set it per game or globally to “On” or “Off”, it’s offered in the wizard, and it’s off by default. Before you turn it on, you get a note about anti-cheat.",
            "Some games get no in-game overlay by default, because their anti-cheat blocks or reports overlays. That’s VALORANT and League of Legends (Riot Vanguard), Call of Duty with Modern Warfare II/III, Warzone and Black Ops 6 (Ricochet), Counter-Strike 2 in FACEIT matches (FACEIT Anti-Cheat), PUBG: BATTLEGROUNDS (BattlEye) and Apex Legends (Easy Anti-Cheat). Mumcord shows you the reason, and turning it on needs an explicit confirmation.",
            "Overlay window on Linux and Windows. It’s transparent, click-through and always on top. You set corner, size and opacity, and switch it from the tray. It only shows people in your channel. On KDE Wayland Mumcord sets up the matching window rule in one click.",
            "“Now gaming”, if you want it. Others see what you’re playing, with the Steam picture and play time. Steam games that support it get “Join game”.",
          ],
        },
        {
          title: "Mumcord to Mumcord",
          items: [
            "Shared chat history. Mumcord clients pass on up to 7 days of channel history, so you can read what was said before you joined. Private messages are never included. Messages are marked “from …'s history”, don’t show up twice, and you can switch the whole thing off.",
            "When you’re reading further up, a “Jump to newest” button with a count takes you back down.",
            "A Mumcord badge shows who uses Mumcord, yourself included.",
            "Full-size images (beta). Official clients get a preview within the server limit, while Mumcord users load the whole image in the image viewer straight from the sender. Offering and loading can each be switched off.",
            "Friends are recognised by their certificate, across servers and renames too. The Friends list in the right column shows who’s online and in which channel. Your private history with friends is kept.",
          ],
        },
        {
          title: "People",
          items: [
            "Double-click a person to open the private chat. A single click pins their card, with buttons for private message and profile.",
            "New profile with banner, badge, music or game and all the settings for that person. Changes apply instantly, with a short “Saved”.",
            "The right-click menu on people has icons and switches instead of labels like “Mute” and “Unmute”.",
            "@mentions are clickable. Hover for a preview, click for the profile, right-click for the menu.",
            "“Join ‹channel›” in the menu of a person or a friend takes you to their channel. If the server doesn’t allow it, the reason shows up next to it.",
            "The right column has collapsible sections, “In ‹channel›”, “In other channels” with everyone else on the server, and “Friends”. Mumcord remembers what’s open. On the left, “Server overview” sits above the channel tree.",
          ],
        },
        {
          title: "Settings and comfort",
          items: [
            "All 24 official EU languages, the tray menu included. The picker lists each language under its own name and finds it by any of its names. The team did the translations without a native speaker checking them, so please report mistakes as an issue.",
            "A new wizard step shows what Mumcord connects to and when, before you choose about link previews. There’s a link to the full privacy statement.",
            "A click on the gear opens quick settings with previews, theme, overlay, sharing music and game, edit profile and register on the server. Positional audio and the other beta features have their own collapsible group.",
            "Settings have a search that jumps to the setting and highlights it. The sidebar stays put while you scroll.",
            "A new Accessibility section with visible keyboard hints, screen reader announcements and skip links, each with its own switch.",
            "“About” has links to the changelog and to reporting bugs and requesting features.",
            "Compatibility mode on KDE. A button sets up “Legacy X11 App Support” so mouse-button push-to-talk works in the background too.",
          ],
        },
        {
          title: "Fixed",
          items: [
            "Dropping and pasting images works reliably. You get a preview before sending, can send several images at once, and no more file:// links end up in the input.",
            "Sent images are sharp. They go up to 1920 px, PNG or JPEG depending on the image, and use the full server limit.",
            "Dragging a GIF to the favorites no longer stutters, and the favorites picker stays smooth even with lots of GIFs.",
          ],
        },
      ],
      known: [
        "Positional audio, the game plugins and full-size images are beta. How well they work depends on the game.",
        "The in-game overlay on Windows comes later, and until then Windows has the overlay window. There’s no overlay on macOS.",
        "“Join channel” for friends on another server comes with Epic 2, once Mumcord can be on several servers at once.",
        "Installers are still unsigned. Signing for Windows and macOS is prepared and starts once the certificates are set up.",
      ],
    },
    {
      version: "0.2.0",
      summary:
        "The chat does a lot more now. Links, videos, images and GIFs show up right in the chat, and there are @mentions, code highlighting and a formatting toolbar. From this version on Mumcord is licensed under the GNU AGPL v3.",
      groups: [
        {
          title: "Chat",
          items: [
            "Link previews with title, description and image. They’re on by default, you can switch them off in the wizard and in settings, and you can dismiss them per message.",
            "Cards for YouTube, Twitch and Spotify. The player only loads when you click it.",
            "External images and image links right in the chat. A click opens the image viewer with zoom and panning. The arrow keys flip through all images in the chat, and there’s “Save image”.",
            "GIFs. Giphy and Tenor links play inline, with a credit to the source. Right-click to save them as favorites and send them again from the GIF button. There’s no GIF search on purpose, since it would need an API key inside the app.",
            "@mentions with autocomplete. Mentions are highlighted, notify you even in quiet channels and have their own sound. Sound and notification have separate switches.",
            "Code blocks and inline code with syntax highlighting.",
            "Formatting toolbar and shortcuts, with Ctrl+B for bold, Ctrl+I italic, Ctrl+Shift+X strikethrough, Ctrl+E code and Ctrl+K link.",
            "Clean-up. Previews and images get deleted after a number of days you choose (default 7), and old chat history too if you want.",
          ],
        },
        {
          title: "Voice and audio",
          items: [
            "Voice activation with a manual threshold. There’s a slider over the live level meter, with a short hold so the ends of words don’t get cut off.",
            "“Now playing”, off by default. Other Mumcord users see the title, cover and progress of the music you’re listening to, and official clients see a line in your comment. Works on Linux and Windows, not on macOS yet.",
            "When the chosen audio device is gone, Mumcord no longer keeps restarting the streams and retries in the background instead.",
          ],
        },
        {
          title: "Small things",
          items: [
            "The settings button is a gear now.",
            "With push-to-talk, the microphone at the bottom left shows crossed out while you’re not holding the key.",
            "The chat you have open no longer flashes a brief unread count.",
          ],
        },
        {
          title: "License",
          items: [
            "From 0.2.0 on Mumcord is licensed under the GNU AGPL v3. Versions up to 0.1.1 stay MIT.",
          ],
        },
      ],
      known: [
        "Installers are still unsigned.",
        "“Now playing” doesn’t work on macOS yet.",
        "Positional audio, the overlay, “Now gaming”, shared chat history and friends follow in 0.3.0.",
      ],
    },
    {
      version: "0.1.1",
      summary: "A small update for everyone who listens to or plays music over Mumble. There’s now a music quality switch.",
      groups: [
        {
          title: "Voice and audio",
          items: [
            "New “Music quality” switch in Settings → Audio, off by default. Turn it on and the bitrate may go up to the server’s limit, at most 510 kbit/s instead of 96 kbit/s, and the Opus encoder is tuned for music instead of speech.",
            "With music quality on, noise suppression and automatic gain are off so the music doesn’t get distorted. Works best together with push-to-talk.",
            "The bitrate still adapts to packet loss and drops on a bad connection.",
          ],
        },
      ],
    },
    {
      version: "0.1.0",
      summary:
        "The first public alpha, the everyday client from Epic 1. It works with any standard Mumble server, with nothing to install on the server.",
      groups: [
        {
          title: "Connecting",
          items: [
            "Server bar with your saved servers. Add one by address or mumble:// link, then edit, reorder or remove it.",
            "mumble:// links from the browser open Mumcord and jump straight into the channel.",
            "The certificate gets checked against its fingerprint on first contact, and you get a clear warning if it changes.",
            "Automatic reconnect that brings back your channel, mute/deafen state and followed channels. After a restart Mumcord offers to put you back in your last voice channel.",
            "When you connect, you’re read-only at first (muted and deafened) until you join a channel. You can switch that off in settings.",
          ],
        },
        {
          title: "Channels and chat",
          items: [
            "Follow channels with the eye, or follow all of them from the server menu. Unread counts show up, for your own channel too.",
            "Chat with avatars and grouped messages, or a compact layout. Markdown works, and you can paste or drop images.",
            "Channel description and welcome message are pinned at the top of the chat.",
            "Collapsed and crowded channels show avatar stacks, and hovering gives you a profile preview.",
            "Right-click a person for profile, mute for me, volume 0–200 % and private message.",
            "Status icons with tooltips for guest, registered, muted, deafened, server-muted and suppressed.",
            "Big servers. Search with Ctrl+K, “Jump to my channel”, and a collapsed start from about 50 channels. Tested with 1000 people in 305 channels.",
            "Channel and member lists can be resized.",
          ],
        },
        {
          title: "Voice and audio",
          items: [
            "Press, talk, let go. Or use voice activation. Push-to-talk works with keys and mouse buttons, even in the background. On Wayland it goes through the shortcuts portal or compatibility mode.",
            "AI noise suppression, echo cancellation and automatic gain.",
            "The bitrate adapts to the network. Voice is encrypted and goes over UDP, with TCP as a fallback.",
            "Switch devices without reconnecting, and a microphone test that plays your own voice back to you.",
          ],
        },
        {
          title: "Comfort",
          items: [
            "Setup takes about a minute, covering identity, microphone and talk mode.",
            "Notifications for new messages as an in-app pop-up, a system notification, both, or none.",
            "Short sounds per event, including when you join and hang up.",
            "Tray icon and start at login, minimized if you like.",
            "Light and dark themes, in English, German and Spanish.",
            "Your identity lives in the system’s secure storage, with import and export as PKCS#12.",
            "Diagnostic file without chat contents or personal data. No telemetry.",
          ],
        },
      ],
      known: [
        "Installers are unsigned, so Windows SmartScreen and macOS Gatekeeper warn you on first start.",
        "One server connection at a time. Several servers come with Epic 2.",
        "Chat extras like link previews and @mentions follow in 0.2.0, positional audio, the overlay, shared chat history and friends in 0.3.0.",
      ],
    },
  ],
};

// Versions come from English; a version the translation lacks stays in English.
export const changelog = localized(source, (l) =>
  source.en.map((e) => bundles[l]?.changelog.find((t) => t.version === e.version) ?? e),
);

/** The changelog page's description: the page's own line plus what the newest version brings. */
export const changelogDescription = (lang: keyof typeof changelog, base: string) => {
  const newest = changelog[lang][0];
  return newest ? `${base} ${newest.version}: ${newest.teaser ?? newest.summary}` : base;
};

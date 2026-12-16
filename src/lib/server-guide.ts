// Step-by-step guide for hosting a standard Mumble server with Docker Compose. The compose file
// was tested against mumblevoip/mumble-server v1.5.735 (the version Mumcord's own tests use).
// Body strings may contain inline HTML (<code>, <strong>, <a>); they are written here, never user input.
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import type { GuideText } from "../i18n/bundle";
import { buildCompose, buildEnv, DEFAULTS } from "./compose";

// The compose and env files carry German or English comments; the other languages use English.
type Lang = "de" | "en";

export { IMAGE } from "./compose";
export const IMAGE_DOCS = "https://github.com/mumble-voip/mumble-docker";
export const MUMBLE_CLIENT = "https://www.mumble.info/downloads/";

export interface Snippet {
  file?: string;
  code: string;
}

export interface Step {
  id: string;
  title: string;
  body: string[];
  code?: Snippet[];
  after?: string[];
}

export interface Configurator {
  title: string;
  intro: string;
  jump: string;
  server: string;
  features: string;
  name: string;
  welcome: string;
  users: string;
  /** Label and hint per option of ServerOptions. */
  options: Record<"password" | "bigImages" | "longText" | "relay" | "webhook" | "music" | "history", [string, string]>;
  quality: { label: string; hint: string; standard: string; good: string; best: string };
  setup: string;
  download: string;
  regenerate: string;
  secrets: string;
  after: string;
  notes: Record<"ports" | "portsRelay" | "relay" | "relayRegistered" | "webhook" | "music" | "history" | "more", string>;
  modeCommand: string;
  needsMumbot: string;
  relayAccess: { label: string; registered: string; all: string };
  /** Titles of the one-command steps (STEP_IDS in compose.ts). */
  steps: Record<"folder" | "compose" | "env" | "configs" | "start" | "show", string>;
  copyAll: string;
  modeFiles: string;
  advanced: string;
  pluginLimit: string;
  pluginBurst: string;
  pluginHint: string;
}

export interface Guide {
  title: string;
  description: string;
  label: string;
  intro: string;
  facts: { value: string; label: string }[];
  stepsTitle: string;
  /** Short label of the hero button that jumps to the steps. */
  stepsCta: string;
  steps: Step[];
  troubleTitle: string;
  trouble: { q: string; a: string }[];
  copy: string;
  copied: string;
  more: string;
  configurator: Configurator;
}

const compose = (lang: Lang) => buildCompose(lang, DEFAULTS[lang]);
const env = (lang: Lang) => buildEnv(lang, DEFAULTS[lang]);

const source: Record<Lang, Guide> = {
  de: {
    title: "Eigenen Mumble-Server betreiben",
    description:
      "So setzt du mit Docker Compose deinen eigenen Mumble-Server für Mumcord auf, den alternativen Mumble-Client. Mit Ports, Einladungen und Backups.",
    label: "Anleitung",
    intro:
      "Mumcord läuft auf jedem ganz normalen Mumble-Server, was Besonderes brauchst du nicht. Mit Docker steht deiner in etwa 15 Minuten. Auch dann, wenn du so was zum ersten Mal machst.",
    facts: [
      { value: "64738", label: "Port, TCP und UDP" },
      { value: "1 Kern", label: "und 512 MB RAM reichen für Dutzende Leute" },
      { value: "0 €", label: "Open Source, zahlen musst du nur den Rechner" },
    ],
    stepsTitle: "Acht Schritte und ein optionaler",
    stepsCta: "Schritt für Schritt",
    steps: [
      {
        id: "rechner",
        title: "Einen Rechner aussuchen",
        body: [
          "Am bequemsten ist ein kleiner Linux-Server bei einem Hoster, ein „VPS“ für ein paar Euro im Monat. Der läuft rund um die Uhr und hat eine feste Adresse. Ein Rechner zu Hause oder ein Raspberry Pi tut's auch. Dann musst du allerdings im Router einen Port freigeben (Schritt 5).",
          "Rechenleistung braucht Mumble kaum. Wichtiger ist die Leitung, denn jede Person, die gerade spricht, verbraucht etwa 40–100 kbit/s.",
        ],
      },
      {
        id: "docker",
        title: "Docker installieren",
        body: [
          "Melde dich per SSH auf dem Server an. Unter Linux holt dir dieser Befehl Docker samt Compose. Auf Windows und macOS nimmst du stattdessen <a href=\"https://docs.docker.com/get-started/get-docker/\" rel=\"noopener\">Docker Desktop</a>.",
        ],
        code: [{ code: "curl -fsSL https://get.docker.com | sudo sh\ndocker compose version" }],
        after: ["Siehst du eine Versionsnummer, kann's losgehen."],
      },
      {
        id: "dateien",
        title: "Ordner und Passwort anlegen",
        body: [
          "Lege einen Ordner an und erzeuge ein zufälliges Passwort für den Admin-Zugang <code>SuperUser</code>:",
        ],
        code: [
          { code: "mkdir -p ~/mumble && cd ~/mumble\nopenssl rand -base64 24" },
          { file: ".env", code: env("de") },
        ],
        after: [
          "Die zweite Datei speicherst du als <code>.env</code> und setzt dort das erzeugte Passwort ein, zum Beispiel mit <code>nano .env</code>. Soll nicht jeder reinkommen, der die Adresse kennt? Dann trag bei <code>SERVER_PASSWORD</code> ein Passwort ein und gib es deinen Leuten. Zum Schluss noch <code>chmod 600 .env</code>, dann können andere Nutzer auf dem Rechner die Datei nicht lesen.",
        ],
      },
      {
        id: "compose",
        title: "Die docker-compose.yml",
        body: [
          "Diese Datei kommt als <code>docker-compose.yml</code> in denselben Ordner. Servername und Willkommenstext änderst du, wie du magst. Der Rest passt so.",
        ],
        code: [{ file: "docker-compose.yml", code: compose("de") }],
        after: [
          "Die letzten beiden Einstellungen sind für Mumcord da. Eingefügte Bilder dürfen größer sein, und lange Nachrichten werden nicht abgeschnitten. Alles andere stellst du nach demselben Muster <code>MUMBLE_CONFIG_…</code> ein. Was es gibt, steht in der <a href=\"https://github.com/mumble-voip/mumble-docker\" rel=\"noopener\">Doku des Images</a>.",
        ],
      },
      {
        id: "starten",
        title: "Starten und Port freigeben",
        body: ["Server starten und kurz ins Log schauen:"],
        code: [{ code: "docker compose up -d\ndocker compose logs -f   # Strg+C beendet nur die Anzeige" }],
        after: [
          "Taucht dort <code>Server listening on 0.0.0.0:64738</code>, läuft er. Jetzt muss der Port <strong>64738 für TCP und UDP</strong> von außen erreichbar sein:",
          "<strong>Server mit Firewall</strong> (zum Beispiel ufw): <code>sudo ufw allow 64738/tcp</code> und <code>sudo ufw allow 64738/udp</code>. Manche Hoster haben im Kundenmenü noch eine zweite Firewall. Die vergisst man gern.",
          "<strong>Rechner zu Hause:</strong> Richte im Router eine Portweiterleitung für 64738 TCP und UDP auf diesen Rechner ein.",
        ],
      },
      {
        id: "verbinden",
        title: "Mit Mumcord verbinden",
        body: [
          "Klick in Mumcord in der Server-Leiste auf <strong>+</strong> und gib die IP-Adresse oder den Namen deines Servers ein. Ein Name ist schöner als eine IP. Leg dafür bei deinem Domain-Anbieter einen A-Eintrag an, etwa <code>voice.example.org</code>, der auf die IP zeigt.",
          "Beim ersten Verbinden zeigt dir Mumcord den Fingerabdruck des Zertifikats. Keine Sorge, das ist normal. Der Server hat sich beim ersten Start selbst eins gebaut. Du bestätigst ihn einmal, und falls er sich später unerwartet ändert, warnt dich Mumcord.",
        ],
      },
      {
        id: "einladen",
        title: "Leute einladen",
        body: [
          "Schick deinen Leuten einen Link. Ein Klick öffnet Mumcord (oder einen anderen Mumble-Client) und verbindet sofort. Hängst du einen Kanalnamen an, landen sie gleich im richtigen Kanal:",
        ],
        code: [{ code: "mumble://voice.example.org\nmumble://voice.example.org/Zocken" }],
        after: [
          "Wer Mumcord noch nicht hat, bekommt es auf <a href=\"/#download\">mumcord.app</a>. Das Server-Passwort schickst du besser getrennt vom Link.",
        ],
      },
      {
        id: "kanaele",
        title: "Kanäle und Rechte einrichten",
        body: [
          "Kanäle anlegen und Rechte verteilen kann Mumcord erst mit Epic 4. Bis dahin brauchst du dafür einmal den offiziellen <a href=\"https://www.mumble.info/downloads/\" rel=\"noopener\">Mumble-Client</a>:",
        ],
        after: [
          "1. Mit dem Benutzernamen <code>SuperUser</code> und dem Passwort aus der <code>.env</code> verbinden.",
          "2. Rechtsklick auf den obersten Kanal → <strong>Hinzufügen</strong>. Das machst du für jeden Kanal, den du haben willst.",
          "3. Damit du nicht jedes Mal als SuperUser rein musst, verbinde dich mit Mumcord unter deinem eigenen Namen und klick unten links auf deinen Namen → <strong>Auf diesem Server registrieren</strong>. Dann als SuperUser im obersten Kanal → <strong>Bearbeiten</strong> → <strong>Gruppen</strong> und deinen Namen zur Gruppe <code>admin</code> hinzufügen.",
        ],
      },
      {
        id: "relay",
        title: "Optional: ein Relay für direkte Verbindungen",
        body: [
          "Manchmal erreichen sich zwei Leute nicht direkt. Damit Bildschirm teilen, Kameras und Bilder in voller Größe trotzdem klappen, kannst du neben dem Server das Relay <a href=\"/mumpeer\">mumpeer</a> laufen lassen. Außerdem sieht dann niemand die IP-Adresse des anderen. Der Inhalt bleibt Ende-zu-Ende verschlüsselt.",
          "Mumcord nutzt das Relay ab Version 0.5.0. Um den Rest kümmert sich der Relay-Bot <code>mumbot peer</code>. Er kündigt das Relay an und verteilt die Tokens.",
          "Schreib im Ordner des Servers ein gemeinsames Secret in die <code>.env</code> und hol dir die beiden Beispiel-Konfigurationen. In <code>mumpeer.toml</code> kommt bei <code>public_host</code> die Adresse deines Servers rein, in <code>bot.toml</code> der Fingerabdruck deines Mumble-Servers. Dann ergänzt du die Dienste von unten in der <code>docker-compose.yml</code> unter <code>services:</code> und trägst <code>mumpeer-data:</code> und <code>mumbot-data:</code> unter <code>volumes:</code> ein.",
        ],
        code: [
          { code: "echo \"PEER_API_SECRET=$(openssl rand -hex 32)\" >> .env\ncurl -fsSL -o mumpeer.toml https://raw.githubusercontent.com/Mumcord/mumbot/main/examples/peer-with-relay/mumpeer.example.toml\ncurl -fsSL -o bot.toml https://raw.githubusercontent.com/Mumcord/mumbot/main/examples/peer-with-relay/bot.example.toml" },
          { file: "docker-compose.yml", code: "  mumpeer:\n    image: ghcr.io/mumcord/mumpeer:0.5.1\n    restart: unless-stopped\n    environment:\n      MUMPEER_API_SECRET: ${PEER_API_SECRET:?PEER_API_SECRET}\n    ports: [\"443:443/udp\", \"443:443/tcp\"]\n    volumes:\n      - ./mumpeer.toml:/config/mumpeer.toml:ro\n      - mumpeer-data:/var/lib/mumpeer\n  mumbot:\n    image: ghcr.io/mumcord/mumbot:0.9.0\n    command: [\"peer\"]\n    restart: unless-stopped\n    depends_on: [mumble-server, mumpeer]\n    network_mode: \"service:mumpeer\"\n    environment:\n      MUMBOT_CONFIG: /config/bot.toml\n      MUMBOT_PEER_API_SECRET: ${PEER_API_SECRET:?PEER_API_SECRET}\n      SERVER_PASSWORD: ${SERVER_PASSWORD:-}\n    volumes:\n      - ./bot.toml:/config/bot.toml:ro\n      - mumbot-data:/data\n    healthcheck:\n      disable: true" },
        ],
        after: [
          "Starte alles mit <code>docker compose up -d</code> und mach zusätzlich Port 443 für UDP und TCP auf. Sitzt dort schon ein Webserver, nimm in <code>mumpeer.toml</code> andere Ports. Die API bleibt zwischen Relay und Bot.",
          "Beim ersten Start steht der Fingerabdruck des Relays im Log. Den kündigt der Bot an, weitergeben musst du sonst nichts. Mehr dazu auf der Seite zu <a href=\"/mumpeer\">mumpeer</a>.",
        ],
      },
    ],
    troubleTitle: "Pflege und Pannen",
    trouble: [
      {
        q: "Wie aktualisiere ich den Server?",
        a: "Trag in der <code>docker-compose.yml</code> bei <code>image:</code> die neue Version ein. Welche es gibt, siehst du auf <a href=\"https://hub.docker.com/r/mumblevoip/mumble-server/tags\" rel=\"noopener\">Docker Hub</a>. Dann <code>docker compose pull</code> und danach <code>docker compose up -d</code>. Kanäle und Registrierungen bleiben dabei erhalten.",
      },
      {
        q: "Wie mache ich ein Backup?",
        a: "Alles Wichtige liegt im Volume <code>mumble_data</code>. Du hältst den Server kurz an, packst das Volume ein und lässt ihn weiterlaufen. Also erst <code>docker compose stop</code>, dann <code>docker run --rm -v mumble_data:/data -v \"$PWD\":/backup alpine tar czf /backup/mumble-backup.tar.gz -C /data .</code> und zum Schluss <code>docker compose start</code>.",
      },
      {
        q: "Niemand kommt auf den Server.",
        a: "Fast immer ist der Port zu. Schau mit <code>docker compose ps</code>, ob der Container läuft. Danach prüfst du Firewall, Hoster-Firewall und Router (Schritt 5). Steht der Server bei dir zu Hause, kommst du von innen eventuell nicht über die öffentliche Adresse drauf. Teste dann mit der lokalen IP.",
      },
      {
        q: "Verbinden klappt, aber die Sprache ist verzögert.",
        a: "Meist ist dann nur TCP offen und UDP nicht. Mumcord weicht in dem Fall von selbst auf TCP aus. Das geht, ist aber langsamer. Gib also auch UDP 64738 frei.",
      },
      {
        q: "Ich habe das SuperUser-Passwort vergessen.",
        a: "Trag ein neues in die <code>.env</code> ein und führ <code>docker compose up -d</code> aus. Der Server liest es bei jedem Start neu ein.",
      },
    ],
    copy: "Kopieren",
    copied: "Kopiert",
    more: "Mehr Hilfe findest du im Wiki und in den Issues auf GitHub.",
    configurator: {
      title: "Konfigurator",
      intro: "Häkchen setzen, Namen eintragen, fertig. Heraus kommen deine `docker-compose.yml` und `.env`. Das läuft alles in deinem Browser, gesendet wird nichts.",
      steps: {
        folder: "Ordner anlegen",
        compose: "docker-compose.yml laden",
        env: "Passwörter erzeugen (.env)",
        configs: "Konfigurationen für Bots und Relay holen",
        start: "Starten",
        show: "Passwörter anzeigen und notieren",
      },
      copyAll: "Alles auf einmal kopieren",
      relayAccess: { label: "Relay für", registered: "Nur registrierte Nutzer", all: "Alle, auch Gäste" },
      needsMumbot: "Webhook, Relay-Bot, Musik und Verlauf laufen zusammen in einem Mumbot mit Modulen. Das kommt mit Mumbot 0.2.0.",
      modeCommand: "Ein Befehl",
      modeFiles: "Dateien selbst anlegen",
      advanced: "Erweitert",
      pluginLimit: "Versteckte Pakete pro Sekunde",
      pluginBurst: "Davon kurz hintereinander",
      pluginHint: "Über diese Plugin-Daten tauschen Mumcord-Clients Bilder, Chatverlauf und Watch-Party aus. Was über die Grenze geht, verwirft der Server, ohne Bescheid zu sagen. Standard sind 4 pro Sekunde, kurz bis 15. Mumcord bleibt mit 3 und 10 darunter. Mehr Spielraum hilft vor allem anderen Plugins.",
      jump: "Lieber klicken? Zum Konfigurator",
      server: "Server",
      features: "Funktionen",
      name: "Name des Servers",
      welcome: "Willkommenstext",
      users: "Höchstens gleichzeitig",
      quality: {
        label: "Höchste Bitrate",
        hint: "So viel darf eine Person höchstens senden. Standard reicht für Sprache. Gut passt zu Musik in Mumcords Musikqualität, Beste ist für Hi-Fi und gemeinsames Musizieren. Mehr Bitrate kostet mehr Upload am Server.",
        standard: "Standard",
        good: "Gut",
        best: "Beste",
      },
      options: {
        password: [
          "Server-Passwort",
          "Nur wer das Passwort kennt, kommt rein"
        ],
        bigImages: [
          "Große Bilder",
          "Bilder im Chat bis 1 MB statt 128 KB"
        ],
        longText: [
          "Lange Nachrichten",
          "Bis 10 000 statt 5000 Zeichen"
        ],
        relay: [
          "mumpeer-Relay",
          "Bildschirm teilen, Kameras und große Bilder auch hinter CGNAT, ohne dass jemand deine IP sieht"
        ],
        webhook: [
          "Mumbot-Webhook",
          "Meldungen aus Monitoring oder CI in einen Kanal"
        ],
        music: ["Mumbot-Musik", "MP3s per HTTP in einen Sprachkanal spielen, mit Warteschlange"],
        history: ["Mumbot-Verlauf", "Hebt den Kanal-Chat für Mumcord-Nutzer auf, die gerade weg waren. Private Nachrichten nie"]
      },
      setup: "Ordner und Konfigurationen",
      download: "Herunterladen",
      regenerate: "Neue Passwörter",
      secrets: "Die Passwörter in der `.env` hat eben dein Browser erzeugt. Sonst gibt's sie nirgends, also heb sie gut auf.",
      after: "Danach",
      notes: {
        ports: "Öffne Port 64738 für TCP und UDP.",
        portsRelay: "Öffne zusätzlich Port 443 für TCP und UDP.",
        relay: "In `mumpeer.toml` bei `public_host` die Adresse deines Servers eintragen, in `bot.toml` den Fingerabdruck deines Mumble-Servers.",
        webhook: "In `bot.toml` einen API-Schlüssel und die erlaubten Kanäle festlegen. Danach landet zum Beispiel ein `curl` an `http://127.0.0.1:8080/message` im Kanal.",
        more: "Unten gehen die Schritte jeden Teil genau durch.",
        music: "MP3s in den Ordner `media` legen und in `bot.toml` einen API-Schlüssel festlegen. Eine Anfrage an `http://127.0.0.1:8081` spielt sie dann im Kanal ab.",
        history: "In `bot.toml` festlegen, wie lange der Bot den Chat aufhebt. Dafür braucht er Leserechte in den Kanälen.",
        relayRegistered: "Mit „Nur registrierte Nutzer“ bekommen nur Leute Relay-Tokens, die auf dem Server registriert sind (Rechtsklick auf den eigenen Namen → Registrieren)."
      }
    },
  },
  en: {
    title: "Host your own Mumble server",
    description:
      "How to set up your own Mumble server with Docker Compose for Mumcord, the alternative Mumble client. Covers ports, invites and backups.",
    label: "Guide",
    intro:
      "Mumcord runs on any plain Mumble server, nothing special needed. With Docker yours is up in about 15 minutes, even if it's your first time doing this.",
    facts: [
      { value: "64738", label: "port, TCP and UDP" },
      { value: "1 core", label: "and 512 MB RAM handle dozens of people" },
      { value: "€0", label: "open source, you only pay for the machine" },
    ],
    stepsTitle: "Eight steps, plus one if you want it",
    stepsCta: "Step by step",
    steps: [
      {
        id: "machine",
        title: "Pick a machine",
        body: [
          "The easiest option is a small Linux server from a hosting provider, a “VPS” for a few euros a month. It runs around the clock and has a fixed address. A computer at home or a Raspberry Pi works too, but then you'll need to open a port on your router (step 5).",
          "Mumble barely needs any CPU. Your connection matters more, since each person talking uses about 40–100 kbit/s.",
        ],
      },
      {
        id: "docker",
        title: "Install Docker",
        body: [
          "Log in to the server over SSH. On Linux this command gets you Docker with Compose. On Windows and macOS grab <a href=\"https://docs.docker.com/get-started/get-docker/\" rel=\"noopener\">Docker Desktop</a> instead.",
        ],
        code: [{ code: "curl -fsSL https://get.docker.com | sudo sh\ndocker compose version" }],
        after: ["If you see a version number, you're good to go."],
      },
      {
        id: "files",
        title: "Create a folder and a password",
        body: ["Create a folder and generate a random password for the admin account <code>SuperUser</code>:"],
        code: [
          { code: "mkdir -p ~/mumble && cd ~/mumble\nopenssl rand -base64 24" },
          { file: ".env", code: env("en") },
        ],
        after: [
          "Save the second file as <code>.env</code> and paste in the generated password, for example with <code>nano .env</code>. Don't want just anyone with the address getting in? Set a <code>SERVER_PASSWORD</code> and give it to your people. Finally, <code>chmod 600 .env</code> keeps other users on the machine out of the file.",
        ],
      },
      {
        id: "compose",
        title: "The docker-compose.yml",
        body: [
          "This one goes into the same folder as <code>docker-compose.yml</code>. Change the server name and welcome text however you like. The rest is fine as it is.",
        ],
        code: [{ file: "docker-compose.yml", code: compose("en") }],
        after: [
          "The last two settings are there for Mumcord. Pasted images can be bigger, and long messages don't get cut off. Every other setting uses the same <code>MUMBLE_CONFIG_…</code> pattern, and the <a href=\"https://github.com/mumble-voip/mumble-docker\" rel=\"noopener\">image documentation</a> lists them all.",
        ],
      },
      {
        id: "start",
        title: "Start it and open the port",
        body: ["Start the server and take a quick look at the log:"],
        code: [{ code: "docker compose up -d\ndocker compose logs -f   # Ctrl+C only stops the output" }],
        after: [
          "When it says <code>Server listening on 0.0.0.0:64738</code>, it's running. Now port <strong>64738 for TCP and UDP</strong> needs to be reachable from outside:",
          "<strong>Server with a firewall</strong> (for example ufw): <code>sudo ufw allow 64738/tcp</code> and <code>sudo ufw allow 64738/udp</code>. Some providers have a second firewall in their customer panel. That one's easy to forget.",
          "<strong>Computer at home:</strong> on your router, forward port 64738 TCP and UDP to this computer.",
        ],
      },
      {
        id: "connect",
        title: "Connect with Mumcord",
        body: [
          "In Mumcord, click <strong>+</strong> in the server bar and enter your server's IP address or name. A name beats an IP. Create an A record at your domain provider, such as <code>voice.example.org</code>, pointing to the IP.",
          "The first time you connect, Mumcord shows you the certificate's fingerprint. Don't worry, that's normal. The server made its own certificate on first start. Confirm it once, and if it ever changes unexpectedly, Mumcord will warn you.",
        ],
      },
      {
        id: "invite",
        title: "Invite people",
        body: [
          "Send your people a link. One click opens Mumcord (or any other Mumble client) and connects right away. Add a channel name at the end and they land straight in that channel:",
        ],
        code: [{ code: "mumble://voice.example.org\nmumble://voice.example.org/Gaming" }],
        after: [
          "Anyone who doesn't have Mumcord yet can get it at <a href=\"/en#download\">mumcord.app</a>. Better send the server password separately from the link.",
        ],
      },
      {
        id: "channels",
        title: "Set up channels and permissions",
        body: [
          "Mumcord only learns to create channels and hand out permissions with Epic 4. Until then you'll need the official <a href=\"https://www.mumble.info/downloads/\" rel=\"noopener\">Mumble client</a> for this, just once:",
        ],
        after: [
          "1. Connect with the username <code>SuperUser</code> and the password from <code>.env</code>.",
          "2. Right-click the top channel → <strong>Add</strong>. Repeat for every channel you want.",
          "3. So you don't have to log in as SuperUser every time, connect with Mumcord under your own name and click your name at the bottom left → <strong>Register on this server</strong>. Then, as SuperUser, go to the top channel → <strong>Edit</strong> → <strong>Groups</strong> and add your name to the <code>admin</code> group.",
        ],
      },
      {
        id: "relay",
        title: "Optional: a relay for direct connections",
        body: [
          "Sometimes two people can't reach each other directly. To keep screen sharing, cameras and full-size images working anyway, you can run the <a href=\"/en/mumpeer\">mumpeer</a> relay next to the server. It also means nobody sees the other person's IP address. The content stays end-to-end encrypted.",
          "Mumcord uses the relay from version 0.5.0. The relay bot <code>mumbot peer</code> takes care of the rest. It announces the relay and hands out the tokens.",
          "In the server's folder, write a shared secret into <code>.env</code> and fetch the two example configs. In <code>mumpeer.toml</code>, put your server's address under <code>public_host</code>. In <code>bot.toml</code>, put your Mumble server's fingerprint. Then add the services below to <code>docker-compose.yml</code> under <code>services:</code>, and <code>mumpeer-data:</code> and <code>mumbot-data:</code> under <code>volumes:</code>.",
        ],
        code: [
          { code: "echo \"PEER_API_SECRET=$(openssl rand -hex 32)\" >> .env\ncurl -fsSL -o mumpeer.toml https://raw.githubusercontent.com/Mumcord/mumbot/main/examples/peer-with-relay/mumpeer.example.toml\ncurl -fsSL -o bot.toml https://raw.githubusercontent.com/Mumcord/mumbot/main/examples/peer-with-relay/bot.example.toml" },
          { file: "docker-compose.yml", code: "  mumpeer:\n    image: ghcr.io/mumcord/mumpeer:0.5.1\n    restart: unless-stopped\n    environment:\n      MUMPEER_API_SECRET: ${PEER_API_SECRET:?PEER_API_SECRET}\n    ports: [\"443:443/udp\", \"443:443/tcp\"]\n    volumes:\n      - ./mumpeer.toml:/config/mumpeer.toml:ro\n      - mumpeer-data:/var/lib/mumpeer\n  mumbot:\n    image: ghcr.io/mumcord/mumbot:0.9.0\n    command: [\"peer\"]\n    restart: unless-stopped\n    depends_on: [mumble-server, mumpeer]\n    network_mode: \"service:mumpeer\"\n    environment:\n      MUMBOT_CONFIG: /config/bot.toml\n      MUMBOT_PEER_API_SECRET: ${PEER_API_SECRET:?PEER_API_SECRET}\n      SERVER_PASSWORD: ${SERVER_PASSWORD:-}\n    volumes:\n      - ./bot.toml:/config/bot.toml:ro\n      - mumbot-data:/data\n    healthcheck:\n      disable: true" },
        ],
        after: [
          "Start it all with <code>docker compose up -d</code> and also open port 443 for UDP and TCP. If a web server already sits there, pick other ports in <code>mumpeer.toml</code>. The API stays between relay and bot.",
          "On first start the relay's fingerprint shows up in the log. The bot announces it, so there's nothing else to share. More on the <a href=\"/en/mumpeer\">mumpeer</a> page.",
        ],
      },
    ],
    troubleTitle: "Upkeep and troubleshooting",
    trouble: [
      {
        q: "How do I update the server?",
        a: "Put the new version after <code>image:</code> in <code>docker-compose.yml</code>. <a href=\"https://hub.docker.com/r/mumblevoip/mumble-server/tags\" rel=\"noopener\">Docker Hub</a> lists the available ones. Then run <code>docker compose pull</code> and <code>docker compose up -d</code>. Your channels and registrations stay.",
      },
      {
        q: "How do I make a backup?",
        a: "Everything that matters lives in the <code>mumble_data</code> volume. You stop the server for a moment, pack up the volume and start it again. So first <code>docker compose stop</code>, then <code>docker run --rm -v mumble_data:/data -v \"$PWD\":/backup alpine tar czf /backup/mumble-backup.tar.gz -C /data .</code> and finally <code>docker compose start</code>.",
      },
      {
        q: "Nobody can reach the server.",
        a: "It's almost always a closed port. Check with <code>docker compose ps</code> that the container is running, then look at the firewall, your provider's firewall and your router (step 5). If the server sits at home, you might not reach the public address from inside your own network. Test with the local IP instead.",
      },
      {
        q: "Connecting works, but voice lags.",
        a: "Usually that means TCP is open but UDP isn't. Mumcord then falls back to TCP by itself, which works but is slower. Open UDP 64738 too.",
      },
      {
        q: "I forgot the SuperUser password.",
        a: "Put a new one in <code>.env</code> and run <code>docker compose up -d</code>. The server picks it up on every start.",
      },
    ],
    copy: "Copy",
    copied: "Copied",
    more: "Need more help? Check the wiki and the issues on GitHub.",
    configurator: {
      title: "Configurator",
      intro: "Tick some boxes, type a name, done. Out come your `docker-compose.yml` and `.env`. It all happens in your browser, nothing gets sent anywhere.",
      steps: {
        folder: "Create a folder",
        compose: "Fetch docker-compose.yml",
        env: "Make the passwords (.env)",
        configs: "Fetch the bot and relay configs",
        start: "Start",
        show: "Show the passwords and note them",
      },
      copyAll: "Copy everything at once",
      relayAccess: { label: "Relay for", registered: "Registered users only", all: "Everyone, guests too" },
      needsMumbot: "Webhook, relay bot, music and history run together as one Mumbot with modules. That comes with Mumbot 0.2.0.",
      modeCommand: "One command",
      modeFiles: "Create the files yourself",
      advanced: "Advanced",
      pluginLimit: "Hidden packets per second",
      pluginBurst: "Of those in a quick burst",
      pluginHint: "Mumcord clients swap images, chat history and the watch party through this plugin data. Anything over the limit gets dropped by the server without a word. The default is 4 per second, briefly up to 15. Mumcord stays below that with 3 and 10. More room mainly helps other plugins.",
      jump: "Rather click? To the configurator",
      server: "Server",
      features: "Features",
      name: "Server name",
      welcome: "Welcome text",
      users: "At most at once",
      quality: {
        label: "Highest bitrate",
        hint: "The most one person may send. Standard is enough for speech. Good fits music in Mumcord's music quality, Best is for hi-fi and playing music together. More bitrate needs more upload on the server.",
        standard: "Standard",
        good: "Good",
        best: "Best",
      },
      options: {
        password: [
          "Server password",
          "Only people who know the password get in"
        ],
        bigImages: [
          "Large images",
          "Images in chat up to 1 MB instead of 128 KB"
        ],
        longText: [
          "Long messages",
          "Up to 10,000 instead of 5000 characters"
        ],
        relay: [
          "mumpeer relay",
          "Screen sharing, cameras and large images even behind CGNAT, without anyone seeing your IP"
        ],
        webhook: [
          "Mumbot webhook",
          "Messages from monitoring or CI into a channel"
        ],
        music: ["Mumbot music", "Play MP3s into a voice channel over HTTP, with a queue"],
        history: ["Mumbot history", "Keeps channel chat for Mumcord users who were away. Never private messages"]
      },
      setup: "Folder and configs",
      download: "Download",
      regenerate: "New passwords",
      secrets: "Your browser just made the passwords in `.env`. They don't exist anywhere else, so keep them safe.",
      after: "Then",
      notes: {
        ports: "Open port 64738 for TCP and UDP.",
        portsRelay: "Also open port 443 for TCP and UDP.",
        relay: "Put your server's address under `public_host` in `mumpeer.toml`, and your Mumble server's fingerprint in `bot.toml`.",
        webhook: "Set an API key and the allowed channels in `bot.toml`. After that, a `curl` to `http://127.0.0.1:8080/message` lands in the channel.",
        more: "The steps below go through every part in detail.",
        music: "Drop MP3s into the `media` folder and set an API key in `bot.toml`. A request to `http://127.0.0.1:8081` then plays them in the channel.",
        history: "Set in `bot.toml` how long the bot keeps the chat. It needs read access to the channels.",
        relayRegistered: "With “Registered users only” only people registered on the server get relay tokens (right-click your own name → Register)."
      }
    },
  },
};

// Words from the translation; the code snippets always come from English.
// Links to English pages in the English text point to the reader's own language instead.
const relink = (lang: string, list: string[]) => list.map((s) => s.replaceAll('href="/en#', `href="/${lang}#`).replaceAll('href="/en/', `href="/${lang}/`));

const mergeGuide = (lang: string, en: Guide, tr: GuideText | undefined): Guide => {
  if (!tr) return { ...en, steps: en.steps.map((s) => ({ ...s, body: relink(lang, s.body), after: s.after && relink(lang, s.after) })) };
  const { steps: _steps, configurator: cfg, ...words } = tr;
  return {
    ...en,
    ...words,
    // Parts of the configurator added after a translation was made come from English.
    configurator: {
      ...en.configurator,
      ...cfg,
      options: { ...en.configurator.options, ...cfg?.options },
      quality: { ...en.configurator.quality, ...cfg?.quality },
      notes: { ...en.configurator.notes, ...cfg?.notes },
      steps: { ...en.configurator.steps, ...cfg?.steps },
      relayAccess: { ...en.configurator.relayAccess, ...cfg?.relayAccess },
    },
    steps: en.steps.map((s) => {
      const ts = tr.steps.find((x) => x.id === s.id);
      const body = ts?.body ?? s.body;
      const after = s.after && (ts?.after ?? s.after);
      return { ...s, title: ts?.title ?? s.title, body: relink(lang, body), after: after && relink(lang, after) };
    }),
  };
};

export const guides = localized(source, (l) => mergeGuide(l, source.en, bundles[l]?.server));

/** The example server name and welcome text of the configurator, in the page's language. */
export function serverDefaults(lang: string): { name: string; welcome: string } {
  const base = DEFAULTS[lang === "de" ? "de" : "en"];
  const tr = (bundles as Record<string, { serverDefaults?: { name?: string; welcome?: string } } | undefined>)[lang]?.serverDefaults;
  return { name: tr?.name || base.name, welcome: tr?.welcome || base.welcome };
}

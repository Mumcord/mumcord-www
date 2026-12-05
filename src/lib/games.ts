// Content of the games page: what the overlay does per platform, the games where the in-game
// overlay stays off by default, and which games deliver positions for positional audio.
// Sources: the app spec (FR-1.42, FR-1.46b, QA.54–QA.74), the app's overlay blocklist
// (crates/engine/src/ingame_overlay/blocklist.json) and Mumble's plugin folder at the server
// version the guide uses (plugins/CMakeLists.txt, retracted plugins left out).
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import type { BlockedText, GamesText } from "../i18n/bundle";

export type Support = "yes" | "later" | "no";

/** The next feature release. Once its GitHub release is out, the page shows the `next` state. */
export const NEXT_VERSION = "0.4.0";

export interface OverlayRow {
  title: string;
  linux: Support;
  windows: Support;
  macos: Support;
  note?: string;
  /** What changes with NEXT_VERSION; its note replaces the current one. */
  next?: { linux?: Support; windows?: Support; macos?: Support; note?: string };
  /** The row goes away with NEXT_VERSION. */
  goneInNext?: boolean;
}

export interface BlockedGame {
  name: string;
  antiCheat: string;
  reason: string;
  source: string;
}

export interface PluginGame {
  name: string;
  note?: string;
}

export interface GamesPage {
  title: string;
  description: string;
  label: string;
  intro: string;
  toc: { overlay: string; blocked: string; tested: string; positional: string };
  support: Record<Support, string>;
  overlayTitle: string;
  overlayBody: string;
  feature: string;
  overlayRows: OverlayRow[];
  /** Shown until NEXT_VERSION is out, which fixes it. */
  overlayWarning: string;
  /** Texts that replace the current ones once NEXT_VERSION is out. */
  next: { overlayBody: string; blockedBody: string };
  testedTitle: string;
  testedBody: string;
  tested: string[];
  notWorkingTitle: string;
  notWorking: string[];
  testedAsk: string;
  blockedTitle: string;
  blockedBody: string;
  antiCheat: string;
  sourceLabel: string;
  positionalTitle: string;
  positionalBody: string;
  linkTitle: string;
  linkBody: string;
  pluginsTitle: string;
  pluginsBody: string;
  pluginsNote: string;
  pluginsSource: string;
  plugins: PluginGame[];
  askTitle: string;
  askBody: string;
  ask: string;
  bug: string;
}

export const PLUGINS_URL = "https://github.com/mumble-voip/mumble/tree/v1.5.735/plugins";

const blockedSources = {
  valorant: "https://support.riotgames.com/valorant/performance/what-is-vanguard",
  lol: "https://support-leagueoflegends.riotgames.com/hc/articles/24169857932435",
  cod: "https://www.pcgamer.com/au/call-of-duty-is-getting-kernel-level-anti-cheat/",
  cs2: "https://support.faceit.com/hc/en-us/articles/9394666828188",
  pubg: "https://massivelyop.com/?p=152613",
  apex: "https://forums.ea.com/discussions/apex-legends-technical-issues-en/untrusted-file-system/5344185",
};

// Game names are the same in both languages; only the notes differ.
const pluginNames = [
  "Age of Chivalry",
  "Among Us",
  "ArmA 2",
  "Battlefield 1",
  "Battlefield 1942",
  "Battlefield 2",
  "Battlefield 2142",
  "Battlefield 3",
  "Battlefield 4",
  "Battlefield: Bad Company 2",
  "Battlefield Heroes",
  "Blacklight: Retribution",
  "Borderlands",
  "Borderlands 2",
  "Breach",
  "Call of Duty 2",
  "Call of Duty 4",
  "Call of Duty: World at War",
  "Call of Duty: Modern Warfare 2 (2009)",
  "Counter-Strike 1.6",
  "Dystopia",
  "Enemy Territory: Quake Wars",
  "Final Fantasy XIV",
  "Garry's Mod",
  "Grand Theft Auto IV",
  "Grand Theft Auto: San Andreas",
  "Grand Theft Auto V",
  "Guild Wars",
  "Insurgency: Modern Infantry Combat",
  "Just Cause 2",
  "League of Legends",
  "Lord of the Rings Online",
  "Quake Live",
  "Rocket League",
  "Source Engine",
  "Sub Rosa",
  "Unreal Tournament",
  "Unreal Tournament 2004",
  "Unreal Tournament 3",
  "Wolfenstein: Enemy Territory",
  "World of Warcraft",
];

const pluginNotes: Record<"de" | "en", Record<string, string>> = {
  de: {
    "Battlefield 4": "32 und 64 Bit",
    "Call of Duty: Modern Warfare 2 (2009)": "Mehrspieler und Special Ops",
    "League of Legends": "Vorsicht: läuft heute mit Riot Vanguard",
    "Source Engine": "Left 4 Dead 1 und 2, unter Linux weitere Source-Spiele",
    "World of Warcraft": "32 und 64 Bit",
  },
  en: {
    "Battlefield 4": "32 and 64 bit",
    "Call of Duty: Modern Warfare 2 (2009)": "multiplayer and Special Ops",
    "League of Legends": "careful: runs with Riot Vanguard today",
    "Source Engine": "Left 4 Dead 1 and 2, more Source games on Linux",
    "World of Warcraft": "32 and 64 bit",
  },
};

const plugins = (notes: Record<string, string>): PluginGame[] => pluginNames.map((name) => ({ name, note: notes[name] }));

const source: Record<"de" | "en", GamesPage> = {
  de: {
    title: "Spiele",
    description:
      "Was das Mumcord-Overlay unter Linux, Windows und macOS kann, in welchen Spielen es aus bleibt und welche Spiele Positional Audio liefern.",
    label: "Im Spiel",
    intro:
      "Mit 0.3.0 kommt Mumcord mit ins Spiel. Ein Overlay zeigt dir, wer gerade redet, und mit Positional Audio hörst du die anderen aus ihrer Richtung. Hier steht, was wo schon geht und was (noch) nicht.",
    toc: { overlay: "Overlay", blocked: "Overlay aus", tested: "Getestet", positional: "Positional Audio" },
    support: { yes: "ja", later: "später", no: "nein" },
    overlayTitle: "Overlay nach System",
    overlayBody:
      "Es gibt zwei Overlays. Eins sitzt direkt im Spiel, das andere ist ein schwebendes Fenster über allem. Beide zeigen nur Leute aus deinem Kanal. Ist das Overlay im Spiel aus oder klappt es nicht, springt das Fenster ein.",
    feature: "Funktion",
    overlayRows: [
      {
        title: "Overlay im Spiel",
        linux: "yes",
        windows: "later",
        macos: "no",
        next: {
          windows: "yes",
          note: "Unter Linux ein Vulkan-Layer wie MangoHud, mit OpenGL als Ausweichweg. Unter Windows ein eigenes Fenster über dem Spiel, durch das du durchklicken kannst. Es lädt nichts ins Spiel, ist im exklusiven Vollbild aber unsichtbar.",
        },
        note: "Unter Linux ein Vulkan-Layer wie MangoHud, mit OpenGL als Ausweichweg. Unter Windows kommt es mit 0.4.0, als eigenes Fenster über dem Spiel, durch das du durchklicken kannst. Es lädt nichts ins Spiel, ist im exklusiven Vollbild aber unsichtbar.",
      },
      {
        title: "Steam- und Proton-Spiele",
        linux: "yes",
        windows: "later",
        macos: "no",
        note: "Steam als Flatpak geht noch nicht.",
        next: { windows: "yes", note: "Steam als Flatpak geht jetzt auch." },
      },
      {
        title: "Startet von selbst mit dem Spiel",
        linux: "yes",
        windows: "later",
        macos: "no",
        note: "Global „An“ oder „Aus“, mit Ausnahmen pro Spiel. Du wählst das im Wizard, ab Werk ist es aus.",
        next: { windows: "yes" },
      },
      {
        title: "Pro Spiel einstellbar",
        linux: "yes",
        windows: "later",
        macos: "no",
        note: "An oder aus, Position, Größe, Deckkraft und Inhalt. Bevor du es einschaltest, gibt's einen Hinweis zu Anti-Cheat.",
        next: { windows: "yes" },
      },
      {
        title: "Aus bei Spielen mit strengem Anti-Cheat",
        linux: "yes",
        windows: "no",
        macos: "no",
        note: "Die Liste steht weiter unten. Einschalten geht dort nur, wenn du es ausdrücklich bestätigst. Windows braucht die Liste nicht, weil das Overlay das Spiel dort nicht anrührt und auch mit Anti-Cheat geht.",
      },
      {
        title: "HDR-Bildschirme",
        linux: "later",
        windows: "later",
        macos: "no",
        note: "Auf HDR-Ausgaben (HDR10/PQ) sind die Farben des Overlays im Spiel noch daneben.",
        next: { linux: "yes", windows: "yes", note: "Die Farben des Overlays stimmen jetzt auch auf HDR-Ausgaben (HDR10/PQ)." },
      },
      {
        title: "Overlay-Fenster",
        linux: "yes",
        windows: "yes",
        macos: "no",
        note: "Durchsichtig, durchklickbar und immer obenauf. Ecke, Größe und Deckkraft stellst du selbst ein. Läuft unter X11 und Wayland, und unter KDE Wayland legt Mumcord die Fensterregel mit einem Klick an. Mit 0.4.0 fällt das Overlay-Fenster weg, dann gibt's nur noch das Overlay im Spiel.",
        goneInNext: true,
      },
      {
        title: "Im Tray und in den Schnelleinstellungen schaltbar",
        linux: "yes",
        windows: "yes",
        macos: "no",
      },
    ],
    overlayWarning:
      "Ein bekannter Fehler, den 0.4.0 behebt. Schließt du Mumcord, während ein Spiel mit Overlay läuft, kann das Spiel abstürzen. Mach also erst das Spiel zu oder schalte das Overlay im Spiel aus.",
    next: {
      overlayBody:
        "Das Overlay zeigt dir beim Spielen, wer in deinem Kanal redet. Unter Linux sitzt es direkt im Spiel, unter Windows ist es ein Fenster über dem Spiel, durch das du durchklicken kannst.",
      blockedBody:
        "Diese Spiele sperren oder melden Programme, die ins Spiel zeichnen. Unter Linux bleibt das Overlay im Spiel dort deshalb standardmäßig aus, auch wenn du es global an hast, und Mumcord sagt dir, warum. Unter Windows spielt die Liste keine Rolle, weil das Overlay das Spiel dort nicht anrührt. Wir pflegen die Liste von Hand und aktualisieren sie mit jedem Release.",
    },
    testedTitle: "Getestete Spiele",
    testedBody: "Unter Linux haben wir das Overlay im Spiel mit diesen Spielen ausprobiert:",
    tested: ["Tyr", "Supermarket Simulator", "Die Gilde 1 Remake: Europa 1410", "Stronghold 4 (Demo)", "Escape from Duckov", "Sid Meier's Civilization VII", "theHunter: Call of the Wild", "GG-Party", "Train Sim World 6", "Ready or Not", "Big Ambitions", "Grand Theft Auto V Enhanced", "No Man's Sky", "TCG Card Shop Simulator", "Tropico 6", "Workers & Resources: Soviet Republic", "ARC Raiders"],
    notWorkingTitle: "Geht noch nicht",
    notWorking: ["Project Hospital", "Euro Truck Simulator 2", "Hearts of Iron IV"],
    testedAsk: "Läuft es bei dir in einem anderen Spiel, oder hakt was? Schreib's in ein Issue, dann kommt das Spiel auf die Liste.",
    blockedTitle: "Hier bleibt das Overlay im Spiel aus",
    blockedBody:
      "Diese Spiele sperren oder melden Programme, die ins Spiel zeichnen. Deshalb bleibt das Overlay im Spiel dort standardmäßig aus, auch wenn du es global an hast, und Mumcord sagt dir, warum. Das Overlay-Fenster geht trotzdem. Wir pflegen die Liste von Hand und aktualisieren sie mit jedem Release.",
    antiCheat: "Anti-Cheat",
    sourceLabel: "Quelle",
    positionalTitle: "Positional Audio (Beta)",
    positionalBody:
      "Wer im selben Spiel ist, klingt aus der Richtung, in der er steht, und wird mit der Entfernung leiser. Die Positionen kommen auf zwei Wegen rein. Woher gerade, siehst du in den Einstellungen unter Audio.",
    linkTitle: "Mumble Link",
    linkBody:
      "Spiele und Mods mit Mumble Link liefern ihre Positionen selbst, ein Plugin brauchst du da nicht. Klappt unter Linux, Windows und macOS.",
    pluginsTitle: "Offizielle Spiel-Plugins von Mumble",
    pluginsBody:
      "Für diese Spiele hat Mumble offizielle Plugins, für Windows und Linux. Mumcord nimmt die Plugins einer installierten Mumble-Version oder die aus seinem eigenen Plugin-Ordner. Du schaltest jedes Plugin einzeln ein.",
    pluginsNote:
      "Viele Plugins sind für eine bestimmte, oft ältere Version des Spiels gebaut und lesen dessen Speicher. Manche Anti-Cheat-Systeme können das melden, und Mumcord warnt dich, bevor du eins einschaltest. Vorerst bleiben sie Beta, auch mit Epic 2. Mit echten Spielen prüfen wir sie später.",
    pluginsSource: "Plugins im Mumble-Repository",
    plugins: plugins(pluginNotes.de),
    askTitle: "Ein Spiel fehlt oder zickt?",
    askBody: "Ein Spiel läuft, eins gehört auf die Sperrliste oder ein Plugin passt nicht mehr? Sag's uns auf GitHub.",
    ask: "Spiel vorschlagen",
    bug: "Problem melden",
  },
  en: {
    title: "Games",
    description:
      "What Mumcord's overlay does on Linux, Windows and macOS, which games keep it off, and which games deliver positional audio.",
    label: "In game",
    intro:
      "Version 0.3.0 brings Mumcord into your games. An overlay shows you who's talking, and with positional audio you hear the others from where they are. Here's what works where, and what doesn't (yet).",
    toc: { overlay: "Overlay", blocked: "Overlay off", tested: "Tested", positional: "Positional audio" },
    support: { yes: "yes", later: "later", no: "no" },
    overlayTitle: "Overlay by system",
    overlayBody:
      "There are two overlays. One sits right inside the game, the other is a floating window on top of everything. Both only show people in your channel. If the in-game overlay is off or doesn't work, the window steps in.",
    feature: "Feature",
    overlayRows: [
      {
        title: "In-game overlay",
        linux: "yes",
        windows: "later",
        macos: "no",
        next: {
          windows: "yes",
          note: "On Linux it's a Vulkan layer like MangoHud, with OpenGL as a fallback. On Windows it's a separate click-through window over the game that loads nothing into it, but exclusive fullscreen hides it.",
        },
        note: "On Linux it's a Vulkan layer like MangoHud, with OpenGL as a fallback. On Windows it arrives with 0.4.0 as a separate click-through window over the game that loads nothing into it, but exclusive fullscreen hides it.",
      },
      {
        title: "Steam and Proton games",
        linux: "yes",
        windows: "later",
        macos: "no",
        note: "Steam as a Flatpak doesn't work yet.",
        next: { windows: "yes", note: "Steam as a Flatpak works now too." },
      },
      {
        title: "Starts with the game",
        linux: "yes",
        windows: "later",
        macos: "no",
        note: "Global “On” or “Off”, with exceptions per game. You choose in the wizard, and it's off by default.",
        next: { windows: "yes" },
      },
      {
        title: "Set per game",
        linux: "yes",
        windows: "later",
        macos: "no",
        note: "On or off, position, size, opacity and content. Before you turn it on, you get a note about anti-cheat.",
        next: { windows: "yes" },
      },
      {
        title: "Off in games with strict anti-cheat",
        linux: "yes",
        windows: "no",
        macos: "no",
        note: "The list is further down. Turning it on there needs an explicit confirmation. Windows doesn't need the list, because the overlay never touches the game there and works with anti-cheat too.",
      },
      {
        title: "HDR screens",
        linux: "later",
        windows: "later",
        macos: "no",
        note: "On HDR outputs (HDR10/PQ) the in-game overlay's colours are still off.",
        next: { linux: "yes", windows: "yes", note: "The overlay's colours are right on HDR outputs (HDR10/PQ) now too." },
      },
      {
        title: "Overlay window",
        linux: "yes",
        windows: "yes",
        macos: "no",
        note: "Transparent, click-through and always on top. You pick the corner, size and opacity. Works on X11 and Wayland, and on KDE Wayland Mumcord sets up the window rule in one click. With 0.4.0 the overlay window goes away and only the in-game overlay stays.",
        goneInNext: true,
      },
      {
        title: "Switch from the tray and quick settings",
        linux: "yes",
        windows: "yes",
        macos: "no",
      },
    ],
    overlayWarning:
      "A known bug that 0.4.0 fixes. If you close Mumcord while a game with the overlay is running, the game can crash. So close the game first, or turn the in-game overlay off.",
    next: {
      overlayBody:
        "The overlay shows who's talking in your channel while you play. On Linux it sits right inside the game, on Windows it's a click-through window over the game.",
      blockedBody:
        "These games block or report programs that draw into the game. So on Linux the in-game overlay stays off there by default, even if you have it on globally, and Mumcord tells you why. On Windows the list doesn't matter, because the overlay never touches the game there. We keep the list by hand and update it with every release.",
    },
    testedTitle: "Tested games",
    testedBody: "We've tried the in-game overlay on Linux with these games:",
    tested: ["Tyr", "Supermarket Simulator", "Die Gilde 1 Remake: Europa 1410", "Stronghold 4 (Demo)", "Escape from Duckov", "Sid Meier's Civilization VII", "theHunter: Call of the Wild", "GG-Party", "Train Sim World 6", "Ready or Not", "Big Ambitions", "Grand Theft Auto V Enhanced", "No Man's Sky", "TCG Card Shop Simulator", "Tropico 6", "Workers & Resources: Soviet Republic", "ARC Raiders"],
    notWorkingTitle: "Doesn't work yet",
    notWorking: ["Project Hospital", "Euro Truck Simulator 2", "Hearts of Iron IV"],
    testedAsk: "Works for you in another game, or something breaks? Open an issue and the game goes on the list.",
    blockedTitle: "Where the in-game overlay stays off",
    blockedBody:
      "These games block or report programs that draw into the game. So the in-game overlay stays off there by default, even if you have it on globally, and Mumcord tells you why. The overlay window still works. We keep the list by hand and update it with every release.",
    antiCheat: "Anti-cheat",
    sourceLabel: "Source",
    positionalTitle: "Positional audio (beta)",
    positionalBody:
      "Voices of people in the same game come from their direction and fade with distance. Positions come in two ways. Settings → Audio shows where they're coming from right now.",
    linkTitle: "Mumble Link",
    linkBody:
      "Games and mods with Mumble Link deliver their positions themselves, no plugin needed. Works on Linux, Windows and macOS.",
    pluginsTitle: "Mumble's official game plugins",
    pluginsBody:
      "Mumble has official plugins for these games, for Windows and Linux. Mumcord uses the ones from an installed Mumble or from its own plugin folder. You switch each plugin on by itself.",
    pluginsNote:
      "Many plugins are built for one specific, often older version of the game and read its memory. Some anti-cheat systems may flag that, and Mumcord warns you before you turn one on. They stay beta for now, Epic 2 included. Testing them with real games comes later.",
    pluginsSource: "Plugins in the Mumble repository",
    plugins: plugins(pluginNotes.en),
    askTitle: "A game missing or acting up?",
    askBody: "A game works, one belongs on the block list, or a plugin doesn't fit anymore? Tell us on GitHub.",
    ask: "Suggest a game",
    bug: "Report a problem",
  },
};

const blockedSource: Record<"de" | "en", BlockedGame[]> = {
  de: [
    {
      name: "VALORANT",
      antiCheat: "Riot Vanguard",
      reason: "Anti-Cheat im Kernel. Software, die es für unsicher hält, kommt nicht ins Spiel und wird gemeldet.",
      source: blockedSources.valorant,
    },
    {
      name: "League of Legends",
      antiCheat: "Riot Vanguard",
      reason: "Läuft seit 2024 mit Riot Vanguard, und das lässt Software, die es für unsicher hält, nicht ins Spiel.",
      source: blockedSources.lol,
    },
    {
      name: "Call of Duty: Modern Warfare II/III, Warzone, Black Ops 6",
      antiCheat: "Ricochet",
      reason: "Der Treiber im Kernel beobachtet Programme, die mit dem Spiel arbeiten. Fremde Programme, die ins Spiel zeichnen, können dabei auffallen.",
      source: blockedSources.cod,
    },
    {
      name: "Counter-Strike 2 (FACEIT-Matches)",
      antiCheat: "FACEIT Anti-Cheat",
      reason: "Erkennt Overlays und lässt nur ein paar bekannte durch, etwa Steam und NVIDIA. Valves eigenes Matchmaking (VAC) verbietet Overlays nicht.",
      source: blockedSources.cs2,
    },
    {
      name: "PUBG: BATTLEGROUNDS",
      antiCheat: "BattlEye",
      reason: "Sperrt Programme, die sich ins Spiel einklinken oder das Bild verändern, ReShade zum Beispiel.",
      source: blockedSources.pubg,
    },
    {
      name: "Apex Legends",
      antiCheat: "Easy Anti-Cheat",
      reason: "Beendet das Spiel, wenn es Dateien oder Programme findet, die es nicht prüfen kann. Der EA-Support rät dann, Overlays zu schließen.",
      source: blockedSources.apex,
    },
  ],
  en: [
    {
      name: "VALORANT",
      antiCheat: "Riot Vanguard",
      reason: "Kernel-level anti-cheat. Software it considers unsafe is kept out of the game and reported.",
      source: blockedSources.valorant,
    },
    {
      name: "League of Legends",
      antiCheat: "Riot Vanguard",
      reason: "Runs Riot Vanguard since 2024, which keeps software it considers unsafe out of the game.",
      source: blockedSources.lol,
    },
    {
      name: "Call of Duty: Modern Warfare II/III, Warzone, Black Ops 6",
      antiCheat: "Ricochet",
      reason: "Its kernel driver watches programs that work with the game. Unknown programs drawing into it can get flagged.",
      source: blockedSources.cod,
    },
    {
      name: "Counter-Strike 2 (FACEIT matches)",
      antiCheat: "FACEIT Anti-Cheat",
      reason: "Detects overlays and only lets a few known ones through, like Steam and NVIDIA. Valve's own matchmaking (VAC) doesn't forbid overlays.",
      source: blockedSources.cs2,
    },
    {
      name: "PUBG: BATTLEGROUNDS",
      antiCheat: "BattlEye",
      reason: "Blocks programs that hook into the game or change how it looks, ReShade for example.",
      source: blockedSources.pubg,
    },
    {
      name: "Apex Legends",
      antiCheat: "Easy Anti-Cheat",
      reason: "Closes the game when it finds files or programs it can't verify. EA support then suggests closing overlays.",
      source: blockedSources.apex,
    },
  ],
};

const mergeGames = (en: GamesPage, tr: GamesText | undefined): GamesPage => {
  if (!tr) return en;
  const { pluginNotes: notes, ...words } = tr;
  // Game titles are not translated, so the tested list always comes from English.
  // Support values and release switches come from English; only the words are translated.
  const overlayRows = en.overlayRows.map((r, i) => {
    const t = words.overlayRows?.[i];
    return { ...r, title: t?.title ?? r.title, note: t?.note ?? r.note, next: r.next && { ...r.next, note: t?.next?.note ?? r.next.note } };
  });
  return {
    ...en,
    ...words,
    overlayRows,
    next: { ...en.next, ...words.next },
    tested: en.tested,
    notWorking: en.notWorking,
    plugins: plugins({ ...pluginNotes.en, ...notes }),
  };
};

// Anti-cheat names and sources stay as in English; only the game name and the reason change.
const mergeBlocked = (en: BlockedGame[], tr: BlockedText[] | undefined): BlockedGame[] =>
  en.map((b, i) => (tr?.[i] ? { ...b, name: tr[i].name, reason: tr[i].reason } : b));

export const gamesPage = localized(source, (l) => mergeGames(source.en, bundles[l]?.games));
export const blockedGames = localized(blockedSource, (l) => mergeBlocked(blockedSource.en, bundles[l]?.blocked));

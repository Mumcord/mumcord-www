// Mumcord's own signed package repository at packages.mumcord.app (Mumcord/mumcord#620).
// Every command is copied from docs/package-repository.md in Mumcord/mumcord; never write new ones here.
import { localized } from "../i18n";
import { bundles } from "../i18n/locales";
import { REPO_URL } from "./release";

export const PACKAGES_URL = "https://packages.mumcord.app";
export const FREEBSD_INSTALL_COMMAND = `fetch -qo - ${REPO_URL}/releases/latest/download/install.sh | sh`;

export type RepoSystem = "apt" | "dnf" | "zypper" | "pacman" | "pkg";
export const REPO_SYSTEMS: RepoSystem[] = ["apt", "dnf", "zypper", "pacman", "pkg"];

export const SIGNING_KEY = {
  name: "Mumcord Package Signing <packages@mumcord.app>",
  fingerprint: "A409 6249 A499 587C 9AEF  13E7 F022 C81D 47D2 BBEB",
  validUntil: "2031-11-15",
  url: `${PACKAGES_URL}/mumcord.asc`,
  freebsdUrl: `${PACKAGES_URL}/mumcord.pub`,
  freebsdSha256: "9c03cc83f882d84192c8489d070c519ac2ec190c7eb61a53161913d330aeafa6",
};

/** The steps per system: code blocks in order, each with an optional file caption. */
export const REPO_STEPS: Record<RepoSystem, { file: string; code: string }[]> = {
  apt: [
    {
      file: "Terminal",
      code: `sudo install -d -m 0755 /etc/apt/keyrings
sudo curl -fsSLo /etc/apt/keyrings/mumcord.asc https://packages.mumcord.app/mumcord.asc
sudo curl -fsSLo /etc/apt/sources.list.d/mumcord.sources https://packages.mumcord.app/mumcord.sources
sudo apt update
sudo apt install mumcord`,
    },
  ],
  dnf: [
    {
      file: "Terminal",
      code: `sudo rpm --import https://packages.mumcord.app/mumcord.asc
sudo curl -fsSLo /etc/yum.repos.d/mumcord.repo https://packages.mumcord.app/mumcord.repo
sudo dnf install mumcord`,
    },
  ],
  zypper: [
    {
      file: "Terminal",
      code: `sudo rpm --import https://packages.mumcord.app/mumcord.asc
sudo zypper addrepo https://packages.mumcord.app/mumcord.repo
sudo zypper refresh
sudo zypper install mumcord`,
    },
  ],
  pacman: [
    {
      file: "Terminal",
      code: `curl -fsSLO https://packages.mumcord.app/mumcord.asc
sudo pacman-key --add mumcord.asc
sudo pacman-key --lsign-key A4096249A499587C9AEF13E7F022C81D47D2BBEB`,
    },
    { file: "/etc/pacman.conf", code: "[mumcord]\nServer = https://packages.mumcord.app/arch/$arch" },
    { file: "Terminal", code: "sudo pacman -Syu mumcord-bin" },
  ],
  pkg: [
    {
      file: "Terminal",
      code: `mkdir -p /usr/local/etc/pkg/keys /usr/local/etc/pkg/repos
fetch -o /usr/local/etc/pkg/keys/mumcord.pub https://packages.mumcord.app/mumcord.pub
fetch -o /usr/local/etc/pkg/repos/mumcord.conf https://packages.mumcord.app/mumcord.conf
pkg update
pkg install mumcord`,
    },
  ],
};

/** Removing the repository again, per system. pacman's first step is a hand edit (text only). */
export const REPO_REMOVE: Record<RepoSystem, string> = {
  apt: "sudo rm /etc/apt/sources.list.d/mumcord.sources /etc/apt/keyrings/mumcord.asc",
  dnf: "sudo rm /etc/yum.repos.d/mumcord.repo",
  zypper: "sudo zypper removerepo mumcord",
  pacman: "sudo pacman-key --delete A4096249A499587C9AEF13E7F022C81D47D2BBEB",
  pkg: "rm /usr/local/etc/pkg/repos/mumcord.conf /usr/local/etc/pkg/keys/mumcord.pub",
};

export interface PackageRepoText {
  title: string;
  badge: string;
  lead: string;
  stableOnly: string;
  scriptTitle: string;
  scriptBody: string;
  linux: string;
  freebsd: string;
  manualTitle: string;
  manualBody: string;
  /** Per system: name, an optional line before the steps, and notes between or after the code blocks (by index). */
  systems: Record<RepoSystem, { name: string; before?: string; notes: string[] }>;
  keyTitle: string;
  keyName: string;
  keyFingerprint: string;
  keyValid: string;
  keyDownload: string;
  keyFreebsd: string;
  keyCheck: string;
  removeTitle: string;
  removePacman: string;
  removeScript: string;
  copy: string;
  copied: string;
  failed: string;
}

const source: Record<"de" | "en", PackageRepoText> = {
  de: {
    title: "Paketquelle",
    badge: "Empfohlen für Linux und FreeBSD",
    lead: "Einmal eingerichtet, kommt Mumcord bei jedem normalen System-Update mit. Egal ob du `apt upgrade`, `dnf upgrade`, `zypper update`, `pacman -Syu` oder `pkg upgrade` tippst.",
    stableOnly: "Drin sind nur stabile Versionen, und zwar immer die neueste. Release-Kandidaten kommen da nicht rein.",
    scriptTitle: "Der schnellste Weg: das Installationsskript",
    scriptBody: "Das Skript fragt dich, wie Mumcord auf den Rechner soll. Über die Paketquelle (das ist der Standard), als heruntergeladenes Paket oder als AppImage. Die Paketquelle richtet es dir dabei gleich mit ein.",
    linux: "Linux",
    freebsd: "FreeBSD",
    manualTitle: "Von Hand einrichten",
    manualBody: "Macht dasselbe wie das Skript, nur Schritt für Schritt für dein System.",
    systems: {
      apt: {
        name: "Debian, Ubuntu, Linux Mint (APT)",
        notes: ["Der Schlüssel gilt nur für diese Paketquelle (`Signed-By:` in `mumcord.sources`) und nicht für dein ganzes System. `apt-key` brauchst du nicht. Läuft auf amd64 und arm64."],
      },
      dnf: { name: "Fedora (DNF)", notes: ["Pakete und Metadaten der Paketquelle sind beide signiert (`gpgcheck=1`, `repo_gpgcheck=1`)."] },
      zypper: { name: "openSUSE (zypper)", notes: [] },
      pacman: {
        name: "Arch Linux (pacman)",
        notes: [
          "Dann das hier ans Ende von `/etc/pacman.conf`:",
          "Und installieren:",
          "Das Paket heißt genauso wie das AUR-Paket `mumcord-bin`. Hast du Mumcord aus dem AUR, wechselt es beim nächsten `pacman -Syu` von selbst zur Paketquelle.",
        ],
      },
      pkg: { name: "FreeBSD 15.x (pkg)", before: "Als root:", notes: ["Die Abhängigkeiten kommen wie gewohnt aus der offiziellen FreeBSD-Paketquelle."] },
    },
    keyTitle: "Signaturschlüssel",
    keyName: "Name",
    keyFingerprint: "Fingerabdruck",
    keyValid: "Gültig bis",
    keyDownload: "Download",
    keyFreebsd: "FreeBSD (pkg) nutzt einen eigenen RSA-Schlüssel",
    keyCheck: "Vergleich den Fingerabdruck, bevor du dem Schlüssel vertraust. Das geht zum Beispiel mit `gpg --show-keys mumcord.asc`.",
    removeTitle: "Paketquelle entfernen",
    removePacman: "den Block `[mumcord]` aus `/etc/pacman.conf` löschen, dann",
    removeScript: "Oder du lässt das `install.sh --uninstall` machen.",
    copy: "Kopieren",
    copied: "Kopiert",
    failed: "Kopieren hat nicht geklappt. Markier den Befehl und kopier ihn von Hand.",
  },
  en: {
    title: "Package repository",
    badge: "Recommended for Linux and FreeBSD",
    lead: "Set it up once and Mumcord comes along with every regular system update, whether you type `apt upgrade`, `dnf upgrade`, `zypper update`, `pacman -Syu` or `pkg upgrade`.",
    stableOnly: "It only carries stable releases, always the newest one. Release candidates don't go in there.",
    scriptTitle: "The quick way: the install script",
    scriptBody: "The script asks how you want Mumcord installed. Through the package repository (the default), as a downloaded package or as an AppImage. It sets up the repository for you along the way.",
    linux: "Linux",
    freebsd: "FreeBSD",
    manualTitle: "Set it up by hand",
    manualBody: "Does what the script does, just step by step for your system.",
    systems: {
      apt: {
        name: "Debian, Ubuntu, Linux Mint (APT)",
        notes: ["The key only applies to this repository (`Signed-By:` in `mumcord.sources`), not to your whole system. No `apt-key` needed. Works on amd64 and arm64."],
      },
      dnf: { name: "Fedora (DNF)", notes: ["Both the packages and the repository metadata are signed (`gpgcheck=1`, `repo_gpgcheck=1`)."] },
      zypper: { name: "openSUSE (zypper)", notes: [] },
      pacman: {
        name: "Arch Linux (pacman)",
        notes: [
          "Then add this to the end of `/etc/pacman.conf`:",
          "And install:",
          "The package has the same name as the AUR package `mumcord-bin`. If you installed from the AUR, the next `pacman -Syu` moves you over to the repository by itself.",
        ],
      },
      pkg: { name: "FreeBSD 15.x (pkg)", before: "As root:", notes: ["Its dependencies come from the official FreeBSD repository as usual."] },
    },
    keyTitle: "Signing key",
    keyName: "Name",
    keyFingerprint: "Fingerprint",
    keyValid: "Valid until",
    keyDownload: "Download",
    keyFreebsd: "FreeBSD's pkg uses its own RSA key",
    keyCheck: "Check the fingerprint before you trust the key, for example with `gpg --show-keys mumcord.asc`.",
    removeTitle: "Remove the repository",
    removePacman: "remove the `[mumcord]` block from `/etc/pacman.conf`, then",
    removeScript: "Or let `install.sh --uninstall` do it for you.",
    copy: "Copy",
    copied: "Copied",
    failed: "Copying didn't work. Select the command and copy it by hand.",
  },
};

/** Translations fill in per key; a missing system or note falls back to English. */
export const packageRepo = localized(source, (l) => {
  const tr = bundles[l]?.packageRepo;
  if (!tr) return source.en;
  const { systems, ...words } = tr;
  return {
    ...source.en,
    ...words,
    systems: Object.fromEntries(REPO_SYSTEMS.map((s) => [s, { ...source.en.systems[s], ...systems?.[s] }])) as PackageRepoText["systems"],
  };
});

export type PackageRepoBundle = Partial<Omit<PackageRepoText, "systems">> & {
  systems?: Partial<Record<RepoSystem, Partial<PackageRepoText["systems"][RepoSystem]>>>;
};

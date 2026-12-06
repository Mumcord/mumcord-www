// The CHANGELOG.md of a companion repo (mumbot, mumpeer), read at build time and shown on the
// tool's page. The entries stay in English, as written in the repo; only the frame is translated.
import type { Lang } from "../i18n/langs";
import texts from "./repo-changelog-text.json";
import { linkHandles } from "./handles";

export type ChangeKind = "added" | "changed" | "fixed" | "security" | "removed" | "deprecated";

export interface RepoChangeGroup {
  kind: ChangeKind;
  /** The list items as HTML: escaped, with code, bold, links and issue numbers. */
  items: string[];
}

export interface RepoChangelogEntry {
  /** "Unreleased" for the part on main that has no release yet. */
  version: string;
  date?: string;
  unreleased: boolean;
  groups: RepoChangeGroup[];
}

const KINDS: Record<string, ChangeKind> = {
  added: "added",
  changed: "changed",
  fixed: "fixed",
  security: "security",
  removed: "removed",
  deprecated: "deprecated",
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Inline Markdown of a changelog line: code spans, bold, links and "#123" issue references. */
function inline(text: string, repo: string): string {
  const parts = text.split(/(`[^`]*`)/);
  return parts
    .map((p) => {
      if (p.startsWith("`") && p.endsWith("`") && p.length > 1) return `<code>${esc(p.slice(1, -1))}</code>`;
      let s = esc(p);
      s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t: string, u: string) => `<a href="${u}" rel="noopener">${t}</a>`);
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/(^|[\s(])(?:([\w.-]+\/[\w.-]+))?#(\d{1,5})\b/g, (_, pre: string, other: string | undefined, n: string) => {
        const r = other ?? repo;
        return `${pre}<a href="https://github.com/${r}/issues/${n}" rel="noopener">${other ? `${other}#` : "#"}${n}</a>`;
      });
      return linkHandles(s);
    })
    .join("");
}

/** Parses a Keep a Changelog file. Internal sections and empty versions are left out. */
export function parseChangelog(md: string, repo: string): RepoChangelogEntry[] {
  const entries: RepoChangelogEntry[] = [];
  let entry: RepoChangelogEntry | undefined;
  let group: RepoChangeGroup | undefined;
  let item: string[] | undefined;
  const flush = () => {
    if (item && group) group.items.push(inline(item.join(" ").replace(/\s+/g, " ").trim(), repo));
    item = undefined;
  };
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    const v = line.match(/^## \[([^\]]+)\](?:\s*-\s*(\d{4}-\d{2}-\d{2}))?/);
    if (v) {
      flush();
      const unreleased = v[1].toLowerCase() === "unreleased";
      entry = { version: unreleased ? "Unreleased" : v[1], date: v[2], unreleased, groups: [] };
      entries.push(entry);
      group = undefined;
      continue;
    }
    const h = line.match(/^### (.+)$/);
    if (h && entry) {
      flush();
      const kind = KINDS[h[1].trim().toLowerCase()];
      // Repeated headings (two "Added" blocks) merge; unknown ones such as "Internal" are skipped.
      group = kind ? (entry.groups.find((g) => g.kind === kind) ?? (entry.groups.push({ kind, items: [] }), entry.groups.at(-1))) : undefined;
      continue;
    }
    if (line.startsWith("## ")) {
      flush();
      entry = undefined;
      group = undefined;
      continue;
    }
    if (!group) continue;
    const li = line.match(/^- (.*)$/);
    if (li) {
      flush();
      item = [li[1]];
    } else if (item && line.trim() !== "") {
      item.push(line.trim());
    } else if (line.trim() === "") {
      flush();
    }
  }
  flush();
  return entries.filter((e) => e.groups.some((g) => g.items.length > 0));
}

const cache = new Map<string, Promise<RepoChangelogEntry[]>>();

async function load(repo: string): Promise<RepoChangelogEntry[]> {
  try {
    const res = await fetch(`https://raw.githubusercontent.com/${repo}/main/CHANGELOG.md`, { headers: { "User-Agent": "mumcord-www-build" } });
    if (!res.ok) {
      console.warn(`[changelog] ${repo}: CHANGELOG.md answered ${res.status}; building without it`);
      return [];
    }
    return parseChangelog(await res.text(), repo);
  } catch (err) {
    console.warn(`[changelog] could not fetch the CHANGELOG.md of ${repo}; building without it`, err);
    return [];
  }
}

/** The changelog of a Mumcord repo ("Mumcord/mumbot"), newest first; empty when it cannot be read. */
export function getRepoChangelog(repo: string): Promise<RepoChangelogEntry[]> {
  if (!cache.has(repo)) cache.set(repo, load(repo));
  return cache.get(repo)!;
}

export interface RepoChangelogText {
  title: string;
  /** {name} is the tool's name. */
  intro: string;
  english: string;
  upcoming: string;
  older: string;
  onGithub: string;
  kinds: Record<ChangeKind, string>;
}

const all = texts as Record<string, RepoChangelogText>;
export const repoChangelogText = (lang: Lang): RepoChangelogText => all[lang] ?? all.en;

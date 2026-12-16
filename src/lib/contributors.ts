// The people behind Mumcord, read from the GitHub API at build time like the releases.
// Avatars are downloaded and served by the site itself, so visitors never talk to GitHub.

import { REPO } from "./release";
import { MUMBOT_REPO } from "./mumbot";

/** Every repo that counts: the app, its tools and this website. */
const REPOS = [REPO, MUMBOT_REPO, "Mumcord/mumpeer", "Mumcord/mumquiz", "Mumcord/mumcord-mobile", "Mumcord/hwcodec", "Mumcord/mumble-client-protocol", "Mumcord/bgmatte", "Mumcord/ingame-overlay", "Mumcord/plugins", "Mumcord/homebrew-tap", "Mumcord/mumcord-www"];

export interface Contributor {
  /** Only the GitHub username is shown, never a real name. */
  login: string;
  url: string;
  avatar: string;
  commits: number;
}

interface GhContributor {
  /** Missing for commits whose e-mail address belongs to no GitHub account; those carry `name`. */
  login?: string;
  name?: string;
  type: string;
  html_url?: string;
  avatar_url?: string;
  contributions: number;
}

interface GhPull {
  merged_at: string | null;
  user: { login: string; type: string; html_url: string; avatar_url: string } | null;
}

const headers: Record<string, string> = {
  Accept: "application/vnd.github+json",
  "User-Agent": "mumcord-www-build",
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

// One request per repo, however many pages ask.
const repoCache = new Map<string, Promise<Contributor[]>>();

/** Authors of merged pull requests of a repo, by lower-case login. */
async function pullAuthors(repo: string): Promise<Map<string, NonNullable<GhPull["user"]>>> {
  const authors = new Map<string, NonNullable<GhPull["user"]>>();
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/pulls?state=closed&per_page=100`, { headers });
    if (!res.ok) return authors;
    for (const pr of (await res.json()) as GhPull[])
      if (pr.merged_at && pr.user?.type === "User") authors.set(pr.user.login.toLowerCase(), pr.user);
  } catch {
    /* without the pull requests, unlinked commits stay out */
  }
  return authors;
}

async function loadRepo(repo: string): Promise<Contributor[]> {
  try {
    // anon=1 also lists commits whose e-mail address belongs to no GitHub account.
    const res = await fetch(`https://api.github.com/repos/${repo}/contributors?per_page=100&anon=1`, { headers });
    if (!res.ok) {
      console.warn(`[contributors] GitHub API answered ${res.status} for ${repo}; leaving it out`);
      return [];
    }
    const all = (await res.json()) as GhContributor[];
    const people = new Map<string, Contributor>();
    for (const c of all)
      if (c.type === "User" && c.login && c.html_url && c.avatar_url) // no dependabot and friends
        people.set(c.login.toLowerCase(), { login: c.login, url: c.html_url, avatar: `${c.avatar_url}&s=128`, commits: c.contributions });
    // Unlinked commits count when their author name is the login of someone whose pull request was merged here.
    const unlinked = all.filter((c) => c.type === "Anonymous" && c.name);
    if (unlinked.length) {
      const authors = await pullAuthors(repo);
      for (const c of unlinked) {
        const user = authors.get(c.name!.toLowerCase());
        if (!user) continue;
        const known = people.get(user.login.toLowerCase());
        if (known) known.commits += c.contributions;
        else people.set(user.login.toLowerCase(), { login: user.login, url: user.html_url, avatar: `${user.avatar_url}&s=128`, commits: c.contributions });
      }
    }
    return [...people.values()].sort((a, b) => b.commits - a.commits);
  } catch (err) {
    console.warn(`[contributors] could not reach GitHub for ${repo}; leaving it out`, err);
    return [];
  }
}

/** Everyone who committed to one repo, most commits first (bots are left out). */
export function getRepoContributors(repo: string): Promise<Contributor[]> {
  if (!repoCache.has(repo)) repoCache.set(repo, loadRepo(repo));
  return repoCache.get(repo)!;
}

/** Everyone who committed to a Mumcord repo, commits added up, most first. */
export async function getContributors(): Promise<Contributor[]> {
  const byLogin = new Map<string, Contributor>();
  for (const list of await Promise.all(REPOS.map(getRepoContributors)))
    for (const c of list) {
      const known = byLogin.get(c.login);
      if (known) known.commits += c.commits;
      else byLogin.set(c.login, { ...c });
    }
  return [...byLogin.values()].sort((a, b) => b.commits - a.commits);
}

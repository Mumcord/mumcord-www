import type { APIRoute } from "astro";
import { routes } from "../i18n";
import { homeText } from "../lib/home";
import { getLatestRelease, REPO_URL } from "../lib/release";
import { getMobileRelease } from "../lib/mobile";

// A short, curated Markdown index for language models (llmstxt.org): what Mumcord is and where
// the facts live. English pages; every page also exists in German and other languages.
export const GET: APIRoute = async ({ site }) => {
  const h = homeText.en;
  const r = await getLatestRelease();
  const phone = await getMobileRelease();
  const u = (p: string) => new URL(p, site).href;
  const link = (name: string, page: keyof typeof routes, note: string) => `- [${name}](${u(routes[page].en)}): ${note}`;
  const body = [
    "# Mumcord",
    "",
    `> Mumcord is a free, open-source (AGPL-3.0) desktop client for Mumble servers, for Windows, macOS, Linux and FreeBSD.${r ? ` The current version is ${r.version}.` : ""} It runs on any standard Mumble server, and people using the official Mumble client share the same channels.`,
    "",
    `Voice: ${[h.sound, h.talk, h.hear].map((s) => `${s.title}: ${s.body}`).join(" ")}`,
    "",
    `Beyond the official client: ${h.more.cards.map((c) => `${c.title}: ${c.body}`).join(" ")} ${h.more.note}`,
    "",
    `Privacy: ${h.privacy.lead} ${h.privacy.facts.map((f) => `${f.title}: ${f.body}`).join(" ")}`,
    "",
    "## Docs",
    "",
    link("Features", "features", "every feature with the version it arrived in"),
    link("Download", "download", "installers and packages for every system, checksums, package repository"),
    link("Changelog", "changelog", "what changed in each release"),
    link("Roadmap", "roadmap", "planned work by epic"),
    link("Comparison", "compare", "Mumble, Mumcord and Mumcord with the mumpeer relay, feature by feature"),
    link("Languages", "languages", "the languages the app and the website speak, and their review state"),
    link(
      "Mumcord for Android and iOS",
      "mobile",
      phone
        ? `the phone app, version ${phone.version}: Android as a signed APK from GitHub releases, iOS through TestFlight, app stores later`
        : "the phone app, available soon and not released yet: what it does, with screenshots, and how it will be distributed (signed APK on GitHub releases, TestFlight, app stores later)",
    ),
    link("Share Mumcord", "share", "share links, ready-made texts and seven share images for social media, plus the app icon"),
    "",
    "## Server side (optional)",
    "",
    link("Set up a server", "server", "running a Mumble server with the optional relay and bots"),
    link("mumbot", "mumbot", "bots: music, chat history, webhooks, plugin announcements"),
    link("mumpeer", "mumpeer", "the relay: hides IP addresses, carries files and screen sharing"),
    link("mumquiz", "mumquiz", "a quiz bot"),
    "",
    "## Optional",
    "",
    link("Plugins", "plugins", "sandboxed WebAssembly plugins for Mumcord"),
    link("Themes", "themes", "the built-in themes"),
    `- [Source code](${REPO_URL}): the Mumcord repository on GitHub`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
};

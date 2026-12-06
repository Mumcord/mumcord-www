import type { APIRoute } from "astro";

// Everyone may crawl everything, AI crawlers included and named, so an answer engine can cite the site.
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"];

export const GET: APIRoute = ({ site }) =>
  new Response(
    ["User-agent: *", "Allow: /", "", ...AI.flatMap((a) => [`User-agent: ${a}`, "Allow: /", ""]), `Sitemap: ${new URL("/sitemap.xml", site).href}`, ""].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );

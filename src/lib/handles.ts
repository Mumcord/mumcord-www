// "@name" in a changelog line becomes a link to that person on GitHub. Mumcord's own "@all",
// "@channel" and "@mentions" are features, not people, and stay plain text.

const NOT_PEOPLE = new Set(["all", "channel", "here", "everyone", "mention", "mentions", "name", "user", "username"]);
/** A GitHub username after "@": letters, digits and single hyphens, not followed by more word characters. */
const HANDLE = /(?<![\w@/.-])@([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)(?![\p{L}\p{N}_])/gu;

/** The people named in a text. */
export const handlesIn = (text: string): string[] => [...text.matchAll(HANDLE)].map((m) => m[1]).filter((h) => !NOT_PEOPLE.has(h.toLowerCase()));

const link = (h: string) => `<a href="https://github.com/${h}" rel="noopener">@${h}</a>`;

/**
 * Links the handles in escaped HTML. With `known`, only those names are linked and a suffix a
 * language glues on ("@name-nak", "@namenak", "@name:lle") stays outside the link; without it, every "@name"
 * that looks like a username is linked.
 */
export function linkHandles(html: string, known?: Iterable<string>): string {
  if (!known) return html.replace(HANDLE, (m, h: string) => (NOT_PEOPLE.has(h.toLowerCase()) ? m : link(h)));
  const names = [...known].sort((a, b) => b.length - a.length);
  if (!names.length) return html;
  const re = new RegExp(`(?<![\\w@/.-])@(${names.map((n) => n.replace(/[^A-Za-z0-9-]/g, "")).join("|")})`, "g");
  return html.replace(re, (_, h: string) => link(h));
}

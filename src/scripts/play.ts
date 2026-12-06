// Toys on the home page: reactions you can click, like under a message, and an Aaron who hops
// when you poke him. Without JS or with reduced motion the chips are just chips.

import { SITE_API } from "./site-api";

const still = matchMedia("(prefers-reduced-motion: reduce)");

function fly(x: number, y: number, emoji: string[]) {
  if (still.matches) return;
  for (const e of emoji) {
    const s = document.createElement("span");
    s.textContent = e;
    s.setAttribute("aria-hidden", "true");
    Object.assign(s.style, { position: "fixed", left: `${x}px`, top: `${y}px`, zIndex: "60", pointerEvents: "none", fontSize: `${18 + Math.random() * 14}px` });
    document.body.appendChild(s);
    const dx = (Math.random() - 0.5) * 170;
    const dy = -(70 + Math.random() * 120);
    const turn = (Math.random() - 0.5) * 90;
    s.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% + ${dy}px)) scale(1.15) rotate(${turn}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 46}px)) scale(0.9) rotate(${turn * 1.4}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    ).onfinish = () => s.remove();
  }
}

// Reaction chips ([data-react] button) count for real: one total per page and reaction, shared by
// all visitors and kept by the crash service (crashreports/src/reactions.ts). A click adds one, a
// second click takes it back. Which ones you clicked is remembered here in the browser alone, as
// a list of "page:id" in localStorage, so they stay pressed. The page comes from data-react="…"
// or the body, the id from data-reaction or from the emoji. If the service does not answer, the
// chips show no numbers and a click only toggles the chip. A chip whose emoji has no id is a toy.

// Emoji → the id the service counts it under (REACTION_IDS in crashreports/src/reactions.ts).
const REACTION_IDS: Record<string, string> = {
  "🔥": "fire", "😂": "joy", "💜": "heart", "🚀": "rocket", "👀": "eyes", "🎧": "headphones", "💾": "disk",
  "🦀": "crab", "⭐": "star", "✨": "sparkles", "🎉": "party", "🏆": "trophy", "🧠": "brain", "🤖": "robot",
  "🎵": "note", "🎲": "dice", "🎮": "gamepad", "🎨": "palette", "🌈": "rainbow", "🌙": "moon", "📹": "camera",
  "🖥": "screen", "🔒": "lock", "👍": "thumbsup", "👏": "clap", "🎤": "mic", "⚡": "bolt",
};
const KEY = "mumcord.reactions";
type Counts = Record<string, number>;
interface Chip { el: HTMLButtonElement; emoji: string; page: string; id: string; key: string }

// The chip's emoji: data-emoji, or its own text without the number.
function emojiOf(el: HTMLButtonElement): string {
  const own = [...el.childNodes].filter((n) => !(n instanceof Element && n.classList.contains("hp-react-n")));
  return (el.dataset.emoji ?? own.map((n) => n.textContent).join("")).trim();
}

// Where the chip's number goes. A chip that is only an emoji gets the span when there is a number
// to show: the same class and scope as the other chips' numbers. Where the chip's style has no
// place for it, the chip gets one here: emoji and number side by side, a gap between them, and a
// chip made for one glyph (no padding at the sides) may grow.
function numberOf(el: HTMLButtonElement, make: boolean): HTMLElement | null {
  let n = el.querySelector<HTMLElement>(".hp-react-n");
  if (!n && make) {
    const cs = getComputedStyle(el);
    const { display, columnGap, paddingLeft } = cs;
    const width = el.getBoundingClientRect().width;
    n = document.createElement("span");
    n.className = "hp-react-n";
    for (const a of el.attributes) if (a.name.startsWith("data-astro-cid-")) n.setAttribute(a.name, "");
    el.append(n);
    if (!display.includes("flex")) Object.assign(el.style, { display: display.startsWith("inline") ? "inline-flex" : "flex", alignItems: "center", justifyContent: "center" });
    if (!display.includes("flex") || !(parseFloat(columnGap) > 0)) el.style.columnGap = "0.4em";
    if (parseFloat(paddingLeft) < 8) {
      Object.assign(el.style, { width: "auto", minWidth: `${width}px`, paddingInline: "0.6em" });
      Object.assign(n.style, { fontSize: "0.8em", fontWeight: "700" });
    }
  }
  return n;
}

const mine = (): string[] => {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    // entries without a page are the home page's, from before every page counted
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => (x.includes(":") ? x : `home:${x}`)) : [];
  } catch {
    return [];
  }
};
const remember = (key: string, on: boolean) => {
  try {
    const keys = mine().filter((k) => k !== key);
    if (on) keys.push(key);
    if (keys.length) localStorage.setItem(KEY, JSON.stringify(keys));
    else localStorage.removeItem(KEY);
  } catch {
    // storage is off: the chip stays as it is until the page is left
  }
};

const chips: Chip[] = [];
for (const box of document.querySelectorAll<HTMLElement>("[data-react]")) {
  const page = box.dataset.react || document.body.dataset.page || "";
  for (const el of box.querySelectorAll<HTMLButtonElement>("button")) {
    const emoji = emojiOf(el);
    const id = el.dataset.reaction ?? REACTION_IDS[emoji.replace(/\uFE0F/g, "")];
    if (page && id) {
      chips.push({ el, emoji, page, id, key: `${page}:${id}` });
      continue;
    }
    // a toy: it only counts in the page
    el.addEventListener("click", () => {
      const on = el.getAttribute("aria-pressed") !== "true";
      el.setAttribute("aria-pressed", String(on));
      const n = numberOf(el, false);
      if (n && el.dataset.count !== undefined) n.textContent = String(Number(el.dataset.count) + (on ? 1 : 0));
      if (!on) return;
      const r = el.getBoundingClientRect();
      fly(r.left + r.width / 2, r.top, Array<string>(5).fill(emoji || "💜"));
    });
  }
}

if (chips.length) {
  const totals = new Map<string, { counts: Counts; from: number }>(); // per page: the last numbers the service gave
  let sent = 0; // requests are numbered: an older answer never replaces a newer one
  const pressed = new Set(mine());
  const pending = new Map<string, number>(); // clicked, not answered yet: shown as +1 or -1
  const show = () => {
    for (const c of chips) {
      c.el.setAttribute("aria-pressed", String(pressed.has(c.key)));
      const total = totals.get(c.page)?.counts[c.id];
      const has = Number.isFinite(total);
      const n = numberOf(c.el, has);
      if (!n) continue;
      // the number in the HTML is a placeholder: the service's, or none
      n.textContent = has ? String(Math.max(0, total! + (pending.get(c.key) ?? 0))) : "";
      n.style.display = has ? "" : "none";
    }
  };
  // The totals an answer carries: 200, and 429 once the day's changes on this page are used up.
  const ask = async (page: string, body?: object): Promise<number> => {
    const at = ++sent;
    try {
      const res = body
        ? await fetch(`${SITE_API}/reactions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), credentials: "omit", keepalive: true })
        : await fetch(`${SITE_API}/reactions?page=${encodeURIComponent(page)}`, { credentials: "omit" });
      if (!res.ok && res.status !== 429) return 0;
      const counts: unknown = await res.json();
      if (typeof counts !== "object" || counts === null) return 0;
      if (at > (totals.get(page)?.from ?? 0)) totals.set(page, { counts: counts as Counts, from: at });
      return res.status;
    } catch {
      return 0;
    }
  };

  for (const c of chips) {
    c.el.addEventListener("click", () => {
      if (pending.has(c.key)) return;
      const on = !pressed.has(c.key);
      const was = mine().includes(c.key);
      if (on) {
        const r = c.el.getBoundingClientRect();
        fly(r.left + r.width / 2, r.top, Array<string>(5).fill(c.emoji || "💜"));
        pressed.add(c.key);
      } else pressed.delete(c.key);
      remember(c.key, on);
      pending.set(c.key, on ? 1 : -1);
      show();
      void ask(c.page, { page: c.page, id: c.id, on }).then((status) => {
        pending.delete(c.key);
        if (status !== 200) {
          // Nothing changed on the server: what the browser remembers goes back to what it was,
          // and after a 429 the chip does too. Without an answer the chip keeps the click, for
          // this visit only.
          remember(c.key, was);
          if (status === 429) pressed[on ? "delete" : "add"](c.key);
        }
        show();
      });
    });
  }
  show();
  for (const page of new Set(chips.map((c) => c.page))) void ask(page).then(show);
}

const aaron = document.querySelector<HTMLElement>(".hp-aaron");
aaron?.addEventListener("click", () => {
  const r = aaron.getBoundingClientRect();
  fly(r.left + r.width / 2, r.top + r.height * 0.3, ["💜", "✨", "🎧", "🔥", "💜", "✨"]);
  if (!still.matches) aaron.animate([{ translate: "0 0" }, { translate: "0 -24px", rotate: "-5deg" }, { translate: "0 0" }], { duration: 440, easing: "cubic-bezier(0.3, 1.6, 0.5, 1)" });
});

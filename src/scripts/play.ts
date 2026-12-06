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

for (const chip of document.querySelectorAll<HTMLButtonElement>("[data-react] button:not([data-reaction])")) {
  chip.addEventListener("click", () => {
    const on = chip.getAttribute("aria-pressed") !== "true";
    chip.setAttribute("aria-pressed", String(on));
    const n = chip.querySelector(".hp-react-n");
    if (n) n.textContent = String(Number(chip.dataset.count) + (on ? 1 : 0));
    if (!on) return;
    const r = chip.getBoundingClientRect();
    fly(r.left + r.width / 2, r.top, Array<string>(5).fill(chip.dataset.emoji ?? "💜"));
  });
}

// The chips in the home page hero (data-reaction) count for real: one number per reaction, shared
// by all visitors and kept by the crash service (crashreports/src/reactions.ts). A reaction can
// only be added. Which ones you clicked is remembered here in the browser alone, as a list of ids
// in localStorage, so they stay pressed and do not count twice. If the service does not answer,
// the chips show no numbers and a click is just a click.
const shared = [...document.querySelectorAll<HTMLButtonElement>("[data-react] button[data-reaction]")];
if (shared.length) {
  const KEY = "mumcord.reactions";
  type Counts = Record<string, number>;
  const mine = (): string[] => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    } catch {
      return [];
    }
  };
  const remember = (ids: string[]) => {
    try {
      if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids));
      else localStorage.removeItem(KEY);
    } catch {
      // storage is off: the chip stays pressed until the page is left
    }
  };

  let counts: Counts | null = null; // the last numbers the service gave
  let from = 0; // which request they came from; an older answer never replaces a newer one
  let sent = 0;
  const pending = new Set<string>(); // clicked, not answered yet: shown as +1
  const show = () => {
    for (const chip of shared) {
      const id = chip.dataset.reaction!;
      const n = chip.querySelector(".hp-react-n");
      if (n) n.textContent = counts ? String(counts[id] + (pending.has(id) ? 1 : 0)) : "";
    }
  };
  // The body of an answer if it carries a number for every chip (200, and 429 once the limit is reached).
  const read = async (res: Response): Promise<Counts | null> => {
    if (!res.ok && res.status !== 429) return null;
    const j: unknown = await res.json();
    const ok = typeof j === "object" && j !== null && shared.every((c) => Number.isFinite((j as Counts)[c.dataset.reaction!]));
    return ok ? (j as Counts) : null;
  };
  const ask = async (init?: RequestInit) => {
    const at = ++sent;
    const c = await fetch(`${SITE_API}/reactions`, { credentials: "omit", ...init })
      .then(read)
      .catch(() => null);
    if (c && at > from) [counts, from] = [c, at];
    return c;
  };

  const clicked = new Set(mine());
  for (const chip of shared) {
    const id = chip.dataset.reaction!;
    if (clicked.has(id)) chip.setAttribute("aria-pressed", "true");
    chip.addEventListener("click", () => {
      const r = chip.getBoundingClientRect();
      fly(r.left + r.width / 2, r.top, Array<string>(5).fill(chip.dataset.emoji ?? "💜"));
      if (chip.getAttribute("aria-pressed") === "true") return;
      chip.setAttribute("aria-pressed", "true");
      remember([...new Set([...mine(), id])]);
      pending.add(id);
      show();
      void ask({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }), keepalive: true }).then((c) => {
        pending.delete(id);
        // No answer: nothing was counted, so the next visit may try again.
        if (!c) remember(mine().filter((x) => x !== id));
        show();
      });
    });
  }
  void ask().then(show);
}

const aaron = document.querySelector<HTMLElement>(".hp-aaron");
aaron?.addEventListener("click", () => {
  const r = aaron.getBoundingClientRect();
  fly(r.left + r.width / 2, r.top + r.height * 0.3, ["💜", "✨", "🎧", "🔥", "💜", "✨"]);
  if (!still.matches) aaron.animate([{ translate: "0 0" }, { translate: "0 -24px", rotate: "-5deg" }, { translate: "0 0" }], { duration: 440, easing: "cubic-bezier(0.3, 1.6, 0.5, 1)" });
});

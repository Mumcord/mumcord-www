// Toys on the home page: reactions you can click, like under a message, and an Aaron who hops
// when you poke him. Without JS or with reduced motion the chips are just chips.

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

for (const chip of document.querySelectorAll<HTMLButtonElement>("[data-react] button")) {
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

const aaron = document.querySelector<HTMLElement>(".hp-aaron");
aaron?.addEventListener("click", () => {
  const r = aaron.getBoundingClientRect();
  fly(r.left + r.width / 2, r.top + r.height * 0.3, ["💜", "✨", "🎧", "🔥", "💜", "✨"]);
  if (!still.matches) aaron.animate([{ translate: "0 0" }, { translate: "0 -24px", rotate: "-5deg" }, { translate: "0 0" }], { duration: 440, easing: "cubic-bezier(0.3, 1.6, 0.5, 1)" });
});

// Big capital headings and long words don't mix: a Finnish or Hungarian compound, or even
// "TROUBLESHOOTING", can be wider than its column. Browsers hyphenate only some languages, so a
// heading whose longest word doesn't fit is scaled down until it does (never below 55 %).

const headings = () =>
  Array.from(document.querySelectorAll<HTMLElement>("main h1, main h2, main .h2")).filter(
    (h) => !h.closest(".cl-group, .rx-phase-h") && h.clientWidth > 60,
  );

function fit(h: HTMLElement) {
  h.style.removeProperty("font-size");
  const width = h.clientWidth;
  const base = parseFloat(getComputedStyle(h).fontSize);
  const { overflowWrap, wordBreak, hyphens } = h.style;
  h.style.overflowWrap = "normal";
  h.style.wordBreak = "normal";
  h.style.hyphens = "manual";
  const needed = h.scrollWidth;
  h.style.overflowWrap = overflowWrap;
  h.style.wordBreak = wordBreak;
  h.style.hyphens = hyphens;
  if (needed > width + 1) {
    h.style.setProperty("font-size", `${Math.max(base * 0.55, Math.floor(base * (width / needed) * 0.98))}px`, "important");
  }
}

function fitAll() {
  for (const h of headings()) fit(h);
}

fitAll();
document.fonts?.ready.then(fitAll);
// Fonts and pictures that arrive later change the widths once more.
document.fonts?.addEventListener?.("loadingdone", fitAll);
addEventListener("load", fitAll);
let raf = 0;
addEventListener("resize", () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(fitAll);
});

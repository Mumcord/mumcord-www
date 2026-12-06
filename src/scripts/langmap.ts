// The map on the languages page (src/components/LanguagesPage.astro). Point at a country, reach it
// with the keyboard or tap it: every country with the same main language lights up, and a small
// panel says which language that is and how far its translation has come. Without this script the
// map is still a picture with a label per country and the table below it.

const root = document.querySelector<HTMLElement>("[data-langs-map]");
const tip = document.querySelector<HTMLElement>("[data-langs-tip]");

if (root && tip) {
  type Shape = SVGPathElement;
  /** Per language: native name, name in the page's language, state of the translation, BCP 47 tag. */
  const langs = JSON.parse(tip.dataset.langs ?? "{}") as Record<string, [string, string, string, string]>;
  const states = JSON.parse(tip.dataset.states ?? "{}") as Record<string, string>;
  const part = <T extends Element>(sel: string) => tip.querySelector<T>(sel)!;
  const flag = part<HTMLImageElement>(".lt-flag");
  const nameEl = part<HTMLElement>(".lt-name");
  const langRow = part<HTMLElement>(".lt-lang");
  const nativeEl = part<HTMLElement>(".lt-native");
  const localEl = part<HTMLElement>(".lt-local");
  const stateEl = part<HTMLElement>(".lt-state-text");

  const shapes = Array.from(root.querySelectorAll<Shape>(".lm-c"));
  const group = (attr: "k" | "l") => {
    const m = new Map<string, Shape[]>();
    for (const s of shapes) {
      const v = s.dataset[attr];
      if (v) m.set(v, [...(m.get(v) ?? []), s]);
    }
    return m;
  };
  const byKey = group("k");
  const byLang = group("l");
  const outlines = Array.from(root.querySelectorAll<SVGPathElement>(".lm-cur"));

  /** The country under an event: the shape itself, or the one whose enlarged hit area was met. */
  const shapeOf = (target: EventTarget | null): Shape | null => {
    if (!(target instanceof Element) || !root.contains(target)) return null;
    if (target.classList.contains("lm-c")) return target as Shape;
    if (!target.classList.contains("lm-hit")) return null;
    const key = (target as SVGElement).dataset.k;
    return Array.from(target.parentElement!.querySelectorAll<Shape>(".lm-c")).find((s) => s.dataset.k === key) ?? null;
  };

  let current: Shape | null = null;
  let lit: Shape[] = [];
  /** Where the panel sits: next to the mouse, or above a point that scrolls with the page. */
  let anchor: { shape: Shape; page?: [number, number] } | null = null;

  const place = (x: number, y: number, above: boolean) => {
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    let left: number;
    let top: number;
    if (above) {
      left = x - w / 2;
      top = y - h - 16;
      if (top < 8) top = y + 20;
    } else {
      left = x + 16;
      top = y + 20;
      if (left + w > vw - 14) left = x - w - 14;
      if (top + h > vh - 14) top = y - h - 14;
    }
    // 14px on the right and below: the hard shadow needs its room too.
    left = Math.max(8, Math.min(left, vw - w - 14));
    top = Math.max(8, Math.min(top, vh - h - 14));
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  };

  /** The point deepest inside a country, in viewport pixels. */
  const pointOf = (shape: Shape): [number, number] => {
    const [x, y] = (shape.dataset.at ?? "0,0").split(",").map(Number);
    const m = shape.getScreenCTM();
    return m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [0, 0];
  };

  const hide = () => {
    if (!current) return;
    current = null;
    anchor = null;
    lit.forEach((s) => s.classList.remove("is-hl"));
    lit = [];
    root.classList.remove("has-hl");
    outlines.forEach((o) => o.removeAttribute("d"));
    tip.hidden = true;
  };

  const show = (shape: Shape) => {
    if (shape === current) return;
    lit.forEach((s) => s.classList.remove("is-hl"));
    current = shape;
    const key = shape.dataset.k ?? "";
    const code = shape.dataset.l;
    const info = code ? langs[code] : undefined;
    const twins = byKey.get(key) ?? [shape];
    lit = (code && byLang.get(code)) || twins;
    lit.forEach((s) => s.classList.add("is-hl"));
    // The others step back only when there is a language to follow across the map.
    root.classList.toggle("has-hl", info !== undefined);
    for (const o of outlines) {
      const twin = twins.find((s) => s.ownerSVGElement === o.ownerSVGElement);
      if (twin) o.setAttribute("d", twin.getAttribute("d") ?? "");
      else o.removeAttribute("d");
    }

    nameEl.textContent = shape.dataset.n ?? "";
    const f = shape.dataset.f;
    flag.hidden = !f;
    if (f) flag.src = `/flags/${f}.svg`;
    else flag.removeAttribute("src");
    langRow.hidden = !info;
    if (info) {
      nativeEl.textContent = info[0];
      nativeEl.lang = info[3];
      localEl.textContent = info[1] === info[0] ? "" : info[1];
    }
    tip.dataset.state = info ? info[2] : "missing";
    stateEl.textContent = (info ? states[info[2]] : states.none) ?? "";
    tip.hidden = false;
  };

  const showAt = (shape: Shape, page?: [number, number]) => {
    show(shape);
    anchor = { shape, page };
    settle();
  };
  /** Put an anchored panel back where it belongs, after a scroll for instance. */
  const settle = () => {
    if (!anchor) return;
    const [x, y] = anchor.page ? [anchor.page[0] - scrollX, anchor.page[1] - scrollY] : pointOf(anchor.shape);
    if (y < 0 || y > document.documentElement.clientHeight) hide();
    else place(x, y, true);
  };

  // Mouse and pen: the panel follows the pointer.
  root.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const shape = shapeOf(e.target);
    if (!shape) return hide();
    anchor = null;
    show(shape);
    place(e.clientX, e.clientY, false);
  });
  root.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "touch" && !anchor) hide();
  });

  // Touch: a tap shows the panel above the finger, a tap anywhere else puts it away.
  let touch = false;
  document.addEventListener("pointerdown", (e) => {
    touch = e.pointerType === "touch";
    if (!shapeOf(e.target)) hide();
  });
  root.addEventListener("click", (e) => {
    const shape = shapeOf(e.target);
    if (shape && touch) showAt(shape, [e.pageX, e.pageY]);
  });

  // Keyboard: each map is one Tab stop, the arrow keys walk from country to country.
  root.addEventListener("focusin", (e) => {
    const shape = shapeOf(e.target);
    if (shape?.matches(":focus-visible")) showAt(shape);
  });
  root.addEventListener("focusout", () => {
    if (anchor && !anchor.page) hide();
  });
  const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const at = (s: Shape) => (s.dataset.at ?? "0,0").split(",").map(Number);
  root.addEventListener("keydown", (e) => {
    const from = shapeOf(e.target);
    const step = steps[e.key];
    if (!from || !step || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    // The nearest country in that direction, straight ahead before off to the side.
    const [x, y] = at(from);
    let next: Shape | null = null;
    let best = Infinity;
    for (const s of from.ownerSVGElement!.querySelectorAll<Shape>(".lm-c[tabindex]")) {
      const [sx, sy] = at(s);
      const along = (sx - x) * step[0] + (sy - y) * step[1];
      const across = Math.abs((sx - x) * step[1] - (sy - y) * step[0]);
      if (s === from || along <= 0 || across > along * 2.5) continue;
      const score = along + across * 2;
      if (score < best) [best, next] = [score, s];
    }
    if (!next) return;
    from.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
    // After Escape the focus has not moved in a way the browser shows again by itself.
    if (current !== next) showAt(next);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });

  addEventListener(
    "scroll",
    () => {
      if (anchor) settle();
      else hide();
    },
    { passive: true },
  );
  addEventListener("resize", hide);
}

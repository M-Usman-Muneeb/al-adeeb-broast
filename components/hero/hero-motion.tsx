"use client";
import { useEffect } from "react";
import { isFinePointer, loadEngine, prefersReducedMotion } from "../motion/engine";
import { createHeat } from "./heat";
import { createPicker, type Drift } from "./hit";

// Cursor depth, px at the desktop design width, per unit of pointer offset from the viewport centre (-1..1).
// Pieces move against the cursor, the word (least) with it.
const DEPTH: Record<string, [number, number]> = { small: [-18, -12], large: [-10, -6], word: [5, 3] };
const TILT = 6; // degrees
const SHADE = 10; // px the dish shadow shifts away from the cursor
const TAP_MS = 900;

/** Wires beat 1: cursor depth, dish and letter hover, heat specks, scroll drift, tap on touch. Renders nothing. */
export function HeroMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-hero]");
    if (!root) return;
    const scene = root.querySelector<HTMLElement>(".hero-scene")!;
    const canvas = root.querySelector<HTMLCanvasElement>(".hero-heat")!;
    const fine = isFinePointer();
    const still = prefersReducedMotion(); // static hero: hover and tap only switch outlines on
    const mobile = matchMedia("(max-width: 639px)");
    const off: Array<() => void> = [];
    const listen = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(type, fn, { passive: true });
      off.push(() => el.removeEventListener(type, fn));
    };

    // ---- drift: written straight onto each element's `translate`, never through an inherited CSS variable ----
    const drift = new Map<HTMLElement, Drift>();
    const movers = Array.from(root.querySelectorAll<HTMLElement>("[data-depth]"), (el) => ({
      el, depth: DEPTH[el.dataset.depth!], rise: (el.dataset.rise ?? "0,0").split(",").map(Number),
    }));
    const pos = { x: 0, y: 0, p: 0 }; // pointer -1..1, scroll progress 0..1
    let scale = 1, dirty = false;
    const apply = () => {
      if (!dirty) return;
      dirty = false;
      for (const { el, depth, rise } of movers) {
        const d = { x: pos.x * depth[0] * scale, y: pos.y * depth[1] * scale - pos.p * rise[mobile.matches ? 1 : 0] * scale };
        drift.set(el, d);
        el.style.translate = `${d.x.toFixed(2)}px ${d.y.toFixed(2)}px`;
      }
    };
    const mark = () => { dirty = true; };

    // ---- hover and tap ----
    const picker = createPicker(scene, drift);
    let on: HTMLElement[] = [];
    const release = () => {
      for (const el of on) {
        delete el.dataset.on;
        el.querySelector<HTMLElement>(".face")?.style.removeProperty("transform");
        el.querySelector<HTMLElement>(".shade")?.style.removeProperty("translate");
      }
      on = [];
    };
    const hold = (els: HTMLElement[]) => {
      if (els[0] === on[0]) return;
      release();
      on = els;
      for (const el of els) el.dataset.on = "1";
    };
    const tagFor = (dish: HTMLElement) => scene.querySelector<HTMLElement>(`.tag[data-for="${dish.dataset.id}"]`)!;
    const letterAt = (target: EventTarget | null) => (target as Element | null)?.closest?.(".hl-hit")?.parentElement ?? null;

    const heat = createHeat(canvas, ["--cream", "--flame"].map((v) => getComputedStyle(root).getPropertyValue(v).trim()));
    let canvasAt = { x: 0, y: 0 };
    const measure = () => {
      scale = scene.offsetWidth / Number(mobile.matches ? scene.dataset.wm : scene.dataset.wd);
      picker.measure();
      const r = canvas.getBoundingClientRect();
      canvasAt = { x: r.left + scrollX, y: r.top + scrollY };
      if (fine && !still) heat.resize();
      mark();
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(scene);
    sizes.observe(root);
    for (const piece of scene.querySelectorAll<HTMLElement>(".piece")) sizes.observe(piece); // height arrives with the image
    off.push(() => sizes.disconnect(), () => heat.stop(), release);

    let aim: ((x: number, y: number) => void) | null = null;
    let wanted = { x: 0, y: 0 };
    if (fine) {
      let mouse: { x: number; y: number; target: EventTarget | null } | null = null;
      const hover = () => {
        if (!mouse) return;
        const x = mouse.x + scrollX, y = mouse.y + scrollY;
        const hit = picker.pick(x, y);
        const letter = hit ? null : letterAt(mouse.target);
        if (hit?.dish) {
          hold([hit.dish, tagFor(hit.dish)]);
          if (still) return;
          // Tilt toward the cursor; the shadow shifts the other way. The vector is capped so a corner never exceeds TILT.
          let nx = hit.u * 2 - 1, ny = hit.v * 2 - 1;
          const m = Math.max(1, Math.hypot(nx, ny));
          nx /= m; ny /= m;
          hit.dish.querySelector<HTMLElement>(".face")!.style.transform = `perspective(900px) rotateY(${(nx * TILT).toFixed(2)}deg) rotateX(${(-ny * TILT).toFixed(2)}deg)`;
          hit.dish.querySelector<HTMLElement>(".shade")!.style.translate = `${(-nx * SHADE).toFixed(1)}px ${(-ny * SHADE).toFixed(1)}px`;
        } else if (letter) hold([letter]);
        else release();
      };
      listen(root, "pointermove", (e) => {
        mouse = { x: e.clientX, y: e.clientY, target: e.target };
        wanted = { x: (e.clientX / innerWidth - 0.5) * 2, y: (e.clientY / innerHeight - 0.5) * 2 };
        aim?.(wanted.x, wanted.y);
        if (!still) heat.move(e.clientX + scrollX - canvasAt.x, e.clientY + scrollY - canvasAt.y);
        hover();
      });
      listen(root, "pointerleave", () => { mouse = null; wanted = { x: 0, y: 0 }; aim?.(0, 0); release(); });
      // Scrolling under a resting cursor changes what it is over.
      const onScroll = () => { if (mouse) { mouse.target = document.elementFromPoint(mouse.x, mouse.y); hover(); } };
      addEventListener("scroll", onScroll, { passive: true });
      off.push(() => removeEventListener("scroll", onScroll));
    } else {
      // Touch: tapping a dish pops its tag. `click` never fires for a scroll gesture.
      let timer = 0;
      listen(root, "click", (e) => {
        const dish = picker.pick(e.pageX, e.pageY)?.dish;
        if (!dish) return;
        release();
        hold(still ? [dish, tagFor(dish)] : [tagFor(dish)]);
        clearTimeout(timer);
        timer = window.setTimeout(release, TAP_MS);
      });
      off.push(() => clearTimeout(timer));
    }

    let dead = false;
    if (!still) {
      loadEngine().then(({ gsap }) => {
        if (dead) return;
        if (fine) {
          const x = gsap.quickTo(pos, "x", { duration: 0.6, ease: "power3.out", onUpdate: mark });
          const y = gsap.quickTo(pos, "y", { duration: 0.6, ease: "power3.out", onUpdate: mark });
          aim = (a, b) => { x(a); y(b); };
          if (wanted.x || wanted.y) aim(wanted.x, wanted.y);
        }
        const tween = gsap.to(pos, {
          p: 1, ease: "none", onUpdate: mark,
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        gsap.ticker.add(apply); // runs after the tweens in the same frame; does nothing unless something changed
        off.push(() => { gsap.ticker.remove(apply); tween.scrollTrigger?.kill(); tween.kill(); });
      });
    }
    return () => { dead = true; off.forEach((f) => f()); };
  }, []);
  return null;
}

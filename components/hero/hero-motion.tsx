"use client";
import { useEffect } from "react";
import { isFinePointer, loadEngine, prefersReducedMotion } from "../motion/engine";

const DRIFT_X = 24; // px, max, against the cursor
const DRIFT_Y = 14;
const SCROLL_DRIFT = -40; // px over the first 100vh
const TAP_MS = 600;

/** Wires beat 1: cursor-reactive plate drift, scroll drift, zoom origin per hovered letter, tap on touch. Renders nothing. */
export function HeroMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-hero]");
    if (!root || prefersReducedMotion()) return; // reduced motion: static hero, nothing attached
    const word = root.querySelector<HTMLElement>(".hero-word")!;
    const fine = isFinePointer();
    const off: Array<() => void> = [];
    const pos = { x: 0, y: 0, s: 0 };
    let dirty = false;
    // Written straight to the six plates, not as a CSS variable on the word: an inherited variable restyles the whole subtree.
    // `translate` composes with the per-letter `transform` in hero.css.
    const plates = Array.from(root.querySelectorAll<HTMLElement>(".hl-plate"));
    const apply = () => {
      const t = `${pos.x.toFixed(2)}px ${(pos.y + pos.s).toFixed(2)}px`;
      for (const plate of plates) plate.style.translate = t;
      dirty = false;
    };
    const mark = () => { if (!dirty) { dirty = true; requestAnimationFrame(apply); } };

    // Pointer: attach now, before gsap arrives, so the first move is never missed.
    let tx = 0, ty = 0, setX: ((v: number) => void) | null = null, setY: ((v: number) => void) | null = null;
    if (fine) {
      const onMove = (e: PointerEvent) => {
        tx = -(e.clientX / innerWidth - 0.5) * 2 * DRIFT_X;
        ty = -(e.clientY / innerHeight - 0.5) * 2 * DRIFT_Y;
        setX?.(tx); setY?.(ty);
      };
      const onLeave = () => { tx = ty = 0; setX?.(0); setY?.(0); };
      addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      off.push(() => removeEventListener("pointermove", onMove), () => document.documentElement.removeEventListener("pointerleave", onLeave));

      // Zoom about the pointer inside the hovered window.
      root.querySelectorAll<HTMLElement>(".hl").forEach((hl) => {
        const hit = hl.querySelector<HTMLElement>(".hl-hit")!;
        let rect = word.getBoundingClientRect();
        const origin = (e: PointerEvent) => {
          hl.style.setProperty("--ox", `${e.clientX - rect.left}px`);
          hl.style.setProperty("--oy", `${e.clientY - rect.top}px`);
        };
        const enter = (e: PointerEvent) => { rect = word.getBoundingClientRect(); origin(e); };
        hit.addEventListener("pointerenter", enter);
        hit.addEventListener("pointermove", origin);
        off.push(() => hit.removeEventListener("pointerenter", enter), () => hit.removeEventListener("pointermove", origin));
      });
    } else {
      // Touch: a tap plays the hover lift for 600ms, then settles.
      root.querySelectorAll<HTMLElement>(".hl").forEach((hl) => {
        const hit = hl.querySelector<HTMLElement>(".hl-hit")!;
        let t = 0;
        const tap = () => { hl.dataset.on = "1"; clearTimeout(t); t = window.setTimeout(() => delete hl.dataset.on, TAP_MS); };
        hit.addEventListener("pointerdown", tap);
        off.push(() => { hit.removeEventListener("pointerdown", tap); clearTimeout(t); });
      });
    }

    let dead = false;
    loadEngine().then(({ gsap, ScrollTrigger }) => {
      if (dead) return;
      if (fine) {
        setX = gsap.quickTo(pos, "x", { duration: 0.6, ease: "power3.out", onUpdate: mark });
        setY = gsap.quickTo(pos, "y", { duration: 0.6, ease: "power3.out", onUpdate: mark });
        if (tx || ty) { setX(tx); setY(ty); }
      }
      // Scroll drift: the plate moves a further 40px up through the windows while the hero scrolls away. Native scroll on touch.
      const tween = gsap.to(pos, {
        s: SCROLL_DRIFT, ease: "none", onUpdate: mark,
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      off.push(() => { tween.scrollTrigger?.kill(); tween.kill(); });
      void ScrollTrigger;
    });
    return () => { dead = true; off.forEach((f) => f()); };
  }, []);
  return null;
}

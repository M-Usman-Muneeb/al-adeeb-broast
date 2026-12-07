"use client";
import { useEffect } from "react";
import { isFinePointer, prefersReducedMotion } from "./engine";

const REACH = 56; // px around a button where it starts to lean
const PULL = 8; // px, furthest it moves

/** Magnetic Order buttons in beats 4 and 5 (fine pointer, motion allowed). Listens on those sections only. */
export function Magnet() {
  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    const off: Array<() => void> = [];
    for (const section of document.querySelectorAll<HTMLElement>(".branches, .final")) {
      const targets = Array.from(section.querySelectorAll<HTMLElement>(".branch-order, .final-order a"));
      const at = targets.map(() => ({ x: 0, y: 0 }));
      const set = (i: number, x: number, y: number) => {
        if (at[i].x === x && at[i].y === y) return;
        at[i] = { x, y };
        targets[i].style.translate = x || y ? `${x}px ${y}px` : "";
      };
      const move = (e: PointerEvent) =>
        targets.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          // distance from the button's resting centre, so its own movement does not feed back
          const dx = e.clientX - (r.left + r.width / 2 - at[i].x), dy = e.clientY - (r.top + r.height / 2 - at[i].y);
          const near = Math.abs(dx) < r.width / 2 + REACH && Math.abs(dy) < r.height / 2 + REACH;
          set(i, near ? Math.round((dx / (r.width / 2 + REACH)) * PULL) : 0, near ? Math.round((dy / (r.height / 2 + REACH)) * PULL) : 0);
        });
      const rest = () => targets.forEach((_, i) => set(i, 0, 0));
      section.addEventListener("pointermove", move, { passive: true });
      section.addEventListener("pointerleave", rest);
      off.push(() => { section.removeEventListener("pointermove", move); section.removeEventListener("pointerleave", rest); rest(); });
    }
    return () => off.forEach((f) => f());
  }, []);
  return null;
}

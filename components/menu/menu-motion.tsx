"use client";
import { useEffect } from "react";
import { isFinePointer, prefersReducedMotion } from "../motion/engine";

const TILT = 6; // degrees, most a cutout leans toward the cursor

/** Beat 3 behaviour: the category bar marks the category crossing a line 30% down the screen (and keeps it in view
 *  when the bar scrolls sideways on phones); on a fine pointer with motion allowed, cutouts tilt toward the cursor. */
export function MenuMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-menu]");
    if (!root) return;
    const off: Array<() => void> = [];

    // ---- active category ----
    const bar = root.querySelector<HTMLElement>(".menu-bar ul")!;
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>(".menu-bar a"));
    const show = (id: string | null) => {
      for (const a of links) {
        const on = a.dataset.cat === id;
        if (on === (a.getAttribute("aria-current") === "true")) continue;
        if (on) {
          a.setAttribute("aria-current", "true");
          if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - 16, behavior: "instant" });
        } else a.removeAttribute("aria-current");
      }
    };
    const line = new IntersectionObserver(
      (entries) => { for (const e of entries) if (e.isIntersecting) show(e.target.id); },
      { rootMargin: "-30% 0px -69% 0px" },
    );
    root.querySelectorAll(".cat").forEach((el) => line.observe(el));
    // above the first category nothing is current
    const top = new IntersectionObserver(([e]) => { if (e.isIntersecting && e.boundingClientRect.top > 0) show(null); }, { rootMargin: "-30% 0px -69% 0px" });
    top.observe(root.querySelector(".menu-bar")!);
    off.push(() => { line.disconnect(); top.disconnect(); });

    // ---- tilt toward the cursor (fine pointer, motion allowed); one listener, written once per frame ----
    if (isFinePointer() && !prefersReducedMotion()) {
      let current: HTMLElement | null = null, frame = 0, x = 0, y = 0;
      const write = () => {
        frame = 0;
        if (!current) return;
        const r = current.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, ((x - r.left) / r.width) * 2 - 1));
        const dy = Math.max(-1, Math.min(1, ((y - r.top) / r.height) * 2 - 1));
        current.style.transform = `perspective(800px) rotateX(${(-dy * TILT).toFixed(2)}deg) rotateY(${(dx * TILT).toFixed(2)}deg)`;
      };
      const rest = (el: HTMLElement | null) => { if (el) el.style.transform = ""; };
      const move = (e: PointerEvent) => {
        const pic = (e.target as Element).closest?.<HTMLElement>(".stage-pic")?.querySelector<HTMLElement>(".stage-tilt") ?? null;
        if (pic !== current) { rest(current); current = pic; }
        x = e.clientX; y = e.clientY;
        if (current && !frame) frame = requestAnimationFrame(write);
      };
      const leave = () => { rest(current); current = null; };
      root.addEventListener("pointermove", move, { passive: true });
      root.addEventListener("pointerleave", leave);
      off.push(() => { root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave); cancelAnimationFrame(frame); leave(); });
    }
    return () => off.forEach((f) => f());
  }, []);
  return null;
}

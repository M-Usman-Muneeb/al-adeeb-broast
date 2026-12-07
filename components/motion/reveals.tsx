"use client";
import { useEffect } from "react";
import { prefersReducedMotion } from "./engine";

/** One-time reveals for [data-reveal], and the phone Order bar stepping aside where the page has its own buttons.
 *  An element is only put in its waiting state ("armed") once it is within 1.5 screens and still below the fold, so
 *  nothing far down the page is hidden at rest, and nothing already in view ever blinks. */
export function Reveals() {
  useEffect(() => {
    const off: Array<() => void> = [];

    const bar = document.querySelector<HTMLElement>(".order-bar");
    const ends = new Set<Element>();
    const end = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ends[e.isIntersecting ? "add" : "delete"](e.target);
        bar?.toggleAttribute("data-away", ends.size > 0);
      },
      { rootMargin: "0px 0px -50% 0px" },
    );
    document.querySelectorAll("[data-end]").forEach((el) => end.observe(el));
    off.push(() => end.disconnect());

    if (!prefersReducedMotion()) {
      const seen = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            (e.target as HTMLElement).dataset.state = "in";
            seen.unobserve(e.target);
          }
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      const near = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            near.unobserve(e.target);
            if (e.boundingClientRect.top < innerHeight) continue; // already on screen: leave it alone
            (e.target as HTMLElement).dataset.state = "armed";
            seen.observe(e.target);
          }
        },
        { rootMargin: "0px 0px 150% 0px" },
      );
      document.querySelectorAll("[data-reveal]").forEach((el) => near.observe(el));
      off.push(() => { near.disconnect(); seen.disconnect(); });
    }
    return () => off.forEach((f) => f());
  }, []);
  return null;
}

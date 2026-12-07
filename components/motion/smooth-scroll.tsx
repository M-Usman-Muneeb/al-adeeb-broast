"use client";
import { useEffect } from "react";
import { getLenis, loadEngine, prefersReducedMotion } from "./engine";

/** Starts Lenis (desktop fine pointer, no reduced motion) synced to ScrollTrigger. Renders nothing.
 *  In-page links (#menu, #menu-burgers, ...) glide with Lenis when it runs, stopping at the target's scroll-margin-top;
 *  without Lenis the browser jumps natively and honours the same margin. */
export function SmoothScroll() {
  useEffect(() => {
    if (!prefersReducedMotion()) void loadEngine();
    const onClick = (e: MouseEvent) => {
      const lenis = getLenis();
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!lenis || !a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      // absolute Y from the real scroll position: Lenis's own value can lag a native jump (scrollbar drag, keyboard)
      const y = target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(target).scrollMarginTop || "0");
      lenis.scrollTo(y, { duration: 1 });
      history.replaceState(null, "", a.hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

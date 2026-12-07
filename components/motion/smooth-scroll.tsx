"use client";
import { useEffect } from "react";
import { getLenis, loadEngine, prefersReducedMotion } from "./engine";

/** Where `el` should sit: its top at its own scroll-margin-top (header, plus the menu bar inside the menu). */
const targetY = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop || "0");

/** Scrolls to an in-page target and makes sure it lands there. The page can change under a moving scroll (beat 2's pin
 *  spacing, the hero hand-off, images and fonts arriving), so when the scroll ends it measures again and corrects
 *  instantly, up to three times. Lenis on desktop; native smooth (or instant under reduced motion) elsewhere. */
export function scrollToTarget(el: HTMLElement) {
  const lenis = getLenis();
  const still = prefersReducedMotion();
  let passes = 0;
  const settle = () => {
    const off = targetY(el) - scrollY;
    if (Math.abs(off) <= 1 || ++passes > 3) return;
    if (lenis) lenis.scrollTo(targetY(el), { immediate: true, force: true, onComplete: settle });
    else { scrollTo({ top: targetY(el), behavior: "instant" }); requestAnimationFrame(settle); }
  };
  if (lenis) { lenis.scrollTo(targetY(el), { duration: 1, force: true, onComplete: settle }); return; }
  if (still) { scrollTo({ top: targetY(el), behavior: "instant" }); requestAnimationFrame(settle); return; }
  let done = false;
  const end = () => { if (done) return; done = true; removeEventListener("scrollend", end); settle(); };
  addEventListener("scrollend", end);
  setTimeout(end, 1600); // browsers without scrollend
  scrollTo({ top: targetY(el), behavior: "smooth" });
}

/** Starts Lenis (desktop fine pointer, no reduced motion) synced to ScrollTrigger, and routes every in-page link
 *  (#menu, #menu-burgers, #branches, ...) through scrollToTarget. Renders nothing. Without JS the browser's own jump
 *  and the same scroll-margin-top still apply. */
export function SmoothScroll() {
  useEffect(() => {
    if (!prefersReducedMotion()) void loadEngine();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      history.replaceState(null, "", a.hash);
      scrollToTarget(target);
      // move focus for keyboard and screen reader users without a second scroll
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}

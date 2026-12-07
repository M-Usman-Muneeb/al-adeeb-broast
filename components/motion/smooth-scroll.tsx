"use client";
import { useEffect } from "react";
import { loadEngine, prefersReducedMotion } from "./engine";

/** Starts Lenis (desktop fine pointer, no reduced motion) synced to ScrollTrigger. Renders nothing. */
export function SmoothScroll() {
  useEffect(() => {
    if (!prefersReducedMotion()) void loadEngine();
  }, []);
  return null;
}

// Loads GSAP + ScrollTrigger (+ Lenis on desktop fine pointer) once, off the critical path.
// Lenis is never started on touch devices or under prefers-reduced-motion: native scroll stays native.
type Engine = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };
type Lenis = import("lenis").default;

let engine: Promise<Engine> | null = null;
let lenis: Lenis | null = null;

export const isFinePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The running Lenis instance, or null (touch, reduced motion, not loaded yet). Dialogs stop it while open. */
export const getLenis = () => lenis;

export function loadEngine(): Promise<Engine> {
  engine ??= (async () => {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
    gsap.registerPlugin(ScrollTrigger);
    if (isFinePointer() && !prefersReducedMotion()) {
      const { default: Lenis } = await import("lenis");
      lenis = new Lenis({ lerp: 0.1 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis!.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    return { gsap, ScrollTrigger };
  })();
  return engine;
}

import type { CSSProperties } from "react";
import { MASKS } from "./masks.generated";
import { OrderMenu } from "../order-menu";
import { HeroMotion } from "./hero-motion";
import "./hero.css";

// Beat 1, "Through the Letters" (docs/scroll-script.md). BROAST is six windows (SVG-outline clip paths) over one
// food-only plate (A1 desktop, A2 mobile). Layout comes from masks.generated.ts: one line on desktop, BRO / AST on mobile.
const IMG = "/images/hero";
const PLATE = { desktop: { w: 1155, h: 656 }, mobile: { w: 800, h: 656 } } as const;
const LETTERS = MASKS.desktop.letters.map((d, i) => ({ d, m: MASKS.mobile.letters[i] }));
const unique = Array.from(new Set(LETTERS.map((l) => l.d.ch)));
const MOBILE_Q = "(max-width: 639px)";
const DESKTOP_Q = "(min-width: 640px)";

function Plate() {
  return (
    <picture>
      <source media={MOBILE_Q} type="image/avif" srcSet={`${IMG}/hero-plate-mobile.avif`} />
      <source media={MOBILE_Q} type="image/webp" srcSet={`${IMG}/hero-plate-mobile.webp`} />
      <source type="image/avif" srcSet={`${IMG}/hero-plate-desktop.avif`} />
      <source type="image/webp" srcSet={`${IMG}/hero-plate-desktop.webp`} />
      {/* Decorative: the h1 carries the accessible name. Pre-encoded files are served as-is (no optimiser) so reported bytes are wire bytes. */}
      <img src={`${IMG}/hero-plate-desktop.webp`} alt="" width={PLATE.desktop.w} height={PLATE.desktop.h} decoding="async" fetchPriority="high" draggable={false} />
    </picture>
  );
}

export function Hero() {
  const stageVars = {
    "--sa-d": MASKS.desktop.aspect, "--sa-m": MASKS.mobile.aspect,
    "--pa-d": PLATE.desktop.w / PLATE.desktop.h, "--pa-m": PLATE.mobile.w / PLATE.mobile.h,
  } as CSSProperties;

  return (
    <section className="hero" data-hero style={stageVars}>
      {/* LCP: the plate. One preload per breakpoint, AVIF first. */}
      <link rel="preload" as="image" href={`${IMG}/hero-plate-desktop.avif`} type="image/avif" media={DESKTOP_Q} fetchPriority="high" />
      <link rel="preload" as="image" href={`${IMG}/hero-plate-mobile.avif`} type="image/avif" media={MOBILE_Q} fetchPriority="high" />

      <svg className="hero-defs" width="0" height="0" aria-hidden focusable="false">
        <defs>
          {unique.map((ch) => (
            <clipPath key={ch} id={`hm-${ch}`} clipPathUnits="objectBoundingBox">
              <path d={MASKS.paths[ch as keyof typeof MASKS.paths]} />
            </clipPath>
          ))}
        </defs>
      </svg>

      <h1 className="hero-word">
        <span className="sr-only">Al Adeeb Broast</span>
        {LETTERS.map(({ d, m }, i) => {
          const clip = { clipPath: `url(#hm-${d.ch})` };
          const vars = {
            "--i": i,
            "--dl": d.l, "--dt": d.t, "--dw": d.w, "--dh": d.h,
            "--ml": m.l, "--mt": m.t, "--mw": m.w, "--mh": m.h,
          } as CSSProperties;
          return (
            <span className="hl" key={d.ch + i} style={vars} data-row={m.t > 0.5 ? 2 : 1} aria-hidden>
              <span className="hl-hit" style={clip} />
              <span className="hl-lift">
                <span className="hl-shadow" style={clip} />
                <span className="hl-win" style={clip}>
                  <span className="hl-plate">
                    <span className="hl-zoom"><Plate /></span>
                  </span>
                </span>
              </span>
            </span>
          );
        })}
      </h1>

      <div className="hero-foot">
        <p className="hero-line">Saudi-style spicy injected broast. Karachi.</p>
        <OrderMenu variant="hero" />
      </div>
      <HeroMotion />
    </section>
  );
}

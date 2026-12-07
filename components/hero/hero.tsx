import type { CSSProperties } from "react";
import { MASKS } from "./masks.generated";
import { Flames } from "./flames";
import { Pieces, SCENE } from "./pieces";
import { Strip } from "./strip";
import { HeroMotion } from "./hero-motion";
import "./hero.css";

// Beat 1 (docs/scroll-script.md). BROAST is six flat cream letters cut from SVG glyph outlines (masks.generated.ts: one line
// on desktop, BRO / AST on mobile) with a hard ink offset shadow, at the bottom of a fixed-ratio "scene"; whole-dish cutouts
// (pieces.tsx) break out of it; flames behind; info strip below.
const LETTERS = MASKS.desktop.letters.map((d, i) => ({ d, m: MASKS.mobile.letters[i] }));
const unique = Array.from(new Set(LETTERS.map((l) => l.d.ch)));

export function Hero() {
  const stageVars = {
    "--sa-d": MASKS.desktop.aspect, "--sa-m": MASKS.mobile.aspect,
    "--sw-d": SCENE.desktop.w, "--sh-d": SCENE.desktop.h, "--sw-m": SCENE.mobile.w, "--sh-m": SCENE.mobile.h,
  } as CSSProperties;

  return (
    <section className="hero" data-hero style={stageVars}>
      {/* LCP: the big box cutout. */}
      <link rel="preload" as="image" href="/images/hero/layers/half-broast.avif" type="image/avif" fetchPriority="high" crossOrigin="anonymous" />

      <svg className="hero-defs" width="0" height="0" aria-hidden focusable="false">
        <defs>
          {unique.map((ch) => (
            <clipPath key={ch} id={`hm-${ch}`} clipPathUnits="objectBoundingBox">
              <path d={MASKS.paths[ch as keyof typeof MASKS.paths]} />
            </clipPath>
          ))}
        </defs>
      </svg>

      <Flames />
      <canvas className="hero-heat" aria-hidden />

      <div className="hero-stage">
        <div className="hero-scene" data-wd={SCENE.desktop.w} data-wm={SCENE.mobile.w}>
          <h1 className="hero-word" data-depth="word">
            <span className="sr-only">Al Adeeb Broast</span>
            {LETTERS.map(({ d, m }, i) => {
              const clip = { clipPath: `url(#hm-${d.ch})` };
              const vars = {
                "--i": i,
                "--dl": d.l, "--dt": d.t, "--dw": d.w, "--dh": d.h,
                "--ml": m.l, "--mt": m.t, "--mw": m.w, "--mh": m.h,
              } as CSSProperties;
              return (
                <span className="hl" key={d.ch + i} style={vars} aria-hidden>
                  <span className="hl-hit" style={clip} />
                  <span className="hl-lift">
                    <span className="hl-shadow" style={clip} />
                    <span className="hl-fill" style={clip} />
                  </span>
                </span>
              );
            })}
          </h1>
          <Pieces />
        </div>
      </div>

      <Strip />
      <HeroMotion />
    </section>
  );
}

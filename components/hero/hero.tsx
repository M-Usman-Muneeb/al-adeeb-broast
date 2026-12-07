import type { CSSProperties } from "react";
import { MASKS } from "./masks.generated";
import { Flames } from "./flames";
import { Pieces, SCENE } from "./pieces";
import { Strip } from "./strip";
import { HeroMotion } from "./hero-motion";
import "./hero.css";

// Beat 1, "Through the Letters" (docs/scroll-script.md). BROAST is six windows (SVG-outline clip paths) over one
// food-only plate (A1 desktop, A2 mobile). Layout comes from masks.generated.ts: one line on desktop, BRO / AST on mobile.
// v3: letter variant A/B (LETTER_VARIANT). v2: the word sits at the bottom of a fixed-ratio "scene"; whole-dish cutouts (pieces.tsx) break out of it; flames behind; info strip below.
const IMG = "/images/hero";
const PLATE = { desktop: { w: 1155, h: 656 }, mobile: { w: 800, h: 656 } } as const;
const LETTERS = MASKS.desktop.letters.map((d, i) => ({ d, m: MASKS.mobile.letters[i] }));
const unique = Array.from(new Set(LETTERS.map((l) => l.d.ch)));
/** Letter style. "A": windows onto the food plate. "B": flat cream letters with the ink shadow, no plate.
 *  Change here to pick one at build time; `?letters=A` or `?letters=B` overrides it in the browser without a rebuild. */
export const LETTER_VARIANT: "A" | "B" = "A";
/** Per-letter plate offset (desktop, in word heights): the T would otherwise show the nuggets box and its slogan. */
const PLATE_NUDGE: Record<number, number> = { 5: 0.34 };
const VARIANT_SWITCH = `(function(s){var v=new URLSearchParams(location.search).get("letters");if(v==="A"||v==="B")s.dataset.letters=v})(document.currentScript.parentElement)`;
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
    "--sw-d": SCENE.desktop.w, "--sh-d": SCENE.desktop.h, "--sw-m": SCENE.mobile.w, "--sh-m": SCENE.mobile.h,
  } as CSSProperties;

  return (
    <section className="hero" data-hero data-letters={LETTER_VARIANT} style={stageVars} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: VARIANT_SWITCH }} />
      {/* LCP candidates: the big box cutout and the plate. AVIF first, one plate preload per breakpoint. */}
      <link rel="preload" as="image" href="/images/hero/layers/half-broast.avif" type="image/avif" fetchPriority="high" />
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

      <Flames />

      <div className="hero-stage">
        <div className="hero-scene">
          <h1 className="hero-word">
            <span className="sr-only">Al Adeeb Broast</span>
            {LETTERS.map(({ d, m }, i) => {
              const clip = { clipPath: `url(#hm-${d.ch})` };
              const vars = {
                "--i": i, "--fy-d": PLATE_NUDGE[i] ?? 0,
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
          <Pieces />
        </div>
      </div>

      <Strip />
      <HeroMotion />
    </section>
  );
}

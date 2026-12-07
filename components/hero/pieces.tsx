import type { CSSProperties } from "react";
import { LAYERS } from "./layers.generated";

// Front layer of hero v2: whole dishes and small items placed on the "scene" (docs/scroll-script.md, beat 1).
// Coordinates are design px on the scene: desktop 1354 x 700, mobile 358 x 616. [left, top, width].
// `z` below 2 sits behind the BROAST word, above 2 in front of it. No `m` means the piece is not shown or loaded on phones.
export const SCENE = { desktop: { w: 1354, h: 700 }, mobile: { w: 358, h: 616 } } as const;
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";
const MOBILE_Q = "(max-width: 639px)";
const DIR = "/images/hero/layers";

type Piece = { id: keyof typeof LAYERS; z: number; d: [number, number, number]; m?: [number, number, number] };

const PIECES: Piece[] = [
  // Big four, stacked as in the campaign creative so each cut edge hides behind its neighbour: box over sub over nuggets.
  // They overlap only the top sliver of the word, so every letter stays readable.
  { id: "arabian-nuggets", z: 4, d: [966, 4, 372], m: [0, 6, 182] },
  { id: "big-arabian", z: 5, d: [926, 132, 360] },
  { id: "half-broast", z: 6, d: [466, 0, 524], m: [66, 30, 292] },
  { id: "monster-chick", z: 5, d: [150, 84, 312], m: [0, 90, 152] },
  // Small items, three depths: back (z 1), middle (z 3), front (z 7). Long side stays 120-220 CSS px.
  { id: "plain-fries", z: 1, d: [288, 6, 206] },
  { id: "mirinda", z: 1, d: [478, 24, 46] },
  { id: "7up", z: 1, d: [158, 14, 52], m: [176, 0, 33] },
  { id: "add-meal", z: 3, d: [6, 8, 138] },
  { id: "dew", z: 3, d: [1294, 62, 58], m: [314, 10, 38] },
  { id: "nugget-box", z: 3, d: [1166, 192, 184] },
  { id: "garlic-dip", z: 7, d: [26, 192, 126] },
  { id: "bun", z: 7, d: [380, 248, 134] }, // also hides the burger's straight cut (lower right of its bottom bun)
];
const BIG: Piece["id"][] = ["half-broast", "monster-chick", "big-arabian", "arabian-nuggets"];

/** The large dishes each breakpoint really shows (ids match data/menu.json). The strip prices only these. */
export const SHOWN = {
  desktop: PIECES.filter((p) => BIG.includes(p.id)).map((p) => p.id as string),
  mobile: PIECES.filter((p) => BIG.includes(p.id) && p.m).map((p) => p.id as string),
};

/** CSS px limits: never above native resolution; small items also keep their long side within 120-220. */
function limits(id: Piece["id"]): CSSProperties {
  const { w, h, max } = LAYERS[id];
  if (BIG.includes(id)) return { maxWidth: `${max}px` };
  const long = Math.max(w, h);
  return { maxWidth: `${Math.min(max, Math.floor((220 * w) / long))}px`, minWidth: `${Math.min(max, Math.ceil((120 * w) / long))}px` };
}

export function Pieces() {
  return (
    <>
      {PIECES.map(({ id, z, d, m }) => {
        const { w, h } = LAYERS[id];
        const vars = {
          "--dx0": d[0], "--dy0": d[1], "--dw0": d[2],
          ...(m && { "--mx0": m[0], "--my0": m[1], "--mw0": m[2] }),
          ...limits(id),
          zIndex: z,
        } as CSSProperties;
        return (
          <picture key={id} className="piece" data-mobile={m ? "1" : "0"} style={vars}>
            {!m && <source media={MOBILE_Q} srcSet={BLANK} />}
            <source type="image/avif" srcSet={`${DIR}/${id}.avif`} />
            <img src={`${DIR}/${id}.webp`} alt="" width={w} height={h} decoding="async" draggable={false}
              fetchPriority={id === "half-broast" ? "high" : "auto"} />
          </picture>
        );
      })}
    </>
  );
}

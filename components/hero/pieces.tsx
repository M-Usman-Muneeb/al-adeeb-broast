import type { CSSProperties } from "react";
import menu from "@/data/menu.json";
import { LAYERS } from "./layers.generated";

// Front layer of the hero (v3): whole dishes and small items placed on the "scene" (docs/scroll-script.md, beat 1).
// Coordinates are design px on the scene: desktop 1354 x 700, mobile 358 x 616. [left, top, width].
// `z` below 2 sits behind the BROAST word, above 2 in front of it. No `m` means the piece is not shown or loaded on phones.
export const SCENE = { desktop: { w: 1354, h: 700 }, mobile: { w: 358, h: 616 } } as const;
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";
const MOBILE_Q = "(max-width: 639px)";
const DESKTOP_Q = "(min-width: 640px)";
const DIR = "/images/hero/layers";

type XY = [number, number];
type Piece = {
  id: keyof typeof LAYERS; z: number; d?: [number, number, number]; m?: [number, number, number]; // no d: phones only, no m: desktop only
  tag?: { d: XY; m?: XY }; // price tag position on the scene (large dishes only)
};

const PIECES: Piece[] = [
  // Big four, stacked as in the campaign creative so each cut edge hides behind its neighbour: box over sub over nuggets.
  // They overlap only the top sliver of the word, so every letter stays readable.
  { id: "arabian-nuggets", z: 4, d: [966, 4, 372], m: [0, 6, 182], tag: { d: [1186, 26], m: [118, 0] } },
  { id: "big-arabian", z: 5, d: [926, 132, 360], tag: { d: [930, 246] } },
  { id: "half-broast", z: 6, d: [466, 0, 524], m: [66, 30, 292], tag: { d: [480, 250], m: [250, 124] } },
  { id: "monster-chick", z: 5, d: [150, 84, 312], m: [0, 90, 152], tag: { d: [182, 72], m: [0, 170] } },
  // Small items (desktop 4, phones 1), three depths: back (z 1), middle (z 3), front (z 7). Long side stays 120-220 CSS px.
  { id: "plain-fries", z: 1, d: [300, 4, 196] },
  { id: "add-meal", z: 3, d: [6, 40, 138] },
  { id: "dew", z: 3, d: [1294, 62, 58], m: [314, 10, 38] },
  { id: "garlic-dip", z: 7, d: [356, 236, 126] }, // also hides the burger's straight cut (lower right of its bottom bun)
];
const BIG: Piece["id"][] = ["half-broast", "monster-chick", "big-arabian", "arabian-nuggets"];
const fmt = (rs: number) => `Rs. ${rs.toLocaleString("en-US")}`;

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
          ...(d && { "--dx0": d[0], "--dy0": d[1], "--dw0": d[2] }),
          ...(m && { "--mx0": m[0], "--my0": m[1], "--mw0": m[2] }),
          ...limits(id),
          zIndex: z,
        } as CSSProperties;
        return (
          <picture key={id} className="piece" data-mobile={m ? "1" : "0"} data-desktop={d ? "1" : "0"} style={vars}>
            {!m && <source media={MOBILE_Q} srcSet={BLANK} />}
            {!d && <source media={DESKTOP_Q} srcSet={BLANK} />}
            <source type="image/avif" srcSet={`${DIR}/${id}.avif`} />
            <img src={`${DIR}/${id}.webp`} alt="" width={w} height={h} decoding="async" draggable={false}
              fetchPriority={id === "half-broast" ? "high" : "auto"} />
          </picture>
        );
      })}
      {/* Price tags: real list prices from data/menu.json, one per large dish. Hard-edged, static. */}
      {PIECES.filter((p) => p.tag).map(({ id, m, tag }) => {
        const item = menu.items.find((i) => i.id === id)!;
        const vars = {
          "--dx0": tag!.d[0], "--dy0": tag!.d[1],
          ...(m && tag!.m && { "--mx0": tag!.m[0], "--my0": tag!.m[1] }),
        } as CSSProperties;
        return (
          <p key={`tag-${id}`} className="tag" data-impeccable-ignore="hard-offset-shadow" data-mobile={m && tag!.m ? "1" : "0"} style={vars}>
            <span className="tag-name">{item.name}</span>
            <span className="tag-price">{fmt(item.priceRs)}</span>
          </p>
        );
      })}
    </>
  );
}

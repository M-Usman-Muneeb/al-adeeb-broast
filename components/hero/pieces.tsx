import type { CSSProperties } from "react";
import menu from "@/data/menu.json";
import { LAYERS } from "./layers.generated";

// Front layer of the hero: whole dishes and small items placed on the "scene" (docs/scroll-script.md, beat 1).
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
  tag?: { d: XY; m?: XY; mRight?: true }; // price tag position on the scene; only the large dishes have one, and only they tilt.
  // mRight: on phones x is the tag's right edge, so a tag (fixed px) never runs into what is right of it on a small scene
  depth: "small" | "large"; // cursor parallax layer
  rise: XY; // design px drifted up as the hero scrolls away: [desktop, mobile]
};

// Motion rule: a straight cut only stays hidden while it and its cover move together. The pairs are box over sandwich,
// sandwich over nuggets, dip over burger. All of those share the "large" cursor depth (so the dip does too) and keep
// close scroll rates.
const PIECES: Piece[] = [
  // Big four, stacked as in the campaign creative so each cut edge hides behind its neighbour: box over sub over nuggets.
  // Phones show two (box over burger) with their tags in the clear band above them, left and right, so no tag sits on a dish.
  // They overlap only the top sliver of the word, so every letter stays readable.
  { id: "arabian-nuggets", z: 4, d: [966, 4, 372], tag: { d: [1186, 26] }, depth: "large", rise: [54, 0] }, // desktop only (F13: phones were too packed)
  { id: "big-arabian", z: 5, d: [926, 132, 360], tag: { d: [930, 246] }, depth: "large", rise: [66, 0] },
  { id: "half-broast", z: 6, d: [466, 0, 524], m: [72, 52, 272], tag: { d: [480, 250], m: [356, 4], mRight: true }, depth: "large", rise: [0, 0] }, // no drift: it lifts off into beat 2
  { id: "monster-chick", z: 5, d: [150, 84, 312], m: [0, 92, 160], tag: { d: [182, 72], m: [0, 4] }, depth: "large", rise: [104, 32] },
  // Small items (desktop 4, phones 1), three depths: back (z 1), middle (z 3), front (z 7). Long side stays 120-220 CSS px.
  { id: "plain-fries", z: 1, d: [300, 4, 196], depth: "small", rise: [40, 0] },
  { id: "add-meal", z: 3, d: [6, 40, 138], depth: "small", rise: [140, 0] },
  // Pepsi, sold at both branches (Dew became DHA only on 2026-12-07). 54 px is its native width.
  { id: "pepsi", z: 3, d: [1294, 62, 54], m: [320, 66, 34], depth: "small", rise: [170, 56] }, // phones: under the Half Broast tag
  { id: "garlic-dip", z: 7, d: [356, 236, 126], depth: "large", rise: [104, 0] }, // covers the burger's straight cut
];
const BIG: Piece["id"][] = ["half-broast", "monster-chick", "big-arabian", "arabian-nuggets"];
/** Intro order: the box lands first, small items last. The dip lands with the burger, whose straight cut it covers. */
const DROP: Partial<Record<Piece["id"], number>> = {
  "half-broast": 0, "monster-chick": 1, "garlic-dip": 1, "big-arabian": 2, "arabian-nuggets": 3, "plain-fries": 4, "add-meal": 5, "pepsi": 6,
};
const fmt = (rs: number) => `Rs. ${rs.toLocaleString("en-US")}`;

/** CSS px limits: never above native resolution; small items also keep their long side within 120-220. */
function limits(id: Piece["id"]): CSSProperties {
  const { w, h, max } = LAYERS[id];
  if (BIG.includes(id)) return { maxWidth: `${max}px` };
  const long = Math.max(w, h);
  return { maxWidth: `${Math.min(max, Math.floor((220 * w) / long))}px`, minWidth: `${Math.min(max, Math.ceil((120 * w) / long))}px` };
}

/** The dish shadow is the dish's own alpha as a mask over flat ink: no extra bytes, and it can move on its own.
 *  A plain AVIF url on purpose: a mask that fails to load hides its element, so the worst case is no shadow. An
 *  image-set() value that an old browser rejects would drop the mask and leave a solid ink box. */
export function shade(id: Piece["id"]): CSSProperties {
  const { w, h, off } = LAYERS[id];
  return {
    "--mask": `url("${DIR}/${id}.avif")`,
    "--sx": `${((off / w) * 100).toFixed(2)}%`, "--sy": `${((off / h) * 100).toFixed(2)}%`,
  } as CSSProperties;
}

export function Pieces() {
  return (
    <>
      {PIECES.map(({ id, z, d, m, tag, depth, rise }) => {
        const { w, h } = LAYERS[id];
        const vars = {
          ...(d && { "--dx0": d[0], "--dy0": d[1], "--dw0": d[2] }),
          ...(m && { "--mx0": m[0], "--my0": m[1], "--mw0": m[2] }),
          ...limits(id),
          zIndex: z,
        } as CSSProperties;
        return (
          <div key={id} className="piece" data-id={id} data-depth={depth} data-rise={rise.join()} data-dish={tag ? "" : undefined}
            data-mobile={m ? "1" : "0"} data-desktop={d ? "1" : "0"} style={vars}>
            <div className="drop" data-solid={id === "half-broast" ? "" : undefined} style={{ "--n": DROP[id] } as CSSProperties}>
              {tag && <span className="shade" style={shade(id)} aria-hidden />}
              <picture className="face">
                {!m && <source media={MOBILE_Q} srcSet={BLANK} />}
                {!d && <source media={DESKTOP_Q} srcSet={BLANK} />}
                <source type="image/avif" srcSet={`${DIR}/${id}.avif`} />
                {/* crossOrigin matches the mask request (CORS mode), so each file is fetched once. */}
                <img src={`${DIR}/${id}.webp`} alt="" width={w} height={h} decoding="async" draggable={false} crossOrigin="anonymous"
                  fetchPriority={id === "half-broast" ? "high" : "auto"} />
              </picture>
            </div>
          </div>
        );
      })}
      {/* Price tags: real list prices from data/menu.json, one per large dish. Each travels with its dish. */}
      {PIECES.filter((p) => p.tag).map(({ id, m, tag, depth, rise }, n) => {
        const item = menu.items.find((i) => i.id === id)!;
        const vars = {
          "--dx0": tag!.d[0], "--dy0": tag!.d[1], "--n": n,
          ...(m && tag!.m && { "--mx0": tag!.m[0], "--my0": tag!.m[1] }),
        } as CSSProperties;
        return (
          <p key={`tag-${id}`} className="tag" data-for={id} data-depth={depth} data-rise={rise.join()} data-mright={tag!.mRight ? "" : undefined}
            data-impeccable-ignore="hard-offset-shadow" data-mobile={m && tag!.m ? "1" : "0"} style={vars}>
            <span className="tag-name">{item.name}</span>
            <span className="tag-price">{fmt(item.priceRs)}</span>
          </p>
        );
      })}
    </>
  );
}

import type { CSSProperties } from "react";
import menu from "@/data/menu.json";
import { LAYERS } from "../hero/layers.generated";
import { shade } from "../hero/pieces";
import { OrderLinks } from "../order-links";
import { ExplodedMotion } from "./exploded-motion";
import "./exploded.css";

// Beat 2, "the exploded meal" (docs/scroll-script.md). The default styles ARE the finished, open layout, so reduced
// motion and a failed script both get a static diagram; exploded-motion.tsx only moves things back and plays them in.
// Coordinates are design px on the scene: desktop 1354 x 760, phones 358 x 600.
const DIR = "/images/hero/layers";
type XY = [number, number];
type XYW = [number, number, number];

const BOX: { d: XYW; m: XYW } = { d: [380, 215, 560], m: [48, 215, 270] };

/** `from`: where the part starts, as a fraction of the box, plus its scale there; null rises into its own spot.
 *  `move`: pin-progress window of the flight. */
const PARTS: { key: string; id: keyof typeof LAYERS; d: XYW; m: XYW; from: [number, number, number] | null; move: XY }[] = [
  { key: "bun-a", id: "extra-bun", d: [850, 70, 200], m: [150, 56, 104], from: [0.66, 0.25, 0.75], move: [0.08, 0.38] },
  { key: "bun-b", id: "extra-bun", d: [1010, 140, 200], m: [248, 100, 104], from: [0.79, 0.22, 0.75], move: [0.12, 0.42] },
  { key: "dip", id: "garlic-dip", d: [1040, 420, 130], m: [262, 392, 84], from: [0.62, 0.55, 0.8], move: [0.2, 0.48] },
  { key: "fries", id: "plain-fries", d: [110, 130, 227], m: [4, 106, 140], from: [0.4, 0.55, 0.8], move: [0.28, 0.56] },
  // The drink is an add-on, not part of the meal: it rises in on its own and sits alone in the bottom-left corner.
  // Pepsi: sold at both branches (Dew is DHA only since the 2026-12-07 re-check). 54 px is the file's native width.
  { key: "drink", id: "pepsi", d: [16, 520, 54], m: [6, 438, 34], from: null, move: [0.36, 0.62] },
];

const item = (id: string) => menu.items.find((i) => i.id === id)!;
const rs = (id: string) => `Rs. ${item(id).priceRs.toLocaleString("en-US")}`;
const pieces = item("half-broast").includes!; // 1 leg, 1 thigh, 1 wing, 1 chest, then buns, fries, dips
const chicken = [pieces.slice(0, 2).join(", "), pieces.slice(2, 4).join(", ")]; // always two lines
/** The includes entry that mentions `word` ("2 buns", "fries", "2 garlic dips"); labels are read from it, never typed. */
const part = (word: string) => pieces.find((p) => p.includes(word))!;
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The extra-portion line under an included part: "Extra Bun Rs. 70 each", "Extra Plain Fries Rs. 390". */
const extra = (id: string, each = true) => { const n = item(id).name; return `${n.startsWith("Extra") ? n : `Extra ${n}`} ${rs(id)}${each ? " each" : ""}`; };

/** `at`: progress at which the label snaps in. `lines`: leader lines [x1, y1, x2, y2] per breakpoint.
 *  `right`: x is the label's right edge, so its text can never push past the scene.
 *  Each label leads with what is in the box (`lead`, large); the add-on price is the small `note` under it (F12).
 *  `kicker` is a small line above the lead (the drink, which is not in the box). */
const LABELS: { key: string; at: number; d: XY; m: XY; right?: boolean; kicker?: string; lead: string | string[]; note?: string; lines: { d: number[][]; m: number[][] } }[] = [
  { key: "buns", at: 0.46, d: [1354, 24], m: [356, 4], right: true, lead: `${part("bun")}, included`, note: extra("extra-bun"),
    lines: { d: [[1170, 60, 985, 125], [1190, 60, 1135, 200]], m: [[226, 24, 205, 80], [300, 24, 305, 125]] } },
  { key: "dips", at: 0.52, d: [1354, 320], m: [356, 466], right: true, lead: `${part("dip")}, included`, note: extra("garlic-dip"),
    lines: { d: [[1180, 350, 1112, 455]], m: [] } }, // desktop: to the cup that flew out; phones: the label sits right under it
  { key: "fries", at: 0.6, d: [20, 300], m: [4, 58], lead: `${capital(part("fries"))}, included`, note: extra("plain-fries", false),
    lines: { d: [[70, 320, 175, 215]], m: [[30, 80, 66, 140]] } },
  { key: "chicken", at: 0.64, d: [420, 90], m: [4, 196], lead: chicken,
    lines: { d: [[500, 105, 575, 335]], m: [[60, 205, 130, 280]] } },
  { key: "drink", at: 0.66, d: [108, 648], m: [48, 520], kicker: "Add a drink", lead: rs("pepsi"), lines: { d: [], m: [] } },
];

function place(d: number[], m: number[]): CSSProperties {
  return { "--dx0": d[0], "--dy0": d[1], "--dw0": d[2], "--mx0": m[0], "--my0": m[1], "--mw0": m[2] } as CSSProperties;
}

function Picture({ id, className }: { id: keyof typeof LAYERS; className?: string }) {
  const { w, h } = LAYERS[id];
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={`${DIR}/${id}.avif`} />
      <img src={`${DIR}/${id}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" draggable={false} crossOrigin="anonymous" />
    </picture>
  );
}

export function Exploded() {
  return (
    <section className="x" data-exploded aria-labelledby="x-title">
      <div className="x-stage">
        <div className="x-scene">
          <h2 id="x-title" className="x-title">What&rsquo;s in the box</h2>

          {PARTS.map(({ key, id, d, m, from, move }) => (
            <div key={key} className="x-item x-part" data-from={from?.join() ?? "edge"} data-move={move.join()}
              style={{ ...place(d, m), maxWidth: LAYERS[id].max }}>
              <div className="x-face"><Picture id={id} /></div>
            </div>
          ))}

          {/* The box: closed (as in the hero) until it opens, then the same cutout with its buns masked away. */}
          <div className="x-item x-box" style={{ ...place(BOX.d, BOX.m), maxWidth: LAYERS["half-broast"].max }}>
            <div className="x-face">
              {(["half-broast", "half-broast-open"] as const).map((id) => (
                <div key={id} className={id === "half-broast" ? "x-closed" : "x-open"}>
                  <span className="shade" style={shade(id)} aria-hidden />
                  <Picture id={id} className="x-cut" />
                </div>
              ))}
            </div>
          </div>

          {(["d", "m"] as const).map((bp) => (
            <svg key={bp} className={`x-lines x-lines-${bp}`} viewBox={bp === "d" ? "0 0 1354 760" : "0 0 358 600"} aria-hidden focusable="false">
              {LABELS.flatMap(({ key, at, lines }) =>
                lines[bp].map(([x1, y1, x2, y2], i) => (
                  <line key={key + i} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} data-line={at} />
                )),
              )}
            </svg>
          ))}

          <p className="x-label x-boxtag" data-impeccable-ignore="hard-offset-shadow" style={place([590, 592], [100, 410])}>
            <span className="tag-name">{item("half-broast").name}</span>
            <span className="tag-price">{rs("half-broast")}</span>
          </p>
          {LABELS.map(({ key, at, d, m, right, kicker, lead, note }) => (
            <p key={key} className="x-label" data-impeccable-ignore="hard-offset-shadow" data-at={at} data-key={key} data-right={right ? "" : undefined} style={place(d, m)}>
              {kicker && <span className="tag-name">{kicker}</span>}
              {[lead].flat().map((line) => <span key={line} className="x-lead">{line}</span>)}
              {note && <span className="tag-name x-note">{note}</span>}
            </p>
          ))}

          <div className="x-end" data-at={0.8}>
            <p className="x-pick">Two branches. Pick yours.</p>
            <OrderLinks className="x-order" />
          </div>
        </div>
      </div>
      <ExplodedMotion />
    </section>
  );
}

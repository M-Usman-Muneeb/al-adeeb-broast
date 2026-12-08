"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { chickenCount, detail, formatRs, itemById, type BranchId, BRANCH_NAME, type MenuItem } from "@/lib/menu";
import { AddButton } from "../cart/add-button";
import { CUTOUTS } from "./cutouts.generated";
import { Pieces } from "./pieces";

// One category's stage (docs/scroll-script.md, beat 3): the selected item large, the rest on a rail. The rail is an ARIA
// tablist and the stage its tabpanel, so arrow keys, Home and End move between items; touch can swipe the stage.
const DIR = "/images/cutouts/menu";
const MAX = { w: 400, h: 600 }; // CSS px; never above the file's own size

function width(id: string) {
  const { w, h, css } = CUTOUTS[id];
  return Math.min(css, MAX.w, Math.floor((MAX.h * w) / h));
}
/** CSS height of a cutout at its shown width. */
const height = (id: string) => Math.ceil((width(id) * CUTOUTS[id].h) / CUTOUTS[id].w);
const TYPE_BOX = 220; // room for an item with no photo (its name, giant)

function Cutout({ item }: { item: MenuItem }) {
  if (!CUTOUTS[item.id]) return <p className="stage-type" aria-hidden>{item.name}</p>; // no photo exists
  const { w, h } = CUTOUTS[item.id];
  return (
    <picture className="stage-tilt">
      <source type="image/avif" srcSet={`${DIR}/${item.id}.avif`} />
      <img src={`${DIR}/${item.id}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" draggable={false}
        data-fly={item.id} style={{ "--w": `${width(item.id)}px` } as CSSProperties} />
    </picture>
  );
}

function Thumb({ item }: { item: MenuItem }) {
  if (!CUTOUTS[item.id]) return <span className="rail-type" aria-hidden>{item.name.split(" ")[0]}</span>;
  return (
    <picture className="rail-pic">
      <source type="image/avif" srcSet={`${DIR}/${item.id}.avif`} />
      <img src={`${DIR}/${item.id}.webp`} alt="" width={CUTOUTS[item.id].w} height={CUTOUTS[item.id].h} loading="lazy" decoding="async" draggable={false} />
    </picture>
  );
}

export function Stage({ catId, name, ids }: { catId: string; name: string; ids: string[] }) {
  const items = ids.map((id) => itemById(id)!);
  const [at, setAt] = useState(0);
  const [move, setMove] = useState<{ dir: 1 | -1; n: number }>({ dir: 1, n: 0 });
  const rail = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const item = items[at];
  // Desktop: one picture box per category, as tall as its tallest item at native size (capped by the screen in CSS), so
  // a switch never re-centres the rail beside it. Phones ignore it: there the box is the selected picture (menu.css).
  const boxH = Math.max(TYPE_BOX, ...items.filter((it) => CUTOUTS[it.id]).map((it) => height(it.id)));
  const tab = (id: string) => `${catId}-tab-${id}`;
  const panel = `${catId}-panel`;

  const select = (k: number, focus = false) => {
    const next = (k + items.length) % items.length;
    if (focus) rail.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
    if (next === at) return;
    setMove({ dir: next > at ? 1 : -1, n: move.n + 1 });
    setAt(next);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) select(at + step, true);
    else if (e.key === "Home") select(0, true);
    else if (e.key === "End") select(items.length - 1, true);
    else return;
    e.preventDefault();
  };
  // touch swipe on the stage: horizontal only (touch-action: pan-y keeps vertical scrolling native)
  const down = (e: PointerEvent) => { if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY }; };
  const up = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || items.length < 2) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) select(at + (dx < 0 ? 1 : -1));
  };

  const only = item.branches.length === 1 ? `${BRANCH_NAME[item.branches[0] as BranchId]} only` : null;
  const pcs = chickenCount(item);
  const anim = move.n ? { "data-dir": move.dir } : {}; // nothing animates on first paint
  const line = item.description; // includes are drawn as pieces for Broast; other items' includes follow as text
  const extra = !pcs && item.includes.length ? detail({ ...item, description: null }) : null;

  return (
    <div className="stage" data-single={items.length === 1 ? "" : undefined}>
      <h3 className="stage-cat">{name} <span>{items.length}</span></h3>

      <div className="stage-panel" id={panel} role={items.length > 1 ? "tabpanel" : undefined}
        aria-labelledby={items.length > 1 ? tab(item.id) : undefined} onPointerDown={down} onPointerUp={up} onPointerCancel={() => (swipe.current = null)}>
        <div className="stage-pic" key={`p${item.id}`} style={{ "--box-h": `${boxH}px` } as CSSProperties} {...anim}>
          <Cutout item={item} />
        </div>
        {items.length > 1 && (
          <div className="stage-steps">
            <button type="button" onClick={() => select(at - 1)} aria-label={`Previous: ${items[(at - 1 + items.length) % items.length].name}`}><span aria-hidden>←</span></button>
            <button type="button" onClick={() => select(at + 1)} aria-label={`Next: ${items[(at + 1) % items.length].name}`}><span aria-hidden>→</span></button>
          </div>
        )}
        {/* every item's name sits in the same grid cell, the others hidden, so the block is as tall as the longest name
            (or one with a branch badge) and a switch never moves the price, Add or picture below it */}
        <div className="stage-names">
          {items.map((it) => it.id !== item.id && (
            <div key={it.id} className="stage-name stage-name--ghost" aria-hidden>
              <p className="stage-title">{it.name}</p>
              {it.branches.length === 1 && <p className="stage-only">{BRANCH_NAME[it.branches[0] as BranchId]} only</p>}
            </div>
          ))}
          <div className="stage-name" key={`n${item.id}`} {...anim}>
            <h4 className="stage-title">{item.name}</h4>
            {only && <p className="stage-only">{only}</p>}
          </div>
        </div>
        {(pcs > 0 || line || extra) && (
          <div className="stage-info">
            {pcs > 0 && <Pieces item={item} />}
            {line && <p>{line}</p>}
            {extra && <p>{extra}</p>}
          </div>
        )}
        <div className="stage-buy">
          <p className="stage-price">{formatRs(item.priceRs)}</p>
          <AddButton id={item.id} size="l" />
        </div>
      </div>

      {items.length > 1 && (
        <div className="rail" role="tablist" aria-label={`${name}: choose an item`} ref={rail} onKeyDown={onKey}>
          {items.map((it, k) => (
            <button key={it.id} type="button" role="tab" id={tab(it.id)} aria-selected={k === at} aria-controls={panel}
              tabIndex={k === at ? 0 : -1} className="rail-item" onClick={() => select(k)}>
              <Thumb item={it} />
              <span className="rail-name">{it.name}</span>
              <span className="rail-price">{formatRs(it.priceRs)}</span>
              {chickenCount(it) > 0 && <span className="rail-pcs">{chickenCount(it)} pcs</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

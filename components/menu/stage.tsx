"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { chickenCount, formatRs, itemById, type BranchId, BRANCH_NAME, type MenuItem } from "@/lib/menu";
import { AddButton } from "../cart/add-button";
import { Arrow } from "./arrow";
import { Chips } from "./chips";
import { CUTOUTS } from "./cutouts.generated";
import { DIR, shown } from "./sizes";

// One big category's stage (docs/scroll-script.md, beat 3, v4): one tight group (name, the dish with Previous/Next on its
// edges, price and Add under it, what's in it) beside the rail of the category's items. The rail is an ARIA tablist and
// the group its tabpanel, so arrow keys, Home and End move between items; touch can swipe the dish.

function Cutout({ item }: { item: MenuItem }) {
  const { w, h } = CUTOUTS[item.id];
  return (
    <picture className="stage-tilt">
      <source type="image/avif" srcSet={`${DIR}/${item.id}.avif`} />
      <img src={`${DIR}/${item.id}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" draggable={false}
        data-fly={item.id} style={{ "--w": `${shown(item.id).w}px` } as CSSProperties} />
    </picture>
  );
}

function Thumb({ item }: { item: MenuItem }) {
  return (
    <picture className="rail-pic">
      <source type="image/avif" srcSet={`${DIR}/${item.id}.avif`} />
      <img src={`${DIR}/${item.id}.webp`} alt="" width={CUTOUTS[item.id].w} height={CUTOUTS[item.id].h} loading="lazy" decoding="async" draggable={false} />
    </picture>
  );
}

export function Stage({ catId, name, ids, flip = false }: { catId: string; name: string; ids: string[]; flip?: boolean }) {
  const items = ids.map((id) => itemById(id)!);
  const [at, setAt] = useState(0);
  const [move, setMove] = useState<{ dir: 1 | -1; n: number }>({ dir: 1, n: 0 });
  const rail = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const item = items[at];
  // The dish box is the category's widest by its tallest item at native size, so a switch never moves the arrows on its
  // edges, the price and Add under it, or the rail beside it. In these categories the spread is small (169-301px tall).
  const box = { w: Math.max(...items.map((it) => shown(it.id).w)), h: Math.max(...items.map((it) => shown(it.id).h)) };
  const tab = (id: string) => `${catId}-tab-${id}`;
  const panel = `${catId}-panel`;
  const many = items.length > 1;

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
  // touch swipe on the dish: horizontal only (touch-action: pan-y keeps vertical scrolling native)
  const down = (e: PointerEvent) => { if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY }; };
  const up = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || !many) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) select(at + (dx < 0 ? 1 : -1));
  };

  const only = item.branches.length === 1 ? `${BRANCH_NAME[item.branches[0] as BranchId]} only` : null;
  const anim = move.n ? { "data-dir": move.dir } : {}; // nothing animates on first paint
  const prev = items[(at - 1 + items.length) % items.length], next = items[(at + 1) % items.length];

  return (
    <div className="stage" data-flip={flip ? "" : undefined} data-single={many ? undefined : ""}>
      <h3 className="stage-cat">{name} <span>{items.length}</span></h3>

      <div className="stage-panel" id={panel} role={many ? "tabpanel" : undefined} aria-labelledby={many ? tab(item.id) : undefined}>
        <div className="stage-name" key={`n${item.id}`} {...anim}>
          <h4 className="stage-title">{item.name}</h4>
          {only && <p className="stage-only">{only}</p>}
        </div>
        <div className="stage-dish" style={{ "--box-w": `${box.w}px`, "--box-h": `${box.h}px` } as CSSProperties}
          onPointerDown={down} onPointerUp={up} onPointerCancel={() => (swipe.current = null)}>
          {many && <button type="button" className="stage-step stage-step--prev" onClick={() => select(at - 1)} aria-label={`Previous: ${prev.name}`}><Arrow back /></button>}
          <div className="stage-pic" key={`p${item.id}`} {...anim}><Cutout item={item} /></div>
          {many && <button type="button" className="stage-step stage-step--next" onClick={() => select(at + 1)} aria-label={`Next: ${next.name}`}><Arrow /></button>}
        </div>
        <div className="stage-buy">
          <p className="stage-price">{formatRs(item.priceRs)}</p>
          <AddButton id={item.id} size="l" />
        </div>
        {(item.description || item.includes.length > 0) && (
          <div className="stage-info">
            {item.description && <p className="stage-desc">{item.description}</p>}
            <Chips item={item} />
          </div>
        )}
      </div>

      {many && (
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

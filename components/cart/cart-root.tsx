"use client";
import { useEffect, useRef } from "react";
import { cart, useCart } from "@/lib/cart-store";
import { BRANCH_IDS, BRANCH_NAME, formatRs, type BranchId } from "@/lib/menu";
import { ORDERING_LIVE } from "@/lib/ordering";
import { priceCart } from "@/lib/pricing";
import { getLenis, prefersReducedMotion } from "../motion/engine";
import { CUTOUTS } from "../menu/cutouts.generated";
import { AddButton } from "./add-button";
import "./cart.css";

type Branch = { id: string; name: string; foodpandaUrl: string };

/** Keeps a native modal <dialog> in step with the store: showModal() makes the page behind it inert (the focus trap),
 *  Esc closes it, focus goes back to whatever opened it, and Lenis stops so the wheel scrolls the dialog, not the page. */
function useDialog(open: boolean, onClosed: () => void, place?: (d: HTMLDialogElement, opener: HTMLElement | null) => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const host = useRef<Element | null>(null); // an Add button may turn into a stepper while the dialog is open
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      opener.current = document.activeElement as HTMLElement | null;
      host.current = opener.current?.closest(".stage-buy, .shelf-buy, .line") ?? null;
      d.showModal();
      place?.(d, opener.current);
      getLenis()?.stop();
    } else if (!open && d.open) d.close();
  }, [open, place]); // place is module-level (stable)
  useEffect(() => {
    const d = ref.current!;
    const closed = () => {
      d.removeAttribute("style");
      delete d.dataset.side;
      getLenis()?.start();
      onClosed();
      const back = opener.current;
      opener.current = null;
      if (back?.isConnected) back.focus();
      else (host.current?.querySelector<HTMLButtonElement>("[data-plus]") ?? host.current?.querySelector<HTMLButtonElement>("button"))?.focus();
    };
    d.addEventListener("close", closed);
    return () => d.removeEventListener("close", closed);
  }, [onClosed]);
  return ref;
}

const SNAP = "cubic-bezier(0.2, 0, 0, 1)";
const ANCHOR_Q = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

/** Desktop: the branch picker opens attached to the Add that asked for it (critique F17): to its right, top-aligned, when
 *  it fits; otherwise straight under it, so it never covers the dish, name or price the Add belongs to; failing both (a
 *  low Add), to its left, then above it. Kept 16px inside
 *  the viewport. Phones and coarse pointers keep it centred. */
function besideOpener(d: HTMLDialogElement, opener: HTMLElement | null) {
  if (!opener?.isConnected || !matchMedia(ANCHOR_Q).matches) return;
  const a = opener.getBoundingClientRect();
  if (!a.width) return;
  const w = d.offsetWidth, h = d.offsetHeight, gap = 12, edge = 16, shadow = 12;
  const clampX = (x: number) => Math.min(Math.max(edge, x), innerWidth - w - shadow - edge);
  const clampY = (y: number) => Math.min(Math.max(edge, y), innerHeight - h - shadow - edge);
  let side: string, x: number, y: number;
  if (a.right + gap + w + shadow + edge <= innerWidth) [side, x, y] = ["right", a.right + gap, clampY(a.top)];
  else if (a.bottom + gap + h + shadow + edge <= innerHeight) [side, x, y] = ["below", clampX(a.left), a.bottom + gap];
  else if (a.left - gap - w - shadow >= edge) [side, x, y] = ["left", a.left - gap - w - shadow, clampY(a.top)]; // a low Add on the right
  else [side, x, y] = ["above", clampX(a.left), Math.max(edge, a.top - gap - h - shadow)];
  Object.assign(d.style, { margin: "0", inset: `${y}px auto auto ${x}px` });
  d.dataset.side = side;
}

/** Add drops the item onto the tray: a copy of the stage cutout flies to that item's slot (transform only, 400 ms),
 *  then the slot lands (a short drop and settle). Reduced motion: nothing moves, the slot simply appears. */
function drop(id: string) {
  if (prefersReducedMotion() || document.querySelector("dialog[open]")) return;
  const slot = document.querySelector<HTMLElement>(`[data-tray-slot="${CSS.escape(id)}"]`);
  if (!slot || !slot.getClientRects().length) return;
  const land = () => slot.animate([{ transform: "translateY(-8px) scale(1.15)" }, { transform: "none" }], { duration: 180, easing: SNAP });
  const src = document.querySelector<HTMLImageElement>(`.menu img[data-fly="${CSS.escape(id)}"]`);
  const a = src?.getBoundingClientRect(), b = slot.getBoundingClientRect();
  if (!src || !a || !src.complete || a.bottom < 0 || a.top > innerHeight || !a.width) { land(); return; }
  const copy = src.cloneNode() as HTMLImageElement;
  copy.removeAttribute("data-fly");
  copy.className = "fly";
  Object.assign(copy.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(copy);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const k = Math.min(1, 48 / Math.max(a.width, a.height));
  copy.animate([{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { duration: 400, easing: "cubic-bezier(0.64, 0, 0.78, 0)" })
    .finished.finally(() => { copy.remove(); land(); });
}

function Thumb({ id, name }: { id: string; name: string }) {
  if (!CUTOUTS[id]) return <span className="thumb thumb--type" aria-hidden>{name.split(" ")[0]}</span>;
  return (
    <picture className="thumb">
      <source type="image/avif" srcSet={`/images/cutouts/menu/${id}.avif`} />
      <img src={`/images/cutouts/menu/${id}.webp`} alt="" width={CUTOUTS[id].w} height={CUTOUTS[id].h} loading="lazy" decoding="async" />
    </picture>
  );
}

export function CartRoot({ branches }: { branches: Branch[] }) {
  const s = useCart();
  const priced = priceCart(s.lines, s.branch);
  const drawer = useDialog(s.drawer, cart.close);
  const picker = useDialog(s.picker !== null, cart.cancelPick, besideOpener);
  const branch = branches.find((b) => b.id === s.branch);
  const heading = useRef<HTMLHeadingElement>(null);

  // after React has committed, so the item's tray slot exists
  useEffect(() => cart.onAdded((id) => requestAnimationFrame(() => drop(id))), []);
  useEffect(() => { if (s.drawer) heading.current?.focus(); }, [s.view, s.drawer]);

  return (
    <>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{s.drawer || s.picker !== null ? "" : s.announce}</p>

      <dialog ref={picker} className="picker" aria-labelledby="picker-title">
        <p className="sr-only" aria-live="polite" aria-atomic="true">{s.picker !== null ? s.announce : ""}</p>
        <h2 id="picker-title" className="picker-title">Which branch?</h2>
        <p className="picker-line">You can change it in the tray.</p>
        {s.notice && <p className="cart-notice" role="status">{s.notice}</p>}
        <div className="picker-choices">
          {BRANCH_IDS.map((id) => (
            <button key={id} type="button" className="picker-choice" aria-pressed={s.branch === id} onClick={() => cart.pick(id)}>
              {BRANCH_NAME[id]}
            </button>
          ))}
        </div>
        <button type="button" className="text-btn" onClick={() => cart.cancelPick()}>{s.picker === "" ? "Done" : "Cancel"}</button>
      </dialog>

      <dialog ref={drawer} className="drawer" aria-labelledby="drawer-title">
        {/* inside the dialog: while it is modal, the page (and any live region in it) is inert and goes unheard */}
        <p className="sr-only" aria-live="polite" aria-atomic="true">{s.drawer ? s.announce : ""}</p>
        {s.view === "cart" || ORDERING_LIVE ? (
          <div className="drawer-in">
            <header className="drawer-head">
              <h2 id="drawer-title" ref={heading} tabIndex={-1}>Your tray</h2>
              <button type="button" className="text-btn" onClick={() => cart.close()}>Close</button>
            </header>
            <fieldset className="drawer-branch">
              <legend>Branch</legend>
              {BRANCH_IDS.map((id) => (
                <label key={id}>
                  <input type="radio" name="branch" value={id} checked={s.branch === id} onChange={() => cart.change(id as BranchId)} />
                  <span>{BRANCH_NAME[id]}</span>
                </label>
              ))}
            </fieldset>
            {s.notice && (
              <div className="cart-notice" data-undo={s.undo ? "" : undefined}>
                <p role="status">{s.notice}</p>
                {s.undo && <button type="button" className="undo-btn" onClick={() => cart.undo()}>Undo</button>}
              </div>
            )}
            {priced.lines.length === 0 ? (
              <div className="drawer-empty">
                <p>Nothing in here yet.</p>
                <a href="#menu" className="text-btn" onClick={() => cart.close()}>Back to the menu</a>
              </div>
            ) : (
              <>
                <ul className="drawer-lines" data-lenis-prevent>
                  {priced.lines.map((l) => (
                    <li key={l.id} className="line">
                      <Thumb id={l.id} name={l.name} />
                      <span className="line-name">{l.name}</span>
                      <AddButton id={l.id} size="s" />
                      <span className="line-total">{formatRs(l.lineRs)}</span>
                    </li>
                  ))}
                </ul>
                <div className="drawer-foot">
                  <p className="drawer-sub"><span>Subtotal</span> <strong>{formatRs(priced.subtotalRs)}</strong></p>
                  <button type="button" className="drawer-go" onClick={() => cart.view("checkout")}>Checkout</button>
                </div>
              </>
            )}
          </div>
        ) : (
          // ORDERING_LIVE is false: say plainly that ordering here is not open, and hand the order to Foodpanda.
          <div className="drawer-in">
            <header className="drawer-head">
              <h2 id="drawer-title" ref={heading} tabIndex={-1}>Online ordering is coming soon.</h2>
              <button type="button" className="text-btn" onClick={() => cart.close()}>Close</button>
            </header>
            <p className="soon-line">
              Nothing has been ordered yet. For now, order this on Foodpanda{branch ? ` from ${branch.name}` : ""}. Foodpanda shows its own prices and offers.
            </p>
            <ul className="soon-lines" data-lenis-prevent>
              {priced.lines.map((l) => (
                <li key={l.id}><span>{l.qty} × {l.name}</span> <span>{formatRs(l.lineRs)}</span></li>
              ))}
            </ul>
            <div className="drawer-foot">
              <p className="drawer-sub"><span>Subtotal</span> <strong>{formatRs(priced.subtotalRs)}</strong></p>
              {branch && (
                <a className="drawer-go" href={branch.foodpandaUrl} target="_blank" rel="noopener noreferrer">
                  Order this on Foodpanda<span className="sr-only">: {branch.name} (opens in a new tab)</span>
                </a>
              )}
              <button type="button" className="text-btn" onClick={() => cart.view("cart")}>Back to tray</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

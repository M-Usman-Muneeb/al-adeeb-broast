"use client";
import { useEffect, useRef } from "react";
import { cart, useCart } from "@/lib/cart-store";
import { BRANCH_NAME, itemById, type BranchId } from "@/lib/menu";
import { MAX_QTY } from "@/lib/pricing";

/** "Add", then a − qty + stepper. Disabled with "DHA only" once the chosen branch does not sell the item.
 *  Focus follows the control when it swaps (Add → +, last − → Add), so keyboard users never lose their place. */
export function AddButton({ id, size = "m" }: { id: string; size?: "l" | "m" | "s" }) {
  const s = useCart();
  const item = itemById(id)!;
  const qty = s.lines.find((l) => l.id === id)?.qty ?? 0;
  const root = useRef<HTMLDivElement>(null);
  const refocus = useRef<"plus" | "add" | null>(null);

  useEffect(() => {
    const want = refocus.current;
    if (!want) return;
    refocus.current = null;
    root.current?.querySelector<HTMLButtonElement>(want === "plus" ? "[data-plus]" : "[data-add]")?.focus();
  }, [qty]);

  const only = item.branches.length === 1 ? `${BRANCH_NAME[item.branches[0] as BranchId]} only` : null;
  if (s.branch && only && !item.branches.includes(s.branch)) {
    return (
      <div ref={root} className={`add add--${size}`}>
        <button type="button" className="add-btn" disabled aria-label={`${item.name}: ${only}, not sold at ${BRANCH_NAME[s.branch]}`}>
          {only}
        </button>
      </div>
    );
  }
  return (
    <div ref={root} className={`add add--${size}`}>
      {qty === 0 ? (
        <button type="button" className="add-btn" data-add aria-label={`Add to tray: ${item.name}`}
          onClick={(e) => { if (e.currentTarget === document.activeElement) refocus.current = "plus"; cart.add(id); }}>
          Add
        </button>
      ) : (
        <div className="step" role="group" aria-label={`${item.name}, quantity`}>
          <button type="button" aria-label={`Remove one ${item.name}`}
            onClick={(e) => { if (qty === 1 && e.currentTarget === document.activeElement) refocus.current = "add"; cart.remove(id); }}>
            <span aria-hidden>−</span>
          </button>
          <output className="step-n" aria-label={`${qty} in cart`}>{qty}</output>
          <button type="button" data-plus aria-label={`Add one ${item.name}`} disabled={qty >= MAX_QTY} onClick={() => cart.add(id)}>
            <span aria-hidden>+</span>
          </button>
        </div>
      )}
    </div>
  );
}

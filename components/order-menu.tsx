"use client";
import { useEffect, useId, useRef, useState } from "react";
import brand from "@/data/brand.json";

type Variant = "header" | "hero" | "bar";

/** Order button + plain two-link list (Hussainabad, DHA) from data/brand.json foodpandaUrl. No animation yet (Phase 6). */
export function OrderMenu({ variant }: { variant: Variant }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={root} className={`order order--${variant}`}>
      <button type="button" className="order-btn" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
        Order
      </button>
      {open && (
        <div id={panelId} className="order-panel">
          <p className="order-panel-title">Order on Foodpanda</p>
          <ul>
            {brand.branches.map((b) => (
              <li key={b.id}>
                <a href={b.foodpandaUrl} target="_blank" rel="noopener noreferrer">
                  {b.name}
                  <span className="sr-only"> on Foodpanda (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

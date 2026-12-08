"use client";
import { useEffect, useState } from "react";
import { cart, useCart } from "@/lib/cart-store";
import { BRANCH_NAME, formatRs } from "@/lib/menu";
import { priceCart } from "@/lib/pricing";
import { CUTOUTS } from "../menu/cutouts.generated";
import { OrderLinks } from "../order-links";

/** The tray is the cart (docs/scroll-script.md, beat 3): fixed along the bottom. Each line is a slot (cutout + qty badge)
 *  that added items drop onto; the stack opens the drawer to edit, Checkout opens the checkout panel. Phones: it is the
 *  bottom bar (empty: the two Order buttons). Desktop: it rises once the menu is in view and stays from there on, so it
 *  never covers the hero or beat 2, even when a saved tray is restored. Keeps the `order-bar` class: reveals.tsx moves an empty one aside at the final section. */
export function Tray() {
  const s = useCart();
  const { lines, count, subtotalRs } = priceCart(s.lines, s.branch);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const menu = document.getElementById("menu");
    if (!menu) return;
    // shown from the menu onward (in it, or past it), never over the hero or beat 2, even with items in it
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -40% 0px" });
    io.observe(menu);
    return () => io.disconnect();
  }, []);

  return (
    <section className="order-bar tray" aria-label="Your tray" data-show={near ? "" : undefined} data-cart={count ? "" : undefined}>
      {count === 0 ? (
        <>
          <p className="tray-hint"><strong>Your tray is empty.</strong> Pick something and press Add.</p>
          <OrderLinks className="bar-links" />
        </>
      ) : (
        <>
          <p className="tray-label">Your tray{s.branch && <span>{BRANCH_NAME[s.branch]}</span>}</p>
          {/* the qty badges are drawn from data-n in CSS, so the visible text never disagrees with this name (WCAG 2.5.3) */}
          <button type="button" className="tray-stack" onClick={() => cart.open()} aria-label={`Edit tray: ${lines.map((l) => `${l.qty} ${l.name}`).join(", ")}`}>
            {lines.map((l) => (
              <span key={l.id} className="slot" data-tray-slot={l.id} aria-hidden>
                {CUTOUTS[l.id] ? (
                  <picture>
                    <source type="image/avif" srcSet={`/images/cutouts/menu/${l.id}.avif`} />
                    <img src={`/images/cutouts/menu/${l.id}.webp`} alt="" width={CUTOUTS[l.id].w} height={CUTOUTS[l.id].h} decoding="async" />
                  </picture>
                ) : (
                  <span className="slot-type">{l.name.split(" ")[0]}</span>
                )}
                <span className="slot-n" key={l.qty} data-n={l.qty} />
              </span>
            ))}
          </button>
          <p className="tray-total"><span className="sr-only">Total </span>{formatRs(subtotalRs)}</p>
          <button type="button" className="tray-go" onClick={() => cart.open("checkout")}>Checkout</button>
        </>
      )}
    </section>
  );
}

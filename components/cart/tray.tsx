"use client";
import { useEffect, useState } from "react";
import { cart, useCart } from "@/lib/cart-store";
import { BRANCH_NAME, formatRs } from "@/lib/menu";
import { priceCart } from "@/lib/pricing";
import { CUTOUTS } from "../menu/cutouts.generated";
import { OrderLinks } from "../order-links";

/** The tray is the cart (docs/scroll-script.md, beat 3): fixed along the bottom. Each line is a slot (cutout + qty badge)
 *  that added items drop onto; the stack opens the drawer to edit, Checkout opens the checkout panel. Phones: it is the
 *  bottom bar; above the menu an empty one is the two Order buttons, from the menu on it is always the tray. Desktop: an
 *  empty tray shows only while the menu is on screen; a filled one rises at the menu and stays, never over the hero or
 *  beat 2. Keeps the `order-bar` class: reveals.tsx moves an empty one aside at the final section. */
export function Tray() {
  const s = useCart();
  const { lines, count, subtotalRs } = priceCart(s.lines, s.branch);
  const [where, setWhere] = useState<"above" | "in" | "past">("above");

  useEffect(() => {
    const menu = document.getElementById("menu");
    if (!menu) return;
    const io = new IntersectionObserver(([e]) => setWhere(e.isIntersecting ? "in" : e.boundingClientRect.top < 0 ? "past" : "above"), { rootMargin: "0px 0px -40% 0px" });
    io.observe(menu);
    return () => io.disconnect();
  }, []);
  // empty: only while the menu is on screen (it would cover Branches and the footer); filled: from the menu on
  const near = where === "in" || (count > 0 && where === "past");

  return (
    <section className="order-bar tray" aria-label="Your tray" data-show={near ? "" : undefined} data-cart={count ? "" : undefined}>
      {count === 0 ? (
        <>
          {/* phones above the menu: the two Order buttons; on the menu (and on desktop): the empty tray */}
          <OrderLinks className="bar-links" />
          <p className="tray-hint"><strong>Your tray is empty.</strong> <span>Pick something and press Add.</span></p>
          <p className="tray-total tray-total--empty"><span className="sr-only">Total </span>{formatRs(0)}</p>
          <button type="button" className="tray-go" disabled>Checkout</button>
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

"use client";
import { cart, useCart } from "@/lib/cart-store";
import { formatRs } from "@/lib/menu";
import { priceCart } from "@/lib/pricing";
import { OrderLinks } from "../order-links";

/** Header (desktop): the cart, with its count. Also where added items fly to. */
export function CartButton() {
  const s = useCart();
  const { count } = priceCart(s.lines, s.branch);
  return (
    <button type="button" className="cart-btn" data-cart-target onClick={() => cart.open()} aria-haspopup="dialog">
      Cart <span className="cart-btn-n" aria-label={`, ${count} ${count === 1 ? "item" : "items"}`}>{count}</span>
    </button>
  );
}

/** Phone bar: the two Order buttons while the cart is empty, then "View cart · 3 items · Rs. 2,950". With items it stays
 *  put at the final section and footer (data-cart), because those only have buttons back to the menu. */
export function CartBar() {
  const s = useCart();
  const { count, subtotalRs } = priceCart(s.lines, s.branch);
  return (
    <div className="order-bar" data-cart={count ? "" : undefined}>
      {count ? (
        <button type="button" className="bar-cart" data-cart-target onClick={() => cart.open()} aria-haspopup="dialog">
          View cart · {count} {count === 1 ? "item" : "items"} · {formatRs(subtotalRs)}
        </button>
      ) : (
        <OrderLinks className="bar-links" />
      )}
    </div>
  );
}

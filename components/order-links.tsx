"use client";
import { cart } from "@/lib/cart-store";
import { BRANCH_IDS, BRANCH_NAME } from "@/lib/menu";

/** "Order Hussainabad" / "Order DHA" (hero strip, beat 2, final, phone bar). Both go to the menu. Pressing one also
 *  chooses that branch, but only while no branch is chosen: it never switches a cart that already exists. Foodpanda
 *  links live only in Branches and in the checkout panel. Plain anchors, so they work before (and without) JS. */
export function OrderLinks({ className }: { className: string }) {
  return (
    <ul className={`order-links ${className}`}>
      {BRANCH_IDS.map((id) => (
        <li key={id}>
          <a href="#menu" onClick={() => cart.preset(id)}>
            Order {BRANCH_NAME[id]}
          </a>
        </li>
      ))}
    </ul>
  );
}

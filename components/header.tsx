import Link from "next/link";
import { Tray } from "./cart/tray";

export function Header() {
  return (
    <>
      {/* first stop for keyboard users; the in-page link handler (smooth-scroll.tsx) scrolls and moves focus into the menu */}
      <a href="#menu" className="skip-link">Skip to menu</a>
      <header className="site-header">
        {/* A7: the real wordmark is not supplied yet (docs/ASSETS.md). Until then the name in plain body type,
            never an imitation of the real lettering. */}
        <Link href="/" className="site-name">Al Adeeb Broast</Link>
        <nav aria-label="Primary" className="site-nav">
          <a href="#menu">Menu</a>
          <a href="#branches">Branches</a>
        </nav>
        {/* Order goes to the menu; the tray along the bottom is the cart. Foodpanda links live in Branches and checkout. */}
        <div className="order order--header">
          <a href="#menu" className="order-btn">Order</a>
        </div>
      </header>
      <Tray />
    </>
  );
}

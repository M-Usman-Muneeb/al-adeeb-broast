import { CartBar, CartButton } from "./cart/cart-buttons";

export function Header() {
  return (
    <>
      <header className="site-header">
        {/* A7: the real wordmark is not supplied yet (docs/ASSETS.md). Until then the name in plain body type,
            never an imitation of the real lettering. */}
        <a href="/" className="site-name">Al Adeeb Broast</a>
        <nav aria-label="Primary" className="site-nav">
          <a href="#menu">Menu</a>
          <a href="#branches">Branches</a>
        </nav>
        {/* Order goes to the menu; Foodpanda links live in Branches and the checkout panel. */}
        <div className="order order--header">
          <a href="#menu" className="order-btn">Order</a>
          <CartButton />
        </div>
      </header>
      <CartBar />
    </>
  );
}

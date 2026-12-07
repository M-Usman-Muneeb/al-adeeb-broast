import { OrderLinks } from "../order-links";

// First-screen utility: what it is, "Open late" (PRODUCT.md; no hours, they are unverified) and both Order links.
// Prices sit on the dishes themselves (price tags in pieces.tsx).
export function Strip() {
  return (
    <div className="hero-strip">
      <p className="hero-line">Saudi-style spicy injected broast. Karachi.</p>
      <p className="hero-fact">Open late</p>
      <OrderLinks className="hero-order" />
    </div>
  );
}

import { OrderMenu } from "./order-menu";
import { OrderLinks } from "./order-links";
import brand from "@/data/brand.json";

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
        {/* only these fields: the rest of brand.json (open facts, hidden ratings) must not reach the browser */}
        <OrderMenu branches={brand.branches.map(({ id, name, foodpandaUrl }) => ({ id, name, foodpandaUrl }))} />
      </header>
      <div className="order-bar">
        <OrderLinks className="bar-links" />
      </div>
    </>
  );
}

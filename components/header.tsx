import { OrderMenu } from "./order-menu";
import { OrderLinks } from "./order-links";

export function Header() {
  return (
    <>
      <header className="site-header">
        {/* A7: the real wordmark is not supplied yet (docs/ASSETS.md). Until then the name in plain body type,
            never an imitation of the real lettering. */}
        <a href="/" className="site-name">Al Adeeb Broast</a>
        <nav aria-label="Primary" className="site-nav">
          {/* TODO(Phase 7): #menu and #branches do not exist yet */}
          <a href="#menu">Menu</a>
          <a href="#branches">Branches</a>
        </nav>
        <OrderMenu />
      </header>
      <div className="order-bar">
        <OrderLinks className="bar-links" />
      </div>
    </>
  );
}

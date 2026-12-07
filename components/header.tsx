import { OrderMenu } from "./order-menu";

export function Header() {
  return (
    <>
      <header className="site-header">
        <a href="/" className="wordmark-slot" aria-label="Al Adeeb Broast, home">
          {/* A7: the real wordmark is not supplied yet (docs/ASSETS.md). Marked empty slot, never a retyped imitation. */}
          <span aria-hidden>Wordmark slot</span>
        </a>
        <nav aria-label="Primary" className="site-nav">
          {/* TODO(Phase 7): #menu and #branches do not exist yet */}
          <a href="#menu">Menu</a>
          <a href="#branches">Branches</a>
        </nav>
        <OrderMenu variant="header" />
      </header>
      <div className="order-bar">
        <OrderMenu variant="bar" />
      </div>
    </>
  );
}

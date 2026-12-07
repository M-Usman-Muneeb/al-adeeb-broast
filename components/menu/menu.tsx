import { CATEGORIES } from "@/lib/menu";
import { MenuMotion } from "./menu-motion";
import { Stage } from "./stage";
import "./menu.css";

// Beat 3, menu v3 "Build your tray" (docs/scroll-script.md). One stage per category on the red field: the selected item
// large, the rest on a rail. Every word and price is data/menu.json (through lib/menu.ts). The tray (the cart) is
// components/cart/tray.tsx. Cutouts: scripts/assets/menu-cutouts.py; never shown above native size.
export function Menu() {
  return (
    <section id="menu" className="menu" aria-labelledby="menu-title" data-menu>
      <h2 id="menu-title" className="sr-only">Menu</h2>
      <nav className="menu-bar" aria-label="Menu categories">
        <ul>
          {CATEGORIES.map(({ id, name, count }) => (
            <li key={id}>
              <a href={`#${id}`} data-cat={id}>
                {name} <span className="menu-bar-n" aria-label={`, ${count} ${count === 1 ? "item" : "items"}`}>{count}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {CATEGORIES.map(({ id, name, lead, rest }, n) => (
        <section key={id} id={id} className="cat" aria-labelledby={`${id}-name`} data-band={n % 2}>
          <span id={`${id}-name`} hidden>{name}</span>
          <Stage catId={id} name={name} ids={[lead, ...rest].map((i) => i.id)} />
        </section>
      ))}
      <MenuMotion />
    </section>
  );
}

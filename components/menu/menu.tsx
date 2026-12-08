import { CATEGORIES } from "@/lib/menu";
import { MenuMotion } from "./menu-motion";
import { Shelf } from "./shelf";
import { Stage } from "./stage";
import "./menu.css";

// Beat 3, menu v4 (docs/scroll-script.md): the big categories are stages (one item large, the rest on a rail), the small
// ones are shelves (every item at once). Every word and price is data/menu.json (through lib/menu.ts). The tray (the
// cart) is components/cart/tray.tsx. Cutouts: scripts/assets/menu-cutouts.py; never shown above native size.
const STAGES = ["Broast", "Burgers", "Nuggets"];
const PAIRED = ["Dips", "Fries"]; // two short shelves share one band on desktop

export function Menu() {
  const ids = (c: (typeof CATEGORIES)[number]) => [c.lead, ...c.rest].map((i) => i.id);
  const section = (c: (typeof CATEGORIES)[number], n: number) => (
    <section key={c.id} id={c.id} className={`cat ${STAGES.includes(c.name) ? "cat--stage" : "cat--shelf"}`} aria-labelledby={`${c.id}-name`} data-band={n % 2}>
      <span id={`${c.id}-name`} hidden>{c.name}</span>
      {STAGES.includes(c.name)
        ? <Stage catId={c.id} name={c.name} ids={ids(c)} flip={n % 2 === 1} />
        : <Shelf name={c.name} ids={ids(c)} end={c.name === "Extras"} />}
    </section>
  );
  const pair = CATEGORIES.filter((c) => PAIRED.includes(c.name));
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
      {CATEGORIES.map((c, n) => {
        if (c.name === PAIRED[0]) return <div key="pair" className="cat-pair">{pair.map((p) => section(p, CATEGORIES.indexOf(p)))}</div>;
        if (PAIRED.includes(c.name)) return null;
        return section(c, n);
      })}
      <MenuMotion />
    </section>
  );
}

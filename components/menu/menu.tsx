import type { CSSProperties } from "react";
import { CATEGORIES, BRANCH_NAME, detail, formatRs, type BranchId, type MenuItem } from "@/lib/menu";
import { AddButton } from "../cart/add-button";
import { CUTOUTS, FRAMED } from "./cutouts.generated";
import { MenuMotion } from "./menu-motion";
import "./menu.css";

// Beat 3, menu v2 (docs/scroll-script.md). All 23 items visible at once: picture, name, price, Add. Every word and price
// is data/menu.json (through lib/menu.ts). Cutouts: scripts/assets/menu-cutouts.py; never shown above native size.
const DIR = "/images/cutouts/menu";
/** Largest box a picture may fill, CSS px: [width, height]. Bottles are tall, so height caps them too. */
const BOX = { lead: [400, 600], rest: [300, 260], phone: [400, 600] } as const; // leads (7up: 145 x 566) at native size

function fit(id: string, [bw, bh]: readonly [number, number]) {
  const { w, h, css } = CUTOUTS[id];
  return Math.min(css, bw, Math.floor((bh * w) / h)); // width at which the height reaches the box
}

function Picture({ item, lead }: { item: MenuItem; lead: boolean }) {
  if (FRAMED.includes(item.id) && item.image) {
    // did not cut cleanly: the plain photo, hard ink frame
    return (
      <div className="pic pic--framed">
        <img src={item.image} alt="" width={400} height={400} loading="lazy" decoding="async" />
      </div>
    );
  }
  if (!CUTOUTS[item.id]) return null; // no photo exists: Dish sets the name itself as the tile
  const { w, h } = CUTOUTS[item.id];
  const vars = { "--wd": `${fit(item.id, lead ? BOX.lead : BOX.rest)}px`, "--wm": `${fit(item.id, BOX.phone)}px` } as CSSProperties;
  return (
    <div className="pic" style={vars}>
      <picture className="pic-tilt">
        <source type="image/avif" srcSet={`${DIR}/${item.id}.avif`} />
        <img src={`${DIR}/${item.id}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" draggable={false} data-fly={item.id} />
      </picture>
    </div>
  );
}

function Dish({ item, lead }: { item: MenuItem; lead: boolean }) {
  const only = item.branches.length === 1 ? `${BRANCH_NAME[item.branches[0] as BranchId]} only` : null;
  const line = detail(item);
  return (
    <article className={`dish ${lead ? "dish--lead" : ""}`} aria-labelledby={`dish-${item.id}`}>
      {CUTOUTS[item.id] || FRAMED.includes(item.id) ? (
        <Picture item={item} lead={lead} />
      ) : (
        // type-only tile: no photo of this item exists, so its name stands in the picture's place; no stand-in image
        <div className="pic pic--type"><h4 id={`dish-${item.id}`} className="dish-name">{item.name}</h4></div>
      )}
      <div className="dish-text">
        {(CUTOUTS[item.id] || FRAMED.includes(item.id)) && <h4 id={`dish-${item.id}`} className="dish-name">{item.name}</h4>}
        {only && <p className="dish-tag">{only}</p>}
        {line && <p className="dish-line">{line}</p>}
        <div className="dish-buy">
          <p className="dish-price">{formatRs(item.priceRs)}</p>
          <AddButton id={item.id} size={lead ? "l" : "m"} />
        </div>
      </div>
    </article>
  );
}

export function Menu() {
  return (
    <section id="menu" className="menu" aria-labelledby="menu-title" data-menu>
      <h2 id="menu-title" className="menu-title">Menu</h2>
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
      {CATEGORIES.map(({ id, name, lead, rest, count }, n) => (
        <section key={id} id={id} className="cat" aria-labelledby={`${id}-h`}
          data-side={n % 2 ? "right" : "left"} data-single={rest.length === 0 ? "" : undefined}>
          <h3 id={`${id}-h`} className="cat-name">
            {name} <small>{count} {count === 1 ? "item" : "items"}</small>
          </h3>
          <Dish item={lead} lead />
          {rest.length > 0 && (
            <ul className="cat-rest">
              {rest.map((item) => <li key={item.id}><Dish item={item} lead={false} /></li>)}
            </ul>
          )}
        </section>
      ))}
      <MenuMotion />
    </section>
  );
}

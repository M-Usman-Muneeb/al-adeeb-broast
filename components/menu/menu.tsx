import menu from "@/data/menu.json";
import brand from "@/data/brand.json";
import { MenuMotion } from "./menu-motion";
import "./menu.css";

// Beat 3 (docs/scroll-script.md). Rendered on the server as plain sections; menu-motion.tsx adds the pinned category
// column, hover preview (desktop) and tap-to-expand (touch, reduced motion). Every word and price is from data/menu.json.

/** Their two Foodpanda descriptions disagree or are a copy error (data/menu-conflicts.md), so none is shown. */
const NO_DESCRIPTION = new Set(["monster-chick", "big-arabian", "crispy-chick"]);

type Item = (typeof menu.items)[number];
const CATEGORIES = Array.from(new Set(menu.items.map((i) => i.category))).map((name) => ({
  name,
  id: `menu-${name.toLowerCase()}`,
  items: menu.items.filter((i) => i.category === name),
}));
const rs = (n: number) => `Rs. ${n.toLocaleString("en-US")}`;
const count = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;
/** "DHA only" when an item is listed on one branch. */
const only = (item: Item) => (item.branches.length === 1 ? `${brand.branches.find((b) => b.id === item.branches[0])!.name} only` : null);
const line = (item: Item) => (item.description && !NO_DESCRIPTION.has(item.id) ? item.description : item.includes?.join(", ")) || null;

function Row({ item }: { item: Item }) {
  const image = item.image;
  const body = (
    <>
      <span className="menu-name">
        {item.name}
        {only(item) && <span className="menu-tag">{only(item)}</span>}
      </span>
      {line(item) && <span className="menu-line">{line(item)}</span>}
      <span className="menu-price">{rs(item.priceRs)}</span>
    </>
  );
  if (!image) return <div className="menu-row">{body}</div>; // no photo of this item exists: nothing to show
  return (
    <>
      {/* data-w is the file's own width: a preview is never shown larger than that */}
      <button type="button" className="menu-row" data-image={image.replace(/\.webp$/, "")} data-w={Number(image.match(/-(\d+)\.webp$/)![1])} data-name={item.name}>
        {body}
      </button>
      <div className="menu-expand"><div /></div>
    </>
  );
}

export function Menu() {
  return (
    <section id="menu" className="menu" aria-labelledby="menu-title" data-menu>
      <h2 id="menu-title" className="menu-title">Menu</h2>
      <div className="menu-grid">
        {/* Desktop only: the category name in the pinned column. The real headings are in the list. */}
        <div className="menu-pin" aria-hidden>
          {CATEGORIES.map(({ id, name, items }) => (
            <p key={id} className="menu-pin-name" data-for={id}>
              <span>{name}</span>
              <small>{count(items.length)}</small>
            </p>
          ))}
        </div>
        <div className="menu-list">
          {CATEGORIES.map(({ id, name, items }, n) => (
            <section key={id} id={id} className="menu-cat" aria-labelledby={`${id}-h`} data-next={CATEGORIES[n + 1]?.id}>
              <h3 id={`${id}-h`} className="menu-head">
                <span>{name}</span>
                <small>{count(items.length)}</small>
              </h3>
              <ul data-reveal="rows">
                {items.map((item, i) => (
                  <li key={item.id} style={{ "--i": i } as React.CSSProperties}>
                    <Row item={item} />
                  </li>
                ))}
              </ul>
              <span className="menu-mark" aria-hidden /> {/* 70% down: fetch the next category's pictures */}
            </section>
          ))}
        </div>
      </div>
      <div className="menu-preview" aria-hidden data-impeccable-ignore="hard-offset-shadow" /> {/* filled on first hover */}
      <MenuMotion />
    </section>
  );
}

import menu from "@/data/menu.json";
import { OrderLinks } from "../order-links";
import { SHOWN } from "./pieces";

// First-screen utility: what it is, "Open late" (PRODUCT.md; no hours, they are unverified), a price anchor and both Order links.
// The anchor covers only the large dishes shown on that screen (phones show fewer); the menu has cheaper items, so the label
// says which ones it means.
const COUNT = ["", "This one", "These two", "These three", "These four"];
const anchor = (ids: string[]) => ({
  label: `${COUNT[ids.length]} from`,
  price: Math.min(...menu.items.filter((i) => ids.includes(i.id)).map((i) => i.priceRs)).toLocaleString("en-US"),
});

export function Strip() {
  return (
    <div className="hero-strip">
      <p className="hero-line">Saudi-style spicy injected broast. Karachi.</p>
      <p className="hero-fact">Open late</p>
      {(["desktop", "mobile"] as const).map((bp) => {
        const { label, price } = anchor(SHOWN[bp]);
        return (
          <p key={bp} className={`hero-fact hero-fact--${bp}`}>
            {label} <span className="hero-price">Rs. {price}</span>
          </p>
        );
      })}
      <OrderLinks className="hero-order" />
    </div>
  );
}

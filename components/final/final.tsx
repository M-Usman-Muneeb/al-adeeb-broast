import { BRAND as brand } from "@/lib/brand.generated";
import { OrderLinks } from "../order-links";
import "./final.css";

// Beat 5 (docs/scroll-script.md): one line, the two Order buttons, then the footer. One Roman-Urdu word: "abhi".
const instagram = brand.social.instagram.replace(/^@/, "");

export function Final() {
  return (
    <section className="final" aria-labelledby="final-title" data-end data-reveal="headline">
      {/* cut by the right edge on purpose (docs/scroll-script.md, beat 5) */}
      <h2 id="final-title" className="final-line" data-impeccable-ignore="text-overflow">
        <span data-impeccable-ignore="text-overflow">Hungry?</span> <span data-impeccable-ignore="text-overflow">Order</span>{" "}
        <span data-impeccable-ignore="text-overflow">abhi.</span>
      </h2>
      <OrderLinks className="final-order" />
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-footer" data-end>
      <p className="footer-name">{brand.name}</p>
      <ul>
        <li><a href={brand.social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>
        <li><a href={`https://www.instagram.com/${instagram}/`} target="_blank" rel="noopener noreferrer">Instagram {brand.social.instagram}</a></li>
      </ul>
    </footer>
  );
}

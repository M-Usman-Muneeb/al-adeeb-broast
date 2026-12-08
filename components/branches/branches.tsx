import { BRAND as brand } from "@/lib/brand.generated";
import "./branches.css";

// Beat 4 (docs/scroll-script.md). Lines: Hussainabad's is the landmark from PRODUCT.md (its street address conflicts
// between sources and is withheld); DHA's is the address in data/brand.json. Hours and ratings are not rendered; the missing facts are
// listed under "Open facts" in docs/PROGRESS.md.
const LANDMARK: Record<string, string> = { hussainabad: "Food street, opposite Karachi Haleem" };

export function Branches() {
  return (
    <section id="branches" className="branches" aria-labelledby="branches-title">
      <div className="branches-head">
        <h2 id="branches-title" className="branches-title">Branches</h2>
        <p className="branches-late">Open late</p>
      </div>
      <div className="branches-grid">
        {brand.branches.map((b, i) => (
          <div key={b.id} className="branch-wrap" data-reveal={i === 0 ? "from-left" : "from-right"}>
            <article className={`branch ${i === 0 ? "branch--ink" : "branch--cream"}`}>
              <h3 className="branch-name">{b.name}</h3>
              <p className="branch-line">{LANDMARK[b.id] ?? b.address}</p>
              <a className="branch-order" href={b.foodpandaUrl} target="_blank" rel="noopener noreferrer">
                Order on Foodpanda
                <span className="sr-only">: {b.name} (opens in a new tab)</span>
              </a>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}

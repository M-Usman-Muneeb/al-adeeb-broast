import brand from "@/data/brand.json";
import "./branches.css";

// Beat 4 (docs/scroll-script.md). Lines: Hussainabad's is the landmark from PRODUCT.md (its street address conflicts
// between sources and is withheld); DHA's is the address in data/brand.json. Hours and ratings are not rendered.
const LANDMARK: Record<string, string> = { hussainabad: "Food street, opposite Karachi Haleem" };
const TODO: Record<string, string> = {
  hussainabad: "TODO(owner): street address (Foodpanda and Google disagree), opening hours",
  dha: "TODO(owner): opening hours",
};
const dev = process.env.NODE_ENV !== "production"; // server component: the notes never reach a production build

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
              {dev && <p className="branch-todo">{TODO[b.id]}</p>}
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

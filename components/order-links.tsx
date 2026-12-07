import brand from "@/data/brand.json";

/** One direct Foodpanda link per branch (data/brand.json). Used on the hero strip and the mobile bottom bar. */
export function OrderLinks({ className }: { className: string }) {
  return (
    <ul className={`order-links ${className}`}>
      {brand.branches.map((b) => (
        <li key={b.id}>
          <a href={b.foodpandaUrl} target="_blank" rel="noopener noreferrer">
            Order {b.name}
            <span className="sr-only"> on Foodpanda (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

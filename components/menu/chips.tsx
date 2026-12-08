import type { MenuItem } from "@/lib/menu";

/** What's in it: each `includes` entry as a hard-edged text chip ("1 leg", "2 buns", "fries"), in the menu's own words. */
export function Chips({ item }: { item: MenuItem }) {
  if (!item.includes.length) return null;
  return (
    <ul className="chips" aria-label="What's in it">
      {item.includes.map((label) => <li key={label} className="chip">{label}</li>)}
    </ul>
  );
}

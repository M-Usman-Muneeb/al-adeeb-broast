// Menu facts for the page AND (prompt 09) the server. Plain module: no React, no window. Every name and price is
// data/menu.json; nothing here is typed by hand except which item leads each category.
import menu from "@/data/menu.json";

export type BranchId = "hussainabad" | "dha";
export const BRANCH_IDS: readonly BranchId[] = ["hussainabad", "dha"];
/** Display names, the same as data/brand.json (that file must not reach the browser; scripts/qa/menu-v2-check.mjs
 *  checks they still match). */
export const BRANCH_NAME: Record<BranchId, string> = { hussainabad: "Hussainabad", dha: "DHA" };
export type MenuItem = (typeof menu.items)[number];

export const ITEMS: readonly MenuItem[] = menu.items;
export const itemById = (id: string): MenuItem | undefined => ITEMS.find((i) => i.id === id);

/** One lead per category, shown large. 7up leads Drinks: Pepsi's photo is only 225 px. */
export const LEADS: Record<string, string> = {
  Broast: "half-broast", Burgers: "monster-chick", Nuggets: "arabian-nuggets", Dips: "garlic-dip",
  Fries: "garlic-fries", Drinks: "7up", Extras: "add-meal",
};

export const CATEGORIES = Array.from(new Set(ITEMS.map((i) => i.category))).map((name) => {
  const items = ITEMS.filter((i) => i.category === name);
  const lead = items.find((i) => i.id === LEADS[name]) ?? items[0];
  return { name, id: `menu-${name.toLowerCase()}`, lead, rest: items.filter((i) => i !== lead), count: items.length };
});

export const formatRs = (n: number) => `Rs. ${n.toLocaleString("en-US")}`;
export const soldAt = (item: MenuItem, branch: BranchId) => (item.branches as string[]).includes(branch);
/** The one line under a name: the description when there is one, else what the item includes. */
export const detail = (item: MenuItem) => item.description || (item.includes.length ? item.includes.join(", ") : null);

/** What an `includes` entry is, for the piece icons. Order is the order icons are drawn in. */
export type PieceKind = "leg" | "thigh" | "wing" | "chest" | "bun" | "fries" | "dip";
const KINDS: [PieceKind, RegExp][] = [
  ["leg", /\blegs?\b/], ["thigh", /\bthighs?\b/], ["wing", /\bwings?\b/], ["chest", /\bchests?\b/],
  ["bun", /\bbuns?\b/], ["fries", /\bfries\b/], ["dip", /\b(dips?|sauces?)\b/],
];
const CHICKEN: PieceKind[] = ["leg", "thigh", "wing", "chest"];

/** "2 legs", "fries", "4 garlic sauces" -> { kind, n, label }. Entries without a number count as one serving. */
export function pieces(item: MenuItem) {
  return item.includes.flatMap((label) => {
    const kind = KINDS.find(([, re]) => re.test(label))?.[0];
    if (!kind) return [];
    const n = Number(label.match(/^(\d+)\s/)?.[1] ?? 1);
    return [{ kind, n, label }];
  });
}
/** Chicken pieces only (legs, thighs, wings, chests): 2 for a Quarter, 4 for a Half, 8 for a Full. */
export const chickenCount = (item: MenuItem) => pieces(item).filter((p) => CHICKEN.includes(p.kind)).reduce((s, p) => s + p.n, 0);

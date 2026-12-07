// The one place a cart is priced. Plain module (no React, no window): the browser uses it for the drawer, and prompt 09
// reuses it on the server to recheck totals. Input is ids and quantities only; prices always come from data/menu.json
// (Hussainabad list prices, used for both branches).
import { itemById, soldAt, type BranchId } from "./menu";

export const MAX_QTY = 20; // UI sanity cap per line, not a business rule
export type CartLine = { id: string; qty: number };
export type PricedLine = { id: string; name: string; qty: number; unitRs: number; lineRs: number };
export type PricedCart = { lines: PricedLine[]; count: number; subtotalRs: number; dropped: string[] };

export function priceCart(lines: readonly CartLine[], branch: BranchId | null): PricedCart {
  const out: PricedLine[] = [];
  const dropped: string[] = [];
  for (const { id, qty } of lines) {
    const item = itemById(id);
    const n = Math.min(MAX_QTY, Math.floor(Number(qty)));
    if (!item || !(n >= 1) || (branch && !soldAt(item, branch))) { dropped.push(id); continue; }
    out.push({ id, name: item.name, qty: n, unitRs: item.priceRs, lineRs: item.priceRs * n });
  }
  return {
    lines: out,
    count: out.reduce((s, l) => s + l.qty, 0),
    subtotalRs: out.reduce((s, l) => s + l.lineRs, 0),
    dropped,
  };
}

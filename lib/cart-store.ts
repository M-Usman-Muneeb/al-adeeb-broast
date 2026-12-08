"use client";
// The cart: one tiny store read with useSyncExternalStore (no state library). Saved to localStorage, keyed by branch,
// as ids and quantities only; prices are always recomputed by priceCart. Nothing touches window at import time.
import { useSyncExternalStore } from "react";
import { BRANCH_IDS, BRANCH_NAME, itemById, soldAt, type BranchId } from "./menu";
import { MAX_QTY, priceCart, type CartLine } from "./pricing";

export type View = "cart" | "checkout";
export type CartState = {
  branch: BranchId | null;
  lines: CartLine[];
  drawer: boolean;
  view: View;
  picker: string | null; // item id waiting for a branch (or "" when opened without one)
  notice: string | null; // shown in the drawer or picker, e.g. what a branch change removed
  undo: { branch: BranchId; lines: CartLine[] } | null; // the cart before a branch change removed items (6 s)
  announce: string; // polite live region text
};

const EMPTY: CartState = { branch: null, lines: [], drawer: false, view: "cart", picker: null, notice: null, undo: null, announce: "" };
const BRANCH_KEY = "al-adeeb:branch";
const cartKey = (b: BranchId) => `al-adeeb:cart:${b}`;

let state = EMPTY;
let loaded = false;
const subs = new Set<() => void>();
export const UNDO_MS = 6000;
let undoTimer: ReturnType<typeof setTimeout> | undefined;
/** Any later change to the cart ends the undo window (the snapshot would be stale). */
const endUndo = () => { clearTimeout(undoTimer); return { undo: null }; };
/** Undo is removed from the DOM when used or when it expires; if it had focus, focus goes to the chosen branch.
 *  (Read before the change: the browser blurs a removed element before any effect could look.) */
const holdFocus = (change: () => void) => {
  const had = document.activeElement?.classList.contains("undo-btn");
  change();
  if (had) requestAnimationFrame(() => document.querySelector<HTMLInputElement>(".drawer-branch input:checked")?.focus());
};
const added = new Set<(id: string) => void>();

function read(): CartState {
  try {
    const b = localStorage.getItem(BRANCH_KEY) as BranchId | null;
    if (!b || !BRANCH_IDS.includes(b)) return EMPTY;
    const raw = JSON.parse(localStorage.getItem(cartKey(b)) ?? "[]");
    const lines = Array.isArray(raw) ? priceCart(raw, b).lines.map(({ id, qty }) => ({ id, qty })) : [];
    return { ...EMPTY, branch: b, lines };
  } catch {
    return EMPTY;
  }
}

function save() {
  try {
    if (!state.branch) return;
    localStorage.setItem(BRANCH_KEY, state.branch);
    localStorage.setItem(cartKey(state.branch), JSON.stringify(state.lines));
  } catch {
    /* private mode or full storage: the cart still works for this visit */
  }
}

function set(patch: Partial<CartState>, persist = false) {
  state = { ...state, ...patch };
  if (persist) save();
  subs.forEach((f) => f());
}

const summary = (lines: CartLine[], branch: BranchId | null) => {
  const { count, subtotalRs } = priceCart(lines, branch);
  return `${count} ${count === 1 ? "item" : "items"}, Rs. ${subtotalRs.toLocaleString("en-US")}.`;
};
const nameOf = (id: string) => itemById(id)?.name ?? id;
// Alternating a trailing no-break space makes a repeated message count as a change, so it is read again.
const say = (text: string) => (state.announce === text ? `${text} ` : text);

function setQty(id: string, qty: number) {
  const lines = qty <= 0 ? state.lines.filter((l) => l.id !== id)
    : state.lines.some((l) => l.id === id) ? state.lines.map((l) => (l.id === id ? { id, qty } : l))
    : [...state.lines, { id, qty }];
  return lines;
}

export const cart = {
  subscribe(f: () => void) { subs.add(f); return () => subs.delete(f); },
  get(): CartState {
    if (!loaded && typeof window !== "undefined") { loaded = true; state = read(); }
    return state;
  },
  server: (): CartState => EMPTY,
  /** Fly-to-cart and similar: called after an item really went in. */
  onAdded(f: (id: string) => void) { added.add(f); return () => { added.delete(f); }; },

  add(id: string) {
    const item = itemById(id);
    if (!item) return;
    if (!state.branch) return set({ picker: id, notice: null, announce: "" });
    if (!soldAt(item, state.branch)) return set({ announce: say(`${item.name} is ${item.branches.length === 1 ? BRANCH_NAME[item.branches[0] as BranchId] : ""} only.`) });
    const qty = (state.lines.find((l) => l.id === id)?.qty ?? 0) + 1;
    if (qty > MAX_QTY) return;
    const lines = setQty(id, qty);
    set({ lines, ...endUndo(), announce: say(`${item.name} added. ${summary(lines, state.branch)}`) }, true);
    added.forEach((f) => f(id));
  },
  remove(id: string) {
    const qty = (state.lines.find((l) => l.id === id)?.qty ?? 0) - 1;
    const lines = setQty(id, qty);
    set({ lines, ...endUndo(), announce: say(`${qty > 0 ? "One" : "All"} ${nameOf(id)} removed. ${summary(lines, state.branch)}`) }, true);
  },
  /** First choice, from the picker: adds the item that was waiting if this branch sells it. */
  pick(branch: BranchId) {
    const id = state.picker;
    set({ branch, picker: null, notice: null }, true);
    if (!id) return;
    const item = itemById(id)!;
    if (soldAt(item, branch)) cart.add(id);
    // the picker stays open ("" = nothing waiting) to say so, rather than closing on a silent no-op
    else set({ picker: "", notice: `${item.name} is ${BRANCH_NAME[item.branches[0] as BranchId]} only. Not added.` });
  },
  /** Order buttons that name a branch choose it only when none is chosen: they never switch an existing cart. */
  preset(branch: BranchId) {
    if (!cart.get().branch) set({ branch }, true);
  },
  /** Changed in the drawer: moves the cart to the new branch, minus what it does not sell, and says so. When that
   *  removed anything, the old cart is kept for UNDO_MS so `undo()` can put it back (critique F16). */
  change(branch: BranchId) {
    if (branch === state.branch) return;
    const old = state.branch;
    const { lines, dropped } = (() => {
      const keep = state.lines.filter((l) => soldAt(itemById(l.id)!, branch));
      return { lines: keep, dropped: state.lines.filter((l) => !keep.includes(l)).map((l) => nameOf(l.id)) };
    })();
    const notice = dropped.length ? `Removed ${dropped.join(", ")}: ${BRANCH_NAME[branch]} doesn't sell ${dropped.length === 1 ? "it" : "them"}.` : null;
    try { if (old) localStorage.removeItem(cartKey(old)); } catch { /* ignore */ }
    endUndo();
    const undo = dropped.length && old ? { branch: old, lines: state.lines } : null;
    if (undo) undoTimer = setTimeout(() => holdFocus(() => set({ undo: null, notice: null })), UNDO_MS);
    set({ branch, lines, notice, undo, announce: say(`Branch: ${BRANCH_NAME[branch]}. ${notice ?? ""} ${undo ? "Undo available for 6 seconds." : ""} ${summary(lines, branch)}`.replace(/\s+/g, " ")) }, true);
  },
  /** Puts back the branch and cart from before the last change that removed items. */
  undo() {
    const u = state.undo;
    if (!u) return;
    clearTimeout(undoTimer);
    try { if (state.branch) localStorage.removeItem(cartKey(state.branch)); } catch { /* ignore */ }
    holdFocus(() => set({ branch: u.branch, lines: u.lines, undo: null, notice: null, announce: say(`Undone. Branch: ${BRANCH_NAME[u.branch]}. ${summary(u.lines, u.branch)}`) }, true));
  },
  open(view: View = "cart") { set({ drawer: true, view, notice: null, ...endUndo(), announce: "" }); }, // nothing stale is read on open
  close() { set({ drawer: false, view: "cart", notice: null, ...endUndo() }); },
  view(view: View) { set({ view }); },
  cancelPick() { set({ picker: null, notice: null }); },
};

export const useCart = () => useSyncExternalStore(cart.subscribe, cart.get, cart.server);

import type { CSSProperties } from "react";
import { formatRs, itemById, BRANCH_NAME, type BranchId } from "@/lib/menu";
import { AddButton } from "../cart/add-button";
import { CUTOUTS } from "./cutouts.generated";
import { DIR, shown } from "./sizes";

// A small category (Dips, Fries, Drinks, Extras) as a shelf (docs/scroll-script.md, beat 3, v4): every item standing on one
// continuous ink rule, cutout at native size (capped at CAP tall), name, price and Add under the rule. No boxes: the row
// is uneven because the cutouts are. Server component; only Add is client.
const CAP = 280; // tallest a shelf picture is shown (7up's file is 566px tall)

export function Shelf({ name, ids, end = false }: { name: string; ids: string[]; end?: boolean }) {
  const items = ids.map((id) => itemById(id)!);
  const zone = Math.max(150, ...items.filter((it) => CUTOUTS[it.id]).map((it) => shown(it.id, CAP).h));
  // A shelf with any one-branch item gives every item the badge's slot, so all items under a row's rule are the same
  // stack (name, price, slot, Add) and the stretched name puts every price on one line.
  const slot = items.some((it) => it.branches.length === 1);
  return (
    <div className="shelf" data-align={end ? "end" : undefined}>
      <h3 className="stage-cat">{name} <span>{items.length}</span></h3>
      <ul className="shelf-row" style={{ "--zone-h": `${zone}px` } as CSSProperties}>
        {items.map((it) => {
          const only = it.branches.length === 1 ? `${BRANCH_NAME[it.branches[0] as BranchId]} only` : null;
          const size = CUTOUTS[it.id] ? shown(it.id, CAP) : null;
          return (
            <li key={it.id} className="shelf-item">
              <div className="shelf-pic">
                {size ? (
                  <picture>
                    <source type="image/avif" srcSet={`${DIR}/${it.id}.avif`} />
                    <img src={`${DIR}/${it.id}.webp`} alt="" width={CUTOUTS[it.id].w} height={CUTOUTS[it.id].h} loading="lazy" decoding="async"
                      draggable={false} data-fly={it.id} style={{ "--w": `${size.w}px` } as CSSProperties} />
                  </picture>
                ) : (
                  <span className="shelf-type" aria-hidden>{it.name.split(" ")[0]}</span> // no photo exists (Peri Peri Dip, Diet Pepsi)
                )}
              </div>
              <div className="shelf-text">
                {/* name (grows to the row's tallest name), price, then "DHA only": every price on a row sits on one line */}
                <h4 className="shelf-name">{it.name}</h4>
                <div className="shelf-buy">
                  <p className="shelf-price">{formatRs(it.priceRs)}</p>
                  {only ? <p className="stage-only">{only}</p> : slot && <span className="stage-only" data-slot aria-hidden />}
                  <AddButton id={it.id} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

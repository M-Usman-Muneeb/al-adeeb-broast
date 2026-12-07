import { pieces, type MenuItem, type PieceKind } from "@/lib/menu";

// Hard-edged piece glyphs for the Broast stages: polygons only, cream with an ink offset, on a 24-unit grid. They are
// counts, not illustrations: Quarter, Half and Full share near-identical photos, so the glyph rows tell them apart.
const SHAPES: Record<PieceKind, string[]> = {
  leg: ["3,9 8,3 14,4 16,10 12,14 6,14", "12,12 19,19 21,17 14,10"],
  thigh: ["4,6 12,3 19,6 20,14 14,20 7,19 3,13"],
  wing: ["3,6 10,4 21,9 14,12 19,19 9,15 3,12"],
  chest: ["5,4 19,4 21,11 12,21 3,11"],
  bun: ["2,15 3,10 7,5 12,4 17,5 21,10 22,15", "2,16 22,16 21,20 3,20"],
  fries: ["5,4 8,4 8,13 5,13", "10,2 13,2 13,13 10,13", "15,4 18,4 18,13 15,13", "4,12 20,12 18,22 6,22"],
  dip: ["3,6 21,6 21,9 3,9", "4,9 20,9 18,20 6,20"],
};

function Glyph({ kind }: { kind: PieceKind }) {
  return (
    <svg className="glyph" viewBox="0 0 26 26" width="26" height="26" aria-hidden focusable="false">
      {SHAPES[kind].map((pts) => <polygon key={`s${pts}`} points={pts} transform="translate(2 2)" className="glyph-ink" />)}
      {SHAPES[kind].map((pts) => <polygon key={pts} points={pts} className="glyph-face" />)}
    </svg>
  );
}

/** One group per includes entry: the glyph repeated n times (a serving with no number shows once), and the entry's own
 *  words under it as text, so a screen reader hears exactly what is printed. */
export function Pieces({ item }: { item: MenuItem }) {
  const list = pieces(item);
  if (!list.length) return null;
  return (
    <ul className="pieces" aria-label="What's in it">
      {list.map(({ kind, n, label }) => (
        <li key={label} className="piece-group" data-kind={kind}>
          <span className="piece-row">{Array.from({ length: n }, (_, i) => <Glyph key={i} kind={kind} />)}</span>
          <span className="piece-label">{label}</span>
        </li>
      ))}
    </ul>
  );
}

/** A square-cut arrow, drawn (not a text glyph): one polygon on a 24-unit grid, pointing right; `back` mirrors it. */
export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden focusable="false" style={back ? { transform: "scaleX(-1)" } : undefined}>
      <polygon points="3,10 14,10 14,5 22,12 14,19 14,14 3,14" fill="currentColor" />
    </svg>
  );
}

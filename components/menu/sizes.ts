import { CUTOUTS } from "./cutouts.generated";

// Shared by stages (client) and shelves (server): where cutouts live and how large one is shown.
export const DIR = "/images/cutouts/menu";
const MAX = { w: 400, h: 600 }; // CSS px; never above the file's own size

/** CSS size of a cutout: native (its `css` width), capped at MAX and at `maxH` tall. Never scaled up. */
export function shown(id: string, maxH = MAX.h) {
  const { w, h, css } = CUTOUTS[id];
  const width = Math.min(css, MAX.w, Math.floor((Math.min(maxH, MAX.h) * w) / h));
  return { w: width, h: Math.ceil((width * h) / w) };
}

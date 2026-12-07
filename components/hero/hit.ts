// Which dish is under the pointer. Cutouts ignore pointer events (their empty corners would block the letters), so the
// test reads each image's alpha from a small offscreen copy. Boxes are cached from offsetLeft/Top (transforms don't move
// them) in measure(), and the applied drift is added from memory, so a pointer move never forces a style recalc.
export type Drift = { x: number; y: number };
const SAMPLE = 96; // px wide

export function createPicker(scene: HTMLElement, drift: Map<HTMLElement, Drift>) {
  const cache = new Map<string, ImageData>();
  const tags = Array.from(scene.querySelectorAll<HTMLElement>(".tag"));
  const pieces = Array.from(scene.querySelectorAll<HTMLElement>(".piece")).sort((a, b) => +b.style.zIndex - +a.style.zIndex);
  const boxes = new Map<HTMLElement, { x: number; y: number; w: number; h: number }>();

  const alpha = (img: HTMLImageElement) => {
    const key = img.currentSrc;
    let data = cache.get(key);
    if (!data && img.complete && img.naturalWidth > 1) {
      const c = document.createElement("canvas");
      c.width = SAMPLE;
      c.height = Math.round((SAMPLE * img.naturalHeight) / img.naturalWidth);
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, c.width, c.height);
      cache.set(key, (data = g.getImageData(0, 0, c.width, c.height)));
    }
    return data;
  };
  /** Position inside the element as 0..1, or null if outside (or hidden at this breakpoint). */
  const inside = (el: HTMLElement, x: number, y: number) => {
    const d = drift.get(el), box = boxes.get(el);
    if (!box?.w || el.style.visibility === "hidden") return null; // hidden: handed off to beat 2
    const u = (x - box.x - (d?.x ?? 0)) / box.w;
    const v = (y - box.y - (d?.y ?? 0)) / box.h;
    return u >= 0 && u < 1 && v >= 0 && v < 1 ? { u, v } : null;
  };

  return {
    measure() {
      const r = scene.getBoundingClientRect();
      for (const el of [...tags, ...pieces]) {
        boxes.set(el, { x: r.left + scrollX + el.offsetLeft, y: r.top + scrollY + el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
      }
    },
    /** Page coordinates. `dish` is null when a small item covers the point; undefined when nothing is there. */
    pick(x: number, y: number): { dish: HTMLElement | null; u: number; v: number } | undefined {
      for (const tag of tags) {
        if (inside(tag, x, y)) return { dish: pieces.find((p) => p.dataset.id === tag.dataset.for)!, u: 0.5, v: 0.5 };
      }
      for (const piece of pieces) {
        const at = inside(piece, x, y);
        const map = at && alpha(piece.querySelector("img")!);
        if (!at || !map) continue;
        const i = (Math.floor(at.v * map.height) * map.width + Math.floor(at.u * map.width)) * 4 + 3;
        if (map.data[i] > 60) return { dish: "dish" in piece.dataset ? piece : null, ...at };
      }
    },
  };
}

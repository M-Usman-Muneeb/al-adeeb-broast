// Hero price tags (critique F13). Everywhere: no tag overlaps another tag. Phones: no tag covers opaque pixels of a dish
// other than its own (alpha sampled from the same-origin cutouts on a canvas) and every tag lies inside the scene.
// (Desktop layers tags over neighbouring dishes on purpose, as in the campaign creative, so those two are phone-only.)
// Run against start:qa. Exit 1 on any failure.
import { launch } from "./browser.mjs";
const BASE = process.env.BASE ?? "http://localhost:3100";
const VIEWS = [[390, 844, 1], [375, 667, 1], [375, 812, 1], [360, 740, 1], [1440, 900, 0], [1280, 720, 0]];
let fail = 0;
const ok = (c, m) => { console.log(`${c ? "ok  " : "FAIL"} ${m}`); if (!c) fail++; };
const b = await launch();
for (const [w, h, mob] of VIEWS) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!mob, hasTouch: !!mob, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(500);
  const r = await p.evaluate(async () => {
    const R = (e) => e.getBoundingClientRect();
    const shown = (e) => getComputedStyle(e).display !== "none";
    const scene = R(document.querySelector(".hero-scene"));
    const tags = [...document.querySelectorAll(".tag")].filter(shown).map((e) => ({ id: e.dataset.for, r: R(e) }));
    const pieces = [...document.querySelectorAll(".piece")].filter(shown).map((e) => ({ id: e.dataset.id, img: e.querySelector(".face img") ?? e.querySelector("img") }));
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    const out = { tags: tags.map((t) => t.id), overlaps: [], covers: [], outside: [] };
    for (let i = 0; i < tags.length; i++) for (let j = i + 1; j < tags.length; j++) if (hit(tags[i].r, tags[j].r)) out.overlaps.push(`${tags[i].id}/${tags[j].id}`);
    for (const t of tags) if (t.r.left < scene.left - 1 || t.r.right > scene.right + 1 || t.r.top < scene.top - 1 || t.r.bottom > scene.bottom + 1) out.outside.push(t.id);
    for (const pc of pieces) {
      await pc.img.decode().catch(() => {});
      const a = R(pc.img);
      const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(a.width)); c.height = Math.max(1, Math.round(a.height));
      const g = c.getContext("2d"); g.drawImage(pc.img, 0, 0, c.width, c.height);
      const px = g.getImageData(0, 0, c.width, c.height).data;
      for (const t of tags) {
        if (t.id === pc.id || !hit(t.r, a)) continue;
        let n = 0, opaque = 0;
        for (let y = Math.max(t.r.top, a.top); y < Math.min(t.r.bottom, a.bottom); y += 2) for (let x = Math.max(t.r.left, a.left); x < Math.min(t.r.right, a.right); x += 2) {
          n++; if (px[(Math.floor(y - a.top) * c.width + Math.floor(x - a.left)) * 4 + 3] > 128) opaque++;
        }
        if (opaque > 4) out.covers.push(`${t.id} over ${pc.id} (${opaque}/${n} samples)`);
      }
    }
    return out;
  });
  const name = `${w}x${h}`;
  ok(r.overlaps.length === 0, `${name}: no tag overlaps another [${r.tags.join(", ")}] ${r.overlaps.join(", ")}`);
  if (mob) {
    ok(r.covers.length === 0, `${name}: no tag covers another dish ${r.covers.join(", ")}`);
    ok(r.outside.length === 0, `${name}: every tag inside the scene ${r.outside.join(", ")}`);
  }
  await ctx.close();
}
await b.close();
console.log(fail ? `${fail} FAILED` : "all passed");
process.exit(fail ? 1 : 0);

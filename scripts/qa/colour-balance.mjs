// Page colour balance (DESIGN.md, Colour): height of each top-level field by its background, as a share of the page.
// Run against start:qa. Reduced motion, so every section is in its finished state.
import { launch } from "./browser.mjs";
const BASE = process.env.BASE ?? "http://localhost:3100";
const b = await launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  await p.goto(BASE, { waitUntil: "networkidle" });
  const r = await p.evaluate(() => {
    const name = { "rgb(221, 13, 1)": "red", "rgb(171, 10, 1)": "red", "rgb(22, 0, 1)": "ink", "rgb(250, 226, 190)": "cream" };
    const fields = [...document.querySelectorAll("main > *, body > footer, .site-footer")].filter((e, i, a) => a.indexOf(e) === i)
      .map((e) => ({ id: e.id || e.className.split(" ")[0], bg: getComputedStyle(e).backgroundColor, h: e.getBoundingClientRect().height }));
    const total = fields.reduce((a, f) => a + f.h, 0), by = {};
    for (const f of fields) { const k = name[f.bg] ?? f.bg; by[k] = (by[k] ?? 0) + f.h; }
    return { sequence: fields.map((f) => `${f.id}:${name[f.bg] ?? f.bg}:${Math.round(f.h)}`), share: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, Math.round((v / total) * 100) + "%"])) };
  });
  console.log(w, JSON.stringify(r));
  await p.close();
}
await b.close();

// Pixel share: full-page screenshots for scripts/assets/colour-share.py (red / ink / cream / other = photography).
const b2 = await launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b2.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  await p.goto(BASE, { waitUntil: "networkidle" });
  for (let y = 0; y < (await p.evaluate(() => document.documentElement.scrollHeight)); y += h) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(120); } // lazy images in
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  await p.screenshot({ path: `${process.env.SHOT_DIR ?? "docs/qa/followups"}/page-${w}.png`, fullPage: true });
  await p.close();
}
await b2.close();

// Menu v4 screenshots: Broast stage, Drinks shelf, tray (empty and with items) at 1440, 1280x720 and 390.
// Reduced motion = the static layout. Run against the QA server: node scripts/qa/menu-v4-shots.mjs [base]
import { mkdirSync } from "node:fs";
import { launch } from "./browser.mjs";

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = "docs/qa/menu-v4";
mkdirSync(OUT, { recursive: true });
const SIZES = {
  "1440": { viewport: { width: 1440, height: 900 } },
  "1280x720": { viewport: { width: 1280, height: 720 } },
  "390": { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
};
const at = (p, id) => p.evaluate((id) => { const el = document.getElementById(id); scrollTo(0, el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop)); }, id);
const b = await launch();
for (const [name, opts] of Object.entries(SIZES)) {
  const ctx = await b.newContext({ ...opts, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  for (const id of ["menu-broast", "menu-drinks"]) {
    await at(p, id);
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/${name}-${id.slice(5)}.png` });
  }
  await p.evaluate(() => {
    localStorage.setItem("al-adeeb:branch", "hussainabad");
    localStorage.setItem("al-adeeb:cart:hussainabad", JSON.stringify([{ id: "half-broast", qty: 1 }, { id: "plain-fries", qty: 2 }, { id: "7up", qty: 1 }]));
  });
  await p.reload({ waitUntil: "networkidle" });
  await at(p, "menu-fries");
  await p.waitForTimeout(700);
  await p.screenshot({ path: `${OUT}/${name}-tray.png` });
  await ctx.close();
}
await b.close();
console.log(`shots in ${OUT}`);

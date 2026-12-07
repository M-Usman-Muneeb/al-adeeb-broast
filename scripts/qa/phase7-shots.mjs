// docs/qa/phase7/: full-{1440,390}.png (whole page, reduced-motion layout, so pins and reveals leave no gaps),
// menu-hover-1440.png, menu-expand-390.png and live-{1440,390}.png (viewport frames with motion on).
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/phase7-shots.mjs  (against `next start`)
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const DIR = "docs/qa/phase7";
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const b = await chromium.launch();
const open = async (opts) => {
  const p = await (await b.newContext(opts)).newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  return p;
};
const to = async (p, selector, offset = 0) => {
  await p.evaluate(([s, o]) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY - o), [selector, offset]);
  await p.waitForTimeout(1200);
};
for (const [name, opts] of [["1440", DESK], ["390", PHONE]]) {
  let p = await open({ ...opts, reducedMotion: "reduce" });
  await p.screenshot({ path: `${DIR}/full-${name}.png`, fullPage: true });
  await p.context().close();

  p = await open(opts);
  const frames = [];
  const grab = async (label) => frames.push([label, (await p.screenshot()).toString("base64")]);
  await to(p, "#menu"); await grab("menu top");
  await to(p, "#menu-burgers", 200); await grab("burgers");
  await to(p, "#menu-drinks", 100); await grab("drinks");
  await to(p, "#branches", 60); await grab("branches");
  await to(p, ".final", 60); await grab("final");
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(1200); await grab("footer");
  if (name === "1440") {
    await to(p, "#menu-broast", 120);
    const r = await p.locator('button.menu-row[data-name="Half Broast"]').boundingBox();
    await p.mouse.move(r.x + 200, r.y + 40, { steps: 8 });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${DIR}/menu-hover-1440.png` });
  } else {
    await to(p, 'button.menu-row[data-name="Half Broast"]', 260);
    await p.locator('button.menu-row[data-name="Half Broast"]').tap();
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${DIR}/menu-expand-390.png` });
  }
  const sheet = await (await b.newContext({ viewport: { width: 1500, height: 400 } })).newPage();
  const w = name === "1440" ? 490 : 240;
  await sheet.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:8px;font:14px sans-serif;background:#fff">${frames.map(([l, d]) => `<figure style="margin:0;width:${w}px"><img style="width:100%" src="data:image/png;base64,${d}"><figcaption>${l}</figcaption></figure>`).join("")}</body>`);
  await sheet.screenshot({ path: `${DIR}/live-${name}.png`, fullPage: true });
  await sheet.context().close();
  await p.context().close();
}
await b.close();

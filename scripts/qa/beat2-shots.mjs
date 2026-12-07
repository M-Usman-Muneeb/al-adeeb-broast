// Beat 2 screenshots (docs/qa/beat2/): pin progress 0 / 35 / 70 / 100, the hero hand-off, and reduced motion, each at
// 1440 and 390. Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/beat2-shots.mjs  (against `next start`)
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:3100";
const OUT = "docs/qa/beat2";
mkdirSync(OUT, { recursive: true });
const VIEWS = {
  1440: { viewport: { width: 1440, height: 900 } },
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const b = await chromium.launch();
const shots = {};
for (const [name, opts] of Object.entries(VIEWS)) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForSelector("[data-exploded][data-ready]");
  await p.waitForTimeout(1800);
  const { top, len } = await p.evaluate((touch) => {
    const x = document.querySelector("[data-exploded]");
    return { top: x.getBoundingClientRect().top + scrollY, len: touch ? x.offsetHeight - innerHeight : innerHeight * 2.2 };
  }, !!opts.hasTouch);
  const go = async (y, file) => {
    await p.evaluate((y) => scrollTo(0, y), y);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/${file}.png` });
    (shots[name] ||= []).push(file);
  };
  for (const q of [10, 30, 60]) await go((top * q) / 100, `${name}-lift-${q}`);
  for (const pr of [0, 35, 70, 100]) await go(top + (len * pr) / 100, `${name}-pin-${pr}`);
  await go(0, `${name}-back-at-top`); // the hero must be whole again
  console.log(name, "section top", Math.round(top), "pin length", Math.round(len), "x-overflow", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errors.length ? errors : "no errors");
  await ctx.close();

  const still = await b.newContext({ ...opts, reducedMotion: "reduce" });
  const s = await still.newPage();
  await s.goto(BASE, { waitUntil: "networkidle" });
  await s.evaluate(() => document.querySelector("[data-exploded]").scrollIntoView());
  await s.waitForTimeout(900);
  await s.screenshot({ path: `${OUT}/${name}-reduced.png` });
  await still.close();
}
// contact sheets, one per width
for (const [name, files] of Object.entries(shots)) {
  const w = name === "1440" ? 480 : 195;
  const page = await b.newPage({ viewport: { width: w * 4 + 30, height: 400 } });
  await page.setContent(`<body style="margin:0;background:#fff;font:13px sans-serif;display:flex;flex-wrap:wrap;gap:8px">${files.map((f) => `<figure style="margin:0"><img width="${w}" src="data:image/png;base64,${readFileSync(`${OUT}/${f}.png`).toString("base64")}"><figcaption>${f}</figcaption></figure>`).join("")}</body>`);
  await page.screenshot({ path: `${OUT}/sheet-${name}.png`, fullPage: true });
  await page.close();
}
await b.close();

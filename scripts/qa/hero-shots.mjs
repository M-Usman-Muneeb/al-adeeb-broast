// Screenshots of the hero at 390 (touch) and 1440 (fine pointer): first paint, cursor left, cursor right, one letter hovered/tapped.
// Run against `next start` (default http://localhost:3100). Chromium lives in node_modules (PLAYWRIGHT_BROWSERS_PATH=0).
// Run as: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/hero-shots.mjs
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const OUT = "docs/qa/hero";
const b = await chromium.launch();
async function run(tag, ctxOpts, steps) {
  const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(1400); // let the 900ms intro finish
  await steps(p, tag); await ctx.close();
}
await run("1440", { viewport: { width: 1440, height: 900 } }, async (p, t) => {
  // first paint is captured in a fresh context below
  await p.mouse.move(40, 450, { steps: 12 }); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/${t}-cursor-left.png` });
  await p.mouse.move(1400, 450, { steps: 24 }); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/${t}-cursor-right.png` });
  const box = await p.locator(".hl").nth(2).boundingBox(); // the O
  await p.mouse.move(box.x + box.width * 0.14, box.y + box.height * 0.5, { steps: 12 }); await p.waitForTimeout(700);
  await p.screenshot({ path: `${OUT}/${t}-letter-hover.png` });
});
await run("390", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, async (p, t) => {
  // touch: no pointer drift; "cursor" shots prove the fallback by tapping the page edges (no hover state exists)
  await p.touchscreen.tap(8, 400); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/${t}-cursor-left.png` });
  await p.touchscreen.tap(382, 400); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/${t}-cursor-right.png` });
  const box = await p.locator(".hl").nth(2).boundingBox();
  await p.touchscreen.tap(box.x + box.width * 0.14, box.y + box.height * 0.5); await p.waitForTimeout(350);
  await p.screenshot({ path: `${OUT}/${t}-letter-hover.png` });
});
// first paint: screenshot as early as possible after DOMContentLoaded, intro still running, and after it
for (const [t, o] of [["1440", { viewport: { width: 1440, height: 900 } }], ["390", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const ctx = await b.newContext(o); const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/${t}-first-paint.png` }); await ctx.close();
}
await b.close(); console.log("done");

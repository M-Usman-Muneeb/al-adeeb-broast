// Checks that the plate drift reaches all six plates (cursor + scroll) and is absent under reduced motion.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/hero-drift-check.mjs  (against `next start`)
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const b = await chromium.launch();
let failed = false;
for (const reducedMotion of ["no-preference", "reduce"]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const read = () => p.$$eval(".hl-plate", (els) => els.map((e) => e.style.translate));
  await p.mouse.move(40, 450, { steps: 12 }); await p.waitForTimeout(900); const left = await read();
  await p.mouse.move(1400, 450, { steps: 12 }); await p.waitForTimeout(900); const right = await read();
  await p.mouse.wheel(0, 500); await p.waitForTimeout(1800); const scrolled = await read();
  const ok = reducedMotion === "reduce"
    ? [left, right, scrolled].every((r) => r.every((v) => v === ""))
    : left.length === 6 && new Set(left).size === 1 && left[0] !== right[0] && right[0] !== scrolled[0];
  console.log(reducedMotion, ok ? "PASS" : "FAIL", { plates: left.length, left: left[0], right: right[0], scrolled: scrolled[0] });
  failed ||= !ok;
  await ctx.close();
}
await b.close();
process.exit(failed ? 1 : 0);

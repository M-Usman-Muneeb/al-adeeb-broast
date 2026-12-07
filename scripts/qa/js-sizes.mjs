// gzip size of the JS the home page loads, split by WHEN it is fetched:
//   reduced motion  -> no animation engine at all (framework + our own code)
//   touch           -> adds GSAP + ScrollTrigger
//   fine pointer    -> adds Lenis
// Our own chunks are the initial ones that mention our own markers.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/js-sizes.mjs  (against `next start`)
import { chromium } from "playwright";
import { gzipSync } from "node:zlib";
const BASE = process.env.BASE || "http://localhost:3100";
const OURS = ["data-hero", "order-panel", "prefers-reduced-motion: reduce"];
const b = await chromium.launch();

async function scripts(opts) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const seen = new Map();
  const pending = [];
  p.on("response", (r) => {
    if (r.request().resourceType() !== "script") return;
    pending.push(r.body().then((buf) => {
      const text = buf.toString();
      seen.set(r.url().split("/").pop().split("?")[0], { gz: gzipSync(buf).length / 1024, ours: OURS.some((m) => text.includes(m)) });
    }));
  });
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  await Promise.all(pending);
  await ctx.close();
  return seen;
}

const reduced = await scripts({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const touch = await scripts({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const desktop = await scripts({ viewport: { width: 1440, height: 900 } });
await b.close();

const rows = [...desktop].map(([file, v]) => ({
  file,
  gzKB: +v.gz.toFixed(1),
  group: reduced.has(file) ? (v.ours ? "our code" : "Next/React baseline") : touch.has(file) ? "GSAP + ScrollTrigger" : "Lenis (desktop only)",
}));
console.table(rows);
const totals = {};
for (const r of rows) totals[r.group] = +((totals[r.group] || 0) + r.gzKB).toFixed(1);
console.log(totals, "total", rows.reduce((a, r) => a + r.gzKB, 0).toFixed(1), "KB gz");

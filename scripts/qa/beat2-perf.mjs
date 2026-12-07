// Frame timing through the beat 2 scroll (pinned on desktop, sticky in the touch context), plus CLS and image bytes.
// Headless DESKTOP Chromium on this Mac, unthrottled: the "390 touch" row is that same engine at phone size, not a phone.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/beat2-perf.mjs  (writes docs/qa/beat2-perf.json)
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:3100";
const out = { environment: "headless desktop Chromium on a Mac, unthrottled. Not an Android phone." };
const b = await chromium.launch();
for (const [name, opts] of [["1440-pinned-scroll-with-cursor", { viewport: { width: 1440, height: 900 } }], ["390-touch-context-sticky-scroll", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Performance.enable");
  await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForSelector("[data-exploded][data-ready]");
  await p.waitForTimeout(2000);
  const { top, len } = await p.evaluate((touch) => {
    const x = document.querySelector("[data-exploded]");
    return { top: x.getBoundingClientRect().top + scrollY, len: touch ? x.offsetHeight - innerHeight : innerHeight * 2.2 };
  }, !!opts.hasTouch);
  await p.evaluate((y) => scrollTo(0, y), top);
  await p.waitForTimeout(1200);
  await p.evaluate(() => { window.__f = []; let last = performance.now(); const tick = (t) => { window.__f.push(t - last); last = t; window.__raf = requestAnimationFrame(tick); }; window.__raf = requestAnimationFrame(tick); });
  const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const a = await metrics();
  const t0 = Date.now();
  const steps = Math.ceil(len / 90);
  for (let pass = 0; pass < 2; pass++) {
    for (const dir of [1, -1]) {
      for (let k = 0; k < steps; k++) {
        await p.mouse.wheel(0, 90 * dir);
        if (!opts.hasTouch) await p.mouse.move(200 + ((k * 90) % 1100), 250 + ((k * 40) % 400), { steps: 3 });
        await p.waitForTimeout(40);
      }
      await p.waitForTimeout(500);
    }
  }
  const seconds = (Date.now() - t0) / 1000;
  const z = await metrics();
  const f = await p.evaluate(() => { cancelAnimationFrame(window.__raf); return window.__f.slice(2); });
  const sorted = [...f].sort((x, y) => x - y);
  const per = (k) => +(((z[k] - a[k]) * 1000) / f.length).toFixed(2);
  out[name] = { seconds: +seconds.toFixed(1), frames: f.length, avgFps: +(f.length / seconds).toFixed(1), p50ms: +sorted[Math.floor(f.length * 0.5)].toFixed(1), p95ms: +sorted[Math.floor(f.length * 0.95)].toFixed(1), maxMs: +sorted.at(-1).toFixed(1), over20ms: f.filter((x) => x > 20).length, over33ms: f.filter((x) => x > 33.4).length,
    scriptMsPerFrame: per("ScriptDuration"), recalcStyleMsPerFrame: per("RecalcStyleDuration"), layoutMsPerFrame: per("LayoutDuration"), taskMsPerFrame: per("TaskDuration"), cls: +(await p.evaluate(() => window.__cls)).toFixed(4) };
  await ctx.close();
}
await b.close();
writeFileSync("docs/qa/beat2-perf.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));

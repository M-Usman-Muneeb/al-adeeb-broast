// Frame timing through the menu v3 stages (sticky category bar, the cursor sweeping the cutouts so they tilt, and an item
// switch on the stage in view every 8 steps, so the 200 ms switch transition is inside the sample; fixed tray). Also counts the menu picture bytes fetched over the whole read. Headless DESKTOP Chromium on this Mac, unthrottled:
// the "390 touch" row is that same engine at phone size, not a phone.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/menu-perf.mjs  (writes docs/qa/menu-perf.json)
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:3100";
const SWITCH = process.env.SWITCH !== "0"; // SWITCH=0: scroll only. Switches use real clicks/taps, so shifts right after them count as user input, as in real use
const out = { environment: "headless desktop Chromium on a Mac, unthrottled. Not an Android phone." };
const b = await chromium.launch();
for (const [name, opts] of [["1440-desktop-cursor-tilt", { viewport: { width: 1440, height: 900 } }], ["390-touch-context", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  let menuBytes = 0, menuFiles = 0;
  p.on("response", async (r) => { if (r.url().includes("/images/cutouts/menu/")) { menuFiles++; menuBytes += (await r.body().catch(() => Buffer.alloc(0))).length; } });
  await cdp.send("Performance.enable");
  await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(2000);
  const { top, len } = await p.evaluate(() => { const m = document.getElementById("menu"); return { top: m.getBoundingClientRect().top + scrollY, len: m.offsetHeight - innerHeight }; });
  await p.evaluate((y) => scrollTo(0, y), top);
  await p.waitForTimeout(1500);
  await p.evaluate(() => { window.__f = []; let last = performance.now(); const tick = (t) => { window.__f.push(t - last); last = t; window.__raf = requestAnimationFrame(tick); }; window.__raf = requestAnimationFrame(tick); });
  const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const a = await metrics();
  const t0 = Date.now();
  const steps = Math.ceil(len / 90);
  for (const dir of [1, -1]) {
    for (let k = 0; k < steps; k++) {
      await p.mouse.wheel(0, 90 * dir);
      if (!opts.hasTouch) await p.mouse.move(720 + ((k * 70) % 480), 200 + ((k * 130) % 600), { steps: 3 });
      if (SWITCH && k % 8 === 4) { // switch the item of the stage under the middle of the screen, with a real click/tap
        const has = await p.evaluate(() => {
          document.querySelector("[data-perf-next]")?.removeAttribute("data-perf-next");
          const cat = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".cat");
          const tabs = cat ? Array.from(cat.querySelectorAll("[role=tab]")) : [];
          const at = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
          const next = tabs[(at + 1) % (tabs.length || 1)];
          const r = next?.getBoundingClientRect();
          if (!next || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false;
          next.setAttribute("data-perf-next", ""); return true;
        });
        if (has) await (opts.hasTouch ? p.tap("[data-perf-next]", { force: true, timeout: 1000 }) : p.click("[data-perf-next]", { force: true, timeout: 1000 })).catch(() => {});
      }
      await p.waitForTimeout(40);
    }
    await p.waitForTimeout(500);
  }
  const seconds = (Date.now() - t0) / 1000;
  const z = await metrics();
  const f = await p.evaluate(() => { cancelAnimationFrame(window.__raf); return window.__f.slice(2); });
  const sorted = [...f].sort((x, y) => x - y);
  const per = (k) => +(((z[k] - a[k]) * 1000) / f.length).toFixed(2);
  out[name] = { seconds: +seconds.toFixed(1), scrollPx: Math.round(len), frames: f.length, avgFps: +(f.length / seconds).toFixed(1), p50ms: +sorted[Math.floor(f.length * 0.5)].toFixed(1), p95ms: +sorted[Math.floor(f.length * 0.95)].toFixed(1), maxMs: +sorted.at(-1).toFixed(1), over20ms: f.filter((x) => x > 20).length, over33ms: f.filter((x) => x > 33.4).length,
    scriptMsPerFrame: per("ScriptDuration"), recalcStyleMsPerFrame: per("RecalcStyleDuration"), layoutMsPerFrame: per("LayoutDuration"), taskMsPerFrame: per("TaskDuration"), cls: +(await p.evaluate(() => window.__cls)).toFixed(4), menuPictures: menuFiles, menuPictureKB: +(menuBytes / 1024).toFixed(1) };
  await ctx.close();
}
await b.close();
writeFileSync("docs/qa/menu-perf.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));

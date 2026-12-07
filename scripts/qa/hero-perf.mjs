// Hero measurements against `next start`: LCP, CLS, bytes on the wire, scripting time and frames during a scripted scroll + cursor sweep.
// Headless desktop Chromium on this Mac. CPU/network throttling is CDP EMULATION, not a real mid-range Android.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/hero-perf.mjs  (writes docs/qa/hero-perf.json)
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:3100";
const SLOW4G = { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 };
const b = await chromium.launch();
const out = { environment: "headless desktop Chromium on a Mac; throttled runs are CDP emulation. Not an Android phone." };

async function load(name, ctxOpts, { throttle }) {
  const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await cdp.send("Network.enable"); await cdp.send("Performance.enable");
  if (throttle) { await cdp.send("Network.emulateNetworkConditions", SLOW4G); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); }
  const bytes = []; cdp.on("Network.responseReceived", (e) => bytes.push({ id: e.requestId, url: e.response.url, type: e.type }));
  const done = new Map(); cdp.on("Network.loadingFinished", (e) => done.set(e.requestId, e.encodedDataLength));
  await p.addInitScript(() => {
    window.__lcp = null; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = { t: e.startTime, url: e.url, size: e.size, el: e.element && (e.element.className || e.element.tagName) }; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  });
  await p.goto(BASE, { waitUntil: "load" }); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls }));
  const sum = (f) => Math.round(bytes.filter(f).reduce((a, x) => a + (done.get(x.id) || 0), 0) / 102.4) / 10;
  r.kb = { images: sum((x) => x.type === "Image"), js: sum((x) => x.type === "Script"), css: sum((x) => x.type === "Stylesheet"), font: sum((x) => x.type === "Font"), doc: sum((x) => x.type === "Document") };
  r.imageFiles = bytes.filter((x) => x.type === "Image").map((x) => `${x.url.split("/").pop()} ${(done.get(x.id) / 1024).toFixed(1)}KB`);
  r.scriptFiles = bytes.filter((x) => x.type === "Script").map((x) => `${x.url.split("/").pop()} ${(done.get(x.id) / 1024).toFixed(1)}KB`);
  out[name] = r; await ctx.close();
}

async function frames(name, ctxOpts, desktop) {
  const ctx = await b.newContext(ctxOpts); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await cdp.send("Performance.enable");
  await p.goto(BASE, { waitUntil: "networkidle" }); await p.waitForTimeout(2500); // past the intro
  await p.evaluate(() => { window.__f = []; let last = performance.now(); const tick = (t) => { window.__f.push(t - last); last = t; window.__raf = requestAnimationFrame(tick); }; window.__raf = requestAnimationFrame(tick); });
  const m = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((x) => [x.name, x.value]));
  const a = await m(); const t0 = Date.now();
  if (desktop) {
    for (let i = 0; i < 3; i++) { // cursor sweep across the word, wheel scroll down and back (Lenis path)
      await p.mouse.move(60, 250, { steps: 40 }); await p.mouse.move(1380, 250, { steps: 80 }); // over the dishes: tilt and specks
      await p.mouse.move(1380, 560, { steps: 20 }); await p.mouse.move(60, 560, { steps: 80 }); await p.mouse.move(700, 450, { steps: 40 });
      for (let k = 0; k < 12; k++) { await p.mouse.wheel(0, 90); await p.waitForTimeout(40); }
      await p.waitForTimeout(500);
      for (let k = 0; k < 12; k++) { await p.mouse.wheel(0, -90); await p.waitForTimeout(40); }
      await p.waitForTimeout(500);
    }
  } else {
    for (let i = 0; i < 3; i++) { for (let k = 0; k < 14; k++) { await p.mouse.wheel(0, 70); await p.waitForTimeout(40); } await p.waitForTimeout(300); for (let k = 0; k < 14; k++) { await p.mouse.wheel(0, -70); await p.waitForTimeout(40); } await p.waitForTimeout(300); }
  }
  const dur = (Date.now() - t0) / 1000; const z = await m();
  const f = await p.evaluate(() => { cancelAnimationFrame(window.__raf); return window.__f.slice(2); });
  const sorted = [...f].sort((x, y) => x - y);
  const d = (k) => +((z[k] - a[k]) * 1000).toFixed(0);
  out[name] = { seconds: +dur.toFixed(1), frames: f.length, avgFps: +(f.length / dur).toFixed(1), p50ms: +sorted[Math.floor(f.length * 0.5)].toFixed(1), p95ms: +sorted[Math.floor(f.length * 0.95)].toFixed(1), maxMs: +sorted.at(-1).toFixed(1), over20ms: f.filter((x) => x > 20).length, over33ms: f.filter((x) => x > 33.4).length,
    scriptMs: d("ScriptDuration"), taskMs: d("TaskDuration"), layoutMs: d("LayoutDuration"), recalcStyleMs: d("RecalcStyleDuration"), recalcStyleMsPerFrame: +(d("RecalcStyleDuration") / f.length).toFixed(2), scriptMsPerFrame: +(d("ScriptDuration") / f.length).toFixed(2) };
  await ctx.close();
}

const D = { viewport: { width: 1440, height: 900 } };
const M = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
await load("1440-unthrottled", D, { throttle: false });
await load("390-unthrottled", M, { throttle: false });
await load("390-emulated-slow4g-cpu4x", M, { throttle: true });
await load("1440-emulated-slow4g-cpu4x", D, { throttle: true });
await frames("frames-1440-cursor-sweep-and-wheel-scroll", D, true);
await frames("frames-390-wheel-scroll-touch-ctx", M, false);
await b.close();
writeFileSync("docs/qa/hero-perf.json", JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));

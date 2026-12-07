// Screenshots mid-intro and with a dish active (docs/qa/hero/motion-*.png), plus a junction sheet: the three straight
// cuts under extreme cursor, hover and scroll states, which must stay hidden.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/hero-motion-shots.mjs  (against `next start`)
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const D = { viewport: { width: 1440, height: 900 } };
const M = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const b = await chromium.launch();

for (const [name, opts] of [["1440", D], ["390", M]]) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.01 }); // hold the intro while images load
  await p.goto(BASE, { waitUntil: "networkidle" });
  for (const ms of [450, 900]) {
    await p.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), ms);
    await p.waitForTimeout(200);
    await p.screenshot({ path: `docs/qa/hero/motion-${name}-intro-${ms}ms.png` });
  }
  await p.evaluate(() => document.getAnimations().forEach((a) => a.finish()));
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
  await p.waitForTimeout(600);
  const [x, y] = await p.$eval('.piece[data-id="half-broast"]', (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width * 0.72, r.top + r.height * 0.35]; });
  if (opts.hasTouch) await p.touchscreen.tap(x, y);
  else await p.mouse.move(x, y, { steps: 14 });
  await p.waitForTimeout(opts.hasTouch ? 250 : 80); // desktop: while specks are still alive
  await p.screenshot({ path: `docs/qa/hero/motion-${name}-dish.png` });
  await ctx.close();
}

// Junction sheet. Header hidden so scrolled states can be seen. Crops are in scene design px.
const JUNCTIONS = {
  1440: { "sandwich end / box": [905, 130, 130, 200], "nuggets base / sandwich": [990, 130, 320, 140], "burger bun / dip": [340, 220, 170, 130] },
  390: { "nuggets base": [0, 70, 200, 90], "burger bun / box": [60, 120, 130, 110] },
};
const crops = [];
for (const [name, opts] of [["1440", D], ["390", M]]) {
  const states = name === "390" ? [["rest", null, 0], ["scroll 150", null, 150], ["scroll 300", null, 300]] : [
    ["rest", null, 0], ["cursor top-left", [2, 70], 0], ["cursor top-right", [1438, 70], 0], ["cursor bottom-left", [2, 898], 0], ["cursor bottom-right", [1438, 898], 0],
    ["hover box left", ["half-broast", 0.12, 0.6], 0], ["hover sandwich", ["big-arabian", 0.7, 0.6], 0], ["hover nuggets", ["arabian-nuggets", 0.3, 0.3], 0], ["hover burger", ["monster-chick", 0.2, 0.2], 0],
    ["scroll 150", null, 150], ["scroll 300", null, 300], ["scroll 300 + top-right", [1438, 70], 300],
  ];
  for (const [label, cursor, scroll] of states) {
    const ctx = await b.newContext({ ...opts, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    await p.goto(BASE, { waitUntil: "networkidle" });
    await p.addStyleTag({ content: ".site-header,.order-bar,.hero-heat,.tag{visibility:hidden}" });
    await p.waitForTimeout(1800);
    if (scroll) await p.evaluate((s) => scrollTo(0, s), scroll);
    await p.waitForTimeout(scroll ? 1400 : 0);
    if (cursor) {
      const to = typeof cursor[0] === "number" ? cursor
        : await p.$eval(`.piece[data-id="${cursor[0]}"]`, (e, [, fx, fy]) => { const r = e.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; }, cursor);
      await p.mouse.move(...to, { steps: 6 });
      await p.waitForTimeout(1000);
    }
    const scene = await p.$eval(".hero-scene", (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, s: e.offsetWidth / (innerWidth < 640 ? 358 : 1354) }; });
    for (const [junction, [jx, jy, jw, jh]] of Object.entries(JUNCTIONS[name])) {
      const clip = { x: scene.x + jx * scene.s, y: Math.max(0, scene.y + jy * scene.s - (name === "390" ? scroll * 0.0 : 0)), width: jw * scene.s, height: jh * scene.s };
      const png = await p.screenshot({ clip }).catch(() => null);
      if (png) crops.push({ junction: `${name} ${junction}`, label, w: jw, src: png.toString("base64") });
    }
    await ctx.close();
  }
}
const sheet = await b.newPage({ viewport: { width: 1360, height: 600 } });
const rows = [...new Set(crops.map((c) => c.junction))];
await sheet.setContent(`<body style="margin:0;background:#fff;font:12px sans-serif">${rows.map((r) => `<h3 style="margin:6px">${r}</h3><div style="display:flex;flex-wrap:wrap;gap:4px">${crops.filter((c) => c.junction === r).map((c) => `<figure style="margin:0"><img width="${Math.min(c.w, 220)}" src="data:image/png;base64,${c.src}"><figcaption>${c.label}</figcaption></figure>`).join("")}</div>`).join("")}</body>`);
await sheet.screenshot({ path: "docs/qa/hero/motion-junctions.png", fullPage: true });
console.log("crops", crops.length);
await b.close();

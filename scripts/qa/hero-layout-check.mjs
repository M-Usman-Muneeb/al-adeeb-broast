// Hero v2 layout facts at several viewports, plus screenshots at 1440 and 390 (docs/qa/hero/v2-*.png).
// Reports: is the strip on the first screen, horizontal overflow, share of each letter's box covered by pieces
// (bounding boxes, so it over-counts transparent corners), displayed piece sizes vs native, images fetched.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/hero-layout-check.mjs  (against `next start`)
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const VARIANT = process.env.VARIANT || ""; // A or B: loads ?letters=VARIANT and names screenshots v3-VARIANT-*
const URL_ = VARIANT ? `${BASE}/?letters=${VARIANT}` : BASE;
const PREFIX = VARIANT ? `v3-${VARIANT}` : "v2";
const VIEWS = [
  ["1440", { viewport: { width: 1440, height: 900 } }, true],
  ["390", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, true],
  ["1280x720", { viewport: { width: 1280, height: 720 } }, false],
  ["1920", { viewport: { width: 1920, height: 1080 } }, false],
  ["360x740", { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }, false],
];
const b = await chromium.launch();
for (const [name, opts, shot] of VIEWS) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const imgs = [];
  p.on("response", async (r) => { if (r.request().resourceType() === "image" && r.url().startsWith("http")) { try { imgs.push((await r.body()).length); } catch {} } });
  await p.goto(URL_, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const box = (e) => e.getBoundingClientRect();
    const vis = [...document.querySelectorAll(".piece")].filter((e) => getComputedStyle(e).display !== "none");
    const bar = document.querySelector(".order-bar");
    const fold = innerHeight - (getComputedStyle(bar).display !== "none" ? box(bar).height : 0);
    const letters = [...document.querySelectorAll(".hl")].map((l) => {
      const a = box(l); let hit = 0; const n = 30;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = a.left + ((i + 0.5) / n) * a.width, y = a.top + ((j + 0.5) / n) * a.height;
        if (vis.some((e) => +e.style.zIndex > 2 && x >= box(e).left && x <= box(e).right && y >= box(e).top && y <= box(e).bottom)) hit++;
      }
      return Math.round((hit / (n * n)) * 100) + (hit ? "(" + vis.filter((e) => +e.style.zIndex > 2 && box(e).right > a.left && box(e).left < a.right && box(e).bottom > a.top && box(e).top < a.bottom).map((e) => e.querySelector("img").src.split("/").pop().split(".")[0]).join("+") + ")" : "");
    });
    const sizes = vis.map((e) => {
      const i = e.querySelector("img"), a = box(i);
      return { id: i.src.split("/").pop().split(".")[0], long: Math.round(Math.max(a.width, a.height)), over: a.width > i.naturalWidth + 0.5 };
    });
    const strip = box(document.querySelector(".hero-strip"));
    const tags = [...document.querySelectorAll(".tag")].filter((e) => getComputedStyle(e).display !== "none").map((e) => e.textContent);
    return {
      stripBottom: Math.round(strip.bottom), fold: Math.round(fold), xOverflow: document.documentElement.scrollWidth - innerWidth,
      coveredPct: "BROAST".split("").map((c, i) => `${c}:${letters[i]}`).join(" "),
      tags, variant: document.querySelector("[data-hero]").dataset.letters, pieces: sizes.length, upscaled: sizes.filter((s) => s.over).map((s) => s.id),
      sizes: sizes.map((s) => `${s.id} ${s.long}`).join(", "),
    };
  });
  r.imageKB = Math.round(imgs.reduce((a, n) => a + n, 0) / 1024);
  r.imageRequests = imgs.length;
  console.log(name, JSON.stringify(r));
  if (shot) await p.screenshot({ path: `docs/qa/hero/${PREFIX}-${name}.png` });
  await ctx.close();
}
await b.close();

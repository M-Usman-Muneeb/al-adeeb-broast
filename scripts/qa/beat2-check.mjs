// Beat 2 behaviour and fit: hand-off from the hero, pin, labels, tilt, restore, touch sticky, reduced motion, and the
// settled layout at five sizes (nothing off screen, no overlapping labels, nothing above native size).
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/beat2-check.mjs  (against `next start`)
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const b = await chromium.launch();
let failed = 0;
const check = (label, ok, extra = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${label}${extra ? "  " + extra : ""}`); if (!ok) failed++; };
const D = { viewport: { width: 1440, height: 900 } };
const M = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

async function open(opts) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  if (opts.reducedMotion !== "reduce") await p.waitForSelector("[data-exploded][data-ready]");
  await p.waitForTimeout(1800);
  return { ctx, p };
}
const to = async (p, y) => { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(1400); };
const rect = (p, s) => p.$eval(s, (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, v: getComputedStyle(e).visibility }; });
const state = (p) => p.evaluate(() => ({
  open: document.querySelector("[data-exploded]").hasAttribute("data-open"),
  parts: [...document.querySelectorAll(".x-part")].filter((e) => getComputedStyle(e).visibility !== "hidden").length,
  // wiped in = nothing clipped away (the shown state is inset(-12px))
  labels: [...document.querySelectorAll(".x-label[data-at]")].filter((e) => getComputedStyle(e).clipPath === "inset(-12px)").length,
  end: getComputedStyle(document.querySelector(".x-end")).clipPath === "inset(-12px)" ? "visible" : "hidden",
  tilted: [...document.querySelectorAll(".x-face")].filter((e) => e.style.transform).map((e) => e.style.transform),
  stageTop: Math.round(document.querySelector(".x-stage").getBoundingClientRect().top),
  spacer: !!document.querySelector(".pin-spacer"),
}));

for (const [name, opts] of [["desktop", D], ["touch", M]]) {
  const { ctx, p } = await open(opts);
  const hero0 = await rect(p, '.piece[data-id="half-broast"] .face'), tag0 = await rect(p, '.tag[data-for="half-broast"]');
  check(`${name}: at the top only the hero box shows`, hero0.v === "visible" && (await rect(p, ".x-box")).v === "hidden");
  await p.evaluate(() => scrollTo(0, 2));
  await p.waitForTimeout(500);
  const box = await rect(p, ".x-box"), tag = await rect(p, ".x-boxtag");
  const gap = (a, c) => Math.max(Math.abs(a.x - c.x), Math.abs(a.y - 2 - c.y), Math.abs(a.w - c.w));
  check(`${name}: first scroll pixel swaps boxes in place`, box.v === "visible" && (await rect(p, '.piece[data-id="half-broast"]')).v === "hidden" && gap(hero0, box) < 2 && gap(tag0, tag) < 2, `box off by ${gap(hero0, box).toFixed(2)}px, tag ${gap(tag0, tag).toFixed(2)}px`);

  if (name === "desktop") {
    // The cursor moving mid-lift must not separate the box from the sandwich it covers (its straight cut).
    const apart = () => p.evaluate(() => { const a = document.querySelector('.piece[data-id="big-arabian"]').getBoundingClientRect(), c = document.querySelector(".x-box").getBoundingClientRect(); return [a.left - c.left, a.top - c.top]; });
    await p.mouse.move(720, 450);
    await to(p, 54);
    const base = await apart();
    let worst = 0;
    for (const at of [[2, 70], [1438, 70], [700, 300]]) {
      await p.mouse.move(...at, { steps: 6 });
      await p.waitForTimeout(900);
      const r = await apart();
      worst = Math.max(worst, Math.abs(r[0] - base[0]), Math.abs(r[1] - base[1]));
    }
    check("desktop: cursor moving mid-lift keeps box and sandwich together", worst < 1, `worst ${worst.toFixed(2)}px`);
  }
  const { top, len } = await p.evaluate((touch) => {
    const x = document.querySelector("[data-exploded]");
    return { top: x.getBoundingClientRect().top + scrollY, len: touch ? x.offsetHeight - innerHeight : innerHeight * 2.2 };
  }, name === "touch");
  await to(p, top);
  let s = await state(p);
  const t = await p.$eval(".x-box", (e) => [e.style.translate, e.style.scale]);
  check(`${name}: box arrives as the pin starts; closed, no parts, no labels`, !s.open && s.parts === 0 && s.labels === 0 && s.end === "hidden" && parseFloat(t[0]) === 0 && +t[1] === 1, `translate ${t[0]} scale ${t[1]}`);
  await to(p, top + len * 0.35);
  s = await state(p);
  check(`${name}: opening at 35%`, s.open && s.parts >= 3 && s.stageTop === 0, `${s.parts} parts, stage top ${s.stageTop}`);
  if (name === "desktop") {
    await p.mouse.move(200, 200, { steps: 6 });
    await p.waitForTimeout(300);
    check("desktop: no tilt before the parts settle", (await state(p)).tilted.length === 0);
  }
  await to(p, top + len);
  s = await state(p);
  check(`${name}: at 100% all parts, labels and the ending`, s.parts === 5 && s.labels === 5 && s.end === "visible" && s.stageTop === 0, `${s.parts} parts ${s.labels} labels`);
  if (name === "desktop") {
    check("desktop: pinned by ScrollTrigger", s.spacer);
    await p.mouse.move(1200, 200, { steps: 10 });
    await p.waitForTimeout(400);
    const deg = (await state(p)).tilted.map((v) => Math.hypot(...[...v.matchAll(/rotate[XY]\((-?[\d.]+)deg/g)].map((m) => +m[1])));
    check("desktop: settled box and parts tilt toward the cursor, within 6 degrees", deg.length === 6 && Math.max(...deg) <= 6.01, deg.map((d) => d.toFixed(1)).join(" "));
    // since prompt 08 both go to the menu and preset their branch
    const links = await p.$$eval(".x-order a", (a) => a.map((e) => `${e.textContent.trim()} ${e.getAttribute("href")}`));
    check("desktop: both branch Order links go to the menu", links.length === 2 && links[0] === "Order Hussainabad #menu" && links[1] === "Order DHA #menu", links.join(" | "));
  } else {
    check("touch: sticky stage, no pin spacer, no tilt", !s.spacer && s.tilted.length === 0);
  }
  if (name === "desktop") {
    await to(p, top + len * 0.35);
    await p.focus(".x-order a");
    await p.waitForTimeout(400);
    check("desktop: keyboard focus reveals the ending early", (await state(p)).end === "visible");
    await p.evaluate(() => document.activeElement.blur());
  }
  await to(p, 0);
  const back = await p.evaluate(() => [...document.querySelectorAll(".hero .piece, .hero .tag")].filter((e) => e.style.opacity || e.style.visibility || e.style.transform).length);
  check(`${name}: back at the top the hero is whole again`, back === 0 && (await rect(p, ".x-box")).v === "hidden", `${back} still altered`);
  await ctx.close();
}

for (const [name, opts] of [["1440x900", D], ["1280x720", { viewport: { width: 1280, height: 720 } }], ["1920x1080", { viewport: { width: 1920, height: 1080 } }], ["390x844", M], ["360x740", { ...M, viewport: { width: 360, height: 740 } }]]) {
  const { ctx, p } = await open({ ...opts, reducedMotion: "reduce" });
  await p.evaluate(() => scrollTo(0, document.querySelector("[data-exploded]").getBoundingClientRect().top + scrollY));
  await p.waitForTimeout(900);
  const r = await p.evaluate(() => {
    const vis = (e) => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0;
    const header = document.querySelector(".site-header").getBoundingClientRect().bottom;
    const bar = document.querySelector(".order-bar");
    // the bottom bar / tray covers the screen only where it is actually shown (the desktop tray waits off-screen)
    const shown = getComputedStyle(bar).display !== "none" && getComputedStyle(bar).visibility !== "hidden";
    const fold = shown ? Math.min(innerHeight, bar.getBoundingClientRect().top) : innerHeight;
    const all = [...document.querySelectorAll(".x-title, .x-label, .x-item, .x-pick, .x-order")].filter(vis);
    const off = all.filter((e) => { const r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < header - 0.5 || r.bottom > fold + 0.5; }).map((e) => e.className + " " + (e.dataset.key || ""));
    const text = [...document.querySelectorAll(".x-title, .x-label, .x-pick, .x-order")].filter(vis);
    const clash = [];
    text.forEach((a, i) => text.slice(i + 1).forEach((c) => { const x = a.getBoundingClientRect(), y = c.getBoundingClientRect(); if (x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom) clash.push(`${a.dataset.key || a.className} x ${c.dataset.key || c.className}`); }));
    const up = [...document.querySelectorAll(".x-item img")].filter((i) => i.getBoundingClientRect().width > i.naturalWidth + 0.5).map((i) => i.src.split("/").pop());
    // no leader line crosses the box, except the chicken's, which points into it
    const box = document.querySelector(".x-box").getBoundingClientRect();
    const svg = [...document.querySelectorAll(".x-lines")].find(vis), s = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    const crossing = [...svg.querySelectorAll("line")].filter((l) => l.dataset.line !== "0.64").filter((l) => {
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, x = s.left + ((l.x1.baseVal.value + (l.x2.baseVal.value - l.x1.baseVal.value) * t) / vb.width) * s.width, y = s.top + ((l.y1.baseVal.value + (l.y2.baseVal.value - l.y1.baseVal.value) * t) / vb.height) * s.height;
        if (x > box.left && x < box.right && y > box.top && y < box.bottom) return true;
      }
      return false;
    }).length;
    return { crossing, off, clash, up, animations: document.getAnimations().length, live: document.querySelector("[data-exploded]").hasAttribute("data-live"), over: document.documentElement.scrollWidth - innerWidth };
  });
  check(`${name} static layout (reduced motion): on screen, no overlaps, nothing upscaled`, !r.crossing && !r.off.length && !r.clash.length && !r.up.length && !r.over && !r.live && !r.animations, JSON.stringify(r));
  await ctx.close();
}
await b.close();
console.log(failed ? `${failed} FAILED` : "all passed");
process.exit(failed ? 1 : 0);

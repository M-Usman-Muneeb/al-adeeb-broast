// Phase 8 quality checks against the QA server (npm run build:qa && npm run start:qa; default http://localhost:3100).
// 1 phone stages: picture box = selected picture, nothing above it moves, no unexpected shift (real taps, 390 touch)
// 2 axe (WCAG 2.2 A/AA) at 1440 and 390: full page, tray with items, cart drawer, checkout panel
// 3 keyboard: skip link first and into the menu, every Tab stop visible and on screen, Esc closes panels, focus returns
// 4 reduced motion: no running animations, no Lenis, no pin after a full scroll and a stage switch
// 5 production: no console errors, no third-party requests, no "TODO" in the build output (framework comments listed)
// Writes docs/qa/phase8/check.json; exits 1 on any failure.
import { AxeBuilder } from "@axe-core/playwright";
import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { launch } from "./browser.mjs";

const BASE = process.argv[2] || "http://localhost:3100";
const OUT = "docs/qa/phase8";
mkdirSync(OUT, { recursive: true });
const report = { base: BASE, at: new Date().toISOString(), checks: [], axe: {}, keyboard: [], requests: [], todo: {} };
let failed = 0;
const ok = (pass, msg, extra) => { report.checks.push({ pass, msg, ...(extra ? { extra } : {}) }); if (!pass) failed++; console.log(`${pass ? "PASS" : "FAIL"} ${msg}`); };
const wait = (p, ms) => p.waitForTimeout(ms);
const SIZES = {
  1440: { viewport: { width: 1440, height: 900 } },
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const CART = [{ id: "half-broast", qty: 1 }, { id: "plain-fries", qty: 2 }];
const seed = (ctx) => ctx.addInitScript((lines) => {
  if (sessionStorage.getItem("seeded")) return;
  sessionStorage.setItem("seeded", "1");
  localStorage.setItem("al-adeeb:branch", "hussainabad");
  localStorage.setItem("al-adeeb:cart:hussainabad", JSON.stringify(lines));
}, CART);
/** Scroll the whole page in steps so lazy pictures and reveals run, then back to the top. */
async function scrollThrough(p) {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await p.mouse.wheel(0, 500); await wait(p, 60); }
  await wait(p, 600);
}

const b = await launch();

// ---- 1. phone stages ----
{
  const ctx = await b.newContext(SIZES[390]);
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.evaluate(() => {
    window.__shifts = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shifts.push({ v: e.value, input: e.hadRecentInput, t: e.startTime }); }).observe({ type: "layout-shift", buffered: false });
  });
  const cats = await p.$$eval(".menu .cat", (els) => els.map((e) => e.id));
  const bad = [];
  let taps = 0;
  for (const cat of cats) {
    await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: "start" }), cat);
    await wait(p, 400);
    const tabs = p.locator(`#${cat} [role=tab]`);
    const n = Math.max(await tabs.count(), 1);
    const where = () => p.evaluate((id) => {
      const c = document.getElementById(id), y = scrollY;
      const top = (s) => { const e = c.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top + y) : null; };
      const box = c.querySelector(".stage-pic"), pic = box.querySelector("img, .stage-type");
      const img = box.querySelector("img");
      return { rail: top(".rail"), buy: top(".stage-buy"), pic: top(".stage-pic"), box: box.getBoundingClientRect().height, shown: pic.getBoundingClientRect().height,
        loaded: img ? img.complete && img.naturalWidth > 0 : true, item: img?.dataset.fly ?? pic.textContent };
    }, cat);
    const first = await where();
    for (let k = 0; k < n; k++) {
      if (await tabs.count()) {
        const t0 = await p.evaluate(() => performance.now());
        await tabs.nth(k).tap();
        await p.waitForFunction((id) => { const i = document.querySelector(`#${id} .stage-pic img`); return !i || (i.complete && i.naturalWidth > 0); }, cat, { timeout: 5000 }).catch(() => {});
        await wait(p, 1000); // a late shift (picture arriving) would land in here
        const late = await p.evaluate((t0) => window.__shifts.filter((s) => s.t > t0 && !s.input), t0);
        if (late.length) bad.push(`${cat}#${k}: unexpected layout shift ${late.map((s) => s.v.toFixed(4)).join(",")}`);
        taps++;
      }
      const w = await where();
      if (Math.abs(w.box - w.shown) > 1) bad.push(`${cat} ${w.item}: box ${w.box.toFixed(0)}px, picture ${w.shown.toFixed(0)}px`);
      for (const key of ["rail", "buy", "pic"]) if (w[key] !== null && Math.abs(w[key] - first[key]) > 1) bad.push(`${cat} ${w.item}: ${key} moved ${first[key]} -> ${w[key]}`);
    }
  }
  ok(bad.length === 0, `390: ${taps} real taps across ${cats.length} stages; each picture box is its picture, rail/name/price/Add/picture top never move, no unexpected shift`, bad);
  // the Drinks case that prompted the fix
  await p.evaluate(() => document.getElementById("menu-drinks").scrollIntoView({ block: "start" }));
  const drinks = p.locator("#menu-drinks [role=tab]");
  const heights = [];
  for (let k = 0; k < await drinks.count(); k++) { await drinks.nth(k).tap(); await wait(p, 300); heights.push(await p.$eval("#menu-drinks .stage-pic", (e) => Math.round(e.getBoundingClientRect().height))); }
  ok(new Set(heights).size > 1, `390: Drinks box follows the selected bottle (${heights.join(", ")} px)`);
  await ctx.close();
}

// ---- 2. axe ----
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
async function axe(p, name, include) {
  let builder = new AxeBuilder({ page: p }).withTags(TAGS);
  if (include) builder = builder.include(include);
  const r = await builder.analyze();
  const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  report.axe[name] = {
    violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, targets: v.nodes.slice(0, 5).map((n) => n.target.join(" ")) })),
    incomplete: r.incomplete.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
  };
  ok(serious.length === 0, `axe ${name}: ${serious.length} serious/critical (${r.violations.length} total, ${r.incomplete.length} needs-review)`, serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`));
}
for (const size of [1440, 390]) {
  // reduced motion: the static layout, so mid-tween opacity never skews contrast
  const ctx = await b.newContext({ ...SIZES[size], reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await scrollThrough(p);
  await axe(p, `${size} full page`);
  await seed(ctx);
  await p.reload({ waitUntil: "networkidle" });
  await p.evaluate(() => document.getElementById("menu").scrollIntoView());
  await wait(p, 600);
  await axe(p, `${size} tray with items`);
  await p.locator(".tray-stack").click();
  await p.waitForSelector("dialog.drawer[open]");
  await wait(p, 400);
  await axe(p, `${size} cart drawer`, "dialog.drawer");
  await p.locator("dialog.drawer .drawer-go").click();
  await wait(p, 400);
  await axe(p, `${size} checkout panel`, "dialog.drawer");
  await ctx.close();
}
{ // one pass with motion on, after everything has revealed
  const ctx = await b.newContext(SIZES[1440]);
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await scrollThrough(p);
  await axe(p, "1440 full page, motion on, scrolled to the end");
  await ctx.close();
}

// ---- 3. keyboard ----
for (const size of [1440, 390]) {
  const ctx = await b.newContext({ ...SIZES[size], hasTouch: false, isMobile: false });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await wait(p, 1500); // hero intro
  await p.keyboard.press("Tab");
  const skip = await p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { cls: a.className, text: a.textContent, visible: r.top >= 0 && r.bottom <= innerHeight && r.width > 0 }; });
  ok(skip.cls === "skip-link" && skip.visible, `${size}: first Tab is the visible skip link ("${skip.text}")`);
  await p.keyboard.press("Enter");
  await wait(p, 1800);
  const landed = await p.evaluate(() => ({ focus: document.activeElement.id || document.activeElement.className, top: Math.round(document.getElementById("menu").getBoundingClientRect().top), header: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) }));
  ok(landed.focus === "menu" && Math.abs(landed.top - landed.header) <= 2, `${size}: skip link scrolls to the menu (top ${landed.top}px, header ${landed.header}px) and moves focus into it (${landed.focus})`);
  // full Tab walk from the top
  await p.goto(BASE, { waitUntil: "networkidle" });
  await wait(p, 1500);
  const stops = [];
  for (let i = 0; i < 120; i++) {
    await p.keyboard.press("Tab");
    await wait(p, 180);
    const s = await p.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return null;
      const r = a.getBoundingClientRect(), cs = getComputedStyle(a);
      const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== "none");
      const tray = a.closest(".tray");
      return {
        el: `${a.tagName.toLowerCase()}${a.className ? "." + String(a.className).split(" ")[0] : ""} ${(a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 40)}`,
        onScreen: r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 0,
        ring, hiddenTray: !!tray && !tray.hasAttribute("data-show") && innerWidth >= 1024,
      };
    });
    if (!s) break;
    if (stops.length && stops[0].el === s.el && i > 5) break; // wrapped around
    stops.push(s);
  }
  report.keyboard.push({ size, stops });
  const badStops = stops.filter((s) => !s.onScreen || !s.ring || s.hiddenTray);
  ok(stops.length > 20 && badStops.length === 0, `${size}: ${stops.length} Tab stops, each on screen with a visible focus ring, none in a hidden tray`, badStops.map((s) => `${s.el} onScreen=${s.onScreen} ring=${s.ring} hiddenTray=${s.hiddenTray}`));
  await ctx.close();
}
{ // Esc closes the cart and the checkout panel; focus goes back
  const ctx = await b.newContext(SIZES[1440]);
  await seed(ctx);
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.evaluate(() => document.getElementById("menu").scrollIntoView());
  await wait(p, 800);
  for (const [btn, name] of [[".tray-stack", "cart"], [".tray-go", "checkout panel"]]) {
    await p.focus(btn);
    await p.keyboard.press("Enter");
    await p.waitForSelector("dialog.drawer[open]");
    await wait(p, 300);
    await p.keyboard.press("Escape");
    await wait(p, 400);
    const r = await p.evaluate((sel) => ({ open: !!document.querySelector("dialog[open]"), back: document.activeElement === document.querySelector(sel) }), btn);
    ok(!r.open && r.back, `Esc closes the ${name} and focus returns to its button`);
  }
  await ctx.close();
}

// ---- 4. reduced motion ----
{
  const ctx = await b.newContext({ ...SIZES[1440], reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await scrollThrough(p);
  await p.evaluate(() => document.getElementById("menu-burgers").scrollIntoView());
  await p.locator("#menu-burgers [role=tab]").nth(1).click();
  await wait(p, 300);
  const r = await p.evaluate(() => ({
    running: document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName || a.constructor.name),
    lenis: document.documentElement.classList.contains("lenis"),
    pins: Array.from(document.querySelectorAll(".pin-spacer")).length,
  }));
  ok(r.running.length === 0 && !r.lenis && r.pins === 0, `reduced motion: running animations ${r.running.length}, Lenis ${r.lenis}, pins ${r.pins}`, r.running);
  await ctx.close();
}

// ---- 5. production: console, requests, TODO ----
for (const size of [1440, 390]) {
  const ctx = await b.newContext(SIZES[size]);
  await seed(ctx);
  const p = await ctx.newPage();
  const errors = [], hosts = new Set();
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("request", (r) => { const u = new URL(r.url()); if (u.protocol.startsWith("http")) hosts.add(u.host); });
  await p.goto(BASE, { waitUntil: "networkidle" });
  await wait(p, 1500);
  ok(errors.length === 0, `${size}: no console errors on load`, errors);
  await scrollThrough(p);
  await p.evaluate(() => document.getElementById("menu").scrollIntoView());
  await wait(p, 600);
  await p.locator(".tray-stack").click();
  await p.waitForSelector("dialog.drawer[open]");
  await p.locator("dialog.drawer .drawer-go").click();
  await wait(p, 500);
  const third = [...hosts].filter((h) => h !== new URL(BASE).host);
  report.requests.push({ size, hosts: [...hosts] });
  ok(third.length === 0, `${size}: requests only to ${new URL(BASE).host} through load, full scroll, cart and checkout`, third);
  ok(errors.length === 0, `${size}: no console errors after scroll, cart and checkout`, errors);
  await ctx.close();
}
await b.close();

const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const q = join(d, f); if (statSync(q).isDirectory()) { if (f !== "cache") walk(q); } else files.push(q); } };
walk(".next-qa");
const hits = files.filter((f) => !f.endsWith(".map") && readFileSync(f).includes("TODO"));
const framework = (f) => readFileSync(f, "utf8").match(/TODO[^\n]{0,40}/g).every((m) => /^TODO(\([a-z]+\))?[: ]/.test(m) && !m.startsWith("TODO(owner)"));
const served = hits.filter((f) => f.startsWith(".next-qa/static") || /\.(html|rsc|body|meta)$/.test(f));
report.todo = { served, framework: hits.filter(framework), ours: hits.filter((f) => !framework(f)) };
ok(served.length === 0, `"TODO" in nothing the browser receives (static chunks, prerendered HTML/RSC): ${served.length}`, served);
ok(report.todo.ours.length === 0, `"TODO" in server output only as Next/Turbopack's own code comments (${report.todo.framework.length} framework files)`, report.todo.ours);

writeFileSync(`${OUT}/check.json`, JSON.stringify(report, null, 2));
console.log(`\n${failed ? `${failed} FAILED` : "all passed"}; ${OUT}/check.json`);
process.exit(failed ? 1 : 0);

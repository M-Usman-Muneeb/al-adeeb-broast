// Behaviour of beat 1 motion: depth order, dish and letter hover, specks, nothing idle, touch and reduced-motion fallbacks.
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/hero-motion-check.mjs  (against `next start`)
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const b = await chromium.launch();
let failed = 0;
const check = (label, ok, extra = "") => { console.log(`${ok ? "ok  " : "FAIL"} ${label}${extra ? "  " + extra : ""}`); if (!ok) failed++; };

async function open(opts) {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const errors = [], images = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("request", (r) => r.url().includes("/hero/") && images.push(r.url().split("/").pop()));
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(2200); // intro done, engine loaded
  return { ctx, p, errors, images };
}
const state = (p) => p.evaluate(() => {
  const t = (s) => document.querySelector(s).style.translate;
  return {
    word: t(".hero-word"), large: t('.piece[data-id="monster-chick"]'), small: t('.piece[data-id="pepsi"]'), tag: t('.tag[data-for="monster-chick"]'),
    on: [...document.querySelectorAll("[data-on]")].map((e) => e.dataset.id || (e.dataset.for ? "tag:" + e.dataset.for : "letter")),
    tilted: [...document.querySelectorAll(".face")].filter((e) => e.style.transform).map((e) => e.closest(".piece").dataset.id),
    live: document.querySelector(".hero-heat").dataset.live,
    anims: document.getAnimations().filter((a) => a.playState === "running").length,
  };
});
const xy = (s) => (s || "0px 0px").split(" ").map(parseFloat);
const at = (p, sel, fx, fy) => p.$eval(sel, (e, [fx, fy]) => { const r = e.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; }, [fx, fy]);

{ // desktop
  const { ctx, p, errors, images } = await open({ viewport: { width: 1440, height: 900 } });
  check("each hero image requested once", new Set(images).size === images.length, images.join(" "));
  await p.mouse.move(20, 120, { steps: 15 });
  const during = await state(p);
  await p.waitForTimeout(900);
  let s = await state(p);
  const [w, l, sm] = [xy(s.word), xy(s.large), xy(s.small)];
  check("small moves most, dishes less, word least", Math.abs(sm[0]) > Math.abs(l[0]) && Math.abs(l[0]) > Math.abs(w[0]), `small ${s.small} / dish ${s.large} / word ${s.word}`);
  check("word moves opposite to the pieces", Math.sign(w[0]) === -Math.sign(l[0]));
  check("price tag travels with its dish", s.tag === s.large);
  check("specks spawn on movement, capped at 60", +during.live > 0 && +during.live <= 60, `live ${during.live}`);
  check("specks gone 0.9s after the cursor stops", s.live === "0");
  await p.waitForTimeout(300);
  const s2 = await state(p);
  check("nothing moves while the cursor rests", s2.word === s.word && s2.large === s.large && s2.anims === 0, `running animations ${s2.anims}`);

  await p.mouse.move(...(await at(p, '.piece[data-id="half-broast"]', 0.7, 0.4)), { steps: 12 });
  await p.waitForTimeout(500);
  s = await state(p);
  check("dish hover: only that dish and its tag", s.on.join() === "half-broast,tag:half-broast" && s.tilted.join() === "half-broast", s.on.join());
  const tilt = await p.$eval('.piece[data-id="half-broast"]', (e) => [e.querySelector(".face").style.transform, e.querySelector(".shade").style.translate, getComputedStyle(document.querySelector('.tag[data-for="half-broast"]')).scale]);
  const deg = [...tilt[0].matchAll(/rotate[XY]\((-?[\d.]+)deg/g)].map((m) => +m[1]);
  check("tilt within 6 degrees, toward the cursor; shadow away; tag popped", Math.hypot(...deg) <= 6.01 && deg[0] > 0 && parseFloat(tilt[1]) < 0 && tilt[2] === "1.14", tilt.join(" | "));

  await p.mouse.move(...(await at(p, ".hl:nth-of-type(2) .hl-hit", 0.12, 0.85)), { steps: 12 });
  await p.waitForTimeout(400);
  s = await state(p);
  const lift = await p.$eval(".hl[data-on] .hl-lift", (e) => getComputedStyle(e).transform).catch(() => "none");
  check("letter hover lifts 10px, no dish active", s.on.join() === "letter" && s.tilted.length === 0 && lift.endsWith(", -10)"), `${s.on.join()} ${lift}`);

  await p.mouse.wheel(0, 300);
  await p.waitForTimeout(1500);
  const rises = await p.$$eval(".piece", (els) => els.filter((e) => e.offsetWidth && e.dataset.id !== "half-broast").map((e) => [e.dataset.id, parseFloat(e.style.translate.split(" ")[1])])); // the box lifts off into beat 2 instead
  check("pieces drift up at different rates on scroll", rises.every(([, y]) => y < 0) && new Set(rises.map(([, y]) => Math.round(y))).size >= 5, rises.map(([i, y]) => `${i} ${y}`).join(", "));
  check("no page errors", errors.length === 0, errors.join(" / "));
  await ctx.close();
}
{ // touch
  const { ctx, p, errors, images } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  check("phones: each image once, desktop-only dishes not fetched", new Set(images).size === images.length && !images.some((i) => /big-arabian|add-meal/.test(i)), images.join(" "));
  await p.touchscreen.tap(...(await at(p, '.piece[data-id="half-broast"]', 0.4, 0.4)));
  await p.waitForTimeout(250);
  let s = await state(p);
  check("tap on a dish pops only its tag; no tilt, no specks, no drift", s.on.join() === "tag:half-broast" && s.tilted.length === 0 && !s.live && xy(s.large).every((v) => v === 0), `${s.on.join()} translate ${s.large}`);
  await p.waitForTimeout(1000);
  check("tag settles after the tap", (await state(p)).on.length === 0);
  await p.evaluate(() => scrollTo(0, 250));
  await p.waitForTimeout(1500);
  s = await state(p);
  check("scroll drift on touch", xy(s.large)[1] < 0 && xy(s.small)[1] < xy(s.large)[1] && xy(s.large)[0] === 0, `dish ${s.large} pepsi ${s.small}`);
  check("no page errors (touch)", errors.length === 0, errors.join(" / "));
  await ctx.close();
}
{ // reduced motion
  const { ctx, p, errors } = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await p.mouse.move(...(await at(p, '.piece[data-id="half-broast"]', 0.5, 0.4)), { steps: 12 });
  await p.waitForTimeout(400);
  let s = await state(p);
  const filter = await p.$eval('.piece[data-id="half-broast"] .face', (e) => getComputedStyle(e).filter);
  check("reduced motion: dish hover draws an outline, nothing moves", filter.includes("drop-shadow") && s.tilted.length === 0 && !s.large && !s.live && s.anims === 0, s.on.join());
  await p.screenshot({ path: "docs/qa/hero/motion-1440-reduced-hover.png" });
  await p.mouse.move(...(await at(p, ".hl:nth-of-type(2) .hl-hit", 0.12, 0.85)), { steps: 12 });
  await p.waitForTimeout(300);
  const outline = await p.$eval(".hl[data-on] .hl-lift", (e) => [getComputedStyle(e).filter.includes("drop-shadow"), getComputedStyle(e).transform]).catch(() => [false, ""]);
  check("reduced motion: letter hover draws an outline, no lift", outline[0] && outline[1] === "none", outline.join(" "));
  await p.screenshot({ path: "docs/qa/hero/motion-1440-reduced-letter.png", clip: { x: 0, y: 360, width: 720, height: 440 } });
  await p.mouse.wheel(0, 300);
  await p.waitForTimeout(600);
  s = await state(p);
  check("reduced motion: no drift on scroll", !s.large && !s.word);
  check("no page errors (reduced)", errors.length === 0, errors.join(" / "));
  await ctx.close();
}
await b.close();
console.log(failed ? `${failed} FAILED` : "all passed");
process.exit(failed ? 1 : 0);

// Beats 3 to 5 behaviour and facts, in headless desktop Chromium (phone sizes are emulated, not a real phone).
// Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/phase7-check.mjs  (against `next start`)
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const BASE = process.env.BASE || "http://localhost:3100";
const menu = JSON.parse(readFileSync("data/menu.json", "utf8"));
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
let failed = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(ok ? "ok  " : "FAIL", name, extra); };
// Words that must never reach the browser: owner notes, conflicts, hidden ratings, hours, the disputed address.
const BANNED = [/TODO/i, /CONFLICT/i, /6\.7K/i, /rating/i, /R-1100/i, /Madni/i, /\b\d{1,2}(:\d\d)?\s?(am|pm)\b/i, /tagline/i];

const b = await chromium.launch();
const open = async (opts, errors) => {
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const menuImages = new Map();
  p.on("response", async (r) => { if (r.url().includes("/images/menu/")) { try { menuImages.set(r.url().split("/").pop(), (await r.body()).length); } catch {} } });
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  return { ctx, p, menuImages };
};
const to = async (p, selector, offset = 0) => {
  await p.evaluate(([s, o]) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY - o), [selector, offset]);
  await p.waitForTimeout(900);
};
const walk = async (p) => {
  const h = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= h; y += 300) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
  await p.waitForTimeout(900);
};
const bannedIn = async (p) => {
  const text = await p.evaluate(() => [document.body.innerText, document.title, ...[...document.querySelectorAll("*")].flatMap((e) => [...e.attributes].filter((a) => !["class", "style", "d"].includes(a.name)).map((a) => a.value))].join("\n"));
  const raw = await (await fetch(BASE)).text();
  return BANNED.filter((r) => r.test(text) || r.test(raw)).map(String);
};

// ---- facts ----
{
  const errors = [];
  const { ctx, p } = await open(DESK, errors);
  const rows = await p.$$eval(".menu-row", (els) => els.map((e) => ({ name: e.querySelector(".menu-name").firstChild.textContent, price: e.querySelector(".menu-price").textContent, tag: e.querySelector(".menu-tag")?.textContent ?? null, line: e.querySelector(".menu-line")?.textContent ?? null })));
  const expect = menu.items.map((i) => ({ name: i.name, price: `Rs. ${i.priceRs.toLocaleString("en-US")}`, tag: i.branches.length === 1 && i.branches[0] === "dha" ? "DHA only" : null }));
  check(`all ${menu.items.length} items, names, prices and DHA only tags match data/menu.json`, JSON.stringify(rows.map(({ name, price, tag }) => ({ name, price, tag }))) === JSON.stringify(expect), `${rows.length} rows, ${rows.filter((r) => r.tag).length} tagged`);
  check("no description for Monster Chick, Big Arabian, Crispy Chick", rows.filter((r) => ["Monster Chick", "Big Arabian", "Crispy Chick"].includes(r.name)).every((r) => r.line === null));
  const includes = menu.items.filter((i) => i.category === "Broast").every((i) => rows.find((r) => r.name === i.name).line === i.includes.join(", "));
  check("broast rows show their includes", includes);
  const headline = (await p.$eval(".final-line", (e) => e.textContent)).replace(/\s+/g, " ").trim();
  check("final headline", headline === "Hungry? Order abhi.", headline);
  check("no TODO, conflict, rating, hours or disputed address in text, attributes or HTML", !(await bannedIn(p)).length, (await bannedIn(p)).join(" "));
  const links = await p.$$eval(".branch-order, .final-order a, .site-footer a", (a) => a.map((x) => x.href));
  check("branch, final and footer links present", links.length === 6 && links.every((h) => h.startsWith("https://")), String(links.length));
  check("no console errors", !errors.length, errors.join(" | "));
  await ctx.close();
}

// ---- what the browser downloads: no owner notes, conflicts, ratings or the disputed address in any script ----
{
  const ctx = await b.newContext(DESK);
  const p = await ctx.newPage();
  const scripts = [];
  p.on("response", (r) => { if (r.request().resourceType() === "script") scripts.push(r.text().then((t) => [r.url().split("/").pop(), t])); });
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  await walk(p); // pulls in anything loaded lazily
  const bodies = await Promise.all(scripts);
  // the literal withheld values from data/brand.json (a loose /CONFLICT/ also matches Next's own constants)
  const brand = JSON.parse(readFileSync("data/brand.json", "utf8"));
  const withheld = ["TODO(owner)", "Madni", ...brand.branches.flatMap((x) => [x.addressStatus.startsWith("CONFLICT") ? x.addressStatus.slice(0, 20) : null, x.id === "hussainabad" ? "R-1100" : null, ...Object.values(x.ratings)]).filter(Boolean)];
  const hit = bodies.flatMap(([n, t]) => withheld.filter((w) => t.includes(w)).map((w) => `${n}: ${w}`));
  check("no owner notes, conflicts, ratings or disputed address in downloaded JavaScript", bodies.length > 3 && !hit.length, `${bodies.length} scripts ${hit.join(" ")}`);
  await ctx.close();
}

// ---- desktop: pinned column, hover preview, anchors, reveals, magnet, images ----
{
  const errors = [];
  const { ctx, p, menuImages } = await open(DESK, errors);
  for (const [label, id] of [["Menu", "menu"], ["Branches", "branches"]]) {
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(900);
    await p.click(`.site-nav a:text-is("${label}")`);
    await p.waitForTimeout(2600);
    const gap = await p.evaluate((s) => document.getElementById(s).getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom, id);
    check(`header link ${label} lands just under the header`, Math.abs(gap) <= 4, `gap ${gap.toFixed(1)}px`);
  }
  const seen = [];
  for (const id of ["menu-broast", "menu-burgers", "menu-drinks", "menu-extras"]) {
    await to(p, `#${id}`, 300);
    seen.push(await p.evaluate(() => {
      const a = document.querySelector(".menu-pin-name[data-active]"), r = a.getBoundingClientRect();
      return `${a.querySelector("span").textContent} ${a.querySelector("small").textContent} ${r.top > 60 && r.bottom < innerHeight ? "visible" : "off"}`;
    }));
  }
  check("pinned column follows the category and stays on screen", seen.join("; ") === "Broast 4 items visible; Burgers 3 items visible; Drinks 8 items visible; Extras 3 items visible", seen.join("; "));

  await to(p, "#menu-broast", 120);
  const preview = () => p.evaluate(() => {
    const f = document.querySelector(".menu-preview"), r = f.getBoundingClientRect(), i = f.querySelector("img");
    return { on: getComputedStyle(f).visibility === "visible", src: i.currentSrc.split("/").pop(), w: Math.round(i.getBoundingClientRect().width), natural: i.naturalWidth, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
  });
  const row = p.locator("#menu-broast button.menu-row").nth(1);
  const box = await row.boundingBox();
  await p.mouse.move(box.x + 100, box.y + 30);
  await p.waitForTimeout(700);
  const a = await preview();
  await p.mouse.move(box.x + 300, box.y + 40, { steps: 5 });
  await p.waitForTimeout(700);
  const c = await preview();
  const priceLeft = await row.locator(".menu-price").evaluate((e) => e.getBoundingClientRect().left);
  const bg = await row.evaluate((e) => getComputedStyle(e).backgroundColor);
  check("hover shows that item's picture at native size, following the pointer, clear of the price", a.on && a.src === "half-broast-400.avif" && a.w <= a.natural && c.left > a.left && c.right <= priceLeft && c.top >= 60 && c.bottom <= 900, JSON.stringify({ ...c, priceLeft }));
  check("hovered row flips to red-deep", bg === "rgb(171, 10, 1)", bg);
  const covered = [];
  for (const n of [0, 1, 2, 3]) {
    const r = await p.locator("#menu-broast button.menu-row").nth(n).boundingBox();
    await p.mouse.move(r.x + 200, r.y + r.height / 2, { steps: 4 });
    await p.waitForTimeout(700);
    const v = await preview();
    covered.push(Math.round(Math.max(0, Math.min(v.bottom, r.y + r.height) - Math.max(v.top, r.y))));
  }
  check("preview does not cover the hovered row (1440x900)", covered.every((v) => v === 0), `overlap px ${covered.join(", ")}`);
  await p.mouse.move(100, 400);
  await p.waitForTimeout(200);
  check("preview leaves with the pointer", !(await preview()).on);
  await to(p, "#menu-drinks", 120);
  const pep = p.locator('button.menu-row[data-name="Pepsi"]');
  await pep.hover();
  await p.waitForTimeout(700);
  const s = await preview();
  check("small source stays small (Pepsi 225)", s.on && s.w === 225, `${s.w}px`);
  await p.locator(".menu-row", { hasText: "Diet (Zero) Pepsi" }).hover();
  await p.waitForTimeout(200);
  check("no preview for an item with no photo", !(await preview()).on);
  await p.mouse.move(5, 5);
  await p.evaluate(() => document.activeElement?.blur());
  await pep.focus();
  await p.keyboard.press("Shift+Tab");
  await p.keyboard.press("Tab");
  await p.waitForTimeout(700);
  check("keyboard focus shows the picture", (await preview()).on);
  await pep.evaluate((e) => e.blur());

  await walk(p);
  check("every reveal that was armed has finished", !(await p.$$eval('[data-state="armed"]', (e) => e.length)));
  await to(p, ".final", 200);
  const button = p.locator(".final-order a").first();
  const r0 = await button.boundingBox();
  await p.mouse.move(r0.x + r0.width + 30, r0.y + r0.height / 2, { steps: 4 });
  await p.waitForTimeout(500);
  const r1 = await button.boundingBox();
  check("magnetic button leans toward the cursor, at most 8px", r1.x - r0.x > 1 && r1.x - r0.x <= 8, `${(r1.x - r0.x).toFixed(1)}px`);
  const total = [...menuImages.values()].reduce((x, y) => x + y, 0) / 1024;
  console.log("note", `reading the whole menu fetches every picture: ${total.toFixed(0)} KB (the budget is 150 KB typical)`, `${total.toFixed(0)} KB, ${menuImages.size} files: ${[...menuImages].sort((x, y) => y[1] - x[1]).map(([n, v]) => `${n} ${(v / 1024).toFixed(1)}`).join(", ")}`);
  check("desktop: no console errors", !errors.length, errors.join(" | "));
  await ctx.close();
}

// ---- a typical desktop visit: into the menu as far as the burgers, hovering two rows ----
{
  const errors = [];
  const { ctx, p, menuImages } = await open(DESK, errors);
  for (const id of ["menu-broast", "menu-burgers"]) {
    await to(p, `#${id}`, 300);
    await p.locator(`#${id} button.menu-row`).first().hover();
    await p.waitForTimeout(700);
  }
  const kb = [...menuImages.values()].reduce((x, y) => x + y, 0) / 1024;
  check("typical desktop visit: menu pictures within 150 KB", kb > 0 && kb <= 150, `${kb.toFixed(0)} KB, ${menuImages.size} files`);
  await ctx.close();
}

// ---- touch: sticky headings, tap to expand, order bar ----
{
  const errors = [];
  const { ctx, p, menuImages } = await open(PHONE, errors);
  await walk(p);
  const early = menuImages.size;
  check("phones fetch no menu pictures until a tap (beyond those the hero and beat 2 use)", ![...menuImages.keys()].some((n) => /broast|nuggets|crispy|pepsi|7up/.test(n)), `${early} files`);
  await to(p, "#menu-drinks", -150);
  const stuck = await p.evaluate(() => Math.round(document.querySelector("#menu-drinks .menu-head").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom));
  check("category heading sticks under the header", Math.abs(stuck) <= 1, `${stuck}px`);
  check("no pinned column or hover preview on touch", await p.evaluate(() => !document.querySelector(".menu[data-live]") && getComputedStyle(document.querySelector(".menu-pin")).display === "none"));

  const state = () => p.evaluate(() => [...document.querySelectorAll('button.menu-row[aria-expanded="true"]')].map((x) => {
    const i = x.nextElementSibling.querySelector("img");
    return { name: x.dataset.name, w: Math.round(i.getBoundingClientRect().width), natural: i.naturalWidth, h: Math.round(x.nextElementSibling.getBoundingClientRect().height) };
  }));
  const row = (n) => p.locator(`button.menu-row[data-name="${n}"]`);
  await to(p, 'button.menu-row[data-name="Half Broast"]', 250);
  await row("Half Broast").tap();
  await p.waitForTimeout(700);
  let s = await state();
  check("tap expands the row, picture never above its own size", s.length === 1 && s[0].h > 200 && s[0].w <= s[0].natural, JSON.stringify(s));
  const before = (await row("Full Broast").boundingBox()).y;
  await row("Full Broast").tap();
  await p.waitForTimeout(700);
  const after = (await row("Full Broast").boundingBox()).y;
  s = await state();
  check("opening another collapses the first and the tapped row stays put", s.length === 1 && s[0].name === "Full Broast" && Math.abs(after - before) < 2, `moved ${(after - before).toFixed(1)}px`);
  await row("Full Broast").tap();
  await p.waitForTimeout(500);
  check("tapping it again closes it", !(await state()).length);
  await to(p, 'button.menu-row[data-name="Pepsi"]', 250);
  await row("Pepsi").tap();
  await p.waitForTimeout(700);
  s = await state();
  check("225px source stays 225px", s[0]?.w === 225, JSON.stringify(s));

  const bar = () => p.evaluate(() => getComputedStyle(document.querySelector(".order-bar")).visibility);
  const inMenu = await bar();
  await to(p, ".final", 100);
  const atEnd = await bar();
  await to(p, "#branches", 60);
  check("order bar shows in the menu, steps aside at the final buttons, returns on the way up", inMenu === "visible" && atEnd === "hidden" && (await bar()) === "visible", `${inMenu}/${atEnd}`);
  check("phone: no TODO after expanding", !(await bannedIn(p)).length);
  check("phone: no console errors", !errors.length, errors.join(" | "));
  await ctx.close();
}

// ---- a wide touch screen (tablet, landscape) gets the touch menu ----
{
  const errors = [];
  const { ctx, p } = await open({ viewport: { width: 1180, height: 820 }, isMobile: true, hasTouch: true }, errors);
  await to(p, "#menu-drinks", -150);
  const r = await p.evaluate(() => ({ live: !!document.querySelector(".menu[data-live]"), stuck: Math.round(document.querySelector("#menu-drinks .menu-head").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom) }));
  await p.locator('button.menu-row[data-name="Pepsi"]').tap();
  await p.waitForTimeout(700);
  const w = await p.$eval('button.menu-row[data-name="Pepsi"] + .menu-expand img', (i) => Math.round(i.getBoundingClientRect().width));
  check("wide touch screen: no pinned column, sticky headings, tap to expand", !r.live && Math.abs(r.stuck) <= 1 && w === 225, JSON.stringify({ ...r, w }));
  await ctx.close();
}

// ---- reduced motion ----
for (const [name, opts] of [["desktop", DESK], ["phone", PHONE]]) {
  const errors = [];
  const { ctx, p } = await open({ ...opts, reducedMotion: "reduce" }, errors);
  const r = await p.evaluate(() => ({
    armed: document.querySelectorAll("[data-state]").length,
    live: !!document.querySelector(".menu[data-live]"),
    heads: [...document.querySelectorAll(".menu-head")].filter((e) => e.getBoundingClientRect().width > 100).length,
    hidden: [...document.querySelectorAll(".menu li, .branch, .final-line")].filter((e) => { const s = getComputedStyle(e); return s.opacity !== "1" || s.visibility !== "visible" || s.clipPath !== "none"; }).length,
  }));
  await to(p, 'button.menu-row[data-name="Half Broast"]', 250);
  await p.locator('button.menu-row[data-name="Half Broast"]').click();
  await p.waitForTimeout(60);
  const instant = await p.$eval('button.menu-row[data-name="Half Broast"] + .menu-expand', (e) => ({ h: Math.round(e.getBoundingClientRect().height), t: getComputedStyle(e).transitionDuration }));
  check(`reduced motion ${name}: plain sections, nothing hidden or animated, expand is instant`, !r.armed && !r.live && r.heads === 7 && !r.hidden && instant.h > 200 && instant.t === "0s", JSON.stringify({ ...r, ...instant }));
  await ctx.close();
}

// ---- width ----
for (const [w, h, touch] of [[1440, 900], [1280, 720], [1920, 1080], [390, 844, true], [360, 740, true]]) {
  const errors = [];
  const { ctx, p } = await open({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }, errors);
  await walk(p);
  const r = await p.evaluate(() => {
    const line = document.querySelector(".final-line");
    const words = [...line.querySelectorAll("span")].map((s) => { const range = document.createRange(); range.selectNodeContents(s); const x = range.getBoundingClientRect(); return { shown: Math.min(1, (innerWidth - x.left) / x.width) }; });
    return { over: document.documentElement.scrollWidth - innerWidth, words: words.map((x) => +x.shown.toFixed(2)) };
  });
  check(`${w}x${h}: no sideways scroll; headline words readable, one cut by the edge`, r.over <= 0 && r.words.every((v) => v > 0.8) && r.words.some((v) => v < 1), JSON.stringify(r));
  await ctx.close();
}
await b.close();
console.log(failed ? `${failed} FAILED` : "all passed");
process.exit(failed ? 1 : 0);

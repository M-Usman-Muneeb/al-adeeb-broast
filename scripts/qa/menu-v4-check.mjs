// Menu v4 checks and screenshots (docs/qa/menu-v4/), at 1440 (desktop, fine pointer) and 390 (touch): stages (Broast,
// Burgers, Nuggets) as tight groups, shelves (Dips, Fries, Drinks, Extras), chips, the tray as the phone bar on the menu.
// Also: beat 2 (Pepsi never cut off by the screen edge; Menu/Order links land at the menu top past the pin) and the
// beat 4-5 facts. Run against the QA server (npm run build:qa && npm run start:qa):
//   node scripts/qa/menu-v4-check.mjs
import { launch } from "./browser.mjs";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:3100";
const OUT = "docs/qa/menu-v4";
mkdirSync(OUT, { recursive: true });
const menu = JSON.parse(readFileSync("data/menu.json", "utf8"));
const brand = JSON.parse(readFileSync("data/brand.json", "utf8"));
const rs = (n) => `Rs. ${n.toLocaleString("en-US")}`;
const byId = (id) => menu.items.find((i) => i.id === id);
const VIEWS = {
  1440: { viewport: { width: 1440, height: 900 } },
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(`${cond ? "ok  " : "FAIL"} ${msg}`); };
const wait = (p, ms) => p.waitForTimeout(ms);

// static: branch names and no withheld facts in client JS
const lib = readFileSync("lib/menu.ts", "utf8");
for (const b of brand.branches) ok(lib.includes(`${b.id}: "${b.name}"`), `lib/menu.ts BRANCH_NAME ${b.id} = "${b.name}" (brand.json)`);
const DIST = process.env.NEXT_DIST_DIR || ".next-qa";
const chunks = readdirSync(`${DIST}/static/chunks`, { recursive: true }).filter((f) => f.endsWith(".js"));
ok(!chunks.some((f) => /Madni|displayRatings|TODO\(owner\)/.test(readFileSync(`${DIST}/static/chunks/${f}`, "utf8"))), "no withheld brand.json facts in client JS");
// expected chicken pieces per Broast item, from includes
const CHICKEN = /\b(legs?|thighs?|wings?|chests?)\b/;
const pcs = (it) => (it.includes ?? []).filter((s) => CHICKEN.test(s)).reduce((n, s) => n + Number(s.match(/^(\d+)\s/)?.[1] ?? 1), 0);

/** Menu top vs header bottom after following a link, in px. */
const menuGap = (p) => p.evaluate(() => Math.round(document.getElementById("menu").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom));
const pinMiddle = (p) => p.evaluate(() => { const x = document.querySelector("[data-exploded]"); scrollTo(0, x.getBoundingClientRect().top + scrollY + innerHeight * 1.1); });
const pick = async (p, cat, name) => {
  const tab = p.locator(`#${cat} [role=tab]`, { hasText: name });
  if (await tab.count()) { await tab.first().scrollIntoViewIfNeeded(); await tab.first().click(); await wait(p, 260); }
};
/** Stage pictures shown smaller than native beyond what the box (screen cap) or the column width forces, or taller than their box. */
const belowNative = (p, cat) => p.evaluate((cat) => Array.from(document.querySelectorAll(`#${cat} .stage-pic img`)).filter((i) => {
  const box = i.closest(".stage-pic"), w = parseFloat(i.style.getPropertyValue("--w")), h = (w * i.height) / i.width;
  const can = Math.min(w, box.clientWidth, (w * box.clientHeight) / h);
  const r = i.getBoundingClientRect();
  return r.width < can - 1 || r.height > box.clientHeight + 1; // too small, or spilling out of its box
}).map((i) => `${i.dataset.fly} ${i.getBoundingClientRect().width.toFixed(0)}x${i.getBoundingClientRect().height.toFixed(0)}px in ${i.closest(".stage-pic").clientHeight}`), cat);
const shrunk = []; // [view, item, why]
/** Add one `label` in category `cat`: its Add button, or its stepper's + once it is in the tray (stage or shelf). */
const addOn = async (p, cat, label) => { const bt = p.locator(`#${cat} button[aria-label="Add to tray: ${label}"], #${cat} button[aria-label="Add one ${label}"]`).first(); await bt.scrollIntoViewIfNeeded(); await bt.click(); };
/** Composition of a stage: gaps between name, price + Add and the dish; arrows on the dish's edges; no empty band. */
const composition = (p, cat) => p.evaluate((cat) => {
  const c = document.getElementById(cat), q = (s) => c.querySelector(s)?.getBoundingClientRect();
  const name = q(".stage-name"), buy = q(".stage-buy"), dish = q(".stage-dish"), pic = q(".stage-pic"), img = q(".stage-pic img"), stage = q(".stage"), cat_ = c.getBoundingClientRect();
  const prev = q(".stage-step--prev"), next = q(".stage-step--next");
  const phone = innerWidth < 1024;
  return {
    nameToNext: Math.round((phone ? buy.top : dish.top) - name.bottom), // name -> price row (phones) or dish (desktop)
    buyToDish: Math.round(phone ? dish.top - buy.bottom : buy.left - dish.right), // phones: price row -> dish; desktop: dish (with its arrows) -> price column
    boxSlack: Math.round(pic.height - img.height), // empty part of the dish box above the dish
    // arrows on the dish box's edges: outside it on desktop (8px gap), over its edges on phones
    arrows: prev ? Math.round(phone ? Math.max(Math.abs(prev.left - pic.left), Math.abs(next.right - pic.right)) : Math.max(Math.abs(prev.right - pic.left), Math.abs(next.left - pic.right))) : 0,
    arrowsOff: prev ? Math.round(Math.max(Math.abs((prev.top + prev.bottom) / 2 - (dish.top + dish.bottom) / 2), Math.abs((next.top + next.bottom) / 2 - (dish.top + dish.bottom) / 2))) : 0,
    band: Math.round(cat_.height - stage.height),
  };
}, cat);

const b = await launch();
for (const [name, opts] of Object.entries(VIEWS)) {
  const touch = !!opts.hasTouch;
  const ctx = await b.newContext(opts);
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "networkidle" });
  const noTodo = async (where) => ok(!(await p.evaluate(() => document.body.innerText.includes("TODO"))), `${name}: no "TODO" in rendered text (${where})`);
  await noTodo("page");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no sideways page overflow`);

  // beats 4-5 and the footer
  const sec = await p.evaluate(() => ({
    headline: document.querySelector(".final-line")?.textContent.replace(/\s+/g, " ").trim(),
    branchLinks: Array.from(document.querySelectorAll(".branch-order")).map((a) => a.href),
    footer: document.querySelectorAll(".site-footer a").length,
    foodpandaOutside: Array.from(document.querySelectorAll('a[href*="foodpanda"]')).filter((a) => !a.closest(".branches, dialog")).length,
    html: document.documentElement.outerHTML,
  }));
  ok(sec.headline === "Hungry? Order abhi.", `${name}: final headline "${sec.headline}"`);
  ok(JSON.stringify(sec.branchLinks) === JSON.stringify(brand.branches.map((x) => x.foodpandaUrl)) && sec.footer === 2, `${name}: Branches has each branch's Foodpanda link; footer has 2 social links`);
  ok(sec.foodpandaOutside === 0, `${name}: Foodpanda links only in Branches and the checkout panel`);
  ok(!/Madni|R 916|R-1100|displayRatings|4\.7 \(|4\.9 \(/.test(sec.html), `${name}: no disputed address or ratings in the HTML`);

  // links land at the menu top: header Menu from the top, header Menu from mid-pin, an Order link from mid-pin
  const links = [["top", '.site-nav a[href="#menu"]'], ["mid-pin", '.site-nav a[href="#menu"]'], ["mid-pin", touch ? ".tray .bar-links a" : ".order-btn"]];
  for (const [from, sel] of links) {
    if (from === "top") await p.evaluate(() => scrollTo(0, 0)); else await pinMiddle(p);
    await wait(p, 700);
    await p.locator(sel).first().click({ force: true });
    await wait(p, 2600);
    const gap = await menuGap(p);
    ok(Math.abs(gap) <= 2, `${name}: ${sel} from ${from} lands at the menu top (gap ${gap}px)`);
  }
  await p.evaluate(() => localStorage.clear()); // Order links preset a branch
  await p.reload({ waitUntil: "networkidle" });

  // every item reachable through its stage; stages never above native size; names and prices in display sizes
  await p.evaluate(() => document.querySelectorAll(".menu img").forEach((i) => (i.loading = "eager")));
  const seen = new Set();
  for (const n of await p.$$eval(".shelf-name", (els) => els.map((e) => e.textContent.trim()))) seen.add(n);
  for (const cat of await p.$$eval(".cat--stage", (els) => els.map((e) => e.id))) {
    const tabs = await p.locator(`#${cat} [role=tab]`).count();
    const read = async () => seen.add((await p.textContent(`#${cat} h4.stage-title`)).trim());
    if (!tabs) { await read(); shrunk.push(...(await belowNative(p, cat)).map((x) => `${name} ${x}`)); continue; }
    for (let k = 0; k < tabs; k++) {
      await p.locator(`#${cat} [role=tab]`).nth(k).click(); await wait(p, 230); await read();
      shrunk.push(...(await belowNative(p, cat)).map((x) => `${name} ${x}`));
    }
    await p.locator(`#${cat} [role=tab]`).first().click();
  }
  ok(seen.size === menu.items.length, `${name}: all ${seen.size}/${menu.items.length} items reachable through stages and shelves`);
  ok(JSON.stringify(await p.$$eval(".cat--stage", (e) => e.map((x) => x.id))) === JSON.stringify(["menu-broast", "menu-burgers", "menu-nuggets"]) &&
    JSON.stringify(await p.$$eval(".cat--shelf", (e) => e.map((x) => x.id))) === JSON.stringify(["menu-dips", "menu-fries", "menu-drinks", "menu-extras"]), `${name}: 3 stages, 4 shelves`);
  // composition: tight group, arrows on the dish's edges, no empty band (every item of every stage)
  const loose = [];
  for (const cat of ["menu-broast", "menu-burgers", "menu-nuggets"]) {
    const tabs = await p.locator(`#${cat} [role=tab]`).count();
    for (let k = 0; k < Math.max(tabs, 1); k++) {
      if (tabs) { await p.locator(`#${cat} [role=tab]`).nth(k).click(); await wait(p, 260); }
      const m = await composition(p, cat);
      const lim = { nameToNext: 24, buyToDish: 48, boxSlack: 140, arrows: 12, arrowsOff: 2, band: 100 };
      for (const [key, max] of Object.entries(lim)) if (m[key] > max || m[key] < -2) loose.push(`${cat}#${k} ${key} ${m[key]}px (max ${max})`);
    }
    if (tabs) await p.locator(`#${cat} [role=tab]`).first().click();
  }
  ok(loose.length === 0, `${name}: stages are tight groups (name/price/dish gaps, arrows on the dish edges, no empty band) ${loose.join(", ")}`);
  // shelves: every picture stands on the rule (bottom-aligned in its zone), never above native size
  const shelfBad = await p.evaluate(() => Array.from(document.querySelectorAll(".shelf-pic")).filter((z) => {
    const i = z.querySelector("img, .shelf-type"); const zr = z.getBoundingClientRect(), r = i.getBoundingClientRect();
    return Math.abs(zr.bottom - 6 - r.bottom) > 1.5 || (i.tagName === "IMG" && i.complete && i.naturalWidth && r.width > (i.naturalWidth > 600 ? i.naturalWidth / 2 : i.naturalWidth) + 0.5);
  }).map((z) => z.querySelector("img")?.dataset.fly ?? "type"));
  ok(shelfBad.length === 0, `${name}: shelf pictures stand on the rule, never above native size ${shelfBad.join(", ")}`);
  // every price on a shelf row sits on one line (same top within 1px), "DHA only" under it
  const priceOff = await p.evaluate(() => Array.from(document.querySelectorAll(".shelf-row")).flatMap((row) => {
    const rows = new Map();
    for (const li of row.querySelectorAll(".shelf-item")) { const k = Math.round(li.getBoundingClientRect().top); rows.set(k, [...(rows.get(k) ?? []), li.querySelector(".shelf-price").getBoundingClientRect().top]); }
    return [...rows.values()].filter((t) => Math.max(...t) - Math.min(...t) > 1).map((t) => `${row.closest(".cat").id} ${Math.round(Math.max(...t) - Math.min(...t))}px`);
  }));
  const badgeAbove = await p.evaluate(() => Array.from(document.querySelectorAll(".shelf-buy .stage-only")).filter((o) => getComputedStyle(o).display !== "none" && o.getBoundingClientRect().top < o.closest(".shelf-item").querySelector(".shelf-price").getBoundingClientRect().bottom).length);
  ok(priceOff.length === 0 && badgeAbove === 0, `${name}: shelf prices on one line per row, "DHA only" below the price ${priceOff.join(", ")}`);
  await wait(p, 600);
  const sizes = await p.evaluate(() => ({
    over: Array.from(document.querySelectorAll(".menu .stage-pic img, .menu .shelf-pic img")).filter((i) => i.complete && i.naturalWidth && i.getBoundingClientRect().width > (i.naturalWidth > 600 ? i.naturalWidth / 2 : i.naturalWidth) + 0.5).length,
    title: Math.min(...Array.from(document.querySelectorAll(".stage-title")).map((e) => parseFloat(getComputedStyle(e).fontSize))),
    price: Math.min(...Array.from(document.querySelectorAll(".stage-price")).map((e) => parseFloat(getComputedStyle(e).fontSize))),
  }));
  ok(sizes.over === 0, `${name}: no stage cutout above native size`);
  ok(!shrunk.some((x) => x.startsWith(name)), `${name}: stage cutouts at native size unless the screen caps them, never spilling out of their box ${shrunk.filter((x) => x.startsWith(name)).join(", ")}`);
  ok(sizes.title >= 48 && sizes.price >= 48, `${name}: names ${sizes.title}px and prices ${sizes.price}px (giant)`);

  // Broast pieces: rail counts match includes
  const rail = await p.$$eval("#menu-broast .rail-item", (els) => els.map((e) => [e.querySelector(".rail-name").textContent, e.querySelector(".rail-pcs")?.textContent]));
  const want = rail.map(([n]) => `${pcs(menu.items.find((i) => i.name === n))} pcs`);
  ok(JSON.stringify(rail.map((r) => r[1])) === JSON.stringify(want), `${name}: Broast piece counts ${rail.map((r) => `${r[0]} ${r[1]}`).join(", ")}`);
  const chips = await p.$$eval("#menu-broast .chip", (e) => e.map((x) => x.textContent));
  ok(JSON.stringify(chips) === JSON.stringify(byId("half-broast").includes) && (await p.$$("#menu-broast svg.glyph")).length === 0, `${name}: Broast shows "what's in it" as text chips (${chips.join(", ")})`);

  // keyboard: arrows move selection and focus along the rail
  await p.locator("#menu-broast [role=tab]").first().focus();
  await p.keyboard.press("ArrowRight");
  await wait(p, 250);
  const kb = await p.evaluate(() => { const t = document.activeElement; return { sel: t?.getAttribute("aria-selected"), name: t?.querySelector(".rail-name")?.textContent, title: document.querySelector("#menu-broast h4.stage-title").textContent }; });
  ok(kb.sel === "true" && kb.name === kb.title, `${name}: ArrowRight selects and focuses the next tab (${kb.title})`);
  await p.keyboard.press("Home");
  await wait(p, 250);

  // swipe (touch only): a horizontal drag on the stage selects the next item
  if (touch) {
    const before = await p.textContent("#menu-broast h4.stage-title");
    await p.evaluate(() => {
      const el = document.querySelector("#menu-broast .stage-pic"); const r = el.getBoundingClientRect();
      const ev = (type, x) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: "touch", clientX: x, clientY: r.top + 100, pointerId: 7 }));
      ev("pointerdown", r.left + r.width * 0.8); ev("pointerup", r.left + r.width * 0.2);
    });
    await wait(p, 300);
    const after = await p.textContent("#menu-broast h4.stage-title");
    ok(after !== before, `${name}: swipe left on the stage switches ${before} -> ${after}`);
    await p.locator("#menu-broast [role=tab]").first().click();
  }

  // a category stage (Broast, Half Broast selected), for the record
  await p.locator("#menu-broast").scrollIntoViewIfNeeded();
  await p.evaluate(() => { const c = document.getElementById("menu-broast"); scrollTo(0, c.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(c).scrollMarginTop)); });
  await wait(p, 900);
  await p.screenshot({ path: `${OUT}/${name}-stage-broast.png` });

  // first Add opens the branch picker; picking drops the item onto the tray
  // keyboard only: Enter on Add opens the picker, Enter on Hussainabad adds; focus lands on the stepper's +
  await p.focus("#menu-broast .stage-panel .add-btn");
  await p.keyboard.press("Enter");
  await p.waitForSelector("dialog.picker[open]");
  {
    // F17: desktop (fine pointer) opens the picker beside the Add, top-aligned; phones keep it centred
    await p.evaluate(() => Promise.all(document.querySelector("dialog.picker").getAnimations().map((x) => x.finished))); // measure after the 200 ms entrance
    const pk = await p.evaluate(() => {
      const a = document.querySelector("#menu-broast .stage-panel .add-btn").getBoundingClientRect(), d = document.querySelector("dialog.picker").getBoundingClientRect();
      const side = document.querySelector("dialog.picker").dataset.side ?? "";
      // attached: within 24px of the Add on the side it opened, not covering it
      const gap = side === "right" ? d.left - a.right : side === "below" ? d.top - a.bottom : side === "left" ? a.left - d.right : side === "above" ? a.top - d.bottom : NaN;
      const covers = d.left < a.right && d.right > a.left && d.top < a.bottom && d.bottom > a.top;
      return { side, gap: Math.round(gap), covers, inside: d.left >= 0 && d.right <= innerWidth && d.top >= 0 && d.bottom <= innerHeight };
    });
    if (touch) ok(!pk.side, `${name}: picker centred on touch`);
    else ok(pk.side && pk.gap >= 0 && pk.gap <= 24 && !pk.covers && pk.inside, `${name}: picker attached to its Add (${pk.side}, gap ${pk.gap}px, inside ${pk.inside})`);
  }
  await p.focus('dialog.picker >> text="Hussainabad"');
  await p.keyboard.press("Enter");
  ok(await p.waitForSelector("img.fly", { state: "attached", timeout: 1500 }).then(() => true, () => false), `${name}: first add flies the cutout to the tray`);
  await wait(p, 700);
  ok(await p.evaluate(() => !!document.querySelector('[data-tray-slot="half-broast"] .slot-n')), `${name}: Half Broast lands in a tray slot with a badge`);
  const focused = await p.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  ok(focused === "Add one Half Broast", `${name}: after the keyboard-only first add, focus is on "${focused}"`);
  // three more, from three stages
  const four = [["half-broast"], ["monster-chick", "menu-burgers", "Monster Chick"], ["garlic-fries", "menu-fries", "Garlic Fries"], ["pepsi", "menu-drinks", "Pepsi"]];
  for (const [, cat, label] of four.slice(1)) { await pick(p, cat, label); await addOn(p, cat, label); await wait(p, 650); }
  await addOn(p, "menu-drinks", "Pepsi"); // a second Pepsi via the stepper's +
  await wait(p, 650);
  const total = rs(four.reduce((s, [id]) => s + byId(id).priceRs, 0) + byId("pepsi").priceRs);
  const tray = await p.evaluate(() => ({ slots: document.querySelectorAll("[data-tray-slot]").length, total: document.querySelector(".tray-total")?.textContent, pepsi: document.querySelector('[data-tray-slot="pepsi"] .slot-n')?.dataset.n }));
  ok(tray.slots === 4 && tray.total === `Total ${total}` && tray.pepsi === "2", `${name}: tray has 4 slots, Pepsi x${tray.pepsi}, total ${tray.total} (menu.json sum ${total})`);
  const live = await p.evaluate(() => document.querySelector('[aria-live="polite"]').textContent);
  ok(live.includes(total) && live.includes("5 items"), `${name}: live region says "${live.trim()}"`);
  const dew = await p.evaluate(() => { const li = Array.from(document.querySelectorAll("#menu-drinks .shelf-item")).find((x) => x.querySelector(".shelf-name").textContent === "Dew"); const bt = li?.querySelector(".add-btn"); return { off: bt?.disabled, text: bt?.textContent }; });
  ok(dew.off && dew.text === "DHA only", `${name}: Dew disabled "DHA only" at Hussainabad`);
  await p.evaluate(() => { const c = document.getElementById("menu-drinks"); scrollTo(0, c.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(c).scrollMarginTop)); });
  await wait(p, 900);
  await p.screenshot({ path: `${OUT}/${name}-tray-4-items.png` });

  // reload restores the tray
  await p.reload({ waitUntil: "networkidle" });
  await wait(p, 500);
  ok((await p.$$("[data-tray-slot]")).length === 4, `${name}: tray restored after reload`);
  if (!touch) {
    const hidden = async () => p.evaluate(() => getComputedStyle(document.querySelector(".tray")).visibility === "hidden");
    await p.evaluate(() => scrollTo(0, 0)); await wait(p, 500);
    const atHero = await hidden();
    await pinMiddle(p); await wait(p, 600);
    const inBeat2 = await hidden();
    ok(atHero && inBeat2, `${name}: a restored tray stays off the hero (${atHero}) and beat 2 (${inBeat2})`);
    await p.evaluate(() => document.getElementById("menu-drinks").scrollIntoView()); await wait(p, 600);
  }

  // the stack opens the drawer; Esc closes it and focus returns to the stack
  await p.focus(".tray-stack");
  await p.keyboard.press("Enter");
  await p.waitForSelector("dialog.drawer[open]");
  await wait(p, 450);
  ok((await p.textContent(".drawer-sub strong")) === total, `${name}: drawer subtotal ${total}`);
  await p.click('dialog.drawer [aria-label="Add one Garlic Fries"]');
  await wait(p, 200);
  const cdp = await ctx.newCDPSession(p);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  ok(nodes.some((n) => !n.ignored && /Garlic Fries added/.test(n.name?.value ?? "")), `${name}: a change inside the open drawer is announced from an exposed live region`);
  await p.click('dialog.drawer [aria-label="Remove one Garlic Fries"]');
  await wait(p, 200);
  await p.keyboard.press("Escape");
  await wait(p, 250);
  ok(await p.evaluate(() => !document.querySelector("dialog.drawer").open && document.activeElement === document.querySelector(".tray-stack")), `${name}: Esc closes the drawer and focus returns to the tray`);

  // Checkout from the tray: honest panel, Foodpanda for the chosen branch
  await p.click(".tray-go");
  await p.waitForSelector("dialog.drawer[open]");
  await wait(p, 450);
  const soon = await p.evaluate(() => ({ text: document.querySelector("dialog.drawer").innerText, href: document.querySelector("a.drawer-go")?.href }));
  ok(/coming soon/i.test(soon.text) && !/order (placed|confirmed|received)/i.test(soon.text), `${name}: checkout says coming soon, never "placed"`);
  ok(soon.href === brand.branches.find((x) => x.id === "hussainabad").foodpandaUrl, `${name}: Foodpanda link is Hussainabad's`);
  await noTodo("checkout");
  await p.screenshot({ path: `${OUT}/${name}-checkout.png` });
  await p.click('dialog.drawer >> text="Back to tray"');

  // branch change: to DHA, add Dew, back to Hussainabad drops Dew and says so
  await p.click('.drawer-branch input[value="dha"]');
  await p.click('dialog.drawer >> text="Close"');
  await addOn(p, "menu-drinks", "Dew");
  await wait(p, 500);
  await p.click(".tray-stack");
  await p.click('.drawer-branch input[value="hussainabad"]');
  await wait(p, 200);
  const notice = await p.textContent("dialog.drawer .cart-notice");
  ok(/Removed Dew/.test(notice) && (await p.$$("dialog.drawer .line")).length === 4, `${name}: branch change removed Dew and said "${notice}"`);
  // F16: Undo puts back the branch and Dew; a second change's Undo expires after 6 s and focus stays in the drawer
  await p.click("dialog.drawer .undo-btn");
  await wait(p, 200);
  const back = await p.evaluate(() => ({ branch: document.querySelector(".drawer-branch input:checked")?.value, lines: document.querySelectorAll("dialog.drawer .line").length, notice: !!document.querySelector("dialog.drawer .cart-notice") }));
  ok(back.branch === "dha" && back.lines === 5 && !back.notice, `${name}: Undo restores DHA and Dew (${JSON.stringify(back)})`);
  await p.click('.drawer-branch input[value="hussainabad"]');
  await p.focus("dialog.drawer .undo-btn");
  await wait(p, 6300);
  const gone = await p.evaluate(() => ({ undo: !!document.querySelector("dialog.drawer .undo-btn"), focus: document.activeElement?.closest("dialog.drawer") ? document.activeElement.tagName + ":" + (document.activeElement.value ?? "") : "outside" }));
  ok(!gone.undo && gone.focus === "INPUT:hussainabad", `${name}: Undo expires after 6 s; focus moves to the branch (${gone.focus})`);
  await p.keyboard.press("Escape");

  ok(errors.length === 0, `${name}: no console errors ${errors.join(" | ")}`);
  await ctx.close();
}

// a short desktop: stage pictures at native size, groups tight, Add above the tray
{
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto(BASE, { waitUntil: "networkidle" });
  const bad = [], loose = [];
  for (const cat of ["menu-broast", "menu-burgers", "menu-nuggets"]) {
    const n = await p.locator(`#${cat} [role=tab]`).count();
    for (let k = 0; k < Math.max(n, 1); k++) {
      if (n) { await p.locator(`#${cat} [role=tab]`).nth(k).click(); await wait(p, 230); }
      bad.push(...(await belowNative(p, cat)));
      const m = await composition(p, cat);
      if (m.nameToNext > 24 || m.buyToDish > 48 || m.arrows > 12 || m.band > 100) loose.push(`${cat}#${k} ${JSON.stringify(m)}`);
    }
  }
  ok(bad.length === 0, `1280x720: stage cutouts at native size, never spilling out of their box ${bad.join(", ")}`);
  ok(loose.length === 0, `1280x720: stages are tight groups ${loose.join(", ")}`);
  await p.close();
}

// phones: from the menu on, the bottom bar is the tray (empty: Rs. 0 and a disabled Checkout), never the Order pair
{
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await p.goto(BASE, { waitUntil: "networkidle" });
  const bar = () => p.evaluate(() => { const vis = (s) => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0; };
    return { links: vis(".tray .bar-links"), go: vis(".tray .tray-go"), off: document.querySelector(".tray .tray-go")?.disabled, total: document.querySelector(".tray .tray-total")?.textContent }; });
  const hero = await bar();
  await p.evaluate(() => { const c = document.getElementById("menu-drinks"); scrollTo(0, c.getBoundingClientRect().top + scrollY - 120); });
  await wait(p, 600);
  const onMenu = await bar();
  ok(hero.links && !hero.go, `390: above the menu an empty bar is the two Order buttons`);
  ok(!onMenu.links && onMenu.go && onMenu.off && onMenu.total === "Total Rs. 0", `390: on the menu the bar is the empty tray (${onMenu.total}, Checkout disabled)`);
  await p.close();
}

// reduced motion: instant switches, nothing flies
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await p.evaluate(() => localStorage.setItem("al-adeeb:branch", "hussainabad"));
  await p.reload({ waitUntil: "networkidle" });
  await p.locator("#menu-broast [role=tab]").nth(1).click();
  const anim = await p.evaluate(() => getComputedStyle(document.querySelector("#menu-broast .stage-pic")).animationName);
  ok(anim === "none", `reduced motion: item switch is instant (animation ${anim})`);
  await p.locator("#menu-broast .stage-buy .add-btn").click();
  ok(await p.waitForSelector("img.fly", { state: "attached", timeout: 700 }).then(() => false, () => true), "reduced motion: no fly on Add");
  await ctx.close();
}

// beat 2: the Pepsi bottle is never cut off by the screen edge, at any point of the pin
for (const [w, h, mob] of [[1440, 900], [1280, 720], [1920, 1080], [1024, 768], [390, 844, 1], [360, 740, 1]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: !!mob, hasTouch: !!mob });
  await p.goto(BASE, { waitUntil: "networkidle" });
  const top = await p.evaluate(() => document.querySelector("[data-exploded]").getBoundingClientRect().top + scrollY);
  let worst = [Infinity, -Infinity];
  for (let f = 0.2; f <= 1.6; f += 0.1) {
    await p.evaluate((y) => scrollTo(0, y), top + h * 2.2 * f);
    await wait(p, 350);
    const r = await p.evaluate(() => { const e = document.querySelector('.x-part img[src*="pepsi"]'); const v = getComputedStyle(e.closest(".x-part")).visibility; const b = e.getBoundingClientRect(); return v === "hidden" || +getComputedStyle(e.closest(".x-part")).opacity === 0 ? null : [b.left, b.right]; });
    if (r) worst = [Math.min(worst[0], r[0]), Math.max(worst[1], r[1])];
  }
  ok(worst[0] >= 0 && worst[1] <= w, `${w}x${h}: beat 2 Pepsi stays inside the screen (x ${worst[0].toFixed(0)}..${worst[1].toFixed(0)})`);
  if (w === 1440 || w === 390) {
    await p.evaluate((y) => scrollTo(0, y), top + h * 2.2 * 0.75);
    await wait(p, 600);
    await p.screenshot({ path: `${OUT}/${w}-beat2-pepsi.png` });
  }
  await p.close();
}
await b.close();
console.log(fails.length ? `\n${fails.length} FAILED` : "\nall passed");
process.exit(fails.length ? 1 : 0);

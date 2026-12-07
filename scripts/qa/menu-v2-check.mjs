// Menu v2 + cart checks and screenshots (docs/qa/menu-v2/), at 1440 (desktop, fine pointer) and 390 (touch).
// Also the beat 4-5 facts that scripts/qa/phase7-check.mjs used to cover (that script tested the removed menu v1).
// Run against the QA server (npm run build:qa && npm run start:qa): PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/menu-v2-check.mjs
import { chromium } from "playwright";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:3100";
const OUT = "docs/qa/menu-v2";
mkdirSync(OUT, { recursive: true });
const menu = JSON.parse(readFileSync("data/menu.json", "utf8"));
const brand = JSON.parse(readFileSync("data/brand.json", "utf8"));
const rs = (n) => `Rs. ${n.toLocaleString("en-US")}`;
const price = (id) => menu.items.find((i) => i.id === id).priceRs;
const VIEWS = {
  1440: { viewport: { width: 1440, height: 900 } },
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(`${cond ? "ok  " : "FAIL"} ${msg}`); };

// branch names typed in lib/menu.ts must still match data/brand.json
const lib = readFileSync("lib/menu.ts", "utf8");
for (const b of brand.branches) ok(lib.includes(`${b.id}: "${b.name}"`), `lib/menu.ts BRANCH_NAME ${b.id} = "${b.name}" (brand.json)`);
// brand.json's withheld facts must not reach the browser bundle
const DIST = process.env.NEXT_DIST_DIR || ".next-qa";
const chunks = readdirSync(`${DIST}/static/chunks`, { recursive: true }).filter((f) => f.endsWith(".js"));
const leak = chunks.some((f) => /Madni|displayRatings|TODO\(owner\)/.test(readFileSync(`${DIST}/static/chunks/${f}`, "utf8")));
ok(!leak, "no withheld brand.json facts in client JS");

const b = await chromium.launch();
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
  // beats 4-5 and the footer (carried over from phase7-check.mjs)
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
  ok(await p.evaluate(() => !document.querySelector('.piece[data-id="dew"]') && !!document.querySelector('.piece[data-id="pepsi"]')), `${name}: hero shows Pepsi, not Dew`);

  // every item visible with picture or type tile, name, price and an Add button
  const counts = await p.evaluate(() => ({
    dishes: document.querySelectorAll(".menu .dish").length,
    pics: document.querySelectorAll(".menu .dish .pic").length,
    adds: document.querySelectorAll(".menu .dish .add-btn").length,
    small: Array.from(document.querySelectorAll(".menu .dish-name")).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 24).length,
    smallPrice: Array.from(document.querySelectorAll(".menu .dish-price")).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 28).length,
    overNative: Array.from(document.querySelectorAll(".menu .pic img")).filter((i) => i.getBoundingClientRect().width > i.naturalWidth / (i.naturalWidth > 600 ? 2 : 1) + 0.5 && i.complete && i.naturalWidth).length,
  }));
  ok(counts.dishes === menu.items.length && counts.pics === menu.items.length && counts.adds === menu.items.length, `${name}: ${counts.dishes} dishes, ${counts.pics} pictures/tiles, ${counts.adds} Add buttons (menu has ${menu.items.length})`);
  ok(counts.small === 0 && counts.smallPrice === 0, `${name}: names >= 24px, prices >= 28px`);

  // a category, scrolled to through the bar
  await p.click('.menu-bar a[data-cat="menu-burgers"]');
  await p.waitForTimeout(1600);
  ok(await p.evaluate(() => document.querySelector('.menu-bar a[data-cat="menu-burgers"]').getAttribute("aria-current") === "true"), `${name}: bar marks Burgers active after jumping`);
  await p.evaluate(() => document.querySelectorAll(".menu img").forEach((i) => (i.loading = "eager")));
  await p.waitForTimeout(800);
  ok((await p.evaluate(() => Array.from(document.querySelectorAll(".menu .pic img")).filter((i) => i.complete && i.getBoundingClientRect().width > (i.naturalWidth > 600 ? i.naturalWidth / 2 : i.naturalWidth) + 0.5).length)) === 0, `${name}: no cutout shown above native size`);
  await p.screenshot({ path: `${OUT}/${name}-menu-burgers.png` });

  // first Add opens the branch picker; picking adds the item
  await p.click('#dish-half-broast >> xpath=ancestor::article//button[contains(@class,"add-btn")]');
  await p.waitForSelector("dialog.picker[open]");
  await p.click('dialog.picker >> text="Hussainabad"');
  ok(await p.waitForSelector("img.fly", { state: "attached", timeout: 1500 }).then(() => true, () => false), `${name}: first add flies a cutout copy to the cart`);
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => !!document.querySelector('[aria-label="Add one Half Broast"]')), `${name}: Add became a stepper`);
  for (const id of ["monster-chick", "plain-fries"]) await p.click(`#dish-${id} >> xpath=ancestor::article//button[contains(@class,"add-btn")]`);
  await p.waitForTimeout(500);
  const dew = await p.evaluate(() => { const bt = document.querySelector("#dish-dew").closest("article").querySelector(".add-btn"); return { off: bt.disabled, text: bt.textContent }; });
  ok(dew.off && dew.text === "DHA only", `${name}: Dew disabled "DHA only" at Hussainabad`);
  const want = rs(price("half-broast") + price("monster-chick") + price("plain-fries"));
  const live = await p.evaluate(() => document.querySelector('[aria-live="polite"]').textContent);
  ok(live.includes(want) && live.includes("3 items"), `${name}: live region says "${live.trim()}"`);
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem("al-adeeb:cart:hussainabad")).length === 3), `${name}: saved to localStorage under the branch`);

  // reload restores
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForTimeout(400);
  const opener = touch ? ".bar-cart" : ".cart-btn";
  if (touch) ok((await p.textContent(".bar-cart")).includes(`3 items · ${want}`), `${name}: bar reads "${(await p.textContent(".bar-cart")).trim()}"`);
  else ok((await p.textContent(".cart-btn-n")) === "3", `${name}: header cart shows 3 after reload`);

  // drawer: lines, subtotal, Esc closes and returns focus
  await p.focus(opener);
  await p.keyboard.press("Enter");
  await p.waitForSelector("dialog.drawer[open]");
  await p.waitForTimeout(450);
  ok((await p.textContent(".drawer-sub strong")) === want, `${name}: subtotal ${want} (priceCart = menu.json sum)`);
  // the drawer is modal, so the page is inert: its announcements must come from a live region the AX tree still exposes
  await p.click('dialog.drawer [aria-label="Add one Plain Fries"]');
  await p.waitForTimeout(200);
  const cdp = await ctx.newCDPSession(p);
  const { nodes } = await cdp.send("Accessibility.getFullAXTree");
  const heard = nodes.some((n) => !n.ignored && /Plain Fries added/.test(n.name?.value ?? "") );
  ok(heard, `${name}: stepper change inside the open drawer is announced from an exposed live region`);
  await p.click('dialog.drawer [aria-label="Remove one Plain Fries"]');
  await p.waitForTimeout(200);
  await noTodo("drawer");
  await p.screenshot({ path: `${OUT}/${name}-cart-3-items.png` });
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  ok(await p.evaluate((sel) => !document.querySelector("dialog.drawer").open && document.activeElement === document.querySelector(sel), opener), `${name}: Esc closes the drawer and focus returns to the opener`);

  // checkout panel: honest, Foodpanda for the chosen branch
  await p.click(opener);
  await p.click("button.drawer-go");
  await p.waitForTimeout(300);
  const soon = await p.evaluate(() => ({ text: document.querySelector("dialog.drawer").innerText, href: document.querySelector("a.drawer-go")?.href }));
  ok(/coming soon/i.test(soon.text) && !/order (placed|confirmed|received)/i.test(soon.text), `${name}: checkout says coming soon, never "placed"`);
  ok(soon.href === brand.branches.find((x) => x.id === "hussainabad").foodpandaUrl, `${name}: Foodpanda link is Hussainabad's`);
  await noTodo("checkout");
  await p.screenshot({ path: `${OUT}/${name}-checkout.png` });
  await p.click('dialog.drawer >> text="Back to cart"');

  // branch change: to DHA, add Dew, back to Hussainabad drops Dew and says so
  await p.click('.drawer-branch input[value="dha"]');
  await p.click('dialog.drawer >> text="Close"');
  await p.click('#dish-dew >> xpath=ancestor::article//button[contains(@class,"add-btn")]');
  await p.click(opener);
  await p.click('.drawer-branch input[value="hussainabad"]');
  await p.waitForTimeout(200);
  const notice = await p.textContent("dialog.drawer .cart-notice");
  ok(/Removed Dew/.test(notice) && (await p.$$("dialog.drawer .line")).length === 3, `${name}: branch change removed Dew and said "${notice}"`);
  await p.keyboard.press("Escape");

  ok(errors.length === 0, `${name}: no console errors ${errors.join(" | ")}`);
  await ctx.close();
}
// other widths: header fit and the Drinks lead (7up at native size) on a short screen
for (const [w, h] of [[768, 1024], [1024, 768], [1280, 720]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(BASE, { waitUntil: "networkidle" });
  const over = await p.evaluate(() => { const hd = document.querySelector(".site-header"); return hd.scrollWidth > hd.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth; });
  ok(!over, `${w}x${h}: header and page fit without sideways overflow`);
  await p.evaluate(() => { document.querySelectorAll(".menu img").forEach((i) => (i.loading = "eager")); document.getElementById("menu-drinks").scrollIntoView(); });
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${OUT}/${w}x${h}-drinks.png` });
  await p.close();
}
await b.close();
console.log(fails.length ? `\n${fails.length} FAILED` : "\nall passed");
process.exit(fails.length ? 1 : 0);

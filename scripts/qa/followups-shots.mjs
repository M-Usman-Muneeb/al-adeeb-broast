// Critique follow-ups (F8, F12-F14, F16, F17, shelf prices): screenshots in docs/qa/followups/. Run against start:qa.
import { launch } from "./browser.mjs";
const BASE = process.env.BASE ?? "http://localhost:3100";
const OUT = "docs/qa/followups";
const wait = (p, ms) => p.waitForTimeout(ms);
const to = (p, sel, pad = 0) => p.evaluate(([s, d]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - d); }, [sel, pad]);
const b = await launch();
const phone = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const VIEWS = { "1440": { viewport: { width: 1440, height: 900 } }, "390": phone(390, 844), "375": phone(375, 667), "360": phone(360, 740) };
for (const [name, opts] of Object.entries(VIEWS)) {
  const ctx = await b.newContext({ ...opts, reducedMotion: "reduce" }); // reduced motion: every section in its finished state
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: "networkidle" });
  await wait(p, 600);
  await p.screenshot({ path: `${OUT}/${name}-hero.png` });
  if (name === "375" || name === "360") { await ctx.close(); continue; }
  await to(p, "[data-exploded]", -40); await wait(p, 600);
  await p.screenshot({ path: `${OUT}/${name}-beat2.png` });
  // the drinks shelf from its rule down: names, prices (one line per row), "DHA only", Add
  await to(p, "#menu-drinks .shelf-row", name === "1440" ? 140 : -60); await wait(p, 600);
  await p.screenshot({ path: `${OUT}/${name}-drinks.png` });
  await to(p, "#branches"); await wait(p, 600);
  await p.screenshot({ path: `${OUT}/${name}-branches.png` });
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await wait(p, 600);
  await p.screenshot({ path: `${OUT}/${name}-end.png` });
  if (name === "1440") {
    // the picker beside the Add that opened it, then the undo notice after a branch change that removed Dew
    await to(p, "#menu-burgers", 80); await wait(p, 400);
    await p.click("#menu-burgers .stage-panel .add-btn"); await p.waitForSelector("dialog.picker[open]"); await wait(p, 300);
    await p.screenshot({ path: `${OUT}/${name}-picker.png` });
    await p.click('dialog.picker >> text="DHA"'); await wait(p, 300);
    await to(p, "#menu-drinks", 80); await wait(p, 300);
    await p.click('#menu-drinks button[aria-label="Add to tray: Dew"]'); await wait(p, 400);
    await p.click(".tray-stack"); await p.waitForSelector("dialog.drawer[open]");
    await p.click('.drawer-branch input[value="hussainabad"]'); await wait(p, 300);
    await p.screenshot({ path: `${OUT}/${name}-undo.png` });
  }
  await ctx.close();
}
await b.close();
console.log("shots written to", OUT);

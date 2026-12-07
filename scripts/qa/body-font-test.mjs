// Body-face test: the hero strip, a price tag and 14/16/18px running text in each candidate, at DPR 1 and 2.
// Also reports width and x-height, and writes one HTML per face so `npx impeccable detect` can check each name.
// Run: bash scripts/assets/fetch-fonts.sh && PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/body-font-test.mjs
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
const FACES = ["Instrument Sans:InstrumentSans", "Schibsted Grotesk:SchibstedGrotesk", "Hanken Grotesk:HankenGrotesk", "Familjen Grotesk:FamiljenGrotesk"].map((s) => s.split(":"));
const b64 = (p) => readFileSync(p).toString("base64");
const display = b64("app/fonts/BigShouldersDisplay-900.woff");
const face = (name, file) => `@font-face{font-family:"${name}";src:url(data:font/ttf;base64,${b64(`scripts/assets/fonts/${file}-VF.ttf`)});font-weight:400 700}`;
const block = (name) => `<section style="font-family:'${name}'">
<h2>${name}</h2>
<div class="strip"><p class="line">Saudi-style spicy injected broast. Karachi.</p><p class="fact">Open late</p><a>Order Hussainabad</a><a>Order DHA</a></div>
<div class="row"><p class="tag"><span class="n">Arabian Nuggets</span><span class="p">Rs. 900</span></p>
<div>${[14, 16, 18].map((s) => `<p style="font-size:${s}px">${s}px · Quarter leg broast with fries, bun and garlic dip. Rs. 1,050 · Il1 O0 rn m</p>`).join("")}</div></div></section>`;
const page = (names) => `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Body face test</title><style>
${FACES.map(([n, f]) => face(n, f)).join("")}
@font-face{font-family:"Big Shoulders Display";src:url(data:font/woff;base64,${display});font-weight:900}
body{margin:0;background:#fae2be;color:#160001}p,h2{margin:0}section{padding:16px 24px;border-bottom:4px solid #160001}
h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px}
.strip{display:flex;align-items:center;gap:32px;margin-bottom:12px}.line{max-width:24ch;font-size:20px;font-weight:600;line-height:1.2;text-wrap:balance}
.fact{padding-left:16px;border-left:4px solid #dd0d01;font-size:17px;font-weight:600}
a{margin-left:auto;background:#160001;color:#fae2be;font-size:17px;font-weight:600;padding:18px 24px;white-space:nowrap}a+a{margin-left:-24px}
.row{display:flex;gap:32px;align-items:flex-start;line-height:1.5}
.tag{display:flex;flex-direction:column;padding:6px 12px 8px;background:#160001;color:#fae2be;line-height:1;white-space:nowrap}
.n{font-size:13px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}.p{margin-top:4px;font:900 32px/1 "Big Shoulders Display"}
</style><body>${names.map(block).join("")}</body></html>`;

const b = await chromium.launch();
for (const dpr of [1, 2]) {
  const p = await b.newPage({ viewport: { width: 960, height: 400 }, deviceScaleFactor: dpr });
  await p.setContent(page(FACES.map(([n]) => n)), { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `docs/qa/hero/body-font-dpr${dpr}.png`, fullPage: true });
  if (dpr === 1) {
    const m = await p.evaluate((names) => names.map((n) => {
      const c = document.createElement("canvas").getContext("2d");
      c.font = `400 100px "${n}"`;
      const x = c.measureText("x").actualBoundingBoxAscent;
      const sample = c.measureText("Quarter leg broast with fries, bun and garlic dip.").width / 100 * 16;
      c.font = `600 100px "${n}"`;
      return { face: n, xHeight: Math.round(x), sample16px: Math.round(sample), orderBtnText17px: Math.round(c.measureText("Order Hussainabad").width * 0.17), heroLine17px: Math.round(c.measureText("Saudi-style spicy injected broast. Karachi.").width * 0.17) };
    }), FACES.map(([n]) => n));
    console.log(m);
  }
  await p.close();
}
await b.close();
for (const [n, f] of FACES) writeFileSync(`docs/qa/hero/body-font-${f}.html`, page([n]));

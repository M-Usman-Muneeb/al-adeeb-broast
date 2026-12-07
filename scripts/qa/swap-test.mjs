// Phase 5 swap test: BROAST in Big Shoulders 900 vs Anton beside the real lettering crop, at 1440 and 390.
// Fonts come from scripts/assets/fonts (run scripts/assets/fetch-fonts.sh + glyph-masks.py first). Run: PLAYWRIGHT_BROWSERS_PATH=0 node scripts/qa/swap-test.mjs
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "../..");
const F = (n) => "file://" + resolve(root, "scripts/assets/fonts", n);
const html = (capPx) => `<!doctype html><meta charset=utf-8><style>
@font-face{font-family:BS;src:url(${F("BigShouldersDisplay-900.ttf")})}
@font-face{font-family:AN;src:url(${F("Anton-Regular.ttf")})}
body{margin:0;padding:24px;background:#dd0d01;color:#160001;font:600 14px system-ui}
.row{margin:0 0 28px} small{display:inline-block;background:#160001;color:#fae2be;padding:2px 8px;margin-bottom:6px;letter-spacing:.08em;text-transform:uppercase}
img{display:block;width:100%;max-width:795px;height:auto}
.w{line-height:.8;text-transform:uppercase;white-space:nowrap;margin:0}
.bs{font-family:BS;font-weight:900;font-size:${capPx / 0.8}px;letter-spacing:.01em}
.an{font-family:AN;font-size:${capPx / 0.735}px;letter-spacing:.01em}
</style>
<div class=row><small>Real lettering (campaign creative, raster)</small><img src="file://${resolve(root, "docs/qa/hero/real-lettering-crop.png")}"></div>
<div class=row><small>Big Shoulders Display 900</small><p class="w bs">BROAST KA BOSS</p></div>
<div class=row><small>Anton</small><p class="w an">BROAST KA BOSS</p></div>`;
const b = await chromium.launch();
for (const [w, cap] of [[1440, 145], [390, 62]]) {
  const p = await b.newPage({ viewport: { width: w, height: 700 } });
  writeFileSync(resolve(root, `docs/qa/hero/swap-test-${w}.html`), html(cap));
  await p.goto("file://" + resolve(root, `docs/qa/hero/swap-test-${w}.html`));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: resolve(root, `docs/qa/hero/swap-test-${w}.png`), fullPage: true });
}
await b.close();

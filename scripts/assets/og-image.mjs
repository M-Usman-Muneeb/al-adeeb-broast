// Share image: a 1200x630 shot of the real hero (cream BROAST on red, the dishes and their price tags, which the page
// reads from data/menu.json) from the QA server. Reduced motion = the static composition. Header, phone bar and the
// info strip (its "Open late" line and Order buttons do not belong in a picture) are hidden.
// Run with `npm run start:qa` up: node scripts/assets/og-image.mjs [baseUrl]
import { launch } from "../qa/browser.mjs";
import { copyFileSync } from "node:fs";

const base = process.argv[2] || "http://localhost:3100";
const b = await launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce", deviceScaleFactor: 1 });
await p.goto(base, { waitUntil: "networkidle" });
await p.addStyleTag({ content: ".site-header,.skip-link,.order-bar,.tray{display:none!important}.hero-strip{visibility:hidden!important}" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
await p.screenshot({ path: "app/opengraph-image.png", clip: { x: 0, y: 0, width: 1200, height: 630 } });
copyFileSync("app/opengraph-image.png", "app/twitter-image.png");
await b.close();
console.log("app/opengraph-image.png + app/twitter-image.png");

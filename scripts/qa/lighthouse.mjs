// Lighthouse, mobile emulation (Lighthouse defaults: Moto G Power, slow 4G, 4x CPU), against the QA server. Three runs,
// median by Performance score. Writes docs/qa/phase8/lighthouse.json and lighthouse.md.
// Run: node scripts/qa/lighthouse.mjs [url]
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import { writeFileSync, mkdirSync } from "node:fs";

const URL_ = process.argv[2] || "http://localhost:3100/";
const OUT = "docs/qa/phase8";
mkdirSync(OUT, { recursive: true });
const runs = [];
for (let i = 0; i < 3; i++) {
  const chrome = await chromeLauncher.launch({ chromeFlags: ["--headless=new", "--no-first-run"], chromePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
  const r = await lighthouse(URL_, { port: chrome.port, output: "json", logLevel: "error" });
  await chrome.kill();
  const lhr = r.lhr, a = lhr.audits, c = lhr.categories;
  const failing = Object.values(lhr.categories).flatMap((cat) => cat.auditRefs.filter((ref) => ref.weight > 0 && a[ref.id].score !== null && a[ref.id].score < 0.9).map((ref) => `${cat.id}:${ref.id} (${a[ref.id].score})`));
  runs.push({
    performance: Math.round(c.performance.score * 100), accessibility: Math.round(c.accessibility.score * 100),
    bestPractices: Math.round(c["best-practices"].score * 100), seo: Math.round(c.seo.score * 100),
    lcpMs: Math.round(a["largest-contentful-paint"].numericValue), cls: +a["cumulative-layout-shift"].numericValue.toFixed(3),
    tbtMs: Math.round(a["total-blocking-time"].numericValue), fcpMs: Math.round(a["first-contentful-paint"].numericValue),
    siMs: Math.round(a["speed-index"].numericValue), lcpElement: a["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? null,
    failing,
  });
  console.log(`run ${i + 1}:`, JSON.stringify(runs.at(-1)));
}
const med = [...runs].sort((x, y) => x.performance - y.performance)[1];
const meta = { url: URL_, at: new Date().toISOString(), lighthouse: (await import("lighthouse/package.json", { with: { type: "json" } })).default.version, emulation: "mobile (Lighthouse default: Moto G Power, slow 4G, 4x CPU throttle)" };
writeFileSync(`${OUT}/lighthouse.json`, JSON.stringify({ ...meta, median: med, runs }, null, 2));
const row = (r) => `| ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${(r.lcpMs / 1000).toFixed(2)} s | ${r.cls} | ${r.tbtMs} ms |`;
writeFileSync(`${OUT}/lighthouse.md`, `# Lighthouse, mobile emulation\n\n${meta.url}, Lighthouse ${meta.lighthouse}, ${meta.at}. ${meta.emulation}. Local QA build (\`npm run start:qa\`), headless Chrome on this Mac; not a real phone.\n\n| | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |\n|---|---|---|---|---|---|---|---|\n| **median** ${row(med)}\n${runs.map((r, i) => `| run ${i + 1} ${row(r)}`).join("\n")}\n\nAudits under 0.9 (median run): ${med.failing.join(", ") || "none"}\n`);
console.log("median", JSON.stringify(med));

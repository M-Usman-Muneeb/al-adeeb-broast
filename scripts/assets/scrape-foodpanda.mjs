import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const LOG_PATH = path.join(ROOT, 'docs', 'qa', 'scrape-foodpanda.log');
fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  fs.appendFileSync(LOG_PATH, line + '\n');
  console.log(line);
}

const BRANCHES = [
  {
    id: 'hussainabad',
    url: 'https://www.foodpanda.pk/restaurant/ro91/al-adeeb-broast-hussainabad',
  },
  {
    id: 'dha',
    url: 'https://www.foodpanda.pk/restaurant/ondr/al-adeeb-broast-dha-ondr',
  },
];

async function main() {
  fs.writeFileSync(LOG_PATH, '');
  log('Starting Foodpanda scrape check...');

  const browser = await chromium.launch({
    headless: true,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  });

  const results = {};

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      locale: 'en-PK',
    });

    for (const branch of BRANCHES) {
      log(`Visiting ${branch.id}: ${branch.url}`);
      const page = await context.newPage();

      // Intercept vendor API JSON if Foodpanda's microfrontend fetches it
      const apiResponses = [];
      page.on('response', async (res) => {
        const url = res.url();
        if (url.includes('vendor') || url.includes('menu') || url.includes('restaurant')) {
          const ct = res.headers()['content-type'] || '';
          if (ct.includes('application/json')) {
            try {
              const json = await res.json();
              apiResponses.push({ url, status: res.status(), json });
            } catch {
              // ignore non-json
            }
          }
        }
      });

      const response = await page.goto(branch.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const status = response ? response.status() : null;
      await page.waitForTimeout(4000);
      const title = await page.title();
      const bodyText = await page.evaluate(() => document.body?.innerText?.slice(0, 1000) || '');

      log(`${branch.id} -> HTTP ${status}, title="${title}"`);
      log(`${branch.id} -> apiResponses captured: ${apiResponses.length}`);

      const blocked =
        status === 403 ||
        status === 429 ||
        /access to this page has been denied|human verification|perimeterx|cloudflare|just a moment|attention required/i.test(
          title + '\n' + bodyText
        );

      if (blocked) {
        log(`${branch.id} -> BLOCKED by anti-bot / WAF (HTTP ${status}, title="${title}"). Stopping without bypass.`);
        results[branch.id] = { blocked: true, status, title, snippet: bodyText.slice(0, 300) };
        await page.close();
        continue;
      }

      // Extract from DOM if not blocked
      const extracted = await page.evaluate(() => {
        // (items: unused; the scrape was blocked before parsing was written)
        // Try common Foodpanda menu selectors
        const sections = document.querySelectorAll('[data-testid="menu-category-section"], section');
        return {
          sectionCount: sections.length,
          h1: document.querySelector('h1')?.innerText || null,
          textSample: document.body?.innerText?.slice(0, 600) || '',
        };
      });

      results[branch.id] = {
        blocked: false,
        status,
        title,
        extracted,
        apiResponseUrls: apiResponses.map((r) => ({ url: r.url, status: r.status })),
      };

      if (apiResponses.length > 0) {
        const rawOut = path.join(ROOT, 'docs', 'qa', `raw-${branch.id}.json`);
        fs.writeFileSync(rawOut, JSON.stringify(apiResponses, null, 2));
        log(`${branch.id} -> saved API responses to ${rawOut}`);
      }

      await page.close();
    }
  } finally {
    await browser.close();
  }

  const outSummary = path.join(ROOT, 'docs', 'qa', 'scrape-summary.json');
  fs.writeFileSync(outSummary, JSON.stringify(results, null, 2));
  log(`Done. Summary at ${outSummary}`);
}

main().catch((err) => {
  log(`ERROR: ${err.stack || err.message}`);
  process.exit(1);
});

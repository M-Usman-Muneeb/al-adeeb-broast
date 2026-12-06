# PROGRESS — append-only ledger (both agents)

Format: `YYYY-MM-DD [claude|gemini] phase N — what changed — next / blockers`. Do not rewrite old lines.

## Log
- 2026-12-06 [setup] Rules, plan, prompts, data seeds written. Phase 0 not started.
- 2026-12-06 [gemini] phase 2 — Added `scripts/assets/scrape-foodpanda.mjs`; both Foodpanda URLs returned HTTP 403 ("Access to this page has been denied", PerimeterX/Cloudflare). Stopped without workaround per prompt. — blocker: Foodpanda anti-bot block; need user-saved HTML/screenshots or `public/source/manual/` assets.
- 2026-12-06 [claude] phase 0 — Next.js 16 (App Router, TS, Tailwind 4, ESLint) merged into repo; added gsap, lenis, three, @react-three/fiber, @react-three/drei, motion (+ @types/three); brand skill copied to .claude/skills; .claude/settings.json denies Read on .env*, node_modules, .next; `npm run dev` + `npm run build` pass; `next dev` auto-appends to AGENTS.md, disabled via next.config.ts (agentRules/agentUpgrade false) — next: Phase 1 design context
- 2026-12-06 [claude] phase 1 — PRODUCT.md refined to current schema (anti-references and voice kept; added light Roman-Urdu + keep-real-wordmark decisions); DESIGN.md drafted (Big Shoulders Display + Instrument Sans, colour tokens as placeholders, spacing/radius, motion rules; dials VARIANCE high/MOTION high/DENSITY low); .gitignore adds settings.local.json + hook.cache.json — next: owner confirms DESIGN.md, then Phase 1 is ticked; colour values wait on Gemini Phase 3 samples
- 2026-12-06 [claude] phase 1 — owner confirmed DESIGN.md (type pairing included); Phase 1 ticked — next: Phase 4 (art direction + scroll script) once Phase 2/3 data and colour samples exist; colour tokens still placeholders
- 2026-12-07 [claude] phase 2 images + phase 3 — downloaded 21 Hussainabad originals + 'logo' (docs/qa/download-originals.log; all 200, no blocks; manual folders were empty): 21/21 matched to menu.json, unmatched items = peri-peri-dip, diet-pepsi (DHA-only, page blocked). Widths 225–1000px (18 are 400px). Web WebP+AVIF in public/images/menu (444 KB total, never upscaled; pepsi/sting/water kept at native 225–265px). rembg cutouts: full-broast, monster-chick, arabian-nuggets (400px source). Palette sampled: red #dd0d01, near-black #160001, cream #fae2be (DESIGN.md + ASSETS.md updated). menu.json `image`/`imageLowRes` set. Phase 3 ticked; Phase 2 left `[~]` (DHA images unreadable) — next: Phase 4, but see Open facts for the missing logo
- 2026-12-07 [claude] phase 4 (in progress) — housekeeping commit a083ee7; compared 7 condensed faces against the real 'KA BOSS' lettering and proposed a type pairing in DESIGN.md (Big Shoulders 900 only + Instrument Sans; Anton as Phase 5 swap test; awaiting owner confirm); 3 hero concepts proposed in chat, no scroll-script yet. Tier C cost check (read-only): Higgsfield balance 10 credits (free plan), 5 s 16:9 clip quotes at 35 credits, so tier C is not affordable without an upgrade — waiting for owner's concept pick
- 2026-12-07 [claude] phase 4 — owner picked Concept 3 + Concept 2's landing beat; wrote docs/scroll-script.md (5 sections + header: scroll ranges, moves, cursor, assets, mobile + reduced-motion fallbacks, budgets; asset list A1–A8 with producing scripts); DESIGN.md pairing marked confirmed; DECISIONS updated (hero, CTA, type) — next: Phase 5 hero spike; needs the real wordmark (owner), glyph-mask step needs fontTools in the venv (ask before install); Hussainabad address and hours still withheld from the page

## REQUESTS (cross-lane; strike through when done)
- (none)

## Open facts (do not invent; owner/user to confirm)
- Hussainabad address differs: Foodpanda says "Plot No. R-1100, Block-3, FB Area, Opp Karachi Haleem Hussainabad"; Google shows "R 916, Town, Main Madni Masjid Rd".
- Closing time: Foodpanda shows late-night window to 03:00; Google summary says 04:00. Opening windows differ by day and branch.
- Monster Chick: Hussainabad page says "crispy chicken fillet with tangy sauce and fresh toppings"; DHA page says "double chicken fillet patty with cheese slice".
- Big Arabian: Hussainabad page repeats the Crispy Chick description (likely copy error); DHA page gives its own.
- Peri Peri Dip appears only on the DHA page.
- Diet drink options differ between pages.
- Phone / WhatsApp number: not found.
- Ratings differ by source (Google 4.7 Hussainabad, 4.9 DHA; Foodpanda ~4.7–4.8). Do not display until `displayRatings` is true.
- Prices: use Hussainabad list prices; DHA Foodpanda shows a 10% auto-discount on the same items.
- 2026-12-07 [advisor] phase 2 (data only) — Gemini was blocked by Foodpanda (HTTP 403, bot protection) and stopped; data/menu.json (23 items) and data/menu-conflicts.md written from the text of both pages. Images still missing: must be saved manually into public/source/manual/ (see docs/ASSETS.md). Phase 2 image part and Phase 3 still open.
- 2026-12-07 [advisor] Gemini dropped. AGENTS.md/CLAUDE.md/PLAN.md/ASSETS.md/START-HERE.md rewritten for Claude only; Gemini files archived in docs/archive/gemini/; new prompt docs/prompts/02-claude-assets.md covers images, processing and palette.
- 2026-12-07 [advisor] images — read 21 Hussainabad menu image URLs + logo URL from the page in the built-in browser (docs/qa/image-urls.json). Native size is 400x400 (low-res: fine for menu cards, not for the hero). DHA page returned HTTP 403 in the browser; not read, not bypassed. Exact descriptions on the Hussainabad page confirm Big Arabian repeats the Crispy Chick text (copy error). Next: Claude downloads originals per docs/prompts/02-claude-assets.md.
- Logo: `ro91-logo.jpeg` from Foodpanda is a 'BROAST KA BOSS' campaign creative (red field, food, custom display lettering; packaging text 'READY FOR THE FLAVOR HIT?'), not a logo mark. No real wordmark/signboard photo yet. Ask owner/user to save one to `public/source/manual/brand/`. 'Broast Ka Boss' may be the brand tagline: `data/brand.json` tagline stays TODO(owner) until confirmed.

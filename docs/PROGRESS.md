# PROGRESS — append-only ledger (both agents)

Format: `YYYY-MM-DD [claude|gemini] phase N — what changed — next / blockers`. Do not rewrite old lines.

## Log
- 2026-12-06 [setup] Rules, plan, prompts, data seeds written. Phase 0 not started.
- 2026-12-06 [claude] phase 0 — Next.js 16 (App Router, TS, Tailwind 4, ESLint) merged into repo; added gsap, lenis, three, @react-three/fiber, @react-three/drei, motion (+ @types/three); brand skill copied to .claude/skills; .claude/settings.json denies Read on .env*, node_modules, .next; `npm run dev` + `npm run build` pass; `next dev` auto-appends to AGENTS.md, disabled via next.config.ts (agentRules/agentUpgrade false) — next: Phase 1 design context
- 2026-12-06 [claude] phase 1 — PRODUCT.md refined to current schema (anti-references and voice kept; added light Roman-Urdu + keep-real-wordmark decisions); DESIGN.md drafted (Big Shoulders Display + Instrument Sans, colour tokens as placeholders, spacing/radius, motion rules; dials VARIANCE high/MOTION high/DENSITY low); .gitignore adds settings.local.json + hook.cache.json — next: owner confirms DESIGN.md, then Phase 1 is ticked; colour values wait on Gemini Phase 3 samples
- 2026-12-06 [claude] phase 1 — owner confirmed DESIGN.md (type pairing included); Phase 1 ticked — next: Phase 4 (art direction + scroll script) once Phase 2/3 data and colour samples exist; colour tokens still placeholders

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

# 06 — Claude Code: hero spike (Phase 5)

Read AGENTS.md, CLAUDE.md, DESIGN.md, PRODUCT.md, docs/ASSETS.md and docs/scroll-script.md (sections 0, 2 "H" and "1", and the asset list A1 to A3).

## Step 0 — fix the script first (three small edits, then commit with the build)
1. Beat 5 headline "Bhook lagi hai? Order karo." breaks PRODUCT.md ("a word, not a sentence"). Rewrite it so it has at most one Roman-Urdu word, e.g. "Hungry? Order abhi."
2. Beat 2 copy "Pick one. Or all three." is wrong: there are two branches. Replace with copy that fits two Order buttons.
3. The status line says "confirmed by owner". It was confirmed by the site builder, not the restaurant owner. Reword.

## Step 1 — build ONLY beat 1 (the hero) plus a minimal header
Scope: Next.js page with the fixed header (wordmark slot clearly marked empty, Menu and Branches anchors, an Order button that opens a plain two-link list: Hussainabad and DHA, from data/brand.json foodpandaUrl; no animation yet, no magnet) and hero beat 1 exactly as the script describes it: BROAST letter windows over the food-only plate, flat red field, positioning line, intro wipe, cursor-reactive plate drift from frame one, per-letter hover (lift, hard ink shadow, capped zoom), scroll drift, touch fallback, prefers-reduced-motion fallback. Do NOT build beat 2 or anything below the hero. Copy comes only from data/brand.json and PRODUCT.md.

## Step 2 — assets (scripts/assets/, logs in docs/qa/)
- A1 and A2: hero-plate.py. After producing the crop, VIEW it and report in the summary what the plate actually shows through the letters (is the burger top or the nuggets box cut off? does any baked lettering survive?). If the crop looks wrong, say so with a screenshot path. Do not invent a fix with generation or inpainting.
- A3: glyph-masks.py needs fontTools. You have my approval to create the venv at scripts/assets/.venv and install fonttools into it, nothing else. Self-host Big Shoulders Display 900 and Instrument Sans (no runtime Google request).
- For screenshots you have my approval to install Playwright and its Chromium into the project only (devDependency). Nothing global.

## Step 3 — verify
- `npm run build` clean.
- Screenshots at 390px and 1440px: first paint, cursor at the left, cursor at the right, one letter hovered. Save to docs/qa/hero/ and view them.
- Swap test from the script: render BROAST in Big Shoulders 900 and Anton beside the real "KA BOSS" lettering crop at 1440 and 390; record the result in DESIGN.md.
- Measure scripting time and frames during a scripted scroll and cursor sweep. Label the numbers as desktop Chromium measurements; do not claim mid-range Android numbers.
- Check LCP, CLS and the byte budgets from the script and report each against its target.
- `npx impeccable detect`, fix findings. Run /impeccable critique and apply only fixes that respect DESIGN.md and the script.

## Step 4 — finish
Commit `[claude] hero spike`, tick Phase 5 in docs/PLAN.md only if its gate is met, append to docs/PROGRESS.md. Summarise in 10 lines or fewer: what works, the measured numbers, anything that looks soft or wrong, and what you would change next. Stop there.

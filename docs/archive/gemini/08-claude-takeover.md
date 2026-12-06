# 08 — Claude Code takes over (after Gemini is dropped)

Run once Gemini has finished its jobs (or when its quota is gone). Run `/clear` first, then paste below the line.

---

Gemini is no longer part of this project. Read AGENTS.md, CLAUDE.md, docs/PLAN.md and docs/PROGRESS.md.

1. Update AGENTS.md: remove the Gemini lane and the "Lanes" split; you now own every path. Keep the git, facts, anti-slop, motion, context-hygiene and install rules. Delete GEMINI.md and .geminiignore only if I confirm. Note in docs/PROGRESS.md that Gemini is dropped.
2. Audit what Gemini produced before building on it: data/menu.json vs data/menu.seed.json (counts, exact prices), data/menu-conflicts.md, data/brand.json (no invented facts), docs/ASSETS.md log vs the files actually on disk, image sizes. List anything missing or wrong; fix what is clearly mechanical, ask me about the rest.
3. Take over remaining Gemini work by phase, as scripts in scripts/assets/ with logs in docs/qa/, never reading images in bulk:
   - Phase 3 leftovers (image optimisation, cutouts, palette) if not finished.
   - Hero frames only if the chosen concept needs a frame sequence.
   - Phase 8 SEO data and Lighthouse runs.
4. Then continue the plan: next unticked phase.

Stop after step 2 and summarise in 10 lines or fewer.

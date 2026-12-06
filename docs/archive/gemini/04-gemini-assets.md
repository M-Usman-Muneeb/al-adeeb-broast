# 04 — Gemini (Hydrogen): asset processing (Phase 3)

Run after Phase 2 has produced public/source/originals/.

---

Read AGENTS.md, GEMINI.md, docs/ASSETS.md. Data and assets lane only. Phase 3 of docs/PLAN.md.

Script everything in scripts/assets/ and log to docs/qa/. Never modify originals.
1. Make web-ready menu images from the originals: WebP (+AVIF), 800px and 400px wide, to public/images/menu/. Do not upscale beyond the original width; if an original is under 600px wide, mark it `low-res` in the log.
2. Background-removed cutouts (rembg in a venv at scripts/assets/.venv) of the 3 best images for Broast, Burger and Nuggets, as transparent PNG/WebP in public/images/cutouts/. Choose by resolution and clean edges; list your picks and why. Do not retouch the food.
3. Sample the brand palette from real brand images (the DHA signboard, logo, social creatives in public/source/). Fill the "Sampled palette" table in docs/ASSETS.md with hex values and sources. Do not guess.
4. Update the log table in docs/ASSETS.md for every derived file.
5. Append to docs/PROGRESS.md; add a REQUEST for Claude listing which images are too small for the hero.

No generated imagery. Report in 10 lines or fewer.

## Quota rules (Gemini budget is limited: this is JOB B of at most 3)
- Write one script per step, run it, read only its summary. Do not view images yourself except the final 3 cutout picks.
- No retouching, no extra assets, no hero work. Stop after the report.

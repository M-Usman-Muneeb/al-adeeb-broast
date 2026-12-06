# 02 — Claude Code: images, processing, palette (Phase 2 images + Phase 3)

Run `/clear` first, then paste everything below the line.

---

Read AGENTS.md, CLAUDE.md, docs/ASSETS.md, docs/PROGRESS.md and data/menu.json. Gemini is dropped; you do this work. Do not bypass Foodpanda's bot protection (see AGENTS.md "Assets and bot protection").

1. Find source images, in this order, and stop at the first that works:
   a. Files the user saved in `public/source/manual/` (hussainabad, dha, brand). Webpage-Complete saves include a `*_files` folder; list image files with sizes, ignore tiny icons and sprites.
   b. `docs/qa/image-urls.json` (already created): download each Hussainabad URL EXACTLY as listed, with no width parameter (native 400x400), plus the logo, with curl to `public/source/originals/hussainabad/<item-id>.<ext>` (logo to `public/source/originals/brand/logo.jpeg`). These are public image-CDN URLs. If any returns 403 or the connection is refused, stop and report; do not retry with other headers. Do NOT download `?width=1600` variants and call them high-res: they are CDN upscales. Mark all 400px originals `low-res` in the log. The DHA page was blocked and is not covered.
   c. Otherwise stop and tell me exactly what to save and where.
2. Copy chosen originals unaltered to `public/source/originals/<branch>/`. Match each to a menu item in data/menu.json by filename/alt text; list anything you could not match instead of guessing.
3. Scripts only (scripts/assets/, logs in docs/qa/): web-ready WebP and AVIF at 800px and 400px to `public/images/menu/`, never upscaling; mark originals under 600px wide as `low-res`.
4. Background-removed cutouts with rembg (Python venv at scripts/assets/.venv) for the 3 best images (a Broast, a Burger, the Nuggets). You may view ONLY those picks to judge edges. Write them to `public/images/cutouts/`. No retouching, no generated imagery.
5. Sample the brand palette from `public/source/manual/brand/` (signboard, logo, creatives): dominant red, near-black, cream, with hex values and which file. Fill the palette table in docs/ASSETS.md and replace the placeholders in DESIGN.md.
6. Set `image` for each matched item in data/menu.json. Fill the log table in docs/ASSETS.md.
7. Append to docs/PROGRESS.md, tick Phase 2 and 3 in docs/PLAN.md only if their gates are met, commit `[claude] assets`.

Report in 10 lines or fewer: images found/matched/unmatched, smallest and largest widths, cutout picks, palette hex values, problems.

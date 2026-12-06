# 02 — Gemini (Hydrogen): menu + brand data (Phase 2)

Run in Gemini CLI (`gemini -m gemini-4-hydrogen`), project root. Can run at the same time as Claude's design work.

---

Read AGENTS.md and GEMINI.md first. You are in the Data and assets lane. Phase 2 of docs/PLAN.md.

Sources (the owner approved using their public content):
- https://www.foodpanda.pk/restaurant/ro91/al-adeeb-broast-hussainabad
- https://www.foodpanda.pk/restaurant/ondr/al-adeeb-broast-dha-ondr

Do this as a script in scripts/assets/ (own package.json; use Playwright if plain fetch returns no menu because the page is JS-rendered):
1. Extract every menu item per branch: name, description, price in Rs., category, image URL.
2. Download each image unaltered to public/source/originals/<branch>/<item-id>.<ext>. Record pixel size and KB.
3. Write data/menu.json using schema: id, category, name, description, priceRs, includes[], tags[], image (path or null), branches[] (which branches list it). Use Hussainabad LIST prices; the DHA page shows 10% auto-discounted prices, so use its struck-through original price. Use data/menu.seed.json to cross-check; flag any difference.
4. Update data/brand.json from the pages: keep existing fields, fill only what the pages state, leave TODO(owner) elsewhere. Do not change `displayRatings`.
5. Write data/menu-conflicts.md listing every disagreement between the two pages (descriptions, items on one branch only, drinks). Do NOT resolve any.
6. Add each downloaded image to the log table in docs/ASSETS.md.
7. Append to docs/PROGRESS.md.

If Foodpanda blocks you, say so and stop; do not try to work around it.
Report in 10 lines or fewer: item counts per branch, image counts and sizes (smallest/largest width), conflicts count, problems.

## Quota rules (Gemini budget is limited: this is JOB A of at most 3)
- Do not print page HTML, JSON blobs or long listings. Write one script, run it, read only its summary line and the files it wrote.
- No exploratory browsing, no re-fetching, no extra features. Do exactly steps 1-7 once.
- If something fails twice, stop and report; do not keep retrying.

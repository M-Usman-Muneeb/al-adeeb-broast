# PLAN — Al Adeeb Broast site

Single agent: Claude Code (ticks phases). Work one phase at a time; stop at each gate.

| # | Phase | Lane | Output | Gate (all must be true) |
|---|---|---|---|---|
| 0 | Scaffold | Claude | Next.js project merged into this folder, deps added | `npm run dev` and `npm run build` work; existing docs/rules files intact |
| 1 | Design context | Claude + you | skills installed, `/impeccable init`, `DESIGN.md` drafted | PRODUCT.md refined; DESIGN.md records fonts, colours (placeholder until sampled), motion principles |
| 2 | Menu and brand data | Claude | `data/menu.json`, `data/brand.json`, `data/menu-conflicts.md`, originals in `public/source/originals/` | item count matches both Foodpanda pages; prices match exactly; conflicts listed, none resolved |
| 3 | Asset processing | Claude | optimised menu images, cutouts, palette samples, `docs/ASSETS.md` log | every asset logged; image sizes reported; palette hex sampled from real images |
| 4 | Art direction + scroll script | Claude | 3 concepts, your pick, `docs/scroll-script.md` | you approved the storyboard; asset needs per beat listed |
| 5 | Hero spike | Claude | hero only: scroll scrub, cursor tilt, mobile + reduced-motion fallback | runs at 390px and 1440px; FPS reported; `npx impeccable detect` clean |
| 6 | Cursor + interaction layer | Claude | custom cursor, magnetic CTAs, hover reveals on menu | desktop-only effects gated; no jank |
| 7 | Remaining sections | Claude | pinned scroll menu, branches, order CTA, footer | all copy from data files; no invented facts |
| 8 | Slop gate, perf, a11y, SEO | Claude | detector clean, Lighthouse mobile reported, JSON-LD, meta | no findings left; scores recorded in `docs/qa/` |
| 9 | Deploy | you | Vercel preview, then production | owner-facing review done |

## Status
- [x] 0 Scaffold
- [x] 1 Design context
- [~] 2 Menu and brand data (data + Hussainabad images done; DHA page blocked, DHA images and the 2 DHA-only items still open)
- [x] 3 Asset processing (tier D cutouts are 400px-source and soft; real wordmark still missing)
- [x] 4 Art direction + scroll script
- [x] 5 Hero spike (desktop Chromium measurements only; plate upscaled, wordmark still missing)
- [ ] 6 Cursor + interaction layer (menu cutout tilt and magnetic Order buttons in beats 4 and 5 built; the old menu hover preview was removed in 7b; custom cursor not built)
- [x] 7 Remaining sections (facts from data files; "Food street, opposite Karachi Haleem" and "Open late" come from PRODUCT.md, as the scroll script says)
- [x] 7b Menu v2 + cart, client only (prompt 08; checkout, backend and kitchen dashboard are prompt 09)
- [x] 7d Menu v4: tight stages (Broast, Burgers, Nuggets), shelves (Dips, Fries, Drinks, Extras), text chips, the tray as the phone bar on the menu (2026-12-08)
- [x] 7c Menu v3 "Build your tray": stages on the red field, tray as the cart, Broast piece glyphs, beat 2 drink and link landing fixes (2026-12-08)
- [x] 8 Slop gate, perf, a11y, SEO (detector 0 at 1440/390/1280x720; Lighthouse mobile 99/100/100/100 in docs/qa/phase8/; axe 0 serious; 14 critique findings left open as owner/design calls, listed in docs/qa/phase8/critique.md)
- [ ] 9 Deploy

Phase 5 needs Phase 3's hero asset.

Ready-to-paste prompts for each phase are in `docs/prompts/`.


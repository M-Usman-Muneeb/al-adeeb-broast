# PLAN — Al Adeeb Broast site

Owner of this file: Claude Code (ticks phases). Work one phase at a time; stop at each gate.

| # | Phase | Lane | Output | Gate (all must be true) |
|---|---|---|---|---|
| 0 | Scaffold | Claude | Next.js project merged into this folder, deps added | `npm run dev` and `npm run build` work; existing docs/rules files intact |
| 1 | Design context | Claude + you | skills installed, `/impeccable init`, `DESIGN.md` drafted | PRODUCT.md refined; DESIGN.md records fonts, colours (placeholder until sampled), motion principles |
| 2 | Menu and brand data | Gemini | `data/menu.json`, `data/brand.json`, `data/menu-conflicts.md`, originals in `public/source/originals/` | item count matches both Foodpanda pages; prices match exactly; conflicts listed, none resolved |
| 3 | Asset processing | Gemini | optimised menu images, cutouts, palette samples, `docs/ASSETS.md` log | every asset logged; image sizes reported; palette hex sampled from real images |
| 4 | Art direction + scroll script | Claude | 3 concepts, your pick, `docs/scroll-script.md` | you approved the storyboard; asset needs per beat listed |
| 5 | Hero spike | Claude (+ Gemini frames) | hero only: scroll scrub, cursor tilt, mobile + reduced-motion fallback | runs at 390px and 1440px; FPS reported; `npx impeccable detect` clean |
| 6 | Cursor + interaction layer | Claude | custom cursor, magnetic CTAs, hover reveals on menu | desktop-only effects gated; no jank |
| 7 | Remaining sections | Claude | pinned scroll menu, branches, order CTA, footer | all copy from data files; no invented facts |
| 8 | Slop gate, perf, a11y, SEO | Claude + Gemini | detector clean, Lighthouse mobile reported, JSON-LD, meta | no findings left; scores recorded in `docs/qa/` |
| 9 | Deploy | you | Vercel preview, then production | owner-facing review done |

## Status
- [x] 0 Scaffold
- [x] 1 Design context
- [ ] 2 Menu and brand data
- [ ] 3 Asset processing
- [ ] 4 Art direction + scroll script
- [ ] 5 Hero spike
- [ ] 6 Cursor + interaction layer
- [ ] 7 Remaining sections
- [ ] 8 Slop gate, perf, a11y, SEO
- [ ] 9 Deploy

Phases 2 and 3 (Gemini) can run in parallel with 1 and 4 (Claude) because the lanes do not overlap. Phase 5 needs Phase 3's hero asset.

Ready-to-paste prompts for each phase are in `docs/prompts/`.

## Gemini budget (limited)
Gemini does at most 3 jobs: A = Phase 2 data + original images, B = Phase 3 asset processing, C (optional, only if needed) = one final batch task. After that Gemini is dropped and Claude Code takes over every lane: see `docs/prompts/08-claude-takeover.md`.

---
name: al-adeeb-brand
description: Use when writing copy, designing UI or motion, choosing assets, or reviewing any part of the Al Adeeb Broast website. Holds the brand voice, anti-slop checklist and motion rules for this project.
---

# Al Adeeb brand skill

Read `PRODUCT.md` for who and why, `DESIGN.md` for type and colour, and `data/*.json` for facts. This skill is the quick checklist.

## Voice
Short, confident, hungry. Fragments beat paragraphs. Use concrete detail (piece counts, spice, crunch, injected, Saudi-style) instead of adjectives. Banned: "Welcome to", "Experience", "elevate", "crafted with passion", "mouth-watering", lorem ipsum.

## Facts
Only from `data/brand.json` and `data/menu.json`. Unknown means `TODO(owner)` and a line in `docs/PROGRESS.md`. Prices are `Rs. 1,050` style and copied exactly. No ratings on screen until `displayRatings` is true.

## Anti-slop checklist (run before finishing UI work)
- [ ] No purple/blue gradients, glass cards or gradient blobs
- [ ] No emoji or icon-in-circle feature rows; no row of three equal cards
- [ ] Not everything centered; layout has a point of view
- [ ] Type choice is deliberate and recorded in `DESIGN.md`
- [ ] Colours come from sampled brand values
- [ ] Every animation has a job; nothing floats or bobs for decoration
- [ ] Copy is specific to Al Adeeb, in the voice above
- [ ] `npx impeccable detect` is clean

## Motion
Lenis + GSAP ScrollTrigger. Cursor effects only with `(hover: hover) and (pointer: fine)`. Touch and `prefers-reduced-motion` get simplified or autoplay fallbacks. No scroll-jacking on mobile. Keep it smooth on a mid-range Android.

## Assets
Originals untouched in `public/source/originals/`. Never present thumbnails as high-res. No generated product imagery unless the user approved it and the log says `generated`.

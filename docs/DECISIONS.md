# DECISIONS — owner: Claude Code (user decides)

## Open
- [ ] Show prices as list prices with a small "prices may vary on apps" note?
- [ ] One signature Three.js element, or skip. (Heat specks are now a 2D canvas, below.)
- [ ] Display ratings? (blocked until sources agree)

## Decided
- Stack: Next.js + Tailwind + gsap/ScrollTrigger + lenis + motion; three/R3F for one element only.
- Facts come only from `data/*.json`.
- Anti-slop rules in `AGENTS.md` are binding.
- 2026-12-06 Roman-Urdu: light (Latin script, seasoning only).
- 2026-12-06 Wordmark: the real logo/signboard lettering is kept as supplied; sourced in Phase 3.
- 2026-12-06 Type (confirmed): Big Shoulders Display + Instrument Sans. See `DESIGN.md`.
- 2026-12-07 Hero: Concept 3 "Through the Letters" (BROAST as letter windows over a food-only crop of the campaign image), tier D. Cursor-reactive from frame one (lerped counter-drift, per-letter hover), touch and reduced-motion fallbacks. Second beat from Concept 2: letters part like shutters, Full Broast, Monster Chick and Arabian Nuggets land as hard-edged cutouts with baked hard offset shadows, ends on per-branch Foodpanda Order buttons. Tier C rejected (Higgsfield balance 10 credits; a 5 s clip quotes 35). Tier B Three.js element not in the script. See `docs/scroll-script.md`.
- 2026-12-07 Type pairing confirmed: Big Shoulders Display 900 + Instrument Sans; Phase 5 swap test against Anton.
- 2026-12-07 Primary CTA: "Order on Foodpanda" per branch, no call/WhatsApp (no numbers exist).
- 2026-12-07 Hero letters: variant B, flat cream. Plate images and the A/B switch removed.
- 2026-12-07 Body face: Schibsted Grotesk replaces Instrument Sans (see `DESIGN.md`).
- 2026-12-07 Heat: a 2D canvas of at most 60 hard-edged specks, cursor movement only. No Three.js.
- 2026-12-07 The four dish shadows are drawn by the page (CSS mask of the same image) instead of baked, so they can shift on hover.
- 2026-12-07 Beat 2 is "the exploded meal" (replaces the shutters-and-landing beat). The box's buns are masked out so they can fly; one garlic dip stays in the box (removing it left a hole) and one flies, so the count stays 2. The drink is an add-on: "Add a drink, Rs. 150", placed apart from the meal (revised the same day).
- 2026-12-07 Phase 7 build: menu is server-rendered sections with a CSS sticky column (no second ScrollTrigger pin); hover preview, tap-to-expand, reveals and magnet are plain code plus GSAP quickTo (no `motion` library). Small text on hover sits on `--red-deep`.

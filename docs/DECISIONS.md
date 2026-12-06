# DECISIONS — owner: Claude Code (user decides)

## Open
- [ ] Hero technique: tier D layered cutouts (baseline) vs tier C scrubbed sequence (needs approved generated clip). See `docs/ASSETS.md`.
- [ ] Roman-Urdu flavour in microcopy: none / light / heavy.
- [ ] Primary CTA: "Order on Foodpanda" per branch. Add call/WhatsApp only when a number exists.
- [ ] Show prices as list prices with a small "prices may vary on apps" note?
- [ ] One signature Three.js element: spice/heat particles reacting to cursor, or skip.
- [ ] Display ratings? (blocked until sources agree)

## Decided
- Stack: Next.js + Tailwind + gsap/ScrollTrigger + lenis + motion; three/R3F for one element only.
- Facts come only from `data/*.json`.
- Anti-slop rules in `AGENTS.md` are binding.

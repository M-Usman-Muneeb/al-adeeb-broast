# PRODUCT.md — Al Adeeb Broast

<!-- impeccable:product-schema 1 -->

Surface: **brand** (marketing site with a menu), not an app UI.

## Platform

web

## Stack

Next.js (App Router) + TypeScript + Tailwind; gsap/ScrollTrigger + lenis for scroll, `motion` for UI transitions, `three`/R3F for one signature element only. Deploy target: Vercel. Decided by the owner (see `AGENTS.md`, `docs/DECISIONS.md`).

## Users

- Karachi late-night and family fast-food crowd, students, groups sharing a Half or Full Broast.
- Almost all on a phone, often arriving from Foodpanda or Google Maps. Decisions are quick: what is it, how much, where, how do I order.

## Product Purpose

Al Adeeb Broast sells Saudi-style spicy injected broast, burgers and nuggets in Karachi. Branches: Hussainabad (food street, opposite Karachi Haleem) and DHA (Badar Commercial). Open late. The site has three jobs:

1. Make the broast look and feel unmissable (scroll- and cursor-driven hero).
2. Show the real menu with correct prices (`data/menu.json`).
3. Get people to order or find a branch in two taps: Foodpanda link per branch; call/WhatsApp only when `data/brand.json` has a number.

Success: someone on a mid-range phone scrolls, wants broast, and taps Order within a few seconds, and a designer would not guess it was AI-generated.

## Positioning

Saudi-style spicy *injected* broast: the spice goes inside the chicken, not just on the crust. Reviewers repeatedly compare it to Al Baik; the pull is injected, spicy, juicy chicken. Say "injected" and show it; do not borrow the competitor's name in copy.

## Operating Context

- Two branches with separate Foodpanda listings; ordering happens off-site on Foodpanda. The site is the persuader and the finder, not a checkout.
- Late-night trade: hours run past midnight (exact hours unverified, see Open facts in `docs/PROGRESS.md`).
- Owner is not available for photos or video. Assets come from the brand's public online content (`docs/ASSETS.md`).

## Capabilities and Constraints

- Facts come only from `data/brand.json` and `data/menu.json`. Unknown is `TODO(owner)`. Open conflicts (addresses, hours, some item descriptions, phone/WhatsApp, ratings) are tracked in `docs/PROGRESS.md`.
- Prices copied exactly, formatted `Rs. 1,050`. Ratings hidden until `displayRatings` is true.
- No phone or WhatsApp number exists yet, so there is no call/WhatsApp CTA.
- Undecided (`docs/DECISIONS.md`): hero technique (tier D layered cutouts vs tier C scrubbed sequence), prices-may-vary note, the one Three.js element, ratings display.

## Brand Commitments

- **Wordmark: keep it.** Al Adeeb has a real logo/signboard lettering. The site uses the real mark as supplied (sourced in Phase 3, logged in `docs/ASSETS.md`), never a retyped imitation. Typography elsewhere must sit well beside it.
- Palette: signboard red, near-black, warm cream, sampled from real brand images (never invented).
- **Language: light Roman-Urdu** (decided 2026-12-06). English carries the copy; a few Karachi words as seasoning in microcopy and one or two headlines. Latin script only; no Urdu script layout needed.

## Voice

Confident, hungry, short. Punchy fragments over paragraphs. Concrete (piece counts, spice, crunch, "injected") over adjectives. No hype clichés. Roman-Urdu is seasoning, never a gimmick: a word, not a sentence, and only where a Karachi reader would say it that way.

## Anti-references (do NOT look like)

- Generic fast-food chain templates and aggregator-app (Foodpanda-style) layouts.
- Purple/blue SaaS landing pages, glassmorphism, gradient blobs.
- Stock "restaurant theme" with a centered hero and three feature cards.

## Visual direction (starting point, not final)

Signboard red, near-black, warm cream. Heavy, characterful display type with a plain readable body face. Big food, tight crops, hard edges, motion that feels physical (assembly, spice, heat). Exact colours are sampled from real brand images and recorded in `DESIGN.md`. Full system in `DESIGN.md`.

## Evidence on Hand

- `data/menu.seed.json`, `data/brand.json`: seed facts only (two branches, Foodpanda URLs, social handles, rating figures marked not for display).
- Foodpanda product thumbnails and public brand pages (to be sourced in Phase 2/3). No owner photography, no testimonials, no awards, no founding year, no phone/WhatsApp: none may be fabricated.

## Product Principles

1. Food first: the broast is the hero of every screen; type and motion serve it.
2. Two taps to order or find a branch, on a phone, from any scroll position.
3. Only true facts on screen; a gap is a `TODO(owner)`, never a guess.
4. Motion is physical and purposeful (heat, assembly, spice); nothing decorative, nothing that blocks a hungry thumb.
5. Looks hand-made for Al Adeeb, not assembled from a template.

## Accessibility & Inclusion

Mid-range Android on mobile data is the baseline: no layout shift, light assets, legible contrast on red. `prefers-reduced-motion` and touch devices get simplified or autoplay fallbacks; never scroll-jack on mobile. Keyboard-reachable order links.

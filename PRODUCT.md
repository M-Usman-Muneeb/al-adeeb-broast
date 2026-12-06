# PRODUCT.md — Al Adeeb Broast

Surface: **brand** (marketing site with a menu), not an app UI.

## What it is
Al Adeeb Broast sells Saudi-style spicy injected broast, burgers and nuggets in Karachi. Branches: Hussainabad (food street, opposite Karachi Haleem) and DHA (Badar Commercial). Open late. Reviewers repeatedly compare the broast to Al Baik; the pull is the injected, spicy, juicy chicken.

## Audience
- Karachi late-night and family fast-food crowd, students, groups sharing a Half or Full Broast.
- Almost all on a phone, often arriving from Foodpanda or Google Maps. Decisions are quick: what is it, how much, where, how do I order.

## Job of the site
1. Make the broast look and feel unmissable (scroll and cursor-driven hero).
2. Show the real menu with correct prices (`data/menu.json`).
3. Get people to order or find a branch in two taps: Foodpanda link per branch; call/WhatsApp only when `data/brand.json` has a number.

## Voice
Confident, hungry, short. Punchy fragments over paragraphs. Concrete (piece counts, spice, crunch, "injected") over adjectives. No hype clichés. Language: English first; light Roman-Urdu flavour is an open decision (`docs/DECISIONS.md`).

## Anti-references (do NOT look like)
- Generic fast-food chain templates and aggregator-app (Foodpanda-style) layouts.
- Purple/blue SaaS landing pages, glassmorphism, gradient blobs.
- Stock "restaurant theme" with a centered hero and three feature cards.

## Visual direction (starting point, not final)
Signboard red, near-black, warm cream. Heavy, characterful display type with a plain readable body face. Big food, tight crops, hard edges, motion that feels physical (assembly, spice, heat). Exact colours are sampled from real brand images and recorded in `DESIGN.md`.

## Content truth
Facts come only from `data/brand.json` and `data/menu.json`. Open conflicts (addresses, hours, some item descriptions) are tracked in `docs/PROGRESS.md`.

## Success looks like
Someone on a mid-range phone scrolls, wants broast, and taps Order within a few seconds, and a designer would not guess it was AI-generated.

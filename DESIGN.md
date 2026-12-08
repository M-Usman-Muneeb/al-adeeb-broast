# DESIGN.md — Al Adeeb Broast

Status: **Confirmed by owner 2026-12-06 (Phase 1).** Colour values sampled 2026-12-07 (Phase 3). Header and hero built (Phase 5).

Mode: Persuade (marketing + menu). Surface: brand, mobile-first.

## Dials (design-taste-frontend)

| Dial | Setting | What it means here |
|---|---|---|
| VARIANCE | high | Asymmetric, off-grid compositions; crops that bleed off the edge; scale jumps between sections. Not everything centred. |
| MOTION | high | Scroll-scrubbed hero, cursor-reactive tilt/magnet, physical reveals. Each motion has a job (see Motion). |
| DENSITY | low | One idea per screen, big food, few words, generous negative space. The menu is the only dense surface and still breathes. |

## Type decision

No default stack. Neither face is on the detector's overused list (`npx impeccable detect`, 2026-12-07). Both are self-hosted with `display: swap`: the display face through `next/font/local` (one 900 file), the body face through `next/font/google` (fetched at build, no runtime Google request).

**Display: Big Shoulders Display (700 / 800 / 900).**
- Why: a tall, condensed, hard-edged grotesque that reads like painted/cut signboard lettering, which suits a food-street broast stall and sits well beside a real signboard wordmark without imitating it. Condensed means huge headlines fit a 390px phone in one or two lines, and the heavy weights hold up on red and on photo crops. Digits are strong, so it also sets prices (`Rs. 1,050`).
- Use: headlines, section numbers, prices, item names on the pinned menu. Uppercase, line-height 0.86–0.92, tracking -0.005em to +0.01em. Never below ~28px; never for body.

**Body: Schibsted Grotesk (400 / 500 / 600).** Chosen 2026-12-07 over Instrument Sans, which the detector lists as overused.
- Why: tested against Instrument Sans, Hanken Grotesk and Familjen Grotesk on the hero strip, a price tag and 14 / 16 / 18px lines at 1x and 2x (`scripts/qa/body-font-test.mjs`). Schibsted has the tallest x-height of the four (53 of 100, against 51, 49 and 50) and the clearest word spacing at 14px; Familjen sets too tight at 14px and Hanken reads light. It runs about 2 to 3 percent wider than Instrument Sans, which every strip, tag and bottom-bar label still fits. Latin only, which is all that light Roman-Urdu needs.
- Use: descriptions, addresses, microcopy, buttons (600, sentence case). Base 17px / 1.5; max measure ~52ch.

**Scale** (fluid, `clamp`): display-xl 4.5–11rem · display-l 3–6.5rem · display-m 2–3.5rem · body-l 1.25rem · body 1.0625rem · label 0.8125rem (caps, +0.08em, Schibsted Grotesk 600).
Hierarchy by scale and weight contrast (at least 3:1 between display and body size), not by colour.

**Pairing check against the real lettering (2026-12-07, CONFIRMED by owner; Phase 5 swap test run, result below).**
The campaign creative (`public/source/originals/brand/logo.jpeg`) sets "BROAST KA BOSS" in a custom, very heavy, tall condensed grotesque: flat terminals, racetrack-shaped O and S counters, tight spacing; "BROAST" itself is an interlocked ligature (the O and A stack inside the R-S-T frame). I rendered "KA BOSS" in Big Shoulders Display 900, Anton, League Gothic, Bebas Neue, Barlow Condensed 800, Oswald 700 and Saira Extra Condensed 900 beside the real crop and compared them.
- Closest in structure: Big Shoulders Display (same tall condensed build, flat terminals, racetrack O). It is visibly lighter than the real lettering at weight 900.
- Closest in weight: Anton, but its proportions are shorter and it is among the most common condensed faces on the web, so it would not stand apart from a template.
- Too light, too round or too wide: League Gothic, Bebas Neue, Barlow Condensed, Oswald, Saira.
Proposed pairing, replacing the earlier weight range:
- **Display: Big Shoulders Display, weight 900 only** (drop 700/800 for headings; 800 allowed for small price labels). Role: everything we set ourselves. It does not match the real lettering and is not meant to stand in for it; it is kept for its tall, narrow build (swap test below).
- **Body:** a plain grotesque against a heavy condensed face (Schibsted Grotesk, see above).
- **The real lettering is the mark, never retyped.** The BROAST interlock is used only as the supplied raster (or a traced vector if the owner supplies one). Our display type never appears at the same scale and colour as the real lettering in one view; where they meet, ours is at least 2x smaller.
- **Swap test result (Phase 5, 2026-12-07; `docs/qa/hero/swap-test-1440.png`, `swap-test-390.png`):** **neither Big Shoulders Display 900 nor Anton matches the real lettering.** The real letters have rounded, pill-shaped counters and an interlocked BROAST that neither face has; Anton is heavier with very tight counters. Big Shoulders is kept because its tall, narrow letters fill the hero as flat cream shapes and fit BROAST on one line, not because it matches. **The real wordmark file is still needed.**
- Packaging text on the creative ("READY FOR THE FLAVOR HIT?") uses a different, stylised italic-leaning condensed face. It is not part of the system and is not reproduced.

**Wordmark:** the real Al Adeeb logo/signboard lettering is used as supplied, never retyped (PRODUCT.md, Brand Commitments). Phase 3 sources it. Until then, the name set plainly in the body face, weight 600, in the header (decided 2026-12-07, hero v3), never an imitation of the lettering.

**Roman-Urdu seasoning:** set in the same faces (Latin script). Never faux-Urdu fonts or pseudo-Arabic styling.

## Colour system (sampled 2026-12-07)

Three families only, sampled from the real brand creative (`public/source/originals/brand/logo.jpeg`); log in `docs/ASSETS.md`. The red comes from a campaign creative, not a photographed signboard: re-sample if a signboard photo is saved to `public/source/manual/brand/`. Do not invent other hex values.

| Token | Role | Value | Source |
|---|---|---|---|
| `--red` | Signboard red: primary surface and accent, CTA fill | `#dd0d01` | campaign creative red (`docs/ASSETS.md`) |
| `--red-deep` | Pressed/hover and shadow side of red, one step darker | `#ab0a01` | derived: 75% red + 25% ink |
| `--flame` | Flame orange: hero flame bands only, never text | `#fb4402` | bright end of the creative's flame swirl (`docs/ASSETS.md`) |
| `--ink` | Near-black: dark sections, body text on cream | `#160001` | BROAST lettering, same creative |
| `--cream` | Warm cream: light sections, text on dark/red | `#fae2be` | KA BOSS lettering, same creative |
| `--cream-dim` | Cream at reduced emphasis for secondary text on ink | `#b69e85` | derived: 70% cream + 30% ink |

Rules:
- Tinted neutrals only: no pure `#000` / `#fff`. Ink and cream carry the warm cast of the brand.
- Red is the loudest thing on screen, used for one thing at a time (a section field, a CTA, a price) rather than sprinkled.
- **Page sequence (decided 2026-12-08, critique F8):** red never runs unbroken from the first screen to the last. Hero, beat 2 and menu are red fields (the menu carries ink rails, chips, labels and the tray); **Branches is a cream field** (an ink card and a red-deep card on it); the final line is red again; **the footer is ink** with a 2px cream rule off the red. So the page reads red → cream → red → ink.
- **Measured balance** (`scripts/qa/colour-balance.mjs` + `scripts/assets/colour-share.py`, full page, finished states, pixels nearest each swatch): 1440: red and flame 63%, cream 15%, ink 10%, other (food photography) 11%. 390: red 60%, cream 13%, ink 10%, other 16%. The original target (60 ink/cream : 30 red : 10 food) stays the direction for new sections; this brand's signboard red is the field, so red will stay the majority.
- Sections alternate between full-bleed red, ink and cream fields; hard edges between them, no gradients, no blobs, no glass.
- Body text contrast at least 4.5:1, large display text at least 3:1. Measured: cream on red 4.04:1 and ink on red 3.99:1, so on `--red` use them for large display text only (3:1 passes). Small text on a red field sits on `--red-deep` instead (cream on red-deep 6.01:1). Cream on ink 16.1:1; ink on cream 16.1:1; cream-dim on ink 7.95:1.
- Focus ring: cream on dark/red, ink on cream, 2px offset 2px, always visible.
- Banned: purple, indigo, blue-to-pink gradients, blurred blobs, glassmorphism.

## Spacing, radius, shape

- Space scale on a 4px base: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 144 · 224. Section padding runs large (96–224px vertical desktop, 64–96px mobile) for DENSITY low.
- Equal outer edges: content sits on a 12-column desktop / 4-column mobile grid with the same gutter on left and right; asymmetry comes from where things sit on the grid and from bleed, not from uneven margins.
- Radius: hard edges. 0 by default; 2px max on small controls. No pills, no soft cards, no circles-around-icons.
- Borders: 2px solid ink or cream for structure (menu rows, branch blocks). No drop-shadow elevation; depth comes from overlap, scale and colour fields.
- Layout: no row of three equal cards, no centred hero + subtitle + button stack. Prefer one dominant block + one small block per screen, offset; the menu uses a pinned list/preview split, not a card grid.
- Tap targets at least 48px; primary Order CTA reachable from the thumb zone and from every section.

## Motion principles

Dials: MOTION high, but every motion earns its place. Stack: Lenis (smooth scroll) driving GSAP ScrollTrigger; `motion` for UI state transitions; Three.js only for the single signature element.

**What moves (and why)**
- Hero: scroll scrubs the broast (layered cutout parallax or frame sequence per `docs/DECISIONS.md`), so scrolling feels like heating/assembling it. Job: make the food the event.
- Section reveals: headlines and food enter once, from a hard edge (clip/translate), on first view. Job: guide the eye to the next thing.
- Cursor (desktop, `(hover: hover) and (pointer: fine)` only): hero tilt/parallax, magnetic pull on the Order CTA, menu cutouts tilt toward the cursor (max 6 degrees). Job: make the page feel physical and responsive.
- Menu (v3 "Build your tray", 2026-12-08): one stage per category on the red field; switching items slides the new picture and name in from the side of travel (200ms, transform and opacity, instant under reduced motion); Add drops a copy of the cutout onto its slot in the tray along the bottom (400ms fly, 180ms landing, transform only). Dialogs (picker, drawer, checkout) are ink with cream type and slide in 280ms. Job: keep the menu in the hero's world and make adding feel like filling a tray. Detail in `docs/scroll-script.md`, beat 3.
- Hero: three cursor depths (small items most, dishes less, the word least and the other way), dish tilt with a shadow that shifts away, and cursor-spawned heat specks on a 2D canvas (`docs/DECISIONS.md`). Detail in `docs/scroll-script.md`, beat 1.
- Beat 2: the Half Broast box lifts out of the hero and, pinned (sticky on touch), comes apart into its listed parts with ink leader lines and hard-edged labels. Job: show what the price buys. Detail in `docs/scroll-script.md`.
- Optional single Three.js element, only if approved in `docs/DECISIONS.md`.

**What never moves**
- No idle floating, bobbing, pulsing, looping shimmer or auto-rotating decoration.
- Body copy, addresses, branch details and the Order CTA never animate position after entering; they are readable and tappable at all times. One exception (2026-12-07): a hero price tag is pinned to its dish and travels with it (cursor depth, scroll drift); it never moves on its own.
- Nothing hijacks scroll on touch devices; no horizontal scroll-jacking; native scroll stays native on mobile.
- No parallax or tilt on touch. No animation that delays access to Order or a branch.

**Easing and duration**
- Default entrance: `cubic-bezier(0.22, 1, 0.36, 1)` (expo-out; GSAP `expo.out`). Exit/reverse: `cubic-bezier(0.64, 0, 0.78, 0)` (expo-in), shorter.
- Hard snap (price flips, hover underlines): `cubic-bezier(0.2, 0, 0, 1)`, 120–180ms.
- Micro-interactions 120–200ms. UI transitions 240–400ms. Section reveals 600–900ms, stagger 60–90ms. Hero scrub has its own smoothing (ScrollTrigger `scrub` 0.6–1) instead of a fixed duration.
- Lenis: `lerp` ≈ 0.1, wheel multiplier default; disabled on touch (native scroll) and when reduced motion is requested.
- Animate `transform` and `opacity` only. No layout-property animation; reserve space (aspect-ratio boxes) so there is no layout shift.

**Fallbacks (non-negotiable)**
- `prefers-reduced-motion: reduce`: no scrub, no parallax, no tilt, no reveal travel; fade-or-instant states and a static hero poster.
- Touch / coarse pointer: simplified hero (poster + short autoplay or light layered fade), cursor effects off.
- Low-end budget: mobile hero set under ~2.5 MB, desktop under ~6 MB (`AGENTS.md`); frames lazy-loaded after poster; hero LCP under 2.5 s.

## Anti-slop gate for this system

Checklist lives in `.claude/skills/al-adeeb-brand/SKILL.md`. Before committing UI: `npx impeccable detect` clean, no default fonts (the Arial/Geist leftovers in `app/globals.css` and `app/layout.tsx` are scaffold defaults and are replaced when UI work starts), every colour from the table above.

## Open items before this is final

1. ~~Owner confirms type pairing~~ confirmed (Phase 1; swap test run in Phase 5).
2. ~~Colour table filled~~ done 2026-12-07; re-sample if a real signboard photo arrives.
3. Real wordmark asset still missing: the file fetched as `logo.jpeg` is a campaign creative, not a mark. Needs a saved logo/signboard photo in `public/source/manual/brand/`.
4. Hero tier (D vs C) and the Three.js element decided in `docs/DECISIONS.md` (Phase 4).

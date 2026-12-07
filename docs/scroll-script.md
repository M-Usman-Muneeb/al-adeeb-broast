# SCROLL SCRIPT — Al Adeeb Broast home page

Status: written 2026-12-07 for Phase 4. Direction picked by the site builder (the person commissioning the site), not yet seen by the restaurant owner: **Concept 3 "Through the Letters"** plus a second beat borrowed from Concept 2. Type confirmed: Big Shoulders Display 900 + Instrument Sans (`DESIGN.md`), with the Phase 5 swap test against Anton.
Beat 1 and the header are built (Phase 5); nothing below the hero. Facts only from `data/brand.json` and `data/menu.json`. Anything not there is `TODO(owner)`.

## 0. Rules this script obeys

- Scroll: Lenis on fine-pointer desktop only, synced to GSAP ScrollTrigger. Touch devices keep native scroll (no Lenis, no scroll-jacking). Mobile uses CSS `position: sticky` plus scroll-linked transforms instead of ScrollTrigger pinning.
- Cursor effects only under `(hover: hover) and (pointer: fine)`. Touch gets scroll- or tap-driven equivalents. `prefers-reduced-motion: reduce` gets a static, fully readable page.
- Animate `transform` and `opacity` only. Reserve every image box (aspect-ratio) so CLS is 0.
- Every motion has a job (named in each beat). Nothing idles, floats or loops.
- Easing from `DESIGN.md`: entrance `cubic-bezier(0.22, 1, 0.36, 1)`, fall/exit `cubic-bezier(0.64, 0, 0.78, 0)`, hard snap `cubic-bezier(0.2, 0, 0, 1)` 120–180ms. Cursor lerp: `gsap.quickTo` duration 0.6, `power3.out` (about 0.08 per frame).
- Colours: `--red #dd0d01`, `--red-deep #ab0a01`, `--ink #160001`, `--cream #fae2be`, `--cream-dim #b69e85`. Text on `--red` is large display only; small text on red sits on `--red-deep`.

## 1. Page map

| # | Section | Scroll range (desktop, from page top) | Pinned? | Job |
|---|---|---|---|---|
| H | Header + Order access | fixed, always | no | Order in two taps from anywhere |
| 1 | Hero: Through the Letters | 0 to 150vh | pinned 100vh to 150vh | Make the food unmissable; cursor-reactive from frame one |
| 2 | Letters open, dishes land, Order | 150vh to 450vh | pinned 300vh | Turn the poster into an order moment |
| 3 | Menu | 450vh to about 1050vh | pinned on desktop | Real menu, real prices |
| 4 | Branches | about 1050vh to 1250vh | no | Where, and order per branch |
| 5 | Final Order + footer | about 1250vh to end | no | Last tap; socials |

Mobile page length is about 60 percent of desktop because nothing is pinned. Ranges below give desktop vh and mobile equivalents.

## 2. Beats

### H. Header and Order access (fixed)
- **On screen:** "Al Adeeb Broast" in plain body type (Schibsted Grotesk 600) at left (the real wordmark is not supplied yet; this is the name in body type, not an imitation of the lettering), anchors "Menu" and "Branches", and an **Order** button at right. On mobile the header button is replaced by a fixed bottom bar with **two direct links**, "Order Hussainabad" and "Order DHA", ink on cream, 56px tall.
- **Order behaviour (desktop header):** opens a hard-edged two-option panel: "Hussainabad" and "DHA", each linking to its `foodpandaUrl` from `data/brand.json`. No phone or WhatsApp option (both null).
- **Moves:** nothing at rest. Panel opens with a 240ms clip-path wipe (UI transition, `motion`; not built yet). Header hides on scroll down inside pinned beats 1 and 2, returns on scroll up (not built yet).
- **Cursor (desktop):** Order button magnetic: pull 0.25 within a 90px radius, `quickTo` 0.5s. Phase 6.
- **Reduced motion:** panel opens instantly. **Touch:** bar always visible.
- **Budget:** 0 images; JS shared; no layout shift (bar height reserved on mobile via `padding-bottom` on body).

### 1. Hero: food breaking out of the word (first screen)
Replaces the v1 letters-only hero, which showed food only as fragments, left the top third empty and carried no utility.

**Layers, back to front**
1. Field: flat `--red` with hard-edged flame bands (SVG): `--flame` tongues behind the dishes, sinking into a `--red-deep` base behind the word. Flat fills, no blur, no gradients.
2. Small items at back depth.
3. **BROAST**, Big Shoulders Display 900 shapes in flat `--cream` with a hard `--ink` offset shadow (variant B, chosen 2026-12-07; the letter-window plate is removed).
4. Whole dishes breaking out of the top edge of the word: Half Broast box (largest, centre), Monster Chick (left), Big Arabian over Arabian Nuggets (right). Stacked so each cut edge hides behind its neighbour. No letter has more than about 13 percent of its box covered.
5. Small items, 4 on desktop (fries tray, garlic dip, fries-and-Pepsi cup, Dew), Dew only on phones; long side 120 to 220 CSS px, never above native resolution. The garlic dip also hides the burger's straight cut.
5b. **Price tags**, one per large dish: hard-edged `--ink` label, item name (body face, caps) and list price (Big Shoulders 900) from `data/menu.json`: Half Broast Rs. 1,900, Monster Chick Rs. 1,050, Big Arabian Rs. 900, Arabian Nuggets Rs. 900. Phones show the three dishes they display.
6. **Info strip**, cream with ink text: "Saudi-style spicy injected broast. Karachi." · "Open late" (no hours: unverified) · "Order Hussainabad" and "Order DHA" (desktop; phones use the bottom bar).

- **Fit:** the dishes and word sit on a fixed-ratio scene limited by width and height, so the strip is on the first screen at 1920, 1440, 1280x720, 390 and 360x740.
- **Mobile:** stacked BRO / AST; Half Broast, Monster Chick, Arabian Nuggets and the Dew bottle only (the rest are not downloaded); strip without buttons, which live in the bottom bar.
**Motion** (approved brief, 2026-12-07)
- **Intro, once** (CSS, so it starts at first paint and ends visible without JS): letters wipe up from the baseline, 60ms apart; then dishes and small items drop in, 80ms apart, 600 to 900ms on the entrance curve; price tags snap in last (150ms). The Half Broast box drops without fading, so it still counts as the largest paint. Plays on every device without reduced motion.
- **Cursor depth** (fine pointer): three layers, lerped with `quickTo` 0.6s, written to each element. At 1354px scene width: small items up to 18 x 12px against the cursor, dishes 10 x 6px against it, the word 5 x 3px with it. The garlic dip moves with the dishes, not the small items, because it covers the burger's straight cut.
- **Dish hover:** tilt up to 6 degrees toward the cursor, the hard shadow shifts the other way, the price tag pops (140ms snap). Neighbours do not move. Hit test is on the cutout's alpha, so empty corners do not count.
- **Letter hover:** lift 10px, longer hard ink shadow.
- **Heat:** up to 60 hard-edged `--cream` and `--flame` squares on a canvas, spawned only by cursor movement over the stage, gone within 0.7s. The loop stops when the last one dies. Nothing idles.
- **Scroll:** while the hero leaves, pieces drift up at different rates (desktop px: nuggets 54, sandwich 66, box 72, burger and dip 104, fries 40, drinks 140 to 170; phones proportionally less). Stacked neighbours stay close in rate so no cut edge shows.
- **Touch:** scroll drift only; tapping a dish pops its tag. No letter tap, no tilt, no specks.
- **Reduced motion:** fully static. Hover or tap shows a hard outline (cream round a dish; an ink gap and cream ring round a letter).

- **Assets:** A9 (A1 and A2, the plates, removed 2026-12-07).
- **Budget:** images <= 200 KB for the beat (measured without the plate: 89 KB desktop, 62 KB phones). Hero interaction script <= 4 KB gz. CLS 0 target. LCP element is the Half Broast cutout (preloaded).

### 2. Letters open, dishes land, Order (150vh to 450vh, pinned 300vh)
> Not built. Written before the layered hero: it refers to letter windows and repeats dishes beat 1 now shows. Rewrite and approve before building.
Progress is the pin's 0 to 100 percent. The pinned stage holds the hero word in the middle of a `--red` field.

| Progress | What happens |
|---|---|
| 0 to 15 | Hold. The hero word is still fully cursor-reactive (drift and letter hover continue). Job: let the person play before it changes. |
| 15 to 45 | **Letters open.** The six letter windows part like shutters: B, O, S translate up -110vh, R, A, T translate down +110vh, staggered 40ms of scroll apart, each carrying its image so nothing is stretched. Behind them, three flat hard-edged flame bands (SVG, `#fb4402` / `#dd0d01` / `#ab0a01`) slide in from the left over the plain red. Job: reveal the stage; no scaling, so the 1280px plate is never upscaled (a push-through zoom was rejected for softness). |
| 45 to 85 | **Three dishes land**, one after another, 13 percent each: **Full Broast**, **Monster Chick**, **Arabian Nuggets** (all in `data/menu.json`). Each drops from above on the fall curve (`cubic-bezier(0.64,0,0.78,0)`, scrubbed), stops dead (no bounce), and on landing a hard `--ink` offset shadow 14px x 14px snaps in (time-based, 120ms). A label wipes in beside it: name in Big Shoulders 900, price in Big Shoulders 800 (`Rs. 3,500`, `Rs. 1,050`, `Rs. 900`). Job: show the three flagship items and their real prices as objects, not cards. |
| 85 to 100 | **Order lands.** Two hard-edged buttons rise from the bottom edge, left side, stacked tight: "Order on Foodpanda: Hussainabad" and "Order on Foodpanda: DHA". Copy line above: "Two branches. Pick yours." Hold to the end of the pin. |

- **Composition (desktop):** diagonal, not a row of three equal cards. Full Broast largest, lower left, overlapping the flame bands; Monster Chick higher, centre-right, partly overlapping Full Broast; Arabian Nuggets smallest, right edge, lowest. Size ceiling is the 400px source: displayed at most 400 / 360 / 340 CSS px. Labels set large so the type carries the scale the photos cannot.
- **Cursor (desktop, fine pointer):** a landed dish tilts up to 6 degrees toward the cursor (perspective plane, `quickTo` 0.6s) and its hard shadow shifts the opposite way by up to 6px; leaving eases back. Order buttons are magnetic (pull 0.25, 90px). Phase 6 for the magnet, Phase 5/6 for the tilt.
- **Mobile / touch:** no pin. The section is a 300svh tall wrapper with a `position: sticky` stage; same table, driven by native scroll position (scroll-linked transforms, no Lenis, no `scrub` pinning). Dishes 260 / 240 / 220 CSS px, stacked on a diagonal inside the stage. Letter shutters use the mobile two-line word. No tilt. Order buttons full width, stacked.
- **Reduced motion:** no pin, no shutters, no fall. The hero word is followed by a plain section on `--red`: the three dishes placed in the same diagonal at rest with their shadows, labels and prices visible, then the two Order buttons. Hover and focus use outlines only.
- **Assets:** A4 (three cutouts with baked hard shadow), A5 (flame band SVG), existing hero masks A3.
- **Budget:** images <= 350 KB (three cutouts, lossless WebP with baked shadow, about 70 to 130 KB each) loaded after hero LCP (`loading="lazy"` near 100vh, decoded before the pin starts). Concurrent animated layers <= 8 (6 letters + 3 dishes at different times, never all at once). Shadows are baked into the images, **no CSS `filter: drop-shadow` on scroll**. Pin spacing computed once, `ScrollTrigger.refresh` only on resize.

### 3. Menu (450vh to about 1050vh)
- **On screen (desktop):** left column pinned: current category name huge (Big Shoulders 900), with the count of items in small body type (derived from `menu.json`). Right: item rows, each with name, `includes` line where present, and price right-aligned in Big Shoulders 800. Row dividers 2px `--ink`, hard edges, on a `--cream` field. Categories in this order from `menu.json`: **Broast, Burgers, Nuggets, Dips, Fries, Drinks, Extras**.
- **What moves:** each category owns about 85vh of scroll. As it enters, the category name swaps with a hard clip-path wipe (240ms, `cubic-bezier(0.2,0,0,1)`) and its rows reveal top to bottom from a hard edge (60ms stagger, once). No continuous scrub. Job: pace a 23-item menu without a card grid.
- **Cursor:** hovering a row shows that item's image (A6, 400px WebP/AVIF at native size) in a hard-edged frame on the right, following the pointer with 0.35s lerp, clamped to the column; row background flips to `--red`, text to cream. Fine pointer only. Phase 6.
- **Facts shown:** list prices exactly, as `Rs. 1,050`. Items on both branches show no tag; `peri-peri-dip` and `diet-pepsi` show "DHA only" (from `branches`). Descriptions only where they exist and do not conflict: Arabian Nuggets ("Crispy, served with fries and garlic sauce"), Garlic Dip ("Creamy garlic mayo"). **Monster Chick, Big Arabian and Crispy Chick show no description** (conflicts in `data/menu-conflicts.md`). Broast rows show `includes` (e.g. Quarter Chest Broast: 1 chest, 1 wing, 1 bun, 1 garlic sauce, fries). Pending decision: whether to add a small note that prices may vary on Foodpanda (`docs/DECISIONS.md`).
- **Mobile / touch:** no pin, no hover preview. Each category is a normal block with a `position: sticky` heading (the heading is the only sticky element). Rows are tappable: tap expands a row to show its 400px image full row width (240ms) and collapses the previous one. Images beyond the first viewport are lazy.
- **Reduced motion:** no swaps, no reveals; all categories visible as plain sections; row expand is instant.
- **Assets:** A6 (existing `public/images/menu/*`, AVIF + WebP; `pepsi`, `sting`, `water` at native 225 to 265px; two DHA-only items have no image: show the row without a preview).
- **Budget:** images lazy, only the visible category's previews fetched (prefetch next category at 70 percent). Menu total images on disk 444 KB; over the wire per session <= 150 KB typical. No images above 400px displayed width. Frame: pinned column is one composited layer; row reveals are transform/opacity only.

### 4. Branches (about 1050vh to 1250vh)
- **On screen:** two blocks, asymmetric: Hussainabad wide on a `--ink` field with cream text, DHA narrower and offset down on `--cream` with ink text. Each: branch name in Big Shoulders 900, a line of body type, and an "Order on Foodpanda" button linking to that branch's `foodpandaUrl`.
- **Facts used:**
  - Hussainabad: "Food street, opposite Karachi Haleem" (`PRODUCT.md`). **Address not shown**: it conflicts (Foodpanda "Plot No. R-1100, Block-3, FB Area" vs Google "R 916, Town, Main Madni Masjid Rd"); blocked on the owner (see Open facts). Placeholder in dev: `TODO(owner)`.
  - DHA: "Shop No. 2, Plot 22, Badar Commercial Street 11, near UBL Bank, Badar Commercial Area, DHA Phase V, Karachi 75500" (`addressStatus`: from Foodpanda, no conflict recorded).
  - Hours: not shown (`TODO(owner)`, sources disagree). Only "Open late" (stated in `PRODUCT.md`, no times). No map link until the owner supplies one.
  - Ratings: hidden (`displayRatings` is false).
- **What moves:** blocks enter once from opposite edges with a hard clip (600ms entrance curve). Job: guide the eye from one branch to the next.
- **Cursor:** block hover inverts colours (ink to red, cream to ink) with a 150ms hard snap; button magnetic. Fine pointer only.
- **Mobile / touch:** blocks stacked full width, Hussainabad first, no offset; no enter animation beyond a 300ms fade-up on first view. Order buttons full width.
- **Reduced motion:** static, no enter animation; hover and focus outline only.
- **Assets:** none (type and colour only).
- **Budget:** 0 images, 0 extra JS beyond shared.

### 5. Final Order and footer (about 1250vh to end)
- **On screen:** `--red` field, one huge line in Big Shoulders 900, left-aligned and cut off by the viewport edge on purpose: "Hungry? Order abhi." (one Roman-Urdu word, the one deliberate Roman-Urdu moment, per the light-Roman-Urdu decision and PRODUCT.md "a word, not a sentence"). Under it the two Foodpanda buttons again. Footer on `--ink`: name "Al Adeeb Broast", Facebook link (`https://www.facebook.com/AladeebBroast/`), Instagram `@al_adeeb.pk`. No phone, no WhatsApp (both null), no address repeat.
- **What moves:** the headline slides in from the right edge once as the section enters (600ms). Nothing else. Job: close on the single action.
- **Cursor:** magnetic buttons (fine pointer only).
- **Mobile / touch:** headline wraps to three lines; the fixed bottom Order bar is hidden here because the section already holds the buttons, and returns above this section on scroll up.
- **Reduced motion:** static.
- **Assets:** none.
- **Budget:** 0 images.

## 3. Whole-page budgets and checks

| Metric | Target |
|---|---|
| Hero LCP (Slow 4G, mid-range Android) | < 2.5 s |
| CLS | 0 |
| INP | < 200 ms |
| Total JS (gz) for site | <= 70 KB animation libs + app code, Three.js not loaded |
| Hero images | desktop <= 110 KB, mobile <= 70 KB (well under the 6 MB / 2.5 MB ceilings) |
| Beat 2 images | <= 350 KB, lazy, decoded before the pin |
| Menu images | lazy, <= 150 KB typical per session |
| Frame scripting on mid-range Android | <= 4 ms, transform/opacity only |
| Lenis | desktop fine-pointer only; off on touch and reduced motion |

Tier B (Three.js signature element) is **not part of this script**. If wanted later it is a separate decision in `docs/DECISIONS.md`, lazy-loaded on idle, desktop only, <= 170 KB gz, with the static page as the fallback.

## 4. Asset list (exact specs and the step that produces each)

| ID | Asset | Spec | Produced by |
|---|---|---|---|
| A1 | Hero plate, desktop | Removed 2026-12-07 with letter variant A. | none |
| A2 | Hero plate, mobile | Removed 2026-12-07 with letter variant A. | none |
| A3 | Letter masks | SVG paths of B, R, O, A, S, T in Big Shoulders Display 900, one set for the single-line desktop word and one pair of rows (BRO / AST) for mobile, each with its own viewBox and left offset so the plate stays continuous. <= 12 KB total, inlined. Glyph outlines extracted with fontTools in the existing `scripts/assets/.venv` (install needs your approval at that step). | `scripts/assets/glyph-masks.py` |
| A4 | Dish cutouts with hard shadow | From existing `public/images/cutouts/{full-broast,monster-chick,arabian-nuggets}.png` (400 x 400, rembg u2net): bake a 14px x 14px `--ink` (#160001) offset silhouette, padded canvas, lossless WebP, each <= 130 KB. 400px source means a display ceiling of 400 CSS px, soft on 2x screens (accepted; upgrade path: re-cut from higher-res images once available). | `scripts/assets/cutout-shadows.py` |
| A5 | Flame bands | 3 hard-edged SVG shapes, fills `#fb4402`, `#dd0d01`, `#ab0a01`, <= 3 KB, authored in code (no raster). | hand-authored SVG in the build |
| A6 | Menu images | Already produced: `public/images/menu/*.{webp,avif}` at 400px (native width when smaller). | done (`scripts/assets/process-menu.py`) |
| A9 | Hero v2 cutouts | 4 dishes from the campaign creative + 8 small items from the menu images, baked hard `--ink` shadow, AVIF + WebP with alpha. rembg (u2net) plus hand-traced box walls; no inpainting. | `scripts/assets/hero-layers.py`, log `docs/qa/hero-layers.log` |
| A7 | Wordmark | **Missing.** Needs the real logo or signboard file saved to `public/source/manual/brand/`. Until then a marked empty slot in the header. | owner |
| A8 | Social/OG image | Later (Phase 8). | not now |

## 5. Open facts and decisions this script depends on

- **Beat 2 now repeats beat 1:** Monster Chick and Arabian Nuggets (and the flame bands) are already on the first screen. Beat 2 needs rethinking before it is built.

- Hussainabad address conflict, hours, phone/WhatsApp, tagline ("Broast Ka Boss" is on the campaign image but `data/brand.json` tagline is `TODO(owner)`): see `docs/PROGRESS.md` Open facts. The script uses none of them.
- Price note ("prices may vary on Foodpanda"): still open in `docs/DECISIONS.md`.
- Real wordmark: needed before Phase 5 polish.
- Phase 5 swap test: render the hero word in Big Shoulders 900 and Anton beside the real lettering crop at 1440px and 390px; record the result in `DESIGN.md`.
- Dish photo quality: A4 cutouts are 400px sources. If the beat 2 landing looks soft at 1440px in Phase 5, say so and decide whether to replace them.

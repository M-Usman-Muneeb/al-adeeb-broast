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
| 1 | Hero: food breaking out of the word | first screen | no | Make the food unmissable; cursor-reactive from frame one |
| 2 | The exploded meal | after the hero | desktop pin 220vh, touch sticky | Show what Half Broast is made of (price from `data/menu.json`), then Order |
| 3 | Menu + cart | after beat 2, about 900vh desktop | sticky category bar only | Real menu, real prices, add to cart |
| 4 | Branches | after the menu, about 200vh | no | Where, and order per branch |
| 5 | Final Order + footer | after branches, to the end | no | Last tap; socials |

Mobile page length is about 60 percent of desktop because nothing is pinned. Ranges below give desktop vh and mobile equivalents.

## 2. Beats

### H. Header and Order access (fixed)
- **On screen:** "Al Adeeb Broast" in plain body type (Schibsted Grotesk 600) at left (the real wordmark is not supplied yet; this is the name in body type, not an imitation of the lettering), anchors "Menu" and "Branches", and an **Order** button at right. On mobile the header button is replaced by a fixed bottom bar with **two direct links**, "Order Hussainabad" and "Order DHA", ink on cream, 56px tall.
- **Order behaviour (changed 2026-12-07, prompt 08):** every Order button (header, hero strip, beat 2, final, phone bar) goes to the menu. The header also has a **Cart** button with the item count, which opens the cart drawer (beat 3). The paired "Order Hussainabad / Order DHA" buttons choose that branch only while none is chosen; they never switch an existing cart. On phones the bar becomes "View cart · 3 items · Rs. 3,445" once the cart has items, and then stays visible at the final section and footer. Foodpanda links remain only in Branches and the checkout panel. No phone or WhatsApp option (both null).
- **Moves:** nothing at rest. Header hides on scroll down inside pinned beats 1 and 2, returns on scroll up (not built yet).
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
5. Small items, 4 on desktop (fries tray, garlic dip, fries-and-Pepsi cup, Pepsi bottle), the Pepsi bottle only on phones (it replaced Dew on 2026-12-08: Dew is DHA only); long side 120 to 220 CSS px, never above native resolution. The garlic dip also hides the burger's straight cut.
5b. **Price tags**, one per large dish: hard-edged `--ink` label, item name (body face, caps) and list price (Big Shoulders 900), both read from `data/menu.json` at build time (never typed here: the 2026-12-07 re-check changed them). Phones show the three dishes they display.
6. **Info strip**, cream with ink text: "Saudi-style spicy injected broast. Karachi." · "Open late" (no hours: unverified) · "Order Hussainabad" and "Order DHA" (desktop; phones use the bottom bar).

- **Fit:** the dishes and word sit on a fixed-ratio scene limited by width and height, so the strip is on the first screen at 1920, 1440, 1280x720, 390 and 360x740.
- **Mobile:** stacked BRO / AST; Half Broast, Monster Chick, Arabian Nuggets and the Pepsi bottle only (the rest are not downloaded); strip without buttons, which live in the bottom bar.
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

### 2. The exploded meal (after the hero; desktop pin of 220vh)
Brief approved 2026-12-07. Replaces "letters open, three dishes land".

**What it says:** this is what the Half Broast price is made of, per `data/menu.json` `half-broast.includes`: 1 leg, 1 thigh, 1 wing, 1 chest, 2 buns, fries, 2 garlic dips.

**Hand-off (hero to beat 2).** The hero's Half Broast box and its tag leave the first screen and travel into the middle of beat 2, arriving as the pin starts. It is the same file in the same place at the same size at the first scroll pixel, so nothing jumps. The sandwich and nuggets (and the burger on phones) fade out in the first sixth of that travel, because the box was covering their straight cuts.

**Stage:** `--red` field with one flat `--flame` diagonal band. Heading "What's in the box". Open, asymmetric layout along a diagonal.

| Pin progress | What happens |
|---|---|
| 0 to 8 | Hold: the closed box (as in the hero), its name and price tag. |
| 8 to 62 | The box opens: two buns come out from behind the chicken to the upper right, one garlic dip to the lower right, fries to the upper left, one after another. A drink, an add-on, slides in from the left edge and sits apart in the bottom-left corner. |
| after each part settles | A thin ink leader line draws to it and its hard-edged label wipes in from a hard edge (desktop) or cuts in (touch). |
| 56 to 68 | The chicken's label ("1 leg, 1 thigh, 1 wing, 1 chest"). |
| 80 to 100 | "Two branches. Pick yours." and the two Order buttons. Hold. |

**Labels** (names and prices from `data/menu.json`):
| Part | Label | Price line |
|---|---|---|
| Box | Half Broast | its price |
| Chicken | "1 leg, 1 thigh" / "1 wing, 1 chest" (two lines at every size) | none |
| Buns | the buns entry of `includes` ("2 buns") | Extra Bun price, "each" |
| Dips | the count from the dips entry, "2 included" (one line, to the cup that flew out; no line crosses the box) | Garlic Dip price, "each" |
| Fries | the fries entry, capitalised | Plain Fries price |
| Drink (add-on, no leader line) | Add a drink | Pepsi price (Pepsi is sold at both branches; Dew became DHA only on 2026-12-07) |

- **Pictures:** the box is the campaign cutout; for the open state its two buns are masked away (no inpainting), and one dip and the bed of fries stay in it. Bun, dip, fries and drink are cutouts of the menu photos, none shown above native size.
- **Cursor (desktop):** once settled (from 66 percent), the box and parts tilt up to 6 degrees toward the cursor; the box's shadow shifts the other way. Leader lines and labels stay put.
- **Touch:** no pin. A tall section with a sticky stage, driven by native scroll; same sequence, no tilt. The fixed Order bar is the pair of Order buttons; the stage ends on the copy line above it.
- **Reduced motion:** no hand-off, no pin, no movement. One screen showing the open layout with all labels, lines, the copy and the buttons.
- **Assets:** A9 (open box, extra bun, Pepsi, and the hero's dip and fries files).
- **Budget:** new images <= 60 KB on top of the hero's; transform and opacity only; no layout shift.

### 3. Menu + cart (after beat 2; menu v2, built 2026-12-07, prompt 08)
Replaces the pinned list with hover preview (the preview covered other rows, the square red photos clashed with the cream, half the desktop width sat empty). Every one of the 23 items shows its picture, name, price and Add button at once; nothing has to be opened.

- **Category bar** (sticky under the header on every device): Broast, Burgers, Nuggets, Dips, Fries, Drinks, Extras, each with its item count from `data/menu.json`. The category crossing a line 30% down the screen gets an ink fill (`aria-current`). Entries are plain `#menu-<category>` anchors: Lenis glides on desktop, the browser jumps natively elsewhere, both stopping at `scroll-margin-top` (header + bar). On phones the bar scrolls sideways inside itself and keeps the active entry in view; the page never scrolls sideways.
- **Category block, desktop (>= 1024):** 12-column grid at full width. Category name huge (Big Shoulders 900) with its count. The **lead** item takes 5 columns: cutout at native size (<= 400 CSS px wide, <= 420 tall), name in Big Shoulders 900 (48–88px), description or includes line, price in Big Shoulders 800 in `--red` (large display text), Add. The lead is sticky beside a long list. The **rest** take the other 6 columns as a staggered pair (every second item 72px lower), pictures standing on one floor in a 260px box, names 32px, prices 32px. No card boxes. The lead swaps sides by category (left, right, ...); Nuggets (one item) sets the lead's picture and text side by side across the width.
- **Leads:** Half Broast, Monster Chick, Arabian Nuggets, Garlic Dip, Garlic Fries, 7up (Pepsi's photo is only 225px), Add Meal (`LEADS` in `lib/menu.ts`).
- **Phones:** one column, two columns from 640px. Pictures full width up to native size, so the bottles (Pepsi, Sting, Water, Mirinda, Diet 7up: 56–86px wide files) stay narrow; native wins over "full width". Names >= 28px, prices 32px.
- **No photo** (Peri Peri Dip, Diet (Zero) Pepsi): the name itself, large, in a 2px ink-framed block where the picture would be. No stand-in image.
- **Facts shown:** list prices as `Rs. 1,885` (read from `data/menu.json`, never typed here). The description where `menu.json` has one (Monster Chick, Big Arabian and Crispy Chick included since the 2026-12-07 re-check), else the `includes` line (Broast items). "DHA only" (Peri Peri Dip, Dew) from `branches`.
- **Add:** hard-edged ink button "Add"; after the first tap a `− qty +` stepper (labelled "Remove one Half Broast" / "Add one Half Broast"; focus moves to + and back to Add when it swaps). Press snap: scale 0.94, 150ms `--ease-snap`; the stepper snaps in (160ms). Once the branch is Hussainabad, DHA-only items are disabled and read "DHA only". Quantity per line is capped at 20 (a UI guard, not a business rule).
- **Moves:** fine pointer with motion allowed: the cutout under the cursor tilts toward it, at most 6 degrees (one delegated pointermove, written once per frame, transform only). On add, a copy of the cutout flies to the cart (header Cart button on desktop, the bottom bar on phones): WAAPI transform, 400ms, exit curve, then removed. Touch: no tilt. Reduced motion: no tilt, no fly, no snaps, dialogs appear without sliding.
- **Branch picker** (native modal `<dialog>`): opens the first time Add is pressed with no branch chosen. "Which branch?", "Same prices at both. You can change it in the cart.", two large buttons. Picking adds the waiting item; if that branch does not sell it, the picker stays open and says "Dew is DHA only. Not added." Esc or Cancel adds nothing.
- **Cart drawer** (native modal `<dialog>`: the page behind is inert, Esc closes, focus returns to the opener or the stepper that replaced it, Lenis stops while open, the list has `data-lenis-prevent`). Desktop: 440px panel from the right (280ms). Phones: full-height sheet from the bottom. Content: "Your order", a two-option branch switch, lines (64px cutout thumb, name, stepper, line total), subtotal, "Checkout" (red-deep). Empty: "Nothing in here yet." and a link back to the menu. Changing branch removes what that branch does not sell and says so ("Removed Dew: Hussainabad doesn't sell it."). A polite live region announces each change ("Plain Fries added. 3 items, Rs. 3,445.").
- **Checkout panel** (while `ORDERING_LIVE` in `lib/ordering.ts` is false): "Online ordering is coming soon.", "Nothing has been ordered yet. For now, order this on Foodpanda from Hussainabad. Foodpanda shows its own prices and offers.", the order summary and subtotal, "Order this on Foodpanda" (the chosen branch's `foodpandaUrl`, new tab), "Back to cart". It never says an order was placed. Prompt 09 replaces it.
- **State:** `lib/cart-store.ts`, a hand-written store read with `useSyncExternalStore` (no library). localStorage, inside try/catch: `al-adeeb:branch` and `al-adeeb:cart:<branch>`, ids and quantities only, revalidated on load. Totals only from `priceCart` in `lib/pricing.ts` (plain module; prompt 09 reruns it on the server). `brand.json` never reaches the browser: the page passes `{id, name, foodpandaUrl}` down.
- **Assets:** A10 menu cutouts (`public/images/cutouts/menu/*.{avif,webp}`, 21 items, baked ink shadow, `scripts/assets/menu-cutouts.py`).
- **Budget / measured 2026-12-07 (headless desktop Chromium on a Mac, not a phone):** a full read of the menu fetches all 21 cutouts, 74 KB at 1440 and 90 KB at 390 (budget 150). Scrolling the menu with the cursor sweeping: 59.8 fps at 1440 (1 frame over 33 ms of 1,276), 59.9 at 390 touch (0 of 832); CLS 0.

### 4. Branches (after the menu, about 200vh)
- **On screen:** two blocks, asymmetric: Hussainabad wide on a `--ink` field with cream text, DHA narrower and offset down on `--cream` with ink text. Each: branch name in Big Shoulders 900, a line of body type, and an "Order on Foodpanda" button linking to that branch's `foodpandaUrl`.
- **Facts used:**
  - Hussainabad: "Food street, opposite Karachi Haleem" (`PRODUCT.md`). **Address not shown**: it conflicts (Foodpanda "Plot No. R-1100, Block-3, FB Area" vs Google "R 916, Town, Main Madni Masjid Rd"); blocked on the owner (see Open facts). Placeholder in dev: `TODO(owner)`.
  - DHA: "Shop No. 2, Plot 22, Badar Commercial Street 11, near UBL Bank, Badar Commercial Area, DHA Phase V, Karachi 75500" (`addressStatus`: from Foodpanda, no conflict recorded).
  - Hours: not shown (`TODO(owner)`, sources disagree). Only "Open late" (stated in `PRODUCT.md`, no times). No map link until the owner supplies one.
  - Ratings: hidden (`displayRatings` is false).
- **What moves:** blocks enter once from opposite edges with a hard clip (600ms entrance curve). Job: guide the eye from one branch to the next.
- **Cursor:** block hover inverts colours (ink to red-deep, cream to ink) with a 150ms hard snap; button magnetic. Fine pointer only.
- **Mobile / touch:** blocks stacked full width, Hussainabad first, no offset; no enter animation beyond a 300ms fade-up on first view. Order buttons full width.
- **Reduced motion:** static, no enter animation; hover and focus outline only.
- **Assets:** none (type and colour only).
- **Budget:** 0 images, 0 extra JS beyond shared.

### 5. Final Order and footer (to the end)
- **On screen:** `--red` field, one huge line in Big Shoulders 900, left-aligned and cut off by the viewport edge on purpose (desktop loses the period and a slice of the "i"; phones lose half the "?"; every word stays readable): "Hungry? Order abhi." (one Roman-Urdu word, the one deliberate Roman-Urdu moment, per the light-Roman-Urdu decision and PRODUCT.md "a word, not a sentence"). Under it the two Order buttons again (to the menu since 2026-12-07). Footer on `--ink`: name "Al Adeeb Broast", Facebook link (`https://www.facebook.com/AladeebBroast/`), Instagram `@al_adeeb.pk`. No phone, no WhatsApp (both null), no address repeat.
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
| Beat 2 images | <= 60 KB beyond the hero's (marked lazy, but close enough that Chrome fetches them with the page) |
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
| A4 | Dish cutouts with hard shadow | Dropped 2026-12-07 with the old beat 2. | none |
| A5 | Flame bands | Hero only (beat 2 uses one flat band drawn in CSS). | `components/hero/flames.tsx` |
| A6 | Menu images | Already produced: `public/images/menu/*.{webp,avif}` at 400px (native width when smaller). | done (`scripts/assets/process-menu.py`) |
| A9 | Layer cutouts | 4 dishes from the campaign creative, the open Half Broast (buns masked), 6 small items from the menu images (fries, dip, meal cup, Dew (no longer placed), extra bun, Pepsi), AVIF + WebP with alpha. Small items have a baked `--ink` shadow; dish shadows are drawn by the page. | `scripts/assets/hero-layers.py`, log `docs/qa/hero-layers.log` |
| A7 | Wordmark | **Missing.** Needs the real logo or signboard file saved to `public/source/manual/brand/`. Until then a marked empty slot in the header. | owner |
| A10 | Menu cutouts | 21 menu photos, rembg (shared `scripts/assets/cutlib.py`), 1px matte erosion against the red-backdrop fringe, baked `--ink` shadow (8 CSS px), AVIF + WebP; never shown above native size; contact sheets `docs/qa/menu-v2/cutouts-*.png`. All 21 cut cleanly (none framed). | `scripts/assets/menu-cutouts.py`, log `docs/qa/menu-cutouts.log` |
| A8 | Social/OG image | Later (Phase 8). | not now |

## 5. Open facts and decisions this script depends on

- Half Broast has no drink in `data/menu.json` `includes`; beat 2 offers one as an add-on ("Add a drink").

- Hussainabad address conflict, hours, phone/WhatsApp, tagline ("Broast Ka Boss" is on the campaign image but `data/brand.json` tagline is `TODO(owner)`): see `docs/PROGRESS.md` Open facts. The script uses none of them.
- Price note ("prices may vary on Foodpanda"): still open in `docs/DECISIONS.md`.
- Real wordmark: needed before Phase 5 polish.
- Phase 5 swap test: render the hero word in Big Shoulders 900 and Anton beside the real lettering crop at 1440px and 390px; record the result in `DESIGN.md`.
- Dish photo quality: beat 2 parts are 400px menu photos, so they are shown small; replace if better photos arrive.

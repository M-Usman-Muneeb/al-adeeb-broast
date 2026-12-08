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
- **Order behaviour (changed 2026-12-08, menu v3):** every Order button (header, hero strip, beat 2, final, phone bar) goes to the menu top, through `scrollToTarget` (beat 3). There is no header Cart button: the **tray** along the bottom is the cart (beat 3). The paired "Order Hussainabad / Order DHA" buttons choose that branch only while none is chosen; they never switch an existing cart. On phones the bar becomes the tray (slots, total, Checkout) once it has items, and then stays visible at the final section and footer. Foodpanda links remain only in Branches and the checkout panel. No phone or WhatsApp option (both null).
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
4. Whole dishes breaking out of the top edge of the word: Half Broast box (largest, centre), Monster Chick (left), Big Arabian over Arabian Nuggets (right). Stacked so each cut edge hides behind its neighbour. No letter has more than about 13 percent of its box covered. **Phones (2026-12-08, critique F13):** two dishes only, the box over Monster Chick, with their two price tags in the clear band above them (Monster Chick top left, Half Broast top right with its right edge fixed, so on a small scene it never runs into the Pepsi under it). No tag overlaps another tag or covers another dish at 390, 375 and 360 wide (`scripts/qa/hero-tags-check.mjs`). Arabian Nuggets and Big Arabian are desktop only.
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
| 8 to 62 | The box opens: two buns come out from behind the chicken to the upper right, one garlic dip to the lower right, fries to the upper left, one after another. A drink, an add-on, rises into its own spot in the bottom-left corner and sits apart (it used to slide in from the screen edge and showed cut off on phones; changed 2026-12-08). |
| after each part settles | A thin ink leader line draws to it and its hard-edged label wipes in from a hard edge (desktop) or cuts in (touch). |
| 56 to 68 | The chicken's label ("1 leg, 1 thigh, 1 wing, 1 chest"). |
| 80 to 100 | "Two branches. Pick yours." and the two Order buttons. Hold. |

**Labels** (names and prices from `data/menu.json`). Since 2026-12-08 (critique F12) each label leads with what is in the box, large (display face), and the extra-portion price sits small under it (label face):
| Part | Lead (large) | Small line under it |
|---|---|---|
| Box | Half Broast | its price |
| Chicken | "1 leg, 1 thigh" / "1 wing, 1 chest" (two lines at every size) | none |
| Buns | "2 buns, included" (the buns entry of `includes`) | "Extra Bun Rs. 70 each" |
| Dips | "2 garlic dips, included" (the dips entry; desktop: one line to the cup that flew out; phones: the label sits right under that cup, no line) | "Extra Garlic Dip Rs. 130 each" |
| Fries | "Fries, included" (the fries entry, capitalised) | "Extra Plain Fries Rs. 390" ("Extra" added to the menu name) |
| Drink (add-on, no leader line) | the Pepsi price, with "Add a drink" small above it | none (Pepsi is sold at both branches; Dew became DHA only on 2026-12-07) |

Phones: the heading "What's in the box" is 28px (the display face's floor; was 22px); fries and its label sit lower to clear it.

- **Pictures:** the box is the campaign cutout; for the open state its two buns are masked away (no inpainting), and one dip and the bed of fries stay in it. Bun, dip, fries and drink are cutouts of the menu photos, none shown above native size.
- **Cursor (desktop):** once settled (from 66 percent), the box and parts tilt up to 6 degrees toward the cursor; the box's shadow shifts the other way. Leader lines and labels stay put.
- **Touch:** no pin. A tall section with a sticky stage, driven by native scroll; same sequence, no tilt. The fixed Order bar is the pair of Order buttons; the stage ends on the copy line above it.
- **Reduced motion:** no hand-off, no pin, no movement. One screen showing the open layout with all labels, lines, the copy and the buttons.
- **Assets:** A9 (open box, extra bun, Pepsi, and the hero's dip and fries files).
- **Budget:** new images <= 60 KB on top of the hero's; transform and opacity only; no layout shift.

### 3. Menu, "Build your tray" (after beat 2; menu v4, 2026-12-08: tight stages + shelves; v3 approved and built the same day)
The menu is in the red, flame and ink world of beats 1 and 2. The three big categories (Broast, Burgers, Nuggets) are **stages**; the four small ones (Dips, Fries, Drinks, Extras) are **shelves**. The cart is a **tray** fixed along the bottom of the screen.

- **Field:** `--red`, one flat `--flame` diagonal band per category, the band's angle alternating between categories. Hard edges, 2px ink rules between categories. Small text never sits on red (cream on red is 4.04:1): it is in ink or red-deep blocks. Only display-size type sits directly on red.
- **Category bar** (sticky under the header on every device): ink, cream labels with counts from `data/menu.json`. The category crossing a line 30% down the screen is cream with ink text (`aria-current`). Entries are `#menu-<category>` anchors (see "In-page links" below). On phones it scrolls sideways inside itself; the page never does.
- **Stage (v4), one tight group:** the selected item's name (Big Shoulders 900, giant), directly above the dish; the dish at native size in a box as tall as the category's tallest item and as wide as its widest (Burgers 169–301px tall, so the spread is small), with square ink Previous/Next buttons on its left and right edges, vertically centred; price (Big Shoulders 800, giant) and Add on one row directly under the dish; then the "what's in it" chips or the description. No full-screen height: a stage is as tall as its content. Desktop (>= 1024): the group on one side, the **rail** (every item as a tab: 56px thumb, name, price, "4 pcs" for Broast) on the other, both top-aligned; the side flips on alternate stages, following the band. Phones: category, rail as a sideways strip (above, so a tap never moves it), name, price and Add, the dish with its arrows. A switch never moves the rail, and never moves anything through the picture (the box is fixed per category). The name block is not padded to the longest name (that left a gap on phones), so a two-line name moves what is under it down by one line.
- **Shelf (v4):** a category header, then the items in a row that wraps, standing on one continuous ink shelf rule: each cutout bottom-aligned in a zone as tall as the shelf's tallest picture, capped at 280px (bottles over 280px shown 280px tall; never above native size). Under the rule: the name (Big Shoulders 900), the price, "DHA only" where it applies, Add (then the stepper). Every price on a row sits on one line (2026-12-08): items on a row stretch to the row's height and the name takes the spare space, and a shelf with any one-branch item keeps the badge's slot on every item. No boxes, no icons; the row is uneven because the cutouts are. Desktop: Dips and Fries share one band (5fr / 7fr); Drinks and Extras are full width, Extras right-aligned. Phones: the same rows, wrapping. An item with no photo (Peri Peri Dip, Diet (Zero) Pepsi) gets a type tile in its picture zone: the name on an ink plate with a cream edge, the name not repeated as a giant word.
- **Leads** (first selection per category): Half Broast, Monster Chick, Arabian Nuggets, Garlic Dip, Garlic Fries, 7up, Add Meal (`LEADS` in `lib/menu.ts`). Each category remembers its own selection.
- **Switching items (stages):** click or tap a rail tab, arrow keys in the rail (ARIA tabs: the rail is a `tablist` and the stage its `tabpanel`; arrows, Home and End move selection and focus; Tab leaves the rail), the Previous/Next buttons on the dish's edges, or a horizontal swipe on the stage on touch (pointer events, `touch-action: pan-y`, past 40px and mostly sideways). The new picture and name enter from the direction of travel: translateX 32px to 0 with opacity, 200ms `--ease-snap`, no exit animation. Reduced motion: instant. The picture box height is fixed per category, so a switch never moves the page below it.
- **No photo** (Peri Peri Dip, Diet (Zero) Pepsi): both are on shelves (v4): a type tile in the picture zone and in the tray.
- **What's in it (v4, replaces the piece glyphs):** `includes` as hard-edged text chips ("1 leg", "1 thigh", "2 buns", "fries"): ink fill, cream text, 2px cream edge, no radius. Broast and Nuggets show chips; Burgers show their description in an ink block. The rail still says "2 pcs / 4 pcs / 8 pcs" (chicken pieces, `chickenCount` in `lib/menu.ts`), so Quarter, Half and Full read differently.
- **Facts shown:** prices as `Rs. 1,885` from `data/menu.json`; descriptions where it has one; "DHA only" (Peri Peri Dip, Dew) from `branches`.
- **Add:** a cream button with an ink edge on the stage; then a `− qty +` stepper (labels "Remove one Half Broast" / "Add one Half Broast"; focus moves to + and back). Once the branch is Hussainabad, DHA-only items are disabled and read "DHA only". Quantity per line capped at 20 (a UI guard, not a business rule).
- **Tray (the cart):** fixed along the bottom, ink, 2px cream top rule, a labelled region "Your tray". Desktop: "Your tray" and the branch; one slot per line (a 56px cutout or type tile with a hard cream qty badge); the running total (Big Shoulders 800); "Checkout" (red-deep). The slots are one button, "Edit tray: 1 Half Broast, 2 Plain Fries" (the qty badges are drawn from data-n in CSS so the name matches what is seen), which opens the drawer. Empty: "Your tray is empty. Pick something and press Add." On desktop it rises (transform) once the menu is in view and stays from there on; above the menu (hero, beat 2) it is hidden even when a saved tray is restored. Phones: it is the bottom bar; above the menu (hero, beat 2) an empty one is the two Order buttons; once the menu is reached it is always the tray: empty ("Your tray is empty", Rs. 0, Checkout disabled) or with slots, total and Checkout. v4: on desktop an empty tray shows only while the menu is on screen; a filled one stays, with the footer padded clear of it. The header Cart button is gone.
- **Add drops onto the tray:** a copy of the stage cutout flies to that item's slot (WAAPI transform, 400ms, deferred a frame so a new slot exists), then the slot lands (8px drop and 1.15 scale settling, 180ms) and its badge snaps. Reduced motion: no fly, no landing; the slot simply appears.
- **Cursor (desktop):** the stage cutout (not shelf cutouts) tilts toward the cursor, at most 6 degrees (one delegated pointermove, once per frame).
- **Branch picker, drawer and checkout panel:** native modal `<dialog>`s as in v2 (picker on the first Add; drawer with branch switch, lines, steppers, subtotal; checkout says "Online ordering is coming soon." and links to the chosen branch's Foodpanda page while `ORDERING_LIVE` is false). They are now ink with cream type (the two tokens swap inside them), not a pale sheet. **Picker placement (2026-12-08, critique F17):** on desktop (fine pointer, 1024+) it opens attached to the Add that asked for it: to its right, top-aligned, when it fits, otherwise straight under it, so the dish, name and price stay visible; for a low Add near the right edge, to its left, and only then above it; phones keep it centred. **Undo (critique F16):** when a branch switch in the drawer removes items, the notice ("Removed Dew: Hussainabad doesn't sell it.") carries an Undo button for 6 seconds (a cream bar under it runs down; static with reduced motion) that restores the earlier branch and cart. Any other cart change, closing the drawer, or the 6 seconds end it; if Undo had focus, focus moves to the chosen branch. Esc closes; focus returns to the opener, or to the stepper's + when the Add that opened the picker has become a stepper. A polite live region inside the open dialog (or the page) announces each change ("Half Broast added. 1 item, Rs. 1,885.").
- **In-page links** (header Menu and Order, every Order button, the category bar): `scrollToTarget` in `components/motion/smooth-scroll.tsx`. Lenis on desktop, native smooth on touch, instant under reduced motion; when the scroll ends it measures again and corrects (beat 2's pin spacing and late layout can move the target), so the menu top lands under the header from anywhere, including mid-pin. Focus moves to the target.
- **State and pricing:** unchanged from v2: `lib/cart-store.ts` (localStorage per branch), totals only from `priceCart` in `lib/pricing.ts`; `brand.json` never reaches the browser.
- **Assets:** A10 menu cutouts (21, `public/images/cutouts/menu/`).
- **Budget / measured 2026-12-08 (headless desktop Chromium on a Mac, not a phone):** a full read of the menu fetches all 21 cutouts, 57 KB at 1440 and 30 KB at 390 (budget 150). Scrolling the menu with the cursor sweeping and an item switch (real click/tap) every 8 steps: 59.6 fps at 1440 (1 frame over 33 ms), 59.8 at 390 touch (0); CLS 0 for both (shifts right after a tap count as user input). Our JS 17 KB gz.

### 4. Branches (after the menu, about 200vh)
- **On screen (field changed 2026-12-08, critique F8):** a **`--cream` section** with ink type, so red is broken between the menu and the final line. Two blocks, asymmetric: Hussainabad wide on `--ink` with cream text, DHA narrower and offset down on `--red-deep` with cream text (6.01:1). Each: branch name in Big Shoulders 900, a line of body type, and an "Order on Foodpanda" button linking to that branch's `foodpandaUrl`.
- **Facts used:**
  - Hussainabad: "Food street, opposite Karachi Haleem" (`PRODUCT.md`). **Address not shown**: it conflicts (Foodpanda "Plot No. R-1100, Block-3, FB Area" vs Google "R 916, Town, Main Madni Masjid Rd"); blocked on the owner (see Open facts). Placeholder in dev: `TODO(owner)`.
  - DHA: "Shop No. 2, Plot 22, Badar Commercial Street 11, near UBL Bank, Badar Commercial Area, DHA Phase V, Karachi 75500" (`addressStatus`: from Foodpanda, no conflict recorded).
  - Hours: not shown (`TODO(owner)`, sources disagree). Only "Open late" (stated in `PRODUCT.md`, no times). No map link until the owner supplies one.
  - Ratings: hidden (`displayRatings` is false).
- **What moves:** blocks enter once from opposite edges with a hard clip (600ms entrance curve). Job: guide the eye from one branch to the next.
- **Cursor:** block hover swaps the block's field (ink to red-deep, red-deep to ink) with a 150ms hard snap; button magnetic. Fine pointer only.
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

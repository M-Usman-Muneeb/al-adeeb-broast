# 08 — Claude Code: menu redesign + cart (Phase 7b)

Decision (site builder, 2026-12-07): the site gets **full online ordering**. This prompt builds the menu and the cart only. Checkout, the order backend and the kitchen dashboard come in prompt 09, after the database account exists.

Read AGENTS.md, CLAUDE.md, DESIGN.md, PRODUCT.md, data/menu.json, data/brand.json and docs/scroll-script.md (section 3).

## Why the current menu is being replaced
- The hover preview covers other rows' names and prices.
- The photos are square red tiles dropped on cream; they clash.
- The left half of the desktop screen is empty and the section is a plain list, far weaker than the hero.

## 1. Every "Order" goes to the menu
All Order buttons (header, hero strip, beat 2, final section, mobile bottom bar) scroll to the menu instead of opening Foodpanda. Keep the Foodpanda links, but only in the Branches section and as the checkout fallback (see 4).

## 2. Cutouts for every menu item
Run rembg on all 21 originals in public/source/originals/hussainabad/ into public/images/cutouts/menu/, then bake the hard ink offset shadow into each one, as the hero does. View every result. If an item does not cut cleanly (red product on red background), keep its photo in a hard-edged ink frame instead and list it in the summary. Never display above native size. Peri Peri Dip and Diet Pepsi have no photo: give them a type-only tile (name large, no fake image).

## 3. The new menu (section 3)
- Sticky category bar: Broast, Burgers, Nuggets, Dips, Fries, Drinks, Extras, with item counts. The active category is highlighted while scrolling, and clicking one jumps to it.
- Each category has one lead item shown large (cutout at native size, name in Big Shoulders 900, includes line, price), then the rest in a tighter asymmetric layout with smaller cutouts. NOT a grid of equal cards, NOT a centred column. Desktop uses the full width; no empty half.
- Every item has an "Add" button. After the first tap it becomes a − qty + stepper. Items not sold at the chosen branch are disabled with "DHA only".
- Descriptions only where they exist and do not conflict (none for Monster Chick, Big Arabian, Crispy Chick). Includes lines for Broast items. Prices formatted Rs. 1,050.
- Remove the hover-preview code completely.
- Motion: cutouts tilt toward the cursor on hover (fine pointer only, max 6 degrees). The Add button snaps (120 to 180ms). When an item is added, a small copy of its cutout flies to the cart (transform only, 400ms; skipped under reduced motion).

## 4. The cart (client only for now)
- State: one cart store (React context or a tiny store), saved to localStorage inside try/catch, keyed by branch. Restore it on reload.
- Branch choice comes first: a two-option picker (Hussainabad, DHA) the first time someone adds an item, changeable in the cart. Changing branch removes items that branch does not sell and says so.
- Desktop: a cart drawer on the right with lines (cutout thumb, name, stepper, line total), the subtotal, and a "Checkout" button. Mobile: the bottom bar becomes "View cart · 3 items · Rs. 2,950" and opens a full-height sheet.
- Prices come only from data/menu.json, computed in one shared function (prompt 09 will reuse it on the server to recheck totals). Hussainabad list prices for both branches.
- "Checkout" for now opens a panel that says online ordering is coming soon, shows the order summary, and offers "Order this on Foodpanda" for the chosen branch. It must not pretend an order was placed. Put this behind a single flag ORDERING_LIVE = false so prompt 09 can switch it.
- Accessibility: the drawer is a proper dialog (focus trap, Esc closes, returns focus), steppers have labels, totals are announced politely.

## 5. Verify and finish
Build, run impeccable detect, and take screenshots at 1440 and 390: a menu category, the cart with 3 items, and the checkout panel. Save them in docs/qa/menu-v2/ and view them. Check that no rendered text contains "TODO". Measure frame timing while scrolling the menu (desktop Chromium, labelled as such). Update docs/scroll-script.md section 3 to match. Commit "[claude] menu v2 + cart", append to docs/PROGRESS.md, summarise in 8 lines or fewer and stop. Do not build checkout, a backend or a database.

You have approval to add one small state library only if React context is genuinely not enough; say which one and why. No other installs.

## 0. Do this first: the menu data changed (re-verified 2026-12-07)
data/menu.json was updated by the advisor from both Foodpanda pages today. 14 prices changed (e.g. Half Broast Rs. 1,885, Monster Chick Rs. 1,170, Big Arabian Rs. 910, Arabian Nuggets Rs. 949, Plain Fries Rs. 390, Bun Rs. 70). Dew is now DHA-only; Diet Pepsi is at both branches. Monster Chick, Big Arabian, Crispy Chick and Arabian Nuggets now have agreed descriptions: show them.
- Search app/, components/ and docs/scroll-script.md for any price, name or description typed in by hand and make every one read from data/menu.json. Report what you found.
- Beat 2's drink is Dew, which Hussainabad does not sell. Swap it for Pepsi (sold at both), using its cutout at native size.
- There are no combo deals on the web menu ("App-only deals" are not visible on the web). Do not invent any deals.

## Size: the menu must feel big
The user found the current menu too small. Every one of the 23 items must be visible with its picture, name, price and Add button without opening anything. Lead items per category at full native image size; the rest no smaller than 200 CSS px on desktop and full width on phones. Type sizes: item names at least 24px on desktop, prices at least 28px.

# /impeccable critique, 2026-12-08 (Phase 8)

Method: dual-agent (A: design review; B: detector + overlay), against the QA build on :3100 at 1440x900 and 390x844.

Score 21/32 (66%, Acceptable). H7 and H10 n/a (Persuade surface). H1 3, H2 2, H3 3, H4 2, H5 3, H6 3, H8 2, H9 3.
Detector: `impeccable detect` on app + components and on the URL at 1440x900, 390x844 and 1280x720: 0 findings each; overlay "No anti-patterns found".
Specificity: authored, not generic (hero cutouts + real price tags, beat 2 exploded box). Weakest: the menu's repeated stage template, the body-face "Branches" heading, red on ~85% of the page.

| ID | P | Finding | Phase 8 |
|---|---|---|---|
| F1 | P1 | Every "Order" CTA goes to the menu, not to an order (4 taps to Foodpanda from the hero) | kept by owner decision 2026-12-08 (Order goes to the menu) |
| F2 | P1 | Picker said "Same prices at both" (unverified; DHA Foodpanda shows a 10% discount) | fixed: sentence removed |
| F3 | P2 | "Checkout" opens "coming soon" | open: brief keeps "Checkout" |
| F4 | P2 | cart / tray / order used for one thing | fixed: "Your tray", "Back to tray", "change it in the tray" |
| F5 | P2 | Second branch button silently ignored once a tray exists | open (beat H rule) |
| F6 | P2 | Empty desktop tray covers the footer | menu v4 (tray) |
| F7 | P2 | "Branches" heading in the body face | fixed: display face 900, uppercase |
| F8 | P2 | Red on ~85% of the page vs DESIGN.md ~30% | fixed 2026-12-08: Branches is a cream field, footer ink with a cream rule; measured red 63% (1440) / 60% (390) incl. flame, cream 15/13%, ink 10/10%, food 11/16% (DESIGN.md, Colour) |
| F9 | P2 | Desktop stages sparse and repetitive | menu v4 |
| F10 | P2 | Phone rails hide most prices | partly menu v4 (shelves) |
| F11 | P2 | DHA-only dead button; Peri Peri name repeated; arrows over the type tile | menu v4 (shelves) |
| F12 | P2 | Beat 2 labels lead with add-on prices | fixed 2026-12-08: labels lead with what is included ("2 buns, included"), extra price small under it |
| F13 | P2 | Phone hero cramped; tags overlap | fixed 2026-12-08: phones show two dishes, tags in the clear band; hero-tags-check passes at 390x844, 375x667, 375x812, 360x740 |
| F14 | P2 | Beat 2 heading 22px on phones (floor 28px) | fixed 2026-12-08: 28px; fries, dip and drink labels re-placed on phones (beat2-check passes at 390 and 360) |
| F15 | P2 | Focused rail tabs hide under the sticky bars | fixed: scroll-margin on menu controls |
| F16 | P3 | Branch switch removes items with no confirm/undo | fixed 2026-12-08: notice with Undo for 6 s (menu-v4-check) |
| F17 | P3 | Desktop picker opens far from Add | fixed 2026-12-08: attached to its Add (right if it fits, else under it); phones centred |
| F18 | P3 | Drawer Checkout colour differs by device | open |
| F19 | P3 | First category tab loses its left padding | fixed: bar padding instead of a negative margin |
| F20 | P3 | 1px slivers before beat 2 labels wipe in | fixed: hidden clip fully shut |
| F21 | P3 | Desktop Prev/Next orphaned; tab order | menu v4 |
| F22 | P3 | "Add Add Meal" | fixed: "Add to tray: <name>" |
| F23 | P3 | Qty cap 20 has no visible reason | open |
| F24 | P3 | Empty desktop tray stays below the menu | menu v4 (tray) |

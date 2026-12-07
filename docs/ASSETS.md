# ASSETS — sourcing and log

Owner of the strategy: Claude (this section). Log table: Claude.

## Situation
The owner is not available for photos or a turntable video. The site owner has approved using the brand's public online content. Assets therefore come from the internet and are processed here; nothing is invented.

## Allowed sources
1. Foodpanda pages (Hussainabad, DHA): product thumbnails, menu data.
2. The brand's own public pages where reachable without logging in (Google Business photos, public Facebook/Instagram posts). Login-gated pages are out of scope; if blocked, ask the user to save images manually into `public/source/manual/`.
3. The user's own screenshots in `public/source/manual/`.

## Rules
- Keep every original unaltered in `public/source/originals/`. Derived files live elsewhere.
- Do not claim or fake resolution. Thumbnails stay thumbnails unless upscaled by an approved tool, and upscaled files are labelled `upscaled` in the log.
- No generated product imagery until the user approves it in chat. If approved: reference the real menu photos, depict only items on the menu, label the file `generated` in the log. Credit-costing tools (e.g. Higgsfield) need explicit approval each time.
- Record brand colours by sampling real images (signboard, logo, social creatives). Write sampled hex values here and let Claude copy them into `DESIGN.md`.

## Hero asset tiers (pick the highest tier that is genuinely good enough)
| Tier | What | How | Needs approval |
|---|---|---|---|
| D (baseline) | Layered parallax of background-removed product cutouts + type + particles, cursor tilt | rembg cutouts from best Foodpanda photos | no |
| C | Scroll-scrubbed frame sequence from a short turntable-style clip made from approved generated motion | image-to-video from a real product photo, then ffmpeg frames | yes (credits + generated label) |
| B | Single signature Three.js element (e.g. spice particles reacting to cursor) on top of tier D or C | code only | no |

Start with tier D so the site can ship without owner assets; upgrade only if quality is clearly better.

## Frame-sequence spec (tier C)
24 fps source, 1600px wide desktop AVIF (WebP fallback), 400-px-wide mobile set at a lower frame count, one poster frame. Report total MB per set.

## Log (Claude appends)
| File | Source URL | Original size (px / KB) | Derived from | Approval / licence note | Status |
|---|---|---|---|---|---|
| public/source/originals/hussainabad/7up.png | foodpanda CDN (Hussainabad), `7up` in image-urls.json | 600x600 / 224.2 KB | original, unaltered | owner-approved public brand content; ok | menu WebP+AVIF: menu/7up-400.webp |
| public/source/originals/hussainabad/add-meal.jpeg | foodpanda CDN (Hussainabad), `add-meal` in image-urls.json | 400x400 / 17.0 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/add-meal-400.webp |
| public/source/originals/hussainabad/arabian-nuggets.jpeg | foodpanda CDN (Hussainabad), `arabian-nuggets` in image-urls.json | 400x400 / 16.6 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/arabian-nuggets-400.webp |
| public/source/originals/hussainabad/big-arabian.jpeg | foodpanda CDN (Hussainabad), `big-arabian` in image-urls.json | 400x400 / 17.7 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/big-arabian-400.webp |
| public/source/originals/hussainabad/crispy-chick.jpeg | foodpanda CDN (Hussainabad), `crispy-chick` in image-urls.json | 400x400 / 19.7 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/crispy-chick-400.webp |
| public/source/originals/hussainabad/dew.jpeg | foodpanda CDN (Hussainabad), `dew` in image-urls.json | 400x400 / 8.3 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/dew-400.webp |
| public/source/originals/hussainabad/diet-7up.jpeg | foodpanda CDN (Hussainabad), `diet-7up` in image-urls.json | 400x400 / 7.1 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/diet-7up-400.webp |
| public/source/originals/hussainabad/extra-bun.jpeg | foodpanda CDN (Hussainabad), `extra-bun` in image-urls.json | 600x600 / 31.4 KB | original, unaltered | owner-approved public brand content; ok | menu WebP+AVIF: menu/extra-bun-400.webp |
| public/source/originals/hussainabad/extra-cheese.jpeg | foodpanda CDN (Hussainabad), `extra-cheese` in image-urls.json | 1000x1000 / 24.6 KB | original, unaltered | owner-approved public brand content; ok | menu WebP+AVIF: menu/extra-cheese-800.webp, menu/extra-cheese-400.webp |
| public/source/originals/hussainabad/full-broast.jpeg | foodpanda CDN (Hussainabad), `full-broast` in image-urls.json | 400x400 / 21.2 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/full-broast-400.webp |
| public/source/originals/hussainabad/garlic-dip.jpeg | foodpanda CDN (Hussainabad), `garlic-dip` in image-urls.json | 400x400 / 10.8 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/garlic-dip-400.webp |
| public/source/originals/hussainabad/garlic-fries.jpeg | foodpanda CDN (Hussainabad), `garlic-fries` in image-urls.json | 400x400 / 16.0 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/garlic-fries-400.webp |
| public/source/originals/hussainabad/half-broast.jpeg | foodpanda CDN (Hussainabad), `half-broast` in image-urls.json | 400x400 / 20.2 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/half-broast-400.webp |
| public/source/originals/hussainabad/mirinda.jpeg | foodpanda CDN (Hussainabad), `mirinda` in image-urls.json | 400x400 / 6.3 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/mirinda-400.webp |
| public/source/originals/hussainabad/monster-chick.jpeg | foodpanda CDN (Hussainabad), `monster-chick` in image-urls.json | 400x400 / 21.9 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/monster-chick-400.webp |
| public/source/originals/hussainabad/pepsi.jpeg | foodpanda CDN (Hussainabad), `pepsi` in image-urls.json | 225x225 / 4.0 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/pepsi-225.webp |
| public/source/originals/hussainabad/plain-fries.jpeg | foodpanda CDN (Hussainabad), `plain-fries` in image-urls.json | 400x400 / 15.6 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/plain-fries-400.webp |
| public/source/originals/hussainabad/quarter-chest-broast.jpeg | foodpanda CDN (Hussainabad), `quarter-chest-broast` in image-urls.json | 400x400 / 18.7 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/quarter-chest-broast-400.webp |
| public/source/originals/hussainabad/quarter-leg-broast.jpeg | foodpanda CDN (Hussainabad), `quarter-leg-broast` in image-urls.json | 400x400 / 17.4 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/quarter-leg-broast-400.webp |
| public/source/originals/hussainabad/sting.jpeg | foodpanda CDN (Hussainabad), `sting` in image-urls.json | 225x225 / 4.3 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/sting-225.webp |
| public/source/originals/hussainabad/water.png | foodpanda CDN (Hussainabad), `water` in image-urls.json | 265x265 / 46.5 KB | original, unaltered | owner-approved public brand content; low-res | menu WebP+AVIF: menu/water-265.webp |
| public/source/originals/brand/logo.jpeg | foodpanda CDN `ro91-logo.jpeg` | 1280x936 / 177.4 KB | original, unaltered | NOT a logo mark: a Broast Ka Boss campaign creative (food + type). Used for palette sampling | palette only |
| public/images/cutouts/full-broast.png (+.webp) | — | 400x400 | public/source/originals/hussainabad/full-broast.jpeg | rembg u2net, no retouching; low-res (400px source), soft at hero scale | tier D candidate |
| public/images/cutouts/monster-chick.png (+.webp) | — | 400x400 | public/source/originals/hussainabad/monster-chick.jpeg | rembg u2net, no retouching; low-res (400px source), soft at hero scale | tier D candidate |
| public/images/cutouts/arabian-nuggets.png (+.webp) | — | 400x400 | public/source/originals/hussainabad/arabian-nuggets.jpeg | rembg u2net, no retouching; low-res (400px source), soft at hero scale | tier D candidate |
| ~~public/images/hero/hero-plate-{desktop,mobile}.{avif,webp}~~ | — | removed 2026-12-07 | crop of brand/logo.jpeg | letter variant A not chosen; files and `hero-plate.py` deleted | removed |
| public/images/hero/layers/{half-broast,monster-chick,big-arabian,arabian-nuggets}.{avif,webp} | — | up to 686x478 | public/source/originals/brand/logo.jpeg | rembg u2net + hand-traced outlines (nuggets box: traced outline only, rembg dropped its red walls), no baked shadow (the page draws it from the same file as a CSS mask); no inpainting. Straight cuts where another dish covered them in the source: sub left end, nuggets box bottom, burger bottom-bun right end. All three are hidden in the layout (by the box, the sub and the garlic dip); recheck if pieces move | hero A9 |
| public/images/hero/layers/{plain-fries,garlic-dip,add-meal,dew}.{avif,webp} (v3; bun, mirinda, 7up, nugget-box removed) | — | up to 326x365 | public/images/menu/* | rembg u2net (plain-fries box walls hand-traced), baked ink shadow; no white halo seen on red at 1440; add-meal cup shows partial 'AL ADEEB' print (not a usable wordmark); soft-drink brands belong to their owners | hero A9 |
| public/images/hero/layers/half-broast-open.{avif,webp} | — | 686x478 / 25.7 KB AVIF | hero half-broast cutout | its two buns masked away along the chicken and dip-cup edges (`hero-layers.py`); no pixel painted. One dip and the fries stay in the box | beat 2 |
| public/images/hero/layers/extra-bun.{avif,webp} | — | 261x181 / 4.9 KB AVIF | public/images/menu/extra-bun-400 | rembg u2net, baked ink shadow; shown at 220 CSS px or less | beat 2 |
| app/fonts/BigShouldersDisplay-900.woff | Google Fonts repository (`scripts/assets/fetch-fonts.sh`) | Latin subset | variable font instanced at wght 900 (`scripts/assets/glyph-masks.py`) | SIL Open Font License | self-hosted display face and hero letter masks |
| app/fonts/BigShouldersDisplay-800-price.woff | same variable font | 2.9 KB, digits and "Rs. ," only | instanced at wght 800 (`scripts/assets/glyph-masks.py`) | SIL Open Font License | menu prices |

## Sampled palette
| Role | Hex | Sampled from |
|---|---|---|
| Signboard red | #dd0d01 | `public/source/originals/brand/logo.jpeg` (campaign creative, red field top-centre, median of region). The creative's red runs #d60c02 to #fb4402 across the flame swirl; #dd0d01 is the dominant deep red. Not a photographed signboard: re-check if a signboard photo is saved to `public/source/manual/brand/`. |
| Red, deep (derived) | #ab0a01 | 75% signboard red + 25% near-black. Derived, not sampled. |
| Near-black | #160001 | same file, darkest 15% of the BROAST letters |
| Warm cream | #fae2be | same file, lightest 15% of the KA BOSS letters |
| Cream, dim (derived) | #b69e85 | 70% cream + 30% near-black. Derived, not sampled. |

Sampling script: `scripts/assets/palette.py`; log: `docs/qa/palette.log`.

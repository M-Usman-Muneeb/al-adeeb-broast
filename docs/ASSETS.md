# ASSETS — sourcing and log

Owner of the strategy: Claude (this section). Owner of the log table: Gemini.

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

## Log (Gemini appends)
| File | Source URL | Original size (px / KB) | Derived from | Approval / licence note | Status |
|---|---|---|---|---|---|
| | | | | | |

## Sampled palette (Gemini fills, Claude uses)
| Role | Hex | Sampled from |
|---|---|---|
| Signboard red | TODO | |
| Near-black | TODO | |
| Warm cream | TODO | |

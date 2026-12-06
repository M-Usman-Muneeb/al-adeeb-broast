# Al Adeeb Broast — shared agent rules (Claude Code + Gemini CLI)

Single source of truth. `CLAUDE.md` and `GEMINI.md` import this file. Keep it short; detail lives in `/docs`.

## Project
Marketing + menu website for **Al Adeeb Broast** (Saudi-style spicy injected broast, Karachi; branches: Hussainabad and DHA). Built for the owner. Goal: a scroll-driven, cursor-reactive site that does **not** look like generic AI output.

Read first, in this order, and nothing more until the task needs it:
1. `docs/PROGRESS.md` (state, open requests, open facts)
2. `PRODUCT.md` (brand, audience, voice)
3. `docs/PLAN.md` (current phase only)

## Stack
Next.js (App Router) + TypeScript + Tailwind. `gsap` (ScrollTrigger) + `lenis` for scroll, `motion` for UI transitions, `three` + `@react-three/fiber` only for ONE signature element. Deploy target: Vercel.

## Lanes — who may write where
| Lane | Owner | Paths |
|---|---|---|
| Code and design | Claude Code | `app/`, `src/`, `components/`, styles, `DESIGN.md`, `docs/PLAN.md`, `docs/DECISIONS.md`, `docs/scroll-script.md`, `package.json` |
| Data and assets | Gemini CLI | `data/`, `public/images/`, `public/source/`, `scripts/assets/`, `docs/ASSETS.md` log, `docs/qa/` |
| Shared, append-only | both | `docs/PROGRESS.md` |

Never edit a file in the other lane. Need a change there? Append a `REQUEST (from claude|gemini): ...` line to `docs/PROGRESS.md`.

## Git
Same working tree, same branch. Commit **only your own lane**: `git add <your paths>`. Never `git add -A`, `git stash`, `git reset --hard`, `git checkout -- .`, or force-push. Prefix messages `[claude]` or `[gemini]`. One logical change per commit.

## Facts rule
Never invent business facts: phone, WhatsApp, address, opening hours, prices, reviews, awards, founding year. Use only `data/brand.json` and `data/menu.json`. Unknown means `TODO(owner)` plus a line under "Open facts" in `docs/PROGRESS.md`. Copy prices exactly and format as `Rs. 1,050`. Do not display ratings until `displayRatings` is true in `data/brand.json`.

## Anti-slop (non-negotiable)
- No purple, indigo or blue-to-pink gradients. No glassmorphism. No blurred gradient blobs.
- No emoji or icon-in-a-circle feature rows. No row of three equal cards. No everything-centered layouts.
- No default font stack (Inter, Roboto, system). Every typeface choice is recorded in `DESIGN.md` with a reason.
- No stock copy: "Welcome to", "Experience the taste of", "elevate", "crafted with passion", "mouth-watering", lorem ipsum. Copy is short, specific, in the voice defined in `PRODUCT.md`.
- Do not leave default component-library styling untouched.
- Every animation has a job (reveal, guide the eye, react to the cursor). No decorative floating or bobbing.
- Colour comes from the brand: signboard red, near-black, warm cream. Sample hex values from real brand images (`docs/ASSETS.md`); never invent them.
- Design dials (Taste Skill): VARIANCE high, MOTION high, DENSITY low.
- Before committing UI, run `npx impeccable detect` and fix every finding.

## Motion and interaction rules
- Scroll: Lenis synced to GSAP ScrollTrigger. Hero is a canvas image-sequence scrub (or layered parallax) with a static poster.
- Cursor effects (tilt, magnetic, parallax) only under `(hover: hover) and (pointer: fine)`.
- Touch devices and `prefers-reduced-motion`: simplified or autoplay fallback. Never scroll-jack on mobile.
- Targets (not guarantees): smooth on a mid-range Android, no layout shift, hero LCP under 2.5 s, desktop hero frames under ~6 MB total, mobile set under ~2.5 MB.

## Context hygiene (prevents crashes and runaway usage)
- Do not read `node_modules`, `.next`, lockfiles, `public/images/**`, `public/source/**` or frame sequences. Use `ls` and file sizes. View at most 1–2 images at a time.
- Do not paste large files into replies. Edit in place. Keep replies short.
- Long jobs (ffmpeg, scraping, batch conversion) are scripts in `scripts/assets/` that log to `docs/qa/*.log`. Report the log path, not the log.
- One phase at a time. Stop at the phase gate and summarise in 10 lines or fewer.
- Code phases end with `npm run build` passing.

## Installs and permissions (both agents)
- Never install skills, plugins, extensions or global packages, and never write outside this project folder (no `~/.claude`, `~/.gemini`, `~/.agents`). If something needs installing, stop and ask the user to run it in their own shell.
- Never pass `--yes` / `-y` to skip a confirmation, and never ask for "always allow" rules to be saved.

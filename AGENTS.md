# Al Adeeb Broast — agent rules (Claude Code only)

Gemini was dropped on 2026-12-07; its files are archived in `docs/archive/gemini/`. `CLAUDE.md` imports this file. Keep it short; detail lives in `/docs`.

## Project
Marketing + menu website for **Al Adeeb Broast** (Saudi-style spicy injected broast, Karachi; branches: Hussainabad and DHA). Built for the owner. Goal: a scroll-driven, cursor-reactive site that does **not** look like generic AI output.

Read first, in this order, and nothing more until the task needs it:
1. `docs/PROGRESS.md` (state, open requests, open facts)
2. `PRODUCT.md` (brand, audience, voice) and `DESIGN.md`
3. `docs/PLAN.md` (current phase only)

## Stack
Next.js (App Router) + TypeScript + Tailwind. `gsap` (ScrollTrigger) + `lenis` for scroll, `motion` for UI transitions, `three` + `@react-three/fiber` only for ONE signature element. Deploy target: Vercel.

## Working folders
Code and design: `app/`, `components/`, styles, `DESIGN.md`, `docs/*`. Data: `data/`. Assets: originals untouched in `public/source/originals/`, manual saves in `public/source/manual/`, derived images in `public/images/`, scripts in `scripts/assets/` (own `package.json`, Python venv at `scripts/assets/.venv`, both gitignored), logs in `docs/qa/`.

## Git
Commit one logical change at a time with the prefix `[claude]`. Add specific paths. Never `git add -A` (except the initial scaffold), `git stash`, `git reset --hard`, `git checkout -- .`, or force-push.

## Facts rule
Never invent business facts: phone, WhatsApp, address, opening hours, prices, reviews, awards, founding year. Use only `data/brand.json` and `data/menu.json`. Unknown means `TODO(owner)` plus a line under "Open facts" in `docs/PROGRESS.md`. Copy prices exactly and format as `Rs. 1,050`. Do not display ratings until `displayRatings` is true in `data/brand.json`. When sources disagree, list the conflict in `data/menu-conflicts.md` or "Open facts"; do not pick a winner.

## Anti-slop (non-negotiable)
- No purple, indigo or blue-to-pink gradients. No glassmorphism. No blurred gradient blobs.
- No emoji or icon-in-a-circle feature rows. No row of three equal cards. No everything-centered layouts.
- No default font stack (Inter, Roboto, Arial, Geist defaults). Typeface choices are recorded in `DESIGN.md` with a reason.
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

## Assets and bot protection
Foodpanda blocks automated access (HTTP 403, bot detection). Do not try to bypass it: no stealth plugins, no spoofed headers, no CAPTCHA solving. Use manual saves in `public/source/manual/`, or public image-CDN URLs that load without a block. If something returns 403, stop and tell the user.

## Context hygiene (prevents runaway usage)
- Do not read `node_modules`, `.next`, lockfiles, or bulk images/frame sequences. Use `ls` and file sizes. View at most 1–2 images at a time.
- Do not paste large files into replies. Edit in place. Keep replies short.
- Long jobs (ffmpeg, batch conversion) are scripts in `scripts/assets/` that log to `docs/qa/*.log`. Report the log path, not the log.
- One phase at a time. Stop at the phase gate and summarise in 10 lines or fewer. `/clear` between phases; state lives in `docs/PROGRESS.md`.
- Code phases end with `npm run build:qa` passing.

## Builds and the user's preview
- The user's preview runs from `.next` (usually `npm run dev` on :3000). Never run `next build`, `npm run build` or `next start` against `.next` while it may be running: a build overwrites the chunks it serves and every CSS/JS request returns 500.
- For every check, use `npm run build:qa` and `npm run start:qa` (folder `.next-qa`, port 3100). QA scripts default to `http://localhost:3100`.
- Never restart, kill or `pkill` the user's server on :3000. Stop only the :3100 server you started.

## Installs and permissions
- Never install skills, plugins, extensions or global packages, and never write outside this project folder. If something needs installing, stop and ask the user to run it in their own shell.
- Never pass `--yes` / `-y` to skip a confirmation, and never ask for "always allow" rules to be saved.

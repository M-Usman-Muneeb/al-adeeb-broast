# 09 — Push Al Adeeb Broast to GitHub

Goal: put this project on GitHub as a new **private** repo under the account `M-Usman-Muneeb`, named `al-adeeb-broast`, with a proper README. Do not change any site code or design. Do not make the repo public. Do not force-push. Stop and tell me if any step fails.

## Step 0 — Safety checks (stop if anything is wrong)
1. `git status` and `git remote -v`. There should be no remote yet. If one exists, stop and tell me.
2. `gh auth status`. It must be logged in as `M-Usman-Muneeb`. If not, stop and tell me to run `gh auth login`.
3. Check that no secrets are tracked: no `.env*` files, no API keys, tokens or passwords in tracked files (ignore the third-party skill folders handled in Step 1). If you find one, stop and tell me.

## Step 1 — Clean up what gets uploaded (do not delete anything from disk)
These folders are copies of third-party skills and local tool config. They are not my code, so stop tracking them with `git rm -r --cached` and add them to `.gitignore`:
- `.agents/skills/design-taste-frontend/`, `.agents/skills/impeccable/`
- `.claude/skills/design-taste-frontend/`, `.claude/skills/impeccable/`
- `.claude/agents/impeccable-*.md`
- `.impeccable/`
Keep tracking: `.claude/skills/al-adeeb-brand/`, `.agents/skills/al-adeeb-brand/`, `.claude/settings.json`, `CLAUDE.md`, `AGENTS.md`, `docs/`.
Also add `docs/qa/**/*.log` to `.gitignore` (so `docs/qa/phase8/server.log` is not uploaded).

## Step 2 — Write README.md (replace the current one)
Plain, professional English, no emojis. Only true facts from this repo. Include:
- Title: **Al Adeeb Broast — website concept**
- One short paragraph: an unofficial concept website for Al Adeeb Broast, a Saudi-style spicy injected broast spot in Karachi (two branches: Hussainabad and DHA).
- Features (short list): hero where the dishes break out of the "BROAST" headline and react to the cursor; "What's in the box" scroll section that opens the Half Broast box; menu with real prices and a "Build your tray" cart with branch picker; branches with Foodpanda links; works on phones; respects reduced motion.
- Tech stack: Next.js (App Router), TypeScript, Tailwind CSS, GSAP + ScrollTrigger, Lenis, Motion (take exact versions from package.json only if useful).
- Run locally: `npm install`, `npm run dev`; production: `npm run build` then `npm run start`.
- Data note: menu and brand facts live in `data/menu.json` and `data/brand.json`; unknown facts (for example opening hours) are left out, not guessed.
- Credit: Made by Muhammad Usman (github.com/M-Usman-Muneeb).
- Disclaimer: This is an unofficial concept and is not affiliated with or endorsed by Al Adeeb Broast. The name, logo, menu and food photos belong to Al Adeeb Broast and are used here only to present the concept. No licence is granted for those brand assets.
- Do not add a LICENSE file.

## Step 3 — Check it still builds
Run `npm run lint` and `npm run build`. Both must pass. If either fails, stop and tell me (do not change site code to fix it without asking).

## Step 4 — Commit
One commit: `Prepare repo for GitHub: README, stop tracking third-party skills`.

## Step 5 — Create the repo and push
`gh repo create M-Usman-Muneeb/al-adeeb-broast --private --source=. --remote=origin --push --description "Unofficial concept website for Al Adeeb Broast, Karachi. Next.js, TypeScript, Tailwind, GSAP."`
Then add topics: `nextjs`, `typescript`, `tailwindcss`, `gsap`, `website-concept`.

## Step 6 — Report back
Tell me in simple words: the repo URL, how many files were uploaded, and confirm it is private.

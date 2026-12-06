# 01 — Claude Code: scaffold (Phase 0)

Run in Claude Code, project root. Paste everything below the line.

---

Read AGENTS.md and CLAUDE.md first. We are in Phase 0 of docs/PLAN.md.

This folder is not empty (rules, docs, data seeds), so do NOT run create-next-app here. Instead:
1. Scaffold Next.js (App Router, TypeScript, Tailwind, ESLint, no src-dir unless you prefer it, import alias @/*) in /tmp/al-adeeb-scaffold.
2. Copy everything from the scaffold into this folder including dotfiles, WITHOUT overwriting any existing file. Merge `.gitignore` instead of replacing it, and append these lines: `scripts/assets/.venv`, `scripts/assets/node_modules`, `docs/qa/*.log`. Do not ignore `public/source/originals/`.
3. If a scaffold README.md is generated, keep it short and do not overwrite anything else.
4. `npm install`, then add: gsap, lenis, three, @react-three/fiber, @react-three/drei, motion.
5. `git init` if needed; first commit `[claude] scaffold` including only scaffold + existing files (this is the one time you may add everything).
6. Verify `npm run dev` starts and `npm run build` passes. Do not build UI.
7. Make the project skill available to you: copy `.agents/skills/al-adeeb-brand/` to `.claude/skills/al-adeeb-brand/` (keep the original; Gemini reads it from `.agents/skills`). Also create `.claude/settings.json` denying Read on `./.env`, `./.env.*`, `./node_modules/**` and `./.next/**`.
8. Append a dated entry to docs/PROGRESS.md and tick Phase 0 in docs/PLAN.md.

Stop and summarise in 10 lines or fewer.

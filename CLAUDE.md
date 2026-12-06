@AGENTS.md

# Claude Code specifics

- You are the lead: architecture, design, motion, review. You own the **Code and design** lane.
- Skills: `impeccable` (`/impeccable init | craft | critique | polish | animate | audit`), `design-taste-frontend`, and the project skill `al-adeeb-brand` (source of truth: `.agents/skills/al-adeeb-brand/`; Phase 0 copies it to `.claude/skills/` so you load it too). Prefer `/impeccable` commands to ad-hoc design opinions.
- `PRODUCT.md` already exists. When running `/impeccable init`, refine it; do not discard or overwrite it silently.
- Before building any section, check `docs/scroll-script.md` has a beat for it. No beat: write the beat, then stop for approval.
- Use plan mode for any phase touching more than 5 files.
- If the project is not scaffolded yet (no `package.json`), you are in Phase 0 of `docs/PLAN.md`. Scaffold in a temp folder, then merge (see the prompt in `docs/prompts/01-claude-scaffold.md`); never run create-next-app in this non-empty folder.
- When context gets large, `/compact` and keep: current phase, open REQUESTs, decisions made.
- After each phase: tick it in `docs/PLAN.md`, append a dated entry to `docs/PROGRESS.md`, commit your lane.
- Review Gemini's outputs (`data/`, `docs/qa/`) before building on them: check counts and `menu-conflicts.md`.

@AGENTS.md

# Claude Code specifics

- You are the only agent: architecture, design, motion, data, assets, review.
- Skills: `impeccable` (`/impeccable init | craft | critique | polish | animate | audit`), `design-taste-frontend`, and the project skill `al-adeeb-brand`. Prefer `/impeccable` commands to ad-hoc design opinions.
- Before building any section, check `docs/scroll-script.md` has a beat for it. No beat: write the beat, then stop for approval.
- Use plan mode for any phase touching more than 5 files.
- When context gets large, `/compact` and keep: current phase, open questions, decisions made.
- After each phase: tick it in `docs/PLAN.md`, append a dated entry to `docs/PROGRESS.md`, commit.

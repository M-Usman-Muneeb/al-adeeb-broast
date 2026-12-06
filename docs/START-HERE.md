# START HERE — runbook (Claude Code only)

Everything runs in Claude Code from the VS Code terminal, project root `~/Desktop/al-adeeb`. Run `/clear` between phases; state lives in `docs/PROGRESS.md` and `docs/PLAN.md`.

| Phase | Starter line to paste |
|---|---|
| 2 (images) + 3 | `Read AGENTS.md, CLAUDE.md and docs/prompts/02-claude-assets.md, then carry out that prompt exactly.` |
| 4 art direction | `Read AGENTS.md, CLAUDE.md, PRODUCT.md, DESIGN.md and docs/prompts/05-claude-scroll-script.md, then carry out that prompt. Stop after proposing 3 concepts and wait for my pick.` |
| 5 hero spike | `Read AGENTS.md, CLAUDE.md and docs/prompts/06-claude-hero-spike.md, then carry out that prompt exactly.` |
| review (new session) | paste `docs/prompts/07-review.md` |

Phases 6–9 prompts will be written after the hero spike.

After each phase: paste Claude's summary to your advisor, run `git log --oneline -5` and `git status`, then start the next phase.

Rules: no installs or "always allow" without asking; no generated imagery or credit-costing tools without approval; new facts go in `data/brand.json`, never guessed; Foodpanda blocks automation, so never bypass it.

| Problem | Fix |
|---|---|
| Foodpanda 403 | stop; save images manually into `public/source/manual/` |
| Context bloats | `/compact` or `/clear`; state is in the docs |
| Hero janky on phone | fall back to tier D layered parallax (docs/ASSETS.md) |

# START HERE — runbook (Claude Code + Gemini CLI)

You run everything from the VS Code terminal. Three terminal tabs: **A = Claude Code**, **B = Gemini**, **C = plain shell**. All commands run in the project root: `cd ~/Desktop/al-adeeb`.

## 0. Prerequisites (tab C)
```bash
node -v        # need 20 or newer
git --version
python3 --version
brew install ffmpeg      # for frame/image work (skip if `ffmpeg -version` works)
```

## 1. Install and test Gemini CLI (tab C, once)
```bash
npm install -g @google/gemini-cli@latest      # or: brew install gemini-cli
gemini -m gemini-4-hydrogen
```
- First launch: choose Google sign-in (OAuth) and finish in the browser.
- Type `/model` to confirm the model. If `gemini-4-hydrogen` is not offered, create an API key in Google AI Studio, then `export GEMINI_API_KEY=<key>` in that tab and retry. If it still fails, tell your advisor what the CLI shows.
- Exit with `/quit` for now.

## 2. Phase 0 — scaffold (tab A, Claude Code)
```bash
claude
```
Trust the folder when asked. Then paste:
```
Read AGENTS.md, CLAUDE.md and docs/prompts/01-claude-scaffold.md, then carry out that prompt exactly. Stop at the gate and summarise in 10 lines or fewer.
```
Wait until it finishes and `npm run build` passes. Do not start Gemini before this ends.

## 3. Install skills (tab C, after Phase 0)
```bash
npx impeccable install
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```
- If the Taste installer asks which agents: pick **Claude Code** only.
- Restart Claude Code (tab A: `/exit`, then `claude`). Restart Gemini later (step 5).
- Check: in Claude Code type `/` and look for `impeccable`. In Gemini later: `/skills list` should show `impeccable` and `al-adeeb-brand`; if not, `/skills reload`.

## 4. Phase 1 — design context (tab A)
```
Read AGENTS.md, CLAUDE.md and docs/prompts/03-claude-design-context.md (skip its install section, already done), then carry out that prompt. Stop at the gate.
```
Answer its questions briefly. Confirm DESIGN.md when you are happy with it.

## 5. Phase 2 — menu and brand data (tab B, Gemini)
```bash
gemini -m gemini-4-hydrogen
```
```
Read AGENTS.md, GEMINI.md and docs/prompts/02-gemini-data.md, then carry out that prompt exactly. Report in 10 lines or fewer.
```
Gemini may run alongside Claude from here on, because their lanes don't overlap. If Foodpanda blocks it, it should stop; then save product images by hand into `public/source/manual/` and tell Gemini.

## 6. Phase 3 — asset processing (tab B, after Phase 2)
```
Read AGENTS.md, GEMINI.md, docs/ASSETS.md and docs/prompts/04-gemini-assets.md, then carry out that prompt exactly. Report in 10 lines or fewer.
```

## 7. Phase 4 — art direction and scroll script (tab A)
Run `/clear` first (progress lives in the files, not the chat), then:
```
Read AGENTS.md, CLAUDE.md, PRODUCT.md, DESIGN.md and docs/prompts/05-claude-scroll-script.md, then carry out that prompt. Stop after proposing 3 concepts and wait for my pick.
```
Pick one, approve the storyboard it writes.

## 8. Phase 5 — hero spike (tab A, after Phase 3 and 4)
`/clear`, then:
```
Read AGENTS.md, CLAUDE.md and docs/prompts/06-claude-hero-spike.md, then carry out that prompt exactly.
```

## 9. Review (any time, NEW Claude session)
Paste the prompt from `docs/prompts/07-review.md`.

## After each phase
1. Paste the agent's summary (and `data/menu-conflicts.md` after Phase 2) to your advisor.
2. Run `git log --oneline -5` and `git status` to see what was committed.
3. Only then start the next phase.

## Rules of the road
- One agent per lane at a time. Claude never touches `data/` or `public/images/`; Gemini never touches `app/`, `components/` or `package.json`.
- Never let either agent run `git add -A`, `git stash` or `git reset --hard`.
- If an agent starts reading lots of images or logs, stop it and say: "Follow the Context hygiene section of AGENTS.md."
- Generated imagery and credit-costing tools (Higgsfield etc.) only after you approve in chat.
- New facts (phone, hours, addresses) go in `data/brand.json` by you or the owner, never guessed by an agent.

## Troubleshooting
| Problem | Fix |
|---|---|
| `create-next-app` refuses the folder | Use the temp-scaffold prompt (01); do not run it in place |
| Gemini says model not found | `/model`; use an AI Studio API key; report what you see |
| Skills missing in Gemini | `/skills reload`, then `/skills list`; reinstall with `npx impeccable install`, restart |
| Agent loops or context bloats | Claude: `/compact`; Gemini: restart. State lives in `docs/PROGRESS.md` |
| Foodpanda blocks scraping | Stop; save images manually to `public/source/manual/`; Gemini processes from there |
| Hero janky on phone | Phase 5 gate: report FPS; simplify to tier D layered parallax |

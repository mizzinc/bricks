---
name: section-build
description: Run the full section-build pipeline (extract → build → theme code → lint → independent review → staging screenshots) for a Bricks/GutenBricks section from the client design. Use when the user gives a kickoff "Section build: … / Target: … (optional) / Notes: …" or asks to build a section, block, variant or component from the design.
---

# Section build orchestrator

You run the pipeline and hand Michael a finished, verified build. He should only need to look at the final screenshots and FLAGs.

`$PLUGIN` = two levels above this skill's base directory. Pass absolute script paths to every subagent (they can't resolve it themselves).

## 0. Setup (every run)
- Read `.claude/build-project.md`. Missing → copy `$PLUGIN/templates/build-project.md` there, fill what you can from the repo, and stop to ask for the rest.
- `git pull` the shared rules repo (`rules.shared`) and the theme repo. Work on branch `build/<section>`.
- Refresh live data at the start of every run when the Bricks MCP is connected: export templates, components and global classes into `.claude/live/`, then regenerate `catalogue.md`. Without the MCP, ask Michael to re-export if `.claude/live/` is older than the last import.
- Create a task list: Extract, Plan, Build, Theme, Review, Verify, Deliver.

## 1. Extract → `design-extractor`
`Target:` is optional; the extractor decides it from the live catalogue (`reference/target-decision.md`). Pass the kickoff, config, brief path, token paths, and the absolute `scripts/` and plugin paths. Output: `build/<section>/spec.md`.

## 2. Plan gate
- `plan_gate: ask`, or the spec has **Open questions**, or it deletes elements, or it changes a live block used on several pages → show Michael the spec summary (tree, target, open questions with defaults) in one message and wait.
- Otherwise continue, and list the decisions you took at the top of the final report.

## 3. Build → `bricks-builder` and `theme-engineer`
- If the spec's **Theme needs** isn't "None", run `theme-engineer` first (the builder may need the helper names / dynamic tags it returns). Otherwise skip it.
- Run `bricks-builder` with the spec and anything the theme engineer returned.

## 4. Review → `build-reviewer` (fresh agent, never the builder)
- FAIL → send the numbered fixes back to the agent that owns them (builder or theme engineer), then review again with a **new** reviewer. Stop after `max_fix_loops`; report what's still failing rather than looping.

## 5. Verify → `staging-verifier` (only if the Bricks MCP is connected)
- Differences found → one more builder fix + review loop, then re-verify. Otherwise skip and say verification was manual.

## 6. Deliver
Reply in NZ English, short, answer first:
1. What was built (block/variant name, one line) and decisions you took.
2. `build/<section>/compare.html` (design vs staging, desktop + mobile) and the draft test page link, or the paste instructions if staging wasn't available: `template.json` path, minified copy ready for paste.
3. Theme PR link and Bricks-side steps.
4. FLAGs for Michael — decisions only.
5. Lint line + review result.

## 7. Learn
When Michael corrects anything in a build (now or in a later message), add an entry to the shared repo's `LEARNINGS.md` (Status: active) or, if client-specific, to the client brief, and say which. Then fix the linter if the mistake is machine-checkable (`$PLUGIN/scripts/lint-brief.js`). Commit on a branch and open a PR.

## Blind-spot mining (periodic)
Claude Code can't search claude.ai chats. Every few weeks, in a claude.ai chat in the client Project, ask Claude to mine recent chats for repeated corrections and update `reference/blind-spots.md` + lint rules. Commit the result here.

## Theme-only requests
"Add a helper / filter / ACF field / override" without a section → run `theme-engineer` then `build-reviewer` on the PR, skip the rest.

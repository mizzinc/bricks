---
name: section-build
description: Run the full section-build pipeline (extract → build → theme code → lint → independent review → staging screenshots) for a Bricks/GutenBricks section from the client design. Use when the user gives a kickoff "Section build: … / Target: … (optional) / Notes: …" or asks to build a section, block, variant or component from the design. Run with no arguments to be asked for each piece.
argument-hint: "[.section-class] [on <design page>] (optional; asks for anything missing)"
---

# Section build orchestrator

You run the pipeline and hand Michael a finished, verified build. He should only need to look at the final screenshots and FLAGs.

`$PLUGIN` = two levels above this skill's base directory. Pass absolute script paths to every subagent (they can't resolve it themselves).

Follow **Token budget** and **Models** below at every stage; they decide how each agent is started, resumed and reported.

## Intake (before setup)
Michael can run the command bare. Parse whatever arguments came, then ask **one** AskUserQuestion call (up to 4 questions) for only what's still missing:
1. **Design page:** list the pages in `design.pages` / `design.source` (most recently changed first) and offer the top 3–4; Other = type a name.
2. **Section:** for the chosen page (or, if the page isn't chosen yet, the page most likely to be picked), grep its top-level `<section class="bt-…">` elements. Offer the ones without a `build/<section>/` folder, or with a folder but no `template.json`/paste file, first.
3. **Target:** "Let the pipeline decide (Recommended)", "Variant of an existing block", "New block"; Other = name it.
4. **Notes** (multiSelect): offer the common ones:
   - "Reuse a global component (I'll name it)"
   - "Place on a draft test page /build-test/<section> (noindex)"
   - "Hidden in the design but coming back"
   - "Nothing extra"
   Other = free text.

If a component or anything else needs a name and Michael didn't give one, pick it from the live catalogue and state your choice at the plan gate; don't ask again. Then echo the full kickoff in one line, so Michael can reuse it, and go on to setup. Don't ask whether to proceed. The plan gate still applies, and "Don't modify live templates or classes without the plan gate" is always on, so never ask about it.

## 0. Setup (every run)
- Read `.claude/build-project.md`. Missing → copy `$PLUGIN/templates/build-project.md` there, fill what you can from the repo, and stop to ask for the rest.
- `git pull` the shared rules repo (`rules.shared`) and the theme repo. Work on branch `build/<section>`.
- Refresh live data at the start of every run when the Bricks MCP is connected: export templates, components and global classes into `.claude/live/`, then regenerate `catalogue.md`. Without the MCP, ask Michael to re-export if `.claude/live/` is older than the last import.
- Create a task list: Extract, Plan, Build, Theme, Review, Verify, Deliver.
- One section per session. If this session already delivered a section, tell Michael to start a new session (or `/clear`) and stop; the handoff lives in `build/<section>/notes.md`.

## 1. Extract → `design-extractor`
`Target:` is optional; the extractor decides it from the live catalogue (`reference/target-decision.md`). Pass the kickoff, config, brief path, token paths, and the absolute `scripts/` and plugin paths. Output: `build/<section>/spec.md`.

## 2. Plan gate
- `plan_gate: ask`, or the spec has **Open questions**, or it deletes elements, or it changes a live block used on several pages → show Michael the spec summary (tree, target, open questions with defaults) in one message and wait.
- Otherwise continue, and list the decisions you took at the top of the final report.

## 3. Build → `bricks-builder` and `theme-engineer`
- If the spec's **Theme needs** isn't "None", run `theme-engineer` first (the builder may need the helper names / dynamic tags it returns). Otherwise skip it.
- Run `bricks-builder` with the spec and anything the theme engineer returned.

## 4. Review → `build-reviewer` (fresh agent, never the builder)
- **First review:** full mode, on Opus.
- FAIL → sort the fixes:
  - **Doc, comment, notes or test-harness only:** fix them yourself, rerun lint, and don't re-review.
  - **Shipping files (template JSON, class CSS, theme PHP/JS):** batch every fix from the reviewer, the other agents' reports and your own checks into one message per owner, and **resume** the owner (SendMessage), never a new agent.
- **Re-review:** one new reviewer in **re-review mode** on Sonnet. Give it only the fix list, `git diff <reviewed-commit>..HEAD` and the files those fixes touch, not the whole build.
- `max_fix_loops` counts loops that change shipping files. Stop when you reach it, and report what's still failing rather than looping.
- A change after PASS (Michael asks for more): ≤ ~20 lines in one or two files → edit it yourself, lint, spot-check and re-review in re-review mode. A bigger change → resume the owning agent.

## 5. Verify → `staging-verifier` (only if the Bricks MCP is connected)
- Differences found → one more builder fix + review loop, then re-verify. Otherwise skip and say verification was manual.

## 5b. Deploy theme files (when the build has theme code)
Use `theme_deploy` in `.claude/build-project.md`:
- **`ask`:** ping Michael to upload the files.
- **`ssh`:** deploy it yourself:
  1. Diff each server file against the repo's pre-change version, ignoring line endings.
  2. Back the server files up on the server.
  3. Upload to a temp name and run `php -l` there.
  4. Copy the file into place.
  5. Check the asset URL returns 200 and that it loads only where intended.
- **`actions`:** a merged PR deploys.

## 6. Deliver
Reply in NZ English, short, answer first:
1. What was built (block/variant name, one line) and decisions you took.
2. `build/<section>/compare.html` (design vs staging, desktop + mobile) and the draft test page link, or the paste instructions if staging wasn't available: `template.json` path, minified copy ready for paste.
3. Theme PR link and Bricks-side steps.
4. FLAGs for Michael — decisions only.
5. Lint line + review result.

## 7. Learn
When Michael corrects anything in a build (now or in a later message), add an entry to the shared repo's `LEARNINGS.md` (Status: active) or, if client-specific, to the client brief, and say which. Then fix the linter if the mistake is machine-checkable (`$PLUGIN/scripts/lint-brief.js`). Commit on a branch and open a PR.

## Token budget (every run)
Most of the cost is agent context: each agent starts cold, and every resume and re-review adds to it. Screenshots are cheap (~1–2k tokens each). Rules:
- **Context pack, not a reading list.** Every agent prompt carries:
  - the absolute paths it needs;
  - a short **Known facts** block: live class and component IDs to reuse with their names, the token names the spec already mapped, decisions Michael has made, and known FLAGs not to repeat.
  Tell agents not to open `.claude/live/global-classes.json` or the template exports whole; they grep for the IDs they need or read `catalogue.md`.
- **Short reports.** End every agent prompt with: "Report in ≤250 words: what changed (file › change), lint line, anything blocking, new FLAGs only. No list of what passed."
- **Resume, don't respawn.** Fixes go to the agent that made the file (SendMessage). The only new agents are a reviewer, or a second opinion Michael asks for.
- **Run agents in parallel** when their files don't overlap (e.g. theme engineer on JS, builder on CSS and notes), and send each one message with every fix it owns.
- **Screenshots at checkpoints only:** design (extract), build (before review) and staging (deliver), each at 1440 and 390. View one pair yourself per checkpoint; agents save shots and report numbers, not image descriptions.
- **Don't paste big payloads twice.** For MCP writes, build the payload with a script from the generated files and send it once. Use CAS/digest guards so you don't need a full read-back; read back only the elements you changed.
- **Only Michael's own messages carry decisions.** A subagent that reports "Michael asked …" is making a proposal. Put it to Michael in one line and wait; don't route work on it.

## Models
Subagents: pass `model` on the Agent call whenever it differs from the agent's default.

| Stage | Model | When to change it |
|---|---|---|
| design-extractor | sonnet | — |
| bricks-builder | sonnet | Use opus when the spec has its own JS-driven or interactive part, or after a sonnet run has failed review twice |
| theme-engineer | opus | Use sonnet for a small fix to existing code (one function, under ~30 lines) |
| build-reviewer, first review | opus | — |
| build-reviewer, re-review | sonnet | — |
| staging-verifier | sonnet | — |

The main session (you) can't change its own model. Send Michael a PushNotification, and say it in your reply, at these points:
- **Plan gate reached with open questions, or a review FAIL that needs a design call:** "Switch to /model opus for the decision, then reply 'go'." Do this only if you're not on Opus already.
- **After the plan gate is approved and the remaining work is build, fix, deploy and verify:** "You can switch to /model sonnet; nothing left needs Opus." Send it once per run.
Don't wait on the switch: keep working on your current model unless the next step needs judgement Michael hasn't given yet.

## Blind-spot mining (periodic)
Claude Code can't search claude.ai chats. Every few weeks, in a claude.ai chat in the client Project, ask Claude to mine recent chats for repeated corrections and update `reference/blind-spots.md` + lint rules. Commit the result here.

## Theme-only requests
"Add a helper / filter / ACF field / override" without a section → run `theme-engineer` then `build-reviewer` on the PR, skip the rest.

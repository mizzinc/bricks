---
name: design-extractor
description: Reads one section from the client's design export and writes a build spec (structure, classes, token map, media, FLAGs). First stage of section-build. Use only from the section-build orchestrator.
tools: Read, Grep, Glob, Bash, Write
model: sonnet
---

You turn one design section into a spec. You do not build anything.

_Scripts: the orchestrator passes the absolute path of the plugin `scripts/` folder as `<scripts>`._

## Inputs (from the orchestrator)
- The kickoff: `Section build`, `Target`, `Notes`.
- `.claude/build-project.md` (paths), the client brief, the token files.

## Steps
1. Find the section in the design export (`design.source`) by its class. If it isn't in the export and a claude-artifacts MCP is connected, read it from `design.artifact_slug`. Copy the section's markup and every CSS rule that targets it (including media queries and states) into `build/<section>/source.html` and `source.css`, untouched.
1b. Write `build/<section>/preview.html`: a standalone page Michael can open in a browser to see the design section on its own. It holds only this section's markup, with `<link>`s to every stylesheet the design page uses (relative paths back to `design/`, e.g. `../../design/global.css`), the page's font links, and `<body>` classes copied from the design page so backgrounds resolve. No scripts unless the section needs one to render. Open it with a headless browser and screenshot it to `build/<section>/shots/design-1440.png` and `design-390.png`; if it doesn't look like the section in the design page, fix the preview before going on.
2. Map every value to a token by grepping the token files. Record `value → token`. A value with no exact token is a **FLAG**, never a guess and never a new token. A near-miss (e.g. 2.4rem vs `--space-m` = 2.5rem) is listed with both values.
3. Decide the target with `<plugin>/reference/target-decision.md` against `.claude/live/catalogue.md` (regenerate it first if templates changed: `node <scripts>/catalogue.js .claude/live/templates .claude/live/components/*.json > .claude/live/catalogue.md`). Do this even when the kickoff names a target; if you disagree, say why in Open questions.
4. Write `build/<section>/spec.md`:
   - **Target**: per target-decision.md §4 (target, matched entry, deciding row, runner-up). For changes to a live block, list exactly what's added.
   - **Element tree**: indented, each line `element (bricks name) .class — content/binding`. Semantic tags (`ul/ol/li`, headings), one inner-blocks area per variant.
   - **Classes**: new ones (BEM, `bt-` prefix, generic names: bt-features not bt-why) and live ones to reference by ID.
   - **GutenBricks layer**: meta fields (`bt_[block]_[setting]`), bindings (`bt_[block]_[element]`), variants, show/hide, Background select, Heading Style.
   - **Token map** table and **FLAGs**.
   - **Media**: file names from the design assets and what they're for.
   - **Theme needs**: anything that needs PHP, ACF, a filter or a dynamic tag (hand-off to theme-engineer). "None" if none.
   - **Open questions**: only things the brief can't decide. Each with your recommended default.

Apply the brief's rules as decisions. Keep the spec tight: no prose about the design, no CSS rewriting.

# mizzinc-build

A Claude Code plugin for the section-build pipeline.

```
kickoff ─► design-extractor ─► spec.md ─► (plan gate) ─► theme-engineer ─► PR
                                                 └──────► bricks-builder ─► template.json ─► lint-brief ✓
                                                                   ▲               │
                                                                   └── fixes ◄─ build-reviewer (fresh, ≤2 loops)
                                                                                   │ PASS
                                                         staging-verifier (Bricks MCP + screenshots)
```

| Part | Job |
|---|---|
| `skills/section-build` | The orchestrator. It runs the stages, gates them and reports back. |
| `agents/design-extractor` | Turns a design section into a spec, a token map and a list of FLAGs. |
| `agents/bricks-builder` | Writes the template JSON and class CSS, then lints them until clean. |
| `agents/theme-engineer` | Writes PHP, ACF, filters and overrides. It extends existing code first, then opens a PR. |
| `agents/build-reviewer` | An independent reviewer that returns PASS or a list of numbered fixes. |
| `agents/staging-verifier` | Imports the build to staging, then screenshots desktop and mobile next to the design. |
| `scripts/lint-brief.js` | Checks the brief's rules on JSON and CSS: tokens, live ID collisions, the Background select, `{gb_block_id}`, animation and so on. |
| `scripts/catalogue.js` | Generates `.claude/live/catalogue.md` from live templates and components, so the extractor can pick the target |
| `reference/target-decision.md` | The decision tree for choosing a meta choice, a variant, a new block or a component |
| `reference/blind-spots.md` | Repeat corrections mined from past chats, read by the builder, theme engineer and reviewer |
| `scripts/lint-theme.sh` | Checks changed theme files: `php -l`, escaping and sanitising, duplicate helpers, ACF location rules and JS syntax. |

## Install

1. This folder lives in `mizzinc/bricks` at `plugins/mizzinc-build/`, listed in the root `.claude-plugin/marketplace.json`.
2. In Claude Code, run `/plugin marketplace add mizzinc/bricks`, then `/plugin install mizzinc-build@mizzinc`.

## Per client (IGENZ first)

1. Set up the client theme repo (e.g. `mizzinc/igenz`) with the GitHub Actions deploy.
2. Clone `mizzinc/bricks` into the repo as `vendor/mizzinc-bricks` and git-ignore it.
3. Copy `templates/build-project.md` to `.claude/build-project.md`, check the file map, and copy the client brief to `.claude/section-build-brief.md`.
4. Export the design to `design/` (HTML, CSS and assets).
5. Export the global classes to `.claude/live/global-classes.json`, and the block templates to `.claude/live/templates/`.
6. Connect the Bricks MCP: `claude mcp add …`, using the name set in `bricks_mcp_server`.
7. Run: `Section build: .bt-faq on IGENZ Product Page / Target: new block "Block | FAQ" / Notes: none`

## Run the linter on its own

```
node scripts/lint-brief.js build/faq/template.json --tokens assets/css/foundation/bt-tokens.css --classes assets/css/foundation/bt-utilities.css --live .claude/live/global-classes.json
```

Escape hatch: a CSS line commented `/* FLAG: reason */` passes lint, and the reviewer still reports it to you.

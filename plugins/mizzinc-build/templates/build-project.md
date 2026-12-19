---
# Per-client build config. Copy to <client-theme-repo>/.claude/build-project.md and fill in.
client: igenz
staging_url: https://mizzincl42.sg-host.com
bricks_mcp_server: bricks-igenz          # name of the Bricks MCP server in Claude Code (`claude mcp list`)
design:
  source: design/                        # exported Claude Design files (html + css + assets), committed to the repo
  artifact_slug: 7994c5fe-3b93-41d3-8830-89e895ba1af0   # fallback if a claude-artifacts MCP is connected
  pages: design/compat.json
  css: [design/global.css, design/acss-shim.css]
rules:
  brief: .claude/section-build-brief.md  # client brief — WINS over shared rules
  shared: vendor/mizzinc-bricks          # clone of mizzinc/bricks (RULES, GUTENBRICKS, COMPONENTS, SLIDERS, LEARNINGS)
tokens:
  - assets/css/foundation/bt-tokens.css
class_css:            # plain/utility classes, for the invented-class check
  - assets/css/foundation/bt-utilities.css
  - assets/css/foundation/bt-foundation.css
  - assets/css/foundation/bt-project.css
live_classes: .claude/live/global-classes.json   # Bricks > Settings > Global classes export (refresh after each import)
live_templates: .claude/live/templates/          # exported block templates, for "variant of" and edit-in-place work
plan_gate: auto        # auto = proceed unless open questions/FLAGs need a decision; ask = always wait for OK
max_fix_loops: 2       # loops that change shipping files; doc/harness fixes don't count
theme_deploy: ask      # ask = ping Michael to upload | ssh = orchestrator deploys (record host/user/key path in the client notes, not here) | actions = merged PR deploys
---

# Child theme file map

Where code goes. The Theme agent extends these before creating anything new.

| Concern | File |
|---|---|
| Theme bootstrap / includes | `functions.php` |
| WooCommerce hooks, shortcodes, body classes | `framework/compat/compat-woocommerce.php` (class methods) |
| WooCommerce helper functions, `{echo:}` callables, query_vars filters | `framework/helpers/woocommerce-helpers.php` |
| `{echo:}` allowlist (`bricks/code/echo_function_names`) | single existing filter — add names, never a second filter |
| Bricks render_attributes / element filters | `framework/compat/compat-bricks.php` |
| GutenBricks / block styles / editor restrictions | `framework/compat/compat-gutenberg.php` |
| WooCommerce template overrides | `woocommerce/…` (mirror WC path, note WC version in header) |
| ACF field groups | `acf-json/` (Local JSON, with location rules) |
| Site-wide CSS outside global classes | `assets/css/foundation/bt-project.css` |
| Shared JS | `assets/js/` (bt-sliders.js etc.) |

> Verify this table against the repo on first run; the Theme agent corrects it in a PR if it's wrong.

# Live IDs worth knowing

brx-animate `nvwrdr` · bt-eyebrow `btebrw` · btn--chevron · heading--accent · list--none · bt-columns · chevron-right.svg media `9871`

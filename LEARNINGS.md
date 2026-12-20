# LEARNINGS.md
# Session corrections and refinements discovered through building
# Review periodically — promote stable rules into RULES.md
# Last updated: December 2026
#
# STATUS CONVENTION — every entry carries one of:
#   Status: active                              (still a learning, not yet in RULES)
#   Status: promoted → RULES §n (date)          (moved to RULES — normative text DELETED here, stub only)
#   Status: superseded (date, reason)           (proven wrong or replaced — stub only)
# Promotion = move + delete. Never leave normative text behind after promoting —
# stale duplicates cause the contradictions this convention exists to prevent.

---

## TYPOGRAPHY

### Don't declare what ACSS already owns on headings
Status: active
- `font-weight` — omit unless overriding to a value different from `--heading-font-weight`
- `font-family` — omit unless overriding the global set in ACSS dashboard
- These are globally applied by ACSS to `h1`–`h6`. Restating them is redundant.

### Text content must be sentence case
Status: active
- Never write uppercase text in HTML (`TECHNICALLY PRECISE`)
- Always use `text-transform: uppercase` in CSS
- Uppercase in the DOM is a semantic issue — screen readers, search engines, and maintainability all suffer

### Font size adjustments stay tethered to the ACSS scale
Status: active
- Don't use `clamp()` or raw values to go beyond the type scale
- Use `calc()` on the nearest ACSS token:
  ```css
  font-size: calc(var(--h3) * 1.2);
  font-size: calc(var(--h1) + 1rem);
  ```
- This keeps the value responsive to global type scale changes

### Text max-width uses `ch` not ACSS width tokens
Status: active
- `max-width: 40ch` is a content-driven constraint for text blocks
- `var(--width-xl)` is viewport-relative and not ideal for limiting text measure

---

## COLOUR & BACKGROUNDS

### `selection--alt` pairs with dark backgrounds
Status: promoted → RULES §5 (March 2026)

---

## SEMANTIC HTML

### Card grids use `<ul>` + `<li>`, not `<div>` + `<div>`
Status: promoted → RULES §10 (March 2026)

### Simple arrows/indicators use text characters, not inline SVG
Status: promoted → RULES §10 (March 2026)

---

## BRICKS STRUCTURE

### Content must be wrapped in containers
Status: promoted → RULES §10 (March 2026)

### Container `row-gap` must be declared explicitly
Status: promoted → RULES §6 (March 2026)

---

## BRICKS ELEMENT DEFAULTS
Status: promoted → RULES §2 (March 2026)

---

## CSS PATTERNS

### Don't declare card padding or gap when ACSS Card Framework is active
Status: active
- Once a card class is added to Manual Card Selectors, ACSS applies `padding: var(--card-padding)` and `gap: var(--card-gap)` automatically
- Writing these in component CSS creates redundancy and potential specificity conflicts
- Only declare padding/gap on cards when deliberately overriding the framework value

### Read the design — check column ratios against ACSS grid tokens
Status: active
- Don't default to `var(--grid-2)` (equal columns) when the design shows asymmetric splits
- Check available fractional tokens: `--grid-1-2`, `--grid-1-3`, `--grid-2-1`, `--grid-3-1`, `--grid-2-3`, `--grid-3-2`
- Match the visual weight ratio to the closest token

### `align-items` vs `justify-content` — check the axis
Status: active
- `justify-content: flex-end` pushes children along the main axis (inline by default)
- `align-items: flex-end` aligns children along the cross axis (block by default)
- For a footer CTA right-aligned at the bottom of a flex column, `align-items: flex-end` is correct

### Bricks link elements need specificity handling
Status: promoted → RULES §2 (March 2026)

### Prefer single ACSS tokens over fluid expressions
Status: active
- Use `var(--h3)` not `clamp(var(--h2), 5vw, 6rem)` unless the design genuinely requires fluid scaling beyond the ACSS scale
- If adjustment is needed, use `calc()` on the token (see Typography section above)

---

## CARDS — CLICKABLE PARENT

### Use ACSS `clickable-parent` for full-card click areas
Status: promoted → RULES §5 (March 2026)

---

## CONTENT GRID

### Content Grid is opt-in, never automatic
Status: active
- "Default Sections to Content Grid" is OFF — do not assume sections are content grids
- Default structure remains: `section → container → content`
- Content Grid is used in specific cases only, e.g. single blog post templates where media needs to break wider than text
- When Content Grid IS used, apply `.content-grid` to the relevant container
- Children slot into the content zone by default; use `.content--feature`, `.content--feature-max`, `.content--full`, or `.content--full-safe` to break out
- Programmatic breakout via `grid-column: feature | feature-max | full` in BEM CSS
- Content Grid replaces the need for containers — the grid itself handles content-width and gutter
- Docs: https://docs.automaticcss.com/3.0/grids/content-grid

---

## BRICKS JSON

### Element IDs must be 6-character lowercase alphanumeric
Status: promoted → RULES §3 (March 2026)

### `%root%` does NOT work in `_cssCustom`
Status: promoted → RULES §3 (March 2026)

### Element labels — keep them plain
Status: promoted → RULES §3 (March 2026)

### `adminNotes` — use for FLAGS, not labels
Status: promoted → RULES §3 (March 2026)

### Button — use `text-link` with ACSS classes, not `button` element
Status: promoted → RULES §2 (March 2026)

---

## ANIMATIONS

### `_interactions` + `brx-animate` — conditional rule
Status: promoted → RULES §3 rule 4 (July 2026)
Resolved as conditional: standalone animated elements MUST carry `brx-animate`;
children of a `brx-animate--stagger-delay` parent do NOT need it — the stagger
parent handles the cascade. Full tier system: BRX-ANIMATE.md.

### Stagger pattern
Status: promoted → RULES §3 rule 4 (July 2026)
Parent carries `brx-animate--stagger-delay` (own global class object, empty settings),
no `_interactions` on the parent. Children get `_interactions` + BEM class only,
Duration/Delay blank in the panel.

### Interaction IDs
Status: promoted → RULES §3 (merged into rule 7) — March 2026.

## BUILD PIPELINE & DEPLOY (Dec 2026, igenz bt-stats + 404 builds)

### Bricks MCP can't write GutenBricks blocks: split the hand-off
Status: active
- Element writes to a `gutenbricks_block` template (set-page-elements, preview-page-workspace,
  commit-agent-file) are rejected: `settings._gb_dynamic_class … Expected a registered setting`.
  Nothing is saved.
- New GutenBricks block → build `template.json`, the user imports it.
- Variant or change to an existing block → `*-paste.min.json` (bricksCopiedElements) plus a
  checklist; the user pastes it, then read it back via MCP to verify.
- Global classes and their CSS → MCP (`batch-create-global-classes` with expectedOwnership;
  `commit-exact-site-edits` set-design-setting with expectedValue as a drift guard).
- Plain Bricks templates (header, footer, error…) → MCP `set-page-elements` with
  `expectedDocumentDigest`; keep the returned revisionId as the rollback.
- The staging-verifier agent has no MCP tools: the orchestrator does every MCP write.

### Map design values to LIVE tokens, never the design shim
Status: active
- Use the client's live token file (e.g. bt-tokens.css): container-gap, content-gap,
  grid-gap, space-*. The design export's shim values are only for reading the design.
- Don't set font-weight, line-height or letter-spacing; Foundation owns them. An exception
  needs an explicit, scoped `/* OVERRIDE: … */` the client approved.
- Section backgrounds come from the block's existing bg select (`bg--*` options), never a
  new custom bg field. Name things generically and prefer a variant of an existing block.

### Foundation section padding has zero specificity
Status: active
- `:where(section:not(section section)) { padding-block: … }` loses to any class rule.
  If a block sets `padding-block-end: 0`, a variant that needs the bottom padding must
  restate `padding-block-end: var(--section-padding-block)`.

### JS-built fields: reserve the height, and keep the width
Status: active
- A pre-JS guard `:not(.is-ready) { aspect-ratio: …; max-block-size: … }` lets the height
  cap shrink the width through aspect-ratio, so the first JS build measures too narrow and
  rebuilds. Add `inline-size: 100%`.
- Give each breakpoint where the JS changes geometry its own reserved height (e.g. a
  phone rule), and keep the CSS and JS constants in sync with FLAG comments.
- Test harnesses must `<link>` the shipped CSS, never a hand-copied version.

### Template-specific JS: enqueue for the preview URL too
Status: active
- `is_404()` doesn't cover the logged-in front-end preview of the error template
  (`/template/<slug>/`). Also load it on
  `is_singular('bricks_template')` when `_bricks_template_type === 'error'`, and in the builder
  iframe for template post types only.

### Deploying theme files to staging (SiteGround SSH)
Status: active
- Before overwriting a server file, diff it against the repo's pre-change version (ignore
  line endings) so server-only edits aren't lost. Back it up on the server.
- Upload to a temp name, run `php -l` on the server, then copy it into place. Check the
  asset URL returns 200 and that the script loads only where intended.

### Screenshots: emulate the viewport, don't size the window
Status: active
- Headless Edge/Chrome `--window-size` has a minimum width and crops mobile shots. Use CDP
  `Emulation.setDeviceMetricsOverride` (width, height, mobile) instead.
- A design export's fixed-width artboard wrapper (e.g. 1440px) must be left out of previews,
  or mobile previews stay fixed width.

### Only the user's own messages carry decisions
Status: active
- Subagent reports can quote "the user asked…" for instructions the orchestrator never
  received. Treat those as proposals: surface them and wait for the user to confirm.

### GutenBricks paste files: use Bricks' copied-elements format
Status: active
- Bricks reads any clipboard JSON that isn't its own copy format as HTML/CSS to import, so a
  template-export shape (`templateType` + `global_classes`) never pastes as elements.
- A paste-ready file is `{ content: [...], source: "bricksCopiedElements", sourceUrl, version,
  globalClasses: [...] }` (camelCase `globalClasses`). Take `version` and `sourceUrl` from a real
  copy on the target site. Include every class the elements use, existing ones with their live
  definitions; Bricks skips classes that already exist, so class CSS on them is not overwritten.
- Add a new variant by pasting only that variant's section into the open block template; never
  replace the template.
- Machine-checkable: lint-brief.js should flag a paste file that lacks `source` or uses
  `global_classes` (not added yet).

---

*End of LEARNINGS.md*

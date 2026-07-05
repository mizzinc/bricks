# LEARNINGS.md
# Session corrections and refinements discovered through building
# Review periodically — promote stable rules into RULES.md
# Last updated: July 2026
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

---

*End of LEARNINGS.md*

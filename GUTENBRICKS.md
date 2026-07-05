# GUTENBRICKS.md — Bricks Templates as Gutenberg Blocks
## The delivery layer: how sections and components become editable Gutenberg blocks
Version: 1.0 — July 2026 | Schema confirmed from live export (`template-block-columns-2026-07-05.json`, GutenBricks on Bricks 2.x)
Docs: https://docs.gutenbricks.com (markdown: append `.md` to any page URL)

---

## 0. WHERE THIS SITS IN THE PIPELINE

**The end deliverable of every build is a Gutenberg block.** The pipeline:

```
Design → Bricks section (RULES.md conventions) → delivery layer:
   ├─ Bricks Component      (simple repeating leaf patterns — COMPONENTS.md)
   └─ GutenBricks block     (sections with repeaters, nested/free-form content,
                             variants, or client-editable regions)
```

The build process does not change: **build the section exactly as normal**
(RULES.md, ACSS conventions, BEM, global classes), then add the GutenBricks
layer on top — bindings, meta fields, variants, inner blocks, or an ACF
repeater wired to a query loop.

### Component vs GutenBricks block — decision

| Situation | Use |
|---|---|
| Repeating leaf pattern inside Bricks-built pages (cards in a loop) | Bricks Component |
| Section the client assembles/edits in the block editor | GutenBricks block |
| Needs an ACF repeater (client adds N rows) | GutenBricks block — Components can't expose repeaters |
| Needs free-form nested content (client adds arbitrary blocks) | GutenBricks block with `gb-inner-blocks` |
| Multiple layout options under one editor choice | GutenBricks block with variants |
| Both needed (component card inside a client-editable section) | GutenBricks block whose query loop renders the pattern; the Bricks Component remains for builder-side reuse |

Components are limited with repeaters and nested elements — that's precisely
the gap GutenBricks fills. When in doubt about the delivery target, ask:
**who edits this, and what do they add?** Builder-side reuse → Component.
Editor-side content entry → GutenBricks block.

---

## 1. BLOCK ANATOMY (confirmed live)

A GutenBricks block is a **Bricks template** with type `GutenBricks – Block`.
Template export schema:

```json
{
  "id": 11146,
  "name": "block-columns",                  // template slug
  "title": "Block | Columns",               // block name in the editor
  "type": "gutenbricks_block",
  "templateType": "gutenbricks_block",
  "bundles": ["components"],                 // template bundle — must be active in GB settings
  "content": [ ...elements, RULES §3 shape... ],
  "templateSettings": { ..._gb_* block-level settings, see §2... },
  "global_classes": [ ...global class objects... ],       // note: snake_case here
  "globalVariables": [ ...{id, name, value, category}... ],
  "globalVariablesCategories": [ ...{id, name}... ]
}
```

- Elements follow RULES §3 exactly — all existing conventions apply unchanged.
- Template exports carry `global_classes` (snake_case, unlike copy/paste JSON)
  AND the full `globalVariables` set. Include both when delivering.
- Naming convention: template slug `block-[name]`, title `Block | [Name]`.
- If a block doesn't appear in the editor: check template type is set, and the
  bundle is activated in GutenBricks settings (and the post type is enabled).

---

## 2. BLOCK-LEVEL SETTINGS — `templateSettings` (confirmed live)

```json
"templateSettings": {
  "_gb_meta_fields": [ ...see below... ],
  "_gb_meta_group_title": "Settings",              // sidebar group heading
  "_gb_block_icon_src_type": "svg_string",
  "_gb_block_icon_svg": "<svg ...>...</svg>",      // block icon in inserter
  "_gb_block_settings_enabled": ["block_html_id"]  // client can set anchor ID
}
```

### Meta fields — the block's sidebar controls

```json
{
  "id": "aabszi",                    // 6-char lowercase alphanumeric
  "label": "Background",             // shown in sidebar
  "name": "bt_columns_bg",           // meta key — bt_[block]_[setting] convention
  "type": "select",
  "choices": ":Select\nbg--dark:Primary\nbg--secondary:Secondary\nbg--neutral-ultra-light:Neutral Ultra Light",
  "more": true,                      // optional — collapsed under "more"
  "instructions": "..."              // optional helper text
}
```

**The core pattern: choice VALUES are CSS class names.** The editor picks a
label; GutenBricks stores the class; the template injects it. Choices format
is `value:Label` per line; a leading `:Select` line is the empty default.
Confirmed live values are ACSS utilities (`bg--dark`,
`aspect--16-9`, `align-items--center`) and project classes (`h2--alt`,
`-mt-full`) — this is ACSS Tool 1 (RULES §5) exposed to the editor. The
`bg--*` choices inherit the full Automatic Color Relationship cascade with
zero CSS, exactly as in builder-side work.

### Consuming meta fields — `{gbmeta_*}` (confirmed live)

Two injection points, both taking the dynamic tag `{gbmeta_[name]}`:

```json
// On the variant root (section) — GutenBricks dynamic class setting:
"_gb_dynamic_class": "{gbmeta_bt_columns_bg}"

// On any inner element — via the plain classes field:
"_cssClasses": "{gbmeta_bt_columns_alignment}"
"_cssClasses": "{gbmeta_bt_columns_heading_style}"
```

Multiple tags can be combined in one `_cssClasses` string, and tags coexist
with static classes. This is how one select drives background, alignment,
heading style, or aspect ratio without any custom CSS.

---

### Built-in GutenBricks dynamic data

| Tag | Purpose |
|---|---|
| `{gb_block_id}` | Unique ID for the block instance |
| `{gb_element_id}` | Element ID (can be empty) |
| `{gb_query_index}` | Query item index (since 1.1.20) — does NOT work in Dynamic Class |
| `{gb_event_block_load}` / `{gb_event_block_remove}` / `{gb_event_block_prerender}` | Editor JS lifecycle events (see Template-scoped JS) |

---

## 3. VARIANTS — MULTIPLE LAYOUTS IN ONE BLOCK (confirmed live)

A template can contain **multiple root sections, each `"parent": 0`**, each a
variant. The editor picks which renders:

```json
"settings": {
  "_cssGlobalClasses": ["ht6fqj"],          // same bt-columns root class shared
  "tag": "section",
  "_gb_enable_variant": true,
  "_gb_variant_name": "bt_columns_one",     // unique slug per variant
  "_gb_variant_label": "Option One",        // shown to the editor
  "_gb_dynamic_class": "{gbmeta_bt_columns_bg}"
}
```

Rules confirmed from the live 7-variant columns block:

- All variants share the same root global class (`bt-columns`) — one CSS
  block styles every variant; variants differ by structure and utility
  classes (`grid--2`, `grid--2-3`, `order--last`), not by duplicated CSS.
- Variant names follow `bt_[block]_[variant]`.
- Meta fields apply across variants — the Background select works on
  whichever variant is active because every variant root carries the same
  `_gb_dynamic_class`.
- Each variant is a full element tree; bindings and show/hide toggles are
  configured per variant (same `_gb_binding_name` reused across variants
  keeps content when the editor switches variant).

Variant vs separate block: variations of one section concept (column
arrangements, media positions) → variants. Different section concepts →
different blocks. Same block-vs-modifier judgement as RULES §5.

### Multiple roots WITHOUT variants — sibling roots (confirmed live)

`parent: 0` roots that do NOT carry `_gb_enable_variant` are siblings — they
ALL render. Confirmed live (block-project-slider): a section root plus a
`code` element root. The two meanings of multiple roots:

| Root settings | Behaviour |
|---|---|
| Each root has `_gb_enable_variant` + name/label | Alternatives — editor picks one |
| No variant keys | Siblings — all render in order |

Never mix the two in one template — a variant set plus a stray non-variant
root produces content that renders regardless of the selected variant.
(Exception: a template-scoped `code` root alongside a variant set is valid —
the script serves whichever variant renders.)

### Template-scoped JS — the `code` element root (confirmed live)

Component-specific JavaScript ships as a `code` element sibling root:

```json
{"id": "lgfwaw", "name": "code", "parent": 0,
 "settings": {"code": "<script>...</script>", "executeCode": true, "noRoot": true}}
```

Rules for template-scoped JS:
- Scope everything to the component:
  `document.querySelectorAll('.bt-[block]').forEach((component) => {...})` —
  supports multiple instances of the block on one page
- **Bind keyboard listeners to the component, never to `document`** —
  a document-level arrow-key listener hijacks every keypress on the page
  (including form fields) and fires on every instance at once
- Read layout values from computed CSS (`getComputedStyle(track).columnGap`)
  rather than duplicating token values in JS
- Respect `prefers-reduced-motion` (disable autoplay/scrub), pause timers on
  `visibilitychange`, make autoplay opt-in via a `bt-data-*` attribute
- Keep all interactive/linked elements in the DOM — rebuilding via
  `innerHTML` orphans off-screen slides from keyboard and AT reach and
  destroys focus; prefer transform/class-based state
- Nav controls are `<button>` elements with `aria-label`, never bare divs
- Debounce `resize` handlers
- If the JS is reusable across blocks (slider engines, cursors), it belongs
  in the child theme (`GSAP.md` / `SLIDERS.md` model) — the code-root pattern
  is for logic specific to this one block

**Editor lifecycle (official API):** frontend JS does not automatically run
against the Gutenberg editor's DOM. For interactive blocks to preview live in
the editor, hook the GutenBricks events — `gb:block:init` (block rendered
with editing features — run setup here), `gb:block:removed` (clean up timers/
instances), `gb:block:prerendered` (static pre-render, DOM is discarded after
init — don't modify it). Event `detail` carries `{clientId, blockElement/
domElement, block}`; filter to this block via `block.blockId === {gb_block_id}`
or bind with the `{gb_event_block_load}` dynamic tag. Editor-only events —
never referenced in frontend code paths. If editor interactivity isn't worth
the effort, a static editor preview is acceptable; decide deliberately.

**ID rewriting (critical):** on GutenBricks block frontends, element IDs are
rewritten per instance for uniqueness: `brxe-8e9775` → `b-8e9775_ls8i5k7o`
(prefix shortened, block-ID suffix appended). Therefore: JS must select by
CLASS, never by `#brxe-*` ID (the live slider JS does this correctly), and
ID-based CSS selectors in `_cssCustom` (including the `#brxe-x#brxe-x`
specificity pattern seen on `gb-inner-blocks`) interact with this rewriting —
the live columns block ships them, implying GB/Bricks handles the mapping,
but verify multi-instance rendering on live import before relying on it.
Prefer class-based selectors in block templates. FLAG any ID-based selector
in block CSS.

---

## 4. ELEMENT-LEVEL EDITABILITY (confirmed live)

### Content bindings — text

```json
// heading element
"settings": {
  "tag": "h2",
  "text": "Heading",                          // placeholder shown in builder
  "_gb_binding_name": "bt_columns_heading",   // attribute key — reuse across variants
  "_gb_native_editor_label": "Heading",       // sidebar field label
  "_gb_native_editor_group": "Content",       // sidebar group
  "_gb_allowed_formats": ["disable_all"],     // rich-text format restrictions
  "_gb_allowed_headings": ["1", "2", "3"]     // editor may switch h1–h3
}
```

- `_gb_binding_name` makes the element's content block-editable (canvas +
  sidebar). Convention: `bt_[block]_[element]`.
- `_gb_allowed_formats: ["disable_all"]` strips bold/italic/link controls —
  the default for headings and controlled text. Loosen deliberately only.
- **`_gb_allowed_headings` caution:** this hands heading-level choice to the
  editor. Constrain the range to levels valid for the block's placement
  (usually `["2","3"]`) — offering `"1"` invites duplicate h1s and breaks
  RULES §9/§10 hierarchy. FLAG whenever `"1"` is included.

### Content bindings — media

```json
// image element
"settings": {
  "_gb_binding_name": "bt_columns_media",
  "_gb_enable_native_editor": true,           // "Enable Editor Field" toggle
  "_gb_native_editor_label": "Media",
  "_gb_native_editor_group": "Content",
  "image": { ...placeholder image... }        // builder-side placeholder
}
```

Elements exposing an "Enable Editor Field" toggle (image, video, etc.) get a
sidebar control for swapping the asset. Always ship a real placeholder image
in the template so the builder preview and block preview aren't empty.

### Show/hide toggles

```json
"settings": {
  "_gb_enable_show_hide": true,
  "_gb_show_hide_default": true,              // visible by default
  "_gb_show_hide_label": "Show Media"
}
```

- Put the toggle on the **region wrapper** (the `bt-columns__col` block),
  not on each child.
- Bare `_gb_show_hide_default: true` (without `enable`) appears on
  descendants of toggleable regions — GutenBricks writes it; preserve it
  when editing live exports, don't author it standalone.
- One toggle per hideable region, mirroring the Components §5 recipe.

---

## 5. INNER BLOCKS — FREE-FORM NESTED CONTENT (confirmed live)

The `gb-inner-blocks` Bricks element renders a Gutenberg InnerBlocks area —
the editor inserts whatever blocks are allowed, inside a designated area of
the section:

```json
{
  "name": "gb-inner-blocks",
  "settings": {
    "_cssGlobalClasses": ["ervckp"],           // → bt-block-content
    "allowed_core_blocks": ["core/heading", "core/paragraph", "core/list",
                            "core/buttons", "core/button", "core/html", "core/shortcode"],
    "allowed_gb_blocks": ["__disable_gb_blocks"],   // no nested GB blocks
    "_cssCustom": "#brxe-auezhs#brxe-auezhs {\n  --flow-spacing: var(--content-gap);\n}"
  }
}
```

- **Always whitelist `allowed_core_blocks`** — an unconstrained InnerBlocks
  area is a layout liability. The confirmed default set: heading, paragraph,
  list, buttons/button, html, shortcode.
- `allowed_gb_blocks: ["__disable_gb_blocks"]` prevents nesting GutenBricks
  blocks inside each other — the default unless a nested-block architecture
  is deliberate (e.g. accordion built from inner blocks).
- Per-instance token overrides use the **ID-doubled selector**
  (`#brxe-xxx#brxe-xxx`) in `_cssCustom` to beat framework specificity
  without `!important` — the ID analogue of RULES' `%root%-card%root%-card`
  double-selector pattern.

### The `bt-block-content` styling layer

Every `gb-inner-blocks` area carries the shared `bt-block-content` global
class — a project-level stylesheet that maps Gutenberg core block markup
(`.wp-block-*`) onto ACSS tokens. It owns:

- Flow spacing via lobotomised owl (`> * + *` → `--flow-spacing`,
  default `var(--content-gap)`)
- Heading, paragraph, list, cite treatments on tokens
- Image/figure radius, `alignwide`/`alignfull` breakout via `--breakout`,
  `aspect--*` figure overrides
- Media-text, columns, gallery, embed, separator mappings to `--grid-2`,
  `--content-gap`, `--space-*`, `--radius`

Rules for this layer:

- `bt-block-content` is the ONE place `.wp-block-*` selectors may appear.
  Never style core blocks from a section's root class.
- It's shared infrastructure — treat edits like editing ACSS-AUTO territory:
  changes affect every block on the site.
- Per-block adjustments happen via CSS variables on the instance
  (`--flow-spacing`, `--breakout`), not by overriding its selectors.
- The banned-property lint applies with one scoped exception: this class
  legitimately declares typography on `.wp-block-*` selectors because it IS
  the token-mapping layer for editor content — annotate deviations from
  tokens, keep everything else on `var()`.

---

## 6. DYNAMIC DATA — ACF, REPEATERS, AND QUERY LOOPS

### The repeater pattern (the reason GutenBricks is in the stack)

Editors can't manipulate repeating Bricks structures directly — but they can
fill ACF repeater rows in the block sidebar, and a Bricks query loop renders
them:

1. **Create the ACF field group** (repeater + subfields) as normal.
2. **Set the location rule to the Bricks template** — THE critical step.
   `Post` is equal to the specific block template (common), or `Post Type`
   equals `Template` to show the group on every block (general fields only).
3. **In the template**, build one item per RULES conventions and wire a
   query loop over the ACF repeater; bind subfields via standard
   `{acf_*}` dynamic data.
4. **In the editor**, the field group appears in the block sidebar
   ("ACF Settings" group — renamable in GB settings → Client Experience);
   rows added there render through the loop instantly.

Data scoping (confirmed docs): GutenBricks reads **block-scoped ACF data
first, then falls back to post/page/CPT data**. The same template can
therefore serve per-block content or post-driven content. Programmatic
access to block-scoped values: `gb_get_field()`.

Dynamic data is **not canvas-editable** — editors get a pop-up directing
them to the sidebar form (text customisable). This is by design; repeaters
edit better as forms.

### CPT query loops (confirmed live)

The same pattern drives CPT-fed blocks with no ACF at all — confirmed live
(block-project-slider): `hasLoop: true` + `{"objectType": "post",
"post_type": ["project"], "posts_per_page": 12}` on the repeating element,
standard `{post_url}` / `{post_title}` bindings on links. The block renders
recent CPT entries automatically with zero editor input.

**Minimum editor layer rule:** even a fully automatic block should bind its
heading (`_gb_binding_name`) and consider a background meta field. A
`gutenbricks_block` with no `templateSettings` and no bindings gives the
editor nothing to configure — acceptable only as a deliberate decision,
FLAG it in delivery.

### `_conditions` still work

Element display conditions on dynamic data
(`{"key": "dynamic_data", "compare": "empty_not"}`, confirmed in the
component export) work inside blocks — show a carousel only when a gallery
field has content, etc.

---

## 6a. EDITOR DOM DIFFERENCES — THE BLOCK WRAPPER

The Gutenberg editor wraps each block's content in an **extra `<div>`
wrapper** that does not exist on the frontend. Consequences:

- CSS depending on direct parent-child relationships (`grid-column` on the
  block root when the page is a grid) can break in the editor.
- Fix: **Block Wrapper Dynamic Class** (template settings → GutenBricks:
  Block) adds classes — including dynamic ones like `col-span-{gbmeta_x}` —
  to the wrapper itself.
- This is also why full-page assembly concerns (PAGE-MODE) shift in the
  editor: the wrapper, not the section, is the page's direct child.

---

## 7. ACSS INTEGRATION

- ACSS utilities selected via meta fields fire their full automatic
  behaviour (colour relationships, aspect ratios) in editor and frontend.
- CSS problems inside the Gutenberg editor → **GutenBricks settings →
  Integration → ACSS section** has dedicated fixes; check there first.
- Blocks render boxed by default in the editor/frontend page template —
  full-width rendering requires the page template configuration
  (docs: "Configure Page Template to render").
- The export's `globalVariables` carry the project's `bt-*` clamp scale
  (container-query `cqi` units) — these ride along with template imports;
  keep them in sync with the live project rather than hand-editing.

---

## 8. AUTHORING WORKFLOW

**Step 1 — build the section as normal.** Full RULES.md compliance: BEM,
global classes, tokens, lint attestation. Nothing GutenBricks-specific yet.

**Step 2 — add the GutenBricks layer.** In order:
1. Variants — if the design has layout options, structure them as multiple
   roots sharing the root class (§3)
2. Bindings — every client-editable text/media element gets
   `_gb_binding_name` + native editor settings (§4)
3. Show/hide — one toggle per optional region (§4)
4. Meta fields — block-level style choices as selects whose values are
   ACSS/project classes (§2)
5. Inner blocks — free-form areas get `gb-inner-blocks` + `bt-block-content`
   + a core-block whitelist (§5)
6. ACF — repeaters wired via query loop, location rule on the template (§6)

**Iteration semantics (official — read before editing a live template):**
style changes propagate to every instance globally WITHOUT touching client
content; NEW elements appear everywhere with their default content;
**DELETING an element removes it AND its client-entered content on every
page using the block.** Treat element deletion in a live block template like
a destructive migration — audit instance usage first, FLAG in delivery.

**Step 3 — deliver.** State: template type `GutenBricks – Block`, bundle
assignment, ACF field group + location rule (if any), and the block's meta
fields with their class values so setup is verifiable.

**Naming summary:** template `block-[name]` / `Block | [Name]`; meta keys
`bt_[block]_[setting]`; bindings `bt_[block]_[element]`; variants
`bt_[block]_[variant]`.

---

## 9. WHAT NOT TO DO

- Do not change how sections are built — the GB layer is additive; every
  RULES.md convention still applies underneath
- Do not offer `"1"` in `_gb_allowed_headings` without a FLAG — duplicate
  h1 risk
- Do not leave an InnerBlocks area without `allowed_core_blocks`
- Do not style `.wp-block-*` selectors anywhere except `bt-block-content`
- Do not duplicate CSS across variants — one shared root class, variants
  differ structurally
- Do not forget the ACF location rule — the field group silently won't
  appear in the editor without it
- Do not hand-author bare `_gb_show_hide_default` on descendants — preserve
  what GutenBricks writes, author only the `enable`/`default`/`label` trio
  on region wrappers
- Do not use panel-value styling for editor-exposed choices — meta-field
  class injection keeps choices tokenised and lintable
- Do not assume full-width rendering — page template configuration is a
  per-site setup step
- Known GB limitations (check changelog for fixes): only ONE block with
  query filters per page; pagination inside blocks is currently unstable —
  avoid designs depending on either; taxonomy-controlled query loops with
  multiple same-block instances required a workaround before 1.1.23
- Do not mix variant roots with non-variant content roots in one template —
  non-variant roots render regardless of the selected variant (a template-
  scoped `code` root is the exception)
- Do not bind slider/interaction keyboard listeners to `document` — scope to
  the component instance
- Do not name a project global class after a Bricks core class
  (`brxe-text-link--btn`) to smuggle CSS site-wide — migrate such CSS to
  `global.css` or ACSS button tokens, keep the `bt-` prefix rule intact

---

## 10. REFERENCE

| File | Relevance |
|---|---|
| `RULES.md` | All build conventions — unchanged under the GB layer |
| `COMPONENTS.md` | The other delivery target; §0 decision matrix here governs the choice; resolves the `_gb_show_hide_default` keys seen in component exports |
| `PAGE-MODE.md` | Full pages assembled from blocks: heading hierarchy and background rhythm decisions move partly to the editor — constrain via `_gb_allowed_headings` and meta-field choices |
| `ACSS-AUTO.md` / `ACSS-CHEATSHEET.md` | Meta-field choice values come from here |
| Live reference | `template-block-columns-2026-07-05.json` — canonical 7-variant block with every GB feature |
| Live reference | `template-block-project-slider-2026-07-05.json` — CPT query loop, template-scoped JS code root |
| Docs | https://docs.gutenbricks.com — append `.md` for markdown; `?ask=` endpoint answers direct questions |

---

*GUTENBRICKS.md v1.2 — July 2026*
*Confirmed from live block-columns export: templateSettings/meta-field schema, {gbmeta_*} class injection, multi-root variants, binding/native-editor/show-hide keys, gb-inner-blocks with core-block whitelist, bt-block-content token-mapping layer, ID-doubled specificity pattern. ACF repeater workflow and data scoping confirmed from official docs. v1.1: sibling-root semantics, template-scoped JS rules, CPT query loop confirmation, minimum editor layer rule (from block-project-slider export). v1.2 (full docs sweep): editor JS lifecycle events, frontend ID rewriting caution, built-in dynamic data, block wrapper dynamic class, global update/delete semantics, known GB limitations.*

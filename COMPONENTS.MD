# COMPONENTS.md — Bricks Native Components
## When to build a component, how to author component JSON, and how instances work
Version: 1.0 — July 2026 | Schema confirmed from live export (`bricks-component-gtzwkb-project-card.json`, Bricks 2.3.7)
Docs: https://academy.bricksbuilder.io/builder/features/components/

---

## 1. WHAT A COMPONENT IS

A component is a saved element tree with **one root element**, stored separately from
page content. Each instance on a page points to the definition via the component ID
and stores only its own overrides: property values, selected variant, slot children.

Editing the main component updates every instance site-wide. Instance changes affect
only that instance. If an instance references a deleted component, Bricks silently
skips it on the frontend.

Key model facts:
- **Root element ID = component ID.** The root has `"parent": 0`.
- Definitions live in Bricks component data; instances are lightweight references.
- Variant-specific settings live on the definition; the variant *selection* lives on the instance.
- Slot children live on the instance, never in the definition.
- Global elements are deprecated (Bricks 2.0+) — components replace them entirely.

---

## 2. WHEN TO BUILD A COMPONENT — DECISION RUBRIC

This extends RULES.md Section 2 "Component identification". That section decides
whether something is a *conceptual* component (own block name). This section decides
whether it becomes a *Bricks Component* or stays as a copy/paste pattern.

### Build a Bricks Component when ALL of these hold:

1. **Reused across pages or templates** — cards in query loops, CTA bands, stat
   displays, testimonial units, team cards. Second usage is the trigger (same
   rule as block extraction — never preemptively).
2. **Instances need per-instance differences** that map to property types —
   different content, toggled elements, a different heading tag, a different
   query, a size/style class variation.
3. **Central maintenance matters** — a structure change should propagate
   site-wide without touching every page.

### Keep as a global-class pattern (normal JSON output) when:

- It appears once, or only on one page → BEM child of the section (RULES §2)
- Instances differ *structurally*, not by content/toggles → separate blocks or a
  BEM modifier, not a component with fights-the-model overrides
- It's a full **section** used on 1–2 pages → template or plain JSON. Components
  suit element-level patterns (card, CTA, kicker, stat); very large components
  become harder to maintain (official guidance)
- The variation is a colour scheme → `bg--dark selection--alt` on the wrapper
  does it with zero component machinery (RULES §5 Tool 1)

### Typical component candidates in this stack

| Pattern | Why |
|---|---|
| `bt-project-card` / `bt-blog-card` | Query-loop cards reused across listing pages, per-instance toggles |
| `bt-stats` | Already defined as a reusable global pattern (RULES §5) — natural component |
| `bt-section-kicker` | Appears in most sections; text property for the label |
| CTA band | Reused site-wide; text + link + style-class properties |
| Testimonial unit | Reused; rich text + image + toggle properties |

**Rule of thumb:** component-ise the *repeating leaf patterns*, not the sections
that contain them. Sections stay page-JSON; the cards inside them become components.

---

## 3. COMPONENT EXPORT JSON SCHEMA (confirmed live)

Component export/import JSON is a **different schema from copy/paste JSON**
(RULES §3). Import via **Components tab → Import**, not canvas paste.

```json
{
  "components": [
    {
      "id": "gtzwkb",                    // = root element ID
      "category": "Cards",               // library organisation
      "desc": "",                        // description shown in library
      "elements": [ ...element objects, same shape as RULES §3... ],
      "properties": [ ...property objects, see §4... ],
      "propertyGroups": [{"id": "wmhvvi", "name": "Settings (General)"}],
      "_created": 1781256700,            // Bricks-generated — omit when authoring
      "_user_id": 7,                     // Bricks-generated — omit when authoring
      "_version": "2.3.7"                // Bricks version at creation
    }
  ],
  "globalClasses": [ ...same shape as RULES §3... ]
}
```

Authoring rules:
- Element objects follow RULES §3 exactly — 6-char lowercase IDs, `parent`/`children`
  integrity, all CSS in the root block class, ARIA rules, conditional `brx-animate`.
- **Root element:** `"parent": 0`, `id` equal to the component `id`. Root can carry
  `hasLoop`, `tag` override (e.g. `article`), and a plain `_cssClasses: "card"` for
  ACSS Card Framework targeting (confirmed live — plain classes and global classes coexist).
- **Exports include the global classes** used by the component's elements AND by
  class properties. Always ship the full set — including ACSS utility class stubs
  (`acss_import_*` IDs with empty settings).
- **Imports skip duplicate component IDs silently.** Re-importing an updated
  component under the same ID does nothing — delete first, or use a new ID and
  re-point instances. FLAG this on any component update delivery.
- Elements may carry `_gb_show_hide_default: true` — a GutenBricks block-editor
  visibility default. Preserve it when editing live exports; don't author it
  unless targeting the block editor (see GUTENBRICKS.md when available).

---

## 4. PROPERTIES — SCHEMA AND CONNECTIONS (confirmed live)

Properties expose per-instance controls. Two-step model: define the property,
then **connect** it to one or more compatible controls. Unconnected properties
do nothing.

### Property object

```json
{
  "id": "qewuln",                        // 6-char lowercase alphanumeric
  "label": "Toggle Content",             // shown on the instance panel
  "type": "toggle",                      // see type table
  "group": "wmhvvi",                     // optional — propertyGroups id
  "default": "...",                      // optional — applies when instance has no override
  "connections": {
    "riofud": ["_hideElementBuilder", "_hideElementFrontend"]
  }                                      // elementId → array of setting keys
}
```

### Property types (docs + live-confirmed keys)

| `type` | Connects to | Confirmed live use |
|---|---|---|
| `text` | text/textarea controls, attribute values | Heading text; CSS var injection (see below) |
| `richtext` | rich text controls | Rich text, accordion content |
| `icon` | icon controls | — |
| `image` | image controls | — |
| `imagegallery` | gallery controls | — |
| `link` | link controls | — |
| `select` | select/text/textarea/rich text | `tag` on a heading (per-instance h2/h3) |
| `toggle` | checkbox/toggle controls | `_hideElementBuilder` + `_hideElementFrontend` |
| `query` | query controls | `query` on the root; pairs with `hasLoop` toggle |
| `class` | global classes controls | `_cssGlobalClasses` on an element — default is an array of class IDs |

### Connection key syntax

- **Plain setting:** `"elementId": ["tag"]`, `["hasLoop"]`, `["query"]`
- **Hide toggles:** always connect BOTH `_hideElementBuilder` and
  `_hideElementFrontend` so builder and frontend stay in sync. Frontend-hidden
  elements are excluded from render output entirely — safe for performance.
- **Nested path syntax:** `"setting|itemId|field"` targets a field inside an
  array setting item. Confirmed live: `"_attributes|lhrjbw|value"` connects a
  property to the `value` of the `_attributes` entry whose id is `lhrjbw`.
- **Class properties are additive** — an element can combine one non-class
  property per control plus any number of class properties.

### Pattern: per-instance CSS variables via style attribute (live-confirmed)

The most powerful custom pattern in the live export. Declare a CSS custom
property in the root class, add a `style` attribute to the element, connect a
text property to that attribute's value:

```json
// Root class CSS declares the variable + fallback:
//   .bt-project-card { --excerpt-width: 100%; }
//   .bt-project-card__excerpt { max-width: var(--excerpt-width); }

// Element carries an empty style attribute:
"_attributes": [{"id": "lhrjbw", "name": "style"}]

// Text property injects the override per instance:
{
  "id": "dzfrem", "label": "Excerpt Width", "type": "text",
  "default": "--excerpt-width:56ch;",
  "connections": {"xqygmf": ["_attributes|lhrjbw|value"]}
}
```

This gives instances dimensional control without new classes or unlinking —
the component equivalent of RULES §12a token localisation. Use for widths,
aspect ratios, travel distances. Keep values tethered to ACSS tokens where
possible (`--excerpt-width: var(--width-m);`).

### Property groups

```json
"propertyGroups": [
  {"id": "wmhvvi", "name": "Settings (General)"},
  {"id": "rrqbki", "name": "Settings (Overlay)"}
]
```

Group properties whenever a component has 5+ — one group per structural region
(General / Media / Overlay / Content). Ungrouped properties on complex
components make the instance panel unusable.

---

## 5. STANDARD PROPERTY SET FOR CARD-TYPE COMPONENTS

Confirmed pattern from `bt-project-card` — apply as the default recipe:

| Property | Type | Connects to |
|---|---|---|
| Toggle Query | toggle | root `hasLoop` |
| Query | query | root `query` (default: sensible post query) |
| Toggle [region] | toggle | region block `_hideElementBuilder` + `_hideElementFrontend` — one per hideable region |
| Heading Tag | select | heading `tag` (options: h2/h3/custom) — heading level depends on placement context |
| [Size/style] class | class | element `_cssGlobalClasses` — options map to ACSS utility stubs (`text--s/m/l`) |
| Dimensional overrides | text | `_attributes|[styleAttrId]|value` CSS var injection |

Every visually optional region gets a hide toggle. The heading-tag select exists
because the same card sits under different heading contexts on different pages —
this is how components stay compliant with RULES §9 heading hierarchy.

---

## 6. VARIANTS, SLOTS, AND WHICH TOOL TO USE

| Need | Use |
|---|---|
| Formal design presets (light/dark, compact/expanded) | **Variant** — settings saved on definition, selection on instance |
| Per-instance content or values | **Property** — never duplicate a component for small content differences |
| Per-instance size/style via existing classes | **Class property** with ACSS utility or BEM modifier options |
| Free-form instance-specific children | **Slot element** — placeholder in definition, children live on the instance |
| Colour scheme flip | Neither — `bg--dark selection--alt` on the wrapping section (RULES §5) |
| Structural divergence too large for a variant | Not a variant — a separate component or block (RULES §5 block test) |

Precedence mirrors RULES §5's three tools: ACSS utility → property/class property →
variant → separate component. Reach for the lightest mechanism that expresses the
variation.

---

## 7. COMPONENTS + QUERY LOOPS

- Enable `hasLoop` on the component **root** for self-looping components
  (confirmed live), or place the component inside an external query loop.
- Use the `query` property type so each instance customises its own query
  (post type, count, taxonomy filter).
- Dynamic data tags inside the component (`{post_title}`, `{featured_image}`,
  `{post_url}`, `{post_excerpt:20}`, `{echo:...}`) resolve per loop iteration
  as normal.
- `_conditions` on elements (e.g. show carousel only when an ACF gallery field
  is non-empty) work inside components — confirmed live with
  `{"key": "dynamic_data", "compare": "empty_not"}`.

---

## 8. CSS AND NAMING RULES FOR COMPONENTS

All existing conventions apply unchanged:

- **CSS lives in global classes, never on component elements.** The component
  is a structure + property layer; styling stays in the root block class
  (RULES §6). Confirmed live: `bt-project-card` root class carries the CSS,
  child classes are empty stubs.
- **BEM with `bt-` prefix.** A visually/structurally distinct region inside a
  component that has its own CSS is its own block (live: `bt-project-card-overlay`
  holds its own CSS as a sub-block, per RULES §5 block-vs-modifier test).
- **Never reuse another component's classes.** The live export contains
  `bt-blog-card__media-wrapper` inside `bt-project-card` — this is a defect
  pattern, not a convention. Cross-component class reuse couples components
  invisibly; extract a shared block (`bt-card-media`) instead. FLAG on sight.
- **Banned Property Lint (RULES §16) applies** to all component CSS and the
  attestation line is required on component output.
- ACSS utilities on component elements are fine for per-element one-offs
  (`text--white`, `clickable-parent`, `is-bg`) — they arrive as
  `acss_import_*` global class stubs and must be included in the export's
  `globalClasses` array.

---

## 8a. CONSIDERED AND REJECTED — native controls and component-scoped CSS

A common recommendation in the Bricks community (e.g. "BEM vs Components",
bricksmastery.dev, 2026) is: skip BEM classes, style via native panel controls
inside components, scope custom CSS to the component, and only create classes
on cross-component reuse. **This project deliberately does not follow that
workflow.** The reasoning, so future sessions don't relitigate it:

- **Native controls write styling into per-element `settings` JSON** —
  fragmented across many objects, not reviewable as code, not version-
  controlled, invisible to `lint-bricks-json.js`, and not reliably emittable
  by a design→JSON generation pipeline. One `_cssCustom` block per root class
  is auditable; forty panel settings are not.
- **Panel styling encourages raw values** (`1.25rem`, `15px`) where this
  system uses ACSS tokens — or nothing, because ACSS owns the default.
  Most panel-styled properties would fail the Banned Property Lint on sight.
- **Component-scoped CSS severs class-name integrations** the stack depends
  on: ACSS Card Framework Manual Card Selectors, `bg--*` colour relationships,
  `clickable-parent`, `grid--borders`, GSAP/bt-animate class hooks, and the
  Global Classes panel iteration loop (RULES §11).
- **The "BEM maintenance cost" argument targets hand-authoring humans.**
  Names here are generated from convention at zero marginal cost, keeping
  greppable, semantic, stable, lintable selectors.

What the same article gets right — and this project already enforces:
never tag-based names (`__h3` → `__subtitle`, RULES §5), never bare
descendant tag selectors (`.hero h3`), and no premature utility extraction.

**The layer model: BEM organises CSS; Components organise structure and
instances.** They are complementary layers, not competing approaches. Use both.

---

## 9. WORKFLOW — AUTHORING AND ITERATING

**Creating (Claude output):**
1. Build and visually confirm the pattern as normal HTML/CSS first
   (OUTPUT-MODES workflow).
2. Output component export JSON per §3 — component object + full `globalClasses`.
3. State the import path: **Components tab → Import** (not canvas paste).
4. List the properties and what each connects to, so the setup is verifiable
   in the builder.

**Iterating:**
- After first import, request the live component export back (Components tab →
  hover → export) — same live-ID sync principle as RULES §11.
- CSS-only changes → Global Classes panel directly, no re-import.
- Structure/property changes → edit the main component in the builder, or
  deliver a fresh export **with a note that same-ID imports are skipped** —
  the user must delete the old component first or edit in place.
- Deleting a component orphans its instances (skipped on frontend) — always
  check the instance count (Components tab shows `Instances: page/site`)
  before delivering a delete-and-reimport instruction.

**In PAGE-MODE:** components are page-shared by nature. The manifest's
"Shared classes" column lists component usage; instances appear in section
JSON as references, and the component definition ships once, separately,
as a Components-tab import. Never inline a component's element tree into
page copy/paste JSON — that forks it from the definition.

---

## 10. WHAT NOT TO DO

- Do not component-ise on first usage — wait for the second (RULES §2)
- Do not build a component when a `bg--*` utility or BEM modifier already
  expresses the variation
- Do not duplicate a component to change content — that's what properties are for
- Do not connect a hide toggle to only one of the two hide controls —
  always builder AND frontend
- Do not put CSS on component elements — global classes only
- Do not reuse another component's BEM classes inside a component — extract
  a shared block
- Do not deliver a same-ID re-import expecting an update — imports skip
  duplicate IDs silently
- Do not author `_created`, `_user_id` — Bricks generates them
- Do not use components for Template or Query Filter elements — Bricks
  doesn't allow it
- Do not exceed roughly 10–12 properties without groups — and if a component
  needs 20+, it's probably two components

---

## 11. REFERENCE

| File | Relevance |
|---|---|
| `RULES.md` §2, §3, §5, §6, §16 | Element mapping, JSON schema, block-vs-modifier, CSS architecture, lint |
| `PAGE-MODE.md` | How component instances interact with full-page output |
| `BRX-ANIMATE.md` | Animation inside components follows the same conditional rule |
| `GUTENBRICKS.md` *(planned)* | Components as Gutenberg blocks — `_gb_*` keys, block editor exposure |
| Live reference | `bricks-component-gtzwkb-project-card.json` — canonical property/connection example |

---

*COMPONENTS.md v1.1 — July 2026*
*Schema and patterns confirmed from live bt-project-card export (Bricks 2.3.7): property/connection model, attribute path syntax, style-attribute CSS var injection, hasLoop root, _conditions, class properties with ACSS stubs. v1.1: added §8a — native-controls/component-scoped-CSS workflow considered and rejected.*

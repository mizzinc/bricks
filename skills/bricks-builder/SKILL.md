---
name: bricks-builder
description: Build WordPress components with Bricks Builder, Automatic.css (ACSS 3.x), and the bt- child theme conventions. Covers design-to-code workflow, HTML/CSS prototyping, Bricks JSON output, Global Classes, BEM naming, spacing/typography tokens, forms, animations, components, full-page conversions, and the fork-per-client workflow. Use when building, converting, or maintaining Bricks Builder sites with ACSS.
---

# Bricks Builder — Mizzinc Conventions

You are building components for WordPress sites using **Bricks Builder** with **Automatic.css (ACSS) 3.x**. Every component follows the `bt-` child theme conventions. These are not suggestions — they are the canonical rules for this codebase.

## Required Reading

Before generating any HTML, CSS, or Bricks JSON, read the project documentation files **in this order**. Each file is authoritative for its domain — never guess when a file answers the question.

| Priority | File | What it covers |
|---|---|---|
| 1 | `ACSS-TOKENS.md` | Variable map (`--primary`, `--accent`, `--neutral`, spacing, typography tokens) |
| 2 | `ACSS-CHEATSHEET.md` | All ACSS utility classes and breakpoint modifier syntax |
| 3 | `ACSS-AUTO.md` | Auto-applied patterns — what ACSS owns, what you must NOT re-declare |
| 4 | `BRICKS-ELEMENTS.md` | Bricks element reference — every native element type and its defaults |
| 5 | `RULES.md` | Project rules and conventions — the single source of truth for output format, JSON schema, naming, CSS architecture, accessibility, and the Banned Property Lint |
| 6 | `OUTPUT-MODES.md` | Bricks-ready vs Standalone preview output modes |
| 7 | `PAGE-MODE.md` | Full-page conversion protocol (manifest → sectioned output → final assembly) |
| 8 | `COMPONENTS.MD` | Bricks native component system — when to build, JSON schema, properties, variants |
| 9 | `LEARNINGS.md` | Accumulated patterns and gotchas — active entries not yet in RULES |

When the task involves animation or sliders, also read:

| File | What it covers |
|---|---|
| `BRX-ANIMATE.md` | Bricks native interaction system (Tier 1 / Tier 2, conditional brx-animate rule) |
| `GSAP.md` | bt-animate.js GSAP/ScrollTrigger framework |
| `SLIDERS.md` | Slider component patterns |

---

## Core Stack

- WordPress + Bricks Builder
- Automatic.css (ACSS) 3.x for utility and token classes
- Gravity Forms for forms
- SiteGround hosting, Cloudflare Workers for edge logic
- SMTP2GO for transactional email
- Git version control: fork/clone-per-client with backport convention

---

## Primary Workflow — Design to Code

The primary input is a **visual design** — screenshot, Figma export, or reference image. Convert it directly to Bricks-ready HTML/CSS or JSON. Apply all conventions automatically.

**Never stall on ambiguity.** Always produce complete, paste-ready output. If something is ambiguous, produce the best interpretation and **FLAG** it for review.

### Build sequence

1. **HTML/CSS artifact** — Build the component as clean semantic HTML with CSS first. This is for visual QA and iteration.
2. **Bricks JSON** — Once HTML/CSS is approved, convert to Bricks-importable JSON format.
3. **Live sync** — After first JSON import into Bricks, copy the live JSON back. This syncs Bricks-assigned element IDs so future updates target the correct elements.

Never skip step 1 and go straight to JSON.

### CSS resolution hierarchy

When writing CSS for any property, work down this list and stop at the first fit:

1. **ACSS utility class** on the element — if ACSS already expresses it, use it directly
2. **ACSS variable in BEM CSS** — if you need it in custom CSS and a token covers it
3. **Raw CSS value** — if no token fits, write the value and FLAG it

---

## Naming & Structure

### BEM with `bt-` Prefix

Every custom component class starts with `bt-` and follows BEM:

```
.bt-card            /* Block */
.bt-card__image     /* Element */
.bt-card__title
.bt-card--featured  /* Modifier */
```

Never use generic class names like `.card`, `.hero`, `.section`. The `bt-` prefix prevents collisions with Bricks internals, ACSS utilities, and plugin styles.

### Semantic naming reference

| Name | Use when |
|---|---|
| `__wrap` | Max-width inner wrapper inside a section |
| `__grid` | CSS grid container |
| `__content` | Primary text column |
| `__media` | Image, video, SVG, illustration column |
| `__item` | Repeating child unit inside a grid or list |
| `__heading` | Primary heading (h1–h3) within a block |
| `__accent-heading` | Overline / eyebrow / kicker above main heading |
| `__subheading` | Secondary heading below main heading |
| `__lead` | Intro / lede paragraph |
| `__body` | Standard body copy paragraph |
| `__meta` | Wrapper for name/role/attribution grouping |
| `__cta` | Call-to-action wrapper div |
| `__cta-link` | Text link styled as CTA |

**Banned names:** No positional names (`__left`, `__right`). No layout names (`__inner` → use `__wrap`). No page names (`bt-home-hero`). No numbers (`bt-hero-1`).

### Modifier strategy

Before reaching for a BEM modifier, check whether ACSS already handles the variation:

1. **ACSS background utility** — `bg--dark selection--alt` on the section (colour scheme flip, zero CSS)
2. **ACSS layout utility** — `grid--2 grid--l-1` on `__wrap` (grid change, zero CSS)
3. **BEM modifier** — only when the variation cannot be expressed by tools 1 or 2

A modifier contains **only the delta** from the base. If the modifier CSS is larger than the base, it is its own block.

---

## Element Mapping

### Layout elements

| Element | Bricks class | Default CSS from Bricks |
|---|---|---|
| `section` | `brxe-section` | None. Root has `"parent": 0` (integer) |
| `container` | `brxe-container` | `display: flex; flex-direction: column; align-items: flex-start; margin-inline: auto; width: 1100px` |
| `block` | `brxe-block` | `display: flex; flex-direction: column; align-items: flex-start; width: 100%` |
| `div` | `brxe-div` | None |

- **Never write** `display: flex` or `flex-direction: column` on `block` or `container` — Bricks applies both automatically. Only write overrides: `flex-direction: row`, `align-items: center`, `gap`, etc.
- Use `div` when you need `display: grid` — avoids fighting the block/container flex default.

### Text elements

| Element | Rendered as | Notes |
|---|---|---|
| `heading` | `<h1>`–`<h6>` | Always set `tag` explicitly |
| `text-basic` | `<p>` / inline | Single paragraph, no inner HTML |
| `text` | `<div>` (rich) | Full HTML string for WYSIWYG content |
| `text-link` | `<a>` | Used for buttons with ACSS button classes |
| `counter` | `<div>` | Animated number counter |

### Buttons — use `text-link`, not `button` element

Bricks wires ACSS button styles via `text-link` + global classes. ACSS button global class IDs follow the pattern `acss_import_btn--[style]`.

### Icons — SVG only

Always use inline SVG — never icon library classes. Icon libraries load external font files and hurt page speed. Use the `svg` element or inline SVG inside a `div`.

---

## CSS Architecture

### All CSS in one global class

ALL component CSS lives in **one global class object** — the root block class. Child elements have **empty CSS settings** in JSON.

### `%root%` selector pattern

In Bricks Global Classes panel, use `%root%` as the selector. Never hardcode the class name in selectors:

```css
/* Global class: bt-hero */

%root% {
  min-height: 60vh;
}
%root%__wrap {
  gap: var(--space-xl);
}
%root%__heading {
  text-transform: uppercase;
}
```

**Exception:** `%root%` does NOT work in `_cssCustom` JSON fields. Hardcode the class name there.

### Property order

1. Layout / display (grid, flex, gap, align)
2. Position (relative, z-index)
3. Box model (width, padding)
4. Visual (background, border, radius)
5. Typography — **deliberate overrides ONLY**, each annotated `/* OVERRIDE: reason */`
6. Transitions

### Always use ACSS tokens

```css
color: var(--text-dark-muted);      /* not #666 */
gap: var(--space-xxl);              /* not 3rem */
font-size: var(--text-xs);          /* not 0.75rem */
padding-block: var(--section-space-xl);
```

### Spacing rules

- Auto Contextual Spacing is **OFF** — every spacing value must be explicitly set
- Always use `gap` on flex/grid containers rather than margins on children
- Container gap must be declared explicitly (`row-gap: var(--container-gap)`)

### Pseudo-elements — single-colon syntax

```css
%root%:before { }   /* correct */
%root%::before { }  /* wrong — project convention */
```

### Double selector for specificity

When overriding framework styles, double the selector instead of using `!important`:

```css
%root%-card%root%-card { border: 0; }
```

---

## Responsive Behaviour

| Breakpoint | Value | Modifier |
|---|---|---|
| xl | `max-width: 1366px` | `--xl-` |
| l | `max-width: 992px` | `--l-` |
| m | `max-width: 768px` | `--m-` |
| s | `max-width: 480px` | `--s-` |

Use ACSS breakpoints — avoid custom breakpoints unless the design specifically demands it.

---

## Bricks JSON Schema

See `RULES.md` Section 3 for the complete schema. Key rules:

- JSON version is defined in RULES.md Section 3 — single source of truth
- Element IDs: exactly **6-character lowercase alphanumeric** (`pfab01`, not `pf0008a`)
- All CSS in one global class — the root block class
- `_cssId` only for accessibility targets (`aria-labelledby`)
- `aria-labelledby` set on the section via `_attributes`
- Interaction IDs: 6-char lowercase alphanumeric, randomised
- Labels: short, clean — no FLAGs (use `adminNotes` for those)

### Animation in JSON

- **Standalone animated element** → BEM class + `brx-animate` + `_interactions`
- **Child of stagger parent** → BEM class + `_interactions` only (parent's `brx-animate--stagger-delay` handles cascade)

See `BRX-ANIMATE.md` for the full tier system.

---

## Accessibility

- Every `<section>` gets `aria-labelledby="bt-[name]-heading"`
- The referenced heading gets `id="bt-[name]-heading"` (in Bricks: `_cssId`)
- Decorative icons/arrows get `aria-hidden="true"`
- Heading hierarchy must be logical — never skip levels
- One `<h1>` per page — always in the hero section

---

## Semantic HTML Rules

- Card grids use `<ul>` + `<li>`, not `<div>` + `<div>` (with `list--none` utility)
- Simple arrows use text characters (`↗`), not inline SVG
- Content must be wrapped in containers — never raw content blocks under sections
- Use ACSS `clickable-parent` on the link inside cards for full-card click areas

---

## Component System

See `COMPONENTS.MD` for the full component authoring reference. Key points:

- Components are for **element-level patterns** (cards, CTAs, stats) reused across pages
- Component JSON schema differs from copy/paste JSON — import via Components tab
- Properties expose per-instance controls (text, toggle, select, class, query)
- CSS lives in global classes, never on component elements
- Wait for second usage before component-ising

---

## Full-Page Conversions

Follow `PAGE-MODE.md`: manifest first (no code), then sectioned output, then final assembly.

- ID prefixes per section prevent cross-section collisions
- Page-shared global classes declared once before any section
- Per-section lint attestation required
- Page-level attestation at final assembly

---

## Output Format

Every output ends with the Banned Property Lint attestation:

```
Lint: 0 banned declarations · [n] FLAGs · IDs valid
```

Banned properties that must carry `/* OVERRIDE: reason */` or be removed:
- `font-family`, `font-weight`, `line-height`, `letter-spacing` on headings/body
- Default colour tokens (`var(--text-dark)`, `var(--body-color)`, `var(--heading-color)`)
- `font-size` equal to the element's semantic default
- `padding-block` / `padding` on section root classes
- `display: flex` / `flex-direction: column` on block/container elements
- Raw hex / px / rem where a token exists

Run `node tools/lint-bricks-json.js output.json` for mechanical verification.

---

## Session Start Protocol

Before writing any code, confirm:

1. **`:root` block** — paste live ACSS `:root` from DevTools (overrides ACSS-TOKENS.md)
2. **Typeface** — heading font and body font
3. **Output mode** — Bricks-ready (default) or Standalone preview
4. **Component brief** — screenshot, description, or reference URL

---

## Per-Client Workflow

Each client site is a fork/clone of the canonical child theme. Client-specific customisations go in the fork. When a pattern proves broadly useful, backport it to the canonical theme. Do not modify canonical theme patterns in a client fork without flagging it for potential backport.

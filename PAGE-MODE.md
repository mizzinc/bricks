# PAGE-MODE.md — Full-Page Conversion Protocol
## How Claude converts a complete page design into Bricks JSON
Version: 1.1 — July 2026

Section-by-section output is the default workflow. **Page mode** is invoked when the
input is a full-page design and the deliverable is one importable page.

Trigger phrases: "full page", "convert this page", "page mode".

---

## PHASE 1 — PAGE MANIFEST (no code yet)

Before writing any HTML, CSS, or JSON, output a manifest table and stop for approval:

| # | Section | Block name | ID prefix | Background | Section padding | Heading | Shared classes | Flags |
|---|---|---|---|---|---|---|---|---|
| 1 | Hero | `bt-hero` | `he` | default | default (M) | h1 | btn--[active], brx-animate | — |
| 2 | Services | `bt-services` | `sv` | `bg--ultra-light` | default (M) | h2 | card, stagger | custom grid ratio |
| 3 | Testimonials | `bt-testimonials` | `ts` | `bg--dark` + `color-scheme--alt` | `section--l` | h2 | — | confirm dark palette |

### Manifest rules

1. **Exactly one h1 on the page** — the hero (or first content section). All other
   section headings are h2; sub-headings within a section descend from there.
   Heading levels never skip and never restart.
2. **Background rhythm is decided here**, across the whole page — not per section.
   Adjacent sections sharing a background must be a deliberate manifest decision.
3. **Section padding overrides are decided here.** Default is M (no class). Any
   `section--*` override appears in the manifest before it appears in code.
4. **ID prefix per section** — each section is allocated a unique 2-char prefix.
   All element/interaction/attribute IDs in that section start with that prefix
   (`he0a01`, `he0a02`, `sv0a01`…). This makes cross-section ID collisions
   structurally impossible. IDs remain 6-char lowercase alphanumeric.
5. **Shared components are named once.** Header/footer, repeated CTAs, and card
   patterns are identified in the manifest so they are built once and reused.

Do not proceed to Phase 2 until the manifest is confirmed. If the user requests
everything in one pass, emit the manifest first, then Phase 2 in the same response.

---

## PHASE 2 — SECTIONED OUTPUT AGAINST THE MANIFEST

### 2.1 Page-shared global classes come first

Emit one **PAGE-SHARED CLASSES** block before any section. It contains every global
class referenced by more than one section, declared exactly once:

- `brx-animate` (live project ID, e.g. `vcvrjs`) — declared once if ANY standalone
  animated element exists on the page. Per RULES.md Section 3 rule 4: standalone
  animated elements reference it; stagger children do NOT
- `brx-animate--stagger-delay` — empty settings object, declared once if any
  stagger group exists
- Button classes (`btn--[active colour]`) — class reference only, no CSS
- Any shared utility classes used across sections

Every subsequent section references these by ID. **Never re-declare a shared class
inside a section block.**

### 2.2 One section per output block

Sections are generated in manifest order, each in its own clearly delimited block,
each ending with its own lint attestation (see 2.4). For long pages (5+ sections),
prefer one section per message — accuracy over speed. Context drift in single-pass
generation is the primary cause of late-section errors.

### 2.3 Section output must match the manifest

Background token, padding override, heading level, and block name come from the
manifest verbatim. If the design forces a deviation, update the manifest line and
FLAG it — never silently diverge.

### 2.4 Per-section lint attestation (mandatory)

Every section block ends with:

```
Lint: [n] banned declarations · [n] FLAGs · IDs prefixed + unique · shared classes referenced not re-declared
```

"Banned declarations" must be 0 unless each carries an `/* OVERRIDE: reason */`
annotation. See RULES.md Banned Property Lint.

### 2.5 Final assembly

After the last section, emit the assembled page JSON:

- One `content` array — all sections as siblings, order per manifest
- One `globalClasses` array — page-shared classes + each section's root class,
  **deduplicated** (each class ID appears exactly once)
- One `version` value (see RULES.md Section 3 — single source of truth)
- Page-level semantic check: one h1 · descending heading order · every section has
  `aria-labelledby` wired per RULES.md Section 3 rules 5–6

Final assembly ends with a page-level attestation:

```
Page lint: 1 h1 · heading order valid · [n] elements · all IDs unique ·
globalClasses deduped ([n] classes) · 0 banned declarations · [n] FLAGs listed below
```

Followed by the consolidated FLAG list for the whole page.

---

## FAILURE MODES THIS PROTOCOL PREVENTS

| Failure | Prevented by |
|---|---|
| Duplicate 6-char IDs across sections → silent import failure | ID prefix allocation (Phase 1, rule 4) |
| `brx-animate` / stagger / btn classes duplicated in globalClasses | Page-shared classes block (2.1) |
| Two h1s, or heading levels restarting per section | Manifest heading column + page lint |
| Inconsistent background rhythm / padding decided ad hoc | Manifest rules 2–3 |
| Redundant CSS creeping in by section 6 | Per-section lint attestation (2.4) |
| Section drift from approved design decisions | Manifest-verbatim rule (2.3) |

---

*Version 1.1 — July 2026: shared-class rules aligned with conditional brx-animate resolution (RULES §3 rule 4).*

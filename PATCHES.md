# PATCHES.md — apply these edits to existing files, then delete this file

New files in this bundle (copy straight into repo root / tools/):
- PAGE-MODE.md (new)
- CLAUDE.md (full replacement)
- tools/lint-bricks-json.js (new — tested)

---

## RULES.md

### Patch 1 — Section 6, "Property order" example
FIND the typography group in the `.bt-example` block:
```css
  /* 5. Typography */
  font-size: var(--text-m);
  font-weight: 500;
  color: var(--text-dark);
```
REPLACE with:
```css
  /* 5. Typography — deliberate overrides ONLY. Default = declare nothing.
     ACSS owns font-family, font-size, weight, line-height, color globally. */
  font-size: var(--text-s);        /* OVERRIDE: smaller than semantic default */
  color: var(--text-dark-muted);   /* OVERRIDE: muted variant */
```

### Patch 2 — Section 7, "Correct patterns" typography block
FIND:
```css
/* Typography */
font-size: var(--text-xs);
letter-spacing: 0.12em;   /* fine-tuning only — no token for this */
font-weight: 500;         /* no token — use raw value */
```
REPLACE with:
```css
/* Typography — every line must be a deliberate override */
font-size: var(--text-xs);       /* OVERRIDE: smaller than semantic default */
letter-spacing: 0.12em;          /* OVERRIDE: fine-tuning — no token */
font-weight: 500;                /* OVERRIDE: deviates from ACSS global */
```

### Patch 3 — Section 3, rule 4 (brx-animate)
⚠ VERIFY FIRST via live import. LEARNINGS.md claims live confirmation that
brx-animate must be explicitly added; if that's correct:

FIND rule 4 ("Animations are wired via `_interactions` — never via a class...
brx-animate is added automatically by Bricks... never author it manually")

REPLACE with:
> **4. Animations: `_interactions` + explicit `brx-animate` class.**
> `brx-animate` is NOT auto-applied by Bricks. Every animated element gets the
> live project's `brx-animate` global class ID in `_cssGlobalClasses` alongside
> its BEM class, plus `_interactions`. Confirmed from live import [date].
> ```json
> "_cssGlobalClasses": ["bt1hdng", "vcvrjs"],
> "_interactions": [{"id": "k7mx2p", "trigger": "enterView", "action": "startAnimation", "animationType": "fadeInUp"}]
> ```

(If your import test shows the opposite, keep rule 4 and delete the LEARNINGS
entry instead. Either way: only one version may survive.)

### Patch 4 — Section 3, JSON version
FIND: `"version": "2.2",`
REPLACE with the confirmed live value (CLAUDE.md said 2.3.8 — confirm from an
actual Bricks copy operation), and add beneath the schema:
> `version` is the single source of truth here — no other file states it.

### Patch 5 — NEW Section 13: BANNED PROPERTY LINT
APPEND to end of RULES.md:

```markdown
## 13. BANNED PROPERTY LINT — self-audit before every output

Scan all CSS and `_cssCustom` strings. Each hit must carry
`/* OVERRIDE: reason */` on the same line, or be removed:

- `font-family` (any value)
- `font-weight`, `line-height`, `letter-spacing` on headings/body text
- `color: var(--text-dark)` / `var(--body-color)` / `var(--heading-color)` —
  these ARE the defaults; declaring them is redundant
- `font-size` equal to the element's semantic default (`--h2` on an h2, etc.)
- `padding-block` / `padding-inline` / `padding` on `<section>` root classes
- `padding`, `background`, `color`, `border-radius`, `transition`, `:hover`
  on any `.btn--*` class
- `padding`, `gap`, `border-radius`, `box-shadow`, `background` on any class
  containing `card`
- `display: flex` / `flex-direction: column` on `brxe-block` / `brxe-container`
- Raw hex / px values where a token exists

Every output ends with the attestation line:
`Lint: 0 banned declarations · [n] FLAGs · IDs valid`

Mechanical check: `node tools/lint-bricks-json.js output.json` before import.
```

---

## OUTPUT-MODES.md

### Patch 6 — Mode 1 approach list
FIND: `- Gap is omitted where Auto Contextual Spacing will apply it`
REPLACE: `- Gap is ALWAYS declared explicitly — Auto Contextual Spacing is OFF (see RULES.md)`

---

## LEARNINGS.md

### Patch 7 — resolve brx-animate (pairs with Patch 3)
If Patch 3 was applied (LEARNINGS was right): change the ANIMATIONS entry header to
`Status: promoted → RULES.md §3 rule 4 (July 2026)` and delete its body text.
If RULES was right: delete the ANIMATIONS `brx-animate` entry entirely with a
`Status: superseded (July 2026 — Bricks auto-applies)` stub.

### Patch 8 — add Status field convention
ADD at top of file, under the header comment:
> Every entry carries `Status: active | promoted → RULES §n (date) | superseded (date, reason)`.
> Promotion = move + delete the normative text; only the status stub remains here.

---

## README.md

### Patch 9 — file table
ADD rows:
| `PAGE-MODE.md` | Full-page conversion protocol — manifest, ID prefixes, shared classes, final assembly |
| `BRICKS-ELEMENTS.md` | Bricks element reference — confirmed JSON schemas per element |
| `LEARNINGS.md` | Session corrections; entries carry status and get promoted into RULES.md |
| `CLAUDE.md` | Session entry point — required reading order and output standards |

### Patch 10 — Project Instructions block
In the "read:" list add `PAGE-MODE.md — full-page conversion protocol` after RULES.md,
and append: `For full-page conversions, follow PAGE-MODE.md: manifest first.`

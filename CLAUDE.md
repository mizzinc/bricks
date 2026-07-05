# Mizzinc — Bricks + ACSS Starter

## Required reading (before any work)
Read these in order before generating HTML, CSS, or Bricks JSON:
1. ACSS-TOKENS.md — variable map (--primary, --accent, --neutral, etc)
2. ACSS-CHEATSHEET.md — utility classes
3. ACSS-AUTO.md — auto-applied patterns
4. BRICKS-ELEMENTS.md — Bricks element reference
5. RULES.md — project rules and conventions
6. PAGE-MODE.md — full-page conversion protocol (manifest → sectioned output)
7. LEARNINGS.md — accumulated patterns and gotchas

When the task involves animation or sliders, also read:
- BRX-ANIMATE.md — Bricks native interaction system (Tier 1 / Tier 2, conditional brx-animate rule)
- GSAP.md — bt-animate.js GSAP/ScrollTrigger framework
- SLIDERS.md — slider component patterns

## Output standards
- All designs use ACSS variables (example: --primary, --accent, --neutral)
- All designs use ACSS utility classes where applicable
- Bricks JSON output uses the version stated in RULES.md Section 3 (single source of truth)
- By default brx-block is flex-direction: column. Set flex-direction: row if it needs to be set.
- Use native Bricks elements: heading, text-basic, text-link, svg, code
- Every output ends with the lint attestation line (see RULES.md Banned Property Lint)

## Full-page conversions
- Follow PAGE-MODE.md: manifest first, then sectioned output, then final assembly
- ID prefixes per section, page-shared global classes declared once

## Naming
- Component classes use bt- prefix (e.g. bt-header, bt-hero__inner)
- BEM convention: block__element--modifier

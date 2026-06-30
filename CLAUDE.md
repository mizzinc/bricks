# Mizz Inc — Bricks + ACSS Starter

## Required reading (before any work)
Read these in order before generating HTML, CSS, or Bricks JSON:
1. ACSS-TOKENS.md — variable map (--primary, --accent, --neutral, etc)
2. ACSS-CHEATSHEET.md — utility classes
3. ACSS-AUTO.md — auto-applied patterns
4. BRICKS-ELEMENTS.md — Bricks element reference
5. RULES.md — project rules and conventions
6. LEARNINGS.md — accumulated patterns and gotchas

## Output standards
- All designs use ACSS variables (example: --primary, --accent, --neutral)
- All designs use ACSS utility classes where applicable
- Bricks JSON output uses v2.3.8 format
- By default brx-block is flex-direction: column. Set flex-drection:row if it needs to be set.
- Use native Bricks elements: heading, text-basic, text-link, svg, code

## Naming
- Component classes use bt- prefix (e.g. bt-header, bt-hero__inner)
- BEM convention: block__element--modifier

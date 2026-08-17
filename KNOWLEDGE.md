# Knowledge Discipline

How the docs in this theme are maintained. This governs *how* we write
the docs, not the theme code itself. Read it once; it changes how every
other doc ages.

## Two kinds of docs — treat them differently

**Fixed reference** — lookup tables that are true regardless of what we
did this week. These do NOT follow the current-state rule below; they're
just correct or they're not.
- `ACSS-CHEATSHEET.md`, `ACSS-TOKENS.md`, `ACSS-AUTO.md`
- `BRX-ANIMATE.md`, `BRICKS-ELEMENTS.md`, `OUTPUT-MODES.md`

**Living knowledge** — the current state of *our* decisions, conventions,
and hard-won lessons. Everything below applies to these.
- `RULES.md`, `LEARNINGS.md`, and any per-area decision notes

## The one rule that matters: describe the state, don't log the change

Living docs describe how the theme behaves *now* — not the history of how
it got there. When something changes, edit the doc so it reads as if the
new way was always true. Move genuine changelog needs to git history or a
scratch file; they don't belong in the knowledge.

BAD (changelog creep):
> Switched the accordion to a custom `bt-accordion` on 23 Jul because the
> native Bricks accordion couldn't do X. Previously we used native.

GOOD (current state):
> Accordions use the custom `bt-accordion` element, not native Bricks.
> Native is avoided because it can't do X. Markup/behaviour: …

Same rule for auto-spacing, the `%root%` pattern, Global Classes
consolidation — each reads as a standing fact, with the *why* attached,
never as a diff.

## One topic per file, keep them lean

If a living doc grows past a screen or two, it's doing two jobs — split it.
`LEARNINGS.md` is the usual offender: when a lesson matures into a standing
convention, promote it into `RULES.md` (or its own area note) and delete
the learning. LEARNINGS is a staging area, not a landfill.

## Where living knowledge is canonical (fork/backport)

The canonical living docs live in the shared theme
(`brickstheme.mizzinc.co.nz`). In a client fork:
- **Shared conventions** (`bt-` prefix, BEM, auto-spacing off, card
  framework on, pseudo-element syntax, etc.) are read-only downstream —
  fix them upstream and backport, never fork the rule.
- **Client-specific** decisions get their own note in the fork and stay
  there; they are never backported.

If a fork's doc contradicts the shared theme, the shared theme wins unless
the difference is a deliberate client override — in which case label it as
one so the next session doesn't "correct" it back.

## Code is the source of truth

If a living doc disagrees with the actual theme code, the code is right.
Note the disparity, fix the doc, don't silently trust stale prose.

## Update the moment a decision lands

When a change is settled ("ship it / that's final"), update the
corresponding living doc in the same sitting — before moving on. A decision
that isn't written down within the session is a decision that's already
half-lost. This pairs with the existing workflow: artifact for visual QA →
Bricks JSON → and, when it's final, the doc.

## Session handovers

For a handover, write a scratch note (git-ignored, not in the living docs)
capturing: current task state, decisions made, approaches tried, blockers,
next steps. It exists to let a fresh session resume without re-deriving
context — then it's disposable.

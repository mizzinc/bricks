# Choosing a build target

The design-extractor decides the target when the kickoff omits `Target:`, and checks it when the kickoff gives one. It reads `.claude/live/catalogue.md`, which `catalogue.js` generates, and walks the tree below in order. The first match wins.

## 1. Who edits it, and what do they add?

| Situation | Target |
|---|---|
| A repeating leaf pattern (card, stat, person, video frame) reused in other sections or builder-side templates, with no client-added rows | **Bricks Component** |
| A section the client places or edits in the block editor | **GutenBricks block** (continue to step 2) |
| The client adds N rows | GutenBricks block plus an ACF repeater and query loop. The repeating item can still be a Component inside it |
| The client adds free-form content | GutenBricks block with one `gb-inner-blocks` area per variant |

## 2. Does a live block already express this concept?

Compare the section with each catalogue entry on:

- **Concept:** what the section is for (columns of content, a process, testimonials, a media frame).
- **Skeleton:** the root layout (grid / stack / slider), the slot types (heading, lead, button, media, list, inner-blocks) and their order.
- **Settings:** whether the existing meta fields cover what changes (Background, Heading Style, Content style…).

| Result | Action |
|---|---|
| Same concept, same skeleton, and only a class or setting differs | **No new structure.** Add a choice to an existing meta select, or a new meta field that injects a modifier class via `{gbmeta_*}`. CSS goes in the root class |
| Same concept, with a different arrangement (media left/right, stacked rows, 2 vs 3 columns) | **New variant** of that block, reusing its root class, meta fields and binding names so content survives a variant switch |
| Same concept, but it needs different slots *and* different behaviour (sticky, slider, JS) | **New block**, mixing in shared classes (`bt-stack-list`, `bt-columns` patterns) rather than copying CSS |
| No catalogue match | **New block**, with a generic name (`Block | Panel`, not `Block | Advo`) |

Tie-break rules:
- When torn between a variant and a new block, choose a **new block**. Splitting a block out later is harder than merging, and blocks are easier to keep separate than to untangle from a shared variant set.
- When torn between a component and a block, ask who edits it.

## 3. Guardrails on live blocks

Adding a variant or meta choice changes a live template. These rules apply:

- Additive only. Never rename or remove existing variants, `_gb_variant_name`s, binding names or meta keys, because pages already use them.
- Export a backup of the live template before the change.
- Past 8 variants, or when one variant's CSS would need overrides for every other variant, propose a split instead.
- A change to a block used on many pages always goes through the plan gate, even with `plan_gate: auto`.

## 4. Record the decision

The spec's **Target** line names:
- the target
- the catalogue entry it matched
- the step and row that decided it
- the runner-up and why it lost

The reviewer checks this line.

# Blind spots, mined from past IGENZ chats

These are Michael's repeat corrections, from the November and December 2026 chats. Each one is either enforced by lint, marked **[lint]**, or checked by the reviewer, marked **[review]**. Add to this file whenever a correction recurs.

## Stale or invented references (the most common miss)
- **Old framework rules.** ACSS references were used after the move to Foundation ("We moved to foundation framework"). The ACSS docs (`ACSS-*.md`) are not used. Foundation is a simplified fork of ACSS, so a RULES.md convention can still apply when Foundation has the same token, class or behaviour. Check that it does in `bt-tokens.css`, `bt-utilities.css` and `FOUNDATION.md` before relying on it. Foundation and the client brief always win. [review]
- **Invented tokens and classes.** Past examples:
  - `bg--alt`
  - `--gap-grid-lg`
  - `gap--xl`
  - `--btn-height` (assumed to exist in `:root` when it didn't)

  Check every `var()` against the token files and every plain class against the framework CSS. [lint]
- **Guessed URLs and IDs.** A `/contact/` link and `#` placeholders were guessed. FLAG any URL that isn't in the design or the config. [review]

## Live state
- **Class IDs colliding with live classes.** This broke imports twice: the Features block, and `bt-stack-list`/`bt-steps__list`. [lint]
- **A paste keeps live class CSS.** Changing a live class's CSS through a paste does nothing. Update it via MCP or tell Michael to replace it by hand. [lint warns]
- **CSS for classes delivered by `{gbmeta_*}`.** A global class that no element carries doesn't load its CSS. Put that CSS in `bt-project.css` (the `heading--accent` teal first line). [lint]
- **Renaming.** Never rename existing classes, blocks or templates unasked (`bt-columns` → "split" was reverted; `bt-cart-fragment` was kept). [review]

## Reuse before writing
- **Existing helpers, filters and classes.** Reuse what's there:
  - `bt_get_loop_index` instead of a new function
  - the filter classes (`hgpkfs`, `bt-select-choices`)
  - the `btn--chevron` button system
  - `bt-columns` variants instead of a new layout
  - `{echo:}` names added to the existing allowlist

  [review; theme-engineer greps first]
- **Lean CSS.** Don't add CSS where a utility, token or existing pattern does the job. Don't duplicate button systems or add `!important`. Keep component values as tokens, not hard-coded colours (the white `--chev-dot` dot). [lint + review]
- **Rule ownership.** Each rule lives on the component class that owns it. Don't use broad selectors like `.brxe-text-link`; use an opt-in class. [lint warns + review]

## Colour relationships
- **Background-only classes.** `bg--primary-*` only sets the background. Only `bg--dark` and `bg--ultra-dark` switch text and link colours. Text, links, rules and buttons on teal must be set explicitly (`--link-color`, `--bt-rule-color`). Every Background option has to be checked. [review; verifier screenshots each option]
- **Dark-background button recolour.** `bg--dark` needed a button recolour rule like the one `bg--ultra-light` has. [review]

## Found in the Dec 2026 template audit
- Meta choice values must match a real class (`bt-heading--accent` vs `heading--accent` broke Columns). [lint]
- Assets must come from the client's own media library, never copied components from other client sites (arcvets, pincforpink, maxigesic). [lint --hosts]
- Copy-pasted modifiers must target their own block's elements (`bt-icon-card--inline` targeted `bt-blog-card__…`). [review]
- Component child classes must match the class names its CSS targets (`bt-dir-cards__*` vs `bt-dir-card__*`). [review]

## Bricks and GutenBricks behaviour
- **Splide.** Remove the `arrows`/`pagination` keys rather than setting them to false. Bricks centres slides, so override with higher specificity.
- **Query loops.** They only work on layout elements (Div or Block), not text elements.
- **Choices.js** strips classes from the select, so target the wrapper.
- **Select change events.** Interactions on a select change are unreliable; use a `change` listener.
- **Clear filters** needs each filter selected explicitly.
- **GutenBricks storage.** Data lives in `_gutenbricks_meta_data`, so `acf/load_value` defaults don't apply. Default blocks only fill empty inner-block areas.
- **Query-API 403.** A `bricks_api_query_not_visible` 403 is fixed by rendering the template through a shortcode block.
- **Product content.** The Product content element outputs raw block comments; use the Post content element.
- **Editor parity.** Utilities and button styles may be missing in the editor iframe. The verifier also checks the block in the editor. [verifier]

## Delivery
- **Paste format.** JSON for pasting goes out as minified plain text; once it arrived as HTML.
- **Approvals.** Don't ask for approval for routine edits.
- **Testing caveats.** Don't repeat "can't test in Bricks". Mention testing only when something was actually tested.
- **Scope.** Make one scoped edit at a time, and confirm before touching surrounding content.
- **Sources.** Cite a source or say it's unverified. Michael pushes back on confident guesses.
- **Following instructions exactly.** When working from Michael's own list or notes, do exactly that. Don't expand on it.

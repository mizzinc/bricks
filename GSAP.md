# GSAP.md — bt-animate.js Scroll Animation Framework
## Data-attribute + class-driven GSAP animation system for Bricks Builder
Version: 1.0.0 | Requires: GSAP 3.12+ / ScrollTrigger | File: `inc/bt-animate/`

---

## OVERVIEW

`bt-animate.js` is a self-contained GSAP + ScrollTrigger animation framework loaded
as a child theme include. It provides scroll-triggered animations via data attributes
(set in Bricks' Style > Attributes panel) and auto-animating class-driven components.

```

The PHP skips loading inside the Bricks builder iframe (`bricks_is_builder_iframe()`),
so animations never fire in the editor.

---

## SCOPE — bt-animate vs brx-animate

These are two separate animation systems. **Never apply both to the same element.**

| | brx-animate | bt-animate |
|---|---|---|
| **Engine** | CSS keyframes | GSAP + ScrollTrigger |
| **Trigger** | Bricks interaction panel | Data attributes / class hooks |
| **Timing control** | CSS variables (`--brx-*`) | Data attributes + inherits `--brx-*` tokens |
| **Reverse on scroll-back** | ❌ (causes flash — see below) | ✅ default behaviour |
| **Run only once** | ✅ panel toggle | `data-bt-once` attribute |
| **Stagger** | `brx-animate--stagger-delay` (nth-child, max 10) | `data-bt-stagger` (unlimited, any selector) |
| **Capabilities** | Fade, slide (4 directions) | Fade, slide, clip-path wipe, mask-lines, mask-words, scale, parallax, counter |
| **Best for** | Simple enter-view fades, slider staggers ≤ 10 | Masks, wipes, parallax, counters, scrubbed motion, repeating reveals |

### Division of labour

| Scenario | Use |
|---|---|
| Simple fade-in on scroll, run once | Either system — `brx-animate` if GSAP isn't needed on that page |
| Stagger ≤ 10 direct children | `brx-animate--stagger-delay` |
| Stagger > 10, or non-direct children | `bt-animate` with `data-bt-stagger` + `data-bt-children` |
| Needs to reverse cleanly on scroll-back | `bt-animate` (always) |
| Clip-path wipe, mask-lines, parallax, counter | `bt-animate` (always) |
| Hero load sequence (heading → text → media) | `bt-animate` with `data-bt-once` |
| Component already uses Bricks interactions | Keep `brx-animate` — don't migrate for the sake of it |

### The brx-animate flash problem

When `Run only once` is OFF in the Bricks panel, re-entering the viewport replays
the keyframe. The element is visible (resting `opacity: 1`), the keyframe starts at
`opacity: 0` — this produces a visible flash. Workarounds exist (add a `leaveView`
interaction with `animation-fill-mode: both`) but they double the interaction setup
and behave oddly with staggers.

**Rule: Run only once = true → either system. Needs to replay → bt-animate.**

### Conflict guard

bt-animate.js automatically skips any element carrying `.brx-animate` or parented
by `.brx-animate--stagger-delay`. A console warning fires so collisions are visible
during development.

### Shared design tokens

bt-animate inherits these CSS variables from the brx-animate system as defaults:

| Token | bt-animate uses as | Fallback |
|---|---|---|
| `--brx-transition-distance` | Default slide distance | `50px` |
| `--brx-stagger-step-base` | Default stagger interval | `0.12s` |

This means adjusting `--brx-transition-distance` in your CSS affects both systems.

---

## ATTRIBUTE-DRIVEN PRESETS

Set via **Style > Attributes** in Bricks on any element.

### Core attribute

| Attribute | Value | Required |
|---|---|---|
| `data-bt-animate` | Preset name (see table) | ✅ Yes |

### Presets

| Preset | Effect |
|---|---|
| `fade` | Fade in, no movement |
| `slide-from-left` | Fade + slide from left |
| `slide-from-right` | Fade + slide from right |
| `slide-from-bottom` | Fade + slide up (default reveal) |
| `slide-from-top` | Fade + slide down |
| `wipe-from-left` | Clip-path reveal, left edge first |
| `wipe-from-right` | Clip-path reveal, right edge first |
| `wipe-from-bottom` | Clip-path reveal, bottom edge first |
| `wipe-from-top` | Clip-path reveal, top edge first |
| `scale-in` | Fade + scale from 0.92 |
| `mask-lines` | Headline lines rise from overflow masks |
| `mask-words` | Same, per word |
| `parallax` | Scrubbed y-shift while in viewport |
| `counter` | Number counts up on enter-view |

### Modifiers (all optional)

| Attribute | Default | Purpose |
|---|---|---|
| `data-bt-duration` | `.9` (wipes: `1.2`) | Animation duration in seconds |
| `data-bt-delay` | `0` | Delay before animation starts |
| `data-bt-ease` | `power3.out` (wipes: `power4.inOut`) | Any GSAP ease string |
| `data-bt-distance` | `--brx-transition-distance` or `50` | Pixel travel for slide presets |
| `data-bt-start` | `top 85%` | ScrollTrigger start position |
| `data-bt-once` | *(not set)* | Boolean — play once, never reverse |
| `data-bt-stagger` | *(not set)* | Set on PARENT — staggers children by this amount |
| `data-bt-children` | *(direct children)* | CSS selector for which children to stagger |

### Preset-specific attributes

**parallax:**

| Attribute | Default | Purpose |
|---|---|---|
| `data-bt-amount` | `12` | yPercent travel distance |

**counter:**

| Attribute | Default | Purpose |
|---|---|---|
| `data-bt-target` | *(required)* | End value to count to |
| `data-bt-prefix` | *(empty)* | Prepended string (e.g. `$`) |
| `data-bt-suffix` | *(empty)* | Appended string (e.g. `m`) |
| `data-bt-decimals` | `0` | Decimal places |

---

## BRICKS ATTRIBUTES PANEL

In Bricks, attributes are added at **Style > Attributes**. Each modifier is its
own row. Example for a hero heading:

| Name | Value |
|---|---|
| `data-bt-animate` | `mask-lines` |
| `data-bt-once` | *(leave empty)* |

Renders as:
```html
<h1 data-bt-animate="mask-lines" data-bt-once>...</h1>
```

Boolean attributes (`data-bt-once`) work with an empty value — their presence
is what matters.

---

## STAGGER PATTERN

Place the preset and `data-bt-stagger` on the **parent**. The framework animates
the parent's children instead of the parent itself.

```
Parent (e.g. grid container)
  ├─ data-bt-animate="slide-from-bottom"
  ├─ data-bt-stagger=".1"
  └─ data-bt-children=".bt-card"    ← optional, targets specific descendants
      │
      ├── Child 1  (no attributes needed)
      ├── Child 2
      └── Child 3
```

Unlike `brx-animate--stagger-delay`, this has no child count limit and can target
non-direct children via selector.

---

## PARALLAX PATTERN

Parallax requires an **overflow-hidden wrapper** around an **oversized inner element**.
The attribute goes on the inner.

```
Wrapper (overflow: hidden)
  └── Inner image/video
        ├─ data-bt-animate="parallax"
        └─ data-bt-amount="12"
```

### CSS for parallax inside sliders

When parallax is used inside `bt-slider-hero` slides, add to the `bt-hero` root CSS:

```css
.bt-slider-hero__slide {
  overflow: hidden;
}

.bt-slider-hero__slide [data-bt-animate="parallax"] {
  block-size: 114% !important;
  inset-block-start: -7% !important;
  will-change: transform;
}
```

The 114% / -7% values correspond to `data-bt-amount="12"` (±6% travel).
Adjust proportionally if using a different amount.

---

## MASK-LINES / MASK-WORDS

### How it works

The framework measures rendered line breaks via `offsetTop`, wraps each line (or word)
in an `overflow: hidden` mask span, then animates the inner span rising into view.
No SplitText licence needed.

### Limitations

**`mask-lines` and `mask-words` flatten inner HTML to `textContent`.** This means:

| Content type | Safe? |
|---|---|
| Plain text heading | ✅ Yes |
| Dynamic data `{post_title}` | ✅ Yes |
| Text with `<span>`, `<u>`, `<em>` inside | ❌ No — stripped |
| `bt-hero__text` with `bt-text-effect` spans | ❌ No — use `slide-from-bottom` instead |

### Re-split on resize

Line breaks change at different viewport widths. The framework debounces a
`ScrollTrigger.refresh()` on resize. Already-split elements (marked with
`data-bt-split`) are not re-split — the existing masks adapt via CSS.

---

## CLASS-DRIVEN COMPONENTS

These animate automatically when their class is present. No data attributes needed
(though modifiers like `data-bt-start` can be added to the root element).

### Word Flip — `.bt-word-flip__target[data-words]`

Cycles through a comma-separated word list with a vertical flip transition.

```html
<span class="bt-word-flip__target" data-words="document, design, consent, deliver, perform">document</span>
```

| Attribute | Default | Purpose |
|---|---|---|
| `data-words` | *(required)* | Comma-separated word list |
| `data-bt-interval` | `2.4` | Seconds between flips |
| `data-bt-duration` | `.35` | Half-flip duration |

**Trigger:** IntersectionObserver (not ScrollTrigger). This is intentional —
ScrollTrigger cannot reliably gate fixed/off-canvas/footer elements. The IO
pauses the interval while the element is off-screen.

**Bricks setup:** Apply `bt-word-flip` as a global class on the text element.
The rotating `<span>` with `data-words` is authored inside the text content.
No `_interactions` needed.

### Testimonial — `.bt-testimonial`

Auto-animates when the section root class `bt-testimonial` is present:
1. `.bt-testimonial__accent` — scaleY grows from top (requires `transform-origin: top` in CSS)
2. `.bt-testimonial__text` — lines rise via mask-lines, overlapping the accent growth by 0.5s

Works with multiple instances on the same page — each gets its own timeline
and ScrollTrigger.

**Bricks setup:** No attributes needed. The `bt-testimonial` class on the section
is the hook. Modifiers (`data-bt-start`, `data-bt-duration`, `data-bt-stagger`,
`data-bt-once`) can be added to the section element to customise.

---

## HERO LOAD SEQUENCE EXAMPLE

A typical above-the-fold sequence using `data-bt-once` so nothing reverses:

| Element | Attributes | Result |
|---|---|---|
| `bt-hero__heading` | `mask-lines`, `once` | Lines rise from masks |
| `bt-hero__text` | `slide-from-bottom`, delay `.35`, `once` | Follows heading |
| `bt-hero__media` (Block) | `wipe-from-top`, delay `.5`, duration `1.2`, `once` | Clip reveal after text |
| Slide image (in loop) | `parallax`, amount `12` | Slow drift on scroll |
| Slide video (in loop) | `parallax`, amount `12` | Same drift |

Since the hero sits above the fold, the `top 85%` trigger fires immediately on
page load — this behaves as a sequenced load animation.

---

## DYNAMIC CONTENT / AJAX

After Bricks filter AJAX, infinite scroll, or any DOM injection:

```js
btAnimate.init();
```

Already-initialised elements (marked `data-bt-init="1"`) are skipped.
To scope the scan to a specific container:

```js
btAnimate.init(document.querySelector('.my-new-content'));
```

---

## REDUCED MOTION

When `prefers-reduced-motion: reduce` is active:
- All attribute-driven animations are skipped — elements render in their final state
- Counters snap to their target value immediately
- Word flips stay on the initial word (no cycling)
- Testimonial accent and quote render without animation
- ACSS's global `animation-duration: 0.01ms` collapse applies to brx-animate in parallel

---

## GOTCHAS

1. **Never apply both `brx-animate` AND `data-bt-animate` on the same element.**
   GSAP writes inline styles; CSS keyframes animate the same properties. They fight.

2. **`mask-lines` strips inner HTML.** Only use on plain text or dynamic text tags.
   For rich text with spans/underlines, use `slide-from-bottom` instead.

3. **Parallax needs overflow: hidden on the parent.** Without it, the oversized inner
   element bleeds out. The framework uses `el.parentElement` as the scroll trigger.

4. **`data-bt-once` is boolean — leave the value empty.** `data-bt-once=""` and
   `data-bt-once` are identical. Don't write `data-bt-once="true"`.

5. **Wipe presets use `clip-path`.** This creates a new stacking context. If you need
   `position: fixed` children inside a wiped element, they'll be clipped.

6. **The brx-animate guard checks `.brx-animate` class, not `_interactions`.**
   If Bricks adds the class automatically via interactions, the guard catches it.
   If for some reason the class is missing but interactions exist, both systems
   could fire — keep interactions and bt-animate on separate elements.

7. **Word flip uses IntersectionObserver, not ScrollTrigger.** This is the confirmed
   fix from the footer/off-canvas debugging session. Do not replace with ScrollTrigger.

8. **GSAP is loaded from cdnjs.** If CSP headers are in place, `cdnjs.cloudflare.com`
   must be allowed. Self-host by downloading the files and updating the enqueue URLs
   in `bt-animate.php`.

---

## REFERENCE FILES

| File | Purpose |
|---|---|
| `RULES.md` | Project coding conventions and output rules |
| `BRX-ANIMATE.md` | Bricks native animation system (CSS keyframes) |
| `ACSS-AUTO.md` | What ACSS handles automatically |
| `ACSS-CHEATSHEET.md` | Utility classes and breakpoint syntax |

---

*GSAP.md v1.0.0 — June 2026*
*Documents bt-animate.js v1.0.0 (`inc/bt-animate/`)*
*Consolidates: core presets, word-flip (IO fix), testimonial, brx-animate guard, shared tokens.*

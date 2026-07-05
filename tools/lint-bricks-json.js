#!/usr/bin/env node
/**
 * lint-bricks-json.js
 * Validates Claude-generated Bricks copy/paste JSON before import.
 *
 * Usage:
 *   node tools/lint-bricks-json.js path/to/output.json
 *   cat output.json | node tools/lint-bricks-json.js
 *
 * Exit code 0 = clean, 1 = errors found.
 */

const fs = require('fs');

// ---------------------------------------------------------------- input
const args = process.argv.slice(2);
let raw;
if (args[0]) {
  raw = fs.readFileSync(args[0], 'utf8');
} else {
  raw = fs.readFileSync(0, 'utf8'); // stdin
}

let data;
try {
  data = JSON.parse(raw);
} catch (e) {
  fail(`Invalid JSON: ${e.message}`);
  process.exit(1);
}

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const content = data.content || [];
const globalClasses = data.globalClasses || [];

// ---------------------------------------------------------------- structure
if (data.source !== 'bricksCopiedElements') {
  warn(`source is "${data.source}" — expected "bricksCopiedElements"`);
}
if (!data.version) warn('missing "version" field');
if (!content.length) err('content array is empty');

// ---------------------------------------------------------------- element IDs
const ID_RE = /^[a-z0-9]{6}$/;
const ids = new Map(); // id -> element

for (const el of content) {
  if (!ID_RE.test(el.id || '')) {
    err(`element id "${el.id}" is not 6-char lowercase alphanumeric`);
  }
  if (ids.has(el.id)) err(`duplicate element id "${el.id}"`);
  ids.set(el.id, el);
}

// placeholder IDs
for (const el of content) {
  if (/^(.)\1{5}$/.test(el.id || '')) {
    err(`element id "${el.id}" looks like a placeholder (repeated character)`);
  }
}

// ---------------------------------------------------------------- parent/children integrity
for (const el of content) {
  if (el.parent && el.parent !== 0 && !ids.has(el.parent)) {
    // top-level sections may have parent 0 or an id not in the paste
    warn(`element ${el.id} has parent "${el.parent}" not present in content (ok if top-level)`);
  }
  for (const childId of el.children || []) {
    if (!ids.has(childId)) err(`element ${el.id} lists missing child "${childId}"`);
    else {
      const child = ids.get(childId);
      if (child.parent !== el.id) {
        err(`child ${childId} parent is "${child.parent}", expected "${el.id}"`);
      }
    }
  }
}

// cycle check (walk up parents)
for (const el of content) {
  const seen = new Set();
  let cur = el;
  while (cur && ids.has(cur.parent)) {
    if (seen.has(cur.id)) { err(`parent cycle involving ${el.id}`); break; }
    seen.add(cur.id);
    cur = ids.get(cur.parent);
  }
}

// ---------------------------------------------------------------- global classes
const classIds = new Map(); // id -> class object
for (const gc of globalClasses) {
  if (!ID_RE.test(gc.id || '')) warn(`global class id "${gc.id}" is not 6-char lowercase alphanumeric`);
  if (classIds.has(gc.id)) err(`duplicate global class id "${gc.id}" (globalClasses not deduped)`);
  classIds.set(gc.id, gc);
}

const classNames = new Map();
for (const gc of globalClasses) {
  if (classNames.has(gc.name)) err(`duplicate global class name "${gc.name}"`);
  classNames.set(gc.name, gc);
}

for (const el of content) {
  const refs = (el.settings && el.settings._cssGlobalClasses) || [];
  for (const ref of refs) {
    if (!classIds.has(ref)) {
      err(`element ${el.id} references global class id "${ref}" not present in globalClasses`);
    }
  }
}

// ---------------------------------------------------------------- headings
const headings = content
  .filter((el) => el.name === 'heading')
  .map((el) => ({ id: el.id, tag: (el.settings && el.settings.tag) || 'h2' }));

const h1s = headings.filter((h) => h.tag === 'h1');
if (h1s.length === 0) warn('no h1 in output (ok for partial-page paste)');
if (h1s.length > 1) err(`${h1s.length} h1 elements found — a page must have exactly one`);

// heading level skips, in DOM order
let prevLevel = null;
for (const h of headings) {
  const lvl = parseInt(h.tag.replace('h', ''), 10);
  if (prevLevel !== null && lvl > prevLevel + 1) {
    warn(`heading ${h.id} jumps from h${prevLevel} to h${lvl}`);
  }
  prevLevel = lvl;
}

// ---------------------------------------------------------------- _cssCustom checks
const BANNED = [
  { re: /font-family\s*:/, why: 'font-family — ACSS owns this globally' },
  { re: /color\s*:\s*var\(--text-dark\)\s*[;}]/, why: 'color: var(--text-dark) is the body default — redundant' },
  { re: /color\s*:\s*var\(--body-color\)/, why: 'color: var(--body-color) is the body default — redundant' },
  { re: /color\s*:\s*var\(--heading-color\)/, why: 'color: var(--heading-color) is the heading default — redundant' },
  { re: /%root%/, why: '%root% does not survive JSON import — hardcode the class name in _cssCustom' },
];

// section padding: only flag on root section classes
const SECTION_PAD_RE = /padding-(block|inline)\s*:/;

for (const gc of globalClasses) {
  const css = (gc.settings && gc.settings._cssCustom) || '';
  if (!css) continue;

  for (const rule of BANNED) {
    if (rule.re.test(css) && !hasOverrideNear(css, rule.re)) {
      err(`class "${gc.name}": ${rule.why}`);
    }
  }

  // button styling in custom CSS
  if (/\.btn--[a-z-]+\s*{[^}]*(padding|background|border-radius|transition)/s.test(css)) {
    err(`class "${gc.name}": styles a .btn--* class — ACSS owns all button styling`);
  }

  // section root padding — heuristic: selector equals class name and class is on a section element
  const sectionEls = content.filter(
    (el) => el.name === 'section' && ((el.settings && el.settings._cssGlobalClasses) || []).includes(gc.id)
  );
  if (sectionEls.length && SECTION_PAD_RE.test(css)) {
    const rootBlock = css.match(new RegExp(`\\.${escapeRe(gc.name)}\\s*{[^}]*}`, 's'));
    if (rootBlock && SECTION_PAD_RE.test(rootBlock[0]) && !/OVERRIDE:/.test(rootBlock[0])) {
      err(`class "${gc.name}": section padding declared on root — ACSS applies M automatically (use section--* or /* OVERRIDE: */)`);
    }
  }
}

// ---------------------------------------------------------------- brx-animate conditional (RULES §3 rule 4)
// Standalone animated elements must reference brx-animate; stagger children must not need it.
const brxAnimateClass = globalClasses.find((gc) => gc.name === 'brx-animate');
const staggerClass = globalClasses.find((gc) => gc.name === 'brx-animate--stagger-delay');

for (const el of content) {
  const hasInteractions = ((el.settings && el.settings._interactions) || []).some(
    (i) => i.action === 'startAnimation'
  );
  if (!hasInteractions) continue;

  const refs = (el.settings && el.settings._cssGlobalClasses) || [];
  const parent = ids.get(el.parent);
  const parentRefs = (parent && parent.settings && parent.settings._cssGlobalClasses) || [];
  const isStaggerChild = staggerClass && parentRefs.includes(staggerClass.id);

  if (isStaggerChild) {
    if (brxAnimateClass && refs.includes(brxAnimateClass.id)) {
      warn(`element ${el.id} is a stagger child but also carries brx-animate — not needed (RULES §3 rule 4)`);
    }
  } else {
    if (brxAnimateClass && !refs.includes(brxAnimateClass.id)) {
      warn(`element ${el.id} is a standalone animated element without brx-animate — animation may not render (RULES §3 rule 4). Ignore if brx-animate lives in global.css as a plain class.`);
    }
  }
}

// _cssCustom on non-root (child) classes should be empty
for (const gc of globalClasses) {
  const css = (gc.settings && gc.settings._cssCustom) || '';
  if (css && gc.name.includes('__')) {
    warn(`class "${gc.name}" has _cssCustom — all component CSS should live in the root block class`);
  }
}

// ---------------------------------------------------------------- helpers
function hasOverrideNear(css, re) {
  const m = css.match(re);
  if (!m) return false;
  const idx = m.index;
  const line = css.slice(css.lastIndexOf('\n', idx) + 1, css.indexOf('\n', idx) + 1 || css.length);
  return /OVERRIDE:/.test(line);
}
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function fail(msg) {
  console.error(`✗ ${msg}`);
}

// ---------------------------------------------------------------- report
console.log(`\nlint-bricks-json — ${content.length} elements, ${globalClasses.length} global classes\n`);

for (const e of errors) console.log(`  ✗ ERROR   ${e}`);
for (const w of warnings) console.log(`  ⚠ warning ${w}`);

if (!errors.length && !warnings.length) console.log('  ✓ clean');
console.log(
  `\nResult: ${errors.length} error(s), ${warnings.length} warning(s)\n`
);
process.exit(errors.length ? 1 : 0);

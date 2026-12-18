#!/usr/bin/env node
/**
 * lint-brief.js — section-build gate for Bricks / GutenBricks output.
 * Enforces the client section-build brief on JSON (copy format OR template export) and raw CSS.
 *
 * Usage:
 *   node lint-brief.js <file.json|file.css> [...more] [--tokens bt-tokens.css ...] [--live live-classes.json] [--json]
 *
 *   --tokens  CSS file(s) that define custom properties (repeatable). Enables unknown-token check.
 *   --live    Bricks global class export (array, or {globalClasses|global_classes}). Enables collision check.
 *   --json    Machine-readable report (for agents).
 *
 * Exit 0 = no errors (warnings allowed), 1 = errors.
 * Escape hatch: a CSS line containing "FLAG:" or "OVERRIDE:" suppresses literal-value / rule errors on that line
 * (the reason must be in the comment, and the reviewer reports every FLAG to Michael).
 */
const fs = require('fs');
const path = require('path');

// ------------------------------------------------------------ args
const argv = process.argv.slice(2);
const files = [], tokenFiles = [], classFiles = [];
let liveFile = null, asJson = false, audit = false;
const hosts = ['www.w3.org'];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--tokens') tokenFiles.push(argv[++i]);
  else if (a === '--live') liveFile = argv[++i];
  else if (a === '--classes') classFiles.push(argv[++i]);
  else if (a === '--json') asJson = true;
  else if (a === '--audit') audit = true;
  else if (a === '--hosts') hosts.push(...argv[++i].split(','));
  else files.push(a);
}
if (!files.length) { console.error('usage: lint-brief.js <file> [--tokens f] [--live f] [--json]'); process.exit(2); }

const report = { errors: [], warnings: [], flags: [] };
const E = (where, m) => report.errors.push(`${where}: ${m}`);
const W = (where, m) => report.warnings.push(`${where}: ${m}`);
const F = (where, m) => report.flags.push(`${where}: ${m}`);

// ------------------------------------------------------------ config (brief values)
// Bricks breakpoints (desktop-first): max-width = breakpoint, min-width = breakpoint + 1
const BP = [1280, 992, 768, 480];
const ALLOWED_MAX = new Set(BP.map(n => n + 'px'));
const ALLOWED_MIN = new Set(BP.map(n => (n + 1) + 'px'));
const OFF_BY_ONE = new Set(BP.flatMap(n => [(n - 1) + 'px', (n + 1) + 'px', n + 'px']));
const NUMBER_LETTER_SPACING = new Set(['-0.04em', '0.14em', '-0.01em']);
const NO_SINGLE_COLON_FORM = /::(placeholder|selection|marker|backdrop|file-selector-button|part|slotted|cue|-webkit-[\w-]+|-moz-[\w-]+)/;
const BG_OPTIONS = ['bg--primary', 'bg--secondary', 'bg--light', 'bg--ultra-light', 'bg--dark', 'bg--ultra-dark'];
const BG_OPTIONAL = ['bg--primary-semi-light', 'bg--white'];
const ANIM = { trigger: 'enterView', action: 'startAnimation', animationType: 'fadeInUp' };
const BUILTIN_VARS = /^--(wp--|bricks-|brx-|card-|btn-|bt-[a-z0-9-]+|swiper-|splide-)/; // component-scoped / platform vars

// ------------------------------------------------------------ tokens
const tokens = new Set();
for (const f of tokenFiles) {
  const css = fs.readFileSync(f, 'utf8');
  for (const m of css.matchAll(/(--[\w-]+)\s*:/g)) tokens.add(m[1]);
}

// ------------------------------------------------------------ plain classes defined in framework css (utilities, project)
const knownPlain = new Set();
for (const f of classFiles) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)) knownPlain.add(m[1]);

// ------------------------------------------------------------ live classes
let live = [];
if (liveFile) {
  const d = JSON.parse(fs.readFileSync(liveFile, 'utf8'));
  live = Array.isArray(d) ? d : (d.globalClasses || d.global_classes || []);
}
for (const c of live) for (const m of String(c.settings?._cssCustom || '').matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)) knownPlain.add(m[1]);
const liveById = new Map(live.map(c => [c.id, c]));
const liveByName = new Map(live.map(c => [c.name, c]));

// ------------------------------------------------------------ CSS lint
function stripComments(css) { return css.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')); }

function lintCss(css, where, localVars = new Set()) {
  const lines = css.split('\n');
  const clean = stripComments(css).split('\n');
  // vars declared locally are fine
  for (const m of css.matchAll(/(--[\w-]+)\s*:/g)) localVars.add(m[1]);

  clean.forEach((line, i) => {
    const raw = lines[i];
    const at = `${where}:${i + 1}`;
    const escaped = /FLAG:|OVERRIDE:/.test(raw);
    if (!line.trim() && !escaped) return;
    const fm = raw.match(/FLAG:\s*([^*]+)/); if (fm) F(at, fm[1].trim());

    if (/(^|[\s;{])box-sizing\s*:/.test(line)) E(at, 'box-sizing — Bricks sets it');
    if (/(^|[\s;{])font-family\s*:/.test(line) && !escaped) E(at, 'font-family — Foundation owns typography');
    if (/(^|[\s;{])box-shadow\s*:(?!\s*none)/.test(line) && !escaped) E(at, 'box-shadow — the site is flat');
    if (/cream/i.test(line)) E(at, 'the word "cream" — use bg--ultra-light');

    const ls = line.match(/letter-spacing\s*:\s*([^;}\s]+)/);
    const upper = /text-transform\s*:\s*uppercase/.test(blockAround(clean, i));
    if (ls && upper) { /* tracking on uppercase labels is allowed */ }
    else if (ls && !NUMBER_LETTER_SPACING.has(ls[1]) && !escaped) E(at, `letter-spacing ${ls[1]} — only allowed on numbers (-0.04em / 0.14em)`);
    else if (ls) W(at, `letter-spacing ${ls[1]} — confirm this is a number`);

    if (/::[a-z-]/.test(line) && !NO_SINGLE_COLON_FORM.test(line)) E(at, 'double-colon pseudo-element — use single colon (:before, :after)');

    if (/(^|[\s;{])margin(-block(-start|-end)?|-top|-bottom)?\s*:/.test(line)) {
      const v = line.match(/margin[\w-]*\s*:\s*([^;}]+)/);
      const val = v ? v[1].trim() : '';
      const isAuto = /^(0|auto|0 auto|auto 0|0 0)$/.test(val) || /^-|\*\s*-1|-100vw/.test(val) || /^margin-inline/.test(line.trim()) || /\.bt-content\b/.test(selectorAround(clean, i));
      if (!isAuto && !escaped) E(at, `margin "${val}" — space with flex row-gap on the parent`);
    }

    const mq = line.match(/@media[^{]*\((max|min)-width\s*:\s*([\d.]+(?:px|rem|em))\)/);
    if (mq) {
      const ok = mq[1] === 'max' ? ALLOWED_MAX.has(mq[2]) : ALLOWED_MIN.has(mq[2]);
      if (!ok && OFF_BY_ONE.has(mq[2])) W(at, `@media ${mq[1]}-width ${mq[2]} — off by one vs Bricks breakpoints (max ${[...ALLOWED_MAX].join('/')}, min ${[...ALLOWED_MIN].join('/')})`);
      else if (!ok) E(at, `@media ${mq[1]}-width ${mq[2]} — not a Bricks breakpoint (max ${[...ALLOWED_MAX].join('/')}, min ${[...ALLOWED_MIN].join('/')})`);
    }

    if (/!important/.test(line) && !escaped) W(at, '!important — prefer double-class specificity');

    // ID selectors (selector lines only, skip hex colours inside declarations)
    if (/\{/.test(line) && /(^|[\s,>+~(])#[a-zA-Z][\w-]*/.test(line.split('{')[0])) F(at, 'ID selector');

    // literal values that should be tokens
    if (!escaped) {
      for (const decl of line.matchAll(/(^|[\s;{])([a-z-]+)\s*:\s*([^;{}]+)/g)) {
        const [, , prop, val] = decl;
        if (/^(color|background(-color)?|border(-[a-z]+)?-color|fill|stroke|outline-color)$/.test(prop) &&
            /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(val) && !/var\(/.test(val))
          E(at, `literal colour "${val.trim()}" — use a token, or FLAG it`);
        if (/^(padding|gap|row-gap|column-gap|font-size|border-radius|padding-[a-z-]+|inset[a-z-]*|top|bottom|left|right|max-width|min-height|height)$/.test(prop) &&
            /\b\d*\.?\d+(px|rem)\b/.test(val) && !/var\(|clamp\(|calc\(/.test(val) && !/^(1px|2px|0)$/.test(val.trim()))
          W(at, `literal ${prop} "${val.trim()}" — token exists? otherwise add FLAG: comment`);
      }
    }

    // unknown tokens
    if (tokens.size) {
      for (const m of line.matchAll(/var\(\s*(--[\w-]+)/g)) {
        const v = m[1];
        if (!tokens.has(v) && !localVars.has(v) && !BUILTIN_VARS.test(v)) E(at, `unknown token ${v} — never invent tokens`);
      }
    }
  });

  // structural: @media must live inside a class block (Bricks global class CSS) — warn on top-level media in class CSS
  if (/\.bt-[\w-]+__wrap\b/.test(css) && !/__wrap\s*\{[^}]*row-gap\s*:\s*var\(--container-gap\)/s.test(stripComments(css)))
    W(where, '__wrap without row-gap: var(--container-gap)');
}

function blockAround(lines, i) { let a = i, b = i; while (a > 0 && !/\{/.test(lines[a])) a--; while (b < lines.length - 1 && !/\}/.test(lines[b])) b++; return lines.slice(a, b + 1).join('\n'); }
function selectorAround(lines, i) { let a = i; while (a > 0 && !/\{/.test(lines[a])) a--; return lines[a].split('{')[0]; }

// ------------------------------------------------------------ JSON lint
function lintJson(data, file) {
  const isTemplate = !!(data.templateType || data.type);
  const content = data.content || [];
  const classes = data.globalClasses || data.global_classes || [];
  const isGB = data.templateType === 'gutenbricks_block';
  const where = path.basename(file);
  if (!isTemplate && data.source !== 'bricksCopiedElements') W(where, 'not copy format and not a template export');
  if (!content.length) E(where, 'content is empty');

  const ID = /^[a-z0-9]{6}$/;
  const byId = new Map();
  for (const el of content) {
    if (!ID.test(el.id || '')) E(where, `element id "${el.id}" not 6-char lowercase alnum`);
    if (/^(.)\1{5}$/.test(el.id || '')) E(where, `element id "${el.id}" is a placeholder`);
    if (byId.has(el.id)) E(where, `duplicate element id ${el.id}`);
    byId.set(el.id, el);
  }
  for (const el of content) for (const c of el.children || []) {
    const ch = byId.get(c);
    if (!ch) E(where, `${el.id} lists missing child ${c}`);
    else if (ch.parent !== el.id) E(where, `${c}.parent is ${ch.parent}, expected ${el.id}`);
  }

  // classes
  const clsById = new Map(), clsByName = new Map();
  for (const c of classes) {
    if (clsById.has(c.id)) E(where, `duplicate class id ${c.id}`);
    if (clsByName.has(c.name)) E(where, `duplicate class name ${c.name}`);
    clsById.set(c.id, c); clsByName.set(c.name, c);
    if (!/^(bt-|brx-|btn--|heading--|list--|bg--|card|clickable|is-|has-|text--|grid--|flex--|order--|section--|visually-hidden)/.test(c.name))
      W(where, `class "${c.name}" lacks bt- prefix`);
    if (/__.*__/.test(c.name)) E(where, `class "${c.name}" nests elements (block__el__el) — flatten BEM`);
    if (/--.*--/.test(c.name)) W(where, `class "${c.name}" has two modifiers`);

    // live collisions
    if (live.length) {
      const sameId = liveById.get(c.id), sameName = liveByName.get(c.name);
      if (sameId && sameId.name !== c.name) E(where, `class id ${c.id} ("${c.name}") collides with live "${sameId.name}" — new id needed`);
      if (sameName && sameName.id !== c.id) E(where, `class "${c.name}" exists live as ${sameName.id} — reference the live id, don't redefine`);
      if (sameName && sameName.id === c.id && (c.settings?._cssCustom || '') !== (sameName.settings?._cssCustom || '') && (c.settings?._cssCustom))
        W(where, `class "${c.name}" changes live CSS — a paste KEEPS the live CSS; update it via MCP or by hand`);
    }
    const css = c.settings?._cssCustom;
    const liveSame = live.length && liveByName.get(c.name) && (liveByName.get(c.name).settings?._cssCustom || '') === (css || '');
    if (css && (audit || !liveSame)) lintCss(css, `${where} › .${c.name}`);
  }
  const liveIds = new Set(live.map(c => c.id));
  for (const el of content) for (const ref of el.settings?._cssGlobalClasses || [])
    if (!clsById.has(ref) && !liveIds.has(ref)) (live.length ? E : W)(where, `${el.id} references class ${ref} not in paste${live.length ? ' or live' : ''}`);

  const nameOf = id => (clsById.get(id) || liveById.get(id) || {}).name;
  const brxAnimateIds = new Set([...classes, ...live].filter(c => c.name === 'brx-animate').map(c => c.id));

  for (const el of content) {
    const s = el.settings || {};
    const tag = `${where} › ${el.id} (${el.label || el.name})`;

    // element-level custom css
    if (s._cssCustom) lintCss(s._cssCustom, `${tag} _cssCustom`);
    if (s.adminNotes && /FLAG/.test(s.adminNotes)) F(tag, s.adminNotes);

    // headings
    if (el.name === 'heading' && (s.tag || 'h2') === 'h1') F(tag, 'h1 option — confirm only one per page');
    if (s._cssId) {
      if (isGB && /heading/.test(s._cssId) && !/\{gb_block_id\}/.test(s._cssId)) E(tag, `_cssId "${s._cssId}" missing {gb_block_id}`);
      if (!/heading/.test(s._cssId)) F(tag, `_cssId "${s._cssId}" — only aria targets get ids`);
    }
    if (el.name === 'section') {
      const lab = (s._attributes || []).find(a => a.name === 'aria-labelledby');
      if (!lab) (isGB && !audit ? E : W)(tag, 'section without aria-labelledby (use bt-[block]-heading-{gb_block_id})');
      else if (![...byId.values()].some(e => e.settings?._cssId === lab.value)) E(tag, `aria-labelledby "${lab.value}" matches no heading _cssId`);
    }

    // animation spec
    for (const ix of s._interactions || []) {
      if (ix.action !== 'startAnimation') continue;
      if (ix.trigger !== ANIM.trigger) W(tag, `animation trigger ${ix.trigger}, brief says enterView`);
      if (ix.animationType && ix.animationType !== ANIM.animationType) W(tag, `animation ${ix.animationType}, brief says fadeInUp`);
      if (ix.rootMargin && ix.rootMargin !== '0px 0px -20% 0px') W(tag, `rootMargin ${ix.rootMargin}`);
      if (brxAnimateIds.size && !(s._cssGlobalClasses || []).some(id => brxAnimateIds.has(id)))
        E(tag, 'animated element missing brx-animate class');
    }

    // buttons
    if (el.name === 'button') {
      if ((s._cssGlobalClasses || []).some(id => nameOf(id) === 'btn--chevron') && !s.icon) W(tag, 'btn--chevron without icon (media 9871)');
      if (s.link && s._attributes?.some(a => a.name === 'aria-hidden')) E(tag, 'real link with aria-hidden');
    }
    if (el.name === 'icon' && s.icon?.library && s.icon.library !== 'svg') E(tag, `icon font (${s.icon.library}) — chevrons/icons are inline SVG`);

    // plain classes (_cssClasses) must exist somewhere
    if (knownPlain.size && typeof s._cssClasses === 'string') {
      for (const c of s._cssClasses.replace(/\{[^}]+\}/g, ' ').split(/\s+/).filter(Boolean)) {
        if (!knownPlain.has(c) && !clsByName.has(c) && !liveByName.has(c)) E(tag, `class "${c}" not found in framework CSS or global classes — invented?`);
      }
    }
    // broad selectors
    if (s._cssCustom && /(^|[\s,}])\.brxe-[\w-]+\s*[,{]/m.test(s._cssCustom)) W(tag, 'targets .brxe-* directly — use an opt-in class');

    // forbidden content
    const blob = JSON.stringify(s);
    if (/cream/i.test(blob)) E(tag, 'contains "cream"');
  }

  // assets hot-linked from other sites
  const blobAll = JSON.stringify(content);
  const foreign = new Set([...blobAll.matchAll(/https?:\\?\/\\?\/([a-z0-9.-]+)/gi)].map(m => m[1].toLowerCase()).filter(h => !hosts.includes(h)));
  if (foreign.size && hosts.length > 1) E(where, `assets/links point at other sites: ${[...foreign].join(', ')}`);

  // GutenBricks meta fields: background select shape
  const metas = data.templateSettings?._gb_meta_fields || data.templateSettings?._gb_metaFields || [];
  const attached = new Set(content.flatMap(e => e.settings?._cssGlobalClasses || []));
  for (const m of Array.isArray(metas) ? metas : []) {
    if (m.type !== 'select') continue;
    for (const v of String(m.choices || m.options || '').split('\n').map(o => o.split(':')[0].trim()).filter(Boolean)) {
      const gc = clsByName.get(v) || liveByName.get(v);
      if (gc && !attached.has(gc.id) && (gc.settings?._cssCustom || '').trim())
        E(where, `meta choice "${v}" is styled in a global class that no element carries — Bricks won't load that CSS; move it to bt-project.css or the root class`);
      if ((knownPlain.size || live.length) && !gc && !knownPlain.has(v) && !/^bg--/.test(v)) W(where, `meta choice "${v}" not found in framework CSS or global classes`);
    }
  }
  for (const m of Array.isArray(metas) ? metas : []) {
    const label = (m.label || m.name || '').toLowerCase();
    if (/background/.test(label) && m.type === 'select') {
      const opts = String(m.choices || m.options || '').split('\n').map(o => o.split(':')[0].trim()).filter(Boolean);
      const missing = BG_OPTIONS.filter(o => !opts.includes(o));
      const extra = opts.filter(o => o && !BG_OPTIONS.includes(o) && !BG_OPTIONAL.includes(o));
      if (missing.length) E(where, `Background select missing ${missing.join(', ')}`);
      if (extra.length) E(where, `Background select has non-standard ${extra.join(', ')}`);
      if (!/^:select/i.test(String(m.choices || m.options || '').trim())) W(where, 'Background select should start with ":Select"');
    }
  }
}

// ------------------------------------------------------------ run
for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  if (/\.css$/.test(f)) lintCss(txt, path.basename(f));
  else {
    let d; try { d = JSON.parse(txt); } catch (e) { E(path.basename(f), `invalid JSON: ${e.message}`); continue; }
    lintJson(d, f);
  }
}

if (asJson) console.log(JSON.stringify(report, null, 2));
else {
  for (const e of report.errors) console.log(`✗ ${e}`);
  for (const w of report.warnings) console.log(`⚠ ${w}`);
  for (const f of report.flags) console.log(`⚑ FLAG ${f}`);
  console.log(`\n${report.errors.length} error(s), ${report.warnings.length} warning(s), ${report.flags.length} flag(s)`);
}
process.exit(report.errors.length ? 1 : 0);

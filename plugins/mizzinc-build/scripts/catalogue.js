#!/usr/bin/env node
/**
 * catalogue.js — builds a catalogue of live blocks, variants and components so agents can pick a build target.
 * Usage: node catalogue.js <templates-dir> [components.json ...] > .claude/live/catalogue.md
 *   templates-dir: Bricks template exports (*.json), GutenBricks blocks and others
 *   components.json: Bricks component exports (array or {components:[…]})
 */
const fs = require('fs'), path = require('path');
const [dir, ...compFiles] = process.argv.slice(2);
if (!dir) { console.error('usage: catalogue.js <templates-dir> [components.json…]'); process.exit(2); }

const out = [];
const sig = (content, classes, rootId, depth = 3) => {
  const byId = new Map(content.map(e => [e.id, e]));
  const nameOf = id => (classes.find(c => c.id === id) || {}).name;
  const walk = (id, d) => {
    const e = byId.get(id); if (!e) return '';
    const s = e.settings || {};
    const cls = (s._cssGlobalClasses || []).map(nameOf).filter(Boolean).filter(n => !/^brx-animate/.test(n));
    const tag = s.tag && s.tag !== 'div' ? s.tag : '';
    const extras = [
      s._gb_binding_name && `bind:${s._gb_binding_name}`,
      e.name === 'gb-inner-blocks' || /inner-blocks/.test(e.name) ? 'INNER-BLOCKS' : '',
      s._gb_show_hide_name && `toggle:${s._gb_show_hide_name}`,
      s.hasLoop && 'LOOP',
    ].filter(Boolean).join(' ');
    const label = `${e.name}${tag ? `<${tag}>` : ''}${cls.length ? ' .' + cls.join('.') : ''}${extras ? ' [' + extras + ']' : ''}`;
    const kids = d < depth ? (e.children || []).map(c => walk(c, d + 1)).filter(Boolean) : ((e.children || []).length ? ['…'] : []);
    return '  '.repeat(d) + '- ' + label + (kids.length ? '\n' + kids.join('\n') : '');
  };
  return walk(rootId, 0);
};

for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  let t; try { t = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { continue; }
  const items = Array.isArray(t) ? t : [t];
  for (const tpl of items) {
    if (!tpl.content) continue;
    const classes = tpl.global_classes || tpl.globalClasses || [];
    const roots = tpl.content.filter(e => !e.parent || e.parent === 0 || e.parent === '0');
    const ts = tpl.templateSettings || {};
    const metas = ts._gb_meta_fields || [];
    out.push(`## ${tpl.title || tpl.name || f}  \`${tpl.name || f}\`  (${tpl.templateType || 'paste'})`);
    if (metas.length) out.push('**Meta:** ' + metas.map(m => `\`${m.name}\` ${m.type}${m.choices ? ' [' + String(m.choices).split('\n').map(c => c.split(':')[0]).filter(Boolean).join(', ') + ']' : ''}`).join(' · '));
    for (const r of roots) {
      const s = r.settings || {};
      const head = s._gb_enable_variant ? `### Variant: ${s._gb_variant_label} \`${s._gb_variant_name}\`` : `### Root: ${r.label || r.name}`;
      out.push(head, sig(tpl.content, classes, r.id));
    }
    out.push('');
  }
}

for (const cf of compFiles) {
  const d = JSON.parse(fs.readFileSync(cf, 'utf8'));
  const comps = Array.isArray(d) ? d : (d.components || [d]);
  for (const c of comps) {
    const els = c.elements || [];
    const root = els.find(e => !e.parent || e.parent === 0) || els[0];
    out.push(`## Component: ${c.label || c.name || c.id}  \`${c.id}\``);
    if (c.properties?.length) out.push('**Props:** ' + c.properties.map(p => `\`${p.label || p.name}\` ${p.type}`).join(' · '));
    if (root) out.push(sig(els, d.globalClasses || c.globalClasses || [], root.id));
    out.push('');
  }
}

console.log(`# Live catalogue — generated ${new Date().toISOString().slice(0, 10)}\nBlocks, variants and components on staging. Regenerate after every import.\n\n` + out.join('\n'));

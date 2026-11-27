// Draws every character in src/characters/edits/registry.ts to a layered SVG in public/characters/,
// ready to edit in Inkscape. Bundled and run by scripts/export-characters.mjs (npm run characters).
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CHARACTERS, fnv, type CharacterEntry, type Slot, type SlotValue } from '../../src/characters/edits/registry';

const OUT = path.resolve('public/characters');
const MANIFEST = path.join(OUT, '_export.json');

// ---------- reading React's SVG markup ----------

/** split markup into its top-level elements (React escapes '>' inside attributes, so a tag ends at the first '>') */
const splitTop = (s: string): string[] => {
  const out: string[] = [];
  const re = /<!--[\s\S]*?-->|<(\/?)([A-Za-z][^\s/>]*)[^>]*?(\/?)>/g;
  let depth = 0;
  let start = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) {
      depth--;
      if (depth === 0) out.push(s.slice(start, re.lastIndex));
    } else {
      if (depth === 0) start = m.index;
      if (m[3]) {
        if (depth === 0) out.push(s.slice(start, re.lastIndex));
      } else depth++;
    }
  }
  return out;
};

const inner = (el: string) => el.slice(el.indexOf('>') + 1, el.lastIndexOf('</'));

type Drawing = { transform: string; children: string[] };

/** the drawing's elements, below the <svg> and any placement <g transform> wrappers */
const drawingOf = (markup: string): Drawing => {
  const roots = splitTop(markup).filter((el) => el.startsWith('<svg'));
  if (roots.length !== 1) throw new Error(`expected one <svg>, found ${roots.length}`);
  let children = splitTop(inner(roots[0]));
  const transforms: string[] = [];
  for (;;) {
    const m = children.length === 1 ? /^<g transform="([^"]*)">/.exec(children[0]) : null;
    if (!m) break;
    transforms.push(m[1]);
    children = splitTop(inner(children[0]));
  }
  return { transform: transforms.join(' '), children };
};

/** "translate(300 350) scale(1 1) translate(-300 -350)" and friends are no-ops */
const isIdentity = (t: string) => {
  let a = 1, d = 1, e = 0, f = 0; // x' = a x + e, y' = d y + f
  const ops = [...t.matchAll(/(translate|scale)\(([^)]*)\)/g)];
  if (t.replace(/(translate|scale)\([^)]*\)/g, '').trim()) return false;
  for (const [, op, args] of ops) {
    const [p, q] = args.split(/[\s,]+/).map(Number);
    if (op === 'translate') {
      e += a * p;
      f += d * (q ?? 0);
    } else {
      a *= p;
      d *= q ?? p;
    }
  }
  return [a - 1, d - 1, e, f].every((v) => Math.abs(v) < 1e-6);
};

// ---------- comparing two drawings ----------

/** longest common subsequence: pairs [baseIndex, otherIndex] */
const lcs = (a: string[], b: string[]): [number, number][] => {
  const n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] === b[j]) pairs.push([i++, j++]);
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return pairs;
};

/**
 * Positions in the base drawing: 2i+1 is base element i, 2i is the gap just before it (where a variant may add elements).
 * Returns where each of the variant's elements sits, and which positions changed.
 */
const align = (base: string[], other: string[]) => {
  const pairs = lcs(base, other);
  const matchedBase = new Map(pairs.map(([i, j]) => [j, i]));
  const kept = new Set(pairs.map(([i]) => i));
  const pos: number[] = [];
  const changed = new Set<number>();
  let last = -1;
  other.forEach((_, j) => {
    const i = matchedBase.get(j);
    if (i !== undefined) {
      pos.push(2 * i + 1);
      last = i;
    } else {
      pos.push(2 * (last + 1));
      changed.add(2 * (last + 1));
    }
  });
  base.forEach((_, i) => !kept.has(i) && changed.add(2 * i + 1));
  return { pos, changed };
};

// ---------- drawing a character ----------

const propsFor = (entry: CharacterEntry, extra: Record<string, unknown> = {}) => {
  const slotDefaults = Object.fromEntries((entry.slots ?? []).map((s) => [s.prop, s.values[0]]));
  const place = entry.kind === 'frame' ? { x: 300, y: 350, size: 700 } : {};
  return { ...place, ...entry.defaults, ...entry.base, ...slotDefaults, ...extra };
};

const draw = (entry: CharacterEntry, extra: Record<string, unknown> = {}): Drawing =>
  drawingOf(renderToStaticMarkup(React.createElement(entry.component, propsFor(entry, extra))));

type Combo = Record<string, SlotValue>;
const product = (slots: Slot[]): Combo[] =>
  slots.reduce<Combo[]>((acc, s) => acc.flatMap((c) => s.values.map((v) => ({ ...c, [s.prop]: v }))), [{}]);

type Layer = { label: string; group?: string; elements?: string[]; subs?: { label: string; combos: Combo[]; elements: string[]; visible: boolean }[] };

const titleCase = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());

/** "mouth=grin" / "eyes=open, blink=1": leaves out a slot when every one of its values looks the same */
const comboLabel = (slots: Slot[], combos: Combo[]) =>
  slots
    .map((s) => {
      const vals = [...new Set(combos.map((c) => String(c[s.prop])))];
      return vals.length === s.values.length && s.values.length > 1 ? null : `${s.prop}=${vals.join('|')}`;
    })
    .filter(Boolean)
    .join(', ') || 'any';

const buildLayers = (entry: CharacterEntry) => {
  const warnings: string[] = [];
  const base = draw(entry);
  const B = base.children;
  const slots: Slot[] = [];
  const marks = new Map<string, Set<number>>();

  // 1. which positions each slot changes on its own
  for (const slot of entry.slots ?? []) {
    const changed = new Set<number>();
    for (const v of slot.values.slice(1)) {
      const d = draw(entry, { [slot.prop]: v });
      if (d.transform !== base.transform) {
        warnings.push(`${slot.prop}=${String(v)} moves the whole drawing; left out`);
        changed.clear();
        break;
      }
      align(B, d.children).changed.forEach((p) => changed.add(p));
    }
    if (!changed.size) {
      if (!warnings.some((w) => w.startsWith(`${slot.prop}=`))) warnings.push(`${slot.prop} changes nothing at the default look; left out`);
      continue;
    }
    slots.push(slot);
    marks.set(slot.prop, changed);
  }

  // 2. slots that touch the same elements are edited together (e.g. eyes + blink)
  let groups: Slot[][] = slots.map((s) => [s]);
  /** runs of changed positions; an unchanged base element (odd position) in between ends a run */
  const runs = (m: Set<number>) => {
    const out: { start: number; end: number }[] = [];
    for (const p of [...m].sort((a, b) => a - b)) {
      const cur = out[out.length - 1];
      const broken = !cur || Array.from({ length: p - cur.end - 1 }, (_, k) => cur.end + 1 + k).some((q) => q % 2 === 1 && !m.has(q));
      if (broken) out.push({ start: p, end: p });
      else cur.end = p;
    }
    return out;
  };
  const within = (a: Set<number>, b: Set<number>) => runs(a).some((r) => [...b].some((p) => p >= r.start && p <= r.end));
  const overlaps = (a: Set<number>, b: Set<number>) => within(a, b) || within(b, a);
  const groupMarks = (g: Slot[]) => {
    const all = new Set<number>();
    const renders = new Map<string, { combo: Combo; children: string[]; pos: number[] }>();
    for (const combo of product(g)) {
      const d = draw(entry, combo);
      const a = align(B, d.children);
      a.changed.forEach((p) => all.add(p));
      renders.set(JSON.stringify(combo), { combo, children: d.children, pos: a.pos });
    }
    return { all, renders };
  };
  let computed = groups.map(groupMarks);
  for (let merged = true; merged; ) {
    merged = false;
    outer: for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++)
        if (overlaps(computed[i].all, computed[j].all)) {
          groups[i] = [...groups[i], ...groups[j]];
          groups.splice(j, 1);
          computed = groups.map(groupMarks);
          merged = true;
          break outer;
        }
  }

  // 3. each group becomes one or more switchable layers, one sub-layer per distinct look
  type Segment = { start: number; end: number; gi: number; part: number };
  const segments: Segment[] = [];
  groups.forEach((_, gi) => runs(computed[gi].all).forEach((r, part) => segments.push({ ...r, gi, part })));
  segments.sort((a, b) => a.start - b.start);

  const layers: Layer[] = [];
  let body: string[] = [];
  const flush = () => {
    if (body.length) layers.push({ label: 'Body', elements: body });
    body = [];
  };
  for (let i = 0, si = 0; i < B.length || si < segments.length; ) {
    const seg = segments[si];
    if (seg && seg.start <= 2 * i + 1) {
      flush();
      const g = groups[seg.gi];
      const parts = segments.filter((s) => s.gi === seg.gi).length;
      const name = g.map((s) => titleCase(s.prop)).join(' + ') + (parts > 1 ? ` (part ${seg.part + 1})` : '');
      const looks = new Map<string, { combos: Combo[]; elements: string[] }>();
      for (const { combo, children, pos } of computed[seg.gi].renders.values()) {
        const elements = children.filter((_, j) => pos[j] >= seg.start && pos[j] <= seg.end);
        const key = elements.join('\n');
        if (!looks.has(key)) looks.set(key, { combos: [], elements });
        looks.get(key)!.combos.push(combo);
      }
      const defaultCombo = JSON.stringify(Object.fromEntries(g.map((s) => [s.prop, s.values[0]])));
      layers.push({
        label: name,
        group: `${g.map((s) => s.prop).join('+')}#${seg.part + 1}`,
        subs: [...looks.values()].map((l) => ({
          label: comboLabel(g, l.combos),
          combos: l.combos,
          elements: l.elements,
          visible: l.combos.some((c) => JSON.stringify(c) === defaultCombo),
        })),
      });
      while (i < B.length && 2 * i + 1 <= seg.end) i++;
      si++;
    } else if (i < B.length) {
      body.push(B[i++]);
    } else si++;
  }
  flush();
  const bodies = layers.filter((l) => l.label === 'Body');
  if (bodies.length > 1) bodies.forEach((l, k) => (l.label = `Body ${k + 1}${k === 0 ? ' (back)' : k === bodies.length - 1 ? ' (front)' : ''}`));
  return { layers, transform: isIdentity(base.transform) ? '' : base.transform, warnings };
};

// ---------- writing the file ----------

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const toSvg = (entry: CharacterEntry) => {
  const { layers, transform, warnings } = buildLayers(entry);
  const t = transform ? ` transform="${esc(transform)}"` : '';
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<!-- ${entry.name} (${entry.series}). Exported from the code drawing by "npm run characters".`,
    '     Edit freely in Inkscape. Layers with sub-layers are expressions/poses: show one sub-layer at a time to edit it',
    '     (the video picks the right one). Keep the sub-layer names; you can add, move or redraw anything else. -->',
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" width="600" height="700" viewBox="0 0 600 700" data-character="${entry.id}">`,
    `  <title>${esc(entry.name)}</title>`,
  ];
  for (const layer of layers) {
    const id = `layer-${slug(layer.label)}`;
    if (layer.elements) {
      lines.push(`  <g inkscape:groupmode="layer" inkscape:label="${esc(layer.label)}" id="${id}"${t}>`);
      layer.elements.forEach((el) => lines.push(`    ${el}`));
    } else {
      lines.push(`  <g inkscape:groupmode="layer" inkscape:label="${esc(layer.label)}" id="${id}" data-group="${esc(layer.group!)}"${t}>`);
      for (const sub of layer.subs!) {
        const hidden = sub.visible ? '' : ' style="display:none"';
        lines.push(`    <g inkscape:groupmode="layer" inkscape:label="${esc(sub.label)}" id="${id}--${slug(sub.label)}" data-combo="${esc(JSON.stringify(sub.combos))}"${hidden}>`);
        sub.elements.forEach((el) => lines.push(`      ${el}`));
        lines.push('    </g>');
      }
    }
    lines.push('  </g>');
  }
  lines.push('</svg>', '');
  return { svg: lines.join('\n'), layers, warnings };
};

// ---------- main ----------

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? (args[i + 1] ?? 'all') : null;
};
const force = flag('--force');
const only = flag('--only');

fs.mkdirSync(OUT, { recursive: true });
const manifest: { note: string; files: Record<string, { name: string; hash: string; layers: string[] }> } = fs.existsSync(MANIFEST)
  ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8'))
  : { note: '', files: {} };
manifest.note = 'Written by "npm run characters". A character SVG whose hash differs from here counts as edited and is used in the videos.';

let written = 0, kept = 0, failed = 0;
for (const entry of CHARACTERS) {
  if (only && only !== 'all' && !only.split(',').includes(entry.id)) continue;
  const file = path.join(OUT, `${entry.id}.svg`);
  const recorded = manifest.files[entry.id]?.hash;
  const edited = fs.existsSync(file) && fnv(fs.readFileSync(file, 'utf8')) !== recorded;
  const forced = force === 'all' || (force ?? '').split(',').includes(entry.id);
  if (edited && !forced) {
    console.log(`  kept    ${entry.id.padEnd(14)} your edits are kept (re-export with: npm run characters -- --force ${entry.id})`);
    kept++;
    continue;
  }
  try {
    const { svg, layers, warnings } = toSvg(entry);
    if (edited) {
      const backup = path.join(OUT, '_backup');
      fs.mkdirSync(backup, { recursive: true });
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      fs.copyFileSync(file, path.join(backup, `${entry.id}-${stamp}.svg`));
      console.log(`  backup  ${entry.id.padEnd(14)} your old edits -> public/characters/_backup/`);
    }
    fs.writeFileSync(file, svg);
    manifest.files[entry.id] = { name: entry.name, hash: fnv(svg), layers: layers.map((l) => (l.subs ? `${l.label}: ${l.subs.map((s) => s.label).join(' / ')}` : l.label)) };
    const switchable = layers.filter((l) => l.subs).map((l) => `${l.label} (${l.subs!.length})`);
    console.log(`  export  ${entry.id.padEnd(14)} ${layers.length} layers${switchable.length ? ': ' + switchable.join(', ') : ''}`);
    warnings.forEach((w) => console.log(`          note: ${w}`));
    written++;
  } catch (e) {
    console.log(`  FAILED  ${entry.id.padEnd(14)} ${(e as Error).message}`);
    failed++;
  }
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\n${written} exported, ${kept} kept (edited), ${failed} failed -> public/characters/`);
if (failed) process.exitCode = 1;

import React, { useEffect, useMemo, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { useViewBox } from '../../widgets/size';
import { CHARACTERS, LAYOUT_PROPS, fnv, slotValue, type CharacterEntry } from './registry';

// Swaps a code-drawn character for your edited SVG in public/characters/<id>.svg.
// The file is only used once it differs from what `npm run characters` exported, so an untouched export
// never hides later improvements to the code drawing.

/** a sub-layer is shown when the props match any of its combos; a combo lists the allowed values per slot */
type Combo = Record<string, string[]>;
type Part = { markup: string } | { group: string; subs: { combos: Combo[]; markup: string }[] };
type Art = { viewBox: string; parts: Part[] };

const INKSCAPE = 'http://www.inkscape.org/namespaces/inkscape';
let manifest: Promise<Record<string, { hash: string }>> | null = null;
const loading = new Map<string, Promise<Art | null>>();
const loaded = new Map<string, Art | null>();

const getManifest = () =>
  (manifest ??= fetch(staticFile('characters/_export.json'), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : { files: {} }))
    .then((j) => j.files ?? {})
    .catch(() => ({})));

/** "eyes=open|tired, blink=1" -> [{ eyes: ['open', 'tired'], blink: ['1'] }] ("any" = always) */
const parseLabel = (label: string): Combo[] => {
  const combo: Combo = {};
  for (const pair of label.split(',')) {
    const [k, v] = pair.split('=').map((s) => s.trim());
    if (k && v !== undefined) combo[k] = v.split('|').map((x) => x.trim());
  }
  return [combo];
};

/** the exporter's exact list: data-combo='[{"eyes":"open","blink":1}, ...]' */
const readCombos = (sub: Element): Combo[] => {
  const raw = sub.getAttribute('data-combo');
  if (raw) {
    try {
      const list = JSON.parse(raw) as Record<string, unknown>[];
      return list.map((c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, [String(v)]])));
    } catch {
      // fall through to the layer name
    }
  }
  return parseLabel(sub.getAttributeNS(INKSCAPE, 'label') ?? '');
};

const showStyle = (el: Element) => {
  const style = (el.getAttribute('style') ?? '').replace(/display\s*:\s*none\s*;?/g, '').trim();
  if (style) el.setAttribute('style', style);
  else el.removeAttribute('style');
};

const prepare = (id: string, text: string): Art | null => {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
  for (const el of Array.from(root.querySelectorAll('metadata, title'))) el.remove();
  for (const el of Array.from(root.children)) if (el.localName === 'namedview') el.remove();

  // Prefix ids so two characters on screen never share a gradient or clip-path id.
  const prefix = `ce-${id}-`;
  const all = Array.from(root.querySelectorAll('*'));
  for (const el of all) if (el.id) el.id = prefix + el.id;
  for (const el of all) {
    for (const attr of Array.from(el.attributes)) {
      const v = attr.value;
      if (v.includes('url(#')) el.setAttribute(attr.name, v.replace(/url\(#/g, `url(#${prefix}`));
      else if ((attr.localName === 'href') && v.startsWith('#')) el.setAttributeNS(attr.namespaceURI, attr.name, `#${prefix}${v.slice(1)}`);
    }
  }

  const ser = new XMLSerializer();
  const parts: Part[] = [];
  for (const el of Array.from(root.children)) {
    const subsEls = Array.from(el.children).filter((c) => c.hasAttribute('data-combo') || /=/.test(c.getAttributeNS(INKSCAPE, 'label') ?? ''));
    const isGroup = el.localName === 'g' && (el.hasAttribute('data-group') || subsEls.length > 1);
    if (!isGroup) {
      parts.push({ markup: ser.serializeToString(el) });
      continue;
    }
    // A switchable layer: keep the layer's own transform/style, choose one sub-layer per frame.
    const subs = subsEls.map((sub) => {
      const combos = readCombos(sub);
      showStyle(sub);
      return { combos, markup: ser.serializeToString(sub) };
    });
    // everything in the layer that is not a sub-layer stays visible
    const shell = el.cloneNode(true) as Element;
    for (const c of Array.from(shell.children)) if (c.hasAttribute('data-combo') || /=/.test(c.getAttributeNS(INKSCAPE, 'label') ?? '')) c.remove();
    shell.setAttribute('data-slot-holder', '1');
    const [open, close] = ser.serializeToString(shell).split(/(?=<\/g>$)/);
    const holder = open.replace(/\/>$/, '>');
    const end = close ?? '</g>';
    parts.push({ group: el.getAttribute('data-group') ?? el.getAttributeNS(INKSCAPE, 'label') ?? '', subs: subs.map((s) => ({ combos: s.combos, markup: holder + s.markup + end })) });
  }
  return { viewBox: root.getAttribute('viewBox') ?? '0 0 600 700', parts };
};

const load = (id: string): Promise<Art | null> => {
  if (!loading.has(id)) {
    loading.set(
      id,
      getManifest()
        .then(async (files) => {
          const exported = files[id];
          if (!exported) return null;
          const res = await fetch(staticFile(`characters/${id}.svg`), { cache: 'no-store' });
          if (!res.ok) return null;
          const text = await res.text();
          return fnv(text) === exported.hash ? null : prepare(id, text);
        })
        .catch(() => null)
        .then((art) => {
          loaded.set(id, art);
          return art;
        }),
    );
  }
  return loading.get(id)!;
};

// All characters load together once per browser tab, so switching looks (Luffy -> Gear Fifth) never waits.
let allLoaded = false;
let loadingAll: Promise<void> | null = null;
const loadAll = () => (loadingAll ??= Promise.all(CHARACTERS.map((e) => load(e.id))).then(() => void (allLoaded = true)));

/** The edited art for a character id: undefined while loading, null when there is none. */
export const useEditedArt = (id: string | undefined): Art | null | undefined => {
  const [, setReady] = useState(allLoaded);
  const [handle] = useState(() => (allLoaded ? null : delayRender('Loading edited character art')));
  useEffect(() => {
    if (handle === null) return;
    let live = true;
    loadAll().then(() => {
      if (live) setReady(true);
      continueRender(handle);
    });
    return () => {
      live = false;
    };
  }, [handle]);
  if (!id) return null;
  return loaded.has(id) ? loaded.get(id) : undefined;
};

const pickEntry = (entries: CharacterEntry[], props: Record<string, unknown>) => entries.find((e) => (e.match ? e.match(props) : true));

/** Whether the edited art can draw these props (otherwise the code drawing is used for this frame). */
const supports = (entry: CharacterEntry, props: Record<string, unknown>) => {
  const known = new Set<string>([...LAYOUT_PROPS[entry.kind], ...(entry.slots ?? []).map((s) => s.prop), ...(entry.ignore ?? []), 'children']);
  for (const [k, v] of Object.entries(props)) {
    if (known.has(k) || v === undefined) continue;
    const want = entry.base && k in entry.base ? entry.base[k] : entry.defaults?.[k];
    if (v !== want) return false;
  }
  return true;
};

const markupFor = (entry: CharacterEntry, art: Art, props: Record<string, unknown>) => {
  const picks: Record<string, string> = {};
  for (const slot of entry.slots ?? []) picks[slot.prop] = String(slotValue(slot, props));
  return art.parts
    .map((part) => {
      if ('markup' in part) return part.markup;
      const sub = part.subs.find((s) => s.combos.some((c) => Object.entries(c).every(([k, vs]) => !(k in picks) || vs.includes(picks[k])))) ?? part.subs[0];
      return sub?.markup ?? '';
    })
    .join('');
};

const place = (x: number, y: number, size: number, flip: boolean) => {
  const s = size / 700;
  return `translate(${x} ${y}) scale(${flip ? -s : s} ${s}) translate(-300 -350)`;
};

const FrameArt: React.FC<{ entry: CharacterEntry; art: Art; props: Record<string, unknown> }> = ({ entry, art, props }) => {
  const viewBox = useViewBox();
  const html = useMemo(() => markupFor(entry, art, props), [entry, art, props]);
  const x = props.x as number;
  const y = props.y as number;
  const size = (props.size as number | undefined) ?? entry.size ?? 700;
  const scale = (props.scale as number | undefined) ?? 1;
  if (scale <= 0.01) return null;
  return (
    <svg viewBox={viewBox} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: (props.opacity as number | undefined) ?? 1 }}>
      <g transform={place(x, y, size * scale, !!props.flip)} dangerouslySetInnerHTML={{ __html: html }} />
    </svg>
  );
};

const StageArt: React.FC<{ entry: CharacterEntry; art: Art; props: Record<string, unknown> }> = ({ entry, art, props }) => {
  const html = useMemo(() => markupFor(entry, art, props), [entry, art, props]);
  return <svg viewBox={art.viewBox} style={{ overflow: 'visible', ...(props.style as React.CSSProperties) }} dangerouslySetInnerHTML={{ __html: html }} />;
};

const wrappers = new Map<React.FC<any>, React.FC<any>>();

/** Wraps a character component so your edited SVG (if any) is drawn instead of the code drawing. */
export function withEdits<P extends object>(Component: React.FC<P>): React.FC<P> {
  if (wrappers.has(Component)) return wrappers.get(Component)!;
  const entries = CHARACTERS.filter((e) => e.component === Component);
  const Wrapped: React.FC<P> = (props) => {
    const p = props as Record<string, unknown>;
    const entry = pickEntry(entries, p);
    const art = useEditedArt(entry?.id);
    if (!entry || !art || !supports(entry, p)) return <Component {...props} />;
    return entry.kind === 'frame' ? <FrameArt entry={entry} art={art} props={p} /> : <StageArt entry={entry} art={art} props={p} />;
  };
  Wrapped.displayName = `Edited(${Component.displayName ?? Component.name})`;
  wrappers.set(Component, Wrapped);
  return Wrapped;
}

/** True when public/characters/<id>.svg has your edits in it. */
export const useIsEdited = (id: string) => !!useEditedArt(id);

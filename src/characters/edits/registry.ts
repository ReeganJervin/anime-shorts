import type React from 'react';
import { Gojo } from '../Gojo';
import { Gon } from '../Gon';
import { Itachi } from '../Itachi';
import { Jiraiya } from '../Jiraiya';
import { Kakashi } from '../Kakashi';
import { MightGuy } from '../MightGuy';
import { Minato } from '../Minato';
import { Naruto } from '../Naruto';
import { RockLee } from '../RockLee';
import { Sakura } from '../Sakura';
import { Sasuke } from '../Sasuke';
import { Yamato } from '../Yamato';
import { AlphonseArmor, Edward } from '../fma';
import { Katakuri, Luffy, Mihawk } from '../one-piece';
import { Aizen, Byakuya, Ichigo, Yamamoto } from '../bleach';
import { Escanor } from '../sds';
import { Asta, WizardKing } from '../black-clover';
import { Whitebeard } from '../whitebeard';

// Every character that can be exported to an editable SVG (npm run characters) and swapped for your edited art.
//
// A "slot" is a prop that changes part of the drawing (mouth, eyes, blink...). The exporter draws every value
// and puts each one in its own Inkscape sub-layer, so you can edit every expression. values[0] is the default.
// Number props (0..1 like blink or fierce) become two states: below / above the halfway point.
//
// While a scene passes a prop that is not a slot and differs from `defaults` (for example Luffy's `stretch`),
// the code drawing is used instead, because your edited art has no drawing for it.

export type SlotValue = string | number | boolean;
export type Slot = {
  prop: string;
  values: SlotValue[];
  /** maps the scene's props to one of `values` (default: the prop itself, or values[0] when it is not given) */
  pick?: (props: Record<string, unknown>) => SlotValue;
};

export type CharacterEntry = {
  /** file name: public/characters/<id>.svg */
  id: string;
  name: string;
  series: string;
  /** 'stage': a 600 x 700 <svg> placed with <Stage>. 'frame': drawn straight onto the frame at (x, y) with a size. */
  kind: 'stage' | 'frame';
  component: React.FC<any>;
  /** frame characters: their default `size` (height in pixels) */
  size?: number;
  /** used when a component has several looks (Luffy / Gear Fifth): the first entry whose match() passes is used */
  match?: (props: Record<string, unknown>) => boolean;
  /** props fixed for this export (e.g. nika: true) */
  base?: Record<string, unknown>;
  slots?: Slot[];
  /** other props, at the value the export was drawn with */
  defaults?: Record<string, unknown>;
  /** props that are allowed to differ without falling back to the code drawing (they are snapped by match()) */
  ignore?: string[];
};

const num = (v: unknown, d: number) => (typeof v === 'number' ? v : d);

/** an enum prop (mouth, eyes...) */
const choice = (prop: string, values: string[]): Slot => ({ prop, values });
/** a boolean prop */
const flag = (prop: string, def: boolean): Slot => ({ prop, values: [def, !def], pick: (p) => (p[prop] === undefined ? def : !!p[prop]) });
/** a 0..1 number prop drawn in two states */
const level = (prop: string, off = 0, on = 1): Slot => ({
  prop,
  values: [off, on],
  pick: (p) => (Math.abs(num(p[prop], off) - on) < Math.abs(num(p[prop], off) - off) ? on : off),
});

export const CHARACTERS: CharacterEntry[] = [
  // ---- Naruto ----
  {
    id: 'naruto', name: 'Naruto Uzumaki', series: 'Naruto', kind: 'stage', component: Naruto,
    slots: [choice('mouth', ['grin', 'smile', 'determined', 'tired', 'curious']), choice('eyes', ['open', 'happy', 'tired', 'dazed', 'sage']), level('blink'), level('fierce'), level('sweat')],
  },
  {
    id: 'sasuke', name: 'Sasuke Uchiha', series: 'Naruto', kind: 'stage', component: Sasuke,
    slots: [choice('mouth', ['neutral', 'smirk', 'determined', 'blow']), choice('eyes', ['normal', 'sharingan', 'closed']), level('blink'), level('fierce')],
    defaults: { tomoe: 3 },
  },
  {
    id: 'sakura', name: 'Sakura Haruno', series: 'Naruto', kind: 'stage', component: Sakura,
    slots: [choice('mouth', ['smile', 'grin', 'determined', 'shout']), choice('eyes', ['open', 'happy', 'fierce'])],
  },
  {
    id: 'kakashi', name: 'Kakashi Hatake', series: 'Naruto', kind: 'stage', component: Kakashi,
    slots: [choice('eye', ['lazy', 'happy', 'serious']), flag('sharingan', false)],
  },
  {
    id: 'minato', name: 'Minato Namikaze', series: 'Naruto', kind: 'stage', component: Minato,
    slots: [choice('mouth', ['smile', 'determined', 'focused']), choice('eyes', ['open', 'happy', 'serious'])],
  },
  {
    id: 'itachi', name: 'Itachi Uchiha', series: 'Naruto', kind: 'stage', component: Itachi,
    slots: [choice('eyes', ['normal', 'sharingan', 'closed']), choice('mouth', ['neutral', 'soft'])],
  },
  { id: 'jiraiya', name: 'Jiraiya', series: 'Naruto', kind: 'stage', component: Jiraiya, slots: [choice('mouth', ['grin', 'serious', 'shout'])] },
  {
    id: 'rock-lee', name: 'Rock Lee', series: 'Naruto', kind: 'stage', component: RockLee,
    slots: [choice('mouth', ['grin', 'shout', 'determined']), level('sparkle'), level('fierce')],
  },
  {
    id: 'might-guy', name: 'Might Guy', series: 'Naruto', kind: 'stage', component: MightGuy,
    slots: [choice('mouth', ['grin', 'shout', 'determined', 'pained']), choice('eyes', ['open', 'blank', 'closed']), level('hairUp'), level('sparkle'), level('fierce')],
  },
  {
    id: 'yamato', name: 'Yamato', series: 'Naruto', kind: 'stage', component: Yamato,
    slots: [choice('mouth', ['neutral', 'smile', 'stern']), choice('eyes', ['normal', 'scary'])],
  },

  // ---- Jujutsu Kaisen / Hunter x Hunter ----
  {
    id: 'gojo', name: 'Satoru Gojo', series: 'Jujutsu Kaisen', kind: 'stage', component: Gojo,
    slots: [level('blindfold', 1, 0), choice('mouth', ['calm', 'smirk', 'strain']), level('glow'), level('blink'), level('sweat')],
    defaults: { seeThrough: 0 },
  },
  {
    id: 'gon', name: 'Gon Freecss', series: 'Hunter x Hunter', kind: 'stage', component: Gon,
    slots: [choice('mouth', ['grin', 'smile', 'determined', 'shout']), level('blink'), level('fierce')],
  },

  // ---- One Piece ----
  {
    id: 'luffy', name: 'Monkey D. Luffy', series: 'One Piece', kind: 'frame', component: Luffy, size: 700,
    match: (p) => !p.nika,
    slots: [flag('grin', true)],
    defaults: { stretch: 0, nika: false },
  },
  {
    id: 'luffy-gear5', name: 'Luffy (Gear Fifth)', series: 'One Piece', kind: 'frame', component: Luffy, size: 700,
    match: (p) => !!p.nika,
    base: { nika: true },
    slots: [flag('grin', true)],
    defaults: { stretch: 0 },
  },
  { id: 'mihawk', name: 'Dracule Mihawk', series: 'One Piece', kind: 'frame', component: Mihawk, size: 700, slots: [level('glare')] },
  { id: 'katakuri', name: 'Charlotte Katakuri', series: 'One Piece', kind: 'frame', component: Katakuri, size: 700, slots: [level('sight')] },
  {
    id: 'whitebeard', name: 'Edward Newgate (Whitebeard)', series: 'One Piece', kind: 'frame', component: Whitebeard, size: 780,
    slots: [choice('pose', ['stand', 'punch', 'hold-weapon']), flag('coat', true), flag('bandana', true)],
    defaults: { quakeFist: false },
  },

  // ---- Fullmetal Alchemist ----
  {
    id: 'edward', name: 'Edward Elric', series: 'Fullmetal Alchemist', kind: 'frame', component: Edward, size: 700,
    slots: [choice('mouth', ['determined', 'shout', 'sad', 'grin']), level('fierce', 0.4, 1)],
  },
  { id: 'alphonse', name: 'Alphonse Elric', series: 'Fullmetal Alchemist', kind: 'frame', component: AlphonseArmor, size: 700, slots: [level('glow', 1, 0), level('seal')] },

  // ---- Bleach ----
  { id: 'ichigo', name: 'Ichigo Kurosaki', series: 'Bleach', kind: 'frame', component: Ichigo, size: 700, slots: [flag('shout', false)] },
  { id: 'byakuya', name: 'Byakuya Kuchiki', series: 'Bleach', kind: 'frame', component: Byakuya, size: 700, slots: [level('glare')] },
  { id: 'yamamoto', name: 'Genryūsai Yamamoto', series: 'Bleach', kind: 'frame', component: Yamamoto, size: 700, slots: [flag('open', false)] },
  { id: 'aizen', name: 'Sōsuke Aizen', series: 'Bleach', kind: 'frame', component: Aizen, size: 700, slots: [level('smile', 1, 0)] },

  // ---- Seven Deadly Sins ----
  {
    id: 'escanor', name: 'Escanor (night)', series: 'The Seven Deadly Sins', kind: 'frame', component: Escanor, size: 700,
    match: (p) => num(p.day, 0) < 0.5,
    slots: [flag('sweat', false)],
    ignore: ['day'],
  },
  {
    id: 'escanor-day', name: 'Escanor (day)', series: 'The Seven Deadly Sins', kind: 'frame', component: Escanor, size: 700,
    match: (p) => num(p.day, 0) >= 0.5,
    base: { day: 1 },
    slots: [flag('sweat', false)],
    ignore: ['day'],
  },

  // ---- Black Clover ----
  {
    id: 'asta', name: 'Asta', series: 'Black Clover', kind: 'frame', component: Asta, size: 700,
    match: (p) => !p.antiMagic,
    slots: [flag('sword', false), flag('grit', true)],
    defaults: { antiMagic: false },
  },
  {
    id: 'asta-black', name: 'Asta (Black Asta)', series: 'Black Clover', kind: 'frame', component: Asta, size: 700,
    match: (p) => !!p.antiMagic,
    base: { antiMagic: true },
    slots: [flag('sword', false), flag('grit', true)],
  },
  { id: 'wizard-king', name: 'Julius Novachrono', series: 'Black Clover', kind: 'frame', component: WizardKing, size: 680 },
];

/** props that only place the drawing; they never change the art */
export const LAYOUT_PROPS = { stage: ['style'], frame: ['x', 'y', 'size', 'scale', 'flip', 'opacity'] } as const;

export const slotValue = (slot: Slot, props: Record<string, unknown>): SlotValue =>
  slot.pick ? slot.pick(props) : ((props[slot.prop] as SlotValue | undefined) ?? slot.values[0]);

/** FNV-1a, so the exporter (Node) and the video (browser) agree on whether a file was edited */
export const fnv = (text: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
};

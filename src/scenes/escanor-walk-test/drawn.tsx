import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, getStaticFiles, staticFile } from 'remotion';

// Your hand-drawn layers for the Escanor walk. Put the PNGs in public/art/escanor-walk/.
// Each file replaces one code drawing; a missing file simply keeps the code drawing.
// `box` is where the file lands in the scene's own units, `px` the canvas size to draw at (see the templates).

export type DrawnName = keyof typeof DRAWN;

export const DRAWN = {
  // Escanor, full body, front view, walking toward us (solid black silhouette)
  'escanor-body': { box: { x: -90, y: -260, w: 780, h: 1270 }, px: [1950, 3175] },
  'escanor-cape': { box: { x: -90, y: -260, w: 780, h: 1270 }, px: [1950, 3175] },
  // the giant boot, side view, toe pointing left (solid black silhouette)
  boot: { box: { x: -380, y: -1700, w: 740, h: 1720 }, px: [1480, 3440] },
  // Estarossa from behind, last shot foreground (solid black silhouette)
  'estarossa-back': { box: { x: -60, y: 0, w: 720, h: 1000 }, px: [1440, 2000] },
  // Estarossa's eyes close-up, in colour, neutral lighting (the code adds the strip of sunlight)
  'estarossa-face': { box: { x: 0, y: 520, w: 1080, h: 900 }, px: [2160, 1800] },
  'estarossa-whites': { box: { x: 0, y: 520, w: 1080, h: 900 }, px: [2160, 1800] },
  'estarossa-iris': { box: { x: 0, y: 520, w: 1080, h: 900 }, px: [2160, 1800] },
  'estarossa-iris-shock': { box: { x: 0, y: 520, w: 1080, h: 900 }, px: [2160, 1800] },
  'estarossa-lashes': { box: { x: 0, y: 520, w: 1080, h: 900 }, px: [2160, 1800] },
  'estarossa-brows': { box: { x: 0, y: 520, w: 1080, h: 900 }, px: [2160, 1800] },
  'estarossa-hair': { box: { x: 0, y: 520, w: 1080, h: 900 }, px: [2160, 1800] },
  // or: whole eye-strip pictures (calm, then a hard cut to shock), placed by scripts/escanor-walk-fit.py
  'estarossa-eyes-calm': { box: { x: -90, y: 760, w: 1260, h: 480 }, px: [2520, 960] },
  'estarossa-eyes-shock': { box: { x: -90, y: 760, w: 1260, h: 480 }, px: [2520, 960] },
  'estarossa-bangs': { box: { x: -90, y: 760, w: 1260, h: 480 }, px: [2520, 960] },
} as const;

const PREFIX = 'art/escanor-walk/';

/** the drawn files that exist right now, with their save time (so a re-saved drawing is never stale) */
const present = () => {
  const files = getStaticFiles().map((f) => ({ ...f, name: f.name.split('\\').join('/') }));
  return Object.keys(DRAWN)
    .map((name) => files.find((f) => f.name === `${PREFIX}${name}.png`))
    .filter((f): f is NonNullable<typeof f> => !!f)
    .map((f) => ({ name: f.name.slice(PREFIX.length, -4), url: `${staticFile(f.name)}?v=${f.lastModified}` }));
};

// Decoded once per browser tab (and again whenever a drawing is added or re-saved).
let loadedKey = '';
let loaded = new Map<string, string>();
const loading = new Map<string, Promise<void>>();
const load = (key: string, list: { name: string; url: string }[]) => {
  if (!loading.has(key)) {
    loading.set(
      key,
      Promise.all(
        list.map(async ({ name, url }) => {
          const img = new Image();
          img.src = url;
          try {
            await img.decode();
            return [name, url] as const;
          } catch {
            return null;
          }
        }),
      ).then((pairs) => {
        loaded = new Map(pairs.filter((x): x is readonly [string, string] => !!x));
        loadedKey = key;
      }),
    );
  }
  return loading.get(key)!;
};

/** Which drawn files exist and are ready: name -> url. */
export const useDrawn = (): Map<string, string> => {
  const list = present();
  const key = list.map((f) => f.url).join('|');
  const [, setTick] = useState(0);
  const [initial] = useState(() => (key === loadedKey ? null : delayRender('Loading hand-drawn Escanor art')));
  const first = useRef(initial);
  useEffect(() => {
    const h0 = first.current;
    first.current = null;
    if (key === loadedKey) {
      if (h0 !== null) continueRender(h0);
      return;
    }
    const h = h0 ?? delayRender('Loading hand-drawn Escanor art');
    let live = true;
    load(key, list).then(() => {
      if (live) setTick((n) => n + 1);
      continueRender(h);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return key === loadedKey ? loaded : new Map();
};

/** One drawn layer, placed in its box. */
export const DrawnImage: React.FC<{ name: DrawnName; url: string; style?: React.CSSProperties; transform?: string }> = ({ name, url, style, transform }) => {
  const { x, y, w, h } = DRAWN[name].box;
  return <image href={url} x={x} y={y} width={w} height={h} preserveAspectRatio="none" style={style} transform={transform} />;
};

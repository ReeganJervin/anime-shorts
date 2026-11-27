import React from 'react';
import { AbsoluteFill, Composition, Folder } from 'remotion';
import { INK, PAPER } from '../../widgets/theme';
import { CHARACTERS, type CharacterEntry, type SlotValue } from './registry';
import { useIsEdited, withEdits } from './withEdits';

// "Characters" in Remotion Studio: one sheet with everybody, and one sheet per character with every expression.
// What you see here is what the videos draw: your edited SVG when public/characters/<id>.svg is edited, else the code.

const FONT = 'system-ui, "Segoe UI", sans-serif';

const defaultProps = (entry: CharacterEntry, extra: Record<string, unknown> = {}) => ({
  ...entry.defaults,
  ...entry.base,
  ...Object.fromEntries((entry.slots ?? []).map((s) => [s.prop, s.values[0]])),
  ...extra,
});

/** a character drawn into a box (left, top, w, h) on the canvas */
const Figure: React.FC<{ entry: CharacterEntry; left: number; top: number; w: number; h: number; extra?: Record<string, unknown> }> = ({ entry, left, top, w, h, extra }) => {
  const Comp = withEdits(entry.component) as React.FC<any>;
  const props = defaultProps(entry, extra);
  if (entry.kind === 'frame') {
    // frame characters are `size` tall and centred on (x, y); their art can reach a little past the 600 x 700 box
    return <Comp {...props} x={left + w / 2} y={top + h / 2} size={h * 0.86} />;
  }
  const fit = Math.min(w, (h * 600) / 700) * 0.86;
  return (
    <div style={{ position: 'absolute', left: left + (w - fit) / 2, top: top + (h - (fit * 700) / 600) / 2, width: fit }}>
      <Comp {...props} style={{ width: '100%', display: 'block' }} />
    </div>
  );
};

const EditedBadge: React.FC<{ id: string; left: number; top: number; scale?: number }> = ({ id, left, top, scale = 1 }) => {
  const edited = useIsEdited(id);
  return (
    <div
      style={{
        position: 'absolute', left, top, padding: `${4 * scale}px ${12 * scale}px`, borderRadius: 999, fontFamily: FONT, fontWeight: 800,
        fontSize: 18 * scale, letterSpacing: 1, color: edited ? '#fff' : '#6b6658', background: edited ? '#1f9d55' : '#e2ddd0',
      }}
    >
      {edited ? 'EDITED' : 'CODE'}
    </div>
  );
};

const COLS = 6;
const CELL_W = 400;
const CELL_H = 540;
const HEAD = 170;
const ROWS = Math.ceil(CHARACTERS.length / COLS);
const GALLERY_W = COLS * CELL_W;
const GALLERY_H = HEAD + ROWS * CELL_H;

export const CharacterGallery: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <div style={{ position: 'absolute', left: 40, top: 34, fontFamily: FONT, color: INK }}>
      <div style={{ fontSize: 56, fontWeight: 900 }}>Characters ({CHARACTERS.length})</div>
      <div style={{ fontSize: 26, opacity: 0.7, marginTop: 6 }}>
        Edit public/characters/&lt;file&gt;.svg in Inkscape. Green EDITED = the videos use your drawing. Open a character&apos;s own sheet to see every expression.
      </div>
    </div>
    {CHARACTERS.map((entry, i) => {
      const left = (i % COLS) * CELL_W;
      const top = HEAD + Math.floor(i / COLS) * CELL_H;
      return (
        <React.Fragment key={entry.id}>
          <div style={{ position: 'absolute', left: left + 12, top: top + 8, width: CELL_W - 24, height: CELL_H - 16, background: '#fbfaf6', border: '2px solid #ddd6c6', borderRadius: 18 }} />
          <Figure entry={entry} left={left} top={top + 20} w={CELL_W} h={CELL_H - 110} />
          <div style={{ position: 'absolute', left: left + 30, top: top + CELL_H - 92, width: CELL_W - 60, fontFamily: FONT, color: INK }}>
            <div style={{ fontSize: 26, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{entry.name}</div>
            <div style={{ fontSize: 20, opacity: 0.6 }}>
              {entry.id}.svg · {entry.series}
            </div>
          </div>
          <EditedBadge id={entry.id} left={left + 28} top={top + 24} scale={0.9} />
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);

/** every slot value on its own, the rest at default */
const variantsOf = (entry: CharacterEntry) =>
  (entry.slots ?? []).flatMap((s) => s.values.map((v) => ({ label: `${s.prop} = ${String(v)}`, extra: { [s.prop]: v } as Record<string, SlotValue> })));

const SHEET_W = 1920;
const SHEET_H = 1080;

export const CharacterSheet: React.FC<{ id: string }> = ({ id }) => {
  const entry = CHARACTERS.find((e) => e.id === id)!;
  const variants = variantsOf(entry);
  const cols = variants.length > 12 ? 6 : variants.length > 6 ? 4 : 3;
  const rows = Math.max(1, Math.ceil(variants.length / cols));
  const gx = 760;
  const gw = SHEET_W - gx - 30;
  const cw = gw / cols;
  const ch = Math.min(330, (SHEET_H - 60) / rows);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Figure entry={entry} left={30} top={150} w={680} h={900} />
      <div style={{ position: 'absolute', left: 50, top: 34, fontFamily: FONT, color: INK }}>
        <div style={{ fontSize: 50, fontWeight: 900 }}>{entry.name}</div>
        <div style={{ fontSize: 24, opacity: 0.65 }}>public/characters/{entry.id}.svg · {entry.series}</div>
      </div>
      <EditedBadge id={entry.id} left={50} top={130} />
      {variants.length === 0 && (
        <div style={{ position: 'absolute', left: gx, top: 480, fontFamily: FONT, fontSize: 30, color: INK, opacity: 0.6 }}>No expressions: one drawing.</div>
      )}
      {variants.map((v, i) => {
        const left = gx + (i % cols) * cw;
        const top = 30 + Math.floor(i / cols) * ch;
        return (
          <React.Fragment key={v.label}>
            <div style={{ position: 'absolute', left: left + 6, top: top + 6, width: cw - 12, height: ch - 12, background: '#fbfaf6', border: '2px solid #ddd6c6', borderRadius: 14 }} />
            <Figure entry={entry} left={left} top={top + 4} w={cw} h={ch - 44} extra={v.extra} />
            <div style={{ position: 'absolute', left: left + 6, width: cw - 12, top: top + ch - 44, textAlign: 'center', fontFamily: FONT, fontSize: 18, fontWeight: 700, color: INK }}>{v.label}</div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

export const CharacterCompositions: React.FC = () => (
  <Folder name="Characters">
    <Composition id="characters" component={CharacterGallery} durationInFrames={30} fps={30} width={GALLERY_W} height={GALLERY_H} />
    {CHARACTERS.map((e) => (
      <Composition key={e.id} id={`character-${e.id}`} component={CharacterSheet} defaultProps={{ id: e.id }} durationInFrames={30} fps={30} width={SHEET_W} height={SHEET_H} />
    ))}
  </Folder>
);

import React from 'react';
import { AbsoluteFill, Composition, Folder } from 'remotion';
import { Defs, ESCANOR_EYES, EscanorSilhouette, EstarossaBack, GiantBoot } from './art';
import { DRAWN, type DrawnName } from './drawn';

// Drawing templates for the Escanor walk: open one in Krita as the bottom layer, draw on a new layer above it,
// hide the template, export your layer as PNG. Rendered to art-templates/escanor-walk/ by
// `node scripts/escanor-walk-templates.mjs`.

const RED = '#e0262b';
const FONT = 'system-ui, "Segoe UI", sans-serif';

const Sheet: React.FC<{ name: DrawnName; lines: string[]; children: React.ReactNode }> = ({ name, lines, children }) => {
  const { x, y, w, h } = DRAWN[name].box;
  const fs = w / 42;
  return (
    <AbsoluteFill style={{ background: '#ffffff' }}>
      <svg viewBox={`${x} ${y} ${w} ${h}`} style={{ width: '100%', height: '100%' }}>
        <Defs t={0} haze={0} />
        {children}
        <rect x={x} y={y} width={w} height={h} fill="none" stroke={RED} strokeWidth={w / 300} strokeDasharray={`${w / 60} ${w / 90}`} />
        <g fontFamily={FONT} fill={RED}>
          {lines.map((line, i) => (
            <text key={i} x={x + fs} y={y + fs * (1.6 + i * 1.35)} fontSize={i === 0 ? fs * 1.15 : fs} fontWeight={i === 0 ? 800 : 500}>
              {line}
            </text>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Dot: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g stroke={RED} strokeWidth={r / 3} fill="none">
    <circle cx={x} cy={y} r={r} />
    <path d={`M ${x - r * 2} ${y} L ${x + r * 2} ${y} M ${x} ${y - r * 2} L ${x} ${y + r * 2}`} />
  </g>
);

const EscanorBody: React.FC = () => (
  <Sheet name="escanor-body" lines={['escanor-body.png', 'Escanor, front view, SOLID BLACK silhouette. Everything except the cape.', 'Boots on the red line. Eyes on the red dots. Keep Rhitta inside the page.']}>
    <g opacity={0.16}>
      <EscanorSilhouette t={0} rim="none" fill="#000" code />
    </g>
    <path d="M -90 1000 L 690 1000" stroke={RED} strokeWidth={3} />
    {ESCANOR_EYES.map((e, i) => (
      <Dot key={i} x={e.x} y={e.y} r={5} />
    ))}
  </Sheet>
);

const EscanorCape: React.FC = () => (
  <Sheet name="escanor-cape" lines={['escanor-cape.png', 'ONLY the cape, SOLID BLACK. It sits behind the body: draw the whole cape,', 'even the middle the body hides. The top must reach the red shoulder line.']}>
    <g opacity={0.16}>
      <EscanorSilhouette t={0} rim="none" fill="#000" code />
    </g>
    <path d="M -90 228 L 690 228" stroke={RED} strokeWidth={3} />
    <path d="M -90 1000 L 690 1000" stroke={RED} strokeWidth={1.5} strokeDasharray="10 8" />
  </Sheet>
);

const Boot: React.FC = () => (
  <Sheet name="boot" lines={['boot.png', 'Side view: boot + trouser leg, SOLID BLACK, toe pointing LEFT.', 'Sole on the red line. Run the leg off the TOP edge of the page.']}>
    <g opacity={0.16}>
      <GiantBoot code />
    </g>
    <path d="M -380 0 L 360 0" stroke={RED} strokeWidth={4} />
  </Sheet>
);

const EstarossaBackSheet: React.FC = () => (
  <Sheet name="estarossa-back" lines={['estarossa-back.png', 'Estarossa from BEHIND: back of head + shoulders, SOLID BLACK.', 'Hair blown toward the upper left. Shoulders run off the bottom edge.']}>
    <g opacity={0.16}>
      <EstarossaBack t={0} code />
    </g>
  </Sheet>
);

const EstarossaFace: React.FC = () => (
  <Sheet
    name="estarossa-face"
    lines={[
      'Estarossa eyes: one canvas, 7 layers, each saved as its own PNG',
      'estarossa-face (skin, nose, NO eyes)  ·  estarossa-whites (eye whites only)',
      'estarossa-iris (irises + pupils, normal)  ·  estarossa-iris-shock (tiny pupils)',
      'estarossa-lashes (lash lines, lids)  ·  estarossa-brows  ·  estarossa-hair (bangs)',
      'Colour, neutral light. The code adds the sunlight strip (yellow band) and shadows.',
    ]}
  >
    <rect x={0} y={900} width={1080} height={210} fill="#fff3b0" opacity={0.6} />
    <path d="M 0 1000 L 1080 1000" stroke={RED} strokeWidth={1.5} strokeDasharray="10 8" />
    {[305, 775].map((cx) => (
      <g key={cx}>
        <ellipse cx={cx} cy={1000} rx={168} ry={72} fill="none" stroke={RED} strokeWidth={2} strokeDasharray="8 6" />
        <Dot x={cx} y={1000} r={8} />
      </g>
    ))}
  </Sheet>
);

const TEMPLATES: { id: string; name: DrawnName; component: React.FC }[] = [
  { id: 'escanor-body', name: 'escanor-body', component: EscanorBody },
  { id: 'escanor-cape', name: 'escanor-cape', component: EscanorCape },
  { id: 'boot', name: 'boot', component: Boot },
  { id: 'estarossa-back', name: 'estarossa-back', component: EstarossaBackSheet },
  { id: 'estarossa-face', name: 'estarossa-face', component: EstarossaFace },
];

export const TEMPLATE_IDS = TEMPLATES.map((t) => `ew-template-${t.id}`);

export const EscanorWalkTemplates: React.FC = () => (
  <Folder name="Escanor-walk-templates">
    {TEMPLATES.map((t) => (
      <Composition key={t.id} id={`ew-template-${t.id}`} component={t.component} durationInFrames={1} fps={30} width={DRAWN[t.name].px[0]} height={DRAWN[t.name].px[1]} />
    ))}
  </Folder>
);

import React from 'react';
import { AbsoluteFill, Still, random } from 'remotion';
import { Hand } from '../characters/hxh';
import { SixEyesEye } from '../characters/SixEyesEye';
import { VideoCtx, type VideoConfig } from '../engine/context';
import { makeTimeline } from '../engine/timeline';
import { Paper, Screentone, SpeedLines } from '../widgets/manga';
import { INK, LETTER_FONT, MANGA_SPOT, PAPER, SFX_FONT } from '../widgets/theme';

// Channel branding: profile pictures, YouTube banner + watermark, Instagram intro post + highlight covers.
// Rendered by `npm run brand` into out/brand/. Same manga look as the videos, English lettering, no characters.

export const CHANNEL = { name: 'Hissatsu Anime', handle: '@HissatsuAnime', tagline: 'Every anime power, explained one move at a time' };

// Widgets read the style from the video context; brand art is always manga.
const config: VideoConfig = { title: CHANNEL.name, style: 'manga', handle: CHANNEL.handle, voice: { provider: 'kokoro' }, music: null };
const timeline = makeTimeline({ duration: 1, lines: ['x'], words: [{ text: 'x', line: 0, start: 0, end: 1, key: false }] });
const Brand: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <VideoCtx.Provider value={{ timeline, config, offset: 0, fps: 30, slug: 'brand' }}>{children}</VideoCtx.Provider>
);

/** Holds widgets drawn for the 1080x1920 video canvas, centred on (cx, cy) of this artwork. */
const Canvas: React.FC<{ cx: number; cy: number; scale?: number; children: React.ReactNode }> = ({ cx, cy, scale = 1, children }) => (
  <div style={{ position: 'absolute', left: cx - 540, top: cy - 960, width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: '540px 960px' }}>{children}</div>
);

type Pt = [number, number];
const pts = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');

/** Manga impact burst (spiky star). */
const Burst: React.FC<{ x: number; y: number; r: number; fill?: string; stroke?: string; spikes?: number; seed?: string; strokeWidth?: number }> = ({
  x,
  y,
  r,
  fill = MANGA_SPOT,
  stroke = INK,
  spikes = 16,
  seed = 'b',
  strokeWidth,
}) => {
  const p: Pt[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * (0.72 + random(`${seed}i${i}`) * 0.06) : r * (0.94 + random(`${seed}o${i}`) * 0.06);
    p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <polygon points={pts(p)} fill={fill} stroke={stroke} strokeWidth={strokeWidth ?? r * 0.05} strokeLinejoin="miter" />
    </svg>
  );
};

/** Bangers lettering with a paper outline and hard ink shadow. */
const Letters: React.FC<{ children: React.ReactNode; x: number; y: number; size: number; color?: string; outline?: string; rotate?: number; shadow?: boolean; spacing?: number }> = ({
  children,
  x,
  y,
  size,
  color = INK,
  outline = PAPER,
  rotate = -4,
  shadow = true,
  spacing = 0.03,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
      fontFamily: SFX_FONT,
      fontSize: size,
      lineHeight: 0.9,
      letterSpacing: size * spacing,
      color,
      whiteSpace: 'nowrap',
      WebkitTextStroke: `${size / 9}px ${outline}`,
      paintOrder: 'stroke fill',
      filter: shadow ? `drop-shadow(${size / 16}px ${size / 16}px 0 ${INK})` : undefined,
    }}
  >
    {children}
  </div>
);

/** "HA" monogram on a red impact burst: works as a tiny circle avatar. */
const Monogram: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <>
    <Burst x={x} y={y} r={size * 0.5} seed="mono" />
    <Letters x={x + size * 0.01} y={y + size * 0.04} size={size * 0.56} color={PAPER} outline={INK} rotate={-6} spacing={0.01}>
      HA
    </Letters>
  </>
);

/** Full wordmark: HISSATSU over a slanted red ANIME bar. `size` = height of HISSATSU. */
const Wordmark: React.FC<{ x: number; y: number; size: number; invert?: boolean }> = ({ x, y, size, invert }) => {
  const barW = size * 2.6;
  const barH = size * 0.62;
  return (
    <>
      <Letters x={x} y={y - size * 0.32} size={size} rotate={-4} color={invert ? PAPER : INK} outline={invert ? INK : PAPER}>
        HISSATSU
      </Letters>
      <div
        style={{
          position: 'absolute',
          left: x - barW / 2 + size * 0.25,
          top: y + size * 0.36,
          width: barW,
          height: barH,
          background: invert ? INK : MANGA_SPOT,
          border: `${size * 0.04}px solid ${invert ? PAPER : INK}`,
          transform: 'rotate(-4deg) skewX(-14deg)',
          boxShadow: `${size / 16}px ${size / 16}px 0 ${INK}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{ fontFamily: SFX_FONT, fontSize: barH * 0.82, lineHeight: 1, letterSpacing: barH * 0.22, color: PAPER, transform: 'skewX(14deg)', paddingLeft: barH * 0.22 }}>ANIME</span>
      </div>
    </>
  );
};

/** Katana with a slash arc (power icon). Centred on (x, y). */
const Katana: React.FC<{ x: number; y: number; size: number; rotate?: number }> = ({ x, y, size, rotate = 0 }) => (
  <svg viewBox="0 0 400 400" width={size} height={size} style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', transform: `rotate(${rotate}deg)` }}>
    {/* slash arc */}
    <path d="M 0 280 Q 210 390 400 96 Q 236 318 0 280 Z" fill={PAPER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 40 292 Q 214 340 360 150" fill="none" stroke={INK} strokeWidth={4} />
    {/* blade */}
    <polygon points="139,280 350,42 388,12 370,58 161,300" fill="#ffffff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <line x1={154} y1={286} x2={360} y2={50} stroke="#8a8a8a" strokeWidth={5} />
    {/* guard + handle */}
    <ellipse cx={150} cy={290} rx={46} ry={19} transform="rotate(-48 150 290)" fill={INK} />
    <line x1={140} y1={302} x2={52} y2={390} stroke={INK} strokeWidth={42} strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${116 - i * 19} ${318 + i * 19} l 11 11 m -11 0 l 11 -11`} stroke={PAPER} strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);

/** Panel with an ink border, clipped to `points` (coordinates of the artwork it sits in). */
const Box: React.FC<{ points: Pt[]; children?: React.ReactNode; background?: string; border?: number }> = ({ points, children, background = PAPER, border = 10 }) => (
  <>
    <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${points.map(([a, b]) => `${a}px ${b}px`).join(',')})`, background }}>{children}</div>
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
      <polygon points={pts(points)} fill="none" stroke={INK} strokeWidth={border} />
    </svg>
  </>
);

const Tone: React.FC<{ dot?: number; opacity?: number; id: string }> = ({ dot = 3, opacity = 0.35, id }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}>
    <defs>
      <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="7" cy="7" r={dot} fill={INK} />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
  </svg>
);

// ---------- profile pictures (YouTube 800x800+, Instagram; shown as a circle) ----------

const LogoMonogram: React.FC = () => (
  <Brand>
    <AbsoluteFill style={{ background: PAPER }}>
      <Canvas cx={512} cy={512}>
        <SpeedLines cx={540} cy={960} inner={360} count={80} />
      </Canvas>
      <Monogram x={512} y={512} size={760} />
    </AbsoluteFill>
  </Brand>
);

const LogoWordmark: React.FC = () => (
  <Brand>
    <AbsoluteFill style={{ background: MANGA_SPOT }}>
      <Canvas cx={512} cy={512}>
        <SpeedLines cx={540} cy={960} inner={300} count={80} color="#a51b23" />
      </Canvas>
      <Wordmark x={500} y={500} size={230} invert />
    </AbsoluteFill>
  </Brand>
);

// ---------- YouTube watermark (150x150 shown; rendered at 300 and scaled) ----------

const Watermark: React.FC = () => (
  <Brand>
    <AbsoluteFill>
      <Monogram x={150} y={150} size={290} />
    </AbsoluteFill>
  </Brand>
);

// ---------- YouTube banner (2560x1440; everything important inside the 1546x423 safe area) ----------

const S = { x: 507, y: 508, w: 1546, h: 423 };

const Banner: React.FC = () => (
  <Brand>
    <AbsoluteFill style={{ background: PAPER }}>
      <Paper />
      <Tone id="bt" opacity={0.3} />
      <Canvas cx={1280} cy={720} scale={1.7}>
        <SpeedLines cx={540} cy={960} inner={300} count={120} />
      </Canvas>
      {/* desktop / TV only: sound effects around the safe area */}
      <Letters x={300} y={330} size={150} rotate={-12}>DOOM!</Letters>
      <Letters x={2260} y={1120} size={150} rotate={10}>GOGOGO</Letters>
      <Letters x={2280} y={300} size={110} rotate={8} color={MANGA_SPOT}>SHING!</Letters>
      <Letters x={280} y={1130} size={110} rotate={-6} color={MANGA_SPOT}>BWOOM!</Letters>

      {/* safe area: one manga strip */}
      <div style={{ position: 'absolute', left: S.x - 22, top: S.y - 12, width: S.w + 44, height: S.h + 24, background: INK, boxShadow: `18px 18px 0 ${INK}` }} />
      <Box points={[[S.x - 10, S.y], [S.x + 360, S.y], [S.x + 320, S.y + S.h], [S.x - 10, S.y + S.h]]}>
        <Tone id="lp" dot={3.2} opacity={0.5} />
        <Burst x={S.x + 165} y={S.y + 200} r={170} fill={PAPER} spikes={14} seed="fist" strokeWidth={8} />
        <Hand pose="rock" x={S.x + 165} y={S.y + 210} size={250} rotate={-10} />
        <Letters x={S.x + 170} y={S.y + 365} size={70} rotate={-8} color={MANGA_SPOT}>DOOM!</Letters>
      </Box>
      <Box points={[[S.x + 350, S.y], [S.x + S.w - 350, S.y], [S.x + S.w - 390, S.y + S.h], [S.x + 310, S.y + S.h]]}>
        <Tone id="cp" dot={2.4} opacity={0.18} />
        <Wordmark x={1280} y={S.y + 175} size={165} />
        <div style={{ position: 'absolute', left: 1245 - 410, width: 820, top: S.y + 352, textAlign: 'center', fontFamily: LETTER_FONT, fontWeight: 700, fontSize: 28, letterSpacing: 0.5, color: INK, whiteSpace: 'nowrap' }}>
          EVERY ANIME POWER, EXPLAINED ONE MOVE AT A TIME
        </div>
      </Box>
      <Box points={[[S.x + S.w - 340, S.y], [S.x + S.w + 10, S.y], [S.x + S.w + 10, S.y + S.h], [S.x + S.w - 380, S.y + S.h]]}>
        <Tone id="rp" dot={3.2} opacity={0.5} />
        <Katana x={S.x + S.w - 175} y={S.y + 200} size={330} />
        <Letters x={S.x + S.w - 170} y={S.y + 365} size={70} rotate={6} color={MANGA_SPOT}>SHING!</Letters>
      </Box>
    </AbsoluteFill>
  </Brand>
);

// ---------- Instagram highlight covers (1080x1920; Instagram shows the centre circle) ----------

const Highlight: React.FC<{ label: string; mono?: boolean }> = ({ label, mono }) => (
  <Brand>
    <AbsoluteFill style={{ background: PAPER }}>
      <Screentone dot={0.4} opacity={0.4} />
      <div style={{ position: 'absolute', left: 140, top: 560, width: 800, height: 800, borderRadius: '50%', background: INK, border: `18px solid ${MANGA_SPOT}` }} />
      <div style={{ position: 'absolute', left: 190, top: 610, width: 700, height: 700, borderRadius: '50%', border: `6px solid ${PAPER}` }} />
      {mono ? (
        <Monogram x={540} y={960} size={600} />
      ) : (
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 960,
            transform: 'translate(-50%, -50%) rotate(-4deg)',
            fontFamily: SFX_FONT,
            fontSize: label.length > 4 ? 170 : 250,
            letterSpacing: 6,
            color: PAPER,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      )}
    </AbsoluteFill>
  </Brand>
);

// ---------- Instagram intro post (1080x1350, pin it first) ----------

const IntroPost: React.FC = () => {
  const cols: { x0: number; x1: number; label: string; icon: React.ReactNode }[] = [
    {
      x0: 36,
      x1: 356,
      label: 'HOW IT WORKS',
      icon: (
        <>
          <Burst x={196} y={700} r={130} fill={PAPER} spikes={13} seed="ipf" strokeWidth={6} />
          <Hand pose="rock" x={196} y={712} size={170} rotate={-10} />
        </>
      ),
    },
    { x0: 380, x1: 700, label: 'HIDDEN RULES', icon: <SixEyesEye x={540} y={705} size={280} /> },
    { x0: 724, x1: 1044, label: 'POWER VS POWER', icon: <Katana x={884} y={700} size={270} /> },
  ];
  return (
    <Brand>
      <AbsoluteFill style={{ background: PAPER, overflow: 'hidden' }}>
        <Paper />
        <Box points={[[36, 36], [1044, 36], [1044, 430], [36, 430]]}>
          <Tone id="it" dot={2.6} opacity={0.25} />
          <Letters x={540} y={105} size={64} rotate={-2}>WELCOME TO</Letters>
          <Wordmark x={540} y={250} size={150} />
        </Box>
        {cols.map((c, i) => (
          <Box key={i} points={[[c.x0, 456], [c.x1, 456], [c.x1, 960], [c.x0, 960]]}>
            <Tone id={`ic${i}`} dot={3} opacity={0.45} />
            {c.icon}
            <div style={{ position: 'absolute', left: c.x0, width: c.x1 - c.x0, top: 880, textAlign: 'center', fontFamily: SFX_FONT, fontSize: 44, letterSpacing: 2, color: INK }}>{c.label}</div>
          </Box>
        ))}
        <Box points={[[36, 986], [1044, 986], [1044, 1314], [36, 1314]]}>
          <Monogram x={180} y={1150} size={250} />
          <div style={{ position: 'absolute', left: 330, right: 70, top: 1040, fontFamily: LETTER_FONT, fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: INK }}>
            EVERY ANIME POWER, EXPLAINED ONE MOVE AT A TIME.
            <div style={{ fontFamily: SFX_FONT, fontWeight: 400, fontSize: 60, color: MANGA_SPOT, marginTop: 14, letterSpacing: 2 }}>FOLLOW {CHANNEL.handle.toUpperCase()}</div>
          </div>
        </Box>
      </AbsoluteFill>
    </Brand>
  );
};

export const HIGHLIGHTS = [
  { id: 'about', label: 'HA', mono: true },
  { id: 'new', label: 'NEW' },
  { id: 'naruto', label: 'NARUTO' },
  { id: 'jjk', label: 'JJK' },
  { id: 'hxh', label: 'HXH' },
  { id: 'vs', label: 'VS' },
] as const;

export const BrandStills: React.FC = () => (
  <>
    <Still id="brand-logo" component={LogoMonogram} width={1024} height={1024} />
    <Still id="brand-logo-wordmark" component={LogoWordmark} width={1024} height={1024} />
    <Still id="brand-watermark" component={Watermark} width={300} height={300} />
    <Still id="brand-banner" component={Banner} width={2560} height={1440} />
    <Still id="brand-intro-post" component={IntroPost} width={1080} height={1350} />
    {HIGHLIGHTS.map((h) => (
      <Still key={h.id} id={`brand-highlight-${h.id}`} component={() => <Highlight label={h.label} mono={'mono' in h} />} width={1080} height={1920} />
    ))}
  </>
);

import React from 'react';
import { loadFont as loadCaveat } from '@remotion/google-fonts/Caveat';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { OffthreadVideo, staticFile } from 'remotion';
import { AbsoluteFill, Sfx, defineVideo, easeOutCubic, interpolate, random, useCue, useCurrentFrame, useRamp } from '../../src/kit';
import config from './config.json';
import timing from './timing.json';

// ============================================================================
// ANIME REPAIR SHOP #1: LUFFY'S STRAW HAT
// The 3D shots are rendered in Blender (blender/repair-shop, see README there) and live in
// public/videos/repair-01-straw-hat/3d/. Each scene plays a stretch of a clip, sped up or slowed
// to fill the narration exactly. The repair ticket, colour grade and dust are drawn here.
// ============================================================================

const HAND = `${loadCaveat('normal', { weights: ['600', '700'], subsets: ['latin'] }).fontFamily}, cursive`;
const TYPE = `${loadElite('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, monospace`;
const SIGN = `${loadCinzel('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily}, serif`;
const FPS = 30;
const INKY = '#2b1d12';
const STAMP = '#b3161c';

type ClipName = 'arrival' | 'orbit' | 'stitch' | 'reveal';
const clipSrc = (name: ClipName) => staticFile(`videos/repair-01-straw-hat/3d/${name}.mp4`);

/** plays seconds [from, to] of a 3D clip, stretched over the whole scene */
const Clip: React.FC<{ name: ClipName; from: number; to: number; blur?: number; dim?: number; zoom?: [number, number]; mono?: number }> = ({ name, from, to, blur = 0, dim = 0, zoom = [1, 1], mono = 0 }) => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const secs = Math.max(0.5, cue.duration / FPS);
  const rate = Math.min(3, Math.max(0.3, (to - from) / secs));
  const z = interpolate(frame, [0, cue.duration], zoom, { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <OffthreadVideo
        src={clipSrc(name)}
        startFrom={Math.round(from * FPS)}
        playbackRate={rate}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: `blur(${blur}px) brightness(${1 - dim}) saturate(${1 - mono})` }}
      />
    </AbsoluteFill>
  );
};

/** warm grade, vignette, dust drifting through the lamp light, film grain */
const Finish: React.FC<{ warm?: number; vignette?: number }> = ({ warm = 1, vignette = 0.6 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 38% 42%, rgba(255,170,90,${0.14 * warm}) 0%, rgba(255,140,60,0) 55%)`, mixBlendMode: 'screen' }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(10,4,2,${vignette}) 100%)` }} />
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 34 }, (_, i) => {
          const sx = random(`dx${i}`) * 1080;
          const sy = random(`dy${i}`) * 1920;
          const x = (sx + Math.sin(frame / (60 + i * 3) + i) * 40 + frame * (0.2 + random(`dv${i}`) * 0.3)) % 1080;
          const y = (sy - frame * (0.25 + random(`du${i}`) * 0.4) + 1920) % 1920;
          const r = 1.2 + random(`dr${i}`) * 2.6;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(frame / (20 + i) + i));
          return <circle key={i} cx={x} cy={y} r={r} fill="#ffe2b0" opacity={0.28 * tw} />;
        })}
      </svg>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.12 }}>
        <filter id="rs-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 20} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter="url(#rs-grain)" />
      </svg>
    </>
  );
};

// ---------------------------------------------------------------------------- the repair ticket

const OWNERS = [
  { name: 'Gol D. Roger', note: 'King of the Pirates', word: 'Roger', line: 2 },
  { name: 'Red-Haired Shanks', note: 'his apprentice', word: 'Shanks', line: 3 },
  { name: 'Monkey D. Luffy', note: '', word: 'Luffy', line: 5 },
];

/** handwriting that writes itself on from left to right */
const WriteOn: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dur = 22, children, style }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [at, at + dur], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <div style={{ clipPath: `inset(-20% ${100 - k}% -20% -2%)`, ...style }}>{children}</div>;
};

/** `shown`: how many owners are on the ticket in this scene; the last one is written now */
const Ticket: React.FC<{ shown: number; enter?: boolean; stamp?: boolean }> = ({ shown, enter = false, stamp = false }) => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const rampIn = useRamp(0, 18, 0, 1, easeOutCubic);
  const inK = enter ? rampIn : 1;
  const stampAt = stamp ? cue.word('Luffy', 5) + 14 : 1e9;
  const stampK = interpolate(frame, [stampAt, stampAt + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute', left: 120, top: 690, width: 840, padding: '54px 60px 60px',
        background: 'linear-gradient(170deg, #f3e8cf 0%, #e8d7b2 100%)', borderRadius: 6,
        boxShadow: '0 40px 80px rgba(0,0,0,0.55), inset 0 0 60px rgba(120,80,30,0.25)',
        transform: `translateY(${(1 - inK) * 1400}px) rotate(${-3 + (1 - inK) * 8}deg)`, color: INKY,
      }}
    >
      {/* punched hole and string */}
      <div style={{ position: 'absolute', left: 48, top: 40, width: 30, height: 30, borderRadius: 15, background: '#3a2414', boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.7)' }} />
      <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 46, letterSpacing: 6, textAlign: 'center' }}>ANIME REPAIR SHOP</div>
      <div style={{ fontFamily: TYPE, fontSize: 30, textAlign: 'center', opacity: 0.75, marginTop: 6 }}>REPAIR TICKET  No. 001</div>
      <div style={{ borderTop: `3px dashed ${INKY}`, opacity: 0.4, margin: '30px 0 26px' }} />
      <div style={{ fontFamily: TYPE, fontSize: 34, lineHeight: 1.6 }}>
        ITEM: <span style={{ fontFamily: HAND, fontSize: 56, fontWeight: 700 }}>Straw hat</span>
        <br />
        DAMAGE: <span style={{ fontFamily: HAND, fontSize: 56, fontWeight: 700 }}>torn brim</span>
        <br />
        OWNERS:
      </div>
      {OWNERS.slice(0, shown).map((o, i) => {
        const writing = i === shown - 1;
        const at = writing ? cue.word(o.word, o.line) - 10 : -100;
        return (
          <div key={o.name} style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 8, marginLeft: 20 }}>
            <span style={{ fontFamily: TYPE, fontSize: 34 }}>{i + 1}.</span>
            <WriteOn at={at} dur={26}>
              <div style={{ fontFamily: HAND, fontSize: 70, fontWeight: 700, lineHeight: 1.05, color: i === 2 ? STAMP : '#1d2b4a' }}>{o.name}</div>
              {o.note && <div style={{ fontFamily: HAND, fontSize: 40, opacity: 0.7, marginLeft: 6 }}>{o.note}</div>}
            </WriteOn>
          </div>
        );
      })}
      {stampK > 0 && (
        <div
          style={{
            position: 'absolute', right: 40, bottom: 70, padding: '10px 22px', border: `6px solid ${STAMP}`, borderRadius: 10,
            fontFamily: SIGN, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: STAMP,
            transform: `rotate(-12deg) scale(${1.6 - 0.6 * stampK})`, opacity: 0.85 * stampK, mixBlendMode: 'multiply',
          }}
        >
          CURRENT OWNER
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------- scenes

/** Line 0: the lamp flicks on, the torn hat drops onto the bench */
const Arrival: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const rate = 3.93 / Math.max(0.5, cue.duration / FPS);
  const lampAt = Math.round((10 / 24) / rate * FPS);
  const landAt = Math.round((31 / 24) / rate * FPS);
  const sign = interpolate(frame, [lampAt + 6, lampAt + 26, cue.duration - 18, cue.duration], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Clip name="arrival" from={0} to={3.93} />
      {/* the lamp: dark before the click, a flicker, then warm light */}
      <AbsoluteFill style={{ background: '#050302', opacity: interpolate(frame, [0, lampAt, lampAt + 1, lampAt + 3, lampAt + 4, lampAt + 7], [0.72, 0.72, 0.05, 0.45, 0.1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }} />
      <Finish warm={interpolate(frame, [lampAt, lampAt + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      <div style={{ position: 'absolute', top: 500, width: '100%', textAlign: 'center', opacity: sign }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 64, letterSpacing: 12, color: '#f3dfb8', textShadow: '0 0 30px rgba(255,170,80,0.6), 0 4px 12px rgba(0,0,0,0.8)' }}>ANIME REPAIR SHOP</div>
        <div style={{ fontFamily: TYPE, fontSize: 32, letterSpacing: 6, color: '#e7c995', marginTop: 10, opacity: 0.85 }}>CUSTOMER No. 001</div>
      </div>
      <Sfx at={1} src="repair-shop/bell" volume={0.5} />
      <Sfx at={lampAt} src="repair-shop/click" volume={0.7} />
      <Sfx at={landAt} src="repair-shop/thump" volume={0.85} />
    </>
  );
};

/** Line 1: the camera circles the hat, toward the tear */
const Inspect: React.FC = () => (
  <>
    <Clip name="orbit" from={0} to={2.6} />
    <Finish />
  </>
);

const TicketScene: React.FC<{ shown: number; from: number; to: number; enter?: boolean; stamp?: boolean; clip?: ClipName }> = ({ shown, from, to, enter, stamp, clip = 'orbit' }) => {
  const cue = useCue();
  const writeAt = cue.word(OWNERS[shown - 1].word, OWNERS[shown - 1].line) - 10;
  return (
    <>
      <Clip name={clip} from={from} to={to} blur={10} dim={0.35} />
      <Finish vignette={0.75} />
      <Ticket shown={shown} enter={enter} stamp={stamp} />
      <Sfx at={writeAt} src="repair-shop/thread" volume={0.35} />
      {stamp && <Sfx at={cue.word('Luffy', 5) + 14} src="repair-shop/thump" volume={0.6} />}
    </>
  );
};

/** Line 4: the memory of Shanks' sacrifice: colder, darker, closer on the tear */
const Memory: React.FC = () => (
  <>
    <Clip name="orbit" from={4.0} to={5.8} mono={0.75} dim={0.25} zoom={[1.0, 1.08]} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,40,70,0.35), rgba(10,15,30,0.45))', mixBlendMode: 'multiply' }} />
    <Finish warm={0.2} vignette={0.85} />
  </>
);

/** Lines 6 and 7: the needle stitches the tear closed */
const Stitching: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const cue = useCue();
  const secs = Math.max(0.5, cue.duration / FPS);
  const rate = (to - from) / secs;
  // a thread-pull sound for every stitch that lands in this stretch of the clip
  const pulls = Array.from({ length: 7 }, (_, i) => (14 + i * 24 + 3) / 24).filter((t) => t >= from && t < to);
  return (
    <>
      <Clip name="stitch" from={from} to={to} />
      <Finish />
      {pulls.map((t) => (
        <Sfx key={t} at={Math.round(((t - from) / rate) * FPS)} src="repair-shop/thread" volume={0.55} />
      ))}
    </>
  );
};

/** Line 8: the repaired hat under the lamp */
const Reveal: React.FC = () => {
  const glow = useRamp(0, 40, 0, 1, easeOutCubic);
  return (
    <>
      <Clip name="reveal" from={0} to={3.4} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(255,200,120,0.22), rgba(0,0,0,0) 60%)', opacity: glow, mixBlendMode: 'screen' }} />
      <Finish warm={1.3} />
    </>
  );
};

/** Line 9: who's next? */
const NextCustomer: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const at = cue.word('next', 9) - 6;
  const k = interpolate(frame, [at, at + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      <Clip name="reveal" from={3.4} to={5.3} />
      <Finish warm={1.2} />
      <div style={{ position: 'absolute', top: 640, width: '100%', textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 84, letterSpacing: 8, color: '#f6e2b8', textShadow: '0 0 40px rgba(255,170,80,0.7), 0 6px 14px rgba(0,0,0,0.85)' }}>NEXT CUSTOMER?</div>
        <div style={{ fontFamily: HAND, fontSize: 64, color: '#ffd9a0', marginTop: 8, textShadow: '0 4px 10px rgba(0,0,0,0.8)' }}>tell me in the comments</div>
      </div>
      <Sfx at={at} src="repair-shop/bell" volume={0.6} />
    </>
  );
};

export default defineVideo({
  config: config as never,
  timing,
  scenes: [
    { line: 0, component: Arrival },
    { line: 1, component: Inspect },
    { line: 2, component: () => <TicketScene shown={1} from={2.6} to={3.4} enter /> },
    { line: 3, component: () => <TicketScene shown={2} from={3.4} to={4.0} /> },
    { line: 4, component: Memory },
    { line: 5, component: () => <TicketScene shown={3} from={3.0} to={4.0} clip="arrival" stamp /> },
    { line: 6, component: () => <Stitching from={0} to={3.6} /> },
    { line: 7, component: () => <Stitching from={3.6} to={7.8} /> },
    { line: 8, component: Reveal },
    { line: 9, component: NextCustomer },
    { outro: 3, component: () => null },
  ],
});

import React from 'react';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadElite } from '@remotion/google-fonts/SpecialElite';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { Sfx, defineVideo, useCue } from '../../kit';
import type { MusicHit, SceneDef, Timing, VideoConfig } from '../../kit';

const SIGN = `${loadCinzel('normal', { weights: ['600', '800'], subsets: ['latin'] }).fontFamily}, serif`;
const TYPE = `${loadElite('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily}, monospace`;
const FPS = 30;

const GOLD = '#e8c27a';
const JADE = '#7fc08f';
const BLOOD = '#ff4d5e';
const RIM = '#8cd8ff';

export type Price = { amount: number; who: string; word: string; line?: number };
export type FlashbackBlock = { lines: number[]; panel: string; count?: number };
export type EpisodeDon = {
  video: string;
  episode: number;
  characterArt?: string;
  cursed?: boolean;
  itemTitle: string;
  itemSubtitle?: string;
  currency?: string;
  flashback?: FlashbackBlock[];
  shots?: [string, string][];
  prices: Record<string, Price>;
  tagline?: [string, string];
  question?: string;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);
const fmt = (n: number) => n.toLocaleString('en-US');
const PRICE_LINE: Record<string, number> = { ask: 0, lowball: 2, counter: 11, final_offer: 12, last_offer: 13, deal: 15 };

function resolveAnchor(anc: string | undefined, lineStart: (i: number) => number, lineEnd: (i: number) => number, fallback: number): number {
  if (!anc) return fallback;
  const m = anc.trim().match(/^([LA])(\d+)([+-][0-9.]+)?$/);
  if (!m) return fallback;
  const idx = parseInt(m[2], 10);
  const off = Math.round(parseFloat(m[3] || '0') * FPS);
  try {
    return (m[1] === 'L' ? lineStart(idx) : lineEnd(idx)) + off;
  } catch {
    return fallback;
  }
}

const ItemBannerOverlay: React.FC<{ ep: EpisodeDon; word: (w: string, line: number) => number; lineStart: (i: number) => number }> = ({ ep, word, lineStart }) => {
  const f = useCurrentFrame();
  let at = Math.max(60, lineStart(Math.min(4, Math.max(1, ep.episode === 3 ? 3 : 4))));
  if (ep.episode === 3) {
    try { at = word('Kabuto', 3); } catch { /* fallback */ }
  } else if (ep.episode === 2) {
    try { at = word('Wado', 4); } catch { /* fallback */ }
  } else if (ep.episode === 1) {
    try { at = word('Kitetsu', 3); } catch { /* fallback */ }
  }
  const out = at + 72;
  if (f < at || f > out) return null;
  const accent = ep.cursed ? BLOOD : RIM;
  const k = interpolate(f, [at, at + 8, out - 10, out], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sc = 1.15 - 0.15 * easeOut((f - at) / 10);
  const sweep = interpolate(f, [at, at + 24], [-25, 125], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 1310, width: '100%', textAlign: 'center', opacity: k, pointerEvents: 'none' }}>
      <div style={{ display: 'inline-block', position: 'relative', padding: '12px 44px', background: 'rgba(6, 10, 18, 0.84)', border: `2px solid ${accent}88`, borderRadius: 14, transform: `scale(${sc})`, overflow: 'hidden' }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 78, letterSpacing: 10, color: '#ffffff', textShadow: `0 0 24px ${accent}, 0 6px 18px #000` }}>{ep.itemTitle}</div>
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep - 12}%, rgba(255,255,255,0.65) ${sweep}%, transparent ${sweep + 12}%)`, mixBlendMode: 'overlay' }} />
        {ep.itemSubtitle && <div style={{ fontFamily: TYPE, fontSize: 26, letterSpacing: 6, color: '#cfeaff', marginTop: 6 }}>{ep.itemSubtitle}</div>}
      </div>
    </div>
  );
};

const FlashbackTagOverlay: React.FC<{ ep: EpisodeDon; fbStart: number; fbEnd: number }> = ({ ep, fbStart, fbEnd }) => {
  const f = useCurrentFrame();
  if (fbStart < 0 || f < fbStart || f > fbEnd) return null;
  const op = interpolate(f, [fbStart, fbStart + 12, fbEnd - 12, fbEnd], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const label =
    ep.episode === 1
      ? 'LOGUETOWN • CURSED BLADE TEST'
      : ep.episode === 2
        ? 'SHIMOTSUKI DOJO • 2,001 DUELS'
        : 'ENIES LOBBY • SOGEKING';
  const borderCol = ep.cursed ? BLOOD : '#ff8c3a';
  return (
    <div style={{ position: 'absolute', top: 1380, width: '100%', textAlign: 'center', opacity: op, pointerEvents: 'none' }}>
      <div style={{ display: 'inline-block', padding: '10px 34px', background: 'rgba(10, 14, 24, 0.86)', border: `2px solid ${borderCol}`, borderRadius: 999 }}>
        <span style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 32, letterSpacing: 6, color: ep.cursed ? '#ffc2cc' : '#ffd99e', textShadow: `0 0 18px ${borderCol}cc` }}>
          {label}
        </span>
      </div>
    </div>
  );
};

const PriceOverlayDon: React.FC<{ ep: EpisodeDon; word: (w: string, l: number) => number; lockAt: number }> = ({ ep, word, lockAt }) => {
  const f = useCurrentFrame();
  const hits = Object.entries(ep.prices)
    .map(([k, p]) => {
      let at = Infinity;
      const line = p?.line ?? PRICE_LINE[k];
      try {
        if (p && line !== undefined) at = word(p.word, line);
      } catch {
        at = Infinity;
      }
      return { k, p, at };
    })
    .filter((h) => h.at < Infinity)
    .sort((a, b) => a.at - b.at);

  const idx = hits.reduce((acc, h, i) => (f >= h.at ? i : acc), -1);
  if (idx < 0) return null;
  const cur = hits[idx];
  const nextAt = idx + 1 < hits.length ? hits[idx + 1].at : Infinity;
  const sold = cur.k === 'deal';
  const end = Math.min(cur.at + (sold ? 66 : 60), nextAt, lockAt);
  if (f > end) return null;

  const fadeOut = interpolate(f, [end - 8, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const d = f - cur.at;
  const pop = interpolate(d, [0, 4, 12], [1.35, 0.96, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isJack = cur.p.who.startsWith('JACK');
  const accent = sold ? BLOOD : isJack ? JADE : GOLD;

  return (
    <AbsoluteFill style={{ zIndex: 8, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: 1350, width: '100%', display: 'flex', justifyContent: 'center', opacity: fadeOut }}>
        <div
          style={{
            transform: `scale(${pop}) rotate(${d < 6 ? (random(`pdon${ep.episode}_${d}`) - 0.5) * 3 : 0}deg)`,
            padding: '16px 46px 22px',
            textAlign: 'center',
            background: 'linear-gradient(180deg, rgba(18,12,10,0.92), rgba(8,6,5,0.96))',
            border: `3px solid ${accent}`,
            borderRadius: 14,
            boxShadow: `0 0 42px ${accent}66, 0 18px 40px rgba(0,0,0,0.75)`,
          }}
        >
          <div style={{ fontFamily: TYPE, fontSize: 30, letterSpacing: 8, color: accent }}>{cur.p.who}</div>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 82, color: '#f6e7c8', letterSpacing: 2, textShadow: `0 0 24px ${accent}88` }}>
            <span style={{ color: accent, marginRight: 14 }}>{ep.currency ?? '฿'}</span>
            {fmt(cur.p.amount)}
          </div>
        </div>
        {sold && d >= 4 && (
          <div
            style={{
              position: 'absolute',
              top: -115,
              right: 110,
              padding: '6px 28px',
              border: `8px solid ${BLOOD}`,
              borderRadius: 10,
              fontFamily: SIGN,
              fontWeight: 800,
              fontSize: 76,
              letterSpacing: 10,
              color: BLOOD,
              background: 'rgba(240,225,200,0.12)',
              transform: `rotate(-14deg) scale(${2 - Math.min(1, (d - 4) / 6)})`,
              opacity: 0.95 * Math.min(1, (d - 4) / 6),
            }}
          >
            SOLD
          </div>
        )}
      </div>
      <Sequence from={cur.at} durationInFrames={40} layout="none">
        <Sfx at={0} src={sold ? 'repair-shop/thump' : 'repair-shop/click'} volume={sold ? 0.9 : 0.6} />
        {sold && <Sfx at={2} src="boom" volume={0.35} />}
      </Sequence>
    </AbsoluteFill>
  );
};

const MasterDon: React.FC<{ ep: EpisodeDon; total: number; lastLineIdx: number }> = ({ ep, total, lastLineIdx }) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const shotMap = new Map(ep.shots ?? []);

  const fbAll = (ep.flashback ?? []).flatMap((b) => b.lines);
  const fbStart = fbAll.length ? cue.line(Math.min(...fbAll)) : -100;
  const fbEnd = fbAll.length ? cue.lineEnd(Math.max(...fbAll)) + 12 : -100;

  const slamAt = resolveAnchor(shotMap.get('slam'), cue.line, cue.lineEnd, 40);
  const lockAt = resolveAnchor(shotMap.get('caseLock'), cue.line, cue.lineEnd, cue.lineEnd(Math.max(0, lastLineIdx - 2)) + 6);
  const leaveAt = resolveAnchor(shotMap.get('jackLeave'), cue.line, cue.lineEnd, cue.lineEnd(lastLineIdx) + 4);
  const finAt = resolveAnchor(shotMap.get('final'), cue.line, cue.lineEnd, cue.lineEnd(lastLineIdx) + 64);
  const rainEnd = Math.max(1, leaveAt + 50);

  const [tagA, tagB] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  const endFade = f >= finAt ? clamp01((f - finAt) / 22) : 0;

  const flashIn = fbStart >= 0 && f >= fbStart - 6 && f <= fbStart + 10 ? 1 - Math.abs(f - fbStart) / 10 : 0;
  const flashOut = fbEnd >= 0 && f >= fbEnd - 6 && f <= fbEnd + 10 ? 1 - Math.abs(f - fbEnd) / 10 : 0;
  const flash = Math.max(0, flashIn, flashOut);

  return (
    <AbsoluteFill style={{ background: '#08060a' }}>
      <OffthreadVideo
        src={staticFile(`videos/${ep.video}/picture.mp4`)}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,5,10,0.48) 0%, rgba(6,5,10,0.0) 20%, rgba(6,5,10,0.0) 68%, rgba(6,5,10,0.52) 100%)',
          pointerEvents: 'none',
        }}
      />

      {flash > 0.02 && (
        <AbsoluteFill
          style={{
            background: ep.cursed ? '#ff7c8e' : '#ffe094',
            opacity: Math.min(0.85, flash * 0.72),
            pointerEvents: 'none',
          }}
        />
      )}

      <ItemBannerOverlay ep={ep} word={cue.word} lineStart={cue.line} />
      <FlashbackTagOverlay ep={ep} fbStart={fbStart} fbEnd={fbEnd} />
      <PriceOverlayDon ep={ep} word={cue.word} lockAt={lockAt} />

      {endFade > 0.01 && (
        <div style={{ position: 'absolute', top: 1360, width: '100%', textAlign: 'center', opacity: endFade, pointerEvents: 'none' }}>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 58, letterSpacing: 7, color: '#f3dfb8', textShadow: '0 0 30px rgba(255,160,70,0.6), 0 4px 16px #000' }}>{tagA}</div>
          <div style={{ fontFamily: TYPE, fontSize: 32, letterSpacing: 8, color: '#e7c995', marginTop: 12, textShadow: '0 2px 10px #000' }}>{tagB}</div>
        </div>
      )}

      <Sequence from={0} durationInFrames={Math.min(total, rainEnd)} name="rain">
        <Audio src={staticFile('sfx/pawn-anime/rain.wav')} loop volume={(fr) => (fr < 50 ? 0.35 : fr >= leaveAt ? 0.45 : 0.12)} />
      </Sequence>
      <Sequence from={12} durationInFrames={Math.max(1, total - 12)} name="room">
        <Audio src={staticFile('sfx/repair-shop/room.wav')} loop volume={0.3} />
      </Sequence>
      <Sfx at={10} src="repair-shop/bell" volume={0.48} />
      <Sfx at={Math.max(12, slamAt)} src="repair-shop/thump" volume={0.75} />
      {fbStart >= 0 && <Sfx at={fbStart} src="whoosh" volume={0.7} />}
      {fbEnd > fbStart && <Sfx at={Math.round((fbStart + fbEnd) * 0.65)} src="boom" volume={0.55} />}
      <Sfx at={lockAt + 12} src="repair-shop/click" volume={0.75} />
      <Sfx at={leaveAt + 12} src="repair-shop/bell" volume={0.42} />
    </AbsoluteFill>
  );
};

const EndCardDon: React.FC<{ ep: EpisodeDon }> = ({ ep }) => {
  const f = useCurrentFrame();
  const k = clamp01(f / 18);
  const [big, small] = ep.tagline ?? ['EVERY LEGEND', 'HAS A PRICE'];
  return (
    <AbsoluteFill style={{ background: '#08060a', alignItems: 'center', justifyContent: 'center', padding: '0 64px', textAlign: 'center' }}>
      <div style={{ opacity: k, transform: `scale(${0.92 + k * 0.08})` }}>
        <div
          style={{
            width: 300,
            height: 400,
            margin: '0 auto 54px',
            borderRadius: 16,
            background: '#3a2219',
            border: '8px solid #d6ad55',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 60px rgba(214,173,85,0.28)',
          }}
        >
          <div style={{ fontSize: 220, fontWeight: 700, color: '#f0d38a', fontFamily: "'Yu Mincho', 'MS Mincho', serif", lineHeight: 1 }}>質</div>
          <div style={{ fontSize: 34, color: '#f0d38a', letterSpacing: 10, fontFamily: TYPE, marginTop: 14 }}>PAWN</div>
        </div>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 58, letterSpacing: 6, color: '#f3dfb8', textShadow: '0 0 28px rgba(255,160,70,0.55)' }}>
          THE ANIME PAWN SHOP
        </div>
        <div style={{ fontFamily: TYPE, fontSize: 32, letterSpacing: 8, color: '#e7c995', marginTop: 18 }}>
          {big} {small}
        </div>
        <div style={{ fontFamily: SIGN, fontWeight: 600, fontSize: 40, letterSpacing: 4, color: '#ffffff', marginTop: 56, opacity: clamp01((f - 18) / 16) }}>
          {ep.question ?? 'WHICH LEGEND WALKS IN NEXT?'}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PawnCoverDon: React.FC<{ ep: EpisodeDon; cover: string }> = ({ ep, cover }) => {
  const parts = cover.split(/(\*[^*]+\*)/g).filter(Boolean);
  const ask = ep.prices.ask ? `${ep.currency ?? '฿'}${fmt(ep.prices.ask.amount)}` : null;
  const deal = ep.prices.deal ? `${ep.currency ?? '฿'}${fmt(ep.prices.deal.amount)}` : null;
  return (
    <AbsoluteFill style={{ background: '#09070b' }}>
      <Img
        src={staticFile(`videos/${ep.video}/cover_bg.jpg`)}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(6,5,10,0.82) 0%, rgba(6,5,10,0.10) 30%, rgba(6,5,10,0.10) 64%, rgba(6,5,10,0.88) 90%)',
        }}
      />
      <div style={{ position: 'absolute', top: 100, left: 48, right: 48, textAlign: 'center' }}>
        <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 74, lineHeight: 1.05, color: '#fff', textShadow: '0 6px 24px #000' }}>
          {parts.map((p, i) =>
            p.startsWith('*') && p.endsWith('*') ? (
              <span key={i} style={{ color: '#f5c538' }}>
                {p.slice(1, -1)}
              </span>
            ) : (
              <span key={i}>{p}</span>
            ),
          )}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1300, left: 60, right: 60, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '18px 34px', background: 'rgba(11,12,18,0.92)', border: '3px solid #f5c538', borderRadius: 20 }}>
          <div style={{ fontFamily: SIGN, fontWeight: 800, fontSize: 50, color: '#fff', letterSpacing: 4 }}>{ep.itemTitle}</div>
          <div style={{ display: 'flex', gap: 22, justifyContent: 'center', marginTop: 12 }}>
            {ask && <span style={{ fontFamily: SIGN, fontWeight: 700, fontSize: 26, color: JADE }}>ASK: {ask}</span>}
            {deal && <span style={{ fontFamily: SIGN, fontWeight: 700, fontSize: 26, color: '#ffe28a' }}>SOLD: {deal}</span>}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const pawnDonVideo = ({ config, timing, episode }: { config: unknown; timing: Timing; episode: unknown }) => {
  const ep = episode as EpisodeDon;
  const cfg = config as VideoConfig;
  const offset = cfg.voiceDelay ?? 0.4;
  const lastEnd = offset + (timing.words.at(-1)?.end ?? timing.duration);
  const HOLD = 5.6;
  const total = Math.round((lastEnd + HOLD) * FPS);
  const lastLineIdx = Math.max(0, timing.lines.length - 1);

  const musicHits: MusicHit[] = [];
  const fbLines = (ep.flashback ?? []).flatMap((b) => b.lines);
  const hitLine = fbLines.length ? fbLines[fbLines.length - 1] : 8;
  const ws = timing.words.filter((w) => w.line === hitLine);
  const keyW = ws.find((w) => w.key) ?? ws.at(-1);
  if (keyW) musicHits.push({ word: keyW.text.replace(/[^a-zA-Z0-9'-]/g, ''), line: hitLine, boost: 1.5 });

  const Main: React.FC = () => <MasterDon ep={ep} total={total} lastLineIdx={lastLineIdx} />;
  const End: React.FC = () => <EndCardDon ep={ep} />;
  const scenes: SceneDef[] = [
    { line: 0, component: Main, panel: false },
    { outro: 3.4, gap: HOLD, component: End, panel: false },
  ];
  const def = defineVideo({ config: { ...cfg, cta: false }, timing, scenes, musicHits });
  const Component: typeof def.component = (props) => {
    if (props.cover) return <PawnCoverDon ep={ep} cover={props.cover} />;
    return <def.component {...props} />;
  };
  return { ...def, component: Component };
};

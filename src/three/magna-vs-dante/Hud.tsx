import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SFX_FONT } from '../../widgets/theme';
import { CLASH, EV, clamp01, danteHp, danteMana, easeOut, easeOutBack, impactEnv, magnaHp, magnaMana, prog } from './timeline';

const FONT = '"Segoe UI", "Inter", Arial, sans-serif';

const Bar: React.FC<{ value: number; ghost: number; color: string; flip?: boolean; height: number; width: number }> = ({ value, ghost, color, flip, height, width }) => (
  <div style={{ width, height, transform: `skewX(${flip ? 20 : -20}deg)`, background: 'rgba(10,6,14,0.75)', border: '3px solid rgba(255,255,255,0.85)', position: 'relative', overflow: 'hidden', boxShadow: '0 0 18px rgba(0,0,0,0.6)' }}>
    <div style={{ position: 'absolute', top: 0, bottom: 0, [flip ? 'right' : 'left']: 0, width: `${clamp01(ghost) * 100}%`, background: '#ffe9e0', opacity: 0.85 }} />
    <div style={{ position: 'absolute', top: 0, bottom: 0, [flip ? 'right' : 'left']: 0, width: `${clamp01(value) * 100}%`, background: color }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '35%', background: 'rgba(255,255,255,0.25)' }} />
  </div>
);

const Side: React.FC<{ name: string; title: string; hp: number; hpGhost: number; mana: number; color: string; manaColor: string; flip?: boolean; manaLabel: string }> = ({ name, title, hp, hpGhost, mana, color, manaColor, flip, manaLabel }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: flip ? 'flex-end' : 'flex-start', gap: 10 }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexDirection: flip ? 'row-reverse' : 'row' }}>
      <div style={{ fontFamily: SFX_FONT, fontSize: 64, color: '#fff', letterSpacing: 3, WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: `0 0 18px ${color}` }}>{name}</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: 'rgba(255,255,255,0.75)', letterSpacing: 3 }}>{title}</div>
    </div>
    <Bar value={hp} ghost={hpGhost} color={`linear-gradient(${flip ? 270 : 90}deg, ${color}, #ffd36b)`} flip={flip} height={38} width={440} />
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexDirection: flip ? 'row-reverse' : 'row' }}>
      <Bar value={mana} ghost={mana} color={`linear-gradient(${flip ? 270 : 90}deg, ${manaColor}, #ffffff)`} flip={flip} height={16} width={340} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 20, color: manaColor, letterSpacing: 2 }}>{manaLabel}</div>
    </div>
  </div>
);

const Spell: React.FC<{ t: number; at: number; until: number; text: string; sub?: string; color: string; y: number; size?: number }> = ({ t, at, until, text, sub, color, y, size = 104 }) => {
  if (t < at || t > until) return null;
  const pin = easeOutBack(prog(t, at, at + 0.3));
  const out = prog(t, until - 0.25, until);
  const slide = (1 - easeOut(prog(t, at, at + 0.3))) * 260;
  return (
    <div style={{ position: 'absolute', top: y, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - out, transform: `translateX(${slide - out * 200}px)` }}>
      <div style={{ height: 6, width: 760 * pin, background: `linear-gradient(90deg, transparent, ${color}, transparent)`, marginBottom: 10 }} />
      <div style={{ fontFamily: SFX_FONT, fontSize: size, letterSpacing: 5, color: '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: `0 0 30px ${color}, 0 0 60px ${color}`, transform: `scale(${0.7 + 0.3 * pin}) skewX(-8deg)`, textAlign: 'center', lineHeight: 1, whiteSpace: 'pre-line' }}>{text}</div>
      {sub && <div style={{ marginTop: 12, fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 8, color, textShadow: '0 2px 8px #000' }}>{sub}</div>}
      <div style={{ height: 6, width: 760 * pin, background: `linear-gradient(90deg, transparent, ${color}, transparent)`, marginTop: 12 }} />
    </div>
  );
};

export const Hud: React.FC<{ t: number }> = ({ t }) => {
  const show = prog(t, 2.6, 3.0) * (1 - prog(t, EV.landed + 0.6, EV.landed + 1.0));
  const lag = (f: (x: number) => number) => Math.max(f(t), f(t - 0.45));
  const combo = CLASH.filter((c) => c.by === 'm' && c.t <= t).length;
  const lastHit = [...CLASH].reverse().find((c) => c.by === 'm' && c.t <= t);
  const comboOn = t > 15 && t < EV.windup + 0.2 && combo > 0;
  const e = impactEnv(t);
  const flash = Math.max(
    t >= EV.impact ? 0.65 * Math.exp(-(t - EV.impact) * 8) : 0,
    t >= EV.equalize ? 0.5 * Math.exp(-(t - EV.equalize) * 7) : 0,
    ...CLASH.map((c) => (t >= c.t ? 0.22 * Math.exp(-(t - c.t) * 18) : 0)),
  );
  const intro = prog(t, 0.4, 0.75);
  const introOut = prog(t, 2.5, 2.85);
  const end = prog(t, 21.9, 22.3);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* game HUD */}
      <div style={{ position: 'absolute', top: 150, left: 50, right: 50, display: 'flex', justifyContent: 'space-between', opacity: show, transform: `translateY(${(1 - show) * -60}px) translate(${Math.sin(t * 70) * e * 6}px, ${Math.cos(t * 53) * e * 6}px)` }}>
        <Side name="MAGNA" title="BLACK BULLS" hp={magnaHp(t)} hpGhost={lag(magnaHp)} mana={magnaMana(t)} color="#ff7a1a" manaColor="#ffb347" manaLabel="MANA" />
        <Side name="DANTE" title="DARK TRIAD" hp={danteHp(t)} hpGhost={lag(danteHp)} mana={danteMana(t)} color="#9b4dff" manaColor="#c99bff" manaLabel={t < EV.equalize ? 'MANA ∞' : 'MANA'} flip />
      </div>
      <div style={{ position: 'absolute', top: 168, left: 0, right: 0, textAlign: 'center', fontFamily: SFX_FONT, fontSize: 60, color: '#fff', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', opacity: show }}>VS</div>

      {/* intro title */}
      {t < 3 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: 1 - introOut }}>
          <div style={{ fontFamily: SFX_FONT, fontSize: 200, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 0 40px #ff7a1a, 0 0 90px #ff4a00', transform: `translateX(${(1 - easeOut(intro)) * -900}px) skewX(-10deg)`, marginTop: -260 }}>MAGNA</div>
          <div style={{ fontFamily: SFX_FONT, fontSize: 140, color: '#ffd36b', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', transform: `scale(${easeOutBack(prog(t, 0.75, 1.05))})` }}>VS</div>
          <div style={{ fontFamily: SFX_FONT, fontSize: 200, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textShadow: '0 0 40px #9b4dff, 0 0 90px #6a20ff', transform: `translateX(${(1 - easeOut(intro)) * 900}px) skewX(-10deg)` }}>DANTE</div>
        </AbsoluteFill>
      )}

      <Spell t={t} at={3.3} until={6.2} text="GRAVITY MAGIC" sub="DANTE · LUCIFERO'S POWER" color="#a45bff" y={1180} />
      <Spell t={t} at={EV.breakFree + 0.1} until={8.9} text="EXPLODING FIREBALLS" sub="MAGNA · FLAME MAGIC" color="#ff7a1a" y={1180} size={92} />
      <Spell t={t} at={EV.regenStart + 0.1} until={10.8} text="REGENERATION" sub="DANTE · BODY MAGIC" color="#ff3d6e" y={1180} />
      <Spell t={t} at={11.5} until={14.8} text={'SOUL CHAIN\nDEATHMATCH'} sub="BOTH FIGHTERS' MANA IS NOW EQUAL" color="#ff4a1a" y={1080} size={112} />
      <Spell t={t} at={EV.windup + 0.1} until={EV.impact - 0.02} text="GUTS!!" sub="NO MAGIC. JUST FISTS." color="#ffb020" y={1180} size={150} />

      {comboOn && lastHit && (
        <div style={{ position: 'absolute', top: 470, left: 60, fontFamily: SFX_FONT, color: '#ffd36b', WebkitTextStroke: '4px #000', paintOrder: 'stroke fill', transform: `scale(${1 + 0.3 * Math.exp(-(t - lastHit.t) * 10)}) rotate(-6deg)`, transformOrigin: 'left center' }}>
          <span style={{ fontSize: 110 }}>{combo}</span>
          <span style={{ fontSize: 56, marginLeft: 10 }}>HIT COMBO</span>
        </div>
      )}

      {/* K.O. + ending */}
      {t > EV.impact + 0.05 && t < 22.2 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontFamily: SFX_FONT, fontSize: 300, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 0 50px #ff4a00', transform: `scale(${easeOutBack(prog(t, EV.impact + 0.05, EV.impact + 0.3))}) rotate(-8deg)`, opacity: 1 - prog(t, 21.8, 22.1), marginTop: -300 }}>K.O.</div>
        </AbsoluteFill>
      )}
      {t > 21.9 && (
        <div style={{ position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', opacity: end }}>
          <div style={{ fontFamily: SFX_FONT, fontSize: 140, color: '#fff', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textShadow: '0 0 40px #ff7a1a', transform: `scale(${0.85 + 0.15 * easeOut(end)})` }}>GUTS &gt; GRAVITY</div>
          <div style={{ marginTop: 18, fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 10, color: '#ffd36b' }}>MAGNA WINS</div>
        </div>
      )}

      <AbsoluteFill style={{ background: '#fff4e6', opacity: flash, mixBlendMode: 'screen' }} />
      {/* cinematic fade in */}
      <AbsoluteFill style={{ background: '#000', opacity: 1 - prog(t, 0, 0.5) }} />
    </AbsoluteFill>
  );
};

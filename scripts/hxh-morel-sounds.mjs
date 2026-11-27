// Synthesizes dedicated layered SFX stems for the hxh-morel-test cinematic scene using ffmpeg.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, run } from './lib.mjs';

const outDir = process.env.HXH_SOUND_OUT || path.join(ROOT, 'public', 'sfx', 'hxh-morel');
fs.mkdirSync(outDir, { recursive: true });
const out = (name) => path.join(outDir, name);
const opt = { shell: false };

// 1. Eerie twilight wind ambience (45s)
run(
  'ffmpeg',
  [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i', 'anoisesrc=d=45:c=pink:a=0.35',
    '-f', 'lavfi', '-i', "aevalsrc='0.10*sin(2*PI*42*t)*(0.6+0.4*sin(2*PI*0.08*t))+0.05*sin(2*PI*63*t)*(0.5+0.5*sin(2*PI*0.13*t+1))':s=48000:d=45",
    '-filter_complex',
    "[0]bandpass=f=480:w=520,aeval='val(0)*(0.55+0.45*sin(2*PI*0.11*t+0.5*sin(2*PI*0.04*t)))'[wind];" +
    "[1]lowpass=f=180[drone];" +
    "[wind][drone]amix=inputs=2:normalize=0,afade=t=in:d=1.2,afade=t=out:st=42.2:d=2.8,pan=stereo|c0=c0|c1=c0,loudnorm=I=-24:TP=-2:LRA=9",
    '-ar', '48000', out('wind-ambience.wav'),
  ],
  opt,
);

// 2. Nen Charge escalation (16s: 9.5s -> 25.5s, exponential buildup + crackle)
run(
  'ffmpeg',
  [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i',
    "aevalsrc='(t/16)^1.6 * (0.45*sin(2*PI*(52+38*(t/16)^1.8)*t) + 0.30*sin(2*PI*(104+76*(t/16)^1.8)*t)*(0.7+0.3*sin(2*PI*(4+10*(t/16))*t)) + 0.16*sin(2*PI*(208+140*(t/16)^1.8)*t))':s=48000:d=16",
    '-f', 'lavfi', '-i', 'anoisesrc=d=16:c=white:a=0.25',
    '-filter_complex',
    "[0]lowpass=f=900,aecho=0.7:0.6:90|180:0.25|0.15[hum];" +
    "[1]bandpass=f=2400:w=2200,aeval='val(0)*(t/16)^2.4*(0.5+0.5*sin(2*PI*(8+22*(t/16))*t))'[sizzle];" +
    "[hum][sizzle]amix=inputs=2:normalize=0,afade=t=in:d=1.5,afade=t=out:st=15.3:d=0.7,pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-1.5:LRA=11",
    '-ar', '48000', out('nen-charge.wav'),
  ],
  opt,
);

// 3. Tense heartbeat for Killua realization (5s)
run(
  'ffmpeg',
  [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i',
    "aevalsrc='0.95*sin(2*PI*46*t)*exp(-22*mod(t,0.92))*lt(mod(t,0.92),0.22) + 0.72*sin(2*PI*40*t)*exp(-24*(mod(t,0.92)-0.22))*gt(mod(t,0.92),0.22)*lt(mod(t,0.92),0.55)':s=48000:d=5",
    '-f', 'lavfi', '-i', 'anoisesrc=d=5:c=pink:a=0.06',
    '-filter_complex',
    "[0]lowpass=f=140,volume=1.3[hb];[1]highpass=f=2800,lowpass=f=5000[air];[hb][air]amix=inputs=2:normalize=0,afade=t=in:d=0.2,afade=t=out:st=4.4:d=0.6,pan=stereo|c0=c0|c1=c0,loudnorm=I=-18:TP=-1.5:LRA=9",
    '-ar', '48000', out('heartbeat.wav'),
  ],
  opt,
);

// 4. Supersonic dash (0..0.22s) + physical wrist-grab crack & cinematic sub-bass drop (0.22s..4.0s)
run(
  'ffmpeg',
  [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i', 'anoisesrc=d=0.35:c=pink:a=0.9',
    '-f', 'lavfi', '-i', "aevalsrc='if(gte(t,0.22), 1.0*sin(2*PI*(32+120*exp(-14*(t-0.22)))*(t-0.22))*exp(-3.2*(t-0.22)), 0)':s=48000:d=4",
    '-f', 'lavfi', '-i', 'anoisesrc=d=4:c=white:a=0.9',
    '-filter_complex',
    "[0]bandpass=f=1800:w=1600,afade=t=in:d=0.04,afade=t=out:st=0.18:d=0.16[dash];" +
    "[1]lowpass=f=260,alimiter=limit=0.95[sub];" +
    "[2]bandpass=f=1200:w=1400,aeval='val(0)*if(gte(t,0.22),exp(-28*(t-0.22)),0)'[crack];" +
    "[dash][sub][crack]amix=inputs=3:normalize=0,afade=t=out:st=2.8:d=1.2,pan=stereo|c0=c0|c1=c0,loudnorm=I=-12:TP=-1:LRA=11",
    '-ar', '48000', out('dash-impact.wav'),
  ],
  opt,
);

// 5. Aura dissipation tail (6s)
run(
  'ffmpeg',
  [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i',
    "aevalsrc='(1-t/6)^1.8 * (0.28*sin(2*PI*(160-95*(t/6))*t) + 0.14*sin(2*PI*(320-190*(t/6))*t))':s=48000:d=6",
    '-f', 'lavfi', '-i', 'anoisesrc=d=6:c=pink:a=0.15',
    '-filter_complex',
    "[0]lowpass=f=700[tone];[1]bandpass=f=900:w=800,aeval='val(0)*(1-t/6)^1.5'[air];[tone][air]amix=inputs=2:normalize=0,afade=t=in:d=0.15,afade=t=out:st=4.0:d=2.0,pan=stereo|c0=c0|c1=c0,loudnorm=I=-22:TP=-2:LRA=9",
    '-ar', '48000', out('aura-fade.wav'),
  ],
  opt,
);

// 6. Morel calm pipe exhale (2.2s)
run(
  'ffmpeg',
  [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i', 'anoisesrc=d=2.2:c=pink:a=0.35',
    '-filter_complex',
    "bandpass=f=650:w=500,afade=t=in:d=0.35,afade=t=out:st=1.0:d=1.2,pan=stereo|c0=c0|c1=c0,loudnorm=I=-24:TP=-2:LRA=8",
    '-ar', '48000', out('pipe-exhale.wav'),
  ],
  opt,
);

// 7. Gon fist clench / stance drop (0.9s)
run(
  'ffmpeg',
  [
    '-v', 'error', '-y',
    '-f', 'lavfi', '-i', "aevalsrc='0.75*sin(2*PI*(65-30*t)*t)*exp(-10*t)':s=48000:d=0.9",
    '-f', 'lavfi', '-i', 'anoisesrc=d=0.9:c=pink:a=0.4',
    '-filter_complex',
    "[0]lowpass=f=180[thump];[1]bandpass=f=950:w=700,afade=t=in:d=0.04,afade=t=out:st=0.15:d=0.4[cloth];[thump][cloth]amix=inputs=2:normalize=0,pan=stereo|c0=c0|c1=c0,loudnorm=I=-18:TP=-1.5:LRA=9",
    '-ar', '48000', out('fist-clench.wav'),
  ],
  opt,
);

console.log('✔ Synthesized HxH Morel SFX stems in ' + outDir);

// npm run sounds   →  regenerates the placeholder music and sound effects in public/ with ffmpeg.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, run } from './lib.mjs';

const pub = (p) => path.join(ROOT, 'public', p);
fs.mkdirSync(pub('music/tense'), { recursive: true });
fs.mkdirSync(pub('sfx'), { recursive: true });

const pad =
  "aevalsrc='0.22*sin(2*PI*55*t)*(0.6+0.4*sin(2*PI*0.12*t))+0.16*sin(2*PI*82.41*t)*(0.6+0.4*sin(2*PI*0.09*t+1))+0.10*sin(2*PI*110*t)+0.06*sin(2*PI*164.81*t)*(0.5+0.5*sin(2*PI*0.2*t))+0.035*sin(2*PI*659.25*t)*(0.5+0.5*sin(2*PI*0.33*t))+0.03*sin(2*PI*880*t)*(0.5+0.5*sin(2*PI*0.25*t+2))':s=48000:d=28";
const beat =
  "aevalsrc='0.9*sin(2*PI*48*t)*exp(-14*mod(t,0.8))*lt(mod(t,1.6),0.8)+0.6*sin(2*PI*45*t)*exp(-16*(mod(t,0.8)-0.22))*lt(mod(t,1.6),0.8)*gt(mod(t,0.8),0.22)':s=48000:d=28";
const opt = { shell: false };
run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', pad, '-f', 'lavfi', '-i', beat, '-filter_complex',
  '[0]lowpass=f=1800,aecho=0.8:0.7:600|900:0.25|0.18[pad];[1]lowpass=f=160,volume=0.55[beat];[pad][beat]amix=inputs=2:normalize=0,afade=t=in:d=1.5,alimiter=limit=0.9,pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-1.5:LRA=11',
  '-ar', '48000', pub('music/tense/dark-pad.wav')], opt);
run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='0.9*sin(2*PI*(30+90*exp(-6*t))*t)*exp(-3.5*t)':s=48000:d=1.4", '-af', 'lowpass=f=400,pan=stereo|c0=c0|c1=c0', pub('sfx/boom.wav')], opt);
run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anoisesrc=d=0.6:c=pink:a=0.6', '-af', 'bandpass=f=1400:w=1200,afade=t=in:d=0.25,afade=t=out:st=0.25:d=0.35,pan=stereo|c0=c0|c1=c0', '-ar', '48000', pub('sfx/whoosh.wav')], opt);
console.log('✔ public/music/tense/dark-pad.wav, public/sfx/boom.wav, public/sfx/whoosh.wav');

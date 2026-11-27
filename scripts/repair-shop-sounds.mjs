// Synthesizes the Anime Repair Shop's sounds with ffmpeg (no downloads):
//   node scripts/repair-shop-sounds.mjs   ->  public/sfx/repair-shop/*.wav
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, run } from './lib.mjs';

const outDir = path.join(ROOT, 'public', 'sfx', 'repair-shop');
fs.mkdirSync(outDir, { recursive: true });
const out = (name) => path.join(outDir, name);
const ff = (args) => run('ffmpeg', ['-v', 'error', '-y', ...args.slice(0, -1), '-ar', '48000', '-ac', '2', args[args.length - 1]], { shell: false });

// Room tone: a quiet warm hum with faint rain on the window, 70 s
ff([
  '-f', 'lavfi', '-i', 'anoisesrc=d=70:c=pink:a=0.25',
  '-f', 'lavfi', '-i', 'anoisesrc=d=70:c=white:a=0.08',
  '-filter_complex',
  "[0]lowpass=f=260,volume=0.7[hum];[1]highpass=f=3000,lowpass=f=9000,aeval='val(0)*(0.6+0.4*sin(2*PI*0.07*t))'[rain];[hum][rain]amix=inputs=2:normalize=0,afade=t=in:d=2,afade=t=out:st=67:d=3,loudnorm=I=-34:TP=-6",
  out('room.wav'),
]);

// A slow wall clock: tick... tock, 70 s
ff([
  '-f', 'lavfi', '-i', "aevalsrc='0.8*sin(2*PI*2400*t)*exp(-90*mod(t,1))*lt(mod(t,2),1)+0.6*sin(2*PI*1900*t)*exp(-90*mod(t,1))*gte(mod(t,2),1)':s=48000:d=70",
  '-af', 'highpass=f=900,aecho=0.6:0.4:30:0.3,loudnorm=I=-38:TP=-8',
  out('clock.wav'),
]);

// Lamp switch click
ff([
  '-f', 'lavfi', '-i', "aevalsrc='(0.9*sin(2*PI*3200*t)+0.5*sin(2*PI*1500*t))*exp(-160*t)+0.5*sin(2*PI*900*t)*exp(-120*(t-0.03))*gt(t,0.03)':s=48000:d=0.3",
  '-af', 'loudnorm=I=-18:TP=-2',
  out('click.wav'),
]);

// The hat landing on the wooden bench: a soft, papery thump
ff([
  '-f', 'lavfi', '-i', "aevalsrc='0.9*sin(2*PI*(90+60*exp(-30*t))*t)*exp(-18*t)':s=48000:d=0.6",
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.6:c=pink:a=0.7',
  '-filter_complex', "[1]bandpass=f=1800:w=2500,aeval='val(0)*exp(-25*t)'[rustle];[0][rustle]amix=inputs=2:normalize=0:weights=1 0.6,loudnorm=I=-20:TP=-2",
  out('thump.wav'),
]);

// Thread pulled through straw: a short rising swish
ff([
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.45:c=white:a=0.6',
  '-af', "bandpass=f=4200:w=3000,aeval='val(0)*sin(PI*t/0.45)^2',afade=t=out:st=0.35:d=0.1,loudnorm=I=-26:TP=-4",
  out('thread.wav'),
]);

// Warm pad (D major add9), slow swell, 60 s
ff([
  '-f', 'lavfi', '-i',
  "aevalsrc='(0.30*sin(2*PI*146.83*t)+0.22*sin(2*PI*220*t)+0.16*sin(2*PI*293.66*t)+0.12*sin(2*PI*329.63*t)*(0.6+0.4*sin(2*PI*0.11*t))+0.10*sin(2*PI*369.99*t)*(0.6+0.4*sin(2*PI*0.07*t+1)))*(0.5+0.5*sin(2*PI*0.05*t-1.2))':s=48000:d=60",
  '-af', 'lowpass=f=1400,chorus=0.6:0.9:55:0.4:0.25:2,aecho=0.8:0.7:500|900:0.3|0.2,afade=t=in:d=4,afade=t=out:st=55:d=5,loudnorm=I=-24:TP=-4',
  out('pad.wav'),
]);

// Shop door bell: two bright metallic dings
ff([
  '-f', 'lavfi', '-i',
  "aevalsrc='(0.5*sin(2*PI*1568*t)+0.3*sin(2*PI*2350*t)+0.2*sin(2*PI*3920*t))*exp(-3*t)+(0.5*sin(2*PI*1760*(t-0.18))+0.3*sin(2*PI*2640*(t-0.18)))*exp(-3*(t-0.18))*gt(t,0.18)':s=48000:d=2.5",
  '-af', 'aecho=0.7:0.5:80:0.3,afade=t=out:st=2:d=0.5,loudnorm=I=-20:TP=-3',
  out('bell.wav'),
]);

console.log('✔ public/sfx/repair-shop/: room, clock, click, thump, thread, pad, bell');

// Synthesizes crisp Pawn Shop 2.5D sound effects locally with ffmpeg -> public/sfx/pawn-25d/*.wav
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, run } from './lib.mjs';

const outDir = path.join(ROOT, 'public', 'sfx', 'pawn-25d');
fs.mkdirSync(outDir, { recursive: true });
const out = (name) => path.join(outDir, name);
const ff = (args) =>
  run('ffmpeg', ['-v', 'error', '-y', ...args.slice(0, -1), '-ar', '48000', '-ac', '2', args[args.length - 1]], { shell: false });

// 1. Heavy wooden counter slam + lacquered scabbard rattle
ff([
  '-f', 'lavfi', '-i', "aevalsrc='0.95*sin(2*PI*(85+110*exp(-45*t))*t)*exp(-16*t)':s=48000:d=0.65",
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.65:c=pink:a=0.8',
  '-filter_complex',
  "[1]bandpass=f=900:w=1400,aeval='val(0)*exp(-22*t)'[wood];[0][wood]amix=inputs=2:normalize=0:weights=1 0.7,loudnorm=I=-16:TP=-1.5",
  out('sword-slam.wav'),
]);

// 2. Katana steel draw ("shing"): metallic shimmer + sliding scrape
ff([
  '-f', 'lavfi', '-i',
  "aevalsrc='(0.45*sin(2*PI*2980*t)+0.35*sin(2*PI*4420*t)+0.25*sin(2*PI*6150*t))*exp(-4.5*t)*(1-exp(-45*t))':s=48000:d=1.2",
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.7:c=white:a=0.45',
  '-filter_complex',
  "[1]bandpass=f=4800:w=2200,aeval='val(0)*(1-exp(-20*t))*exp(-6*t)'[scrape];[0][scrape]amix=inputs=2:normalize=0:weights=1 0.55,aecho=0.6:0.4:28:0.25,loudnorm=I=-17:TP=-2",
  out('sword-draw.wav'),
]);

// 3. Katana sheathe click (tsuba locking onto koiguchi)
ff([
  '-f', 'lavfi', '-i',
  "aevalsrc='(0.8*sin(2*PI*1850*t)+0.5*sin(2*PI*3400*t))*exp(-85*t)+0.4*sin(2*PI*720*(t-0.05))*exp(-55*(t-0.05))*gt(t,0.05)':s=48000:d=0.35",
  '-af', 'loudnorm=I=-17:TP=-2',
  out('sword-sheathe.wav'),
]);

// 4. Zoro threat slash: sharp whip + sub hit
ff([
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.45:c=white:a=0.8',
  '-f', 'lavfi', '-i', "aevalsrc='0.9*sin(2*PI*(110*exp(-14*t)+42)*t)*exp(-7*t)':s=48000:d=0.65",
  '-filter_complex',
  "[0]highpass=f=1800,lowpass=f=8500,aeval='val(0)*exp(-14*t)'[cut];[cut][1]amix=inputs=2:normalize=0:weights=0.9 0.85,loudnorm=I=-16:TP=-1.5",
  out('threat-slash.wav'),
]);

// 5. Vintage brass cash register cha-ching
ff([
  '-f', 'lavfi', '-i',
  "aevalsrc='0.7*sin(2*PI*1200*t)*exp(-60*t)+(0.55*sin(2*PI*2637*(t-0.11))+0.35*sin(2*PI*3951*(t-0.11))+0.25*sin(2*PI*5274*(t-0.11)))*exp(-3.2*(t-0.11))*gt(t,0.11)':s=48000:d=1.4",
  '-af', 'aecho=0.6:0.5:45:0.25,loudnorm=I=-17:TP=-2',
  out('cash-register.wav'),
]);

// 6. Glass display case shut + brass lock turn
ff([
  '-f', 'lavfi', '-i',
  "aevalsrc='0.85*sin(2*PI*140*t)*exp(-24*t)+(0.7*sin(2*PI*2900*(t-0.18))+0.4*sin(2*PI*4100*(t-0.18)))*exp(-95*(t-0.18))*gt(t,0.18)':s=48000:d=0.55",
  '-af', 'loudnorm=I=-17:TP=-2',
  out('case-lock.wav'),
]);

// 7. Heavy SOLD ink stamp thud
ff([
  '-f', 'lavfi', '-i', "aevalsrc='0.95*sin(2*PI*(65+140*exp(-60*t))*t)*exp(-20*t)':s=48000:d=0.45",
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.3:c=pink:a=0.7',
  '-filter_complex',
  "[1]bandpass=f=600:w=800,aeval='val(0)*exp(-30*t)'[pad];[0][pad]amix=inputs=2:normalize=0:weights=1 0.6,loudnorm=I=-15:TP=-1.5",
  out('stamp.wav'),
]);

console.log('✔ Synthesized public/sfx/pawn-25d/*.wav');

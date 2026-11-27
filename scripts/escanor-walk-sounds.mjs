// Synthesizes the sound stems for the escanor-walk-test scene with ffmpeg (no downloads, no AI):
//   node scripts/escanor-walk-sounds.mjs   ->  public/sfx/escanor-walk/*.wav
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, run } from './lib.mjs';

const outDir = path.join(ROOT, 'public', 'sfx', 'escanor-walk');
fs.mkdirSync(outDir, { recursive: true });
const out = (name) => path.join(outDir, name);
// the output file comes last; sample rate and channels go just before it (loudnorm would otherwise write 192 kHz)
const ff = (args) => run('ffmpeg', ['-v', 'error', '-y', ...args.slice(0, -1), '-ar', '48000', '-ac', '2', args[args.length - 1]], { shell: false });

// Warm desert wind: band-passed pink noise with slow gusts, 16 s
ff([
  '-f', 'lavfi', '-i', 'anoisesrc=d=16:c=pink:a=0.5',
  '-af', "bandpass=f=420:w=600,aeval='val(0)*(0.5+0.35*sin(2*PI*0.17*t)+0.15*sin(2*PI*0.41*t+1))',afade=t=in:d=1.5,afade=t=out:st=15:d=1,loudnorm=I=-26:TP=-3",
  out('wind.wav'),
]);

// Low drone that swells for 10 s (cut by the scene when the reaction shot starts)
ff([
  '-f', 'lavfi', '-i', "aevalsrc='(0.25+0.75*(t/10)^1.5)*(0.40*sin(2*PI*36.7*t)+0.28*sin(2*PI*55*t)*(0.7+0.3*sin(2*PI*0.3*t))+0.12*sin(2*PI*73.4*t)+0.05*sin(2*PI*110*t)*(0.5+0.5*sin(2*PI*0.21*t)))':s=48000:d=10.5",
  '-af', 'lowpass=f=420,aecho=0.8:0.6:400|700:0.3|0.2,afade=t=in:d=2,afade=t=out:st=10:d=0.5,loudnorm=I=-20:TP=-2',
  out('drone.wav'),
]);

// Giant footstep: pitch-dropping sub thud + gritty crunch + debris, with a big room tail
const step = (file, extra, loud) =>
  ff([
    '-f', 'lavfi', '-i', "aevalsrc='0.95*sin(2*PI*(34+80*exp(-20*t))*t)*exp(-4.2*t)':s=48000:d=2.2",
    '-f', 'lavfi', '-i', 'anoisesrc=d=2.2:c=brown:a=0.9',
    '-f', 'lavfi', '-i', 'anoisesrc=d=2.2:c=white:a=0.35',
    '-filter_complex',
    "[0]lowpass=f=160[sub];" +
      "[1]bandpass=f=260:w=300,aeval='val(0)*exp(-11*t)'[crunch];" +
      "[2]highpass=f=1800,aeval='val(0)*exp(-7*t)*(0.4+0.6*gt(t,0.05))'[debris];" +
      `[sub][crunch][debris]amix=inputs=3:normalize=0:weights=1 0.8 0.25,aecho=0.8:0.5:120|260:0.35|0.2${extra},afade=t=out:st=1.6:d=0.6,loudnorm=I=${loud}:TP=-1`,
    out(file),
  ]);
step('step.wav', '', -12);
step('step-far.wav', ',lowpass=f=300', -24);

// Ground rumble after a step (rocks settling), 2.5 s
ff([
  '-f', 'lavfi', '-i', 'anoisesrc=d=2.5:c=brown:a=0.8',
  '-af', "lowpass=f=120,aeval='val(0)*exp(-1.6*t)*(0.8+0.2*sin(2*PI*9*t))',afade=t=in:d=0.04,loudnorm=I=-20:TP=-2",
  out('rumble.wav'),
]);

// Eye glint "shing": bright metallic ring
ff([
  '-f', 'lavfi', '-i', "aevalsrc='(0.5*sin(2*PI*2637*t)+0.35*sin(2*PI*3951*t)+0.2*sin(2*PI*5274*t))*exp(-3.2*t)*(1-exp(-300*t))':s=48000:d=1.6",
  '-af', 'aecho=0.7:0.5:60|110:0.3|0.2,afade=t=out:st=1.2:d=0.4,loudnorm=I=-22:TP=-3',
  out('shing.wav'),
]);

// Heartbeat: two muffled double-thumps, 1.8 s
ff([
  '-f', 'lavfi', '-i',
  "aevalsrc='0.9*sin(2*PI*52*t)*(exp(-18*t)+0.7*exp(-20*abs(t-0.24))*gt(t,0.2)+exp(-18*abs(t-0.9))*gt(t,0.88)+0.7*exp(-20*abs(t-1.14))*gt(t,1.1))':s=48000:d=1.8",
  '-af', 'lowpass=f=140,loudnorm=I=-16:TP=-1.5',
  out('heartbeat.wav'),
]);

// Riser into the hit: noise sweeping up + rising tone, 1.5 s, cut dead at the end
ff([
  '-f', 'lavfi', '-i', 'anoisesrc=d=1.5:c=pink:a=0.7',
  '-f', 'lavfi', '-i', "aevalsrc='0.35*sin(2*PI*(80*t+260*t*t))*(t/1.5)^2':s=48000:d=1.5",
  '-filter_complex', "[0]highpass=f=900,aeval='val(0)*(t/1.5)^2.5'[n];[n][1]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-2",
  out('riser.wav'),
]);

// The final hit: deep boom + white-noise blast + long tail, 4 s
ff([
  '-f', 'lavfi', '-i', "aevalsrc='1.0*sin(2*PI*(28+110*exp(-9*t))*t)*exp(-1.3*t)':s=48000:d=4",
  '-f', 'lavfi', '-i', 'anoisesrc=d=4:c=white:a=0.6',
  '-filter_complex',
  "[0]lowpass=f=200[b];[1]lowpass=f=5000,aeval='val(0)*exp(-3.5*t)'[n];[b][n]amix=inputs=2:normalize=0:weights=1 0.5,aecho=0.8:0.6:200|450:0.4|0.25,afade=t=out:st=3:d=1,loudnorm=I=-10:TP=-1",
  out('impact.wav'),
]);

console.log('✔ public/sfx/escanor-walk/: wind, drone, step, step-far, rumble, shing, heartbeat, riser, impact');

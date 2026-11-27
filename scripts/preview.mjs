// preview.bat <story.txt>: opens the live preview (Remotion Studio) for that story's video.
// Makes the voice first if the script changed, so what you see matches the story.
import fs from 'node:fs';
import path from 'node:path';
import { castVoice, fail, isComment, parseScript, publicDir, readJson, resolveStory, run, videoDir, voiceKey, writeRegistry } from './lib.mjs';

const { fields, slug } = resolveStory(process.argv[2]);
const dir = videoDir(slug);
const cfgPath = path.join(dir, 'config.json');
const config = readJson(cfgPath);
// dialogue videos: copy the story's cast voices into config.json, so the voice can be made before make-video
if (fields.cast) {
  const cast = {};
  for (const l of fields.cast.split('\n').map((x) => x.trim()).filter((x) => x && !isComment(x))) {
    const m = l.match(/^([A-Za-z][\w .'-]*?)\s*=\s*(.+)$/);
    const r = m ? castVoice(m[2]) : { error: `write it like  Jack = eleven mike, calm` };
    if (r.error) fail(`cast: "${l}": ${r.error}`);
    cast[m[1]] = r.voice;
  }
  if (JSON.stringify(cast) !== JSON.stringify(config.cast)) fs.writeFileSync(cfgPath, JSON.stringify({ ...config, cast }, null, 2) + '\n');
  config.cast = cast;
}
const dialogue = parseScript(fields.script).some((l) => l.speaker);
const timingPath = path.join(dir, 'timing.json');
const fresh = fs.existsSync(path.join(publicDir(slug), 'voice.wav')) && fs.existsSync(timingPath) && readJson(timingPath).voiceKey === voiceKey(fields.script, config.voice, dialogue ? config.cast : null);
if (!fresh) run('node', ['scripts/voice.mjs', slug], { shell: false });
writeRegistry();
console.log(`\nOpening the preview. Pick "${slug}" in the list on the left (or go to http://localhost:3000/${slug}).\nClose this window to stop it.\n`);
run('npx', ['remotion', 'studio']);

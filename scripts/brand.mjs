// npm run brand   →  renders the channel artwork into out/brand/ (design: src/brand/Brand.tsx)
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, run, writeRegistry } from './lib.mjs';

const out = path.join(ROOT, 'out', 'brand');
fs.mkdirSync(path.join(out, 'instagram-highlights'), { recursive: true });
writeRegistry();
const still = (id, file, extra = []) => run('npx', ['remotion', 'still', id, path.join('out', 'brand', file), '--log=error', ...extra]);

still('brand-logo-wordmark', 'profile-picture.png'); // main (chosen): HISSATSU / ANIME wordmark
still('brand-logo', 'profile-picture-monogram.png'); // alternative: HA monogram
still('brand-watermark', 'youtube-watermark.png', ['--scale=0.5']);
still('brand-banner', 'youtube-banner.jpg', ['--image-format=jpeg', '--jpeg-quality=92']);
still('brand-intro-post', 'instagram-intro-post.jpg', ['--image-format=jpeg', '--jpeg-quality=92']);
for (const h of ['about', 'new', 'naruto', 'jjk', 'hxh', 'vs']) {
  still(`brand-highlight-${h}`, path.join('instagram-highlights', `${h}.jpg`), ['--image-format=jpeg', '--jpeg-quality=90']);
}
fs.copyFileSync(path.join(ROOT, 'docs', 'CHANNEL-SETUP.txt'), path.join(out, 'CHANNEL-SETUP.txt'));
console.log('✔ out/brand/  (open CHANNEL-SETUP.txt for the step-by-step setup)');
for (const f of fs.readdirSync(out, { recursive: true })) console.log('   ' + f);

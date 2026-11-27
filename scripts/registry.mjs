// Regenerates src/videos.generated.ts (runs automatically before studio/render).
import { writeRegistry } from './lib.mjs';
const slugs = writeRegistry();
console.log(`videos: ${slugs.length ? slugs.join(', ') : '(none yet — run npm run voice -- <slug>)'}`);

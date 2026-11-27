# Background music

## 1. Find tracks (free and safe for monetized channels)

| Site | License | Credit needed? | Notes |
|---|---|---|---|
| **Pixabay Music** (pixabay.com/music) | Pixabay Content License | No | Best starting point. A few tracks are registered with YouTube Content ID; if one gets claimed, dispute it with the license certificate from the track's download page. |
| **YouTube Audio Library** (YouTube Studio → Audio Library) | YouTube Audio Library terms | Some tracks | Check the "Attribution" column. Credit-required tracks need the given text in the description. |
| **Incompetech** (Kevin MacLeod) | CC BY 4.0 | Yes | Huge catalog. Always credit. |
| **Free Music Archive** (freemusicarchive.org) | varies | varies | Use only CC0 or CC BY. Avoid "NC" (non-commercial) licenses on a monetized channel. |

Avoid official anime soundtracks (like the JJK OST). They're protected by Content ID and the video can get claimed or muted.

### Search terms that fit explainer Shorts
- **action:** "epic battle drums", "anime fight", "taiko", "hybrid trailer"
- **tense:** "dark suspense", "tension build", "thriller pulse"
- **mystery:** "mysterious ambient", "dark piano", "eerie"
- **epic:** "epic orchestral trailer", "heroic"
- **emotional:** "sad piano", "emotional strings"
- **chill:** "lofi", "chill beat"

Tracks with a steady beat and no vocals work best under narration.

## 2. Add a track to the library

```bash
npm run music -- add "C:/Users/you/Downloads/epic-battle.mp3" --mood action --title "Epic Battle" --license "Pixabay" --source "https://pixabay.com/music/..."
```

This converts it to MP3, levels its loudness (-16 LUFS) so every track sits right under the voice, and records it in `public/music/library.json`. If the track needs credit, add `--credit "Music: Title by Artist (CC BY 4.0)"` and it's printed whenever you use that track.

```bash
npm run music                                      # list the library
npm run music -- use gon-jajanken "Epic Battle"    # set a video's track
```

## 3. Mixing (in each video's config.json)

```json
"music": { "track": "music/action/epic-battle.mp3", "volume": 0.5, "duck": 0.4, "start": 0 }
```

- `volume`: music level in the pauses (0 to 1).
- `duck`: how far the music dips while the narrator speaks (0.4 = 40% of `volume`). Lower = clearer voice.
- `start`: seconds to skip at the start of the track (past a slow intro).
- `null`: no music, for adding a trending sound when posting.

### Impact hits (in Video.tsx)

The music cuts to near silence for about 0.3 seconds right before a word, then swells back up loud on it:

```tsx
export default defineVideo({
  config, timing, scenes: [...],
  musicHits: [
    { word: 'Jajanken', line: 4 },
    { word: 'punch', line: 5, boost: 1.6 },   // boost = swell strength (default 1.4)
  ],
});
```

Use 3 to 5 hits per video. Too many and they stop feeling special.

# Anime Shorts

Vertical anime-explainer Shorts (1080×1920, 30fps). Characters are drawn with code, captions follow the voice word by word, and widgets and motion are reusable. Built on [Remotion](https://www.remotion.dev).

Needs: Node 18+, ffmpeg on PATH, Python 3.10+ for the narrator voice.

First time on a computer:

```
npm install
npm run setup-kokoro      # installs the offline narrator voice (~340MB model into .models/)
```

## How a video gets made

1. **Concept**: you name the anime + topic; Claude drafts the script and you confirm it.
2. **Build + test**: Claude adds whatever the video needs (characters, props, scenes) and tests it.
3. **Story file**: Claude writes `stories\<anime>\<video>.txt` with the script, style, voice, music, cover, and the YouTube + Instagram text.
4. **You run:**

```
make-video.bat stories\hunter-x-hunter\gon-jajanken.txt
```

(or drag the story `.txt` onto `make-video.bat`). That makes `out\<video>\`:

| File | Use |
|---|---|
| `<video>.mp4` | the Short for both platforms (1080×1920, -14 LUFS) |
| `youtube	humbnail.jpg` | 9:16 thumbnail with the big title |
| `youtube\captions.srt` | subtitles to upload |
| `youtube\youtube.txt` | title, description, tags to paste |
| `instagram\cover.jpg` | Reel cover |
| `instagram\grid-4x5.jpg` | how it looks on your profile grid |
| `instagram\caption.txt` | caption + hashtags to paste |
| `UPLOAD.txt` | click-by-click upload steps for both |

### Commands

```
check-story.bat <story.txt>              check script, scene words and platform limits (fast, makes nothing)
preview.bat     <story.txt>              live preview in the browser
make-video.bat  <story.txt>              everything
make-video.bat  <story.txt> --no-video   only covers, subtitles and post text (seconds, keeps the video)
```

`make-video` reuses the voice when the script and voice haven't changed. It stops before rendering if a script edit removed a word the scenes react to, or if any post text breaks platform limits. Your channel handle lives in `channel.txt`.

Story format: [stories/README.txt](stories/README.txt). Example: [stories/hunter-x-hunter/gon-jajanken.txt](stories/hunter-x-hunter/gon-jajanken.txt).

### Developer commands

```
npm run new -- <video> <anime-folder> "Anime Name"   # new story + scene folder from the templates
npm run voice -- <video>                              # voice + word timings only
npm run studio                                         # preview all videos
npm run render -- <video>                              # video only → out/<video>.mp4
```

## A video's scene folder

```
videos/<video>/
  Video.tsx     the scenes (built by Claude)
  config.json   settings (style/voice/music are copied in from the story file on each build)
  timing.json   generated: every narration word with its start/end time
```

### Video.tsx
Each scene starts just before its script line is spoken. `useCue()` gives the frame where a word is spoken:

```tsx
const SixEyes: React.FC = () => {
  const cue = useCue();
  const six = cue.word('Six', 1);          // the word "Six" in line 1
  return (
    <>
      <Background />
      <Stage><Gojo blindfold={useRamp(4, 20, 1, 0)} glow={1} /></Stage>
      <Tag delay={six} top={1520}>SIX EYES</Tag>
      <Sfx at={six} src="boom" />
    </>
  );
};

export default defineVideo({ config, timing, scenes: [
  { line: 0, component: Hook },
  { line: 1, component: SixEyes },
  { outro: 2.6, component: Outro },
]});
```

Everything is imported from `src/kit.ts`.

## Channel branding

`npm run brand` renders the Hissatsu Anime artwork into `out/brand/`: profile picture, YouTube banner and watermark, Instagram intro post and highlight covers. It also copies [docs/CHANNEL-SETUP.txt](docs/CHANNEL-SETUP.txt), which has every name, description, bio, keyword, playlist and setting to paste into YouTube and Instagram. The designs live in `src/brand/Brand.tsx`.

## Styles

Set `"style"` in a video's `config.json`:

- `"manga"` (default for new videos): black-and-white paper, screentone, inked panel borders, lettered narration boxes, characters inked in greyscale, and red as the only spot colour.
- `"anime"`: dark glowing backgrounds, floating captions, full colour.

The same scene code works in both, because the widgets switch their look. In manga style each scene gets one full-page panel. Set `panel: false` on a scene that lays out its own panels:

```tsx
const Jajanken: React.FC = () => (
  <>
    <Panel points={panelRect(36, 380, 1008, 560)}>…</Panel>
    <Panel points={[[36, 980], [372, 980], [330, 1780], [36, 1780]]} enter="pop" delay={cue.word('Rock', 4)}>…</Panel>
  </>
);
scenes: [{ line: 4, component: Jajanken, panel: false }]
```

Keep panels between y≈380 and 1780: the narration box sits above, and the Shorts UI covers the very bottom.

## Library

| What | Where | Pieces |
|---|---|---|
| Characters | `src/characters/` | `Gojo` (blindfold, glow, seeThrough, mouth, sweat, blink), `SixEyesEye`, `Gon` (mouth, fierce, blink) |
| HxH props | `src/characters/hxh.tsx` | `Hand` (rock/paper/scissors), `Aura`, `WaterGlass`, `NenChart`, `AuraBlast`, `AuraBlade` |
| Manga | `src/widgets/manga.tsx` | `Panel`, `panelRect`, `Paper`, `Screentone`, `SpeedLines`, `ActionLines`, `SfxText`, `ImpactStar`, `Ink` |
| Cards | `src/widgets/cards.tsx` | `Tag`, `Counter`, `Meter`, `Handle`, `PopSymbol`, `Title` |
| Effects | `src/widgets/effects.tsx` | `Stage` (places a character), `Burst`, `Inflow`, `Threads`, `Flickers`, `Sparkles` |
| Backgrounds | `src/widgets/Background.tsx` | `Background` (tint, dim), `Glow` |
| Motion | `src/widgets/motion.tsx` | `useRamp`, `usePop`, `useShake`, `Flash`, `Sfx` |
| Sounds | `public/sfx/`, `public/music/` | `boom`, `whoosh`, `music/tense/dark-pad.wav` (placeholders; `npm run sounds` rebuilds them) |

To add a character, copy `src/characters/Gojo.tsx`: an SVG in a 600×700 viewBox, with props for anything that changes between shots. Then export it from `src/characters/index.ts`.

## Pronunciation

The narrator reads names and Japanese words from [pronunciations.txt](pronunciations.txt) (`word = respelling`). Captions keep the real spelling. Editing that file automatically re-makes the voice of every video that uses the word on its next build.

## Voice options

Default narrator: **George** (Kokoro, British male), offline and free.

```json
"voice": { "provider": "kokoro", "voice": "bm_george", "speed": 1.0 }
```

- `voice`: other Kokoro voices include `bm_lewis`, `am_michael`, `am_adam`, `am_fenrir`, `am_puck`, `af_heart`, `af_bella`. `b…` voices are British, `a…` are American.
- `speed`: 1.1 = 10% faster.
- `linePause` / `phrasePause`: seconds of pause between caption lines (0.55) and between sentences in one line (0.3).

Other providers:

```json
"voice": { "provider": "windows", "rate": 1 }
"voice": { "provider": "elevenlabs", "voiceId": "<id from ElevenLabs>", "modelId": "eleven_multilingual_v2" }
```

For ElevenLabs, copy `.env.example` to `.env` and set `ELEVENLABS_API_KEY`.

## Music

Tracks live in `public/music/<mood>/`, listed in `public/music/library.json`. Music automatically dips under the narrator, and `musicHits` make it drop out and swell on big moments.

```
npm run music                                         # list tracks
npm run music -- add <file.mp3> --mood action         # add a downloaded track (loudness-levelled)
npm run music -- use <slug> "<track title>"           # set a video's track
```

Where to find free tracks, and all the mixing options: [docs/MUSIC.md](docs/MUSIC.md).

## Notes
- Rendering uses installed Chrome when it's there (`remotion.config.ts`).
- `src/videos.generated.ts` is rebuilt automatically, so don't edit it.
- Generated voice files and `out/` aren't committed. Run `npm run voice -- <slug>` after cloning.

# Anime Skypiea 4K Project — Full Technical & Artistic Blueprint

> **Status:** Confirmed specification & manga-reference analysis — ready for implementation & GPU rendering.  
> **Target Composition ID:** `skypiea-4k`  
> **Video Output:** `out/skypiea-4k.mp4`

---

## 1. Confirmed Project Specifications

| Parameter | Confirmed Value |
|---|---|
| **Resolution & Aspect** | `3840 × 2160` (4K UHD, 16:9 widescreen) |
| **Framerate & Duration** | `60 fps` × `60.0 s` = `3,600 frames` |
| **Visual Style** | Hand-painted **2D Studio Anime** (Toei / Makoto Shinkai twilight background look — **not** 3D CGI/PBR) |
| **Lighting & Mood** | **Golden-Hour Twilight** throughout all 60 seconds |
| **Characters / Creatures** | **None** (pure environment, architecture, clouds, forest, and landmarks) |
| **Text / UI Overlays** | **Zero** (100% clean full-screen anime cinema) |
| **Audio** | Custom synthesized 60s fantasy anime score + frame-synced SFX (`48 kHz` stereo, mastered to `-14 LUFS`) |

---

## 2. Visual Analysis of the Skypiea Manga Reference

From the uploaded colored manga splash (**"WHITE-WHITE SEA — GOD LAND 'SKYPIEA'"**), the canonical silhouette and layered vertical geography give us an exact spatial blueprint:

1. **Foreground — Rolling White-White Sea:**
   - Sculpted billowing cloud waves with **curved dark ink contour lines** along ridge crests and pale cool-blue/lavender shadow troughs.
   - *(In the manga panel, Going Merry and a giant lobster are arriving from below; per the no-characters rule, keep the rolling White-White Sea clean.)*
2. **Base Shoreline — Angel Beach & Palm Jungle:**
   - Dense strip of **dark-green tropical palm trees and coastal foliage** bordering the cloud sea, anchored by a small **golden-roofed beach pavilion**.
3. **Mid-Slope — Angel Island / Sky Town Terraces:**
   - Multi-tiered **billowing white island-cloud shelves** stacked upward like coastal cliffs:
     - **Sky Town Homes:** Clustered white rounded-dome and terracotta/coral-roofed Skypiean houses, arched doorways, balconies, warm lantern-lit windows, and terraced stairways.
     - **Central Conch Cathedral:** A taller **tri-spired cream-white sanctuary** with arched windows, rounded domes, and golden finials.
     - **Soaring Curved Sky-Bridge (Milky Road Arch):** Sweeping arched cloud-stone road looping dramatically over the mid-level clouds to the upper-left of the cathedral.
4. **Flanking Landmarks — Giant Jack & Cloud Waterfall:**
   - **Giant Jack (Braided Twin-Strand Vines):** Colossal twisted olive-green braided beanstalk vines sweeping diagonally upward through the clouds on the right, mirrored by thick root/vine arches framing a **deep shadowed forest cavern mouth** on the left.
   - **Cascading Cloud Waterfall:** Wide torrent of white-cyan cloud water pouring down beside the right Giant Jack strand into billowing mist clouds below.
5. **Upper Cloud Crest — Circular Colonnade Temple & Interior/Summit Landmarks:**
   - **Circular Greco-Skypiean Colonnade Temple:** Perched on the high central cloud crest (ring of tall fluted cream pillars supporting a low conical golden-beige roof).
   - **Connected Beyond/Above the Crest (Acts 2–4):**
     - **Upper Yard Forest:** Ancient vearth jungle, giant moss-draped trees, glowing twilight spores/fireflies.
     - **Golden City of Shandora:** Stepped golden ziggurats, fluted ruin colonnades, flaming stone braziers, wet stone boulevard.
     - **The Poneglyph Sanctuary:** Dark indigo-slate monolith etched with **glowing golden ancient script** pulsing in warm twilight shadow.
     - **Top Golden Belfry & Giant Golden Bell:** Perched at Giant Jack's high summit above the clouds, framed directly against the golden sunset disc.

---

## 3. Why Standard Three.js Looks "3D" vs. Our 2D Anime Rendering Pipeline

Reviewing the existing repo's [src/scenes/world-in-relic/SkypieaWorld.tsx](../src/scenes/world-in-relic/SkypieaWorld.tsx) and [src/scenes/world-in-relic/materials.ts](../src/scenes/world-in-relic/materials.ts) identified the exact causes of a "3D CGI" look:
- `MeshStandardMaterial` + `metalness` + greyscale `bumpMap` creates plastic/clay gradients.
- Near-black sky (`#070b18`) and dark fog (`#1d2c48`) make twilight look murky instead of luminous.
- Raw `boxGeometry` / `coneGeometry` / squashed `sphereGeometry` leaves lack painted silhouettes and ink linework.

### Required 7-Layer 2D Anime Shader Architecture (`Zero MeshStandardMaterial`)

1. **Golden-Hour Twilight Sky Dome (GLSL Shader, Zero Banding):**
   - Multi-stop gradient: **deep sapphire-indigo zenith** (`#1e3b78`) → **twilight lavender-violet** (`#6764a3`) → **warm coral-rose** (`#e07b73`) → **luminous amber-peach horizon** (`#ffc46e`).
   - Procedural painted **anime cirrus brush wisps** + warm **sunset disc** with soft radial halation.
2. **Hue-Shifted Cel Shader (`animeCelMaterial`):**
   - **2–3 softly anti-aliased light bands** (`smoothstep` width `0.035–0.06` for crisp 4K edges without aliasing).
   - **Temperature Shift:** Lit areas warm toward **golden amber/cream**; shadow areas shift toward **cool periwinkle-indigo / twilight violet** (`never` grey or black).
   - **Brushstroke Terminator Breakup:** Procedural FBM noise gently perturbs the light threshold and pigment value so shadow boundaries look hand-painted.
   - **Anime Backlight Rim:** Narrow warm peach-gold Fresnel rim on sun-facing silhouettes.
3. **Flat Anime Gold Shader (`animeGoldMaterial` — Shandora, Golden City, Golden Bell):**
   - Stepped warm ochre/canary-gold cel bands + **crisp diagonal anime specular slash** (clean graphic shine bar, not blurry PBR reflections) + high-value emissive rim for selective Bloom.
4. **Manga-Style Scalloped Cloud & White-White Sea Shaders:**
   - **White-White Sea:** Animated rolling cloud swells with **cream-rose sunlit crests**, **stepped periwinkle troughs**, and subtle **ink-line ridge contours**.
   - **Cloud Cliffs & Cumulonimbus:** Multi-lobed displaced cloud masses with **warm cream/peach tops**, **flat cool lavender-indigo undersides**, and painterly edge noise.
   - **Cloud Waterfalls & Milky Road:** Animated cyan-white cel bands with vertical hand-drawn foam streaks, scalloped waterfall crests, and cel mist puffs.
5. **Painted Foliage Cards + Spherized Canopy Normals:**
   - No sphere/cone trees. Angel Beach palms and Upper Yard jungle canopies use **alpha-painted jagged leaf-tuft textures** on instanced foliage clusters with **canopy-center normals** (sunlit golden-olive tips, emerald midtones, cool teal-indigo shadows).
6. **4K Screen-Space Depth + Normal Colored Ink Pass:**
   - Custom `postprocessing` `Effect` reading scene depth + normals to draw delicate **`~1px` deep violet-slate ink outlines (`#262040`)**, attenuated smoothly with camera distance so foreground architecture/cliffs/clouds have clean anime lineart while distant islands stay painterly.
7. **Anime Film Post-Processing (`3840 × 2160`):**
   - `<EffectComposer multisampling={0}>` *(MSAA must stay `0` so Remotion ANGLE/Chrome does not render black)*.
   - `<SMAA />` + selective warm `<Bloom luminanceThreshold={0.92} mipmapBlur />` (sunset glow, braziers, Poneglyph script, Angel Town windows, Golden Bell ripples) + custom **Ink Edge Pass** + subtle `~1.5%` paper grain + calibrated anime tone curve (preserving saturated twilight pastels).

---

## 4. 1:00 Minute (`60s`, `3,600 Frames`) 4-Act Storyboard

- **Act 1 (`0:00 – 0:15` | Frames `0–900`) — White-White Sea & Manga Establishing Reveal → Angel Island:**
  - Camera glides low over the rolling White-White Sea facing the **exact iconic manga silhouette** (palm-lined Angel Beach + pavilion, terraced Sky Town, Conch Cathedral, curved Milky Road arch, Giant Jack flanking left/right, circular Colonnade Temple crowning the clouds).
  - Smooth push forward over Angel Beach palms into **Angel Island's** curved white-domed homes, lantern-lit balconies, and arched Milky Road canals.
- **Act 2 (`0:15 – 0:30` | Frames `900–1800`) — Curved Sky-Bridge, Cloud Waterfall & Upper Yard Forest:**
  - Sweeping climb alongside the soaring **curved Milky Road sky-bridge** past the **cascading cloud waterfall** and **braided Giant Jack vine**, crossing past the **Circular Colonnade Temple** into the misty twilight **Upper Yard forest** (painted jungle canopies, ancient mossy roots, drifting golden pollen).
- **Act 3 (`0:30 – 0:45` | Frames `1800–2700`) — Golden City of Shandora, Poneglyph & Giant Jack Ascent:**
  - Glide down Shandora's **flaming-brazier stone avenue** flanked by **stepped golden ziggurat temples** and overgrown columns into the **Poneglyph Sanctuary** (close sweeping orbit past the dark indigo stone glowing with golden ancient script).
  - Tilt upward and spiral up alongside the colossal **braided Giant Jack**, piercing through the high twilight cloud deck.
- **Act 4 (`0:45 – 1:00` | Frames `2700–3600`) — Top Golden Belfry, Bell Resonance & 4K Sunset Panorama:**
  - Break above the upper clouds to reveal the **Golden Belfry & Giant Golden Bell** backlit by the glowing twilight sun.
  - The Golden Bell swings and tolls at **`48.0s`** and **`54.0s`**, sending expanding **golden soundwave rings** across the sky and lighting up the clouds, as the camera pulls back into a sweeping **wide 4K golden-hour panorama** of all Skypiea.

---

## 5. Audio & Sound Design (`48 kHz` Stereo, `-14 LUFS`)

Generated cleanly via `scripts/skypiea-sounds.mjs` (Node/Python + FFmpeg):
- **Score (`public/music/ambient/skypiea-twilight-theme.wav`, 62s with tail):**
  - *0–15s:* Warm harp arpeggios, airy twilight pad, subtle wind shimmer.
  - *15–30s:* Soaring anime flute/celesta lead + lush string harmonies.
  - *30–45s:* Deep mystical low strings, woodwinds & resonant Shandora drum pulse at the Poneglyph & Giant Jack climb.
  - *45–60s:* Heroic golden brass/string swell + shimmering chord resolution under the Golden Bell.
- **Frame-Synced SFX (`public/sfx/`):**
  - `skypiea-wind-whoosh.wav` — act transitions (`0s`, `15s`, `30s`, `45s`).
  - `skypiea-waterfall-bed.wav` — soft rushing cloud-water ambience peaking during Act 2 (`12–28s`).
  - `skypiea-poneglyph-hum.wav` — crystalline ancient harmonic chime (`33–40s`).
  - `skypiea-golden-bell.wav` — deep, warm, multi-partial bronze/gold bell toll (`48.0s` and `54.0s`) synced to visual bell swing & shockwave rings.

---

## 6. Codebase Architecture & GPU Performance Plan

```text
src/three/skypiea-4k/
  index.tsx            # Remotion Composition export (SKYPIEA_4K: 3840x2160, 60fps, 3600 frames) + Audio/SFX
  timeline.ts          # Constants (W=3840, H=2160, FPS=60, TOTAL_SECONDS=60), easing, deterministic camera & events
  shaders.ts           # Twilight sky dome, hue-shifted cel, anime gold, scalloped clouds, White-White Sea, waterfalls
  InkPass.tsx          # Custom 4K screen-space Depth+Normal colored ink outline Effect for EffectComposer
  CloudWorld.tsx       # White-White Sea, rolling cloud terraces, cumulonimbus towers, Milky Road bridge, waterfalls
  AngelIsland.tsx      # Angel Beach palms, golden pavilion, Sky Town homes, Conch Cathedral, lanterns (InstancedMesh)
  UpperYardAndCity.tsx # Painted-canopy forest, Giant Jack braided vines, Colonnade Temple, Shandora ziggurats, Poneglyph
  GoldenBelfry.tsx     # Summit platform, ornate pagoda belfry, swinging engraved Golden Bell, golden wave rings
  Particles.tsx        # GPU point buffer for golden twilight pollen, glowing forest spores, waterfall mist (pure f(t))
  Scene.tsx            # CameraRig, directional/rim lighting, world assembly, EffectComposer (multisampling=0)

scripts/
  skypiea-sounds.mjs   # Synthesizes skypiea-twilight-theme.wav + all 4 Skypiea SFX wavs
```

### GPU Rendering & Remotion Rules (Critical for `3,600` 4K Frames)
1. **Pure `f(t)` Determinism:** Every animation, cloud wave, particle, lantern flicker, bell swing, and camera coordinate is computed purely from `t = frame / 60` (no `useFrame` delta accumulation) so `--concurrency` works deterministically.
2. **Zero Per-Frame Allocations & GPU Instancing:** Use `InstancedMesh` for repeated Angel Town homes, palm fronds, Upper Yard foliage clusters, cloud lobes, Shandora columns, and braziers; reuse preallocated `BufferAttribute`s in `Particles.tsx`.
3. **ANGLE GPU WebGL in Remotion:** Keep `remotion.config.ts` (`Config.setChromiumOpenGlRenderer('angle')`) and `<ThreeCanvas gl={{ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }}>`.

---

## 7. Continuation Guide on the GPU System

When continuing on your GPU system, follow these exact stages:

### Stage A — Build Code & Synthesize Audio
1. Implement `scripts/skypiea-sounds.mjs` and generate all `.wav` assets in `public/music/ambient/` and `public/sfx/`.
2. Implement `src/three/skypiea-4k/` modules (`timeline.ts` → `shaders.ts` → `InkPass.tsx` → world components → `Scene.tsx` → `index.tsx`).
3. Register `SKYPIEA_4K` (`id="skypiea-4k"`) in `src/Root.tsx`.
4. Run TypeScript validation:
   ```bash
   npm run check
   ```

### Stage B — Visual Anime-Look Verification (4K Stills Before Full Render)
Render key stills across all 4 acts to verify that **every frame looks like 2D Anime (not 3D CGI)**, checking sky gradients, cel shadow hue-shifting, ink line weight at 4K, cloud contours, Poneglyph glow, and Golden Bell framing:
```bash
npx remotion still skypiea-4k out/stills/act1-manga-vista.png --frame=120
npx remotion still skypiea-4k out/stills/act1-angel-town.png --frame=660
npx remotion still skypiea-4k out/stills/act2-waterfall-bridge.png --frame=1200
npx remotion still skypiea-4k out/stills/act3-shandora-poneglyph.png --frame=2160
npx remotion still skypiea-4k out/stills/act3-giant-jack.png --frame=2520
npx remotion still skypiea-4k out/stills/act4-golden-bell.png --frame=2940
npx remotion still skypiea-4k out/stills/act4-panorama.png --frame=3480
```
*(Inspect every still visually and tune shader contrast, ink thickness, cloud lighting, or bloom before launching the full 3,600-frame render.)*

### Stage C — Full 4K 60fps GPU Render & Audio Mastering
1. Benchmark concurrency on your GPU (`--concurrency=50%` or `--concurrency=4` depending on VRAM — 4K WebGL framebuffers use significant VRAM per tab):
   ```bash
   npx remotion render skypiea-4k out/skypiea-4k.mp4 --concurrency=4
   ```
   *(If VRAM limits parallel 4K Chrome tabs, lower to `--concurrency=2` or `--concurrency=1`; if headless Chrome needs explicit GPU flags on Windows/Linux, verify with `npx remotion render ... --frames=0-60` first.)*
2. Master audio to `-14 LUFS` without re-encoding video:
   ```bash
   node scripts/master.mjs out/skypiea-4k.mp4
   ```
3. Verify final output duration (`60.0s`), resolution (`3840x2160`), framerate (`60fps`), and audio levels via `ffprobe` / `ffmpeg`.

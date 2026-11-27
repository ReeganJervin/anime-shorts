# What to draw (option 3: your own art)

Goal: drawings the code can **move**. A finished picture can only slide and zoom. A drawing in separate
layers can blink, talk, turn its head, swing its arms and change expression. So the rule for everything
below is: **one part per layer, every part a little bigger than it looks**, so joints and overlaps have no gaps.

---

## 0. Before you draw anything

| Item | Why |
|---|---|
| **A drawing tablet** (XP-Pen Deco or Wacom One, about $40–70) | Drawing clean anime lines with a mouse is extremely hard. This is the single biggest quality jump. |
| **Krita** (free, krita.org) for painted anime art | Brushes, line smoothing, layers, cel shading. Best free choice for the anime look. |
| **Inkscape** (free) for clean vector art | Works with the export system we built today (`characters.bat`). |
| **Style sheet** (one page, made once) | Line thickness, skin tones, shadow colour (never grey: a darker, warmer or cooler version of the base), highlight colour, rim-light colour. Every character follows it, so they look like they come from the same show. |

Canvas sizes:
- **Character parts:** draw on a **2400 × 2800** canvas (4× our 600 × 700 box), so close-ups stay sharp.
- **Close-up shots (eyes, faces, hands):** **2160 × 3840** (2× a vertical Short).
- **Backgrounds:** at least **1080 × 2400** for vertical camera moves, **3000 × 1920** for side pans.

Shading style: **cel shading**, the anime standard. Base colour, then one hard-edged shadow, then one
small highlight. Optionally one rim light on the edge facing the light. No soft airbrushing on skin.

---

## 1. Character kit (per character, start with Escanor)

### 1a. Reference turnaround (one sheet)
- Front, 3/4, side, back, full body, neutral pose, plus a colour swatch strip.
- This is your guide. It doesn't go into the video directly, but every other drawing follows it.

### 1b. Body parts on separate layers (front view first, then 3/4)
Draw each piece complete, even the hidden parts under other pieces, so it can move without holes.

| Layer | Notes |
|---|---|
| Hair back | The part behind the head |
| Head + neck | No face features on this layer |
| Ears | Separate, so the head can turn slightly |
| Hair front / bangs | Over the forehead; can sway |
| Torso + clothes | |
| Cape / coat tail | Separate, so it can flutter |
| Upper arm L, upper arm R | Round ends at the shoulder and elbow (for rotating) |
| Forearm L, forearm R | Round ends at the elbow and wrist |
| Hands (see 1d) | |
| Upper leg L/R, lower leg L/R, boots L/R | For walking |
| Weapon / prop | Rhitta, Morel's pipe, etc. |

### 1c. Face kit (the most important part for goosebump scenes)
Each on its own layer, all lined up on the same face:

- **Eyes (whites + lash line):** open, half-closed, closed, wide shock, angry squint, sad.
- **Irises + pupils: separate layer.** This lets the code move the gaze, shrink the pupils in shock and add trembling.
- **Eye highlights: separate layer.**
- **Eyebrows:** neutral, angry, worried, raised (surprise).
- **Mouths, expressions:** closed, smirk, small open, shout, gritted teeth, grin.
- **Mouths, talking (lip sync):** A (open), E (wide), O (round), M/B/P (closed lips), F/V (teeth on lip), rest.
- **Extras:** sweat drop, blush, shadow-over-eyes overlay (the "dark eyes" anime look), anger vein.

### 1d. Hands (the ones the story needs)
Fist, open palm, pointing, gripping (holding a weapon or a wrist), relaxed.

### 1e. Silhouette and lighting versions: you don't need to draw these
The code can turn any of your drawings into a backlit silhouette with a glowing rim (like the Escanor test),
add colour grading, or put a light strip across the eyes. Draw everything in normal, neutral lighting once.

---

## 2. Key shots for goosebump scenes (drawn as layered illustrations)

Each key shot has 3–5 layers: **background**, **midground**, **character**, **foreground** (and an
**overlay**, like hair in front of the face), so the camera can push in with depth (parallax).

### Escanor vs Estarossa
1. **Escanor's face, low angle**, sun behind his head: eyes (separate layer, for the glint), moustache, hair.
2. **Escanor, full body, low angle, walking** (front view): legs and arms on separate layers.
3. **The boot close-up, side view**: trouser leg and boot separate, so it can stomp.
4. **Estarossa's eyes, extreme close-up**: eye whites, irises and pupils separate (the pupil-shrink moment).
5. **Estarossa's face, sweating, looking up.**
6. **Over Estarossa's shoulder:** the back of his head and shoulder (foreground) with Escanor in the distance.

### Morel vs Gon (Hunter x Hunter)
1. **Morel, medium shot**: pipe separate (for the smoke), mouth set for his line.
2. **Gon's charge, 3 stages**: standing, crouching, full Jajanken stance (fist separate for the glow).
3. **Gon's face, determined**: mouth and eyes kit.
4. **Killua's eyes, close-up**: calm and realising (iris/pupil separate).
5. **The wrist grab, close-up**: Killua's hand and Gon's wrist and fist as separate layers.
6. **Gon, stunned.**

### Backgrounds (each on 3–4 layers: sky, far, middle, near ground)
- Desert battlefield at sunrise (Escanor).
- Ruins clearing at dusk (Morel).

---

## 3. Order of work (best results, least wasted effort)

1. Style sheet.
2. **One character only:** Escanor's turnaround, face kit and body parts.
3. I hook it into the video and we check it moving. Fix the drawing habits that cause problems (gaps at joints, layers too small) **before** drawing more.
4. Then Estarossa's eye close-up and face, then the remaining Escanor key shots.
5. Only then start the next character.

## 4. How to save files

- **Inkscape:** save as Inkscape SVG; name the layers clearly (`mouth-shout`, `eyes-wide`, `pupil-left`).
- **Krita:** keep the `.kra` file, and export each layer as its own PNG with a transparent background, all at
  the same canvas size (Krita: **Tools > Scripts > Export Layers**). Put them in a folder per character, e.g.
  `art/escanor/face/eyes-wide.png`.
  *(Loading layered PNGs from Krita needs a small addition to the video code. Ask me when your first
  character is ready.)*
- Keep the original layered file. Never flatten it.

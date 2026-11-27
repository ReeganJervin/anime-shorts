# Drawing the Escanor walk

The Escanor walk (`escanor-walk-test`) now uses your drawing for any piece you add, and keeps the code
drawing for anything you haven't drawn yet. So you can improve it **one file at a time**.

- **Templates** (guide pictures at the exact size): `art-templates/escanor-walk/`
- **Where your finished PNGs go:** `public/art/escanor-walk/` (the file name must match exactly)

## What to draw, in this order

| # | File | What | Difficulty | Used in |
|---|---|---|---|---|
| 1 | `escanor-body.png` | Escanor, front view, **solid black silhouette**, everything except the cape | Easy | 3 shots: the walk out of the sun, the tilt-up, face to face |
| 2 | `escanor-cape.png` | Only his cape, **solid black** (the code makes it sway) | Easy | Same 3 shots |
| 3 | `boot.png` | Boot + trouser leg, **side view, toe pointing left**, solid black | Easy | The two giant stomps |
| 4 | `estarossa-back.png` | Back of Estarossa's head and shoulders, solid black | Easy | Face to face |
| 5 | `estarossa-*.png` (7 layers) | Estarossa's eyes close-up, **in colour** | Hard | The eyes shot (the scariest moment) |

Start with **#1**. A silhouette has no face, colour or shading, only a shape, so it's the best way to learn
the tool, and it immediately improves three shots.

---

## Silhouettes (#1–#4) in Krita

1. **Open the template:** File > Open > `art-templates/escanor-walk/escanor-body-template.png`.
   The canvas is now the right size (1950 × 3175). Don't resize it.
2. **Add your layer:** Layer > New > Add Paint Layer. Rename it `escanor-body` (double-click the name).
3. **Pick pure black** as the foreground colour.
4. **Block in the shape**, the easy way:
   - Choose the **Freehand Selection** tool (lasso) or the **Bezier Curve Selection** tool for smooth curves.
   - Trace the outline of a body part, then **Edit > Fill with Foreground Colour** (Shift+Backspace).
   - Do it part by part (head, torso, each arm, each leg, Rhitta). Overlaps are fine; it's all black.
5. **Refine** the edges with the brush (B) and the eraser (E). In the brush's Tool Options, switch on the
   **Stabilizer** for smooth lines.
6. **Follow the red guides:**
   - **escanor-body:** boots on the red line, and the eyes on the two red dots (the code puts the glowing eye flash there).
   - **escanor-cape:** the top of the cape must reach the red shoulder line. Draw the whole cape, even the part the body hides.
   - **boot:** the sole sits on the red line, and the leg runs off the top edge.
7. **Hide the template** (click the eye icon next to its layer).
8. **Export:** File > Export > choose **PNG**, file name `escanor-body.png`, folder `public/art/escanor-walk/`.
   In the PNG options, tick **Store alpha channel (transparency)**.
9. **Keep the `.kra` file** (File > Save) so you can change it later.

### What makes a silhouette look great
- **Gaps:** keep sky visible between the arms and the body, and between the legs. A blob reads as a rock; gaps read as a person.
- **Exaggerate:** Escanor's Day form is huge, so make the shoulders wider and the waist narrower than real life, and make Rhitta big.
- **Recognisable edges:** the swept-back hair, the moustache tips poking past the cheeks, the blade shape of Rhitta.
  The audience only sees the outline, so put the character into the outline.
- **No tiny details:** anything thinner than about 10 px on these canvases disappears in the glow.
- Look at the template's grey shape: it's the current code drawing. Do better than it, not the same.

---

## Estarossa's eyes (#5): one canvas, seven layers

Open `estarossa-face-template.png` (2160 × 1800). The two red crosses are the eye centres; the yellow band is
where the sunlight strip will fall (the code darkens everything above and below it).

Make **seven paint layers** with exactly these names, and draw each one:

| Layer / file | What goes on it |
|---|---|
| `estarossa-face` | Skin: forehead, cheeks, nose, the face around the eyes. **No eyes** (leave plain skin there). |
| `estarossa-whites` | Only the **eye whites**, filled solid. Their shape is the eye opening; the irises only show inside it. |
| `estarossa-iris` | Both **irises with normal pupils** and highlights. Draw full circles; the code hides whatever falls outside the whites. |
| `estarossa-iris-shock` | The same irises with **tiny pupils**: the shock moment. The code switches to this one and makes it tremble. |
| `estarossa-lashes` | Thick upper lash lines, lower lid lines, the eye corners. This layer sits on top of the eyes. |
| `estarossa-brows` | Eyebrows (the code lifts them at the shock). |
| `estarossa-hair` | His silver bangs falling over the forehead. Keep both eyes clear. |

How:
1. Sketch first on an extra layer (any colour, low opacity), then delete it at the end.
2. **Line art** with the Stabilizer on, then **flat colours**, then **one hard-edged shadow colour** (cel shading).
3. Use **neutral light**. Don't paint the dramatic lighting; the code adds it.
4. Export all layers at once: **Tools > Scripts > Export Layers**. Choose PNG, and turn **OFF**
   "Adjust export size to layer content", because every PNG must stay the full 2160 × 1800. Then copy the seven
   PNGs into `public/art/escanor-walk/`.

Study Estarossa's eyes in the anime (pause on close-ups) for the shapes, but draw them yourself.

---

## Already have pictures? Let the fit script place them

You don't have to match the templates by hand. Put **one picture per piece** (any size, transparent
background) in `art/escanor-walk/source/` with these names, then run:

```
python scripts/escanor-walk-fit.py
```

| Source file | How it is placed |
|---|---|
| `escanor-body.png` | Finds his eyes and boots, then lines the eyes up with the glow points and the boots with the ground |
| `escanor-cape.png` | Top centre goes behind his shoulders |
| `boot.png` | Sole on the ground, toe pointing left; the leg is extended up off the screen |
| `estarossa-back.png` | Bottom edge at the bottom, centred |
| `estarossa-eyes-calm.png` | Whole eye strip **before** the shock (finds the eye line) |
| `estarossa-eyes-shock.png` | Whole eye strip **after** the shock (tiny pupils); the video hard-cuts to it |
| `estarossa-bangs.png` | Hair hanging over the top of the strip (optional) |

Silhouettes become solid black with clean edges. **Bigger source pictures look sharper.** The current ones
were cut from 1536 × 1024 sheets, so the eye strips are only about 360 px wide and are scaled up about 3.5×.
One picture per piece at 2000 px or more would make the eyes noticeably crisper.

## See it

- **Live:** open Studio (`npm run studio`), pick `escanor-walk-test`, and press **F5** after saving a new PNG.
- **Video file:** `npx remotion render src/index.ts escanor-walk-test out/escanor-walk-test.mp4`
- **To go back** to the code drawing for one piece, move its PNG out of `public/art/escanor-walk/`.

## Re-making the templates

If the scene layout changes: `node scripts/escanor-walk-templates.mjs`

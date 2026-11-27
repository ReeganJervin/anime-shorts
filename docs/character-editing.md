# Editing the characters by hand

The characters are drawn in code (`src/characters/`). You can export them as SVG files, redraw them in a
drawing program, and the videos will use your drawing instead of the code drawing.

## 1. Export and look at them

Double-click **`characters.bat`** (or run `npm run characters`, then `npm run studio`).

- Every character is written to `public/characters/<name>.svg`.
- Remotion Studio opens. In the list on the left, open the **Characters** folder:
  - `characters` shows everybody. A green **EDITED** tag means the videos use your drawing; grey **CODE** means the code drawing.
  - `character-<name>` shows one character with every expression (mouth, eyes, blink...).

## 2. Edit in Inkscape (free)

Install Inkscape from https://inkscape.org, then open `public/characters/<name>.svg`.
Open the Layers panel (**Layer > Layers and Objects**, or Ctrl+Shift+L).

- **Body** layers: the parts that never change. Redraw, recolour, add shading, highlights, line work: anything.
- **Expression layers** (Mouth, Eyes + Blink, Pose...): each has one sub-layer per look, named like
  `mouth=grin` or `eyes=open, blink=1`. Only one is visible at a time. To edit another look, hide the visible one
  and show the one you want (eye icon). The video picks the right sub-layer for each frame.
  - Keep the sub-layer names as they are; that is how the video finds them.
  - It does not matter which sub-layer is visible when you save.
- Keep the drawing inside the page (600 x 700). The page is the character's box: the video scales and places it.
- Save with **File > Save** (Inkscape SVG, the normal format).

Prefer painting to vector shapes? You can also paste or import a painted PNG into a layer in Inkscape
(File > Import, choose "Embed"). It will be used like any other shape.

## 3. See it

Refresh Studio in the browser (F5): your character now shows **EDITED** in the gallery, and every video that uses that
character draws your version, in previews and in final renders.

## Things to know

- **Your edits are safe.** Running the export again never overwrites a file you edited. To start over from the
  code drawing, run `characters.bat --force <name>` (your old file is copied to `public/characters/_backup/` first).
- **Some moves still use the code drawing.** When a scene asks for something your file has no drawing for
  (for example Luffy's rubber arm `stretch`, Sasuke with 1 or 2 tomoe, Gojo's `seeThrough`), that moment uses the
  code drawing. Gear Fifth Luffy, day-time Escanor and Black Asta are separate files (`luffy-gear5.svg`,
  `escanor-day.svg`, `asta-black.svg`).
- **Code animation inside a character stops.** Small movements drawn in the code (Whitebeard breathing, his coat
  waving, Luffy's arm wobble) do not play in your static drawing. Movement added by the scene (sliding in,
  scaling, shaking) still works.
- **In-between values snap.** Things like blink or Gojo's blindfold become two states (open/closed, on/off)
  instead of a smooth slide.
- To add a new character to this system, add it to `src/characters/edits/registry.ts` and
  `src/characters/edits/wrapped.ts`.

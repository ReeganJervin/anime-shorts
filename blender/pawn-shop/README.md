# Anime Pawn Shop: the Blender set

The shop is built once and reused every episode; only the item changes.

| File | What it is |
|---|---|
| `pawn_shop_master.blend` | **The master file.** The shop, the owner, Jack, props, lights and the cameras. Open it and improve anything by hand: renders use your saved file. |
| `shop.py` | Builds the master from code (room, counter, shelves, cabinet, entrance, lamps, owner, Jack, origin stage, cameras). |
| `items.py` | One builder per item (`Wado` = Wado Ichimonji). An item you model yourself in the master's `Items` collection, with the same root name, replaces the code one. |
| `build.py` | Saves `shop.py`'s build as the master. Won't overwrite it unless you pass `--force` (the old file goes to `_backup/`). |
| `render.py` | Opens the master, adds the item, animates one shot, renders it. |
| `blackmarket.py` | Re-dresses the master as the black-market relic den (see below). |

## Commands (from the project folder)

```
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P blender/pawn-shop/build.py
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/render.py -- --item Wado --shot preview --out D:\Reegan\anime-shorts\blender\pawn-shop\stills
```

`--shot preview` renders one still of every shot. `--shot <name>` renders the whole shot (add `--step 2` to render every 2nd frame).
`--scale 67` (the default) = 720x1280; `--scale 100` = 1080x1920. `--samples 16` (default).
Use **absolute** `--out` paths: Blender reads relative ones from the drive root.

On this laptop a 1080x1920 still at 32 samples takes ~40-60 s; at 67% / 16 samples it's much quicker.

**One camera per Blender run.** On this laptop's Intel GPU, EEVEE renders black after the scene changes inside one
session (another camera, a hidden collection), even after reloading the file. Render each camera or shot in its own
`blender -b` process. Stills of the master as it is, one camera each:

```
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/stills.py -- D:\Reegan\anime-shorts\blender\pawn-shop\stills\v2 67 24 CAM_Establish
```

Only the main lights cast shadows (pendants, KeySoft, DoorMoon, JackRim, CabinetLight, origin lights), with a
512 MB shadow pool: more shadow-casting lights made EEVEE run out of memory and render white.

The sword rests on the display stand: render.py places items at `SwordStandSeat` (in the Props collection).

**Sword asset (Wado Ichimonji)** is built by `items.py` (`build_wado`, `build_katana_stand`). After changing it, swap it
into the master (only the sword and stand change; the old master is backed up to `_backup/`):

```
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/upgrade_sword.py
```

It sits slightly drawn for display: `WadoSheath` is slid `SHOWN` (0.11 m) off the guard so the steel and temper line show.
`WadoBlade` (handle + guard + blade) slides along -X to draw it, `WadoSheath` along +X.

Polish passes applied to the master (kept for reference): `fix_shadows.py`, `fix_round2.py`.

**Black-market look** (`blackmarket.py`): the shop is a secret relic dealer's den, not an antique showroom. The script
re-dresses the master without touching the owner, Jack, the sword, the cameras or the names below:

- rubble-stone walls, timber posts/braces and heavy beams, worn flagstone floor, a curtained opening behind the owner
  with stone steps going down into blue light (the backroom);
- relic shelves (oni and fox masks, skulls, crystals, sealed boxes and jars with talismans, tomes, scrolls, kunai,
  potions, a broken staff) over a bank of small locked drawers, and a wall rack of two chained blades;
- a heavy scarred counter: plank front with iron straps, a padlocked compartment, end drawers, a strongbox, coins,
  ink and quill, calipers, keys, candles, an oxblood velvet appraisal cloth;
- displays: the chained relic case on the left wall, a giant oni mask over crossed naginata, a seal scroll, a weapon
  barrel by the door, a bell jar with a crystal, a hanging ember cage, a sheeted crate pile, a chained chest;
- light: iron lanterns on chains (the old green shades are gone), candles and sconces, accent spots on the masks,
  crystal glows. A volumetric haze is built in but off (`HAZE = 0.0` at the bottom of the script): on this
  laptop's Intel GPU any EEVEE volume renders the frame pure white.

Retired pieces (wallpaper, clock, register, green lamp shades, globe, random shelf clutter...) are not deleted: they
sit in the hidden `_Retired` collection. Re-running the script rebuilds the `BlackMarket` collection from scratch:

```
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/blackmarket.py
```

`--factory-startup` skips the add-ons and starts Blender about twice as fast for headless runs.

## Handoff: moving to the GPU machine / combining work from other tools

State at the last commit (2026-11-27):

- `pawn_shop_master.blend` has the black-market restyle, the upgraded Wado Ichimonji + stand, the owner and Jack.
- Reviewed renders are in `stills/bm3/` (all shop cameras except the cabinet) and `stills/bm2/` (establish + negotiation).
- **Not yet rendered:** the last rebuild added the stone front wall + iron-banded entrance door with a barred spy
  window, and switched the appraisal cloth to matte dark red. First job on the new machine: re-render all cameras
  and check those two.
- **CAM_Cabinet renders pure white** on the Intel laptop since the restyle (nothing blocks the camera). Suspects, in
  order: the blended glass (`BM_Glass`), the `CabinetLight` shadow, the shadow pool. On a real GPU it may simply work;
  if not, try `BM_Glass` → Dithered first.
- The episode video itself has **not** been rendered (waiting for approval of the stills).

On a machine with a proper GPU, the laptop workarounds can be relaxed: several cameras per Blender run, a bigger
shadow pool, more shadow-casting lights, and the volumetric haze (`HAZE = 0.02` or so in `blackmarket.py`).

Combining models made elsewhere (another AI, Meshy/Tripo, hand modelling) with this set:

- Keep units in metres, Z up. The counter top is z = 1.0, Jack stands at -Y, the owner at +Y.
- Replace an item by putting your model in the master's `Items` collection under the same root name (e.g. `Wado`).
- Replace a character by parenting the new mesh to the existing rig empties (`OwnerRoot/OwnerSpine/OwnerHead/...`,
  `JackRoot/JackSpine/JackHead/JackArmR`) and hiding the old blob meshes; keep the empty names, render.py animates them.
- Set dressing goes in the `BlackMarket` collection, but `blackmarket.py` clears and rebuilds that collection when it
  runs: put hand-made or imported pieces in a collection of their own instead.
- Keep the cameras (`CAM_*`) where they are, or re-check every shot after moving one.

## Cameras (in the master)

`CAM_Establish` wide shot · `CAM_OwnerMedium` the owner behind the counter · `CAM_JackMedium` Jack across the counter ·
`CAM_Item` the sword on its stand · `CAM_Examine` close on the owner over the sword · `CAM_Negotiation` side-on two-shot ·
`CAM_Owner` / `CAM_Jack` tighter over-the-shoulder shots · `CAM_Deal` above the counter · `CAM_Cabinet` the display case ·
`CAM_Origin` the dark origin-story stage (x = 40).

## Shots (24 fps)

| Shot | Frames | Camera | What happens |
|---|---|---|---|
| `arrival` | 72 | Establish | Jack lays the item on the mat |
| `appraise` | 96 | Item | the blade slides an inch out, a glint runs along it |
| `origin` | 144 | Origin | the item floats and turns in the dark, embers rising |
| `owner` | 144 | Owner | breathing, head tilt, leans in; light glares on his glasses |
| `jack` | 144 | Jack | still; his eyes glint once inside the hood |
| `walkaway` | 72 | Jack | Jack takes the item back and turns to the door |
| `deal` | 96 | Deal | money slides to Jack, the item slides to the owner |
| `cabinet` | 96 | Cabinet | the item rests in the cabinet, its light comes on |

## Names render.py relies on

Keep these when you edit the master: `OwnerSpine`, `OwnerHead`, `JackRoot`, `JackSpine`, `JackHead`, `JackArmR`,
`Money`, `CabinetLight`, `CabinetGlassFront`, the `CAM_*` cameras, the `Ember*` objects and the `JackEyes` material.

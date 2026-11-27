# Anime Repair Shop: 3D shots (Blender)

Everything in the workshop is built from code in `scene.py`: the workbench, wall, shelf, lamp, the straw hat
with its torn brim, the stitches and the needle. No downloaded models. `render.py` animates the shots.

## Render (Blender 5.3, from the project folder)

Use an **absolute** `--out` path: Blender resolves relative paths against the drive root.

```
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P blender/repair-shop/render.py -- --shot arrival --step 1 --samples 10 --out D:\Reegan\anime-shorts\blender\repair-shop\frames\arrival
```

| Shot | Frames (24 fps) | Step | What happens |
|---|---|---|---|
| `arrival` | 96 | 1 | the lamp flicks on, the torn hat drops onto the bench (motion blur) |
| `orbit` | 144 | 2 | the camera circles the hat toward the tear |
| `stitch` | 192 | 2 | the needle stitches the tear, one stitch at a time |
| `reveal` | 132 | 2 | the repaired hat turns under the lamp |

`--shot preview --scale 50 --samples 8` renders one test still per shot, quickly.

On this laptop (Intel UHD graphics) a full-size frame takes about 10–30 s, so all four shots take 1.5–2 hours.

## Turn the frames into clips

```
node blender/repair-shop/encode.mjs D:\Reegan\anime-shorts\blender\repair-shop\frames
```

This writes `public/videos/repair-01-straw-hat/3d/<shot>.mp4` at 30 fps (shots rendered with step 2 are
motion-interpolated). The video (`videos/repair-01-straw-hat/Video.tsx`) plays them.

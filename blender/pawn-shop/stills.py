"""Render stills of the master file as it is, one per camera (no animation).
  blender -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/stills.py -- <out dir> [scale] [samples] CAM_A CAM_B ...
"""
import os
import sys

import bpy

args = sys.argv[sys.argv.index('--') + 1:]
out, scale, samples, cams = args[0], int(args[1]), int(args[2]), args[3:]
os.makedirs(out, exist_ok=True)
master = bpy.data.filepath
for i, cam in enumerate(cams):
    # EEVEE on this laptop's Intel GPU renders black after the scene changes mid-session: a fresh load per camera
    if i:
        bpy.ops.wm.open_mainfile(filepath=master)
    sc = bpy.context.scene
    sc.render.resolution_percentage = scale
    sc.eevee.taa_render_samples = samples
    sc.camera = bpy.data.objects[cam]
    sc.render.filepath = os.path.join(out, f'{cam}.png')
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(sc.render.filepath, check_existing=False)
    px = img.pixels[:]
    print('STILL', cam, 'brightness', round(sum(px[0::4]) / (len(px) // 4), 3))
    bpy.data.images.remove(img)

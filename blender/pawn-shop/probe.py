"""Debug helper: render tiny frames of the master with collections switched off, print the mean brightness.
  blender -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/probe.py -- CAM_Establish
"""
import os
import sys

import bpy

cam = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'CAM_Establish'
sc = bpy.context.scene
sc.camera = bpy.data.objects[cam]
sc.render.resolution_percentage = 12
sc.eevee.taa_render_samples = 4
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frames', 'probe.png')


def probe(tag):
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(out, check_existing=False)
    px = img.pixels[:]
    n = len(px) // 4
    print('PROBE', tag, round(sum(px[0::4]) / n, 4), round(sum(px[1::4]) / n, 4))
    bpy.data.images.remove(img)


probe('all')
for name in ('Jack', 'Owner', 'Decor', 'Lights', 'Props', 'Items'):
    c = bpy.data.collections[name]
    c.hide_render = True
    probe('no ' + name)
    c.hide_render = False

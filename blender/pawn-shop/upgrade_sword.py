"""Replace the sword (Wado) and its display stand in the master with the current items.py versions.
Only those objects change; the sword keeps its place on the stand. The old master is backed up first.
  blender -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/upgrade_sword.py
"""
import os
import shutil
import sys
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import items as I  # noqa: E402

os.makedirs(os.path.join(HERE, '_backup'), exist_ok=True)
shutil.copy2(bpy.data.filepath, os.path.join(HERE, '_backup', f'pawn_shop_master-{time.strftime("%Y%m%d-%H%M%S")}.blend'))

OB = bpy.data.objects
old_root = OB['Wado']
keep_matrix = old_root.matrix_world.copy()

# remove the old sword and the old stand parts (the stand's root empty and its seat stay)
doomed = [old_root, *old_root.children_recursive]
stand = OB['SwordStand']
doomed += [c for c in stand.children_recursive if c.name != 'SwordStandSeat']
for o in doomed:
    bpy.data.objects.remove(o, do_unlink=True)
for m in list(bpy.data.materials):
    if m.users == 0 and (m.name.startswith('Wado') or m.name.startswith('Stand')):
        bpy.data.materials.remove(m)
for me in list(bpy.data.meshes):
    if me.users == 0:
        bpy.data.meshes.remove(me)

seat = I.build_katana_stand(stand)
it = I.get_item('Wado')
bpy.context.view_layer.update()
it['root'].matrix_world = seat.matrix_world.copy()
moved = (seat.matrix_world.translation - keep_matrix.translation).length
print(f'sword root moved {moved * 1000:.1f} mm; sheath offset {it["sheath"].location.x:.3f} m')
bpy.ops.wm.save_mainfile()
print('sword upgraded')

"""Only the main lights cast shadows; a bigger shadow pool. Saves the master.
  blender -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/fix_shadows.py
"""
import bpy

KEEP = {'LampLight0', 'LampLight1', 'KeySoft', 'DoorMoon', 'JackRim', 'CabinetLight', 'OriginRimL', 'OriginRimR', 'OriginKey'}
off = []
for o in bpy.data.objects:
    if o.type == 'LIGHT':
        o.data.use_shadow = o.name in KEEP
        if o.name not in KEEP:
            off.append(o.name)
ee = bpy.context.scene.eevee
pools = [i.identifier for i in type(ee).bl_rna.properties['shadow_pool_size'].enum_items] if 'shadow_pool_size' in type(ee).bl_rna.properties else []
if pools:
    ee.shadow_pool_size = pools[-1]
print('shadows off:', off)
print('shadow pool:', getattr(ee, 'shadow_pool_size', 'n/a'), 'options', pools)
bpy.ops.wm.save_mainfile()

"""Polish pass 2 on the master: Jack's hood interior + proportions, the owner's colours and loupe,
camera framing around the sword. Saves the master.
  blender -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/fix_round2.py
"""
import math

import bpy
from mathutils import Vector

OB = bpy.data.objects
MAT = bpy.data.materials


def lin(h):
    h = h.lstrip('#')
    return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))


def bsdf(m):
    return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


def aim(cam, loc, target, lens=None, focus=None):
    c = OB[cam]
    c.location = loc
    c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if lens:
        c.data.lens = lens
    if c.data.dof.use_dof:
        c.data.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length


# 1. Jack: the hood's inside is pure darkness (inner shell = Void), smaller hood, slimmer arms and shoulders
void = MAT['Void']
vb = bsdf(void)
vb.inputs['Base Color'].default_value = (0, 0, 0, 1)
vb.inputs['Roughness'].default_value = 1.0
vb.inputs['Specular IOR Level'].default_value = 0.0
hood = OB['JackHood']
if 'Void' not in [m.name for m in hood.data.materials if m]:
    hood.data.materials.append(void)
hood.modifiers['thick'].material_offset = 1
OB['JackFaceVoid'].location = (0, 0.1, -0.02)
OB['JackFaceVoid'].scale = (0.75, 0.6, 0.95)
OB['JackHead'].scale = (1.15, 1.15, 1.15)
for side, sx in (('L', -1), ('R', 1)):
    a = OB[f'JackArm{side}']
    a.scale = (0.66, 0.9, 0.85)
    a.location.x = sx * 0.165
OB['JackShoulders'].scale = (0.7, 0.8, 0.75)
OB['JackCape'].scale = (0.8, 0.68, 0.92)

# 2. The owner: an antique dealer, not Santa. Brown tweed waistcoat, faint cheeks, a side-mounted loupe
wc = MAT['Waistcoat']
wb = bsdf(wc)
wb.inputs['Base Color'].default_value = (*lin('#4a3a26'), 1)
nt = wc.node_tree
if not any(n.type == 'TEX_WAVE' for n in nt.nodes):
    tw = nt.nodes.new('ShaderNodeTexWave')
    tw.wave_type = 'BANDS'
    tw.bands_direction = 'DIAGONAL'
    tw.inputs['Scale'].default_value = 120
    tw.inputs['Distortion'].default_value = 4
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 0.25
    mix.inputs[6].default_value = (*lin('#4a3a26'), 1)
    nt.links.new(tw.outputs['Color'], mix.inputs[7])
    nt.links.new(mix.outputs[2], wb.inputs['Base Color'])
bsdf(MAT['Blush']).inputs['Base Color'].default_value = (*lin('#d99a82'), 1)
for sx in (-1, 1):
    OB[f'OwnerCheek{sx}'].scale = (0.8, 0.45, 0.6)
# bow tie: deep green to tie in with the lamps and wallpaper
tie = OB['OwnerTie']
tm = MAT.get('TieGreen') or MAT.new('TieGreen')
tm.use_nodes = True
bsdf(tm).inputs['Base Color'].default_value = (*lin('#1f4a3a'), 1)
bsdf(tm).inputs['Roughness'].default_value = 0.45
tie.data.materials[0] = tm
# the loupe: drop the black tube from the crown; a small brass-rimmed lens folded up at the right temple
OB['OwnerLoupeTube'].hide_render = True
OB['OwnerLoupeTube'].hide_viewport = True
OB['OwnerLoupeHinge'].location = (0.095, -0.075, 0.14)
OB['OwnerLoupeLens'].location = (0.1, -0.1, 0.17)
OB['OwnerLoupeLens'].rotation_euler = (math.radians(-55), 0, math.radians(20))
OB['OwnerLoupeLens'].scale = (1.3, 1.3, 1.0)

# 3. Cameras: keep the sword below the owner's face, fit both characters in the negotiation shot
aim('CAM_OwnerMedium', (0.5, -1.25, 1.62), (0.1, 0.6, 1.3), 32, (0.1, 0.55, 1.5))
aim('CAM_Examine', (0.28, -0.42, 1.46), (0.0, 0.42, 1.28), 34, (0.1, 0.55, 1.5))
aim('CAM_Negotiation', (2.15, -0.05, 1.45), (-0.05, -0.05, 1.32), 20, (0.0, -0.05, 1.3))
aim('CAM_JackMedium', (0.75, 0.6, 1.45), (-0.1, -0.72, 1.4), 28, (-0.1, -0.72, 1.65))

bpy.ops.wm.save_mainfile()
print('round 2 applied')

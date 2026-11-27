"""Anime Pawn Shop: the permanent set, built from code (no downloaded models).

The shop, the owner, Jack, the props, the lights and the five cameras. build.py saves all of it as
pawn_shop_master.blend, which you can open and improve by hand; render.py renders from that file.

Units are metres. The counter top is z = 1.0, running along X. The owner sits behind it (+Y),
Jack stands in front of it (-Y). The entrance is at y = -2.3, the back wall at y = 2.0.
The origin-story stage (a dark void for the item's history) is far away at x = 40.
"""
import importlib.util
import math
import os
import random
from contextlib import contextmanager

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))

# the Repair Shop's helpers and materials (wood, planks, box, cyl, ...): one set of building blocks for both shops
_spec = importlib.util.spec_from_file_location('repair_scene', os.path.join(HERE, '..', 'repair-shop', 'scene.py'))
RS = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(RS)
box, cyl, mat_simple, mat_emit, hexcol, look_at, link, node, principled, add_modifier, revolve, new_mat = (
    RS.box, RS.cyl, RS.mat_simple, RS.mat_emit, RS.hexcol, RS.look_at, RS.link, RS.node, RS.principled, RS.add_modifier, RS.revolve, RS.new_mat,
)

COUNTER_Z = 1.0
ORIGIN_STAGE = Vector((40, 0, 1.2))

# where things are (render.py uses these too)
OWNER_AT = Vector((0.1, 0.62, 0))
JACK_AT = Vector((-0.1, -0.72, 0))
MAT_AT = Vector((0.0, 0.0, COUNTER_Z))           # the appraisal mat: items are laid here
CABINET_AT = Vector((1.55, 1.45, 0))              # the glass display cabinet (sold items go in)
DOOR_AT = Vector((-0.4, -2.3, 0))                  # the entrance


# ----------------------------------------------------------------------------- collections

@contextmanager
def group(name, parent=None):
    """Every object made inside the block goes into collection `name`."""
    sc = bpy.context.scene
    coll = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if coll.name not in [c.name for c in (parent or sc.collection).children]:
        (parent or sc.collection).children.link(coll)
    before = set(bpy.data.objects)
    yield coll
    for o in set(bpy.data.objects) - before:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        coll.objects.link(o)


def empty(name, loc, parent=None, size=0.1):
    e = link(bpy.data.objects.new(name, None))
    e.empty_display_size = size
    e.location = loc
    if parent:
        e.parent = parent
    return e


def parent_keep(child, parent):
    m = child.matrix_world.copy()
    child.parent = parent
    child.matrix_world = m


def sphere(name, r, loc, mat, scale=(1, 1, 1), segs=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=segs // 2, radius=r, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def torus(name, major, minor, loc, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, location=loc, rotation=rot, major_segments=48, minor_segments=12)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def blob(name, parts, mat, voxel=None, smooth=8):
    """A smooth organic shape: overlapping ellipsoids fused into one mesh (voxel remesh, then smoothed),
    baked at build time so it is an ordinary mesh you can sculpt or edit in Blender.
    parts = [(kind, (x, y, z), radius, (sx, sy, sz))]: an ellipsoid with half-sizes radius * (sx, sy, sz).
    kind is only a label ('BALL' / 'ELLIPSOID')."""
    objs = []
    smallest = min(r * min(s) for _, _, r, s in parts)
    for i, (_, co, r, size) in enumerate(parts):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=co)
        o = bpy.context.object
        o.scale = (r * size[0], r * size[1], r * size[2])
        objs.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.name = name
    o.data.name = name
    rm = add_modifier(o, 'REMESH', mode='VOXEL', voxel_size=voxel or max(0.003, min(0.01, smallest / 5)))
    sm = add_modifier(o, 'SMOOTH', factor=0.8, iterations=smooth)
    for mod in (rm, sm):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


# ----------------------------------------------------------------------------- materials

def mat_cloth(name, color, rough=0.85, sheen=0.5, fold_scale=6):
    """cloth with soft folds (a bump) so dark fabric still reads"""
    mat = mat_simple(name, color, rough=rough, sheen=sheen)
    nt = mat.node_tree
    b = principled(mat)
    noise = node(nt, 'ShaderNodeTexNoise', (-600, -300))
    noise.inputs['Scale'].default_value = fold_scale
    noise.inputs['Detail'].default_value = 2
    bump = node(nt, 'ShaderNodeBump', (-300, -300))
    bump.inputs['Strength'].default_value = 0.35
    nt.links.new(noise.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return mat


def mat_skin(name='Skin', color='#c98f6b'):
    mat = mat_simple(name, color, rough=0.55)
    b = principled(mat)
    for key, val in (('Subsurface Weight', 0.25), ('Subsurface Radius', (1.0, 0.35, 0.2))):
        try:
            b.inputs[key].default_value = val
        except (KeyError, TypeError):
            pass
    return mat


def mat_glass_pane(name='GlassPane'):
    mat = mat_simple(name, '#9fb8c0', rough=0.04)
    b = principled(mat)
    b.inputs['Alpha'].default_value = 0.04
    for attr, val in (('surface_render_method', 'DITHERED'), ('blend_method', 'BLEND')):
        if hasattr(mat, attr):
            try:
                setattr(mat, attr, val)
            except TypeError:
                pass
    return mat


def mat_felt():
    return mat_cloth('Felt', '#1d3b2c', rough=0.95, sheen=0.8, fold_scale=40)


def mat_paper_money():
    # berry notes: pale green-grey paper with darker print bands
    mat = mat_simple('Money', '#b9c2a0', rough=0.8)
    nt = mat.node_tree
    b = principled(mat)
    tc = node(nt, 'ShaderNodeTexCoord', (-800, 0))
    bands = node(nt, 'ShaderNodeTexWave', (-600, 0), wave_type='BANDS', bands_direction='X')
    bands.inputs['Scale'].default_value = 9
    nt.links.new(tc.outputs['Object'], bands.inputs['Vector'])
    col = RS.ramp(nt, [(0.3, hexcol('#8b9878')), (0.7, hexcol('#c7cfae'))], (-350, 0))
    nt.links.new(bands.outputs['Fac'], col.inputs['Fac'])
    nt.links.new(col.outputs['Color'], b.inputs['Base Color'])
    return mat


# ----------------------------------------------------------------------------- the room

def build_room(m):
    # floor, walls, ceiling beams
    box('Floor', (4.6, 4.6, 0.05), (0, -0.15, -0.025), m['planks_floor'], bevel=0)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 2.0, 1.45), rotation=(math.radians(90), 0, 0))
    w = bpy.context.object
    w.name = 'BackWall'
    w.scale = (4.6, 2.9, 1)
    w.data.materials.append(m['planks'])
    for side, x in (('L', -2.3), ('R', 2.3)):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, -0.15, 1.45), rotation=(math.radians(90), 0, math.radians(90)))
        sw = bpy.context.object
        sw.name = f'SideWall{side}'
        sw.scale = (4.6, 2.9, 1)
        sw.data.materials.append(m['wall'])
    box('Ceiling', (4.6, 4.6, 0.05), (0, -0.15, 2.9), m['dark_wood'], bevel=0)
    for i, y in enumerate((-1.6, -0.4, 0.8, 1.8)):
        box(f'Beam{i}', (4.6, 0.14, 0.18), (0, y, 2.8), m['dark_wood'])
    # wainscot along the back wall
    box('Wainscot', (4.6, 0.04, 0.9), (0, 1.97, 0.45), m['dark_wood'])


def build_counter(m):
    # the long counter: thick top, panelled front, a brass footrail on the customer side
    box('CounterTop', (2.6, 0.66, 0.06), (0, 0, COUNTER_Z - 0.03), m['wood'], bevel=0.012)
    box('CounterBody', (2.5, 0.56, COUNTER_Z - 0.06), (0, 0.02, (COUNTER_Z - 0.06) / 2), m['dark_wood'])
    for i in range(5):
        x = -1.0 + i * 0.5
        box(f'CounterPanel{i}', (0.4, 0.02, 0.62), (x, -0.27, 0.5), m['wood'], bevel=0.01)
    cyl('FootRail', 0.018, 2.5, (0, -0.42, 0.18), m['brass'], rot=(0, math.radians(90), 0), verts=16)
    for x in (-1.1, 0, 1.1):
        cyl(f'FootRailPost{x}', 0.012, 0.18, (x, -0.36, 0.09), m['brass'], verts=12)
    # the appraisal mat (dark green felt) where every item is laid
    box('AppraisalMat', (1.15, 0.42, 0.006), (MAT_AT.x, MAT_AT.y - 0.02, COUNTER_Z + 0.003), m['felt'], bevel=0.002)


def build_back_wall(m):
    rnd = random.Random(7)
    # three long shelves with curios, behind and to the right of the owner
    for row, z in enumerate((1.25, 1.7, 2.15)):
        box(f'Shelf{row}', (2.0, 0.3, 0.03), (0.75, 1.84, z), m['dark_wood'])
        x = -0.15
        while x < 1.65:
            kind = rnd.choice(('jar', 'box', 'books', 'dome', 'scroll', 'vase'))
            if kind == 'jar':
                h = 0.1 + rnd.random() * 0.12
                cyl(f'Jar{row}_{x:.2f}', 0.04 + rnd.random() * 0.03, h, (x, 1.82, z + 0.015 + h / 2), m['glass_dark'])
                x += 0.13
            elif kind == 'box':
                s = 0.08 + rnd.random() * 0.1
                box(f'Box{row}_{x:.2f}', (s * 1.4, s, s), (x + 0.04, 1.82, z + 0.015 + s / 2), rnd.choice((m['wood'], m['red_lacquer'], m['dark_wood'])))
                x += s * 1.4 + 0.06
            elif kind == 'books':
                for k in range(rnd.randint(3, 6)):
                    h = 0.16 + rnd.random() * 0.08
                    box(f'Book{row}_{x:.2f}_{k}', (0.03, 0.18, h), (x + k * 0.034, 1.82, z + 0.015 + h / 2), rnd.choice(m['books']), bevel=0.003)
                x += 0.25
            elif kind == 'dome':
                sphere(f'Helm{row}_{x:.2f}', 0.07, (x + 0.03, 1.82, z + 0.05), m['iron'], scale=(1, 1, 0.8))
                x += 0.17
            elif kind == 'scroll':
                cyl(f'Scroll{row}_{x:.2f}', 0.022, 0.24, (x + 0.1, 1.8, z + 0.04), m['paper'], rot=(0, math.radians(90), 0))
                x += 0.27
            else:
                bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.05, radius2=0.025, depth=0.18, location=(x + 0.03, 1.82, z + 0.105))
                v = bpy.context.object
                v.name = f'Vase{row}_{x:.2f}'
                bpy.ops.object.shade_smooth()
                v.data.materials.append(rnd.choice((m['celadon'], m['red_lacquer'], m['brass'])))
                x += 0.15
    # a katana rack on the left of the shelves (empty slot in the middle: room for the next blade)
    box('RackBack', (0.62, 0.04, 0.5), (-0.95, 1.95, 1.75), m['dark_wood'])
    for i, z in enumerate((1.6, 1.9)):
        for x in (-1.2, -0.7):
            box(f'RackPeg{i}{x}', (0.04, 0.1, 0.03), (x, 1.88, z), m['dark_wood'])
        if i == 0:
            cyl('RackSword', 0.014, 0.66, (-0.95, 1.86, z + 0.03), m['black_lacquer'], rot=(0, math.radians(90), 0), verts=12)
    # the mysterious door behind the owner: dark, iron-banded, a cold light leaking from under it
    door_x = -1.65
    box('BackDoor', (0.8, 0.06, 1.9), (door_x, 1.96, 0.95), m['dark_wood'])
    for z in (0.35, 1.0, 1.65):
        box(f'BackDoorBand{z}', (0.82, 0.07, 0.05), (door_x, 1.955, z), m['iron'])
    sphere('BackDoorKnob', 0.03, (door_x + 0.3, 1.91, 0.98), m['brass'])
    box('BackDoorGlow', (0.76, 0.01, 0.012), (door_x, 1.93, 0.006), m['door_glow'], bevel=0)
    under = bpy.data.lights.new('BackDoorLeak', 'AREA')
    under.energy = 6
    under.color = (0.45, 0.6, 1.0)
    under.size = 0.7
    lo = link(bpy.data.objects.new('BackDoorLeak', under))
    lo.location = (door_x, 1.88, 0.02)
    lo.rotation_euler = (math.radians(180), 0, 0)
    # wall clock above the counter, a little left of the owner
    cyl('ClockRim', 0.2, 0.05, (-0.45, 1.95, 2.25), m['brass'], rot=(math.radians(90), 0, 0), verts=48)
    cyl('ClockFace', 0.18, 0.052, (-0.45, 1.95, 2.25), m['paper'], rot=(math.radians(90), 0, 0), verts=48)
    for i in range(12):
        a = i * math.tau / 12
        box(f'ClockTick{i}', (0.008, 0.004, 0.025), (-0.45 + 0.155 * math.sin(a), 1.92, 2.25 + 0.155 * math.cos(a)), m['black'], bevel=0)
        bpy.context.object.rotation_euler.y = -a
    hour = box('ClockHour', (0.012, 0.004, 0.09), (-0.45, 1.918, 2.25), m['black'], bevel=0)
    minute = box('ClockMinute', (0.008, 0.004, 0.13), (-0.45, 1.916, 2.25), m['black'], bevel=0)
    for hand, length in ((hour, 0.09), (minute, 0.13)):
        # pivot at the clock centre
        for v in hand.data.vertices:
            v.co.z += length / 2
    hour.rotation_euler.y = math.radians(-305)
    minute.rotation_euler.y = math.radians(-60)


def build_cabinet(m):
    """Glass display cabinet: where sold items end up. Its own light comes on in the closing shot."""
    x, y = CABINET_AT.x, CABINET_AT.y
    box('CabinetBase', (0.62, 0.5, 0.8), (x, y, 0.4), m['dark_wood'])
    box('CabinetTop', (0.66, 0.54, 0.04), (x, y, 1.82), m['dark_wood'])
    for dx in (-0.3, 0.3):
        for dy in (-0.23, 0.23):
            box(f'CabinetPost{dx}{dy}', (0.03, 0.03, 1.0), (x + dx, y + dy, 1.3), m['dark_wood'])
    for name, size, loc in (
        ('CabinetGlassFront', (0.58, 0.006, 0.98), (x, y - 0.23, 1.3)),
        ('CabinetGlassSide', (0.006, 0.44, 0.98), (x - 0.3, y, 1.3)),
    ):
        box(name, size, loc, m['glass_pane'], bevel=0)
    box('CabinetStandBack', (0.5, 0.03, 0.12), (x, y + 0.12, 1.0), m['felt'])
    for dx in (-0.16, 0.16):
        box(f'CabinetPeg{dx}', (0.03, 0.08, 0.025), (x + dx, y + 0.08, 1.06), m['brass'])
    cab = bpy.data.lights.new('CabinetLight', 'SPOT')
    cab.energy = 0  # render.py fades it on
    cab.color = (1.0, 0.85, 0.6)
    cab.spot_size = math.radians(80)
    cab.shadow_soft_size = 0.05
    co = link(bpy.data.objects.new('CabinetLight', cab))
    co.location = (x, y, 1.76)
    look_at(co, (x, y, 0.9))


def build_entrance(m):
    """The shop door behind Jack: a lit window (night outside), a brass bell."""
    x, y = DOOR_AT.x, DOOR_AT.y
    box('DoorFrameL', (0.08, 0.12, 2.1), (x - 0.5, y, 1.05), m['dark_wood'])
    box('DoorFrameR', (0.08, 0.12, 2.1), (x + 0.5, y, 1.05), m['dark_wood'])
    box('DoorFrameTop', (1.08, 0.12, 0.1), (x, y, 2.12), m['dark_wood'])
    box('Door', (0.92, 0.05, 2.05), (x, y + 0.02, 1.025), m['wood'])
    box('DoorWindow', (0.6, 0.06, 0.8), (x, y + 0.02, 1.45), m['night_window'], bevel=0)
    for z in (1.45,):
        box('DoorWindowBarV', (0.03, 0.065, 0.8), (x, y + 0.02, z), m['dark_wood'], bevel=0)
        box('DoorWindowBarH', (0.6, 0.065, 0.03), (x, y + 0.02, z), m['dark_wood'], bevel=0)
    # the bell on a curled bracket
    box('BellBracket', (0.02, 0.16, 0.02), (x + 0.3, y + 0.1, 2.25), m['iron'])
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.045, radius2=0.015, depth=0.07, location=(x + 0.3, y + 0.17, 2.19))
    bell = bpy.context.object
    bell.name = 'Bell'
    bpy.ops.object.shade_smooth()
    bell.data.materials.append(m['brass'])
    # moonlight through the door window: cool rim light on Jack's back
    moon = bpy.data.lights.new('DoorMoon', 'AREA')
    moon.energy = 70
    moon.color = (0.55, 0.7, 1.0)
    moon.size = 0.7
    mo = link(bpy.data.objects.new('DoorMoon', moon))
    mo.location = (x, y + 0.15, 1.6)
    look_at(mo, (JACK_AT.x, JACK_AT.y, 1.4))


def build_counter_props(m):
    """Cash register, brass scale, magnifying glass, ledger, money stack."""
    # brass cash register (left end of the counter)
    rx, ry = -1.0, 0.12
    box('RegisterBody', (0.36, 0.3, 0.2), (rx, ry, COUNTER_Z + 0.1), m['brass'], bevel=0.015)
    box('RegisterTop', (0.36, 0.2, 0.14), (rx, ry + 0.05, COUNTER_Z + 0.27), m['brass'], bevel=0.015)
    bpy.data.objects['RegisterTop'].rotation_euler.x = math.radians(-18)
    box('RegisterSign', (0.24, 0.02, 0.08), (rx, ry + 0.1, COUNTER_Z + 0.4), m['black'], bevel=0.005)
    for i in range(3):
        for j in range(4):
            cyl(f'RegisterKey{i}{j}', 0.012, 0.02, (rx - 0.1 + j * 0.065, ry - 0.08 + i * 0.045, COUNTER_Z + 0.2 + i * 0.012), m['paper'], verts=12)
    box('RegisterDrawer', (0.38, 0.3, 0.06), (rx, ry - 0.01, COUNTER_Z + 0.03), m['dark_wood'], bevel=0.006)
    # brass balance scale (right side)
    sx, sy = 0.95, 0.1
    cyl('ScaleBase', 0.08, 0.03, (sx, sy, COUNTER_Z + 0.015), m['dark_wood'], verts=32)
    cyl('ScalePost', 0.01, 0.3, (sx, sy, COUNTER_Z + 0.18), m['brass'], verts=12)
    cyl('ScaleBeam', 0.007, 0.36, (sx, sy, COUNTER_Z + 0.33), m['brass'], rot=(0, math.radians(90), 0), verts=12)
    for dx in (-0.17, 0.17):
        cyl(f'ScalePan{dx}', 0.06, 0.008, (sx + dx, sy, COUNTER_Z + 0.16), m['brass'], verts=32)
        for k in range(3):
            a = k * math.tau / 3
            cyl(f'ScaleString{dx}{k}', 0.0012, 0.17, (sx + dx + 0.03 * math.cos(a), sy + 0.03 * math.sin(a), COUNTER_Z + 0.245), m['iron'], verts=6)
    # magnifying glass lying on the mat's corner
    mg = (0.42, -0.16, COUNTER_Z + 0.012)
    torus('LoupeRim', 0.045, 0.006, mg, m['brass'])
    cyl('LoupeLens', 0.043, 0.004, mg, m['glass_pane'], verts=32)
    cyl('LoupeHandle', 0.009, 0.12, (mg[0] + 0.1, mg[1] - 0.03, mg[2]), m['dark_wood'], rot=(0, math.radians(90), math.radians(-16)), verts=12)
    # ledger and a pen
    box('Ledger', (0.3, 0.22, 0.03), (0.55, 0.2, COUNTER_Z + 0.015), m['red_lacquer'], bevel=0.004)
    box('LedgerPages', (0.29, 0.2, 0.032), (0.555, 0.2, COUNTER_Z + 0.016), m['paper'], bevel=0.002)
    bpy.data.objects['Ledger'].rotation_euler.z = math.radians(-8)
    bpy.data.objects['LedgerPages'].rotation_euler.z = math.radians(-8)
    cyl('Pen', 0.005, 0.16, (0.5, 0.06, COUNTER_Z + 0.006), m['black_lacquer'], rot=(0, math.radians(90), math.radians(20)), verts=8)
    # the money (render.py slides it across in the deal shot)
    money = empty('Money', (0.45, 0.32, COUNTER_Z))
    for i in range(4):
        b = box(f'MoneyStack{i}', (0.16, 0.08, 0.05), (0.45 + (i % 2) * 0.17, 0.32 + (i // 2) * 0.09, COUNTER_Z + 0.025), m['money'], bevel=0.003)
        band = box(f'MoneyBand{i}', (0.03, 0.082, 0.052), b.location, m['band'], bevel=0.001)
        parent_keep(b, money)
        parent_keep(band, money)


def build_lamps(m):
    """Two warm pendant lamps over the counter (the key lights) and a dim fill."""
    lights = []
    for i, x in enumerate((-0.55, 0.65)):
        z = 2.05
        cyl(f'LampCord{i}', 0.005, 2.8 - z, (x, 0.05, (2.8 + z) / 2 + 0.08), m['black'], verts=8)
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.2, radius2=0.05, depth=0.16, location=(x, 0.05, z))
        shade = bpy.context.object
        shade.name = f'LampShade{i}'
        add_modifier(shade, 'SOLIDIFY', thickness=0.004)
        bpy.ops.object.shade_smooth()
        shade.data.materials.append(m['lamp_shade'])
        sphere(f'LampBulb{i}', 0.04, (x, 0.05, z - 0.05), m['bulb'])
        spot = bpy.data.lights.new(f'LampLight{i}', 'SPOT')
        spot.energy = 260
        spot.color = (1.0, 0.7, 0.42)
        spot.spot_size = math.radians(95)
        spot.spot_blend = 0.7
        spot.shadow_soft_size = 0.06
        so = link(bpy.data.objects.new(f'LampLight{i}', spot))
        so.location = (x, 0.05, z - 0.08)
        so.rotation_euler = (0, 0, 0)
        so.rotation_euler.x = math.radians(0)
        look_at(so, (x, 0.05, 0))
        lights.append(so)
    fill = bpy.data.lights.new('Fill', 'AREA')
    fill.energy = 40
    fill.color = (1.0, 0.78, 0.6)
    fill.size = 3
    fo = link(bpy.data.objects.new('Fill', fill))
    fo.location = (0.5, -1.6, 2.4)
    look_at(fo, (0, 0.4, 1.0))
    return lights


# ----------------------------------------------------------------------------- the owner

def build_owner(m):
    """Old appraiser on a high stool behind the counter: bald crown, grey hair and beard, round glasses
    that catch the lamp light (his eyes are never seen). Arms hang from shoulder pivots render.py animates.

    Rig (empties): OwnerRoot > OwnerSpine > OwnerHead, OwnerArmL / OwnerArmR."""
    root = empty('OwnerRoot', OWNER_AT, size=0.3)
    spine = empty('OwnerSpine', (0, 0, 0.78), root)            # hips, the lean pivot
    # body: shirt + waistcoat as one smooth shape, seated, facing -Y
    body = blob('OwnerBody', [
        ('ELLIPSOID', (0, 0, 0.3), 0.2, (1.0, 0.72, 1.3)),       # chest
        ('ELLIPSOID', (0, -0.02, 0.12), 0.2, (1.05, 0.85, 0.8)), # belly
        ('ELLIPSOID', (0, 0.02, 0.0), 0.2, (1.1, 0.9, 0.6)),     # hips on the stool
        ('BALL', (-0.17, 0.0, 0.46), 0.085, (1, 1, 1)),          # shoulders
        ('BALL', (0.17, 0.0, 0.46), 0.085, (1, 1, 1)),
        ('BALL', (0, 0.0, 0.57), 0.06, (1, 1, 1)),               # neck base
    ], m['waistcoat'])
    body.parent = spine
    # shirt collar and a bow tie
    blob('OwnerCollar', [('ELLIPSOID', (0, -0.04, 0.55), 0.09, (1.1, 0.8, 0.5))], m['shirt']).parent = spine
    tie = box('OwnerTie', (0.08, 0.02, 0.035), (0, -0.115, 0.55), m['red_lacquer'], bevel=0.008)
    tie.parent = spine
    # gold buttons down the waistcoat
    for i in range(3):
        b = sphere(f'OwnerButton{i}', 0.012, (0, -0.205 + i * 0.012, 0.38 - i * 0.1), m['brass'], segs=12)
        b.parent = spine
    # head
    head = empty('OwnerHead', (0, -0.02, 0.66), spine)
    sk = m['skin']
    sphere('OwnerSkull', 0.12, (0, 0, 0.07), sk, scale=(0.92, 1.0, 1.08)).parent = head
    sphere('OwnerNose', 0.028, (0, -0.118, 0.055), sk, scale=(0.8, 1.1, 1.2), segs=16).parent = head
    for sx in (-1, 1):
        sphere(f'OwnerEar{sx}', 0.03, (sx * 0.11, 0.005, 0.06), sk, scale=(0.5, 1, 1.3), segs=16).parent = head
    hair = blob('OwnerHair', [
        ('ELLIPSOID', (-0.09, 0.03, 0.08), 0.07, (0.6, 1.0, 1.0)),
        ('ELLIPSOID', (0.09, 0.03, 0.08), 0.07, (0.6, 1.0, 1.0)),
        ('ELLIPSOID', (0, 0.09, 0.07), 0.09, (1.2, 0.6, 0.9)),
    ], m['grey_hair'])
    hair.parent = head
    beard = blob('OwnerBeard', [
        ('ELLIPSOID', (0, -0.085, -0.03), 0.09, (1.0, 0.7, 1.0)),
        ('ELLIPSOID', (0, -0.08, -0.1), 0.07, (0.75, 0.6, 1.0)),
        ('ELLIPSOID', (-0.07, -0.05, 0.0), 0.06, (0.6, 0.8, 1.0)),
        ('ELLIPSOID', (0.07, -0.05, 0.0), 0.06, (0.6, 0.8, 1.0)),
    ], m['grey_hair'])
    beard.parent = head
    mous = blob('OwnerMoustache', [
        ('ELLIPSOID', (-0.03, -0.12, 0.02), 0.035, (1.2, 0.6, 0.5)),
        ('ELLIPSOID', (0.03, -0.12, 0.02), 0.035, (1.2, 0.6, 0.5)),
    ], m['grey_hair'])
    mous.parent = head
    for sx in (-1, 1):
        brow = blob(f'OwnerBrow{"L" if sx < 0 else "R"}', [('ELLIPSOID', (sx * 0.045, -0.112, 0.115), 0.03, (1.3, 0.5, 0.45))], m['grey_hair'])
        brow.parent = head
    # round glasses: brass rims, lenses that glare white in the lamp light
    for sx in (-1, 1):
        r = torus(f'OwnerGlassRim{sx}', 0.03, 0.0035, (sx * 0.042, -0.125, 0.075), m['brass'], rot=(math.radians(90), 0, 0))
        r.parent = head
        lens = cyl(f'OwnerGlassLens{sx}', 0.029, 0.003, (sx * 0.042, -0.126, 0.075), m['lens'], rot=(math.radians(90), 0, 0))
        lens.parent = head
        arm = box(f'OwnerGlassArm{sx}', (0.003, 0.12, 0.003), (sx * 0.075, -0.07, 0.08), m['brass'], bevel=0)
        arm.parent = head
    box('OwnerGlassBridge', (0.024, 0.003, 0.003), (0, -0.126, 0.082), m['brass'], bevel=0).parent = head
    # arms from shoulder pivots, forearms resting toward the counter, hands on the counter edge
    arms = {}
    for side, sx in (('L', -1), ('R', 1)):
        sh = empty(f'OwnerArm{side}', (sx * 0.19, 0.0, 0.45), spine)
        # upper arm hangs down, forearm reaches forward (-Y) toward the counter
        sleeve = blob(f'OwnerSleeve{side}', [
            ('ELLIPSOID', (sx * 0.02, -0.02, -0.1), 0.055, (0.9, 0.9, 2.0)),
            ('ELLIPSOID', (sx * 0.0, -0.15, -0.17), 0.05, (0.85, 2.5, 0.85)),
        ], m['shirt'])
        sleeve.parent = sh
        hand = blob(f'OwnerHand{side}', [
            ('ELLIPSOID', (sx * -0.01, -0.31, -0.19), 0.05, (0.9, 1.3, 0.45)),
            ('ELLIPSOID', (sx * 0.035, -0.29, -0.19), 0.02, (0.6, 1.0, 0.6)),
        ], sk)
        hand.parent = sh
        arms[side] = sh
    # the stool
    cyl('OwnerStoolSeat', 0.2, 0.05, (OWNER_AT.x, OWNER_AT.y + 0.02, 0.62), m['dark_wood'])
    for k in range(3):
        a = k * math.tau / 3
        cyl(f'OwnerStoolLeg{k}', 0.018, 0.62, (OWNER_AT.x + 0.13 * math.cos(a), OWNER_AT.y + 0.02 + 0.13 * math.sin(a), 0.31), m['dark_wood'], verts=12)
    return {'root': root, 'spine': spine, 'head': head, 'arms': arms}


# ----------------------------------------------------------------------------- Jack

def build_jack(m):
    """Jack: a tall hooded traveller in a long coat. The hood's opening is a void; his face is never lit.

    Rig (empties): JackRoot > JackSpine > JackHead, JackArmL / JackArmR."""
    root = empty('JackRoot', JACK_AT, size=0.3)
    # Jack's front is local +Y: he faces the owner
    spine = empty('JackSpine', (0, 0, 0.95), root)
    coat = m['coat']
    # long coat: a flared cone from the shoulders to the boots, then the torso blob on top
    prof = [(0.36, -0.93), (0.33, -0.6), (0.26, -0.2), (0.22, 0.2), (0.2, 0.45), (0.16, 0.56), (0.08, 0.62), (0.0, 0.63)]
    skirt = revolve('JackCoat', prof, segs=64)
    add_modifier(skirt, 'SOLIDIFY', thickness=0.01)
    skirt.data.materials.append(coat)
    skirt.parent = spine
    skirt.scale = (1.0, 0.72, 1.0)
    # coat folds: wobble the hem
    for v in skirt.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        k = max(0.0, (-v.co.z + 0.2) / 1.1)
        v.co.x += 0.025 * math.sin(a * 7) * k * math.cos(a)
        v.co.y += 0.025 * math.sin(a * 7) * k * math.sin(a)
    blob('JackShoulders', [
        ('ELLIPSOID', (0, 0, 0.45), 0.22, (1.15, 0.7, 0.55)),
        ('BALL', (-0.2, 0, 0.48), 0.1, (1, 1, 1)),
        ('BALL', (0.2, 0, 0.48), 0.1, (1, 1, 1)),
    ], coat).parent = spine
    # short shoulder cape
    cape = revolve('JackCape', [(0.27, 0.32), (0.25, 0.45), (0.17, 0.57), (0.1, 0.62)], segs=64)
    add_modifier(cape, 'SOLIDIFY', thickness=0.012)
    cape.data.materials.append(coat)
    cape.scale = (1.05, 0.8, 1.0)
    cape.parent = spine
    # belt and a satchel
    t = torus('JackBelt', 0.215, 0.018, (0, 0, 0.08), m['leather'])
    t.scale = (1.0, 0.74, 1.0)
    t.parent = spine
    box('JackBuckle', (0.05, 0.012, 0.04), (0, 0.16, 0.08), m['brass'], bevel=0.004).parent = spine
    box('JackSatchel', (0.14, 0.07, 0.16), (0.22, 0.02, -0.06), m['leather'], bevel=0.015).parent = spine
    # boots peeking out under the coat
    for sx in (-1, 1):
        sphere(f'JackBoot{sx}', 0.07, (sx * 0.1, 0.06, -0.92), m['leather'], scale=(0.8, 1.5, 0.6)).parent = spine
    # head + hood: the hood is a shell; inside it a black void where the face should be
    head = empty('JackHead', (0, 0.01, 0.74), spine)
    hood = sphere('JackHood', 0.155, (0, 0, 0.0), coat, scale=(1.0, 1.15, 1.18), segs=48)
    hood.parent = head
    # pull the hood forward into a peak over the face
    for v in hood.data.vertices:
        if v.co.y > 0 and v.co.z > -0.02:
            v.co.y += 0.05 * (v.co.z + 0.02) / 0.16
            v.co.z += 0.02 * (v.co.y / 0.2)
    void = sphere('JackFaceVoid', 0.12, (0, 0.13, -0.02), m['void'], scale=(0.78, 0.45, 0.95), segs=32)
    void.parent = head
    # hood rim (a soft lip around the opening)
    rim = torus('JackHoodRim', 0.105, 0.022, (0, 0.165, -0.01), coat, rot=(math.radians(90) - math.radians(12), 0, 0))
    rim.scale = (0.85, 1.0, 1.12)
    rim.parent = head
    # two faint eye glints in the dark (strength 0 by default; render.py can light them)
    eyes = []
    for sx in (-1, 1):
        e = sphere(f'JackEye{sx}', 0.006, (sx * 0.035, 0.175, 0.0), m['jack_eyes'], segs=12)
        e.parent = head
        eyes.append(e)
    # arms: sleeves and gloved hands, from shoulder pivots, resting forward toward the counter
    arms = {}
    for side, sx in (('L', -1), ('R', 1)):
        sh = empty(f'JackArm{side}', (sx * 0.23, 0.0, 0.47), spine)
        blob(f'JackSleeve{side}', [
            ('ELLIPSOID', (sx * 0.02, 0.03, -0.17), 0.085, (0.8, 0.8, 2.0)),
            ('ELLIPSOID', (sx * 0.01, 0.2, -0.34), 0.075, (0.75, 1.9, 0.8)),
        ], coat).parent = sh
        blob(f'JackGlove{side}', [
            ('ELLIPSOID', (sx * 0.005, 0.4, -0.38), 0.05, (0.85, 1.3, 0.5)),
            ('ELLIPSOID', (sx * -0.03, 0.38, -0.36), 0.022, (0.6, 1.0, 0.6)),
        ], m['leather']).parent = sh
        arms[side] = sh
    return {'root': root, 'spine': spine, 'head': head, 'arms': arms, 'eyes': eyes}


# ----------------------------------------------------------------------------- origin-story stage

def build_origin_stage(m):
    """A dark void far from the shop: the item floats here while its history is told.
    Rim lights, a faint floor glow and drifting embers (render.py moves the embers)."""
    o = ORIGIN_STAGE
    for name, loc, col, energy in (
        ('OriginRimL', (o.x - 1.4, o.y + 0.9, o.z + 0.9), (0.55, 0.7, 1.0), 260),
        ('OriginRimR', (o.x + 1.4, o.y + 0.9, o.z + 0.5), (1.0, 0.75, 0.45), 200),
        ('OriginKey', (o.x + 0.2, o.y - 1.4, o.z + 1.2), (1.0, 0.92, 0.85), 70),
    ):
        L = bpy.data.lights.new(name, 'AREA')
        L.energy = energy
        L.color = col
        L.size = 0.6
        lo = link(bpy.data.objects.new(name, L))
        lo.location = loc
        look_at(lo, o)
    rnd = random.Random(11)
    embers = []
    for i in range(70):
        e = sphere(f'Ember{i}', 0.004 + rnd.random() * 0.006, (o.x + (rnd.random() - 0.5) * 2.4, o.y + (rnd.random() - 0.2) * 2.0, o.z - 0.6 + rnd.random() * 1.8), m['ember'], segs=8)
        embers.append(e)
    return {'embers': embers}


# ----------------------------------------------------------------------------- cameras

CAMERAS = {
    # name: (location, look-at target, lens mm, f-stop for depth of field or None)
    'CAM_Establish': ((1.75, -2.05, 1.95), (-0.15, 0.45, 1.15), 22, None),
    'CAM_Owner': ((-0.2, -0.45, 1.42), (0.08, 0.6, 1.42), 38, 2.0),       # over Jack's shoulder, onto the owner
    'CAM_Jack': ((0.38, 0.42, 1.36), (-0.1, -0.72, 1.55), 30, 2.0),        # over the owner's shoulder, onto Jack
    'CAM_Item': ((0.05, -0.38, 1.28), (-0.02, -0.03, 1.025), 40, 3.2),      # close above the mat, onto the guard
    'CAM_Deal': ((0.05, -0.55, 1.75), (0.1, 0.12, 1.0), 32, 4.0),          # high over the counter: money and item change hands
    'CAM_Cabinet': ((1.25, 0.35, 1.45), (CABINET_AT.x, CABINET_AT.y, 1.12), 40, 2.8),
    'CAM_Origin': ((ORIGIN_STAGE.x + 0.0, ORIGIN_STAGE.y - 1.6, ORIGIN_STAGE.z + 0.15), (ORIGIN_STAGE.x, ORIGIN_STAGE.y, ORIGIN_STAGE.z), 45, None),
}


def build_cameras():
    out = {}
    for name, (loc, target, lens, fstop) in CAMERAS.items():
        cd = bpy.data.cameras.new(name)
        cd.lens = lens
        cd.clip_start = 0.02
        cam = link(bpy.data.objects.new(name, cd))
        cam.location = loc
        look_at(cam, target)
        if fstop:
            cd.dof.use_dof = True
            cd.dof.aperture_fstop = fstop
            cd.dof.focus_distance = (Vector(target) - Vector(loc)).length
        out[name] = cam
    return out


# ----------------------------------------------------------------------------- everything

def materials():
    return {
        'wood': RS.mat_wood(),
        'dark_wood': RS.mat_wood('DarkWood', dark=True),
        'planks': RS.mat_planks(),
        'planks_floor': RS.mat_planks(),
        'wall': RS.mat_wall(),
        'brass': mat_simple('Brass', '#b08a3e', rough=0.3, metal=1),
        'iron': mat_simple('Iron', '#3a3836', rough=0.45, metal=1),
        'black': mat_simple('BlackPaint', '#141210', rough=0.6),
        'black_lacquer': mat_simple('BlackLacquer', '#0c0b0b', rough=0.2),
        'red_lacquer': mat_simple('RedLacquer', '#6e1414', rough=0.3),
        'celadon': mat_simple('Celadon', '#7f9c8a', rough=0.25),
        'paper': mat_simple('Paper', '#e9dcc0', rough=0.85),
        'glass_dark': RS.mat_glass('#2e4442'),
        'glass_pane': mat_glass_pane(),
        'felt': mat_felt(),
        'money': mat_paper_money(),
        'band': mat_simple('MoneyBand', '#7a1f1a', rough=0.6),
        'books': [mat_simple(f'Book{i}', c, rough=0.7) for i, c in enumerate(('#4a1c14', '#1f2f3a', '#3a3018', '#2a2a2a', '#5a3a1a'))],
        'lamp_shade': mat_simple('LampShade', '#1d3a2a', rough=0.4, metal=0.3),
        'bulb': mat_emit('Bulb', '#ffd9a0', 25),
        'door_glow': mat_emit('DoorGlow', '#7fa0ff', 18),
        'night_window': mat_emit('NightWindow', '#3a5a9a', 3.0),
        # the owner
        'skin': mat_skin(),
        'grey_hair': mat_cloth('GreyHair', '#b9b4ad', rough=0.8, sheen=0.15, fold_scale=60),
        'waistcoat': mat_cloth('Waistcoat', '#4a1e1a', rough=0.7, sheen=0.1),
        'shirt': mat_cloth('Shirt', '#d9d2c3', rough=0.85, sheen=0.05),
        'lens': mat_simple('Lens', '#e8eef2', rough=0.02, metal=0.6),
        # Jack
        'coat': mat_cloth('Coat', '#121318', rough=0.85, sheen=0.12),
        'leather': mat_simple('Leather', '#1c140f', rough=0.45),
        'void': mat_simple('Void', '#000000', rough=1.0),
        'jack_eyes': mat_emit('JackEyes', '#9fe8ff', 0),
        # origin stage
        'ember': mat_emit('Ember', '#ffb060', 30),
    }


def build_world(scene, fog=0.0):
    world = bpy.data.worlds.new('World')
    scene.world = world
    try:
        world.use_nodes = True
    except Exception:
        pass
    nt = world.node_tree
    bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (0.006, 0.006, 0.009, 1)
    # a little haze so the lamp light shows in the air
    if fog:
        out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD')
        vol = nt.nodes.new('ShaderNodeVolumeScatter')
        vol.inputs['Density'].default_value = fog
        nt.links.new(vol.outputs['Volume'], out.inputs['Volume'])


def build():
    RS.clean()
    scene = bpy.context.scene
    scene.name = 'PawnShop'
    m = materials()
    build_world(scene)
    with group('Shop'):
        build_room(m)
        build_counter(m)
        build_back_wall(m)
        build_cabinet(m)
        build_entrance(m)
    with group('Props'):
        build_counter_props(m)
    with group('Lights'):
        build_lamps(m)
    with group('Owner'):
        build_owner(m)
    with group('Jack'):
        build_jack(m)
    with group('OriginStage'):
        build_origin_stage(m)
    with group('Cameras'):
        cams = build_cameras()
    scene.camera = cams['CAM_Establish']
    with group('Items'):
        pass
    return scene

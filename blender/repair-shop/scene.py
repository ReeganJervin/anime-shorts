"""Anime Repair Shop: the workshop and the straw hat, built entirely from code (no downloaded models).

Used by render.py. Units are metres; the bench top is z = 0 and the hat sits at the origin.
"""
import math
import random

import bpy
from mathutils import Vector

TEAR_ANGLE = math.radians(-62)   # where the brim is torn (toward the camera, front-right)
TEAR_WIDTH = math.radians(3.2)
BRIM_IN, BRIM_OUT = 0.104, 0.245
STITCHES = 7


# ----------------------------------------------------------------------------- helpers

def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def mesh_obj(name, verts, faces):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    return link(bpy.data.objects.new(name, me))


def node(nt, kind, loc=(0, 0), **props):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in props.items():
        setattr(n, k, v)
    return n


def principled(mat):
    return next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


def new_mat(name):
    mat = bpy.data.materials.new(name)
    try:
        mat.use_nodes = True
    except Exception:
        pass
    return mat


def ramp(nt, colors, loc=(0, 0)):
    r = node(nt, 'ShaderNodeValToRGB', loc)
    els = r.color_ramp.elements
    while len(els) < len(colors):
        els.new(0.5)
    for el, (pos, col) in zip(els, colors):
        el.position = pos
        el.color = (*col, 1)
    return r


def hexcol(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v ** 2.2 for v in c)  # sRGB -> linear (close enough)


def add_modifier(obj, kind, **props):
    m = obj.modifiers.new(kind.lower(), kind)
    for k, v in props.items():
        setattr(m, k, v)
    return m


def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


# ----------------------------------------------------------------------------- materials

def mat_straw(crown=False):
    mat = new_mat('StrawCrown' if crown else 'Straw')
    nt = mat.node_tree
    bsdf = principled(mat)
    tc = node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    # coiled braid: rings around the hat's axis, broken up by noise
    rings = node(nt, 'ShaderNodeTexWave', (-900, 120), wave_type='RINGS', rings_direction='Z', wave_profile='SAW')
    if crown:
        # coils stacked up the crown: horizontal bands (they turn into rings on the dome top)
        rings.wave_type = 'BANDS'
        rings.bands_direction = 'Z'
    rings.inputs['Scale'].default_value = 24
    rings.inputs['Distortion'].default_value = 1.4
    rings.inputs['Detail'].default_value = 3
    # the weave: fine stripes across the rings
    weave = node(nt, 'ShaderNodeTexWave', (-900, -160), wave_type='BANDS', bands_direction='X')
    weave.inputs['Scale'].default_value = 260
    weave.inputs['Distortion'].default_value = 6
    noise = node(nt, 'ShaderNodeTexNoise', (-900, -420))
    noise.inputs['Scale'].default_value = 40
    nt.links.new(tc.outputs['Object'], rings.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], weave.inputs['Vector'])
    nt.links.new(tc.outputs['Object'], noise.inputs['Vector'])
    mix = node(nt, 'ShaderNodeMath', (-650, 0), operation='MULTIPLY')
    nt.links.new(rings.outputs['Fac'], mix.inputs[0])
    nt.links.new(weave.outputs['Fac'], mix.inputs[1])
    add = node(nt, 'ShaderNodeMath', (-480, 0), operation='ADD')
    nt.links.new(mix.outputs[0], add.inputs[0])
    sc = node(nt, 'ShaderNodeMath', (-480, -200), operation='MULTIPLY')
    nt.links.new(noise.outputs['Fac'], sc.inputs[0])
    sc.inputs[1].default_value = 0.45
    nt.links.new(sc.outputs[0], add.inputs[1])
    col = ramp(nt, [(0.0, hexcol('#7d5b22')), (0.35, hexcol('#c79a45')), (0.7, hexcol('#e8c875')), (1.0, hexcol('#f6e3a6'))], (-280, 120))
    nt.links.new(add.outputs[0], col.inputs['Fac'])
    nt.links.new(col.outputs['Color'], bsdf.inputs['Base Color'])
    bump = node(nt, 'ShaderNodeBump', (-280, -250))
    bump.inputs['Strength'].default_value = 0.55
    bump.inputs['Distance'].default_value = 0.002
    nt.links.new(add.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    bsdf.inputs['Roughness'].default_value = 0.62
    try:
        bsdf.inputs['Sheen Weight'].default_value = 0.25
    except KeyError:
        pass
    return mat


def mat_simple(name, color, rough=0.5, metal=0.0, sheen=0.0):
    mat = new_mat(name)
    b = principled(mat)
    b.inputs['Base Color'].default_value = (*hexcol(color), 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if sheen:
        try:
            b.inputs['Sheen Weight'].default_value = sheen
        except KeyError:
            pass
    return mat


def mat_cloth_red():
    mat = mat_simple('RedBand', '#b3161c', rough=0.78, sheen=0.6)
    nt = mat.node_tree
    b = principled(mat)
    tc = node(nt, 'ShaderNodeTexCoord', (-700, -200))
    weave = node(nt, 'ShaderNodeTexWave', (-500, -200), wave_type='BANDS', bands_direction='Z')
    weave.inputs['Scale'].default_value = 400
    nt.links.new(tc.outputs['Object'], weave.inputs['Vector'])
    bump = node(nt, 'ShaderNodeBump', (-250, -200))
    bump.inputs['Strength'].default_value = 0.2
    nt.links.new(weave.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return mat


def mat_wood(name='Wood', dark=False):
    mat = new_mat(name)
    nt = mat.node_tree
    b = principled(mat)
    tc = node(nt, 'ShaderNodeTexCoord', (-1100, 0))
    mapping = node(nt, 'ShaderNodeMapping', (-900, 0))
    mapping.inputs['Scale'].default_value = (0.18, 1, 1)
    nt.links.new(tc.outputs['Object'], mapping.inputs['Vector'])
    grain = node(nt, 'ShaderNodeTexWave', (-700, 100), wave_type='BANDS', bands_direction='Y')
    grain.inputs['Scale'].default_value = 22
    grain.inputs['Distortion'].default_value = 3.5
    grain.inputs['Detail'].default_value = 4
    grain.inputs['Detail Scale'].default_value = 1.5
    nt.links.new(mapping.outputs['Vector'], grain.inputs['Vector'])
    noise = node(nt, 'ShaderNodeTexNoise', (-700, -200))
    noise.inputs['Scale'].default_value = 3
    noise.inputs['Detail'].default_value = 6
    nt.links.new(mapping.outputs['Vector'], noise.inputs['Vector'])
    mix = node(nt, 'ShaderNodeMath', (-480, 0), operation='ADD')
    nt.links.new(grain.outputs['Fac'], mix.inputs[0])
    nt.links.new(noise.outputs['Fac'], mix.inputs[1])
    half = node(nt, 'ShaderNodeMath', (-330, 0), operation='MULTIPLY')
    half.inputs[1].default_value = 0.5
    nt.links.new(mix.outputs[0], half.inputs[0])
    cols = [(0.0, hexcol('#2b160b')), (0.45, hexcol('#5a321a')), (0.75, hexcol('#7d4a26')), (1.0, hexcol('#9a6134'))]
    if dark:
        cols = [(0.0, hexcol('#1a0e08')), (0.5, hexcol('#32190d')), (1.0, hexcol('#4a2a16'))]
    col = ramp(nt, cols, (-180, 120))
    nt.links.new(half.outputs[0], col.inputs['Fac'])
    nt.links.new(col.outputs['Color'], b.inputs['Base Color'])
    bump = node(nt, 'ShaderNodeBump', (-180, -200))
    bump.inputs['Strength'].default_value = 0.25
    nt.links.new(half.outputs[0], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.48
    return mat


def mat_wall():
    mat = new_mat('Wall')
    nt = mat.node_tree
    b = principled(mat)
    noise = node(nt, 'ShaderNodeTexNoise', (-600, 0))
    noise.inputs['Scale'].default_value = 3
    noise.inputs['Detail'].default_value = 10
    col = ramp(nt, [(0.3, hexcol('#2a1c14')), (0.7, hexcol('#4a3424'))], (-350, 0))
    nt.links.new(noise.outputs['Fac'], col.inputs['Fac'])
    nt.links.new(col.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    return mat


def mat_planks():
    mat = new_mat('Planks')
    nt = mat.node_tree
    b = principled(mat)
    tc = node(nt, 'ShaderNodeTexCoord', (-1100, 0))
    brick = node(nt, 'ShaderNodeTexBrick', (-800, 0))
    brick.inputs['Scale'].default_value = 1.0
    brick.inputs['Mortar Size'].default_value = 0.006
    brick.inputs['Brick Width'].default_value = 1.6
    brick.inputs['Row Height'].default_value = 0.16
    brick.inputs['Color1'].default_value = (*hexcol('#3b2416'), 1)
    brick.inputs['Color2'].default_value = (*hexcol('#2a190f'), 1)
    brick.inputs['Mortar'].default_value = (*hexcol('#0d0805'), 1)
    nt.links.new(tc.outputs['Object'], brick.inputs['Vector'])
    noise = node(nt, 'ShaderNodeTexNoise', (-800, -300))
    noise.inputs['Scale'].default_value = 18
    mixc = node(nt, 'ShaderNodeMix', (-450, 0), data_type='RGBA', blend_type='MULTIPLY')
    mixc.inputs['Factor'].default_value = 0.5
    nt.links.new(brick.outputs['Color'], mixc.inputs[6])
    nt.links.new(noise.outputs['Color'], mixc.inputs[7])
    nt.links.new(mixc.outputs[2], b.inputs['Base Color'])
    bump = node(nt, 'ShaderNodeBump', (-300, -300))
    bump.inputs['Strength'].default_value = 0.4
    nt.links.new(brick.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.85
    return mat


def mat_glass(color='#2e4442'):
    return mat_simple('Glass', color, rough=0.12)


def mat_emit(name, color, strength):
    mat = mat_simple(name, color)
    b = principled(mat)
    b.inputs['Emission Color'].default_value = (*hexcol(color), 1)
    b.inputs['Emission Strength'].default_value = strength
    return mat


# ----------------------------------------------------------------------------- the hat

def revolve(name, profile, segs=96, skip=None):
    """profile: [(r, z)] from inside out; skip(theta, r) -> True leaves a hole (the tear)"""
    verts, faces = [], []
    n = len(profile)
    for i in range(segs):
        t = 2 * math.pi * i / segs
        for r, z in profile:
            verts.append((r * math.cos(t), r * math.sin(t), z))
    for i in range(segs):
        j = (i + 1) % segs
        tm = 2 * math.pi * (i + 0.5) / segs
        for k in range(n - 1):
            rm = (profile[k][0] + profile[k + 1][0]) / 2
            if skip and skip(tm, rm):
                continue
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    return mesh_obj(name, verts, faces)


def tear_skip(theta, r):
    d = math.atan2(math.sin(theta - TEAR_ANGLE), math.cos(theta - TEAR_ANGLE))
    jag = (0.25 * math.sin(r * 410) + 0.18 * math.sin(r * 1130 + 1.3) + 0.1 * math.sin(r * 2900)) * TEAR_WIDTH
    return r > 0.165 and abs(d - jag) < TEAR_WIDTH * (0.4 + (r - 0.165) / 0.08)


def build_hat(straw, red, torn=True):
    # brim: flat, drooping a little at the edge, with a gentle wave
    brim_profile = []
    for k in range(56):
        u = k / 55
        r = BRIM_IN + (BRIM_OUT - BRIM_IN) * u
        brim_profile.append((r, 0.014 - 0.012 * u * u))
    brim = revolve('Brim', brim_profile, segs=360, skip=tear_skip if torn else None)
    add_modifier(brim, 'SOLIDIFY', thickness=0.004, offset=0)
    # waviness by displacing vertices (no modifiers needed)
    for v in brim.data.vertices:
        x, y, z = v.co
        t = math.atan2(y, x)
        r = math.hypot(x, y)
        v.co.z = z + 0.006 * math.sin(3 * t + 0.6) * ((r - BRIM_IN) / (BRIM_OUT - BRIM_IN)) ** 2
    brim.data.materials.append(straw)

    crown_profile = [(0.104, 0.012), (0.103, 0.04), (0.099, 0.07), (0.092, 0.092), (0.078, 0.108), (0.055, 0.117), (0.028, 0.121), (0.0005, 0.122)]
    crown = revolve('Crown', crown_profile, segs=96)
    add_modifier(crown, 'SOLIDIFY', thickness=0.004, offset=-1)
    crown.data.materials.append(mat_straw(crown=True))

    band_profile = [(0.1062, 0.014), (0.1058, 0.026), (0.1052, 0.038), (0.1045, 0.046)]
    band = revolve('Band', band_profile, segs=96)
    add_modifier(band, 'SOLIDIFY', thickness=0.0025, offset=1)
    band.data.materials.append(red)

    # frayed straw strands poking out of both sides of the tear
    rnd = random.Random(7)
    strands = []
    for side in ((-1, 1) if torn else ()):
        for i in range(7):
            r = 0.17 + rnd.random() * 0.07
            t = TEAR_ANGLE + side * TEAR_WIDTH * (0.5 + (r - 0.165) / 0.08) * 0.9
            base = Vector((r * math.cos(t), r * math.sin(t), 0.014 - 0.012 * ((r - BRIM_IN) / (BRIM_OUT - BRIM_IN)) ** 2))
            tang = Vector((-math.sin(t), math.cos(t), 0)) * -side
            tip = base + tang * (0.008 + rnd.random() * 0.014) + Vector((0, 0, 0.002 + rnd.random() * 0.006))
            bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0007, depth=(tip - base).length, location=(base + tip) / 2)
            s = bpy.context.object
            s.rotation_euler = (tip - base).to_track_quat('Z', 'Y').to_euler()
            s.data.materials.append(straw)
            strands.append(s)

    hat = bpy.data.objects.new('Hat', None)
    link(hat)
    for o in [brim, crown, band, *strands]:
        o.parent = hat
    return hat, brim


def build_stitches(thread):
    """small arcs of red thread across the tear, outward from the crown; each starts invisible (scale 0)"""
    out = []
    for i in range(STITCHES):
        r = 0.175 + i * (0.062 / (STITCHES - 1))
        half = TEAR_WIDTH * (0.5 + (r - 0.165) / 0.08) * 1.15
        z0 = 0.014 - 0.012 * ((r - BRIM_IN) / (BRIM_OUT - BRIM_IN)) ** 2 + 0.0035
        curve = bpy.data.curves.new(f'Stitch{i}', 'CURVE')
        curve.dimensions = '3D'
        curve.bevel_depth = 0.0008
        curve.bevel_resolution = 2
        sp = curve.splines.new('BEZIER')
        sp.bezier_points.add(2)
        pts = []
        for k, a in enumerate((-half, 0, half)):
            t = TEAR_ANGLE + a + (0.012 if k == 1 else 0) * (1 if i % 2 else -1)
            rr = r + (0.004 if k == 1 else 0)
            pts.append(Vector((rr * math.cos(t), rr * math.sin(t), z0 + (0.0025 if k == 1 else 0))))
        for bp, p in zip(sp.bezier_points, pts):
            bp.co = p
            bp.handle_left_type = bp.handle_right_type = 'AUTO'
        obj = link(bpy.data.objects.new(f'Stitch{i}', curve))
        obj.data.materials.append(thread)
        out.append((obj, pts[1]))
    return out


# ----------------------------------------------------------------------------- the workshop

def box(name, size, loc, mat, bevel=0.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        add_modifier(o, 'BEVEL', width=bevel, segments=2)
    o.data.materials.append(mat)
    return o


def cyl(name, r, h, loc, mat, rot=(0, 0, 0), verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o


def build_workshop():
    wood, dark_wood, wall = mat_wood(), mat_wood('DarkWood', dark=True), mat_wall()
    metal = mat_simple('Metal', '#8a8a86', rough=0.35, metal=1)
    brass = mat_simple('Brass', '#b08a3e', rough=0.3, metal=1)
    black = mat_simple('BlackPaint', '#141210', rough=0.6)
    paper = mat_simple('Paper', '#e9dcc0', rough=0.85)
    glass = mat_glass()
    spool_red = mat_simple('SpoolRed', '#9e1418', rough=0.7, sheen=0.5)
    twine = mat_simple('Twine', '#b89a62', rough=0.9)

    box('Bench', (1.8, 0.9, 0.06), (0, 0.1, -0.03), wood)
    box('BenchFront', (1.8, 0.04, 0.5), (0, -0.33, -0.3), dark_wood, bevel=0)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0.75, 0.6), rotation=(math.radians(90), 0, 0))
    w = bpy.context.object
    w.name = 'Wall'
    w.scale = (4, 2.5, 1)
    w.data.materials.append(mat_planks())
    # shelf with jars and spools, out of focus behind the hat
    box('Shelf', (1.3, 0.16, 0.025), (0.05, 0.66, 0.42), dark_wood)
    rnd = random.Random(3)
    for i in range(7):
        x = -0.52 + i * 0.17 + rnd.random() * 0.03
        h = 0.08 + rnd.random() * 0.08
        if i % 3 == 0:
            cyl(f'Spool{i}', 0.03, 0.06, (x, 0.64, 0.465), [spool_red, twine, brass][i % 3])
        else:
            cyl(f'Jar{i}', 0.035 + rnd.random() * 0.015, h, (x, 0.64, 0.433 + h / 2), glass)
    glow = mat_emit('OilFlame', '#ffb35c', 30)
    cyl('OilLampBody', 0.03, 0.05, (0.45, 0.63, 0.458), mat_simple('Pewter', '#5d554a', 0.4, 1))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.012, location=(0.45, 0.63, 0.5))
    bpy.context.object.data.materials.append(glow)
    oil = bpy.data.lights.new('OilLight', 'POINT')
    oil.energy = 4
    oil.color = (1.0, 0.65, 0.35)
    oil.shadow_soft_size = 0.02
    link(bpy.data.objects.new('OilLight', oil)).location = (0.45, 0.6, 0.52)
    # hanging tools on the wall
    for i, x in enumerate((-0.7, -0.6, 0.62, 0.72, 0.82)):
        cyl(f'ToolHandle{i}', 0.012, 0.16, (x, 0.73, 0.78), dark_wood)
        box(f'ToolHead{i}', (0.05, 0.015, 0.03), (x, 0.73, 0.87), metal)
    # desk lamp: base, two arms, a cone shade (the warm spotlight lives inside it)
    cyl('LampBase', 0.07, 0.025, (-0.5, 0.28, 0.0125), black)
    cyl('LampArm1', 0.008, 0.42, (-0.5, 0.25, 0.22), brass, rot=(math.radians(-12), 0, 0))
    cyl('LampArm2', 0.008, 0.36, (-0.4, 0.18, 0.47), brass, rot=(0, math.radians(70), math.radians(-30)))
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.08, radius2=0.03, depth=0.13, location=(-0.27, 0.1, 0.46))
    shade = bpy.context.object
    shade.name = 'LampShade'
    look_at(shade, (0, 0, 0.05))
    shade.rotation_euler.rotate_axis('X', math.radians(180))
    add_modifier(shade, 'SOLIDIFY', thickness=0.003)
    shade.data.materials.append(black)
    bulb_mat = mat_emit('Bulb', '#ffd9a0', 0)
    bulb = cyl('Bulb', 0.025, 0.03, shade.location, bulb_mat)
    # props on the bench
    cyl('ThreadSpool', 0.022, 0.035, (0.24, -0.12, 0.0175), spool_red)
    cyl('SpoolRimTop', 0.028, 0.004, (0.24, -0.12, 0.037), dark_wood)
    cyl('SpoolRimBot', 0.028, 0.004, (0.24, -0.12, 0.002), dark_wood)
    cyl('Thimble', 0.011, 0.02, (0.3, -0.05, 0.01), brass)
    box('Ticket', (0.11, 0.07, 0.0008), (-0.46, -0.2, 0.0005), paper, bevel=0)
    bpy.data.objects['Ticket'].rotation_euler.z = math.radians(8)
    for i in range(9):
        a = rnd.random() * math.tau
        r = 0.27 + rnd.random() * 0.12
        s = cyl(f'LooseStraw{i}', 0.0008, 0.03 + rnd.random() * 0.03, (r * math.cos(a), r * math.sin(a) - 0.05, 0.001), mat_simple(f'LS{i}', '#d9b660', 0.7), rot=(math.radians(90), 0, a), verts=6)
    return {'bulb': bulb_mat, 'shade': shade}


def build_needle(thread):
    metal = mat_simple('NeedleSteel', '#d8d8d4', rough=0.22, metal=0.55)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.0011, depth=0.055)
    needle = bpy.context.object
    needle.name = 'Needle'
    # taper the tip
    for v in needle.data.vertices:
        if v.co.z < 0:
            v.co.x *= 0.2
            v.co.y *= 0.2
    needle.data.materials.append(metal)
    return needle


def build(torn=True):
    clean()
    scene = bpy.context.scene
    straw, red = mat_straw(), mat_cloth_red()
    thread = mat_simple('Thread', '#7e0f14', rough=0.75, sheen=0.4)
    hat, brim = build_hat(straw, red, torn)
    stitches = build_stitches(thread)
    shop = build_workshop()
    needle = build_needle(thread)

    # lights: warm desk lamp (key), cool window (rim), faint warm fill
    lamp = bpy.data.lights.new('LampLight', 'SPOT')
    lamp.energy = 180
    lamp.color = (1.0, 0.72, 0.45)
    lamp.spot_size = math.radians(70)
    lamp.spot_blend = 0.6
    lamp.shadow_soft_size = 0.03
    lamp_obj = link(bpy.data.objects.new('LampLight', lamp))
    lamp_obj.location = shop['shade'].location
    look_at(lamp_obj, (0, 0, 0.04))

    win = bpy.data.lights.new('Window', 'AREA')
    win.energy = 60
    win.color = (0.62, 0.75, 1.0)
    win.size = 0.8
    win_obj = link(bpy.data.objects.new('Window', win))
    win_obj.location = (0.95, 0.45, 0.55)
    look_at(win_obj, (0, 0, 0.05))

    fill = bpy.data.lights.new('Fill', 'AREA')
    fill.energy = 6
    fill.color = (1.0, 0.8, 0.6)
    fill.size = 1.5
    fill_obj = link(bpy.data.objects.new('Fill', fill))
    fill_obj.location = (0, -1.2, 0.6)
    look_at(fill_obj, (0, 0, 0.05))

    world = bpy.data.worlds.new('World')
    scene.world = world
    try:
        world.use_nodes = True
    except Exception:
        pass
    bg = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (0.012, 0.008, 0.006, 1)

    cam_data = bpy.data.cameras.new('Cam')
    cam = link(bpy.data.objects.new('Cam', cam_data))
    scene.camera = cam

    return {
        'scene': scene, 'hat': hat, 'stitches': stitches, 'needle': needle, 'cam': cam,
        'lamp': lamp, 'bulb': shop['bulb'], 'window': win,
    }


def setup_render(scene, res_x=1080, res_y=1920, samples=24, fps=24):
    try:
        scene.render.engine = 'BLENDER_EEVEE'
    except TypeError as e:
        print('engine', e)
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.eevee.taa_render_samples = samples
    for attr, val in (('use_shadows', True), ('use_raytracing', False)):
        if hasattr(scene.eevee, attr):
            setattr(scene.eevee, attr, val)
    vt = [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items]
    if 'AgX' in vt:
        scene.view_settings.view_transform = 'AgX'
        looks = [i.identifier for i in bpy.types.ColorManagedViewSettings.bl_rna.properties['look'].enum_items]
        for want in ('AgX - Medium High Contrast', 'Medium High Contrast'):
            if want in looks:
                scene.view_settings.look = want
                break
    scene.render.image_settings.file_format = 'PNG'
    scene.render.film_transparent = False

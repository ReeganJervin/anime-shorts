"""The items Jack brings, one builder per item. Each returns {'root': <empty>, ...}.

An item lies along its local X axis with its origin at its balance point, so render.py can lay it on the
appraisal mat, float it on the origin stage or stand it in the cabinet the same way for every item.

If you model an item by hand, save it in pawn_shop_master.blend inside the "Items" collection with the
root empty named as below (e.g. "Wado"): render.py then uses yours instead of building this one.

Swords also get a display stand: build_katana_stand() (rosewood, two slim arms, gold trim). Its empty
"SwordStandSeat" is where a sword's root goes.
"""
import math

import bpy

import shop as S

ITEMS = {}


def item(name):
    def reg(fn):
        ITEMS[name] = fn
        return fn
    return reg


# ----------------------------------------------------------------------------- geometry helpers

def loft(name, x0, x1, section, mat, rings=60, bend=0.0, flat=False, cap0=True, cap1=True):
    """A shape along X: section(u) -> [(y, z), ...] (a closed outline, same point count for every u in 0..1).
    bend lifts it by bend * (x / 0.75)^2 (a katana's curve). flat = faceted shading (crisp ridges)."""
    verts, faces = [], []
    n = None
    for i in range(rings + 1):
        u = i / rings
        x = x0 + (x1 - x0) * u
        lift = bend * (x / 0.75) ** 2 if bend else 0.0
        pts = section(u)
        n = len(pts)
        verts += [(x, y, z + lift) for y, z in pts]
    for i in range(rings):
        for j in range(n):
            a, b = i * n + j, i * n + (j + 1) % n
            faces.append((a, b, b + n, a + n))
    if cap0:
        faces.append(tuple(reversed(range(n))))
    if cap1:
        last = rings * n
        faces.append(tuple(last + j for j in range(n)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.validate()
    for p in me.polygons:
        p.use_smooth = not flat
    o = S.link(bpy.data.objects.new(name, me))
    me.materials.append(mat)
    return o


def ellipse(ry, rz, segs=32, squarish=0.0):
    """an ellipse outline; squarish > 0 flattens it toward a rounded rectangle (a sheath's section)"""
    out = []
    for j in range(segs):
        a = math.tau * j / segs
        c, s = math.cos(a), math.sin(a)
        p = 2 / (2 + 2 * squarish)
        out.append((ry * math.copysign(abs(c) ** p, c), rz * math.copysign(abs(s) ** p, s)))
    return out


def tube(name, x0, x1, ry, rz, mat, segs=32, rings=12, taper=None, bend=0.0, squarish=0.0):
    return loft(name, x0, x1, lambda u: [(y * (taper(u) if taper else 1), z * (taper(u) if taper else 1)) for y, z in ellipse(ry, rz, segs, squarish)], mat, rings=rings, bend=bend)


def lobed_plate(name, r, lobes, depth, thick, mat, inner=0.0, segs=128):
    """A plate facing X whose rim bulges into rounded lobes (a mokko sword guard). inner > 0 leaves a hole
    of that fraction of the outline (used for the raised rim ring)."""
    def outline(scale):
        pts = []
        for j in range(segs):
            a = math.tau * j / segs
            rr = r * scale * (1 - depth + depth * abs(math.cos(lobes / 2 * a)) ** 0.6)
            pts.append((rr * math.cos(a), rr * math.sin(a)))
        return pts
    outer = outline(1.0)
    verts, faces = [], []
    if inner:
        inn = outline(inner)
        for side in (-1, 1):
            verts += [(side * thick / 2, y, z) for y, z in outer] + [(side * thick / 2, y, z) for y, z in inn]
        o0, i0, o1, i1 = 0, segs, 2 * segs, 3 * segs
        for j in range(segs):
            k = (j + 1) % segs
            faces += [(o0 + j, o0 + k, i0 + k, i0 + j), (o1 + j, i1 + j, i1 + k, o1 + k),
                      (o0 + j, o1 + j, o1 + k, o0 + k), (i0 + j, i0 + k, i1 + k, i1 + j)]
    else:
        for side in (-1, 1):
            verts.append((side * thick / 2, 0, 0))
            verts += [(side * thick / 2, y, z) for y, z in outer]
        m = segs + 1
        for j in range(segs):
            a, b = 1 + j, 1 + (j + 1) % segs
            faces += [(0, b, a), (m, m + a, m + b), (a, b, m + b, m + a)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.validate()
    o = S.link(bpy.data.objects.new(name, me))
    me.materials.append(mat)
    bev = o.modifiers.new('bevel', 'BEVEL')
    bev.width = 0.0012
    bev.segments = 2
    bev.limit_method = 'ANGLE'
    return o


# ----------------------------------------------------------------------------- materials

def lin(h):
    h = h.lstrip('#')
    return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))


def _mat(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    return m, m.node_tree, S.principled(m)


def _math(nt, op, a, b=None, v=None):
    n = nt.nodes.new('ShaderNodeMath')
    n.operation = op
    nt.links.new(a, n.inputs[0])
    if b is not None:
        nt.links.new(b, n.inputs[1])
    elif v is not None:
        n.inputs[1].default_value = v
    return n.outputs[0]


def mat_gold(name='WadoGold'):
    """polished gold with fine engraved scrollwork (a bump) and worn, slightly rougher hollows"""
    m, nt, b = _mat(name)
    b.inputs['Base Color'].default_value = (*lin('#e0b45a'), 1)
    b.inputs['Metallic'].default_value = 1.0
    tc = nt.nodes.new('ShaderNodeNewGeometry')   # world position: the engraving is the same size on every part
    wave = nt.nodes.new('ShaderNodeTexWave')
    wave.wave_type = 'RINGS'
    wave.inputs['Scale'].default_value = 420
    wave.inputs['Distortion'].default_value = 14
    wave.inputs['Detail'].default_value = 3
    nt.links.new(tc.outputs['Position'], wave.inputs['Vector'])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.05
    bump.inputs['Distance'].default_value = 0.0003
    nt.links.new(wave.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    rough = nt.nodes.new('ShaderNodeMapRange')
    rough.inputs['To Min'].default_value = 0.16
    rough.inputs['To Max'].default_value = 0.34
    nt.links.new(wave.outputs['Fac'], rough.inputs['Value'])
    nt.links.new(rough.outputs['Result'], b.inputs['Roughness'])
    return m


def mat_steel(name='WadoSteel'):
    """mirror-polished steel body, a frosty white temper zone (hamon) along the edge with a wavy line.
    Object z < the wavy boundary = the hardened edge (the blade's edge is at -z)."""
    m, nt, b = _mat(name)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    x, z = sep.outputs[0], sep.outputs[2]
    # boundary = -0.006 + 0.0016 sin(95x) + 0.0007 sin(230x) + the blade's curve (BEND (x/0.75)^2)
    w1 = _math(nt, 'MULTIPLY', _math(nt, 'SINE', _math(nt, 'MULTIPLY', x, v=95)), v=0.0016)
    w2 = _math(nt, 'MULTIPLY', _math(nt, 'SINE', _math(nt, 'MULTIPLY', x, v=230)), v=0.0007)
    curve = _math(nt, 'MULTIPLY', _math(nt, 'POWER', x, v=2.0), v=BEND / 0.75 ** 2)
    boundary = _math(nt, 'ADD', _math(nt, 'ADD', _math(nt, 'ADD', w1, w2), curve), v=-0.006)
    # soft edge of the hamon: 0 = polished body, 1 = temper zone (below the boundary, toward the edge)
    zone_raw = _math(nt, 'MULTIPLY', _math(nt, 'SUBTRACT', boundary, z), v=900)
    zone_raw.node.use_clamp = True
    zone = zone_raw.node
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.inputs[6].default_value = (*lin('#c9d0d8'), 1)   # satin-polished body
    mix.inputs[7].default_value = (*lin('#ffffff'), 1)   # frosty temper line
    nt.links.new(zone_raw, mix.inputs['Factor'])
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    rough = nt.nodes.new('ShaderNodeMapRange')
    rough.inputs['To Min'].default_value = 0.24
    rough.inputs['To Max'].default_value = 0.45
    nt.links.new(zone_raw, rough.inputs['Value'])
    nt.links.new(rough.outputs['Result'], b.inputs['Roughness'])
    metal = nt.nodes.new('ShaderNodeMapRange')
    metal.inputs['To Min'].default_value = 0.92
    metal.inputs['To Max'].default_value = 0.55
    nt.links.new(zone_raw, metal.inputs['Value'])
    nt.links.new(metal.outputs['Result'], b.inputs['Metallic'])
    return m


def mat_lacquer(name, color, coat=0.8):
    """deep, glossy lacquer with a faint mottle (hand-polished urushi)"""
    m, nt, b = _mat(name)
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 60
    noise.inputs['Detail'].default_value = 4
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 0.06
    mix.inputs[6].default_value = (*lin(color), 1)
    nt.links.new(noise.outputs['Color'], mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.28
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.04
    return m


def mat_wrap(name='WadoWrap', cord='#f6f2ea'):
    """Handle cord (tsuka-ito) as a shell around the handle: crossing flat cords, with real diamond-shaped
    openings (alpha) that show the ray-skin core underneath. Coordinates: object X along the handle,
    the angle around it from Y/Z."""
    m, nt, b = _mat(name)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['Object'], sep.inputs[0])
    ang = _math(nt, 'ARCTAN2', sep.outputs[2], sep.outputs[1])
    u = _math(nt, 'MULTIPLY', sep.outputs[0], v=34.0)          # ~9 diamonds along the handle
    a = _math(nt, 'MULTIPLY', ang, v=2.0 / math.tau * 2)          # two diamonds around (top and bottom)
    du = _math(nt, 'ABSOLUTE', _math(nt, 'SUBTRACT', _math(nt, 'FRACT', u), v=0.5))
    da = _math(nt, 'ABSOLUTE', _math(nt, 'SUBTRACT', _math(nt, 'FRACT', a), v=0.5))
    # 0 in the middle of an opening, 1 at the cord crossings: diamond-shaped openings between diagonal cords
    diamond = _math(nt, 'ADD', du, da)
    b.inputs['Base Color'].default_value = (*lin(cord), 1)
    nt.links.new(_math(nt, 'GREATER_THAN', diamond, v=0.38), b.inputs['Alpha'])   # 1 on the cords, 0 in the openings
    # twisted silk: fine diagonal threads in the cord, and the cords sink toward the openings
    thread = nt.nodes.new('ShaderNodeTexWave')
    thread.bands_direction = 'DIAGONAL'
    thread.inputs['Scale'].default_value = 900
    nt.links.new(tc.outputs['Object'], thread.inputs['Vector'])
    height = _math(nt, 'ADD', _math(nt, 'MULTIPLY', thread.outputs['Fac'], v=0.15), diamond)
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.8
    bump.inputs['Distance'].default_value = 0.002
    nt.links.new(height, bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = 0.55
    b.inputs['Sheen Weight'].default_value = 0.5
    for attr, val in (('surface_render_method', 'DITHERED'), ('blend_method', 'CLIP')):
        if hasattr(m, attr):
            try:
                setattr(m, attr, val)
            except TypeError:
                pass
    return m


def mat_samegawa(name='WadoSamegawa'):
    """ray skin under the wrap: ivory with tiny raised nodules"""
    m, nt, b = _mat(name)
    b.inputs['Base Color'].default_value = (*lin('#b7a98c'), 1)
    b.inputs['Roughness'].default_value = 0.45
    vor = nt.nodes.new('ShaderNodeTexVoronoi')
    vor.inputs['Scale'].default_value = 900
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.6
    bump.inputs['Distance'].default_value = 0.0006
    bump.invert = True
    nt.links.new(vor.outputs['Distance'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


# ----------------------------------------------------------------------------- Wado Ichimonji

BEND = 0.02           # the blade's curve (sori): the tip rises this much over 0.75 m
SHOWN = 0.11          # how far the sheath sits off the guard on display: that much steel is visible


def blade_section(u):
    """katana cross-section at u (0 = guard, 1 = tip): edge at -z, ridge line (shinogi) on both faces,
    narrow back (mune). Tapers toward the tip and closes into a curved point (kissaki)."""
    h = 1 - 0.28 * u                 # height taper
    w = 1 - 0.4 * u                  # thickness taper
    pts = [(0.0, -0.0150), (0.0036, 0.0030), (0.0027, 0.0112), (0.0, 0.0136), (-0.0027, 0.0112), (-0.0036, 0.0030)]
    top = 0.0136 * h
    t = max(0.0, (u - 0.93) / 0.07)          # 0..1 across the point
    k = t ** 1.6
    out = []
    for y, z in pts:
        zz = z * h
        out.append((y * w * (1 - t) ** 0.5, top - (top - zz) * (1 - k)))
    return out


@item('Wado')
def build_wado():
    """Wado Ichimonji (One Piece): white lacquered sheath with gold mouth and end cap; white silk handle
    wrap over ivory ray skin, gold menuki; a gold four-lobed guard with a raised rim; gold collar and domed
    pommel. Shown a little drawn: the sheath sits SHOWN metres off the guard.

    Objects: Wado (root, at the guard) > WadoBlade (handle + guard + blade: slides along -X to draw)
                                      > WadoSheath (the sheath parts: slides along +X)"""
    white = mat_lacquer('WadoWhite', '#e9e1d2', coat=1.0)
    wrap = mat_wrap()
    same = mat_samegawa()
    gold = mat_gold()
    steel = mat_steel()
    dark = mat_lacquer('WadoDark', '#17110d', coat=0.5)

    root = S.empty('Wado', (0, 0, 0), size=0.2)
    blade_grp = S.empty('WadoBlade', (0, 0, 0), root, size=0.15)
    sheath = S.empty('WadoSheath', (SHOWN, 0, 0), root, size=0.15)

    # --- blade: crisp facets so the ridge line catches the light
    loft('WadoSteelBlade', 0.016, 0.74, blade_section, steel, rings=90, bend=BEND, flat=True).parent = blade_grp
    # habaki: the gold collar that locks the blade in the sheath
    tube('WadoHabaki', 0.004, 0.034, 0.0062, 0.0168, gold, squarish=0.5, rings=3, taper=lambda u: 1 - 0.08 * u).parent = blade_grp

    # --- guard: seppa washers, the lobed plate, a raised rim, two small openings
    tube('WadoSeppaA', 0.0, 0.004, 0.0125, 0.02, gold, rings=2).parent = blade_grp
    tube('WadoSeppaB', -0.016, -0.012, 0.0125, 0.02, gold, rings=2).parent = blade_grp
    tsuba = lobed_plate('WadoTsuba', 0.041, 4, 0.15, 0.006, gold)
    tsuba.location.x = -0.006
    tsuba.parent = blade_grp
    rim = lobed_plate('WadoTsubaRim', 0.0415, 4, 0.15, 0.0085, gold, inner=0.88)
    rim.location.x = -0.006
    rim.parent = blade_grp
    for sy in (-1, 1):
        hole = S.sphere(f'WadoTsubaHole{sy}', 0.008, (-0.006, sy * 0.024, -0.004), dark, scale=(0.42, 0.55, 1.0), segs=16)
        hole.parent = blade_grp

    # --- handle: gold collar (fuchi), ray-skin core, the cord shell, gold menuki, domed pommel (kashira)
    HS = lambda u: 0.97 + 0.03 * math.cos(math.tau * u)   # slightly waisted handle
    tube('WadoFuchi', -0.034, -0.012, 0.0134, 0.0182, gold, squarish=0.25, rings=3).parent = blade_grp
    tube('WadoFuchiLip', -0.0345, -0.031, 0.0141, 0.0189, gold, squarish=0.25, rings=1).parent = blade_grp
    tube('WadoTsukaCore', -0.262, -0.033, 0.0122, 0.0166, same, squarish=0.25, rings=12, taper=HS).parent = blade_grp
    tube('WadoTsuka', -0.262, -0.033, 0.0131, 0.0176, wrap, squarish=0.25, rings=24, taper=HS).parent = blade_grp
    for sy, x in ((-1, -0.12), (1, -0.17)):
        men = S.sphere(f'WadoMenuki{sy}', 0.0075, (x, sy * 0.0128, 0.0), gold, scale=(2.4, 0.45, 1.0), segs=16)
        men.parent = blade_grp
        for k in (-1, 1):
            petal = S.sphere(f'WadoMenukiPetal{sy}{k}', 0.004, (x + k * 0.011, sy * 0.0128, 0.0028 * k), gold, scale=(1.1, 0.45, 1.0), segs=12)
            petal.parent = blade_grp
    tube('WadoKashiraBand', -0.276, -0.26, 0.0136, 0.0182, gold, squarish=0.25, rings=2).parent = blade_grp
    dome = S.sphere('WadoKashira', 1.0, (-0.276, 0, 0), gold, scale=(0.011, 0.0136, 0.0182), segs=32)
    dome.parent = blade_grp
    S.sphere('WadoKashiraPin', 0.0035, (-0.284, 0, 0.0), dark, scale=(1, 1, 1), segs=12).parent = blade_grp

    # --- sheath (moves with WadoSheath): a softly squared white tube with gold mouth, cord knob, end cap
    def saya_section(u):
        k = 1 - 0.16 * u
        return [(y * k, z * k) for y, z in ellipse(0.0128, 0.0195, 40, squarish=0.3)]
    loft('WadoSaya', 0.016, 0.76, saya_section, white, rings=60, bend=BEND).parent = sheath
    tube('WadoKoiguchi', 0.014, 0.034, 0.0136, 0.0204, gold, squarish=0.3, rings=3, bend=BEND).parent = sheath
    tube('WadoKoiguchiLip', 0.013, 0.017, 0.0142, 0.021, gold, squarish=0.3, rings=1, bend=BEND).parent = sheath
    tube('WadoKojiri', 0.738, 0.768, 0.0112, 0.0168, gold, squarish=0.3, rings=3, bend=BEND, taper=lambda u: 1 - 0.12 * u).parent = sheath
    knob = S.cyl('WadoKurikata', 0.0055, 0.01, (0.11, 0.0, -0.022), white, verts=16)
    knob.parent = sheath
    S.torus('WadoKurikataRing', 0.0058, 0.0012, (0.11, 0.0, -0.022), gold).parent = sheath
    return {'root': root, 'blade': blade_grp, 'sheath': sheath, 'length': 1.05, 'thickness': 0.02}


# ----------------------------------------------------------------------------- display stand

def build_katana_stand(parent):
    """A slim rosewood katana stand: a low base with a gold inlay line, two S-curved arms with shallow
    felt-lined cradles and gold tips. Builds into `parent` (an empty); returns the seat empty, where a
    sword's root goes (the cradles hold the sheath 0.115 and 0.545 m from the guard)."""
    rose = mat_lacquer('StandRosewood', '#3a1a10', coat=0.7)
    nt = rose.node_tree
    grain = nt.nodes.new('ShaderNodeTexWave')
    grain.bands_direction = 'X'
    grain.inputs['Scale'].default_value = 30
    grain.inputs['Distortion'].default_value = 6
    mix = next(n for n in nt.nodes if n.type == 'MIX')
    nt.links.new(grain.outputs['Color'], mix.inputs[7])
    mix.inputs['Factor'].default_value = 0.25
    gold = bpy.data.materials.get('StandGold') or mat_gold('StandGold')
    felt = bpy.data.materials.get('StandFelt') or S.mat_cloth('StandFelt', '#5a1414', rough=0.95, sheen=0.4, fold_scale=200)

    def own(o):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        for c in parent.users_collection:
            c.objects.link(o)
        o.parent = parent
        return o

    own(S.box('StandBase', (0.6, 0.12, 0.022), (0, 0, 0.011), rose, bevel=0.006))
    own(S.box('StandPlinth', (0.56, 0.095, 0.006), (0, 0, 0.025), rose, bevel=0.003))
    for name, size, loc in (('StandInlayF', (0.57, 0.002, 0.002), (0, -0.0485, 0.028)), ('StandInlayB', (0.57, 0.002, 0.002), (0, 0.0485, 0.028)),
                            ('StandInlayL', (0.002, 0.097, 0.002), (-0.285, 0, 0.028)), ('StandInlayR', (0.002, 0.097, 0.002), (0.285, 0, 0.028))):
        own(S.box(name, size, loc, gold, bevel=0))
    # arm outline (x, z): rises slim from the plinth, flares into two prongs around a shallow cradle
    half = [(0.016, 0.028), (0.011, 0.055), (0.009, 0.085), (0.013, 0.108), (0.022, 0.126), (0.027, 0.142), (0.021, 0.147),
            (0.016, 0.139), (0.01, 0.131)]
    outline = half + [(0.0, 0.1272)] + [(-x, z) for x, z in reversed(half)]
    import bmesh
    for i, x in enumerate((-0.215, 0.215)):
        bm = bmesh.new()
        vs = [bm.verts.new((px, -0.009, pz)) for px, pz in outline]
        f = bm.faces.new(vs)
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]:
            v.co.y += 0.018
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(f'StandArm{i}')
        bm.to_mesh(me)
        bm.free()
        arm = bpy.data.objects.new(f'StandArm{i}', me)
        me.materials.append(rose)
        bv = arm.modifiers.new('bevel', 'BEVEL')
        bv.width = 0.003
        bv.segments = 3
        arm.location = (x, 0, 0)
        S.link(arm)
        own(arm)
        # felt pad in the cradle, gold tips on the prongs, a gold collar where the arm meets the plinth
        own(S.cyl(f'StandFelt{i}', 0.0105, 0.018, (x, 0, 0.1292), felt, rot=(math.radians(90), 0, 0), verts=24))
        for s in (-1, 1):
            own(S.sphere(f'StandTip{i}{s}', 0.0045, (x + s * 0.024, 0, 0.1455), gold, segs=16))
        own(S.box(f'StandCollar{i}', (0.036, 0.022, 0.006), (x, 0, 0.031), gold, bevel=0.002))
    seat = bpy.data.objects.get('SwordStandSeat') or S.link(bpy.data.objects.new('SwordStandSeat', None))
    own(seat)
    seat.location = (-0.33, 0, 0.1272 + 0.0195)
    seat.empty_display_size = 0.05
    return seat


def get_item(name):
    """The item's root empty: a hand-made one in the master file wins over the code-built one."""
    existing = bpy.data.objects.get(name)
    if existing:
        kids = {c.name: c for c in existing.children_recursive}
        return {'root': existing, 'blade': kids.get(f'{name}Blade'), 'sheath': kids.get(f'{name}Sheath'), 'thickness': 0.02}
    with S.group('Items'):
        return ITEMS[name]()

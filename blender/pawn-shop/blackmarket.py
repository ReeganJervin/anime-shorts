"""Black-market restyle: turns the master's clean antique showroom into a secret relic dealer's den.

Keeps the owner, Jack, the sword + stand, the cameras and every name render.py relies on. Office-looking
pieces (green pendant shades, wall clock, cash register, wallpaper, chair rails, the random shelf clutter...)
are not deleted: they move to the hidden "_Retired" collection. Everything new goes into "BlackMarket".
Safe to re-run: it clears "BlackMarket" and rebuilds it. The old master is backed up to _backup/ first.

  blender -b --factory-startup blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/blackmarket.py
"""
import math
import os
import random
import shutil
import sys
import time

import bpy
from mathutils import Euler, Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shop as S  # noqa: E402

box, cyl, node, link, principled, hexcol, look_at, add_modifier = (
    S.box, S.cyl, S.node, S.link, S.principled, S.hexcol, S.look_at, S.add_modifier)
OB = bpy.data.objects
TAU = math.tau
rnd = random.Random(11)


# ============================================================================ node helpers

def mix(nt, a, b, fac, blend='MIX', loc=(0, 0)):
    m = node(nt, 'ShaderNodeMix', loc)
    m.data_type = 'RGBA'
    m.blend_type = blend
    cols = [s for s in m.inputs if s.type == 'RGBA']
    _in(nt, m.inputs[0], fac)
    _in(nt, cols[0], a)
    _in(nt, cols[1], b)
    return next(s for s in m.outputs if s.type == 'RGBA')


def math_(nt, op, a, b=0.0, loc=(0, 0), clamp=False):
    m = node(nt, 'ShaderNodeMath', loc, operation=op)
    m.use_clamp = clamp
    _in(nt, m.inputs[0], a)
    _in(nt, m.inputs[1], b)
    return m.outputs[0]


def _in(nt, sock, val):
    if hasattr(val, 'is_output'):
        nt.links.new(val, sock)
    elif isinstance(val, str):
        sock.default_value = (*hexcol(val), 1)
    else:
        sock.default_value = val


def wpos(nt, axes='xyz', scale=(1, 1, 1)):
    """world position (objects here have their transforms baked), reordered/stretched"""
    geo = node(nt, 'ShaderNodeNewGeometry', (-1400, 0))
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-1250, 0))
    nt.links.new(geo.outputs['Position'], sep.inputs[0])
    comb = node(nt, 'ShaderNodeCombineXYZ', (-1100, 0))
    for i, ax in enumerate(axes):
        nt.links.new(math_(nt, 'MULTIPLY', sep.outputs['XYZ'.index(ax.upper())], scale[i]), comb.inputs[i])
    return comb.outputs[0], sep


def noise(nt, vec, scale, detail=4, rough=0.55, distortion=0.0, loc=(0, 0)):
    n = node(nt, 'ShaderNodeTexNoise', loc)
    _in(nt, n.inputs['Vector'], vec)
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = rough
    n.inputs['Distortion'].default_value = distortion
    return n.outputs['Fac']


def ramp2(nt, fac, stops, loc=(0, 0)):
    r = S.RS.ramp(nt, [(p, hexcol(c)) for p, c in stops], loc)
    _in(nt, r.inputs['Fac'], fac)
    return r.outputs['Color']


def bump(nt, b, height, strength, dist=0.02):
    bn = node(nt, 'ShaderNodeBump', (-200, -500))
    bn.inputs['Strength'].default_value = strength
    bn.inputs['Distance'].default_value = dist
    _in(nt, bn.inputs['Height'], height)
    nt.links.new(bn.outputs['Normal'], b.inputs['Normal'])


def dithered(mat):
    for attr, val in (('surface_render_method', 'DITHERED'), ('blend_method', 'HASHED')):
        if hasattr(mat, attr):
            try:
                setattr(mat, attr, val)
            except TypeError:
                pass


def bm_mat(name):
    old = bpy.data.materials.get(name)
    if old:
        bpy.data.materials.remove(old)
    mat = S.new_mat(name)
    return mat, mat.node_tree, principled(mat)


# ============================================================================ materials

def voronoi(nt, vec, scale, feature, loc=(0, 0)):
    v = node(nt, 'ShaderNodeTexVoronoi', loc)
    v.feature = feature
    _in(nt, v.inputs['Vector'], vec)
    v.inputs['Scale'].default_value = scale
    if 'Randomness' in v.inputs:
        v.inputs['Randomness'].default_value = 0.85
    return v


def stone_cells(nt, vec, scale, stretch, mortar):
    """irregular stones: (cell colour 0..1, mortar mask 0..1, height)"""
    mp = node(nt, 'ShaderNodeMapping', (-1000, 0))
    nt.links.new(vec, mp.inputs['Vector'])
    mp.inputs['Scale'].default_value = stretch
    wob = node(nt, 'ShaderNodeTexNoise', (-1000, -300))
    nt.links.new(vec, wob.inputs['Vector'])
    wob.inputs['Scale'].default_value = 6
    vm = node(nt, 'ShaderNodeVectorMath', (-850, 0), operation='MULTIPLY_ADD')
    nt.links.new(wob.outputs['Color'], vm.inputs[0])
    vm.inputs[1].default_value = (0.05, 0.05, 0.05)
    nt.links.new(mp.outputs['Vector'], vm.inputs[2])
    edge = voronoi(nt, vm.outputs[0], scale, 'DISTANCE_TO_EDGE', (-650, 100))
    cell = voronoi(nt, vm.outputs[0], scale, 'F1', (-650, -150))
    seam = math_(nt, 'LESS_THAN', edge.outputs['Distance'], mortar)
    soft = math_(nt, 'MINIMUM', math_(nt, 'DIVIDE', edge.outputs['Distance'], mortar * 3), 1.0)
    sep = node(nt, 'ShaderNodeSeparateColor', (-450, -150))
    nt.links.new(cell.outputs['Color'], sep.inputs[0])
    return sep.outputs[0], seam, soft


def mat_stone(name, axes):
    """old rubble stone: irregular blocks, warm grey-brown, damp streaks, soot at the top, grime at the floor"""
    mat, nt, b = bm_mat(name)
    v, sep = wpos(nt, axes)
    tone, seam, soft = stone_cells(nt, v, 3.2, (0.55, 1.0, 1.0), 0.02)
    col = ramp2(nt, tone, [(0.0, '#241d17'), (0.5, '#3b3128'), (1.0, '#54473a')])
    mott = noise(nt, v, 4, 8, 0.65, loc=(-700, -350))
    col = mix(nt, col, ramp2(nt, mott, [(0.3, '#1a1511'), (0.7, '#6a5a48')]), 0.4, 'OVERLAY')
    sv, _ = wpos(nt, axes, (8, 0.35, 1))
    streak = noise(nt, sv, 3, 3, 0.5, loc=(-700, -550))
    col = mix(nt, col, '#0e0b09', math_(nt, 'MULTIPLY', math_(nt, 'GREATER_THAN', streak, 0.55), 0.45))
    col = mix(nt, col, '#080605', seam)
    top = math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', sep.outputs['Z'], 1.9), 0.9, clamp=True)
    low = math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', 0.5, sep.outputs['Z']), 1.8, clamp=True)
    col = mix(nt, col, '#090706', math_(nt, 'MULTIPLY', math_(nt, 'MAXIMUM', top, low, clamp=True), 0.8))
    nt.links.new(col, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.93
    bump(nt, b, math_(nt, 'ADD', soft, math_(nt, 'MULTIPLY', mott, 0.35)), 0.4)
    return mat


def mat_timber(name, grain='x', c0='#1a100a', c1='#3e2818', wear=0.25):
    """aged dark timber: stretched grain, scratches, darker in the crevices"""
    mat, nt, b = bm_mat(name)
    stretch = {'x': (0.4, 6, 6), 'y': (6, 0.4, 6), 'z': (6, 6, 0.4)}[grain]
    v, sep = wpos(nt, 'xyz', stretch)
    g1 = noise(nt, v, 1.6, 10, 0.62, distortion=0.4, loc=(-700, 200))
    col = ramp2(nt, g1, [(0.35, c0), (0.65, c1)])
    sv, _ = wpos(nt, 'xyz', tuple(s * 3 for s in stretch))
    scr = noise(nt, sv, 9, 2, 0.5, distortion=1.5, loc=(-700, -200))
    scr = math_(nt, 'GREATER_THAN', scr, 0.66)
    col = mix(nt, col, '#6b4a30', math_(nt, 'MULTIPLY', scr, wear))
    ao = node(nt, 'ShaderNodeAmbientOcclusion', (-500, -400))
    ao.inputs['Distance'].default_value = 0.25
    col = mix(nt, col, mix(nt, col, '#050302', 0.8), math_(nt, 'SUBTRACT', 1.0, ao.outputs['AO']))
    nt.links.new(col, b.inputs['Base Color'])
    rough = math_(nt, 'ADD', 0.62, math_(nt, 'MULTIPLY', g1, 0.25))
    nt.links.new(rough, b.inputs['Roughness'])
    bump(nt, b, math_(nt, 'ADD', g1, math_(nt, 'MULTIPLY', scr, 0.3)), 0.25)
    return mat


def mat_floor():
    """worn flagstones: big irregular slabs, dark, dusty, a little polished where people walk"""
    mat, nt, b = bm_mat('BM_Floor')
    v, sep = wpos(nt, 'xy')
    tone, seam, soft = stone_cells(nt, v, 1.7, (1.0, 0.8, 1.0), 0.015)
    col = ramp2(nt, tone, [(0.0, '#110e0c'), (0.5, '#1b1713'), (1.0, '#272019')])
    m = noise(nt, v, 3, 8, 0.65, loc=(-700, -350))
    col = mix(nt, col, ramp2(nt, m, [(0.3, '#120f0c'), (0.75, '#5a4c3e')]), 0.45, 'OVERLAY')
    col = mix(nt, col, '#050403', seam)
    nt.links.new(col, b.inputs['Base Color'])
    wet = noise(nt, v, 0.9, 3, 0.5, loc=(-700, -550))
    nt.links.new(ramp2(nt, wet, [(0.45, '#f0f0f0'), (0.75, '#c8c8c8')]), b.inputs['Roughness'])
    bump(nt, b, math_(nt, 'ADD', soft, math_(nt, 'MULTIPLY', m, 0.4)), 0.8)
    return mat


def mat_metal(name, color, rough=0.45, rust=None, tarnish=0.0):
    mat, nt, b = bm_mat(name)
    v, _ = wpos(nt, 'xyz', (1, 1, 1))
    n = noise(nt, v, 40, 4, 0.6, loc=(-700, 0))
    col = ramp2(nt, n, [(0.3, color), (0.7, color)])
    if rust:
        col = mix(nt, col, rust, math_(nt, 'MULTIPLY', math_(nt, 'GREATER_THAN', n, 0.58), 0.7))
    if tarnish:
        col = mix(nt, col, '#1a140c', math_(nt, 'MULTIPLY', n, tarnish))
    nt.links.new(col, b.inputs['Base Color'])
    b.inputs['Metallic'].default_value = 1.0
    nt.links.new(math_(nt, 'ADD', rough, math_(nt, 'MULTIPLY', n, 0.25)), b.inputs['Roughness'])
    return mat


def mat_talisman(name='BM_Talisman'):
    """yellowed paper charm with red brush strokes down the middle (an ofuda seal)"""
    mat, nt, b = bm_mat(name)
    tc = node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-1000, 0))
    nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    strokes = noise(nt, tc.outputs['Generated'], 9, 2, 0.5, distortion=2.5, loc=(-800, 200))
    ink = math_(nt, 'GREATER_THAN', strokes, 0.56)
    # keep the ink in a column (the generated X runs 0..1 across the strip whichever way it lies)
    mask = ink
    age = noise(nt, tc.outputs['Generated'], 4, 4, 0.6, loc=(-800, -200))
    paper = ramp2(nt, age, [(0.3, '#b59a5c'), (0.7, '#e0cc94')])
    nt.links.new(mix(nt, paper, '#7a1410', mask), b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    return mat


def mat_crystal(name, color, strength=3.0):
    mat, nt, b = bm_mat(name)
    lw = node(nt, 'ShaderNodeLayerWeight', (-600, 0))
    lw.inputs['Blend'].default_value = 0.35
    b.inputs['Base Color'].default_value = (*hexcol(color), 1)
    b.inputs['Roughness'].default_value = 0.08
    b.inputs['Emission Color'].default_value = (*hexcol(color), 1)
    nt.links.new(math_(nt, 'MULTIPLY', math_(nt, 'SUBTRACT', 1.0, lw.outputs['Facing']), strength), b.inputs['Emission Strength'])
    return mat


def mat_flat(name, color, rough=0.6, metal=0.0, emit=0.0, sheen=0.0):
    old = bpy.data.materials.get(name)
    if old:
        bpy.data.materials.remove(old)
    mat = S.mat_simple(name, color, rough=rough, metal=metal, sheen=sheen)
    if emit:
        b = principled(mat)
        b.inputs['Emission Color'].default_value = (*hexcol(color), 1)
        b.inputs['Emission Strength'].default_value = emit
    return mat


def cloth(name, color, **kw):
    old = bpy.data.materials.get(name)
    if old:
        bpy.data.materials.remove(old)
    return S.mat_cloth(name, color, **kw)


def mat_glass(name='BM_Glass'):
    mat = mat_flat(name, '#a9c4c8', rough=0.03)
    principled(mat).inputs['Alpha'].default_value = 0.05
    try:
        principled(mat).inputs['Specular IOR Level'].default_value = 0.2
    except KeyError:
        pass
    for attr, val in (('surface_render_method', 'BLENDED'), ('blend_method', 'BLEND')):
        if hasattr(mat, attr):
            try:
                setattr(mat, attr, val)
            except TypeError:
                pass
    if hasattr(mat, 'use_transparency_overlap'):
        mat.use_transparency_overlap = False
    return mat


def materials():
    m = {}
    m['stone_back'] = mat_stone('BM_StoneBack', 'xz')
    m['stone_side'] = mat_stone('BM_StoneSide', 'yz')
    m['timber_x'] = mat_timber('BM_TimberX', 'x')
    m['timber_y'] = mat_timber('BM_TimberY', 'y')
    m['timber_z'] = mat_timber('BM_TimberZ', 'z')
    m['counter'] = mat_timber('BM_CounterWood', 'x', '#0f0805', '#2a170c', wear=0.32)
    m['ceiling'] = mat_timber('BM_Ceiling', 'y', '#060403', '#100a07', wear=0.05)
    m['floor'] = mat_floor()
    m['iron'] = mat_metal('BM_Iron', '#2a2826', rough=0.55, rust='#4a2a16')
    m['brass'] = mat_metal('BM_OldBrass', '#8a6a2e', rough=0.38, tarnish=0.6)
    m['gold'] = mat_metal('BM_Gold', '#c8962e', rough=0.25)
    m['talisman'] = mat_talisman()
    m['crystal'] = mat_crystal('BM_CrystalViolet', '#8a4dff', 4.0)
    m['crystal_cyan'] = mat_crystal('BM_CrystalCyan', '#3fd6ff', 3.0)
    m['ember'] = mat_crystal('BM_EmberOrb', '#ff6a1a', 6.0)
    m['glass'] = mat_glass()
    m['flame'] = mat_flat('BM_Flame', '#ffb25a', emit=30)
    m['lantern_glow'] = mat_flat('BM_LanternGlow', '#ff8a30', rough=0.3, emit=0.9)
    m['wax'] = mat_flat('BM_Wax', '#d9ccb0', rough=0.45)
    S.principled(m['wax']).inputs['Emission Color'].default_value = (*hexcol('#ff9a40'), 1)
    S.principled(m['wax']).inputs['Emission Strength'].default_value = 0.08
    m['void'] = mat_flat('BM_Void', '#020202', rough=1.0)
    m['red_lacquer'] = mat_flat('BM_OniRed', '#8c140e', rough=0.28)
    m['mask_white'] = mat_flat('BM_MaskWhite', '#e6dfd2', rough=0.35)
    m['black'] = mat_flat('BM_Black', '#0a0908', rough=0.5)
    m['bone'] = mat_flat('BM_Bone', '#c9bb98', rough=0.7)
    m['leather'] = cloth('BM_Leather', '#3b1d12', rough=0.7, sheen=0.1, fold_scale=30)
    m['leather_g'] = cloth('BM_LeatherGreen', '#1b2a1c', rough=0.7, sheen=0.1, fold_scale=30)
    m['leather_b'] = cloth('BM_LeatherBlack', '#141210', rough=0.7, sheen=0.1, fold_scale=30)
    m['paper'] = mat_flat('BM_Parchment', '#c8b07a', rough=0.85)
    m['velvet'] = cloth('BM_Velvet', '#3a0a0e', rough=0.95, sheen=0.0, fold_scale=12)
    principled(m['velvet']).inputs['Specular IOR Level'].default_value = 0.15
    m['curtain'] = cloth('BM_Curtain', '#2c0c0c', rough=0.9, sheen=0.6, fold_scale=5)
    m['sheet'] = cloth('BM_DustSheet', '#6d655a', rough=0.95, sheen=0.3, fold_scale=4)
    m['rope'] = cloth('BM_Rope', '#8a6a3e', rough=0.9, sheen=0.2, fold_scale=80)
    m['tassel'] = cloth('BM_Tassel', '#8e1a16', rough=0.8, sheen=0.5, fold_scale=60)
    m['ceramic'] = mat_flat('BM_Ceramic', '#2f3a33', rough=0.3)
    m['ceramic_red'] = mat_flat('BM_CeramicRed', '#5a1a12', rough=0.3)
    m['potion_g'] = mat_crystal('BM_PotionGreen', '#3dff7a', 1.2)
    m['potion_r'] = mat_crystal('BM_PotionRed', '#ff2a3a', 1.2)
    m['steel'] = mat_metal('BM_Steel', '#9aa0a6', rough=0.28)
    m['dark_steel'] = mat_metal('BM_DarkSteel', '#3a3d40', rough=0.35, rust='#3e2414')
    m['barrel'] = mat_timber('BM_Barrel', 'z', '#2a1a0e', '#4a3018', wear=0.2)
    return m


# ============================================================================ geometry helpers

def mesh(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.validate()
    for p in me.polygons:
        p.use_smooth = smooth
    o = link(bpy.data.objects.new(name, me))
    me.materials.append(mat)
    return o


def lathe(name, profile, mat, segs=32, loc=(0, 0, 0)):
    """profile [(r, z)] bottom to top; r = 0 at an end closes it"""
    verts, faces = [], []
    n = len(profile)
    for i in range(segs):
        a = TAU * i / segs
        verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(segs):
        j = (i + 1) % segs
        for k in range(n - 1):
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    o = mesh(name, verts, faces, mat)
    bpy.context.view_layer.objects.active = o
    o.location = loc
    return o


def ell(name, center, size, mat, segs=20, rot=(0, 0, 0)):
    o = S.sphere(name, 1, center, mat, scale=size, segs=segs)
    o.rotation_euler = rot
    return o


def half_shell(name, size, mat, thick=0.006):
    """front half (y < 0) of an ellipsoid, a mask's face"""
    rx, ry, rz = size
    verts, faces = [], []
    nu, nv = 24, 16
    for i in range(nv + 1):
        t = math.pi * i / nv - math.pi / 2           # -90..90 latitude
        for j in range(nu + 1):
            p = math.pi * j / nu                       # 0..180 across the front
            verts.append((rx * math.cos(t) * math.cos(p), -ry * math.cos(t) * math.sin(p), rz * math.sin(t)))
    w = nu + 1
    for i in range(nv):
        for j in range(nu):
            faces.append((i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j))
    o = mesh(name, verts, faces, mat)
    add_modifier(o, 'SOLIDIFY', thickness=thick, offset=1)
    return o


def surf_y(size, x, z, out=0.0):
    rx, ry, rz = size
    q = 1 - (x / rx) ** 2 - (z / rz) ** 2
    return -ry * math.sqrt(max(q, 0.0)) - out


def cone(name, r1, r2, h, loc, mat, rot=(0, 0, 0), verts=16):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return o


def chain(name, pts, mat, link_len=0.03, wire=0.0045):
    """a chain of oval links along a polyline (one mesh)"""
    samples = []
    seg = [(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    step = link_len * 0.78
    carry = 0.0
    for a, b in seg:
        a, b = Vector(a), Vector(b)
        L = (b - a).length
        d = (b - a).normalized()
        s = carry
        while s < L:
            samples.append((a + d * s, d))
            s += step
        carry = s - L
    verts, faces = [], []
    M, K = 14, 6
    for i, (p, t) in enumerate(samples):
        up = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
        n = t.cross(up).normalized()
        if i % 2:
            n = t.cross(n).normalized()
        bnorm = t.cross(n).normalized()
        base = len(verts)
        for a in range(M):
            ang = TAU * a / M
            c = p + t * (math.cos(ang) * link_len / 2) + n * (math.sin(ang) * link_len * 0.3)
            radial = (t * math.cos(ang) + n * math.sin(ang)).normalized()
            for k in range(K):
                bk = TAU * k / K
                verts.append(tuple(c + (radial * math.cos(bk) + bnorm * math.sin(bk)) * wire))
        for a in range(M):
            for k in range(K):
                a2, k2 = (a + 1) % M, (k + 1) % K
                faces.append((base + a * K + k, base + a2 * K + k, base + a2 * K + k2, base + a * K + k2))
    return mesh(name, verts, faces, mat)


def sag(p0, p1, drop, n=10):
    p0, p1 = Vector(p0), Vector(p1)
    return [tuple(p0.lerp(p1, i / n) - Vector((0, 0, drop * 4 * (i / n) * (1 - i / n)))) for i in range(n + 1)]


class Piece:
    """build an artifact around the origin, then place it: parts made inside the block get parented"""

    def __init__(self, name, loc, rot=(0, 0, 0), scale=1.0):
        self.name, self.loc, self.rot, self.scale = name, loc, rot, scale

    def __enter__(self):
        self.before = set(bpy.data.objects)
        return self

    def __exit__(self, *exc):
        root = link(bpy.data.objects.new(self.name, None))
        root.empty_display_size = 0.05
        for o in set(bpy.data.objects) - self.before:
            if o.parent is None and o is not root:
                o.parent = root
        root.location = self.loc
        root.rotation_euler = self.rot.to_euler() if isinstance(self.rot, Matrix) else self.rot
        root.scale = (self.scale,) * 3
        self.root = root


# ============================================================================ artifacts (built facing -Y, sitting on z = 0)

def oni_mask(m, name, loc, rot=(0, 0, 0), scale=1.0):
    size = (0.085, 0.055, 0.11)
    with Piece(name, loc, rot, scale) as p:
        half_shell(f'{name}Face', size, m['red_lacquer'])
        for s in (-1, 1):
            x = s * 0.034
            ell(f'{name}Brow{s}', (x, surf_y(size, x, 0.045) + 0.004, 0.045), (0.03, 0.012, 0.012), m['black'], rot=(0, s * 0.35, 0))
            ell(f'{name}Eye{s}', (x, surf_y(size, x, 0.015) - 0.002, 0.015), (0.019, 0.008, 0.012), m['gold'])
            ell(f'{name}Pupil{s}', (x, surf_y(size, x, 0.015) - 0.009, 0.015), (0.006, 0.003, 0.009), m['black'])
            cone(f'{name}Horn{s}', 0.016, 0.002, 0.08, (s * 0.05, 0.0, 0.125), m['bone'], rot=(0.15, s * 0.45, 0))
            cone(f'{name}Tusk{s}', 0.006, 0.0008, 0.03, (s * 0.032, surf_y(size, s * 0.032, -0.05) - 0.012, -0.045), m['bone'], rot=(0, s * 0.15, 0))
        ell(f'{name}Nose', (0, surf_y(size, 0, -0.01) - 0.004, -0.01), (0.02, 0.016, 0.018), m['red_lacquer'])
        ell(f'{name}Mouth', (0, surf_y(size, 0, -0.058) + 0.003, -0.058), (0.045, 0.012, 0.016), m['black'])
    return p.root


def fox_mask(m, name, loc, rot=(0, 0, 0), scale=1.0):
    size = (0.072, 0.05, 0.09)
    red = m['red_lacquer']
    with Piece(name, loc, rot, scale) as p:
        half_shell(f'{name}Face', size, m['mask_white'])
        ell(f'{name}Snout', (0, -0.05, -0.025), (0.026, 0.05, 0.026), m['mask_white'])
        ell(f'{name}NoseTip', (0, -0.1, -0.02), (0.01, 0.006, 0.008), m['black'])
        for s in (-1, 1):
            cone(f'{name}Ear{s}', 0.024, 0.002, 0.06, (s * 0.042, -0.005, 0.1), m['mask_white'], rot=(0, s * 0.35, 0))
            cone(f'{name}EarIn{s}', 0.014, 0.001, 0.04, (s * 0.042, -0.018, 0.097), red, rot=(0, s * 0.35, 0))
            x = s * 0.028
            ell(f'{name}Eye{s}', (x, surf_y(size, x, 0.018) - 0.001, 0.018), (0.016, 0.004, 0.0045), m['black'], rot=(0, -s * 0.4, 0))
            ell(f'{name}Mark{s}', (s * 0.045, surf_y(size, s * 0.045, -0.02) - 0.001, -0.02), (0.012, 0.003, 0.004), red, rot=(0, s * 0.6, 0))
            ell(f'{name}Brow{s}', (s * 0.02, surf_y(size, s * 0.02, 0.05) - 0.001, 0.05), (0.008, 0.003, 0.012), red, rot=(0, -s * 0.5, 0))
        ell(f'{name}Gem', (0, surf_y(size, 0, 0.065) - 0.002, 0.065), (0.008, 0.004, 0.01), m['crystal'])
    return p.root


def skull(m, name, loc, rot=(0, 0, 0), scale=1.0):
    with Piece(name, loc, rot, scale) as p:
        S.blob(f'{name}Bone', [
            ('E', (0, 0.01, 0.085), 0.07, (0.95, 1.15, 1.0)),
            ('E', (0, -0.045, 0.045), 0.05, (0.95, 0.8, 0.75)),
            ('E', (-0.035, -0.04, 0.05), 0.02, (1, 1, 1)),
            ('E', (0.035, -0.04, 0.05), 0.02, (1, 1, 1)),
            ('E', (0, -0.04, 0.012), 0.035, (1.1, 0.95, 0.55)),
        ], m['bone'], voxel=0.004, smooth=6)
        for s in (-1, 1):
            ell(f'{name}Socket{s}', (s * 0.026, -0.082, 0.06), (0.019, 0.012, 0.017), m['void'])
        ell(f'{name}NoseHole', (0, -0.088, 0.035), (0.008, 0.006, 0.011), m['void'])
        for i in range(6):
            box(f'{name}Tooth{i}', (0.007, 0.006, 0.009), (-0.019 + i * 0.0076, -0.075, 0.017), m['bone'], bevel=0.001)
    return p.root


def crystal_cluster(m, name, loc, rot=(0, 0, 0), scale=1.0, mat=None, light=None):
    mat = mat or m['crystal']
    r = random.Random(name)
    with Piece(name, loc, rot, scale) as p:
        S.blob(f'{name}Rock', [('E', (0, 0, 0.015), 0.05, (1.2, 1.0, 0.45)), ('E', (0.03, 0.01, 0.02), 0.03, (1, 1, 0.7))],
               m['dark_steel'], voxel=0.004, smooth=4)
        for i in range(7):
            h = 0.05 + r.random() * 0.09 * (1.4 if i == 0 else 1)
            w = 0.011 + r.random() * 0.01
            tilt = (r.uniform(-0.6, 0.6), r.uniform(-0.6, 0.6), 0) if i else (0.05, 0.1, 0)
            base = Vector((r.uniform(-0.03, 0.03), r.uniform(-0.02, 0.02), 0.02)) if i else Vector((0, 0, 0.02))
            d = Euler(tilt).to_matrix() @ Vector((0, 0, 1))
            cyl(f'{name}Shard{i}', w, h, tuple(base + d * h / 2), mat, rot=tilt, verts=6)
            cone(f'{name}Tip{i}', w, 0.0, w * 2.2, tuple(base + d * (h + w * 1.1)), mat, rot=tilt, verts=6)
        if light:
            pl = bpy.data.lights.new(f'{name}Glow', 'POINT')
            pl.energy, pl.color, pl.shadow_soft_size = light, crystal_rgb(mat), 0.02
            pl.use_shadow = False
            lo = link(bpy.data.objects.new(f'{name}Glow', pl))
            lo.location = (0, -0.06, 0.08)
    return p.root


def crystal_rgb(mat):
    c = principled(mat).inputs['Base Color'].default_value
    return (c[0] ** (1 / 2.2), c[1] ** (1 / 2.2), c[2] ** (1 / 2.2))


def tome(m, name, loc, rot=(0, 0, 0), scale=1.0, cover=None, w=0.16, d=0.22, h=0.05):
    cover = cover or m['leather']
    with Piece(name, loc, rot, scale) as p:
        box(f'{name}Cover', (w, d, h), (0, 0, h / 2), cover, bevel=0.006)
        box(f'{name}Pages', (w - 0.012, d - 0.008, h - 0.014), (0.006, 0, h / 2), m['paper'], bevel=0.002)
        for sx in (-1, 1):
            for sy in (-1, 1):
                box(f'{name}Corner{sx}{sy}', (0.025, 0.025, h + 0.003), (sx * (w / 2 - 0.01), sy * (d / 2 - 0.01), h / 2), m['brass'], bevel=0.002)
        cyl(f'{name}Seal', 0.025, 0.004, (0, 0, h + 0.001), m['brass'], verts=24)
        cyl(f'{name}Gem', 0.009, 0.006, (0, 0, h + 0.003), m['potion_r'], verts=12)
        box(f'{name}Strap', (0.05, 0.018, h + 0.006), (w / 2 - 0.02, 0, h / 2), m['leather_b'], bevel=0.002)
    return p.root


def scroll(m, name, loc, rot=(0, 0, 0), scale=1.0, length=0.22, r=0.02):
    with Piece(name, loc, rot, scale) as p:
        cyl(f'{name}Roll', r, length, (0, 0, r), m['paper'], rot=(0, math.pi / 2, 0), verts=20)
        for s in (-1, 1):
            cyl(f'{name}Knob{s}', r * 0.55, 0.025, (s * (length / 2 + 0.012), 0, r), m['timber_x'], rot=(0, math.pi / 2, 0), verts=12)
        S.torus(f'{name}Tie', r * 1.02, 0.0025, (0.03, 0, r), m['tassel'], rot=(0, math.pi / 2, 0))
        cyl(f'{name}Tassel', 0.004, 0.05, (0.03, -r - 0.002, r - 0.02), m['tassel'], verts=8)
    return p.root


def sealed_box(m, name, loc, rot=(0, 0, 0), scale=1.0, size=(0.2, 0.15, 0.13)):
    w, d, h = size
    with Piece(name, loc, rot, scale) as p:
        box(f'{name}Body', (w, d, h), (0, 0, h / 2), m['timber_x'], bevel=0.004)
        for sx in (-1, 1):
            box(f'{name}Band{sx}', (0.012, d + 0.004, h + 0.004), (sx * w * 0.32, 0, h / 2), m['iron'], bevel=0.001)
        box(f'{name}Talisman', (0.032, 0.003, h * 0.95), (0.0, -d / 2 - 0.002, h / 2 - 0.004), m['talisman'], bevel=0)
        box(f'{name}Talisman2', (w * 0.9, d * 0.18, 0.003), (0.01, 0.0, h + 0.002), m['talisman'], bevel=0)
        bpy.context.object.rotation_euler.z = 0.5
        chain(f'{name}Chain', [(-w / 2 - 0.004, -d / 2 - 0.004, h * 0.15), (w / 2 + 0.004, -d / 2 - 0.004, h * 0.85)], m['iron'], 0.018, 0.0025)
        box(f'{name}Lock', (0.03, 0.012, 0.035), (0.03, -d / 2 - 0.01, h * 0.4), m['brass'], bevel=0.003)
        S.torus(f'{name}Shackle', 0.011, 0.0025, (0.03, -d / 2 - 0.01, h * 0.4 + 0.022), m['iron'], rot=(math.pi / 2, 0, 0))
    return p.root


def sealed_jar(m, name, loc, rot=(0, 0, 0), scale=1.0, mat=None):
    mat = mat or m['ceramic']
    with Piece(name, loc, rot, scale) as p:
        lathe(f'{name}Body', [(0.0, 0), (0.035, 0), (0.05, 0.02), (0.06, 0.06), (0.055, 0.1), (0.035, 0.125), (0.03, 0.14), (0.034, 0.15), (0.0, 0.152)], mat, 28)
        lathe(f'{name}Cloth', [(0.0, 0.17), (0.03, 0.165), (0.045, 0.15), (0.05, 0.13), (0.047, 0.118)], m['paper'], 28)
        S.torus(f'{name}Cord', 0.037, 0.003, (0, 0, 0.138), m['rope'])
        box(f'{name}Talisman', (0.022, 0.003, 0.09), (0, -0.059, 0.065), m['talisman'], bevel=0)
    return p.root


def orb_on_claw(m, name, loc, rot=(0, 0, 0), scale=1.0, cracked=True):
    with Piece(name, loc, rot, scale) as p:
        cyl(f'{name}Base', 0.045, 0.02, (0, 0, 0.01), m['timber_x'], verts=24)
        for i in range(3):
            a = TAU * i / 3
            pts = []
            for k in range(7):
                t = k / 6
                rr = 0.012 + 0.03 * math.sin(t * 2.4)
                pts.append((rr * math.cos(a), rr * math.sin(a), 0.02 + t * 0.07))
            for k in range(6):
                p0, p1 = Vector(pts[k]), Vector(pts[k + 1])
                mid, dv = (p0 + p1) / 2, (p1 - p0)
                o = cyl(f'{name}Claw{i}_{k}', 0.0045 * (1 - k / 8), dv.length * 1.1, tuple(mid), m['gold'], verts=8)
                o.rotation_euler = dv.to_track_quat('Z', 'Y').to_euler()
        S.sphere(f'{name}Orb', 0.042, (0, 0, 0.075), m['crystal_cyan'] if not cracked else m['ember'], segs=24)
        if cracked:
            for i in range(4):
                b = box(f'{name}Crack{i}', (0.002, 0.03, 0.0015), (0, -0.04, 0.07 + i * 0.006), m['void'], bevel=0)
                b.rotation_euler = (0, 0.6 * (i - 1.5), 0.3 * i)
    return p.root


def potion(m, name, loc, rot=(0, 0, 0), scale=1.0, mat=None, tall=False):
    mat = mat or m['potion_g']
    with Piece(name, loc, rot, scale) as p:
        prof = ([(0, 0), (0.022, 0), (0.026, 0.02), (0.024, 0.08), (0.01, 0.1), (0.008, 0.13), (0.0, 0.13)] if tall else
                [(0, 0), (0.025, 0.002), (0.038, 0.03), (0.034, 0.06), (0.012, 0.08), (0.009, 0.105), (0.0, 0.105)])
        lathe(f'{name}Glass', prof, mat, 24)
        top = prof[-2][1]
        cyl(f'{name}Cork', 0.009, 0.02, (0, 0, top + 0.006), m['timber_x'], verts=12)
        S.sphere(f'{name}Wax', 0.012, (0, 0, top + 0.015), m['red_lacquer'], scale=(1, 1, 0.55), segs=12)
        box(f'{name}Label', (0.03, 0.002, 0.022), (0, -0.034 if not tall else -0.025, 0.035), m['paper'], bevel=0)
    return p.root


def hourglass(m, name, loc, rot=(0, 0, 0), scale=1.0):
    with Piece(name, loc, rot, scale) as p:
        for z in (0.0, 0.15):
            cyl(f'{name}Cap{z}', 0.042, 0.014, (0, 0, z + 0.007), m['timber_x'], verts=6)
        for i in range(3):
            a = TAU * i / 3
            cyl(f'{name}Post{i}', 0.004, 0.15, (0.033 * math.cos(a), 0.033 * math.sin(a), 0.082), m['brass'], verts=8)
        lathe(f'{name}Glass', [(0.0, 0.014), (0.026, 0.016), (0.024, 0.05), (0.004, 0.082), (0.024, 0.114), (0.026, 0.148), (0.0, 0.15)], m['glass'], 24)
        lathe(f'{name}Sand', [(0.0, 0.015), (0.022, 0.016), (0.0, 0.04)], m['gold'], 16)
        lathe(f'{name}SandTop', [(0.0, 0.09), (0.016, 0.105), (0.0, 0.105)], m['gold'], 16)
    return p.root


def candle(m, name, loc, h=0.1, r=0.016, light=0.0):
    with Piece(name, loc) as p:
        cyl(f'{name}Wax', r, h, (0, 0, h / 2), m['wax'], verts=16)
        for i in range(3):
            a = rnd.random() * TAU
            ell(f'{name}Drip{i}', (r * math.cos(a), r * math.sin(a), h - 0.012 - rnd.random() * 0.02), (0.004, 0.004, 0.012 + rnd.random() * 0.01), m['wax'], segs=8)
        cyl(f'{name}Wick', 0.0012, 0.01, (0, 0, h + 0.004), m['black'], verts=6)
        ell(f'{name}Flame', (0, 0, h + 0.018), (0.0055, 0.0055, 0.016), m['flame'], segs=12)
        if light:
            pl = bpy.data.lights.new(f'{name}Light', 'POINT')
            pl.energy, pl.color, pl.shadow_soft_size = light, (1.0, 0.62, 0.3), 0.01
            pl.use_shadow = False
            link(bpy.data.objects.new(f'{name}Light', pl)).location = (0, 0, h + 0.03)
    return p.root


def kunai(m, name, loc, rot=(0, 0, 0), scale=1.0):
    with Piece(name, loc, rot, scale) as p:
        I_blade = [(0, 0, 0), (0.07, 0.0, 0), (0.0, 0.02, 0), (0.0, -0.02, 0)]
        verts = [(0.0, 0.0, 0.004), (0.0, 0.0, -0.004), (0.075, 0.0, 0.0), (0.012, 0.019, 0.0), (0.012, -0.019, 0.0)]
        faces = [(0, 3, 2), (0, 2, 4), (1, 2, 3), (1, 4, 2), (0, 4, 1), (0, 1, 3)]
        mesh(f'{name}Blade', verts, faces, m['dark_steel'], smooth=False)
        cyl(f'{name}Grip', 0.006, 0.06, (-0.03, 0, 0), m['leather_b'], rot=(0, math.pi / 2, 0), verts=8)
        S.torus(f'{name}Ring', 0.012, 0.0025, (-0.072, 0, 0), m['dark_steel'], rot=(math.pi / 2, 0, 0))
        del I_blade
    return p.root


def spear(m, name, loc, rot=(0, 0, 0), length=1.6, blade='leaf'):
    """a pole weapon standing along +Z from its butt at the origin"""
    with Piece(name, loc, rot) as p:
        cyl(f'{name}Shaft', 0.013, length, (0, 0, length / 2), m['timber_z'], verts=10)
        cyl(f'{name}Collar', 0.017, 0.05, (0, 0, length), m['brass'], verts=12)
        if blade == 'leaf':
            verts = [(0, 0, length + 0.02), (0.028, 0, length + 0.1), (0, 0, length + 0.26), (-0.028, 0, length + 0.1),
                     (0, 0.006, length + 0.1), (0, -0.006, length + 0.1)]
            faces = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 5, 1), (1, 5, 2), (2, 5, 3), (3, 5, 0)]
            mesh(f'{name}Blade', verts, faces, m['steel'], smooth=False)
        else:   # a curved naginata blade
            pts = []
            for k in range(9):
                t = k / 8
                pts.append((0.035 * t * t, length + 0.03 + t * 0.42, 0.028 * (1 - t) + 0.004))
            vs, fs = [], []
            for k, (x, z, w) in enumerate(pts):
                vs += [(x - w * 0.2, 0.0, z), (x + w, 0.0, z), (x + w * 0.3, 0.005, z), (x + w * 0.3, -0.005, z)]
            for k in range(8):
                a = k * 4
                fs += [(a, a + 2, a + 6, a + 4), (a + 2, a + 1, a + 5, a + 6), (a + 1, a + 3, a + 7, a + 5), (a + 3, a, a + 4, a + 7)]
            mesh(f'{name}Blade', vs, fs, m['steel'], smooth=False)
            cyl(f'{name}Wrap', 0.015, 0.22, (0, 0, length - 0.15), m['tassel'], verts=10)
    return p.root


def katana_prop(m, name, loc, rot=(0, 0, 0), saya=None, length=0.95):
    """a sheathed sword lying along X (for racks and barrels)"""
    saya = saya or m['black']
    with Piece(name, loc, rot) as p:
        cyl(f'{name}Saya', 0.016, length * 0.72, (length * 0.14, 0, 0), saya, rot=(0, math.pi / 2, 0), verts=12)
        cyl(f'{name}Tsuba', 0.034, 0.008, (-length * 0.22, 0, 0), m['iron'], rot=(0, math.pi / 2, 0), verts=16)
        cyl(f'{name}Tsuka', 0.014, length * 0.26, (-length * 0.36, 0, 0), m['leather_b'], rot=(0, math.pi / 2, 0), verts=10)
        cyl(f'{name}Kashira', 0.015, 0.02, (-length * 0.49, 0, 0), m['brass'], rot=(0, math.pi / 2, 0), verts=10)
    return p.root


def lantern(m, name, loc, chain_to=None, size=0.17, light=None):
    """a square iron lantern with glowing panes, hung on a chain"""
    s = size
    with Piece(name, loc) as p:
        box(f'{name}Floor', (s, s, 0.014), (0, 0, 0.007), m['iron'], bevel=0.002)
        box(f'{name}Glow', (s * 0.78, s * 0.78, s * 1.25), (0, 0, 0.014 + s * 0.625), m['lantern_glow'], bevel=0)
        for sx in (-1, 1):
            for sy in (-1, 1):
                box(f'{name}Post{sx}{sy}', (0.012, 0.012, s * 1.3), (sx * s * 0.45, sy * s * 0.45, s * 0.65), m['iron'], bevel=0.001)
        for sx in (-1, 1):
            box(f'{name}BarX{sx}', (0.006, s * 0.9, 0.008), (sx * s * 0.45, 0, s * 0.7), m['iron'], bevel=0)
            box(f'{name}BarY{sx}', (s * 0.9, 0.006, 0.008), (0, sx * s * 0.45, s * 0.7), m['iron'], bevel=0)
        box(f'{name}Rim', (s * 1.06, s * 1.06, 0.016), (0, 0, s * 1.3), m['iron'], bevel=0.002)
        cone(f'{name}Roof', s * 0.76, 0.012, s * 0.42, (0, 0, s * 1.3 + s * 0.21), m['iron'], rot=(0, 0, math.pi / 4), verts=4)
        S.torus(f'{name}Ring', 0.018, 0.004, (0, 0, s * 1.3 + s * 0.45), m['iron'], rot=(math.pi / 2, 0, 0))
        if chain_to:
            top = s * 1.3 + s * 0.47
            chain(f'{name}Chain', [(0, 0, top), (0, 0, chain_to - loc[2])], m['iron'], 0.035, 0.004)
        if light:
            pl = bpy.data.lights.new(f'{name}Light', 'POINT')
            pl.energy, pl.color, pl.shadow_soft_size = light, (1.0, 0.6, 0.28), 0.05
            pl.use_shadow = False
            link(bpy.data.objects.new(f'{name}Light', pl)).location = (0, 0, s * 0.6)
    return p.root


def cloth_drape(m, name, loc, size, rot=(0, 0, 0), mat=None, seed=3):
    """a dust sheet thrown over a box shape: a rounded cover with hanging folds and a ragged hem"""
    w, d, h = size
    mat = mat or m['sheet']
    r = random.Random(seed)
    nu, nv = 40, 22
    verts, faces = [], []
    for i in range(nv + 1):
        v = i / nv
        for j in range(nu):
            a = TAU * j / nu
            c, s_ = math.cos(a), math.sin(a)
            k = max(abs(c), abs(s_))
            x, y = w / 2 * c / k, d / 2 * s_ / k
            if v < 0.35:     # the top, rounded over
                t = v / 0.35
                rr = math.sin(t * math.pi / 2)
                x, y, z = x * rr * 1.02, y * rr * 1.02, h + 0.02 * math.cos(t * math.pi / 2)
            else:            # the sides, hanging in folds, flaring out a little at the hem
                t = (v - 0.35) / 0.65
                fold = 0.018 * math.sin(a * 9 + seed) * t + 0.012 * math.sin(a * 23) * t
                out = 1.02 + 0.08 * t + fold * 4
                x, y = x * out, y * out
                z = h * (1 - t) - (0.03 * r.random() if i == nv else 0) + 0.04 * t * (0.5 + 0.5 * math.sin(a * 5 + seed))
            verts.append((x, y, z))
    for i in range(nv):
        for j in range(nu):
            j2 = (j + 1) % nu
            faces.append((i * nu + j, i * nu + j2, (i + 1) * nu + j2, (i + 1) * nu + j))
    o = mesh(name, verts, faces, mat)
    add_modifier(o, 'SOLIDIFY', thickness=0.004)
    o.location, o.rotation_euler = loc, rot
    return o


def curtain(m, name, x0, x1, top, bottom, y, mat, gather=0.0, seed=5):
    """a heavy cloth hanging in vertical folds from x0 to x1; gather pulls its lower part toward x0 (tied back)"""
    r = random.Random(seed)
    nu, nv = 48, 24
    verts, faces = [], []
    hem = [r.uniform(0.0, 0.08) for _ in range(nu + 1)]
    for i in range(nv + 1):
        t = i / nv
        z = top - (top - bottom) * t
        squeeze = 1 - gather * math.sin(math.pi * t) ** 0.7
        for j in range(nu + 1):
            u = j / nu
            x = x0 + (x1 - x0) * u * squeeze
            yy = y - 0.035 * math.sin(u * TAU * 6.5 + seed) * (0.5 + t) - 0.015 * math.sin(u * TAU * 17)
            zz = z + (hem[j] if i == nv else 0)
            verts.append((x, yy, zz))
    w = nu + 1
    for i in range(nv):
        for j in range(nu):
            faces.append((i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j))
    o = mesh(name, verts, faces, mat)
    add_modifier(o, 'SOLIDIFY', thickness=0.006)
    return o


# ============================================================================ the room

def retire(names=(), prefixes=()):
    coll = bpy.data.collections.get('_Retired') or bpy.data.collections.new('_Retired')
    if coll.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(coll)
    coll.hide_render = True
    coll.hide_viewport = True
    for o in list(OB):
        if o.name in names or any(o.name.startswith(p) for p in prefixes):
            for c in list(o.users_collection):
                c.objects.unlink(o)
            coll.objects.link(o)


def set_mat(name, mat):
    o = OB.get(name)
    if o is None or o.type != 'MESH':
        return
    if o.material_slots:
        for s in o.material_slots:
            s.material = mat
    else:
        o.data.materials.append(mat)


def build_room(m):
    with S.group('BM_Room', BM):
        # stone walls; the back wall gets an opening for the backroom stairs (x -2.1 .. -1.2, up to z 2.05)
        for nm, (x0, x1, z0, z1) in (('BackWallL', (-2.3, -2.1, 0, 2.9)), ('BackWallR', (-1.2, 2.3, 0, 2.9)),
                                     ('BackWallTop', (-2.1, -1.2, 2.05, 2.9))):
            mesh(nm, [(x0, 2.0, z0), (x1, 2.0, z0), (x1, 2.0, z1), (x0, 2.0, z1)], [(0, 1, 2, 3)], m['stone_back'], smooth=False)
        set_mat('SideWallL', m['stone_side'])
        set_mat('SideWallR', m['stone_side'])
        set_mat('Ceiling', m['ceiling'])
        # uneven stone-flag floor
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=70, y_subdivisions=70, size=4.6, location=(0, -0.15, 0.0))
        fl = bpy.context.object
        fl.name = 'BM_FloorFlags'
        fl.data.materials.append(m['floor'])
        tex = bpy.data.textures.get('BM_FloorBumps') or bpy.data.textures.new('BM_FloorBumps', 'CLOUDS')
        tex.noise_scale = 0.35
        add_modifier(fl, 'DISPLACE', texture=tex, strength=0.012, mid_level=0.5)
        # heavy, slightly crooked ceiling beams; posts and knee braces on the walls
        for i, y in enumerate((-1.6, -0.4, 0.8, 1.8)):
            o = box(f'BM_Beam{i}', (4.6, 0.22, 0.26), (0, y, 2.745), m['timber_x'], bevel=0.012)
            o.rotation_euler.x = rnd.uniform(-0.012, 0.012)
        for i, x in enumerate((-2.15, -1.25, 1.25, 2.15)):
            box(f'BM_BeamLong{i}', (0.2, 4.6, 0.2), (x, -0.15, 2.72), m['timber_y'], bevel=0.01)
        posts = [(-2.2, 1.9), (2.2, 1.9), (-2.2, -2.35), (-2.2, -1.25), (2.2, 0.5)]
        for i, (x, y) in enumerate(posts):
            o = box(f'BM_Post{i}', (0.18, 0.18, 2.9), (x, y, 1.45), m['timber_z'], bevel=0.012)
            o.rotation_euler = (rnd.uniform(-0.01, 0.01), rnd.uniform(-0.01, 0.01), 0)
        for i, (x, y, dx, dy) in enumerate(((-2.2, 1.9, 1, 0), (2.2, 1.9, -1, 0), (-2.2, -1.25, 0, 1), (-2.2, -1.25, 0, -1), (2.2, 0.5, 0, -1))):
            o = box(f'BM_Brace{i}', (0.12, 0.12, 0.75), (x + dx * 0.27, y + dy * 0.27, 2.45), m['timber_z'], bevel=0.008)
            o.rotation_euler = (dy * -0.78, dx * 0.78, 0)
        # low timber skirting so the stone meets the floor cleanly
        box('BM_SkirtBack', (4.6, 0.06, 0.16), (0, 1.97, 0.08), m['timber_x'], bevel=0.006)
        box('BM_SkirtL', (0.06, 4.6, 0.16), (-2.27, -0.15, 0.08), m['timber_y'], bevel=0.006)
        box('BM_SkirtR', (0.06, 4.6, 0.16), (2.27, -0.15, 0.08), m['timber_y'], bevel=0.006)
        # cobweb-dark corners: soot patches are in the stone; hanging chains from the beams add menace
        for i, (a, b_, drop) in enumerate((((-0.9, 1.75, 2.62), (0.2, 1.75, 2.62), 0.32), ((1.4, -1.6, 2.62), (2.1, -0.9, 2.62), 0.25),
                                          ((-2.05, -1.0, 2.62), (-2.05, 0.2, 2.62), 0.3))):
            chain(f'BM_HangChain{i}', sag(a, b_, drop, 12), m['iron'], 0.04, 0.0045)


def build_entrance(m):
    """the street door behind Jack: a stone front wall around it, a heavy iron-banded door, a barred spy window"""
    x, y = S.DOOR_AT.x, S.DOOR_AT.y
    x0, x1, top = x - 0.54, x + 0.54, 2.17
    with S.group('BM_Entrance', BM):
        for nm, (a, b_, z0, z1) in (('BM_FrontWallL', (-2.3, x0, 0, 2.9)), ('BM_FrontWallR', (x1, 2.3, 0, 2.9)),
                                     ('BM_FrontWallTop', (x0, x1, top, 2.9))):
            mesh(nm, [(a, y - 0.06, z0), (b_, y - 0.06, z0), (b_, y - 0.06, z1), (a, y - 0.06, z1)], [(0, 1, 2, 3)], m['stone_back'], smooth=False)
        for nm in ('DoorFrameL', 'DoorFrameR', 'DoorFrameTop'):
            set_mat(nm, m['timber_z'])
        set_mat('Door', m['timber_z'])
        set_mat('BellBracket', m['iron'])
        dy = y + 0.055                     # the door's inner face
        for z in (0.25, 1.05, 1.85):
            box(f'BM_DoorBand{z}', (0.94, 0.014, 0.07), (x, dy, z), m['iron'], bevel=0.003)
            for k in range(6):
                S.sphere(f'BM_DoorStud{z}_{k}', 0.011, (x - 0.4 + k * 0.16, dy + 0.008, z), m['iron'], scale=(1, 0.6, 1), segs=10)
        # small barred spy window (the moonlight still comes through it)
        box('BM_SpyWindow', (0.26, 0.07, 0.2), (x, y + 0.02, 1.55), S_mat('NightWindow', m), bevel=0)
        box('BM_SpyFrame', (0.32, 0.02, 0.26), (x, dy + 0.004, 1.55), m['iron'], bevel=0.004)
        for k in range(4):
            cyl(f'BM_SpyBar{k}', 0.007, 0.22, (x - 0.09 + k * 0.06, dy + 0.012, 1.55), m['iron'], verts=8)
        # a heavy slide bolt and a talisman against what's outside
        box('BM_DoorBolt', (0.3, 0.03, 0.04), (x + 0.3, dy + 0.02, 1.2), m['iron'], bevel=0.004)
        box('BM_DoorBoltKeep', (0.06, 0.05, 0.08), (x + 0.47, dy + 0.025, 1.2), m['iron'], bevel=0.004)
        box('BM_DoorTalisman', (0.07, 0.004, 0.26), (x - 0.25, dy + 0.004, 1.4), m['talisman'], bevel=0)
        bpy.context.object.rotation_euler.y = -0.06


def S_mat(name, m):
    return bpy.data.materials.get(name) or m['lantern_glow']


def build_backroom(m):
    """the opening behind the owner: a timber frame, stone steps going down into blue-lit dark, a torn curtain"""
    x0, x1, top = -2.1, -1.2, 2.05
    cx = (x0 + x1) / 2
    with S.group('BM_Backroom', BM):
        box('BM_ArchPostL', (0.16, 0.2, top + 0.1), (x0 - 0.04, 1.98, (top + 0.1) / 2), m['timber_z'], bevel=0.012)
        box('BM_ArchPostR', (0.16, 0.2, top + 0.1), (x1 + 0.04, 1.98, (top + 0.1) / 2), m['timber_z'], bevel=0.012)
        box('BM_ArchLintel', (1.2, 0.24, 0.2), (cx, 1.98, top + 0.1), m['timber_x'], bevel=0.012)
        # the passage behind: side walls, a low ceiling, steps going down
        for nm, xx in (('BM_PassL', x0), ('BM_PassR', x1)):
            mesh(nm, [(xx, 2.0, -1.5), (xx, 4.2, -1.5), (xx, 4.2, top), (xx, 2.0, top)], [(0, 1, 2, 3)], m['stone_side'], smooth=False)
        mesh('BM_PassTop', [(x0, 2.0, top), (x1, 2.0, top), (x1, 4.2, top - 0.6), (x0, 4.2, top - 0.6)], [(0, 1, 2, 3)], m['stone_back'], smooth=False)
        mesh('BM_PassEnd', [(x0, 4.2, -1.5), (x1, 4.2, -1.5), (x1, 4.2, top), (x0, 4.2, top)], [(0, 1, 2, 3)], m['void'], smooth=False)
        for k in range(8):
            top_ = -k * 0.17
            box(f'BM_Step{k}', (x1 - x0, 0.28, top_ + 1.5), (cx, 2.12 + k * 0.26, (top_ - 1.5) / 2), m['floor'], bevel=0.008)
        # torn curtain, tied back to the left: a gap on the right shows the steps
        curtain(m, 'BM_Curtain', x0 + 0.02, x1 - 0.05, top - 0.02, 0.05, 1.95, m['curtain'], gather=0.45)
        cyl('BM_CurtainRod', 0.014, (x1 - x0) + 0.2, (cx, 1.95, top - 0.01), m['iron'], rot=(0, math.pi / 2, 0), verts=10)
        tie = S.torus('BM_CurtainTie', 0.25, 0.012, (x0 + 0.24, 1.95, top - (top - 0.05) * 0.5), m['rope'])
        tie.scale = (1, 0.3, 1)
        # a talisman nailed to the frame, a skull lantern hook
        box('BM_ArchTalisman', (0.05, 0.004, 0.2), (x1 + 0.04, 1.875, 1.55), m['talisman'], bevel=0)
        box('BM_ArchTalisman2', (0.05, 0.004, 0.2), (x0 - 0.04, 1.875, 1.7), m['talisman'], bevel=0)
        bpy.context.object.rotation_euler.y = 0.12
        # cold light rising from below
        leak = OB.get('BackDoorLeak')
        if leak:
            leak.location = (cx, 3.0, -0.5)
            leak.rotation_euler = (math.radians(-120), 0, 0)
            leak.data.energy = 160
            leak.data.size = 0.8
            leak.data.color = (0.35, 0.55, 1.0)


def build_shelves(m):
    """the relic shelves behind the owner: a heavy timber unit, each shelf a small composition"""
    zs = (1.25, 1.7, 2.15)
    with S.group('BM_Shelves', BM):
        for i, z in enumerate(zs):
            box(f'BM_Shelf{i}', (2.16, 0.32, 0.05), (0.75, 1.84, z - 0.01), m['timber_x'], bevel=0.006)
            for x in (-0.15, 0.75, 1.65):
                box(f'BM_Bracket{i}_{x}', (0.02, 0.2, 0.12), (x, 1.9, z - 0.08), m['iron'], bevel=0.002)
        for x in (-0.36, 1.86):
            box(f'BM_Upright{x}', (0.1, 0.34, 2.45), (x, 1.84, 1.225), m['timber_z'], bevel=0.01)
        box('BM_ShelfCap', (2.36, 0.38, 0.08), (0.75, 1.84, 2.47), m['timber_x'], bevel=0.01)
        # a low cabinet of many small locked drawers under the shelves
        box('BM_DrawerCase', (1.52, 0.36, 0.98), (0.45, 1.8, 0.49), m['timber_x'], bevel=0.01)
        box('BM_DrawerTop', (1.58, 0.4, 0.04), (0.45, 1.8, 1.0), m['counter'], bevel=0.006)
        pulls = []
        for r_ in range(4):
            for c in range(6):
                x = -0.175 + c * 0.25
                z = 0.12 + r_ * 0.22 + 0.1
                box(f'BM_Drawer{r_}{c}', (0.225, 0.02, 0.19), (x, 1.61, z), m['timber_x'], bevel=0.006)
                pulls.append(box(f'BM_DPull{r_}{c}', (0.05, 0.012, 0.016), (x, 1.595, z + 0.03), m['brass'], bevel=0.003))
                pulls.append(box(f'BM_DLabel{r_}{c}', (0.06, 0.004, 0.03), (x, 1.598, z - 0.035), m['paper'], bevel=0))
        join(pulls, 'BM_DrawerFittings')
        # --- top shelf (z 2.15): tomes, a skull with a candle, a sealed jar, a scroll stack
        t = zs[2] + 0.015
        tome(m, 'BM_TomeA', (-0.12, 1.83, t), (0, 0, 0.1))
        tome(m, 'BM_TomeB', (-0.12, 1.83, t + 0.05), (0, 0, -0.15), cover=m['leather_g'], w=0.14, d=0.2, h=0.045)
        skull(m, 'BM_SkullTop', (0.18, 1.8, t), (0, 0, 0.25), 1.0)
        candle(m, 'BM_SkullCandle', (0.18, 1.83, t + 0.155), h=0.05, r=0.012, light=0.6)
        sealed_jar(m, 'BM_JarTop', (0.5, 1.84, t), (0, 0, 0.2), 1.1, m['ceramic_red'])
        for k in range(4):
            scroll(m, f'BM_ScrollTop{k}', (0.85 + (k % 2) * 0.02, 1.84 - 0.01 * k, t + k * 0.036), (0, 0, 0.05 * k), 1.0, length=0.24)
        hourglass(m, 'BM_Hourglass', (1.2, 1.84, t), (0, 0, 0.4), 1.0)
        tome(m, 'BM_TomeC', (1.5, 1.83, t), (0, 0, -0.08), cover=m['leather_b'], w=0.18, d=0.24, h=0.06)
        # --- middle shelf (z 1.7, behind the owner's head): the oni mask is the star, crystals and a fox mask
        t = zs[1] + 0.015
        stand_oni = box('BM_MaskStand', (0.1, 0.06, 0.012), (0.42, 1.86, t + 0.006), m['timber_x'], bevel=0.002)
        del stand_oni
        oni_mask(m, 'BM_OniShelf', (0.42, 1.88, t + 0.135), (-0.12, 0, 0), 1.25)
        crystal_cluster(m, 'BM_CrystalShelf', (0.05, 1.82, t), (0, 0, 0.4), 1.25, light=2.5)
        sealed_box(m, 'BM_BoxShelf', (-0.2, 1.84, t), (0, 0, 0.15), 1.0)
        fox_mask(m, 'BM_FoxShelf', (0.82, 1.9, t + 0.12), (-0.15, 0, -0.2), 1.1)
        orb_on_claw(m, 'BM_OrbShelf', (1.1, 1.82, t), (0, 0, 0), 1.2, cracked=True)
        potion(m, 'BM_PotionA', (1.33, 1.8, t), mat=m['potion_g'])
        potion(m, 'BM_PotionB', (1.41, 1.86, t), mat=m['potion_r'], tall=True)
        potion(m, 'BM_PotionC', (1.48, 1.79, t), mat=m['potion_g'], tall=True, scale=0.8)
        candle(m, 'BM_ShelfCandle1', (1.6, 1.8, t), h=0.09, light=0.8)
        # --- lower shelf (z 1.25): kunai on velvet, a scroll rack, a sealed box, a crystal, a broken staff
        t = zs[0] + 0.015
        box('BM_KunaiCloth', (0.3, 0.2, 0.006), (-0.05, 1.82, t + 0.003), m['velvet'], bevel=0.002)
        for k in range(3):
            kunai(m, f'BM_Kunai{k}', (-0.08 + k * 0.035, 1.82 - 0.02 * k, t + 0.012), (0, 0, 0.5 + k * 0.35), 1.2)
        sealed_box(m, 'BM_BoxLow', (0.3, 1.84, t), (0, 0, -0.1), 1.15, size=(0.22, 0.16, 0.12))
        sealed_jar(m, 'BM_JarLow', (0.6, 1.84, t), (0, 0, -0.3), 1.0)
        crystal_cluster(m, 'BM_CrystalLow', (0.9, 1.82, t), (0, 0, -0.5), 1.0, mat=m['crystal_cyan'], light=1.5)
        skull(m, 'BM_SkullLow', (1.2, 1.82, t), (0, 0, -0.3), 0.85)
        # broken staff with its gem, the two halves lying apart
        cyl('BM_StaffA', 0.01, 0.3, (1.48, 1.8, t + 0.012), m['timber_x'], rot=(0, math.pi / 2, 0.2), verts=10)
        cyl('BM_StaffB', 0.01, 0.18, (1.62, 1.86, t + 0.012), m['timber_x'], rot=(0, math.pi / 2, -0.4), verts=10)
        S.sphere('BM_StaffGem', 0.022, (1.36, 1.78, t + 0.024), m['crystal'], segs=16)
        # a wall rack between the backroom arch and the shelves: two blades hung handle-up, chained
        for k, (x, saya) in enumerate(((-0.86, m['black']), (-0.64, m['red_lacquer']))):
            katana_prop(m, f'BM_RackKatana{k}', (x, 1.93, 1.58), (0, math.pi / 2, 0), saya=saya)
            for z in (1.3, 1.85):
                box(f'BM_RackHook{k}{z}', (0.05, 0.08, 0.02), (x, 1.96, z - 0.03), m['iron'], bevel=0.002)
        box('BM_RackBoard', (0.5, 0.03, 0.9), (-0.75, 1.985, 1.58), m['timber_z'], bevel=0.006)
        chain('BM_RackChain', sag((-1.0, 1.9, 1.75), (-0.5, 1.9, 1.75), 0.08, 8), m['iron'], 0.03, 0.004)
        box('BM_RackTalisman', (0.05, 0.004, 0.18), (-0.75, 1.966, 2.0), m['talisman'], bevel=0)
        # selective light on the star pieces (no shadows: the laptop's shadow budget is spent on the key lights)
        accent('BM_OniSpot', (0.42, 1.2, 2.2), (0.42, 1.88, t + 0.6), 25, (1.0, 0.55, 0.3), 18)


def accent(name, loc, target, energy, color, angle_deg, soft=0.4):
    sp = bpy.data.lights.new(name, 'SPOT')
    sp.energy, sp.color = energy, color
    sp.spot_size = math.radians(angle_deg)
    sp.spot_blend = soft
    sp.shadow_soft_size = 0.05
    sp.use_shadow = False
    o = link(bpy.data.objects.new(name, sp))
    o.location = loc
    look_at(o, target)
    return o


def join(objs, name):
    objs = [o for o in objs if o is not None]
    if not objs:
        return None
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    for o in objs:
        for mod in list(o.modifiers):
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    return o


def build_counter(m):
    """old, heavy, scarred: thick slab top, iron-strapped plank front, a locked compartment, a drawer bank at the end"""
    Z = S.COUNTER_Z
    set_mat('CounterTop', m['counter'])
    set_mat('CounterBody', m['timber_x'])
    set_mat('FootRail', m['brass'])
    for i in (-1.1, 0, 1.1):
        set_mat(f'FootRailPost{i}', m['brass'])
    with S.group('BM_Counter', BM):
        box('BM_CounterSlab', (2.66, 0.72, 0.07), (0, 0, Z - 0.095), m['counter'], bevel=0.015)
        # plank front with iron straps and studs
        for k in range(16):
            x = -1.22 + k * 0.163
            o = box(f'BM_CPlank{k}', (0.155, 0.03, 0.84), (x, -0.275, 0.47), m['timber_z'], bevel=0.006)
            o.rotation_euler.y = rnd.uniform(-0.006, 0.006)
        studs = []
        for z in (0.2, 0.78):
            box(f'BM_CStrap{z}', (2.52, 0.012, 0.05), (0, -0.295, z), m['iron'], bevel=0.003)
            for k in range(18):
                studs.append(S.sphere(f'BM_CStud{z}_{k}', 0.008, (-1.2 + k * 0.141, -0.302, z), m['iron'], scale=(1, 0.6, 1), segs=10))
        join(studs, 'BM_CounterStuds')
        # the locked compartment (left of centre): iron-framed door, hasp and padlock, a chain
        cx = -0.62
        box('BM_SafeDoor', (0.42, 0.03, 0.4), (cx, -0.305, 0.5), m['timber_x'], bevel=0.006)
        for dz in (-0.19, 0.19):
            box(f'BM_SafeFrameH{dz}', (0.44, 0.016, 0.03), (cx, -0.322, 0.5 + dz), m['iron'], bevel=0.002)
        for dx in (-0.21, 0.21):
            box(f'BM_SafeFrameV{dx}', (0.03, 0.016, 0.42), (cx + dx, -0.322, 0.5), m['iron'], bevel=0.002)
        box('BM_SafeHasp', (0.05, 0.014, 0.09), (cx + 0.12, -0.33, 0.5), m['iron'], bevel=0.002)
        box('BM_Padlock', (0.06, 0.03, 0.065), (cx + 0.12, -0.35, 0.44), m['brass'], bevel=0.008)
        S.torus('BM_PadlockShackle', 0.02, 0.005, (cx + 0.12, -0.35, 0.485), m['iron'], rot=(math.pi / 2, 0, 0))
        chain('BM_SafeChain', sag((cx - 0.2, -0.335, 0.62), (cx + 0.12, -0.36, 0.47), 0.05, 8), m['iron'], 0.028, 0.004)
        box('BM_SafeTalisman', (0.04, 0.004, 0.16), (cx - 0.1, -0.325, 0.48), m['talisman'], bevel=0)
        bpy.context.object.rotation_euler.y = 0.08
        # a bank of small drawers on the right end (seen from the side cameras)
        for r_ in range(3):
            z = 0.2 + r_ * 0.27
            box(f'BM_EndDrawer{r_}', (0.03, 0.46, 0.22), (1.265, 0.02, z), m['timber_y'], bevel=0.006)
            box(f'BM_EndPull{r_}', (0.014, 0.08, 0.02), (1.285, 0.02, z + 0.04), m['brass'], bevel=0.004)
            cyl(f'BM_EndKeyhole{r_}', 0.012, 0.006, (1.283, 0.02, z - 0.04), m['brass'], rot=(0, math.pi / 2, 0), verts=12)
        # worn appraisal cloth instead of green felt: deep oxblood velvet with a gold border
        mat_ = OB.get('AppraisalMat')
        if mat_:
            set_mat('AppraisalMat', m['velvet'])
            cx_, cy_ = S.MAT_AT.x, S.MAT_AT.y - 0.02
            for nm, size, loc in (('N', (1.15, 0.01, 0.002), (cx_, cy_ + 0.2, Z + 0.0065)), ('S', (1.15, 0.01, 0.002), (cx_, cy_ - 0.2, Z + 0.0065)),
                                  ('W', (0.01, 0.4, 0.002), (cx_ - 0.565, cy_, Z + 0.0065)), ('E', (0.01, 0.4, 0.002), (cx_ + 0.565, cy_, Z + 0.0065))):
                box(f'BM_MatTrim{nm}', size, loc, m['gold'], bevel=0)
        # props: a strongbox where the cash register was, coins, ink + quill, calipers, tweezers, a key ring, candles
        rx, ry = -1.0, 0.12
        box('BM_Strongbox', (0.34, 0.26, 0.2), (rx, ry, Z + 0.1), m['dark_steel'], bevel=0.012)
        for dx in (-0.12, 0.12):
            box(f'BM_StrongBand{dx}', (0.03, 0.27, 0.21), (rx + dx, ry, Z + 0.1), m['iron'], bevel=0.003)
        box('BM_StrongPlate', (0.07, 0.01, 0.08), (rx, ry - 0.135, Z + 0.12), m['brass'], bevel=0.003)
        cyl('BM_StrongKeyhole', 0.008, 0.004, (rx, ry - 0.141, Z + 0.125), m['black'], rot=(math.pi / 2, 0, 0), verts=10)
        coins = []
        for k in range(14):
            a, rr = rnd.random() * TAU, rnd.random() * 0.06
            coins.append(cyl(f'BM_Coin{k}', 0.012, 0.003, (-0.62 + rr * math.cos(a), 0.2 + rr * math.sin(a), Z + 0.002 + (k // 5) * 0.003), m['gold'], verts=14))
            coins[-1].rotation_euler = (rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), 0)
        join(coins, 'BM_Coins')
        cyl('BM_CoinTray', 0.085, 0.012, (-0.62, 0.2, Z + 0.006), m['brass'], verts=24)
        lathe('BM_InkPot', [(0, 0), (0.028, 0), (0.03, 0.03), (0.012, 0.045), (0.012, 0.05), (0, 0.05)], m['black'], 20, loc=(0.78, 0.25, Z))
        quill = cone('BM_Quill', 0.012, 0.001, 0.26, (0.82, 0.27, Z + 0.13), m['paper'], rot=(0.45, -0.25, 0), verts=8)
        quill.scale = (1, 0.25, 1)
        # calipers and tweezers by the mat
        for k, a in enumerate((-0.25, 0.25)):
            o = box(f'BM_Caliper{k}', (0.004, 0.13, 0.004), (0.55, -0.12, Z + 0.004), m['brass'], bevel=0)
            o.rotation_euler.z = a
        S.torus('BM_CaliperPivot', 0.008, 0.002, (0.55, -0.06, Z + 0.004), m['brass'])
        o = box('BM_Tweezers', (0.003, 0.11, 0.003), (0.66, -0.15, Z + 0.003), m['steel'], bevel=0)
        o.rotation_euler.z = 0.4
        S.torus('BM_KeyRing', 0.035, 0.003, (-0.72, -0.18, Z + 0.003), m['iron'])
        for k in range(3):
            a = k * 0.9
            o = box(f'BM_Key{k}', (0.008, 0.07, 0.003), (-0.72 + 0.06 * math.cos(a), -0.18 + 0.06 * math.sin(a), Z + 0.003), m['brass'], bevel=0)
            o.rotation_euler.z = a + math.pi / 2
        candle(m, 'BM_CounterCandle1', (1.02, -0.22, Z), h=0.16, r=0.018, light=1.2)
        candle(m, 'BM_CounterCandle2', (1.07, -0.12, Z), h=0.09, r=0.015)
        # the ledger becomes an old leather ledger, open
        set_mat('Ledger', m['leather'])
        set_mat('LedgerPages', m['paper'])


def build_displays(m):
    """the relic case on the left wall, a bell jar, a weapon barrel, covered pieces, a hanging cage"""
    with S.group('BM_Display', BM):
        # left-wall relic case (the old curio): glass front, chained shut, purple light inside
        set_mat('CurioBody', m['timber_z'])
        set_mat('CurioCrown', m['timber_x'])
        set_mat('CurioBack', m['velvet'])
        for i in range(4):
            set_mat(f'CurioShelf{i}', m['timber_x'])
        for nm in ('CurioDoorFrame-1', 'CurioDoorFrame1'):
            set_mat(nm, m['iron'])
        g = OB.get('CurioGlass')
        if g:
            g.hide_render = False
            g.hide_viewport = False
            set_mat('CurioGlass', m['glass'])
        X = -1.88
        chain('BM_CurioChainA', sag((X, -1.05, 1.85), (X, -0.05, 0.6), 0.05, 12), m['iron'], 0.04, 0.0055)
        chain('BM_CurioChainB', sag((X, -0.05, 1.85), (X, -1.05, 0.6), 0.05, 12), m['iron'], 0.04, 0.0055)
        box('BM_CurioLock', (0.04, 0.08, 0.09), (X - 0.005, -0.55, 1.22), m['brass'], bevel=0.008)
        S.torus('BM_CurioShackle', 0.026, 0.006, (X - 0.005, -0.55, 1.28), m['iron'], rot=(0, math.pi / 2, 0))
        box('BM_CurioTalisman', (0.004, 0.06, 0.26), (X + 0.002, -0.85, 1.5), m['talisman'], bevel=0)
        # its contents: a skull, a crystal, the fox mask's twin, a sealed jar, a tome
        Y = -2.06
        F = math.pi / 2
        oni_mask(m, 'BM_CurioOni', (Y - 0.04, -0.75, 1.48), (0, 0, F), 1.1)
        crystal_cluster(m, 'BM_CurioCrystal', (Y, -0.3, 1.36), (0, 0, F), 1.3, light=3.0)
        skull(m, 'BM_CurioSkull', (Y, -0.55, 0.96), (0, 0, F + 0.3), 1.0)
        sealed_jar(m, 'BM_CurioJar', (Y, -0.85, 0.96), (0, 0, F), 1.0, m['ceramic_red'])
        orb_on_claw(m, 'BM_CurioOrb', (Y, -0.25, 0.96), (0, 0, 0), 1.1, cracked=False)
        tome(m, 'BM_CurioTome', (Y, -0.6, 0.56), (0, 0, F), cover=m['leather_g'])
        potion(m, 'BM_CurioPotion1', (Y, -0.25, 0.56), mat=m['potion_r'], tall=True)
        potion(m, 'BM_CurioPotion2', (Y, -0.92, 0.56), mat=m['potion_g'])
        hourglass(m, 'BM_CurioHourglass', (Y, -0.5, 1.76), (0, 0, 0.3), 1.0)
        cl = OB.get('CurioLight')
        if cl:
            cl.data.color = (0.75, 0.5, 1.0)
            cl.data.energy = 14

        # wall pieces (left wall, seen behind Jack in the side shot): a giant oni mask over crossed naginata,
        # and a hanging scroll with a seal circle
        W = -2.24
        flat = Euler((0, 0, math.pi / 2)).to_matrix()
        MY = 0.3
        spear(m, 'BM_WallNaginataA', (W + 0.04, MY - 0.45, 0.95), Euler((-0.72, 0, 0)).to_matrix() @ flat, 1.3, 'naginata')
        spear(m, 'BM_WallNaginataB', (W + 0.06, MY + 0.45, 0.95), Euler((0.72, 0, 0)).to_matrix() @ flat, 1.3, 'naginata')
        oni_mask(m, 'BM_WallOni', (W + 0.03, MY, 1.55), (0, 0, math.pi / 2), 2.4)
        accent('BM_WallOniSpot', (-1.3, MY, 2.6), (W, MY, 1.55), 30, (1.0, 0.5, 0.25), 22)
        scroll_hang = box('BM_HangScroll', (0.006, 0.5, 0.8), (W + 0.02, -1.65, 1.55), m['paper'], bevel=0)
        del scroll_hang
        for z in (1.15, 1.95):
            cyl(f'BM_HangRod{z}', 0.012, 0.6, (W + 0.03, -1.65, z), m['timber_y'], rot=(math.pi / 2, 0, 0), verts=10)
        S.torus('BM_SealCircle', 0.17, 0.008, (W + 0.025, -1.65, 1.6), m['red_lacquer'], rot=(0, math.pi / 2, 0))
        S.torus('BM_SealCircle2', 0.12, 0.004, (W + 0.026, -1.65, 1.6), m['red_lacquer'], rot=(0, math.pi / 2, 0))
        for k in range(3):
            o = box(f'BM_SealStroke{k}', (0.004, 0.2, 0.01), (W + 0.027, -1.65, 1.6), m['red_lacquer'], bevel=0)
            o.rotation_euler.x = k * math.pi / 3

        # weapon barrel by the door (where the umbrella stand was)
        bx, by = -1.88, -1.72
        lathe('BM_Barrel', [(0, 0.0), (0.17, 0.0), (0.2, 0.15), (0.21, 0.3), (0.2, 0.45), (0.17, 0.58), (0.0, 0.58)], m['barrel'], 28, loc=(bx, by, 0))
        for z, r_ in ((0.08, 0.183), (0.5, 0.183)):
            S.torus(f'BM_BarrelHoop{z}', r_, 0.008, (bx, by, z), m['iron'])
        spear(m, 'BM_BarrelSpear', (bx + 0.03, by, 0.1), (0.12, -0.05, 0), 1.75, 'leaf')
        spear(m, 'BM_BarrelNaginata', (bx - 0.05, by + 0.04, 0.1), (-0.1, 0.12, 0.6), 1.55, 'naginata')
        katana_prop(m, 'BM_BarrelKatanaA', (bx + 0.02, by - 0.06, 0.75), (0, 1.25, 0.3), saya=m['red_lacquer'])
        katana_prop(m, 'BM_BarrelKatanaB', (bx - 0.06, by - 0.02, 0.7), (0, 1.35, 2.2))
        for k in range(2):
            cyl(f'BM_BarrelStaff{k}', 0.012, 1.3, (bx + 0.06 - k * 0.1, by + 0.06, 0.7), m['timber_z'], rot=(0.15 - k * 0.3, 0.1, 0), verts=10)
        S.sphere('BM_StaffOrb', 0.035, (bx + 0.16, by + 0.16, 1.36), m['crystal_cyan'], segs=16)

        # the sold-items cabinet: aged wood, corner irons, a velvet cloth inside
        for nm in ('CabinetBase', 'CabinetTop') + tuple(f'CabinetPost{a}{b}' for a in (-0.3, 0.3) for b in (-0.23, 0.23)):
            set_mat(nm, m['timber_z'])
        set_mat('CabinetGlassFront', m['glass'])
        set_mat('CabinetGlassSide', m['glass'])
        set_mat('CabinetStandBack', m['velvet'])
        cx, cy = S.CABINET_AT.x, S.CABINET_AT.y
        cloth_drape(m, 'BM_CabinetCloth', (cx, cy, 1.84), (0.6, 0.5, 0.06), mat=m['velvet'], seed=8)
        candle(m, 'BM_CabinetCandle', (cx - 0.18, cy - 0.1, 1.9), h=0.12, light=0.8)
        skull(m, 'BM_CabinetSkull', (cx + 0.1, cy, 1.9), (0, 0, 0.5), 0.9)

        # crates in the corner: sealed with talismans and rope, one under a dust sheet
        for nm in ('Crate1', 'Crate2'):
            set_mat(nm, m['barrel'])
        cloth_drape(m, 'BM_CrateSheet', (1.95, 1.0, 0.0), (0.47, 0.47, 0.74), mat=m['sheet'], seed=4)
        box('BM_CrateTalisman', (0.004, 0.06, 0.24), (1.66, 1.0, 0.42), m['talisman'], bevel=0)
        chain('BM_CrateChain', [(1.66, 0.72, 0.62), (1.66, 1.28, 0.18)], m['iron'], 0.04, 0.005)

        # the chest behind the owner: chained and sealed
        set_mat('Chest', m['barrel'])
        set_mat('ChestLid', m['barrel'])
        for nm in ('ChestBand-1.35', 'ChestBand-1.75'):
            set_mat(nm, m['iron'])
        set_mat('ChestLock', m['brass'])
        chain('BM_ChestChain', sag((-1.86, 1.05, 0.44), (-1.24, 1.05, 0.44), 0.12, 10), m['iron'], 0.035, 0.005)
        box('BM_ChestTalisman', (0.05, 0.004, 0.2), (-1.42, 1.045, 0.25), m['talisman'], bevel=0)

        # a bell jar on a stone plinth by the counter's end: a floating cracked gem
        px, py = 1.45, -0.9
        box('BM_Plinth', (0.3, 0.3, 0.95), (px, py, 0.475), m['stone_back'], bevel=0.02)
        box('BM_PlinthCap', (0.36, 0.36, 0.05), (px, py, 0.975), m['timber_x'], bevel=0.01)
        cyl('BM_BellBase', 0.12, 0.03, (px, py, 1.015), m['timber_x'], verts=32)
        lathe('BM_BellJar', [(0.105, 1.03), (0.105, 1.28), (0.09, 1.33), (0.05, 1.355), (0.0, 1.36)], m['glass'], 32)
        S.torus('BM_BellKnob', 0.012, 0.005, (px, py, 1.37), m['brass'])
        bpy.data.objects['BM_BellJar'].location = (px, py, 0)
        crystal_cluster(m, 'BM_BellCrystal', (px, py, 1.07), (0, 0, 0.3), 0.9, mat=m['crystal'], light=2.0)
        accent('BM_BellSpot', (px - 0.1, py - 0.2, 2.5), (px, py, 1.1), 14, (0.8, 0.6, 1.0), 14)

        # hanging iron cage with an ember orb (back right corner, above the crates)
        hx, hy, hz = -1.25, 0.75, 1.85
        with Piece('BM_Cage', (hx, hy, hz)) as p:
            cyl('BM_CageFloor', 0.11, 0.012, (0, 0, 0.006), m['iron'], verts=20)
            for k in range(10):
                a = TAU * k / 10
                cyl(f'BM_CageBar{k}', 0.003, 0.3, (0.105 * math.cos(a), 0.105 * math.sin(a), 0.15), m['iron'], verts=6)
            cone('BM_CageDome', 0.11, 0.01, 0.12, (0, 0, 0.36), m['iron'], verts=20)
            S.torus('BM_CageHook', 0.025, 0.004, (0, 0, 0.44), m['iron'], rot=(math.pi / 2, 0, 0))
            S.sphere('BM_CageOrb', 0.045, (0, 0, 0.1), m['ember'], segs=20)
            pl = bpy.data.lights.new('BM_CageGlow', 'POINT')
            pl.energy, pl.color, pl.shadow_soft_size = 4.0, (1.0, 0.42, 0.12), 0.03
            pl.use_shadow = False
            link(bpy.data.objects.new('BM_CageGlow', pl)).location = (0, 0, 0.12)
        del p
        chain('BM_CageChain', [(hx, hy, hz + 0.46), (hx, hy, 2.62)], m['iron'], 0.04, 0.0045)


def build_lighting(m):
    """lanterns instead of office pendants, candle sconces, darker fill, a warmer grade"""
    with S.group('BM_Lights', BM):
        for i, x in enumerate((-0.55, 0.65)):
            lantern(m, f'BM_Lantern{i}', (x, 0.05, 2.02), chain_to=2.9, size=0.17)
            ll = OB.get(f'LampLight{i}')
            if ll:
                ll.location.z = 1.99
                ll.data.color = (1.0, 0.6, 0.3)
                ll.data.energy = 170
        lantern(m, 'BM_LanternDoor', (-1.35, -1.95, 2.12), chain_to=2.9, size=0.15)
        for side, x, y, rz in (('L', -2.17, -1.15, -math.pi / 2), ('R', 2.17, -0.55, math.pi / 2)):
            with Piece(f'BM_Sconce{side}', (x, y, 1.78), (0, 0, rz)) as p:
                box(f'BM_Sconce{side}Plate', (0.1, 0.015, 0.18), (0, 0.04, 0.05), m['iron'], bevel=0.003)
                box(f'BM_Sconce{side}Arm', (0.012, 0.1, 0.012), (0, -0.005, 0.0), m['iron'], bevel=0)
                cyl(f'BM_Sconce{side}Dish', 0.04, 0.01, (0, -0.05, 0.005), m['iron'], verts=16)
            candle(m, f'BM_Sconce{side}Candle', (x + (0.05 if side == 'L' else -0.05), y, 1.79), h=0.12, r=0.017)
            del p
        for nm, e in (('ShelfLight0', 4), ('ShelfLight1', 5), ('ShelfLight2', 3)):
            o = OB.get(nm)
            if o:
                o.data.energy = e
                o.data.color = (1.0, 0.62, 0.32)
        ks = OB.get('KeySoft')
        if ks:
            ks.data.energy = 38
            ks.data.color = (1.0, 0.72, 0.48)
        f = OB.get('Fill')
        if f:
            f.data.energy = 3
            f.data.color = (0.55, 0.65, 1.0)
        for nm in ('SconceLLight', 'SconceRLight'):
            o = OB.get(nm)
            if o:
                o.data.energy = 9
                o.data.color = (1.0, 0.6, 0.28)
                o.location.z = 1.95
        if HAZE > 0:
            build_haze()
        # world: near black, a hint of cold blue
        w = bpy.context.scene.world
        bg = next((n for n in w.node_tree.nodes if n.type == 'BACKGROUND'), None)
        if bg:
            bg.inputs['Color'].default_value = (0.004, 0.005, 0.008, 1)
            bg.inputs['Strength'].default_value = 1.0
        vs = bpy.context.scene.view_settings
        for want in ('AgX - Medium High Contrast', 'Medium High Contrast'):
            try:
                vs.look = want
                break
            except TypeError:
                pass


def build_haze():
    """a thin room-filling volume. OFF by default: on this laptop's Intel GPU any EEVEE volume renders pure white"""
    with S.group('BM_Lights', BM):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.2, 1.45))
        hz = bpy.context.object
        hz.name = 'BM_Haze'
        hz.scale = (4.58, 4.38, 2.88)
        hm = bpy.data.materials.get('BM_HazeVol') or bpy.data.materials.new('BM_HazeVol')
        if hasattr(hm, "use_nodes") and not hm.node_tree:
            hm.use_nodes = True
        hnt = hm.node_tree
        for n_ in list(hnt.nodes):
            hnt.nodes.remove(n_)
        out = hnt.nodes.new('ShaderNodeOutputMaterial')
        vol = hnt.nodes.new('ShaderNodeVolumePrincipled')
        vol.inputs['Density'].default_value = HAZE
        vol.inputs['Color'].default_value = (*hexcol('#c8a890'), 1)
        vol.inputs['Anisotropy'].default_value = 0.35
        hnt.links.new(vol.outputs[0], out.inputs['Volume'])
        hz.data.materials.append(hm)
        hz.hide_render = HAZE <= 0
        ee = bpy.context.scene.eevee
        for attr, val in (('volumetric_tile_size', '8'), ('volumetric_samples', 32), ('volumetric_end', 9.0)):
            if hasattr(ee, attr):
                try:
                    setattr(ee, attr, val)
                except (TypeError, ValueError):
                    pass


RETIRE_NAMES = {
    'BackWall', 'Beam0', 'Beam1', 'Beam2', 'Beam3', 'Wainscot', 'WainscotL', 'WainscotR', 'ChairRailBack', 'ChairRailL', 'ChairRailR', 'Floor',
    'BackDoor', 'BackDoorBand0.35', 'BackDoorBand1.0', 'BackDoorBand1.65', 'BackDoorKnob', 'BackDoorGlow',
    'ClockFace', 'ClockRim', 'ClockHour', 'ClockMinute',
    'Shelf0', 'Shelf1', 'Shelf2',
    'RegisterBody', 'RegisterTop', 'RegisterSign', 'RegisterDrawer', 'Pen',
    'ServiceBell', 'ServiceBellBase', 'ServiceBellPin',
    'LampShade0', 'LampShade1', 'LampBulb0', 'LampBulb1', 'LampCord0', 'LampCord1',
    'Globe', 'GlobeMeridian', 'GlobeStandBase', 'GlobeStandPost',
    'UmbrellaStand', 'Cane0', 'Cane1', 'Cane2', 'CaneKnob',
    'FrameB1', 'FrameB1Canvas', 'FrameL1', 'FrameL1Canvas', 'FrameL2', 'FrameL2Canvas',
    'SconceLArm', 'SconceLPlate', 'SconceLShade', 'SconceRArm', 'SconceRPlate', 'SconceRShade',
    'DoorWindow', 'DoorWindowBarV', 'DoorWindowBarH',
    'LanternBase', 'LanternChain', 'LanternGlass', 'LanternPost-1-1', 'LanternPost-11', 'LanternPost1-1', 'LanternPost11', 'LanternTop',
    'CounterPanel0', 'CounterPanel1', 'CounterPanel2', 'CounterPanel3', 'CounterPanel4', 'Rug',
    'CabinetPeg-0.16', 'CabinetPeg0.16',
}
RETIRE_PREFIXES = ('ClockTick', 'RegisterKey', 'Jar', 'Box', 'Book', 'Helm', 'Scroll', 'Vase', 'PriceTag',
                   'RackPeg', 'RackBack', 'RackSword', 'CurioBook', 'CurioBottle', 'CurioBox', 'CurioMask', 'CurioOrb', 'CurioVase')


def main():
    global BM
    os.makedirs(os.path.join(HERE, '_backup'), exist_ok=True)
    shutil.copy2(bpy.data.filepath, os.path.join(HERE, '_backup', f'pawn_shop_master-{time.strftime("%Y%m%d-%H%M%S")}.blend'))
    # clear an earlier run
    old = bpy.data.collections.get('BlackMarket')
    if old:
        for o in list(old.all_objects):
            bpy.data.objects.remove(o, do_unlink=True)
        for c in list(old.children_recursive):
            bpy.data.collections.remove(c)
        bpy.data.collections.remove(old)
    for nm in ('BackWallL', 'BackWallR', 'BackWallTop', 'BM_Haze', 'BM_FrontWallL', 'BM_FrontWallR', 'BM_FrontWallTop'):
        if nm in OB:
            bpy.data.objects.remove(OB[nm], do_unlink=True)
    BM = bpy.data.collections.new('BlackMarket')
    bpy.context.scene.collection.children.link(BM)
    retire(RETIRE_NAMES, RETIRE_PREFIXES)
    m = materials()
    build_room(m)
    build_entrance(m)
    build_backroom(m)
    build_shelves(m)
    build_counter(m)
    build_displays(m)
    build_lighting(m)
    for me in list(bpy.data.meshes):
        if me.users == 0:
            bpy.data.meshes.remove(me)
    for mt in list(bpy.data.materials):
        if mt.users == 0:
            bpy.data.materials.remove(mt)
    n = len(list(BM.all_objects))
    print(f'BLACKMARKET built {n} objects')
    bpy.ops.wm.save_mainfile()
    print('BLACKMARKET saved')


BM = None
HAZE = 0.0   # >0 adds a volumetric haze; keep 0 on the Intel laptop (volumes render white)
if __name__ == '__main__':
    main()

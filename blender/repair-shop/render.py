"""Render one shot of the Straw Hat repair.

  blender -b --factory-startup -P blender/repair-shop/render.py -- --shot arrival --out <dir> [--frame N] [--scale 50] [--samples 24]

Shots (24 fps): arrival (96), orbit (144), ticket (1 still), stitch (192), reveal (132)
"""
import argparse
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scene as S  # noqa: E402

LAMP = 180


def key(obj, path, frame, value, interp=None):
    setattr_path(obj, path, value)
    obj.keyframe_insert(data_path=path, frame=frame)
    if interp:
        ad = obj.animation_data
        act = ad.action if ad else None
        if act is not None:
            for fc in fcurves_of(act):
                if fc.data_path == path:
                    for kp in fc.keyframe_points:
                        if int(kp.co.x) == frame:
                            kp.interpolation = interp


def fcurves_of(action):
    if hasattr(action, 'fcurves'):
        return action.fcurves
    # Blender 5 layered actions
    out = []
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                out.extend(bag.fcurves)
    return out


def setattr_path(obj, path, value):
    if '.' in path:
        head, tail = path.rsplit('.', 1)
        setattr(obj.path_resolve(head), tail, value)
    else:
        setattr(obj, path, value)


def aim(cam, loc, target, lens=50, fstop=None, focus=None):
    cam.location = Vector(loc)
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.data.lens = lens
    if fstop:
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop = fstop
        cam.data.dof.focus_distance = ((Vector(focus or target)) - cam.location).length
    else:
        cam.data.dof.use_dof = False


def key_cam(cam, frame, loc, target, lens, fstop=None, focus=None):
    aim(cam, loc, target, lens, fstop, focus)
    cam.keyframe_insert('location', frame=frame)
    cam.keyframe_insert('rotation_euler', frame=frame)
    cam.data.keyframe_insert('lens', frame=frame)
    if fstop:
        cam.data.dof.keyframe_insert('focus_distance', frame=frame)


def lamp_level(ctx, frame, k):
    ctx['lamp'].energy = LAMP * k
    ctx['lamp'].keyframe_insert('energy', frame=frame)
    b = S.principled(ctx['bulb'])
    b.inputs['Emission Strength'].default_value = 12 * k
    b.inputs['Emission Strength'].keyframe_insert('default_value', frame=frame)


def stitches_done(ctx, n, frame=1):
    for i, (obj, _) in enumerate(ctx['stitches']):
        s = 1 if i < n else 0
        obj.scale = (s, s, s)
        obj.keyframe_insert('scale', frame=frame)


def hide_needle(ctx, frame=1):
    ctx['needle'].location = (0, 0, -5)
    ctx['needle'].keyframe_insert('location', frame=frame)


def tear_point(r=0.205, z=0.014):
    t = S.TEAR_ANGLE
    return Vector((r * math.cos(t), r * math.sin(t), z))


# ----------------------------------------------------------------------------- shots

def shot_arrival(ctx):
    sc = ctx['scene']
    sc.frame_start, sc.frame_end = 1, 96
    sc.render.use_motion_blur = True
    stitches_done(ctx, 0)
    hide_needle(ctx)
    # the lamp clicks on with a flicker
    for f, k in ((1, 0), (9, 0), (10, 1.15), (11, 0.25), (13, 1.0), (14, 0.55), (16, 1.0)):
        lamp_level(ctx, f, k)
    hat = ctx['hat']
    key(hat, 'location', 1, (0, 0, 0.9))
    key(hat, 'rotation_euler', 1, (math.radians(14), math.radians(-8), math.radians(-30)))
    key(hat, 'location', 20, (0, 0, 0.62))
    key(hat, 'location', 31, (0, 0, 0.0), 'LINEAR')
    key(hat, 'rotation_euler', 31, (math.radians(-3), math.radians(2), math.radians(-6)))
    key(hat, 'location', 36, (0, 0, 0.022))
    key(hat, 'location', 41, (0, 0, 0.0))
    key(hat, 'rotation_euler', 44, (0, 0, 0))
    key(hat, 'location', 96, (0, 0, 0.0))
    key_cam(ctx['cam'], 1, (0.06, -1.02, 0.5), (0, 0.02, 0.06), 40)
    key_cam(ctx['cam'], 96, (0.03, -0.86, 0.4), (0, 0.0, 0.05), 40)


def shot_orbit(ctx):
    sc = ctx['scene']
    sc.frame_start, sc.frame_end = 1, 144
    stitches_done(ctx, 0)
    hide_needle(ctx)
    lamp_level(ctx, 1, 1)
    tp = tear_point()
    for f in range(1, 145, 8):
        u = (f - 1) / 143
        u = u * u * (3 - 2 * u)
        a = math.radians(-112 + 52 * u)
        r = 0.6 - 0.12 * u
        loc = (r * math.cos(a), r * math.sin(a), 0.3 - 0.08 * u)
        target = Vector((0, 0, 0.05)).lerp(tp, u)
        key_cam(ctx['cam'], f, loc, target, 50, fstop=2.8, focus=tp)


def shot_ticket(ctx):
    sc = ctx['scene']
    sc.frame_start = sc.frame_end = 1
    stitches_done(ctx, 0)
    hide_needle(ctx)
    lamp_level(ctx, 1, 1)
    t = bpy.data.objects['Ticket'].location
    key_cam(ctx['cam'], 1, (t.x + 0.02, t.y - 0.07, 0.24), (t.x, t.y + 0.005, 0), 50, fstop=4, focus=(t.x, t.y, 0))


def shot_stitch(ctx):
    sc = ctx['scene']
    sc.frame_start, sc.frame_end = 1, 192
    stitches_done(ctx, 0)
    lamp_level(ctx, 1, 1)
    tp = tear_point(0.205, 0.012)
    out = Vector((math.cos(S.TEAR_ANGLE), math.sin(S.TEAR_ANGLE), 0))
    side = Vector((-out.y, out.x, 0))
    cam_a = tp + out * 0.3 + side * -0.12 + Vector((0, 0, 0.24))
    cam_b = tp + out * 0.27 + side * -0.09 + Vector((0, 0, 0.22))
    key_cam(ctx['cam'], 1, cam_a, tp, 60, fstop=5.6, focus=tp)
    key_cam(ctx['cam'], 192, cam_b, tp, 60, fstop=5.6, focus=tp)
    needle = ctx['needle']
    tilt = (math.radians(35), 0, S.TEAR_ANGLE + math.radians(90))
    key(needle, 'rotation_euler', 1, tilt)
    first = 14
    every = 24
    for i, (obj, mid) in enumerate(ctx['stitches']):
        s = first + i * every
        above = mid + Vector((0, 0, 0.035)) + side * 0.004
        key(needle, 'location', s - 10, above)
        key(needle, 'location', s - 2, mid + Vector((0, 0, 0.003)))
        key(needle, 'location', s + 6, above)
        key(obj, 'scale', s - 2, (0, 0, 0))
        key(obj, 'scale', s + 4, (1, 1, 1))
    last = first + (len(ctx['stitches']) - 1) * every
    key(needle, 'location', 192, ctx['stitches'][-1][1] + Vector((0, 0, 0.08)) + out * 0.03)


def shot_reveal(ctx):
    sc = ctx['scene']
    sc.frame_start, sc.frame_end = 1, 132
    stitches_done(ctx, S.STITCHES)
    hide_needle(ctx)
    lamp_level(ctx, 1, 1)
    hat = ctx['hat']
    key(hat, 'rotation_euler', 1, (0, 0, math.radians(-28)))
    key(hat, 'rotation_euler', 132, (0, 0, math.radians(6)))
    key_cam(ctx['cam'], 1, (0.0, -0.8, 0.31), (0, 0, 0.07), 45, fstop=4, focus=(0, -0.1, 0.05))
    key_cam(ctx['cam'], 132, (0.0, -0.6, 0.23), (0, 0, 0.08), 45, fstop=4, focus=(0, -0.1, 0.05))


SHOTS = {'arrival': shot_arrival, 'orbit': shot_orbit, 'ticket': shot_ticket, 'stitch': shot_stitch, 'reveal': shot_reveal}


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument('--shot', required=True, choices=[*SHOTS, 'preview'])
    p.add_argument('--out', required=True)
    p.add_argument('--frame', type=int, default=None, help='render just this frame (a test still)')
    p.add_argument('--scale', type=int, default=100)
    p.add_argument('--samples', type=int, default=24)
    p.add_argument('--save-blend', default=None)
    p.add_argument('--step', type=int, default=1, help='render every Nth frame (smoothed later)')
    a = p.parse_args(argv)

    if a.shot == 'preview':
        # one still from each shot, in one run (shaders compile once)
        os.makedirs(a.out, exist_ok=True)
        for name, frame in (('arrival', 70), ('stitch', 60), ('stitch', 180), ('reveal', 120)):
            ctx = S.build(torn=name != 'reveal')
            sc = ctx['scene']
            S.setup_render(sc, samples=a.samples)
            sc.render.resolution_percentage = a.scale
            SHOTS[name](ctx)
            sc.frame_set(frame)
            sc.render.filepath = os.path.join(a.out, f'preview-{name}-{frame:03d}.png')
            bpy.ops.render.render(write_still=True)
        return
    ctx = S.build(torn=a.shot != 'reveal')
    sc = ctx['scene']
    S.setup_render(sc, samples=a.samples)
    sc.render.resolution_percentage = a.scale
    SHOTS[a.shot](ctx)
    os.makedirs(a.out, exist_ok=True)
    if a.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=a.save_blend)
    if a.frame is not None:
        sc.frame_set(a.frame)
        sc.render.filepath = os.path.join(a.out, f'{a.shot}-test-{a.frame:04d}.png')
        bpy.ops.render.render(write_still=True)
    else:
        sc.frame_step = a.step
        sc.render.filepath = os.path.join(a.out, '')
        bpy.ops.render.render(animation=True)


if __name__ == '__main__':
    main()

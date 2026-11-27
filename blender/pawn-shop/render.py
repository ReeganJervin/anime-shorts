"""Render one shot of a pawn shop episode from the master file.

  blender -b blender/pawn-shop/pawn_shop_master.blend -P blender/pawn-shop/render.py -- --item Wado --shot owner --out <dir>
     [--frame N]  one test still        [--scale 67]  % of 1080x1920 (67 = 720x1280)
     [--samples 16]                     [--step 2]   every Nth frame (encode.mjs smooths it back to 30 fps)
     [--shot preview]  one still of every shot, into <dir>

Every shot is 24 fps. The same shots work for every item: only --item changes.
"""
import argparse
import math
import os
import sys

import bpy
from mathutils import Euler, Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import items as I  # noqa: E402
import shop as S  # noqa: E402

class _Objects:
    """bpy.data.objects, looked up fresh each time (the preview reopens the master file between shots)"""
    def __getitem__(self, name):
        return bpy.data.objects[name]

    def __iter__(self):
        return iter(list(bpy.data.objects))

    def __contains__(self, name):
        return name in bpy.data.objects


OB = _Objects()


# ----------------------------------------------------------------------------- keyframes

def key(obj, path, frame, value, interp='BEZIER'):
    """set obj.<path> = value and keyframe it (path like 'location', 'rotation_euler', 'data.energy')"""
    target, attr = (obj.path_resolve(path.rsplit('.', 1)[0]), path.rsplit('.', 1)[1]) if '.' in path else (obj, path)
    setattr(target, attr, value)
    target.keyframe_insert(attr, frame=frame)
    for fc in fcurves(target):
        if fc.data_path == attr:
            for kp in fc.keyframe_points:
                if int(round(kp.co.x)) == frame:
                    kp.interpolation = interp


def fcurves(idblock):
    ad = getattr(idblock, 'animation_data', None)
    act = ad.action if ad else None
    if act is None:
        return []
    if hasattr(act, 'fcurves'):
        return act.fcurves
    out = []  # Blender 5: layered actions
    for layer in act.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                out.extend(bag.fcurves)
    return out


def ease(t):
    return t * t * (3 - 2 * t)


def use_cam(name, frames, push=0.0, lens_to=None):
    """make camera `name` active for the shot, drifting `push` metres toward its target over the shot"""
    sc = bpy.context.scene
    cam = OB[name]
    sc.camera = cam
    sc.frame_start, sc.frame_end = 1, frames
    fwd = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1))
    key(cam, 'location', 1, cam.location.copy())
    key(cam, 'location', frames, cam.location + fwd * push)
    if lens_to:
        key(cam, 'data.lens', 1, cam.data.lens)
        key(cam, 'data.lens', frames, lens_to)
    if cam.data.dof.use_dof and push:
        d = cam.data.dof.focus_distance
        key(cam, 'data.dof.focus_distance', 1, d)
        key(cam, 'data.dof.focus_distance', frames, d - push)
    return cam


def breathe(obj, frames, amount=1.2, period=96, phase=0.0, axis=0):
    """a slow sway of `obj` around one axis (degrees), as keyframes every 12 frames"""
    base = obj.rotation_euler.copy()
    for f in range(1, frames + 1, 12):
        r = base.copy()
        r[axis] += math.radians(amount * math.sin(math.tau * (f / period) + phase))
        key(obj, 'rotation_euler', f, r)


def lay_on_mat(it, angle=-8):
    """the item rests on the display stand (SwordStandSeat in the master), or lies on the mat if there is none"""
    r = it['root']
    seat = bpy.data.objects.get('SwordStandSeat')
    if seat is not None:
        bpy.context.view_layer.update()
        r.matrix_world = seat.matrix_world.copy()
        return
    r.location = S.MAT_AT + Vector((0, -0.02, 0.006 + it['thickness']))
    r.rotation_euler = Euler((0, 0, math.radians(angle)))


# ----------------------------------------------------------------------------- shots

def shot_arrival(it, frames=72):
    """Wide: Jack at the counter lays the item down on the mat."""
    use_cam('CAM_Establish', frames, push=0.25)
    r = it['root']
    lay_on_mat(it)
    rest = r.location.copy()
    key(r, 'location', 1, rest + Vector((-0.05, -0.32, 0.22)))
    key(r, 'rotation_euler', 1, Euler((math.radians(-12), 0, math.radians(-20))))
    key(r, 'location', 30, rest + Vector((0, -0.02, 0.01)))
    key(r, 'location', 36, rest)
    key(r, 'rotation_euler', 36, Euler((0, 0, math.radians(-8))))
    # Jack's right arm follows the item down, then draws back
    arm = OB['JackArmR']
    base = arm.rotation_euler.copy()
    key(arm, 'rotation_euler', 1, Euler((base.x + math.radians(-25), base.y, base.z)))
    key(arm, 'rotation_euler', 34, base)
    key(arm, 'rotation_euler', 60, Euler((base.x + math.radians(-14), base.y, base.z)))
    breathe(OB['OwnerSpine'], frames, 0.8)


def shot_appraise(it, frames=96):
    """Close on the mat: the blade slides an inch out of its sheath and a glint runs along it."""
    lay_on_mat(it, angle=-38)
    use_cam('CAM_Item', frames, push=0.06)
    if it.get('blade'):
        b = it['blade']
        key(b, 'location', 18, Vector((0, 0, 0)))
        key(b, 'location', 56, Vector((-0.075, 0, 0)))
    glint = bpy.data.lights.new('Glint', 'POINT')
    glint.energy = 0
    glint.color = (1.0, 0.95, 0.85)
    glint.shadow_soft_size = 0.005
    g = S.link(bpy.data.objects.new('Glint', glint))
    start = it['root'].matrix_world @ Vector((-0.02, -0.06, 0.05))
    end = it['root'].matrix_world @ Vector((0.12, -0.06, 0.05))
    key(g, 'location', 50, start)
    key(g, 'location', 78, end)
    key(g, 'data.energy', 50, 0.0)
    key(g, 'data.energy', 60, 6.0)
    key(g, 'data.energy', 78, 0.0)


def shot_origin(it, frames=144):
    """The origin stage: the item floats in the dark, turning slowly, embers rising around it."""
    o = S.ORIGIN_STAGE
    r = it['root']
    use_cam('CAM_Origin', frames, push=0.35)
    key(r, 'location', 1, o + Vector((0, 0, -0.02)))
    key(r, 'location', frames, o + Vector((0, 0, 0.03)))
    key(r, 'rotation_euler', 1, Euler((math.radians(-14), math.radians(-22), math.radians(-28))))
    key(r, 'rotation_euler', frames, Euler((math.radians(-14), math.radians(-22), math.radians(28))))
    for fc in fcurves(r):
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'
    for i, e in enumerate(o2 for o2 in OB if o2.name.startswith('Ember')):
        p = e.location.copy()
        drift = Vector((0.05 * math.sin(i), 0.0, 0.35 + 0.25 * ((i * 37) % 10) / 10))
        key(e, 'location', 1, p, 'LINEAR')
        key(e, 'location', frames, p + drift, 'LINEAR')


def shot_owner(it, frames=144):
    """Over Jack's shoulder onto the owner: breathing, a tilt of the head, then he leans in."""
    lay_on_mat(it)
    use_cam('CAM_Owner', frames, push=0.08)
    spine, head = OB['OwnerSpine'], OB['OwnerHead']
    key(spine, 'rotation_euler', 1, Euler((0, 0, 0)))
    key(spine, 'rotation_euler', 70, Euler((math.radians(1.2), 0, 0)))
    key(spine, 'rotation_euler', 110, Euler((math.radians(5.5), 0, math.radians(-1.5))))
    key(spine, 'rotation_euler', frames, Euler((math.radians(6), 0, math.radians(-1.5))))
    key(head, 'rotation_euler', 1, Euler((math.radians(4), 0, math.radians(-3))))
    key(head, 'rotation_euler', 60, Euler((math.radians(1), 0, math.radians(4))))
    key(head, 'rotation_euler', 120, Euler((math.radians(-3), 0, math.radians(1))))
    key(head, 'rotation_euler', frames, Euler((math.radians(-3), 0, math.radians(1))))
    # the glasses catch the lamp: a small light just off the lenses pulses as the head moves
    glare = bpy.data.lights.new('LensGlare', 'POINT')
    glare.shadow_soft_size = 0.02
    glare.color = (1.0, 0.9, 0.75)
    g = S.link(bpy.data.objects.new('LensGlare', glare))
    g.location = OB['OwnerHead'].matrix_world @ Vector((0.05, -0.32, 0.18))
    key(g, 'data.energy', 1, 1.5)
    key(g, 'data.energy', 60, 4.0)
    key(g, 'data.energy', 120, 2.0)


def shot_jack(it, frames=144):
    """Over the owner's shoulder onto Jack: still, breathing; for a moment something glints inside the hood."""
    lay_on_mat(it)
    use_cam('CAM_Jack', frames, push=0.06)
    breathe(OB['JackSpine'], frames, 0.8)
    head = OB['JackHead']
    key(head, 'rotation_euler', 1, Euler((math.radians(-4), 0, math.radians(2))))
    key(head, 'rotation_euler', 90, Euler((math.radians(-2), 0, math.radians(-3))))
    key(head, 'rotation_euler', frames, Euler((math.radians(-5), 0, math.radians(-2))))
    eyes = bpy.data.materials['JackEyes']
    em = S.principled(eyes).inputs['Emission Strength']
    for f, v in ((1, 0.0), (84, 0.0), (92, 14.0), (104, 0.0)):
        em.default_value = v
        em.keyframe_insert('default_value', frame=f)


def shot_walkaway(it, frames=72):
    """Jack takes the item back off the mat and turns toward the door."""
    lay_on_mat(it)
    use_cam('CAM_Jack', frames)
    r = it['root']
    arm = OB['JackArmR']
    rest = r.location.copy()
    key(r, 'location', 1, rest)
    key(r, 'location', 20, rest + Vector((-0.02, -0.28, 0.12)))
    key(r, 'rotation_euler', 1, r.rotation_euler.copy())
    key(r, 'rotation_euler', 20, Euler((0, 0, math.radians(-75))))
    key(arm, 'rotation_euler', 1, arm.rotation_euler.copy())
    key(arm, 'rotation_euler', 20, Euler((math.radians(-20), 0, 0)))
    # from frame 20 the item rides with Jack's arm
    bpy.context.scene.frame_set(20)
    c = r.constraints.new('CHILD_OF')
    c.target = arm
    c.inverse_matrix = arm.matrix_world.inverted()
    c.influence = 0
    c.keyframe_insert('influence', frame=19)
    c.influence = 1
    c.keyframe_insert('influence', frame=20)
    root = OB['JackRoot']
    key(root, 'rotation_euler', 20, Euler((0, 0, 0)))
    key(root, 'rotation_euler', 56, Euler((0, 0, math.radians(-120))))
    key(root, 'location', 20, root.location.copy())
    key(root, 'location', 60, root.location + Vector((0.05, -0.18, 0)))


def shot_deal(it, frames=96):
    """From above the counter: the money slides to Jack, the item slides to the owner."""
    lay_on_mat(it)
    use_cam('CAM_Deal', frames, push=0.05)
    money = OB['Money']
    key(money, 'location', 14, money.location.copy())
    key(money, 'location', 52, money.location + Vector((-0.25, -0.5, 0)))
    r = it['root']
    key(r, 'location', 40, r.location.copy())
    key(r, 'location', 80, r.location + Vector((0.0, 0.22, 0)))


def shot_cabinet(it, frames=96):
    """The closing shot: the item rests in the glass cabinet and the cabinet light comes on."""
    r = it['root']
    c = S.CABINET_AT
    r.location = Vector((c.x, c.y + 0.08, 1.1))
    r.rotation_euler = Euler((0, 0, 0))
    use_cam('CAM_Cabinet', frames, push=0.15)
    OB['CabinetGlassFront'].hide_render = True  # we look through the front: its reflections only fog the shot
    light = OB['CabinetLight']
    key(light, 'data.energy', 1, 0.0)
    key(light, 'data.energy', 12, 0.0)
    key(light, 'data.energy', 44, 90.0)


SHOTS = {
    'arrival': shot_arrival, 'appraise': shot_appraise, 'origin': shot_origin, 'owner': shot_owner,
    'jack': shot_jack, 'walkaway': shot_walkaway, 'deal': shot_deal, 'cabinet': shot_cabinet,
}
PREVIEW_FRAME = {'arrival': 50, 'appraise': 70, 'origin': 60, 'owner': 100, 'jack': 95, 'walkaway': 50, 'deal': 70, 'cabinet': 80}


def setup(a):
    sc = bpy.context.scene
    S.RS.setup_render(sc, samples=a.samples)
    sc.render.resolution_percentage = a.scale
    return sc


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument('--item', default='Wado', choices=list(I.ITEMS))
    p.add_argument('--shot', required=True, choices=[*SHOTS, 'preview'])
    p.add_argument('--out', required=True)
    p.add_argument('--frame', type=int, default=None)
    p.add_argument('--scale', type=int, default=67)
    p.add_argument('--samples', type=int, default=16)
    p.add_argument('--step', type=int, default=1)
    a = p.parse_args(argv)
    if 'CAM_Establish' not in OB:
        raise SystemExit('Open the master file: blender -b blender/pawn-shop/pawn_shop_master.blend -P ... (make it with build.py)')
    os.makedirs(a.out, exist_ok=True)
    master = bpy.data.filepath

    shots = list(SHOTS) if a.shot == 'preview' else [a.shot]
    for name in shots:
        if a.shot == 'preview' and name != shots[0]:
            bpy.ops.wm.open_mainfile(filepath=master)  # a clean scene for each shot
        sc = setup(a)
        it = I.get_item(a.item)
        SHOTS[name](it)
        if a.shot == 'preview' or a.frame is not None:
            f = a.frame if a.frame is not None else PREVIEW_FRAME[name]
            sc.frame_set(f)
            sc.render.filepath = os.path.join(a.out, f'{name}-{f:03d}.png')
            bpy.ops.render.render(write_still=True)
        else:
            sc.frame_step = a.step
            sc.render.filepath = os.path.join(a.out, '')
            bpy.ops.render.render(animation=True)


if __name__ == '__main__':
    main()

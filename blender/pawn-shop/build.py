"""Build the pawn shop master file from code.

  blender -b --factory-startup -P blender/pawn-shop/build.py            makes pawn_shop_master.blend (refuses to overwrite)
  blender -b --factory-startup -P blender/pawn-shop/build.py -- --force  rebuilds it; your old file is copied to _backup/ first

Once it exists, open pawn_shop_master.blend in Blender and improve anything by hand (the owner's face, Jack's coat,
more curios on the shelves). Every render uses your saved file; keep the object names render.py uses
(OwnerSpine, OwnerHead, JackRoot, JackArmR, Money, CabinetLight, CAM_* ...).
"""
import os
import shutil
import sys
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shop as S  # noqa: E402

MASTER = os.path.join(HERE, 'pawn_shop_master.blend')


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    if os.path.exists(MASTER):
        if '--force' not in argv:
            raise SystemExit(f'{MASTER} already exists (it may have your hand edits). Rebuild with: -- --force')
        os.makedirs(os.path.join(HERE, '_backup'), exist_ok=True)
        dest = os.path.join(HERE, '_backup', f'pawn_shop_master-{time.strftime("%Y%m%d-%H%M%S")}.blend')
        shutil.copy2(MASTER, dest)
        print('backed up the old master to', dest)
    sc = S.build()
    S.RS.setup_render(sc)
    sc.render.resolution_percentage = 67
    bpy.ops.wm.save_as_mainfile(filepath=MASTER, compress=True)
    print('saved', MASTER)


if __name__ == '__main__':
    main()

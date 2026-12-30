"""M56 Head Mounted Sight, visible left-side assembly in the Aliens (1986) film still:
https://www.avpcentral.com/images/smartgun/smartgun-harness.webp
Photo-scaled to the existing human head, not surveyed prop dimensions. The unseen back is plain;
no invented lettering, switches, rear sockets or personal gun markings are added.
Game axes: +X is the operator's left, +Y up, +Z forward. Origin: existing skull centre.
Run: blender --background --python tools/spee-assets/build_m56_hms.py
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import reset, box, cyl, mesh, join, box_uv, export, apply, Matrix, Vector


def hms():
    reset()
    parts = []
    # The visible band follows the cap/skull behind the temples. No hidden adjustment mechanism is inferred.
    path = [(math.cos(a)*.109, .022+math.sin(a)*.115, -.018-math.sin(a)*.025)
            for a in [i/24*math.pi for i in range(25)]]
    vertices = []
    for x, y, z in path:
        vertices += [(x, y-.006, z-.002), (x, y+.006, z-.002),
                     (x, y-.006, z+.002), (x, y+.006, z+.002)]
    faces = []
    for i in range(len(path)-1):
        a = i*4; b = a+4
        faces += [(a,b,b+1,a+1), (a+2,a+3,b+3,b+2), (a,a+2,b+2,b), (a+1,b+1,b+3,a+3)]
    parts.append(mesh('band', vertices, faces, 'rubber'))
    parts.append(box('temple_pad', (.019,.053,.043), 'rubber', (.103,.026,-.01), bev=.003, seg=3))
    parts.append(box('temple_shell', (.008,.045,.035), 'gun', (.115,.028,-.008), bev=.002, seg=3))
    # Flat support and the visible hinge carry the near-eye monitor, rather than a rifle-style sight on the gun.
    parts.append(cyl('side_hinge', .011,.009,'gun',(.122,.024,.011),axis='x',n=24,bev=.001))
    parts.append(box('side_arm', (.009,.014,.075), 'gun', (.126,.024,.05), (0,.18,0), bev=.0015))
    parts.append(box('end_arm', (.026,.012,.018), 'gun', (.138,.024,.087), bev=.001))
    # Only the front rectangle and its thin case are visible in the reference. Keep the rear cap undecorated.
    centre=Vector((.149,.02,.116)); rotation=Matrix.Rotation(-.4,4,'Y')
    housing=[]
    housing.append(box('plain_back',(.006,.074,.061),'gun',(.004,0,0),bev=.0015))
    for side in (-1,1):
        housing.append(box('frame_side',(.015,.074,.006),'gun',(-.004,0,side*.028),bev=.001))
        housing.append(box('frame_edge',(.015,.006,.061),'gun',(-.004,side*.034,0),bev=.001))
    glass=mesh('hms_glass',[(-.012,-.0305,-.0245),(-.012,-.0305,.0245),
                           (-.012,.0305,.0245),(-.012,.0305,-.0245)],[(0,1,2,3)],'hms_display')
    housing.append(glass)
    for o in housing:
        apply(o); o.matrix_world=Matrix.Translation(centre)@rotation@o.matrix_world
    parts += housing
    result=join(parts,'head_mounted_sight',weighted=False);box_uv(result)
    color=result.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for c in color.data:c.color=(1,1,1,1)
    export([result],'m56_hms')


if __name__=='__main__':hms()

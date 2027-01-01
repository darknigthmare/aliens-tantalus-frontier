"""M56 Head Mounted Sight: preserved headband/radio and a right-side film head unit.
Source stills distinguish it from the bright shoulder lamp:
https://www.avpcentral.com/images/smartgun/smartgun-harness.webp
https://www.avpcentral.com/images/smartgun/drake-with-smartgun-hero.webp
Photo-fitted to the existing human head, not surveyed prop dimensions. The unseen back is plain;
no invented lettering, switches, rear sockets or personal gun markings are added.
Game axes: +X is the operator's left, +Y up, +Z forward. Origin: existing skull centre.
Run: blender --background --python tools/spee-assets/build_m56_hms.py
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import reset, box, cyl, mesh, join, box_uv, export, apply, Matrix, Vector, loft, tube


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
    # The bright rectangle in the earlier source was the separate shoulder lamp.
    # The film head unit is a dark open bracket on the operator's right (-X).
    # Only the visible front/outer silhouette is reconstructed; depth is a fit estimate.
    optic=[]
    optic.append(box('right_temple_pad',(.018,.051,.041),'rubber',(-.104,.026,-.010),bev=.003,seg=3))
    optic.append(cyl('right_hinge',.011,.010,'gun',(-.117,.027,.009),axis='x',n=24,bev=.001))
    optic.append(box('hinge_carrier',(.014,.044,.034),'gun',(-.123,.047,-.006),bev=.002,seg=2))
    # The visible top turns continuously into the front leg in source A; it is
    # not the squared corner from V1. Only the exposed contour guides this bow.
    # Its thickness, lateral offset and unseen rear depth remain photo-fit.
    controls=[(-.125,.051,-.014),(-.130,.075,-.002),(-.142,.087,.021),
              (-.155,.083,.050),(-.164,.061,.079),(-.166,.029,.095),
              (-.163,-.009,.099),(-.158,-.043,.093),(-.152,-.065,.082)]
    # Interpolating Catmull-Rom samples preserve the stated control points. The
    # cross-section has rounded corners, without adding controls/markings.
    path=[]
    for i in range(len(controls)-1):
        a=Vector(controls[max(0,i-1)]); b=Vector(controls[i])
        c=Vector(controls[i+1]); d=Vector(controls[min(len(controls)-1,i+2)])
        for k in range(5):
            t=k/5
            path.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
    path.append(Vector(controls[-1]))
    rings=[]
    # A shallow rounded rectangular strip, not a hollow tube or display panel.
    section=[]
    for cx,cy,start in [(.006,.007,0),(-.006,.007,90),(-.006,-.007,180),(.006,-.007,270)]:
        for k in range(4):
            a=math.radians(start+k*30)
            section.append((cx+.003*math.cos(a),cy+.003*math.sin(a)))
    for i,c in enumerate(path):
        tangent=(path[min(len(path)-1,i+1)]-path[max(0,i-1)]).normalized()
        across=Vector((1,0,0));across=(across-tangent*across.dot(tangent)).normalized()
        normal=tangent.cross(across).normalized()
        rings.append([c+across*x+normal*y for x,y in section])
    optic.append(loft('rounded_frame',rings,'gun',closed=True,cap=True,smooth=True))
    # Plain lower housing: no invented display, controls, lettering or rear sockets.
    optic.append(box('lower_housing',(.045,.065,.066),'gun',(-.143,-.078,.070),(.08,0,0),bev=.007,seg=5))
    optic.append(box('lower_return',(.039,.015,.033),'gun',(-.124,-.070,.025),(0,.2,0),bev=.002,seg=2))
    optic.append(box('lower_temporal_pad',(.016,.039,.025),'rubber',(-.105,-.051,.004),bev=.003,seg=3))
    result=join(parts,'head_mounted_sight',weighted=False);box_uv(result)
    color=result.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for c in color.data:c.color=(1,1,1,1)
    right=join(optic,'optic_right',weighted=False);box_uv(right)
    right_color=right.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for c in right_color.data:c.color=(1,1,1,1)
    right['variant']='FILM_1986_RIGHT_HEAD_UNIT'
    right['dimensionStatus']='PHOTO_FIT_NOT_MEASURED_PROP'
    right['hidden']='PLAIN_UNOBSERVED_REAR'
    right['shapeStatus']='PARTIAL_SOURCE_GUIDED_RECONSTRUCTION'
    # Source A/B show this separate left-radio boom terminating near the mouth.
    # The pre-existing lead down to the chest is a different runtime element.
    microphone=[]
    microphone.append(tube('left_microphone_boom',[(.117,.009,.004),(.128,-.020,.025),
        (.114,-.059,.071),(.079,-.088,.111),(.052,-.101,.126)],.0018,'steel',n=8,smooth=2))
    microphone.append(cyl('microphone_capsule',.0055,.034,'rubber',
        (.036,-.104,.128),(0,-.12,-.08),axis='x',n=16,bev=.001))
    mic=join(microphone,'microphone_left',weighted=False);box_uv(mic)
    mic_color=mic.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for c in mic_color.data:c.color=(1,1,1,1)
    mic['sourceFeature']='LEFT_RADIO_BOOM_AND_MOUTH_MICROPHONE_VISIBLE_A_B'
    mic['dimensionStatus']='PHOTO_FIT_NOT_MEASURED_PROP'
    mic['hidden']='UNOBSERVED_RADIO_INTERNAL_CONNECTION_NOT_MODELLED'
    export([result,right,mic],'m56_hms',export_extras=True)


if __name__=='__main__':hms()

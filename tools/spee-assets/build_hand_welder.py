"""Aliens (1986) USCM hand welder, Propstore London 2021 lot8.
Reference: https://ukm.propstoreauction.com/lot-details/index/catalog/299/lot/80214/Lot-8-ALIENS-1986-USCM-Hand-Welder
Measured prop envelope 9.5 x5 x25.5cm; photo-derived sections remain a reconstruction.
Game axes: Y upright, nozzle +Z, origin at grip. No stand or fuel cart.
"""
from weapon_parts import *
import lib

def hand_welder():
    reset(); B=[]; N=[]; F=[]; G=[]; C=[]
    B.append(prism('palm', [(-.019,-.095),(.012,-.095),(.017,-.024),(.032,.022),(.018,.064),(-.014,.06),(-.02,.018)], .029, 'hull', bev=.003, seg=3))
    B.append(cyl('grip', .017,.073,'hull',(0,-.057,0),n=32,r2=.014,bev=.001))
    for i in range(10):B.append(cyl('rib',.0175,.0022,'hull2',(0,-.09+i*.006,0),n=28,bev=.0004))
    B.append(cyl('fuel_socket',.007,.007,'dark',(0,-.095,0),n=18))
    B.append(box('switch_plate',(.026,.005,.044),'hull2',(0,.017,.024),(.35,0,0),bev=.001))
    B.append(cyl('red_button',.006,.006,'red',(0,-.004,.033),(-.4,0,0),n=20))
    B.append(box('toggle',(.012,.009,.017),'steel',(0,.035,.025),bev=.001))
    # Nozzle sits across the palm; the hinged acrylic shield stands between the eye and the tip.
    N.append(lathe('nozzle',[(.012,-.025),(.016,-.016),(.017,.013),(.014,.019),(.010,.027),(.009,.044),(.007,.044),(.007,.025)],'gun',(0,.052,.025),(-.32,0,0),n=32,axis='z'))
    B.append(cyl('rear_cap',.014,.025,'rubber',(0,.047,-.012),(-.32,0,0),n=24,axis='z',r2=.008,bev=.001))
    for side in (-1,1):
        F.append(prism('screen_arm',[(-.01,.035),(-.018,.04),(-.019,.092),(-.011,.095),(-.007,.075)],.003,'hull',pos=(side*.018,0,0),bev=.0007))
        F.append(cyl('hinge',.006,.006,'steel',(side*.019,.071,-.012),n=18,axis='x',bev=.0005))
    for side in (-1,1):F.append(box('screen_side',(.003,.072,.013),'brass',(side*.0235,.124,-.012),bev=.0006))
    for yy in (.088,.16):F.append(box('screen_edge',(.05,.003,.013),'brass',(0,yy,-.012),bev=.0006))
    G.append(box('shield_glass',(.044,.066,.002),'glass',(0,.124,-.011),bev=.0002))
    C.append(box('belt_clip',(.002,.076,.022),'steel',(.019,-.021,.001),(.08,0,0),bev=.0006))
    C.append(box('clip_tongue',(.005,.012,.026),'gun',(.02,.018,.002),bev=.0006))
    for yy in (-.046,.009):C.append(cyl('clip_screw',.003,.003,'steel',(.021,yy,.002),n=12,axis='x'))
    parts=B+N+F+G+C
    for o in parts:lib.apply(o)
    lo=[min((o.matrix_world@v.co)[i] for o in parts for v in o.data.vertices) for i in range(3)];hi=[max((o.matrix_world@v.co)[i] for o in parts for v in o.data.vertices) for i in range(3)]
    scales=[.05/(hi[0]-lo[0]),.255/(hi[1]-lo[1]),.095/(hi[2]-lo[2])]
    def fit(v):return Vector((v[0]*scales[0],-.095+(v[1]-lo[1])*scales[1],v[2]*scales[2]))
    for o in parts:
        o.data.transform(o.matrix_world);o.matrix_world=Matrix.Identity(4)
        for v in o.data.vertices:v.co=fit(v.co)
    grip=fit((0,-.047,0));tip=fit((0,.052+math.sin(.32)*.044,.025+math.cos(.32)*.044))
    groups={'body':(B,(0,0,0)),'nozzle':(N,(0,0,0)),'screen_frame':(F,(0,0,0)),'shield':(G,(0,0,0)),'clip':(C,(0,0,0))}
    objs=finish('uscm_hand_welder',groups,ao=.01,rays=16,lean=1)
    marks=[]
    for name,p in [('grip_anchor',grip),('muzzle',tip)]:
        o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=p;marks.append(o)
    export(list(objs.values())+marks,'uscm_hand_welder',export_extras=True)
    print('HAND_WELDER_ANCHORS',list(grip),list(tip))

if __name__=='__main__':hand_welder()

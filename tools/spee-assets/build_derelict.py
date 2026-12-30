"""Alien (1979), theatrical cut: crescent wreck, ribbed corridors and the fossilised pilot.
Silhouettes follow the film landmarks. Dimensions, hidden surfaces and room connectors are SPEE adaptations,
not a measured reconstruction. Run: blender --background --python tools/spee-assets/build_derelict.py.
Uses the same game-axes and GLB export helpers as the existing vehicle/set pipeline.
Exterior reference inspected: https://www.avpcentral.com/space-jockey-ships
The two LV-426 film stills show raised unequal blunt bulbs, ribbed necks and a broad crescent.
Unknown back faces and absolute dimensions remain adaptations; the reference images are not redistributed.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import reset, loft, tube, join, box_uv, export, render, lathe, mesh, cyl, cut, occlusion

SLOT = 'fossil'
def finish(parts, name):
    out = join(parts, name, weighted=False)
    box_uv(out, .6)
    # Stable vertex colour input used by machine-models; weathering belongs to the shared renderer.
    color = out.data.color_attributes.new(name='Color', type='BYTE_COLOR', domain='CORNER')
    for c in color.data: c.color = (1, 1, 1, 1)
    if name == 'fossilised-pilot': occlusion(out,dist=.45,rays=16,floor=0,strength=1.15)
    return out

def hull():
    parts = []
    # Crescent and unequal raised necks; the film-visible ends are broad truncated heads, not thin points.
    def ring(a, scale=1):
        x, z = math.sin(a)*39, math.cos(a)*44
        edge = min(1, max(0, (abs(a)-1.65)/.77))
        r = (6.3 + 2.7*math.cos(a*.7)) * scale * (1+.13*edge)
        y = 7 + 2.2*math.cos(a) + edge**2*(22 if a>0 else 14)
        return [(x+math.sin(a)*math.cos(t)*r, y+math.sin(t)*r*.93, z+math.cos(a)*math.cos(t)*r) for t in [i/24*math.tau for i in range(24)]]
    angles = [-2.42+i/100*4.75 for i in range(101)]
    parts.append(loft('crescent-body', [ring(a) for a in angles], SLOT))
    # Continuous longitudinal tendons and tightly stacked transverse carapace ribs.
    for i,a in enumerate(angles[::2]):
        r=ring(a,1.015)
        parts.append(tube('shell-rib',r+[r[0]],.085+(i%3)*.025,SLOT,n=6,smooth=0))
    for k in range(12):
        parts.append(tube('shell-tendon',[ring(a,1.025)[k*2] for a in angles],.075+(k%3)*.04,SLOT,n=7,smooth=0))
    # Film-visible cranial terminals: heavy clipped bulbs with a collar and lateral secondary lobe.
    # These change only the observable silhouette; they do not invent a functional opening or machinery.
    signpow=lambda x,p: math.copysign(abs(x)**p,x)
    for a in [angles[0],angles[-1]]:
        x,z=math.sin(a)*39,math.cos(a)*44
        edge=min(1,max(0,(abs(a)-1.65)/.77));y=7+2.2*math.cos(a)+edge**2*(22 if a>0 else 14)
        w,h=(9.0,7.3) if a>0 else (7.8,8.2)
        head=[]
        for dz,k in [(-7,.68),(-5,1),(-1,1.06),(3,.96),(6,.68)]:
            head.append([(x+signpow(math.cos(t),.5)*w*k,y+signpow(math.sin(t),.68)*h*k,z+dz) for t in [i/32*math.tau for i in range(32)]])
        parts.append(loft('blunt-horn-terminal',head,SLOT))
        # Stacked bands around the neck/head transition, visible in the close film view.
        for dz in [-5,-3,-1,1,3]:
            band=[(x+signpow(math.cos(t),.5)*(w+.12),y+signpow(math.sin(t),.68)*(h+.12),z+dz) for t in [i/32*math.tau for i in range(32)]]
            parts.append(tube('terminal-band',band+[band[0]],.11,SLOT,n=7,smooth=0))
        if a>0:
            lobe=[[(x+9+math.cos(t)*r,y-3+math.sin(t)*r,z+dz) for t in [i/20*math.tau for i in range(20)]] for dz,r in [(-2,2.8),(0,4.4),(3,4.2),(5,2.4)]]
            parts.append(loft('secondary-horn-lobe',lobe,SLOT))
    # Rear vertebral crown visible above the saddle.
    for i in range(7):
        z=37+i*1.55
        parts.append(tube('spinal-crown',[(-6,11,z),(0,20-i*.25,z+.3),(6,11,z)],.6,SLOT,n=9,smooth=1))
    return [finish(parts,'crescent-hull')]

def arch():
    parts=[]
    for z in [-.72,0,.72]:
        pts=[(math.sin(a)*3.55, .45+math.cos(a)*4.65,z) for a in [-math.pi/2+i/24*math.pi for i in range(25)]]
        parts.append(tube('portal-rib',pts,.17,SLOT,n=9,smooth=0))
    for s in [-1,1]:
        for i in range(7):
            y=.2+i*.47;parts.append(tube('jamb-vertebra',[(s*3.5,y,-.85),(s*(3.2+.1*math.sin(i)),y+.14,0),(s*3.5,y,.85)],.075,SLOT,n=7,smooth=1))
    return [finish(parts,'ribbed-portal')]

def wall():
    parts=[]
    for x in [-1.05,-.7,-.35,0,.35,.7,1.05]:
        parts.append(tube('vertebral-column',[(x+.10*math.sin(y*1.4),y,.14+.08*math.sin(y*2+x)) for y in [i/12*5.3 for i in range(13)]],.085,SLOT,n=8,smooth=1))
        for i in range(24):
            y=.12+i*.218
            parts.append(tube('stacked-rib',[(x-.16,y,.08),(x,y+.09,.24),(x+.16,y,.08)],.045,SLOT,n=6,smooth=0))
    return [finish(parts,'ribbed-wall')]

def pilot():
    # Giger concept reference, not a claimed film prop measurement:
    # https://www.avpcentral.com/space-jockey-lore — large reclined chest fused to seat and rising telescope.
    parts=[]
    parts.append(lathe('dais',[(0,0),(1.65,0),(1.7,.34),(1.1,.55),(.8,.9),(.7,1.15),(0,1.2)],SLOT,n=40))
    parts.append(loft('seat-spine', [[(math.cos(a)*w,y,z+math.sin(a)*d) for a in [i/24*math.tau for i in range(24)]] for y,z,w,d in [(.7,-.4,1.1,.65),(1.4,-.65,1.15,.65),(2.5,-1,.85,.38),(3.5,-.9,.6,.32),(3.85,-.55,.28,.22)]], SLOT))
    for side in [-1,1]:
        parts.append(tube('seat-crown',[(side*.9,1.1,-.7),(side*.95,2,-1.05),(side*.75,3.3,-1.3),(side*.45,3.95,-.7),(side*.2,3.85,-.25)],.13,'carbon',n=10,smooth=1))
        for i in range(3):
            parts.append(tube('seat-conduit',[(side*(1+i*.12),.4,-.5),(side*(1+i*.12),1.0,.3),(side*.85,1.4,1),(side*.65,1.5,1.55)],.055+i*.014,'carbon',n=8,smooth=1))
    torso=loft('fossil-torso',[[(math.cos(a)*w,y+math.sin(a)*h,z) for a in [i/28*math.tau for i in range(28)]] for z,y,w,h in [(-1.05,2.55,.38,.5),(-.8,2.55,.68,.62),(-.25,2.23,.82,.68),(.25,1.93,.75,.62),(.7,1.6,.46,.42)]],SLOT)
    cut(torso,cyl('chest-breach',.22,.9,SLOT,(0,2.65,-.1),n=24));parts.append(torso)
    parts.append(loft('fossilised-cranium',[[(math.cos(a)*w,3.15+math.sin(a)*h,z) for a in [i/28*math.tau for i in range(28)]] for z,w,h in [(-1.2,.24,.28),(-1.02,.4,.43),(-.6,.42,.45),(-.28,.24,.33)]],SLOT))
    for i in range(16):
        z=-.9+i*.1;y=2.55-(z+.8)*.65
        bands=[[-1+j/7*.64 for j in range(8)],[.36+j/7*.64 for j in range(8)]] if -.3<z<.2 else [[-1+j/16*2 for j in range(17)]]
        for band in bands:parts.append(tube('fossil-rib',[(q*.79,y+math.sqrt(max(0,1-(q*.95)**2))*.64,z) for q in band],.055,SLOT,n=8,smooth=0))
    for side in [-1,1]:
        path=[(side*.7,2.65,-.5),(side*1.02,2,.15),(side*.8,1.68,.85),(side*.45,1.82,1.5)]
        parts.append(tube('fused-arm',path,.17,SLOT,n=12,smooth=1))
        parts.append(tube('arm-conduit',[(x+side*.1,y+.07,z) for x,y,z in path],.06,'carbon',n=8,smooth=1))
        for i in range(5):parts.append(tube('hand-bridge',[(side*.45+i*.035,1.83,1.5),(side*.28+i*.03,1.92,1.7),(side*.2+i*.035,1.87,1.88)],.032,SLOT,n=7,smooth=1))
    parts.append(tube('proboscis',[(0,3.18,-.22),(0,3.05,.12),(0,2.7,.38),(0,2.28,.25),(0,2.02,.5)],.14,SLOT,n=14,smooth=1))
    rings=[]
    centres=[(1.1,.8,.3),(1.6,1.15,.38),(2.25,1.7,.5),(3.1,2.3,.63),(3.9,2.9,.76),(4.5,3.35,.88)]
    for y,z,r in centres:
        rings.append([(math.cos(a)*r,y+math.sin(a)*r*.78,z-math.sin(a)*r*.62) for a in [i/32*math.tau for i in range(32)]])
    parts.append(loft('rising-telescope',rings,'carbon'))
    for i in range(19):
        k=i/18;y=1.1+k*3.4;z=.8+k*2.55;r=.3+k*.58
        band=[(math.cos(a)*(r+.025),y+math.sin(a)*(r+.025)*.78,z-math.sin(a)*(r+.025)*.62) for a in [j/24*math.tau for j in range(24)]]
        parts.append(tube('telescope-collar',band+[band[0]],.045,SLOT,n=7,smooth=0))
    for side in [-1,1]:parts.append(tube('telescope-feed',[(side*.5,.45,-.6),(side*1.1,.45,.7),(side*1.2,1.2,1.6),(side*.7,2.2,2)],.13,'carbon',n=12,smooth=1))
    return [finish(parts,'fossilised-pilot')]

for name,build in [('derelict_hull',hull),('derelict_arch',arch),('derelict_wall',wall),('derelict_pilot',pilot)]:
    selected={arg for arg in sys.argv if arg.startswith('derelict_')}
    if selected and name not in selected: continue
    reset(); objects=build();export(objects,name)
    directory=os.environ.get('SPEE_DERELICT_REVIEW')
    if directory:
        os.makedirs(directory,exist_ok=True)
        eye,target,fov=((98,72,-116),(0,7,5),50) if name=='derelict_hull' else ((7,5.5,10),(0,2,0),40)
        render(os.path.join(directory,name+'.png'),eye,target,fov,size=(960,640),samples=8)

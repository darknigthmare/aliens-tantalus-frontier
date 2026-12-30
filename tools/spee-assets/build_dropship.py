"""UD-4L Cheyenne dropship, Aliens (1986), weapon bays deployed and ramp down.
Reference: HCG/Sideshow licensed replica 911817, front/top/rear gallery views.
Shared metric cargo reconstruction; HCG paired views guide project proportions, not authenticated film measurements."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from build_apc import hull, plate, bar, bolts, text, grille, join, finish

AIR_LIFT=1.25
XZ_SCALE=1.5
CARGO=dict(width=3.8,length=9.2,centerZ=.15,openRear=.72,openFront=.10,closedDeck=2.10)
COCKPIT_TRANSLATION=Vector((0,AIR_LIFT+.25,2.55))
def air(o):
    if o.get('cockpit_part'):o.matrix_world=Matrix.Translation(COCKPIT_TRANSLATION)@o.matrix_world
    elif not o.get('cargo_metric'):
        center=sum((o.matrix_world@v.co for v in o.data.vertices),Vector())/max(1,len(o.data.vertices));shift=math.copysign(abs(float(o.get('side_shift',0))),center.x)
        o.matrix_world=Matrix.Translation((0,AIR_LIFT+float(o.get('roof_rise',0)),0))@Matrix.Diagonal((XZ_SCALE,1,XZ_SCALE,1))@Matrix.Translation((shift,0,0))@o.matrix_world
    return o

def ring(w, yt, yb, z, n=28, pt=2.6, pb=2.6, top=1.0, sweep=0, x0=0):
    """Closed section: half width w, separate roundness above and below, narrower top if asked."""
    m = (yt + yb) / 2; h = (yt - yb) / 2; R = []
    for i in range(n):
        a = i / n * math.tau; c, s = math.cos(a), math.sin(a); p = pt if s > 0 else pb
        x = math.copysign(abs(c) ** (2 / p), c) * w; y = math.copysign(abs(s) ** (2 / p), s) * h
        x *= 1 - (1 - top) * max(0, (y / h)) ** 1.5; R.append((x0 + x, m + y, z - sweep * abs(x)))
    return R

def pair(fn):
    """Build the left side and mirror it."""
    L = fn(); return L + [mirror_fast(o) for o in L]

def mirror_fast(o):
    if 'dir' in o:                             # stencils: turn over in place first so that they read normally
        c, n = Vector(o['mid']), Vector(o['dir']); o0 = o.matrix_world.copy(); F = Matrix.Identity(4)
        for i in range(3):
            for j in range(3): F[i][j] -= 2 * n[i] * n[j]
        q = mirror_raw(o); q.matrix_world = Matrix.Diagonal((-1, 1, 1, 1)) @ Matrix.Translation(c) @ F @ Matrix.Translation(-c) @ o0; return q
    return mirror_raw(o)

def mirror_raw(o):
    q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); q.matrix_world = Matrix.Diagonal((-1, 1, 1, 1)) @ o.matrix_world; return q

def tex(P, s, o, right, up, h, slot='white', **k): P.extend(text(s, o, right, up, h, slot, **k))

def fuselage():
    P = []; add = P.append
    # Hold: flat slab sides, rounded keel sweeping up into the tail.
    st=[(3.2,1.54,4.35,.85),(2.,1.54,4.35,.85),(0,1.54,4.35,.85),(-1.4,1.54,4.35,.85),(-2.3,1.54,4.35,.85),(-3.,1.52,4.35,.88),(-3.8,1.,4.2,2.33),(-4.8,.65,4.38,3.03),(-5.6,.48,4.36,3.26),(-6.7,.4,4.31,3.42),(-8.02,.29,4.22,3.5)]
    f=loft('hold',[ring(w,a,b,z,36,7 if z>-3 else 4.5,7 if z>-3 else 5) for z,w,a,b in st],'hull')
    cut(f,box('bay',(2.75,4.3,6.6),'dark',(0,1.92,.1),bev=0));sharp(f);add(f)
    for side in (-1,1):add(box('bay_lip',(.06,3.20,6.35),'interior',(side*1.385,2.48,.1),bev=.004))
    add(plate('tend', [(-.24, 3.56, -8.03), (.24, 3.56, -8.03), (.24, 4.16, -8.03), (-.24, 4.16, -8.03)], .02, 'dark', 0))
    # Cockpit: boat hull below, faceted canopy above, bulbous nose.
    cockpit_start=len(P)
    ck = [(6.92, .1, 2.42, 2.22), (6.89, .24, 2.56, 2.1), (6.8, .34, 2.68, 2.02), (6.62, .42, 2.79, 1.94), (6.4, .465, 2.84, 1.89), (6.15, .485, 2.82, 1.85), (5.6, .505, 2.86, 1.77), (5.0, .53, 3.0, 1.68), (4.4, .56, 3.3, 1.64), (3.6, .62, 3.5, 1.64), (2.9, .66, 3.5, 1.67)]
    add(loft('cock', [ring(w, a, b, z, 32, 2.9, 2.5) for z, w, a, b in ck], 'hull'))
    # Nose cap ridge, sensor blister and probe.
    add(loft('brow', [ring(w, y + .05, y - .035, z, 32, 2.4, 2.4) for z, w, y in ((6.95, .1, 2.47), (6.915, .26, 2.47), (6.79, .375, 2.46), (6.55, .452, 2.44), (6.2, .496, 2.42), (6.1, .48, 2.42))], 'hull'))
    add(tube('prb', [(0, 2.52, 6.85), (0, 2.5, 7.1), (0, 2.47, 7.55)], .014, 'steel', 8)); add(cyl('prb2', .03, .16, 'gun', (0, 2.51, 6.95), axis='z', n=16, r2=.018)); add(cyl('pit', .02, .1, 'steel', (0, 2.9, 6.42), n=12)); add(cyl('pit2', .035, .03, 'gun', (0, 2.86, 6.42), n=16))
    for s in (-1, 1): add(cyl('blt', .03, .05, 'hull2', (s * .3, 2.75, 6.52), n=12))
    # Chin gun in its slot.
    add(box('cs', (.17, .34, .3), 'dark', (0, 2.24, 6.83), bev=.03)); add(cyl('cg', .075, .2, 'gun', (0, 2.27, 6.98), axis='z', n=24, bev=.008))
    for k in range(4): a = k * 1.571 + .785; add(cyl('cgb', .02, .34, 'gun', (.032 * math.cos(a), 2.27 + .032 * math.sin(a), 7.12), axis='z', n=12))
    add(lathe('cgr', [(.03, 0), (.066, 0), (.066, .03), (.03, .03)], 'steel', (0, 2.27, 7.2), axis='z', n=20))
    # Canopy: two panes on top, two on each side, heavy frames.
    F, R, SF, SR, M, SM = (.33, 2.9, 6.2), (.37, 3.76, 4.95), (.475, 2.66, 6.16), (.545, 3.2, 4.66), (.35, 3.33, 5.575), (.51, 2.93, 5.41)
    pl = (Vector(SF) - Vector(F)).cross(Vector(R) - Vector(F)); flat = lambda p: (F[0] - (pl.y * (p[1] - F[1]) + pl.z * (p[2] - F[2])) / pl.x, p[1], p[2]); SR, M, SM = flat(SR), flat(M), flat(SM)   # side glass in one plane
    m = lambda p: (-p[0], p[1], p[2]); low = [(x * s, 2.6, z) for s in (-1, 1) for x, z in ((.4, 6.1), (.5, 4.5))]
    add(hull('can', [F, R, SF, SR, m(F), m(R), m(SF), m(SR), (.37, 3.8, 4.5), (-.37, 3.8, 4.5), (.56, 3.4, 4.4), (-.56, 3.4, 4.4)] + low, 'hull', .01))
    def pane(q, k=.86, off=.012):
        q = [Vector(p) for p in q]; c = sum(q, Vector()) / len(q); n = (q[1] - q[0]).cross(q[2] - q[0]).normalized(); n = n if n.y > 0 else -n
        add(plate('pn', [c + (p - c) * k + n * (off * .3) for p in q], .02, 'glass', .004)); fr = [c + (p - c) * (k + .03) + n * off for p in q]
        for i in range(len(fr)): add(bar('pf', fr[i], fr[(i + 1) % len(fr)], .028, .02, 'hull2', .003, up=tuple(n)))
    pane([F, M, m(M), m(F)]); pane([M, R, m(R), m(M)])
    for g in (lambda p: p, m): pane([g(F), g(SF), g(SM), g(M)], .82); pane([g(M), g(SM), g(SR), g(R)], .84)
    for o in P[cockpit_start:]:o['cockpit_part']=True
    # Spine behind the canopy.
    # The common-frame upper neck replaces the old narrow spine, which would float over the metric cockpit.
    for i in range(8): a = i * .7854 + .3927; b = a + .5; add(plate('hx', [(r * math.cos(t), 4.02 + (0.045 if True else 0) + .0, 2.55 + r * math.sin(t)) for r, t in ((.26, a), (.26, b), (.21, b), (.21, a))], .012, 'yellow', 0))
    # Deck markings: red outline on the hold roof, hazard border before the rear engine housing.
    for a, b in (((.82, 1.6), (.82, .35)), ((.82, .35), (0, .05)), ((.82, 1.6), (.62, 1.75))):
        for s in (-1, 1): add(bar('rm', (s * a[0], 3.602, a[1]), (s * b[0], 3.602, b[1]), .05, .008, 'red', 0))
    for k in range(17): x = -.8 + k * .1; add(plate('hz', [(x, 3.604, -.12), (x + .05, 3.604, -.12), (x + .02, 3.604, -.2), (x - .03, 3.604, -.2)], .008, 'yellow', 0))
    markings_start=len(P)
    # Hull number, hatches, panel seams on the slab sides.
    for s in (-1, 1):
        q = (0, 0, -s); x = s * .937
        tex(P, 'O', (x, 2.1, .42 if s > 0 else -.17), q, (0, 1, 0), .72, w=.59, t=.16, thick=.008); add(box('one', (.008, .72, .16), 'white', (x, 2.46, -.36 if s > 0 else .6), bev=0))
        for y0, y1, z0, z1 in ((2.05, 2.3, -1.95, -1.55), (1.85, 2.02, -1.05, -.82), (1.75, 3.45, .95, 1.9), (2.55, 3.45, .95, 1.42)):
            for a, b in (((y0, z0), (y0, z1)), ((y1, z0), (y1, z1)), ((y0, z0), (y1, z0)), ((y0, z1), (y1, z1))): add(box('sm', (.008, max(.014, abs(b[0] - a[0])), max(.014, abs(b[1] - a[1]))), 'hull2', (x * .998, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), bev=0))
        add(box('sm', (.02, 1.75, .02), 'hull2', (s * .93, 2.6, -.62), bev=0)); add(box('rd', (.006, .05, .5), 'red', (x, 2.0, -.1), bev=0))
        add(bolts('b', [(s * .934, 1.92, 1.7 - i * .2) for i in range(16)] + [(s * .934, 3.4, .8 - i * .2) for i in range(9)], (s, 0, 0), .011, 'hull', .008))
        # Paired swivelling thrusters in burnt metal.
        for z in (-1.62, -2.72):
            q = Vector((s * .75, -.52, -.42)).normalized().to_track_quat('Y', 'X'); T = lambda o: setattr(o, 'matrix_world', Matrix.LocRotScale(Vector((s * .82, 3.12, z)), q, None)) or add(o)
            T(lathe('th', [(.12, 0), (.2, .05), (.205, .16), (.185, .2), (.205, .24), (.2, .42), (.175, .42), (.17, .2), (.05, .2)], 'brass', n=28)); T(cyl('thc', .16, .02, 'dark', (0, 0, 0), n=24)); o = bpy.data.objects[-1]
        add(cyl('nv', .035, .03, 'red' if s > 0 else 'lamp', (s * .3, 3.95, -7.98), axis='z', n=14))
        for k in range(14): add(box('kv', (.02, .05, .02), 'hull2', (s * .62, 1.695, -1.3 - k * .06), bev=0))
        # Squadron badge beside the cockpit.
        for r, t, sl in ((.2, .05, 'red'), (.105, .058, 'yellow'), (.085, .064, 'red')): add(cyl('bg', r, t, sl, (s * .505, 2.44, 5.3), (0, -s * .04, s * .06), axis='x', n=32))
        for a, b in (((-.07, .05), (0, -.01)), ((.07, .05), (0, -.01)), ((0, .04), (0, -.07))): add(bar('bge', (s * .54, 2.44 + a[1], 5.3 + a[0]), (s * .54, 2.44 + b[1], 5.3 + b[0]), .022, .012, 'dark', 0, up=(1, 0, 0)))
        tex(P, '01', (s * .545, 2.78, 5.09 if s > 0 else 4.96), (0, 0, -s), (0, 1, 0), .11, thick=.05)
    add(lathe('bl', [(.02, 0), (.18, 0), (.18, .03), (.15, .03)], 'dark', (0, 1.745, 5.3), (math.pi + .16, 0, 0), n=28, scale=(1.2, 1, .7)))
    for k in range(4): add(box('bls', (.02, .03, .2), 'hull2', (-.09 + k * .06, 1.71, 5.3), (.16, 0, 0), bev=0))
    for o in P[markings_start:]:
        center=sum((o.matrix_world@v.co for v in o.data.vertices),Vector())/max(1,len(o.data.vertices))
        if center.z>4.2 and abs(center.x)<.75:o['cockpit_part']=True
        elif abs(center.x)>.4:o['side_shift']=math.copysign(.53,center.x)
    return P

def side(parts=None):
    """Left side: sponson, intake hump, stub wing with its rocket box, deployed arm and pod, tail surfaces, front skid."""
    P = []; add = P.append
    def sec(z, xe, yt, yi, yb, xb):
        # inner top -> shoulder -> dark band -> underside -> keel
        return [(.45, yi, z), (.45 + (xe - .45) * .4, yi - (yi - yt) * .3, z), (.45 + (xe - .45) * .75, yi - (yi - yt) * .68, z), (xe, yt, z), (xe + .03, yt - .13, z), (xe, yt - .26, z), (xe - (xe - xb) * .3, yt - .26 - (yt - .26 - yb) * .45, z), (xe - (xe - xb) * .65, yt - .26 - (yt - .26 - yb) * .8, z), (xb, yb, z), (.45, yb - .02, z)]
    S = [(5.02, 1.36, 2.44, 2.62, 2.0, .9), (4.86, 1.55, 2.46, 2.75, 1.86, 1.0), (4.36, 2.0, 2.5, 3.02, 1.74, 1.1), (3.6, 2.02, 2.52, 3.22, 1.69, 1.15), (2.7, 1.98, 2.56, 3.32, 1.68, 1.15), (2.2, 1.75, 2.62, 3.36, 1.69, 1.1), (1.98, 1.55, 2.66, 3.34, 1.72, 1.05)]
    sp = loft('spon', [sec(*q) for q in S], 'hull'); sharp(sp, 30); add(sp)
    for a, b in zip(S, S[1:]):                        # wear strip round the edge
        A, B = sec(*a), sec(*b); add(hull('bd', [Vector(p) + Vector((d, 0, 0)) for p in (A[3], A[4], A[5], B[3], B[4], B[5]) for d in (-.02, .012)], 'dark', .004))
    add(box('bdf', (.9, .27, .03), 'dark', (.92, 2.31, 5.025), bev=.01))
    # Light clusters in the front strip.
    add(box('lb', (.4, .19, .06), 'gun', (1.05, 2.33, 5.05), bev=.02)); add(box('lbt', (.42, .02, .09), 'hull', (1.05, 2.435, 5.06), bev=.004))
    for x in (.95, 1.13): add(lathe('ll', [(.02, 0), (.07, 0), (.075, .02), (.05, .045), (.01, .05)], 'lamp', (x, 2.33, 5.075), axis='z', n=20))
    for x in (.62, .7): add(cyl('ls', .03, .05, 'steel', (x, 2.33, 5.05), axis='z', n=14))
    add(bolts('b', [(1.99 + .0, 2.2, 4.3 - i * .12) for i in range(18)], (1, -.4, 0), .01, 'hull', .008))
    # Intake hump beside the canopy.
    hp = [(4.72, .41, 3.86, 3.24), (4.5, .42, 3.9, 3.18), (3.7, .43, 4.01, 3.05), (3.0, .43, 4.03, 3.0), (2.2, .42, 3.96, 3.0), (1.4, .4, 3.78, 3.0), (.95, .36, 3.55, 3.0)]
    h = loft('hump', [ring(w, a, b, z, 32, 4.2, 5, .94, x0=1.0) for z, w, a, b in hp], 'hull'); cut(h, loft('hc', [ring(.365, 3.81, 3.29, z, 24, 4, 5, .94, x0=1.0) for z in (5.0, 3.7)], 'dark')); add(sharp(h))
    add(loft('hd', [ring(.37, 3.815, 3.285, z, 24, 4, 5, .94, x0=1.0) for z in (3.78, 3.7)], 'dark')); add(hull('lip', [(x, y, z) for x in (.63, 1.37) for y, z in ((3.29, 4.74), (3.2, 4.74), (3.2, 4.2), (3.29, 4.2), (3.06, 5.1), (3.02, 5.08))], 'dark', .006))
    for k in range(3): add(box('vn', (.012, .5, .05), 'gun', (.82 + k * .18, 3.55, 3.95), bev=0))
    for x in (.9, 1.1): add(box('ht', (.13, .012, .13), 'dark', (x, 3.975, 4.0), (.13, 0, 0), bev=.003))
    # Rear of the paired nacelles: seven exhaust tubes in the licensed HCG rear view.
    add(loft('exhaust_recess', [ring(.32, 3.49, 3.07, z, 28, 4, 4, .94, x0=1.0) for z in (1.01, .94)], 'dark'))
    for k in range(7):
        a = (k - 1) * math.tau / 6; radius = 0 if k == 0 else .145
        x, y = 1.0 + radius * math.cos(a), 3.28 + radius * math.sin(a)
        add(lathe('exhaust_tube', [(.048, .97), (.071, .97), (.075, .92), (.068, .82), (.048, .82), (.048, .97)], 'gun', (x, y, 0), axis='z', n=18))
        add(cyl('exhaust_dark', .047, .012, 'dark', (x, y, .96), axis='z', n=16))
    add(bolts('b', [(1.0, 4.03 - max(0, abs(z - 3.0) - .3) * .06 - .004, z) for z in [3.6 - i * .12 for i in range(11)]], (0, 1, 0), .009, 'hull2', .006)); add(box('hs', (.8, .012, .02), 'hull2', (1.0, 3.935, 4.25), bev=0))
    # Stub wing and the folded rocket box at its end.
    add(hull('wg', [(1.35, y, z) for y, z in ((3.12, 4.2), (2.75, 4.35), (3.14, 2.1), (2.8, 2.05))] + [(2.7, y, z) for y, z in ((3.02, 4.12), (2.84, 4.18), (3.04, 2.42), (2.84, 2.4))], 'hull', .012))
    for a, b in (((2.45, 4.0), (2.45, 2.6)), ((2.05, 4.05), (2.05, 2.6)), ((2.05, 4.05), (2.45, 4.0)), ((2.05, 2.6), (2.45, 2.6))): ya = 3.047 + (2.7 - a[0]) * .075; yb = 3.047 + (2.7 - b[0]) * .075; add(bar('wr', (a[0], ya - .002, a[1]), (b[0], yb - .002, b[1]), .06, .012, 'red', 0))
    for z in (3.9, 3.3, 2.7): add(cyl('hg', .05, .3, 'hull2', (2.72, 3.03, z), axis='z', n=16, bev=.008))
    for o in P:o['side_shift']=.95
    wing_start = len(P)
    add(hull('tp', [(2.76, 3.03, 4.16), (2.76, 2.96, 4.16), (3.62, 2.86, 4.18), (3.62, 2.78, 4.18), (2.76, 3.03, 2.38), (2.76, 2.96, 2.38), (3.62, 2.86, 2.36), (3.62, 2.78, 2.36)], 'hull', .008))
    for x, yb, n in ((3.6, 1.64, 0), (3.2, 2.05, 1), (2.8, 2.1, 1)): add(prism('ow', [(4.18, 2.86 if n == 0 else 2.94), (2.38, 2.86 if n == 0 else 2.94), (2.38, yb), (4.02 if n == 0 else 3.6, yb), (4.24, yb + .12) if n == 0 else (4.3, yb + .3)], .05, 'hull', pos=(x, 0, 0), bev=.008))
    add(box('ob', (.86, 1.2, .05), 'hull', (3.2, 2.28, 2.4), bev=.01)); add(box('os', (.012, .05, 1.0), 'red', (3.632, 1.74, 3.6), bev=0)); add(box('os', (.012, .014, 1.7), 'hull2', (3.63, 2.62, 3.27), bev=0))
    for x in (3.0, 3.4): add(lathe('rk', [(.01, 1.0), (.03, .96), (.07, .75), (.085, .6), (.085, -.7), (.05, -.72)], 'white', (x, 2.56, 3.5), axis='z', n=20)); add(cyl('rkn', .087, .05, 'red', (x, 2.56, 4.0), axis='z', n=20)); add(box('rkp', (.05, .2, .5), 'hull2', (x, 2.72, 3.2), bev=.008))
    for i in range(3): add(lathe('rb', [(.01, .42), (.05, .4), (.09, .3), (.095, .2), (.095, -.6), (.04, -.6)], 'white', (3.0, 2.34 - i * .0 + (-.16 if i == 1 else 0) , 3.45 - .0), axis='z', n=16) if i < 2 else lathe('rb', [(.01, .42), (.05, .4), (.09, .3), (.095, .2), (.095, -.6), (.04, -.6)], 'gun', (3.4, 2.32, 3.45), axis='z', n=16))
    # Deployment arm: root plate on the hold roof, two folding segments.
    wing_end = len(P)
    pod_start = len(P)
    add(hull('a0', [(x, y, z) for x, z in ((.55, .05), (.55, -1.25), (1.75, -.05), (1.75, -.95)) for y in (3.45, 3.68)], 'hull', .012)); add(hull('a1', [(x, y, z) for x, z in ((1.5, .02), (1.5, -1.0), (2.5, .55), (2.5, -.62)) for y in (3.5, 3.63)], 'hull', .012)); add(hull('a2', [(x, y, z) for x, z in ((2.2, .75), (2.2, -.45), (3.0, .95), (3.0, -.3)) for y in (3.42, 3.56)], 'hull', .012))
    for z in (.25, -.15): add(cyl('aj', .07, .22, 'hull2', (2.35, 3.55, z), axis='z', n=18, bev=.01))
    for x0, x1, z in ((.95, 2.3, -.75), (.95, 2.3, -.3)): add(tube('ah', [(x0, 3.7, z), ((x0 + x1) / 2, 3.72, z + .15), (x1, 3.66, z + .3)], .022, 'rubber', 8))
    # Pod: outer wall, sloped roof, missile racks open to the front and the inner side.
    z0, z1 = .2, 2.45; OUT = [(4.0, 3.5), (4.22, 3.8), (4.22, 5.05), (3.75, 5.68), (2.98, 5.68), (2.98, 5.6), (3.7, 5.6), (4.13, 5.02), (4.13, 3.84), (3.96, 3.59)]
    w = prism('pw', OUT, z1 - z0, 'hull', 'z', pos=(0, 0, (z0 + z1) / 2), bev=.01); add(w)
    add(hull('pt', [(x, y, z) for x, y in ((2.95, 5.0), (3.66, 5.0), (4.14, 5.0), (3.72, 5.62), (2.95, 5.62)) for z in (z0 + .02, z1 - .3)], 'hull', .012)); add(hull('pd', [(x, y, z) for x, y in ((2.85, 3.5), (3.98, 3.5), (4.15, 3.82), (2.85, 3.82)) for z in (z0 + .02, z1 - .04)], 'hull', .012)); add(box('pb', (1.25, 1.3, .06), 'hull', (3.53, 4.4, z0 + .03), bev=.01)); add(box('pbi', (1.2, 1.2, .03), 'dark', (3.53, 4.4, z0 + .09), bev=0))
    add(hull('pch', [(x, y, z) for x in (2.98, 3.75) for y, z in ((5.69, .75), (5.69, z1 - .32), (5.62, z0 - .1), (5.0, z0 - .1), (5.0, .1))], 'hull', .012))
    for i in range(4):
        for j in range(4):
            x, y = 3.02 + i * .265, 3.97 + j * .275
            add(lathe('ms', [(.02, 2.42), (.06, 2.38), (.1, 2.25), (.105, 2.1), (.09, 2.06), (.105, 2.02), (.105, .3), (.05, .28)], 'white', (x, y, 0), axis='z', n=14)); 
        add(box('mr', (.03, 1.16, .05), 'steel', (2.9 + i * .28 + .0, 4.4, 1.9), bev=0))
    for z in (.65, 1.9): add(box('st', (.05, 1.25, .06), 'steel', (2.87, 4.4, z), bev=.008))
    for j in range(5): add(box('sh', (1.15, .015, 2.0), 'gun', (3.52, 3.835 + j * .275, 1.3), bev=0))
    for i in range(2):
        for j in range(2): q = (3.07 + i * .24, 5.17 + j * .24); add(box('tq', (.21, .21, .16), 'hull2', (*q, z1 - .28), bev=.012)); add(lathe('tr', [(.05, 0), (.08, 0), (.085, .03), (.055, .03)], 'brass', (*q, z1 - .2), axis='z', n=18)); add(cyl('tk', .055, .02, 'dark', (*q, z1 - .19), axis='z', n=16))
    add(hull('tf', [(x, y, z) for x, y in ((3.52, 5.04), (4.04, 5.04), (3.72, 5.52), (3.52, 5.52)) for z in (z1 - .32, z1 - .25)], 'dark', .004))
    for j, n in enumerate((4, 3, 2)):
        for i in range(n): add(lathe('sr', [(.01, .1), (.03, .07), (.045, 0), (.045, -.1)], 'steel', (3.6 + i * .115, 5.12 + j * .14, z1 - .2), axis='z', n=12))
    add(box('dw', (.5, .16, .03), 'hull2', (3.35, 3.66, z1 - .02), bev=.008))
    for x in (3.72, 3.86): add(cyl('dk', .03, .04, 'brass', (x, 3.68, z1 - .02), axis='z', n=14))
    add(box('pr', (.012, .3, 1.0), 'red', (4.224, 4.35, 1.4), bev=0)); add(box('pr2', (.014, .24, .94), 'hull', (4.225, 4.35, 1.4), bev=0)); tex(P, 'DAC', (3.965, 5.39, 1.15), (0, 0, -1), (-.47, .63, 0), .14, thick=.02); tex(P, '89218', (4.226, 4.7, 2.1), (0, 0, -1), (0, 1, 0), .08)
    add(bolts('b', [(4.222, 3.95, 2.35 - i * .15) for i in range(15)] + [(4.222, 4.98, 2.35 - i * .15) for i in range(15)], (1, 0, 0), .011, 'hull2', .008))
    # Fins and drooped tailplanes.
    for o in P[pod_start:]:o['roof_rise']=.7
    pod_end = len(P)
    add(hull('fin', [(.26, 4.15, -6.4), (.32, 4.15, -6.42), (.24, 4.12, -8.0), (.3, 4.12, -8.0), (.86, 5.48, -8.55), (.9, 5.48, -8.57), (.88, 5.5, -9.3), (.5, 4.72, -8.28), (.55, 4.7, -8.28)], 'hull', .006)); add(bar('fe', (.3, 4.2, -6.36), (.885, 5.5, -8.55), .05, .06, 'dark', .01))
    add(hull('t1', [(.3, y, z) for y, z in ((3.62, -4.7), (3.46, -4.7), (3.62, -7.95), (3.46, -7.95))] + [(1.0, y, z) for y, z in ((3.4, -7.0), (3.3, -7.0), (3.38, -8.55), (3.3, -8.55))], 'hull', .01))
    add(hull('t2', [(.96, 3.4, -6.98), (1.02, 3.29, -7.0), (.96, 3.38, -8.5), (1.02, 3.28, -8.5), (1.35, 2.86, -9.1), (1.31, 2.9, -9.08), (2.0, 1.44, -8.72), (1.97, 1.42, -8.72), (2.02, 1.4, -9.62), (1.98, 1.4, -9.62)], 'hull', .008)); add(bar('te', (.99, 3.35, -6.96), (2.0, 1.42, -8.7), .05, .07, 'dark', .012)); add(bar('te', (2.0, 1.43, -8.72), (2.0, 1.41, -9.6), .05, .06, 'dark', .01))
    n = Vector((.88, .47, 0)).normalized() * .03
    for a, b in (((1.1, 3.14, -7.45), (1.85, 1.72, -8.72)), ((1.85, 1.72, -8.72), (1.85, 1.72, -8.92)), ((1.1, 3.14, -7.45), (1.1, 3.14, -8.35))): add(bar('tl', Vector(a) + n, Vector(b) + n, .035, .012, 'white', 0, up=(.88, .47, 0)))
    add(hull('ta', [(.38, y, z) for y, z in ((4.05, -6.1), (3.75, -6.1), (4.05, -7.3), (3.7, -7.3), (3.86, -7.5))] + [(.32, y, z) for y, z in ((4.05, -6.1), (3.75, -6.1), (4.05, -7.3), (3.7, -7.3))], 'hull', .006)); tex(P, 'OI', (.386, 3.82, -6.3), (0, 0, -1), (0, 1, 0), .13)
    # Front skid: armoured knee, twin struts, toothed ankle, ribbed pad.
    gear_start = len(P)
    x, z = 1.75, 4.3
    add(hull('kn', [(x + a, y, zz) for a, y in ((-.3,3.10),(.3,3.10),(.3,2.67),(.16,2.55),(-.3,2.55),(-.3,2.67)) for zz in (4.52, 4.6)], 'hull2', .01)); add(lathe('kb', [(.02, .06), (.06, .045), (.075, 0)], 'steel', (x-.05,2.75,4.6), axis='z', n=20)); add(box('kk', (.34, .6, .3), 'gun', (x,2.85,4.34), bev=.03))
    for d in (-.09, .09): add(bar('lg', (x+d,2.75,4.4), (x + d * .8, .5, z), .07, .07, 'gun', .015)); add(bar('lgp', (x+d,2.65,4.52), (x + d, .5, 4.42), .05, .05, 'steel', .02)); add(bar('lg2', (x+d*1.3,2.80,4.2), (x + d * 1.2, .4, 4.05), .06, .06, 'gun', .015)); add(cyl('lgj', .05, .34, 'gun', (x, .95, 4.36), axis='x', n=18, bev=.008))
    add(cyl('an', .19, .16, 'gun', (x, .42, z), axis='x', n=36, bev=.01)); add(cyl('an2', .08, .3, 'steel', (x, .42, z), axis='x', n=20, bev=.01))
    for k in range(20): a = k * .314; add(box('at', (.17, .03, .03), 'gun', (x, .42 + .195 * math.cos(a), z + .195 * math.sin(a)), (a, 0, 0), bev=0))
    pad_start = len(P)
    P.extend(skid(x, 3.45, 5.35, .46))
    for o in P[gear_start:]:o['cargo_metric']=True;o.matrix_world=Matrix.Diagonal((XZ_SCALE,1,XZ_SCALE,1))@o.matrix_world
    if parts is not None:
        parts['wing'] = P[wing_start:wing_end]
        parts['pod'] = P[pod_start:pod_end]
        parts['gear'] = P[gear_start:pad_start]
        parts['pad'] = P[pad_start:]
        return P[:wing_start] + P[pod_end:gear_start]
    return P

def skid(x, za, zb, w):
    P = []; L = zb - za
    P.append(hull('pd', [(x + s * w / 2 * k, y, z) for s in (-1, 1) for k, y, z in ((1, .02, za + L * .1), (1, .1, za), (1, .16, za + .02), (1, .16, zb - L * .24), (1, .02, zb - L * .24), (.86, .32, zb), (.86, .26, zb + .02))], 'gun', .015)); 
    for s in (-1, 1): P.append(bar('rl', (x + s * w * .42, .19, za + .05), (x + s * w * .42, .19, zb - L * .24), .05, .08, 'steel', .01))
    for k in range(9): z = za + .1 + k * (L * .68) / 8; P.append(box('rb', (w * .8, .05, .05), 'steel', (x, .175, z), bev=.006)); P.append(box('tr', (w * 1.02, .05, .06), 'rubber', (x, .025, z + .04), bev=.006))
    for k in range(4): t = k / 3.5; P.append(box('rb', (w * .78, .03, .05), 'steel', (x, .18 + t * .14, zb - L * .22 + t * L * .2), (-.45, 0, 0), bev=.005))
    P.append(box('ab', (.3, .14, .5), 'gun', (x, .24, (za + zb) / 2 - .1), bev=.02)); return P

def engine():
    P = []; add = P.append
    R = [(-.48, 1.5, 4.4, 3.52, .58), (-.9, 1.55, 4.47, 3.5, .5), (-1.8, 1.56, 4.5, 3.5, .25), (-2.8, 1.52, 4.48, 3.52, .06), (-3.45, 1.4, 4.42, 3.6, 0)]
    e = loft('en', [ring(w, a, b, z, 48, 4.2, 4.2, 1, s) for z, w, a, b, s in R], 'hull'); 
    for s in (-1, 1): cut(e, loft('ec', [ring(.55, 4.33, 3.6, z, 24, 4, 4, 1, .0, s * .88) for z in (.6, -2.0)], 'dark')); cut(e, box('ex', (.75, .5, .5), 'dark', (s * .97, 4.0, -3.4), bev=0))
    add(sharp(e, 40))
    # Raised keel line of the roof and the pointed nose block between the intakes.
    add(hull('kl', [(x, y, z) for x, y, z in ((-.04, 4.38, -.5), (.04, 4.38, -.5), (0, 4.44, -.62), (0, 4.53, -1.6), (0, 4.53, -2.8), (-.3, 4.47, -1.3), (.3, 4.47, -1.3), (-.33, 4.44, -3.4), (.33, 4.44, -3.4), (0, 4.42, -4.6), (-.3, 4.33, -4.6), (.3, 4.33, -4.6))], 'hull', .02)); add(hull('nb', [(x, y, z) for x, z in ((-.3, -.7), (.3, -.7), (0, -.42), (-.3, -1.3), (.3, -1.3)) for y in (3.55, 4.36)], 'hull2', .02))
    for s in (-1, 1):
        add(loft('ed', [ring(.56, 4.34, 3.59, z, 24, 4, 4, 1, 0, s * .88) for z in (-1.98, -2.05)], 'dark'))
        for k in range(4): add(box('ev', (.015, .72, .08), 'gun', (s * (.5 + k * .25), 3.96, -1.75), bev=0))
        for k in range(7): add(box('ef', (.03, .46, .1), 'gun', (s * (.68 + k * .097), 4.0, -3.38), (0, .3 * s, 0), bev=0))
        add(box('eb', (.76, .5, .03), 'dark', (s * .97, 4.0, -3.2), bev=0)); add(box('er', (.8, .035, .12), 'steel', (s * .97, 4.255, -3.44), bev=.006)); add(box('er', (.8, .035, .12), 'steel', (s * .97, 3.745, -3.44), bev=.006))
        add(hull('bk', [(s * x, y, z) for x, y, z in ((.62, 4.25, -3.4), (.62, 3.72, -3.4), (1.0, 4.18, -3.5), (1.0, 3.8, -3.5), (.45, 4.1, -4.9), (.45, 3.9, -4.9), (.3, 4.2, -3.6), (.3, 3.8, -3.6))], 'hull', .03))
        add(box('rt', (.006, .06, .5), 'red', (s * 1.555, 4.1, -2.0), bev=0)); add(bolts('b', [(s * (1.4 - max(0, .2 - i * .05)), 4.43 + .0, -1.2 - i * .16) for i in range(12)], (0, 1, 0), .01, 'hull2', .01))
    return P

def rear_skid(parts=None):
    P = []; add = P.append; add(box('rh', (.5, .3, .9), 'gun', (0,3.30,-3.3), bev=.03)); P.extend(skid(0, -5.3, -2.35, .56)); P.append(hull('up', [(s * w, y, z) for s in (-1, 1) for w, y, z in ((.28, .16, -5.0), (.28, .06, -5.0), (.24, .5, -5.55), (.24, .42, -5.6))], 'gun', .012))
    pad_end = len(P)
    for s in (-.14, .14):
        add(bar('l1', (s,3.30,-3.0), (s, .9, -3.55), .15, .26, 'gun', .02)); add(bar('l2', (s, .95, -3.5), (s, .3, -3.75), .14, .2, 'gun', .02)); add(bar('l3', (s,3.60,-3.75), (s,2.25,-4.25), .14, .24, 'gun', .02)); add(bar('l4', (s,2.30,-4.25), (s, 1.15, -3.75), .13, .18, 'gun', .015)); add(cyl('l5', .035, 1.0, 'steel', (s, .7, -4.2), (.6, 0, 0), n=14)); add(cyl('l6', .05, .5, 'gun', (s, .95, -4.03), (.6, 0, 0), n=16))
    for y, z, r in ((.93, -3.55, .17), (1.58, -4.25, .15), (.32, -3.78, .16), (1.15, -3.74, .13)): add(cyl('jn', r, .44, 'gun', (0, y, z), axis='x', n=24, bev=.012)); add(cyl('jn2', r * .5, .5, 'steel', (0, y, z), axis='x', n=18))
    for o in P:o['cargo_metric']=True;o.matrix_world=Matrix.Diagonal((XZ_SCALE,1,XZ_SCALE,1))@o.matrix_world
    if parts is not None:
        parts['rear_pad'] = P[1:pad_end]
        return P[:1] + P[pad_end:]
    return P

def ramp_lift():
    fixed,pistons=[],[]
    for side in (-1,1):
        for front,z in ((True,3.7),(False,-3.4)):
            x=side*2.08;top=3.5;bottom=.2 if front else .65
            fixed += [cyl('lift_sleeve',.065,.8,'gun',(x,top+.35,z),n=18),cyl('lift_collar',.08,.1,'gun',(x,top,z),n=18,bev=.01)]
            leaf=cyl('lift_piston',.038,top-bottom,'steel',(x,(top+bottom)/2,z),n=16)
            pistons.append((leaf,'ramp_piston_'+('f' if front else 'r')+('l' if side>0 else 'r'),(x,top,z)))
    for o in fixed:o['cargo_metric']=True
    for o,_,_ in pistons:o['cargo_metric']=True
    return fixed,pistons

def ramp():
    P=[];w,L,z=CARGO['width'],CARGO['length'],CARGO['centerZ'];t=math.atan2(CARGO['openRear']-CARGO['openFront'],L);yc=(CARGO['openRear']+CARGO['openFront'])/2
    M=Matrix.Translation((0,yc,z))@Matrix.Rotation(t,4,'X')
    def put(o):o.matrix_world=M@o.matrix_world;o['cargo_metric']=True;P.append(o)
    put(box('platform',(w,.10,L),'hull2',(0,-.05,0),bev=.015))
    for side in (-1,1):
        put(box('wheel_tread',(.66,.012,L-.16),'dark',(side*1.22,.006,0),bev=0))
        for k in range(63):put(box('tread',(.61,.013,.045),'gun',(side*1.22,.018,-L/2+.1+k*(L-.2)/62),bev=.002))
        put(box('edge',(.06,.08,L),'steel',(side*(w/2-.025),.04,0),bev=.01))
        for k in range(29):put(box('warning',(.06,.006,.13),'yellow',(side*(w/2-.09),.006,-L/2+.2+k*.31),bev=0))
    put(hull('lip',[(x,y,zz) for x in (-w/2,w/2) for y,zz in ((0,L/2-.05),(-.10,L/2-.05),(-.04,L/2+.32),(-.025,L/2+.36))],'hull2',.006))
    return P

def build():
    reset();parts={};fixed=side(parts);lift,pistons=ramp_lift();shell=fuselage();motors=engine()
    for o in motors:o['roof_rise']=.7
    bodyparts=shell+fixed+[mirror_fast(o) for o in fixed]+motors+lift
    for o in bodyparts:air(o)
    bodyparts.append(loft('neck',[ring(2.2,5.45,4.1,4.6,28,5,5),ring(.66,5.0,4.35,5.5,28,3,3)],'hull'))
    for x in (-.15,.15):bodyparts.append(bar('aft_mount',(x,3.35,-6.3),(x,4.9,-6.8),.16,.22,'gun',.015))
    b=join(bodyparts,'raw',False);out=[]
    for name,pivot in (('wing',(4.08,4.28,4.905)),('pod',(1.125,5.51,-.9)),('gear',(2.625,3.05,6.45)),('pad',(2.625,.42,6.45))):
        left=parts[name];right=[mirror_fast(o) for o in left]
        for o in left+right:air(o)
        out.append(finish(left,name+'_l',pivot,(b,),dist=.7,rays=24));out.append(finish(right,name+'_r',(-pivot[0],pivot[1],pivot[2]),(b,),dist=.7,rays=24))
    for leaf,name,pivot in pistons:out.append(finish([leaf],name,pivot,(b,),dist=.4,rays=20))
    rear=rear_skid(parts)
    for o in rear+parts['rear_pad']:o.matrix_world=Matrix.Translation((0,0,-1.2))@o.matrix_world
    out.append(finish(parts['rear_pad'],'pad_rear',(0,.3,-6.825),(b,),dist=.7,rays=24));out.append(finish(rear,'gear_rear',(0,3.45,-6.3),(b,),dist=.7,rays=24))
    yc=(CARGO['openRear']+CARGO['openFront'])/2
    out.append(finish(ramp(),'ramp',(0,yc,CARGO['centerZ']),(b,),dist=.8,rays=24))
    body=finish([b],'hull',others=out,floor=0,dist=1.2,rays=28);body['cargo']={**CARGO,'apcTranslation':[0,2.1,-.312],'cockpitTranslation':list(COCKPIT_TRANSLATION),'projectReconstruction':True};out.insert(0,body)
    marker=bpy.data.objects.new('cockpit_frame',None);bpy.context.collection.objects.link(marker);marker.matrix_world=Matrix.Translation((0,4.66,7.85));marker['cockpitScale']=[1,1,1];marker['cockpitSourceEye']=[0,3.16,5.3];out.append(marker)
    return out

if __name__ == '__main__':
    o = build(); export(o, 'ud4l', export_extras=True)
    if PREVIEW:
        for n, e, t, f in (('ds-left', (26, 3.4, -1.5), (0, 2.6, -1.5), 42), ('ds-top', (0, 27, 13), (0, 2.6, -.6), 45), ('ds-front', (2.2, 2.3, 13.5), (1.0, 2.2, 5), 40), ('ds-34', (-8.0, 4.6, 13.0), (-.5, 2.6, 2), 40), ('ds-low', (-5.5, 2.4, 12), (-.6, 2.4, 4.5), 34)): render(f'{PREVIEW}/{n}.png', e, t, f, (900, 620), 16)

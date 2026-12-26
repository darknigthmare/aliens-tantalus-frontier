"""Ships seen from outside: USS Sulaco, USCSS Nostromo, Narcissus. Real size, metres, bow +Z.
Origin: middle of the hull axis (a ship in space has no floor); the Narcissus and the Nostromo likewise.
Shapes are typed in as readings on side views: SIDE(px, py) turns a reading into metres."""
from colony_parts import *
from build_apc import bar
import random

class Skin:
    """Raised plating: a surface function f(u, v) is cut into random cells, each a slab without its hidden back."""
    def __init__(s, seed=3): s.R = random.Random(seed); s.M = {}
    def slab(s, q, n, h, slot, side=.0):
        """q: 4 points in order seen from outside; n: outward normal; h: height; side: chamfer inset."""
        V, F = s.M.setdefault(slot, ([], [])); a = len(V); c = (q[0] + q[1] + q[2] + q[3]) / 4; V += q + [p + n * h + (c - p) * side for p in q]
        for f in [(4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)]: F.append(tuple(a + k for k in f))
    def patch(s, f, size, h=(.12, .5), gap=.12, skip=.12, mix=(('hull', 88), ('hull2', 8), ('clad', 4)), out=None, small=.1, u=(0, 1), v=(0, 1), regular=None):
        """size: smallest cell in metres. out: a point inside the body, to orient the plates. regular: first cut into (nu, nv)."""
        D = lambda a, b: (Vector(f(*a)) - Vector(f(*b))).length; R = s.R; todo = [(u[0], u[1], v[0], v[1])]
        if regular: nu, nv = regular; todo = [(u[0] + (u[1] - u[0]) * i / nu, u[0] + (u[1] - u[0]) * (i + 1) / nu, v[0] + (v[1] - v[0]) * j / nv, v[0] + (v[1] - v[0]) * (j + 1) / nv) for i in range(nu) for j in range(nv)]
        slots, wt = zip(*mix)
        while todo:
            a, b, c, d = todo.pop(); um, vm = (a + b) / 2, (c + d) / 2; L, H = D((a, vm), (b, vm)), D((um, c), (um, d))
            big = max(L / size, H / size)
            if big > 2 and (big > 5 or R.random() > .16):
                t = R.uniform(.3, .7)
                if L > H * R.uniform(.7, 1.4): m = a + (b - a) * t; todo += [(a, m, c, d), (m, b, c, d)]
                else: m = c + (d - c) * t; todo += [(a, b, c, m), (a, b, m, d)]
                continue
            if R.random() < skip or min(L, H) < gap * 3: continue
            gu, gv = gap / L * (b - a), gap / H * (d - c); q = [Vector(f(*p)) for p in ((a + gu, c + gv), (b - gu, c + gv), (b - gu, d - gv), (a + gu, d - gv))]
            n = (q[1] - q[0]).cross(q[3] - q[0]).normalized()
            if out is not None and n.dot(q[0] - Vector(out)) < 0: q = q[::-1]; n = -n
            if R.random() < .1 and max(L, H) > 2 * size: e = R.uniform(.35, .6); g = (lambda i, j: q[0] + (q[1] - q[0]) * i + (q[3] - q[0]) * j); w = .16; qq = [g(0, e - w / 2), g(1, e - w / 2), g(1, e + w / 2), g(0, e + w / 2)] if L > H else [g(e - w / 2, 0), g(e + w / 2, 0), g(e + w / 2, 1), g(e - w / 2, 1)]; s.slab(qq, n, h[1] + R.uniform(.15, .4), 'hull')
            k = R.uniform(*h); sl = R.choices(slots, wt)[0]; s.slab(q, n, k, sl, .03)
            if min(L, H) > size * .8 and R.random() < small * 4:                 # a hatch, a strip or a box on the plate
                e = [p + n * k for p in q]; w, t, x, y = R.uniform(.12, .5), R.uniform(.12, .5), R.uniform(.08, .5), R.uniform(.08, .5); g = lambda i, j: e[0] + (e[1] - e[0]) * i + (e[3] - e[0]) * j
                s.slab([g(x, y), g(x + w, y), g(x + w, y + t), g(x, y + t)], n, R.uniform(.1, .5), R.choice(('hull', 'hull', 'hull2', 'steel')), .06)
    def out(s):
        r = []
        for k, (V, F) in s.M.items():
            me = bpy.data.meshes.new('sk'); me.from_pydata([tuple(p) for p in V], [], F); me.update(); o = bpy.data.objects.new('sk', me); bpy.context.collection.objects.link(o); me.materials.append(lib.material(k)); r.append(o)
        return r

def profile(P, S, pts, x0, x1, slot='hull', bev=.25, taper=None, skin=None, **k):
    """Side profile extruded from x0 to x1, with plating on the outer flank (and mirrored by the caller)."""
    m = len(pts); q = inset(pts, taper) if taper else pts; V = [(x0, y, z) for z, y in pts] + [(x1, y, z) for z, y in q]
    o = mesh('pf', V, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)], slot)
    if bev: bevel(o, bev, 1)
    P.append(o); return o

def snap(o, k=32):
    """Coordinates on a grid of 1/k metre: invisible at this size, and the file packs much smaller."""
    import numpy as np
    a = np.empty(len(o.data.vertices) * 3, 'f'); o.data.vertices.foreach_get('co', a); o.data.vertices.foreach_set('co', np.round(a * k) / k); o.data.update(); return o

def inside(p, poly):
    r = False
    for i in range(len(poly)):
        (a, b), (c, d) = poly[i - 1], poly[i]
        if (b > p[1]) != (d > p[1]) and p[0] < (c - a) * (p[1] - b) / (d - b) + a: r = not r
    return r

def flank(S, pts, x, size, inn=0, **k):
    """Plating over a flat side polygon in the plane x: cells whose corners leave the outline are left out."""
    zs, ys = [p[0] for p in pts], [p[1] for p in pts]; z0, z1, y0, y1 = min(zs), max(zs), min(ys), max(ys); T = Skin(S.R.random()); T.patch(lambda u, v: (x, y0 + (y1 - y0) * v, z0 + (z1 - z0) * u), size, out=(x - math.copysign(5, x) if not inn else x + math.copysign(5, x), (y0 + y1) / 2, (z0 + z1) / 2), **k)
    for sl, (V, F) in T.M.items():
        W, G = S.M.setdefault(sl, ([], []))
        for b in range(0, len(V), 8):
            if all(inside((p.z, p.y), pts) for p in V[b:b + 4]): a = len(W); W += V[b:b + 8]; G += [tuple(i - b + a for i in f) for f in F[b // 8 * 5:b // 8 * 5 + 5]]

def both(P):
    """Mirror every object of the list across x = 0."""
    return P + [_mir(o) for o in P]
def _mir(o):
    q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); q.matrix_world = Matrix.Diagonal((-1, 1, 1, 1)) @ o.matrix_world; return q

# --- USS Sulaco -------------------------------------------------------------------------------------------------
K = 4.823                                                     # readings per metre: 1857 for 385 m
SIDE = lambda a, b: ((941 - a) / K, (200 - b) / K)            # -> (z, y)
SP = lambda *p: [SIDE(*q) for q in p]

def sulaco():
    P = []; S = Skin(11); C = []; lerp = lambda a, b, t: a + (b - a) * t       # P: left half, C: centre pieces
    def table(T, p):
        for a, b in zip(T, T[1:]):
            if p <= b[0]: t = max(0, (p - a[0]) / (b[0] - a[0])); return [lerp(x, y, t) for x, y in zip(a[1:], b[1:])]
        return T[-1][1:]
    # Upper shell: station -> half width at the hem, at the shoulder, on the flat; heights of flat, shoulder, hem.
    T = [(397, 14.2, 12.6, 7.5, 88, 112, 205), (440, 14.3, 12.4, 7.2, 78, 104, 205), (690, 14.3, 12.4, 7.0, 78, 104, 205), (850, 12.6, 10.4, 6.4, 121, 134, 205), (1040, 12.0, 10.0, 6.4, 123, 136, 205), (1130, 11.5, 10, 6.4, 125, 140, 205)]
    def sec(p, d=0):
        w, s, f, a, b, c = table(T, p); z = (941 - p) / K; y = lambda q: (200 - q) / K; m = (s + f) / 2 + .8
        return [(w - d, y(c), z), (lerp(w, s, .55) - d, y(lerp(c, b, .55)), z), (s - d, y(b), z), (m - d * .8, y(lerp(b, a, .68)) - d * .5, z), (f - d * .3, y(a) - d, z)]
    def shell(p, u):
        q = sec(p); q = q + [(-x, y, z) for x, y, z in q[::-1]]; L = [0]
        for a, b in zip(q, q[1:]): L.append(L[-1] + math.dist(a, b))
        t = u * L[-1]
        for i in range(len(q) - 1):
            if t <= L[i + 1] + 1e-9: return Vector(q[i]).lerp(Vector(q[i + 1]), (t - L[i]) / (L[i + 1] - L[i]))
        return Vector(q[-1])
    st = [397, 405, 440, 560, 690, 760, 850, 940, 1040, 1130]; C.append(loft('sh', [(lambda q: q + [(-x, y, z) for x, y, z in q[::-1]])(sec(p, .9 if p == 397 else 0)) for p in st], 'hull', smooth=False))
    S.patch(lambda u, v: shell(403 + u * 287, v), 2.6, (.12, .35), .13, .1, out=(0, 5, 70), regular=(7, 5)); S.patch(lambda u, v: shell(692 + u * 156, v), 2.4, (.12, .35), .13, .1, out=(0, 3, 35), regular=(4, 5)); S.patch(lambda u, v: shell(852 + u * 160, v), 2.0, (.12, .4), .13, .12, out=(0, 3, 0), regular=(4, 5))
    for p in (398.5, 440, 482, 523, 565, 607, 648, 690, 731, 771, 811, 850):   # frames standing proud of the shell
        A = [shell(p - 1.1, k / 14) for k in range(15)]; B = [shell(p + 1.1, k / 14) for k in range(15)]
        for i in range(14): n = (A[i + 1] - A[i]).cross(B[i] - A[i]).normalized(); q = [A[i], A[i + 1], B[i + 1], B[i]]; n = n if n.dot(A[i] - Vector((0, 5, A[i].z))) > 0 else -n; q = q if (q[1] - q[0]).cross(q[3] - q[0]).dot(n) > 0 else q[::-1]; S.slab(q, n, .5, 'hull')
    # Cowl band in front, then the dark face with its ribs.
    band = lambda p, d: (lambda q: q + [(-x, y, z) for x, y, z in q[::-1]])([(x, y, (941 - p) / K) for x, y, _ in sec(402, d)])
    C.append(loft('bd', [band(364, 1.4), band(367, .5), band(389, .3), band(391, 1.0)], 'hull', smooth=False)); C.append(loft('bi', [band(362.5, 2.6), band(366, 2.6)], 'dark', smooth=False)); C.append(loft('bg', [band(388, 1.8), band(400, 1.8)], 'dark', smooth=False))
    S.patch(lambda u, v: (lambda q: Vector((q.x * .975, q.y - .25, (941 - (368.5 + u * 19)) / K)))(shell(440, v)), 2.4, (.2, .5), .15, .15, out=(0, 6, 116), regular=(1, 12))
    for i in range(9): y = SIDE(0, 112 + i * 11)[1]; C.append(box('fr', (20, .5, .6), 'hull2', (0, y, 120.2), bev=0)); 
    for i in range(26): S.slab(*_cube(S.R.uniform(2, 11) * S.R.choice((-1, 1)), SIDE(0, S.R.uniform(108, 200))[1], 120.3, S.R.uniform(.8, 3), S.R.uniform(.8, 4)), S.R.uniform(.5, 1.8), S.R.choice(('hull2', 'dark', 'hull', 'steel')))
    # Louvred channel between the shell and the flank, with its posts.
    zf = lambda p: (941 - p) / K; ya, yb = SIDE(0, 206)[1], SIDE(0, 243)[1]
    C.append(box('ch', (21.5, ya - yb + 2, zf(410) - zf(1200)), 'dark', (0, (ya + yb) / 2, (zf(410) + zf(1200)) / 2), bev=0))
    for i in range(7):
        a, b = 420 + i * 72, 484 + i * 72; w = Wall((10.75, (ya + yb) / 2, zf((a + b) / 2)), (0, 0, -1), (0, 1, 0), P); w.slats(0, 0, (b - a) / K, ya - yb - 1.2, 7, 'hull2', .05, .7)
        P.append(box('po', (2.4, ya - yb, 1.7), 'hull', (11.7, (ya + yb) / 2, zf(b + 4)), bev=.2, seg=1)); P.append(box('pf', (.7, 2.6, 2.4), 'hull2', (13.0, yb + 1.6, zf(b + 4)), bev=.15, seg=1))
    flank(S, SP((930, 208), (1120, 208), (1120, 240), (930, 240))[::-1], 10.8, 1.6, h=(.3, 1.2)); P.append(box('lg', (1.6, .7, zf(412) - zf(1060)), 'hull', (12.2, yb + .2, (zf(412) + zf(1060)) / 2), bev=.15, seg=1))
    # Flank: long body, the slanted name plate, the lower keel plates.
    body = SP((412, 243), (1130, 243), (1130, 318), (412, 318)); profile(P, S, body, 0, 11.6, 'hull', 0); flank(S, SP((770, 246), (1010, 246), (1010, 316), (770, 316), (705, 316)), 11.6, 1.9)
    name = SP((416, 249), (762, 249), (694, 318), (416, 318)); profile(P, S, name, 11, 12.7, 'hull', .25)
    f = Wall((12.7, *SIDE(416, 318)[::-1]), (0, 0, -1), (0, 1, 0), P); L = (762 - 416) / K; H = (318 - 249) / K
    f.ring([(.5, .5), (L - 14.8, .5), (L - 1.8, H - .5), (.5, H - .5)], .28, 0, .3, 'hull2')
    for u, v, w, h, t, s in ((9, 10.5, 12, 4.6, .25, 'hull'), (26, 10.8, 9, 3.6, .3, 'hull'), (40, 12.6, 13, 2.2, .25, 'clad'), (31, 12, 2, 5, .5, 'hull2'), (17.5, 11.6, 3, 1.2, .5, 'steel'), (56, 11.3, 9, 3.2, .3, 'hull'), (6, 3.4, 6, 4, .2, 'hull2'), (51, 3.6, 6, 4.6, .25, 'hull2'), (47.5, 7.2, 1, 12, .35, 'hull'), (21.8, 7.2, .7, 12, .3, 'hull'), (34, 1.7, 20, .5, .4, 'hull2')): f.box(u, v, w, h, 0, t, s, .06)
    keel = SP((408, 325), (704, 325), (640, 362), (408, 362)); profile(P, S, keel, 0, 12.4, 'hull', .3, .6); flank(S, SP((412, 328), (690, 328), (640, 359), (412, 359)), 12.35, 2.4, h=(.15, .4)); P.append(box('ks', (11.4, 1.6, zf(412) - zf(700)), 'dark', (5.8, SIDE(0, 321.5)[1], (zf(412) + zf(700)) / 2), bev=0))
    k2 = SP((712, 318), (905, 318), (850, 336), (738, 336)); profile(P, S, k2, 0, 10.8, 'hull2', .2, .8); flank(S, SP((722, 319), (890, 319), (846, 334), (742, 334)), 10.6, 1.7)
    for i in range(12): P.append(box('cb', (.8, .55, 1.3), 'hull2', (12.3, SIDE(0, 252 + i * 5.4)[1], zf(406)), bev=.08, seg=1))
    P.append(box('fp', (1.4, 26, 1.6), 'hull', (11.6, SIDE(0, 272)[1], zf(404)), bev=.2, seg=1))
    for i, q in enumerate((250, 285, 322)): C.append(box('cx', (22, 1.4, 2), 'hull2', (0, SIDE(0, q)[1], zf(404)), bev=.2, seg=1))
    C.append(box('fv', (22.6, 26, 1), 'dark', (0, SIDE(0, 280)[1], zf(411)), bev=0)); S.patch(lambda u, v: (-10.5 + 21 * u, lerp(SIDE(0, 338)[1], SIDE(0, 212)[1], v), zf(408.5)), 2.2, (.4, 1.6), .2, .3, out=(0, -10, 90), mix=(('hull2', 50), ('dark', 30), ('hull', 20)))
    # Belly plating.
    S.patch(lambda u, v: (-11 + 22 * u, SIDE(0, 362)[1], lerp(zf(412), zf(638), v)), 3.2, (.15, .5), out=(0, 0, 80), regular=(3, 5)); S.patch(lambda u, v: (-10.5 + 21 * u, SIDE(0, 318)[1], lerp(zf(906), zf(1118), v)), 2.6, (.2, .9), out=(0, 0, 0), regular=(3, 4))
    # Mast, keel fin and the seven forward antennas.
    def slim(pts, x, w, slot='hull', n=2):
        o = profile(C, S, SP(*pts), x - w / 2, x + w / 2, slot, .18); zs = [p[0] for p in pts]; a, b = min(zs), max(zs)
        for i in range(n * 3):                                # strips and boxes along the blade
            p = lerp(a + 12, b - 6, S.R.random()); col = [p + d for d in (-6, 6)]; ys = []
            for c in (p,):
                ys = sorted(q0[1] + (q1[1] - q0[1]) * (c - q0[0]) / (q1[0] - q0[0]) for q0, q1 in zip(pts, pts[1:] + pts[:1]) if (q0[0] - c) * (q1[0] - c) < 0)
            if len(ys) < 2: continue
            z, _ = SIDE(p, 0); y = SIDE(0, lerp(ys[0], ys[-1], S.R.uniform(.3, .7)))[1]; h = (ys[-1] - ys[0]) / K
            for sd in (-1, 1): C.append(box('sb', (S.R.uniform(.25, .9), max(.3, h * S.R.uniform(.12, .4)), S.R.uniform(1.5, 6)), S.R.choice(('hull', 'hull2', 'steel')), (x + sd * w / 2, y, z), bev=0))
        return o
    slim([(331, 38), (373, 38), (367, 78), (367, 300), (343, 300), (343, 78)], 0, 3.0, 'hull', 5); C.append(box('mt', (4.6, 1.1, 9), 'hull', (0, SIDE(0, 39)[1], zf(352)), bev=.2, seg=1)); C.append(box('mt', (4.0, 1.0, 7.6), 'hull2', (0, SIDE(0, 62)[1], zf(352.5)), bev=.2, seg=1))
    slim([(343, 296), (392, 296), (392, 358), (381, 362), (366, 340), (343, 322)], 0, 2.2, 'hull2', 1); slim([(318, 322), (343, 296), (366, 296), (366, 322)], 0, 2.8)
    slim([(209, 144), (250, 133), (300, 127), (330, 108), (364, 107), (364, 128), (330, 135), (290, 145), (212, 152)], -4.6, 2.0); slim([(300, 142), (322, 118), (338, 108), (372, 107), (372, 130), (338, 136), (318, 152), (300, 154)], 4.8, 2.4)
    slim([(180, 161), (250, 160), (262, 164), (330, 166), (330, 176), (262, 175), (196, 172), (180, 170)], -1.8, 2.0, 'clad', 3); slim([(292, 176), (330, 150), (366, 146), (366, 184), (330, 184)], 1.6, 1.8)
    slim([(148, 212), (185, 202), (260, 197), (330, 195), (366, 192), (366, 212), (330, 212), (250, 214), (150, 217)], -4.4, 1.9, 'hull', 3); slim([(216, 214), (240, 203), (300, 196), (372, 194), (372, 212), (300, 213), (250, 217), (218, 220)], 4.6, 2.0, 'hull', 3)
    slim([(214, 264), (255, 257), (300, 236), (330, 233), (396, 236), (396, 256), (330, 256), (300, 262), (216, 268)], 5.4, 1.9, 'hull', 3); slim([(214, 252), (262, 244), (330, 236), (380, 236), (380, 250), (300, 254)], -5.4, 1.8)
    slim([(134, 289), (200, 277), (260, 265), (300, 262), (366, 254), (366, 274), (290, 286), (138, 293)], 2.8, 1.8, 'hull', 4); slim([(170, 286), (230, 272), (300, 262), (366, 256), (366, 272), (290, 280), (172, 291)], -3.2, 1.8, 'hull', 3)
    slim([(14, 308), (25, 303), (90, 302), (120, 308), (180, 305), (255, 317), (290, 315), (330, 298), (364, 296), (364, 326), (290, 327), (230, 319), (150, 326), (25, 324), (14, 318)], 0, 2.0, 'hull', 6)
    rod = lambda a, b, x, r, sl='steel', n=10: C.append(tube('rd', [(x, SIDE(*a)[1], zf(a[0])), (x, SIDE(*b)[1], zf(b[0]))], r, sl, n, 0))
    rod((125, 174), (340, 171), 3.0, .62); rod((125, 174), (131, 174), 3.0, .85, 'hull2'); rod((190, 244), (330, 242), 3.4, .5); rod((133, 278), (215, 276), 4.2, .5); rod((136, 291), (180, 288), 1.6, .5); rod((6, 311), (30, 311), .5, .45); rod((8, 317), (30, 317), -.5, .45)
    for i in range(5): C.append(box('rc', (2.0, 2.4, .5), 'hull2', (3.0, SIDE(0, 172)[1], zf(298 + i * 7)), bev=.05, seg=1)); C.append(box('cm', (2.6, 2.2, .7), 'hull2', (0, SIDE(0, 322)[1], zf(174 + i * 7)), bev=.05, seg=1))
    C.append(cyl('jt', 1.7, 3.2, 'hull2', (0, *SIDE(138, 316)[::-1]), axis='x', n=20, bev=.15))
    for q in (115, 150, 180, 205, 240, 268, 300): C.append(box('ar', (13, 1.4, 1.4), 'hull2', (0, SIDE(0, q)[1], zf(368)), bev=.12, seg=1))
    # Dorsal block and the two long arms.
    dors = SP((975, 124), (1050, 104), (1115, 88), (1168, 88), (1235, 101), (1300, 128), (1352, 160), (1352, 205), (975, 205)); profile(P, S, dors, 0, 8.6, 'hull', .3)
    def roof(u, v): q = [(985, 121), (1050, 104), (1115, 88), (1168, 88), (1235, 101), (1300, 128), (1346, 156)]; t = u * 6; i = min(5, int(t)); t -= i; z, y = SIDE(lerp(q[i][0], q[i + 1][0], t), lerp(q[i][1], q[i + 1][1], t)); return (8.2 - 16.4 * v, y, z)
    S.patch(roof, 2.2, (.15, .6), out=(0, -10, -45), regular=(6, 3)); flank(S, SP((1010, 122), (1115, 95), (1168, 95), (1190, 100), (1290, 128), (1290, 150), (1010, 150)), 8.6, 1.8, h=(.2, .5))
    for a, b, w in ((1137, 85, 2.4), (1185, 88, 2.6), (1208, 92, 2.2)): C.append(box('dt', (w * 2.2, 2.2, 3), 'hull2', (0, SIDE(0, b)[1], zf(a)), bev=.2, seg=1))
    C.append(cyl('dc', 1.9, 1.6, 'hull2', (3, SIDE(0, 86)[1], zf(1150)), n=20, bev=.2)); C.append(box('dr', (6, .5, 9), 'dark', (0, SIDE(0, 108)[1] + .5, zf(1045)), (-.24, 0, 0), bev=0))
    arm = SP((828, 133), (990, 131), (1002, 128), (1115, 130), (1192, 109), (1275, 120), (1346, 180), (1346, 188), (1190, 188), (1183, 172), (1000, 176), (990, 167), (832, 166)); profile(P, S, arm, 11.0, 19.6, 'hull', .5); flank(S, arm, 19.6, 1.9, h=(.15, .5)); flank(S, SP((1000, 132), (1115, 134), (1190, 115), (1270, 126), (1330, 178), (1190, 183), (1183, 168), (1000, 172)), 19.6, 3.6, h=(.4, .8), skip=.5)
    P.append(hull('an', [(x, *SIDE(a, b)[::-1]) for x in (11.6, 19.2) for a, b in ((868, 136), (868, 164), (832, 138), (828, 162))] + [(x, *SIDE(800, 148)[::-1]) for x in (13, 17.5)] + [(x, *SIDE(803, 160)[::-1]) for x in (12.4, 18)], 'hull', .3, 1)); P.append(box('as', (9.2, 8, 1.6), 'hull2', (15.3, SIDE(0, 150)[1], zf(878)), bev=.2, seg=1))
    def armtop(u, v): q = [(835, 132.5), (990, 130.5), (1115, 130), (1192, 109), (1275, 120), (1342, 177)]; t = u * 5; i = min(4, int(t)); t -= i; z, y = SIDE(lerp(q[i][0], q[i + 1][0], t), lerp(q[i][1], q[i + 1][1], t)); return (11.4 + 7.8 * v, y, z)
    S.patch(armtop, 1.9, (.15, .5), out=(15, -12, -25), regular=(5, 1)); P.append(hull('aj', [(x, *SIDE(a, b)[::-1]) for x in (7, 12) for a, b in ((1185, 118), (1310, 145), (1310, 186), (1185, 186))], 'hull2', .2, 1))
    for i in range(14): P.append(box('at', (4.5, .9, .9), 'hull2', (16.5, SIDE(0, 176)[1], zf(1010 + i * 12)), bev=0)); 
    for i in range(12): P.append(box('at', (6, 1.0, 1.0), 'hull2', (15.5, SIDE(0, 189.5)[1], zf(1200 + i * 12)), bev=0))
    # Pipe loop on the arm, as on the licensed replica.
    P.append(tube('pl', [(20.1, *SIDE(a, b)[::-1]) for a, b in ((1012, 170), (1012, 152), (1022, 143), (1120, 143))], .75, 'hull', 8, 0)); [P.append(box('pr', (.6, .6, 20), 'hull2', (20.0, SIDE(0, q)[1], zf(1076)), bev=0)) for q in (149, 154, 159)]
    # Rear body: core, stepped armour, wedge wing, drum housing, gun mount.
    profile(P, S, SP((1010, 200), (1335, 186), (1322, 262), (1322, 335), (1300, 350), (1140, 350), (1010, 318)), 0, 11.2, 'hull2', .3); flank(S, SP((1170, 194), (1326, 192), (1318, 262), (1170, 262)), 11.2, 1.7, h=(.3, 1.5))
    block = SP((1118, 266), (1218, 266), (1226, 256), (1320, 262), (1320, 340), (1284, 344), (1130, 338), (1118, 326)); profile(P, S, block, 10, 15.4, 'hull', .35, .4); flank(S, block, 15.4, 1.7, h=(.25, .9)); P.append(box('bn', (1.2, 6, 5), 'dark', (15.3, SIDE(0, 274)[1], zf(1240)), bev=0)); profile(P, S, SP((1200, 262), (1282, 262), (1282, 325), (1200, 325)), 14, 16.4, 'hull', .3, .5); flank(S, SP((1202, 264), (1280, 264), (1280, 323), (1202, 323)), 16.35, 1.6, h=(.2, .6))
    for i in range(9): P.append(box('ln', (3.4, .55, 20), 'hull', (13.6, SIDE(0, 306 + i * 4.2)[1], zf(1236)), bev=.08, seg=1))
    P.append(hull('wd', [(x, *SIDE(a, b)[::-1]) for x, a, b in ((11, 966, 273), (17.6, 1000, 274), (17.2, 1118, 270), (11, 1118, 268), (11, 966, 281), (15.8, 1118, 322), (11, 1118, 330), (16.6, 1005, 280), (11, 1050, 316))], 'hull', .25, 1)); [P.append(bar('wr', (17.5 - k * .02, *SIDE(1004 + k * 38, 281 + k * 13)[::-1]), (17.2, *SIDE(1062 + k * 28, 273)[::-1]), .5, .4, 'hull2', 0, up=(1, 0, 0))) for k in range(3)]
    P.append(cyl('dh', 4.6, 42 / K, 'hull', (13.4, SIDE(0, 299)[1], zf(1156)), n=28, bev=.3)); P.append(cyl('dh', 4.85, 1, 'hull2', (13.4, SIDE(0, 281)[1], zf(1156)), n=28, bev=.15)); [P.append(box('dv', (.5, 7.4, .5), 'hull2', (13.4 + 4.6 * math.cos(t), SIDE(0, 299)[1], zf(1156) + 4.6 * math.sin(t)), (0, -t, 0), bev=0)) for t in (-1.0, -.5, 0, .5, 1.0)]; [P.append(box('dn', (3, 1.4, .8), 'dark', (15, SIDE(0, 328)[1], zf(1138 + i * 7)), bev=0)) for i in range(6)]
    P.append(cyl('gp', 1.8, 7, 'hull2', (14, SIDE(0, 252)[1], zf(1112)), n=20, bev=.2)); P.append(prism('gb', SP((1118, 197), (1164, 197), (1168, 204), (1168, 246), (1118, 246), (1110, 222)), 6.6, 'hull', 'x', (15, 0, 0), bev=.35, seg=1)); P.append(cyl('gd', 24 / K, 6.0, 'hull', (15, *SIDE(1128, 221)[::-1]), axis='x', n=28, bev=.3)); P.append(prism('gf', SP((1056, 208), (1080, 200), (1112, 202), (1112, 238), (1080, 234), (1056, 220)), 5.2, 'hull2', 'x', (15, 0, 0), bev=.3, seg=1))
    for i in range(4): P.append(cyl('gt', .55, 6.4, 'steel', (17.7, SIDE(0, 209 + i * 7)[1], zf(1092)), axis='z', n=10))
    for d in (-1.3, 1.3): P.append(cyl('gn', .62, 11, 'steel', (15 + d, *SIDE(1038, 212)[::-1]), axis='z', n=12)); P.append(cyl('gm', .95, 1.8, 'hull2', (15 + d, *SIDE(1016, 212)[::-1]), axis='z', n=12, bev=.1))
    # Belly tray under the rear body, ventral and dorsal turrets.
    profile(P, S, SP((1055, 326), (1130, 338), (1290, 344), (1290, 352), (1120, 354)), 0, 9.5, 'hull', .2); S.patch(lambda u, v: (-9 + 18 * u, SIDE(0, lerp(354, 352, v))[1], lerp(zf(1124), zf(1286), v)), 2.2, (.2, .9), out=(0, 0, -50), regular=(3, 3))
    def turret(y, z, up, sc=1):
        q = lambda a, b, c: (a * sc, y + up * b * sc, z + c * sc)
        C.append(cyl('tb', 4.6 * sc, 1.6 * sc, 'hull2', q(0, .8, 0), n=28, bev=.2)); C.append(cyl('tc', 3.0 * sc, 1.4 * sc, 'steel', q(0, 2.2, 0), n=24, bev=.1)); C.append(box('td', (6.4 * sc, 2.6 * sc, 7.6 * sc), 'hull', q(0, 4.0, -1), bev=.35, seg=1)); C.append(cyl('te', 1.5 * sc, 7.4 * sc, 'hull2', q(0, 4.6, -2.6), axis='x', n=18, bev=.15)); C.append(box('tf', (2.2 * sc, 1.6 * sc, 3 * sc), 'hull2', q(0, 5.8, -2), bev=.2, seg=1))
        for s in (-1, 1): C.append(cyl('tg', .5 * sc, 15 * sc, 'steel', q(s * 2.1, 4.1, 9), axis='z', n=10)); C.append(cyl('th', .85 * sc, 4 * sc, 'hull2', q(s * 2.1, 4.1, 5), axis='z', n=12, bev=.1)); C.append(cyl('ti', .75 * sc, 1.6 * sc, 'hull2', q(s * 2.1, 4.1, 15.6), axis='z', n=12, bev=.08)); C.append(box('tj', (1.4 * sc, 3.4 * sc, 3 * sc), 'hull', q(s * 3.8, 3.8, -.6), bev=.2, seg=1))
    turret(SIDE(0, 120)[1], zf(928), 1, .95); turret(SIDE(0, 326)[1], zf(1030), -1, 1.1)
    # Ventral pylon ("pistol grip"): length taken from the licensed replica.
    C.append(hull('p0', [(s * x, *SIDE(a, b)[::-1]) for s in (-1, 1) for x, a, b in ((5.4, 1248, 344), (5.4, 1350, 344), (5.4, 1251, 352), (5.4, 1350, 352), (4.0, 1270, 384), (4.0, 1342, 384))], 'hull', .25, 1)); C.append(hull('p1', [(s * x, *SIDE(a, b)[::-1]) for s in (-1, 1) for x, a, b in ((3.7, 1270, 384), (3.7, 1341, 384), (2.9, 1284, 450), (2.9, 1330, 450))], 'hull', .2, 1)); C.append(box('p2', (5, 2.6, 7.6), 'hull2', (0, SIDE(0, 455)[1], zf(1309)), bev=.25, seg=1)); C.append(box('p3', (2.6, 2.2, 3), 'steel', (0, SIDE(0, 464)[1], zf(1312)), bev=.2, seg=1))
    for i in range(10): t = i / 9; y = SIDE(0, 392 + i * 6)[1]; C.append(box('pr', (lerp(8.4, 6.6, t), .55, lerp(15.6, 10.6, t)), 'hull2', (0, y, zf(lerp(1305, 1307, t))), bev=.08, seg=1))
    for s in (-1, 1): C.append(box('pv', (.7, 12, 2), 'hull', (s * 3.9, SIDE(0, 418)[1], zf(1312)), (0, 0, -s * .06), bev=.15, seg=1)); C.append(cyl('pc', 1.3, 1.2, 'steel', (s * 5.0, *SIDE(1292, 368)[::-1]), axis='x', n=16, bev=.1)); C.append(box('pg', (.8, 3, 8), 'hull2', (s * 5.2, SIDE(0, 360)[1], zf(1312)), bev=.1, seg=1))
    # Neck: core, the two large round housings, the cluster on top.
    C.append(box('nk', (13, 26, 40), 'hull2', (0, SIDE(0, 222)[1], zf(1400)), bev=.4, seg=1)); C.append(box('nk', (17, 15, 16), 'hull2', (0, SIDE(0, 215)[1], zf(1345)), bev=.3, seg=1)); cy, cz = SIDE(1415, 227)[::-1]; r = 66 / K
    C.append(lathe('hs', [(r * .55, -12.4), (r * .86, -11.8), (r - .7, -11.0), (r - .4, -11.7), (r, -11.7), (r, -10.0), (r - .8, -9.6), (r - .8, 9.6), (r, 10.0), (r, 11.7), (r - .4, 11.7), (r - .7, 11.0), (r * .86, 11.8), (r * .55, 12.4)], 'hull', (0, cy, cz), axis='x', n=56))
    for i in range(40): t = i * math.tau / 40; C.append(box('hr', (17, .5, .6), 'hull2', (0, cy + (r - .6) * math.cos(t), cz + (r - .6) * math.sin(t)), (t, 0, 0), bev=0))
    dome = lambda a, b: (float(__import__('numpy').interp(math.hypot(a, b) * (r - 1) / r, (0, .55, .86, .95, 2), (12.4, 12.4, 11.8, 11.0, 11.0))), cy + b * (r - 1), cz + a * (r - 1)); T2 = Skin(5); T2.patch(lambda u, v: dome(-1 + 2 * u, -1 + 2 * v), 2.6, (.14, .3), .16, .05, out=(0, cy, cz), regular=(2, 2))
    for sl, (V, F) in T2.M.items():
        W, G = S.M.setdefault(sl, ([], []))
        for b in range(0, len(V), 8):
            if all(math.hypot(p.y - cy, p.z - cz) < r - 1.4 for p in V[b:b + 4]): a = len(W); W += V[b:b + 8]; G += [tuple(i - b + a for i in f) for f in F[b // 8 * 5:b // 8 * 5 + 5]]
    C.append(prism('nt', SP((1345, 113), (1452, 113), (1452, 157), (1384, 157), (1362, 128)), 11, 'hull', 'x', bev=.3, seg=1)); C.append(box('nu', (3, 3, 2), 'hull2', (2, SIDE(0, 107)[1], zf(1438)), bev=.2, seg=1))
    for s in (-1, 1):
        w = Wall((s * 5.5, *SIDE(1418, 134)[::-1]), (0, 0, -s), (0, 1, 0), C); [w.box(-4.6 + i * 1.8, 0, 1.1, 5.2, 0, .6, 'hull2', .08) for i in range(6)]
        for i in range(5): C.append(cyl('nb', .7, 15, 'steel' if i % 2 else 'hull2', (s * (6.8 + i * .5), SIDE(0, 150 + i * 6)[1], zf(1462)), axis='z', n=10))
        for i in range(16): S.slab(*_cube(s * 6.4, S.R.uniform(-16, 12), zf(S.R.uniform(1440, 1492)), S.R.uniform(1, 4), S.R.uniform(1, 4), (s, 0, 0)), S.R.uniform(1, 5), S.R.choice(('hull', 'hull2', 'steel')), .05)
    # Engine: drum, four armour shells, nested rings, the lattice of prongs.
    ey = SIDE(0, 209)[1]; c = Vector((0, ey, 0)); D = [(1478, 14), (1482, 18.6), (1500, 20.2), (1530, 20.8), (1750, 20.8), (1785, 19.8), (1812, 18.3)]
    C.append(tor([(r_, zf(p)) for p, r_ in D] + [(17.5, zf(1812)), (13, zf(1478))], 'hull2', c, 64))
    C.append(lathe('ns', [(12, zf(1700)), (18.2, zf(1700)), (18.4, zf(1806)), (18.8, zf(1810)), (18.2, zf(1820)), (16.6, zf(1834)), (16.2, zf(1834)), (16.2, zf(1822)), (15.4, zf(1822)), (15.0, zf(1836)), (14.2, zf(1836)), (13.8, zf(1818)), (12.8, zf(1818)), (12.4, zf(1828)), (11.6, zf(1828)), (11.4, zf(1760)), (2, zf(1758))], 'dark', c, axis='z', n=64))
    for i in range(8): t = i * math.pi / 4 + .39; C.append(_arc(c, 16.2, 19.4, t - .3, t + .3, zf(1802), zf(1830), 'hull', 6, .15))
    for r_, p in ((16.6, 1834), (13.2, 1826)): C.append(tor([(r_, zf(p)), (r_ + .8, zf(p)), (r_ + .8, zf(p + 7)), (r_, zf(p + 7))], 'hull2', c, 48))
    C.append(cyl('gl', 11.3, .4, 'dark', c + Vector((0, 0, zf(1757))), axis='z', n=40)); [C.append(cyl('nz', 2.3, 6, 'steel', c + Vector((5.6 * math.cos(i * 1.0472), 5.6 * math.sin(i * 1.0472), zf(1768))), axis='z', n=20, r2=3.0, bev=.1)) for i in range(6)]
    for s in (-1, 1):
        for y, p, h in ((7.2, 1862, 1.7), (2.6, 1872, 1.0), (-2.6, 1872, 1.0), (-7.2, 1862, 1.7)): C.append(box('pn', (1.6, h, (p - 1750) / K), 'hull', (s * 4.6, ey + y, (zf(p) + zf(1750)) / 2), bev=.18, seg=1)); C.append(box('pn2', (.6, h * .5, (p - 1790) / K), 'steel', (s * 5.5, ey + y, (zf(p - 6) + zf(1784)) / 2), bev=0))
        C.append(box('pw', (.9, 14.5, 3), 'hull2', (s * 4.6, ey, zf(1808)), bev=.1, seg=1))
    C.append(box('pw', (9.6, 1.2, 3), 'hull2', (0, ey, zf(1800)), bev=.1, seg=1))
    for q in range(4):
        a0 = q * math.pi / 2; side = q % 2 == 0; wide = .60 if side else .62; zs = [(1503, .5), (1530, 1), (1740, 1), (1800, .78)] if side else [(1487, .62), (1512, 1), (1728, 1), (1738, .82), (1790, .7)]; Ro = 23.3 if side else 23.6; ro = lambda p: Ro - 2.0 * max(0, (1512 - p) / 26) - (2.6 * max(0, (p - 1735) / 65) if side else 0)
        rg = []
        for p, k in zs:
            W = wide * k; A = [a0 - W + 2 * W * i / 12 for i in range(13)]; rg.append([(math.cos(t) * ro(p), ey + math.sin(t) * ro(p), zf(p)) for t in A] + [(math.cos(t) * 20.4, ey + math.sin(t) * 20.4, zf(p)) for t in A[::-1]])
        C.append(bevel(loft('as', rg, 'hull', smooth=False), .3, 1))
        def arm_(u, v, inb=0):
            p = lerp(zs[0][0] + 2, zs[-1][0] - 2, u); k = next(lerp(a[1], b[1], (p - a[0]) / (b[0] - a[0])) for a, b in zip(zs, zs[1:]) if a[0] <= p <= b[0]); t = a0 + wide * k * .95 * (2 * v - 1); return (math.cos(t) * ro(p), ey + math.sin(t) * ro(p), zf(p))
        S.patch(arm_, 2.5, (.12, .4), .14, .08, out=(0, ey, zf(1650)), regular=(5, 4))
        if not side:
            for k in range(5): t = a0 + (k - 2) * .2; C.append(_arc(c, 21.2, 23.2, t - .08, t + .08, zf(1792), zf(1797), 'hull2', 3, 0))
            for s in (-1, 1): C.append(_arc(c, 21.4, 24.0, a0 + s * .56 - .1, a0 + s * .56 + .1, zf(1735), zf(1795), 'hull', 3, .15))
        t = a0 + math.pi / 4; [C.append(cyl('lp', .55, (1760 - 1500) / K, ('steel', 'hull', 'hull2')[k % 3], c + Vector((math.cos(t + (k - 2) * .045) * 21.2, math.sin(t + (k - 2) * .045) * 21.2, zf(1630))), axis='z', n=8)) for k in range(5)]; [C.append(_arc(c, 20, 22.2, t - .13, t + .13, zf(p), zf(p + 9), 'hull2', 3, .1)) for p in (1540, 1600, 1660, 1720)]
    # Names on both flanks, readable from each side.
    for s in (-1, 1):
        r_ = (0, 0, -s); o = (s * 13.1, SIDE(0, 306)[1], zf(478 if s > 0 else 645)); 
        for ch in text('SULACO', o, r_, (0, 1, 0), 5.0, 'dark', 4.6, 1.05, .12): C.append(ch)
        o2 = (s * 13.1, SIDE(0, 294)[1], zf(445 if s > 0 else 672)); [C.append(ch) for ch in text('USS', o2, r_, (0, 1, 0), 2.0, 'dark', 1.6, .42, .12)]
    lib_s = S.out(); half = []                                # plating typed only for +x: mirror what lies wholly on that side
    for o in lib_s:
        me = o.data; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); isl = [i for i in range(0, len(bm.verts), 8)]; bm.free()
        co = [v.co for v in me.vertices]; V, F = [], []
        for b in isl:
            q = co[b:b + 8]
            if min(p.x for p in q) > 7.5 and _single(q): a = len(V); V += [(-p.x, p.y, p.z) for p in q]; F += [tuple(a + i for i in f) for f in [(7, 6, 5, 4)] + [(4 + i, 4 + (i + 1) % 4, (i + 1) % 4, i) for i in range(4)]]
        if V: m2 = bpy.data.meshes.new('skm'); m2.from_pydata(V, [], F); m2.update(); q = bpy.data.objects.new('skm', m2); bpy.context.collection.objects.link(q); m2.materials.append(me.materials[0]); half.append(q)
    return [snap(finish(both(P) + C + lib_s + half, 'uss_sulaco', dist=9, rays=14))]

def _single(q):
    """Plates of the two flanks and of the arms; the shell and the engine are already plated all round."""
    x, y, z = sum((p for p in q), Vector()) / 8; return -110 < z < 111 and (y < 0 or x > 10.7 and z < 30 or y < 23 and z < 0) and not (z < -75 and x < 10)

def _cube(x, y, z, w, h, n=(0, 0, 1)):
    n = Vector(n); u = Vector((0, 1, 0)); r = u.cross(n); c = Vector((x, y, z)); return [c - r * w / 2 - u * h / 2, c + r * w / 2 - u * h / 2, c + r * w / 2 + u * h / 2, c - r * w / 2 + u * h / 2], n

def tor(prof, slot, c, n=48):
    """Closed ring: the outline [(radius, z)...] turned round z, open in the middle."""
    m = len(prof); V = [(c[0] + r * math.cos(i / n * math.tau), c[1] + r * math.sin(i / n * math.tau), z) for r, z in prof for i in range(n)]; o = mesh('to', V, [(k * n + i, k * n + (i + 1) % n, (k + 1) % m * n + (i + 1) % n, (k + 1) % m * n + i) for k in range(m) for i in range(n)], slot, True); return sharp(o)

def _arc(c, r0, r1, t0, t1, z0, z1, slot, n=6, bev=.1):
    rg = [[(c[0] + r * math.cos(t0 + (t1 - t0) * i / n), c[1] + r * math.sin(t0 + (t1 - t0) * i / n), z) for r, z in ((r0, z0), (r1, z0), (r1, z1), (r0, z1))] for i in range(n + 1)]
    o = loft('ac', rg, slot, smooth=False); return bevel(o, bev, 1) if bev else o

SHIP = lambda e, t, f=30, s=(1500, 620): (tuple(a / 10 for a in e), tuple(a / 10 for a in t), f, s)     # previews are drawn at a tenth of the size
TABLE = {'uss_sulaco': (sulaco, {
    'side': SHIP((1800, 0, 0), (0, 0, 0), 12.6), 'top34': SHIP((427, 330, 468), (-4.5, -14, 15.7), 22.7, (1500, 1037)),
    'front': SHIP((60, 20, 700), (0, 0, 60), 9, (760, 760)), 'rear': SHIP((250, 40, -520), (0, -8, -110), 17, (900, 753)), 'low': SHIP((260, -70, 330), (0, -5, 0), 52, (1300, 700)), 'top': SHIP((1, 1500, 0), (0, 0, 0), 15)}, .1)}
if __name__ == '__main__': run(TABLE)

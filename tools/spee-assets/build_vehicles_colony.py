"""Civil vehicles of the project's own range (original designs, no film or game vehicle is copied): family rover, side-cab hauler,
forklift, tunnel drill, excavator, survey rover. Also holds the shared kit for build_vehicles_uscm.py and build_vehicles_air.py.
Forward +Z, up +Y, left +X, metres. Every moving part is an object whose origin is its pivot."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from colony_parts import *
from build_apc import bar, bolts

V3 = Vector
def side(P, s, x, y, z): return Wall((s * x, y, z), (0, 0, -s), (0, 1, 0), P)
def front(P, x, y, z): return Wall((x, y, z), (1, 0, 0), (0, 1, 0), P)
def back(P, x, y, z): return Wall((x, y, z), (-1, 0, 0), (0, 1, 0), P)
def top(P, x, y, z): return Wall((x, y, z), (1, 0, 0), (0, 0, -1), P)
def shell(P, st, slot, bev=.035, seg=2):
    """Body lofted through eight-sided sections: (z, half width, y0, y1, lower chamfer, upper chamfer[, inset of the roof])."""
    R = []
    for z, w, a, b, c, d, *k in st:
        k = k[0] if k else d; R.append([(w - c, a, z), (w, a + c, z), (w, b - d, z), (w - k, b, z), (k - w, b, z), (-w, b - d, z), (-w, a + c, z), (c - w, a, z)])
    o = loft('sh', R, slot, smooth=False); bevel(o, bev, seg); P.append(o); return o
def ring_(name, prof, slot, pos=(0, 0, 0), n=48, axis='y'):
    """Closed profile [(radius, height)] turned into a tyre or a duct."""
    m = len(prof); V = []
    for r, h in prof:
        for i in range(n): a = i / n * math.tau; c, s = r * math.cos(a), r * math.sin(a); V.append({'y': (c, h, s), 'x': (h, c, s), 'z': (c, s, h)}[axis])
    o = mesh(name, V, [(k * n + i, k * n + (i + 1) % n, (k + 1) % m * n + (i + 1) % n, (k + 1) % m * n + i) for k in range(m) for i in range(n)], slot, True); sharp(o); return place(o, pos)
def blocks(items, slot):
    """Many tapered blocks in one mesh. item: (matrix, (w, h, l), taper of the +y face)."""
    V, F = [], []
    for M, (w, h, l), t in items:
        a = len(V); V += [M @ V3((x * w / 2 * q, y, z * l / 2 * q)) for y, q in ((0, 1), (h * .7, 1), (h, t)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        F += [(a, a + 1, a + 2, a + 3), (a + 11, a + 10, a + 9, a + 8)] + [(a + k * 4 + i, a + k * 4 + (i + 1) % 4, a + k * 4 + 4 + (i + 1) % 4, a + k * 4 + 4 + i) for k in (0, 1) for i in range(4)]
    return mesh('bl', V, F, slot)
def turn(x, a, r): return Matrix.Translation((x, r * math.cos(a), r * math.sin(a))) @ Matrix.Rotation(a, 4, 'X')
def tyre(r, w, slot='white', lugs=24, holes=6):
    """Off-road wheel round the origin, dish towards +X."""
    P = [ring_('ty', [(.6 * r, -.44 * w), (.68 * r, -.5 * w), (.86 * r, -.5 * w), (.94 * r, -.42 * w), (.95 * r, 0), (.94 * r, .42 * w), (.86 * r, .5 * w), (.68 * r, .5 * w), (.6 * r, .44 * w)], 'rubber', axis='x', n=56)]
    it = []
    for i in range(lugs):
        a = i / lugs * math.tau
        for s in (-1, 1): it.append((turn(s * w * .24, a + (s > 0) * math.pi / lugs, .93 * r) @ Matrix.Rotation(s * .42, 4, 'Y'), (w * .46, r * .075, r * .1), .82)); it.append((turn(s * w * .47, a + (s > 0) * math.pi / lugs, .84 * r), (w * .07, r * .1, r * .09), .8))
    P.append(blocks(it, 'rubber'))
    P.append(lathe('rm', [(.61 * r, -.42 * w), (.61 * r, .46 * w), (.56 * r, .49 * w), (.53 * r, .44 * w), (.47 * r, .2 * w), (.3 * r, .16 * w), (.25 * r, .3 * w)], slot, axis='x', n=48))
    P.append(lathe('hb', [(.24 * r, .1 * w), (.24 * r, .36 * w), (.2 * r, .42 * w), (.12 * r, .43 * w), (.1 * r, .48 * w)], 'steel', axis='x', n=6))
    for i in range(holes): a = (i + .5) / holes * math.tau; P.append(cyl('ho', .065 * r, .03, 'dark', (.19 * w, .385 * r * math.cos(a), .385 * r * math.sin(a)), axis='x', n=14)); P.append(bar('sp', (.24 * w, .27 * r * math.cos(a + math.pi / holes), .27 * r * math.sin(a + math.pi / holes)), (.4 * w, .53 * r * math.cos(a + math.pi / holes), .53 * r * math.sin(a + math.pi / holes)), .1 * r, .05 * r, slot, .006, (1, 0, 0)))
    P.append(bolts('bo', [(.445 * w, .56 * r * math.cos(i / 18 * math.tau), .56 * r * math.sin(i / 18 * math.tau)) for i in range(18)], (1, 0, 0), .016 * r + .004, 'steel', .02))
    P.append(cyl('ax', .16 * r, .3 * w, 'dark', (-.5 * w, 0, 0), axis='x', n=16)); return P
def road(r, w, slot='hull2'):
    P = [ring_('ro', [(.76 * r, -.5 * w), (.97 * r, -.5 * w), (r, -.4 * w), (r, .4 * w), (.97 * r, .5 * w), (.76 * r, .5 * w)], 'rubber', axis='x', n=40), lathe('rd', [(.78 * r, -.45 * w), (.78 * r, .46 * w), (.7 * r, .46 * w), (.6 * r, .25 * w), (.32 * r, .2 * w), (.28 * r, .5 * w), (.18 * r, .55 * w)], slot, axis='x', n=40)]
    for i in range(5): a = i / 5 * math.tau; P.append(cyl('ho', .09 * r, .03, 'dark', (.23 * w, .47 * r * math.cos(a), .47 * r * math.sin(a)), axis='x', n=12))
    P.append(bolts('bo', [(.52 * w, .22 * r * math.cos(i / 8 * math.tau), .22 * r * math.sin(i / 8 * math.tau)) for i in range(8)], (1, 0, 0), .035 * r, 'steel', .015)); return P
def wheels(places, parts, first=0, name='wheel'):
    """places: [(x, y, z)]; the same mesh is reused, turned round for the right-hand side."""
    a = finish(parts, name, dist=.35, rays=24); l = a.data; r = l.copy(); r.transform(Matrix.Rotation(math.pi, 4, 'Y')); out = []
    for i, p in enumerate(places): o = bpy.data.objects.new(f'{name}_{i + first}', l if p[0] > 0 else r); bpy.context.collection.objects.link(o); o.matrix_world = Matrix.Translation(p); out.append(o)
    bpy.data.objects.remove(a); bpy.context.view_layer.update(); return out
def hull2d(p):
    p = sorted(set((round(a, 5), round(b, 5)) for a, b in p)); H = []
    for q in (p, p[::-1]):
        L = []
        for c in q:
            while len(L) > 1 and (L[-1][0] - L[-2][0]) * (c[1] - L[-2][1]) - (L[-1][1] - L[-2][1]) * (c[0] - L[-2][0]) <= 0: L.pop()
            L.append(c)
        H += L[:-1]
    return H
def track(name, x, w, rollers, pitch=.17, slot='gun'):
    """Tracks stretched round rollers (z, y, r); pivot in the middle."""
    o = hull2d([(z + (r + .02) * math.cos(i / 32 * math.tau), y + (r + .02) * math.sin(i / 32 * math.tau)) for z, y, r in rollers for i in range(32)]); n = len(o); seg = [(V3(o[i]), V3(o[(i + 1) % n])) for i in range(n)]; L = sum((b - a).length for a, b in seg); k = round(L / pitch); it, pads, horn = [], [], []; d, j = 0, 0
    for i in range(k):
        t = i * L / k
        while t > d + (seg[j][1] - seg[j][0]).length and j < n - 1: d += (seg[j][1] - seg[j][0]).length; j += 1
        a, b = seg[j]; e = (b - a).normalized(); p = a + e * (t - d); T = V3((0, e.y, e.x)); N = V3((0, -e.x, e.y)); M = Matrix.Translation((x, p.y, p.x)) @ Matrix((T.cross(N) * -1, N, T)).transposed().to_4x4()
        M = Matrix.Translation((x, p.y, p.x)) @ Matrix((N.cross(T), N, T)).transposed().to_4x4(); it.append((M, (w, .045, pitch * .86), .97)); pads += [(M @ Matrix.Translation((s * w * .25, .035, 0)), (w * .4, .035, pitch * .5), .85) for s in (-1, 1)]; horn += [(M @ Matrix.Translation((s * w * .5, .01, 0)), (.04, .05, pitch * .5), .8) for s in (-1, 1)]
    cz, cy = (min(q[0] for q in o) + max(q[0] for q in o)) / 2, (min(q[1] for q in o) + max(q[1] for q in o)) / 2
    return finish([blocks(it, slot), blocks(pads, 'rubber'), blocks(horn, 'steel')], name, (x, cy, cz), dist=.25, rays=20)
def seat(name, x, y, z, slot='pad', w=.5, yaw=0):
    """Pivot: seat reference point (hips), for a sitting figure."""
    P = [box('se', (w, .13, .5), slot, (0, -.06, .06), (-.08, 0, 0), .045, 3), box('se', (w * .92, .66, .12), slot, (0, .33, -.23), (-.16, 0, 0), .05, 3), box('se', (w * .52, .2, .1), slot, (0, .76, -.31), (-.12, 0, 0), .04, 3), box('sf', (w * .8, .06, .42), 'dark', (0, -.16, .04), bev=.015), box('sf', (.12, .24, .3), 'dark', (0, -.28, .02), bev=.02)]
    for s in (-1, 1): P += [box('bo', (.09, .1, .46), slot, (s * w * .47, 0, .06), (-.08, 0, 0), .035, 2), box('bo', (.08, .5, .1), slot, (s * w * .44, .32, -.17), (-.16, 0, 0), .035, 2), box('be', (.045, .56, .01), 'web', (s * .12, .36, -.155), (-.16, 0, 0), .003, 1), box('ar', (.06, .05, .34), 'dark', (s * w * .6, .2, .02), bev=.02)]
    P.append(box('bk', (.07, .06, .02), 'steel', (0, .06, -.05), bev=.006)); o = finish(P, name, dist=.35, rays=24); o.matrix_world = Matrix.Translation((x, y, z)) ; return o
def steering(x, y, z, r=.19, tilt=.55):
    P = [tube('sw', [(r * math.cos(i / 24 * math.tau), r * math.sin(i / 24 * math.tau), 0) for i in range(25)], .017, 'rubber', 8, 0), cyl('sh', .05, .04, 'dark', axis='z', n=20, bev=.008)]
    P += [bar('ss', (0, 0, 0), (r * math.cos(a), r * math.sin(a), 0), .035, .012, 'steel', .003, (0, 0, 1)) for a in (.35, math.pi - .35, -math.pi / 2)]
    o = finish(P, 'steering', dist=.2, rays=16); o.data.transform(Matrix.Rotation(tilt, 4, 'X')); o.matrix_world = Matrix.Translation((x, y, z)); return o
def frame(P, q, w, slot, d=None): [P.append(bar('fr', q[i], q[(i + 1) % len(q)], w, d or w, slot, .012)) for i in range(len(q))]
def shrink(q, d):
    c = sum((V3(p) for p in q), V3()) / len(q); return [V3(p) + (c - V3(p)).normalized() * d for p in q]
def pane(P, q, slot='glass', t=.014, d=.02): P.append(plate('pn', shrink(q, d), t, slot, 0 if slot == 'glass' else .006))
def cab(P, G, B, M, T, slot, trim='dark', door=1, seats=(.42, -.42), wheel=.42, sz=None, w=.075, rear=True, sides=(1, -1)):
    """Glazed cab you can look into. Levels B(ottom), M (belt), T(op): (front half width, front z, rear half width, rear z, y[, x offset]). Returns doors, seats, steering."""
    ox = B[5] if len(B) > 5 else 0; c = lambda L, s, e: V3((ox + s * L[2 * e], L[4], L[2 * e + 1])); out = []; A = lambda L, e: (c(L, 1, e), c(L, -1, e))
    for e in (0, 1):
        if e and not rear: continue
        (a, b), (m, n), (t, u) = A(B, e), A(M, e), A(T, e); pane(P, [a, b, n, m], slot, .06, 0)
        if e: pane(P, [m, n, u, t], slot, .05, 0); g = [m.lerp(u, .28), n.lerp(t, .28), u.lerp(m, .2), t.lerp(n, .2)]; frame(P, g, .05, trim, .08)
        else: pane(G, [m, n, u, t]); frame(P, [m, n, u, t], w, slot)
    f = [c(B, 1, 0), c(B, 1, 1), c(B, -1, 1), c(B, -1, 0)]; pane(P, f, 'dark', .08, 0); r = [c(T, 1, 0), c(T, 1, 1), c(T, -1, 1), c(T, -1, 0)]; P.append(plate('rf', [q + V3((0, .04, 0)) for q in shrink(r, -.07)], .09, slot, .03)); pane(P, [q - V3((0, .03, 0)) for q in r], 'interior', .03, .05)
    for s in (1, -1):
        for e in (0, 1): P.append(bar('pl', c(B, s, e), c(M, s, e), w, w, slot, .015)); P.append(bar('pl', c(M, s, e), c(T, s, e), w, w, slot, .015))
        P.append(bar('pl', c(T, s, 0), c(T, s, 1), w, w, slot, .015)); lo = [c(B, s, 0), c(B, s, 1), c(M, s, 1), c(M, s, 0)]; up = [c(M, s, 0), c(M, s, 1), c(T, s, 1), c(T, s, 0)]
        if door and s in sides:
            D = []; q = shrink(lo, .06); D.append(plate('dr', q, .06, slot, .012)); D.append(plate('dr', shrink([p + V3((s * .03, 0, 0)) for p in q], .12), .03, slot, .01)); D.append(plate('di', [p - V3((s * .04, 0, 0)) for p in shrink(q, .08)], .02, 'interior', .006)); g = shrink(up, .075); frame(D, g, .05, trim); pane(D, g); a, b, m, n = q
            h = a.lerp(b, .82).lerp(n.lerp(m, .82), .82) + V3((s * .06, 0, 0)); D.append(box('hd', (.04, .035, .17), 'steel', h, bev=.012)); D.append(box('hd', (.03, .09, .2), 'dark', h - V3((s * .02, 0, 0)), bev=.01)); [D.append(cyl('hg', .022, .12, 'steel', a.lerp(n, k) + V3((s * .03, 0, 0)), n=12)) for k in (.2, .8)]
            out.append(finish(D, 'door_l' if s > 0 else 'door_r', c(B, s, 0), dist=.3, rays=24))
        else: pane(P, lo, slot, .06, 0); pane(G, up); P.append(bar('pl', c(M, s, 0), c(M, s, 1), w, w, slot, .015))
    y, z = M[4], M[1]; zs = sz if sz is not None else z - .95; hw = min(B[0], M[0]) - .1
    P.append(prism('da', [(z - .06, y - .42), (z - .06, y - .01), (z - .2, y + .03), (z - .42, y - .07), (z - .46, y - .2), (z - .3, y - .42)], 2 * hw, 'interior', 'x', (ox, 0, 0), bev=.02)); W = Wall((ox, y - .13, z - .445), (-1, 0, 0), (0, 1, .25), P)
    for i, u in enumerate((-hw * .62, 0, hw * .62)): W.box(u, .0, min(.34, hw * .5), .13, -.01, .02, 'dark', .01); W.box(u, .005, min(.28, hw * .4), .09, .02, .024, 'screen', 0); [W.box(u - .12 + k * .06, -.085, .03, .018, 0, .02, ('yellow', 'white', 'red', 'steel', 'white')[k], .004) for k in range(5)]
    for i, x in enumerate(seats): out.append(seat(f'seat_{i}', ox + x, B[4] + .5, zs))
    P.append(bar('co', (ox + wheel, y - .22, z - .36), (ox + wheel, y - .06, z - .57), .05, .05, 'dark', .01)); out.append(steering(ox + wheel, y - .04, z - .6)); P += [box('pd', (.08, .1, .02), 'steel', (ox + wheel + d, B[4] + .12, z - .28), (-.6, 0, 0), .006) for d in (-.12, .02)]; P.append(box('cn', (.18, .3, .5), 'interior', (ox + (0 if len(seats) > 1 else -hw + .12), B[4] + .2, zs + .3), bev=.03)); P.append(tube('gv', [(ox + (0 if len(seats) > 1 else -hw + .12), B[4] + .3, zs + .38), (ox + (0 if len(seats) > 1 else -hw + .12), B[4] + .52, zs + .33)], .014, 'steel', 8, 0)); P.append(lathe('gk', [(.01, 0), (.03, .02), (.03, .04), (.01, .06)], 'dark', (ox + (0 if len(seats) > 1 else -hw + .12), B[4] + .5, zs + .33), n=12)); return out
def lamp(P, x, y, z, r=.1, d=1, slot='lamp', cover='dark'):
    P += [lathe('la', [(r * .7, -.12 * d), (r * 1.18, -.03 * d), (r * 1.18, .03 * d), (r * 1.02, .035 * d), (r * .98, .005 * d)], cover, (x, y, z), axis='z', n=24), lathe('lb', [(r * .97, .002 * d), (r * .9, .022 * d), (r * .5, .035 * d)], slot, (x, y, z), axis='z', n=24)]
def rail(P, *p, r=.022, slot='steel'): P.append(tube('ra', p, r, slot, 8, 0))
def ladder(P, W, u, v, w, h, k): [W.pipe([(u + s * w / 2, v, 0), (u + s * w / 2, v, .1), (u + s * w / 2, v + h, .1), (u + s * w / 2, v + h, 0)], .018) for s in (-1, 1)]; [W.pipe([(u - w / 2, v + (i + .5) * h / k, .1), (u + w / 2, v + (i + .5) * h / k, .1)], .015) for i in range(k)]
def hatch(W, u, v, w, h, slot, n=0, hinge=True):
    W.poly(oct_(u, v - h / 2, w, h, min(w, h) * .14), n - .01, n + .035, slot, .01, .012); W.box(u + w * .34, v, .05, .16, n + .035, n + .06, 'steel', .01)
    e = [(u + a * w * .42, v + b * h * .42) for a in (-1, 1) for b in (-1, 1)]; W.add(bolts('bo', [W.at(*q, n + .034) for q in e], W.n, .013, 'steel', .012))
    if hinge: [W.box(u - w * .5, v + k * h * .28, .05, .1, n, n + .045, 'dark', .01) for k in (-1, 1)]
def chevrons(W, u, v, w, h, n, k=6, a='yellow', b='dark'):
    W.box(u, v, w, h, n, n + .012, b, 0); q = w / k
    for i in range(k): x = u - w / 2 + i * q; W.poly([(x, v - h / 2), (x + q * .5, v - h / 2), (x + q, v + h / 2), (x + q * .5, v + h / 2)], n + .012, n + .016, a, 0)
def ram(P, a, b, r=.06, k=.55):
    a, b = V3(a), V3(b); m = a.lerp(b, k); P += [tube('rm', [a, m], r, 'hull2', 14, 0), tube('rm', [m, b], r * .55, 'steel', 12, 0), tube('rm', [a.lerp(b, k - .03), a.lerp(b, k + .015)], r * 1.2, 'dark', 14, 0)]; [P.append(cyl('rp', r * 1.05, r * 2.6, 'steel', p, axis='x', n=16, bev=.006)) for p in (a, b)]
def close(P, G=(), name='body', **k): return [finish(P, name, floor=0, dist=.7, rays=28, **k)] + ([finish(G, 'glass', dist=.2, rays=6, strength=.3)] if G else [])

def rover():
    """Tern: two round-shouldered pods on four big wheels, joined by a bellows; orange hoop frames outside the skin."""
    P, G = [], []; R = .62
    shell(P, [(-2.55, .78, 1.0, 2.0, .2, .3), (-2.35, 1.02, .82, 2.32, .2, .42), (-1.2, 1.1, .78, 2.46, .2, .46), (-.32, 1.08, .8, 2.4, .2, .44), (-.18, .92, .92, 2.22, .2, .4)], 'white', .05, 3); shell(P, [(-2.2, .72, .56, .84, .08, .02), (2.1, .72, .56, .84, .08, .02)], 'dark')
    for i in range(6): P.append(loft('bw', [[(x * k, 1.55 + y * k, z) for x, y in ((.7, -.62), (.86, -.45), (.86, .4), (.62, .64), (-.62, .64), (-.86, .4), (-.86, -.45), (-.7, -.62))] for z, k in ((-.2 + i * .06, .94), (-.17 + i * .06, 1), (-.14 + i * .06, .94))], 'rubber', smooth=False))
    D = cab(P, G, (.86, 2.02, 1.0, .2, .8), (.96, 2.28, 1.08, .2, 1.42), (.74, 1.62, .86, .24, 2.34), 'white', 'orange', sz=.95, seats=(.42, -.42), wheel=.42)
    shell(P, [(1.98, .86, .74, 1.1, .1, .1), (2.42, .8, .78, 1.2, .1, .14), (2.5, .6, .84, 1.12, .08, .1)], 'orange', .04, 3); W = front(P, 0, .98, 2.5); W.slats(0, 0, .62, .2, 5, 'dark', 0, .04); W.box(0, -.2, 1.5, .1, -.14, .06, 'dark', .03)
    for s in (-1, 1):
        lamp(P, s * .62, 1.0, 2.5, .1); lamp(P, s * .42, 2.52, 1.5, .075); P.append(cyl('ls', .02, .12, 'dark', (s * .42, 2.44, 1.46), n=10)); lamp(P, s * .56, 1.28, -2.52, .055, -1, 'red')
        for z in (-2.28, -1.25, -.36): rail(P, (s * .8, .74, z), (s * 1.14, .98, z), (s * 1.17, 1.95, z), (s * .72, 2.52, z), (0, 2.55, z), r=.036, slot='orange')
        rail(P, (s * .72, 2.52, -2.28), (s * .72, 2.52, -.36), r=.025, slot='orange'); W = side(P, s, 1.1, 1.62, -.8); W.poly(oct_(0, -.28, .62, .56, .16), -.03, .02, 'glass', 0); W.ring(oct_(0, -.33, .72, .66, .19), .06, -.02, .05, 'orange', .02); W.poly(oct_(s * .0, -.66, .7, .2, .05), 0, .02, 'orange', .008)
        W = side(P, s, 1.09, 1.3, -1.78); hatch(W, 0, -.05, .66, .5, 'white'); W.box(0, .4, .5, .035, 0, .03, 'dark', .008)
        for z in (-1.42, 1.32):                                    # swing arms and mudguards
            P.append(bar('ar', (s * .55, .72, z - s * 0 + (.5 if z < 0 else -.5)), (s * .95, R, z), .16, .14, 'dark', .03)); P.append(tube('sp', [(s * .8, .72, z), (s * .78, 1.18, z + (.1 if z < 0 else -.1))], .07, 'yellow', 12, 0)); n = 9; f = [(z + .8 * math.cos(a), R + .8 * math.sin(a)) for a in [math.pi * (.12 + .76 * i / n) for i in range(n + 1)]]; g = [(z + .74 * math.cos(a), R + .74 * math.sin(a)) for a in [math.pi * (.88 - .76 * i / n) for i in range(n + 1)]]; P.append(mesh('mg', [V3((x, y, q)) for x in (s * .98, s * 1.5) for q, y in f + g], [tuple(range(2 * n + 2)), tuple(range(4 * n + 3, 2 * n + 1, -1))] + [(i, (i + 1) % (2 * n + 2), (i + 1) % (2 * n + 2) + 2 * n + 2, i + 2 * n + 2) for i in range(2 * n + 2)], 'orange')); bevel(P[-1], .012, 2)
        rail(P, (s * 1.0, 1.55, 2.02), (s * 1.3, 1.62, 2.0), r=.014); P.append(box('mi', (.2, .3, .05), 'dark', (s * 1.36, 1.68, 2.0), (0, s * -.2, 0), .02)); P.append(box('mi', (.16, .26, .01), 'steel', (s * 1.355, 1.68, 1.97), (0, s * -.2, 0), 0))
    # Roof rack with the family's load.
    for z in (-2.0, -1.5, -.95, -.5): P.append(box('rk', (1.4, .03, .05), 'steel', (0, 2.57, z), bev=.008))
    P += [box('lg', (.6, .32, .8), 'yellow', (.34, 2.76, -.95), bev=.05, seg=3), box('lg', (.62, .04, .82), 'dark', (.34, 2.76, -.95), bev=.01), cyl('lg', .15, 1.1, 'cloth', (-.42, 2.75, -1.1), axis='z', n=20, bev=.05), cyl('lg', .13, 1.0, 'web', (-.12, 2.72, -1.15), axis='z', n=20, bev=.05), box('lg', (.9, .22, .4), 'hull2', (0, 2.7, -1.85), bev=.04)]; [P.append(ring_('st', [(.157, z), (.165, z), (.165, z + .03), (.157, z + .03)], 'dark', (-.42, 2.75, 0), axis='z', n=20)) for z in (-1.4, -.85)]
    W = back(P, 0, 1.55, -2.54); hatch(W, 0, -.05, .86, .8, 'white', .02); W.poly(oct_(0, .02, .5, .24, .06), .05, .07, 'glass', 0); chevrons(W, 0, -.62, 1.3, .1, .0, 9); P.append(ring_('sp', [(.2, -.09), (.36, -.09), (.4, 0), (.36, .09), (.2, .09)], 'rubber', (0, 1.32, -2.72), axis='z')); P.append(cyl('sp', .2, .1, 'steel', (0, 1.32, -2.7), axis='z', n=6)); rail(P, (-.62, 2.42, -2.1), (-.62, 3.5, -2.2), r=.008); W = side(P, 1, 1.09, 1.0, -.8); W.P += text('27', W.at(-.2, .02, .03), W.r, W.u, .2, 'white')
    return close(P, G) + D + wheels([(s * 1.24, R, z) for z in (1.32, -1.42) for s in (1, -1)], tyre(R, .46, 'orange'))

def hauler():
    """Burro: low spine frame, a one-man cab hung on the left of the engine, tipping bed behind; six wheels."""
    P, G = [], []; R = .72
    for s in (-1, 1): P.append(prism('fr', [(-4.0, .82), (3.6, .82), (3.7, 1.0), (3.5, 1.14), (-4.0, 1.14)], .14, 'dark', 'x', (s * .5, 0, 0), bev=.015)); [P.append(box('gu', (.05, .22, .1), 'hull2', (s * .59, .98, -3.6 + i * .55), bev=.01)) for i in range(13)]
    for z in (-3.9, -2.4, -1.0, .6, 2.0, 3.4): P.append(box('cr', (1.1, .16, .16), 'dark', (0, .98, z), bev=.02))
    shell(P, [(1.1, .72, 1.1, 2.1, .05, .2), (2.9, .72, 1.1, 2.05, .05, .24), (3.75, .66, 1.05, 1.75, .1, .22)], 'yellow', .04, 3); P[-1].matrix_world = Matrix.Translation((-.52, 0, 0)); W = front(P, -.52, 1.38, 3.75); W.slats(0, 0, .95, .44, 7, 'dark', 0, .05); W.ring(oct_(0, -.28, 1.1, .56, .08), .06, -.01, .06, 'hull2', .02)
    W = side(P, -1, 1.24, 1.6, 2.1); hatch(W, -.4, 0, .8, .7, 'yellow'); hatch(W, .5, 0, .8, .7, 'yellow'); W = top(P, -.52, 2.1, 1.9); W.slats(0, 0, .8, .9, 8, 'dark', 0, .04)
    D = cab(P, G, (.55, 3.5, .55, 1.7, 1.52, .82), (.56, 3.6, .56, 1.7, 2.2, .82), (.5, 3.25, .52, 1.74, 3.2, .82), 'yellow', 'dark', seats=(0,), wheel=0, sz=2.42, sides=(1,))
    P.append(box('bm', (2.5, .3, .22), 'dark', (0, .86, 3.86), bev=.05)); chevrons(front(P, 0, .86, 3.97), 0, 0, 2.3, .2, 0, 12); [(lamp(P, x, 1.14, 3.92, .1), P.append(box('lk', (.1, .16, .1), 'dark', (x, 1.04, 3.86), bev=.01))) for x in (-1.02, .62, 1.02)]; P.append(box('ft', (1.14, .1, 1.9), 'dark', (.82, 1.46, 2.6), bev=.02)); [P.append(box('fm', (.16, .4, .16), 'dark', (.45, 1.26, z), bev=.02)) for z in (1.85, 3.3)]; P += [box('mg', (.52, .05, .9), 'dark', (1.16, 1.5, 2.6), bev=.02), box('mi', (.06, .4, .24), 'dark', (1.5, 2.6, 3.5), bev=.02)]; rail(P, (1.34, 2.3, 3.5), (1.48, 2.42, 3.5), (1.48, 2.8, 3.5), (1.32, 2.95, 3.3), r=.014); W = side(P, 1, 1.38, 0, 1.52); W.box(0, 1.2, .46, .05, -.4, .02, 'steel', .01); W.box(0, .85, .46, .05, -.3, .02, 'steel', .01); W.box(0, .5, .46, .05, -.3, .02, 'steel', .01); [W.box(s * .21, .95, .04, 1.0, -.3, -.24, 'dark', .01) for s in (-1, 1)]
    P += [cyl('ex', .09, 1.5, 'steel', (-1.0, 2.35, 1.25), n=20), cyl('ex', .12, .8, 'hull2', (-1.0, 2.3, 1.25), n=20, bev=.02), cyl('ta', .3, 1.3, 'steel', (.95, .95, .42), axis='z', n=28, bev=.05), box('bt', (.5, .5, 1.1), 'hull2', (-.95, .98, .55), bev=.05)]; [P.append(ring_('ts', [(.3, -.03), (.315, -.03), (.315, .03), (.3, .03)], 'dark', (.95, .95, z), axis='z')) for z in (.05, .8)]; hatch(side(P, -1, 1.2, .98, .55), 0, 0, .8, .36, 'hull2')
    for z in (-1.6, -3.1): P.append(cyl('ax', .13, 2.0, 'dark', (0, R, z), axis='x', n=16)); P.append(lathe('df', [(.08, -.25), (.26, -.14), (.3, 0), (.26, .14), (.08, .25)], 'hull2', (0, R, z), axis='z', n=24)); [P.append(box('sg', (.12, .08, 1.0), 'steel', (s * .72, .92, z), bev=.02)) for s in (-1, 1)]
    P.append(cyl('ax', .12, 2.0, 'dark', (0, R, 2.6), axis='x', n=16)); ram(P, (0, .95, .75), (0, 1.32, -.9), .1); P.append(bar('sh', (0, R, -1.6), (0, .85, 1.2), .1, .1, 'steel'))
    # Tipping bed: ribbed tub, hinged at its rear lower edge.
    Q = []; y0, y1, zf, zr, w = 1.36, 2.35, .85, -4.15, 1.3; Q.append(box('fl', (2 * w, .1, zf - zr), 'hull2', (0, y0, (zf + zr) / 2), bev=.02)); [Q.append(box('rb', (2 * w - .1, .1, .12), 'dark', (0, y0 - .08, zr + .3 + i * .72), bev=.02)) for i in range(7)]
    for s in (-1, 1):
        Q.append(box('sd', (.08, y1 - y0, zf - zr), 'yellow', (s * w, (y0 + y1) / 2, (zf + zr) / 2), bev=.015)); Q.append(box('tr', (.18, .12, zf - zr + .1), 'yellow', (s * w, y1, (zf + zr) / 2), bev=.03)); W = side(Q, s, w + .04, y0, 0)
        for i in range(8): u = -s * (zr + .2 + i * .66); W.poly([(u - .06, 0), (u + .06, 0), (u + .06, y1 - y0 - .08), (u - .06, y1 - y0 - .08)], 0, .09, 'yellow', .012)
        chevrons(W, s * 1.65, .1, 4.2, .12, .092, 18)
    Q.append(box('hd', (2 * w, 1.35, .1), 'yellow', (0, y0 + .68, zf), bev=.02)); Q.append(box('hd', (2 * w, .08, .7), 'yellow', (0, y0 + 1.38, zf + .32), (.12, 0, 0), .02)); [Q.append(box('hr', (.1, 1.2, .1), 'yellow', (x, y0 + .65, zf + .08), bev=.02)) for x in (-1, -.35, .35, 1)]
    bed = finish(Q, 'bed', (0, y0 - .05, zr), dist=.7, rays=28); T = [box('tg', (2 * w - .1, .86, .09), 'yellow', (0, y0 + .48, zr), bev=.02)] + [box('tr', (.1, .8, .08), 'hull2', (x, y0 + .48, zr - .07), bev=.02) for x in (-1.0, -.35, .35, 1.0)] + [cyl('hg', .05, .2, 'steel', (x, y1 - .06, zr), axis='x', n=14) for x in (-1.1, 1.1)]; T += text('H-4', (.32, y0 + .36, zr - .06), (-1, 0, 0), (0, 1, 0), .3, 'dark')
    gate = finish(T, 'tailgate', (0, y1 - .06, zr), dist=.3, rays=24); L = []
    for x, z in ((-.7, -.1), (.1, -.1), (-.7, -.95), (.75, -.6)): L += [lathe('br', [(.28, 0), (.3, .02), (.29, .06), (.29, .3), (.305, .32), (.29, .34), (.29, .62), (.305, .64), (.29, .66), (.3, .9), (.28, .92)], 'orange', (x, y0 + .05, z), n=28), cyl('bc', .26, .02, 'dark', (x, y0 + .96, z), n=24)]
    L += [box('cr', (1.5, .9, 1.4), 'clad', (.2, y0 + .52, -2.5), bev=.03), box('cr', (1.54, .08, 1.44), 'steel', (.2, y0 + .92, -2.5), bev=.02), box('cr', (1.54, .08, 1.44), 'steel', (.2, y0 + .15, -2.5), bev=.02)]; cargo = finish(L, 'cargo', (0, y0 + .05, -1.6), dist=.5, rays=24)
    for s in (-1, 1): lamp(P, s * .42, .98, -4.02, .06, -1, 'red')
    return close(P, G) + [bed, gate, cargo] + D + wheels([(s * 1.16, R, z) for z in (2.6, -1.6, -3.1) for s in (1, -1)], tyre(R, .5, 'white', 28))

def forklift():
    """Dray: egg-shaped counterweight, open cage, twin-rail mast; the back wheels steer."""
    P, G = [], []; shell(P, [(-1.35, .38, .42, .95, .12, .2), (-1.2, .56, .3, 1.12, .12, .24), (-.55, .62, .24, 1.12, .08, .16), (.15, .62, .24, .72, .08, .1), (.8, .6, .24, .7, .08, .1)], 'orange', .05, 4)
    W = back(P, 0, .72, -1.3); W.slats(0, 0, .55, .3, 6, 'dark', -.02, .06); chevrons(back(P, 0, .4, -1.24), 0, 0, .8, .1, .0, 7)
    for s in (-1, 1):
        rail(P, (s * .54, .72, .62), (s * .5, 1.5, .5), (s * .46, 2.12, .28), (s * .46, 2.16, -.75), (s * .52, 1.1, -1.0), r=.034, slot='dark'); W = side(P, s, .62, .48, -.1); hatch(W, 0, -.02, .5, .24, 'orange'); W.box(s * -.62, -.16, .4, .04, -.02, .16, 'steel', .01); lamp(P, s * .46, 2.06, .4, .065); lamp(P, s * .4, .98, -1.27, .045, -1, 'red'); rail(P, (s * .5, .72, .3), (s * .56, 1.2, .1), (s * .56, 1.2, -.2), r=.016)
    for i in range(9): P.append(box('rf', (.94, .025, .05), 'dark', (0, 2.16, -.7 + i * .12), bev=.006))
    P += [cyl('gb', .17, .85, 'steel', (0, 1.32, -.95), axis='x', n=28, bev=.07), box('gc', (.06, .4, .4), 'dark', (.22, 1.3, -.95), bev=.01), box('gc', (.06, .4, .4), 'dark', (-.22, 1.3, -.95), bev=.01), cyl('bc', .07, .12, 'yellow', (0, 2.26, -.65), n=20, bev=.02), box('ds', (.9, .34, .2), 'hull2', (0, .86, .62), (-.25, 0, 0), .05), box('ds', (.26, .16, .02), 'screen', (-.22, 1.0, .5), (.35, 0, 0), 0), bar('co', (0, .85, .55), (0, 1.14, .3), .06, .06, 'dark')]; [P.append(tube('lv', [(-.3 - i * .06, .98, .52), (-.3 - i * .06, 1.16, .44)], .012, 'steel', 8, 0)) for i in range(3)]
    M = []                                                         # mast: outer rails tilt about the axle
    for s in (-1, 1): M += [box('mr', (.09, 2.1, .16), 'dark', (s * .38, 1.24, 1.0), bev=.012), box('mi', (.06, 2.02, .1), 'steel', (s * .3, 1.24, 1.0), bev=.01), tube('ch', [(s * .12, .4, 1.03), (s * .12, 2.18, 1.03)], .016, 'gun', 8, 0)]; ram(M, (s * .22, .3, .93), (s * .22, 2.15, .93), .045)
    M += [box('mc', (.85, .1, .12), 'dark', (0, y, .96), bev=.015) for y in (.28, 1.25, 2.26)]; mast = finish(M, 'mast', (0, .34, .95), dist=.3, rays=24); K = [box('cb', (.92, .09, .06), 'orange', (0, y, 1.13), bev=.012) for y in (.18, .52)] + [box('cp', (.05, .5, .06), 'orange', (x, .35, 1.12), bev=.01) for x in (-.42, 0, .42)]
    for s in (-1, 1): K += [prism('fk', [(1.16, .6), (1.21, .6), (1.215, .12), (2.3, .075), (2.3, .06), (1.16, .06)], .12, 'steel', 'x', (s * .27, 0, 0), bev=.008), box('fh', (.15, .08, .1), 'dark', (s * .27, .56, 1.16), bev=.012)]
    for i in range(5): K.append(box('br', (.03, .7, .03), 'dark', (-.4 + i * .2, .92, 1.12), bev=.006))
    K.append(box('br', (.86, .04, .04), 'dark', (0, 1.28, 1.12), bev=.01)); fork = finish(K, 'fork', (0, .1, 1.1), dist=.3, rays=24)
    return close(P) + [mast, fork, seat('seat_0', 0, .98, -.2), steering(0, 1.18, .27, .17, .8)] + wheels([(s * .66, .36, .72) for s in (1, -1)], tyre(.36, .26, 'white', 18, 5)) + wheels([(s * .52, .28, -.78) for s in (1, -1)], tyre(.28, .2, 'white', 16, 5), 2)

def drill():
    """Mole: tracked tunnelling rig; bell-shaped shroud, boom with a three-cone head, spoil belt over the back."""
    P, G = [], []; rol = [(1.75, .52, .4), (-1.95, .52, .4), (1.1, .34, .24), (.4, .34, .24), (-.3, .34, .24), (-1.0, .34, .24), (-1.5, .34, .24)]; T = []
    shell(P, [(-2.3, .85, .6, 1.5, .1, .2), (-2.0, .95, .5, 1.75, .1, .25), (.5, .95, .5, 1.7, .1, .2), (1.6, .9, .5, 1.25, .1, .15), (2.0, .7, .6, 1.0, .08, .1)], 'yellow', .05, 3)
    for s in (-1, 1): T.append(track('track_l' if s > 0 else 'track_r', s * 1.2, .44, rol, .16)); P.append(prism('tf', [(1.6, .42), (1.5, .62), (-1.7, .62), (-1.8, .42), (-1.6, .32), (1.4, .32)], .2, 'hull2', 'x', (s * 1.12, 0, 0), bev=.03)); P.append(box('fd', (.5, .04, 3.9), 'yellow', (s * 1.2, 1.04, -.1), bev=.015)); [P.append(box('fb', (.3, .2, .05), 'dark', (s * 1.05, .95, z), bev=.01)) for z in (-1.7, -.5, .7, 1.6)]; W = side(P, s, .96, 1.36, -1.3); W.slats(0, 0, .9, .36, 6, 'dark', 0, .05); W = side(P, s, .96, 1.34, -.2); hatch(W, 0, 0, .8, .4, 'yellow'); ram(P, (s * .55, 1.0, 1.7), (s * .42, 1.62, 2.75), .075); lamp(P, s * .72, 1.2, 1.72, .08)
    D = cab(P, G, (.5, .95, .5, -.45, 1.55, .4), (.52, 1.05, .52, -.45, 2.05, .4), (.46, .85, .48, -.42, 2.85, .4), 'yellow', 'dark', seats=(0,), wheel=0, sz=.12, sides=(1,)); [rail(P, (.4 + s * .54, 1.62, 1.1), (.4 + s * .54, 2.9, .95), (.4 + s * .54, 2.98, -.45), (.4 + s * .54, 1.7, -.55), r=.035, slot='dark') for s in (-1, 1)]
    P += [cyl('dc', .28, 1.3, 'clad', (-.52, 2.0, -.7), axis='z', n=28, bev=.06), cyl('dn', .1, .5, 'steel', (-.52, 2.35, -1.05), n=18), tube('hs', [(-.52, 2.1, .0), (-.55, 2.2, .6), (-.4, 1.9, 1.4), (-.3, 1.6, 2.1)], .06, 'rubber', 12)]; P.append(cyl('bk', .06, .1, 'orange', (.4, 2.98, -.2), n=18, bev=.02))
    # Spoil conveyor.
    a, b = V3((0, 1.75, -1.2)), V3((0, 2.3, -4.0)); [P.append(bar('cv', a + V3((s * .4, 0, 0)), b + V3((s * .4, 0, 0)), .06, .2, 'hull2')) for s in (-1, 1)]; P.append(bar('cv', a, b, .7, .05, 'rubber')); [P.append(cyl('cr', .06, .76, 'steel', a.lerp(b, i / 9) - V3((0, .06, 0)), axis='x', n=12)) for i in range(10)]; [P.append(bar('cs', (s * .42, 1.3, -2.25), (s * .4, 2.08, -2.95), .06, .06, 'dark')) for s in (-1, 1)]
    P.append(blocks([(Matrix.Translation(a.lerp(b, i / 22) + V3((math.sin(i * 7) * .16, .02, 0))) @ Matrix.Rotation(i * 1.3, 4, 'Y'), (.16 + .06 * math.sin(i * 3), .1, .14), .6) for i in range(1, 22)], 'concrete')); chevrons(back(P, 0, 1.0, -2.28), 0, 0, 1.5, .16, .02, 9)
    B = [bar('bm', (0, 1.45, 1.5), (0, 1.62, 3.0), .42, .42, 'yellow', .05), lathe('sh', [(.42, 0), (.5, .1), (.5, .3), (.7, .55), (.98, .72), (1.02, .78), (.98, .8), (.6, .62)], 'yellow', (0, 1.55, 2.9), axis='z', n=40), ring_('sr', [(.96, .74), (1.06, .74), (1.06, .84), (.96, .84)], 'dark', (0, 1.55, 2.9), axis='z'), cyl('mt', .34, .5, 'dark', (0, 1.55, 2.75), axis='z', n=8, bev=.03)]; B += [bar('rb', (.5 * math.cos(q), 1.55 + .5 * math.sin(q), 3.15), (.97 * math.cos(q), 1.55 + .97 * math.sin(q), 3.62), .05, .07, 'dark', .01, (0, 0, 1)) for q in [i / 10 * math.tau for i in range(10)]]; boom = finish(B, 'boom', (0, 1.45, 1.5), dist=.5, rays=24)
    H = [cyl('ha', .2, .7, 'steel', (0, 0, -.1), axis='z', n=24)]                               # rotating head: three toothed cones
    for k in range(3):
        q = k / 3 * math.tau; m = Matrix.Rotation(q, 4, 'Z') @ Matrix.Translation((0, .42, .3)) @ Matrix.Rotation(.45, 4, 'X'); c = lathe('cn', [(.2, -.3), (.42, -.22), (.4, 0), (.27, .25), (.1, .42)], 'gun', axis='z', n=30); c.matrix_world = m; H.append(c); it = []
        for r, z in ((.41, -.1), (.36, .08), (.26, .25), (.13, .38)):
            n = max(5, round(r * 34)); it += [(m @ Matrix.Rotation(j / n * math.tau + z, 4, 'Z') @ Matrix.Translation((0, r - .01, z)) @ Matrix.Rotation(.45, 4, 'X'), (.06, .09, .06), .3) for j in range(n)]
        H.append(blocks(it, 'brass'))
    head = finish(H, 'drill', dist=.3, rays=24); head.matrix_world = Matrix.Translation((0, 1.55, 3.6))
    return close(P, G) + T + [boom, head] + D + wheels([(s * 1.2, y, z) for z, y, r in rol[:2] for s in (1, -1)], road(.38, .34)) + wheels([(s * 1.2, y, z) for z, y, r in rol[2:] for s in (1, -1)], road(.24, .34), 4)

def excavator():
    """Heron: round drum house on tracks, cab in front of the boom foot, curved two-piece arm."""
    P, G = [], []; rol = [(1.55, .48, .4), (-1.55, .48, .4), (.95, .32, .23), (.32, .32, .23), (-.32, .32, .23), (-.95, .32, .23)]; T = []
    U = [box('xf', (1.7, .3, 1.5), 'dark', (0, .62, 0), bev=.06), cyl('sl', .72, .16, 'steel', (0, .84, 0), n=48), bolts('bo', [(.66 * math.cos(i / 28 * math.tau), .92, .66 * math.sin(i / 28 * math.tau)) for i in range(28)], (0, 1, 0), .02, 'dark', .02)]
    for s in (-1, 1): T.append(track('track_l' if s > 0 else 'track_r', s * 1.12, .5, rol, .16)); U.append(prism('tf', [(1.4, .4), (1.3, .66), (-1.3, .66), (-1.4, .4), (-1.2, .3), (1.2, .3)], .24, 'orange', 'x', (s * 1.02, 0, 0), bev=.03)); U.append(bar('xl', (s * .5, .62, .5), (s * 1.0, .5, .9), .22, .22, 'dark', .03)); U.append(bar('xl', (s * .5, .62, -.5), (s * 1.0, .5, -.9), .22, .22, 'dark', .03))
    base = finish(U, 'body', floor=0, dist=.6, rays=28); y = .94
    n = 28; out = [(1.28 * math.sin(a), -.35 - 1.28 * math.cos(a)) for a in [-math.pi / 2 + math.pi * i / n for i in range(n + 1)]]; pl = [(1.28, 1.15), (-1.28, 1.15)]; P.append(prism('dk', out + pl, .14, 'hull2', 'y', (0, y + .07, 0), bev=.03)); en = [(1.2 * math.sin(a), -.45 - 1.12 * math.cos(a)) for a in [-math.pi / 2 + math.pi * i / n for i in range(n + 1)]]; P.append(prism('dr', en, .9, 'white', 'y', (0, y + .59, 0), bev=.08, seg=4)); P.append(prism('ds', [(a * 1.012, -.45 + (b + .45) * 1.012) for a, b in en], .2, 'orange', 'y', (0, y + .3, 0), bev=.01))
    for i in range(9): a = -.62 + i * .155; W = Wall((1.21 * math.sin(a), y + .7, -.45 - 1.13 * math.cos(a)), (-math.cos(a), 0, -math.sin(a)), (0, 1, 0), P); W.box(0, 0, .11, .4, 0, .02, 'dark', .01); W.slats(0, 0, .1, .38, 7, 'hull2', .02, .02)
    W = top(P, .55, y + 1.04, -.9); hatch(W, 0, 0, .7, .6, 'white'); P += [cyl('ex', .06, .4, 'steel', (-.6, y + 1.2, -1.0), n=18), ring_('et', [(.05, .2), (.075, .2), (.075, .26), (.05, .26)], 'dark', (-.6, y + 1.2, -1.0))]; [rail(P, (s * 1.05, y + 1.04, -.5), (s * 1.05, y + 1.35, -.55), (s * .75, y + 1.35, -1.2), (s * .75, y + 1.04, -1.2), r=.018, slot='yellow') for s in (-1, 1)]
    D = cab(P, G, (.42, 1.08, .42, -.34, y + .16, .74), (.44, 1.2, .44, -.34, y + .72, .74), (.4, .95, .42, -.3, y + 1.78, .74), 'white', 'orange', seats=(0,), wheel=0, sz=.26, sides=(1,)); lamp(P, .5, y + 1.92, .98, .06); lamp(P, .98, y + 1.92, .98, .06); [P.append(box('bf', (.09, .9, .7), 'hull2', (x, y + .55, .5), bev=.03)) for x in (-.32, .1)]; P.append(box('tb', (.7, .6, 1.1), 'orange', (-.85, y + .44, .5), bev=.06, seg=3)); hatch(side(P, -1, 1.2, y + .46, .5), 0, 0, .7, .4, 'orange')
    piv = V3((-.11, y + .75, .62)); B = []; c = [(0, -.02, 0), (0, .75, .55), (0, 1.75, 1.35), (0, 2.05, 2.3), (0, 1.95, 3.0)]; h = [.36, .5, .56, .42, .26]
    def arm(Q, pts, hs, w, slot, o):
        R = []; q = [V3(p) for p in pts]
        for i, p in enumerate(q): t = (q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]).normalized(); u = V3((0, t.z, -t.y)); R.append([o + p + u * (e * hs[i] / 2) + V3((x * w / 2, 0, 0)) for x, e in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        a = loft('am', R, slot, smooth=False); bevel(a, .025, 2); Q.append(a)
    arm(B, c, h, .32, 'orange', piv); e = piv + V3((0, 1.95, 3.0)); B += [cyl('pn', .13, .5, 'steel', piv, axis='x', n=22, bev=.012), cyl('pn', .11, .46, 'steel', e, axis='x', n=22, bev=.012)]; ram(B, piv + V3((0, 2.02, 1.15)), e + V3((0, .42, -.18)), .075, .6); [B.append(tube('hs', [piv + V3((s * .1, .3, .05)), piv + V3((s * .12, 1.2, .55)), piv + V3((s * .12, 2.1, 1.3)), piv + V3((s * .12, 2.35, 2.2)), e + V3((s * .12, .2, -.1))], .02, 'rubber', 8)) for s in (-1, 1)]; B += text('H-3', piv + V3((.166, 1.5, 1.27)), (0, -.78, -.62), (0, .62, -.78), .2, 'white', thick=.012)
    boom = finish(B, 'boom', piv, dist=.4, rays=24); S = []; e2 = e + V3((0, -1.9, .35)); arm(S, [(0, .45, -.18), (0, 0, 0), (0, -1.0, .2), (0, -1.9, .35)], [.18, .42, .3, .2], .26, 'orange', e); ram(S, e + V3((0, -.1, .26)), e2 + V3((0, .5, .22)), .06); S += [cyl('pn', .08, .4, 'steel', e2, axis='x', n=20, bev=.01), bar('lk', e2 + V3((0, .5, .22)), e2 + V3((0, .06, .32)), .1, .06, 'steel')]; stick = finish(S, 'stick', e, dist=.3, rays=24)
    K = []; q = e2; pr = [(.1, .12), (.36, .08), (.4, -.3), (.22, -.66), (-.18, -.78), (-.62, -.6)]; [K.append(prism('bs', [(z, yy) for z, yy in pr], .03, 'hull2', 'x', q + V3((s * .42, 0, 0)), bev=.008)) for s in (-1, 1)]
    for (a0, b0), (a1, b1) in zip(pr, pr[1:]): K.append(plate('bp', [q + V3((x, b, a)) for x, b, a in ((-.42, b0, a0), (.42, b0, a0), (.42, b1, a1), (-.42, b1, a1))], .03, 'hull2', .006))
    K += [prism('tt', [(-.56, -.68), (-.6, -.55), (-.86, -.5), (-.88, -.53)], .09, 'steel', 'x', q + V3((-.34 + i * .17, 0, 0)), bev=.01) for i in range(5)] + [box('be', (.05, .26, .22), 'hull2', q + V3((s * .16, .02, .12)), bev=.02) for s in (-1, 1)]; bucket = finish(K, 'bucket', e2, dist=.3, rays=24)
    return [base] + T + [finish(P, 'turret', (0, y, 0), dist=.6, rays=28), finish(G, 'glass', (0, y, 0), dist=.2, rays=6, strength=.3), boom, stick, bucket] + D + wheels([(s * 1.12, yy, z) for z, yy, r in rol[:2] for s in (1, -1)], road(.38, .38)) + wheels([(s * 1.12, yy, z) for z, yy, r in rol[2:] for s in (1, -1)], road(.22, .38), 4)

def survey():
    """Skerry: open survey buggy, rocker suspension with six small wheels, mast with twin eyes, sampling arm, folding solar leaves."""
    P, G = [], []; R = .42; shell(P, [(-1.6, .58, .78, 1.3, .08, .12), (-1.45, .66, .72, 1.38, .1, .12), (-.5, .66, .72, 1.38, .1, .12), (-.4, .66, .72, .92, .1, .04), (1.2, .62, .72, .92, .1, .04), (1.65, .42, .78, 1.0, .08, .08)], 'white', .035, 3)
    for s in (-1, 1):
        a = V3((s * .84, .98, .25)); P += [cyl('pv', .12, .34, 'yellow', (s * .78, .98, .25), axis='x', n=24, bev=.02), bar('rk', a, (s * .84, .86, 1.45), .09, .12, 'steel', .02), bar('rk', (s * .84, .86, 1.45), (s * .84, R, 1.5), .09, .12, 'steel', .02), bar('rk', a, (s * .84, .82, -.75), .09, .12, 'steel', .02), bar('rk', (s * .84, .82, -.75), (s * .84, R, -.15), .08, .1, 'steel', .02), bar('rk', (s * .84, .82, -.75), (s * .84, R, -1.5), .08, .1, 'steel', .02), cyl('pv', .08, .16, 'yellow', (s * .84, .82, -.75), axis='x', n=20, bev=.015)]
        rail(P, (s * .56, .92, .95), (s * .6, 1.55, .62), (s * .6, 2.2, .1), (s * .6, 2.22, -.7), (s * .6, 1.38, -.95), r=.034, slot='yellow'); lamp(P, s * .24, .9, 1.66, .06); lamp(P, s * .45, 2.2, .16, .055); hatch(side(P, s, .67, 1.08, -.95), 0, 0, .7, .4, 'white'); lamp(P, s * .4, 1.05, -1.6, .04, -1, 'red')
    for z in (.1, -.3, -.7): rail(P, (-.6, 2.21, z), (.6, 2.21, z), r=.026, slot='yellow')
    P.append(box('rf', (1.1, .03, .75), 'white', (0, 2.25, -.3), bev=.01)); P.append(box('ds', (1.0, .3, .2), 'interior', (0, 1.08, .92), (-.3, 0, 0), .05)); [P.append(box('sc', (.26, .16, .02), 'screen', (x, 1.2, .8), (.35, 0, 0), 0)) for x in (-.32, 0)]; P.append(bar('co', (.32, 1.02, .85), (.32, 1.26, .6), .05, .05, 'dark'))
    for i in range(6): P += [cyl('sa', .055, .3, 'glass' if i % 2 else 'steel', (-.45 + i * .18, 1.53, -1.3), n=16, bev=.01), cyl('sa', .06, .04, 'yellow', (-.45 + i * .18, 1.69, -1.3), n=16)]
    P.append(box('sr', (1.15, .06, .2), 'dark', (0, 1.44, -1.3), bev=.015)); rail(P, (.5, 1.38, -1.5), (.5, 3.0, -1.6), r=.008)
    M = [cyl('ms', .045, 1.3, 'steel', (-.45, 1.98, -1.05), n=18), box('mh', (.46, .2, .2), 'white', (-.45, 2.7, -1.02), bev=.04, seg=3), cyl('mj', .08, .12, 'yellow', (-.45, 2.56, -1.05), n=20, bev=.015)]; [lamp(M, -.45 + s * .13, 2.7, -.92, .055, 1, 'glass') for s in (-1, 1)]; mast = finish(M, 'mast', (-.45, 1.36, -1.05), dist=.3, rays=24)
    Dd = [lathe('ds', [(.03, 0), (.2, .03), (.34, .1), (.42, .18), (.41, .19), (.32, .12), (.18, .05), (.02, .02)], 'white', (.4, 1.75, -1.05), (-.5, 0, 0), n=36), cyl('dp', .035, .4, 'steel', (.4, 1.56, -1.05), n=14), tube('df', [(.4, 1.77, -1.05), (.4, 2.0, -1.18)], .012, 'steel', 8, 0)]; dish = finish(Dd, 'dish', (.4, 1.38, -1.05), dist=.3, rays=24)
    A = [cyl('a0', .1, .16, 'yellow', (0, .98, 1.55), n=22, bev=.02), bar('a1', (0, 1.05, 1.55), (0, 1.5, 2.1), .08, .1, 'white', .02), cyl('aj', .07, .16, 'yellow', (0, 1.5, 2.1), axis='x', n=20, bev=.012), bar('a2', (0, 1.5, 2.1), (0, .85, 2.6), .07, .08, 'white', .02), cyl('aj', .055, .14, 'yellow', (0, .85, 2.6), axis='x', n=20, bev=.012), cyl('a3', .06, .26, 'steel', (0, .72, 2.6), n=20, bev=.01), cyl('a4', .025, .3, 'gun', (0, .48, 2.6), n=12, r2=.012)] + [bar('cl', (.05 * math.cos(q), .62, 2.6 + .05 * math.sin(q)), (.12 * math.cos(q), .48, 2.6 + .12 * math.sin(q)), .025, .012, 'steel', .003) for q in (.5, 2.6, 4.7)]; arm = finish(A, 'arm', (0, .98, 1.55), dist=.3, rays=24); L = []
    for s in (1, -1):
        Q = [box('sp', (.8, .025, 1.0), 'dark', (s * 1.04, 1.5, -1.0), bev=.006)] + [box('cl', (.17, .008, .17), 'glass', (s * 1.04 + (i - 1.5) * .19, 1.517, -1.0 + (j - 2) * .19), bev=0) for i in range(4) for j in range(5)]; Q += [bar('sf', (s * .64, 1.5, -1.0 + k * .51), (s * 1.44, 1.5, -1.0 + k * .51), .03, .04, 'yellow') for k in (-1, 1)] + [bar('sh', (s * .64, 1.5, -1.3), (s * .64, 1.36, -1.3), .04, .04, 'steel'), bar('sh', (s * .64, 1.5, -.7), (s * .64, 1.36, -.7), .04, .04, 'steel')]; L.append(finish(Q, 'solar_l' if s > 0 else 'solar_r', (s * .64, 1.5, -1.0), dist=.2, rays=20))
    return close(P) + [mast, dish, arm] + L + [seat('seat_0', .32, 1.4 - .0, -.05), seat('seat_1', -.32, 1.4, -.05), steering(.32, 1.3, .56, .16)] + wheels([(s * 1.03, R, z) for z in (1.5, -.15, -1.5) for s in (1, -1)], tyre(R, .28, 'yellow', 18, 5))

Q3 = lambda d, h, t=1.2, f=34: {'q': ((d * .72, h, d * .8), (0, t, 0), f, (900, 600)), 'side': ((d * 1.15, t + .3, 0), (0, t, 0), f, (900, 600)), 'rear': ((-d * .72, h, -d * .8), (0, t, 0), f, (900, 600))}
TABLE = {'tern_rover': (rover, Q3(9.5, 3.6)), 'burro_hauler': (hauler, Q3(14, 5)), 'dray_forklift': (forklift, Q3(7.4, 3, 1.1)), 'mole_drill': (drill, Q3(13, 4.6, 1.4)), 'heron_excavator': (excavator, Q3(14, 5, 1.9)), 'skerry_rover': (survey, Q3(9, 3.6, 1.2))}
if __name__ == '__main__': run(TABLE)

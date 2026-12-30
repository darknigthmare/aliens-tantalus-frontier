"""Inside of the air works, original designs of this project (no film set is copied): walkway, stair, tube exchanger, vehicle gate, screw lift, reaction column, mineral crust.
   python build_processor.py [ids...] [--preview DIR]      bays of 2.5 m along X, column rings of 5 m along Y."""
from build_hadley_props import *
from build_hadley_props import V as VIEW
from mathutils import noise as NZ

def tread(P, w, d, x, y, z, nx, nz):
    """Open grating panel, top at y."""
    [bx(P, .006, .035, d, 'steel', x - w / 2 + (i + .5) * w / nx, y - .0175, z, 0) for i in range(nx)]; [bx(P, w, .01, .006, 'steel', x, y - .006, z - d / 2 + (i + .5) * d / nz, 0) for i in range(nz)]
def rail(P, x0, y0, x1, y1, z, posts):
    """Guard rail between two floor points: round top tube, two wires, orange kick plate."""
    s = lambda t, h: (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + h, z)
    rod(P, 'yellow', .024, s(0, 1.08), s(1, 1.08), n=12); [rod(P, 'steel', .008, s(0, h), s(1, h), n=6) for h in (.42, .64, .86)]; P.append(bar('kp', s(0, .07), s(1, .07), .008, .13, 'orange', 0))
    for t in posts: a, b = Vector(s(t, -.1)), Vector(s(t, 1.08)); P.append(bar('po', a, b, .04, .05, 'hull2', .004, (0, 0, 1))); la(P, [(.026, -.03), (.034, -.02), (.034, .02), (.026, .03)], 'hull2', *b, 12, 'x')
def catwalk():
    """2.5 m walkway bay, 1.3 m wide, floor at y=0; the rails are separate parts so that a junction can leave one out."""
    P = []; [P.append(prism('ch', [(s * .66, -.2), (s * .6, -.2), (s * .6, -.18), (s * .645, -.18), (s * .645, -.02), (s * .6, -.02), (s * .6, 0), (s * .66, 0)], BAY, 'hull', 'x', bev=0)) for s in (-1, 1)]; [bx(P, .06, .12, 1.28, 'hull2', x, -.12, 0, .004) for x in (-1.22, -.42, .42, 1.22)]; [tread(P, .815, 1.22, x, 0, 0, 22, 12) for x in (-.833, 0, .833)]; [bx(P, .02, .036, 1.22, 'steel', x, -.018, 0, 0) for x in (-.4167, .4167)]
    rod(P, 'clad', .06, (-1.25, -.3, .35), (1.25, -.3, .35), n=16); rod(P, 'red', .03, (-1.25, -.27, .18), (1.25, -.27, .18), n=12); [rod(P, 'steel', .008, (x, -.18, .28), (x, -.37, .28), (x, -.37, .42), (x, -.18, .42), n=6) for x in (-.42, .42)]; [screws(Wall((0, -.1, s * .661), (s, 0, 0), (0, 1, 0), P), [(x, y) for x in (-1.15, -.42, .42, 1.15) for y in (-.05, .05)], .013) for s in (-1, 1)]
    out = [finish(P, 'deck', dist=.25, rays=20)]
    for s, n in ((1, 'rail_front'), (-1, 'rail_back')): Q = []; rail(Q, -1.25, 0, 1.25, 0, s * .69, (.1, .5, .9)); out.append(finish(Q, n, (0, 0, s * .69), dist=.15))
    return out
def works_stair():
    """Straight stair: climbs 2.5 m over 3.125 m along +X, 12 treads; meets the walkway at the top."""
    P = []; n = 12; L = 3.125; H = 2.5; S = lambda t: (-L / 2 + L * t, H * t)
    for s in (-1, 1): P.append(prism('st', [(-L / 2, 0), (-L / 2 + .3, 0), (L / 2, H - .24), (L / 2, H), (L / 2 - .02, H)], .05, 'hull', 'z', (0, 0, s * .62), bev=.006)); bx(P, .3, .02, .16, 'steel', -L / 2 + .15, .01, s * .62, .003); rail(P, -L / 2 + .05, .04, L / 2, H, s * .66, (.06, .5, .94))
    for i in range(1, n): x, y = S(i / n); x -= .08; tread(P, .3, 1.18, x, y, 0, 8, 9); bx(P, .03, .04, 1.18, 'orange', x - .15, y - .018, 0, .003); [bx(P, .3, .06, .012, 'steel', x, y - .03, s * .59, 0) for s in (-1, 1)]
    bx(P, .1, .2, 1.24, 'hull2', L / 2 - .05, H - .11, 0, .006); bx(P, .16, .03, 1.24, 'orange', L / 2 - .08, H - .012, 0, .003); return [finish(P, 'stair', floor=0, dist=.35, rays=20)]
def tube_exchanger():
    """5 m heat exchanger: twin finned stacks between header drums, crossover pipes, sight gauges."""
    P = []; bx(P, 2.3, .15, 1.6, 'concrete', 0, .075, 0, .02)
    for x in (-.55, .55):
        [P.append(prism('lg', [(x + sx * .28, .15), (x + sx * .44, .15), (x + sx * .44, .8), (x + sx * .3, .8)][::sx], .1, 'hull2', 'z', (0, 0, z), bev=.01)) for sx in (-1, 1) for z in (-.3, .3)]; la(P, [(.1, .35), (.36, .45), (.46, .62), (.46, 1.0), (.5, 1.0), (.5, 1.07), (.4, 1.07)], 'hull', x, 0, 0, 32); la(P, [(.4, 4.0), (.5, 4.0), (.5, 4.07), (.46, 4.07), (.46, 4.45), (.36, 4.66), (.16, 4.76), (.16, 5.0)], 'hull', x, 0, 0, 32); la(P, [(.27, 1.05), (.27, 4.02)], 'dark', x, 0, 0, 20)
        P.append(bolts('hb', [(x + .478 * math.cos(i * math.tau / 16), y, .478 * math.sin(i * math.tau / 16)) for y in (1.07,) for i in range(16)], (0, 1, 0), .018, 'steel', .016)); [hoop(P, [(.265, y), (.42, y + .004), (.425, y + .012), (.42, y + .02), (.265, y + .024)], 'brass' if k % 9 == 4 else 'clad', x, 0, 0, 28) for k in range(38) for y in (1.12 + k * .075,)]
        for i in range(10): a = i * math.tau / 10 + .15; rod(P, 'steel', .018, (x + .39 * math.cos(a), 1.06, .39 * math.sin(a)), (x + .39 * math.cos(a), 4.01, .39 * math.sin(a)), n=8)
        la(P, [(.462, .78), (.466, .78), (.466, .88), (.462, .88)], 'orange', x, 0, 0, 32)
    rod(P, 'clad', .12, (-.55, 4.3, 0), (-.55, 4.3, .75), (.55, 4.3, .75), (.55, 4.3, 0), n=20); [flange(P, 'hull2', .12, x, 4.3, .58, 'z') for x in (-.55, .55)]; flange(P, 'hull2', .12, 0, 4.3, .75, 'x'); rod(P, 'red', .09, (-.55, .7, .4), (-.55, .7, .8), (-1.25, .7, .8), n=18); rod(P, 'red', .09, (.55, .7, .4), (.55, .7, .8), (1.25, .7, .8), n=18); [flange(P, 'hull2', .09, s * 1.0, .7, .8, 'x') for s in (-1, 1)]
    [rod(P, 'steel', .02, (x + .1, 1.0, .48), (x + .1, 1.0, .58), (x + .1, 1.7, .58), (x + .1, 1.7, .4), n=8) for x in (-.55, .55)]; [cy(P, .028, .5, 'lamp', x + .1, 1.35, .58, n=12) for x in (-.55, .55)]; case(P, .34, .44, .14, 'hull2', 0, 1.25, .5, .08); f = FR((0, 1.25, .57), P); f.box(0, .3, .24, .12, 0, .008, 'dark', .003); trace(f, 0, .3, .2, .09, 'lamp', .009, 3); keys(f, 0, .14, 4, 2, .05, 'white', 'orange'); bx(P, 1.0, .06, .06, 'steel', 0, 1.42, .4, .005); return [finish(P, 'exchanger', floor=0, dist=.4, rays=24)]
def vehicle_gate():
    """Vehicle gate, 5 m clear by 4 m: two leaves with stepped teeth that interlock; each slides 2.6 m along X."""
    P = []; w, h = 2.5, 4.0
    for s in (-1, 1):
        P.append(prism('jb', [(s * w, 0), (s * (w + .75), 0), (s * (w + .75), 3.9), (s * (w + .35), 4.9), (s * w, 4.9)][::s], .9, 'hull', 'z', bev=.03)); [bx(P, .5, 3.2, .03, 'concrete', s * (w + .37), 1.9, k * .46, .02) for k in (-1, 1)]
        for k in (-1, 1):
            f = Wall((s * (w + .37), 0, k * .475), (k, 0, 0), (0, 1, 0), P); [f.box(0, .5 + i * .55, .46, .3, 0, .05, 'hull2', .015, .03) for i in range(5)]; f.box(0, 3.25, .2, .3, 0, .08, 'hull2', .02); f.box(0, 3.25, .13, .22, .08, .09, 'lamp', 0); bx(P, .5, .9, .3, 'yellow', s * (w + .55), .45, k * .6, .04); [bx(P, .505, .12, .305, 'dark', s * (w + .55), .2 + j * .28, k * .6, .02) for j in range(3)]
    bx(P, 5.0, .9, .9, 'hull', 0, 4.45, 0, .03); bx(P, 5.0, .04, .5, 'steel', 0, .0, 0, .004)
    for k in (-1, 1): f = Wall((0, 4.45, k * .45), (k, 0, 0), (0, 1, 0), P); [f.box(-2 + i * 1.0, .0, .8, .6, 0, .05, 'hull2', .015, .04) for i in (0, 1, 3, 4)]; f.box(0, 0, .85, .62, 0, .06, 'orange', .015, .02); words(f, 'BAY 3', 0, -.1, .22, 'white', .061); [f.box(-2 + i * 1.0, -.39, .7, .05, 0, .02, 'lamp', 0) for i in range(5)]
    [la(P, [(.09, 4.9), (.09, 4.94), (.06, 4.96), (.06, 5.08), (.03, 5.1)], 'orange', x, 0, 0, 18) for x in (-2.2, 2.2)]; out = [finish(P, 'frame', floor=0, dist=.6)]
    J = [(0, .03), (0, .9), (.3, 1.1), (.3, 1.9), (0, 2.1), (0, 2.9), (.3, 3.1), (.3, h)]
    for s, n in ((-1, 'leaf_r'), (1, 'leaf_l')):
        Q = []; g = lambda e: [(x - .15 + e * s, y) for x, y in J]; o = g(.008) + [(s * 2.55, h), (s * 2.55, .03)]; o = o if s < 0 else o[::-1]; Q.append(prism('lf', o, .2, 'clad', 'z', bev=.01)); Q.append(prism('ge', (lambda a: a if s < 0 else a[::-1])(g(.01) + [(x + s * .14, y) for x, y in g(0)][::-1]), .23, 'yellow', 'z', bev=.006))
        for k in (-1, 1):
            f = Wall((0, 0, k * .1), (k, 0, 0), (0, 1, 0), Q); u = lambda x: x * s * k
            for y0, y1 in ((.2, 1.0), (2.75, 3.8)): f.box(u(1.55), (y0 + y1) / 2, 1.7, y1 - y0, 0, .04, 'hull', .015, .04); f.slats(u(1.55), (y0 + y1) / 2, 1.3, (y1 - y0) * .6, 5, 'hull2', .04, .03)
            f.box(u(1.55), 1.85, 1.75, 1.4, 0, .025, 'hull2', .01, .02); C = Vector((s * 1.55, 1.95, k * .125)); hoop(Q, [(.3, 0), (.42, 0), (.42, .05), (.38, .07), (.3, .05), (.3, 0)], 'steel', *C, 32, 'z', (0, 0 if k > 0 else math.pi, 0)); cy(Q, .31, .02, 'window', C.x, C.y, C.z + k * .012, 'z', 32); Q.append(bolts('pb', [tuple(C + Vector((.4 * math.cos(i * .785), .4 * math.sin(i * .785), k * .058))) for i in range(8)], (0, 0, k), .02, 'hull2', .018)); f.box(u(1.55), 1.28, 1.5, .1, .025, .03, 'orange', 0); badge(f, u(2.1) - .06, 2.35, .08, 'orange', .026)
        out.append(finish(Q, n, (s * 1.25, 0, 0), dist=.35))
    return out
def screw_lift():
    """Works lift: round drum cage that climbs a threaded central mast. Cage floor at y=0; `mast` is one 5 m length, stackable."""
    M = []; la(M, [(.16, 0), (.16, 5.0)], 'steel', n=24); r0, r1 = .155, .215; T = 20; n = 24 * T; R_ = []
    for i in range(n + 1): a = i * math.tau / 24; y = .02 + 4.94 * i / n; c, s = math.cos(a), math.sin(a); R_.append([(c * r0, y - .035, s * r0), (c * r1, y - .012, s * r1), (c * r1, y + .012, s * r1), (c * r0, y + .035, s * r0)])
    M.append(loft('th', R_, 'steel')); [la(M, [(.2, y), (.25, y + .005), (.25, y + .055), (.2, y + .06)], 'hull2', n=24) for y in (0, 4.94)]
    P = []; R = 1.4; Rg = lambda r, y, h, s: hoop(P, [(r - .05, y), (r, y), (r, y + h), (r - .05, y + h), (r - .05, y)], s, n=48); Rg(R, -.16, .16, 'orange'); Rg(R, 1.02, .06, 'yellow'); Rg(R, 2.42, .14, 'hull'); hoop(P, [(.24, -.14), (.42, -.14), (.42, .0), (.36, .12), (.24, .12), (.24, -.14)], 'hull2', n=32); hoop(P, [(.24, 2.4), (.5, 2.4), (.5, 2.62), (.36, 2.72), (.24, 2.72), (.24, 2.4)], 'hull2', n=32); st = lambda i: i * math.tau / 24
    def sector(r_in, r_out, a0, a1, y0, y1, slot, T_, k=6):
        A = [a0 + (a1 - a0) * i / k for i in range(k + 1)]; T_.append(loft('sc', [[(r * math.sin(a), y, r * math.cos(a)) for r, y in ((r_in, y0), (r_out, y0), (r_out, y1), (r_in, y1))] for a in A], slot, smooth=False))
    for i in range(12): a = i * math.tau / 12; sector(.42, R - .05, a + .012, a + math.tau / 12 - .012, -.05, 0, 'steel', P, 3); P.append(bar('sp', (.4 * math.sin(a), -.09, .4 * math.cos(a)), (1.36 * math.sin(a), -.09, 1.36 * math.cos(a)), .05, .1, 'hull2', 0)); P.append(bar('st', (.45 * math.sin(a), 2.5, .45 * math.cos(a)), (1.36 * math.sin(a), 2.5, 1.36 * math.cos(a)), .05, .08, 'hull2', 0))
    for i in range(12): a = i * math.tau / 12 + math.pi / 12; [sector(r, r + .02, a - .2, a + .2, .0, .006, 'dark', P, 2) for r in (.7, .95, 1.2)]
    G = .45                                                   # half angle of the doorway, on +Z
    for i in range(14): a = G + (math.tau - 2 * G) * i / 13; x, z = math.sin(a) * (R - .025), math.cos(a) * (R - .025); rod(P, 'hull', .024, (x, 0, z), (x, 2.45, z), n=10)
    for k in range(9): sector(R - .03, R - .022, G, math.tau - G, .12 + k * .11, .13 + k * .11, 'steel', P, 40)
    [sector(R - .032, R - .02, G, math.tau - G, y, y + .02, 'steel', P, 40) for y in (1.45, 1.8, 2.15)]; [rod(P, 'steel', .006, (math.sin(a) * (R - .026), .0, math.cos(a) * (R - .026)), (math.sin(a) * (R - .026), 1.04, math.cos(a) * (R - .026)), n=6) for a in [G + (math.tau - 2 * G) * i / 78 for i in range(79)]]
    a = G + .25; bx(P, .3, .44, .12, 'hull2', math.sin(a) * 1.27, 1.25, math.cos(a) * 1.27, .02, (0, a + math.pi, 0)); d = Vector((-math.sin(a), 0, -math.cos(a))); f = Wall(Vector((math.sin(a) * 1.27, 1.25, math.cos(a) * 1.27)) + d * .06, (-math.cos(a), 0, math.sin(a)), (0, 1, 0), P); [f.add(o) for o in [cyl('bt', .035, .02, s, f.at(0, y, .01), (0, math.atan2(d.x, d.z), 0), n=16, axis='z') for y, s in ((.12, 'yellow'), (0, 'red'), (-.12, 'white'))]]; [sector(.3, .5, i * 1.571 + .3, i * 1.571 + 1.27, 2.36, 2.4, 'lamp', P, 6) for i in range(4)]
    D = []; [sector(R - .075, R - .055, -G, G, y, y + .05, 'yellow', D, 10) for y in (.05, 1.0, 1.95)]; [rod(D, 'yellow', .012, (math.sin(b) * (R - .065), .06, math.cos(b) * (R - .065)), (math.sin(b) * (R - .065), 1.98, math.cos(b) * (R - .065)), n=8) for b in [-G + 2 * G * i / 10 for i in range(11)]]
    return [finish(P, 'cage', dist=.4, rays=20), finish(D, 'gate', dist=.15, rays=16), finish(M, 'mast', dist=.2, rays=16)]
def reaction_column():
    """5 m ring of the reaction column, 4 m across; rings stack on Y with matching pipes."""
    P = []; r = 1.5; la(P, [(r, 0), (r, 5.0)], 'dark', n=48); la(P, [(r, 0), (1.95, 0), (1.95, .22), (1.7, .4), (r, .42)], 'hull', n=48); la(P, [(r, 4.58), (1.7, 4.6), (1.95, 4.78), (1.95, 5.0), (r, 5.0)], 'hull', n=48); la(P, [(r, 2.2), (1.72, 2.26), (1.8, 2.4), (1.8, 2.6), (1.72, 2.74), (r, 2.8)], 'orange', n=48); [P.append(bolts('rb', [(1.83 * math.cos(i * math.tau / 32), y, 1.83 * math.sin(i * math.tau / 32)) for i in range(32)], (0, n, 0), .035, 'steel', .03)) for y, n in ((.31, 1), (4.69, -1))]
    for i in range(12):
        a = i * math.tau / 12; c, s = math.cos(a), math.sin(a); o = Vector((c * r, 0, s * r)); f = Wall(o, (s, 0, -c), (0, 1, 0), P)
        for y in (1.31, 3.69):
            if i % 3: q = oct_(0, y - .78, .52, 1.56, .14); f.ring(q, .08, 0, .16, 'hull2', .03); f.poly(inset(q, .08), .0, .03, 'window', 0); [f.box(0, y - .52 + j * .26, .38, .07, .03, .1, 'dark', .006) for j in range(5)]
            else: f.box(0, y, .5, 1.6, 0, .14, 'clad', .02, .04); f.slats(0, y + .3, .34, .7, 6, 'dark', .14, .04); f.box(0, y - .45, .3, .3, .14, .17, 'yellow', .01); f.poly([(0, y - .36), (-.09, y - .53), (.09, y - .53)][::-1], .17, .174, 'dark', 0)
        b = a + math.pi / 12; x, z = math.cos(b), math.sin(b); rod(P, 'steel' if i % 2 else 'clad', .075, (x * 1.68, 0, z * 1.68), (x * 1.68, 5.0, z * 1.68), n=14); [la(P, [(.076, y), (.1, y + .01), (.1, y + .07), (.076, y + .08)], 'hull2', x * 1.68, 0, z * 1.68, 14) for y in (1.0, 4.0)]
    g = FR((0, 2.38, 1.795), P); words(FR((0, 2.4, 1.8), P), 'R 07', 0, 0, .18, 'white', .012); return [finish(P, 'ring', dist=.6, rays=24)]

# Mineral crust: hard-water terraces left by the condensate. Rounded basins step up the wall; every shape repeats every 2.5 m along X.
def basin(P, x, y, r, d, h, R, slot='concrete', water=False, zb=0, front=True):
    """One scalloped shelf growing from the wall z=zb: lip, drooping fringe, shallow bowl."""
    n = 26; a0, a1 = (0, math.pi) if front else (0, math.tau); ph = R.uniform(0, 6); L = []
    for i in range(n + 1): a = a0 + (a1 - a0) * i / n; k = 1 + .09 * math.sin(a * 5 + ph) + .05 * math.sin(a * 9 + ph * 2); L.append((math.cos(a) * r * k, math.sin(a) * d * k, .5 + .5 * math.sin(a * 13 + ph)))
    rows = [(.72, -.03, 0), (.9, -.01, 0), (1.0, 0, 0), (1.05, -.03, 0), (1.0, -h * .35, .3), (.85, -h * .6, .8), (.5, -h, 1)]; V = []
    for t, dy, dr in rows: V += [(x + a * t, y + dy - dr * f * h * .35, zb + b * t) for a, b, f in L]
    m = n + 1; F = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(len(rows) - 1) for i in range(n)] + [tuple(range(m)), tuple(len(V) - m + i for i in range(m))[::-1]]
    if front: F += [(j * m, (j + 1) * m, len(rows) * m - 1 - (len(rows) - 2 - j) * m, (j + 1) * m - 1) for j in range(0)]
    P.append(mesh('bn', V, F, slot, True))
    if water: P.append(mesh('wt', [(x + a * .8, y - .012, zb + b * .8) for a, b, _ in L], [tuple(range(m))], 'glass'))
def drip(P, x, y, z, l, r, slot='concrete', up=False):
    s = 1 if up else -1; la(P, [(r, 0), (r * .8, s * l * .25), (r * .85, s * l * .4), (r * .45, s * l * .75), (.004, s * l)][::(1 if up else -1)], slot, x, y, z, 9)
def mineral_wall():
    """2.5 x 2.5 m crust panel; left and right edges match."""
    P = []; R = random.Random(12); nx, ny = 60, 60; w = lambda x: x / BAY * math.tau
    def hz(x, y): a = w(x); q = NZ.noise(Vector((math.cos(a) * 1.1, math.sin(a) * 1.1, y * 1.6))); e = NZ.noise(Vector((math.cos(a) * 3.2 + 9, math.sin(a) * 3.2, y * 5))); ed = min(1, y / .1 + .75, (BAY - y) / .1 + .75); return max(.03, (.13 + .1 * q + .035 * e + .022 * math.sin(y * 32 + 3 * q)) * ed)
    V = [(-1.25 + BAY * i / nx, BAY * j / ny, hz(BAY * i / nx, BAY * j / ny)) for j in range(ny + 1) for i in range(nx + 1)]; m = nx + 1; k = len(V); V += [(-1.25, 0, 0), (1.25, 0, 0), (1.25, BAY, 0), (-1.25, BAY, 0)]
    F = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(ny) for i in range(nx)] + [tuple(range(nx, -1, -1)) + (k, k + 1), tuple(ny * m + i for i in range(m)) + (k + 2, k + 3)]; P.append(mesh('cr', V, F, 'concrete', True))
    for x, y, r, d, h, s, q in ((-.7, .42, .5, .5, .4, 'pad', 1), (.45, .3, .55, .55, .3, 'concrete', 1), (0, .85, .42, .42, .42, 'concrete', 0), (.85, 1.02, .4, .46, .5, 'pad', 1), (-.8, 1.3, .38, .4, .45, 'concrete', 0), (.2, 1.5, .46, .44, .5, 'pad', 1), (-.35, 1.9, .34, .36, .4, 'concrete', 0), (.85, 1.85, .33, .34, .42, 'concrete', 1), (.3, 2.2, .26, .3, .35, 'pad', 0)):
        basin(P, x, y, r, d, h, R, s, q, .05); [drip(P, x + math.cos(a) * r * .8, y - h * .25, .05 + math.sin(a) * d * .8, R.uniform(.1, .28), R.uniform(.012, .025), s) for a in [R.uniform(.3, 2.8) for _ in range(6)]]
    P += [lathe('nd', [(.004, -q), (q * .7, -q * .7), (q, 0), (q * .7, q * .7), (.004, q)], R.choice(('concrete', 'pad', 'brass')), (u, v, .13), n=10) for u, v, q in [(R.uniform(-1.12, 1.12), R.uniform(.1, 2.4), R.uniform(.02, .055)) for _ in range(46)]]
    return [finish(P, 'crust', dist=.35, rays=24)]
def mineral_pillar():
    """Floor to ceiling column of the same crust, 5 m; ringed basins at the foot."""
    P = []; R = random.Random(8); n = 40; m = 90; V = []
    for j in range(m + 1):
        y = 5.0 * j / m; t = abs(y / 5 - .55); b = .26 + 1.5 * max(0, t - .1) ** 2.0
        for i in range(n): a = i * math.tau / n; q = NZ.noise(Vector((math.cos(a) * 1.3, y * .55, math.sin(a) * 1.3))); r = b * (1 + .22 * q + .09 * math.sin(a * 7 + 2 * q + y * .4)) + .022 * math.sin(y * 24 + 4 * q); V.append((r * math.cos(a), y, r * math.sin(a)))
    P.append(mesh('pl', V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)] + [tuple(range(n)), tuple(m * n + i for i in range(n))[::-1]], 'concrete', True))
    for a, y, d, r, s in ((.3, .22, .75, .42, 'pad'), (1.7, .3, .7, .45, 'concrete'), (3.1, .2, .78, .4, 'pad'), (4.4, .34, .66, .42, 'concrete'), (5.4, .16, .85, .36, 'concrete'), (1.0, .75, .46, .34, 'pad'), (3.7, .85, .44, .32, 'concrete'), (5.6, 1.15, .36, .28, 'pad'), (2.4, 1.4, .33, .26, 'concrete')): basin(P, d * math.cos(a), y, r, r * .9, min(y, .4), R, s, True, d * math.sin(a), False)
    for i in range(34): a = R.uniform(0, 6.28); r = R.uniform(.45, .85); drip(P, r * math.cos(a), 5.0, r * math.sin(a), R.uniform(.25, .95) * (1.15 - r), R.uniform(.025, .06), R.choice(('concrete', 'pad')))
    return [finish(P, 'pillar', floor=0, dist=.5, rays=24)]

TABLE = {'catwalk': (catwalk, Q(2.3, .35)), 'works_stair': (works_stair, Q(3.8, 1.6)), 'tube_exchanger': (tube_exchanger, Q(5.0, 2.5)), 'vehicle_gate': (vehicle_gate, {'q': VIEW((3.5, 3.2, 11), (0, 2.4, 0), 40)}), 'screw_lift': (screw_lift, {'q': VIEW((3, 3.4, 9), (0, 2.3, 0), 42)}), 'reaction_column': (reaction_column, {'q': VIEW((3, 4.2, 10), (0, 2.5, 0), 40)}), 'mineral_wall': (mineral_wall, Q(2.8, 1.25)), 'mineral_pillar': (mineral_pillar, {'q': VIEW((3, 3.4, 10), (0, 2.4, 0), 40)})}
if __name__ == '__main__': run(TABLE)

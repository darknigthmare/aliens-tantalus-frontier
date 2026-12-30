"""Aircraft of the project's own range (original designs, no film or game aircraft is copied): tilt-duct gunship, four-duct cargo
crane with its container, forward-swept interceptor. Kit: build_vehicles_colony.py."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_vehicles_uscm import *

def oval(P, st, slot, n=28, p=2.6, bev=0):
    """Smooth body: (z, half width, half height, centre y); p: squareness of the section."""
    f = lambda v: math.copysign(abs(v) ** (2 / p), v); o = loft('ov', [[(w * f(math.cos(i / n * math.tau)), y + h * f(math.sin(i / n * math.tau)), z) for i in range(n)] for z, w, h, y in st], slot); P.append(o); return o
def seams(P, st, zs, p=2.6, n=40):
    """Panel joints: thin dark hoops lying on an oval() body, with a row of fasteners beside each."""
    f = lambda v: math.copysign(abs(v) ** (2 / p), v)
    for z in zs:
        k = next(i for i in range(len(st) - 1) if st[i + 1][0] <= z <= st[i][0]); t = (st[k][0] - z) / (st[k][0] - st[k + 1][0]); w, h, y = [a + (b - a) * t for a, b in zip(st[k][1:], st[k + 1][1:])]
        q = [V3((w * f(math.cos(i / n * math.tau)), y + h * f(math.sin(i / n * math.tau)), z)) for i in range(n + 1)]; P.append(tube('sm', q, .007, 'dark', 4, 0)); P += [bolts('bo', [a + V3((0, 0, -.06))], (a - V3((0, y, z))), .011, 'steel', .01) for a in q[:-1:2]]
def wing(P, root, tip, t0, t1, slot, up=(0, 1, 0)):
    """Tapered aerofoil. root, tip: (point of the leading edge, chord)."""
    pr = [(0, 0), (.06, .5), (.3, 1), (.65, .7), (1, .08), (1, -.08), (.65, -.45), (.3, -.6), (.06, -.4)]; u = V3(up); R = [[V3(a) + V3((0, 0, -c * k)) + u * (t / 2 * h) for k, h in pr] for (a, c), t in ((root, t0), (tip, t1))]; P.append(loft('wg', R, slot)); return P[-1]
def duct(name, c, r, h, slot='clad', ring='orange'):
    """Ducted fan: pivot at its centre, so the whole duct tilts about X."""
    x, y, z = c; P = [ring_('du', [(r, -h * .5), (r * 1.03, -h * .54), (r * 1.1, -h * .4), (r * 1.17, h * .2), (r * 1.14, h * .46), (r * 1.06, h * .54), (r * 1.0, h * .44), (r * .985, 0)], slot, c, n=56), ring_('do', [(r * 1.165, h * .1), (r * 1.185, h * .1), (r * 1.185, h * .24), (r * 1.165, h * .24)], ring, c, n=56)]
    P += [bar('st', (x + r * .15 * math.cos(a), y - h * .34, z + r * .15 * math.sin(a)), (x + r * 1.02 * math.cos(a), y - h * .34, z + r * 1.02 * math.sin(a)), .03, h * .2, 'dark', .008) for a in [math.pi / 4 + i * math.pi / 2 for i in range(4)]]; P.append(lathe('hb', [(.04, -h * .62), (r * .17, -h * .4), (r * .19, -h * .05)], 'hull2', c, n=28))
    P += [box('vn', (r * 1.7, h * .22, .02), 'hull2', (x, y - h * .46, z + k * r * .36), bev=.006) for k in (-1, 0, 1)]; P.append(bolts('bo', [(x + r * 1.1 * math.cos(a), y - h * .4 , z + r * 1.1 * math.sin(a)) for a in [i / 24 * math.tau for i in range(24)]], (0, -1, 0), .014, 'steel', .012)); return finish(P, name, c, dist=.4, rays=24)
def rotor(name, c, r, k=7, hand=1):
    x, y, z = c; V, F = [], []
    for i in range(k):
        q = i / k * math.tau; a = len(V)
        for j in range(6):
            t = j / 5; rr = r * (.16 + .81 * t); ch = r * (.17 + .06 * math.sin(t * 3)); tw = hand * (.85 - .5 * t); sw = .16 * t * t
            for e, th in ((-1, 0), (0, .014), (1, 0), (0, -.01)): V.append(V3((x, y, z)) + Matrix.Rotation(q + hand * sw, 3, 'Y') @ V3((rr, e * ch / 2 * math.sin(tw) + th, e * ch / 2 * math.cos(tw))))
        F += [(a + j * 4 + m, a + j * 4 + (m + 1) % 4, a + j * 4 + 4 + (m + 1) % 4, a + j * 4 + 4 + m) for j in range(5) for m in range(4)] + [(a, a + 1, a + 2, a + 3), (a + 23, a + 22, a + 21, a + 20)]
    o = mesh('bl', V, F, 'dark', True); sharp(o, 50); return finish([o, lathe('sp', [(r * .19, -.03), (r * .19, .04), (r * .15, .11), (r * .07, .17), (.01, .19)], 'yellow', c, n=28)], name, c, dist=.3, rays=20)
def gear(name, x, y, z, r=.2, L=.7, twin=True):
    P = [cyl('gs', .06, L * .6, 'steel', (x, y - L * .3, z), n=18), cyl('go', .085, L * .5, 'white', (x, y - L * .22, z), n=20, bev=.012), bar('gb', (x, y - L * .15, z), (x, y - .02, z - L * .5), .05, .06, 'steel', .01), cyl('gx', .035, .34 if twin else .2, 'steel', (x, y - L + r, z), axis='x', n=14), bar('gf', (x, y - L * .55, z), (x, y - L + r, z), .1, .1, 'steel', .02)]
    for s in ((-1, 1) if twin else (0,)): P.append(ring_('gt', [(r * .55, -.06), (r * .92, -.06), (r, -.035), (r, .035), (r * .92, .06), (r * .55, .06)], 'rubber', (x + s * .13, y - L + r, z), axis='x', n=32)); P.append(cyl('gw', r * .57, .09, 'white', (x + s * .13, y - L + r, z), axis='x', n=24, bev=.01))
    return finish(P, name, (x, y, z), dist=.25, rays=20)
def bubble(name, P0, st, frames, slot='dark', n=22):
    """Canopy: half ovals (z, half width, sill y, height) of glass with hoops; hinged at the back."""
    H = lambda w, y, h, k=1: [(w * k * math.cos(a), y + h * k * math.sin(a)) for a in [math.pi * i / n for i in range(n + 1)]]; R = [[V3((a, b, z)) for a, b in H(w, y, h)] for z, w, y, h in st]; g = loft('cg', R, 'glass', closed=False, cap=False); P = [g]
    for i in frames: z, w, y, h = st[i]; P.append(tube('cf', [(a, b, z) for a, b in H(w, y, h, 1.01)], .035, slot, 8, 0))
    for s in (-1, 1): P.append(tube('cs', [(s * w, y, z) for z, w, y, h in st], .035, slot, 8, 0))
    return finish(P, name, P0, dist=.2, rays=8, strength=.4)

def gunship():
    """Petrel: slim tandem body, T-shaped stub wing carrying a large tilting duct at each end, ring tail."""
    P = []; oval(P, [(3.9, .06, .06, 1.35), (3.7, .3, .24, 1.36), (3.0, .52, .42, 1.45), (1.6, .66, .55, 1.6), (.0, .74, .78, 1.75), (-1.4, .7, .74, 1.8), (-2.6, .42, .46, 1.95), (-4.2, .2, .22, 2.1), (-5.2, .12, .14, 2.16)], 'clad'); seams(P, [(3.0, .52, .42, 1.45), (1.6, .66, .55, 1.6), (.0, .74, .78, 1.75), (-1.4, .7, .74, 1.8), (-2.6, .42, .46, 1.95), (-4.2, .2, .22, 2.1)], (2.95, -1.35, -2.55, -3.4))
    P.append(box('ck', (.78, .4, 2.3), 'dark', (0, 1.72, 1.6), bev=.08)); D = []
    for i, (z, y) in enumerate(((2.35, 1.93), (1.05, 2.22))): P.append(box('ct', (.92, .08, .95), 'interior', (0, y - .3, z + .15), bev=.03)); D.append(seat(f'seat_{i}', 0, y - .02, z, 'web', .44)); P.append(box('ip', (.7, .3, .16), 'interior', (0, y + .08, z + .66), (-.25, 0, 0), .04)); [P.append(box('is', (.18, .14, .01), 'screen', (x, y + .1, z + .575), (.25, 0, 0), 0)) for x in (-.2, .02)]; P.append(tube('sk', [(0, y - .26, z + .42), (0, y + .02, z + .36)], .016, 'dark', 8, 0)); P.append(lathe('sg', [(.018, 0), (.028, .05), (.024, .12), (.01, .14)], 'rubber', (0, y, z + .36), n=12))
    can = bubble('canopy', (0, 2.42, .25), [(3.3, .1, 1.8, .06), (3.05, .34, 1.8, .4), (2.5, .46, 1.84, .8), (1.75, .5, 1.95, .98), (1.0, .51, 2.1, 1.06), (.5, .48, 2.28, .72), (.15, .4, 2.42, .26)], (1, 3, 5)); oval(P, [(.55, .3, .2, 2.5), (.2, .44, .4, 2.5), (-.6, .5, .42, 2.5), (-1.7, .4, .32, 2.4), (-2.5, .16, .14, 2.3)], 'hull2', p=3)
    for s in (-1, 1): P.append(ring_('in', [(.15, .56), (.21, .56), (.22, .3), (.15, .3)], 'orange', (s * .24, 2.6, 0), axis='z', n=24)); P.append(cyl('ii', .15, .02, 'dark', (s * .24, 2.6, .42), axis='z', n=24)); P.append(cyl('ex', .13, .5, 'gun', (s * .3, 2.42, -2.0), (0, s * .3, 0), axis='z', n=22))
    X = 2.45; R = 1.02; n = []
    for s in (-1, 1):
        wing(P, ((s * .5, 2.1, .7), 1.5), ((s * (X - R * 1.12), 2.2, .5), 1.0), .3, .22, 'clad'); P.append(cyl('tr', .1, .3, 'steel', (s * (X - R * 1.12), 2.17, 0), axis='x', n=24, bev=.015)); n += [duct('nacelle_l' if s > 0 else 'nacelle_r', (s * X, 2.17, 0), R, .62), rotor('rotor_l' if s > 0 else 'rotor_r', (s * X, 2.22, 0), R * .97, 7, s)]
        for x, k in ((.98, 0),):                                    # stores under the stub wing
            P.append(box('py', (.07, .26, .7), 'hull2', (s * x, 1.92, -.05), bev=.015)); P.append(cyl('rp', .21, 1.3, 'clad', (s * x, 1.62, -.05), axis='z', n=10, bev=.03)); P += [cyl('rt', .045, .02, 'dark', (s * x + .125 * math.cos(a), 1.62 + .125 * math.sin(a), .605), axis='z', n=14) for a in [i / 6 * math.tau for i in range(6)]]; P.append(cyl('rt', .045, .02, 'dark', (s * x, 1.62, .605), axis='z', n=14))
        W = Wall((s * .7, 1.75, -.7), (0, 0, -s), (0, 1, 0), P); hatch(W, 0, -.05, .7, .5, 'clad', .02); W.P += text('P-05', (s * .7 if s > 0 else -.53, 1.72, -1.5 if s > 0 else -2.2), (-.233, 0, -s), (0, 1, 0), .22, 'white', thick=.05); lamp(P, s * .34, 1.12, 2.7, .06)
    P.append(ring_('tl', [(.62, -.2), (.66, -.22), (.7, 0), (.68, .2), (.62, .2)], 'orange', (0, 2.16, -5.25), axis='z', n=48)); [P.append(bar('tv', (0, 2.16, -5.25), (.63 * math.cos(a), 2.16 + .63 * math.sin(a), -5.25), .04, .36, 'clad', .012, (1, 0, 0) if i % 2 == 0 else (0, 1, 0))) for i, a in enumerate([q * math.pi / 2 for q in range(4)])]; P.append(prism('fn', [(-3.3, 2.0), (-5.0, 2.1), (-5.4, 3.4), (-5.05, 3.4)], .07, 'clad', 'x', bev=.02)); lamp(P, 0, 3.4, -5.32, .05, -1, 'red'); rail(P, (0, 2.8, -1.3), (0, 3.3, -1.5), r=.01)
    G = [lathe('gt', [(.05, -.3), (.24, -.2), (.28, -.04), (.28, .02)], 'hull2', (0, 1.02, 2.95), n=30), box('gm', (.22, .22, .4), 'dark', (0, .84, 3.05), bev=.04)]; [G.append(cyl('gb', .022, 1.1, 'gun', (.05 * math.cos(a), .82 + .05 * math.sin(a), 3.7), axis='z', n=12)) for a in (0, 2.1, 4.2)]; G += [cyl('gc', .085, .06, 'gun', (0, .82, z), axis='z', n=20, bev=.008) for z in (3.5, 4.2)]; gun = finish(G, 'gun', (0, 1.02, 2.95), dist=.3, rays=24)
    return close(P) + [can, gun] + n + D + [gear('gear_0', 0, 1.1, 2.1, .2, 1.09), gear('gear_1', .55, 1.2, -1.1, .24, 1.19, False), gear('gear_2', -.55, 1.2, -1.1, .24, 1.19, False)]

def lifter():
    """Stork: crane aircraft; thin truss spine, round glazed cab, four ducts on arms, container slung between tall legs."""
    P, G = [], []; H = 3.9; c4 = [(s * .42, H + e * .4) for s, e in ((1, 1), (-1, 1), (-1, -1), (1, -1))]; Z = [3.2 - i * .86 for i in range(10)]
    P += [bar('lg', (a, b, 3.3), (a, b, -4.7), .12, .12, 'yellow', .02) for a, b in c4]
    for i, z in enumerate(Z):
        P += [bar('tx', (*c4[k], z), (*c4[(k + 1) % 4], z), .07, .07, 'dark', .01) for k in range(4)]
        if i < 9: P += [bar('td', (*c4[k], z if (i + k) % 2 else z - .86), (*c4[(k + 1) % 4], z - .86 if (i + k) % 2 else z), .05, .05, 'dark', .008) for k in (0, 1, 2, 3)]
    P += [cyl('tk', .27, 2.6, 'white', (0, H, 1.2), axis='z', n=28, bev=.1), cyl('tk', .27, 2.6, 'white', (0, H, -2.6), axis='z', n=28, bev=.1)]; shell(P, [(-1.1, .55, H + .3, H + 1.1, .1, .2), (.6, .6, H + .3, H + 1.2, .1, .24), (.9, .5, H + .4, H + 1.0, .1, .2)], 'white', .04, 3); front(P, 0, H + .72, .9).slats(0, 0, .7, .36, 6, 'dark', 0, .05); [P.append(cyl('ex', .13, .6, 'gun', (s * .28, H + .78, -1.3), axis='z', n=22, bev=.02)) for s in (-1, 1)]; hatch(side(P, 1, .59, H + .7, -.2), 0, 0, .8, .4, 'white'); hatch(side(P, -1, .59, H + .7, -.2), 0, 0, .8, .4, 'white')
    y = H - 1.35; D = cab(P, G, (.72, 5.0, .95, 3.35, y), (.88, 5.35, 1.02, 3.35, y + .72), (.66, 4.75, .84, 3.4, y + 1.62), 'white', 'orange', seats=(.4, -.4), wheel=.4, sz=4.15, w=.085); P.append(box('nk', (.9, .5, .5), 'dark', (0, H - .1, 3.15), bev=.06)); [lamp(P, s * .5, y + .3, 5.2, .08) for s in (-1, 1)]; pane(G, [(.6, y - .05, 5.05), (.6, y - .05, 5.02), (-.6, y - .05, 5.02), (-.6, y - .05, 5.05)]); chevrons(front(P, 0, y + .06, 5.06), 0, 0, 1.0, .1, 0, 7)
    n = []; j = 0
    for z in (2.3, -3.6):
        for s in (1, -1):
            c = (s * 2.75, H + .35, z); P.append(bar('ar', (s * .42, H + .05, z), (s * (2.75 - 1.05 * 1.14), H + .33, z), .34, .22, 'white', .05)); P.append(bar('ab', (s * .42, H - .4, z), (s * 1.5, H + .2, z), .08, .08, 'dark', .015)); P.append(cyl('tr', .13, .2, 'steel', (s * 1.55, H + .33, z), axis='x', n=24, bev=.015)); n += [duct(f'nacelle_{j}', c, 1.05, .56, 'white', 'yellow'), rotor(f'rotor_{j}', (c[0], c[1] + .04, c[2]), 1.02, 5, s if j < 2 else -s)]; j += 1
    L = []
    for i, (z, s) in enumerate([(z, s) for z in (2.3, -3.6) for s in (1, -1)]):
        a, b = V3((s * .5, H - .3, z)), V3((s * 1.75, .3, z)); A = [bar('lg', a, a.lerp(b, .55), .2, .26, 'yellow', .04), bar('lh', a.lerp(b, .5), b, .11, .14, 'steel', .02), cyl('lp', .13, .34, 'dark', a, axis='z', n=20, bev=.015)]; ram(A, (s * .5, H - .3, z + .28), a.lerp(b, .5) + V3((0, 0, .12)), .05); A += [box('sk', (.34, .1, .95), 'dark', (s * 1.78, .07, z), (0, 0, 0), .04), box('sj', (.16, .2, .3), 'steel', (s * 1.76, .2, z), bev=.03)]; L.append(finish(A, f'leg_{i}', a, dist=.3, rays=20))
    for z in (.9, -2.2): P.append(cyl('wn', .16, .7, 'gun', (0, H - .55, z), axis='x', n=26, bev=.02)); [P.append(box('wb', (.06, .4, .36), 'hull2', (s * .36, H - .5, z), bev=.02)) for s in (-1, 1)]
    C = [box('cb', (2.1, 1.85, 4.6), 'clad', (0, 1.55, -.65), bev=.04)]
    for s in (-1, 1): side(C, s, 1.05, .72, -.65).corr(-2.1, 0, 2.1, 1.66, 'clad', .3, .05); [C.append(box('cp', (.16, 2.0, .16), 'orange', (s * 1.03, 1.55, z), bev=.02)) for z in (1.6, -2.9)]; [C.append(box('ce', (.16, .14, 4.5), 'orange', (s * 1.03, yy, -.65), bev=.02)) for yy in (.62, 2.48)]
    W = back(C, 0, 1.55, -2.95); [W.box(k * .46, 0, .84, 1.6, 0, .05, 'clad', .02) for k in (-1, 1)]; [C.append(tube('lb', [(x, .78, -3.05), (x, 2.32, -3.05)], .022, 'steel', 8, 0)) for x in (-.6, -.25, .25, .6)]; C += text('S-09', (1.13, 1.7, .3), (0, 0, -1), (0, 1, 0), .42, 'white', thick=.02); C += [cyl('cb', .014, 1.05, 'steel', (s * .8, 2.98, z), (0, 0, s * .6), n=8) for s in (-1, 1) for z in (.9, -2.2)]; box_ = finish(C, 'cargo', (0, 3.35, -.65), dist=.4, rays=24)
    return close(P, G) + [box_] + n + L + D

def interceptor():
    """Shrike: needle nose, forward-swept wings, two canted fins, square twin nozzles; white with an orange spine."""
    P = []; oval(P, [(6.6, .03, .03, 1.5), (6.0, .16, .13, 1.52), (4.8, .38, .33, 1.58), (3.0, .56, .5, 1.68), (1.2, .7, .52, 1.72), (-1.5, .8, .5, 1.72), (-4.0, .74, .42, 1.74), (-4.9, .62, .34, 1.74)], 'white'); seams(P, [(6.0, .16, .13, 1.52), (4.8, .38, .33, 1.58), (3.0, .56, .5, 1.68), (1.2, .7, .52, 1.72), (-1.5, .8, .5, 1.72), (-4.0, .74, .42, 1.74)], (5.6, 4.75, 1.1, -.4, -2.2, -3.8)); P.append(cyl('pt', .02, .9, 'steel', (0, 1.5, 6.95), axis='z', n=10)); oval(P, [(1.2, .2, .1, 2.2), (.4, .3, .22, 2.16), (-1.8, .28, .2, 2.12), (-4.4, .1, .1, 2.05)], 'orange')
    for s in (-1, 1):
        R = [[(s * (x + a), y + b, z) for a, b in ((-.3, -.36), (.26, -.36), (.36, -.24), (.36, .2), (.24, .32), (-.3, .32))] for z, x, y in ((2.3, 1.0, 1.55), (1.4, 1.02, 1.58), (-1.5, .98, 1.66), (-4.6, .7, 1.72))]; o = loft('it', R, 'white', smooth=False); bevel(o, .03, 2); P.append(o); P.append(plate('id', [V3((s * (1.0 + a * .82), 1.55 + b * .82, 2.32)) for a, b in ((-.3, -.36), (.3, -.36), (.36, .2), (.24, .32), (-.3, .32))], .02, 'dark', 0)); o = P[-2]
        wing(P, ((s * 1.2, 1.62, -.6), 2.7), ((s * 4.3, 1.72, 1.1), 1.05), .26, .1, 'white'); P.append(bar('wl', (s * 1.4, 1.64, -.44), (s * 4.25, 1.725, 1.09), .05, .06, 'orange', .01)); wing(P, ((s * .7, 1.75, 3.5), 1.0), ((s * 1.95, 1.85, 3.35), .4), .1, .04, 'orange'); wing(P, ((s * .82, 1.95, -2.7), 1.9), ((s * 1.62, 3.55, -4.0), .85), .16, .07, 'white', (s * .9, -.45, 0)); wing(P, ((s * .95, 1.66, -3.6), 1.2), ((s * 2.3, 1.62, -4.5), .6), .1, .05, 'white'); P += [cyl('tp', .06, 1.4, 'hull2', (s * 4.33, 1.72, .7), axis='z', n=16, bev=.02), lathe('tn', [(.06, 0), (.045, .1), (.01, .2)], 'red' if s > 0 else 'yellow', (s * 4.33, 1.72, 1.4), axis='z', n=16)]
        for x in (2.1, 3.1): P += [box('py', (.06, .2, .7), 'hull2', (s * x, 1.5, -.6), bev=.015), cyl('ms', .09, 2.0, 'clad', (s * x, 1.36, -.5), axis='z', n=20), lathe('mn', [(.09, 0), (.075, .14), (.04, .28), (.01, .34)], 'dark', (s * x, 1.36, .5), axis='z', n=20)] + [box('mf', (.42, .012, .24), 'hull2', (s * x, 1.36, z), (0, 0, q), .003) for z in (-1.34, .1) for q in (.785, -.785)]
        R = lambda z, k: [(s * .42 + a * .33 * k, 1.74 + b * .3 * k, z) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; V = [p for q in (R(-4.6, 1), R(-5.5, .82), R(-5.5, .7), R(-4.7, .84)) for p in q]; o = mesh('nz', V, [(k * 4 + i, k * 4 + (i + 1) % 4, (k + 1) % 4 * 4 + (i + 1) % 4, (k + 1) % 4 * 4 + i) for k in range(4) for i in range(4)], 'gun'); P.append(bevel(o, .012, 1)); P.append(box('nh', (.52, .46, .03), 'dark', (s * .42, 1.74, -4.8), bev=0)); P += [box('nl', (.46, .02, .5), 'dark', (s * .42, 1.74 + e * .29, -5.1), (e * .1, 0, 0), .005) for e in (-1, 1)]
        W = top(P, s * .95, 1.935, -.6); W.slats(0, 0, .3, .7, 6, 'dark', 0, .03); W = side(P, s, 1.38, 1.56, .6); W.P += text('F-27', W.at(-.36, -.1, -.02), W.r, W.u, .22, 'dark', thick=.03); P += [bar('fl', (s * 1.5, 1.68, -2.35), (s * 3.9, 1.73, -.42), .012, .02, 'dark', 0), bar('fl', (s * 2.7, 1.62, -1.2), (s * 2.7, 1.79, -1.5), .012, .02, 'dark', 0)]; hatch(side(P, s, 1.38, 1.6, -.6), 0, 0, .6, .3, 'white', -.01); hatch(side(P, s, 1.3, 1.62, 1.6), 0, 0, .5, .26, 'white', .03); [P.append(box('gd', (.03, .5, .9), 'white', (s * (1.0 + e * .24), 1.02, -1.6), (0, 0, e * s * .15), .01)) for e in (-1, 1)]; P.append(cyl('gn', .05, .5, 'gun', (s * .52, 1.42, 3.6), axis='z', n=16)); P.append(prism('vt', [(-3.0, 1.32), (-4.5, 1.4), (-4.4, .95), (-3.7, .98)], .05, 'white', 'x', (s * .7, 0, 0), bev=.015))
    P.append(box('cw', (.72, .3, 1.9), 'dark', (0, 1.98, 3.0), bev=.06)); st = seat('seat_0', 0, 2.02, 2.65, 'web', .42); P += [box('ip', (.62, .24, .2), 'interior', (0, 2.1, 3.42), (-.3, 0, 0), .04), box('is', (.2, .13, .01), 'screen', (-.12, 2.12, 3.305), (.3, 0, 0), 0), box('is', (.2, .13, .01), 'screen', (.12, 2.12, 3.305), (.3, 0, 0), 0), tube('sk', [(0, 1.84, 3.1), (0, 2.08, 3.04)], .016, 'dark', 8, 0), lathe('sg', [(.018, 0), (.028, .05), (.024, .12), (.01, .14)], 'rubber', (0, 2.06, 3.04), n=12)]
    can = bubble('canopy', (0, 2.18, 1.25), [(4.55, .04, 1.86, .04), (4.2, .24, 1.88, .3), (3.7, .36, 1.94, .62), (3.0, .41, 2.02, .86), (2.3, .4, 2.08, .84), (1.7, .32, 2.12, .5), (1.2, .2, 2.16, .14)], (2, 5))
    return close(P) + [can, st, gear('gear_0', 0, 1.25, 3.6, .24, 1.24), gear('gear_1', 1.0, 1.3, -1.6, .3, 1.29, False), gear('gear_2', -1.0, 1.3, -1.6, .3, 1.29, False)]

TABLE = {'petrel_gunship': (gunship, Q3(15, 6, 1.7)), 'stork_lifter': (lifter, Q3(18, 5.5, 2.4)), 'shrike_interceptor': (interceptor, Q3(17.5, 6.5, 1.5))}
if __name__ == '__main__': run(TABLE)

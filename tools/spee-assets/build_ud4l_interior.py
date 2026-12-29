"""UD-4L interior studies: tandem cockpit in the exterior model frame, plus a standalone hold.
Cockpit follows Ron Cobb's two "Drop Ship Cockpit" drawings (1985). The hold uses a separate
floor-zero frame; its supplied walls, deployed seats and proportions are project interpretations.
It has not been registered inside models/ud4l.glb or validated for a full-scale M577.
Run tools/spee-preview/audit-ud4l-cargo-clearance.mjs to measure the shipped geometry."""
from build_interiors import *
from build_apc import bar, bolts, grille

def at(P, k, M):
    """Move everything appended since index k by the matrix M."""
    for o in P[k:]: o.matrix_world = M @ o.matrix_world
def T(x=0, y=0, z=0, yaw=0, pitch=0, s=1): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(yaw, 4, 'Y') @ Matrix.Rotation(pitch, 4, 'X') @ Matrix.Scale(s, 4)
def rivets(P, a, b, n, up, r=.007, slot='steel'):
    a, b = Vector(a), Vector(b); P.append(bolts('rv', [a.lerp(b, (i + .5) / n) for i in range(n)], up, r, slot, r * .6))
def coil(P, a, b, r, turns, t, slot='rubber', n=8):
    """Spring or corrugated hose seen as a helix between two points."""
    a, b = Vector(a), Vector(b); d = b - a; q = d.normalized().to_track_quat('Z', 'Y'); P.append(tube('co', [a + d * (i / (turns * n)) + q @ Vector((r * math.cos(i / n * math.tau), r * math.sin(i / n * math.tau), 0)) for i in range(int(turns * n) + 1)], t, slot, 6, 0))
def hose(P, pts, r, slot='rubber', ring=.03, seg=10):
    """Ribbed hose: a curve sampled evenly, radius alternating at every rib."""
    p = [Vector(q) for q in pts]; C = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]; m = max(2, int((c - b).length / ring)) * 2
        for k in range(m): t = k / m; C.append(((b * 2) + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) / 2)
    C.append(p[-1]); R = []
    for i, c in enumerate(C):
        q = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized().to_track_quat('Z', 'Y'); rr = r if i % 2 else r * .78; R.append([c + q @ Vector((rr * math.cos(k / seg * math.tau), rr * math.sin(k / seg * math.tau), 0)) for k in range(seg)])
    P.append(loft('hs', R, slot))
def switches(f, u, v, nx, ny, p=.028, n=0, guard=.0):
    """Toggle switches in rows; every third row under a red guard if asked."""
    for i in range(nx):
        for j in range(ny):
            x, y = u + (i - (nx - 1) / 2) * p, v + (j - (ny - 1) / 2) * p * 1.25; f.box(x, y, p * .6, p * .75, n, n + .003, 'steel', 0); f.add(cyl('sw', p * .11, p * .55, 'white' if (i + j) % 5 else 'red', f.at(x, y + p * .12, n + p * .22), n=6)).matrix_world = Matrix.Translation(f.at(x, y + p * .12, n + p * .22)) @ (f.n + f.u * .5).to_track_quat('Y', 'X').to_matrix().to_4x4()
def dial(f, u, v, r, n=0):
    o = lathe('dl', [(r, 0), (r, .012), (r * .82, .014), (r * .8, .006), (.001, .006)], 'dark', n=20); o.matrix_world = Matrix.Translation(f.at(u, v, n)) @ f.n.to_track_quat('Y', 'X').to_matrix().to_4x4(); f.P.append(o); f.beam((u, v), (u + r * .5, v + r * .4), r * .1, .002, 'white', n + .007, 0); [f.box(u + r * .68 * math.cos(a), v + r * .68 * math.sin(a), r * .1, r * .1, n + .006, n + .009, 'white', 0) for a in (-.6, .3, 1.2, 2.0, 2.9, 3.8)]
def scr(f, u, v, w, h, n=0, d=.03, slot='hull2'):
    r = oct_(u, v - h / 2, w, h, min(w, h) * .08); f.ring(r, min(w, h) * .1, n, n + d, slot, min(w, h) * .04); f.poly(inset(r, min(w, h) * .12), n, n + d * .3, 'screen', 0)

def pilot_seat(P, slot='hull2'):
    """Cobb's seat: pan, segmented back, headrest of two dark pads round a pale strip, side frame, four-point harness. Origin: middle of the pan, y = 0 floor."""
    k = len(P); w = .44
    bx(P, .34, .2, .36, 'dark', 0, .1, .02, .02); bx(P, w, .07, .46, slot, 0, .24, .03, .02); bx(P, w - .06, .07, .42, 'cloth', 0, .3, .04, .03); bx(P, w - .1, .05, .1, 'cloth', 0, .315, .25, .024)
    for i, (y, h, d) in enumerate(((.42, .15, .07), (.58, .15, .075), (.735, .14, .07))): bx(P, w - .1, h, d, 'cloth', 0, y, -.165 - i * .012, .025, (-.1, 0, 0)); [bx(P, .045, h * .95, d + .03, 'cloth', s * (w / 2 - .045), y, -.15 - i * .012, .018, (-.1, 0, s * -.0)) for s in (-1, 1)]
    bx(P, w, .66, .04, slot, 0, .56, -.215, .015, (-.1, 0, 0)); bx(P, w - .12, .24, .06, slot, 0, .95, -.235, .03)
    for s in (-1, 1): bx(P, .105, .2, .05, 'rubber', s * .085, .955, -.195, .02)
    bx(P, .05, .2, .045, 'white', 0, .955, -.193, .012); bx(P, .09, .02, .05, 'red', 0, 1.08, -.235, .005)
    for s in (-1, 1):
        rod(P, 'steel', .012, (s * w / 2, .24, .22), (s * (w / 2 + .012), .3, -.1), (s * (w / 2 + .012), .84, -.215), (s * .16, 1.02, -.26)); bx(P, .025, .1, .3, slot, s * (w / 2 + .01), .32, .02, .01); bx(P, .055, .035, .26, 'rubber', s * (w / 2 + .03), .47, .0, .014); bx(P, .03, .12, .04, 'hull', s * (w / 2 + .03), .4, -.08, .006)
        P.append(plate('hr', [(s * .1, .86, -.17), (s * .055, .86, -.17), (s * .03, .36, -.105), (s * .075, .36, -.1)], .006, 'web', 0)); P.append(plate('hl', [(s * .17, .345, .0), (s * .17, .345, .045), (s * .03, .355, .04), (s * .03, .355, -.0)], .006, 'web', 0)); bx(P, .05, .03, .008, 'steel', s * .068, .62, -.118, .003)
    P.append(cyl('bk', .032, .015, 'steel', (0, .362, .02), n=14)); return P[k:]

def grip(P, x, y, z, slot='dark'):
    """Control stick: gaiter, shaft, shaped grip with trigger and hat."""
    P.append(lathe('ga', [(.055, 0), (.05, .012), (.04, .016), (.042, .026), (.03, .03), (.031, .04), (.016, .046)], 'rubber', (x, y, z), n=16)); P.append(cyl('sh', .011, .1, 'steel', (x, y + .08, z), n=10)); P.append(loft('gr', [[(x + a * w, yy, z + dz + b * d) for a, b in ((1, .3), (.7, 1), (-.7, 1), (-1, .3), (-.8, -1), (.8, -1))] for yy, w, d, dz in ((y + .11, .017, .02, 0), (y + .15, .021, .026, .002), (y + .2, .018, .024, .006), (y + .235, .024, .03, .012), (y + .25, .02, .024, .014))], slot))
    bx(P, .012, .03, .012, 'red', x, y + .222, z + .046, .003, (.4, 0, 0)); P.append(cyl('ht', .008, .012, 'white', (x, y + .255, z + .012), n=10)); return P

def ud4l_cockpit():
    """In the ship's own frame: nose +Z, front seat at z 5.35, rear seat .27 m higher at z 4.62. Canopy bars run along the panes of models/ud4l.glb."""
    P = []; W = .47
    # Tub: floor steps, slanting side walls, sills.
    bx(P, .84, .03, 1.3, 'dark', 0, 2.035, 5.5, 0); bx(P, .84, .3, .9, 'hull2', 0, 2.2, 4.42, .01); f = Wall((0, 2.052, 5.5), (1, 0, 0), (0, 0, -1), P); [f.box(0, -.5 + i * .1, .5, .035, 0, .006, 'steel', 0) for i in range(11)]
    for s in (-1, 1):
        w = Wall((s * W, 2.05, 5.1), (0, 0, s), (0, 1, 0), P); w = Wall((s * W, 2.05, 5.1), (0, 0, -s), (0, 1, 0), P) if w.n.x * s > 0 else w; u = lambda z: (Vector((0, 0, z)) - Vector((0, 0, 5.1))).dot(w.r)
        w.poly([(min(u(6.15), u(4.1)), 0), (max(u(6.15), u(4.1)), 0), (max(u(6.15), u(4.1)), .74), (min(u(6.15), u(4.1)), .74)], -.03, 0, 'hull', 0)
        for z in (5.95, 5.7, 5.45, 5.2, 4.95, 4.7, 4.45): w.box(u(z), .37, .035, .72, 0, .02, 'hull2', .004)
        for a, b in ((5.83, .2), (5.3, .22), (4.82, .2), (4.57, .2)): w.box(u(a), .22, b, .24, 0, .012, 'hull', .006, .01); w.slats(u(a), .5, b * .8, .12, 5, 'dark', .0, .015)
        # Side consoles, one per seat, tops tilted to the crew.
        for z0, z1, y in ((5.78, 5.12, 2.5), (4.95, 4.3, 2.77)):
            P.append(hull('sc', [(s * x, yy, z) for z in (z0, z1) for x, yy in ((W, y + .05), (W, y - .26), (W - .13, y - .26), (W - .17, y - .02), (W - .165, y))], 'hull2', .008, 1)); g = Wall((s * (W - .083), y + .026, (z0 + z1) / 2), (-1 if s > 0 else 1, 0, 0) if False else (0, 0, -1) if s < 0 else (0, 0, 1), (s * .165, .05, 0), P)
            if g.n.y < 0: g = Wall(g.o, -g.r, g.u, P)
            g.box(0, 0, .6, .15, 0, .004, 'dark', .002); keys(g, -.19, .02, 6, 4, .019, .017, 'white', 'yellow', .004); switches(g, .02, .02, 4, 3, .026, .004); g.box(.17, .025, .1, .07, .004, .01, 'screen', 0); [g.box(-.25 + i * .02, -.058, .013, .013, .004, .008, ('red', 'yellow', 'white', 'lamp')[i % 4], 0) for i in range(22)]; dial(g, .25, .02, .028, .004)
            h = Wall((s * (W - .15), y - .14, (z0 + z1) / 2), (0, 0, s), (0, 1, 0), P); h = Wall(h.o, -h.r, h.u, P) if h.n.x * s > 0 else h; h.slats(-.12, 0, .22, .14, 6, 'dark', 0, .012); h.box(.14, 0, .2, .14, 0, .012, 'hull', .005, .008); h.box(.14, .03, .12, .03, .012, .014, 'yellow', 0)
        rod(P, 'rubber', .016, (s * (W - .03), 2.85, 4.3), (s * (W - .03), 2.8, 4.9), (s * (W - .03), 2.56, 5.2), (s * (W - .02), 2.56, 5.9)); bx(P, .06, .05, 2.0, 'hull2', s * (W + .0), 2.8, 5.1, .01, (.08, 0, 0))
    # Front board: hood, central scope housing, two tubes, dials.
    P.append(hull('gs', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((.33, 2.84, 6.12), (.4, 2.62, 6.16), (.38, 2.86, 5.86), (.4, 2.8, 5.84), (.42, 2.6, 5.98))], 'hull2', .012, 1)); f = Wall((0, 2.62, 5.94), (-1, 0, 0), (0, .19, -.09), P); f.box(0, .0, .76, .3, -.02, .01, 'dark', .006)
    for x in (-.24, .24): scr(f, x, .03, .2, .16, .01, .025); keys(f, x, -.09, 6, 1, .02, .018, 'white', 'red', .01)
    scr(f, 0, -.05, .14, .12, .01, .025); [dial(f, x, .08, .03, .01) for x in (-.1, 0, .1)]; [dial(f, x, .01, .02, .01) for x in (-.1, .1)]; switches(f, 0, -.128, 9, 1, .024, .01)
    P.append(hull('ce', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((.13, 2.5, 6.0), (.15, 2.08, 6.1), (.1, 2.42, 5.72), (.11, 2.08, 5.8))], 'hull', .012, 1)); g = Wall((0, 2.34, 5.755), (-1, 0, 0), (0, 1, .1), P); keys(g, 0, .02, 5, 5, .024, .018, 'white', 'yellow', .002); g.box(0, -.14, .15, .08, 0, .012, 'hull2', .004); g.slats(0, -.14, .12, .06, 4, 'dark', .01, .008)
    # Sighting head on the hood (Cobb: housing with a round pivot and a folding frame).
    for s in (-1, 1): P.append(hull('sh', [(s * x, y, z) for x, y, z in ((.13, 2.87, 6.13), (.36, 2.83, 6.12), (.13, 2.9, 5.87), (.35, 2.88, 5.85), (.13, 2.8, 6.13), (.38, 2.78, 5.85), (.15, 2.915, 5.94), (.3, 2.89, 5.93))], 'hull2', .012, 1))
    P.append(cyl('pv', .078, .13, 'hull', (0, 2.9, 6.0), axis='z', n=28, bev=.01)); P.append(prism('fl', [(-.125, 2.87), (-.125, 2.895), (-.07, 2.915), (-.04, 2.96), (0, 2.972), (.04, 2.96), (.07, 2.915), (.125, 2.895), (.125, 2.87)], .022, 'steel', 'z', (0, 0, 6.075), bev=.004, seg=1)); P.append(cyl('ln', .036, .05, 'dark', (0, 2.905, 6.09), axis='z', n=22, bev=.006)); P.append(cyl('ln', .026, .054, 'glass', (0, 2.905, 6.09), axis='z', n=22)); P.append(bolts('fb', [(x, 2.884, 6.086) for x in (-.11, -.085, .085, .11)] + [(-.045, 2.935, 6.086), (.045, 2.935, 6.086)], (0, 0, 1), .007, 'dark', .005)); bx(P, .2, .07, .07, 'hull', 0, 2.835, 6.13, .01)
    for s in (-1, 1): P.append(bar('hf', (s * .1, 2.97, 5.93), (s * .105, 3.14, 5.8), .014, .02, 'steel', .003)); bx(P, .035, .08, .05, 'hull2', s * .1, 2.95, 5.93, .006)
    P.append(bar('hf', (-.1, 3.14, 5.8), (.1, 3.14, 5.8), .014, .018, 'steel', .003)); P.append(bar('hf', (-.1, 2.985, 5.915), (.1, 2.985, 5.915), .014, .018, 'steel', .003))
    bx(P, .96, .74, .02, 'hull2', 0, 2.4, 6.17, 0); f = Wall((0, 2.05, 6.155), (-1, 0, 0), (0, 1, 0), P); [f.box(x, .3, .2, .4, 0, .012, 'hull', .005, .01) for x in (-.32, .32)]; [hose(P, [(x, 2.75, 6.1), (x * 1.1, 2.5, 6.12), (x * .9, 2.2, 6.12), (x, 2.05, 6.1)], .016) for x in (-.4, -.17, .17, .4)]
    # Pedals.
    for s in (-1, 1): bx(P, .085, .12, .02, 'steel', s * .22, 2.2, 6.0, .006, (.5, 0, 0)); [bx(P, .08, .008, .008, 'rubber', s * .22, 2.17 + i * .02, 5.982 + i * .011, 0, (.5, 0, 0)) for i in range(4)]; P.append(bar('pd', (s * .22, 2.19, 6.0), (s * .22, 2.08, 6.12), .02, .02, 'hull2', .004))
    # Seats.
    k = len(P); pilot_seat(P); at(P, k, T(0, 2.05, 5.32)); k = len(P); pilot_seat(P); at(P, k, T(0, 2.35, 4.58))
    # Board of the rear seat, carried on the frame behind the front headrest: round scope, tube, keys, magazine of relays (top of Cobb's front view).
    bx(P, .8, .3, .1, 'hull2', 0, 3.02, 5.02, .015); f = Wall((0, 3.02, 4.968), (-1, 0, 0), (0, 1, 0), P); f.box(0, 0, .76, .26, 0, .008, 'dark', .004); scr(f, .12, .01, .2, .17, .008, .02); dial(f, -.1, .02, .075, .008); P.append(cyl('ls', .05, .02, 'glass', f.at(-.1, .02, .016), axis='z', n=24)); keys(f, .3, .03, 4, 5, .02, .022, 'white', 'yellow', .008); f.slats(-.28, .04, .14, .1, 6, 'hull', .008, .012); keys(f, -.28, -.07, 5, 2, .02, .016, 'yellow', 'red', .008); switches(f, .02, -.105, 10, 1, .026, .008); bx(P, .1, .5, .06, 'hull', .3, 2.62, 5.03, .01); bx(P, .1, .5, .06, 'hull', -.3, 2.62, 5.03, .01)
    b = Wall((0, 3.03, 5.075), (1, 0, 0), (0, 1, 0), P); b.box(-.2, 0, .3, .22, 0, .015, 'hull', .006, .01); b.slats(.2, 0, .26, .18, 7, 'dark', 0, .015); hose(P, [(.1, 3.12, 5.08), (.2, 3.16, 5.12), (.34, 3.05, 5.12), (.4, 2.75, 5.1)], .018)
    # Rear bulkhead with its rounded door panel, extinguisher, oxygen boxes.
    P.append(hull('bh', [(s * x, y, z) for s in (-1, 1) for x, y in ((.5, 2.05), (.5, 3.3), (.38, 3.72)) for z in (4.13, 4.17)], 'hull', .006, 1)); f = Wall((0, 2.35, 4.17), (1, 0, 0), (0, 1, 0), P); f.ring(oct_(0, .12, .6, 1.12, .1), .035, 0, .03, 'hull2', .01); f.box(0, .98, .4, .12, 0, .02, 'hull2', .008); f.box(0, 1.27, .5, .08, 0, .05, 'hull2', .01); keys(f, 0, 1.27, 12, 1, .024, .022, 'white', 'red', .05)
    for s in (-1, 1): bx(P, .1, .22, .1, 'hull2', s * .4, 3.18, 4.24, .012); g = FR((s * .4, 3.18, 4.29), P); g.slats(0, .04, .07, .08, 5, 'dark', 0, .01); g.box(0, -.06, .06, .05, 0, .008, 'yellow' if s > 0 else 'white', .002); hose(P, [(s * .4, 3.07, 4.24), (s * .42, 2.95, 4.26), (s * .41, 2.85, 4.4), (s * .36, 2.82, 4.55)], .02)
    P.append(cyl('ex', .038, .26, 'red', (-.42, 2.62, 4.24), n=18, bev=.012)); P.append(cyl('ex', .016, .05, 'steel', (-.42, 2.77, 4.24), n=10)); bx(P, .09, .02, .03, 'dark', -.42, 2.66, 4.24, .003)
    # Overhead panel over the rear seat, reading light, grab bars.
    f = Wall((0, 3.715, 4.6), (1, 0, 0), (0, .06, 1), P); f = Wall(f.o, -f.r, f.u, P) if f.n.y > 0 else f; f.box(0, 0, .5, .56, -.03, 0, 'hull2', .008); f.box(0, .0, .44, .5, 0, .008, 'dark', .003); [switches(f, x, y, 5, 3, .027, .008) for x in (-.12, .12) for y in (-.15, .0)]; keys(f, 0, .12, 10, 2, .026, .022, 'white', 'yellow', .008); f.box(0, .2, .16, .05, .008, .02, 'lamp', .004); [f.box(.0, -.15 + i * .075, .012, .05, .008, .03, 'red', .002) for i in range(4)]; [dial(f, x, .19, .03, .008) for x in (-.16, .16)]
    # Canopy bars, riveted, just inside the panes of the outer model.
    F, R, SF, M, SM, SR = (.33, 2.9, 6.2), (.37, 3.76, 4.95), (.455, 2.66, 6.14), (.35, 3.33, 5.575), (.485, 2.95, 5.4), (.49, 3.18, 4.68); inn = lambda p, d=.035: Vector((p[0] - d * .6, p[1] - d, p[2] - d * .5)); m = lambda p: Vector((-p[0], p[1], p[2]))
    seg = [(F, M, .05), (M, R, .05), (F, SF, .045), (M, SM, .055), (R, SR, .05), (SF, SM, .045), (SM, SR, .045)]
    for a, b, w in seg:
        for g in (lambda p: Vector(p), m):
            A, B = g(inn(a)), g(inn(b)); up = (A - Vector((0, 2.8, 5.3))).normalized(); P.append(bar('cb', A, B, w, .035, 'hull', .006, up=tuple(up))); L = (B - A).length; n = -up; n = (n - (B - A).normalized() * n.dot((B - A).normalized())).normalized(); [rivets(P, A + n * .0185 * q, B + n * .0185 * q, max(3, int(L / .06)), n * q, .006) for q in (-1, 1)]
    for a in (F, M, R): A = inn(a); P.append(bar('cc', A, m(A), .06, .035, 'hull', .006)); rivets(P, A - Vector((0, .02, 0)), m(A) - Vector((0, .02, 0)), 9, (0, -1, 0), .006); q = Vector((0, .75, .66)); rivets(P, A + q * .024, m(A) + q * .024, 11, q, .006)
    bx(P, .3, .05, .04, 'hull2', 0, 3.255, 5.55, .008); [bx(P, .1, .06, .09, 'hull2', s * .3, 3.22, 5.5, .01) for s in (-1, 1)]; [rod(P, 'yellow', .009, (s * .31, 3.1, 5.72), (s * .28, 3.08, 5.74), (s * .28, 2.98, 5.86), (s * .31, 2.96, 5.88)) for s in (-1, 1)]
    # Pods beside the front seat: signal box on its arm to starboard, keyboard box to port.
    bx(P, .11, .24, .22, 'hull', -.38, 2.78, 5.2, .03); f = Wall((-.322, 2.78, 5.2), (0, 0, -1), (0, 1, 0), P); f.slats(0, -.05, .14, .06, 5, 'dark', 0, .008); f.box(0, .05, .14, .07, 0, .01, 'white', .005); rod(P, 'steel', .016, (-.4, 2.66, 5.2), (-.42, 2.55, 5.2)); P.append(hull('kb', [(x, y, z) for z in (5.28, 5.06) for x, y in ((.45, 2.58), (.45, 2.94), (.42, 2.98), (.33, 2.98), (.29, 2.9), (.285, 2.58))], 'hull', .012, 1)); f = Wall((.287, 2.74, 5.17), (0, 0, 1), (0, 1, 0), P); f = Wall(f.o, -f.r, f.u, P) if f.n.x > 0 else f; keys(f, .04, -.08, 5, 3, .02, .018, 'white', 'yellow', 0); f.slats(-.05, -.08, .08, .09, 6, 'dark', 0, .008); f.box(0, .06, .15, .1, 0, .006, 'hull2', .003); g = FR((.367, 2.74, 5.28), P); g.slats(-.04, -.08, .07, .05, 5, 'dark', 0, .006); keys(g, .035, -.1, 3, 2, .02, .016, 'yellow', 'red', 0); g.ring(oct_(0, -.03, .14, .23, .02), .012, 0, .004, 'hull2', 0); hose(P, [(.36, 2.97, 5.12), (.33, 3.03, 5.08), (.29, 3.0, 5.05)], .014)
    body = join(P, 'raw', False); S1, S2, TH = [], [], []
    grip(S1, 0, 0, 0); at(S1, 0, T(-.375, 2.5, 5.42)); grip(S2, 0, 0, 0); at(S2, 0, T(-.375, 2.77, 4.68)); bx(TH, .05, .05, .12, 'dark', 0, .1, 0, .014); bx(TH, .02, .1, .02, 'steel', 0, .04, 0, .003); bx(TH, .02, .012, .03, 'red', .02, .13, .03, .002); at(TH, 0, T(.375, 2.5, 5.45))
    G = []; q = lambda p: Vector(p) * 1.0
    for g in (lambda p: Vector(p), m):
        for t in ((F, SF, SM, M), (M, SM, SR, R)): G.append(plate('gl', [g(inn(p, .0)) for p in t], .006, 'glass', 0))
    for t in ((F, M), (M, R)): G.append(plate('gl', [Vector(t[0]), Vector(t[1]), m(t[1]), m(t[0])], .006, 'glass', 0))
    G.append(plate('hud', [(-.095, 2.99, 5.91), (.095, 2.99, 5.91), (.1, 3.13, 5.807), (-.1, 3.13, 5.807)], .004, 'glass', 0))
    return [finish([body], 'cockpit', dist=.3, rays=24), finish(S1, 'stick_pilot', (-.375, 2.5, 5.42), dist=.1, rays=16), finish(S2, 'stick_gunner', (-.375, 2.77, 4.68), dist=.1, rays=16), finish(TH, 'throttle', (.375, 2.5, 5.45), dist=.1, rays=16), finish(G, 'canopy_glass', dist=.05, rays=6, strength=0)]

def ud4l_hold():
    """Standalone hold study: front +Z, floor y 0; 8.8 x 3.72 x 3.1 m nominal wall layout.
    These dimensions do not establish loading clearance: seats, rods and fittings intrude.
    The platform is an independent display part; no rear-hinge mechanism is authenticated.
    """
    P = []; L0, L1, W, H = -4.4, 4.4, 1.86, 3.1; L = L1 - L0
    hw = lambda y: W if y < 2.2 else W - (y - 2.2) * .55
    # Fixed sill, wall frames and panels; troop seats are shown deployed, without folding joints.
    for s in (-1, 1):
        bx(P, .22, .14, L, 'hull2', s * (W - .06), -.07, 0, .015); fr = lambda o, u: Wall(o, (0, 0, -1) if s > 0 else (0, 0, 1), u, P); w = fr((s * W, 0, 0), (0, 1, 0)); w = w if w.n.x * s < 0 else Wall(w.o, -w.r, w.u, P); U = lambda z: Vector((0, 0, z)).dot(w.r); bx(P, .05, 2.24, L, 'hull', s * (W + .05), 1.1, 0, 0)
        t = Wall((s * W, 2.2, 0), w.r, (-s * .495, .9, 0), P); Lt = math.hypot(.495, .9); t.box(0, Lt / 2, L, Lt, -.08, -.03, 'hull', 0)
        for k in range(9):                                    # frames: flanged C section with lightening holes painted dark
            z = L0 + .1 + k * (L - .2) / 8; w.box(U(z), 1.1, .13, 2.24, -.03, .09, 'hull2', .012); w.box(U(z), 1.1, .19, 2.24, .085, .1, 'hull', .006); t.box(U(z), Lt / 2, .13, Lt, -.03, .09, 'hull2', .012); t.box(U(z), Lt / 2, .19, Lt, .085, .1, 'hull', .006); [w.poly(oct_(U(z), .35 + i * .42, .07, .2, .025), .1, .103, 'dark', 0) for i in range(5)]; P.append(bolts('rv', [w.at(U(z) + a, .2 + i * .21, .1) for i in range(10) for a in (-.075, .075)], tuple(w.n), .009, 'steel', .007)); bx(P, .12, .16, .2, 'hull2', s * (W - .1), 2.2, z, .02)
        for k in range(8):
            z = L0 + .1 + (k + .5) * (L - .2) / 8; u = U(z); w.poly(oct_(u, 1.42, .82, .64, .08), -.03, .012, 'clad', .01, .03); w.poly(oct_(u, .12, .82, .3, .05), -.03, .012, 'clad', .01, .025); t.poly(oct_(u, .12, .78, .72, .08), -.03, .015, 'clad', .01, .03); w.slats(u, .26, .4, .14, 5, 'dark', .012, .014)
            if k not in (0, 7):                               # folding troop seat with crossed straps
                w.box(u, .56, .5, .045, .06, .44, 'cloth', .015); [rod(P, 'steel', .012, w.at(u + a, .54, .43), w.at(u + a, .54, .02), w.at(u + a, 1.34, .05)) for a in (-.26, .26)]; rod(P, 'steel', .012, w.at(u - .26, .54, .43), w.at(u + .26, .54, .43)); w.box(u, .98, .5, .62, .045, .07, 'web', .012)
                for a in (-1, 1): w.beam((u + a * .24, .6), (u - a * .04, 1.3), .045, .008, 'web', .07, 0); w.box(u + a * .1, .92, .05, .04, .07, .085, 'steel', .003); rod(P, 'steel', .01, w.at(u + a * .26, .5, .4), w.at(u + a * .26, .12, .04))
            else: w.box(u, .9, .7, .7, .0, .2, 'hull2', .02); g = Wall(w.at(u, .9, .2), w.r, w.u, P); g.slats(-.16, .1, .26, .3, 7, 'dark', 0, .015); keys(g, .17, .12, 4, 4, .035, .03, 'white', 'yellow', 0); scr(g, .17, -.16, .22, .16, 0, .02); g.box(-.16, -.2, .24, .12, 0, .012, 'yellow', .004)
        for y, r, q in ((1.36, .022, 'orange'), (2.12, .035, 'steel'), (2.06, .02, 'dark')): P.append(cyl('pp', r, L - .1, q, (s * (W - .12 - .02 * (r < .03)), y, 0), axis='z', n=10))
        bx(P, .09, .07, L - .5, 'hull2', s * (W - .5), 2.98, 0, .01); [bx(P, .06, .03, .7, 'lamp', s * (W - .5), 2.94, -3.3 + k * 2.2, .005) for k in range(4)]; [bx(P, .02, .06, .5, 'red', s * (W - .115), .46, -3.6 + k * 2.4, 0) for k in range(4)]
    # Roof: transverse beams, corrugated liner, the two ribbed air ducts, winch rail.
    bx(P, 2.8, .05, L, 'hull', 0, H + .08, 0, 0); f = Wall((0, H + .05, 0), (1, 0, 0), (0, 0, 1), P); f.corr(-1.3, L0 + .1, 1.3, L1 - .1, 'clad', .16, .035)
    for k in range(9): z = L0 + .1 + k * (L - .2) / 8; bx(P, 2.76, .14, .13, 'hull2', 0, H - .03, z, .012); bx(P, 2.76, .015, .19, 'hull', 0, H - .1, z, .005)
    bx(P, .16, .1, L - .3, 'steel', 0, H - .14, 0, .01); bx(P, .26, .025, L - .3, 'steel', 0, H - .2, 0, .005); bx(P, .34, .2, .42, 'yellow', 0, H - .24, -2.6, .02); P.append(cyl('wd', .09, .28, 'dark', (0, H - .3, -2.6), axis='x', n=20)); [hose(P, [(s * .62, H - .16, L0 + .1), (s * .62, H - .18, -1.5), (s * .62, H - .16, 1.4), (s * .62, H - .18, L1 - .1)], .085, 'clad', .06, 12) for s in (-1, 1)]
    # Back bulkhead: pressure door to the crew way, breaker boards; front: frame of the opening with its hazard border.
    P.append(prism('bk', [(-W, 0), (W, 0), (W, 2.2), (W - .5, H), (-W + .5, H), (-W, 2.2)], .08, 'hull', 'z', (0, 0, L0 - .02), bev=.01, seg=1)); f = FR((0, 0, L0 + .02), P); f.ring(oct_(0, .16, 1.04, 2.1, .2), .09, 0, .1, 'hull2', .03); f.poly(oct_(0, .25, .86, 1.92, .14), 0, .035, 'hull', .01, .02); f.poly(oct_(0, 1.35, .5, .6, .08), .035, .055, 'clad', .008, .02); f.poly(oct_(0, .4, .5, .7, .08), .035, .055, 'clad', .008, .02); P.append(cyl('wh', .12, .02, 'yellow', (0, 1.22, L0 + .11), axis='z', n=24)); P.append(cyl('wh', .09, .03, 'hull', (0, 1.22, L0 + .11), axis='z', n=24)); [P.append(bar('wh', (-.1 * math.cos(a), 1.22 - .1 * math.sin(a), L0 + .125), (.1 * math.cos(a), 1.22 + .1 * math.sin(a), L0 + .125), .02, .015, 'yellow', .003)) for a in (0, 1.05, 2.1)]
    for s in (-1, 1): f.box(s * 1.15, 1.45, .8, 1.0, 0, .14, 'hull2', .02); g = FR((s * 1.15, 1.45, L0 + .16), P); keys(g, 0, .22, 8, 6, .05, .04, 'white', 'yellow', 0); g.slats(0, -.2, .6, .34, 8, 'dark', 0, .015); g.box(0, .44, .6, .04, 0, .006, 'yellow', 0); scr(g, 0, .02, .3, .12, 0, .02); hose(P, [(s * .9, .95, L0 + .08), (s * .9, .6, L0 + .16), (s * 1.0, .3, L0 + .1), (s * 1.3, .1, L0 + .1)], .035); P.append(cyl('bt', .09, .6, 'red', (s * 1.55, .5, L0 + .16), n=18, bev=.03)); P.append(cyl('bt', .03, .08, 'steel', (s * 1.55, .84, L0 + .16), n=10)); f.box(s * 1.55, .5, .26, .05, .0, .26, 'steel', .006)
    out = [(-W - .1, 0), (-W - .1, 2.24), (-W + .42, H + .12), (W - .42, H + .12), (W + .1, 2.24), (W + .1, 0)]
    for a, b in zip(out, out[1:]): P.append(bar('of', (*a, L1 - .06), (*b, L1 - .06), .2, .2, 'hull2', .02)); d = Vector(b) - Vector(a); n = round(d.length / .22); [P.append(plate('hz', [(*(Vector(a) + d * ((i + q) / n) + Vector((-d.y, d.x)).normalized() * v), L1 + .045) for q, v in ((0, -.09), (.5, -.09), (.8, .09), (.3, .09))], .006, 'yellow', 0)) for i in range(n)]
    P.extend(text('01', (-.18, H - .22, L1 - .02), (1, 0, 0), (0, 1, 0), .16, 'white'))
    # Hydraulic rods of the ramp: fixed cylinders at the frames.
    for s in (-1, 1):
        for z in (2.6, 2.35, -2.35, -2.6): P.append(cyl('hc', .055, 1.1, 'hull2', (s * (W - .22), 1.75, z), n=16)); P.append(cyl('hc', .068, .08, 'steel', (s * (W - .22), 1.2, z), n=16, bev=.01)); bx(P, .16, .14, .16, 'hull2', s * (W - .18), 2.34, z, .02)
    R = []; w = W - .2                                       # the ramp: tread, wheel channels, guide rails, locks, folding lip
    bx(R, 2 * w, .1, L - .1, 'hull2', 0, -.05, 0, .012); f = Wall((0, 0, 0), (1, 0, 0), (0, 0, -1), R)
    for s in (-1, 1):
        x = s * 1.22; f.box(x, 0, .62, L - .3, 0, .012, 'dark', 0); [f.box(x, L0 + .3 + i * (L - .6) / 57, .58, .05, .012, .03, 'gun', 0) for i in range(58)]
        for a in (-.35, .35): bx(R, .06, .09, L - .3, 'steel', x + a * 1.02, .045, 0, .012)
        [bx(R, .1, .13, .22, 'yellow', x - s * .42, .065, z, .015) for z in (2.15, -2.15)]; [R.append(cyl('lk', .035, .12, 'steel', (x - s * .36, .07, z), axis='x', n=12)) for z in (2.15, -2.15)]
        [f.box(s * (w - .05), L0 + .35 + i * .3, .07, .13, .0, .006, 'yellow', 0) for i in range(28)]; [bx(R, .08, 1.18, .05, 'steel', s * (W - .22), .6, z, .012) for z in (2.6, 2.35, -2.35, -2.6)]; [bx(R, .16, .1, .16, 'hull2', s * (W - .24), .05, z, .015) for z in (2.6, 2.35, -2.35, -2.6)]
    [f.box(0, L0 + .5 + i * .52, 1.34, .4, 0, .014, 'hull', .006, .012) for i in range(16)]; [f.box(a, L0 + .76 + i * 1.04, .09, .09, .014, .02, 'dark', .0) for i in range(8) for a in (-.4, .4)]
    R.append(hull('lp', [(x, y, z) for x in (-w, w) for y, z in ((0, L1 - .05), (-.1, L1 - .05), (-.06, L1 + .3), (-.04, L1 + .32))], 'hull2', .01, 1)); [R.append(plate('lz', [(-w + .1 + i * .22, .004, L1 - .02), (-w + .21 + i * .22, .004, L1 - .02), (-w + .27 + i * .22, -.03, L1 + .26), (-w + .16 + i * .22, -.03, L1 + .26)], .006, 'yellow', 0)) for i in range(15)]
    b = join(P, 'raw', False); r = finish(R, 'ramp', (0, 0, L0 + .05), (b,), dist=.6, rays=20); return [finish([b], 'hold', others=(r,), dist=.7, rays=20), r]

if __name__ == '__main__':
    run({'ud4l_cockpit': (ud4l_cockpit, {'cobb': ((.03, 3.5, 6.75), (0, 2.8, 5.2), 58, (900, 660)), 'q': ((1.25, 3.75, 6.9), (0, 2.85, 5.2), 40, (900, 700)), 'pilot': ((0, 3.16, 5.3), (0, 2.86, 6.1), 85, (900, 660)), 'gunner': ((0, 3.42, 4.62), (0, 3.0, 5.2), 85, (900, 660))}),
         'ud4l_hold': (ud4l_hold, {'in': ((.5, 1.7, 4.2), (0, 1.3, -3), 80, (900, 640)), 'out': ((2.6, 2.0, 9.5), (0, 1.4, 0), 40, (900, 640))})})

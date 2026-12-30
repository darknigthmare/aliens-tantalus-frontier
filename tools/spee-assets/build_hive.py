# V199 — Secreted resin, after the set photographs of Aliens (1986) shown at monsterlegacy.net/2015/02/22/starbeast-aliens/:
# bands of stacked ribs like a spine, tendons raking down from the ceiling, webs of oval openings, a ribbed tunnel round the way in.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_hadley_props import *
import numpy as np
from mathutils import noise as NZ, Vector as V3
H = 5.3
def facing(o, d):
    """Open sheets: make the side seen by the player the front one."""
    if sum(f.normal.dot(V3(d)) * f.area for f in o.data.polygons) < 0: o.data.flip_normals()
    return o
def tube(name, pts, r, slot, n=7, k=2):
    """Tube of varying radius through the points."""
    r = r if isinstance(r, (list, tuple)) else [r] * len(pts); c = [V3(p) for p in pts]; L = []
    for i in range(len(c) - 1):
        a, b, d, e = c[max(0, i - 1)], c[i], c[i + 1], c[min(len(c) - 1, i + 2)]
        for j in range(k): t = j / k; L.append((.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3), r[i] + (r[i + 1] - r[i]) * t))
    L.append((c[-1], r[-1])); rings = []
    for i, (p, q) in enumerate(L):
        t = (L[min(i + 1, len(L) - 1)][0] - L[max(0, i - 1)][0]).normalized(); u = t.cross(V3((.31, .12, .94))).normalized(); w = t.cross(u)
        rings.append([tuple(p + (u * math.cos(a) + w * math.sin(a)) * q) for a in [m / n * math.tau for m in range(n)]])
    return loft(name, rings, slot)
def crust(P, seed, depth=.16):
    nx, ny = 44, 76; m = nx + 1
    def h(x, y):
        a = x / 2.5 * math.tau; p = (math.cos(a) * .9 + seed * 3.1, math.sin(a) * .9, y * .9)
        q = NZ.noise(V3(p)); e = NZ.noise(V3((p[0] * 3.1, p[1] * 3.1, y * 2.4))); r = 1 - abs(NZ.noise(V3((p[0] * 1.7 + 5, p[1] * 1.7, y * 1.1)))) * 2.6
        return max(.03, depth + .12 * q + .05 * e + .10 * max(0, r) ** 3 + .22 * max(0, .55 - y) ** 1.5 + .10 * max(0, y - 4.6))
    V = [(-1.27 + 2.54 * i / nx, H * j / ny, h(2.5 * i / nx, H * j / ny)) for j in range(ny + 1) for i in range(m)]
    P.append(facing(mesh('cr', V, [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(ny) for i in range(nx)], 'hull', True), (0, 0, 1)))
def strand(P, pts, r, slot='hull', wob=.07, n=7, step=.035, seed=0):
    """Twisted cord: radius swells in beads, thins towards both ends."""
    c = [V3(p) for p in pts]; L = []
    for i in range(len(c) - 1):
        a, b, d, e = c[max(0, i - 1)], c[i], c[i + 1], c[min(len(c) - 1, i + 2)]; k = max(2, int((d - b).length / step))
        for j in range(k): t = j / k; L.append(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
    L.append(c[-1]); rings = []; side = V3((.3, .1, 1))
    for i, p in enumerate(L):
        q = i / (len(L) - 1); t = (L[min(i + 1, len(L) - 1)] - L[max(0, i - 1)]).normalized(); u = t.cross(side).normalized(); w = t.cross(u); rr = r * (.55 + .45 * math.sin(math.pi * min(1, max(0, q))) ** .5) * (1 + wob * (math.sin(i * .9 + seed) + .8 * math.sin(i * .23 + seed * 2))) + r * .7 * (max(0, 1 - q / .08) ** 2 + max(0, 1 - (1 - q) / .08) ** 2)
        rings.append([tuple(p + (u * math.cos(a) + w * math.sin(a)) * rr) for a in [k / n * math.tau + i * .16 for k in range(n)]])
    P.append(loft('st', rings, slot))
def spine(P, path, w, out, R, gap=.115):
    """Stacked ribs along a path on the wall: every rib is a drooping bow, tied down the middle and at both ends."""
    y, i = path[0][1], 0; xs = lambda y: np.interp(y, [p[1] for p in path], [p[0] for p in path]); ws = lambda y: np.interp(y, [p[1] for p in path], [p[2] for p in path]) * w
    ends = {-1: [], 0: [], 1: []}
    while y < path[-1][1]:
        x, ww = float(xs(y)), float(ws(y)) * R.uniform(.92, 1.08); o = out * (.75 + .25 * ww / w); tilt = R.uniform(-.03, .03)
        pts = [(x + ww * s, y - .16 * abs(s) ** 1.6 + tilt * s, .10 + o * math.sqrt(max(0, 1 - (abs(s) * .97) ** 2.2)) * (1 - .22 * math.exp(-(s / .12) ** 2))) for s in np.linspace(-1, 1, 9)]
        P.append(tube('rb', pts, [.012, .024, .034, .040, .030, .040, .034, .024, .012], 'hull', 7, 2)); [ends[s].append(pts[4 + s * 3]) for s in ends]; y += gap * R.uniform(.9, 1.12)
    for s in ends: strand(P, ends[s][::3] + [ends[s][-1]], .030 if s else .045, seed=s * 2)
def oval(P, x, y, a, b, z, R, tilt=0, depth=.10):
    """Oval opening with a thick rim and two or three slack threads across it."""
    q = [(x + math.cos(t) * a * math.cos(tilt) - math.sin(t) * b * math.sin(tilt), y + math.cos(t) * a * math.sin(tilt) + math.sin(t) * b * math.cos(tilt), z + .03 * math.sin(3 * t + x)) for t in np.linspace(0, math.tau, 19)]
    P.append(tube('ov', q, .030, 'hull', 8, 2)); n = 18; P.append(mesh('sk', [(p[0], p[1], p[2]) for p in q[:n]] + [(x + (p[0] - x) * .72, y + (p[1] - y) * .72, z - depth) for p in q[:n]], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], 'hull', True))
    for _ in range(2): i, j = R.randrange(18), R.randrange(18); (abs(i - j) > 4) and P.append(tube('th', [q[i], ((q[i][0] + q[j][0]) / 2, (q[i][1] + q[j][1]) / 2 - .05, z + .02), q[j]], [.012, .005, .012], 'hull', 5, 3))
def drool(P, R, k, z=.3):
    for _ in range(k): x, y, l = R.uniform(-1.15, 1.15), R.uniform(1.2, 5), R.uniform(.12, .5); P.append(tube('dr', [(x, y, z * R.uniform(.5, 1.1)), (x + .01, y - l * .6, z * 1.02), (x, y - l, z)], [.012, .005, .002], 'glass', 5, 2))
def hive_wall_a():
    R = random.Random(4); P = []; crust(P, 1)
    spine(P, [(-.25, .05, .75), (-.05, 1.6, 1), (.1, 3.2, .95), (-.1, 5.2, 1.25)], .52, .34, R)
    for x, y, a, b, t in ((.92, 1.1, .22, .36, .2), (.98, 2.0, .20, .32, -.2), (.86, 2.85, .24, .30, .4), (-1.0, 1.0, .18, .34, -.2), (-.98, 1.9, .17, .28, .1), (-.95, 2.75, .20, .34, .3), (.95, 3.8, .22, .4, -.1), (-1.0, 3.8, .18, .4, .1)): oval(P, x, y, a, b, .26, R, t)
    for i in range(4): x = -1.0 + i * .66; strand(P, [(x + .5, 5.25, .95 - .1 * i), (x + .22, 3.9, .62), (x + .05, 2.4, .40), (x - .12, .6, .34), (x - .2, .02, .42)], R.uniform(.026, .042), seed=i)
    drool(P, R, 14); return [finish(P, 'resin', dist=.35, rays=20)]
def hive_wall_b():
    R = random.Random(9); P = []; crust(P, 2, .2)
    for i in range(6): x = -1.1 + i * .44; strand(P, [(x + .55, 5.25, 1.15), (x + .3, 4.0, .72), (x + .1, 2.6, .42), (x - .05, 1.2, .30), (x - .1, .02, .46)], R.uniform(.03, .055), seed=i)
    spine(P, [(.62, .02, .8), (.55, 1.4, 1), (.35, 2.7, .8), (.2, 3.5, .5)], .40, .30, R); 
    for x, y, a, b, t in ((-.75, .85, .30, .42, .3), (-.72, 1.85, .34, .36, -.3), (-.85, 2.8, .26, .38, .2), (-.2, 1.35, .17, .30, 0), (-.3, 2.35, .16, .32, .3), (-.6, 3.8, .3, .42, .5), (1.05, 3.1, .16, .4, -.2)): oval(P, x, y, a, b, .30, R, t, .14)
    drool(P, R, 18, .4); return [finish(P, 'resin', dist=.35, rays=20)]
def sheet(P, seed, up, amp, L=5.04, n=60):
    """5 m square of resin for a ceiling (up=0) or a floor (up=1): flowing folds that meet their neighbours."""
    def h(x, y):
        a, b = x / 5 * math.tau, y / 5 * math.tau; p = (math.cos(a) * .9 + seed, math.sin(a) * .9 + math.cos(b) * .9, math.sin(b) * .9); q = NZ.noise(V3(p) * 1.6); e = 1 - abs(NZ.noise(V3(p) * 2.9)) * 2.4; g = NZ.noise(V3(p) * 7)
        return max(.004, amp * (.35 + .6 * q + .8 * max(0, e) ** 3 + .16 * g))
    m = n + 1; V = [(-L / 2 + L * i / n, h(5 * i / n, 5 * j / n) * (1 if up else -1), -L / 2 + L * j / n) for j in range(m) for i in range(m)]
    P.append(facing(mesh('sh', V, [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(n) for i in range(n)], 'hull', True), (0, 1 if up else -1, 0)))
def hive_roof():
    R = random.Random(6); P = []; sheet(P, 3, 0, .34)
    for i in range(9): x = -2.2 + i * .55; strand(P, [(x, -.02, -2.5), (x + .3, -.42, -1.1), (x + .1, -.30, .2), (x + .45, -.48, 1.4), (x, -.02, 2.5)], R.uniform(.035, .07), seed=i)
    for _ in range(26): x, z, l = R.uniform(-2.3, 2.3), R.uniform(-2.3, 2.3), R.uniform(.25, .8); P.append(tube('dr', [(x, -.1, z), (x + .02, -.2 - l * .5, z), (x, -.2 - l, z)], [.03, .012, .004], 'hull', 6, 3))
    return [finish(P, 'resin', dist=.35, rays=16)]
def hive_floor():
    R = random.Random(8); P = []; sheet(P, 7, 1, .10)
    for i in range(8): x = -2.1 + i * .6; strand(P, [(x, .0, -2.5), (x + .35, .07, -1.0), (x - .1, .05, .4), (x + .3, .07, 1.5), (x, .0, 2.5)], R.uniform(.03, .055), seed=i)
    return [finish(P, 'resin', dist=.3, rays=16)]
def hive_arch():
    """Ribbed mouth of the tunnel, set round a door 2.5 m wide; stands .1 to 1.3 m in front of the wall."""
    R = random.Random(2); P = []
    for i in range(11):
        z = .1 + i * .115; k = 1.36 + .035 * i + .05 * math.sin(i * 1.3); top = 2.62 + .05 * i; pts = []
        for t in np.linspace(-1, 1, 17): a = t * math.pi / 2; e = abs(math.sin(a)) ** .55; pts.append((math.copysign(e, t) * k, .02 + (top - .02) * abs(math.cos(a)) ** .5 - .05 * math.cos(t * 9) * (abs(t) < .8), z + .05 * math.cos(t * 11 + i) + .10 * (1 - abs(t))))
        P.append(tube('ar', pts, [.05 + .022 * abs(math.sin(j * 1.4 + i)) for j in range(17)], 'hull', 8, 2))
    for t in (-.92, -.62, -.34, 0, .34, .62, .92):
        a = t * math.pi / 2; e = abs(math.sin(a)) ** .55; strand(P, [(math.copysign(e, t) * (1.40 + .05 * q * 8), .02 + (2.60 + .5 * q) * abs(math.cos(a)) ** .5, .02 + q * 1.35) for q in (0, .3, .65, 1)], .06, seed=t * 5)
    for s in (-1, 1):
        for i in range(3): strand(P, [(s * (1.5 + .25 * i), 5.2, .9 - .2 * i), (s * (1.55 + .16 * i), 3.6, .55), (s * (1.62 + .1 * i), 2.0, .42), (s * (1.7 + .12 * i), .02, .5)], .045, seed=i)
        for y in (.7, 1.5, 2.3): oval(P, s * 1.78, y, .18, .34, .30, R, s * .15, .12)
    for i in range(5): x = -1.2 + i * .6; oval(P, x, 3.25 + .2 * (i % 2), .26, .30, .34, R, .3 * i, .14); strand(P, [(x, 2.75, .5), (x + .15, 3.8, .45), (x + .3, 5.2, .85)], .035, seed=i)
    return [finish(P, 'resin', dist=.3, rays=20)]
if __name__ == '__main__': run({'hive_roof': (hive_roof, {'q': V((2, -3, 5), (0, 0, 0), 50)}), 'hive_floor': (hive_floor, {'q': V((2, 3, 5), (0, 0, 0), 50)}), 'hive_wall_a': (hive_wall_a, {'q': V((1.6, 2.4, 6.2), (0, 2.5, 0), 50)}), 'hive_wall_b': (hive_wall_b, {'q': V((1.6, 2.4, 6.2), (0, 2.5, 0), 50)}), 'hive_arch': (hive_arch, {'q': V((1.8, 1.9, 7), (0, 2.3, 0), 50)})})

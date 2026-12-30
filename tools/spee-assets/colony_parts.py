"""Shared pieces for the Hadley's Hope and Sulaco models: a flat working frame on any wall, corrugated sheet, coffers, storm windows.
Extra slots of these models: concrete, clad (weathered sheet), window (lit), screen (flat empty quad), pad (upholstery), orange."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
from build_apc import hull, plate, text, finish, join

lib.COLORS.update({'hull': (.17, .19, .185), 'hull2': (.10, .115, .115), 'clad': (.15, .19, .19), 'concrete': (.24, .235, .21), 'window': (1, .72, .35), 'screen': (.05, .35, .28), 'pad': (.5, .52, .5), 'dark': (.03, .033, .035), 'steel': (.36, .38, .39), 'white': (.55, .6, .57), 'orange': (.42, .1, .03), 'interior': (.2, .27, .26), 'glass': (.25, .4, .42), 'yellow': (.5, .32, .03), 'red': (.4, .03, .02), 'rubber': (.02, .02, .02)})
_material = lib.material
def material(name):
    m = _material(name); b = m.node_tree.nodes.get('Principled BSDF')
    if name in ('window', 'screen') and b.inputs['Emission Strength'].default_value == 0: b.inputs['Emission Color'].default_value = (*lib.COLORS[name], 1); b.inputs['Emission Strength'].default_value = 1.6
    if name == 'glass': b.inputs['Alpha'].default_value = .28
    return m
lib.material = material

def area2(p): return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))
def inset(p, d):
    """Convex outline moved inward by d."""
    s = 1 if area2(p) > 0 else -1; n = len(p); L = []
    for i in range(n):
        a, b = Vector(p[i]), Vector(p[(i + 1) % n]); t = (b - a).normalized(); L.append((a + Vector((-t.y, t.x)) * s * d, t))
    out = []
    for i in range(n):
        (a, t), (b, w) = L[i - 1], L[i]; k = t.x * w.y - t.y * w.x; out.append(tuple(b) if abs(k) < 1e-6 else tuple(a + t * (((b - a).x * w.y - (b - a).y * w.x) / k)))
    return out
def trap(u, v, w0, w1, h): return [(u - w0 / 2, v), (u + w0 / 2, v), (u + w1 / 2, v + h), (u - w1 / 2, v + h)]
def oct_(u, v, w, h, c): return [(u - w / 2 + c, v), (u + w / 2 - c, v), (u + w / 2, v + c), (u + w / 2, v + h - c), (u + w / 2 - c, v + h), (u - w / 2 + c, v + h), (u - w / 2, v + h - c), (u - w / 2, v + c)]

class Wall:
    """Local frame: u along the wall, v up the wall, n out of it. Every piece goes to self.P."""
    def __init__(s, o, r, u, P): s.o, s.r = Vector(o), Vector(r).normalized(); u = Vector(u); s.u = (u - s.r * u.dot(s.r)).normalized(); s.n = s.r.cross(s.u); s.P = P
    def at(s, u, v, n=0): return s.o + s.r * u + s.u * v + s.n * n
    def add(s, o): s.P.append(o); return o
    def poly(s, p, n0, n1, slot, bev=.02, k=0):
        """Slab between depths n0 and n1; k: how much the outer face is inset (pressed panel)."""
        q = inset(p, k) if k else p; m = len(p); V = [s.at(*a, n0) for a in p] + [s.at(*a, n1) for a in q]
        o = mesh('p', V, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)], slot)
        if bev: bevel(o, bev, 1)
        return s.add(o)
    def box(s, u, v, w, h, n0, n1, slot, bev=.02, k=0): return s.poly([(u - w / 2, v - h / 2), (u + w / 2, v - h / 2), (u + w / 2, v + h / 2), (u - w / 2, v + h / 2)], n0, n1, slot, bev, k)
    def ring(s, p, d, n0, n1, slot, k=0):
        """Frame of width d inside the outline p, between depths n0 and n1; k: chamfer of its inner edge."""
        a, b, c = p, inset(p, d), inset(p, d + k); m = len(p); V = [s.at(*q, n0) for q in a] + [s.at(*q, n1) for q in a] + [s.at(*q, n1) for q in b] + [s.at(*q, n0) for q in c]
        return s.add(mesh('r', V, [(x * m + i, x * m + (i + 1) % m, (x + 1) % 4 * m + (i + 1) % m, (x + 1) % 4 * m + i) for x in range(4) for i in range(m)], slot))
    def corr(s, u0, v0, u1, v1, slot='clad', pitch=.3, d=.05, n=0, along='u'):
        """Corrugated sheet; along: direction in which the ridges follow each other."""
        a, b, c, e = (u0, u1, v0, v1) if along == 'u' else (v0, v1, u0, u1); k = max(1, round((b - a) / pitch)); w = (b - a) / k; L = [(a, n - .04)]
        for i in range(k): L += [(a + i * w, n), (a + (i + .2) * w, n + d), (a + (i + .5) * w, n + d), (a + (i + .7) * w, n)]
        L += [(b, n), (b, n - .04)]; m = len(L); f = (lambda t, z, q: s.at(t, q, z)) if along == 'u' else (lambda t, z, q: s.at(q, t, z)); V = [f(t, z, c) for t, z in L] + [f(t, z, e) for t, z in L]
        return s.add(mesh('c', V, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)], slot))
    def beam(s, a, b, w, d, slot, n=0, bev=.015):
        """Straight member from (u, v) to (u, v), lying on the wall."""
        A, B = Vector(a), Vector(b); t = (B - A).normalized(); q = Vector((-t.y, t.x)) * w / 2; return s.poly([tuple(A - q), tuple(B - q), tuple(B + q), tuple(A + q)], n, n + d, slot, bev)
    def slats(s, u, v, w, h, k, slot='hull2', n=.03, d=.09):
        for i in range(k):
            y = v - h / 2 + (i + .5) * h / k; q = h / k * .46; e = min(.02, q * .6); V = [s.at(x, y + a, z) for x in (u - w / 2, u + w / 2) for a, z in ((-q, n + d), (-q + e, n + d), (q, n + min(.02, d * .5)), (q, n))]
            s.add(mesh('s', V, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], slot))
    def pipe(s, pts, r, slot='steel', n=10): return s.add(tube('t', [s.at(*p) for p in pts], r, slot, n, 0))
    def storm(s, p, shut=.0, frame='hull', pane='window'):
        """Storm window: deep frame, lit pane, louvred shutter let down over part (shut 0..1) of its height, housing above."""
        us, vs = [q[0] for q in p], [q[1] for q in p]; u, w, v0, h = (min(us) + max(us)) / 2, max(us) - min(us), min(vs), max(vs) - min(vs)
        s.poly(inset(p, .02), -.02, .03, pane, 0); s.ring(p, .1, 0, .16, frame, .04); s.box(u, v0 + h + .09, w + .12, .2, 0, .24, 'hull2', .03)
        if shut:
            k = max(2, round(h * shut / .13)); H = (h - .16) * shut
            for i in range(k):
                y = v0 + h - .08 - (i + .5) * H / k; t = (y - v0) / h; L = [a for a in us]; lo = min(q[0] for q in p if q[1] < v0 + h / 2); hi = min(q[0] for q in p if q[1] > v0 + h / 2); e = lo + (hi - lo) * t + .1; s.slats(u, y, 2 * (u - e), H / k * 1.25, 1, 'hull2', .04, .07)

def preview(name, views):
    if not PREVIEW: return
    if sys.argv.index('--preview') + 2 < len(sys.argv) and name not in sys.argv[sys.argv.index('--preview') + 2:]: return
    for n, (e, t, f, *z) in views.items(): render(f'{PREVIEW}/{name}-{n}.png', e, t, f, z[0] if z else (800, 520), 14)

def person(x, z, y=0):
    """Preview yardstick only (1.80 m), never exported."""
    o = join([cyl('b', .2, .8, 'orange', (x, y + 1.1, z), n=12), cyl('l', .15, .75, 'dark', (x, y + .37, z), n=12), lathe('h', [(.03, 0), (.1, .05), (.11, .15), (.04, .24)], 'pad', (x, y + 1.56, z), n=12)], 'person'); return o

def run(table):
    """table: id -> (build, views). python build_x.py [ids...] [--preview DIR [ids...]]"""
    a = sys.argv[1:sys.argv.index('--preview')] if '--preview' in sys.argv else sys.argv[1:]
    for k, (fn, views, *sc) in table.items():
        if a and k not in a: continue
        reset(); o = fn(); export(o, k)
        V = [q.matrix_world @ v.co for q in o for v in q.data.vertices]; lo, hi = [min(v[i] for v in V) for i in range(3)], [max(v[i] for v in V) for i in range(3)]
        print('SIZE', k, 'x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]), [(q.name, tuple(round(c, 2) for c in q.matrix_world.translation), sorted(m.name for m in q.data.materials)) for q in o])
        if sc and PREVIEW:
            for q in o: q.matrix_world = Matrix.Scale(sc[0], 4) @ q.matrix_world
        preview(k, views)

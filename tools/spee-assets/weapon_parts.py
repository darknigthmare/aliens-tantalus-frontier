"""Helpers for hand weapons. Outlines are read off side photographs in pixels and converted to metres by a View,
so every proportion can be checked against the picture it came from. +z muzzle, +y up, the weapon's right side is -x."""
from lib import *

class View:
    """k metres per pixel; (ox, oy) is the photo pixel that becomes z=0, y=0; sgn -1 when the muzzle points left."""
    def __init__(s, k, ox, oy, sgn=1): s.k, s.ox, s.oy, s.sgn = k, ox, oy, sgn
    def z(s, x): return (x - s.ox) * s.k * s.sgn
    def y(s, y): return (s.oy - y) * s.k
    def p(s, pts): return [(s.z(q[0]), s.y(q[1]), *(r * s.k for r in q[2:])) for q in pts]

def fillet(pts, seg=5):
    """Round the corners that carry a third value (radius)."""
    out = []; n = len(pts)
    for i, q in enumerate(pts):
        c = Vector(q[:2])
        if len(q) < 3 or q[2] <= 0: out.append(tuple(c)); continue
        a = Vector(pts[i - 1][:2]) - c; b = Vector(pts[(i + 1) % n][:2]) - c; la, lb = a.length, b.length; a.normalize(); b.normalize(); ang = a.angle(b)
        if ang > 3.05: out.append(tuple(c)); continue
        t = min(q[2] / math.tan(ang / 2), la * .49, lb * .49); r = t * math.tan(ang / 2); m = c + (a + b).normalized() * (r / math.sin(ang / 2)); p0, p1 = c + a * t - m, c + b * t - m
        sg = max(2, min(seg, math.ceil(math.sqrt(r / .0004) * abs(math.pi - ang) / 1.5)))
        a0 = math.atan2(p0.y, p0.x); d = (math.atan2(p1.y, p1.x) - a0 + math.pi) % math.tau - math.pi
        for j in range(sg + 1): w = a0 + d * j / sg; out.append((m.x + r * math.cos(w), m.y + r * math.sin(w)))
    r = [out[0]]
    for q in out[1:]:
        if (Vector(q) - Vector(r[-1])).length > 1e-5: r.append(q)
    if (Vector(r[0]) - Vector(r[-1])).length < 1e-5: r.pop()
    return r

def inset(P, d):
    """Move a closed outline by d toward its inside (counter-clockwise) with mitred corners."""
    n = len(P); out = []
    for i in range(n):
        a, b, c = Vector(P[i - 1]), Vector(P[i]), Vector(P[(i + 1) % n]); u, w = (b - a).normalized(), (c - b).normalized(); n1, n2 = Vector((-u.y, u.x)), Vector((-w.y, w.x)); m = n1 + n2
        if m.length < 1e-6: m = n1
        m.normalize(); out.append(tuple(b + m * (d / max(.35, m.dot(n1)))))
    return out

def cap_mesh(V, ids, polys, x, grid):
    """Fill a face with well-shaped triangles and a few inner points, so baked shading does not streak across it."""
    from mathutils.geometry import delaunay_2d_cdt
    pts, edges = [], []
    for P in polys: a = len(pts); pts += [Vector(q[:2]) for q in P]; edges += [(a + i, a + (i + 1) % len(P)) for i in range(len(P))]
    def inside(q): return sum(((A.y > q.y) != (B.y > q.y)) and q.x < (B.x - A.x) * (q.y - A.y) / (B.y - A.y) + A.x for A, B in ((pts[i], pts[j]) for i, j in edges)) % 2
    def far(q): return all((q - (A + (B - A) * max(0, min(1, (q - A).dot(B - A) / max(1e-12, (B - A).length_squared))))).length > grid * .45 for A, B in ((pts[i], pts[j]) for i, j in edges))
    lo, hi = [min(p[i] for p in pts) for i in (0, 1)], [max(p[i] for p in pts) for i in (0, 1)]; extra = []
    for i in range(int((hi[0] - lo[0]) / grid) + 1):
        for j in range(int((hi[1] - lo[1]) / grid) + 1):
            q = Vector((lo[0] + (i + .5 * (j % 2) + .25) * grid, lo[1] + (j + .5) * grid))
            if inside(q) and far(q): extra.append(q)
    n = len(pts); v, e, f, ov, oe, of = delaunay_2d_cdt(pts + extra, edges, [], 0, 1e-7); m = {}
    for i, o in enumerate(ov):
        if o and o[0] < n: m[i] = ids[o[0]]
        else: m[i] = len(V); V.append((x, v[i].y, v[i].x))
    return [tuple(m[i] for i in t) for t in f if inside((v[t[0]] + v[t[1]] + v[t[2]]) / 3)]

def soft(v, pts, w, slot, r=.003, holes=(), x=0, steps=3, corner=4, grid=.014):
    """A plate whose edges are truly rounded, as pressed or moulded parts are. Corner radii should not be smaller than r."""
    area = lambda P: sum(P[i - 1][0] * P[i][1] - P[i][0] * P[i - 1][1] for i in range(len(P))); loops = []; safe = r
    for k, q in enumerate([pts, *holes]):
        q = v.p(q) if v else list(q); out = area([a[:2] for a in q]) > 0; n = len(q)
        for i in range(n):   # corners that stick out need at least the edge radius
            a, b, c = q[i - 1], q[i], q[(i + 1) % n]; t = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
            if ((t > 0) == out) == (k == 0): q[i] = (b[0], b[1], max(b[2] if len(b) > 2 else 0, r * 1.05))
        P = fillet(q, corner)
        if (area(P) > 0) != (k == 0): P.reverse()
        for go in range(40):   # merge the tiny edges left between neighbouring arcs, they would fold when the edge is rounded
            n = len(P); I = inset(P, 1e-5); worst = (9, 0)
            for i in range(n):
                j = (i + 1) % n; l = (Vector(P[j]) - Vector(P[i])).length; g = l - (Vector(I[j]) - Vector(I[i])).length
                if g > 1e-9: worst = min(worst, (l / g * 1e-5, i))
            if worst[0] > r * 1.03 or n < 5: break
            i = worst[1]; j = (i + 1) % n; P[i] = ((P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2); P.pop(j)
        loops.append(P); n = len(P); I = inset(P, 1e-5)
        for i in range(n):
            j = (i + 1) % n; l = (Vector(P[j]) - Vector(P[i])).length; g = l - (Vector(I[j]) - Vector(I[i])).length
            if g > 1e-9: safe = min(safe, l / g * 1e-5 * .97)
    if safe < r * .8: print('soft: edge radius limited', round(r, 4), round(safe, 4), slot, [round(c, 3) for c in loops[0][0]])
    r = min(r, safe); prof = [(w / 2 - r + r * math.sin(a), r * (1 - math.cos(a))) for a in [i / steps * math.pi / 2 for i in range(steps + 1)]]; prof = [(-X, d) for X, d in reversed(prof)] + (prof if w > 2 * r + 1e-6 else prof[1:]); V, F, starts = [], [], []
    for P in loops:
        L = [inset(P, d) for X, d in prof]; n = len(P); s0 = len(V); starts.append((s0, n))
        for (X, d), Q in zip(prof, L): V += [(x + X, b, a) for a, b in Q]
        for k in range(len(prof) - 1): F += [(s0 + k * n + i, s0 + k * n + (i + 1) % n, s0 + (k + 1) * n + (i + 1) % n, s0 + (k + 1) * n + i) for i in range(n)]
    for k in (0, len(prof) - 1):
        ids = [s + k * n + i for s, n in starts for i in range(n)]; polys = [[Vector((V[s + k * n + i][2], V[s + k * n + i][1])) for i in range(n)] for s, n in starts]
        F += cap_mesh(V, ids, polys, V[ids[0]][0], grid)
    return mesh('soft', V, F, slot)

def slab(v, pts, w, slot, x=0, bev=.002, seg=2, corner=4):
    """Side profile extruded across the weapon."""
    o = prism('slab', fillet(v.p(pts) if v else pts, corner), w, slot, 'x', (x, 0, 0), bev=0)
    if bev: bevel(o, bev, 1 if bev < .0019 else seg, 50)
    return o

def ring_sec(w, top, bot, n=20, up=.004):
    """Closed U section in (x, y): flat top with small corners, round bottom. n points on the round."""
    r = min(w / 2, (top - bot) / 2); P = [(-w / 2 + up * (1 - math.cos(a)), top - up * (1 - math.sin(a))) for a in (0, .5, 1.05, math.pi / 2)]
    P = [(x, y) for x, y in P]; P += [(-x, y) for x, y in reversed(P)]
    P += [(math.cos(a) * w / 2, bot + r - math.sin(a) * r) for a in [i / n * math.pi for i in range(n + 1)]]
    return P

def sec_loft(stations, slot, n=20, up=.004, x=0):
    """stations: [(z, width, top, bottom)]"""
    o = loft('sec', [[(x + a, b, z) for a, b in ring_sec(w, t, m, n, up)] for z, w, t, m in stations], slot); sharp(o, 50); return o

def round_sec(w, h, r, n=5):
    P = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)):
        for i in range(n + 1): a = (a0 + i / n) * math.pi / 2; P.append((sx * (w / 2 - r) + r * math.cos(a), sy * (h / 2 - r) + r * math.sin(a)))
    return P

def box_loft(stations, slot, n=5):
    """stations: [(z, x, y, width, height, corner radius)]; a rounded box swept along z."""
    o = loft('bx', [[(x + a, y + b, z) for a, b in round_sec(w, h, min(r, w / 2 - 1e-5, h / 2 - 1e-5), n)] for z, x, y, w, h, r in stations], slot); sharp(o, 50); return o

def rod(r, z0, z1, slot, y=0, x=0, n=24, r2=None, bev=.0006): return cyl('rod', r, z1 - z0, slot, (x, y, (z0 + z1) / 2), n=n, r2=r2, bev=bev, axis='z')
def turned(profile, slot, y=0, x=0, n=36, rot=(0, 0, 0)): return lathe('turned', profile, slot, (x, y, 0), rot, n=n, axis='z')
def pipe(r, ri, z0, z1, slot, y=0, x=0, n=32, deep=.03, back=False):
    """A tube open at the muzzle end: the bore is a real recess."""
    c = .0006
    return turned([(r - c, z0), (r, z0 + c), (r, z1 - c), (r - c, z1), (ri + c, z1), (ri, z1 - c), (ri, max(z0 + .001, z1 - deep))] if not back else [(ri, min(z1 - .001, z0 + deep)), (ri, z0 + c), (ri + c, z0), (r - c, z0), (r, z0 + c), (r, z1 - c), (r - c, z1)], slot, y, x, n)

def screw(x, y, z, r=.0032, slot='steel', side=None, h=.0012, n=10):
    """Socket-head screw flush on a side face; side is the sign of x."""
    s = side if side is not None else (1 if x > 0 else -1)
    o = lathe('screw', [(r, -.001), (r, h * .7), (r * .85, h), (r * .5, h), (r * .46, h * .1)], slot, n=n, axis='x'); return place(o, (x, y, z), (0, 0, 0) if s > 0 else (0, math.pi, 0))
def screws(pts, x, v=None, r=.0032, slot='steel', sides=(-1, 1)):
    return [screw(s * x, v.y(b) if v else b, v.z(a) if v else a, r, slot, s) for a, b in pts for s in sides]
def dome(pos, r, h, slot, axis='y', rot=(0, 0, 0), n=16): return lathe('dome', [(r, -.001), (r, h * .35), (r * .8, h * .8), (r * .4, h)], slot, pos, rot, n=n, axis=axis)

def slot_cut(z0, z1, y0, y1, w, x=0, r=None, corner=3):
    """Cutter: an oblong hole across the weapon."""
    r = min(z1 - z0, y1 - y0) / 2 * .999 if r is None else r
    return prism('c', fillet([(z0, y0, r), (z1, y0, r), (z1, y1, r), (z0, y1, r)], corner), w, 'dark', 'x', (x, 0, 0), bev=0)
def merge(objs):
    bm = bmesh.new()
    for o in objs:
        apply(o); me = o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.objects.remove(o)
    me = bpy.data.meshes.new('cutter'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); q = bpy.data.objects.new('cutter', me); bpy.context.collection.objects.link(q); return q
def carve(o, cutters, bev=0, seg=1, lining=None):
    """Remove the cutters. Bevels already on the object are applied first; bev adds a fine edge round the new holes."""
    apply(o); n = len(o.data.materials)
    def box3(m): q = [v.co for v in m.vertices]; return [f(v[i] for v in q) for i in range(3) for f in (min, max)] if q else None
    def vol(m): b = bmesh.new(); b.from_mesh(m); q = b.calc_volume(); b.free(); return q
    lim, v0 = box3(o.data), vol(o.data)
    for c in cutters:   # keep the first solver whose result only removes material
        apply(c); ok = False
        for sv in ('MANIFOLD', 'EXACT', 'FLOAT'):
            m = o.modifiers.new('b', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = sv; old = o.data; me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.remove(m); q = box3(me); v1 = vol(me)
            if q and all((a <= b + 1e-5) if i % 2 else (a >= b - 1e-5) for i, (a, b) in enumerate(zip(q, lim))) and v0 * .02 < v1 <= v0 * 1.0001 and len(me.polygons) != len(old.polygons): o.data = me; v0 = v1; ok = True; break
        if not ok: print('carve: cutter had no clean effect', [round(k, 4) for k in c.matrix_world.translation], [round(k, 4) for k in c.dimensions])
        bpy.data.objects.remove(c)
    while len(o.data.materials) > n: o.data.materials.pop()
    for p in o.data.polygons: p.material_index = min(p.material_index, n - 1)
    if bev: bevel(o, bev, seg, 50)
    return o

def fluted(r, y0, y1, slot, x=0, z=0, n=30, d=.0022, lip=.004, axis='y'):
    """Ribbed collar: raised ribs with plain chamfered ends, along y or z."""
    A = [];
    for i in range(n):
        for f, q in ((0, r - d), (.18, r), (.58, r), (.76, r - d)): a = (i + f) / n * math.tau; A.append((math.cos(a) * q, math.sin(a) * q))
    c = [(math.cos(math.atan2(b, a)) * (r - d), math.sin(math.atan2(b, a)) * (r - d)) for a, b in A]; rings = []
    for h, P in ((y0, [(a * .93, b * .93) for a, b in c]), (y0 + lip * .4, c), (y0 + lip * .6, c), (y0 + lip * 1.4, A), (y1 - lip * 1.4, A), (y1 - lip * .6, c), (y1 - lip * .4, c), (y1, [(a * .93, b * .93) for a, b in c])): rings.append([(x + a, h, z - b) if axis == 'y' else (x + a, z + b, h) for a, b in P])
    o = loft('fl', rings, slot); sharp(o, 35); return o

def smooth(o, deg=50): apply(o); o.data.shade_smooth(); sharp(o, deg); return o
def turn(o, rot, pivot=(0, 0, 0)):
    from mathutils import Euler
    p = Matrix.Translation(pivot); o.matrix_world = p @ Euler(rot, 'XYZ').to_matrix().to_4x4() @ p.inverted() @ o.matrix_world; return o

def bake_ao(objs, dist, samples=48, floor=.12):
    """Vertex occlusion through Cycles: the same result as lib.occlusion, fast enough for dense small parts."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = dist
    for o in bpy.data.objects: o.select_set(False)
    for o in objs:
        ca = o.data.color_attributes.get('Color') or o.data.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER'); o.data.color_attributes.active_color = ca; o.data.color_attributes.render_color_index = 0; o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    for o in objs:
        me = o.data; ca = me.color_attributes['Color']; n = len(ca.data); a = [0.0] * n * 4; ca.data.foreach_get('color', a); N = me.corner_normals; acc = {}
        for i, l in enumerate(me.loops): q = N[i].vector; k = (l.vertex_index, round(q.x, 1), round(q.y, 1), round(q.z, 1)); e = acc.setdefault(k, [0, 0, []]); e[0] += a[i * 4]; e[1] += 1; e[2].append(i)
        for t, c, L in acc.values():
            f = max(floor, t / c)
            for i in L: a[i * 4:i * 4 + 4] = (f, f, f, 1)
        ca.data.foreach_set('color', a)

def finish(name, groups, ao=.045, rays=32, meta=None, lean=0):
    """groups: {object name: (parts, pivot)}. Joins, bakes occlusion and UVs, sets each origin on its pivot, exports."""
    objs = {}
    for k, (parts, piv) in groups.items():
        for o in parts:
            smooth(o)
            if lean:   # dissolve what the eye cannot see: flat subdivisions and very shallow curvature steps
                bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(lean), verts=bm.verts, edges=bm.edges, delimit={'SHARP'}); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bm.to_mesh(o.data); bm.free()
        o = join(parts, k, weighted=False); w = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 100; apply(o); objs[k] = o
    bake_ao(list(objs.values()), ao)
    for o in objs.values(): box_uv(o)
    for k, (parts, piv) in groups.items(): o = objs[k]; o.name = k; o.data.transform(Matrix.Translation(-Vector(piv))); o.location = piv
    bpy.context.view_layer.update(); export(list(objs.values()), name)
    lo = [min((o.matrix_world @ v.co)[i] for o in objs.values() for v in o.data.vertices) for i in range(3)]; hi = [max((o.matrix_world @ v.co)[i] for o in objs.values() for v in o.data.vertices) for i in range(3)]
    print('META', name, 'size', [round(b - a, 3) for a, b in zip(lo, hi)], 'z', round(lo[2], 3), round(hi[2], 3), {k: sum(len(p.vertices) - 2 for p in o.data.polygons) for k, o in objs.items()}, {k: tuple(round(c, 4) for c in o.location) for k, o in objs.items()}, meta or ''); return objs

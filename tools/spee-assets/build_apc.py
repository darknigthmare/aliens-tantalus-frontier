"""M577 armoured personnel carrier, Aliens (1986).
Visual references: licensed Hiya/Sideshow APC 909079 (door, wheel discs, front markings),
and the earlier large-scale model side views. The 7.2 m project length and 3 m width
are modelling choices, not dimensions certified by the collectible manufacturer."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

def hull(name, pts, slot, bev=.012, seg=2):
    """Convex solid through the points, flat faces merged."""
    bm = bmesh.new()
    for p in pts: bm.verts.new(p)
    r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=list({g for g in list(r['geom_interior']) + list(r['geom_unused']) if isinstance(g, bmesh.types.BMVert)}), context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=.02, verts=bm.verts, edges=bm.edges); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(material(slot))
    if bev: bevel(o, bev, seg)
    return o

def plate(name, poly, thick, slot, bev=.004):
    """A flat polygon given in 3D, thickened along its normal (both ways)."""
    p = [Vector(q) for q in poly]; n = Vector((0, 0, 0))
    for i in range(len(p)): n += (p[i] - p[0]).cross(p[(i + 1) % len(p)] - p[0])
    n = n.normalized() * thick / 2; m = len(p); V = [q - n for q in p] + [q + n for q in p]
    o = mesh(name, V, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)], slot)
    if bev: bevel(o, bev, 2)
    return o

def bar(name, a, b, w, h, slot, bev=.004, up=(0, 1, 0)):
    a, b = Vector(a), Vector(b); z = (b - a).normalized(); x = Vector(up).cross(z)
    x = Vector((1, 0, 0)) if x.length < 1e-4 else x.normalized(); y = z.cross(x); o = box(name, (w, h, (b - a).length), slot, bev=bev)
    o.matrix_world = Matrix.Translation((a + b) / 2) @ Matrix((x, y, z)).transposed().to_4x4(); return o

def bolts(name, pts, n, r=.009, slot='hull2', h=.012):
    """Small domed heads at the points, axis n."""
    q = Vector(n).to_track_quat('Y', 'X'); V, F = [], []
    for p in pts:
        a = len(V)
        for k, (rr, hh) in enumerate(((r, 0), (r, h * .6), (r * .55, h))):
            for i in range(6): V.append(Vector(p) + q @ Vector((rr * math.cos(i * 1.0472), hh, rr * math.sin(i * 1.0472))))
        for k in (0, 1): F += [(a + k * 6 + i, a + k * 6 + (i + 1) % 6, a + k * 6 + 6 + (i + 1) % 6, a + k * 6 + 6 + i) for i in range(6)]
        F.append(tuple(a + 12 + i for i in range(6)))
    return mesh(name, V, F, slot, True)

DIG = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abfgcd', 'D': 'abcdef', 'A': 'abcefg', 'E': 'afged', 'C': 'afed', 'U': 'bcdef', 'S': 'afgcd', 'P': 'abgef', 'L': 'fed', 'O': 'abcdef', 'N': 'abcef', '-': 'g', 'F': 'afge', 'H': 'bcefg'}
def text(s, o, right, up, h, slot='white', w=None, t=None, thick=.003):
    """Stencilled seven-bar characters as thin plates. o: lower left corner, right/up: unit directions."""
    o, r, u = Vector(o), Vector(right).normalized(), Vector(up).normalized(); w = w or h * .55; t = t or h * .17; out = []
    seg = {'a': (0, h - t, w, h), 'b': (w - t, h / 2, w, h), 'c': (w - t, 0, w, h / 2), 'd': (0, 0, w, t), 'e': (0, 0, t, h / 2), 'f': (0, h / 2, t, h), 'g': (0, h / 2 - t / 2, w, h / 2 + t / 2)}
    for i, c in enumerate(s):
        q = o + r * i * w * 1.35
        for k in DIG.get(c, ''):
            x0, y0, x1, y1 = seg[k]; g = DIG[c]
            if k in 'bcef':                    # keep the bars from overlapping
                if k in 'bf': y1 -= t * ('a' in g); y0 += t / 2 * ('g' in g)
                else: y0 += t * ('d' in g); y1 -= t / 2 * ('g' in g)
            out.append(plate('tx', [q + r * a + u * b for a, b in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], thick, slot, 0)); out[-1]['mid'] = list(o + r * w * (1.35 * len(s) - .35) / 2); out[-1]['dir'] = list(r)      # lets a mirrored copy stay readable
    return out

def grille(name, o, right, up, w, h, nx, ny, r=.006, slot='dark', back=True):
    """Wire mesh: crossed flat bars in front of a dark plate."""
    o, R, U = Vector(o), Vector(right).normalized(), Vector(up).normalized(); n = R.cross(U); out = []
    if back: out.append(plate(name, [o, o + R * w, o + R * w + U * h, o + U * h], .004, 'dark', 0))
    for i in range(1, nx): p = o + R * w * i / nx + n * .008; out.append(plate(name, [p - R * r / 2, p + R * r / 2, p + R * r / 2 + U * h, p - R * r / 2 + U * h], .006, slot, 0))
    for i in range(1, ny): p = o + U * h * i / ny + n * .011; out.append(plate(name, [p - U * r / 2, p + R * w - U * r / 2, p + R * w + U * r / 2, p + U * r / 2], .006, slot, 0))
    return out

def finish(objs, name, pivot=(0, 0, 0), others=(), floor=None, dist=.6, rays=32, strength=1.0):
    q = join(objs, name); occlusion(q, dist, rays, floor, strength, others); box_uv(q); p = Vector(pivot)
    q.data.transform(Matrix.Translation(-p)); q.matrix_world = Matrix.Translation(p); return q

def join(objs, name, weighted=True):
    """lib.join with a single dependency graph evaluation: hundreds of small parts stay quick."""
    d = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); mats = []; done = []
    for o in objs: done.append((bpy.data.meshes.new_from_object(o.evaluated_get(d), depsgraph=d) if o.modifiers else o.data.copy(), o.matrix_world.copy()))
    for me, w in done:
        idx = []
        for m in me.materials:
            if m not in mats: mats.append(m)
            idx.append(mats.index(m))
        me.transform(w)
        if w.determinant() < 0: me.flip_normals()
        a = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        for f in bm.faces[a:]: f.material_index = idx[f.material_index] if f.material_index < len(idx) else 0
    bpy.data.batch_remove(objs); bpy.data.batch_remove([m for m, _ in done])
    out = bpy.data.meshes.new(name); bm.to_mesh(out); bm.free()
    for m in mats: out.materials.append(m)
    q = bpy.data.objects.new(name, out); bpy.context.collection.objects.link(q)
    if weighted: w = q.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 60; apply(q)
    return q

def occlusion(o, dist=.6, rays=32, floor=None, strength=1.0, others=()):
    """lib.occlusion with all reads done before the writes (writing colours resets the cached normals at every call)."""
    from mathutils.bvhtree import BVHTree
    import numpy as np
    V, F = [], []
    for q in (o, *others):
        a = len(V); V += [q.matrix_world @ v.co for v in q.data.vertices]; F += [[a + i for i in p.vertices] for p in q.data.polygons]
    t = BVHTree.FromPolygons(V, F); D = []
    for i in range(rays): z = 1 - (i + .5) / rays; a = i * 2.39996; r = math.sqrt(1 - z * z); D.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    W0 = sum(d.z for d in D); me = o.data; n = len(me.loops); N = np.empty(n * 3, 'f'); me.corner_normals.foreach_get('vector', N); N = N.reshape(-1, 3); I = np.empty(n, 'i'); me.loops.foreach_get('vertex_index', I); C = np.ones((n, 4), 'f'); cache = {}; K = np.round(N, 1)
    for li in range(n):
        k = (int(I[li]), *K[li].tolist()); a = cache.get(k)
        if a is None:
            v = Vector(N[li].tolist()); p = V[k[0]] + v * .003; q = v.to_track_quat('Z', 'Y'); s = 0
            for d in D:
                r = q @ d; h = t.ray_cast(p, r, dist)
                if h[0]: s += d.z * (1 - h[3] / dist) ** .6
                elif floor is not None and r.y < 0 and (p.y - floor) / -r.y < dist: s += d.z * .5
            a = cache[k] = max(.08, 1 - strength * s / W0)
        C[li, :3] = a
    ca = me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER'); ca.data.foreach_set('color', C.ravel()); me.color_attributes.render_color_index = 0; me.color_attributes.active_color_index = 0; return o

W, R, WB, WX = 1.5, .66, 2.15, 1.22       # half width, wheel radius, half wheelbase, wheel centre

def body():
    P = []; add = P.append
    # Slab sides, shoulder and roof: six points per section, front to rear.
    ST = [(3.2, 1.49, 1.47, 1.42, 1.61, .22), (1.27, 1.5, 1.47, 1.14, 1.88, .19), (.95, 1.5, 1.63, 1.09, 1.92, .16), (.3, 1.5, 1.63, .98, 2.01, .16), (-1.45, 1.5, 1.63, .98, 2.01, .16), (-1.75, 1.5, 1.6, .99, 1.96, .18), (-2.86, 1.5, 1.47, 1.3, 1.6, .3)]
    rings = [[(-xs, yb, z), (-xs, ys, z), (-xr, yr, z), (xr, yr, z), (xs, ys, z), (xs, yb, z)] for z, xs, ys, xr, yr, yb in ST]
    h = loft('body', rings, 'hull', smooth=False)
    for s in (-1, 1):
        for out in ([(2.94, 0), (2.94, .97), (2.62, 1.37), (1.68, 1.37), (1.27, .95), (1.24, 0)], [(-1.24, 0), (-1.24, .86), (-1.83, 1.42), (-3.4, 1.42), (-3.4, 0)]):
            cut(h, prism('arch', out, .9, 'dark', pos=(s * (.86 + .45), 0, 0), bev=0))
    # Rear flare: open underneath, the wheel stands proud of the hull there.
    cut(h, box('open', (1.4, 1.3, 1.2), 'dark', (-1.56, .8, -3.05), bev=0)); cut(h, box('open', (1.4, 1.3, 1.2), 'dark', (1.56, .8, -3.05), bev=0))
    # Sliding door opening on the right, and the compartment behind it.
    cut(h, box('room', (2.13, 1.19, 2.04), 'interior', (-.345, 1.01, -.115), bev=0))
    cut(h, prism('door', [(.86, .4), (.86, 1.5), (.78, 1.58), (-.34, 1.58), (-.42, 1.47), (-.42, .4)], .5, 'interior', pos=(-1.4, 0, 0), bev=0))
    # Side intakes on the left.
    for z0, z1 in ((-.83, -.42), (.5, .91)): cut(h, box('gr', (.12, .36, z1 - z0), 'dark', (1.5, .92, (z0 + z1) / 2), bev=0))
    for z0, z1 in ((-.83, -.06), (.1, .87)): cut(h, prism('lgr', [(z0 + .07, .35), (z0, .42), (z0 + .07, .5), (z1 - .07, .5), (z1, .42), (z1 - .07, .35)], .1, 'dark', pos=(1.5, 0, 0), bev=0))
    bevel(h, .012, 2); add(h)
    for z0, z1 in ((-.83, -.42), (.5, .91)): P.extend(grille('gm', (1.475, .74, z1), (0, 0, -1), (0, 1, 0), z1 - z0, .36, 16, 14, .008, 'gun'))
    for z0, z1 in ((-.83, -.06), (.1, .87)): P.extend(grille('gm', (1.475, .35, z1 - .02), (0, 0, -1), (0, 1, 0), z1 - z0 - .04, .15, 28, 6, .008, 'gun'))
    # Panel frames, seams and small hatches of the left side.
    def frame(x, z0, z1, y0, y1, t=.012, slot='hull2'):
        for a, b in (((x, y0, z0), (x, y0, z1)), ((x, y1, z0), (x, y1, z1)), ((x, y0, z0), (x, y1, z0)), ((x, y0, z1), (x, y1, z1))): add(bar('fr', a, b, .008 if a[1] != b[1] else .008, t, slot, 0) if a[2] != b[2] else box('fr', (.008, abs(b[1] - a[1]), t), slot, ((x), (y0 + y1) / 2, a[2]), bev=0))
    frame(1.501, -.93, 1.25, .62, 1.22); frame(1.501, .2, .43, .73, .97); frame(1.501, -.38, -.22, .72, .87)
    add(box('sk', (.02, .012, 2.42), 'hull2', (1.5, .64, 0), bev=.002)); add(box('sk', (.03, .05, 2.42), 'hull', (1.505, .27, 0), bev=.006))
    for z in (.93, 1.08):
        add(cyl('ex', .075, .1, 'hull', (1.52, .43, z), axis='x', n=28, bev=.01)); add(cyl('ex2', .055, .02, 'dark', (1.57, .43, z), axis='x', n=24)); add(lathe('exr', [(.058, 0), (.075, 0), (.075, .02), (.058, .02)], 'hull', (1.565, .43, z), axis='x', n=24))
    # Crew compartment behind the open door: ribbed green walls, benches with their curved backs.
    for a in (box('in', (.03, 1.19, 2.04), 'interior', (.7, 1.01, -.115), bev=0), box('in', (2.1, .03, 2.04), 'dark', (-.35, .43, -.115), bev=0), box('in', (2.1, 1.19, .03), 'interior', (-.35, 1.01, .885), bev=0), box('in', (2.1, 1.19, .03), 'interior', (-.35, 1.01, -1.115), bev=0), box('bn', (.42, .06, 1.7), 'interior', (.5, .82, -.2)), box('in', (2.1, .03, 2.04), 'interior', (-.35, 1.59, -.115), bev=0)): add(a)
    for i in range(3):
        z = .45 - i * .5; add(box('cu', (.38, .06, .4), 'rubber', (.5, .88, z), bev=.02)); add(box('bk', (.05, .6, .4), 'hull', (.66, 1.2, z), bev=.015))
        for k in range(5): add(box('rb', (.03, .02, .3), 'hull2', (.633, 1.0 + k * .095, z), bev=.006))
    # Fixed lower runner and seal; the leaf itself is exported separately.
    add(box('rl', (.05, .04, 2.64), 'hull2', (-1.52, .345, -.46), bev=.006))
    for z in (.8, -.05, -.9): add(box('rk', (.06, .07, .09), 'hull', (-1.54, .34, z), bev=.012))
    add(box('ds', (.03, 1.2, .05), 'rubber', (-1.49, .98, .86), bev=.008))
    for k in range(3): add(box('vt', (.01, .06, .07), 'dark', (-1.502, 1.3 + k * .08, -1.16), bev=0))
    for z in (.55, -.45): add(cyl('ey', .035, .04, 'steel', (-1.33, 1.79, z), (0, 0, .75), n=16, bev=.006))
    # Nose: low box with a flat deck, chamfered corners.
    N = [(s * 1.42, .91, 4.05) for s in (-1, 1)] + [(s * 1.36, .39, 3.88) for s in (-1, 1)] + [(s * 1.49, y, 2.95) for s in (-1, 1) for y in (.22, .91)] + [(s * 1.49, .91, 3.2) for s in (-1, 1)]
    n = hull('nose', N, 'hull', 0); cut(n, box('sl', (2.05, .2, .4), 'dark', (0, .42, 3.98), bev=0)); bevel(n, .014, 2); add(n)
    add(box('slb', (2.03, .19, .03), 'dark', (0, .42, 3.79), bev=0)); add(box('nk', (2.96, 1.2, .3), 'hull', (0, .9, 3.07), bev=0))
    for s in (-1, 1):
        # Headlamps in the recess, side marker, towing shackle.
        add(box('hl', (.3, .13, .12), 'gun', (s * .8, .43, 3.86), bev=.02)); add(box('hl', (.25, .09, .02), 'lamp', (s * .8, .43, 3.925), bev=.008)); add(box('hg', (.32, .012, .03), 'hull', (s * .8, .43, 3.94), bev=.003))
        add(box('mk', (.012, .06, .1), 'lamp', (s * 1.436, .5, 3.6), (0, s * .095, 0), bev=.003)); add(box('mkf', (.01, .085, .125), 'hull2', (s * 1.43, .5, 3.6), (0, s * .095, 0), bev=.004))
        add(box('sh', (.09, .09, .06), 'hull2', (s * .42, .47, 3.93), bev=.012)); add(cyl('shp', .018, .13, 'steel', (s * .42, .44, 3.975), axis='x', n=12)); add(tube('shk', [(s * .42 - .045, .44, 3.975), (s * .42 - .06, .36, 3.985), (s * .42, .3, 3.99), (s * .42 + .06, .36, 3.985), (s * .42 + .045, .44, 3.975)], .012, 'steel', 8))
    # Cab: two slanted frames with the faceted hood and the wrap-round glazing between them.
    y0, zr = .9, 3.2
    add(hull('bl', [(x, .9, 4.05 - (0 if x > 1.3 else .02)) for x in (1.22, 1.42)] + [(x, .9, 3.0) for x in (1.22, 1.49)] + [(x, 1.61, zr) for x in (1.22, 1.44)] + [(x, 1.61, 3.0) for x in (1.22, 1.44)] + [(1.49, 1.47, 3.33), (1.49, 1.47, 3.0)], 'hull', .012))
    add(hull('bm', [(x, .9, 4.02) for x in (-.3, -.16)] + [(x, .9, 3.0) for x in (-.3, -.16)] + [(x, 1.61, zr + .02) for x in (-.27, -.16)] + [(x, 1.61, 3.0) for x in (-.3, -.16)], 'hull', .012))
    P0, P1, A, B, C = (-.16, .915, 3.99), (1.24, .915, 4.0), (.36, 1.42, 3.5), (-.16, 1.38, 3.36), (1.24, 1.0, 3.5); low = [(x, .7, 3.3) for x in (-.16, 1.24)] + [(-.16, 1.4, 3.2), (.4, 1.4, 3.2), (1.24, .92, 3.2)]
    add(hull('hood', [P0, P1, A, B, C] + low, 'hull', .008)); T0, T1, T2 = (-.16, 1.59, 3.215), (.36, 1.59, 3.215), (1.24, 1.59, 3.215)
    add(hull('gl', [T0, T1, B, A, (-.16, 1.4, 3.15), (.4, 1.4, 3.15), (-.16, 1.6, 3.15), (.4, 1.6, 3.15)], 'glass', 0)); add(hull('gl2', [T1, T2, C, A, (.4, 1.4, 3.15), (1.24, .95, 3.15), (.4, 1.6, 3.15), (1.24, 1.6, 3.15)], 'glass', 0))
    for a, b in ((B, A), (A, C), (T1, A), (T0, T1), (T1, T2), (T2, C), (T0, B)):
        a, b = Vector(a), Vector(b); q = Vector((0, .5, .86)) * .006; add(bar('gf', a + q, b + q, .045, .016, 'hull2', .003, up=(0, .5, .86))); k = max(2, int((b - a).length / .07)); add(bolts('gb', [a + (b - a) * (i + .5) / k + Vector((0, .5, .86)) * .014 for i in range(k)], (0, .5, .86), .007, 'steel', .007))
    # Left cab door: raised plate with bevelled rim, hinges, handle.
    DR = [(3.7, .44), (3.62, .7), (3.68, .95), (3.4, 1.33), (3.2, 1.37), (3.12, 1.28), (3.08, .42), (3.16, .34)]
    def dx(z): return 1.42 + (1.49 - 1.42) * min(1, (4.05 - z) / .85)
    V = [(dx(z) + d, y, z) for d in (-.02, .045) for z, y in DR]; add(bevel(mesh('cd', V, [tuple(range(8)), tuple(range(15, 7, -1))] + [(i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8) for i in range(8)], 'hull'), .025, 3))
    for y in (.72, 1.18): add(cyl('hn', .022, .12, 'steel', (1.535, y, 3.05), n=14, bev=.004)); add(box('hn', (.02, .1, .1), 'hull2', (1.505, y, 3.05), bev=.005))
    add(box('hr', (.012, .12, .14), 'dark', (dx(3.52) + .047, .74, 3.52), (0, -.08, 0), bev=.006)); add(tube('hh', [(dx(3.52) + .05, .78, 3.57), (dx(3.5) + .085, .77, 3.52), (dx(3.5) + .08, .72, 3.46)], .012, 'steel', 8))
    # Roof fittings.
    def ry(z): return 1.61 + (1.88 - 1.61) * (3.2 - z) / 1.93 if z > 1.27 else 1.88 + (2.01 - 1.88) * min(1, (1.27 - z) / .97)
    for x, z in ((-1.05, 3.0), (1.0, 3.0)):
        for k in (-1, 0, 1): add(box('cl', (.02, .09, .05), 'hull2', (x + k * .05, ry(z) + .05, z - abs(k) * .03), (0, k * .5, 0), bev=.004))
        add(box('clb', (.17, .015, .12), 'hull2', (x, ry(z) + .008, z), (.14, 0, 0), bev=.004))
    for x, z in ((-.05, 2.86), (-.8, 2.0), (.85, 2.0), (.55, 1.2), (-.6, 1.2)): add(tube('lug', [(x - .05, ry(z), z), (x - .035, ry(z) + .055, z), (x + .035, ry(z) + .055, z), (x + .05, ry(z), z)], .009, 'steel', 8))
    for x, z in ((-.5, 2.9), (.5, 2.72)): add(box('st', (.22, .01, .025), 'hull2', (x, ry(z) + .006, z), (.14, 0, 0), bev=.003))
    for s in (-1, 1): add(bar('rs', (s * 1.415, 1.612, 3.18), (s * 1.135, 1.885, 1.27), .012, .01, 'hull2', 0)); 
    # Commander's hatch: raised slabs, box, folded grille shield.
    for s in (-1, 1):
        add(hull('sl', [(s * x, y, z) for x, y, z in ((.32, 2.0, .2), (.95, 2.0, .16), (1.12, 1.9, .05), (1.12, 1.9, -1.15), (.95, 2.0, -1.2), (.32, 2.0, -1.2), (.38, 2.09, -.1), (.92, 2.07, -.1), (1.0, 1.99, -.15), (1.0, 1.99, -1.05), (.92, 2.07, -1.1), (.38, 2.09, -1.1))], 'hull', .008))
        for z in (-.28, -.62, -.9): add(box('hp', (.1, .03, .22), 'hull', (s * 1.06, 1.975, z), (0, 0, -s * .72), bev=.006))
    add(hull('hb', [(x, y, z) for x in (-.27, .27) for y, z in ((2.0, -.16), (2.0, -.7), (2.24, -.24), (2.2, -.6))], 'hull', .012)); add(cyl('hbk', .03, .56, 'steel', (0, 2.13, -.42), axis='x', n=14)); add(box('hv', (.4, .07, .02), 'glass', (0, 2.13, -.185), (-.3, 0, 0), bev=.004))
    a, b = Vector((0, 2.02, .1)), Vector((0, 2.36, -.16))
    for x in (-.24, .24): add(bar('gs', a + Vector((x, 0, 0)), b + Vector((x * .85, 0, 0)), .03, .02, 'hull2'))
    for k in range(9): x = -.21 + k * .0525; add(bar('gs', a + Vector((x, 0, 0)), b + Vector((x * .85, 0, 0)), .012, .012, 'hull2', 0))
    for q, f in ((a, 1), (a.lerp(b, .5), .92), (b, .85)): add(bar('gs', q + Vector((-.24 * f, 0, 0)), q + Vector((.24 * f, 0, 0)), .02, .02, 'hull2'))
    # Rear roof: turret race, ventilators, clamps with rolled gear.
    add(lathe('race', [(.62, 0), (.62, .03), (.56, .045), (.5, .045)], 'hull2', (0, 1.96, -1.9), n=56))
    def rr(z): return 1.96 - (1.96 - 1.6) * max(0, -1.75 - z) / 1.11
    t = math.atan2(.36, 1.11)
    for s in (-1, 1):
        add(box('vb', (.42, .09, .36), 'hull', (s * .95, rr(-2.45) + .03, -2.45), (-t, 0, 0), bev=.012))
        for k in range(12): add(box('vl', (.018, .035, .3), 'hull2', (s * .95 - .18 + k * .0327, rr(-2.45) + .075, -2.45), (-t, 0, .3), bev=0))
        for z in (-1.35, -1.55): add(box('gc', (.05, .1, .05), 'gun', (s * 1.29, 1.8, z), bev=.008))
        add(cyl('gr', .035, .75, 'hull', (s * 1.3, 1.79, -1.78), axis='z', n=16, bev=.012)); add(cyl('gr2', .05, .3, 'hull', (s * 1.12, 1.94, -1.48), axis='z', n=16, bev=.012)); add(box('gp', (.012, .2, .16), 'hull2', (s * 1.36, 1.74, -1.42), (0, 0, s * .72), bev=.004))
        # Flare over the rear wheel: slab with a turned-down lip.
        add(hull('fl', [(s * x, y, z) for x, y, z in ((1.0, 1.6, -1.8), (1.52, 1.6, -1.85), (1.52, 1.46, -1.88), (1.0, 1.46, -1.88), (1.52, 1.57, -2.86), (1.0, 1.57, -2.86), (1.52, 1.45, -2.8), (1.0, 1.45, -2.8))], 'hull', .012))
    add(hull('fa', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((1.52, 1.585, -2.8), (1.52, 1.25, -3.12), (1.52, 1.46, -2.72), (1.52, 1.235, -3.07))], 'hull', .01))
    fn = Vector((0, .7, -.72)).normalized()
    def fp(x, k, d=0): return Vector((x, 1.585, -2.8)).lerp(Vector((x, 1.25, -3.12)), k) + fn * d
    fr = (-.78, 0, 0)
    for s in (-1, 1):
        for x in (1.28,):
            add(box('rl', (.16, .1, .06), 'gun', fp(s * x, .5, .045), fr, bev=.01)); add(box('rl', (.13, .07, .015), 'lamp' if s > 0 else 'red', fp(s * x, .5, .08), fr, bev=.006))
            for q in (-.05, .05): add(tube('rlg', [fp(s * x + q, .3, .03), fp(s * x + q, .36, .12), fp(s * x + q, .64, .12), fp(s * x + q, .7, .03)], .006, 'steel', 6))
        add(box('jb', (.27, .17, .07), 'hull', fp(s * .92, .5, .05), fr, bev=.012)); add(box('jb', (.2, .11, .02), 'hull2', fp(s * .92, .5, .088), fr, bev=.008)); add(box('jb', (.13, .05, .02), 'hull', fp(s * .92, .5, .1), fr, bev=.005))
    # Rear wall between the wheels: louvres, mesh, ladder and the two rails that let the turret slide down.
    add(hull('rw', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((.84, 1.5, -2.2), (.84, .25, -2.2), (.84, 1.5, -2.84), (.72, 1.45, -2.98), (.72, .75, -3.06), (.84, .7, -2.92), (.72, .24, -2.98), (.84, .24, -2.84))], 'hull', .014))
    for k in range(9): add(box('lv', (.42, .014, .012), 'dark', (-.12 - .02, .38 + k * .105, -2.98 - .08 * min((.38 + k * .105 - .24) / .51, 1 - (.38 + k * .105 - .75) / .7 * 1.0) - .003), bev=0))
    P.extend(grille('rm', (.52, .3, -3.055), (-1, 0, 0), (0, 1, 0), .3, 1.1, 8, 26, .008, 'gun'))
    for k in range(5): y = .32 + k * .22; add(bar('zz', (.24, y, -3.07), (.5, y + .1, -3.07), .02, .02, 'hull2', 0, up=(0, 0, 1))); add(bar('zz', (.5, y + .1, -3.07), (.24, y + .2, -3.07), .02, .02, 'hull2', 0, up=(0, 0, 1)))
    for x in (.62, .14):
        path = [(x, 2.02, -1.7), (x, 2.02, -2.15), (x, 1.96, -2.5), (x, 1.82, -2.8), (x, 1.6, -3.04), (x, 1.32, -3.18), (x, 1.0, -3.21), (x, .2, -3.19)]; fine = []
        for i in range(len(path) - 1):
            a, b, c, d = [Vector(path[max(0, min(len(path) - 1, i + j))]) for j in (-1, 0, 1, 2)]
            for q in range(5): u = q / 5; fine.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
        fine.append(Vector(path[-1])); rg = []
        for i, p in enumerate(fine): d = (fine[min(len(fine) - 1, i + 1)] - fine[max(0, i - 1)]).normalized(); n2 = -d.cross(Vector((1, 0, 0))); rg.append([p + Vector((sx * .045, 0, 0)) + n2 * sy * .03 for sx, sy in ((-1, -1), (-1, 1), (-.45, 1), (-.45, .2), (.45, .2), (.45, 1), (1, 1), (1, -1))])
        add(loft('rail', rg, 'hull', smooth=False))
        for y, z in ((1.3, -3.18), (.62, -3.2)): add(box('rj', (.13, .14, .1), 'hull', (x, y, z), bev=.012)); add(cyl('rk', .028, .16, 'hull2', (x, y - .16, z + .1), axis='z', n=14))
        add(cyl('rk', .04, .16, 'hull2', (x, 1.5, -2.98), (.7, 0, 0), axis='z', n=16, bev=.006))
    for x in (-.42, -.68): add(tube('ld', [(x, 1.5, -2.95), (x, 1.62, -3.12), (x, 1.5, -3.2), (x, 1.1, -3.21), (x, .34, -3.2), (x, .32, -3.02)], .014, 'hull2', 8))
    for k in range(6): add(cyl('ldr', .011, .26, 'hull2', (-.55, .42 + k * .19, -3.205), axis='x', n=10))
    # Unit marks on the nose and grab bolts along the seams.
    fu = Vector((0, .52, .17)).normalized(); P.extend(text('2D', (-.12, .69, 3.985), (1, 0, 0), fu, .13)); P.extend(text('SULACO', (-.12, .63, 3.965), (1, 0, 0), fu, .035, thick=.002))
    add(bolts('bt', [(1.502, .67, -.9 + i * .19) for i in range(12)] + [(1.502, .33, -1.15 + i * .3) for i in range(8)], (1, 0, 0))); add(bolts('bt', [(-1.502, 1.6, -1.1 + i * .3) for i in range(8)], (-1, 0, 0)))
    for s in (-1, 1): add(box('ax', (.5, .3, .3), 'dark', (s * .75, R, WB), bev=.03)); add(box('ax', (.5, .3, .3), 'dark', (s * .75, R, -WB), bev=.03))
    return P

def door():
    """Side access leaf: translates aft on Z, never swings into the crew compartment."""
    P = []; add = P.append
    x = -1.525; D = [(.86, .4), (.86, 1.5), (.8, 1.56), (-.32, 1.56), (-.42, 1.45), (-.42, .8), (-.29, .62), (-.29, .4)]
    add(prism('dr', D, .05, 'hull', pos=(x, 0, 0), bev=.012))
    add(prism('dr2', [(.22 + (a - .22) * .94, .98 + (b - .98) * .92) for a, b in D], .02, 'hull', pos=(x - .03, 0, 0), bev=.008))
    add(cyl('hd', .1, .02, 'hull2', (x - .04, .98, .72), axis='x', n=28, bev=.004))
    add(box('hd', (.03, .03, .2), 'hull', (x - .06, .98, .68), (.5, 0, 0), bev=.008))
    return P

def wheel(s, z):
    P = []; x = s * WX; hw = .28
    P.append(lathe('ty', [(.5, -hw), (.6, -hw), (.635, -hw * .8), (.64, 0), (.635, hw * .8), (.6, hw), (.5, hw)], 'rubber', (x, R, z), axis='x', n=64))
    n = 22
    for k in range(n):
        for q in (-1, 1):
            a = (k + (.5 if q > 0 else 0)) / n * math.tau; b = a + math.tau / n * .72; V = []
            for sx, r0 in ((hw + .012, .575), (hw + .012, .66), (hw * .5, .672), (.012, .67), (.012, .6)):
                for t in (0, .5, 1):
                    skew = (1 - sx / hw) * .13; aa = a + (b - a) * t + skew; V.append((x + q * sx, R + r0 * math.cos(aa), z + r0 * math.sin(aa)))
            F = [(i * 3 + t, i * 3 + t + 1, ((i + 1) % 5) * 3 + t + 1, ((i + 1) % 5) * 3 + t) for i in range(5) for t in (0, 1)] + [tuple(i * 3 for i in range(5)), tuple(i * 3 + 2 for i in range(4, -1, -1))]
            P.append(mesh('lug', V, F, 'rubber'))
    o = x + s * hw
    P.append(lathe('hb', [(.1, -.02), (.565, -.02), (.565, .035), (.545, .05), (.5, .052), (.49, .046), (.1, .046)], 'hull', (o, R, z), (0, 0, 0 if s > 0 else math.pi), axis='x', n=64))
    f = o + s * .05                       # proud half ring and spokes stamped on the disc
    ring = [(.2 * math.cos(a), .2 * math.sin(a)) for a in [i / 16 * math.pi * 1.1 - .5 for i in range(17)]]
    P.append(tube('rg', [(f, R + a, z + b) for a, b in ring], .01, 'hull2', 6)); P.append(cyl('ct', .035, .03, 'hull2', (f, R, z), axis='x', n=20, bev=.005))
    for a in (2.2, 5.1): P.append(bar('sp', (f, R + .2 * math.cos(a), z + .2 * math.sin(a)), (f, R + .49 * math.cos(a), z + .49 * math.sin(a)), .012, .016, 'hull2', 0, up=(1, 0, 0)))
    P.append(lathe('in', [(.1, 0), (.5, 0), (.5, .02), (.1, .02)], 'dark', (x - s * hw, R, z), axis='x', n=40)); return P

def turret():
    P = []; add = P.append; z0 = -1.9
    add(lathe('mt', [(.3, 1.99), (.5, 1.99), (.5, 2.05), (.4, 2.07), (.4, 2.12), (.3, 2.12)], 'hull2', (0, 0, z0), n=48))
    for s in (-1, 1): add(box('mf', (.12, .1, .9), 'hull2', (s * .3, 2.08, z0 - .05), bev=.012)); add(cyl('ms', .035, .5, 'steel', (s * .22, 2.09, z0 + .55), axis='z', n=14))
    # Faceted housing, side profile from the model photograph.
    prof = [(-1.17, 2.48), (-1.28, 2.67), (-2.53, 2.67), (-2.78, 2.54), (-2.78, 2.3), (-2.4, 2.07), (-1.4, 2.08), (-1.2, 2.24)]
    mid = [(-1.12, 2.4), (-1.2, 2.5), (-2.62, 2.5), (-2.86, 2.44), (-2.86, 2.36), (-2.5, 2.28), (-1.35, 2.28), (-1.14, 2.32)]
    rings = [[(s * .36, y, z) for z, y in prof] for s in (-1, 1)]; o = loft('hs', [[(-.6, y, z) for z, y in mid]] + rings + [[(.6, y, z) for z, y in mid]], 'hull2', smooth=False); add(bevel(o, .012, 2))
    add(box('tl', (.5, .19, .22), 'hull2', (0, 2.43, -2.9), bev=.015)); add(box('tl2', (.38, .12, .02), 'dark', (0, 2.43, -3.01), bev=.004))
    for s in (-1, 1): add(box('pn', (.02, .17, .72), 'hull', (s * .595, 2.36, -2.05), (0, 0, 0), bev=.008)); add(box('pn', (.2, .012, .28), 'hull', (s * .2, 2.676, -1.95), bev=.004))
    add(tube('hk', [(-.09, 2.67, -1.42), (-.09, 2.74, -1.42), (.09, 2.74, -1.42), (.09, 2.67, -1.42)], .012, 'steel', 8, 0)); add(tube('hk', [(-.09, 2.67, -1.52), (-.09, 2.74, -1.52), (.09, 2.74, -1.52), (.09, 2.67, -1.52)], .012, 'steel', 8, 0))
    # Gun cradle and the two barrels.
    add(hull('cr', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((.4, 2.58, -1.2), (.4, 2.28, -1.2), (.33, 2.56, -.76), (.33, 2.34, -.76), (.46, 2.43, -1.2), (.4, 2.43, -.74))], 'hull', .012))
    for s in (-1, 1):
        add(lathe('br', [(.04, -.76), (.095, -.76), (.095, -.58), (.075, -.56), (.075, -.4), (.09, -.39), (.09, -.27), (.072, -.25), (.04, -.25)], 'gun', (s * .19, 2.45, 0), axis='z', n=28)); add(cyl('bo', .045, .02, 'dark', (s * .19, 2.45, -.245), axis='z', n=20))
        for k in range(6): a = k * 1.047; add(cyl('bv', .011, .2, 'dark', (s * .19 + .083 * math.cos(a), 2.45 + .083 * math.sin(a), -.33), axis='z', n=8))
        add(box('sg', (.02, .08, .03), 'gun', (s * .19, 2.555, -.5), bev=.004))
    return P

def front_turret():
    P = []; c = (-.86, .9, 3.6); P.append(lathe('a', [(.3, 0), (.33, 0), (.33, .05), (.39, .06), (.4, .09), (.4, .23), (.375, .27), (.3, .27)], 'hull', c, n=56)); P.append(lathe('b', [(.2, .27), (.36, .27), (.37, .3), (.37, .42), (.27, .52), (.1, .53)], 'hull', c, n=14))
    P.append(lathe('s', [(.395, .1), (.404, .1), (.404, .115), (.395, .115)], 'hull2', c, n=56))
    for s in (-1, 1):
        x = c[0] + s * .11; P.append(cyl('g', .075, .34, 'hull', (x, 1.28, 3.98), axis='z', n=24, bev=.01)); P.append(cyl('g2', .06, .02, 'gun', (x, 1.28, 4.155), axis='z', n=24))
        for k in range(7): a = k * math.tau / 6; r = 0 if k == 6 else .037; P.append(cyl('g3', .012, .012, 'steel', (x + r * math.cos(a), 1.28 + r * math.sin(a), 4.168), axis='z', n=10))
    P.append(box('m', (.36, .15, .16), 'hull', (c[0], 1.27, 3.9), bev=.02)); return P

def build():
    import time; T = time.time(); reset(); b = join(body(), 'hull_raw', False); print('body', time.time() - T); t = join(turret(), 't', False); f = join(front_turret(), 'f', False); d = join(door(), 'd', False); ws = {n: join(wheel(s, z), n, False) for n, s, z in (('wheel_fl', 1, WB), ('wheel_fr', -1, WB), ('wheel_rl', 1, -WB), ('wheel_rr', -1, -WB))}
    print('parts', time.time() - T)
    out = [finish([d], 'door', (-1.525, .4, .22), (b,), dist=.35), finish([t], 'turret', (0, 2.0, -1.9), (b,), dist=.7), finish([f], 'turret_front', (-.86, .9, 3.6), (b,), dist=.5)]
    for n, o in ws.items(): s = 1 if n[-1] == 'l' else -1; out.append(finish([o], n, (s * WX, R, WB if n[6] == 'f' else -WB), (b,), dist=.35))
    out.insert(0, finish([b], 'hull', others=out, floor=0, dist=.7)); print('ao', time.time() - T); return out

if __name__ == '__main__':
    o = build(); export(o, 'm577')
    if PREVIEW:
        for n, e, t, f in (('apc-left', (16, 1.6, .5), (0, 1.15, .5), 28), ('apc-right', (-16, 1.6, .5), (0, 1.15, .5), 28), ('apc-front', (4.6, 3.0, 8.6), (.2, 1.0, 1.6), 36), ('apc-rear', (2.0, 3.1, -7.2), (-.2, 1.1, -2.6), 34), ('apc-film', (3.0, 1.4, 8.4), (.35, 1.0, 2.0), 36)):
            if len(sys.argv) < 4 or any(a in n for a in sys.argv[3:]) or sys.argv[-2] == '--preview': render(f'{PREVIEW}/{n}.png', e, t, f, (900, 520), 20)

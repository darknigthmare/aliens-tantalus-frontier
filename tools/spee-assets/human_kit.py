"""Kit cut on the dressed body: M3 armour, M10 helmet, boots, greaves, webbing. Shapes measured on the Colonial Marines Technical Manual
plate (front and side on a grid) and on film stills; see docs/spee for the sources."""
from human_cloth import *
from mathutils.bvhtree import BVHTree
def bisect(o, p, n):
    """Keep the side the normal points away from, with a clean straight edge."""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=Vector(p), plane_no=Vector(n), clear_outer=True); bm.to_mesh(o.data); bm.free(); return o
def cut_field(o, f, iso=0.):
    """Trim where f(points) > iso, moving the border vertices onto the iso line."""
    a = co(o.data); d = f(a) - iso; bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    cutE = [e for e in bm.edges if (d[e.verts[0].index] > 0) != (d[e.verts[1].index] > 0)]
    for e in cutE:
        i, j = (v.index for v in e.verts); inn, out = (e.verts[0], e.verts[1]) if d[i] <= 0 else (e.verts[1], e.verts[0]); u = d[out.index] / (d[out.index] - d[inn.index] or 1)
        if not out.tag: out.co = out.co.lerp(inn.co, min(1, u)); out.tag = True
    dead = [v for v in bm.verts if d[v.index] > 0 and not v.tag]; bmesh.ops.delete(bm, geom=dead, context='VERTS'); bm.verts.ensure_lookup_table()
    dd = [f2 for f2 in bm.faces if f2.calc_area() < 1e-9]; bmesh.ops.delete(bm, geom=dd, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(o.data); bm.free(); return o
def loops(o):
    """Ordered boundary loops as arrays of points."""
    c = {}
    for p in o.data.polygons:
        for k in p.edge_keys: c[k] = c.get(k, 0) + 1
    nb = {}
    for (i, j), n in c.items():
        if n == 1: nb.setdefault(i, []).append(j); nb.setdefault(j, []).append(i)
    a = co(o.data); out = []; seen = set()
    for s in nb:
        if s in seen: continue
        l = [s]; seen.add(s); cur = s
        while True:
            nx = [q for q in nb[cur] if q not in seen]
            if not nx: break
            cur = nx[0]; seen.add(cur); l.append(cur)
        if len(l) > 8: out.append(a[l])
    return out
def fair(p, n=6):
    for _ in range(n): p = (np.roll(p, 1, 0) + np.roll(p, -1, 0) + 2 * p) / 4
    return p
def rim(o, r, slot, n=8, every=2):
    """A bead along every free edge: rolled cloth, rubber trim, helmet bead."""
    out = []
    for l in loops(o):
        p = fair(l, 4)[::every]; q = len(p); t = np.roll(p, -1, 0) - np.roll(p, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; c = p.mean(0); rings = []
        up = p - c; up -= t * np.sum(up * t, 1)[:, None]; up /= np.linalg.norm(up, axis=1)[:, None] + 1e-9; sd = np.cross(t, up)
        for i in list(range(q)) + [0]: rings.append([tuple(p[i] + r * (up[i] * math.cos(k / n * math.tau) + sd[i] * math.sin(k / n * math.tau))) for k in range(n)])
        out.append(loft('rim', rings, slot, cap=False))
    return out
def solid(o, t, offset=1.):
    m = o.modifiers.new('solid', 'SOLIDIFY'); m.thickness = t; m.offset = offset; m.use_even_offset = True; return apply(o)
class Skin:
    """A surface to lay plates, pouches and straps on."""
    def __init__(s, *objs):
        V, F = [], []
        for o in objs: a = len(V); V += [o.matrix_world @ v.co for v in o.data.vertices]; F += [[a + i for i in p.vertices] for p in o.data.polygons]
        s.t = BVHTree.FromPolygons(V, F)
    def hit(s, p, d, far=1.):
        """First surface met coming from outside along d. Returns point and outward normal."""
        d = Vector(d).normalized(); h = s.t.ray_cast(Vector(p) - d * far, d, far * 2)
        if h[0] is None: q = s.t.find_nearest(Vector(p)); return np.array(q[0]), unit(-np.array(d))
        n = h[1] if h[1].dot(d) < 0 else -h[1]; return np.array(h[0]), np.array(n)
def panel(skin, quad, d, lift, thick, slot, nu=8, nv=8, bev=.002, chamfer=.006, name='panel'):
    """Raised plate on a surface. quad: four corners (bilinear) or an outline function(u,v)->xyz; sides slope by the chamfer."""
    q = np.array(quad, float); P, N = [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, v = i / nu, j / nv; p = (q[0] * (1 - u) + q[1] * u) * (1 - v) + (q[3] * (1 - u) + q[2] * u) * v; h, n = skin.hit(p, d); P.append(h); N.append(n)
    P, N = np.array(P), np.array(N); g = N.reshape(nv + 1, nu + 1, 3)
    for _ in range(2): g[1:-1, 1:-1] = (g[1:-1, 1:-1] * 2 + g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]) / 6
    N = g.reshape(-1, 3); N /= np.linalg.norm(N, axis=1)[:, None]; w = nu + 1; c = P.reshape(nv + 1, nu + 1, 3).mean((0, 1)); top = P + N * (lift + thick)
    edge = [i for i in range(w)] + [j * w + nu for j in range(1, nv + 1)] + [nv * w + i for i in range(nu - 1, -1, -1)] + [j * w for j in range(nv - 1, 0, -1)]
    base = P[edge] + N[edge] * (lift - .004); t2 = top.copy()
    if chamfer:
        for i in edge: d2 = c - t2[i]; d2 -= N[i] * d2.dot(N[i]); t2[i] += d2 / (np.linalg.norm(d2) or 1) * chamfer
    V = list(t2) + list(base); F = [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)]; k = len(edge); a = len(t2)
    F += [(edge[i], edge[(i + 1) % k], a + (i + 1) % k, a + i) for i in range(k)]
    o = mesh(name, V, F, slot, True)
    if np.mean([np.dot(np.array(p.normal), N[0]) for p in o.data.polygons[:nu]]) < 0: o.data.flip_normals()
    sharp(o, 30)
    if bev: bevel(o, bev, 2, 30)
    return apply(o)
def strap(skin, pts, dirs, width, slot, lift=.002, thick=.0035, n=8, side=(1, 0, 0), name='strap'):
    """Webbing laid along a path on the surface."""
    pts = np.array(pts, float); dirs = np.array(dirs, float); P, N = [], []
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); T = np.concatenate([[0], np.cumsum(seg)]) / seg.sum(); m = n * (len(pts) - 1)
    for i in range(m + 1):
        t = i / m; p = np.array([np.interp(t, T, pts[:, k]) for k in range(3)]); d = np.array([np.interp(t, T, dirs[:, k]) for k in range(3)]); h, nn = skin.hit(p, d); P.append(h); N.append(nn)
    P, N = np.array(P), np.array(N)
    for _ in range(3): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4; N[1:-1] = (N[:-2] + 2 * N[1:-1] + N[2:]) / 4
    R = []
    for i in range(m + 1):
        t = unit(P[min(m, i + 1)] - P[max(0, i - 1)]); nn = unit(N[i] - t * N[i].dot(t)); s = np.cross(t, nn); w = width / 2; a = P[i] + nn * lift
        R.append([tuple(a - s * w), tuple(a - s * w + nn * thick * .8), tuple(a - s * (w - .003) + nn * thick), tuple(a + s * (w - .003) + nn * thick), tuple(a + s * w + nn * thick * .8), tuple(a + s * w)])
    return loft(name, R, slot, smooth=True)
def on(skin, p, d, o, lift=0., roll=0., up=(0, 1, 0)):
    """Stand an object (built around the origin, facing +z, up +y) on the surface."""
    h, n = skin.hit(p, d); z = unit(n); x = unit(np.cross(up, z)); y = np.cross(z, x); m = np.eye(4); m[:3, :3] = np.column_stack([x, y, z]) @ rot((0, 0, 1), roll); m[:3, 3] = h + z * lift; o.matrix_world = Matrix(m) @ o.matrix_world; return o
def fold(z, w): return math.exp(-(z / w) ** 2)
def buckle(w=.034, h=.026, slot='dark'):
    return [box('bk', (w, h, .008), slot, (0, 0, .004), bev=.002), box('bk', (w * .62, h * .35, .004), slot, (0, h * .12, .009), bev=.001)]
def pouch(w, h, d, slot='web', flap=True):
    a = box('pc', (w, h, d), slot, (0, 0, d / 2), bev=min(w, h, d) * .22, seg=3); r = [a]
    if flap: r += [box('pf', (w * 1.04, h * .46, .005), slot, (0, h * .28, d + .001), bev=.002), box('ps', (w * .2, h * .3, .004), slot, (0, h * .02, d + .004), bev=.001), cyl('pb', .005, .004, 'dark', (0, -h * .04, d + .006), axis='z', n=12)]
    return r
def weld(objs, name):
    o = join([q for q in objs if q], name, weighted=False); return o

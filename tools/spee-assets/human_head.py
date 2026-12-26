"""Head surface: face shapes, blink and speech shapes, painted masks and a normal map taken from the sculpted level of the source mesh."""
from human_armor import *
def head_fields(b, v):
    """Coordinates in millimetres from the point between the eyes: x outwards, y up, z forward. Statures already applied."""
    k = b.k / 1.069 if b.sex == 'male' else b.k / 1.036; e = b.eye; return (v - [0, e[1], e[2]]) * 1000 / k, k
G = lambda p, c, s, ax=True: np.exp(-(((np.abs(p[:, 0]) if ax else p[:, 0]) - c[0]) ** 2 / s[0] ** 2 + (p[:, 1] - c[1]) ** 2 / s[1] ** 2 + (p[:, 2] - c[2]) ** 2 / s[2] ** 2))
MOUTH = -66.
def face_shapes(b):
    """name -> displacement of every body vertex for weight +1 (they are used from -1 to +1)."""
    p, k = head_fields(b, b.v); s = np.sign(p[:, 0]); o = {}; Z = np.zeros_like(p); head = smooth(-165, -118, p[:, 1])
    eye = np.linalg.norm(p - (b.ball - b.eye * [0, 1, 1]) * 1000 / k * np.column_stack([np.sign(p[:, 0] + 1e-9), np.ones(len(p)), np.ones(len(p))]), axis=1); head = head * smooth(19, 34, eye)            # the lids must keep touching the eyeball
    def add(x=0, y=0, z=0): d = Z.copy(); d[:, 0] = x * s; d[:, 1] = y; d[:, 2] = z; return d * head[:, None] * k / 1000
    front = smooth(-40, 10, p[:, 2]); ax = np.abs(p[:, 0])
    o['nose_wide'] = add(3.6 * G(p, (14, -36, 26), (9, 11, 16)) + 1.4 * G(p, (6, -10, 28), (8, 22, 14)), 0, -1.2 * G(p, (0, -27, 42), (14, 12, 14)))
    o['nose_long'] = add(0, -3.0 * G(p, (0, -32, 38), (18, 12, 18)), 4.2 * G(p, (0, -20, 38), (12, 18, 18)) + 2.2 * G(p, (0, 0, 28), (9, 12, 12)))
    o['jaw_wide'] = add(5.0 * G(p, (52, -72, -25), (26, 26, 40)) + 2.0 * G(p, (24, -96, 10), (18, 14, 24)), -1.0 * G(p, (0, -96, 14), (30, 14, 24)))
    o['chin_long'] = add(0, -5.0 * G(p, (0, -100, 14), (30, 20, 30)), 3.4 * G(p, (0, -92, 22), (18, 16, 18)))
    o['cheek'] = add(3.2 * G(p, (54, -26, -2), (18, 16, 26)), 0, 2.2 * G(p, (42, -24, 12), (18, 14, 18)) - 2.6 * G(p, (44, -58, 4), (16, 16, 20)))
    o['brow'] = add(0, -1.6 * G(p, (24, 17, 18), (22, 8, 18)), 3.4 * G(p, (18, 18, 20), (24, 9, 16)))
    o['lips'] = add(1.6 * G(p, (22, MOUTH, 22), (9, 8, 14)), 1.5 * G(p, (0, -60, 33), (20, 5, 14)) - 1.8 * G(p, (0, -73, 31), (18, 6, 14)), 2.8 * G(p, (0, MOUTH, 32), (20, 11, 14)))
    o['wide'] = add(4.0 * smooth(20, 75, ax) * smooth(-120, -60, p[:, 1])); o['age'] = add(-1.4 * G(p, (30, -44, 18), (8, 18, 14)), -2.2 * G(p, (38, -74, 4), (14, 14, 22)) - 1.4 * G(p, (30, 8, 14), (14, 6, 12)), -2.0 * G(p, (27, -18, 14), (12, 6, 12)) - 1.6 * G(p, (24, -46, 22), (4, 14, 10)))
    return o
def lids(b):
    """Blink: the upper lid turns about the eyeball until it meets the lower one."""
    d = np.zeros_like(b.v); loop = []; c = {}
    for f in b.faces:
        for i in range(len(f)): k = tuple(sorted((f[i], f[(i + 1) % len(f)]))); c[k] = c.get(k, 0) + 1
    edge = np.unique([i for k, n in c.items() if n == 1 for i in k]); loops = {}
    for sg in (1, -1):
        E = b.ball * [sg, 1, 1]; q = b.v - E; rad = np.linalg.norm(q, axis=1); near = rad < b.eyeR * 2.6; x = q[:, 0]; el = np.degrees(np.arctan2(q[:, 1], np.maximum(q[:, 2], 1e-4)))
        # The rim that touches the eyeball is the band of vertices closest to it.
        rim_ = np.where(near & (rad < b.eyeR * 1.28) & (q[:, 2] > .15 * b.eyeR))[0]; bins = np.linspace(-1.0, 1.0, 11) * b.eyeR * 1.02; up, lo = [], []
        for i in range(10):
            m = rim_[(x[rim_] >= bins[i] - .0008) & (x[rim_] <= bins[i + 1] + .0008)]; hi = m[el[m] > 0]; l2 = m[el[m] <= 0]; up.append(el[hi].min() if len(hi) else np.nan); lo.append(el[l2].max() if len(l2) else np.nan)
        cx = (bins[1:] + bins[:-1]) / 2; f = lambda a: (lambda a, g: np.interp(cx, cx[g], a[g]))(np.array(a), ~np.isnan(a)); up, lo = f(up), f(lo); U, L = np.interp(x, cx, up), np.interp(x, cx, lo); gap = np.maximum(0, U - L + 1.5); w = np.where(near & (q[:, 2] > 0), smooth(U + 34, U + 2, el) * (el > U - 25), 0) * smooth(1.35, .95, abs(x) / b.eyeR) * (el > (U + L) / 2); a = -np.radians(gap * w)
        y2 = q[:, 1] * np.cos(a) + q[:, 2] * np.sin(a); z2 = -q[:, 1] * np.sin(a) + q[:, 2] * np.cos(a); m = w > 0; d[m] += (np.column_stack([q[:, 0], y2, z2]) - q)[m]; loops[sg] = (cx, up, lo)
    b.lid = loops; return d
def jaw(b):
    p, k = head_fields(b, b.v); ang = np.radians(9.); piv = np.array([-14., -52.]); y, z = p[:, 1] - piv[0], p[:, 2] - piv[1]; line = MOUTH + .4 - .012 * p[:, 0] ** 2 * .12
    inside = smooth(0, 34, abs(p[:, 0])); split = np.where(abs(p[:, 0]) < 26, smooth(line + .6 + inside * 6, line - .6 - inside * 14, p[:, 1]), smooth(-34, -84, p[:, 1])); w = split * smooth(-135, -106, p[:, 1]) * smooth(-55, -20, p[:, 2]); a = -ang * w
    y2 = y * np.cos(a) + z * np.sin(a); z2 = -y * np.sin(a) + z * np.cos(a); d = np.zeros_like(p); d[:, 1] = y2 - y; d[:, 2] = z2 - z; d[:, 0] = -p[:, 0] * .05 * w * smooth(-40, 10, p[:, 2]); return d * k / 1000
def hairline(b, v):
    """> 0 on the scalp, in millimetres from the edge; beard likewise."""
    p, k = head_fields(b, v); ax = abs(p[:, 0]); y, z = p[:, 1], p[:, 2]; hz = b.headC[2] - b.eye[2]; fem = b.sex == 'female'
    front = 58 - .10 * np.maximum(0, ax - 18) + 5 * np.exp(-((ax - 34) / 12) ** 2); side = np.where(z > -52, 30 + (z + 52) * .9, 30 - (-52 - z) * 1.5); fr_ = smooth(-58, -26, z); line = fr_ * np.maximum(front - np.maximum(0, ax - 46) * 1.1, 14) + (1 - fr_) * (np.maximum(-36, np.interp(z, [-150, -120, -95, -84, -70, -56, -44, -36], [-46, -44, -34, 4, 16, -22, -18, 14])))
    scalp = y - line; ear = np.sqrt(((y + 8) / 40) ** 2 + ((z + 80) / 27) ** 2); scalp = np.where((ax > 58) & (ear < 1), -8, scalp)
    beard = np.minimum.reduce([np.minimum(-(y + 49 + .22 * ax) + 60 * smooth(27, 40, ax), -(y + 71) + .92 * (ax - 26) + 60 * smooth(34, 24, ax)) * .55, y + 122 + np.maximum(0, -z) * .5, z + 62]) ; lipz = np.sqrt((ax / 28) ** 2 + ((y - MOUTH) / 10.5) ** 2); beard = np.where(lipz < 1, -4, beard); return scalp, beard
def paint(b, tri, high, size=1024):
    """Rasterise the left half of the head in UV space. Returns mask (lips, hair, shade, blush) and tangent normals."""
    from mathutils.bvhtree import BVHTree
    v = b.v; N0 = np.zeros_like(v)
    for f in b.faces: q = v[list(f)]; n = np.cross(q[1] - q[0], q[2] - q[0]) + (np.cross(q[2] - q[0], q[3] - q[0]) if len(f) > 3 else 0); N0[list(f)] += n
    N0 /= np.linalg.norm(N0, axis=1)[:, None] + 1e-12; P = np.zeros((size, size, 3)); NN = np.zeros((size, size, 3)); TT = np.zeros((size, size, 3)); BB = np.zeros((size, size, 3)); M = np.zeros((size, size), bool)
    for (i, j, k), (a, c, d) in tri:
        px = np.array([a, c, d]) * size; x0, y0 = np.floor(px.min(0)).astype(int) - 1; x1, y1 = np.ceil(px.max(0)).astype(int) + 1; x0, y0 = max(0, x0), max(0, y0); X, Y = np.meshgrid(np.arange(x0, min(size, x1)) + .5, np.arange(y0, min(size, y1)) + .5); e1, e2 = px[1] - px[0], px[2] - px[0]; dt = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(dt) < 1e-9 or X.size == 0: continue
        u = ((X - px[0, 0]) * e2[1] - (Y - px[0, 1]) * e2[0]) / dt; w = ((Y - px[0, 1]) * e1[0] - (X - px[0, 0]) * e1[1]) / dt; ins = (u > -.12) & (w > -.12) & (u + w < 1.12); iy, ix = Y[ins].astype(int), X[ins].astype(int); u, w = u[ins][:, None], w[ins][:, None]
        E1, E2 = v[j] - v[i], v[k] - v[i]; T = (E1 * e2[1] - E2 * e1[1]) / dt; B = (E2 * e1[0] - E1 * e2[0]) / dt; P[iy, ix] = v[i] + E1 * u + E2 * w; NN[iy, ix] = N0[i] * (1 - u - w) + N0[j] * u + N0[k] * w; TT[iy, ix] = unit(T); BB[iy, ix] = unit(B); M[iy, ix] = True
    # High level normals: nearest point on the sculpt.
    t = BVHTree.FromPolygons([tuple(q) for q in high[0]], high[1]); iy, ix = np.where(M); hn = high[2]; H = np.zeros((len(iy), 3)); pp = P[iy, ix]
    for q in range(len(iy)):
        l, n, f, _ = t.find_nearest(pp[q])
        fv = high[1][f]; w = 1 / (np.linalg.norm(high[0][list(fv)] - np.array(l), axis=1) + 1e-6); H[q] = (hn[list(fv)] * w[:, None]).sum(0)
    H /= np.linalg.norm(H, axis=1)[:, None]; n = NN[iy, ix]; n /= np.linalg.norm(n, axis=1)[:, None]; T = TT[iy, ix]; T = T - n * (T * n).sum(1)[:, None]; T /= np.linalg.norm(T, axis=1)[:, None]; B = np.cross(n, T); B *= np.sign((B * BB[iy, ix]).sum(1))[:, None]
    nm = np.zeros((size, size, 3)); nm[..., 2] = 1; nm[iy, ix] = np.column_stack([(H * T).sum(1), (H * B).sum(1), np.maximum(.2, (H * n).sum(1))])
    p, k = head_fields(b, pp); ax, y, z = abs(p[:, 0]), p[:, 1], p[:, 2]; fem = b.sex == 'female'; fr = smooth(0, 14, z); r = np.random.default_rng(4)
    # Lips: cupid's bow above, fuller curve below.
    mw = 25.; mx = np.clip(ax / mw, 0, 1.4); top = MOUTH + 9.2 * (1 - mx ** 1.7) + 1.6 * np.exp(-((ax - 6) / 4) ** 2) - 1.6 * np.exp(-(ax / 2.6) ** 2); bot = MOUTH - 10.5 * (1 - mx ** 2.2); lips = smooth(top + 1.2, top - 1.2, y) * smooth(bot - 1.6, bot + 1.6, y) * smooth(1.02, .9, mx) * fr
    line = np.exp(-((y - MOUTH - 0 + 1.2 * mx ** 2) / 1.1) ** 2) * smooth(1.08, .95, mx) * fr
    # Brows from hairs: short strokes along the arch.
    def strokes(n, f, size_):
        a = np.zeros(len(ax)); 
        for _ in range(n): cx, cy, dx, dy, l, w = f(); s = (ax - cx) * dx + (y - cy) * dy; q = -(ax - cx) * dy + (y - cy) * dx; m = (abs(s) < l) & (abs(q) < w * 3); a[m] = np.maximum(a[m], np.exp(-(q[m] / w) ** 2) * (1 - (s[m] / l) ** 2))
        return a
    def brow():
        t = r.random() ** .9; x = 11 + t * 38; c = 15.5 + 6.5 * math.sin(min(1, t / .68) * 1.45) - max(0, t - .68) * 17; th = (4.4 if not fem else 3.0) * (1 - .62 * t) * smooth(-.08, .14, t); y0 = c + (r.random() - .5) * 2 * th; a = math.radians(62 - 58 * min(1, t * 1.9) - 16 * t + r.normal() * 9); return x, y0, math.cos(a), math.sin(a), 3.1 + r.random() * 1.5, .32
    hair = strokes(420, brow, 1) * fr; hair = np.maximum(hair * .95, .35 * np.exp(-((y - (15.5 + 6.5 * np.sin(np.clip((ax - 11) / 26, 0, 1) * 1.45) - np.maximum(0, (ax - 37) / 38) * 17)) / (3.2 if not fem else 2.2)) ** 2) * smooth(9, 14, ax) * smooth(50, 44, ax) * fr)
    sc, bd = hairline(b, pp); g = lambda c, s: G(p, c, s); shade = .55 * np.exp(-(((ax - 7.5) / 4.) ** 2 + ((y + 41) / 3.2) ** 2 + ((z - 26) / 9) ** 2)) + .75 * line + .20 * g((33, 1, 6), (18, 8, 12)) + .16 * g((30, -13, 14), (14, 5, 10)) + .14 * g((0, -80, 24), (14, 4, 10))
    # Lid edges darken where lashes root.
    for sg in (1,): q = p - (b.ball - b.eye * [0, 1, 1]) * 1000 / k; rr = np.linalg.norm(q, axis=1); shade += .55 * smooth(b.eyeR * 1000 / k * 1.26, b.eyeR * 1000 / k * 1.05, rr) * (q[:, 2] > 0)
    blush = .55 * g((40, -30, 10), (20, 16, 20)) + .5 * g((0, -26, 42), (14, 11, 14)) + .35 * g((74, -6, -76), (16, 30, 24)) + .2 * g((0, -92, 22), (16, 10, 12))
    mask = np.zeros((size, size, 4)); mask[..., 3] = 1; mask[iy, ix] = np.clip(np.column_stack([lips, hair, shade, np.ones(len(iy))]), 0, 1); m2 = np.zeros((size, size, 3)); m2[iy, ix] = np.clip(np.column_stack([smooth(-2, 9, bd), blush, smooth(-4, 6, sc) * ~((ix > .7 * size) & (iy > .68 * size))]), 0, 1)
    # Bleed outside the island.
    for A in (mask, nm, m2):
        F = M.copy()
        for _ in range(10):
            for ax_, d in ((0, 1), (0, -1), (1, 1), (1, -1)): S = np.roll(F, d, ax_) & ~F; A[S] = np.roll(A, d, ax_)[S]; F |= S
    # Two reserved patches: plain skin (lower left) and the dark inside of the mouth next to it.
    c = size // 32; mask[:c, :2 * c] = [0, 0, 0, 1]; mask[:c, c:2 * c, 2] = 1; m2[:c, :2 * c] = 0; nm[:c, :2 * c] = [0, 0, 1]
    return mask, m2, nm

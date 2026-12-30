"""Clothes for one body: shirt, rolled or long sleeves, tank top, trousers, jacket, coat skirt, boots."""
from human_kit import *
class Dress:
    def __init__(s, sex):
        s.sex = sex; reset(); O0 = load_bodies(0); s.b = b = Body(sex, O0); b.weights(); O1 = load_bodies(1); s.eyeobj = O0[sex, 'eyeL']; me = O1[sex, 'body'].data; v = co(me) * b.k; v[:, 1] -= v[:, 1].min(); set_co(me, v); s.v1 = v; s.f1 = [tuple(p.vertices) for p in me.polygons]
        for o in list(O0.values()) + list(O1.values()):
            if o is not O1[sex, 'body'] and o is not O0[sex, 'body'] and o is not s.eyeobj: bpy.data.objects.remove(o)
        s.body = O1[sex, 'body']; s.H = b.H; s.k = b.H / 1.8; s.parts = {}
        s.S, s.E, s.W = b.J['upL'][0], b.elbow, b.wrist
        # A smoothed trunk: cloth hangs from the high points, it does not follow every muscle.
        n = normals(s.body); s.n1 = n
    def arm_t(s, p):
        """Position along the arm: 0 shoulder, 1 elbow, 2 wrist; and distance from its axis."""
        q = np.abs(p * [1, 0, 0]) + p * [0, 1, 1]; d1 = s.E - s.S; d2 = s.W - s.E; t1 = (q - s.S) @ d1 / d1.dot(d1); t2 = (q - s.E) @ d2 / d2.dot(d2); return np.where(t2 > 0, 1 + t2, np.minimum(1, t1))
    def is_arm(s, p):
        up, side = s.S[1], s.S[0]; ax = abs(p[:, 0]); return (ax > side * .80 + np.clip(up - p[:, 1], 0, 1) * .2) & (p[:, 1] < up + .12)
    def garment(s, name, keep, off, rel=6, slot='cloth', grow=None):
        o, u = patch(name, s.v1, s.f1, keep, slot); a = s.v1[u]; n = s.n1[u]; d = off(a) if callable(off) else np.full(len(a), off); a = relax(o, a + n * d[:, None], rel, .5)
        if grow: a = grow(a)
        set_co(o.data, a); return o
    def leg_axis(s, p):
        g = np.sign(p[:, 0]) + (p[:, 0] == 0); hip, kn = s.b.J['thighL'][0], s.b.J['shinL'][0]; an = s.b.ankle; y = p[:, 1]; X = np.interp(y, [an[1], kn[1], hip[1]], [an[0], kn[0], hip[0]]); Z = np.interp(y, [an[1], kn[1], hip[1]], [an[2], kn[2], hip[2]]); return np.column_stack([X * g, y, Z])
    def trousers(s):
        H = s.H; an = s.b.ankle[1]
        def grow(a):
            c = s.leg_axis(a); d = a - c; r = np.linalg.norm(d[:, [0, 2]], axis=1); y = a[:, 1]; crotch = .46 * H; low = smooth(crotch + .03, crotch - .10, y)
            want = np.interp(y, [an + .02, an + .06, an + .16, .22 * H, .285 * H, .36 * H, .44 * H], np.array([.058, .082, .092, .088, .087, .093, .1]) * s.k); k = 1 + low * np.maximum(0, want / np.maximum(r, 1e-3) - 1) * .85; q = a.copy(); q[:, 0] = c[:, 0] + d[:, 0] * k; q[:, 2] = c[:, 2] + d[:, 2] * k
            q[:, 0] = np.where((abs(a[:, 0]) > .002) & (low > 0), np.sign(a[:, 0]) * np.maximum(abs(q[:, 0]), .008), q[:, 0]); return q
        v = s.v1; o = s.garment('trousers', (v[:, 1] < .6 * H) & (v[:, 1] > an - .02) & ~((abs(v[:, 0]) > .125 * H) & (v[:, 1] > .40 * H)), lambda a: .012 + .012 * smooth(.53 * H, .565 * H, a[:, 1]), 8, grow=grow)
        bisect(o, (0, .583 * H, 0), (0, 1, 0)); bisect(o, (0, an + .035, 0), (0, -1, 0)); a = co(o.data); y = a[:, 1]; e = boundary(o)
        pin = np.maximum(smooth(.565 * H, .58 * H, y), smooth(an + .06, an + .04, y)); drape(o, s.body, pin, slack=.11, frames=26, bend=.9); a = co(o.data); set_co(o.data, relax(o, a, 1, .4, 1 - boundary(o) * 1.)); outside(o, s.body, .004)
        s.parts['trousers'] = o; return o
    def top(s, name, sleeve=.55, off=.012, slack=.07, low=.535, neck=0., slot='cloth', frames=24, bust=True, hem=None):
        H = s.H; v = s.v1; t = s.arm_t(v); arm = s.is_arm(v); nk = s.b.J['neck'][0]
        keep = ((v[:, 1] > (low - .02) * H) | arm) & (v[:, 1] < .885 * H) & (~arm | (t < sleeve + .25)) & ~((v[:, 1] < .62 * H) & arm & (t > 1.05) & (sleeve < 1.2)) & ~((abs(v[:, 0]) > .112 * H) & (v[:, 1] < .60 * H) & (~arm | (sleeve < 1.2)))
        def grow(a):
            # Flatten the hollow between and under the high points of the chest so the fabric bridges them.
            q = a.copy(); y = a[:, 1]; m = ~s.is_arm(a) & (y < .80 * H); f = m & (a[:, 2] > 0); w = .105 * H
            if bust:
                for lo in np.arange(low * H, .80 * H, .02 * H):
                    b = f & (y >= lo) & (y < lo + .02 * H)
                    if b.any(): x = np.clip(abs(a[b, 0]) / w, 0, 1); zmax = np.quantile(a[b, 2], .97); want = zmax * np.sqrt(np.clip(1 - (x * .93) ** 2.6, 0, 1)); q[b, 2] = np.maximum(a[b, 2], want * .96)
            return relax(o_, q, 6, .5)
        o_, u = patch(name, v, s.f1, keep, slot); a = v[u] + s.n1[u] * off; a = relax(o_, a, 5, .5); a = grow(a); set_co(o_.data, a); o = o_
        cut_field(o, lambda p: np.where(s.is_arm(p), -1., low * H - p[:, 1])); c = nk + np.array([0, .012 * H + neck, .02]); r = np.array([.062, 1, .068]) * s.k * (1.03 if s.sex == 'male' else .95)
        d1 = unit(s.E - s.S); d2 = unit(s.W - s.E); cp = s.S + (s.E - s.S) * sleeve if sleeve <= 1 else s.E + (s.W - s.E) * (sleeve - 1); cd = d1 if sleeve <= 1 else d2
        def f(p): q = np.abs(p * [1, 0, 0]) + p * [0, 1, 1]; return np.where(s.is_arm(p) & (s.arm_t(p) > sleeve - .5), (q - cp) @ cd, -1.)
        cut_field(o, f); nl = lambda p: (p[:, 1] - c[1]) - (p[:, 2] - c[2]) * -.42 * 1.; cut_field(o, lambda p: np.where(abs(p[:, 0]) < .13 * s.k, nl(p), -1))
        a = co(o.data); y = a[:, 1]; t = s.arm_t(a); ar = s.is_arm(a); pin = np.maximum(smooth((low + .02) * H, low * H, y) * ~ar, smooth(-.02, -.004, nl(a)) * (abs(a[:, 0]) < .13)); pin = np.maximum(pin, np.where(ar, smooth(sleeve - .07, sleeve, t), 0) * .7)
        drape(o, s.body, pin, slack=slack, frames=frames, bend=1.1); set_co(o.data, relax(o, co(o.data), 1, .4, 1 - boundary(o) * 1.)); outside(o, s.body, .004); s.parts[name] = o; return o
    def boots(s):
        """Combat boot: lugged sole, toe cap, laced front, padded shaft up the calf."""
        k = s.k * (1 if s.sex == 'male' else .97); A, R = s.b.J['footL']; an = A[1]; L = .285 * k; out = []
        def ring(z, w, h0, h1, p=2.6, n=28, dx=0): return [(dx + w * math.copysign(abs(math.cos(t)) ** (2 / p), math.cos(t)), (h0 + h1) / 2 + (h1 - h0) / 2 * math.copysign(abs(math.sin(t)) ** (2 / p), math.sin(t)), z) for t in [i / n * math.tau for i in range(n)]]
        g = -an; q = [(-.084, .012, .03, .062, 0), (-.081, .026, .012, .09, 0), (-.066, .0345, .01, .112, 0), (-.03, .037, .01, .122, 0), (.01, .0375, .01, .120, 0), (.045, .039, .01, .106, .001), (.08, .0435, .01, .088, .003), (.115, .047, .01, .073, .004), (.145, .046, .012, .064, .002), (.168, .039, .015, .056, -.002), (.183, .026, .02, .047, -.004), (.189, .010, .027, .038, -.005)]
        up = loft('upper', [ring(z * k, w * k, g + a * k, g + b * k, 2.5, dx=dx * k) for z, w, a, b, dx in q], 'boot')
        sh = loft('shaft', [[(rx * k * math.cos(t), y * k + g, zz * k + rz * k * math.sin(t)) for t in [i / 28 * math.tau for i in range(28)]] for y, rx, rz, zz in [(.07, .034, .05, -.02), (.1, .036, .052, -.018), (.13, .038, .049, -.018), (.17, .043, .049, -.018), (.22, .048, .052, -.02), (.262, .052, .055, -.021), (.268, .055, .058, -.021), (.28, .055, .058, -.021), (.285, .051, .054, -.021)]], 'boot')
        so = loft('sole', [ring(z * k, w * k, g, g + h * k, 5, dx=dx * k) for z, w, h, dx in [(-.088, .02, .03, 0), (-.084, .035, .033, 0), (-.06, .041, .033, 0), (-.02, .040, .03, 0), (0, .039, .022, 0), (.05, .043, .022, .001), (.09, .050, .022, .003), (.13, .052, .023, .004), (.165, .046, .026, 0), (.186, .031, .03, -.004), (.196, .012, .032, -.005)]], 'rubber')
        sharp(so, 45); lugs = [box('lug', (.094 * k, .006, .012), 'rubber', (0, g - .001, z * k), bev=.001, seg=1) for z in (-.07, -.045, -.02, .05, .075, .1, .125, .15)]
        cap = loft('cap', [ring(z * k, w * k, g + a * k, g + b * k, 2.5, dx=dx * k) for z, w, a, b, dx in [(.138, .0485, .02, .069, .003), (.15, .047, .02, .0665, .002), (.17, .0402, .02, .0585, -.002), (.186, .0272, .022, .049, -.004), (.1925, .011, .028, .04, -.005)]], 'boot')
        lace = []
        for i in range(9):
            y = .098 + i * .02; zf = np.interp(y, [.09, .11, .13, .17, .22, .27], [.052, .043, .032, .029, .029, .03]) + .002; w = .017; dz = -.004
            for sg in (-1, 1): lace.append(tube('lace', [(sg * w * k, y * k + g, (zf + dz) * k), (0, (y + .006) * k + g, (zf + .003) * k), (-sg * w * k, (y + .014) * k + g, (zf + dz) * k)], .0019, 'web', 6))
        o = weld([up, sh, so, cap] + lugs + lace, 'boots'); o.data.transform(Matrix.Translation(Vector(A)) @ Matrix(R).to_4x4() @ Matrix.Translation(Vector((0, 0, .012)))); q = mirror(o); s.parts['boots'] = weld([o, q], 'boots'); return s.parts['boots']

    def all(s):
        s.top('shirt', .62, low=.55); s.trousers(); s.boots()
        s.top('long', 2.05, .012, .08, low=.55); s.top('jacket', 2.0, .022, .05, low=.515, neck=-.012, slot='jk')
        # Sleeveless top: the shirt pattern stopped at the shoulder seam.
        s.top('tank', .10, .007, .03, low=.55, neck=-.02, frames=14)
        return s
    def save(s, path):
        import json
        bpy.data.libraries.write(path, set(s.parts.values()) | {s.body, s.b.obj, s.eyeobj}, fake_user=True); np.savez(path + '.npz', W=s.b.W, v=s.b.v)
def restore(sex, path):
    d = Dress.__new__(Dress); d.sex = sex; reset(); O = load_bodies(0); d.b = b = Body(sex, O); z = np.load(path + '.npz'); b.W = z['W']
    [bpy.data.objects.remove(o) for (k, q), o in list(O.items()) if not (k == sex and q == 'body')]
    names = ['shirt', 'trousers', 'boots', 'long', 'jacket', 'tank', sex + '-body.001', sex + '-body', sex + '-eyeL']
    with bpy.data.libraries.load(path, link=False) as (a, c): c.objects = list(a.objects)
    d.parts = {}; big = []
    for o in c.objects:
        bpy.context.collection.objects.link(o)
        n = o.name.split('.')[0]
        if n in ('shirt', 'trousers', 'boots', 'long', 'jacket', 'tank'): d.parts[n] = o
        elif 'eye' in n: d.eyeobj = o
        elif len(o.data.vertices) > 20000: d.body = o
        else: bpy.data.objects.remove(o)
    d.H = b.H; d.k = b.H / 1.8; d.S, d.E, d.W = b.J['upL'][0], b.elbow, b.wrist; d.v1 = co(d.body.data); d.f1 = [tuple(p.vertices) for p in d.body.data.polygons]; d.n1 = normals(d.body); return d
if __name__ == '__main__':
    Dress(sys.argv[1]).all().save(sys.argv[2])

"""The young of the xenomorph: parasite, newborn and egg. python tools/spee-assets/build_brood.py [facehugger chestburster ovomorph] [--preview DIR]
Same mesh tools and file layout as build_xeno.py; the rest poses repeat animateFacehugger, animateChestburster and animateEgg."""
import build_xeno as X
from build_xeno import *
COLORS.update(hug=(.42, .30, .19), hugd=(.26, .16, .10), egg=(.12, .10, .06), flesh=(.24, .08, .055))

class Brood(X.Xeno):
    def __init__(s, name, bones):
        X.BONES[:] = list(bones); X.IX.clear(); X.IX.update({n: i for i, n in enumerate(X.BONES)}); s.name = name; s.c = dict(arm=[], leg=[]); s.J = bones; s.V, s.F, s.W, s.M, s.n, s.slots = [], [], [], [], 0, []
    def chain(s, names, u):
        """Weights along a chain of bones, u in bone units."""
        W = np.zeros((len(u), len(X.BONES)))
        for i, q in enumerate(np.clip(u, 0, len(names) - 1)): j = min(int(q), len(names) - 2); f = float(ss(0, 1, q - j)); W[i, X.IX[names[j]]] += 1 - f; W[i, X.IX[names[j + 1]]] += f
        return W

def facehugger():
    step = .075; J = {'body': np.eye(4)}
    for i in range(8): g = 1 if i % 2 else -1; J[f'leg{i}'] = mat4(np.eye(3), [g * .055, .08, .065 - (i // 2) * .045])
    for i in range(9): J[f'tail{i}'] = mat4(rx(PI / 2), [0, .06, -.1 - step * (i + 1)])
    s = Brood('facehugger', J); a = np.arange(40) / 40 * math.tau; R = []; Z = np.linspace(.105, -.135, 40)
    for z in Z:   # the back of two hands laid together
        q = (.105 - z) / .24; w = .070 * math.sin(min(1, q * 3 + .12) * PI / 2) * (1 - .42 * ss(.7, 1, q)) * (1 + .10 * math.cos(q * 4 * math.tau * .9)); h = .030 * math.sin(min(1, q * 4 + .1) * PI / 2) * (1 - .35 * ss(.75, 1, q)); sn, cs = np.sin(a), np.cos(a)
        g = 1 + .22 * np.exp(-(cs / .15) ** 2) * (sn > 0) - .16 * np.exp(-((np.abs(cs) - .33) / .13) ** 2) * (sn > 0) + .06 * np.cos(z * 170) * (sn > 0); R.append(np.stack([cs * w, .080 + sn * h * g, np.full(40, z)], 1))
    s.rings(R, 'body', 'hug')
    for i in range(9): z = .085 - i * .024; s.tube([[0, .100, z + .012], [0, .118, z], [0, .114, z - .014]], [.009, .007, .003], 'body', 'hugd', n=8, m=8)
    for g in (-1, 1):   # breathing sacs, and the tendons that fan to each finger
        s.ball(np.array([g * .062, .070, -.105]), .036, 'body', 'hug', (.9, .62, 1.35), n=20, m=14)
        for i in range(4): z = .065 - i * .045; s.tube([[g * .010, .108, z * .55 - .02], [g * .034, .106, z * .8 - .01], [g * .060, .088, z]], [.004, .0075, .009], 'body', 'hug', n=8, m=12)
    s.tube([[0, .058, .03], [0, .040, .045], [0, .022, .040]], [.016, .012, .008], 'body', 'flesh', n=12, m=12, wob=.1, rib=4)
    for i in range(8):
        g = 1 if i % 2 else -1; k = i // 2; b = np.array(J[f'leg{i}'][:3, 3]); y = (.72, .22, -.24, -.72)[k]; L = (1.02, 1.12, 1.10, .96)[k]; d = np.array([g * math.cos(y), 0, math.sin(y)]); p = lambda r, h: b + d * r * L + np.array([0, h, 0])
        s.tube([p(-.008, -.004), p(.030, .026), p(.062, .040), p(.098, .026), p(.132, -.018), p(.150, -.055), p(.153, -.076)], [.0125, .0105, .0125, .0085, .0100, .0065, .0045], f'leg{i}', 'hug', n=11, m=46, wob=.045, rib=11)
        for r, h, q in ((.061, .042, .0125), (.130, -.016, .0100)): s.ball(p(r, h), q, f'leg{i}', 'hugd', (1, .85, 1), n=12, m=8)
        s.tube([p(.1515, -.070), p(.151, -.079), p(.146, -.088)], [.0046, .0032, .0006], f'leg{i}', 'hugd', n=7, m=6)
    n = 120; u = np.linspace(0, 1, n); C = np.stack([np.zeros(n), .076 - .016 * ss(0, .12, u), -.115 - u * (step * 9 + .02)], 1); b = np.arange(16) / 16 * math.tau; R = []
    for i in range(n): r = (.022 * (1 - u[i]) ** .8 + .0045) * (1 + .11 * math.cos(u[i] * 27 * math.tau)); R.append(C[i] + np.stack([np.cos(b) * r, np.sin(b) * r * (1 + .25 * (np.sin(b) > .8)), np.zeros(16)], 1))
    s.rings(R, s.chain(['body'] + [f'tail{i}' for i in range(9)], u * 9.2), 'hug'); return s

def chestburster():
    P = []; J = {}
    for i in range(11): k = i / 10; up = max(0, 1 - k * 2.2); P.append(np.array([0, .045 + up * up * .2, .12 - k * .52 + up * .02])); J[f'seg{i}'] = mat4(np.eye(3), P[-1])
    J['head'] = mat4(np.eye(3), [0, .275, .15]); s = Brood('chestburster', J); n, m = 26, 120; t = np.linspace(-.35, 10, m); C = curve(P, np.clip(t, 0, 10)); C[t < 0] = P[0] + np.outer(-t[t < 0], np.array([0, .125, -.02])); T = np.gradient(C, axis=0); a = np.arange(n) / n * math.tau; R = []
    for i in range(m): q = max(0, t[i]) / 10; r = (.040 + .010 * bump(q, .12, .12)) * (1 - q ** 1.7) + .004; z = nrm(T[i]); y = np.cross(z, [1, 0, 0]); y = y if y @ np.array([0, 1, -1.]) > 0 else -y; g = 1 + .075 * math.cos(t[i] * 2.6 * math.tau) + .05 * np.cos(a * 2) * 0; R.append(C[i] + np.outer(np.cos(a) * r * .92 * g, [1, 0, 0]) + np.outer(np.sin(a) * r * g * (1 + .10 * np.exp(-((a - PI / 2) / .3) ** 2)), y))
    s.rings(R, s.chain(['head'] + [f'seg{i}' for i in range(11)], t + .75), 'hug'); at = lambda x, y, z: np.array([x, .275 + y, .15 + z])
    b = np.arange(36) / 36 * math.tau; R = []; Z = np.linspace(.105, -.125, 44)
    for z in Z: q = (.105 - z) / .23; e = math.sin(min(1, q * 2.4 + .10) * PI / 2) * (1 - ss(.72, 1.0, q) * .82); w = .032 * e * (1 + .06 * math.cos(z * 120) * (q > .3)); h = .034 * e; R.append([at(math.cos(v) * w, .014 + .010 * math.sin(q * PI) + math.sin(v) * h * (1 if math.sin(v) > 0 else .72), z) for v in b])
    s.rings(R, 'head', 'hug')
    R = []
    for q in np.linspace(0, 1, 18): z = .012 + q * .078; w = .025 * math.sqrt(max(.03, 1 - q ** 3)); R.append([at(math.cos(v) * w, -.020 + .008 * (1 - q) + math.sin(v) * .0095, z) for v in b])
    s.rings(R, 'head', 'hug'); s.tube([at(math.sin(q) * .022, -.0085, .070 + math.cos(q) * .020) for q in np.linspace(-1.5, 1.5, 9)], .0055, 'head', 'flesh', n=8, m=18, side=(0, 1, 0))
    for i in range(11):
        q = (i - 5) / 5 * 1.25; x, z = math.sin(q) * .0225, .071 + math.cos(q) * .0215
        for up in (0, 1): y0 = -.0135 if up else -.001; s.tube([at(x, y0, z), at(x, y0 + (.006 if up else -.006), z + .001), at(x, y0 + (.008 if up else -.009), z)], [.0021, .0016, .0003], 'head', 'tooth', n=6, m=6)
    for g in (-1, 1):
        s.tube([at(g * .030, .012, .06), at(g * .034, .016, .0), at(g * .030, .020, -.06)], [.003, .005, .003], 'head', 'hugd', n=8, m=14, wob=.1, rib=7); o = P[1]; p = lambda x, y, z: o + np.array([g * x, y, z])
        s.tube([p(.030, .0, .012), p(.052, -.012, .030), p(.050, -.034, .050), p(.044, -.046, .064)], [.009, .0065, .0055, .004], 'seg1', 'hug', n=9, m=18, wob=.08, rib=5)
        for x in (-.007, 0, .007): s.tube([p(.044 + x * .5, -.046, .064), p(.044 + x, -.058, .072), p(.044 + x * 1.2, -.068, .070)], [.0024, .0018, .0004], 'seg1', 'hugd', n=6, m=7)
    return s

def ovomorph():
    J = {'body': np.eye(4)}; ry = lambda a: np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    for i in range(4): A = ry(i * PI / 2 + .4); J[f'petal{i}'] = mat4(A, np.array([0, .66, 0]) + A @ [0, 0, .165])
    s = Brood('ovomorph', J); n = 72; a = np.arange(n) / n * math.tau; Y = np.array([0, .03, .10, .22, .36, .50, .60, .66, .675, .665, .60, .45]); Q = np.array([.235, .262, .300, .325, .318, .275, .222, .182, .168, .150, .142, .13]); t = np.linspace(0, len(Y) - 1, 72); R = []
    prof = curve(np.stack([Q, Y, Y * 0], 1), np.clip(t, 0, len(Y) - 1.001))
    for r, y, _ in prof: g = 1 + .035 * np.cos(a * 4 + 1.6) * ss(.2, .6, y) + .012 * np.cos(a * 11 + y * 9) + .007 * np.sin(y * 60 + 3 * np.cos(a * 3)) - .05 * ss(.5, .66, y) * np.exp(-((np.mod(a + PI / 4 + .4 - PI / 2 * 0, PI / 2) - PI / 4) / .10) ** 2); R.append(np.stack([np.cos(a) * r * g, np.full(n, y), np.sin(a) * r * g], 1))
    s.rings(R, 'body', 'egg'); rad = lambda y: float(np.interp(y, Y[:8], Q[:8]))
    for i in range(14):   # veins climbing the wall, then roots gripping the floor
        b = i * math.tau / 14 + .2 * math.sin(i * 5); h = .30 + .26 * abs(math.sin(i * 2.3)); p = lambda y, d, o: np.array([math.cos(b + d) * rad(y) * o, y, math.sin(b + d) * rad(y) * o]); L = .36 + .12 * math.sin(i * 3.1); e = lambda r, d, y: np.array([math.cos(b + d) * r, y, math.sin(b + d) * r])
        s.tube([p(h, .22, .985), p(h * .6, .06, 1.0), p(h * .28, .10, 1.01), e(.33, .02, .035), e(L, .12, .016), e(L + .12, -.05, .008)], [.003, .009, .014, .024, .014, .003], 'body', 'egg', n=9, m=34, wob=.07, rib=9)
    for i in range(4):   # lips: leathery outside, wet inside, meeting in a cross at rest
        M = J[f'petal{i}']; nu, nv = 18, 16; V = []
        def pt(u, v, lay):
            ha = PI / 4 * 1.04 * u; r = .168 * (1 - v) ** .85 + .004; x = math.sin(ha) * r; z = math.cos(ha) * r - .165 - (.012 if lay else 0) * (1 - v); y = .004 + .095 * math.sin(v * PI / 2) + .020 * v * v + (.012 if not lay else -.012) * (1 - .3 * v) + .010 * abs(u) ** 3 * math.sin(v * PI) + .003 * math.sin(v * 22 + u * 4); return (M @ [x, y, z, 1])[:3]
        for lay in (0, 1): V += [pt(k / nu * 2 - 1, j / nv, lay) for j in range(nv + 1) for k in range(nu + 1)]
        N, M_ = nu + 1, nv + 1; g = lambda l, j, k: l * N * M_ + j * N + k
        rim = [(0, k) for k in range(N)] + [(j, nu) for j in range(1, M_)] + [(nv, k) for k in range(nu - 1, -1, -1)] + [(j, 0) for j in range(nv - 1, 0, -1)]
        F0 = [(g(0, j, k), g(0, j, k + 1), g(0, j + 1, k + 1), g(0, j + 1, k)) for j in range(nv) for k in range(nu)]; F1 = [(g(1, j + 1, k), g(1, j + 1, k + 1), g(1, j, k + 1), g(1, j, k)) for j in range(nv) for k in range(nu)]; F2 = [(g(1, *p), g(1, *q), g(0, *q), g(0, *p)) for p, q in zip(rim, rim[1:] + rim[:1])]
        s.add(V, F0 + F1 + F2, f'petal{i}', 'egg'); k0 = len(s.M) - len(F0 + F1 + F2) + len(F0)
        if 'flesh' not in s.slots: s.slots.append('flesh')
        for q in range(k0, k0 + len(F1) + len(F2)): s.M[q] = s.slots.index('flesh')
        for d in (-1, 1): s.tube([pt(d * .98, v, 0) for v in (0, .25, .5, .75, 1)], [.010, .013, .012, .010, .006], f'petal{i}', 'flesh', n=8, m=20, wob=.05, rib=6)
    s.ball(np.array([0, .44, 0]), .135, 'body', 'flesh', (1, .35, 1), n=24, m=12); return s

if __name__ == '__main__':
    want = [a for a in sys.argv[1:] if a in ('facehugger', 'chestburster', 'ovomorph')] or ['facehugger', 'chestburster', 'ovomorph']
    for name in want: reset(); s = globals()[name](); s.save(s.build())

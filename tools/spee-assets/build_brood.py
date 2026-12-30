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
    # NECA's licensed Aliens life-size replica: four opposed finger pairs, broad sacs,
    # palmate tendons and a folded underside. Dimensions remain a project adaptation.
    step = .075; J = {'body': np.eye(4)}; fingers = []
    for i in range(8):
        g = 1 if i % 2 else -1; k = i // 2; b = np.array([g * .057, .082, .080 - k * .052]); a = (.86, .30, -.25, -.82)[k]; L = (.195, .225, .215, .185)[k]; d = np.array([g * math.cos(a), 0, math.sin(a)])
        P = [b + d * L * r + [0, h, 0] for r, h in ((-.025, -.003), (.23, .019), (.45, .029), (.68, .010), (.83, -.025), (1, -.063), (1.035, -.067))]
        side = np.array([-g * math.sin(a), 0, math.cos(a)])
        for j, bend in ((1, -.002), (3, .005), (5, .014), (6, .026)): P[j] += side * bend
        J[f'leg{i}'] = mat4(np.eye(3), b); J[f'knuckle{i}'] = mat4(np.eye(3), P[2]); J[f'tip{i}'] = mat4(np.eye(3), P[4]); fingers.append(P)
    for i, g in enumerate((-1, 1)): J[f'sac{i}'] = mat4(np.eye(3), [g * .078, .074, -.110])
    for i in range(9): J[f'tail{i}'] = mat4(rx(PI / 2), [0, .06, -.1 - step * (i + 1)])
    s = Brood('facehugger', J); s.sm = False; a = np.arange(48) / 48 * math.tau; R = []; Z = np.linspace(.112, -.145, 48)
    for z in Z:   # the back of two hands laid together, with a low central keel
        q = (.112 - z) / .257; w = np.interp(q, [0, .12, .3, .56, .8, 1], [.013, .055, .071, .068, .046, .022]); h = np.interp(q, [0, .16, .6, 1], [.010, .027, .031, .019]); sn, cs = np.sin(a), np.cos(a)
        g = 1 + .13 * np.exp(-(cs / .2) ** 2) * (sn > 0) + .022 * np.cos(z * 165) * (sn > 0); R.append(np.stack([cs * w, .080 + sn * h * g, np.full(48, z)], 1))
    s.rings(R, 'body', 'hug')
    for i in range(7):
        z = .065 - i * .027
        for g in (-1, 1): s.tube([[g * .004, .112, z + .010], [g * .023, .112, z], [g * .044, .101, z - .016]], [.0035, .0045, .002], 'body', 'hug', n=8, m=12)
    for j, g in enumerate((-1, 1)):   # flattened, lobed respiratory sacs and branching surface veins
        b = J[f'sac{j}'][:3, 3]; s.ball(b, .046, f'sac{j}', 'hug', (.92, .48, 1.42), n=26, m=18)
        for off in (-.023, -.008, .012):
            s.tube([b + [g * x, y, z + off] for x, y, z in ((-.022, .016, .025), (0, .022, .010), (.016, .020, -.008), (.026, .011, -.020))], [.0014, .0020, .0017, .0006], f'sac{j}', 'hugd', n=6, m=16)
        for i in range(4):
            z = .080 - i * .052; s.tube([[g * .010, .108, z * .55 - .018], [g * .035, .109, z * .8 - .006], [g * .059, .086, z]], [.004, .0065, .009], 'body', 'hug', n=9, m=16)
    # The ventral opening is recessed inside concentric fleshy folds, not a projecting snout.
    s.ball(np.array([0, .052, -.012]), .042, 'body', 'flesh', (1.15, .12, 1.55), n=28, m=12)
    for j in range(4):
        w, l = .017 + j * .010, .031 + j * .014
        s.tube([[math.sin(t) * w, .047 - .002 * math.cos(t) + j * .0018, -.012 + math.cos(t) * l] for t in np.linspace(0, math.tau, 21)], .0032 + j * .00035, 'body', 'flesh', n=8, m=60, close=0, side=(0, 1, 0))
    s.tube([[0, .045, .032], [0, .037, .014], [.006, .033, -.003], [0, .035, -.012]], [.008, .007, .005, .002], 'body', 'flesh', n=12, m=24)
    for i, P in enumerate(fingers):
        u = np.linspace(0, 1, 64); W = s.chain([f'leg{i}', f'knuckle{i}', f'tip{i}'], ss(.28, .40, u) + ss(.59, .73, u))
        s.tube(P, [.013, .0115, .013, .0090, .0105, .0070, .0060], W, 'hug', n=12, m=64, wob=.025, rib=14, close=.85)
        for j, k in enumerate((2, 4)):
            bone = f'knuckle{i}' if j == 0 else f'tip{i}'; s.ball(P[k], (.013, .0106)[j], bone, 'hug', (1, .84, 1), n=14, m=10)
            # Transverse skin creases make the phalanges legible without dark spherical joints.
            d = nrm(P[min(k + 1, 6)] - P[k - 1]); side = nrm(np.cross(d, [0, 1, 0])); c = P[k] + [0, .009 if j == 0 else .007, 0]
            s.tube([c + side * x + d * .0015 * abs(x) / .008 for x in (-.008, 0, .008)], [.001, .0014, .001], bone, 'hugd', n=6, m=10)
        s.ball(P[-1], .0062, f'tip{i}', 'hug', (1, .78, 1), n=14, m=10)
    n = 176; u = np.linspace(0, 1, n); C = np.stack([np.zeros(n), .076 - .016 * ss(0, .12, u), -.115 - u * (step * 9 + .02)], 1); b = np.arange(20) / 20 * math.tau; R = []
    for i in range(n):
        r = (.023 * (1 - u[i]) ** .9 + .0022) * (1 + .10 * math.cos(u[i] * 34 * math.tau)); R.append(C[i] + np.stack([np.cos(b) * r, np.sin(b) * r * (1 + .14 * (np.sin(b) > .8)), np.zeros(20)], 1))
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

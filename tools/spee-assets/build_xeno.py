"""The xenomorphs of the 3D game: one skinned mesh per caste on the joints figures.mjs animates.
   python tools/spee-assets/build_xeno.py [drone warrior runner praetorian queen] [--preview DIR]
Sculpted from the project's own description of each caste (docs/spee/SPEE_USCM_V197_XENOMORPHES.md): no scan, no extracted game file.
Axes and units: see lib.py. The rest pose below repeats the idle pose of animateXeno. Right side is -X."""
import json, sys
import numpy as np
from lib import *

SPINE = ['hip', 'belly0', 'belly1', 'belly2', 'belly3', 'chest', 'neck0', 'neck1', 'neck2', 'head']
TAIL = [f'tail{i}' for i in range(13)]
LIMB = ['up', 'fore', 'thigh', 'shin', 'meta', 'foot']
BONES = SPINE + ['jaw', 'tongue'] + [n + q for q in 'RL' for n in LIMB + ['iup', 'ifore']] + TAIL
IX = {n: i for i, n in enumerate(BONES)}; PI = math.pi
COLORS.update(shell=(.020, .022, .024), dome=(.012, .013, .015), dark=(.010, .011, .012), bone=(.075, .078, .075), tooth=(.62, .64, .60), gum=(.05, .03, .028), tendon=(.13, .11, .09))
CASTES = {
    'drone': dict(w=1, head='dome', len=1.06, tubes=4, hip=.88, arm=(.39, .41), leg=(.44, .42, .26)),
    'warrior': dict(w=1.04, head='ridge', len=1, tubes=4, hip=.88, arm=(.39, .41), leg=(.44, .42, .13), foot='plantigrade'),
    'runner': dict(w=.9, head='dome', len=.94, tubes=0, hip=.88, arm=(.42, .42), leg=(.44, .42, .26), quad=1),
    # Dark Descent variant, referenced to Focus's bestiary and Tamás Kerti's presentation.
    'praetorian': dict(w=1.16, head='crest', len=.86, tubes=4, hip=.88, arm=(.40, .42), leg=(.44, .42, .26), crest=.62, variant='dark_descent'),
    'queen': dict(w=.92, head='crest', len=.80, tubes=6, hip=.88, arm=(.42, .46), leg=(.44, .42, .26), crest=1, inner=1),
    # Alien, 1979: slimmer, a longer smooth dome with a human skull under it.
    'bigchap': dict(w=.92, head='glass', len=1.20, tubes=4, hip=.88, arm=(.40, .42), leg=(.44, .42, .13), foot='plantigrade'),
    # Alien: Covenant: bare pale skin, a horned skull, two pairs of spines, no pipes.
    'neomorph': dict(w=.94, head='neo', len=1, tubes=0, hip=.88, arm=(.42, .43), leg=(.44, .42, .26), smooth=1),
    # Colonial Marines and Dark Descent: on all fours behind a raised, plated shield.
    'crusher': dict(w=1.30, head='dome', len=.62, tubes=4, hip=.88, arm=(.42, .42), leg=(.44, .42, .26), quad=1, shield=1),
    # Requiem: four mandibles and the locks of the hunter that bore it.
    'predalien': dict(w=1.22, head='ridge', len=.70, tubes=4, hip=.88, arm=(.39, .41), leg=(.44, .42, .26), locks=1)}
CL, LINK = .36, .135
nrm = lambda a: np.asarray(a, float) / max(1e-9, np.linalg.norm(a))
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
bump = lambda x, c, w: np.exp(-((np.asarray(x, float) - c) / w) ** 2)
def basis(y, pole):
    y = nrm(y); z = np.asarray(pole, float); z = nrm(z - y * z.dot(y)); return np.stack([np.cross(y, z), y, z], 1)
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def mat4(R, p): m = np.eye(4); m[:3, :3] = R; m[:3, 3] = p; return m
def knee(a, c, la, lb, pole):
    d = c - a; L = min(la + lb - .004, np.linalg.norm(d)); d = nrm(d); q = (la * la + L * L - lb * lb) / (2 * la * L)
    p = np.asarray(pole, float); p = nrm(p - d * p.dot(d)); return a + d * la * q + p * la * math.sqrt(max(0, 1 - q * q)), a + d * L
def curve(P, t):
    P = np.asarray(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); i = np.clip(np.floor(t).astype(int), 0, len(P) - 4); f = (np.asarray(t) - i)[:, None]
    a, b, c, d = P[i], P[i + 1], P[i + 2], P[i + 3]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)

class Xeno:
    def __init__(s, name):
        s.name = name; s.c = CASTES[name]; s.sm = s.c.get('smooth'); s.V, s.F, s.W, s.M, s.n, s.slots = [], [], [], [], 0, []
        s.skeleton(); s.trunk(); s.back(); s.head(); s.tail()
        for q in 'RL': s.arm(q); s.leg(q)
        if s.c.get('inner'):
            for q in 'RL': s.small_arm(q)
    def skeleton(s):
        c = s.c; r = 1 if c.get('quad') else 0; J = s.J = {}; py = c['hip'] - .2 * r - (1 - r) * .06; L = .5 + .85 * r; hip = np.array([0, py, -.06]); up = np.array([0, math.cos(L), math.sin(L)]); s.up = up; s.bk = np.array([0, up[2], -up[1]])
        ch = hip + up * CL; J['hip'] = mat4(rx(L * .6), hip); J['chest'] = mat4(rx(L), ch); hd = ch + up * .27 + np.array([0, .07, .13]); J['head'] = mat4(rx(.06 + r * .05), hd)
        for i in range(4): k = (i + .6) / 4.4; J[f'belly{i}'] = mat4(np.eye(3), [0, py + .03 + (ch[1] - py - .12) * k, -.06 + (ch[2] + .06 - math.sin(L) * .12) * k - math.sin(k * PI) * .025])
        a = ch + up * .25
        for i in range(3): k = (i + .5) / 3; J[f'neck{i}'] = mat4(np.eye(3), [0, a[1] + (hd[1] - a[1]) * k, a[2] + (hd[2] - a[2] - .03) * k])
        J['jaw'] = J['head'] @ mat4(np.eye(3), [0, -.025, .08]); J['tongue'] = J['jaw'] @ mat4(np.eye(3), [0, .012, .0]); s.limbs = {}
        for q, g in (('R', -1), ('L', 1)):
            la, lb = c['arm']; a = (J['chest'] @ [g * .165, .225, 0, 1])[:3]; t = np.array([g * .24, .27, ch[2] + .34]) if r else np.array([g * .24, ch[1] - .36, ch[2] + .27]); pole = [g * .8, .35, -.5]; e, h = knee(a, t, la, lb, pole)
            J['up' + q] = mat4(basis(a - e, pole), a); J['fore' + q] = mat4(basis(e - h, pole), e)
            lt, ls, lm = c['leg']; toe = np.array([g * .15, 0, .03 + g * .1 * 0]); an = np.array([g * .145, .065, -.08]) if c.get('foot') == 'plantigrade' else np.array([g * .145, .2, -.11]); a2 = np.array([g * .1, py - .02, -.05]); pl = [g * .35, .1, 1]; kn, an = knee(a2, an, lt, ls, pl)
            J['thigh' + q] = mat4(basis(a2 - kn, pl), a2); J['shin' + q] = mat4(basis(kn - an, pl), kn); J['meta' + q] = mat4(basis(an - toe, [0, .2, 1]), an); J['foot' + q] = mat4(np.eye(3), toe + [0, .012, 0]); s.limbs[q] = (g, [a, e, h], [a2, kn, an, toe + [0, .03, 0]])
            ia = (J['chest'] @ [g * .08, .02, .08, 1])[:3]; pl = [g, -.4, -.3]; ie, ih = knee(ia, np.array([g * .1, ia[1] - .2, ia[2] + .24]), .2, .22, pl); J['iup' + q] = mat4(basis(ia - ie, pl), ia); J['ifore' + q] = mat4(basis(ie - ih, pl), ie); s.limbs['i' + q] = (g, [ia, ie, ih])
        o = np.array([0, py + .02, -.16]); s.tp = [o]
        for i in range(13):
            k = i / 12; el = .12 + (1 - r) * .06 - k * (.32 - r * .18); e = np.array([0, max(.05, o[1] + math.sin(el) * LINK * .7), o[2] - LINK]); J[TAIL[i]] = mat4(rx(math.atan2(o[1] - e[1], o[2] - e[2]) * -1), (o + e) / 2); o = e; s.tp.append(e)
    # --- mesh store
    def add(s, V, F, W, slot):
        V = np.asarray(V, float)
        if isinstance(W, str): q = np.zeros((len(V), len(BONES))); q[:, IX[W]] = 1; W = q
        elif W.ndim == 1: W = np.tile(W, (len(V), 1))
        if slot not in s.slots: s.slots.append(slot)
        T = np.array([(f[0], f[i], f[i + 1]) for f in F for i in range(1, len(f) - 1)]); v = V - V.mean(0)
        if np.einsum('ij,ij->i', v[T[:, 0]], np.cross(v[T[:, 1]], v[T[:, 2]])).sum() < 0: F = [f[::-1] for f in F]
        s.V.append(V); s.W.append(W); s.F += [tuple(i + s.n for i in f) for f in F]; s.M += [s.slots.index(slot)] * len(F); s.n += len(V)
    def rings(s, R, W, slot):
        R = np.asarray(R); m, n = R.shape[:2]; F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(m - 1) for i in range(n)]
        V = np.vstack([R.reshape(-1, 3), R[0].mean(0), R[-1].mean(0)]); a = m * n; F += [(a, (i + 1) % n, i) for i in range(n)] + [(a + 1, a - n + i, a - n + (i + 1) % n) for i in range(n)]
        if not isinstance(W, str) and W.ndim == 2: W = np.vstack([np.repeat(W, n, 0), W[0], W[-1]])
        s.add(V, F, W, slot)
    def tube(s, P, r, W, slot, n=8, m=14, wob=0, rib=0, side=(1, 0, 0), flat=1, close=.1):
        """Hose through P. r: radius or list of radii along it; rib: number of ring bulges, wob their depth."""
        t = np.linspace(0, len(P) - 1, m); C = curve(P, t); T = np.gradient(C, axis=0); u = np.linspace(0, 1, m); r = np.interp(u, np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r)); R = []; a = np.arange(n) / n * math.tau
        for i in range(m):
            z = nrm(T[i]); x = np.asarray(side, float); x = nrm(x - z * x.dot(z)); y = np.cross(z, x); q = r[i] * (1 + wob * math.cos(u[i] * rib * math.tau)) * (close if i in (0, m - 1) and close else 1); R.append(C[i] + np.outer(np.cos(a) * q * flat, x) + np.outer(np.sin(a) * q, y))
        if not isinstance(W, str) and W.ndim == 2 and len(W) == 2: f = ss(0, 1, u)[:, None]; W = W[0] * (1 - f) + W[1] * f
        s.rings(R, W, 'skin' if s.sm and slot in ('shell', 'bone', 'dark') else slot)
    def ball(s, p, r, W, slot, sc=(1, 1, 1), n=14, m=9):
        if s.sm and slot == 'shell': slot = 'skin'
        s.rings([[p + r * np.array([math.sin(b) * math.cos(a) * sc[0], math.cos(b) * sc[1], math.sin(b) * math.sin(a) * sc[2]]) for a in np.arange(n) / n * math.tau] for b in np.linspace(.1, PI - .1, m)], W, slot)
    def one(s, *b):
        w = np.zeros(len(BONES))
        for n, x in b: w[IX[n]] += x
        return w
    def spw(s, t):
        t = np.clip(np.atleast_1d(np.asarray(t, float)), 0, 9); W = np.zeros((len(t), len(BONES))); i = np.minimum(t.astype(int), 8); f = ss(0, 1, t - i); r = np.arange(len(t)); W[r, i] = 1 - f; W[r, i + 1] += f; return W
    # --- trunk: starved waist, deep rib cage, every rib a separate bar
    def trunk(s):
        w = s.c['w']; P = [s.J[n][:3, 3] for n in SPINE]; P[5] = s.J['chest'][:3, 3]; m, n = 90, 36; t = np.linspace(-.5, 8.6, m); C = curve(P, np.clip(t, 0, 9)); C[t < 0] += np.outer(t[t < 0], P[1] - P[0]) * 1.4
        X = [-.5, 0, .8, 1.6, 2.6, 3.4, 4.2, 5, 5.5, 6.1, 6.8, 7.6, 8.6]; hw = np.interp(t, X, [.05, .105, .098, .072, .068, .092, .128, .142, .135, .098, .058, .050, .050]) * w; hh = np.interp(t, X, [.05, .10, .088, .066, .066, .098, .126, .124, .10, .076, .055, .050, .050]) * w
        if s.sm: hw = np.interp(t, X, [.06, .108, .106, .092, .088, .104, .128, .148, .156, .128, .070, .046, .044]) * w; hh = np.interp(t, X, [.05, .10, .092, .080, .078, .090, .104, .106, .094, .078, .056, .046, .046]) * w
        k = np.ones(5) / 5; hw = np.convolve(np.pad(hw, 2, 'edge'), k, 'valid'); hh = np.convolve(np.pad(hh, 2, 'edge'), k, 'valid'); T = np.gradient(C, axis=0); a = np.arange(n) / n * math.tau; R = []
        s.fr = lambda q: (lambda c, d: (c, d, nrm(np.cross(d, [1, 0, 0])) * (1 if np.cross(d, [1, 0, 0]) @ s.bk > 0 else -1), np.interp(q, t, hw), np.interp(q, t, hh)))(np.array([np.interp(q, t, C[:, i]) for i in range(3)]), nrm([np.interp(q, t, T[:, i]) for i in range(3)]))
        s.at = lambda q, g, o=1: (lambda f: f[0] + np.array([1., 0, 0]) * math.sin(g) * f[3] * o + f[2] * math.cos(g) * f[4] * o)(s.fr(q))   # g: 0 spine, pi belly
        for i in range(m):
            _, _, u, _, _ = s.fr(t[i]); g = (1 + .05 * bump(np.abs(np.sin(a)), .75, .2) * bump(t[i], 5, 1.0) * (np.sin(a) < 0) + .018 * np.cos(t[i] * 3.7 * math.tau) * bump(t[i], 4.6, 1.1) * np.abs(np.cos(a)) + .02 * np.cos(t[i] * 2.7 * math.tau) * bump(np.sin(a), 1, .1)) if s.sm else 1 + .05 * np.cos(t[i] * 2.7 * math.tau) * bump(t[i], 1.8, 1.9) * (1 + np.cos(a - PI / 2) * -.4) + .05 * np.cos(t[i] * 4 * math.tau) * ss(6, 6.8, t[i]) + .06 * bump(np.abs(np.sin(a)), .55, .18) * (np.sin(a) > 0) * bump(t[i], 5, 1.2)
            R.append(C[i] + np.outer(np.cos(a) * hw[i] * g, [1, 0, 0]) + np.outer(np.sin(a) * hh[i] * g, u))
        s.rings(R, s.spw(t), 'skin' if s.sm else 'dark')
        if s.sm: return
        for g in (-1, 1):
            for i in range(9):   # ribs: leave the spine, dip forward, meet the sternum
                q = 5.75 - i * .27; s.tube([s.at(q + .10, g * .16, 1.02), s.at(q + .02, g * .75, 1.10), s.at(q - .22, g * 1.45, 1.12), s.at(q - .42, g * 2.15, 1.09), s.at(q - .40, g * (2.72 - max(0, i - 5) * .16), 1.04)], [.010, .0145, .0135, .011, .006], s.spw(q - .15)[0], 'bone', n=8, m=16, side=s.up)
            for j, (a0, a1) in enumerate(((1.15, .95), (1.7, 1.5), (2.3, 2.5))): s.tube([s.at(q, g * (a0 + (a1 - a0) * i / 5), 1.10 + .03 * math.sin(i * 2 + j)) for i, q in enumerate((.1, .7, 1.4, 2.1, 2.8, 3.5))], .013 - j * .002, np.vstack([s.spw(q) for q in np.linspace(.1, 3.5, 24)]), 'shell', m=24, wob=.14, rib=11)
            s.tube([s.at(5.9, g * .5, 1.05), s.at(6.05, g * 1.2, 1.15), s.at(5.85, g * 2.1, 1.12), s.at(5.4, g * 2.8, 1.05)], [.016, .022, .018, .010], s.spw(5.4)[0], 'shell', m=16, wob=.08, rib=7)   # collar bone
            for j in range(3): s.tube([s.at(5.7, g * (.45 + j * .75), 1.0), s.at(6.7, g * (.5 + j * .8), 1.22), s.at(7.6, g * (.5 + j * .8), 1.3), s.at(8.7, g * (.5 + j * .75), 1.15)], .0105, np.vstack([s.spw(q) for q in np.linspace(5.7, 8.7, 20)]), 'shell', m=20, wob=.16, rib=10)
            s.tube([s.at(.55, g * .7, 1.02), s.at(.25, g * 1.4, 1.16), s.at(-.1, g * 2.2, 1.12), s.at(-.35, g * 2.9, 1.0)], [.012, .024, .020, .008], 'hip', 'shell', m=14)
        for i in range(8): q = 5.35 - i * .2; s.tube([s.at(q, PI - .30, 1.03), s.at(q - .04, PI, 1.12), s.at(q, PI + .30, 1.03)], [.006, .013, .006], s.spw(q)[0], 'shell', m=8, side=s.up)
        for i in range(9): q = 3.2 - i * .36; s.tube([s.at(q, PI - .75, 1.0), s.at(q - .06, PI, 1.12), s.at(q, PI + .75, 1.0)], [.004, .012, .004], s.spw(q)[0], 'dark', m=10, side=s.up)
    def back(s):
        c = s.c; w = c['w']
        if s.sm:
            for i, q in enumerate(np.linspace(7.4, .3, 17)): p, d, u, _, hh = s.fr(q); b = p + u * hh; s.tube([b - d * .012 - u * .012, b + u * .007, b + d * .014 - u * .012], [.010, .013, .008], s.spw(q)[0], 'skin', n=8, m=8)
            for g in (-1, 1):
                s.tube([s.at(5.95, g * .75, .98), s.at(5.4, g * .85, 1.04), s.at(4.7, g * .62, 1.03), s.at(4.2, g * .45, .97)], [.012, .034, .026, .006], s.spw(5.2)[0], 'skin', n=12, m=14, side=s.bk)
                for q, l in ((5.7, .20), (4.9, .27)): b = s.at(q, g * .42, .96); s.tube([b, b + s.bk * l * .4 + s.up * -.02 + [g * .02, 0, 0], b + s.bk * l + s.up * .03 + [g * .05, .04, 0]], [.017, .012, .001], s.spw(q)[0], 'skin', n=10, m=16)
            return
        for i, q in enumerate(np.linspace(7.9, .15, 22)):   # vertebrae with a hooked crest and two side lugs
            p, d, u, _, hh = s.fr(q); W = s.spw(q)[0]; b = p + u * hh; k = .7 + .5 * bump(q, 4.6, 2.2); s.tube([b - d * .010 - u * .012, b + u * .014 * k, b + u * .036 * k - d * .016, b + u * .040 * k - d * .034], [.018 * k, .015 * k, .010 * k, .004], W, 'bone', n=8, m=8, flat=.8)
            for g in (-1, 1): s.tube([b - u * .006, b + np.array([g * .030 * k, 0, 0]) + u * .004, b + np.array([g * .046 * k, 0, 0]) - u * .012 - d * .012], [.013 * k, .010 * k, .004], W, 'shell', n=6, m=6, side=d)
        if s.name == 'praetorian':
            # Dark Descent's long, pointed dorsal blades are distinct from the shoulder pipes.
            for g in (-1, 1):
                for j, L in enumerate((.68, .58)):
                    q = 5.55 - j * .78; b = s.at(q, g * (.80 - j * .12), 1.01); W = s.spw(q)[0]
                    P = [b, b + s.bk * L * .21 + [g * .030, .018, 0], b + s.bk * L * .62 + [g * .095, .070 - j * .025, 0], b + s.bk * L + [g * .14, .14 - j * .05, -.018]]
                    s.tube(P, [.018, .046, .032, .0007], W, 'shell', n=12, m=32, side=(1, 0, 0), flat=.33)
                    s.tube([p + [0, .008, 0] for p in P], [.004, .008, .006, .0004], W, 'bone', n=7, m=26)
        if s.name == 'queen':
            # Aliens' Queen has six swept, pointed dorsal blades, not the workers' open hoses.
            for g in (-1, 1):
                for j, L in enumerate((.59, .48, .36)):
                    q = 5.85 - j * .81; b = s.at(q, g * (.65 - j * .06), .92); W = s.spw(q)[0]
                    P = [b - s.bk * .015, b + s.bk * L * .35 + [g * .030, .065, 0], b + s.bk * L * .74 + [g * .055, .15, -.015], b + s.bk * L + [g * .060, .29 - j * .025, -.035]]
                    s.tube(P, [.034, .054, .038, .0007], W, 'shell', n=12, m=32, side=(1, 0, 0), flat=.27)
                    s.tube([p + [g * .005, 0, 0] for p in P], [.007, .010, .007, .0005], W, 'bone', n=7, m=28)
        elif c['tubes']:   # the dorsal pipes: ringed hoses, flared and hollow at the end
            big = 1.38 if s.name == 'praetorian' else 1.5 if c['tubes'] == 6 else 1
            for g in (-1, 1):
                for j in range(c['tubes'] // 2):
                    q = 5.75 - j * .85; W = s.spw(q)[0]; b = s.at(q, g * (.62 - j * .06), .92); x_ = g * (.45 - j * .10); L = (.27 - j * .03) * big
                    c_ = b + s.bk * L * .32 + np.array([x_ * L * .35, 0, 0]); e = b + s.bk * L * .62 + np.array([x_ * L * .62, L * .20, -L * .10]); f = b + s.bk * L * .74 + np.array([x_ * L * .80, L * .62, -L * .34])
                    s.tube([b - s.bk * .02, c_, e, f], [.024, .0205, .019, .023], W, 'shell', n=14, m=44, wob=.13, rib=15, close=0); d = nrm(f - e); s.tube([f - d * .004, f + d * .006, f - d * .001, f - d * .05], [.026, .031, .021, .014], W, 'dark', n=14, m=10, close=0)
            q = 5.95; b = s.at(q, 0, 1); s.tube([b, b + s.bk * .07 * big + [0, .03, 0], b + s.bk * .13 * big + [0, .10 * big, 0]], [.030, .022, .004], s.spw(5.5)[0], 'shell', n=10, m=14, wob=.08, rib=5, flat=.55)
        for g in (-1, 1):   # shoulder blade
            s.tube([s.at(5.95, g * .75, 1.02), s.at(5.4, g * .85, 1.10), s.at(4.7, g * .62, 1.08), s.at(4.2, g * .45, 1.02)], [.016, .040, .032, .006], s.spw(5.2)[0], 'shell', n=12, m=14, flat=1.0, side=s.bk)
    # --- head: long skull without eyes, lipless metal teeth, second jaw
    def neo_head(s):
        # No eyes, a thin slit of a mouth, the skull drawn back into a horn that lifts at the tip.
        H = s.J['head']; at = lambda *p: (H @ np.append(np.array(p, float), 1))[:3]; U = np.linspace(0, 1, 80); R = []
        X = [0, .03, .10, .20, .32, .46, .60, .75, .90, 1]; hw = np.interp(U, X, [.006, .030, .050, .062, .069, .066, .052, .036, .020, .003]); top = np.interp(U, X, [.012, .036, .066, .092, .108, .112, .114, .128, .158, .186]); bot = np.interp(U, X, [-.004, -.016, -.026, -.030, -.022, .000, .034, .076, .134, .182]); k = np.ones(5) / 5; sm = lambda A: np.convolve(np.pad(A, 2, 'edge'), k, 'valid'); hw, top, bot = sm(hw), sm(top), sm(bot)
        for i, u in enumerate(U):
            z = .200 - u * .60; a = np.arange(48) / 48 * math.tau; y0, h = (top[i] + bot[i]) / 2, (top[i] - bot[i]) / 2; g = 1 - .10 * bump(z, .125, .03) * bump(np.sin(a), .1, .3) + .05 * bump(z, .155, .02) * bump(np.sin(a), .55, .25) + .012 * np.cos(a * 10) * ss(.35, .7, u); R.append([at(math.cos(v) * hw[i] * q, y0 + math.sin(v) * h * q, z) for v, q in zip(a, g)])
        s.rings(R, 'head', 'skin'); J = s.J['jaw']; j = lambda *p: (J @ np.append(np.array(p, float), 1))[:3]; Rj = []
        for q in np.linspace(0, 1, 26): z = -.05 + q * .165; w_ = .055 * (1 - .26 * q) * math.sqrt(max(.02, 1 - max(0, (q - .78) / .225) ** 2)); Rj.append([j(math.cos(v) * w_, -.012 - .026 * math.sin(q * 2.2) * .8 + math.sin(v) * (.017 + .006 * float(bump(q, .9, .15))), z) for v in np.arange(28) / 28 * math.tau])
        s.rings(Rj, 'jaw', 'skin')
        for M, up, b, z0, n_ in ((H, 0, 'head', .176, 14), (J, 1, 'jaw', .104, 12)):
            for i in range(n_): q = (i - (n_ - 1) / 2) / ((n_ - 1) / 2) * 1.2; x, z = math.sin(q) * .034, z0 - (1 - math.cos(q)) * .06; y = -.012 if not up else .000; p = lambda dy: (M @ [x, y + (dy if up else -dy), z, 1])[:3]; s.tube([p(-.005), p(.007), p(.014)], [.0028, .0022, .0004], b, 'tooth', n=6, m=6, close=.8)
        s.ball(j(0, .002, .03), .022, 'tongue', 'gum', (1, .45, 1.7))
    def head(s):
        if s.c['head'] == 'neo': return s.neo_head()
        c = s.c; H = s.J['head']; at = lambda *p: (H @ np.append(np.array(p, float), 1))[:3]; ln = c['len']; k_ = c['head']; ql = c.get('inner'); m, n = 84, 56
        Z = np.array([.268, .262, .245, .20, .14, .07, 0, -.10, -.20, -.30, -.40, -.48, -.525, -.54]); HW = np.array([.012, .030, .042, .052, .062, .073, .082, .087, .086, .080, .067, .046, .024, .006]); TP = np.array([-.006, .006, .020, .046, .072, .096, .114, .127, .126, .115, .094, .070, .054, .046]); BT = np.array([-.020, -.030, -.036, -.036, -.032, -.026, -.022, -.012, .002, .018, .032, .040, .043, .044])
        if s.name == 'queen':
            HW[:7] *= 1.16; TP[:7] += np.array([.018, .022, .027, .034, .044, .044, .034])
        sz = lambda z: z if z > 0 else z * ln; u = np.linspace(0, 1, m); zz = .268 - .808 * (u + .035 * np.sin(u * PI) * -1); zz = np.clip(zz, -.54, .268); a = np.arange(n) / n * math.tau; R = []; f = lambda A, z: np.interp(-z, -Z, A)
        sm = lambda A: np.convolve(np.pad([f(A, z) for z in zz], 3, 'edge'), np.ones(7) / 7, 'valid'); hw, tp, bt = sm(HW), sm(TP), sm(BT); s.hs = lambda z, q, o=1: (lambda w_, t_, b_: at(math.cos(q) * w_ * o, (t_ + b_) / 2 + math.sin(q) * (t_ - b_) / 2 * o, sz(z)))(f(HW, z), f(TP, z), f(BT, z))
        for i in range(m):
            z = zz[i]; sn, cs = np.sin(a), np.cos(a); y0 = (tp[i] + bt[i]) / 2; h = (tp[i] - bt[i]) / 2; back_ = ss(.12, -.02, z); g = np.ones(n); topm = ss(.05, .35, sn)
            if k_ == 'ridge':   # Aliens 1986: bare ridged cranium
                g += topm * back_ * (.085 * np.cos(np.arcsin(np.clip(cs, -1, 1)) * 9) + .055 * np.cos(z * 105) * (1 - np.exp(-(cs / .16) ** 2)) - .09 * np.exp(-(cs / .10) ** 2))
            else: g += topm * .006 * np.sin(z * 30 + cs * 5)
            g += (1 - ss(-.25, .1, sn)) * (.05 * np.cos(z * 88) * ss(.12, .0, z)); g += .07 * bump(sn, .02, .10) * ss(.17, .08, z) * ss(-.52, -.42, z)   # rim of the carapace
            g -= .10 * bump(z, .175, .035) * bump(sn, .05, .35)   # hollow cheek
            sq = np.sign(sn) * np.abs(sn) ** (.92); R.append([at(cs[j] * hw[i] * g[j], y0 + sq[j] * h * g[j], sz(z)) for j in range(n)])
        s.rings(R, 'head', 'glass' if k_ == 'glass' else 'dome')
        if k_ == 'glass':   # the skull under the dome
            Q = []; for_ = np.linspace(0, 1, 26)
            for q in for_:
                z = .150 - q * .30; w_ = np.interp(q, [0, .12, .4, .8, 1], [.030, .050, .064, .056, .010]); y0, h = np.interp(q, [0, .3, .7, 1], [.022, .046, .062, .066]), np.interp(q, [0, .12, .4, .8, 1], [.022, .036, .050, .044, .008]); Q.append([at(math.cos(v) * w_ * (1 - .22 * float(bump(abs(math.cos(v)), .62, .22) * bump(z, .125, .022) * (abs(math.sin(v) - .35) < .5))), y0 + math.sin(v) * h, z) for v in np.arange(40) / 40 * math.tau])
            s.rings(Q, 'head', 'skull')
            for g in (-1, 1): s.ball(at(g * .026, .050, .128), .015, 'head', 'dark', (1, 1.1, .7))
        for g in (-1, 1):
            for j, (q, r) in enumerate(((-.10, .0075), (-.42, .0095), (-.80, .008))): s.tube([s.hs(z, PI / 2 - g * (PI / 2 - q), 1.07 - j * .02) for z in (.13, .04, -.08, -.2, -.32, -.42 + j * .04)], [r * .8, r, r, r, r * .9, r * .5], 'head', 'shell', m=44, wob=.18, rib=20)
            for i in range(11): z = .04 - i * .042; s.tube([s.hs(z, PI / 2 - g * (PI / 2 + .02), 1.06), s.hs(z - .012, PI / 2 - g * (PI / 2 + .42), 1.10), s.hs(z - .03, PI / 2 - g * (PI / 2 + .95), 1.02)], [.004, .0065, .003], 'head', 'bone', n=6, m=8, side=(0, 0, 1))
            s.tube([at(g * .052, .012, .185), at(g * .070, -.004, .135), at(g * .074, -.03, .085), at(g * .062, -.05, .055)], [.010, .017, .018, .010], 'head', 'shell', n=10, m=12)   # cheek bone to the hinge
            for i in range(5):   # strands of the cheek, stretched between lip and jaw
                z = .205 - i * .026; s.tube([at(g * (.040 + i * .005), -.022, z), at(g * (.047 + i * .0052), -.040, z - .006), at(g * (.040 + i * .005), -.066, z - .012)], [.0045, .0026, .0045], np.vstack([s.one(('head', 1)), s.one(('jaw', 1))]), 'tendon', n=6, m=8)
        arc = lambda q, w_, z0, dz: (math.sin(q) * w_, z0 - (1 - math.cos(q)) * dz)
        s.tube([at(*(lambda x, z: (x, -.030, z))(*arc(q, .042, .247, .075))) for q in np.linspace(-1.45, 1.45, 9)], .0085, 'head', 'gum', n=8, m=22, side=(0, 1, 0))
        def fang(M, x, y, z, l, r, up, bone): p = lambda dy, dz: (M @ [x * (1 - .06 * dy / max(l, .01)), y + (dy if up else -dy), z + dz, 1])[:3]; s.tube([p(-.004, 0), p(l * .55, .002), p(l, -.002)], [r, r * .8, r * .12], bone, 'tooth', n=7, m=8, close=.8)
        for i in range(12):
            q = (i - 5.5) / 5.5 * 1.25; x, z = arc(q, .041, .247, .075); e = abs(i - 5.5); l = .024 if e in (2.5,) else .019 if e < 2.5 else .015 - (e - 3) * .0012; fang(H, x, -.034, z, l, .0044 if e == 2.5 else .0038, 0, 'head')
        J = s.J['jaw']; j = lambda *p: (J @ np.append(np.array(p, float), 1))[:3]; Rj = []; b = np.arange(28) / 28 * math.tau
        for q in np.linspace(0, 1, 26): z = -.035 + q * .188; w_ = .054 * (1 - .20 * q) * math.sqrt(max(.02, 1 - max(0, (q - .80) / .205) ** 2)); yy = -.052 + .034 * (1 - q) ** 3 + .004 * q; hh = .014 + .010 * bump(q, .92, .16) + .006 * (1 - q); Rj.append([j(math.cos(v) * w_ * (1 + .05 * math.cos(z * 150) * (math.sin(v) < 0)), yy + math.sin(v) * hh, z) for v in b])
        s.rings(Rj, 'jaw', 'shell'); s.tube([j(*(lambda x, z: (x, -.036, z))(*arc(q, .036, .142, .07))) for q in np.linspace(-1.45, 1.45, 9)], .0075, 'jaw', 'gum', n=8, m=20, side=(0, 1, 0))
        for i in range(10): q = (i - 4.5) / 4.5 * 1.2; x, z = arc(q, .035, .143, .07); e = abs(i - 4.5); fang(J, x, -.032, z, .021 if e == 2.5 else .016 if e < 2.5 else .012, .0036, 1, 'jaw')
        for g in (-1, 1): s.tube([j(g * .052, -.03, -.03), j(g * .056, -.052, .04), j(g * .040, -.066, .11), j(g * .012, -.066, .148)], [.012, .010, .008, .005], 'jaw', 'bone', n=8, m=16, wob=.1, rib=8)
        G = s.J['tongue']; g_ = lambda x, y, z: (G @ [x, y, z, 1])[:3]; Rt = []   # second jaw: a square ribbed shaft with its own teeth
        for q in np.linspace(0, 1, 26): z = -.12 + q * .205; r = .0135 * (1 + .10 * math.cos(q * 60) * (q < .75)) * (1 + .25 * bump(q, .9, .1)); Rt.append([g_(r * math.copysign(abs(math.cos(v)) ** .6, math.cos(v)), -.028 + r * math.copysign(abs(math.sin(v)) ** .6, math.sin(v)), z) for v in np.arange(20) / 20 * math.tau])
        s.rings(Rt, 'tongue', 'gum')
        for i in range(4):
            for up in (0, 1): x = (i - 1.5) * .0062; fang(G, x, -.028 + (-.009 if up else .009), .084, .008, .0024, up, 'tongue')
        if c.get('shield'):   # crusher: a raised fan of fused plates over a small face, scalloped at the rim
            nu, nv = 60, 40; V = []
            def ps(a_, b_, lay):
                rib = math.cos(a_ * PI * 5); w_ = .115 + .200 * float(ss(0, .75, b_)); e = 1 + .06 * rib * float(ss(.55, 1, b_)) - .16 * a_ * a_; th = (.058 * (1 - b_ ** 4) + .020) * (1 - .4 * a_ * a_); y = .070 + .33 * b_ * e - .06 * a_ * a_ * b_; z = .165 - .50 * b_ ** .9 + .08 * b_ * b_ - .13 * a_ * a_ * float(ss(0, .6, b_)); d_ = th * (1 if lay else -.8) + (.020 * rib + .008 * math.cos(b_ * 34)) * float(ss(.05, .3, b_)); return at(a_ * w_, y + d_ * .35, z + d_)
            for lay in (0, 1): V += [ps(i / nu * 2 - 1, jv / nv, lay) for jv in range(nv + 1) for i in range(nu + 1)]
            N, M_ = nu + 1, nv + 1; g = lambda l, jv, i: l * N * M_ + jv * N + i; F = [(g(l, jv, i), g(l, jv, i + 1), g(l, jv + 1, i + 1), g(l, jv + 1, i))[::1 if l else -1] for l in (0, 1) for jv in range(nv) for i in range(nu)]
            rim = [(0, i) for i in range(N)] + [(jv, nu) for jv in range(1, M_)] + [(nv, i) for i in range(nu - 1, -1, -1)] + [(jv, 0) for jv in range(nv - 1, 0, -1)]; F += [(g(0, *p), g(0, *q), g(1, *q), g(1, *p)) for p, q in zip(rim, rim[1:] + rim[:1])]; s.add(V, F, 'head', 'plate')
            for i in range(-5, 6): s.tube([ps(i / 5.5, b_, 1) for b_ in (.06, .3, .55, .8, .97)], [.010, .015, .016, .017, .006], 'head', 'plate', m=26, n=10)
            for q in (-1, 1): s.tube([at(q * .07, .03, .10), at(q * .125, .06, .04), at(q * .16, .13, -.04), at(q * .15, .20, -.10)], [.018, .026, .024, .008], 'head', 'shell', m=22, wob=.12, rib=8)
        if c.get('locks'):   # predalien: ringed locks from the back of the skull, and four mandibles
            for i in range(20):
                a_ = (i % 10 - 4.5) / 4.5; row = i // 10; L = (.40 - .10 * abs(a_)) * (1 - .22 * row); b0 = s.hs(-.06 - row * .13, PI / 2 - a_ * 1.55, .98); o_ = nrm(b0 - at(0, .05, -.1)); s.tube([b0 - o_ * .012, b0 + o_ * .055 + [0, .005, -.02], b0 + o_ * .085 + [0, -.10 * L / .4, -.06], b0 + o_ * .075 + [0, -L * .72, -.085], b0 + o_ * .05 + [0, -L, -.07]], [.011, .0135, .0135, .011, .003], 'head', 'shell', n=9, m=40, wob=.13, rib=13)
            for q in (-1, 1):
                s.tube([at(q * .050, -.004, .175), at(q * .098, .012, .205), at(q * .104, -.012, .262), at(q * .066, -.036, .290)], [.013, .015, .011, .006], 'head', 'shell', n=10, m=18); s.tube([at(q * .066, -.036, .290), at(q * .050, -.047, .297), at(q * .032, -.052, .290)], [.0065, .005, .0006], 'head', 'tooth', n=8, m=8)
                s.tube([j(q * .046, -.045, .060), j(q * .094, -.075, .085), j(q * .104, -.090, .140), j(q * .072, -.074, .180)], [.013, .016, .012, .006], 'jaw', 'shell', n=10, m=18); s.tube([j(q * .072, -.074, .180), j(q * .055, -.058, .190), j(q * .040, -.040, .186)], [.0065, .005, .0006], 'jaw', 'tooth', n=8, m=8)
        if s.name == 'queen': s.queen_crown(at)
        elif s.name == 'praetorian': s.praetorian_crown(at)
    def praetorian_crown(s, at):
        """Dark Descent: smooth pointed brow, a swept triangular crown and ridged side flanges.
        Primary appearance: Focus bestiary/Praetorian.png and Tamás Kerti, project 39GyG2.
        The unseen rear and sculpting dimensions remain a project reconstruction, not a scan.
        """
        nu, nv = 56, 56
        def crown(a, b, layer):
            width = float(np.interp(b, [0, .10, .22, .38, .52, .66, .79, .91, 1], [.026, .061, .115, .265, .292, .248, .175, .073, .006]))
            # Side flanges sweep away from the face; the narrow midline ends at a high rear point.
            z = .257 - b * 1.06 + .125 * abs(a) ** 2 * math.sin(b * PI)
            y = .023 + .44 * b ** .85 - .105 * abs(a) ** 1.8 * math.sin(b * PI)
            ridge = .016 * (1 - abs(a)) ** 5 * float(ss(.10, .40, b))
            ribs = .008 * math.cos(a * PI * 7 + b * 4) * float(ss(.24, .45, b))
            thickness = .004 + .025 * (1 - abs(a) ** 2) * math.sin(b * PI)
            return at(a * width, y + ridge + ribs + (thickness if layer else -thickness), z)
        V = [crown(i / nu * 2 - 1, j / nv, layer) for layer in (0, 1) for j in range(nv + 1) for i in range(nu + 1)]
        N, M = nu + 1, nv + 1; ix = lambda layer, j, i: layer * N * M + j * N + i
        F = [(ix(layer, j, i), ix(layer, j, i + 1), ix(layer, j + 1, i + 1), ix(layer, j + 1, i))[::1 if layer else -1] for layer in (0, 1) for j in range(nv) for i in range(nu)]
        rim = [(0, i) for i in range(N)] + [(j, nu) for j in range(1, M)] + [(nv, i) for i in range(nu - 1, -1, -1)] + [(j, 0) for j in range(nv - 1, 0, -1)]
        F += [(ix(0, *p), ix(0, *q), ix(1, *q), ix(1, *p)) for p, q in zip(rim, rim[1:] + rim[:1])]
        s.add(V, F, 'head', 'dome')
        # Smooth frontal brow and thick lateral rails frame the exposed jaws.
        for g in (-1, 1):
            s.tube([at(g * .035, .020, .251), at(g * .068, .093, .150), at(g * .100, .145, .025), crown(g * .60, .34, 1), crown(g * .92, .50, 1), crown(g * .72, .79, 1), crown(g * .20, .97, 1)], [.008, .018, .021, .024, .023, .016, .001], 'head', 'shell', n=12, m=50, flat=.75)
            s.tube([crown(g, b, 1) for b in np.linspace(.20, .97, 12)], [.004, .012, .012, .002], 'head', 'shell', n=9, m=40)
            for end in (.48, .62, .76):
                s.tube([crown(g * a, b, 1) for a, b in ((.15, end - .13), (.45, end - .10), (.72, end - .03), (.96, end))], [.003, .007, .009, .003], 'head', 'bone', n=7, m=22)
            s.tube([at(g * .060, .01, .115), at(g * .115, -.012, .032), at(g * .160, .045, -.095), at(g * .185, .115, -.18)], [.012, .023, .030, .002], 'head', 'shell', n=12, m=24, flat=.55)
        s.tube([crown(0, b, 1) for b in np.linspace(.22, 1, 11)], [.006, .015, .012, .0007], 'head', 'shell', n=10, m=38, flat=.55)
    def queen_crown(s, at):
        """Aliens 1986: a high swept crown, paired cupped rear lobes and long cheek blades.
        Shape study: Shane Mahan's SWS maquettes and the licensed Hot Toys 915784 views.
        Dimensions below are this rig's sculpting parameters, not measurements of the prop.
        """
        nu, nv = 64, 56
        def crown(a, b, layer):
            width = float(np.interp(b, [0, .12, .28, .42, .53, .67, .80, .91, 1], [.022, .070, .145, .215, .185, .395, .535, .520, .350]))
            # The notch separates the forward cheek shield from the two rear wing lobes.
            z = .285 - b * (1.20 + .19 * float(bump(abs(a), .66, .22)) - .045 * abs(a) ** 4)
            y = .095 + .34 * b ** .78 + .085 * (1 - a * a) * float(ss(.10, .55, b))
            y -= .115 * abs(a) ** 1.6 * float(bump(b, .43, .22))
            y += .055 * abs(a) ** 3 * float(ss(.58, .88, b))
            y -= .038 * float(bump(abs(a), .58, .22)) * float(ss(.55, .82, b))
            vein = .007 * math.cos(a * PI * 6 + b * 3) * float(ss(.14, .5, b))
            thickness = .007 + .024 * (1 - abs(a) ** 2) * math.sin(b * PI) ** 2
            return at(a * width, y + vein + (thickness if layer else -thickness), z)
        V = [crown(i / nu * 2 - 1, j / nv, layer) for layer in (0, 1) for j in range(nv + 1) for i in range(nu + 1)]
        N, M = nu + 1, nv + 1; ix = lambda layer, j, i: layer * N * M + j * N + i
        F = [(ix(layer, j, i), ix(layer, j, i + 1), ix(layer, j + 1, i + 1), ix(layer, j + 1, i))[::1 if layer else -1] for layer in (0, 1) for j in range(nv) for i in range(nu)]
        rim = [(0, i) for i in range(N)] + [(j, nu) for j in range(1, M)] + [(nv, i) for i in range(nu - 1, -1, -1)] + [(j, 0) for j in range(nv - 1, 0, -1)]
        F += [(ix(0, *p), ix(0, *q), ix(1, *q), ix(1, *p)) for p, q in zip(rim, rim[1:] + rim[:1])]
        s.add(V, F, 'head', 'dome')
        # A raised midline and branching veins follow the lobes rather than regular fan corrugations.
        s.tube([crown(0, b, 1) for b in np.linspace(.10, .99, 12)], [.006, .017, .015, .005], 'head', 'shell', n=10, m=44, flat=.72)
        for g in (-1, 1):
            for a, end in ((.42, .96), (.70, .97), (.96, .90)):
                s.tube([crown(g * a * float(ss(.18, .72, b)), b, 1) for b in np.linspace(.18, end, 12)], [.004, .011, .013, .006], 'head', 'shell', n=8, m=36, flat=.8)
            s.tube([crown(g, b, 1) for b in np.linspace(.13, 1, 14)], [.004, .012, .010, .002], 'head', 'shell', n=8, m=44)
            # The face hangs beneath a narrow brow; the side shields hook down past the jaw hinge.
            P = [at(g * .035, .105, .276), at(g * .082, .151, .185), at(g * .127, .159, .055), at(g * .166, .102, -.085), at(g * .159, -.045, -.012), at(g * .110, -.118, .072)]
            s.tube(P, [.011, .027, .038, .045, .031, .001], 'head', 'shell', n=16, m=46, side=(1, 0, 0), flat=.42)
            s.tube([at(g * .062, -.004, .185), at(g * .098, .036, .108), at(g * .142, .052, -.020), at(g * .144, -.031, .008)], [.006, .009, .011, .003], 'head', 'bone', n=8, m=24)
    def tail(s):
        P = [s.J['hip'][:3, 3] + [0, .01, 0]] + s.tp; m, n = 150, 18; t = np.linspace(0, 14, m); C = curve(P, t); T = np.gradient(C, axis=0); a = np.arange(n) / n * math.tau; R = []; W = np.zeros((m, len(BONES))); rad = lambda q: ((.050 * (1 - q / 14) ** 1.6 + .005) if s.sm else (.064 * (1 - q / 14) ** .95 + .0085)) * (s.c['w'] * .5 + .5)
        for i in range(m):
            r = rad(t[i]) * (1 + (.03 if s.sm else .13) * math.cos(t[i] * 2 * math.tau)); u = np.cross(nrm(T[i]), [1, 0, 0]); u = u if u[1] > 0 else -u; R.append(C[i] + np.outer(np.cos(a) * r * .86 * (1 + .10 * np.cos(a * 4)), [1, 0, 0]) + np.outer(np.sin(a) * r * (1 + .10 * np.cos(a * 4)), u)); q = np.clip(t[i] - 1.5, -1, 12); j = int(math.floor(q)); f = float(ss(0, 1, q - j)); W[i, IX['hip'] if j < 0 else IX[TAIL[j]]] += 1 - f
            if j < 12: W[i, IX[TAIL[j + 1]]] += f
        s.rings(R, W, 'skin' if s.sm else 'dark')
        if s.sm: return
        for i, b in enumerate(TAIL):
            M = s.J[b]; p = lambda x, y, z: (M @ [x, y, z, 1])[:3]
            for h in (-1, 1):
                r = rad(i + 1.5 - h * .25); z = h * LINK / 4; s.tube([p(0, r * .7, z + .014), p(0, r * 1.35, z + .004), p(0, r * 1.95, z - .022), p(0, r * 2.05, z - .040)], [r * .40, r * .32, r * .2, .002], b, 'bone', n=8, m=8, flat=.55)
                for g in (-1, 1): s.tube([p(g * r * .6, 0, z + .010), p(g * r * 1.15, r * .12, z), p(g * r * 1.4, r * .05, z - .022)], [r * .32, r * .24, .002], b, 'shell', n=6, m=7)
                s.tube([p(0, -r * .7, z + .010), p(0, -r * 1.2, z - .002), p(0, -r * 1.35, z - .024)], [r * .30, r * .2, .002], b, 'shell', n=6, m=7, flat=.6)
        M = s.J['tail12']; p = lambda x, y, z: (M @ [x, y, z, 1])[:3]; L = 1 if s.name != 'runner' else .8
        s.tube([p(0, 0, -.04), p(0, .004, -.10 * L), p(0, .012, -.17 * L), p(0, .030, -.25 * L), p(0, .060, -.32 * L)], [.014, .034, .040, .024, .001], 'tail12', 'bone', n=12, m=22, flat=.20)
    def limb(s, P, names, prof, slot='shell', m=20, n=20, blend=.14):
        if s.sm: slot = 'skin'
        R, W = [], []; D = [nrm(b - a) for a, b in zip(P, P[1:])]; a = np.arange(n) / n * math.tau; K = len(names)
        for k in range(K):
            A = np.array(prof[k], float)
            for q in np.linspace(0, 1, m, endpoint=k == K - 1):
                d = D[k]
                if k and q < blend: d = nrm(D[k - 1] * (.5 - .5 * q / blend) + D[k] * (.5 + .5 * q / blend))
                if k < K - 1 and q > 1 - blend: h = (q - 1 + blend) / blend * .5; d = nrm(D[k] * (1 - h) + D[k + 1] * h)
                z = s.J[names[k]][:3, 2]; z = nrm(z - d * z.dot(d)); x = np.cross(d, z); w_, f, b = (np.interp(q, A[:, 0], A[:, j]) for j in (1, 2, 3)); sn = np.sin(a); g = 1 + .075 * np.cos(a * 6 + k) * math.sin(q * PI) + .045 * math.cos(q * 70) * (abs(q - .5) > .30)
                R.append(P[k] + D[k] * q * np.linalg.norm(P[k + 1] - P[k]) + np.outer(np.cos(a) * w_ * g, x) + np.outer(np.where(sn > 0, sn * f, sn * b) * g, z)); w = np.zeros(len(BONES)); w[IX[names[k]]] = 1
                if k and q < blend: h = .5 + .5 * float(ss(0, blend, q)); w[:] = 0; w[IX[names[k]]] = h; w[IX[names[k - 1]]] = 1 - h
                if k < K - 1 and q > 1 - blend: h = .5 * float(ss(1 - blend, 1, q)); w[:] = 0; w[IX[names[k]]] = 1 - h; w[IX[names[k + 1]]] = h
                W.append(w)
        s.rings(R, np.array(W), slot)
    def cords(s, bone, L, prof, k, slot='bone', num=4, r=.0065):
        """Tendons lying on a limb segment."""
        if s.sm: num, slot, r = 2, 'skin', r * .8
        A = np.array(prof, float); M = s.J[bone]
        for i in range(num):
            a = .6 + i * math.tau / num; P = []
            for q in (.14, .32, .5, .68, .86): w_, f, b = (np.interp(q, A[:, 0], A[:, j]) for j in (1, 2, 3)); v = a + (q - .5) * .7; sn = math.sin(v); o = 1.04 - 2.2 * (q - .5) ** 2 * .3; P.append((M @ [math.cos(v) * w_ * o * k, -q * L, sn * (f if sn > 0 else b) * o * k, 1])[:3])
            s.tube(P, [r * .4, r, r * 1.15, r, r * .4], bone, slot, n=7, m=18, wob=.08, rib=9)
    def digit(s, M, P, r, bone, claw=.045):
        p = [(M @ np.append(np.array(x, float), 1))[:3] for x in P]; s.tube(p, [r, r * .85, r * .95, r * .72, r * .78, r * .62], bone, 'shell', n=9, m=26, wob=.05, rib=6); d = nrm(p[-1] - p[-2]); s.tube([p[-1] - d * .006, p[-1] + d * claw * .5 + nrm(np.cross(d, M[:3, 0])) * 0, p[-1] + d * claw + (M[:3, :3] @ [0, -.2, -1]) * claw * .22], [r * .72, r * .5, .0008], bone, 'dark', n=8, m=9)
    def arm(s, q):
        g, P, _ = s.limbs[q]; la, lb = s.c['arm']; u, f = 'up' + q, 'fore' + q; k = s.c['w']; e = lambda a: [(p, x * k, y * k, z * k) for p, x, y, z in a]
        A = [(0, .036, .040, .038), (.18, .043, .046, .044), (.5, .032, .036, .036), (.82, .027, .030, .030), (1, .030, .034, .034)]; B = [(0, .030, .034, .034), (.16, .037, .036, .042), (.45, .031, .030, .034), (.82, .021, .020, .020), (1, .024, .017, .017)]
        if s.sm: A[0] = (0, .050, .054, .054); A[1] = (.18, .050, .054, .052); s.tube([s.at(6.0, g * .9, .7), P[0] + np.array([g * .004, .004, 0]), P[0] + (P[1] - P[0]) * .22], [.050, .058, .040], np.vstack([s.spw(5.4)[0], s.one((u, 1))]), 'skin', n=16, m=16)
        s.limb(P, [u, f], [e(A), e(B)]); s.cords(u, la, A, k); s.cords(f, lb, B, k, num=5); s.ball(P[0], .054 * k, u, 'shell', (1, 1.05, 1.05)); M = s.J[u]; at = lambda *p: (M @ np.append(np.array(p, float), 1))[:3]
        for i in range(4): z = (.045 - i * .004) * k; s.tube([at(-.036 * k, -.015 - i * .035, .02), at(g * .010, -.005 - i * .035, z + .012), at(.036 * k, -.015 - i * .035, .02)], [.004, .010, .004], u, 'bone', n=7, m=10, side=(0, 1, 0))
        M = s.J[f]; at = lambda *p: (M @ np.append(np.array(p, float), 1))[:3]; s.tube([at(0, -.03, .02), at(0, .015, .048 * k), at(0, .075, .062 * k)], [.017, .012, .002], f, 'bone', n=8, m=10, flat=.6)
        for i in range(5): y = -.10 - i * .05; s.tube([at(0, y + .012, -.02), at(0, y, -.040 * k + i * .002), at(0, y + .022, -.056 * k + i * .004)], [.010, .008, .001], f, 'bone', n=6, m=7, flat=.5)
        s.tube([at(0, -lb + .012, 0), at(0, -lb - .03, .004), at(0, -lb - .062, .004)], [.022, .030, .022], f, 'shell', n=12, m=10, flat=1.25)   # palm, then six fingers in pairs
        y = -lb - .058
        for x, l in ((-.024, .92), (-.009, 1.0), (.009, 1.0), (.024, .92)): l *= .165; s.digit(M, [(x, y + .01, .004), (x * 1.35, y - l * .32, .016), (x * 1.6, y - l * .62, .012), (x * 1.65, y - l * .85, -.004), (x * 1.6, y - l, -.022)], .0088, f)
        for x in (-1, 1): s.digit(M, [(x * .020, y + .035, 0), (x * .044, y + .012, .010), (x * .056, y - .022, .008), (x * .055, y - .052, -.008)], .0085, f, .036)
    def small_arm(s, q):
        g, P = s.limbs['i' + q]; u, f = 'iup' + q, 'ifore' + q; A = [(0, .020, .022, .022), (.5, .017, .018, .018), (1, .015, .017, .017)]; B = [(0, .015, .017, .017), (.3, .018, .017, .018), (1, .011, .010, .010)]; s.limb(P, [u, f], [A, B], m=12, n=14); s.cords(u, .2, A, 1, num=3, r=.004); s.cords(f, .22, B, 1, num=3, r=.004); M = s.J[f]
        for x in (-.010, 0, .010): s.digit(M, [(x * .6, -.215, 0), (x * 1.4, -.25, .008), (x * 1.9, -.285, .002), (x * 1.9, -.31, -.012)], .0055, f, .026)
    def leg(s, q):
        g, _, P = s.limbs[q]; lt, ls, lm = s.c['leg']; t, h, m, f = 'thigh' + q, 'shin' + q, 'meta' + q, 'foot' + q; k = s.c['w']; e = lambda a: [(p, x * k, y * k, z * k) for p, x, y, z in a]
        A = [(0, .054, .062, .066), (.2, .064, .072, .074), (.55, .050, .056, .054), (.85, .036, .042, .038), (1, .038, .046, .038)]; B = [(0, .038, .046, .038), (.2, .042, .036, .060), (.55, .032, .028, .040), (.85, .023, .022, .024), (1, .027, .026, .030)]; C = [(0, .027, .026, .030), (.4, .023, .021, .021), (1, .030, .022, .022)]
        if s.sm: s.tube([s.at(.7, g * 1.5, .5), P[0], P[0] + (P[1] - P[0]) * .25], [.070, .078, .060], np.vstack([s.spw(.4)[0], s.one((t, 1))]), 'skin', n=16, m=16)
        s.limb(P, [t, h, m], [e(A), e(B), e(C)]); s.cords(t, lt, A, k, num=6, r=.009); s.cords(h, ls, B, k, num=5, r=.007); s.ball(P[0], .068 * k, t, 'shell', (.95, 1, 1.05))
        M = s.J[h]; at = lambda *p: (M @ np.append(np.array(p, float), 1))[:3]; s.tube([at(0, .04, .030), at(0, .006, .054 * k), at(0, -.05, .046 * k), at(0, -.11, .034 * k)], [.010, .026, .020, .004], h, 'bone', n=10, m=14, flat=1.1)   # knee cap
        if s.c.get('foot') != 'plantigrade':
            M = s.J[m]; at = lambda *p: (M @ np.append(np.array(p, float), 1))[:3]; s.tube([at(0, -.01, -.02), at(0, .03, -.050 * k), at(0, .10, -.066 * k)], [.020, .014, .002], m, 'bone', n=8, m=12, flat=.6)   # heel spur on game-derived digitigrade castes
        M = s.J[f].copy(); s.ball(M[:3, 3] + [0, .018, 0], .034 * k, f, 'shell', (1.15, .75, 1.2))
        for x, l in ((-1, .9), (-.35, 1.06), (.35, 1.06), (1, .86)): l *= .15; s.tube([(M @ [x * .020, .018, .008, 1])[:3], (M @ [x * .040, .030, l * .45, 1])[:3], (M @ [x * .052, .010, l * .85, 1])[:3], (M @ [x * .055, .002, l * 1.05, 1])[:3]], [.015, .013, .012, .008], f, 'shell', n=9, m=16, wob=.05, rib=5); s.tube([(M @ [x * .054, .006, l, 1])[:3], (M @ [x * .058, .010, l + .022, 1])[:3], (M @ [x * .060, -.008, l + .045, 1])[:3]], [.0085, .006, .0008], f, 'dark', n=7, m=8)
    # --- file
    def build(s):
        V = np.vstack(s.V); W = np.vstack(s.W); me = bpy.data.meshes.new(s.name); me.from_pydata(V.tolist(), [], s.F); me.update()
        for n in s.slots: me.materials.append(material(n))
        me.polygons.foreach_set('material_index', s.M); me.shade_smooth(); o = bpy.data.objects.new('xeno', me); bpy.context.collection.objects.link(o); sharp(o, 60); occlusion(o, .10, 14, strength=.9)
        i4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, i4, 1); w4[w4 < .01] = 0; w4 /= w4.sum(1)[:, None]; G = [o.vertex_groups.new(name=n) for n in BONES]
        for v in range(len(V)):
            for b, x in zip(i4[v], w4[v]):
                if x > 0: G[b].add([v], float(x), 'REPLACE')
        return o
    def save(s, o):
        T = np.array(TO_BLENDER)[:3, :3]; A = bpy.data.armatures.new('rig'); ao = bpy.data.objects.new('rig', A); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
        for n in BONES: m = s.J[n]; e = A.edit_bones.new(n); p = T @ m[:3, 3]; d = T @ m[:3, 1] * .06; e.head = Vector(p); e.tail = Vector(p + d)
        bpy.ops.object.mode_set(mode='OBJECT'); ao['rig'] = json.dumps({'bones': {n: [round(float(x), 5) for x in s.J[n].T.ravel()] for n in BONES}, 'arm': s.c['arm'], 'leg': s.c['leg'], 'foot': s.c.get('foot', 'digitigrade')})
        if s.c.get('variant'): ao['sourceVariant'] = 'Aliens: Dark Descent / Praetorian'; ao['reference'] = 'https://tomycurti.artstation.com/projects/39GyG2'
        o.data.transform(TO_BLENDER); o.parent = ao; o.modifiers.new('rig', 'ARMATURE').object = ao
        for q in bpy.data.objects: q.select_set(q in (o, ao))
        fn = os.path.join(OUT, f'xeno-{s.name}.glb'); bpy.ops.export_scene.gltf(filepath=fn, export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_animations=False, export_extras=True, export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
        V = np.vstack(s.V); print('EXPORT', s.name, sum(len(p.vertices) - 2 for p in o.data.polygons), 'tri', os.path.getsize(fn) // 1024, 'KB', V.min(0).round(2), V.max(0).round(2), s.slots, flush=True)

if __name__ == '__main__':
    for name in [a for a in sys.argv[1:] if a in CASTES] or CASTES:
        reset(); s = Xeno(name); s.save(s.build())

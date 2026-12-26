"""M3 personal armour, M10 helmet, greaves, webbing and field gear, laid on the draped shirt."""
from human_dress import *
def mark(o, bone): o['bone'] = bone; return o
def armour(d):
    """Returns {part: [objects]}; every object carries the bone it is rigid with."""
    H, k, b = d.H, d.k, d.b; fem = d.sex == 'female'; out = {}; nk = b.J['neck'][0]; S = d.S
    # --- Clamshell: a stiff skin over the shirt, all anatomy smoothed away.
    v, n = d.v1, d.n1; t = d.arm_t(v); arm = d.is_arm(v); o, u = patch('shell', v, d.f1, (v[:, 1] > .575 * H) & (v[:, 1] < .885 * H) & (~arm | (t < .45)) & ~((v[:, 1] > .835 * H) & (v[:, 2] > .035 * k)), 'armor'); a = v[u] + n[u] * .026 * k
    y = a[:, 1]
    # Barrel shape: every level becomes a superellipse as deep and wide as the trunk needs.
    core = ~d.is_arm(a) & (y < .80 * H); a0 = a.copy()
    lv = np.linspace(.57 * H, .80 * H, 14); wx, zf, zb = [], [], []
    for l in lv:
        m = core & (abs(y - l) < .014 * H); q = a[m]; wx.append(np.quantile(abs(q[:, 0]), .98)); zf.append(np.quantile(q[:, 2], .985)); zb.append(np.quantile(q[:, 2], .015))
    sm = lambda x: np.convolve(np.pad(x, 2, mode='edge'), [.15, .2, .3, .2, .15], 'valid'); wx, zf, zb = sm(np.array(wx)), sm(np.array(zf)), sm(np.array(zb)); wx = np.maximum(wx, wx.max() * .90)
    X, F, B = (np.interp(y, lv, q) for q in (wx, zf, zb)); m = core & (y < .76 * H); c = (F + B) / 2; th = np.arctan2((a[:, 2] - c) / ((F - B) / 2), a[:, 0] / X); p = 2 / 2.5; ex = X * np.sign(np.cos(th)) * abs(np.cos(th)) ** p; ez = c + (F - B) / 2 * np.sign(np.sin(th)) * abs(np.sin(th)) ** p; w = smooth(.78 * H, .72 * H, y) * core
    a[:, 0] = a[:, 0] * (1 - w) + ex * w; a[:, 2] = a[:, 2] * (1 - w) + ez * w; a = relax(o, a, 26, .5); 
    # Smoothing shrinks: push back out to clear the cloth.
    set_co(o.data, a); a = a + normals(o) * .006 * k; set_co(o.data, a); outside(o, d.body, .020 * k); a = relax(o, co(o.data), 8, .5); set_co(o.data, a)
    ac = S + np.array([.028, -.052, -.004]) * k; r = np.array([.085, .092, .078]) * k           # armhole
    def hole(p): q = np.abs(p * [1, 0, 0]) + p * [0, 1, 1]; e = (q - ac) / r; e[:, 0] = np.minimum(e[:, 0], 0) * .9; return 1 - np.sqrt((e ** 2).sum(1))
    cut_field(o, hole); cut_field(o, lambda p: np.abs(p[:, 0]) - (S[0] + .012 * k))
    nc = nk + np.array([0, .0, .012]) * k; cut_field(o, lambda p: np.where(p[:, 1] > .78 * H, 1 - np.sqrt((p[:, 0] / (.092 * k)) ** 2 + ((p[:, 2] - nc[2] - np.where(p[:, 2] > nc[2], .012, -.0) * k) / (np.where(p[:, 2] > nc[2], .088, .078) * k)) ** 2 + (np.minimum(0, p[:, 1] - nc[1] + .016 * k) / (.05 * k)) ** 2), -1))
    bisect(o, (0, .592 * H, 0), (0, -1, 0)); set_co(o.data, relax(o, co(o.data), 2, .35)); shell = solid(o, .007 * k); sharp(shell, 50); trim = []
    q = d.b  # rubber trim on every edge
    tmp = shell.copy(); tmp.data = shell.data.copy(); bpy.context.collection.objects.link(tmp); bpy.data.objects.remove(tmp)
    d.shell = Skin(shell); skin = Skin(shell); P = [shell]; Wb = []; Dk = []
    f = lambda x, yy, z=.5: (x * k, yy * H, z); fw, bk = (0, 0, -1), (0, 0, 1)
    pl = lambda q, dr=fw, lift=0., th=.0045, slot='armor', nu=8, nv=8, ch=.005: panel(skin, q, dr, lift, th * k, slot, nu, nv, .0012, ch * k)
    # Front plate relief: three belly panels, two strap slots, long shoulder panels.
    P += [pl([f(-.045, .655), f(.045, .655), f(.036, .612), f(-.036, .612)])]
    for s in (-1, 1): P += [pl([f(s * .058, .655), f(s * .118, .664), f(s * .122, .628), f(s * .052, .608)]), pl([f(s * .040, .722), f(s * .070, .722), f(s * .070, .700), f(s * .040, .700)], th=.005)]
    P += [pl([f(-.15, .688), f(.15, .688), f(.15, .682), f(-.15, .682)], th=.0025, nu=26, nv=1, ch=.001)]
    # Back: raised spine field and kidney panel.
    P += [pl([f(-.075, .80), f(.075, .80), f(.062, .64), f(-.062, .64)], bk, th=.005, nv=14), pl([f(-.13, .635), f(.13, .635), f(.12, .602), f(-.12, .602)], bk, th=.004, nu=16)]
    # Side hinge gap and two clips per side.
    for s in (-1, 1):
        zc = float((zf.mean() + zb.mean()) / 2); P += [panel(skin, [(s * .5, .70 * H, zc + .008), (s * .5, .70 * H, zc - .008), (s * .5, .595 * H, zc - .008), (s * .5, .595 * H, zc + .008)], (-s, 0, 0), .0, .0015, 'dark', 2, 10, 0, .001)]
        for yy in (.62, .665):
            for i, q in enumerate(buckle(.05 * k, .024 * k)): Dk.append(on(skin, (s * .5, yy * H, zc), (-s, 0, 0), q, .001, 90 * 0))
    # Shoulder straps of the shell carry a raised plate, then the webbing that holds the bells.
    for s in (-1, 1):
        x0, x1 = (S[0] - .078 * k), (S[0] - .012 * k); top = (0, -1, 0)
        P += [panel(skin, [(s * x0, 2, S[2] + .052 * k), (s * x1, 2, S[2] + .052 * k), (s * x1, 2, S[2] - .02 * k), (s * x0, 2, S[2] - .02 * k)], top, .0, .005 * k, 'armor', 6, 8, .0012, .005)]
        # Suspender: over the shoulder, down the chest, buckle, to the belt.
        px = (S[0] - .062 * k)
        Wb.append(strap(skin, [(s * px * .98, .70 * H, -.5), (s * px, .80 * H, -.35), (s * px, 1.9, S[2]), (s * px * .98, .80 * H, .35), (s * px * .92, .70 * H, .5), (s * px * .86, .60 * H, .5)], [(0, 0, 1), (0, -.3, 1), (0, -1, 0), (0, -.3, -1), (0, 0, -1), (0, 0, -1)], .038 * k, 'web', .006 * k, .004, 9))
        for yy in (.765, .715): Dk += [on(skin, (s * px * .95, yy * H, .5), fw, q, .010 * k) for q in buckle(.044 * k, .026 * k)]
    # --- Field gear, wearer's right (-x): four 30 mm grenades; left: torch and radio.
    for i in range(4):
        q = [cyl('gr', .0145 * k, .052 * k, 'steel', (0, 0, .016), axis='x', n=18, bev=.002), cyl('gr', .0152 * k, .012 * k, 'dark', (.012 * k, 0, .016), axis='x', n=18), box('gl', (.022 * k, .035 * k, .004), 'web', (0, 0, .032), bev=.001)]; Dk += [on(skin, (-.082 * k, (.668 - i * .0205) * H, .5), fw, z, .006 * k) for z in q]
    Dk += [on(skin, (.112 * k, .70 * H, .5), fw, q, .008 * k) for q in [cyl('to', .013 * k, .09 * k, 'dark', (0, 0, .014), n=18, bev=.002), cyl('th', .018 * k, .022 * k, 'dark', (0, .05 * k, .014), n=18, bev=.003), cyl('tl', .014 * k, .002, 'glass', (0, .0615 * k, .014), n=18)]]
    Dk += [on(skin, (.098 * k, .632 * H, .5), fw, q, .006 * k) for q in pouch(.052 * k, .085 * k, .026 * k)]
    # --- Battery pack and the TNR lamp on its jointed arm, over the LEFT shoulder blade.
    pk = [box('pack', (.105 * k, .17 * k, .048 * k), 'armor', (0, 0, .026 * k), bev=.012, seg=3), box('pk2', (.08 * k, .05 * k, .012 * k), 'dark', (0, .035 * k, .054 * k), bev=.003), box('pk3', (.08 * k, .05 * k, .008 * k), 'armor', (0, -.035 * k, .052 * k), bev=.003)] + [box('fin', (.07 * k, .004, .01), 'dark', (0, (-.055 + i * .011) * k, .058 * k), bev=.001) for i in range(4)]
    px, py = .092 * k, .745 * H; Lp = [on(skin, (px, py, -.5), bk, q) for q in pk]; h, _ = skin.hit((px, py, -.5), bk); base = h + [.012 * k, .075 * k, -.03 * k]; el = base + [.018 * k, .07 * k, -.018 * k]; hd = el + [.004 * k, .082 * k, .022 * k]
    def link(p, q, w, dd, slot='dark'):
        c = (p + q) / 2; l = np.linalg.norm(q - p); o = box('ln', (w, l + .012, dd), slot, bev=.003); m = np.eye(4); yv = unit(q - p); xv = unit(np.cross(yv, [0, 0, 1])); m[:3, :3] = np.column_stack([xv, yv, np.cross(xv, yv)]); m[:3, 3] = c; o.matrix_world = Matrix(m); return o
    Lp += [link(base - [0, .04 * k, 0], base, .03 * k, .02 * k), link(base, el, .022 * k, .026 * k), link(el, hd, .024 * k, .03 * k), cyl('kn', .015 * k, .042 * k, 'dark', tuple(base), axis='x', n=20, bev=.002), cyl('kn', .014 * k, .044 * k, 'dark', tuple(el), axis='x', n=20, bev=.002), cyl('wk', .007 * k, .02 * k, 'steel', tuple(el + [.03 * k, 0, 0]), axis='x', n=14, bev=.001)]
    c = hd + [0, .018 * k, .012 * k]; Lp += [box('lh', (.056 * k, .054 * k, .075 * k), 'dark', tuple(c), bev=.006, seg=3), box('lf', (.064 * k, .062 * k, .012 * k), 'dark', tuple(c + [0, 0, .04 * k]), bev=.004), cyl('ll', .022 * k, .006, 'lamp', tuple(c + [0, 0, .0455 * k]), axis='z', n=24), box('lb', (.04 * k, .008, .05 * k), 'dark', tuple(c + [0, .031 * k, 0]), bev=.002)] + [box('lv', (.05 * k, .003, .012 * k), 'steel', tuple(c + [0, (-.012 + i * .012) * k, -.038 * k]), bev=0) for i in range(3)]
    Lp += [tube('wire', [tuple(base + [.03 * k, -.05 * k, .01]), tuple(base + [.05 * k, .02 * k, -.01]), tuple(el + [.03 * k, .03 * k, -.01]), tuple(c + [.015 * k, 0, -.045 * k])], .0035, 'dark', 8)]
    out['m3'] = [mark(o, 'chest') for o in P + Wb + Dk]; out['lamp'] = [mark(o, 'chest') for o in Lp]; d.lampAt = c + [0, 0, .05 * k]
    # Rubber edge.
    ed = patch('e', co(shell.data), [tuple(p.vertices) for p in shell.data.polygons], np.ones(len(shell.data.vertices), bool), 'dark')[0]; bpy.data.objects.remove(ed)
    # --- Shoulder bells: a deep cap with a rolled edge and a shield-shaped plate outside.
    bells = []
    axis = unit(d.E - S); ob = unit(np.array([1, .12, 0]) - axis * np.dot([1, .12, 0], axis)); c0 = S + ob * .004 * k + axis * .012 * k; f3 = np.cross(axis, ob); R = np.column_stack([ob, -axis, f3])   # ob outward, -axis up, f3 back/front
    nu, nv = 30, 18; V = []
    for j in range(nv + 1):
        for i in range(nu + 1):
            u = (i / nu - .5) * math.radians(196); w = j / nv; up = .098 - w * .198; low = 1 - .10 * max(0, w - .6) / .4; 
            rad = .096 * math.sqrt(max(0, 1 - (max(0, up + .012) / .112) ** 2.0)) * low + .004; V.append(c0 + R @ (np.array([math.cos(u) * rad * 1.02, up - .012 * (abs(u) / 1.87) ** 3 * -1, math.sin(u) * rad * 1.14]) * k))
    w = nu + 1; bell = mesh('bell', V, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)], 'armor', True)
    if np.mean([(np.array(p.center) - c0) @ np.array(p.normal) for p in bell.data.polygons]) < 0: bell.data.flip_normals()
    edge = rim(bell, .0042 * k, 'dark', every=2); bs = Skin(bell); bell = solid(bell, .005 * k, -1); D3 = -(R @ np.array([1., 0, 0])); far = R @ np.array([.4, 0, 0])
    q = lambda x, y: c0 + far + R @ (np.array([0, y, x]) * k)
    sh = [panel(bs, [q(-.052, .052), q(.052, .052), q(.056, -.03), q(-.056, -.03)], D3, .001, .006 * k, 'armor', 10, 9, .0014, .006), panel(bs, [q(-.056, -.030), q(.056, -.030), q(.022, -.086), q(-.022, -.086)], D3, .001, .006 * k, 'armor', 10, 6, .0014, .006), panel(bs, [q(-.012, .072), q(.012, .072), q(.012, .045), q(-.012, .045)], D3, .006, .004 * k, 'web', 3, 4, .001, .001)]
    L = [bell] + edge + sh
    for o in L: bells.append(mark(mirror(o), 'bellR')); mark(o, 'bellL')
    out['bells'] = bells + L
    # --- Greaves: flat-fronted shin guard flaring over the boot, two buckled straps behind.
    K, A = b.J['shinL'][0], b.ankle; Rk = b.J['shinL'][1]; Ln = np.linalg.norm(K - A); gr = []; rings = []
    for yy, hw, dp, flat in [(-.005, .046, .052, .026), (-.03, .058, .066, .030), (-.10, .062, .068, .031), (-.2, .058, .062, .029), (-.29, .053, .06, .028), (-.345, .056, .066, .029), (-.375, .063, .078, .031)]:
        yy = yy / .43 * Ln; cz = .0; half = [(flat, dp), (flat + .012, dp - .004), (hw * .92, dp * .52), (hw, dp * .1), (hw * .98, -dp * .42)]; prof = [(-x, z) for x, z in half[::-1]] + [(-flat * .5, dp + .001), (0, dp + .0015), (flat * .5, dp + .001)] + half; rings.append([tuple(K + Rk @ (np.array([x * k, yy, z * k - .004]))) for x, z in prof])
    g = loft('gr', rings, 'armor', closed=False, cap=False)
    if np.mean([(np.array(p.center) - (K + A) / 2)[2] * p.normal[2] for p in g.data.polygons]) < 0: g.data.flip_normals()
    m = g.modifiers.new('s', 'SUBSURF'); m.levels = 1; m.subdivision_type = 'SIMPLE'; apply(g); gs = Skin(g); ge = rim(g, .003 * k, 'dark', every=1); g = solid(g, .005 * k); sharp(g, 24); bevel(g, .003 * k, 2, 24); apply(g); at = lambda x, yy, z=.4: K + Rk @ np.array([x * k, -yy / .43 * Ln, z]); zd = -(Rk @ np.array([0, 0, 1.])); gr = [g] + ge
    gr += [panel(gs, [at(-.024, .07), at(.024, .07), at(.022, .19), at(-.022, .19)], zd, .003 * k, .004 * k, 'armor', 4, 8, .001, .004), panel(gs, [at(-.022, .22), at(.022, .22), at(.024, .31), at(-.024, .31)], zd, .003 * k, .004 * k, 'armor', 4, 8, .001, .004)]
    for yy in (.11, .27):
        r = [(.064, .02), (.064, -.02), (.055, -.052), (.03, -.07), (0, -.075), (-.03, -.07), (-.055, -.052), (-.064, -.02), (-.064, .02)]; pts = [K + Rk @ np.array([x * k * (1 if yy < .2 else .92), -yy / .43 * Ln, z * k * (1 if yy < .2 else .92)]) for x, z in r]; ring = []
        for p in pts: q = unit((p - K) - (Rk[:, 1] * ((p - K) @ Rk[:, 1]))); up = Rk[:, 1]; ring.append([tuple(p + up * .012), tuple(p + up * .012 + q * .003), tuple(p - up * .012 + q * .003), tuple(p - up * .012)])
        gr.append(loft('gs', ring, 'web')); bkx = buckle(.03 * k, .028 * k); m4 = np.eye(4); xo = unit(np.array([.98, 0, .1])); zz = Rk @ xo; m4[:3, :3] = np.column_stack([np.cross(Rk[:, 1], zz), Rk[:, 1], zz]); m4[:3, 3] = pts[1] * .5 + pts[0] * .5 + zz * .002
        for q in bkx: q.matrix_world = Matrix(m4) @ q.matrix_world; gr.append(q)
    out['greaves'] = [mark(mirror(o), 'shinR') for o in gr] + [mark(o, 'shinL') for o in gr]
    return out
def belt(d):
    """Pistol belt over the waistband, with buckle, canteen, pouches and holster-side loop."""
    H, k = d.H, d.k; tr = d.parts['trousers']; sh = d.parts['shirt']; s = Skin(tr); R = []; n = 40
    y0 = .566 * H; P = []
    for i in range(n):
        a = i / n * math.tau; dr = (-math.cos(a), 0, -math.sin(a)); h, _ = s.hit((math.cos(a) * .0, y0, math.sin(a) * .0 - .0), dr, .5); P.append(h)
    P = fair(np.array(P), 3); rings = []
    for i in list(range(n)) + [0]:
        q = P[i]; o = unit(q * [1, 0, 1]); rings.append([tuple(q + [0, .026 * k, 0] + o * .003), tuple(q + [0, .026 * k, 0] + o * .008), tuple(q - [0, .026 * k, 0] + o * .008), tuple(q - [0, .026 * k, 0] + o * .003)])
    b = loft('belt', rings, 'web', cap=False); sk = Skin(b, tr); O = [b]
    O += [on(sk, (0, y0, .5), (0, 0, -1), q) for q in [box('bk', (.062 * k, .056 * k, .008), 'gun', (0, 0, .004), bev=.004), box('bk', (.026 * k, .04 * k, .006), 'steel', (0, 0, .009), bev=.002)]]
    gear = []
    gear += [on(sk, (-.5 * .72, y0 - .035 * k, .5 * .72), (.72, 0, -.72), q, .002) for q in pouch(.10 * k, .085 * k, .045 * k)] + [on(sk, (.5 * .8, y0 - .03 * k, .5 * .6), (-.8, 0, -.6), q, .002) for q in pouch(.06 * k, .075 * k, .032 * k)]
    can = [lathe('can', [(.001, -.07), (.03, -.068), (.038, -.06), (.039, .02), (.03, .045), (.014, .055), (.013, .068), (.001, .07)], 'web', (0, -.02, .036), scale=(1.25 * k, k, .72 * k)), cyl('cap', .013 * k, .016 * k, 'dark', (0, .053 * k, .036), n=16, bev=.002)]; gear += [on(sk, (.2, y0 - .03 * k, -.5), (-.35, 0, 1), q) for q in can]; gear += [on(sk, (-.22, y0 - .03 * k, -.5), (.35, 0, 1), q, .002) for q in pouch(.13 * k, .09 * k, .055 * k)]
    # Lift belt gear with the hips.
    return {'belt': [mark(o, 'pelvis') for o in O], 'gear': [mark(o, 'pelvis') for o in gear]}
def helmet(d):
    """M10 pattern: deep shell, brow lip, rolled bead, TV camera at the right temple, ear cups, boom mike, chin strap, neck cloth."""
    b = d.b; k = d.k * 1.0; c = b.headC + np.array([0, .012, .0]) * k; v = d.v1; hd = v[(v[:, 1] > b.eye[1] + .03) & (abs(v[:, 0]) < .12)]; out = []; rx = np.ptp(hd[:, 0]) / 2 + .030 * k; zc = (hd[:, 2].max() + hd[:, 2].min()) / 2; rz = np.ptp(hd[:, 2]) / 2 + .034 * k; top = d.H + .034 * k; c = np.array([0, b.eye[1] + .02 * k, zc]); ry = top - c[1]
    n, m = 56, 26; low = lambda a: np.interp(abs(a), [0, .35, .7, 1.05, 1.5, 2.1, 2.7, math.pi], np.array([.030, .027, .012, -.022, -.046, -.058, -.064, -.066])) * k; V = [(0, top, zc - .004)]
    for j in range(1, m + 1):
        for i in range(n):
            a = i / n * math.tau; a = a if a <= math.pi else a - math.tau; e = low(a); t = j / m; q = 1 - (1 - t) ** 1.0; ph = q * math.pi / 2; yy = top - (top - (c[1] + e)) * (1 - math.cos(ph)) ** .93; hgt = np.clip((yy - c[1]) / ry, 0, 1); r = (1 - hgt ** 2.35) ** (1 / 2.35) if hgt > 0 else 1
            fl = max(0, t - .86) / .14; lip = fl ** 1.6 * (.020 * math.exp(-(a / .75) ** 2) + .008) * k; tuck = 1 - .05 * smooth(0, .07 * k, c[1] - yy); X = math.sin(a) * (rx * r * tuck + lip * .8); Z = math.cos(a) * (rz * r * tuck + lip); V.append((X, yy - fl ** 2 * .004 * k * math.exp(-(a / .8) ** 2), zc + Z))
    F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (j - 1) * n + i, 1 + (j - 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n, 1 + j * n + i) for j in range(1, m) for i in range(n)]
    sh = mesh('m10', V, F, 'armor', True); bead = rim(sh, .0036 * k, 'steelw', every=1); hs = Skin(sh); liner = sh.copy(); liner.data = sh.data.copy(); bpy.context.collection.objects.link(liner); a = co(liner.data); set_co(liner.data, a - normals(liner) * .006 * k); liner.data.flip_normals(); liner.data.materials.clear(); liner.data.materials.append(material('dark')); out += [sh, liner] + bead
    e = c[1]; pl = lambda q, dr, lift=0., th=.003, slot='armor', nu=7, nv=7: panel(hs, q, dr, lift, th * k, slot, nu, nv, .001, .004)
    # Raised side fields and the cloth band.
    for s in (-1, 1): out.append(pl([(s * .5, e + .10 * k, zc + .055 * k), (s * .5, e + .10 * k, zc - .05 * k), (s * .5, e + .022 * k, zc - .062 * k), (s * .5, e + .022 * k, zc + .05 * k)], (-s, 0, 0)))
    ring = [];
    for i in range(41):
        a = i / 40 * math.tau; h, nn = hs.hit((0, e + (.036 - .018 * math.cos(a) * -1) * k, zc), (-math.sin(a), 0, -math.cos(a)), .5); ring.append((h, nn))
    out.append(loft('band', [[tuple(h + [0, .010 * k, 0] + nn * .001), tuple(h + [0, .009 * k, 0] + nn * .0032), tuple(h - [0, .009 * k, 0] + nn * .0032), tuple(h - [0, .010 * k, 0] + nn * .001)] for h, nn in ring], 'web', cap=False))
    # Camera at the wearer's right temple.
    h, nn = hs.hit((-.5, e + .030 * k, zc + .062 * k), (1, 0, -.35)); cc = h + np.array([-.016, 0, .006]) * k; yaw = .0
    out += [box('tvcam', (.032 * k, .038 * k, .062 * k), 'dark', tuple(cc), bev=.004, seg=2), box('cam2', (.036 * k, .02 * k, .03 * k), 'dark', tuple(cc + np.array([0, .004, -.012]) * k), bev=.003), cyl('lens', .0165 * k, .02 * k, 'dark', tuple(cc + np.array([0, 0, .038]) * k), axis='z', n=24, bev=.002), cyl('lensr', .0135 * k, .004 * k, 'steel', tuple(cc + np.array([0, 0, .048]) * k), axis='z', n=24), cyl('glass', .0105 * k, .003 * k, 'glass', tuple(cc + np.array([0, 0, .0498]) * k), axis='z', n=24), tube('cw', [tuple(cc + np.array([0, 0, -.03]) * k), tuple(cc + np.array([.004, -.006, -.05]) * k), tuple(cc + np.array([.010, -.022, -.062]) * k)], .0025 * k, 'dark', 8)]
    # Ear cups with three slots, boom mike on the left, chin strap, neck cloth.
    for s in (-1, 1):
        ex = np.quantile(abs(v[(abs(v[:, 1] - b.eye[1] + .01) < .02)][:, 0]), .99); p = np.array([s * (ex + .012 * k), b.eye[1] - .024 * k, zc - .004 * k]); cup = lathe('cup', [(.001, 0), (.026, .0), (.031, .004), (.031, .014), (.027, .02), (.018, .023), (.001, .0235)], 'armor', tuple(p), axis='x', scale=(s * k, 1.28 * k, 1.02 * k)); cup.data.update(); out.append(cup)
        if s < 0: cup.data.flip_normals()
        out += [box('slot', (.004 * k, .003 * k, .024 * k), 'dark', tuple(p + np.array([s * .0225, (i - 1) * .009, 0]) * k), bev=0) for i in range(3)]; out.append(box('hanger', (.007 * k, .055 * k, .02 * k), 'dark', tuple(p + np.array([s * .004, .043, 0]) * k), bev=.002))
    cen = np.array([0, b.eye[1] - .045 * k, 0]); R = []; ths = np.linspace(-1.75, 1.75, 45)
    P, N = [], []
    for th in ths:
        w = math.cos(th / 1.75 * math.pi / 2); z0 = zc + (.018 + .062 * w) * k; o0 = np.array([0, cen[1], z0]); dr = np.array([math.sin(th), -math.cos(th), 0]); m = (abs(v[:, 2] - z0) < .009 * k) & (v[:, 1] > b.eye[1] - .135 * k) & (v[:, 1] < b.eye[1] + .02 * k); P.append(o0 + dr * ((v[m] - o0) @ dr).max()); N.append(dr)
    P = np.array(P); N = np.array(N)
    for _ in range(4): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
    for i in range(45):
        t = unit(P[min(44, i + 1)] - P[max(0, i - 1)]); s2 = np.cross(t, N[i]) * .0065 * k; q = P[i] + N[i] * .0015; R.append([tuple(q - s2), tuple(q - s2 + N[i] * .002), tuple(q + s2 + N[i] * .002), tuple(q + s2)])
    out.append(loft('chin', R, 'web', smooth=False))
    mp = np.array([.0, 0, 0]); mo = np.array([.024 * k, b.eye[1] - .068 * k, zc + .150 * k]); e1 = np.array([ex + .03 * k, b.eye[1] - .03 * k, zc + .01 * k]); out += [tube('boom', [tuple(e1), tuple(e1 + np.array([.012, -.004, .05]) * k), tuple(mo + np.array([.05, .004, -.01]) * k), tuple(mo + np.array([.016, 0, 0]) * k)], .0014 * k, 'gun', 8), cyl('mic', .006 * k, .034 * k, 'rubber', tuple(mo + np.array([.004, 0, 0]) * k), (0, .5, 0), axis='x', n=14, bev=.002)]
    fl = []; 
    for j in range(9):
        r = []
        for i in range(15): a = math.pi + (i / 14 - .5) * 2.1; w = j / 8; r.append((math.sin(a) * (rx - .008 * k + .006 * math.sin(i * 2.1) * w * k), e - (.050 + .085 * w) * k, zc + math.cos(a) * (rz - .006 * k - (.014 - .03 * w * w) * k * w)))
        fl.append(r)
    cl = loft('cloth', fl, 'camo', closed=False, cap=False); cl = solid(cl, .002); out.append(cl)
    return {'m10': [mark(o, 'head') for o in out]}

def tuck(d, o, surf, gap, where):
    """Copy of a garment pulled inside a harder layer, so nothing pokes through."""
    q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); a = co(q.data); W = where(a)
    for i in np.where(W > 0)[0]:
        c = np.array([0, a[i][1], .0 + .01]); dr = a[i] - c; l = np.linalg.norm(dr); h = surf.t.ray_cast(Vector(c), Vector(dr / l), .5)
        if h[0] and h[3] - gap < l: a[i] = a[i] * (1 - W[i]) + (c + dr / l * max(.05, h[3] - gap)) * W[i]
    set_co(q.data, a); return q

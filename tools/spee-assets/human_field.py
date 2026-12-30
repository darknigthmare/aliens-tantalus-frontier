"""Interchangeable field kit: headgear, optics, packs, chest and leg gear, badge areas. Laid on the M3 armour of each body.
Seen on film stills and plates of the Colonial Marines Technical Manual; the list and what stays an interpretation: docs/spee V199."""
from human_armor import *

def decal(skin, p, d, w, h, slot, lift=.0012, roll=0., n=8, up=(0, 1, 0)):
    """A thin sheet that follows the surface, with texture coordinates: u to the viewer's right, v up."""
    d = unit(d); z = -np.array(d); x = unit(np.cross(up, z)); y = np.cross(z, x); c, s = math.cos(math.radians(roll)), math.sin(math.radians(roll)); x, y = x * c + y * s, y * c - x * s; V, U = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n, j / n; q, nn = skin.hit(np.array(p) + x * (u - .5) * w + y * (v - .5) * h, d, .35); V.append(q + nn * lift); U.append((u, v))
    V = np.array(V); g = V.reshape(n + 1, n + 1, 3); g[1:-1, 1:-1] = (g[1:-1, 1:-1] * 2 + g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]) / 6; V = g.reshape(-1, 3) + z * lift
    m = n + 1; F = [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(n) for i in range(n)]; me = bpy.data.meshes.new('dc'); me.from_pydata(V.tolist(), [], F); o = bpy.data.objects.new('dc', me); bpy.context.collection.objects.link(o); me.materials.append(material(slot)); me.shade_smooth()
    if np.mean([np.dot(q.normal, z) for q in me.polygons]) < 0: me.flip_normals()
    l = me.uv_layers.new(name='UVMap')
    for q in me.loops: l.data[q.index].uv = U[q.vertex_index]
    return o

def field(d, P):
    b, k, H, S = d.b, d.k, d.H, d.S; out = {}; fw, bk = (0, 0, -1), (0, 0, 1); shell = Skin(*P['m3']); m3 = d.shell; head = Skin(d.body); ey = b.eye[1]; v = d.v1; zs = v[(v[:, 1] > ey + .03) & (abs(v[:, 0]) < .12)]; zc = (zs[:, 2].max() + zs[:, 2].min()) / 2; top = d.H
    K = lambda *a: np.array(a, float) * k; put = lambda name, objs, bone: out.__setitem__(name, [mark(o, bone) for o in objs])
    # --- Head ---------------------------------------------------------------------------------------------------------------
    def crown(y, off, n=48, drop=lambda a: 0.):
        """Ring of points around the skull at height y (above the eye line), pushed out by off."""
        r = []
        for i in range(n): a = i / n * math.tau; h, nn = head.hit((0, ey + (y + drop(a)) * k, zc), (-math.sin(a), 0, -math.cos(a)), .5); q = unit(h * [1, 0, 1] - [0, 0, zc]); r.append(h + q * off * k)
        return fair(np.array(r), 3)
    ear = np.quantile(abs(v[(abs(v[:, 1] - ey + .01) < .02)][:, 0]), .99); side = lambda y, z: head.hit((.5, ey + y * k, zc + z * k), (-1, 0, 0), .8)[0]; mouth = np.array([0, ey - .070 * k, b.eye[2] if len(b.eye) > 2 else zc + .09 * k]); lips = head.hit((.012 * k, ey - .068 * k, 1), fw)[0]
    # Smartgunner: rectangular housing clamped on the headband over the left ear, earpiece, boom microphone, eyepiece tied to the gun.
    t = side(.012, .035); base = np.array([ear + .012 * k, ey + .014 * k, zc + .02 * k]); q = lambda x, y, z: tuple(base + K(x, y, z))
    A = [box('h', K(.016, .022, .052), 'gun', q(0, 0, .022), bev=.002), box('h', K(.013, .015, .05), 'gun', q(.001, .002, -.026), bev=.002), box('h', K(.02, .012, .022), 'gun', q(.003, .004, .018), bev=.002), box('h', K(.005, .034, .034), 'gun', q(.001, -.004, -.062), bev=.002), box('h', K(.007, .056, .009), 'gun', q(-.001, .032, -.012), bev=.0015), box('h', K(.007, .05, .009), 'gun', q(-.001, .03, -.034), bev=.0015), box('h', K(.011, .012, .036), 'dark', q(.0, .046, -.023), bev=.002)]
    A += [box('s', K(.002, .010, .003), 'dark', q(.0095, 0, .004 + i * .008), bev=0) for i in range(5)] + [cyl('sc', .0025 * k, .003 * k, 'steel', q(.009, .006, z), axis='x', n=10) for z in (-.045, -.012, .042)]
    A += [cyl('ep', .0165 * k, .010 * k, 'dark', q(.004, -.042, -.022), axis='x', n=28, bev=.002), cyl('ep', .011 * k, .012 * k, 'gun', q(.005, -.042, -.022), axis='x', n=24, bev=.001), tube('er', [q(.002, -.008, -.012), q(.006, -.024, -.016), q(.007, -.036, -.021)], .003 * k, 'gun', 8), tube('wr', [q(.002, -.008, -.002), q(.004, -.05, -.004), q(-.004, -.1, -.03), q(-.012, -.15, -.045)], .0026 * k, 'dark', 8)]
    tip = lips + K(.018, -.004, .018); A += [cyl('bj', .005 * k, .018 * k, 'gun', q(.002, -.018, .036), (.25, 0, 0), n=14, bev=.001), tube('bm', [q(.002, -.022, .036), q(.004, -.045, .038), q(-.004, -.07, .058), tuple(tip + K(.012, 0, -.004)), tuple(tip)], .0019 * k, 'gun', 8), lathe('mt', [(.0003, 0), (.004, .003), (.0052, .012), (.004, .022), (.0004, .026)], 'rubber', tuple(tip + K(.004, 0, 0)), (0, 0, 1.45), n=16, scale=(k, k, k * .8))]
    put('headset', A, 'head'); eL = np.array([b.ball[0], ey, b.ball[2]]); g = eL + K(.004, .002, .044)
    E = [box('ey', K(.034, .030, .016), 'gun', tuple(g), bev=.003), box('ey', K(.027, .023, .004), 'glass', tuple(g - K(0, 0, .009)), bev=.001), box('ey', K(.020, .016, .010), 'dark', tuple(g + K(0, .002, .012)), bev=.002), tube('ea', [q(.004, .004, .046), tuple(g + K(.05, .010, -.022)), tuple(g + K(.034, .008, .0)), tuple(g + K(.016, .004, .002))], .0042 * k, 'gun', 8)]
    put('eyepiece', E, 'head')
    # Flip-down infrared sight of the M10, right eye.
    eR = eL * [-1, 1, 1]; g = eR + K(-.004, .006, .040); R = [box('ir', K(.036, .017, .020), 'dark', tuple(g), bev=.003), box('ir', K(.030, .011, .003), 'glass', tuple(g - K(0, 0, .0108)), bev=.001), box('ir', K(.018, .022, .012), 'dark', tuple(g + K(-.008, .016, .004)), bev=.002), tube('ia', [tuple(g + K(-.016, .018, .002)), tuple(g + K(-.036, .024, -.012)), (-(ear + .02 * k), ey + .030 * k, zc + .045 * k)], .004 * k, 'dark', 8)] + [box('is', K(.002, .013, .013), 'gun', tuple(g + K(-.012 + i * .006, 0, .0105)), bev=0) for i in range(4)]
    put('irsight', R, 'head')
    # Red printed bandana: folded band, knot and two tails.
    lean = lambda a: .008 * math.cos(a) - .006; n = 64; R0 = [crown(y, o, n, lean) for y, o in ((.040, .005), (.042, .0085), (.055, .0095), (.068, .0095), (.080, .0085), (.082, .005))]; rows = [[tuple(r[i % n]) for i in range(n + 1)] for r in R0]; V = [p for r in rows for p in r]; m = n + 1
    me = mesh('bandana', V, [(j * m + i, j * m + i + 1, (j + 1) * m + i + 1, (j + 1) * m + i) for j in range(5) for i in range(n)], 'bandana', True); l = me.data.uv_layers.new(name='UVMap')
    for q0 in me.data.loops: i = q0.vertex_index; l.data[q0.index].uv = (i % m / n * 8, (i // m) / 5)
    if np.mean([np.dot(np.array(f.center) - [0, ey, zc], f.normal) for f in me.data.polygons]) < 0: me.data.flip_normals()
    kn = np.array(rows[2][n // 2]) + K(0, 0, -.004); B = [me]
    def uvs(o, f=60):
        l = o.data.uv_layers.new(name='UVMap'); a = co(o.data)
        for q0 in o.data.loops: p = a[q0.vertex_index]; l.data[q0.index].uv = ((p[0] + p[2]) * 14, p[1] * 26)
        return o
    B.append(uvs(apply(lathe('kn', [(.001, -.013), (.012, -.010), (.016, 0), (.012, .010), (.001, .013)], 'bandana', tuple(kn), (0, 0, math.pi / 2), n=18, scale=(k, k, k * .8)))))
    for s, ln in ((-1, .13), (1, .105)): B.append(uvs(apply(solid(loft('tl', [[tuple(kn + K(s * (.006 + .03 * w) + dx * (.010 + .012 * w), -ln * w, -.006 - .012 * math.sin(w * 2.6) + .004 * math.sin(dx * 3 + w * 6))) for dx in (-1, -.4, .3, 1)] for w in np.linspace(0, 1, 9)], 'bandana', closed=False, cap=False), .0016))))
    put('bandana', B, 'head')
    # Soft field cap with a stiff bill.
    n = 56; prof = [(.030, .0055), (.031, .009), (.060, .010), (.062, .009), (.085, .010), (.112, .008)]; R0 = [crown(y, o, n) for y, o in prof]; T = R0[-1]; cen = np.array([0, top + .012 * k, zc - .004 * k]); R0 += [T * (1 - w) + (cen + (T - T.mean(0)) * [1, 0, 1] * (1 - w) * .9) * w + [0, .004 * math.sin(w * 3) * k, 0] for w in (.35, .7, .97)]; c0 = loft('cap', [[tuple(p) for p in r] for r in R0], 'capcloth', cap=True); C = [c0]
    bill = []
    for w in np.linspace(0, 1, 9): bill.append([tuple(np.array([math.sin(a) * (.084 + .004 * w) * k, ey + (.034 - .020 * w ** 1.4 - .016 * abs(math.sin(a)) ** 2) * k, zc + (math.cos(a) * .098 + .068 * w * math.cos(a) ** .55 + .008) * k])) for a in np.linspace(-1.02, 1.02, 25)])
    C += [solid(loft('bill', bill, 'capcloth', closed=False, cap=False), .0032 * k), cyl('but', .006 * k, .004 * k, 'capcloth', tuple(cen + K(0, .003, 0)), n=14, bev=.001)] + [tube('st', [tuple(np.array(bill[j][2]) + [0, .0022 * k, 0])] + [tuple(np.array(bill[j][i]) + [0, .0022 * k, 0]) for i in range(4, 23, 3)], .0005 * k, 'web', 5) for j in (3, 5, 7)]
    put('cap', C, 'head')
    # Aircrew helmet: sound-protective shell, bolted ear knobs, sight unit over the left brow, boom, cables.
    hd = v[(v[:, 1] > ey + .03) & (abs(v[:, 0]) < .12)]; rx = np.ptp(hd[:, 0]) / 2 + .035 * k; rz = np.ptp(hd[:, 2]) / 2 + .034 * k; tp = top + .036 * k; low = lambda a: np.interp(abs(a), [0, .45, .72, .86, 1.0, 1.2, 1.6, 2.2, 2.7, math.pi], np.array([.038, .036, .026, -.004, -.052, -.082, -.090, -.080, -.068, -.066])) * k; n, m = 72, 30; V = [(0, tp, zc - .006)]
    for j in range(1, m + 1):
        for i in range(n):
            a = i / n * math.tau; a = a if a <= math.pi else a - math.tau; e = low(a); w = j / m; yy = tp - (tp - (ey + e)) * (1 - math.cos(w * math.pi / 2)) ** .95; hg = np.clip((yy - ey - .02 * k) / (tp - ey - .02 * k), 0, 1); r = (1 - hg ** 2.5) ** (1 / 2.5) if hg > 0 else 1; u = max(0, ey + .02 * k - yy); eb = math.exp(-((abs(a) - 1.55) / .42) ** 2) * smooth(.05 * k, .0, yy - ey) * .010 * k; band = .0028 * k * (abs(math.sin(a) * r) * rx < .030 * k and math.cos(a) > -.95); V.append((math.sin(a) * (rx * r + eb - u * .10), yy + band, zc + math.cos(a) * (rz * r + band - u * .16)))
    F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [(1 + (j - 1) * n + i, 1 + (j - 1) * n + (i + 1) % n, 1 + j * n + (i + 1) % n, 1 + j * n + i) for j in range(1, m) for i in range(n)]; sh = mesh('fh', V, F, 'helm', True); hs = Skin(sh); lin = sh.copy(); lin.data = sh.data.copy(); bpy.context.collection.objects.link(lin); a_ = co(lin.data); set_co(lin.data, a_ - normals(lin) * .008 * k); lin.data.flip_normals(); lin.data.materials.clear(); lin.data.materials.append(material('dark')); G = [sh, lin] + rim(sh, .004 * k, 'rubber', every=1)
    for s in (-1, 1):
        h, nn = hs.hit((s * .5, ey - .012 * k, zc - .002 * k), (-s, 0, 0)); c = h
        G += [lathe('kb', [(.001, 0), (.040, 0), (.043, .003), (.042, .009), (.034, .012), (.030, .0125), (.029, .020), (.020, .024), (.001, .025)], 'dark', tuple(c - K(s * .003, 0, 0)), (0, 0, -s * math.pi / 2), n=36, scale=(k, k, k))] + [cyl('bt', .0036 * k, .005 * k, 'steel', tuple(c + K(s * .0095, math.sin(a) * .036, math.cos(a) * .036)), axis='x', n=10) for a in np.linspace(0, math.tau, 9)[:-1]]
        G += [box('kr', K(.004, .004, .034), 'gun', tuple(c + K(s * .025, y, 0)), bev=.001) for y in (-.008, 0, .008)] + [box('sp', K(.012, .020, .026), 'dark', tuple(c + K(s * .004, .046, .020)), bev=.003), box('sp', K(.010, .030, .014), 'dark', tuple(c + K(s * .004, .036, -.036)), bev=.003)]
    G += [panel(hs, [(s0 * .032 * k, top + .3, zc + z0 * k) for s0, z0 in ((-1, .10), (1, .10), (1, -.07), (-1, -.07))], (0, -1, 0), .0, .002 * k, 'helm', 4, 14, .001, .003)]
    p0 = hs.hit((.034 * k, ey + .058 * k, .6), fw)[0]; u_ = lambda x, y, z: tuple(p0 + K(x, y, z)); G += [box('su', K(.036, .060, .024), 'dark', u_(0, .020, .008), bev=.003), box('su', K(.030, .034, .030), 'gun', u_(.002, -.006, .022), bev=.003), box('su', K(.024, .026, .004), 'glass', u_(.002, -.006, .0385), bev=.001), box('su', K(.044, .018, .018), 'gun', u_(0, .034, .012), bev=.002), cyl('su', .009 * k, .05 * k, 'gun', u_(0, .036, .020), axis='x', n=18, bev=.002), box('su', K(.012, .05, .012), 'steel', u_(-.020, .018, .014), bev=.002), cyl('su', .005 * k, .008 * k, 'steel', u_(.020, .004, .022), axis='x', n=12)] + [box('sv', K(.030, .003, .004), 'dark', u_(0, .022 + i * .007, .0215), bev=0) for i in range(4)]
    kl = np.array(hs.hit((.5, ey - .012 * k, zc), (-1, 0, 0))[0]); G += [tube('cb', [u_(.008, .046, .012), tuple(np.array([.044 * k, tp - .004 * k, zc + .03 * k])), tuple(np.array([.066 * k, tp - .040 * k, zc - .05 * k])), tuple(kl + K(.014, .02, -.045)), tuple(kl + K(.010, -.03, -.05)), tuple(kl + K(-.03, -.13, -.07))], .003 * k, 'dark', 8), tube('cb', [u_(.020, .010, .012), tuple(kl + K(.012, .05, .05)), tuple(kl + K(.016, .03, .02))], .0025 * k, 'dark', 8)]
    mp = lips + K(.010, -.002, .020); G += [tube('bo', [tuple(kl + K(.018, -.012, .02)), tuple(kl + K(.016, -.035, .05)), tuple(mp + K(.045, .004, -.018)), tuple(mp + K(.014, 0, 0))], .0022 * k, 'gun', 8), tube('bo', [tuple(kl + K(.018, -.004, .03)), tuple(kl + K(.018, -.026, .055)), tuple(mp + K(.046, .010, -.016)), tuple(mp + K(.014, .003, 0))], .0014 * k, 'dark', 8), box('mi', K(.034, .017, .015), 'rubber', tuple(mp + K(.002, 0, 0)), bev=.004)]
    out['flight'] = G + [o.copy() for o in P['m10'] if o.name.startswith('chin')]
    for o in out['flight']:
        if not o.users_collection: o.data = o.data.copy(); bpy.context.collection.objects.link(o)
        mark(o, 'head')
    # Aviator glasses.
    Q = []
    for s in (-1, 1):
        cx = np.array([s * (b.ball[0] + .003 * k), ey - .004 * k, 0]); L = [(-.026, .013), (-.012, .018), (.012, .017), (.027, .010), (.028, -.004), (.018, -.020), (.002, -.025), (-.014, -.019), (-.024, -.004)]; P_ = []
        for x, y in L: x *= s; z = head.hit((cx[0], cx[1], 1), fw)[0][2] + (.010 - (abs(cx[0] + x * k) / (.075 * k)) ** 2 * .014) * k + .003; P_.append(np.array([cx[0] + x * k, cx[1] + y * k, z]))
        P2 = [];
        for i in range(36): t_ = i / 4; i0 = int(t_) % 9; f_ = t_ - int(t_); a0, a1, a2, a3 = P_[i0 - 1], P_[i0], P_[(i0 + 1) % 9], P_[(i0 + 2) % 9]; P2.append(.5 * (2 * a1 + (a2 - a0) * f_ + (2 * a0 - 5 * a1 + 4 * a2 - a3) * f_ ** 2 + (3 * a1 - a0 - 3 * a2 + a3) * f_ ** 3))
        c = np.mean(P2, 0) + [0, 0, .002 * k]; Q.append(solid(mesh('ln', [tuple(c)] + [tuple(p) for p in P2], [(0, 1 + i, 1 + (i + 1) % 36) for i in range(36)], 'shade', True), .0012 * k)); Q.append(tube('fr', [tuple(p) for p in P2] + [tuple(P2[0])], .0011 * k, 'gold', 6)); Q.append(tube('tm', [tuple(P2[13]), (s * (ear - .004 * k), ey + .006 * k, zc + .03 * k), (s * (ear - .006 * k), ey - .004 * k, zc - .01 * k)], .0011 * k, 'gold', 6))
    nz = head.hit((0, ey + .008 * k, 1), fw)[0]; Q += [tube('br', [(-.012 * k, ey + .006 * k, nz[2] + .004), (0, ey + .009 * k, nz[2] + .007), (.012 * k, ey + .006 * k, nz[2] + .004)], .0011 * k, 'gold', 6), tube('br', [(-.02 * k, ey + .013 * k, nz[2] + .003), (.02 * k, ey + .013 * k, nz[2] + .003)], .0011 * k, 'gold', 6)]; put('aviators', Q, 'head')
    lp = head.hit((-.016 * k, ey - .069 * k, 1), fw)[0]; put('cigar', [cyl('cg', .0062 * k, .062 * k, 'leaf', tuple(lp + K(-.006, -.004, .026)), (math.pi / 2 - .16 + math.pi / 2 * 0, .28, 0), n=16, r2=.0050 * k, bev=.001), cyl('ca', .0060 * k, .004 * k, 'ash', tuple(lp + K(-.0145, -.0088, .0555)), (math.pi / 2 - .16, .28, 0), n=16)], 'head')
    # --- Chest --------------------------------------------------------------------------------------------------------------
    st = lambda *a, **q: strap(shell, *a, **q); at = lambda p, dr, objs, lift=0., roll=0.: [on(shell, p, dr, o, lift, roll) for o in objs]
    bn = []
    for s in (-1, 1): bn += [lathe('bl', [(.001, -.062), (.021, -.062), (.0245, -.058), (.0245, -.040), (.021, -.036), (.0185, .012), (.0195, .016), (.0195, .024), (.016, .028), (.0155, .046), (.0185, .050), (.0185, .060), (.012, .062), (.001, .062)], 'dark', (s * .030 * k, 0, .034 * k), n=28, scale=(k, k, k)), lathe('br', [(.0248, -.055), (.0262, -.054), (.0262, -.049), (.0248, -.048)], 'gun', (s * .030 * k, 0, .034 * k), n=28, scale=(k, k, k)), cyl('gl', .019 * k, .002, 'glass', (s * .030 * k, -.0625 * k, .034 * k), n=24)]
    bn += [box('bb', K(.034, .040, .026), 'dark', K(0, .008, .032), bev=.004), box('bb', K(.05, .012, .018), 'gun', K(0, .034, .034), bev=.003), cyl('bw', .009 * k, .014 * k, 'gun', tuple(K(0, .050, .034)), n=20, bev=.001)]
    by = .705 * H; put('binos', at((.0, by, .5), fw, bn, .002) + [st([(s * .034 * k, by + .06 * k, .5), (s * .055 * k, .775 * H, .5), (s * .085 * k, .81 * H, .35), (s * .098 * k, 1.9, S[2])], [fw, fw, (0, -.3, -1), (0, -1, 0)], .013 * k, 'web', .003, .0025, 8) for s in (-1, 1)], 'chest')
    put('welder', at((.150 * k, .725 * H, .5), (-.25, 0, -1), [cyl('wt', .0165 * k, .085 * k, 'yellow', tuple(K(0, -.018, .020)), n=22, bev=.004), cyl('wc', .0175 * k, .010 * k, 'dark', tuple(K(0, -.050, .020)), n=22, bev=.002), cyl('wc', .0175 * k, .010 * k, 'dark', tuple(K(0, .022, .020)), n=22, bev=.002), box('wh', K(.020, .040, .022), 'dark', tuple(K(0, .046, .022)), bev=.004), tube('wn', [tuple(K(0, .062, .022)), tuple(K(0, .082, .024)), tuple(K(0, .092, .038))], .0045 * k, 'steel', 10), cyl('wk', .006 * k, .012 * k, 'red', tuple(K(.014, .044, .022)), axis='x', n=14, bev=.001), box('wl', K(.044, .016, .004), 'web', tuple(K(0, -.012, .036)), bev=.001)], .006 * k), 'chest')
    heart = [(math.sin(a) ** 3 * .016, (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)) * .001) for a in np.linspace(0, math.tau, 33)[:-1]]
    put('padlock', at((-.046 * k, .752 * H, .5), fw, [prism('hl', [(x * k, y * k) for x, y in heart], .008 * k, 'brass', 'z', (0, 0, .008 * k), bev=.002), tube('hs', [tuple(K(-.008, .010, .008)), tuple(K(-.008, .022, .008)), tuple(K(0, .029, .008)), tuple(K(.008, .022, .008)), tuple(K(.008, .010, .008))], .0019 * k, 'steel', 8), cyl('hk', .0024 * k, .002 * k, 'dark', tuple(K(0, .001, .0125)), axis='z', n=10)], .002), 'chest')
    fl = [box('fp', K(.150, .062, .030), 'pouch', tuple(K(0, 0, .015)), bev=.008, seg=3), box('ff', K(.153, .026, .004), 'pouch', tuple(K(0, .020, .031)), bev=.002)] + [cyl('fs', .0085 * k, .026 * k, 'red', tuple(K(-.052 + i * .026, .036, .015)), n=14, bev=.001) for i in range(5)] + [cyl('fc', .0088 * k, .006 * k, 'dark', tuple(K(-.052 + i * .026, .050, .015)), n=14, bev=.001) for i in range(5)]
    put('flares', at((-.052 * k, .612 * H, .5), fw, fl, .004), 'chest'); put('flaresText', [decal(Skin(*out['flares']), (-.052 * k, .607 * H, .5), fw, .12 * k, .030 * k, 'd_flares', .0008)], 'chest')
    # Bandolier of 40 mm grenades, right hip to left shoulder.
    lp = [(-.150 * k, .612 * H, .5), (-.075 * k, .665 * H, .5), (.0, .715 * H, .5), (.075 * k, .770 * H, .5), (.112 * k, .81 * H, .32), (.125 * k, 1.9, S[2])]; dr = [(.3, 0, -1), fw, fw, fw, (0, -.4, -1), (0, -1, 0)]; O = [st(lp, dr, .052 * k, 'web', .008, .004, 7)]; bs = Skin(O[0], *P['m3'])
    for i in range(7):
        t_ = .08 + i * .115; x = np.interp(t_, np.linspace(0, .8, 5), [p[0] for p in lp[:5]]); y = np.interp(t_, np.linspace(0, .8, 5), [p[1] for p in lp[:5]]); O += [on(bs, (x, y, .5), fw, q0, .001, -38) for q0 in (lathe('gn', [(.001, -.034), (.019, -.034), (.020, -.031), (.020, -.027), (.0185, -.026), (.0185, .004), (.0195, .006), (.018, .018), (.011, .030), (.001, .034)], 'brass' if i % 3 else 'steel', tuple(K(0, .004, .018)), n=20, scale=(k, k, k)), box('gl', K(.044, .020, .004), 'web', tuple(K(0, -.008, .037)), bev=.0015))]
    lb = [(-.150 * k, .612 * H, -.5), (-.05 * k, .68 * H, -.5), (.05 * k, .75 * H, -.5), (.11 * k, .81 * H, -.34), (.125 * k, 1.9, S[2])]; O.append(st(lb, [(.3, 0, 1), bk, bk, (0, -.4, 1), (0, -1, 0)], .052 * k, 'web', .006, .004, 7)); put('bandolier', O, 'chest')
    # Combat knife, hilt down on the left strap.
    kn = [box('ks', K(.030, .150, .012), 'web', tuple(K(0, .030, .008)), bev=.004), box('kt', K(.034, .012, .015), 'dark', tuple(K(0, .010, .009)), bev=.002), box('kg', K(.044, .007, .012), 'steel', tuple(K(0, -.050, .009)), bev=.002), cyl('kh', .011 * k, .090 * k, 'dark', tuple(K(0, -.098, .010)), n=18, bev=.003, r2=.010 * k), cyl('kp', .012 * k, .010 * k, 'steel', tuple(K(0, -.146, .010)), n=18, bev=.002)] + [cyl('kr', .0116 * k, .003 * k, 'gun', tuple(K(0, -.070 - i * .013, .010)), n=18) for i in range(5)]
    put('knife', at((.072 * k, .782 * H, .5), fw, kn, .010 * k), 'chest')
    # --- Back: every pack leaves the shoulder lamp free (left blade).
    back = lambda x, y, objs, lift=.004: at((x * k, y * H, -.5), bk, objs, lift); X = lambda x, y, z: tuple(K(-x, y, z))    # seen from behind: +x right
    def sack(w, h, dp, slot, p, bul=.012):
        o = box('sk', K(w, h, dp), slot, p, bev=min(w, h, dp) * .30 * k, seg=4); return o
    fr = [tube('af', [X(-.10, .185, .018), X(-.115, .0, .020), X(-.150, -.215, .024)], .0075 * k, 'steel', 10), tube('af', [X(.10, .185, .018), X(.115, .0, .020), X(.150, -.215, .024)], .0075 * k, 'steel', 10)] + [tube('ac', [X(-x, y, .021), X(x, y, .021)], .0065 * k, 'steel', 10) for x, y in ((.10, .180), (.118, -.04), (.15, -.210))]
    pk = fr + [sack(.255, .150, .115, 'pouch', X(0, -.125, .088)), sack(.115, .235, .100, 'pouch', X(.052, .075, .080)), box('pl', K(.262, .012, .118), 'web', X(0, -.080, .090), bev=.003), box('pf', K(.122, .070, .104), 'pouch', X(.052, .165, .082), bev=.010, seg=3), sack(.080, .100, .040, 'pouch', X(-.080, -.135, .158)), sack(.080, .100, .040, 'pouch', X(.080, -.135, .158)), box('pw', K(.024, .32, .005), 'web', X(.052, .02, .135), bev=.001), cyl('br', .044 * k, .300 * k, 'capcloth', X(0, -.245, .070), axis='x', n=28, bev=.008)] + [cyl('bs', .0455 * k, .016 * k, 'web', X(x, -.245, .070), axis='x', n=28) for x in (-.08, .08)] + [box('bk', K(.030, .022, .006), 'dark', X(x, -.095, .182), bev=.002) for x in (-.08, .08)]
    put('pack', back(0, .700, pk), 'chest')
    rd = [box('rb', K(.150, .235, .080), 'hull', X(.045, 0, .046), bev=.008, seg=3), box('rl', K(.154, .012, .084), 'dark', X(.045, .066, .046), bev=.002), box('rp', K(.130, .050, .010), 'dark', X(.045, .092, .088), bev=.002), box('rs', K(.052, .030, .003), 'screen', X(.022, .092, .094), bev=0)] + [cyl('rk', .008 * k, .010 * k, 'steel', X(.070 + i * .020, .098, .097), axis='z', n=16, bev=.001) for i in range(2)] + [cyl('rk', .004 * k, .008 * k, 'red' if i else 'yellow', X(.070 + i * .018, .080, .096), axis='z', n=12) for i in range(3)] + [box('rv', K(.10, .004, .004), 'dark', X(.045, -.02 - i * .012, .087), bev=0) for i in range(6)] + [cyl('ab', .009 * k, .030 * k, 'dark', X(.100, .130, .046), n=16, bev=.002), cyl('aw', .0022 * k, .52 * k, 'dark', X(.100, .40, .046), n=8, r2=.0012 * k), cyl('at', .004 * k, .010 * k, 'dark', X(.100, .662, .046), n=10, bev=.001), box('hs', K(.030, .115, .030), 'dark', X(-.050, -.050, .036), bev=.007, seg=3), tube('hc', [X(-.050, -.105, .036), X(-.040, -.150, .040), X(.0, -.140, .070), X(.02, -.09, .088)], .004 * k, 'dark', 8), sack(.240, .100, .080, 'pouch', X(0, -.180, .054)), box('pw', K(.024, .10, .005), 'web', X(-.07, -.18, .096), bev=.001), box('pw', K(.024, .10, .005), 'web', X(.07, -.18, .096), bev=.001)]
    put('radio', back(0, .715, rd), 'chest')
    md = [sack(.150, .210, .095, 'pouch', X(.045, .040, .054)), box('mf', K(.156, .080, .100), 'pouch', X(.045, .115, .055), bev=.010, seg=3), sack(.250, .110, .090, 'pouch', X(0, -.135, .054)), cyl('mr', .030 * k, .250 * k, 'white', X(0, -.225, .050), axis='x', n=24, bev=.006)] + [cyl('ms', .0312 * k, .014 * k, 'web', X(x, -.225, .050), axis='x', n=24) for x in (-.07, .07)] + [box('mb', K(.022, .20, .004), 'web', X(x, .04, .103), bev=.001) for x in (.0, .09)]
    put('medpack', back(0, .715, md), 'chest'); put('medpackMark', [decal(Skin(*out['medpack']), (-.045 * k, .730 * H, -.6), bk, .075 * k, .075 * k, 'd_cross', .001)], 'chest')
    ft = []
    for x in (.020, .092): ft += [lathe('ta', [(.001, -.150), (.018, -.148), (.030, -.138), (.034, -.122), (.034, .092), (.030, .110), (.016, .122), (.012, .136), (.001, .138)], 'hull', X(x, 0, .044), n=28, scale=(k, k, k)), lathe('tr', [(.0345, -.03), (.0355, -.029), (.0355, .009), (.0345, .010)], 'yellow', X(x, 0, .044), n=28, scale=(k, k, k)), cyl('tv', .016 * k, .012 * k, 'red', X(x, .146, .044), n=18, bev=.002)]
    ft += [box('tb', K(.150, .018, .016), 'dark', X(.056, y, .080), bev=.003) for y in (-.09, .07)] + [box('tp', K(.150, .26, .008), 'dark', X(.056, -.01, .008), bev=.003), tube('th', [X(.020, .152, .044), X(.04, .182, .050), X(.092, .182, .050), X(.092, .152, .044)], .006 * k, 'steel', 10), tube('th', [X(.092, .16, .050), X(.150, .14, .040), X(.165, .0, .0), X(.170, -.16, -.05)], .0085 * k, 'rubber', 10)]
    put('tanks', back(0, .72, ft), 'chest')
    sd = []
    for i, x in enumerate((-.012, .086)): sd += [apply(place(o, X(x, .030, .058 + i * .012), (0, 0, .16))) for o in (lathe('sa', [(.036, -.31), (.043, -.308), (.043, -.10), (.0445, -.098), (.0445, -.080), (.043, -.078), (.043, .308), (.036, .31)], 'hull', n=30, scale=(k, k, k)), cyl('sb', .0475 * k, .030 * k, 'dark', n=30, bev=.004), )] + [apply(place(o, tuple(np.array(X(x, .030, .058 + i * .012)) + np.array([-math.sin(.16), math.cos(.16), 0]) * s * .312 * k), (0, 0, .16))) for s in (-1, 1) for o in (cyl('se', .048 * k, .026 * k, 'rubber', n=30, bev=.005),)]
    sd += [box('sw', K(.24, .024, .006), 'web', X(.035, y, .108), bev=.001) for y in (-.09, .13)]; put('tubes', back(0, .715, sd), 'chest')
    sc = [apply(place(o, X(.045, .02, .036), (0, 0, -.42))) for o in (box('sh', K(.075, .40, .038), 'pouch', bev=.010, seg=3), box('sm', K(.080, .016, .042), 'web', K(0, .12, 0), bev=.002), box('sm', K(.080, .016, .042), 'web', K(0, -.12, 0), bev=.002), box('sr', K(.036, .13, .032), 'steel', K(.002, .255, 0), bev=.006, seg=2), box('sp', K(.012, .06, .034), 'dark', K(-.012, .262, 0), bev=.002), tube('sg', [tuple(K(.002, .305, 0)), tuple(K(.008, .345, 0)), tuple(K(.034, .382, 0)), tuple(K(.058, .396, 0))], .0145 * k, 'grip', 12))]
    put('scabbard', back(0, .69, sc), 'chest')
    dm = [sack(.115, .160, .070, 'pouch', X(x, -.02, .042)) for x in (-.062, .062)] + [box('df', K(.119, .060, .076), 'pouch', X(x, .045, .043), bev=.007, seg=2) for x in (-.062, .062)] + [box('dc', K(.09, .055, .045), 'hull', X(.062, .115, .036), bev=.004), box('dl', K(.05, .018, .003), 'screen', X(.062, .120, .0595), bev=0), cyl('db', .005 * k, .006 * k, 'red', X(.095, .102, .060), axis='z', n=12)] + [tube('dw', [X(.03, .10, .058), X(0, .07, .085), X(-.05, .03, .086)], .0022 * k, c, 7) for c in ('red',)] + [tube('dw', [X(.03, .11, .058), X(-.01, .08, .088), X(-.07, .03, .086)], .0022 * k, 'yellow', 7)]
    put('satchel', back(0, .690, dm), 'chest')
    # --- Hips and legs -------------------------------------------------------------------------------------------------------
    tr = Skin(d.parts['trousers']); hp, kl_ = b.J['thighL'][0] * [-1, 1, 1], b.J['shinL'][0] * [-1, 1, 1]; th = lambda f_: hp * (1 - f_) + kl_ * f_
    def leg(f_, objs, s=-1, lift=.004, ang=0.): p = th(f_) * [-s, 1, 1] if s > 0 else th(f_); p = np.array([p[0], p[1], p[2]]); return [on(tr, p + [s * .4, 0, 0], (-s, 0, ang), o, lift) for o in objs]
    ho = [box('hb', K(.092, .150, .010), 'pouch', tuple(K(0, .020, .005)), bev=.006, seg=2), box('hh', K(.056, .150, .036), 'pouch', tuple(K(.004, -.020, .026)), bev=.010, seg=3), box('hs', K(.030, .020, .030), 'gun', tuple(K(.004, .060, .026)), bev=.003), apply(place(box('hg', K(.030, .085, .026), 'grip', bev=.006, seg=2), tuple(K(-.022, .085, .026)), (0, 0, .30))), box('hf', K(.016, .075, .006), 'web', tuple(K(.006, .065, .046)), bev=.001), box('ht', K(.030, .13, .004), 'web', tuple(K(0, .13, .004)), bev=.001)]
    O = leg(.24, ho)
    for f_ in (.24, .34):
        c = th(f_); r = []
        for i in range(29): a = i / 28 * math.tau; h, nn = tr.hit((c[0], c[1], c[2]), (-math.cos(a), 0, -math.sin(a)), .13 + .07 * max(0, -math.cos(a), abs(math.sin(a)) - .3)); o_ = unit([math.cos(a), 0, math.sin(a)]); r.append([tuple(h + o_ * .004 + [0, .012 * k, 0]), tuple(h + o_ * .011 + [0, .012 * k, 0]), tuple(h + o_ * .011 - [0, .012 * k, 0]), tuple(h + o_ * .004 - [0, .012 * k, 0])])
        O.append(loft('ts', r, 'web', cap=False))
    put('holster', O, 'thighR')
    put('legpouch', leg(.36, [box('lp', K(.120, .130, .034), 'pouch', tuple(K(0, 0, .018)), bev=.009, seg=3), box('lf', K(.124, .046, .006), 'pouch', tuple(K(0, .045, .036)), bev=.002), box('ls', K(.020, .040, .004), 'web', tuple(K(0, .025, .040)), bev=.001), box('lt', K(.026, .16, .004), 'web', tuple(K(0, .14, .003)), bev=.001)], 1), 'thighL')
    Kp = []
    for s, bo in ((1, 'shinL'), (-1, 'shinR')):
        c = b.J['shinL'][0] * [s, 1, 1]; h, _ = tr.hit((c[0], c[1] - .012 * k, .5), fw); rg = []
        for w in np.linspace(-1, 1, 11): r_ = math.sqrt(max(0, 1 - abs(w) ** 3)); rg.append([tuple(np.array([c[0], c[1] - .012 * k, h[2]]) + K(math.sin(a) * .062 * (.45 + .55 * r_), w * .075, (math.cos(a) - 1) * .050 + .010 + .012 * r_)) for a in np.linspace(-1.25, 1.25, 13)])
        o = loft('kp', rg, 'armor', closed=False, cap=False)
        if np.mean([f.normal[2] for f in o.data.polygons]) < 0: o.data.flip_normals()
        ed = rim(o, .003 * k, 'dark', every=1); Kp += [mark(q0, bo) for q0 in [solid(o, .006 * k)] + ed]
    out['kneepads'] = Kp
    # Corpsman's shoulder bag on the left hip, strap from the right shoulder.
    lp = [(.150 * k, .600 * H, .5), (.06 * k, .67 * H, .5), (-.03 * k, .745 * H, .5), (-.085 * k, .81 * H, .33), (-.100 * k, 1.9, S[2])]; O = [mark(st(lp, [(-.4, 0, -1), fw, fw, (0, -.4, -1), (0, -1, 0)], .034 * k, 'web', .008, .003, 8), 'chest'), mark(st([(.150 * k, .600 * H, -.5), (.02 * k, .69 * H, -.5), (-.075 * k, .79 * H, -.4), (-.100 * k, 1.9, S[2])], [(-.4, 0, 1), bk, (0, -.3, 1), (0, -1, 0)], .034 * k, 'web', .006, .003, 8), 'chest')]
    bg = [sack(.215, .165, .095, 'pouch', tuple(K(0, 0, .055))), box('bf', K(.220, .085, .101), 'pouch', tuple(K(0, .050, .056)), bev=.012, seg=3), box('bb', K(.022, .06, .005), 'web', tuple(K(-.06, .005, .108)), bev=.001), box('bb', K(.022, .06, .005), 'web', tuple(K(.06, .005, .108)), bev=.001), box('bd', K(.028, .02, .007), 'dark', tuple(K(-.06, -.012, .110)), bev=.002), box('bd', K(.028, .02, .007), 'dark', tuple(K(.06, -.012, .110)), bev=.002)]
    pg = Skin(d.parts['trousers'], *P['gear']); O += [mark(on(tr, (.5, .515 * H, .01), (-1, 0, .10), o, .020), 'pelvis') for o in bg]; bag = Skin(*O[2:]); out['medbag'] = O; put('medbagMark', [decal(bag, (.6, .528 * H, .0), (-1, 0, .10), .062 * k, .062 * k, 'd_cross', .001)], 'pelvis')
    # --- Painted areas: chest, back, helmet; badges and rank on the sleeves.
    put('markL', [decal(m3, (.078 * k, .752 * H, .5), fw, .085 * k, .060 * k, 'd_chestL', .0016)], 'chest'); put('markR', [decal(m3, (-.080 * k, .757 * H, .5), fw, .075 * k, .062 * k, 'd_chestR', .0016)], 'chest'); put('markBack', [decal(Skin(*P['m3'][:12]), (0, .765 * H, -.5), bk, .13 * k, .11 * k, 'd_back', .0016)], 'chest')
    hm = Skin(P['m10'][0]); e = ey + .02 * k; put('markHelm', [decal(hm, (.052 * k, e + .062 * k, zc + .5), (-.10, -.25, -1), .070 * k, .050 * k, 'd_helmL', .0012), decal(hm, (-.050 * k, e + .064 * k, zc + .5), (.10, -.25, -1), .060 * k, .046 * k, 'd_helmR', .0012), decal(hm, (.5, e + .055 * k, zc - .015 * k), (-1, -.15, 0), .070 * k, .060 * k, 'd_helmS', .0060), decal(hm, (0, e + .060 * k, zc - .5), (0, -.2, 1), .090 * k, .060 * k, 'd_helmB', .0012)], 'head')
    for name, g_, t_ in (('patchLong', 'long', .62), ('patchShort', 'shirt', .30)):
        sk = Skin(d.parts[g_]); O = []
        for s, bo in ((1, 'upL'), (-1, 'upR')):
            sh_, el = S * [s, 1, 1], d.E * [s, 1, 1]; ax = unit(el - sh_); o_ = np.array([s, 0, 0.]); o_ = unit(o_ - ax * o_.dot(ax)); w = np.linalg.norm(el - sh_); c = sh_ + ax * w * t_
            if s > 0: O.append(mark(decal(sk, c - ax * .030 * k + o_ * .3, -o_, .050 * k, .032 * k, 'd_flag', .0040, up=-ax), bo))
            O.append(mark(decal(sk, c + ax * (.030 if s > 0 else .005) * k + o_ * .3, -o_, .052 * k, .062 * k, 'd_rank', .0040, up=-ax), bo))
        out[name] = O
    js = Skin(d.parts['long']); put('wings', [decal(js, (.075 * k, .755 * H, .5), fw, .058 * k, .070 * k, 'd_wing', .0055), decal(js, (-.075 * k, .765 * H, .5), fw, .070 * k, .020 * k, 'd_name', .0055)], 'chest')
    return out

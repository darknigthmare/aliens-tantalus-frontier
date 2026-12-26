"""python tools/spee-assets/human_dress.py <male|female> CACHE.blend   then
   python tools/spee-assets/build_humans.py <male|female> CACHE.blend [--preview DIR]
Writes models/human-<sex>.glb (skinned parts, face and hand shapes) and the two face textures."""
from human_head import *
from human_field import field
import json, bmesh
from mathutils.kdtree import KDTree
ALL = BONES + ['bellL', 'bellR']
def main(sex, cache):
    d = restore(sex, cache); b = d.b; H, k = d.H, d.k; J = b.rest(); parts = {}
    P = armour(d); P |= belt(d); P |= helmet(d); P |= field(d, P); src = b.v; kd = KDTree(len(src)); [kd.insert(Vector(p), i) for i, p in enumerate(src)]; kd.balance()
    def soft(a):
        W = np.zeros((len(a), len(ALL)))
        for i, p in enumerate(a):
            for _, j, r in kd.find_n(Vector(p), 5): W[i, :len(BONES)] += b.W[j] / (r + .004) ** 2
        return W / W.sum(1)[:, None]
    ship = []; bn = normals(d.body); bk = KDTree(len(d.v1)); [bk.insert(Vector(p), i) for i, p in enumerate(d.v1)]; bk.balance()
    def orient(o):
        """Open cloth has no inside for the solver to guess: compare each island with the skin beneath it."""
        me = o.data; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); seen = set(); flip = []
        for f0 in bm.faces:
            if f0.index in seen: continue
            st, isl, open_ = [f0], [], False; seen.add(f0.index)
            while st:
                f = st.pop(); isl.append(f)
                for e in f.edges:
                    if len(e.link_faces) == 1: open_ = True
                    for g in e.link_faces:
                        if g.index not in seen: seen.add(g.index); st.append(g)
            if open_ and sum(f.normal.dot(Vector(bn[bk.find(f.calc_center_median())[1]])) * f.calc_area() for f in isl) < 0: flip += isl
        bmesh.ops.reverse_faces(bm, faces=flip); bm.to_mesh(me); bm.free(); me.update(); return o
    def add(name, o, W, keys=None):
        me = o.data
        while o.vertex_groups: o.vertex_groups.remove(o.vertex_groups[0])
        idx = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, idx, 1); w[w < .012] = 0; w /= w.sum(1)[:, None]; g = [o.vertex_groups.new(name=n) for n in ALL]
        for i in range(len(w)):
            for q, x in zip(idx[i], w[i]):
                if x > 0: g[q].add([i], float(x), 'REPLACE')
        if keys:
            o.shape_key_add(name='Basis'); a = co(me)
            for n, dv in keys.items():
                if np.abs(dv).max() < 1e-5: continue
                kb = o.shape_key_add(name=n, from_mix=False); kb.data.foreach_set('co', (a + dv).ravel()); kb.value = 0
        o.name = name; me.name = name; ship.append(o); return o
    def rigid(name, objs):
        bone = [o['bone'] for o in objs]; counts = []
        for o in objs: apply(o)
        n = [len(o.data.vertices) for o in objs]; o = join(objs, name); W = np.zeros((len(o.data.vertices), len(ALL))); at = 0
        for q, c in zip(bone, n): W[at:at + c, ALL.index(q)] = 1; at += c
        occlusion(o, .12, 20, strength=.9); return add(name, o, W)
    # --- Skin: head with neck, arms. Hidden skin is left out.
    me0 = b.obj.data; uv = np.empty(len(me0.loops) * 2); me0.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); t = d.arm_t(b.v); arm = d.is_arm(b.v); shapes = face_shapes(b); blink, talk = lids(b), jaw(b); hd = b.v[:, 1] > .80 * H; hd &= abs(b.v[:, 0]) < .105 * H; F, U, tri = [], [], []
    for p in me0.polygons:
        vi = list(p.vertices); q = uv[list(p.loop_indices)]; tl = np.floor(q.mean(0)).astype(int); left = tl[1] == 2
        if tl[0] == 0 and left: c = q - tl; tri += [((vi[0], vi[i], vi[i + 1]), (c[0], c[i], c[i + 1])) for i in range(1, len(vi) - 1)]
        if not hd[vi].all(): continue
        F.append(p.index); U.append(q - tl if tl[0] == 0 and tl[1] in (0, 2) else np.tile([.045, .015] if tl[0] == 1 and tl[1] in (0, 2) else [.015, .015], (len(vi), 1)))
    def skin_part(name, fi, v, slot='skin'):
        used = np.unique([i for f in fi for i in b.faces[f]]); ix = -np.ones(len(v), int); ix[used] = np.arange(len(used)); me = bpy.data.meshes.new(name); me.from_pydata(v[used].tolist(), [], [tuple(int(ix[i]) for i in b.faces[f]) for f in fi]); me.materials.append(material(slot)); me.shade_smooth(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o, used
    head, used = skin_part('head', F, b.v, 'face'); l = head.data.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.concatenate(U).ravel()); pad = lambda a: np.hstack([a, np.zeros((len(a), 2))])
    occlusion(head, .05, 24, strength=.75); add('head', head, pad(b.W[used]), {n: q[used] for n, q in {'blink': blink, 'talk': talk, **shapes}.items()})
    base = b.curl(RELAX); g, tr = b.curl(GRIP), b.curl(TRIG); mir = lambda dv: dv + dv[b.mir] * [-1, 1, 1] * (b.v[:, :1] < 0) * 1.0
    side = b.v[:, 0:1] > 0; both = lambda a: np.where(side, a - b.v, (a - b.v)[b.mir] * [-1, 1, 1]); rl = both(base); kg = both(g) - rl; kt = both(tr) - both(g); hv = b.v + rl
    fi = [i for i, f in enumerate(b.faces) if all(arm[j] and t[j] > .03 for j in f)]; arms, used = skin_part('arms', fi, hv); occlusion(arms, .03, 16, strength=.6); add('arms', arms, pad(b.W[used]), {'grip': kg[used], 'trig': kt[used]})
    tipd = np.minimum.reduce([b.geo(TIPS[q], .1) for q in TIPS]); tipd = np.where(b.v[:, 0] > 0, tipd, tipd[b.mir]); fi = [i for i, f in enumerate(b.faces) if all(arm[j] and t[j] > 1.86 and tipd[j] > .034 * k for j in f)]; gl, used = skin_part('gloves', fi, hv, 'glove'); a = co(gl.data); a += normals(gl) * .0022; set_co(gl.data, a); occlusion(gl, .03, 16, strength=.6); add('gloves', gl, pad(b.W[used]), {'grip': kg[used], 'trig': kt[used]})
    # --- Eyes and lashes ride on the head bone.
    ey = []
    for sg in (1, -1):
        e = lathe('e', [(max(1e-5, math.sin(q / 16 * math.pi)) * b.eyeR, -math.cos(q / 16 * math.pi) * b.eyeR) for q in range(17)], 'eye', tuple(b.ball * [sg, 1, 1]), axis='z', n=28); ey.append(e)
    eyes = join(ey, 'eyes', False); eyes.data.shade_smooth(); l = eyes.data.uv_layers.new(name='UVMap'); av = co(eyes.data)
    for q in eyes.data.loops: p = av[q.vertex_index]; sg = 1 if p[0] > 0 else -1; p = (p - b.ball * [sg, 1, 1]) / b.eyeR; l.data[q.index].uv = (.5 + p[0] * .5, .5 + p[1] * .5) if p[2] > -.05 else (.02, .5)
    W = np.zeros((len(av), len(ALL))); W[:, ALL.index('head')] = 1; add('eyes', eyes, W)
    la, bl = [], []
    for sg in (1, -1):
        cx, up, lo = b.lid[sg]; E = b.ball * [sg, 1, 1]; m = 25
        for row, (ang, ln, tilt) in enumerate([(up, .0062 if sex == 'female' else .0048, 28), (lo, .0026, -22)]):
            r = []
            for i in range(m):
                x = (i / (m - 1) * 2 - 1) * b.eyeR * .93; an = math.radians(np.interp(x, cx, ang) + (-1 if row == 0 else 1)); rr = math.sqrt(max(1e-7, (b.eyeR * 1.07) ** 2 - x * x)); p0 = E + [x, rr * math.sin(an), rr * math.cos(an)]; a2 = an + math.radians(tilt); q = ln * k * (.55 + .45 * abs(x) / b.eyeR) * k; dr = np.array([x / b.eyeR * .45, math.sin(a2) * .75, math.cos(a2)]); gapa = math.radians(max(0, np.interp(x, cx, up) - np.interp(x, cx, lo)) if row == 0 else 0)
                for s2 in (0, 1): p = p0 + dr * q * s2; la.append((p, i / (m - 1), s2)); z = p - E; ca, sa = math.cos(-gapa), math.sin(-gapa); bl.append(E + [z[0], z[1] * ca + z[2] * sa, -z[1] * sa + z[2] * ca] - p)
    m = 25; FF = [(s0 * m * 2 + 2 * i, s0 * m * 2 + 2 * i + 2, s0 * m * 2 + 2 * i + 3, s0 * m * 2 + 2 * i + 1) for s0 in range(4) for i in range(m - 1)]; o = mesh('lash', [q[0] for q in la], FF, 'lash', True); l = o.data.uv_layers.new(name='UVMap')
    for q in o.data.loops: l.data[q.index].uv = la[q.vertex_index][1:]
    W = np.zeros((len(la), len(ALL))); W[:, ALL.index('head')] = 1; add('lashes', o, W, {'blink': np.array(bl)})
    # --- Scalp and beard patches for the hair shells.
    v1 = d.v1; sc, bd = hairline(b, v1); hdm = (v1[:, 1] > .855 * H) & (abs(v1[:, 0]) < .1)
    for name, f in (('scalp', sc), ('beard', bd)):
        o, u = patch(name, v1, d.f1, hdm & (f > -4), 'hair'); orient(o); ca = o.data.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
        for i, j in enumerate(u): e = float(smooth(-3, 9, f[j])); ca.data[i].color = (e, e, e, 1)
        o.data.color_attributes.active_color = ca; pv = co(o.data); W = soft(pv); near = [[(j, 1 / (r + .001) ** 2) for _, j, r in kd.find_n(Vector(p), 4)] for p in pv]; ix = np.array([[j for j, _ in q] for q in near]); wt = np.array([[x for _, x in q] for q in near]); wt /= wt.sum(1)[:, None]
        add(name, o, W, {n: (q[ix] * wt[..., None]).sum(1) for n, q in {'talk': talk, **shapes}.items() if name == 'beard' or n != 'talk'})
    # --- Longer cuts are modelled volumes over the shells: a bun, a tied tail, a jaw-length bob.
    vv = v1[(v1[:, 1] > b.eye[1] + .01 * k) & (abs(v1[:, 0]) < .1)]; zb = vv[:, 2].min(); hc = np.array([0, b.eye[1] + .012 * k, b.headC[2]])
    def lock(name, objs):
        o = join(objs, name, False) if len(objs) > 1 else objs[0]; o.data.shade_smooth(); occlusion(o, .06, 20, strength=.9); W = np.zeros((len(o.data.vertices), len(ALL))); y = co(o.data)[:, 1]; w = smooth(b.J['neck'][0][1] - .01, b.J['neck'][0][1] + .05, y); W[:, ALL.index('head')] = w; W[:, ALL.index('chest')] = 1 - w; add(name, o, W)
    bc = np.array([0, b.eye[1] + .012 * k, zb - .018 * k]); R = [[tuple(bc + np.array([math.cos(t) * r * (1 + .05 * math.sin(3 * t + z * 160)), math.sin(t) * r * .92, z]) * k) for t in np.linspace(0, math.tau, 30)[:-1]] for z, r in [(.024, .012), (.018, .026), (.006, .035), (-.008, .036), (-.020, .029), (-.027, .015), (-.028, .004)]]; tie = lathe('tie', [(.017, -.004), (.021, 0), (.017, .004)], 'web', tuple(bc + [0, 0, .020 * k]), axis='z', n=24); lock('bun', [loft('bun', R, 'lock'), tie])
    C = [(.0, .055, .030), (.0, .058, .004), (0, .048, -.022), (0, .018, -.040), (0, -.03, -.048), (0, -.085, -.046), (0, -.135, -.038), (0, -.165, -.034)]; rr = [.011, .015, .021, .024, .023, .019, .012, .003]; R = []
    for i, (c_, r) in enumerate(zip(C, rr)):
        q = np.array([0, b.eye[1], zb]) + np.array(c_) * k; t = unit(np.array(C[min(7, i + 1)]) - np.array(C[max(0, i - 1)])); u = np.cross(t, [1, 0, 0]); R.append([tuple(q + (np.array([1, 0, 0]) * math.cos(a) * r * 1.15 + u * math.sin(a) * r) * k * (1 + .06 * math.sin(5 * a + i))) for a in np.linspace(0, math.tau, 25)[:-1]])
    lock('tail', [loft('tail', R, 'lock'), lathe('tie', [(.013, -.005), (.018, 0), (.013, .005)], 'web', tuple(np.array([0, b.eye[1] + .057 * k, zb + .006 * k])), axis='z', n=24)])
    sk1 = Skin(d.body); R = []; n_, m_ = 61, 16
    for j in range(m_):
        w = j / (m_ - 1); r = []
        for i in range(n_):
            a = math.pi + (i / (n_ - 1) - .5) * (4.75 if w < .35 else 4.75 - (w - .35) * .9); el = 1.25 - w * 1.25 / .55 if w < .55 else 0; low = max(0, w - .55) / .45; dr = np.array([math.sin(a) * math.cos(el), math.sin(el), math.cos(a) * math.cos(el)]); h, _ = sk1.hit(tuple(hc + dr * .3), tuple(-dr)); rad = np.linalg.norm(h - hc) if h is not None else .1
            rad = min(rad, .108 * k) + (.015 + .006 * low + .0022 * math.sin(i * 2.7 + math.sin(w * 9)) * w) * k; r.append(tuple(hc + dr * rad + [0, -low * (.105 + .006 * math.sin(i * 1.3)) * k, 0] - np.array([math.sin(a), 0, math.cos(a)]) * low ** 2 * .012 * k))
        R.append(r)
    lock('bob', [solid(loft('bob', R, 'lock', closed=False, cap=False), .005 * k)])
    # --- Cloth.
    def cloth(name, objs, occ=()):
        orient(objs[0]); o = join(objs, name, False) if len(objs) > 1 else objs[0]; o.data.shade_smooth(); occlusion(o, .10, 20, strength=.85, others=occ); return add(name, o, soft(co(o.data)))
    def cp(o): q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); return q
    neck = lambda o: max((l for l in loops(o) if abs(l[:, 0].mean()) < .03), key=lambda l: l[:, 1].mean()); cuffs = lambda o: [l for l in loops(o) if abs(l[:, 0].mean()) > .12]
    def ring(l, prof, slot):
        """Profile (out, up) swept along a loop: collars, cuffs, hems."""
        p = fair(l, 5)[::2]; c = p.mean(0); u = np.array([0, 1., 0]) if abs(c[0]) < .03 else unit(np.linalg.svd(p - c)[2][2]) ; u = u if u[1] >= 0 else -u; R = []
        for i in list(range(len(p))) + [0]: o_ = p[i] - c; o_ = unit(o_ - u * o_.dot(u)); R.append([tuple(p[i] + o_ * x * k + u * y * k) for x, y in prof])
        return loft('ring', R, slot, closed=True, cap=False)
    roll = [(-.004, -.006), (.006, -.010), (.0105, -.004), (.011, .018), (.008, .030), (.002, .033), (-.002, .028)]; tee = [(-.004, -.012), (.002, -.010), (.004, 0), (.002, .010), (-.002, .012), (-.006, .008)]; stand = [(-.002, -.012), (.006, -.012), (.009, .004), (.006, .026), (.002, .034), (-.004, .034), (-.005, .012)]
    sh = d.parts['shirt']; trs = d.parts['trousers']; tk = tuck(d, sh, Skin(trs), .006, lambda a: smooth(.592 * H, .58 * H, a[:, 1]) * ~d.is_arm(a)); under = tuck(d, tk, d.shell, .009, lambda a: (~d.is_arm(a) | (d.arm_t(a) < .12)) * smooth(.588 * H, .60 * H, a[:, 1]) * (a[:, 1] < .80 * H))
    rolls = lambda o: [ring(l, roll, 'roll') for l in cuffs(o)]; tees = lambda o: [ring(neck(o), tee, 'tee')]; clean = [x for x in rolls(tk)]; cn = tees(tk)
    cloth('shirt', [tk]); cloth('shirtUnder', [under]); cloth('rolls', clean); cloth('teeCollar', cn)
    lg = tuck(d, d.parts['long'], Skin(trs), .006, lambda a: smooth(.592 * H, .58 * H, a[:, 1]) * ~d.is_arm(a)); lu = tuck(d, lg, d.shell, .009, lambda a: (~d.is_arm(a) | (d.arm_t(a) < .12)) * smooth(.588 * H, .60 * H, a[:, 1]) * (a[:, 1] < .80 * H)); cuffp = [(-.004, -.004), (.003, -.006), (.005, 0), (.005, .03), (.001, .034), (-.004, .03)]
    ls = Skin(lg); co_ = [ring(neck(lg), stand, 'cloth')]; cu = [ring(l, cuffp, 'cloth') for l in cuffs(lg)]; cloth('long', [lg] + cu); cloth('longUnder', [lu] + [cp(x) for x in ()]); cloth('collar', co_)
    # Bloused trousers: gathered under the greaves and into the boots, the way the film's marines wear them.
    Kn, An = b.J['shinL'][0], b.ankle; by = co(d.parts['boots'].data)[:, 1].max(); grt = Kn[1] - .012 * k
    def gather(level, inner, soft_):
        bt = cp(trs); a = co(bt.data)
        for i in np.where(a[:, 1] < level + soft_ + .02 * k)[0]:
            s_ = 1 if a[i][0] > 0 else -1; K_, A_ = Kn * [s_, 1, 1], An * [s_, 1, 1]; w = np.clip((Kn[1] - a[i][1]) / (Kn[1] - An[1]), -.3, 1.2); c_ = K_ + (A_ - K_) * w; r_ = a[i] - c_; l = np.linalg.norm(r_[[0, 2]]); bk_ = np.clip(-r_[2] / (l + 1e-6), 0, 1); u = np.clip((a[i][1] - level) / soft_, 0, 1)
            lim = (inner + .018 * bk_ + .0022 * math.sin(math.atan2(r_[2], r_[0]) * 9 + w * 14)) * k + (.030 * min(1, u * 3) + .040 * u) * k * (u > 0); lim *= 1 - .35 * smooth(by + .01, by - .03, a[i][1]); m_ = min(1, lim / (l + 1e-6)); a[i][0] = c_[0] + r_[0] * m_; a[i][2] = c_[2] + r_[2] * m_
            if a[i][1] < by - .05 * k: a[i][1] = by - .05 * k - (by - .05 * k - a[i][1]) * .2
        set_co(bt.data, relax(bt, a, 2, .4)); return bt
    cloth('bloused', [gather(grt, .043, .13 * k)]); cloth('booted', [gather(by - .004, .046, .16 * k)]); cloth('trousers', [trs]); bx = d.S[0] - .085 * k; br = []
    for s in (-1, 1): br += [strap(ls, [(s * bx * .78, .585 * H, -.5), (s * bx * .9, .70 * H, -.5), (s * bx, .80 * H, -.35), (s * bx, 1.9, d.S[2]), (s * bx, .80 * H, .35), (s * bx * .95, .70 * H, .5), (s * bx * .85, .585 * H, .5)], [(0, 0, 1), (0, 0, 1), (0, -.3, 1), (0, -1, 0), (0, -.3, -1), (0, 0, -1), (0, 0, -1)], .034 * k, 'web', .002 * k, .003, 9)] + [on(ls, (s * bx * .95, .72 * H, .5), (0, 0, -1), q, .006 * k) for q in buckle(.040 * k, .024 * k)]
    cloth('braces', br); tn = d.parts['tank']; cut_field(tn, lambda p: np.where(p[:, 1] > .70 * H, np.abs(p[:, 0]) - (d.S[0] + .030 * k), -1)); tn = join([tn] + rim(tn, .0022 * k, 'cloth', every=1), 'tank', False); cloth('tank', [tuck(d, tn, Skin(trs), .006, lambda a: smooth(.592 * H, .58 * H, a[:, 1]) * ~d.is_arm(a))])
    jk = d.parts['jacket']; a = co(jk.data); ts = Skin(trs)
    for i in np.where(~d.is_arm(a) & (a[:, 1] < .60 * H))[0]:
        c0 = np.array([0, a[i][1], .004]); dr = a[i] - c0; l = np.linalg.norm(dr); q = ts.t.ray_cast(Vector(c0 + dr / l * .6), Vector(-dr / l), .6)
        if q[0] and .6 - q[3] + .010 * k > l: a[i] = c0 + dr / l * (.6 - q[3] + .010 * k)
    set_co(jk.data, relax(jk, a, 1, .3)); js = Skin(jk); hem = [l for l in loops(jk) if l[:, 1].mean() < .56 * H]; extra = [ring(neck(jk), [(-.003, -.014), (.008, -.014), (.014, .002), (.017, .024), (.012, .036), (.004, .037), (-.004, .012)], 'jk')] + [ring(l, cuffp, 'jk') for l in cuffs(jk)] + [ring(l, [(-.004, -.006), (.004, -.008), (.007, 0), (.006, .032), (0, .036), (-.004, .03)], 'jk') for l in hem]
    extra += [strap(js, [(0, .80 * H, .5), (0, .72 * H, .5), (0, .62 * H, .5), (0, .525 * H, .5)], [(0, 0, -1)] * 4, .022 * k, 'jk', .0005, .003, 8), strap(js, [(0, .80 * H, .5), (0, .72 * H, .5), (0, .62 * H, .5), (0, .53 * H, .5)], [(0, 0, -1)] * 4, .005 * k, 'gund', .004, .0018, 8)]
    for s in (-1, 1): extra += [panel(js, [(s * .045 * k, .735 * H, .5), (s * .125 * k, .735 * H, .5), (s * .122 * k, .675 * H, .5), (s * .05 * k, .675 * H, .5)], (0, 0, -1), .0006, .003, 'jk', 8, 8, .001, .003), panel(js, [(s * .042 * k, .745 * H, .5), (s * .128 * k, .745 * H, .5), (s * .126 * k, .722 * H, .5), (s * .045 * k, .722 * H, .5)], (0, 0, -1), .004, .0025, 'jk', 8, 3, .001, .002), panel(js, [(s * .06 * k, .60 * H, .5), (s * .135 * k, .61 * H, .5), (s * .135 * k, .555 * H, .5), (s * .06 * k, .55 * H, .5)], (0, 0, -1), .0006, .003, 'jk', 8, 8, .001, .003)]
    cloth('jacket', [jk] + extra); sk = Skin(trs); R = []
    far = np.zeros(48); hb = Skin(d.parts['trousers'])
    for j in range(15):
        w = j / 14; y = .565 * H - w * .28 * H; r = []; hit = np.zeros(48)
        for i in range(48): an = i / 48 * math.tau; o_ = Vector((0, y, .004)); dr = Vector((math.cos(an), 0, math.sin(an))); q = hb.t.ray_cast(o_ + dr * .6, -dr, .6); hit[i] = .6 - q[3] if q[0] else 0
        far = np.maximum(far, np.maximum(hit + .012 * k, .15 * k)); far = (np.roll(far, 1) + 2 * far + np.roll(far, -1)) / 4; far = np.maximum(far, hit + .008 * k)
        for i in range(48): an = i / 48 * math.tau; q = far[i] + (.030 * w + .009 * w * math.sin(an * 7 + 1)) * k; r.append((math.cos(an) * q, y, .004 + math.sin(an) * q))
        R.append(r)
    ct = loft('coat', R, 'jk', cap=False); cloth('coat', [ct]); bo = d.parts['boots']; W = soft(co(bo.data)); a = co(bo.data)
    for q, g in (('L', 1), ('R', -1)):
        m = a[:, 0] * g > 0; w = smooth(b.ankle[1] + .025, b.ankle[1] + .075, a[:, 1]); W[m] = 0; W[m, ALL.index('foot' + q)] = 1 - w[m]; W[m, ALL.index('shin' + q)] = w[m]
    sharp(bo, 40); occlusion(bo, .06, 20, strength=.8); add('boots', bo, W)
    for n, objs in P.items(): rigid(n, objs)
    # --- Armature for the file: joints at the anatomical centres. The game rebuilds its own bones from the 'rig' property.
    for o in list(bpy.data.objects):
        if o not in ship: bpy.data.objects.remove(o)
    arm_ = bpy.data.armatures.new('rig'); ao = bpy.data.objects.new('rig', arm_); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT'); T = np.array(TO_BLENDER)[:3, :3]
    rest = {**J}; 
    for q in 'LR': m = np.eye(4); m[:3, 3] = J['up' + q][:3, 3]; rest['bell' + q] = m
    for n in ALL: e = arm_.edit_bones.new(n); p = T @ rest[n][:3, 3]; e.head = Vector(p); e.tail = Vector(p + T @ (rest[n][:3, 1] * (-.06 if n[-1] in 'LR' and 'bell' not in n else .06)))
    bpy.ops.object.mode_set(mode='OBJECT'); f, tt, n_ = b.palm; hf = J['handL'][:3, :3]; c = b.F['middle'][0] * .5 + b.F['ring'][0] * .5; grip_c = hf.T @ (c + f * .010 * k + n_ * .031 * k - b.wrist)
    ao['rig'] = json.dumps({'bones': {n: [round(float(x), 5) for x in rest[n].T.ravel()] for n in ALL}, 'height': H, 'k': k, 'eye': [round(float(x), 5) for x in b.eye], 'eyeR': b.eyeR, 'headC': [round(float(x), 5) for x in b.headC], 'grip': [round(float(x), 5) for x in grip_c], 'lamp': [round(float(x), 5) for x in d.lampAt], 'shapes': list(shapes)})
    for o in ship:
        M_ = TO_BLENDER; 
        if o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                a = np.empty(len(kb.data) * 3); kb.data.foreach_get('co', a); kb.data.foreach_set('co', (a.reshape(-1, 3) @ T.T).ravel())
        o.data.transform(M_) if not o.data.shape_keys else (set_co(o.data, co(o.data) @ T.T)); o.data.update(); o.parent = ao; md = o.modifiers.new('rig', 'ARMATURE'); md.object = ao
    for o in bpy.data.objects: o.select_set(True)
    os.makedirs(OUT, exist_ok=True); fn = os.path.join(OUT, f'human-{sex}.glb'); bpy.ops.export_scene.gltf(filepath=fn, export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_animations=False, export_extras=True, export_vertex_color='ACTIVE', export_morph=True, export_morph_normal=False, export_skins=True, export_influence_nb=4)
    print('EXPORT', sex, os.path.getsize(fn) // 1024, 'KB', {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in ship})
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])

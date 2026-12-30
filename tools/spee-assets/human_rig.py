"""Joints, skin weights, hand poses and face shapes for the two bodies. Everything in game axes, metres, after scaling to stature."""
from human_base import *
import heapq
STATURE = {'male': 1.80, 'female': 1.70}
BONES = ['pelvis', 'spine', 'chest', 'neck', 'head'] + [b + s for s in 'RL' for b in ('up', 'fore', 'twist', 'hand', 'thigh', 'shin', 'foot')]
TIPS = {'thumb': 9922, 'index': 9874, 'middle': 9887, 'ring': 9840, 'little': 9902}      # left hand, level 0 indices, same for both bodies
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v) or 1)
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def frame(y, pole):
    """Same construction as aim() in figures.mjs: -Y runs along the limb, +Z leans to the pole."""
    y = unit(y); z = np.asarray(pole, float); z = unit(z - y * z.dot(y)); return np.column_stack([np.cross(y, z), y, z])
def rot(axis, deg): return np.array(Matrix.Rotation(math.radians(deg), 3, Vector(axis)))

class Body:
    def __init__(s, sex, objs):
        s.sex = sex; s.obj = objs[sex, 'body']; me = s.obj.data; a = co(me); k = STATURE[sex] / a[:, 1].max(); a *= k; a[:, 1] -= a[:, 1].min() ; s.k = k
        # Mirror-exact centre line and eyes set back in their sockets.
        s.v = a; s.faces = [tuple(p.vertices) for p in me.polygons]
        e = [co(objs[sex, 'eye' + q].data) * k for q in 'LR']; c = [(x.min(0) + x.max(0)) / 2 for x in e]; half = abs(c[0][0] - c[1][0]) / 2; s.eye = np.array([half, (c[0][1] + c[1][1]) / 2, (c[0][2] + c[1][2]) / 2]); s.eyeR = float(np.ptp(e[0][:, 1]) / 2); s.ball = s.eye + np.array([0, .27, -.03] if sex == 'male' else [0, 0, 0]) * s.eyeR            # seat the ball so both lids touch it
        s.adj = [[] for _ in a]
        for d in me.edges:
            i, j = d.vertices; w = float(np.linalg.norm(a[i] - a[j])); s.adj[i].append((j, w)); s.adj[j].append((i, w))
        # Pairs of mirrored vertices.
        from mathutils.kdtree import KDTree
        t = KDTree(len(a)); [t.insert(Vector(p), i) for i, p in enumerate(a)]; t.balance(); s.mir = np.array([t.find(Vector((-p[0], p[1], p[2])))[1] for p in a])
        s.joints(); s.hands()
    def geo(s, src, mx=9.):
        D = np.full(len(s.v), np.inf); D[src] = 0; h = [(0., int(i)) for i in np.atleast_1d(src)]
        while h:
            d, i = heapq.heappop(h)
            if d > D[i] or d > mx: continue
            for j, w in s.adj[i]:
                if d + w < D[j]: D[j] = d + w; heapq.heappush(h, (d + w, j))
        return D
    def slice(s, p, n, r, half=.012):
        d = (s.v - p) @ n; m = (abs(d) < half) & (np.linalg.norm(s.v - p, axis=1) < r); q = s.v[m]; return (q.min(0) + q.max(0)) / 2 if len(q) else p
    def joints(s):
        H = STATURE[s.sex]; v = s.v; fem = s.sex == 'female'; J = {}
        D = s.geo(TIPS['middle'], .6); wr = np.where((abs(D - .222 * H / 1.8) < .012) & (v[:, 0] > .2))[0]; W = (v[wr].min(0) + v[wr].max(0)) / 2
        sh = np.array([(.098 if fem else .108) * H, .815 * H, 0]); q = v[(abs(v[:, 1] - sh[1]) < .02) & (abs(v[:, 0] - sh[0]) < .03)]; sh[2] = (q[:, 2].min() + q[:, 2].max()) / 2 - .004
        ax = unit(W - sh); E = s.slice(W - ax * .142 * H, ax, .1); W = s.slice(W, ax, .06)
        hip = np.array([(.054 if fem else .053) * H, .525 * H, 0]); q = v[(abs(v[:, 1] - hip[1]) < .02) & (abs(v[:, 0]) < .2)]; hip[2] = (q[:, 2].min() + q[:, 2].max()) / 2 + .008
        low = v[(v[:, 1] < .16) & (v[:, 0] > 0)]; an = v[(abs(v[:, 1] - .062 * H) < .012) & (v[:, 0] > 0)]; A = (an.min(0) + an.max(0)) / 2; A[1] = .048 * H
        kn = v[(abs(v[:, 1] - .285 * H) < .012) & (v[:, 0] > .02) & (v[:, 0] < .3)]; K = (kn.min(0) + kn.max(0)) / 2; K[2] -= .004
        ft = v[(v[:, 1] < .04) & (v[:, 0] > 0)]; toe = ft[ft[:, 2] > np.quantile(ft[:, 2], .93)].mean(0); heel = ft[ft[:, 2] < np.quantile(ft[:, 2], .07)].mean(0); fd = unit((toe - heel) * [1, 0, 1])
        s.pelvisY = hip[1]; neckY = .845 * H; chin = .872 * H; sk = np.array([0, .885 * H, .018])
        nk = v[(abs(v[:, 1] - .85 * H) < .012) & (abs(v[:, 0]) < .08)]; NK = np.array([0, .838 * H, (nk[:, 2].min() + nk[:, 2].max()) / 2 - .01])
        pole_arm = np.array([.35, 0, -1.])
        s.J = {'pelvis': (np.array([0, hip[1], 0.]), np.eye(3)), 'spine': (np.array([0, hip[1] + .075 * H, 0.]), np.eye(3)), 'chest': (np.array([0, hip[1] + .0889 * H, 0.]), np.eye(3)), 'neck': (NK, np.eye(3)), 'head': (sk, np.eye(3)),
               'upL': (sh, frame(sh - E, pole_arm)), 'foreL': (E, frame(E - W, pole_arm)), 'twistL': (E + (W - E) * .5, frame(E - W, pole_arm)), 'thighL': (hip, frame(hip - K, [0, 0, 1.])), 'shinL': (K, frame(K - A, [0, 0, 1.])), 'footL': (A, np.column_stack([np.cross([0, 1, 0], fd), [0, 1, 0], fd]))}
        s.wrist, s.elbow, s.ankle, s.H = W, E, A, H; s.headC = np.array([0, H - .5 * .131 * H, 0]); hd = v[v[:, 1] > .9 * H]; hd = hd[abs(hd[:, 0]) < .06]; s.headC[2] = (hd[:, 2].min() + np.quantile(hd[:, 2], .9)) / 2
    def hands(s):
        v = s.v; k = s.H / 1.8; W = s.wrist; F = {}; near = {n: s.geo(t, .2) for n, t in TIPS.items()}; L = {'thumb': .064, 'index': .088, 'middle': .097, 'ring': .092, 'little': .073}
        hv = np.where((s.geo(TIPS['middle'], .4) < .22 * k) & (v[:, 0] > .2))[0]; knuck = []
        for n, D in near.items():
            l = L[n] * k; c = []
            for t in ((0, .27, .56, 1.0) if n != 'thumb' else (0, .46, 1.0, 1.62)):
                m = (abs(D - max(.006, t * l)) < .006) & np.all([D <= near[q] for q in near if q != n], 0); c.append(v[m].mean(0) if t else v[TIPS[n]])
            F[n] = c[::-1]
        # Palm frame: finger direction, thumb side, palm normal.
        f = unit(F['middle'][0] - W); t = F['index'][0] - F['little'][0]; t = unit(t - f * t.dot(f)); n = np.cross(f, t)            # left hand: fingers x thumb = palm side
        c = v[hv].mean(0); s.palm = (f, t, n); s.J['handL'] = (W, np.column_stack([np.cross(-f, t), -f, t])); s.F = F
        # Finger weights: 3 joints per finger, eased over a centimetre.
        s.fw = {}
        for q, D in near.items():
            l = L[q] * k; own = np.all([D <= near[p] + .001 for p in near if p != q], 0) if q != 'thumb' else np.all([D <= near[p] + .004 for p in near if p != q], 0); ts = (1.0, .56, .27) if q != 'thumb' else (1.62, 1.0, .46); e = .011 * k
            s.fw[q] = [np.where(own & (D < .19), smooth(t * l + e, t * l - e, D), 0) if i or q == 'thumb' else np.where(own, smooth(t * l + e * 1.3, t * l - e, D), 0) for i, t in enumerate(ts)]
    def curl(s, pose):
        """pose: finger -> three flexion angles, plus optional 'spread'/'thumb_in' angles. Returns new positions of the left hand."""
        f, t, n = s.palm; out = s.v.copy()
        for q, angs in pose.items():
            J = s.F[q]; W = s.fw[q]; M = np.eye(4)[:3]; prev = np.zeros(len(s.v)); acc = np.zeros_like(out); R = np.eye(3); T = np.zeros(3); ident = 1 - W[0]; mats = []
            for i in range(3):
                d = unit(J[i + 1] - J[i]); side = np.cross(d, n) if q != 'thumb' else np.cross(d, unit(n * .75 - t * .65)); a = unit(side); r = rot(a, angs[i])
                if i == 0 and len(angs) > 3: r = rot(f, angs[3]) @ r
                # Compose after the parent: x -> R(r(x-J)+J)+T
                T = R @ (J[i] - r @ J[i]) + T; R = R @ r; mats.append((R.copy(), T.copy()))
            w = [W[0] * (1 - W[1]), W[1] * (1 - W[2]), W[2]]
            # W are nested: W[2] <= W[1] <= W[0]
            acc = s.v * ident[:, None]
            for (r, tt), wi in zip(mats, w): acc += (s.v @ r.T + tt) * wi[:, None]
            tot = ident + w[0] + w[1] + w[2]; acc /= tot[:, None]; m = W[0] > 0; out[m] = acc[m]
        return out
    def weights(s):
        """Bone heat on the closed body, then a twist share on the forearm."""
        arm = bpy.data.armatures.new('rig'); ao = bpy.data.objects.new('rig', arm); bpy.context.collection.objects.link(ao); bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
        J = {k: v[0] for k, v in s.J.items()}; H = s.H; f, t, n = s.palm; fd = s.J['footL'][1][:, 2]; bones = {'pelvis': (J['pelvis'] - [0, .03, 0], J['spine'] - [0, .03, 0]), 'spine': (J['spine'] - [0, .03, 0], [0, .69 * H, 0]), 'chest': ([0, .69 * H, 0], J['neck']), 'neck': (J['neck'], J['head']), 'head': (J['head'], [0, .985 * H, J['head'][2]])}
        for sd, g in (('L', 1), ('R', -1)):
            m = np.array([g, 1, 1]); bones |= {'up' + sd: (J['upL'] * m, s.elbow * m), 'fore' + sd: (s.elbow * m, s.wrist * m), 'hand' + sd: (s.wrist * m, (s.F['middle'][0] + f * .03) * m), 'thigh' + sd: (J['thighL'] * m, J['shinL'] * m), 'shin' + sd: (J['shinL'] * m, s.ankle * m), 'foot' + sd: (s.ankle * m, (s.ankle + fd * .15 - np.array([0, .06, 0])) * m)}
        for b, (p, q) in bones.items(): e = arm.edit_bones.new(b); e.head, e.tail = Vector(p), Vector(q)
        bpy.ops.object.mode_set(mode='OBJECT'); set_co(s.obj.data, s.v); bpy.ops.object.select_all(action='DESELECT'); s.obj.select_set(True); ao.select_set(True); bpy.context.view_layer.objects.active = ao; bpy.ops.object.parent_set(type='ARMATURE_AUTO')
        W = np.zeros((len(s.v), len(BONES))); gi = {g.index: BONES.index(g.name) for g in s.obj.vertex_groups}
        for vtx in s.obj.data.vertices:
            for g in vtx.groups: W[vtx.index, gi[g.group]] = g.weight
        bad = W.sum(1) < 1e-4; print(s.sex, 'heat left', int(bad.sum()))
        if bad.any():
            from mathutils.kdtree import KDTree
            ok = np.where(~bad)[0]; t2 = KDTree(len(ok)); [t2.insert(Vector(s.v[i]), int(i)) for i in ok]; t2.balance()
            for i in np.where(bad)[0]: W[i] = W[t2.find(Vector(s.v[i]))[1]]
        for sd, g in (('L', 1), ('R', -1)):
            fo, tw = BONES.index('fore' + sd), BONES.index('twist' + sd); m = np.array([g, 1, 1]); a, b = s.elbow * m, s.wrist * m; d = b - a; u = ((s.v - a) @ d) / d.dot(d); k = smooth(.2, .95, u); W[:, tw] = W[:, fo] * k; W[:, fo] *= 1 - k
        # Everything above the jaw line is rigid with the head.
        W /= W.sum(1)[:, None]; W = (W + W[s.mir][:, [BONES.index(b[:-1] + {'L': 'R', 'R': 'L'}[b[-1]]) if b[-1] in 'LR' and b[:-1] in ('up', 'fore', 'twist', 'hand', 'thigh', 'shin', 'foot') else BONES.index(b) for b in BONES]]) / 2
        s.obj.parent = None; [s.obj.modifiers.remove(m) for m in list(s.obj.modifiers)]; s.obj.vertex_groups.clear(); bpy.data.objects.remove(ao); s.W = W; return W
    def rest(s):
        """bone -> 4x4 rest matrix; right side mirrored through x (a proper rotation again after flipping the x column)."""
        o = {}
        for b in BONES:
            l = b[:-1] + 'L' if b[-1] == 'R' and b not in s.J else b; p, r = s.J[l]
            if l != b: F = np.diag([-1., 1, 1]); p = p * [-1, 1, 1]; r = F @ r @ F
            m = np.eye(4); m[:3, :3] = r; m[:3, 3] = p; o[b] = m
        return o
RELAX = {'index': (12, 16, 9), 'middle': (17, 20, 11), 'ring': (20, 23, 13), 'little': (22, 24, 13), 'thumb': (8, 8, 8)}
GRIP = {'index': (66, 72, 38), 'middle': (70, 78, 42), 'ring': (72, 80, 44), 'little': (72, 80, 42), 'thumb': (26, 22, 26)}
TRIG = {**GRIP, 'index': (34, 34, 16)}

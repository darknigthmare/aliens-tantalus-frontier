"""Garments cut from the body surface, then draped with Blender's cloth solver so the folds come from gravity and slack."""
from human_rig import *
def patch(name, v, faces, keep, slot, uv=None):
    """Sub-mesh of the vertices in keep. Returns object and the original index of each vertex."""
    F = [f for f in faces if all(keep[i] for i in f)]; used = np.unique([i for f in F for i in f]); idx = -np.ones(len(v), int); idx[used] = np.arange(len(used))
    return mesh(name, v[used], [tuple(int(idx[i]) for i in f) for f in F], slot, True), used
def normals(o): me = o.data; n = np.empty(len(me.vertices) * 3); me.vertex_normals.foreach_get('vector', n); return n.reshape(-1, 3)
def relax(o, a, n=1, k=.5, mask=None):
    e = np.array([d.vertices[:] for d in o.data.edges]); c = np.bincount(e.ravel(), minlength=len(a))[:, None]
    for _ in range(n):
        s = np.zeros_like(a); np.add.at(s, e[:, 0], a[e[:, 1]]); np.add.at(s, e[:, 1], a[e[:, 0]]); d = (s / np.maximum(1, c) - a) * k; a = a + (d if mask is None else d * mask[:, None])
    return a
def boundary(o):
    c = {}
    for p in o.data.polygons:
        for k in p.edge_keys: c[k] = c.get(k, 0) + 1
    b = np.zeros(len(o.data.vertices), bool)
    for k, n in c.items():
        if n == 1: b[list(k)] = True
    return b
def drape(o, body, pins, slack=.06, frames=28, mass=.35, bend=1.2, thick=.004, gravity=-9.81):
    """slack: how much larger than its starting shape the fabric wants to be. pins: 0..1 per vertex."""
    sc = bpy.context.scene; sc.gravity = (0, gravity, 0); sc.frame_start = 1; sc.frame_end = frames + 1
    if not body.modifiers.get('col'): c = body.modifiers.new('col', 'COLLISION'); body.collision.thickness_outer = thick; body.collision.cloth_friction = 12
    g = o.vertex_groups.new(name='pin')
    for i, w in enumerate(pins):
        if w > 0: g.add([i], float(w), 'REPLACE')
    m = o.modifiers.new('cloth', 'CLOTH'); q = m.settings; q.quality = 6; q.mass = mass; q.tension_stiffness = 25; q.compression_stiffness = 12; q.shear_stiffness = 8; q.bending_stiffness = bend; q.tension_damping = 12; q.compression_damping = 12; q.shear_damping = 8; q.air_damping = 2; q.vertex_group_mass = 'pin'; q.pin_stiffness = 1; q.shrink_min = -slack; m.collision_settings.distance_min = thick; m.collision_settings.collision_quality = 3; m.collision_settings.use_self_collision = False; m.point_cache.frame_end = frames + 1
    for f in range(1, frames + 2): sc.frame_set(f)
    apply(o); o.vertex_groups.clear(); sc.frame_set(1); return o
def outside(o, body, d):
    """Push anything that ended under the skin back out."""
    from mathutils.bvhtree import BVHTree
    t = BVHTree.FromPolygons([v.co for v in body.data.vertices], [p.vertices[:] for p in body.data.polygons]); a = co(o.data)
    for i, p in enumerate(a):
        l, n, _, _ = t.find_nearest(Vector(p)); h = (Vector(p) - l).dot(n)
        if h < d: a[i] = np.array(l + n * d) if h < -.002 else p + np.array(n) * (d - h)
    set_co(o.data, a); return o

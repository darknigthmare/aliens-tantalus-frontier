"""Shared Blender (bpy) helpers for the USCM 3D models. Run with a Python that has the bpy wheel:
   python tools/spee-assets/build_<name>.py [--preview DIR]
Axes in this file are the game's: x right side of the screen at yaw 0 is -X, y up, +z forward, metres.
to_blender() converts at the end, and the glTF exporter converts back."""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, noise

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'models')
PREVIEW = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
# Preview colours only: in the game each slot name picks its own surface shader.
COLORS = {'hull': (.10, .10, .075), 'hull2': (.07, .07, .055), 'dark': (.02, .021, .023), 'gun': (.03, .032, .035), 'rubber': (.012, .012, .012), 'steel': (.25, .26, .27), 'glass': (.03, .045, .05), 'lamp': (1, .95, .8), 'red': (.45, .04, .03), 'yellow': (.6, .38, .03), 'white': (.6, .6, .57), 'brass': (.4, .27, .08), 'armor': (.09, .10, .065), 'web': (.07, .066, .045), 'cloth': (.12, .12, .08), 'skin': (.55, .33, .24), 'interior': (.25, .36, .28)}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def material(name):
    m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes.get('Principled BSDF'); c = COLORS.get(name, (.3, .3, .3))
        b.inputs['Base Color'].default_value = (*c, 1)
        b.inputs['Roughness'].default_value = .25 if name in ('glass',) else .6
        b.inputs['Metallic'].default_value = .8 if name in ('steel', 'gun', 'brass') else 0
        if name == 'lamp': b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = 4
    return m

def mesh(name, verts, faces, slot, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(material(slot))
    if smooth: me.shade_smooth()
    return o

def place(o, pos=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    from mathutils import Euler
    o.matrix_world = Matrix.LocRotScale(Vector(pos), Euler(rot, 'XYZ'), Vector(scale)); return o

def bevel(o, w=.01, seg=2, angle=35):
    m = o.modifiers.new('bevel', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(angle); m.harden_normals = False; return o

def box(name, size, slot, pos=(0, 0, 0), rot=(0, 0, 0), bev=.01, seg=2):
    x, y, z = [s / 2 for s in size]
    o = mesh(name, [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], slot)
    if bev: bevel(o, bev, seg)
    return place(o, pos, rot)

def prism(name, outline, depth, slot, axis='x', pos=(0, 0, 0), rot=(0, 0, 0), bev=.01, seg=2, taper=None):
    """Extrude a 2D outline. axis 'x': outline is (z, y); 'y': (x, z); 'z': (x, y). taper: scale of the +axis cap."""
    n = len(outline); V = []
    for k in (-1, 1):
        for a, b in outline:
            if taper is not None and k == 1: a, b = a * taper, b * taper
            V.append({'x': (k * depth / 2, b, a), 'y': (a, k * depth / 2, b), 'z': (a, b, k * depth / 2)}[axis])
    o = mesh(name, V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], slot)
    if bev: bevel(o, bev, seg)
    return place(o, pos, rot)

def cyl(name, r, h, slot, pos=(0, 0, 0), rot=(0, 0, 0), n=32, r2=None, bev=0, axis='y'):
    r2 = r if r2 is None else r2; V = []
    for k, q in ((-1, r), (1, r2)):
        for i in range(n):
            a = i / n * math.tau; c, s = q * math.cos(a), q * math.sin(a)
            V.append({'y': (c, k * h / 2, s), 'x': (k * h / 2, c, s), 'z': (c, s, k * h / 2)}[axis])
    o = mesh(name, V, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], slot)
    if bev: bevel(o, bev, 2)
    o.data.shade_smooth(); sharp(o); return place(o, pos, rot)

def lathe(name, profile, slot, pos=(0, 0, 0), rot=(0, 0, 0), n=40, axis='y', scale=(1, 1, 1)):
    """profile: [(radius, height)...] turned round the axis; closed at both ends."""
    V = []
    for r, h in profile:
        for i in range(n):
            a = i / n * math.tau; c, s = r * math.cos(a), r * math.sin(a); V.append({'y': (c, h, s), 'x': (h, c, s), 'z': (c, s, h)}[axis])
    F = [tuple(range(n)), tuple(range(len(V) - 1, len(V) - n - 1, -1))]
    for k in range(len(profile) - 1): F += [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for i in range(n)]
    o = mesh(name, V, F, slot, True); sharp(o); return place(o, pos, rot, scale)

def loft(name, rings, slot, closed=True, cap=True, smooth=True):
    """rings: lists of the same number of (x,y,z) points."""
    n = len(rings[0]); V = [p for r in rings for p in r]; F = []
    for k in range(len(rings) - 1):
        for i in range(n if closed else n - 1): F.append((k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i))
    if cap and closed: F += [tuple(range(n)), tuple(range(len(V) - 1, len(V) - n - 1, -1))]
    o = mesh(name, V, F, slot, smooth); sharp(o); return o

def tube(name, pts, r, slot, n=10, smooth=2):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = max(1, n // 4); c.resolution_u = 6 if smooth else 1; c.use_fill_caps = True
    s = c.splines.new('NURBS' if smooth else 'POLY'); s.points.add(len(pts) - 1)
    for q, p in zip(s.points, pts): q.co = (*p, 1)
    if smooth: s.use_endpoint_u = True; s.order_u = min(3, len(pts))
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    q = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(q); me.materials.clear(); me.materials.append(material(slot)); me.shade_smooth(); return q

def sharp(o, deg=38):
    bm = bmesh.new(); bm.from_mesh(o.data)
    for e in bm.edges: e.smooth = not (len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(deg))
    bm.to_mesh(o.data); bm.free(); return o

def cut(o, cutter, op='DIFFERENCE'):
    m = o.modifiers.new('bool', 'BOOLEAN'); m.object = cutter; m.operation = op; m.solver = 'EXACT'; apply(o); bpy.data.objects.remove(cutter); return o

def apply(o):
    d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d), depsgraph=d); o.modifiers.clear(); o.data = me; return o

def mirror(o, axis=0):
    """A mirrored copy across the axis, with the winding put right."""
    apply(o); q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q)
    s = [1, 1, 1]; s[axis] = -1; q.matrix_world = Matrix.Diagonal((*s, 1)) @ o.matrix_world; return q

def join(objs, name, weighted=True):
    """Bake transforms and modifiers, merge into one object. One primitive per material slot after export."""
    bm = bmesh.new(); mats = []
    for o in objs:
        apply(o); me = o.data; idx = []
        for m in me.materials:
            if m not in mats: mats.append(m)
            idx.append(mats.index(m))
        me = me.copy(); me.transform(o.matrix_world)
        if o.matrix_world.determinant() < 0: me.flip_normals()
        a = len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table()
        for f in bm.faces[a:]: f.material_index = idx[f.material_index] if f.material_index < len(idx) else 0
        bpy.data.objects.remove(o)
    out = bpy.data.meshes.new(name); bm.to_mesh(out); bm.free()
    for m in mats: out.materials.append(m)
    q = bpy.data.objects.new(name, out); bpy.context.collection.objects.link(q)
    if weighted: w = q.modifiers.new('wn', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 60; apply(q)
    return q

def occlusion(o, dist=.6, rays=40, floor=None, strength=1.0, others=()):
    """Vertex ambient occlusion in the 'Color' attribute (white = open)."""
    from mathutils.bvhtree import BVHTree
    V, F = [], []
    for q in (o, *others):
        a = len(V); V += [q.matrix_world @ v.co for v in q.data.vertices]; F += [[a + i for i in p.vertices] for p in q.data.polygons]
    t = BVHTree.FromPolygons(V, F); D = []
    for i in range(rays):
        z = 1 - (i + .5) / rays; a = i * 2.39996; r = math.sqrt(1 - z * z); D.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    me = o.data; ca = me.color_attributes.get('Color') or me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER'); me.color_attributes.render_color_index = 0; cache = {}
    buf = [0.0] * (len(me.loops) * 3); me.corner_normals.foreach_get('vector', buf); vi = [0] * len(me.loops); me.loops.foreach_get('vertex_index', vi); P = [v.co.copy() for v in me.vertices]; cols = []
    for li, v0 in enumerate(vi):
        n = Vector(buf[li * 3:li * 3 + 3]); k = (v0, round(n.x, 1), round(n.y, 1), round(n.z, 1))
        if k not in cache:
            p = P[v0] + n * .002; q = n.to_track_quat('Z', 'Y'); w = s = 0
            for d in D:
                r = q @ d; c = d.z; w += c; h = t.ray_cast(p, r, dist)
                if h[0]: s += c * (1 - h[3] / dist) ** .6
                elif floor is not None and r.y < 0 and (p.y - floor) / -r.y < dist: s += c * .5
            cache[k] = max(.08, 1 - strength * s / w)
        a = cache[k]; cols += (a, a, a, 1)
    ca.data.foreach_set('color', cols)
    return o

def box_uv(o, scale=1.0):
    """Box-projected UVs in metres so surface maps keep their real size."""
    me = o.data; uv = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        n = p.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; u, v = ((c.z, c.y), (c.x, c.z), (c.x, c.y))[a]; uv.data[li].uv = (u * scale, v * scale)
    return o

TO_BLENDER = Matrix.Rotation(math.pi / 2, 4, 'X')
def export(objs, name, **kw):
    os.makedirs(OUT, exist_ok=True)
    for o in bpy.data.objects: o.select_set(False)
    for o in objs:
        if o.parent is None: o.matrix_world = TO_BLENDER @ o.matrix_world
        o.select_set(True)
    p = os.path.join(OUT, name + '.glb')
    a = dict(filepath=p, export_format='GLB', use_selection=True, export_apply=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT', export_image_format='AUTO', export_animations=False, export_yup=True); a.update(kw)
    bpy.ops.export_scene.gltf(**a)
    for o in objs:
        if o.parent is None: o.matrix_world = TO_BLENDER.inverted() @ o.matrix_world
    tri = sum(len(p.vertices) - 2 for o in objs if o.type == 'MESH' for p in o.data.polygons); print('EXPORT', name, tri, 'tri', os.path.getsize(p) // 1024, 'KB')

def render(path, eye, target=(0, 1, 0), fov=30, size=(900, 600), samples=24, bg=.5):
    """Cycles CPU still in game axes. Keep samples low: this is only to judge shapes."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = size; sc.render.filepath = path; sc.view_settings.view_transform = 'AgX'
    cam = bpy.data.objects.get('cam') or bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    if cam.name not in sc.collection.objects: sc.collection.objects.link(cam)
    sc.camera = cam; cam.data.angle = math.radians(fov); cam.data.clip_end = 500; e, t = Vector(eye), Vector(target); z = (e - t).normalized(); x = Vector((0, 1, 0)).cross(z).normalized(); y = z.cross(x)
    cam.matrix_world = Matrix(((x.x, y.x, z.x, e.x), (x.y, y.y, z.y, e.y), (x.z, y.z, z.z, e.z), (0, 0, 0, 1)))
    if not bpy.data.objects.get('sun'):
        for n, d, en in (('sun', (-.5, -1, -.6), 3.2), ('rim', (.8, -.5, .7), 1.4)):
            l = bpy.data.lights.new(n, 'SUN'); l.energy = en; l.angle = .15; q = bpy.data.objects.new(n, l); sc.collection.objects.link(q); q.matrix_world = Vector(d).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (bg, bg, bg, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    bpy.ops.render.render(write_still=True); print('RENDER', path)

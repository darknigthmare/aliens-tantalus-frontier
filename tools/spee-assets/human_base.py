"""Loads the CC0 body meshes (Blender Studio, Human Base Meshes v1.4.1, CC0 1.0) in game axes, multires baked at a chosen level."""
from lib import *
import glob, numpy as np
SRC = os.environ.get('HUMAN_BASE_MESHES') or (glob.glob(os.path.join(HERE, '..', '..', '..', 'hbm', '*', 'human_base_meshes_bundle.blend')) or [''])[0]
# File axes: x = the body's left, -y = front, z up. Game axes: +z front, y up, body's left = +x.
AX = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))
def load_bodies(level=1):
    with bpy.data.libraries.load(SRC, link=False) as (a, b): b.objects = [n for n in a.objects if n.startswith(('GEO-body_male_realistic', 'GEO-body_female_realistic'))]
    out = {}
    for o in b.objects: bpy.context.collection.objects.link(o); o.parent = None
    bpy.context.view_layer.update(); root = {k: bpy.data.objects[f'GEO-body_{k}_realistic'].matrix_world.translation.copy() for k in ('male', 'female')}
    for o in list(b.objects):
        k = 'female' if 'female' in o.name else 'male'; part = 'eyeL' if o.name.endswith('.eye.L') else 'eyeR' if o.name.endswith('.eye.R') else 'body'
        for m in list(o.modifiers):
            if m.type == 'MULTIRES': m.levels = level
            else: o.modifiers.remove(m)
        apply(o); me = o.data; me.transform(AX @ Matrix.Translation(-root[k]) @ o.matrix_world); o.matrix_world = Matrix(); o.name = f'{k}-{part}'; out[k, part] = o
        me.materials.clear(); me.materials.append(material('skin' if part == 'body' else 'white'))
    return out
def co(me): a = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def set_co(me, a): me.vertices.foreach_set('co', a.ravel()); me.update()

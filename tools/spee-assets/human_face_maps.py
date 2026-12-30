"""python tools/spee-assets/human_face_maps.py <male|female> CACHE.blend — paints models/face-<sex>-{a,b,n}.webp from the sculpted head."""
from human_head import *
from PIL import Image
def main(sex, cache, size=1024):
    d = restore(sex, cache); b = d.b; h = load_bodies(3)[sex, 'body']; raw = co(h.data); hv = raw * b.k; hv[:, 1] -= raw[:, 1].min() * b.k; me = b.obj.data; uv = np.empty(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); tri = []
    for p in me.polygons:
        q = uv[list(p.loop_indices)]; tl = np.floor(q.mean(0)).astype(int); vi = list(p.vertices)
        if tl[0] == 0 and tl[1] == 2: q = q - [0, 2]; tri += [((vi[0], vi[i], vi[i + 1]), (q[0], q[i], q[i + 1])) for i in range(1, len(vi) - 1)]
    keep = (hv[:, 1] > b.eye[1] - .24) & (hv[:, 0] > -.01); hf = [tuple(p.vertices) for p in h.data.polygons if keep[p.vertices[0]]]; n = normals(h); a, c, nm = paint(b, tri, (hv, hf, n), size)
    img = lambda x: Image.fromarray((np.clip(x, 0, 1) * 255).round().astype('uint8')[::-1]); os.makedirs(OUT, exist_ok=True)
    for q, x in (('a', a[..., :3]), ('b', c), ('n', nm * .5 + .5)): img(x).save(os.path.join(OUT, f'face-{sex}-{q}.webp'), quality=92, method=6)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])

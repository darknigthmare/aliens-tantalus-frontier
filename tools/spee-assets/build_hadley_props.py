"""Colony furniture, original designs of this project: the frontier settlement of Calder Flats.
Nothing here copies a film prop. Shared look: one clipped corner on every casing, an orange band low on the body, a badge of three rising discs.
   python build_hadley_props.py [ids...] [--preview DIR]      wall units: back at z=0, bays of 2.5 m run along X and butt end to end."""
from colony_parts import *
from build_colony import beam3
from build_apc import bolts, bar
import random

BAY = 2.5
FR = lambda o, P: Wall(o, (1, 0, 0), (0, 1, 0), P)                      # faces +Z
TOP = lambda o, P: Wall(o, (1, 0, 0), (0, 0, -1), P)                    # faces +Y
SIDE = lambda o, s, P: Wall(o, (0, 0, -s), (0, 1, 0), P)                # faces +X (s=1) or -X (s=-1)
def bx(P, w, h, d, slot, x, y, z, bev=.008, rot=(0, 0, 0)): P.append(box('b', (w, h, d), slot, (x, y, z), rot, bev=bev, seg=1)); return P[-1]
def rod(P, slot, r, *p, n=8, smooth=0): P.append(tube('t', list(p), r, slot, n, smooth))
def cy(P, r, h, slot, x, y, z, axis='y', n=20, r2=None, bev=0): P.append(cyl('c', r, h, slot, (x, y, z), n=n, r2=r2, bev=bev, axis=axis)); return P[-1]
def la(P, prof, slot, x=0, y=0, z=0, n=24, axis='y', rot=(0, 0, 0)): P.append(lathe('l', prof, slot, (x, y, z), rot, n=n, axis=axis)); return P[-1]
def hoop(P, prof, *a, **k):
    """Lathe without its end discs: an open ring one can see through. Repeat the first point last to close the section."""
    o = la(P, prof, *a, **k); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if len(f.verts) > 4], context='FACES_ONLY')
    if prof[0] == prof[-1]: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free(); return sharp(o)
def clip(w, h, c, u=0, v=0): return [(u - w / 2, v), (u + w / 2, v), (u + w / 2, v + h - c), (u + w / 2 - c, v + h), (u - w / 2, v + h)]
def case(P, w, h, d, slot, x=0, y=0, z=0, c=.08, bev=.012): P.append(prism('k', clip(w, h, c), d, slot, 'z', (x, y, z), bev=bev, seg=2)); return P[-1]
def badge(f, u, v, s=.03, slot='orange', n=0):
    for i in range(3): f.poly([(u + i * s * 1.25 + s * .5 * math.cos(a * .5236), v + i * s * .6 + s * .5 * math.sin(a * .5236)) for a in range(12)], n, n + .003, slot, 0)
def words(f, s, u, v, h, slot='white', n=.001, thick=.002, center=True):
    """Lettering as thin solid type lying on the wall frame f."""
    c = bpy.data.curves.new('w', 'FONT'); c.body = s; c.size = h * 1.4; c.extrude = thick; c.resolution_u = 2; c.align_x = 'CENTER' if center else 'LEFT'
    o = bpy.data.objects.new('w', c); bpy.context.collection.objects.link(o); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    o = bpy.data.objects.new('w', me); bpy.context.collection.objects.link(o); me.materials.clear(); me.materials.append(lib.material(slot)); p = f.at(u, v, n)
    o.matrix_world = Matrix(((f.r.x, f.u.x, f.n.x, p.x), (f.r.y, f.u.y, f.n.y, p.y), (f.r.z, f.u.z, f.n.z, p.z), (0, 0, 0, 1))); return f.add(o)
def keys(f, u, v, nx, ny, p, slot='white', odd='orange', n=0, s=.7):
    for i in range(nx):
        for j in range(ny): f.box(u + (i - (nx - 1) / 2) * p, v + (j - (ny - 1) / 2) * p, p * s, p * s, n, n + .006, odd if (i * 3 + j * 5) % 7 == 3 else slot, 0)
def trace(f, u, v, w, h, slot='lamp', n=0, k=5):
    """Invented read-out: bars of varied length."""
    for i in range(k): q = w * (.35 + .6 * abs(math.sin(i * 2.3 + w * 9))); f.box(u - w / 2 + q / 2, v + h / 2 - (i + .5) * h / k, q, h / k * .3, n, n + .001, slot, 0)
def screws(f, pts, r=.006, slot='steel', n=0): f.add(bolts('v', [f.at(u, v, n) for u, v in pts], f.n, r, slot, r * .8))
def corners(w, h, u=0, v=0): return [(u + a * w / 2, v + b * h / 2) for a in (-1, 1) for b in (-1, 1)]
def feet(P, w, d, x=0, z=0, r=.025, h=.03): [cy(P, r, h, 'rubber', x + a * w / 2, h / 2, z + b * d / 2, n=12) for a in (-1, 1) for b in (-1, 1)]
def wheel(P, r, w, x, y, z, slot='rubber', rim='steel', spokes=5):
    la(P, [(r * .72, -w / 2), (r * .93, -w / 2), (r, -w * .28), (r, w * .28), (r * .93, w / 2), (r * .72, w / 2), (r * .7, 0)], slot, x, y, z, 32, 'x'); la(P, [(r * .22, -w * .62), (r * .24, 0), (r * .22, w * .62)], rim, x, y, z, 16, 'x')
    for i in range(spokes): a = i * math.tau / spokes; bar_ = bar('sp', (x, y, z), (x, y + r * .74 * math.sin(a), z + r * .74 * math.cos(a)), w * .4, r * .16, rim, 0, (1, 0, 0)); P.append(bar_)

# ---- corridors ----
def child_trike():
    """Colony-made child's trike cut from pipe and pump parts: equal wheels, ribbed tank seat, cargo tray behind."""
    P = []; r = .15; la(P, [(.02, -.2), (.075, -.17), (.095, -.06), (.095, .08), (.07, .17), (.02, .2)], 'yellow', 0, .33, -.08, 24, 'z'); [la(P, [(.096, -.008), (.102, 0), (.096, .008)], 'orange', 0, .33, z, 24, 'z') for z in (-.16, -.05, .06)]
    P.append(loft('s', [[(x * w, y + e, z) for x, y in ((-1, .0), (-.6, .035), (.6, .035), (1, 0), (.6, -.02), (-.6, -.02))] for z, w, e in ((-.24, .1, .5), (-.2, .13, .455), (-.08, .12, .43), (.06, .06, .435))], 'rubber')); rod(P, 'steel', .014, (0, .33, .1), (0, .4, .2), (0, .42, .25)); rod(P, 'steel', .014, (0, .27, -.2), (0, r, -.33)); rod(P, 'steel', .013, (-.21, r, -.33), (.21, r, -.33))
    bx(P, .26, .015, .2, 'steel', 0, .3, -.36, .003); [bx(P, .26, .07, .012, 'yellow', 0, .335, z, .003) for z in (-.46, -.26)]; [bx(P, .012, .07, .2, 'yellow', x, .335, -.36, .003) for x in (-.13, .13)]; f = FR((0, .335, -.467), P); la(P, [(.0, 0), (.028, .003), (.03, .014), (.012, .02)], 'red', .07, .335, -.466, 12, 'z', (0, math.pi, 0))
    [P.append(bar('br', (x, .3, -.36), (x, r, -.33), .02, .008, 'steel')) for x in (-.1, .1)]; out = []
    F = []; rod(F, 'steel', .016, (0, .3, .285), (0, .56, .2)); [rod(F, 'steel', .011, (x * .3, .32, .28), (x, .3, .285), (x, r, .33)) for x in (-.05, .05)]; rod(F, 'steel', .012, (-.2, .6, .13), (-.09, .57, .19), (.09, .57, .19), (.2, .6, .13), smooth=1); [cy(F, .017, .09, 'orange', x, .6, .13, 'x', 12) for x in (-.21, .21)]
    la(F, [(0.01, -.02), (.03, -.02), (.042, .015), (.036, .018), (.03, .006), (.005, .004)], 'steel', 0, .5, .245, 18, 'z'); la(F, [(.029, 0), (.01, .012)], 'lamp', 0, .5, .252, 14, 'z')
    W = []; wheel(W, r, .05, 0, r, .33); [W.append(bar('cr', (s * .06, r, .33), (s * .06, r + s * .07, .33), .012, .014, 'steel')) for s in (-1, 1)]; [bx(W, .07, .018, .05, 'rubber', s * .1, r + s * .075, .33) for s in (-1, 1)]
    out.append(finish(P, 'frame', floor=0, dist=.2)); out.append(finish(F, 'steering', (0, .43, .243), dist=.2)); out.append(finish(W, 'wheel_front', (0, r, .33), dist=.15))
    for s, n in ((1, 'wheel_l'), (-1, 'wheel_r')): W = []; wheel(W, r * .9, .05, s * .2, r, -.33); out.append(finish(W, n, (s * .2, r, -.33), dist=.15))
    return out

def barricade():
    """Emergency barrier of welded scrap across a 2.5 m corridor: deck plates, bed frame, shelf uprights, cut pipes, raking props behind."""
    P = []; R = random.Random(7)
    for i, (x, y, w, h, a, k) in enumerate(((-.72, .5, 1.0, .95, .03, 'clad'), (.3, .48, 1.05, .9, -.05, 'hull2'), (.98, .75, .52, 1.4, .04, 'hull'), (-.78, 1.5, .9, .95, -.06, 'hull2'), (.12, 1.45, .95, 1.0, .05, 'clad'), (.95, 1.75, .6, .7, -.08, 'steel'))):      # back layer: no gap to crawl through
        f = Wall((x, y, -.045 - .012 * (i % 3)), (math.cos(a), math.sin(a), 0), (-math.sin(a), math.cos(a), 0), P); f.poly(clip(w, h, .1, 0, -h / 2), 0, .01, k, .002); screws(f, corners(w * .88, h * .85), .012, n=.01); f.ring(clip(w * .8, h * .76, .1, 0, -h * .38), .03, .01, .018, k, .008)
    for i in range(7):
        w, h = R.uniform(.55, .95), R.uniform(.4, .75); x, y, a, z = R.uniform(-.85, .85), .3 + i * .26, R.uniform(-.28, .28), R.uniform(-.03, .05); f = Wall((x, y, z), (math.cos(a), math.sin(a), 0), (-math.sin(a), math.cos(a), 0), P); s = ('hull', 'clad', 'steel', 'orange', 'hull2', 'white', 'clad')[i]
        f.poly([(-w / 2, -h / 2), (w / 2, -h / 2 + R.uniform(0, .08)), (w / 2 - R.uniform(0, .1), h / 2), (-w / 2 + .06, h / 2 - R.uniform(0, .07))], 0, .014, s, .003); screws(f, corners(w * .8, h * .75), .012, n=.014)
        if i % 3 == 0: f.corr(-w * .4, -h * .35, w * .4, h * .35, s, .1, .02, .016)
        if i == 4: words(f, 'KEEP OUT', 0, -.05, .13, 'yellow', .015)
        for k in range(14): p = f.at(-w / 2 + w * k / 13, -h / 2 + .01, .016); P.append(box('wd', (.045, .016, .014), 'dark', p, (0, 0, a + R.uniform(-.3, .3)), bev=.004, seg=1))      # weld bead
    for x, a in ((-1.12, .05), (-.4, -.1), (.35, .08), (1.1, -.04)): f = Wall((x, 1.05, -.06), (math.cos(a), math.sin(a), 0), (-math.sin(a), math.cos(a), 0), P); f.box(0, 0, .07, 2.1, -.03, .03, 'steel', .006); [f.box(0, -.95 + k * .1, .025, .05, .03, .032, 'dark', 0) for k in range(20)]
    for y, a in ((.55, .06), (1.25, -.12), (1.85, .04)): P.append(beam3((-1.25, y - a, .09), (1.25, y + a, .09), .09, .05, 'hull2', .006))
    for x in (-.85, .1, .9): P.append(beam3((x, 1.6, -.1), (x + .08, .03, -.95), .07, .07, 'orange', .006)); bx(P, .22, .02, .2, 'steel', x + .08, .01, -.95, .003); screws(TOP((x + .08, .02, -.95), P), corners(.16, .14), .01)
    rod(P, 'steel', .02, (-1.2, 1.5, .13), (-1.2, 2.12, .13), (-.1, 2.12, .13), (-.1, 1.5, .13)); [rod(P, 'steel', .008, (-1.2 + k * .11, 1.52, .13), (-1.2 + k * .11, 2.12, .13), n=6) for k in range(1, 10)]; [rod(P, 'steel', .008, (-1.2, 1.55 + k * .11, .137), (-.1, 1.55 + k * .11, .137), n=6) for k in range(5)]
    rod(P, 'rubber', .02, (1.2, 1.9, .1), (.9, 1.3, .16), (.5, 1.5, .15), (.2, .9, .13), smooth=1); return [finish(P, 'barricade', floor=0, dist=.35)]

def settlement_sign():
    """Town sign of Calder Flats: folded steel board on two pump-pipe posts, wind scoops, population on hung tiles."""
    P = []; [rod(P, 'steel', .06, (x, 0, 0), (x, 3.0, 0), n=16) for x in (-1.55, 1.55)]
    for x in (-1.55, 1.55): la(P, [(.24, 0), (.24, .03), (.09, .05), (.075, .2)], 'concrete', x, 0, 0, 20); la(P, [(.062, 0), (.09, .02), (.09, .05), (.02, .1)], 'orange', x, 2.98, 0, 18); screws(TOP((x, .03, 0), P), corners(.26, .26), .016); P.append(beam3((x, .1, -.1), (x, 1.5, -.02), .05, .05, 'steel'))
    q = [(-1.75, 1.15), (1.75, 1.15), (1.75, 2.45), (1.4, 2.8), (-1.75, 2.8)]; f = FR((0, 0, .07), P); f.poly(q, 0, .05, 'hull', .012); f.ring(q, .05, .05, .075, 'steel', .01); f.poly([(-1.69, 1.21), (1.69, 1.21), (1.69, 1.42), (-1.69, 1.42)], .05, .056, 'orange', 0)
    words(f, 'CALDER FLATS', 0, 2.2, .3, 'white', .052); words(f, 'SURVEY AND WATER WORKS', 0, 1.98, .085, 'yellow', .052); badge(f, -.12, 2.58, .1, 'orange', .05); words(f, 'POPULATION', -.62, 1.64, .12, 'white', .052)
    for i, c in enumerate('0214'): u = .28 + i * .27; f.box(u, 1.7, .23, .3, .055, .075, 'dark', .008); words(f, c, u, 1.62, .18, 'yellow', .077); f.pipe([(u, 1.84, .06), (u, 1.9, .08), (u, 1.9, .05)], .006, 'steel', 6)
    words(f, 'MIND THE WIND', 0, 1.27, .09, 'dark', .058); screws(f, [(x, y) for x in (-1.6, 1.6) for y in (1.3, 1.95, 2.3)], .02, n=.056)
    for y in (1.4, 2.2): bx(P, 3.4, .08, .05, 'steel', 0, y, .04)
    for x in (-1.0, 1.0): rod(P, 'steel', .018, (x, 2.78, .06), (x, 2.98, .12), (x, 2.98, .42), smooth=1); P.append(cyl('lp', .05, .16, 'hull2', (x, 2.95, .45), (.6, 0, 0), n=16, r2=.03)); P.append(cyl('ll', .043, .01, 'lamp', (x, 2.884, .405), (.6, 0, 0), n=16))
    return [finish(P, 'sign', floor=0, dist=.35)]

def wall_terminal():
    """Corridor terminal: portrait tube, side dial and a folding key shelf."""
    P = []; case(P, .5, .82, .16, 'hull', 0, 1.0, .08, .1); f = FR((0, 1.0, .16), P); q = clip(.36, .34, .05, -.02, .4); f.poly(inset(q, -.03), 0, .035, 'hull2', .008, .01); f.ring(q, .02, .03, .05, 'dark', .012); f.poly(inset(q, .02), .03, .036, 'screen', 0); trace(f, -.03, .6, .26, .2, 'lamp', .037, 7)
    f.box(0, .31, .42, .012, 0, .012, 'dark', 0); f.box(-.1, .24, .22, .08, 0, .012, 'dark', .003); f.slats(-.1, .24, .19, .06, 5, 'steel', .012, .006); f.add(cyl('d', .038, .03, 'steel', f.at(.14, .24, .015), n=20, axis='z')); f.box(.14, .262, .006, .026, .03, .033, 'orange', 0); f.box(0, .015, .48, .03, 0, .003, 'orange', 0); badge(f, .12, .775, .02); screws(f, [(-.225, .03 + .74 * i) for i in (0, 1)] + [(.225, .06)], .007)
    for x in (-.15, .15): rod(P, 'rubber', .018, (x, 1.0, .07), (x, .88, .07), (x * 1.2, .8, .02), (x * 1.2, .8, .0), smooth=1)
    Q = []; bx(Q, .44, .03, .2, 'hull2', 0, 1.14, .27, .008); g = TOP((0, 1.155, .27), Q); g.box(-.05, 0, .3, .13, 0, .004, 'dark', 0); keys(g, -.05, 0, 11, 4, .027, 'white', 'orange', .004); keys(g, .16, 0, 2, 4, .03, 'yellow', 'red', 0)
    return [finish(P, 'body', dist=.15), finish(Q, 'shelf', (0, 1.14, .175), dist=.12)]

def intercom():
    """Wall speaker post with hook handset."""
    P = []; case(P, .2, .34, .07, 'orange', 0, 1.25, .035, .05); f = FR((0, 1.25, .07), P); f.box(-.035, .23, .1, .12, 0, .004, 'dark', .002); [f.add(cyl('o', .005, .003, 'steel', f.at(-.07 + i * .0175, .185 + j * .018, .005), n=8, axis='z')) for i in range(5) for j in range(6)]; keys(f, -.035, .09, 3, 3, .03, 'white', 'red', 0); f.box(-.035, .155, .09, .02, 0, .003, 'lamp', 0); badge(f, -.075, .025, .014, 'white')
    for v in (.08, .24): f.box(.062, v, .035, .03, 0, .025, 'dark', .004)
    P.append(loft('h', [[(.062 + a * w, y, .095 + z + b * .014) for a, b in ((-1, -1), (1, -1), (1, .6), (.5, 1), (-.5, 1), (-1, .6))] for y, w, z in ((1.29, .02, .008), (1.31, .024, .012), (1.35, .016, .024), (1.45, .016, .024), (1.49, .024, .012), (1.51, .02, .008))], 'rubber')); c = [(.062 + .013 * math.cos(i * 1.1), 1.28 - i * .0045 - .0, .09 + .013 * math.sin(i * 1.1)) for i in range(46)]; rod(P, 'rubber', .003, *c, (.0, 1.1, .05), (-.03, 1.25, .035), n=6); return [finish(P, 'intercom', dist=.08)]

def beacon_lamp():
    """Alarm beacon in a wire cage; the mirror turns on Y."""
    P = []; la(P, [(.11, 0), (.11, .02), (.085, .03), (.085, .06), (.07, .065)], 'hull2', n=28); screws(TOP((0, .02, 0), P), [(.097 * math.cos(a), .097 * math.sin(a)) for a in (0, 1.57, 3.14, 4.71)], .006); la(P, [(.07, .2), (.075, .205), (.07, .215), (.02, .225)], 'hull2')
    for i in range(6): a = i * math.tau / 6; c, s = math.cos(a), math.sin(a); rod(P, 'steel', .004, (c * .083, .05, s * .083), (c * .088, .13, s * .088), (c * .072, .21, s * .072), n=6)
    hoop(P, [(.09, .125), (.094, .13), (.09, .135), (.085, .13), (.09, .125)], 'steel', n=28); Q = []; cy(Q, .012, .11, 'lamp', 0, .125, 0, n=12); Q.append(loft('m', [[(.045 * math.cos(a), y, .045 * math.sin(a)) for a in [math.pi * (1.1 + .8 * i / 8) for i in range(9)]] + [(.041 * math.cos(a), y, .041 * math.sin(a)) for a in [math.pi * (1.9 - .8 * i / 8) for i in range(9)]] for y in (.085, .17)], 'steel')); cy(Q, .035, .012, 'dark', 0, .078, 0)
    [hoop(P, [(.064, y), (.069, y + .007), (.064, y + .014), (.064, y)], 'red', n=28) for y in (.075, .105, .135, .165)]; return [finish(P, 'base', dist=.06), finish(Q, 'rotor', dist=.04)]

def vent_duct():
    """2.5 m of crawl duct along X with a drop grille at the middle; 0.9 m wide, 0.8 m high, hollow."""
    P = []; w, h, t = .9, .8, .02
    for s in (-1, 1):
        bx(P, BAY, h, t, 'clad', 0, h / 2, s * (w / 2 - t / 2), 0); g = Wall((0, h / 2, s * w / 2), (s, 0, 0), (0, 1, 0), P); [g.beam((-1.15 + k * .575, -.34), (-.65 + k * .575, .34), .03, .012, 'clad', 0, .004) for k in range(4)]; g.box(0, -.3, BAY, .05, 0, .004, 'orange', 0)
        for x in (-1.225, 1.225): bx(P, .05, h + .1, .05, 'steel', x, h / 2, s * (w / 2 + .024), 0); screws(Wall((x, h / 2, s * (w / 2 + .049)), (s, 0, 0), (0, 1, 0), P), [(0, -.32 + k * .16) for k in range(5)], .009)
    bx(P, BAY, t, w - .04, 'clad', 0, h - t / 2, 0, 0); [bx(P, .05, .05, w + .1, 'steel', x, h + .024, 0, 0) for x in (-1.225, 1.225)]; [bx(P, .05, .05, w + .1, 'steel', x, -.024, 0, 0) for x in (-1.225, 1.225)]; [bx(P, .9, t, w - .04, 'clad', s * .8, t / 2, 0, 0) for s in (-1, 1)]; [bx(P, .7, t, .14, 'clad', 0, t / 2, s * .36, 0) for s in (-1, 1)]
    for x in (-.6, .6): rod(P, 'steel', .012, (x, h + .6, -.5), (x, -.03, -.5), (x, -.03, .5), (x, h + .6, .5))
    Q = []; f = Wall((0, -.004, 0), (1, 0, 0), (0, 0, 1), Q); f.ring([(-.37, -.31), (.37, -.31), (.37, .31), (-.37, .31)], .04, 0, .02, 'hull2')
    for i in range(13): Q.append(box('sl', (.66, .004, .045), 'steel', (0, -.012, -.255 + i * .0425), (.6, 0, 0), bev=0))
    [bx(Q, .02, .02, .56, 'steel', x, -.014, 0, 0) for x in (-.16, .16)]; screws(f, corners(.7, .58), .01, n=.02); return [finish(P, 'duct', dist=.4), finish(Q, 'grille', (0, -.01, -.31), dist=.1)]

def shaft_ladder():
    """2.5 m ladder module with grooved rungs and half cage; stacks on Y, 10 rungs at 0.25 m."""
    P = []; [bx(P, .04, BAY, .08, 'yellow', x, BAY / 2, .2, 0) for x in (-.24, .24)]
    for i in range(10): y = .125 + i * .25; rod(P, 'steel', .016, (-.22, y, .2), (.22, y, .2), n=10); [la(P, [(.0165, -.004), (.02, 0), (.0165, .004)], 'steel', x, y, .2, 10, 'x') for x in (-.12, -.06, 0, .06, .12)]
    for y in (.5, 2.0): [bx(P, .03, .06, .17, 'hull2', x, y, .085, 0) for x in (-.24, .24)]; [bx(P, .1, .14, .012, 'hull2', x, y, .006, .002) for x in (-.24, .24)]; [screws(FR((x, y, .012), P), [(0, -.045), (0, .045)], .01) for x in (-.24, .24)]
    A = [math.pi * i / 14 for i in range(15)]
    for y in (.625, 1.875): P.append(loft('hp', [[(r * math.cos(a) * .37, y + e, .22 + r * math.sin(a) * .62) for r, e in ((1, -.025), (1.02, -.025), (1.02, .025), (1, .025))] for a in A], 'steel', smooth=False))
    for k in (3, 5, 7, 9, 11): a = A[k]; bx(P, .03, BAY, .008, 'steel', math.cos(a) * .365, BAY / 2, .22 + math.sin(a) * .612, 0, (0, math.pi / 2 - a, 0))
    return [finish(P, 'ladder', dist=.25)]

def flange(P, slot, r, x, y, z, axis='x', w=.03):
    la(P, [(r, -w), (r * 1.55, -w), (r * 1.55, -w * .1), (r * 1.5, 0), (r * 1.55, w * .1), (r * 1.55, w), (r, w)], slot, x, y, z, 24, axis); R = r * 1.3; pts = [(R * math.cos(i * math.pi / 4), R * math.sin(i * math.pi / 4)) for i in range(8)]
    for s in (-1, 1): n = {'x': (s, 0, 0), 'y': (0, s, 0), 'z': (0, 0, s)}[axis]; P.append(bolts('fb', [{'x': (x + s * w, y + a, z + b), 'y': (x + a, y + s * w, z + b), 'z': (x + a, y + b, z + s * w)}[axis] for a, b in pts], n, r * .13, 'steel', r * .12))
def pipe_valve():
    """2.5 m wall run of three pipes, the big one with a gate valve and gauge."""
    P = []; y = 1.1; rod(P, 'clad', .09, (-1.25, y, .2), (-.24, y, .2), n=24); rod(P, 'clad', .09, (.24, y, .2), (1.25, y, .2), n=24); la(P, [(.09, -.24), (.09, -.18), (.13, -.12), (.15, 0), (.13, .12), (.09, .18), (.09, .24)], 'orange', 0, y, .2, 28, 'x'); [flange(P, 'hull2', .09, x, y, .2) for x in (-.24, .24)]
    rod(P, 'steel', .035, (-1.25, y + .22, .12), (-.3, y + .22, .12), (-.3, y + .42, .12), (.4, y + .42, .12), (.4, y + .22, .12), (1.25, y + .22, .12), n=14); rod(P, 'brass', .02, (-1.25, y - .19, .1), (1.25, y - .19, .1), n=10); [la(P, [(.036, -.02), (.05, -.015), (.05, .015), (.036, .02)], 'steel', x, y + .22, .12, 16, 'x') for x in (-.9, .9)]
    for x in (-.8, .8): bx(P, .06, .62, .03, 'hull2', x, y + .02, .015); [P.append(tube('u', [(x, y + v, .03), (x, y + v, z + r), (x, y + v + 0, z + r)], .008, 'steel', 6, 0)) for v, z, r in ((.0, .2, .09),)]; la(P, [(.091, -.02), (.1, -.02), (.1, .02), (.091, .02)], 'steel', x, y, .2, 24, 'x'); screws(FR((x, y, .03), P), [(0, .28), (0, -.27)], .01)
    la(P, [(.07, .1), (.07, .13), (.045, .15), (.045, .23), (.055, .235), (.055, .25), (.02, .255), (.02, .33)], 'hull2', 0, y, .2, 20, 'z'); cy(P, .014, .09, 'brass', .42, y + .12, .2); la(P, [(.055, -.02), (.06, 0), (.06, .02), (.052, .022)], 'steel', .42, y + .2, .2, 24, 'z'); f = FR((.42, y + .2, .222), P); f.add(cyl('df', .05, .002, 'white', f.at(0, 0, 0), n=24, axis='z')); [f.beam((.036 * math.cos(a), .036 * math.sin(a)), (.046 * math.cos(a), .046 * math.sin(a)), .003, .001, 'dark', .001, 0) for a in [i * .5 - .5 for i in range(9)]]; f.beam((0, 0), (.025, .03), .004, .002, 'red', .001, 0)
    for x in (-.55, .62): f = FR((x, y, .291), P); f.poly([(-.1, -.02), (.05, -.02), (.05, -.045), (.1, 0), (.05, .045), (.05, .02), (-.1, .02)], -.012, .001, 'yellow', 0)
    W = []; R = .17; t = [(R * math.cos(i * math.tau / 24), y + R * math.sin(i * math.tau / 24), .52) for i in range(25)]; rod(W, 'red', .014, *t, n=8); la(W, [(.035, -.025), (.035, .02), (.015, .035)], 'red', 0, y, .52, 16, 'z')
    for i in range(3): a = i * math.tau / 3 + .5; W.append(bar('sp', (0, y, .52), (R * math.cos(a), y + R * math.sin(a), .52), .03, .012, 'red'))
    return [finish(P, 'pipes', dist=.25), finish(W, 'handwheel', (0, y, .52), dist=.12)]

def extinguisher():
    """Twin-bottle extinguisher on a wall cradle."""
    P = []; bx(P, .34, .56, .015, 'hull2', 0, 1.0, .008, .004); f = FR((0, 1.0, .015), P); screws(f, corners(.3, .5), .008)
    for x in (-.075, .075): la(P, [(.03, 0), (.06, .008), (.068, .04), (.068, .36), (.05, .41), (.024, .43), (.024, .46)], 'red', x, .74, .09, 24); la(P, [(.0685, .1), (.0695, .1), (.0695, .24), (.0685, .24)], 'white', x, .74, .09, 24); la(P, [(.069, .06), (.0705, .062), (.0705, .078), (.069, .08)], 'dark', x, .74, .09, 24); cy(P, .02, .03, 'brass', x, 1.215, .09)
    bx(P, .22, .035, .035, 'steel', 0, 1.235, .09); rod(P, 'steel', .009, (-.06, 1.25, .09), (-.06, 1.3, .09), (.06, 1.3, .09), (.06, 1.25, .09), smooth=1); bx(P, .11, .008, .02, 'yellow', .02, 1.275, .1, 0, (0, 0, .12)); rod(P, 'rubber', .012, (.11, 1.235, .09), (.18, 1.2, .1), (.19, .95, .13), (.13, .8, .17), smooth=2); P.append(cyl('nz', .014, .16, 'dark', (.0, .8, .18), (0, 0, 1.57), n=16, r2=.04))
    for y in (.82, 1.05): bx(P, .3, .025, .012, 'steel', 0, y, .162, .003); [bx(P, .012, .025, .15, 'steel', x, y, .09, 0) for x in (-.15, .15)]
    bx(P, .3, .03, .16, 'steel', 0, .725, .09, .004); g = FR((0, 1.03, .16), P); words(FR((0, 1.36, .012), P), 'FIRE', 0, 0, .05, 'white', .003); bx(P, .24, .1, .01, 'red', 0, 1.375, .006, .002); return [finish(P, 'extinguisher', dist=.12)]

def ceiling_light():
    """2.5 m ceiling run: twin-tube trough, sprinkler pipe and one head. Hangs from y=0."""
    P = []; P.append(prism('tr', [(-.16, 0), (.16, 0), (.16, -.03), (.09, -.09), (-.09, -.09), (-.16, -.03)], 1.7, 'hull2', 'x', (0, 0, 0), bev=.004, seg=1)); f = Wall((0, -.09, 0), (1, 0, 0), (0, 0, 1), P); f.box(0, 0, 1.6, .16, 0, .003, 'white', 0)
    for s in (-1, 1): cy(P, .014, 1.46, 'lamp', 0, -.115, s * .045, 'x', 12); [bx(P, .04, .05, .04, 'dark', x, -.11, s * .045, .003) for x in (-.75, .75)]
    for i in range(15): f.box(-.7 + i * .1, 0, .006, .17, .003, .045, 'steel', 0)
    for x in (-.86, .86): bx(P, .03, .1, .32, 'orange', x, -.05, 0, .006); 
    rod(P, 'red', .022, (-1.25, -.07, .3), (1.25, -.07, .3), n=14); rod(P, 'steel', .014, (-1.25, -.05, -.28), (1.25, -.05, -.28), n=10); rod(P, 'rubber', .014, (.86, -.05, 0), (1.05, -.05, -.05), (1.05, -.05, -.28), smooth=1)
    for x in (-1.0, 1.0): bx(P, .04, .016, .72, 'steel', x, -.008, 0, 0); [P.append(bar('hg', (x, 0, z), (x, -.08, z), .03, .006, 'steel')) for z in (-.28, .3)]
    la(P, [(.034, 0), (.034, -.03), (.016, -.035), (.016, -.09), (.008, -.1)], 'brass', .4, -.05, .3, 14); [rod(P, 'brass', .004, (.4 + s * .012, -.13, .3), (.4 + s * .028, -.16, .3), (.4, -.19, .3), n=6) for s in (-1, 1)]; la(P, [(.004, -.2), (.032, -.197), (.032, -.193), (.004, -.186)], 'brass', .4, 0, .3, 16); cy(P, .005, .05, 'red', .4, -.165, .3, n=8); return [finish(P, 'ceiling_light', dist=.15)]

def uplink_dish():
    """Relay dish, petalled reflector, three-legged feed; turns on Y, tilts on X."""
    P = []; bx(P, 1.5, .2, 1.5, 'concrete', 0, .1, 0, .03); la(P, [(.42, .2), (.42, .26), (.3, .3), (.24, 1.0), (.24, 1.3), (.34, 1.36), (.34, 1.42)], 'hull', n=28); screws(TOP((0, .26, 0), P), [(.37 * math.cos(i * .785), .37 * math.sin(i * .785)) for i in range(8)], .022); case(P, .4, .6, .2, 'hull2', 0, .4, .34, .08); f = FR((0, .4, .44), P); f.box(0, .3, .3, .42, 0, .012, 'hull', .004); keys(f, 0, .42, 4, 2, .05, 'white', 'red', .012); badge(f, -.08, .15, .05, n=.012); rod(P, 'rubber', .03, (.2, .5, .34), (.45, .4, .3), (.6, .22, .2), (.75, .2, .2), smooth=1); la(P, [(.245, .8), (.25, .8), (.25, .88), (.245, .88)], 'orange', n=28)
    Y = []; la(Y, [(.33, 1.42), (.33, 1.5), (.26, 1.54)], 'hull2', n=28); [Y.append(prism('ar', [(-.2, 1.5), (.2, 1.5), (.12, 2.15), (-.12, 2.15)], .07, 'hull', 'x', (s * .3, 0, 0), bev=.01, seg=1)) for s in (-1, 1)]; [cy(Y, .1, .05, 'steel', s * .355, 2.05, 0, 'x', 20) for s in (-1, 1)]; bx(Y, .3, .24, .3, 'hull2', 0, 1.66, -.02, .02); rod(Y, 'steel', .035, (0, 1.7, -.16), (0, 1.75, -.4), n=12)
    D = []; c = Vector((0, 2.05, .3)); n = 16; R = 1.35; prof = [(.12, .0), (.5, .06), (.9, .2), (1.2, .36), (R, .46)]
    for i in range(n):
        a0, a1 = i * math.tau / n + .012, (i + 1) * math.tau / n - .012; V = []
        for e in (0, -.025):
            for r, h in prof:
                for q in (a0, (a0 + a1) / 2, a1): V.append(c + Vector((r * math.cos(q), r * math.sin(q), h + e)))
        F = []; m = len(prof)
        for k in range(m - 1):
            for j in (0, 1): a = k * 3 + j; b = 3 * m; F += [(a, a + 1, a + 4, a + 3), (b + a, b + a + 3, b + a + 4, b + a + 1)]
            for j in (0, 2): a = k * 3 + j; b = 3 * m; F.append((a, a + 3, b + a + 3, b + a))
        for k in (0, m - 1): F += [(k * 3 + j, k * 3 + j + 1, 3 * m + k * 3 + j + 1, 3 * m + k * 3 + j) for j in (0, 1)]
        D.append(mesh('pt', V, F, 'orange' if i % 8 == 2 else 'white', True)); D.append(loft('rb', [[tuple(c + Vector((r * math.cos(a0) + e * -math.sin(a0), r * math.sin(a0) + e * math.cos(a0), h + d))) for e, d in ((-.015, -.02), (.015, -.02), (.015, -.09), (-.015, -.09))] for r, h in prof], 'steel', smooth=False))
    hoop(D, [(.5, .0), (.52, .02), (.5, .04), (.48, .02), (.5, .0)], 'steel', *(c + Vector((0, 0, -.02))), 32, 'z'); la(D, [(.2, -.3), (.2, -.05), (.14, .02), (.05, .03)], 'hull2', *c, 24, 'z'); bx(D, .52, .16, .3, 'hull2', 0, 2.05, .02, .02)
    for i in range(3): a = i * math.tau / 3 + math.pi / 2; rod(D, 'steel', .018, tuple(c + Vector((1.0 * math.cos(a), 1.0 * math.sin(a), .25))), tuple(c + Vector((.07 * math.cos(a), .07 * math.sin(a), 1.05))))
    la(D, [(.05, .95), (.09, 1.0), (.09, 1.15), (.04, 1.2)], 'orange', *c, 18, 'z'); return [finish(P, 'base', floor=0, dist=.5), finish(Y, 'yoke', (0, 1.42, 0), dist=.4), finish(D, 'dish', (0, 2.05, 0), dist=.4)]

def flood_mast():
    """Floodlight mast 6.2 m with four lamps on a tilting crosshead."""
    P = []; bx(P, 1.0, .3, 1.0, 'concrete', 0, .15, 0, .04); la(P, [(.26, .3), (.26, .34), (.14, .36), (.12, .9), (.09, 3.0), (.07, 6.0)], 'hull', n=20); screws(TOP((0, .34, 0), P), [(.21 * math.cos(i * 1.047), .21 * math.sin(i * 1.047)) for i in range(6)], .02); [la(P, [(r, 0), (r + .02, .01), (r + .02, .09), (r, .1)], 'orange', 0, y, 0, 20) for y, r in ((1.6, .112), (1.85, .108))]; case(P, .3, .5, .16, 'hull2', 0, .95, .18, .06); f = FR((0, .95, .26), P); f.box(0, .24, .22, .36, 0, .01, 'yellow', .003); f.poly([(-.03, .3), (.05, .3), (.01, .24), (.05, .24), (-.03, .13), (0, .21), (-.05, .21)], .01, .013, 'dark', 0); rod(P, 'rubber', .018, (.08, 1.45, .16), (.13, 1.8, .07), (.11, 3.5, .03), (.085, 5.9, 0), smooth=1)
    for i in range(13): y = 2.2 + i * .28; s = 1 if i % 2 else -1; rod(P, 'steel', .012, (0, y, 0), (s * .24, y, 0), (s * .24, y + .04, 0), n=6)
    Q = []; bx(Q, 1.7, .1, .1, 'steel', 0, 6.05, 0); cy(Q, .1, .16, 'hull2', 0, 6.02, 0)
    for x in (-.68, -.23, .23, .68):
        bx(Q, .05, .2, .05, 'steel', x, 6.18, 0); g = Wall((x, 6.33, .14), (1, 0, 0), (0, .92, .39), Q); q = [(-.2, -.13), (.2, -.13), (.2, .07), (.14, .13), (-.2, .13)]; g.poly(q, -.18, 0, 'hull2', .01); g.ring(q, .025, 0, .04, 'orange', .01); g.poly(inset(q, .025), .0, .008, 'lamp', 0); [g.box(-.15 + i * .05, 0, .008, .26, -.23, -.18, 'dark', 0) for i in range(7)]; [g.box(-.1 + i * .1, 0, .005, .22, .02, .034, 'steel', 0) for i in range(3)]
    return [finish(P, 'mast', floor=0, dist=.4), finish(Q, 'head', (0, 6.05, 0), dist=.25)]

def pad_marker():
    """Landing-pad edge light: squat hooded post."""
    P = []; la(P, [(.24, 0), (.24, .04), (.2, .07), (.12, .09), (.1, .34), (.13, .36)], 'yellow', n=24); [la(P, [(.108 - i * .004, y), (.116 - i * .004, y + .006), (.114 - i * .004, y + .04), (.106 - i * .004, y + .046)], 'dark', n=24) for i, y in enumerate((.14, .24))]; la(P, [(.085, .36), (.09, .4), (.085, .47)], 'lamp', n=20); [rod(P, 'steel', .008, (.11 * math.cos(a), .35, .11 * math.sin(a)), (.11 * math.cos(a), .49, .11 * math.sin(a)), n=6) for a in [i * 1.047 for i in range(6)]]; la(P, [(.13, .48), (.15, .485), (.14, .52), (.06, .56), (.02, .565)], 'hull2', n=24); screws(TOP((0, .055, 0), P), [(.215 * math.cos(i * 1.571 + .5), .215 * math.sin(i * 1.571 + .5)) for i in range(4)], .014); return [finish(P, 'pad_marker', floor=0, dist=.2)]
def mooring_bollard():
    """Tie-down bollard with ring and hazard bands."""
    P = []; bx(P, .7, .06, .7, 'steel', 0, .03, 0, .01); screws(TOP((0, .06, 0), P), corners(.56, .56), .025); la(P, [(.2, .06), (.16, .1), (.15, .5), (.23, .56), (.24, .64), (.2, .7), (.05, .72)], 'hull2', n=28); [la(P, [(.151, y), (.158, y + .003), (.158, y + .057), (.151, y + .06)], s, n=28) for y, s in ((.2, 'yellow'), (.28, 'dark'), (.36, 'yellow'))]; cy(P, .035, .62, 'steel', 0, .48, 0, 'x', 14); [P.append(plate('gs', [(c * .15, .06, s * .15), (c * .3, .06, s * .3), (c * .15, .3, s * .15)], .02, 'steel')) for c, s in ((.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7))]
    t = [(.29, .43 + .09 * math.sin(a), .0 + .09 * math.cos(a)) for a in [i * math.tau / 16 for i in range(17)]]; rod(P, 'steel', .014, *t); return [finish(P, 'bollard', floor=0, dist=.25)]

def cable_tray():
    """2.5 m of ladder tray with seven cables that meet from bay to bay, and a flex conduit below."""
    P = []; [bx(P, BAY, .08, .012, 'steel', 0, .04, z, 0) for z in (.03, .37)]; [bx(P, .03, .012, .33, 'steel', -1.125 + i * .25, .012, .2, 0) for i in range(10)]; R = random.Random(3)
    for i, (r, s) in enumerate(((.022, 'rubber'), (.016, 'orange'), (.022, 'rubber'), (.028, 'dark'), (.014, 'yellow'), (.02, 'rubber'), (.016, 'red'))): z = .07 + i * .044; rod(P, s, r, (-1.25, .02 + r, z), *[(x, .02 + r + R.uniform(0, .02), z + R.uniform(-.014, .014)) for x in (-.7, -.2, .3, .8)], (1.25, .02 + r, z), n=8, smooth=1)
    for x in (-.8, .8): P.append(prism('bk', [(0, -.2), (.03, -.2), (.4, -.03), (.4, 0), (0, 0)], .04, 'hull2', 'x', (x, 0, 0), bev=.004, seg=1)); bx(P, .1, .28, .012, 'hull2', x, -.08, .006, .003); screws(FR((x, -.08, .012), P), [(0, -.11), (0, .11)], .009)
    for x in (-.45, .45): bx(P, .016, .014, .3, 'white', x, .078, .2, .002)
    rod(P, 'steel', .024, (-1.25, -.1, .06), (1.25, -.1, .06), n=12); case(P, .2, .16, .09, 'hull2', 0, -.18, .06, .03); screws(FR((0, -.1, .105), P), corners(.15, .11), .006); return [finish(P, 'cable_tray', dist=.15)]

def floor_grating():
    """2.5 x 2.5 m floor bay: four lift-out gratings on a frame, top at y=0.06; lay over a dark void or pipes."""
    P = []; a = BAY / 2; [bx(P, BAY, .06, .05, 'hull2', 0, .03, s * (a - .025), 0) for s in (-1, 1)]; [bx(P, .05, .06, BAY - .1, 'hull2', s * (a - .025), .03, 0, 0) for s in (-1, 1)]; bx(P, .06, .055, BAY - .1, 'hull2', 0, .0275, 0, 0); bx(P, BAY - .1, .055, .06, 'hull2', 0, .0275, 0, 0)
    for cx in (-1, 1):
        for cz in (-1, 1):
            x, z = cx * .615, cz * .615; w = 1.15; [bx(P, .008, .04, w, 'steel', x - w / 2 + i * w / 28, .04, z, 0) for i in range(29)]; [bx(P, w, .012, .008, 'steel', x, .053, z - w / 2 + i * w / 11, 0) for i in range(12)]
            [bx(P, .12, .008, .12, 'yellow', x + s * .5, .06, z + t * .5, .002) for s, t in ((-1, -1), (1, 1))]; screws(TOP((x, .064, z), P), [(.5, -.5), (-.5, .5)], .014)
    return [finish(P, 'floor_grating', dist=.1, rays=20)]

# ---- clinic ----
def med_cabinet():
    """Wall cabinet with a glazed door; bottles and boxes inside."""
    P = []; w, h, d = .8, .75, .24; y = 1.15; [bx(P, .02, h, d, 'white', s * (w / 2 - .01), y + h / 2, d / 2, .004) for s in (-1, 1)]; [bx(P, w, .02, d, 'white', 0, y + v, d / 2, .004) for v in (.01, h - .01)]; bx(P, w - .04, h - .04, .01, 'hull', 0, y + h / 2, .006, 0); [bx(P, w - .04, .012, d - .05, 'steel', 0, y + v, .11, 0) for v in (.26, .5)]; bx(P, w, .05, .02, 'orange', 0, y - .025, d - .02, .003); R = random.Random(5)
    for v in (.02, .266, .506):
        x = -.33
        while x < .33:
            r = R.uniform(.018, .032); k = R.uniform(.09, .17); s = R.choice(('white', 'brass', 'red', 'pad', 'yellow'))
            if R.random() < .3: bx(P, r * 2.4, k * .8, .09, s, x + r, y + v + k * .4, .1, .002); bx(P, r * 2, .02, .001, 'dark', x + r, y + v + k * .5, .146, 0)
            else: la(P, [(r, 0), (r, k * .7), (r * .5, k * .82), (r * .5, k * .86)], s, x + r, y + v, .1, 14); cy(P, r * .6, .018, 'dark', x + r, y + v + k * .92, .1, n=12)
            x += r * 2 + .025
    D = []; f = FR((0, y, d), D); f.ring([(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)], .05, 0, .022, 'white', .006); f.box(.375, .36, .02, .12, .022, .045, 'steel', .004); f.box(-.0, .025, .3, .02, .022, .024, 'orange', 0); q = [(-.3, .56), (-.24, .56), (-.24, .5), (-.18, .5), (-.18, .56), (-.12, .56), (-.12, .62), (-.18, .62), (-.18, .68), (-.24, .68), (-.24, .62), (-.3, .62)]
    G = []; g = FR((0, y, d), G); g.box(0, h / 2, w - .09, h - .09, .006, .012, 'glass', 0); g2 = FR((0, y, d), D); g2.box(-.21, .62, .15, .05, .012, .014, 'orange', 0); g2.box(-.21, .62, .05, .15, .012, .0145, 'orange', 0)
    return [finish(P, 'cabinet', dist=.15), finish(D, 'door', (-w / 2, y, d), dist=.08), finish(G, 'door_glass', (-w / 2, y, d), dist=.05, rays=8, strength=0)]

def med_bed():
    """Treatment bed on a column; back section hinges on X, side rails, drip pole."""
    P = []; bx(P, .7, .08, 1.5, 'hull2', 0, .11, 0, .03); [wheel(P, .06, .035, x, .06, z, 'rubber', 'steel', 3) for x in (-.36, .36) for z in (-.62, .62)]; la(P, [(.16, .15), (.14, .2), (.14, .42), (.12, .42), (.12, .62)], 'steel', n=24); bx(P, .66, .07, 1.95, 'white', 0, .66, 0, .02); bx(P, .5, .05, 1.0, 'hull2', 0, .61, 0, .01)
    for z, l in ((.62, .68), (.02, .5)): bx(P, .7, .09, l, 'pad', 0, .74, z, .03)
    for s in (-1, 1): rod(P, 'steel', .013, (s * .39, .66, .75), (s * .39, .94, .68), (s * .39, .94, -.02), (s * .39, .66, -.1)); rod(P, 'steel', .009, (s * .39, .8, .71), (s * .39, .8, -.06)); bx(P, .06, .03, .5, 'orange', s * .36, .66, .3, .006)
    P.append(prism('ct', clip(.4, .16, .04), .04, 'hull', 'z', (0, .62, 1.0), bev=.006)); f = FR((0, .62, 1.02), P); keys(f, 0, .08, 7, 3, .04, 'white', 'red'); rod(P, 'steel', .012, (.3, .66, -.9), (.3, 1.9, -.9), (.42, 1.95, -.9)); rod(P, 'steel', .008, (.3, 1.88, -.9), (.18, 1.93, -.9)); P.append(loft('bg', [[(.42 + a * w, y, -.9 + b * w * .3) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for y, w in ((1.62, .02), (1.66, .06), (1.86, .06), (1.9, .015))], 'glass')); rod(P, 'glass', .004, (.42, 1.62, -.9), (.44, 1.3, -.85), (.34, .95, -.6), (.3, .8, -.4), smooth=1, n=6)
    B = []; bx(B, .7, .09, .74, 'pad', 0, .74, -.61, .03); bx(B, .62, .03, .7, 'hull2', 0, .69, -.61, .008); bx(B, .46, .08, .26, 'white', 0, .82, -.8, .035); return [finish(P, 'bed', floor=0, dist=.35), finish(B, 'back', (0, .72, -.24), dist=.2)]

def microscope():
    """Bench microscope, C-shaped cast arm, four objectives, slab stage. Stands at y=0."""
    P = []; P.append(prism('bs', clip(.17, .24, .05), .035, 'hull', 'y', (0, .0175, -.12), bev=.006)); P.append(loft('ar', [[(x * w, y, z + d * e) for x, d in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for y, z, w, e in ((.03, -.085, .03, .03), (.12, -.1, .022, .022), (.22, -.095, .022, .024), (.29, -.06, .024, .035), (.32, -.02, .026, .04), (.335, .02, .022, .03))], 'white', smooth=False)); [cy(P, .026, .025, 'dark', s * .035, .1, -.095, 'x', 20) for s in (-1, 1)]; [cy(P, .013, .012, 'steel', s * .053, .1, -.095, 'x', 16) for s in (-1, 1)]
    bx(P, .13, .012, .12, 'dark', 0, .15, .01, .002); bx(P, .075, .002, .025, 'glass', 0, .157, .015, 0); [P.append(bar('cl', (s * .05, .16, -.03), (s * .02, .16, .02), .007, .002, 'steel')) for s in (-1, 1)]; la(P, [(.022, .04), (.026, .05), (.018, .12), (.012, .135)], 'hull2', 0, 0, .015, 18); cy(P, .014, .006, 'lamp', 0, .04, .015, n=14); la(P, [(.032, .27), (.036, .275), (.036, .285), (.03, .29)], 'steel', 0, 0, .015, 24)
    for i in range(4): a = i * 1.571; c = Vector((.018 * math.cos(a), .27, .015 + .018 * math.sin(a))); e = c + Vector((.013 * math.cos(a), -.055 + .008 * i, .013 * math.sin(a))); rod(P, 'steel', .0085, tuple(c), tuple(e), n=10); rod(P, ('red', 'yellow', 'orange', 'white')[i], .009, tuple(c.lerp(e, .55)), tuple(c.lerp(e, .68)), n=10)
    for s in (-1, 1): rod(P, 'dark', .015, (s * .026, .325, .0), (s * .034, .385, .075), n=14); rod(P, 'rubber', .018, (s * .034, .385, .075), (s * .036, .398, .091), n=14)
    bx(P, .1, .05, .05, 'hull2', 0, .33, .01, .01); f = TOP((0, .035, .07), P); f.box(-.04, 0, .03, .012, 0, .004, 'orange', 0); rod(P, 'rubber', .004, (0, .02, -.12), (.03, .004, -.17), (.09, .004, -.2), smooth=1); return [finish(P, 'microscope', floor=0, dist=.06)]

def med_scanner():
    """Body scanner arch that slides along Z on floor rails; read-out arm."""
    P = []; [bx(P, .1, .05, 2.4, 'steel', s * .62, .025, 0, .01) for s in (-1, 1)]; [bx(P, 1.34, .03, .1, 'hull2', 0, .015, z, .005) for z in (-1.15, 1.15)]; [bx(P, .02, .012, 2.3, 'dark', s * .62, .052, 0, 0) for s in (-1, 1)]
    A = []; o = [(-.78, .06), (-.78, 1.5), (-.52, 1.86), (.52, 1.86), (.78, 1.5), (.78, .06)]; i = [(-.52, .06), (-.52, 1.34), (-.38, 1.56), (.38, 1.56), (.52, 1.34), (.52, .06)]; n = 6; V = [(x, y, z) for z in (-.22, .22) for q in (o, i) for x, y in q]; F = []
    for a, b in ((0, 1), (2, 3), (0, 2), (1, 3)): F += [(a * n + k, a * n + k + 1, b * n + k + 1, b * n + k) for k in range(n - 1)]
    F += [(k, n + k, 3 * n + k, 2 * n + k) for k in (0, n - 1)]; A.append(bevel(mesh('ar', V, F, 'white'), .025, 2))
    for k in range(5): p, q = Vector(i[k]), Vector(i[k + 1]); m = (p + q) / 2; d = q - p; nn = Vector((d.y, -d.x)).normalized(); s = 1 if nn.dot(Vector((0, .8)) - m) > 0 else -1; m += nn * s * .003; l = d.length - .1; g = Wall((m.x, m.y, 0), (0, 0, 1), (d.x, d.y, 0), A); s2 = 1 if Vector((g.n.x, g.n.y)).dot(nn * s) > 0 else -1; g.box(0, 0, .16, l, -.002 * s2, .004 * s2, 'dark', 0); [g.box(e * .04, 0, .012, l * .92, .003 * s2, .007 * s2, 'lamp', 0) for e in (-1, 1)]
    for s in (-1, 1): f = Wall((0, 0, s * .22), (s, 0, 0), (0, 1, 0), A); [f.box(t * .65, .95, .16, .9, 0, .012, 'hull', .006, .01) for t in (-1, 1)]; f.box(0, 1.71, .6, .12, 0, .01, 'hull2', .004); trace(f, 0, 1.71, .5, .08, 'lamp', .011, 3); f.box(-.65, .3, .16, .05, 0, .006, 'orange', 0); badge(f, .6, 1.25, .03, n=.013)
    [bx(A, .2, .05, .4, 'hull2', s * .65, .075, 0, .008) for s in (-1, 1)]; R = []; rod(R, 'steel', .02, (.78, 1.3, .1), (1.0, 1.3, .1), (1.0, 1.3, .3), n=12); h = Wall((1.0, 1.36, .32), (1, 0, 0), (0, 1, -.15), R); q = clip(.36, .28, .05, 0, -.14); h.poly(q, -.03, .01, 'hull2', .008); h.poly(inset(q, .025), .01, .013, 'screen', 0); trace(h, -.02, .02, .26, .14, 'lamp', .0135, 6)
    return [finish(P, 'rails', floor=0, dist=.2), finish(A, 'arch', dist=.4), finish(R, 'readout', (.8, 1.3, .1), dist=.15)]

# ---- offices, canteen ----
def office_chair():
    """Swivel chair, ribbed shell; upper part turns on Y."""
    P = []; la(P, [(.035, .1), (.05, .12), (.03, .16), (.03, .4)], 'steel', n=16)
    for i in range(5): a = i * math.tau / 5; c, s = math.cos(a), math.sin(a); P.append(beam3((c * .03, .13, s * .03), (c * .3, .085, s * .3), .045, .03, 'hull2', .006)); wheel(P, .032, .035, c * .3, .032, s * .3, 'rubber', 'dark', 3)
    S = []; bx(S, .48, .08, .46, 'orange', 0, .47, 0, .035); bx(S, .36, .04, .3, 'dark', 0, .415, 0, .008); [S.append(loft('bk', [[(x * w, y, z + b - .05 * (1 - x * x) + .05) for x, b in [(-1 + k * .25, 0) for k in range(9)] + [(1 - k * .25, -.045) for k in range(9)]] for y, z, w in ((yy - .055, -.2 - .1 * (yy - .6), .21), (yy, -.185 - .1 * (yy - .6), .225), (yy + .055, -.2 - .1 * (yy - .6), .21))], 'orange')) for yy in (.66, .79, .92)]; S.append(beam3((0, .42, -.18), (0, .55, -.3), .07, .02, 'steel', .004)); S.append(beam3((0, .54, -.3), (0, .97, -.31), .07, .02, 'steel', .004))
    for s in (-1, 1): rod(S, 'steel', .012, (s * .2, .42, .05), (s * .3, .44, .05), (s * .3, .67, .05)); bx(S, .055, .03, .27, 'rubber', s * .3, .68, .02, .01)
    rod(S, 'dark', .006, (.15, .41, .1), (.3, .4, .12), n=6); return [finish(P, 'base', floor=0, dist=.2), finish(S, 'seat', (0, .4, 0), dist=.2)]

def sheet(P, x, y, z, a, w=.21, h=.297, slot='white', lines=9, seed=1):
    """Loose paper with ruled scribbles."""
    f = Wall((x, y, z), (math.cos(a), 0, -math.sin(a)), (-math.sin(a), 0, -math.cos(a)), P); f.box(0, 0, w, h, 0, .0012, slot, 0); R = random.Random(seed)
    for i in range(lines): q = w * R.uniform(.35, .8); f.box(-w * .42 + q / 2, h * .38 - i * h * .08, q, .003, .0012, .0018, 'dark', 0)
def mug(P, x, y, z, slot='orange', a=0):
    la(P, [(.03, 0), (.04, .004), (.041, .09), (.036, .09), (.035, .07), (.0, .068)], slot, x, y, z, 20); cy(P, .0345, .002, 'dark', x, y + .072, z, n=18); c, s = math.cos(a), math.sin(a); rod(P, slot, .005, *[(x + c * r, y + v, z + s * r) for r, v in ((.038, .075), (.062, .07), (.066, .045), (.058, .025), (.038, .02))], n=6, smooth=1)
def desk_body(P, w=1.5, d=.75, h=.74, top='hull', left=True):
    P.append(prism('tp', [(-w / 2, -d / 2), (w / 2 - .12, -d / 2), (w / 2, -d / 2 + .12), (w / 2, d / 2), (-w / 2, d / 2)], .035, top, 'y', (0, h - .0175, 0), bev=.006)); bx(P, w - .06, .03, d - .1, 'dark', 0, h - .05, 0, 0); s = -1 if left else 1; x = s * (w / 2 - .24); bx(P, .42, h - .13, d - .1, 'hull2', x, (h - .13) / 2 + .06, 0, .01); f = FR((x, .06, d / 2 - .05), P)
    for i in range(3): v = .1 + i * .2; f.box(0, v + .0, .38, .185, 0, .018, 'white', .006, .008); f.box(0, v + .05, .14, .02, .018, .032, 'dark', .003); f.box(-.12, v - .04, .08, .03, .018, .02, 'orange', 0)
    P.append(prism('lg', [(-d / 2 + .05, 0), (d / 2 - .05, 0), (d / 2 - .05, .05), (.1, .12), (.1, h - .1), (-.1, h - .1), (-.1, .12), (-d / 2 + .05, .05)], .05, 'steel', 'x', (-s * (w / 2 - .08), 0, 0), bev=.006)); bx(P, w - .6, .3, .015, 'hull2', -s * .16, h - .25, -d / 2 + .1, 0)
def crt(P, x, y, z, a=0, w=.36, h=.3):
    M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Y'); Q = []; bx(Q, w * .7, .03, .24, 'hull2', 0, .015, -.03, .006); f = Wall((0, .04, .1), (1, 0, 0), (0, 1, -.08), Q); q = clip(w, h, .05); f.poly(q, -.08, 0, 'white', .01); f.ring(q, .035, 0, .02, 'white', .012); f.poly(inset(q, .035), 0, .004, 'screen', 0); trace(f, -.01, h * .52, w * .62, h * .5, 'lamp', .005, 6); f.poly(inset(q, .03), -.28, -.07, 'hull', .01); f.slats(0, h * .5, w * .6, h * .4, 5, 'dark', -.285, .008); f.box(w * .36, .017, .02, .012, .02, .024, 'orange', 0)
    for o in Q: o.matrix_world = M @ o.matrix_world
    P += Q
def desk_cluttered():
    """Office desk in use: terminal, papers, mug, binders, lamp."""
    P = []; h = .74; desk_body(P); crt(P, .3, h, -.12, -.3); K = TOP((.24, h, .2), P); K.poly(clip(.4, .15, .03, 0, -.075), 0, .022, 'hull2', .005); keys(K, -.03, 0, 11, 4, .029, 'white', 'orange', .022); [sheet(P, x, h + i * .0016, z, a, seed=i) for i, (x, z, a) in enumerate(((-.3, .12, .2), (-.24, .1, -.15), (-.45, .16, .5), (-.05, .2, .1)))]; mug(P, -.08, h, -.05, 'orange', .6); mug(P, -.6, h, .24, 'white', 2.4)
    for i, (s, t) in enumerate((('red', .05), ('hull2', .04), ('yellow', .06), ('clad', .045))): x = -.66 + i * .058; bx(P, t, .27, .22, s, x, h + .135, -.24, .003, (0, 0, .0 if i < 3 else -.12)); bx(P, t * .6, .06, .002, 'white', x, h + .2, -.129, 0)
    la(P, [(.07, 0), (.075, .01), (.02, .025)], 'dark', -.3, h, -.24); rod(P, 'steel', .007, (-.3, h + .02, -.24), (-.36, h + .28, -.27), (-.22, h + .42, -.1)); P.append(cyl('sh', .075, .09, 'orange', (-.2, h + .4, -.08), (.35, 0, .1), r2=.03)); P.append(cyl('bl', .03, .02, 'lamp', (-.2, h + .358, -.094), (.35, 0, .1))); [rod(P, s, .004, (-.05 + i * .02, h + .006, .32), (.06 + i * .03, h + .006, .3 - i * .015), n=6) for i, s in enumerate(('dark', 'red', 'yellow'))]; return [finish(P, 'desk', floor=0, dist=.25)]
def admin_desk():
    """Administrator's desk: wide wing-shaped top, stamped seal, plans, model turbine, pen tray."""
    P = []; h = .76; P.append(prism('tp', [(-1.05, -.3), (-.75, -.5), (.75, -.5), (1.05, -.3), (1.05, .35), (.7, .22), (-.7, .22), (-1.05, .35)], .05, 'brass', 'y', (0, h - .025, 0), bev=.012)); P.append(prism('t2', [(-1.0, -.28), (-.73, -.46), (.73, -.46), (1.0, -.28), (1.0, .28), (.72, .17), (-.72, .17), (-1.0, .28)], .04, 'dark', 'y', (0, h - .07, 0), bev=0))
    for s in (-1, 1): P.append(prism('pd', [(s * .5, -.42), (s * .74, -.42), (s * .96, -.26), (s * .96, .2), (s * .62, .1), (s * .5, .1)][::s], h - .1, 'hull', 'y', (0, h / 2 - .04, 0), bev=.015)); f = FR((s * .78, .1, .16), P)
    f = Wall((0, .1, -.42), (-1, 0, 0), (0, 1, 0), P); f.box(0, .28, 1.0, .5, 0, .03, 'hull2', .01, .01); [f.add(cyl('sl', r, .006, sl, f.at(0, .3, .031 + i * .004), n=36, axis='z')) for i, (r, sl) in enumerate(((.19, 'brass'), (.17, 'dark')))]; badge(f, -.06, .27, .07, 'orange', .042); f.box(0, -.0, 1.3, .03, 0, .02, 'orange', 0)
    bx(P, .7, .004, .42, 'rubber', 0, h + .002, .0, 0); sheet(P, .05, h + .005, .0, .08, .5, .34, 'white', 8, 4); sheet(P, -.12, h + .007, .02, -.2, seed=8); crt(P, .7, h, -.12, -.5); mug(P, -.42, h, .06, 'white', 2.8); rod(P, 'pad', .025, (-.85, h + .025, .1), (-.55, h + .025, -.25), n=12); rod(P, 'pad', .022, (-.9, h + .022, .02), (-.62, h + .022, -.3), n=12); la(P, [(.05, 0), (.05, .02), (.01, .03), (.008, .24)], 'steel', -.35, h, -.34, 16); [P.append(bar('bl', (-.35, h + .24, -.33), (-.35 + .11 * math.cos(a), h + .24 + .11 * math.sin(a), -.325), .02, .004, 'white', 0)) for a in (.5, 2.6, 4.7)]; bx(P, .22, .02, .07, 'steel', .28, h + .01, -.32, .004); [rod(P, s, .005, (.2, h + .026, -.33 + i * .02), (.35, h + .026, -.335 + i * .02), n=6) for i, s in enumerate(('red', 'dark'))]
    return [finish(P, 'admin_desk', floor=0, dist=.35)]

def vending_machine():
    """Snack machine: slanted porthole window, spiral shelves, drop tray."""
    P = []; w, h, d = .95, 1.85, .75; case(P, w, h - .06, d - .06, 'hull2', 0, .06, -.03, .16, .02); feet(P, w - .1, d - .15, 0, -.03, .03, .06); f = FR((0, .06, d / 2 - .06), P); q = clip(w - .02, h - .08, .15, 0, .01); W0 = [(-.41, .62), (.17, .62), (.17, 1.62), (-.41, 1.62)]
    f.box(-.12, 1.12, .58, 1.0, .0, .004, 'dark', 0); f.poly([(-.465, .01), (.465, .01), (.465, .6), (-.465, .6)], 0, .06, 'orange', .012); f.poly([(.19, .61), (.465, .61), (.465, 1.62), (.315, 1.77), (.19, 1.77)], 0, .06, 'orange', .012); f.poly([(-.465, 1.64), (.18, 1.64), (.18, 1.77), (-.465, 1.77)], 0, .06, 'orange', .012); f.box(-.44, 1.12, .05, 1.02, 0, .06, 'orange', .01); words(f, 'RATION BAR', -.14, 1.68, .055, 'white', .061); R = random.Random(11)
    for r in range(4):
        y = .68 + r * .235; f.box(-.12, y, .57, .012, 0, .04, 'steel', 0)
        for c in range(6): u = -.36 + c * .096; s = R.choice(('red', 'yellow', 'white', 'clad', 'brass')); hh = R.uniform(.1, .15); f.poly([(u - .034, y + .008), (u + .034, y + .008), (u + .03, y + hh), (u - .03, y + hh)], .008, .032, s, .004); f.box(u, y + hh * .55, .05, .03, .032, .034, 'dark' if s != 'red' else 'white', 0)
    [f.box(-.12, .62 + v, .56, .008, .035, .05, 'lamp', 0) for v in (.99,)]; f.box(-.1, .25, .56, .2, .06, .064, 'dark', 0); f.ring([(-.4, .13), (.2, .13), (.2, .37), (-.4, .37)], .025, .06, .085, 'steel', .008); f.box(.33, 1.4, .2, .1, .06, .066, 'screen', 0); keys(f, .33, 1.18, 3, 4, .06, 'white', 'yellow', .06); f.box(.33, .95, .12, .1, .06, .075, 'steel', .005); f.box(.33, .95, .008, .05, .075, .077, 'dark', 0); f.box(.33, .3, .16, .1, .06, .066, 'dark', .003); badge(f, .27, .5, .05, 'white', .061); f.slats(0, .055, .8, .05, 3, 'dark', .06, .008)
    F = Wall((-.12, 1.18, d / 2 - .012), (1, 0, 0), (0, 1, 0), []); F.box(0, 0, .57, 1.0, 0, .006, 'glass', 0); return [finish(P, 'vending_machine', floor=0, dist=.3), finish(F.P, 'window', dist=.05, rays=8, strength=0)]

def coffee_machine():
    """Counter coffee urn: twin copper boilers on a tray. Stands at y=0."""
    P = []; feet(P, .4, .24); P.append(prism('bs', clip(.5, .3, .06), .05, 'hull2', 'y', (0, .055, -.15), bev=.008)); f = TOP((0, .08, .07), P); f.box(0, 0, .4, .12, 0, .004, 'dark', 0); [f.box(-.18 + i * .024, 0, .008, .11, .004, .01, 'steel', 0) for i in range(16)]
    for x in (-.12, .12): la(P, [(.09, .08), (.095, .09), (.095, .34), (.085, .37), (.03, .41), (.02, .44)], 'brass', x, 0, -.06, 26); [la(P, [(.095, y), (.1, y + .005), (.1, y + .015), (.095, y + .02)], 'steel', x, 0, -.06, 26) for y in (.1, .32)]; la(P, [(.018, .44), (.024, .45), (.018, .475)], 'dark', x, 0, -.06, 14); rod(P, 'steel', .009, (x, .2, .03), (x, .2, .075), (x, .16, .085)); P.append(bar('hd', (x - .025, .225, .06), (x + .025, .225, .06), .012, .012, 'orange')); cy(P, .008, .03, 'steel', x, .212, .06, n=10); rod(P, 'glass', .005, (x + .05, .14, .028), (x + .05, .3, .028), n=8)
    P.append(prism('br', clip(.16, .1, .03), .04, 'hull', 'z', (0, .25, -.02), bev=.005)); g = FR((0, .3, .0), P); la(P, [(.026, 0), (.028, .008), (.024, .01)], 'steel', 0, .3, .0, 20, 'z'); la(P, [(.022, .009), (.0, .0095)], 'white', 0, .3, .0, 18, 'z'); g.beam((0, 0), (.012, .014), .003, .001, 'red', .0105, 0); mug(P, -.12, .09, .075, 'white', 0); return [finish(P, 'coffee_machine', floor=0, dist=.12)]

def bar_counter():
    """2.5 m bar bay: sheet-pile front, copper top, foot rail, shelf of bottles and glasses. Butts end to end on X."""
    P = []; f = FR((0, 0, .2), P); f.corr(-1.25, .14, 1.25, .98, 'clad', .25, .05); bx(P, BAY, .14, .5, 'dark', 0, .07, -.05, 0); bx(P, BAY, .05, .72, 'brass', 0, 1.075, .02, 0); rod(P, 'brass', .026, (-1.25, 1.075, .38), (1.25, 1.075, .38), n=12); bx(P, BAY, .03, .6, 'hull2', 0, 1.035, 0, 0); f.box(0, .93, BAY, .06, 0, .06, 'orange', 0); rod(P, 'brass', .022, (-1.25, .22, .42), (1.25, .22, .42), n=12); [P.append(bar('bk', (x, .22, .42), (x, .3, .2), .03, .012, 'steel')) for x in (-.9, 0, .9)]
    bx(P, BAY, .02, .42, 'hull2', 0, .55, -.05, 0); bx(P, BAY, .02, .4, 'hull2', 0, .16, -.05, 0); [bx(P, .03, .9, .44, 'hull', x, .59, -.06, 0) for x in (-1.0, 0, 1.0)]; R = random.Random(2)
    for i in range(11): x = -.9 + i * .18; bottle(P, x if abs(x) > .05 else x + .06, .56, -.12, R)
    for x, z in ((-.7, .1), (-.55, .16), (.62, .12)): la(P, [(.026, 0), (.034, .09), (.031, .09), (.024, .008), (0, .008)], 'glass', x, 1.1, z, 18)
    bottle(P, .75, 1.1, .05, R); bottle(P, -.42, 1.1, .02, R); la(P, [(.09, 0), (.1, .012), (.085, .012), (.08, .004)], 'steel', .1, 1.1, .1, 24); return [finish(P, 'bar_counter', floor=0, dist=.35)]
def bottle(P, x, y, z, R):
    r = R.uniform(.03, .04); h = R.uniform(.24, .33); s = R.choice(('brass', 'clad', 'red', 'white', 'yellow', 'interior')); la(P, [(r * .9, 0), (r, .006), (r, h * .55), (r * .8, h * .66), (.012, h * .76), (.012, h * .95), (.015, h * .955), (.015, h)], s, x, y, z, 16); la(P, [(r + .0005, h * .15), (r + .0012, h * .16), (r + .0012, h * .42), (r + .0005, h * .43)], 'pad' if s != 'white' else 'orange', x, y, z, 16)
def bar_stool():
    """Stool on a drill-rod post, dished seat; seat turns on Y."""
    P = []; la(P, [(.21, 0), (.21, .015), (.12, .035), (.035, .06), (.028, .66)], 'hull2', n=28); t = [(.17 * math.cos(i * math.tau / 20), .27, .17 * math.sin(i * math.tau / 20)) for i in range(21)]; rod(P, 'brass', .011, *t); [rod(P, 'steel', .009, (.0, .27, 0), (.17 * math.cos(a), .27, .17 * math.sin(a)), n=6) for a in (0, 2.09, 4.19)]; S = []; la(S, [(.08, .66), (.15, .68), (.185, .7), (.19, .73), (.17, .755), (.1, .745), (.02, .74)], 'orange', n=28); la(S, [(.187, .69), (.195, .695), (.195, .712), (.187, .717)], 'brass', n=28); return [finish(P, 'post', floor=0, dist=.2), finish(S, 'seat', (0, .66, 0), dist=.1)]

# ---- school ----
def school_desk():
    """Two-seat pupil bench: hinged lid with ink-dark groove, book shelf, joined bench."""
    P = []; w = 1.1
    for s in (-1, 1): P.append(prism('sd', [(-.62, 0), (.3, 0), (.3, .05), (.16, .1), (.2, .6), (-.16, .54), (-.06, .1), (-.42, .1), (-.42, .34), (-.6, .34)], .035, 'steel', 'x', (s * (w / 2 - .06), 0, 0), bev=.006)); [cy(P, .02, .05, 'rubber', s * (w / 2 - .06), .012, z, n=10) for z in (-.56, .24)]
    bx(P, w, .04, .3, 'orange', 0, .36, -.5, .015); bx(P, w - .16, .02, .3, 'hull2', 0, .44, .03, .004); bx(P, w, .04, .1, 'yellow', 0, .63, .24, .01); [bx(P, .2, .025, .15, s, x, .463, .04, .003, (0, a, 0)) for x, s, a in ((-.3, 'red', .1), (-.27, 'white', -.2), (.2, 'clad', .15))]; f = Wall((0, .592, .02), (1, 0, 0), (0, .16, -.98), P); f.box(0, 0, w, .38, -.0, .025, 'yellow', .01); f.box(0, .17, w - .1, .02, .025, .026, 'dark', 0); f.box(0, 0, .006, .38, .025, .026, 'dark', 0)
    for i, u in enumerate((-.27, .28)): f.box(u, -.03, .21, .24, .026, .028, 'white', 0); [f.box(u - .02, .05 - k * .03, .13, .004, .028, .0285, 'dark', 0) for k in range(5)]
    f.beam((.1, .1), (.2, .12), .008, .008, 'red', .026, 0); return [finish(P, 'school_desk', floor=0, dist=.25)]

def toy_set():
    """Play corner: mat, blocks, pull-along rover, stacking rings, ball, bucket."""
    P = []; bx(P, 1.6, .02, 1.2, 'clad', 0, .01, 0, .008); f = TOP((0, .02, 0), P); [f.box(-.6 + i * .4, -.4 + j * .4, .37, .37, 0, .004, ('orange', 'yellow', 'pad')[(i + j) % 3], .002) for i in range(4) for j in range(3)]; y = .024; R = random.Random(9)
    for i, (x, z, v) in enumerate(((-.5, -.3, 0), (-.38, -.3, 0), (-.44, -.3, 1), (-.26, -.24, 0), (-.6, .1, 0), (-.1, .42, 0), (-.44, -.29, 2))): bx(P, .1, .1, .1, ('red', 'yellow', 'white', 'orange')[i % 4], x, y + .05 + v * .1, z, .008, (0, R.uniform(-.5, .5) if not v else .1, 0))
    q = [(-.14, 0), (.14, 0), (.17, .05), (.08, .07), (.05, .13), (-.09, .13), (-.14, .07)]; P.append(prism('rv', q, .13, 'orange', 'x', (.35, y + .04, .2), (0, .6, 0), bev=.012)); m = Matrix.Translation((.35, y, .2)) @ Matrix.Rotation(.6, 4, 'Y')
    for sx in (-1, 1):
        for z in (-.1, 0, .1): p = m @ Vector((sx * .08, .04, z)); P.append(cyl('wh', .04, .03, 'dark', p, (0, .6, 0), n=18, axis='x')); p = m @ Vector((sx * .097, .04, z)); P.append(cyl('hb', .015, .008, 'yellow', p, (0, .6, 0), n=10, axis='x'))
    p = m @ Vector((0, .15, .035)); bx(P, .1, .04, .006, 'glass', p.x, y + .13, p.z, 0, (-.5, .6, 0)); a = m @ Vector((0, .06, .17)); rod(P, 'pad', .004, tuple(a), (.55, y + .005, .45), (.68, y + .005, .38), (.72, y + .005, .5), smooth=1, n=6); cy(P, .012, .06, 'red', .72, y + .012, .5, 'x', 10)
    la(P, [(.08, 0), (.08, .012), (.012, .014), (.01, .2)], 'white', .45, y, -.3, 20); [la(P, [(.012, .0), (r, .004), (r + .008, .018), (r, .032), (.012, .036)], s, .45, y + .014 + i * .036, -.3, 22) for i, (r, s) in enumerate(((.075, 'red'), (.064, 'yellow'), (.053, 'orange'), (.042, 'clad')))]
    n = 14; la(P, [(max(.004, .09 * math.sin(math.pi * i / n)), .09 - .09 * math.cos(math.pi * i / n)) for i in range(n + 1)], 'red', .02, y, -.05, 26); la(P, [(.0895, .08), (.0912, .085), (.0912, .095), (.0895, .1)], 'white', .02, y, -.05, 26); la(P, [(.06, 0), (.08, .13), (.086, .13), (.086, .138), (.075, .138), (.056, .01), (.0, .01)], 'yellow', -.62, y, .42, 22); rod(P, 'steel', .003, (-.7, y + .13, .42), (-.66, y + .2, .47), (-.58, y + .2, .47), (-.54, y + .13, .42), smooth=1, n=6)
    return [finish(P, 'toy_set', floor=0, dist=.15)]

def drawings_board():
    """Pin board with children's drawings: houses, a tree, the sun, a windmill, a dog."""
    P = []; f = FR((0, 1.35, 0), P); f.box(0, 0, 1.8, 1.0, 0, .02, 'brass', .004); f.ring([(-.94, -.54), (.94, -.54), (.94, .54), (-.94, .54)], .05, 0, .04, 'steel', .005); L = lambda g, p, s, w=.008: [g.beam(a, b, w, .0006, s, .001, 0) for a, b in zip(p, p[1:])]; C = lambda x, y, r: [(x + r * math.cos(i * math.tau / 10), y + r * math.sin(i * math.tau / 10)) for i in range(11)]
    for i, (u, v, a, s) in enumerate(((-.62, .2, .06, 'white'), (-.2, .24, -.05, 'pad'), (.24, .18, .04, 'white'), (.64, .22, -.07, 'white'), (-.56, -.24, -.05, 'pad'), (-.1, -.2, .05, 'white'), (.36, -.26, -.03, 'pad'), (.7, -.22, .08, 'white'))):
        w, h = (.36, .27) if i % 3 else (.27, .34); g = Wall(f.at(u, v, .021 + i * .0004), (math.cos(a), math.sin(a), 0), (-math.sin(a), math.cos(a), 0), P); g.box(0, 0, w, h, 0, .001, s, 0); g.add(cyl('pn', .009, .012, 'red', g.at(0, h * .44, .006), n=10, axis='z')); k = i % 5
        if k == 0: L(g, [(-.08, -.1), (-.08, .02), (0, .09), (.08, .02), (.08, -.1), (-.08, -.1)], 'red'); L(g, [(-.02, -.1), (-.02, -.03), (.025, -.03), (.025, -.1)], 'dark', .006)
        if k == 1: L(g, C(.1, .05, .032), 'yellow'); [L(g, [(.1 + .042 * math.cos(b), .05 + .042 * math.sin(b)), (.1 + .062 * math.cos(b), .05 + .062 * math.sin(b))], 'yellow', .005) for b in range(6)]; L(g, [(-.08, -.09), (-.08, -.01)], 'brass', .014); L(g, C(-.08, .03, .04), 'interior', .014)
        if k == 2: L(g, [(0, -.1), (0, .03)], 'dark'); [L(g, [(0, .03), (.07 * math.cos(b), .03 + .07 * math.sin(b))], 'orange', .012) for b in (.4, 2.5, 4.6)]
        if k == 3: L(g, C(-.07, .03, .025), 'dark', .006); L(g, [(-.07, .005), (-.07, -.05), (-.1, -.1)], 'red'); L(g, [(-.07, -.05), (-.04, -.1)], 'red'); L(g, [(-.11, -.02), (-.03, -.02)], 'red'); L(g, C(.06, .04, .03), 'dark', .006); L(g, [(.06, .01), (.06, -.05), (.03, -.1)], 'orange'); L(g, [(.06, -.05), (.09, -.1)], 'orange'); L(g, [(.01, -.02), (.11, -.02)], 'orange')
        if k == 4: L(g, [(-.08, -.08), (-.08, 0), (.06, 0), (.06, -.08)], 'brass', .012); L(g, C(.09, .03, .028), 'brass', .01); L(g, [(-.08, 0), (-.12, .05)], 'brass'); g.box(.1, .035, .01, .01, .001, .002, 'dark', 0)
    return [finish(P, 'drawings_board', dist=.08)]

# ---- works ----
def workbench():
    """2.0 m bench: vice, pegboard with tools, drawers, grinder."""
    P = []; h = .92; bx(P, 2.0, .06, .75, 'steel', 0, h - .03, 0, .008); [bx(P, .07, h - .06, .07, 'hull2', x, (h - .06) / 2, z, .006) for x in (-.93, .93) for z in (-.3, .3)]; bx(P, 1.9, .03, .6, 'hull2', 0, .18, 0, .004); bx(P, .5, .56, .62, 'orange', .62, .58, 0, .01); f = FR((.62, .3, .31), P); [f.box(0, .07 + i * .135, .45, .12, 0, .015, 'white', .004) for i in range(4)]; [f.box(0, .1 + i * .135, .2, .015, .015, .03, 'dark', .002) for i in range(4)]
    g = FR((0, h, -.36), P); g.box(0, .42, 2.0, .84, -.02, 0, 'hull', .004); [g.box(-.95 + i * .1, .1 + j * .1, .012, .012, 0, .001, 'dark', 0) for i in range(20) for j in range(8)]
    for i in range(5): u = -.85 + i * .09; l = .16 + i * .03; g.box(u, .6 - l / 2, .02, l, .01, .018, 'steel', .003); g.add(cyl('sp', .022, .01, 'steel', g.at(u, .61, .014), n=12, axis='z')); g.box(u + .012, .627, .016, .022, .008, .02, 'dark', 0)
    for i in range(4): u = -.3 + i * .08; g.pipe([(u, .4, .02), (u, .56, .02)], .005, 'steel', 6); g.pipe([(u, .56, .02), (u, .66, .02)], .013, ('red', 'yellow')[i % 2], 10)
    g.box(.2, .5, .02, .3, .01, .03, 'brass', .004); g.box(.2, .66, .14, .05, .005, .045, 'dark', .006); g.poly([(.4, .4), (.85, .46), (.85, .58), (.4, .56)], .008, .011, 'steel', 0); g.ring([(.86, .43), (.98, .45), (.98, .6), (.86, .6)], .025, .004, .03, 'orange')
    bx(P, .16, .05, .2, 'hull2', -.7, h + .025, .22, .008); bx(P, .14, .11, .07, 'hull2', -.7, h + .1, .19, .01); bx(P, .14, .11, .05, 'hull2', -.7, h + .1, .33, .01); [bx(P, .14, .04, .012, 'steel', -.7, h + .135, z, 0) for z in (.232, .3)]; cy(P, .012, .3, 'steel', -.7, h + .08, .4, 'z', 10); rod(P, 'steel', .007, (-.8, h + .08, .53), (-.6, h + .08, .53), n=8)
    bx(P, .12, .05, .14, 'dark', .3, h + .025, -.1, .008); cy(P, .06, .2, 'orange', .3, h + .13, -.1, 'x', 22, bev=.01); [cy(P, .075, .025, 'concrete', x, h + .13, -.1, 'x', 26) for x in (.17, .43)]; [cy(P, .02, .012, 'steel', x, h + .13, -.1, 'x', 10) for x in (.152, .448)]; case(P, .4, .2, .2, 'red', -.35, .195, 0, .04); rod(P, 'steel', .008, (-.47, .39, 0), (-.47, .44, 0), (-.23, .44, 0), (-.23, .39, 0)); la(P, [(.09, 0), (.11, .2), (.1, .2), (.08, .01), (0, .01)], 'clad', -.75, .195, .05, 20); return [finish(P, 'workbench', floor=0, dist=.3)]

def welding_set():
    """Trolley welder: transformer case, gas bottle, leads, mask on a hook."""
    P = []; bx(P, .5, .04, .8, 'hull2', 0, .16, 0, .008); wheel(P, .13, .05, -.28, .13, -.25); wheel(P, .13, .05, .28, .13, -.25); [wheel(P, .05, .03, x, .05, .33, 'rubber', 'steel', 3) for x in (-.2, .2)]; case(P, .42, .5, .42, 'yellow', 0, .18, .16, .07, .015); f = FR((0, .18, .37), P); f.box(0, .37, .34, .16, 0, .01, 'dark', .003); f.add(cyl('dl', .05, .003, 'white', f.at(-.09, .37, .012), n=24, axis='z')); f.beam((-.09, .37), (-.065, .4), .004, .002, 'red', .0135, 0); f.add(cyl('kn', .035, .03, 'orange', f.at(.08, .37, .025), n=18, axis='z')); f.slats(0, .19, .32, .12, 6, 'hull2', 0, .012)
    for u, s in ((-.12, 'brass'), (.12, 'brass')): f.add(cyl('tm', .022, .04, s, f.at(u, .07, .02), n=14, axis='z'))
    [SIDE((s * .21, .4, .16), s, P).slats(0, 0, .3, .2, 6, 'dark', 0, .008) for s in (-1, 1)]; la(P, [(.09, 0), (.1, .02), (.1, .85), (.08, .95), (.03, 1.0), (.03, 1.04)], 'clad', 0, .18, -.24, 26); la(P, [(.1005, .7), (.102, .705), (.102, .78), (.1005, .785)], 'orange', 0, .18, -.24, 26); cy(P, .018, .06, 'brass', 0, 1.25, -.24, n=12); cy(P, .035, .02, 'red', 0, 1.29, -.24, n=16); [P.append(cyl('ga', .03, .02, 'steel', (x, 1.26, -.19), n=16, axis='z')) for x in (-.05, .05)]; rod(P, 'brass', .008, (-.05, 1.24, -.21), (.05, 1.24, -.21)); [bx(P, .24, .03, .02, 'steel', 0, y, -.135, .003) for y in (.45, .85)]
    rod(P, 'steel', .013, (-.22, .18, -.38), (-.22, 1.0, -.46), (.22, 1.0, -.46), (.22, .18, -.38)); rod(P, 'rubber', .013, (.12, .25, .41), (.25, .2, .5), (.38, .03, .4), (.42, .015, .1), (.5, .015, .3), (.45, .015, .55), (.3, .015, .6), smooth=2); rod(P, 'rubber', .013, (-.12, .25, .41), (-.22, .2, .5), (-.35, .03, .45), (-.45, .015, .2), (-.4, .015, .55), smooth=2); rod(P, 'orange', .017, (.3, .02, .6), (.16, .025, .64)); rod(P, 'steel', .005, (.16, .025, .64), (.0, .03, .66), n=6); bx(P, .08, .03, .04, 'steel', -.4, .02, .58, .004)
    M = loft('mk', [[(.1 * w * math.sin(a), y, -.47 - .1 * w * math.cos(a)) for a in [-1.2 + i * .3 for i in range(9)]] + [(.092 * w * math.sin(a), y, -.47 - .092 * w * math.cos(a)) for a in [1.2 - i * .3 for i in range(9)]] for y, w in ((.72, .55), (.8, .9), (.92, 1.1), (1.0, .95))], 'dark'); P.append(M); bx(P, .1, .05, .012, 'glass', 0, .9, -.58, .003); return [finish(P, 'welding_set', floor=0, dist=.25)]

def generator():
    """Diesel set on skids: open ribbed engine, round alternator, control box, exhaust."""
    P = []; [bx(P, .12, .12, 2.3, 'hull2', x, .06, 0, .015) for x in (-.4, .4)]; [bx(P, .92, .08, .1, 'hull2', 0, .14, z, .01) for z in (-.95, -.2, .4, .95)]; bx(P, .62, .5, .95, 'yellow', 0, .5, .3, .04); bx(P, .4, .2, .9, 'yellow', 0, .82, .3, .04)
    for i in range(4): z = -.04 + i * .23; bx(P, .3, .1, .19, 'hull2', 0, .96, z, .02); [cy(P, .02, .03, 'brass', x, 1.02, z, n=10) for x in (-.08, .08)]; rod(P, 'steel', .032, (.18, .84, z), (.32, .86, z), (.38, .9, z), n=12, smooth=1); [bx(P, .64, .012, .17, 'yellow', 0, .4 + k * .07, z, 0) for k in range(4)]
    rod(P, 'orange', .05, (.4, .92, -.1), (.4, .92, .75), n=16); rod(P, 'orange', .05, (.4, .92, .3), (.5, 1.05, .3), (.5, 1.5, .3), n=16); la(P, [(.05, 1.35), (.1, 1.4), (.1, 1.75), (.05, 1.8), (.05, 1.95)], 'steel', .5, 0, .3, 20); la(P, [(.3, -.33), (.33, -.3), (.33, .25), (.28, .33)], 'orange', 0, .52, -.55, 32, 'z'); [bx(P, .04, .02, .42, 'orange', .335 * math.cos(a), .52 + .335 * math.sin(a), -.57, 0, (0, 0, a)) for a in [i * math.tau / 18 for i in range(18)]]; [la(P, [(.31, -.02), (.36, -.018), (.36, .018), (.31, .02)], 'hull2', 0, .52, z, 32, 'z') for z in (-.86, -.24)]
    bx(P, .75, .8, .1, 'hull2', 0, .6, .95, .02); f = FR((0, .6, 1.0), P); f.slats(0, 0, .64, .66, 14, 'dark', 0, .025); cy(P, .03, .12, 'steel', .2, 1.03, .95, n=14); cy(P, .04, .02, 'red', .2, 1.1, .95, n=14); case(P, .5, .42, .2, 'hull', 0, .95, -.55, .07); bx(P, .1, .12, .1, 'hull2', 0, .9, -.55, .01); g = Wall((-.0, .95, -.65), (-1, 0, 0), (0, 1, 0), P)
    for i in range(3): g.add(cyl('dl', .045, .006, 'white', g.at(-.14 + i * .14, .3, .003), n=22, axis='z')); g.beam((-.14 + i * .14, .3), (-.12 + i * .14, .325), .004, .002, 'red', .007, 0)
    keys(g, 0, .14, 6, 2, .06, 'white', 'orange'); la(P, [(.1, -.08), (.12, -.06), (.12, .06), (.1, .08)], 'dark', -.42, .8, .55, 24, 'z'); rod(P, 'rubber', .04, (-.42, .8, .47), (-.4, .82, .2), (-.2, .86, .15), smooth=1, n=12); rod(P, 'rubber', .025, (-.25, 1.0, -.5), (-.45, .7, -.5), (-.5, .15, -.6), (-.5, .03, -1.1), smooth=1); return [finish(P, 'generator', floor=0, dist=.35)]

def boiler():
    """Upright heating boiler: banded drum, fire door, gauges, flue to 2.6 m."""
    P = []; la(P, [(.5, 0), (.5, .08), (.44, .1), (.44, .16)], 'hull2', n=36); la(P, [(.44, .16), (.46, .2), (.46, 1.7), (.4, 1.84), (.2, 1.93), (.13, 1.95), (.13, 2.6)], 'clad', n=36); [la(P, [(.46, y), (.475, y + .005), (.475, y + .045), (.46, y + .05)], s, n=36) for y, s in ((.3, 'steel'), (.95, 'orange'), (1.6, 'steel'))]; [la(P, [(.13, y), (.15, y + .005), (.15, y + .035), (.13, y + .04)], 'steel', n=24) for y in (2.05, 2.5)]
    bx(P, .42, .4, .16, 'hull2', 0, .58, .42, .02); D = []; f = FR((0, .58, .5), D); f.poly(clip(.36, .34, .06, 0, -.17), 0, .035, 'dark', .008); f.slats(-.02, .02, .22, .14, 4, 'orange', .036, .008); f.box(.15, -.06, .03, .12, .035, .06, 'steel', .005); [cy(D, .016, .08, 'steel', -.185, .58 + v, .515, n=10) for v in (-.1, .1)]
    for x, y in ((-.15, 1.3), (.12, 1.3)): cy(P, .07, .03, 'steel', x, y, .47, 'z', 26); cy(P, .06, .003, 'white', x, y, .487, 'z', 26); g = FR((x, y, .489), P); g.beam((0, 0), (.03, .03), .006, .002, 'red', 0, 0)
    rod(P, 'steel', .04, (.42, 1.4, 0), (.62, 1.4, 0), (.62, .3, 0), (.62, .3, -.45), n=14); rod(P, 'steel', .04, (-.42, .4, 0), (-.62, .4, 0), (-.62, 1.9, 0), (-.62, 1.9, -.45), n=14); flange(P, 'hull2', .04, .62, .9, 0, 'y', .02); flange(P, 'hull2', .04, -.62, 1.2, 0, 'y', .02); la(P, [(.06, 0), (.08, .02), (.02, .03)], 'red', -.62, .8, .1, 18, 'z'); cy(P, .012, .1, 'steel', -.62, .8, .05, 'z', 10); la(P, [(.1, -.12), (.12, -.1), (.12, .1), (.1, .12)], 'orange', .66, .2, .3, 24, 'z'); rod(P, 'steel', .025, (.6, .28, .3), (.6, .5, .3), (.44, .5, .2), n=10); return [finish(P, 'boiler', floor=0, dist=.35), finish(D, 'fire_door', (-.185, .58, .515), dist=.1)]

def storage_rack():
    """2.5 m stores bay, 4 levels loaded; upright frames shared from bay to bay."""
    P = []; h = 2.6; d = .8
    for s in (-1, 1):
        for z in (-d / 2 + .04, d / 2 - .04): bx(P, .06, h, .08, 'orange', s * 1.22, h / 2, z, 0); bx(P, .1, .015, .14, 'steel', s * 1.2, .008, z, 0); f = FR((s * 1.22, 0, z + .04), P); [f.box(0, .1 + k * .1, .02, .045, 0, .0015, 'dark', 0) for k in range(25)]
        [P.append(bar('br', (s * 1.22, y, -.36), (s * 1.22, y + .5, .36), .03, .02, 'steel', 0)) for y in (.15, 1.35)]; [P.append(bar('br', (s * 1.22, y + .5, .36), (s * 1.22, y + 1.0, -.36), .03, .02, 'steel', 0)) for y in (.15, 1.35)]
    R = random.Random(21)
    for y in (.15, .8, 1.45, 2.1):
        [bx(P, 2.38, .1, .045, 'yellow', 0, y, z, 0) for z in (-.36, .36)]; bx(P, 2.38, .02, .68, 'steel', 0, y + .045, 0, 0); f = FR((0, y, .383), P); f.box(-.9, 0, .2, .05, 0, .002, 'white', 0); f.box(.5, 0, .2, .05, 0, .002, 'white', 0); x = -1.12
        while x < .8:
            w = R.uniform(.28, .55); k = R.uniform(.2, .42); q = R.random(); dd = R.uniform(.4, .62); c = x + w / 2; b = y + .056; s = R.choice(('hull', 'clad', 'hull2', 'white', 'red', 'brass'))
            if c + w / 2 > 1.16: break
            if q < .55: case(P, w, k, dd, s, c, b, .02, .04); g = FR((c, b, .02 + dd / 2), P); g.box(0, k * .5, w * .5, k * .25, 0, .002, 'pad', 0); g.box(0, k * .53, w * .35, .015, .002, .003, 'dark', 0); g.box(0, .025, w * .9, .02, 0, .004, 'orange', 0)
            elif q < .8: n = 2; [la(P, [(.09, 0), (.1, .015), (.1, .28), (.07, .32), (.03, .33), (.03, .36)], s, c + (i - .5) * .22, b, .05, 18) for i in range(n)]; w = .46
            else: [rod(P, s, .035, (x + .04 + i * .08 + (j % 2) * .04, b + .035 + j * .068, -.33), (x + .04 + i * .08 + (j % 2) * .04, b + .035 + j * .068, .36), n=12) for j in range(3) for i in range(5 - j)]; w = .42
            x += w + R.uniform(.06, .2)
    return [finish(P, 'storage_rack', floor=0, dist=.4)]

def fuel_tank():
    """Horizontal fuel bowser on saddles, 4.2 m long on Z, walk plate and manway."""
    P = []; y = 1.45; r = .85; la(P, [(.05, -2.1), (.5, -2.05), (.78, -1.9), (r, -1.7), (r, 1.7), (.78, 1.9), (.5, 2.05), (.05, 2.1)], 'hull', 0, y, 0, 44, 'z'); [la(P, [(r, z - .04), (r + .015, z - .035), (r + .015, z + .035), (r, z + .04)], s, 0, y, 0, 44, 'z') for z, s in ((-1.6, 'steel'), (-.55, 'steel'), (.55, 'steel'), (1.6, 'steel'))]; [la(P, [(r + .001, z - .1), (r + .004, z - .1), (r + .004, z + .1), (r + .001, z + .1)], 'orange', 0, y, 0, 44, 'z') for z in (0,)]
    for z in (-1.1, 1.1): P.append(prism('sd', [(-.8, .1), (.8, .1), (.72, 1.0), (.5, .77), (.2, .63), (-.2, .63), (-.5, .77), (-.72, 1.0)], .22, 'concrete', 'z', (0, 0, z), bev=.015)); bx(P, 1.9, .12, .4, 'concrete', 0, .06, z, .02)
    la(P, [(.26, 0), (.26, .16), (.31, .17), (.31, .21), (.05, .25)], 'hull2', 0, y + r - .03, .75, 28); P.append(bolts('mb', [(.285 * math.cos(i * .524), y + r + .18, .75 + .285 * math.sin(i * .524)) for i in range(12)], (0, 1, 0), .02, 'steel', .02)); rod(P, 'steel', .02, (-.12, y + r + .2, .75), (-.12, y + r + .3, .75), (.12, y + r + .3, .75), (.12, y + r + .2, .75)); bx(P, .5, .025, 1.6, 'steel', 0, y + r + .03, -.55, .004); [bx(P, .46, .006, .03, 'dark', 0, y + r + .045, -1.25 + i * .1, 0) for i in range(15)]; [rod(P, 'yellow', .018, (s * .3, y + r - .08, -1.3), (s * .3, y + r + .85, -1.3), (s * .3, y + r + .85, .2), (s * .3, y + r - .08, .2)) for s in (-1, 1)]; [rod(P, 'yellow', .012, (s * .3, y + r + .45, -1.3), (s * .3, y + r + .45, .2)) for s in (-1, 1)]
    [rod(P, 'yellow', .018, (x, .1, -2.18), (x, y + r + .1, -2.18), (x, y + r + .1, -1.35)) for x in (-.2, .2)]; [rod(P, 'yellow', .012, (-.2, .3 + i * .28, -2.18), (.2, .3 + i * .28, -2.18)) for i in range(8)]; rod(P, 'steel', .05, (0, .9, 1.95), (0, .55, 2.0), (0, .55, 2.35), n=14); flange(P, 'hull2', .05, 0, .55, 2.36, 'z', .02); la(P, [(.09, 0), (.1, .02), (.03, .03)], 'red', 0, .72, 2.18, 18); cy(P, .015, .16, 'steel', 0, .64, 2.18, n=8)
    for s in (-1, 1): f = SIDE((s * (r + .006), y, 0), s, P); words(f, 'FUEL', -1.05, -.08, .3, 'white', .0); q = [(1.05, -.2), (1.25, 0), (1.05, .2), (.85, 0)]; f.poly(q, -.03, .004, 'red', 0); f.poly(inset(q, .025), .0, .006, 'white', 0); badge(f, 1.0, -.03, .06, 'dark', .006)
    return [finish(P, 'fuel_tank', floor=0, dist=.6)]

def fuel_pump():
    """Refuelling pump: leaning column, drum counter, hose on a half hoop."""
    P = []; bx(P, .7, .1, .55, 'concrete', 0, .05, 0, .02); P.append(prism('bd', [(-.2, .1), (.2, .1), (.17, 1.0), (.23, 1.2), (.16, 1.55), (-.16, 1.55)], .5, 'orange', 'x', (0, 0, 0), bev=.03)); la(P, [(.0, -.26), (.2, -.26), (.22, -.22), (.22, .22), (.2, .26), (0, .26)], 'hull2', 0, 1.6, 0, 30, 'x'); f = Wall((0, 1.2, .232), (1, 0, 0), (0, .35, -.07), P); f.box(0, .16, .4, .2, 0, .012, 'dark', .005)
    for i, c in enumerate('03170'): f.box(-.14 + i * .07, .16, .06, .1, .012, .018, 'white', .006); words(f, c, -.14 + i * .07, .125, .06, 'dark', .02)
    g = Wall((0, .15, .205), (1, 0, 0), (0, .85, -.03), P); g.box(0, .4, .42, .6, 0, .012, 'hull', .008); g.slats(0, .2, .32, .14, 5, 'dark', .012, .01); words(g, 'DIESEL', 0, .52, .075, 'white', .013); badge(g, -.05, .42, .04, n=.012); h = SIDE((.25, 1.05, 0), 1, P); h.box(0, 0, .16, .3, 0, .05, 'hull2', .01); h.box(0, .05, .06, .14, .05, .055, 'dark', 0); P.append(loft('nz', [[(.33 + a * w, y, z + b * w) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for y, z, w in ((.98, .02, .02), (1.06, .0, .025), (1.14, -.02, .02))], 'red')); rod(P, 'steel', .012, (.33, 1.14, -.02), (.33, 1.24, -.03), (.3, 1.28, -.03)); rod(P, 'steel', .006, (.33, .99, .04), (.36, 1.04, .07), (.33, 1.1, .03), n=6)
    rod(P, 'rubber', .02, (.33, .98, .02), (.38, .5, .1), (.42, .2, .1), (.46, .5, -.05), (.42, 1.4, -.1), (.3, 1.62, -.05), (.24, 1.6, 0), smooth=2, n=10); la(P, [(.05, 1.8), (.07, 1.82), (.06, 1.9), (.02, 1.92)], 'lamp', 0, 0, 0, 16); return [finish(P, 'fuel_pump', floor=0, dist=.25)]

def server_rack():
    """Data rack: eleven modules, patch leads, door frame open."""
    P = []; w, h, d = .7, 2.1, .85; [bx(P, .04, h, d, 'hull2', s * (w / 2 - .02), h / 2, 0, .008) for s in (-1, 1)]; bx(P, w, .06, d, 'hull2', 0, h - .03, 0, .01); bx(P, w, .1, d, 'dark', 0, .05, 0, .01); bx(P, w - .06, h - .1, .7, 'dark', 0, h / 2, -.06, 0); f = FR((0, .12, .29), P); R = random.Random(4); v = 0
    for i in range(11):
        k = (.13, .17, .2)[(i * 7) % 3]; f.box(0, v + k / 2, .6, k - .01, 0, .05, ('hull', 'white', 'hull', 'clad')[i % 4], .004); m = i % 4; [f.box(s * .275, v + k / 2, .012, k * .6, .05, .075, 'steel', .003) for s in (-1, 1)]
        if m == 0: [f.box(-.2 + j * .045, v + k / 2, .035, k * .7, .05, .056, 'dark', 0) for j in range(9)]; [f.box(-.2 + j * .045, v + k * .72, .01, .01, .056, .059, 'lamp' if R.random() < .6 else 'orange', 0) for j in range(9)]
        elif m == 1: f.slats(-.06, v + k / 2, .34, k * .6, 4, 'dark', .05, .006); f.box(.19, v + k / 2, .08, .05, .05, .054, 'screen', 0)
        elif m == 2: [f.add(cyl('jk', .009, .006, 'brass', f.at(-.22 + j * .04, v + k * (.3 + .35 * q), .053), n=8, axis='z')) for j in range(12) for q in (0, 1)]
        else: f.add(cyl('rl', k * .32, .012, 'dark', f.at(-.13, v + k / 2, .056), n=24, axis='z')); f.add(cyl('rl', k * .32, .012, 'dark', f.at(.06, v + k / 2, .056), n=24, axis='z')); f.box(.2, v + k / 2, .06, .04, .05, .056, 'orange', 0)
        v += k
        if v > 1.72: break
    for i in range(9): a = (-.22 + i * .05, R.uniform(.35, .6)); b = (R.uniform(-.22, .22), R.uniform(.9, 1.5)); f.pipe([(a[0], a[1], .05), (a[0], a[1], .09), ((a[0] + b[0]) / 2, min(a[1], b[1]) - .02, .12), (b[0], b[1], .09), (b[0], b[1], .05)], .005, ('orange', 'yellow', 'red', 'rubber')[i % 4], 6)
    [SIDE((s * w / 2, 1.05, 0), s, P).slats(0, .5, .6, .5, 10, 'hull2', 0, .01) for s in (-1, 1)]; [SIDE((s * w / 2, 1.05, 0), s, P).box(0, -.55, .85, .05, 0, .004, 'orange', 0) for s in (-1, 1)]; [rod(P, 'rubber', .03, (x, h - .02, -.2), (x, h + .12, -.2), (x, h + .16, -.42), smooth=1, n=10) for x in (-.15, 0, .15)]; return [finish(P, 'server_rack', floor=0, dist=.2)]

def leafy(P, x, y, z, R, k=1, slot='interior'):
    for i in range(9):
        a = i * 2.4 + R.uniform(-.3, .3); e = R.uniform(.35, 1.15); l = k * R.uniform(.09, .16); w = l * .3; c, s = math.cos(a), math.sin(a); V = []
        for t, q in ((0, .15), (.35, .9), (.7, 1), (1, .08)): r = l * t; hh = l * (t * math.sin(e) - .45 * t * t * math.cos(e)); r *= math.cos(e) * .7 + .4; V += [(x + c * r - s * w * q, y + hh + .012 * q, z + s * r + c * w * q), (x + c * r, y + hh, z + s * r), (x + c * r + s * w * q, y + hh + .012 * q, z + s * r - c * w * q)]
        U = [(px, py - .003, pz) for px, py, pz in V]; F = [(j * 3 + b, j * 3 + b + 1, j * 3 + b + 4, j * 3 + b + 3) for j in range(3) for b in (0, 1)]; P.append(mesh('lf', V + U, F + [tuple(12 + q for q in f[::-1]) for f in F] + [(j * 3 + b, j * 3 + 3 + b, j * 3 + 15 + b, j * 3 + 12 + b) for j in range(3) for b in (0, 2)], slot, True))
def hydroponic_bay():
    """2.5 m two-level grow bay: gutters, lamps, feed line; crops alternate leaf and fruit."""
    P = []; R = random.Random(6); [bx(P, .05, 2.1, .05, 'white', x, 1.05, z, 0) for x in (-1.225, 1.225) for z in (-.32, .32)]
    for y in (.55, 1.35):
        for z in (-.17, .17):
            o = [(z - .13, y), (z - .15, y + .13), (z - .13, y + .13), (z - .11, y + .02), (z + .11, y + .02), (z + .13, y + .13), (z + .15, y + .13), (z + .13, y)]; P.append(prism('gt', o, BAY, 'white', 'x', bev=0)); bx(P, BAY, .02, .24, 'brass', 0, y + .105, z, 0)
            for i in range(9): x = -1.1 + i * .275; cy(P, .04, .03, 'dark', x, y + .118, z, n=12); leafy(P, x, y + .125, z, R, 1.25 if (i + (z > 0)) % 3 else .9); [la(P, [(.004, 0), (.018, .01), (.02, .022), (.012, .036), (.003, .038)], 'red', x + .05 * math.cos(j * 2.1), y + .16 + .02 * j, z + .05 * math.sin(j * 2.1), 10) for j in range(3) if (i + (z > 0)) % 3 == 0]
        bx(P, BAY, .04, .3, 'hull2', 0, y + .64, 0, 0); [cy(P, .014, 2.3, 'lamp', 0, y + .605, z, 'x', 10) for z in (-.08, .08)]; [bx(P, .04, .04, .66, 'steel', x, y - .02, 0, 0) for x in (-1.225, 0, 1.225)]; rod(P, 'rubber', .012, (-1.25, y + .15, .335), (1.25, y + .15, .335), n=8); [rod(P, 'rubber', .005, (-1.0 + i * .5, y + .15, .335), (-1.0 + i * .5, y + .17, .28), (-1.0 + i * .5, y + .12, .22), n=6) for i in range(5)]
    bx(P, BAY, .03, .6, 'steel', 0, .1, 0, 0); la(P, [(.14, 0), (.15, .02), (.15, .3), (.12, .34), (.04, .35)], 'orange', -.7, .115, 0, 22); la(P, [(.14, 0), (.15, .02), (.15, .3), (.12, .34), (.04, .35)], 'clad', -.3, .115, 0, 22); bx(P, .3, .22, .24, 'hull2', .5, .225, 0, .015); cy(P, .07, .16, 'orange', .75, .22, 0, 'x', 18); rod(P, 'rubber', .014, (.5, .33, 0), (.5, .45, .2), (.9, .5, .335), (.9, .7, .335), smooth=1); return [finish(P, 'hydroponic_bay', floor=0, dist=.25, rays=20)]

def washbasin():
    """Trough basin with pedal tap, mirror shelf and drain."""
    P = []; w = .8; y = .84
    o = [(-w / 2, 0), (w / 2, 0), (w / 2, .36), (w / 2 - .08, .44), (-w / 2, .44)]; A = [Vector((a, y, .0 + b)) for a, b in o]; I = [(a[0], a[1]) for a in inset(o, .04)]; J = inset(o, .1); O2 = inset(o, .06); rings = [[(a, y - .16, b) for a, b in O2], [(a, y - .02, b) for a, b in o], [(a, y, b) for a, b in o], [(a, y, b) for a, b in I], [(a, y - .12, b) for a, b in J]]; P.append(bevel(loft('bs', rings, 'white', smooth=False), .008, 1)); cy(P, .025, .004, 'steel', 0, y - .117, .2, n=18); bx(P, w, .3, .015, 'white', 0, y + .13, .008, .004); rod(P, 'steel', .018, (0, y - .16, .2), (0, .5, .2), (0, .42, .14), (0, .5, .08), (0, .5, 0), smooth=1, n=12)
    rod(P, 'steel', .013, (0, y + .1, .01), (0, y + .1, .08), (0, y + .2, .1), (0, y + .2, .2), (0, y + .13, .21), smooth=1, n=10); [(la(P, [(.026, 0), (.03, .01), (.02, .03)], s, x, y + .1, .02, 14, 'z')) for x, s in ((-.12, 'red'), (.12, 'clad'))]; [P.append(prism('bk', [(.0, .5), (.03, .5), (.32, y - .17), (0, y - .17)], .025, 'hull2', 'x', (x, 0, 0), bev=.004)) for x in (-.28, .28)]
    f = FR((0, 1.25, 0), P); q = clip(.62, .62, .1); f.poly(q, 0, .02, 'steel', .004); f.poly(inset(q, .02), .02, .024, 'glass', 0); f.poly(inset(q, .02), .018, .022, 'pad', 0); bx(P, .66, .015, .12, 'steel', 0, 1.2, .06, .003); mug(P, .22, 1.208, .06, 'orange', .4); rod(P, 'red', .004, (.22, 1.22, .06), (.245, 1.37, .06), n=6); bx(P, .08, .03, .05, 'pad', -.2, 1.222, .06, .01); bx(P, .5, .04, .05, 'lamp', 0, 1.92, .03, .006); bx(P, .56, .06, .03, 'hull2', 0, 1.92, .015, .006)
    rod(P, 'steel', .01, (.44, .7, .02), (.44, .7, .1), (.44, .7, .36), n=8); P.append(loft('tw', [[(.44 + .012 * math.sin(z * 40) + e, yy, z) for e, z in [(.006, .1 + i * .03) for i in range(8)] + [(-.012, .31 - i * .03) for i in range(8)]] for yy in (.32, .5, .712)], 'cloth')); bx(P, .16, .02, .1, 'dark', 0, .04, .3, .005); P.append(bar('pl', (0, .04, .26), (0, .1, .0), .04, .012, 'steel')); return [finish(P, 'washbasin', dist=.2)]

def shower_stall():
    """0.9 m stall unit: tray, ribbed back, pull-chain head, curtain. Side by side on X."""
    P = []; w = .9; d = .9; bx(P, w, .1, d, 'white', 0, .05, 0, .01); f = TOP((0, .1, 0), P); f.ring([(-.45, -.45), (.45, -.45), (.45, .45), (-.45, .45)], .06, 0, .05, 'white', .01); f.box(0, 0, .22, .22, 0, .004, 'steel', .001); [f.box(-.08 + i * .032, 0, .012, .18, .004, .005, 'dark', 0) for i in range(6)]; b = FR((0, .1, -.43), P); b.box(0, 1.05, w, 2.1, -.02, 0, 'white', 0); [b.box(0, .15 + i * .15, w, .006, 0, .002, 'dark', 0) for i in range(14)]; [b.box(x, 1.05, .006, 2.1, 0, .002, 'dark', 0) for x in (-.3, -.15, 0, .15, .3)]; b.box(0, 1.2, w, .06, .0, .004, 'orange', 0)
    [bx(P, .03, 2.1, d - .1, 'hull', s * .435, 1.15, -.02, .004) for s in (-1, 1)]; rod(P, 'steel', .016, (0, .95, -.4), (0, 2.05, -.4), (0, 2.12, -.32), (0, 2.12, -.1), smooth=1, n=12); la(P, [(.09, 2.04), (.095, 2.05), (.09, 2.065), (.02, 2.11)], 'steel', 0, 0, -.08, 24); P.append(bolts('hl', [(r * math.cos(a), 2.041, -.08 + r * math.sin(a)) for r in (.03, .065) for a in [i * .785 for i in range(8)]], (0, -1, 0), .005, 'dark', .003)); [rod(P, 'steel', .012, (0, 1.05, -.4), (x, 1.05, -.4), n=8) for x in (-.15, .15)]; [la(P, [(.035, 0), (.04, .012), (.02, .03)], s, x, 1.05, -.39, 16, 'z') for x, s in ((-.15, 'red'), (.15, 'clad'))]; rod(P, 'brass', .003, (.12, 2.1, -.3), (.12, 1.55, -.3), n=6); la(P, [(.004, -.03), (.016, -.015), (.016, .015), (.004, .03)], 'orange', .12, 1.53, -.3, 12)
    rod(P, 'steel', .013, (-.45, 2.12, .42), (.45, 2.12, .42), n=10); C = []; n = 40; L = lambda e: [(-.42 + .5 * i / n, .42 + .025 * math.sin(i * 1.25) + e) for i in range(n + 1)]; q = L(.002) + L(-.002)[::-1]; C.append(loft('ct', [[(x, y, z) for x, z in q] for y in (.2, 1.2, 2.08)], 'pad')); [C.append(loft('rg', [[(-.4 + i * .1 + e, 2.1 + r * math.cos(a), .42 + r * math.sin(a)) for r, e in ((.02, -.003), (.02, .003), (.026, .003), (.026, -.003))] for a in [k * math.tau / 10 for k in range(11)]], 'steel')) for i in range(5)]; return [finish(P, 'stall', floor=0, dist=.35), finish(C, 'curtain', (-.42, 2.12, .42), dist=.1)]

V = lambda e, t, f=40: (e, t, f, (560, 460))
def Q(s, y=None, k=1.0): return {'q': V((s * 1.15 * k, (y if y is not None else s * .5) + s * .7, s * 2.0 * k), (0, y if y is not None else s * .5, 0), 32)}
TABLE = {
 'child_trike': (child_trike, Q(.85, .28)), 'barricade': (barricade, Q(2.6, 1.1)), 'settlement_sign': (settlement_sign, {'q': V((1.5, 1.9, 7.5), (0, 1.55, 0), 36)}), 'wall_terminal': (wall_terminal, Q(1.0, 1.3)), 'intercom': (intercom, Q(.5, 1.4)), 'beacon_lamp': (beacon_lamp, Q(.3, .11)), 'vent_duct': (vent_duct, {'q': V((2.6, -1.2, 3.4), (0, .3, 0), 42)}), 'shaft_ladder': (shaft_ladder, Q(2.6, 1.25)), 'pipe_valve': (pipe_valve, Q(1.9, 1.15)), 'extinguisher': (extinguisher, Q(.75, 1.05)), 'ceiling_light': (ceiling_light, {'q': V((1.6, -1.5, 2.6), (0, -.08, 0), 42)}), 'uplink_dish': (uplink_dish, Q(3.3, 1.7)), 'flood_mast': (flood_mast, {'q': V((4, 3, 10), (0, 3.2, 0), 40), 'head': V((1.8, 5.2, 4), (0, 6.2, 0), 32)}), 'pad_marker': (pad_marker, Q(.7, .28)), 'mooring_bollard': (mooring_bollard, Q(1.0, .36)), 'cable_tray': (cable_tray, {'q': V((1.2, 1.0, 2.6), (0, -.05, .1), 42)}), 'floor_grating': (floor_grating, Q(2.6, 0)),
 'med_cabinet': (med_cabinet, Q(1.0, 1.52)), 'med_bed': (med_bed, Q(2.0, .85)), 'microscope': (microscope, Q(.45, .2)), 'med_scanner': (med_scanner, Q(2.6, .95)),
 'office_chair': (office_chair, Q(1.1, .5)), 'desk_cluttered': (desk_cluttered, Q(1.6, .6)), 'admin_desk': (admin_desk, Q(2.1, .55)), 'vending_machine': (vending_machine, Q(2.0, .95)), 'coffee_machine': (coffee_machine, Q(.55, .22)), 'bar_counter': (bar_counter, Q(2.3, .65)), 'bar_stool': (bar_stool, Q(.9, .4)),
 'school_desk': (school_desk, Q(1.2, .4)), 'toy_set': (toy_set, Q(1.5, .05)), 'drawings_board': (drawings_board, {'q': V((.5, 1.45, 2.6), (0, 1.35, 0), 42)}),
 'workbench': (workbench, Q(2.0, .85)), 'welding_set': (welding_set, Q(1.4, .6)), 'generator': (generator, Q(2.6, .85)), 'boiler': (boiler, Q(2.6, 1.25)), 'storage_rack': (storage_rack, Q(2.9, 1.25)), 'fuel_tank': (fuel_tank, {'q': V((5.2, 3.6, 5.6), (0, 1.4, 0), 40)}), 'fuel_pump': (fuel_pump, Q(1.7, .95)), 'server_rack': (server_rack, Q(2.0, 1.05)), 'hydroponic_bay': (hydroponic_bay, Q(2.5, 1.05)), 'washbasin': (washbasin, Q(1.3, 1.2)), 'shower_stall': (shower_stall, Q(2.2, 1.1)),
}
if __name__ == '__main__': run(TABLE)

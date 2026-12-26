"""Rooms of the USS Sulaco, the EEV and the rooms of the USCSS Nostromo, after stills of the films. Front +Z, floor y 0, metres.
Repeatable pieces run along X over exactly 5 m (or 2.5 m) and stop flat at both ends, so that copies close up edge to edge."""
from build_ud4l_interior import *

def word(P, s, o, right, up, h, slot, t=.004, align='CENTER'):
    """Lettering with Blender's own sans font, as thin relief; o: middle of the base line."""
    c = bpy.data.curves.new('w', 'FONT'); c.body = s; c.size = h * 1.33; c.align_x = align; c.resolution_u = 2; c.extrude = t / 2; c.offset = h * .035; ob = bpy.data.objects.new('w', c); bpy.context.collection.objects.link(ob); bpy.context.view_layer.update()
    m = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); r, u = Vector(right).normalized(), Vector(up).normalized(); n = r.cross(u); o = Vector(o)
    P.append(mesh('w', [o + r * v.co.x * 1.22 + u * v.co.y + n * (v.co.z + t / 2) for v in m.vertices], [tuple(p.vertices) for p in m.polygons], slot)); bpy.data.objects.remove(ob); bpy.data.meshes.remove(m); bpy.data.curves.remove(c); return P[-1]
def fw(f, s, u, v, h, slot='white', n=0, t=.004): return word(f.P, s, f.at(u, v, n), f.r, f.u, h, slot, t)
def haz(f, u0, v0, u1, v1, n, k, slot='yellow', back='dark', t=.004):
    """Slanted stripes, k periods; the pattern closes on itself at both ends."""
    if back: f.box((u0 + u1) / 2, (v0 + v1) / 2, u1 - u0, v1 - v0, n, n + t, back, 0)
    p = (u1 - u0) / k
    for i in range(k): a = u0 + i * p; f.poly([(a, v0), (a + p / 2, v0), (a + p, v1), (a + p / 2, v1)], n + t * .5, n + t * 1.8, slot, 0)
def grate(f, u, v, w, h, nu, nv, slot='steel', n=0, d=.03, t=.008):
    for i in range(nu + 1): f.box(u - w / 2 + i * w / nu, v, t, h, n - d, n, slot, 0)
    for i in range(nv + 1): f.box(u, v - h / 2 + i * h / nv, w, t, n - d * .8, n - .001, slot, 0)
def wire(P, slot, r, *p, n=7): P.append(tube('w', list(p), r, slot, n, 3))
def FL(o, P): return Wall(o, (1, 0, 0), (0, 0, -1), P)      # floor seen from above
def CE(o, P): return Wall(o, (1, 0, 0), (0, 0, 1), P)       # ceiling seen from below
def SD(o, P, s): return Wall(o, (0, 0, -s), (0, 1, 0), P)   # side wall facing s * X
def prof(P, pts, w, slot, x=0, bev=.02):
    """Outline given as (z, y), extruded over the width w across X."""
    P.append(prism('pr', pts, w, slot, 'x', (x, 0, 0), bev=bev, seg=1)); return P[-1]

# ---- Hangar ------------------------------------------------------------------------------------------------------------------------
def missile(P, x, y, z, L=2.5, r=.15, k=0):
    """White air-to-ground round along Z, nose +Z."""
    P.append(lathe('ms', [(a, b) for a, b in [(0, L / 2), (r * .32, L / 2 - .05), (r * .62, L / 2 - .16), (r * .88, L / 2 - .32), (r, L / 2 - .5), (r, L / 2 - .9), (r * 1.03, L / 2 - .91), (r * 1.03, L / 2 - .95), (r, L / 2 - .96), (r, -L / 2 + .12), (r * .86, -L / 2), (0, -L / 2)]], 'white', (x, y, z), axis='z', n=20)); P.append(cyl('ms', r * 1.015, .05, 'red' if k % 2 else 'yellow', (x, y, z + L / 2 - .62), axis='z', n=20)); P.append(cyl('ms', r * .6, .05, 'dark', (x, y, z - L / 2 - .01), axis='z', n=14))
    for a in range(4):
        q = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a * math.pi / 2 + math.pi / 4, 4, 'Z')
        for pts in ([(r, -L / 2 + .02), (r * 2.1, -L / 2 + .02), (r * 2.1, -L / 2 + .2), (r, -L / 2 + .46)], [(r, L / 2 - 1.3), (r * 1.7, L / 2 - 1.28), (r, L / 2 - 1.02)]): P.append(prism('fn', [(b, a_) for a_, b in pts], .014, 'white', 'x', bev=0)); P[-1].matrix_world = q @ P[-1].matrix_world

def sulaco_hangar_wall():
    """5 m of hangar wall, 8 m high: pressed panels, cranked column with its cyan strip, bay number, lamp trough at the foot."""
    P = []; f = FR((0, 0, 0), P); f.box(0, 4, 5, 8, -.2, -.06, 'hull', 0)
    for u in (-1.52, 1.52):
        for v, h in ((1.72, 2.1), (4.0, 2.2), (6.55, 2.6)): f.box(u, v, 1.86, h, -.06, .02, 'hull', .015, .05); f.ring(oct_(u, v - h / 2 + .16, 1.5, h - .32, .14), .035, .02, .035, 'hull2', .02)
        f.slats(u, 1.05, 1.2, .5, 7, 'hull2', .02, .05); f.corr(u - .75, 5.6, u + .75, 7.5, 'clad', .15, .04, .03); [f.box(u + a, 2.82, .5, .05, .02, .05, 'hull2', .01) for a in (-.4, .4)]; f.P.append(bolts('rv', [f.at(u + a, v, .02) for a in (-.86, .86) for v in (.8, 1.5, 2.3, 3.1, 3.9, 4.7, 5.4, 6.4, 7.6)], (0, 0, 1), .018, 'steel', .012))
    for v in (2.86, 5.18, 7.93): f.box(0, v, 5, .14, -.06, .1, 'hull2', .02)
    P.append(cyl('nb', .33, .02, 'white', f.at(1.52, 4.1, .035), axis='z', n=32)); fw(f, '13', 1.52, 3.95, .32, 'hull2', .046)
    for x, r, q in ((-2.32, .07, 'steel'), (-2.14, .045, 'orange'), (2.32, .06, 'clad')): f.pipe([(x, .55, .12), (x, 7.98, .12)], r, q); [f.box(x, v, r * 3.4, .06, -.06, .15, 'hull2', .01) for v in (1.2, 3.4, 5.8, 7.4)]
    # Column: vertical foot, crank inwards, vertical shaft; the light strip follows its front edge.
    path = [(0, 1.75), (.75, 1.75), (3.5, .62), (8, .62)]; w = .62
    prof(P, [(z, y) for y, z in path] + [(0, 8), (0, 3.9), (.62, 1.2), (.85, 0)], w, 'hull', 0, .03)
    for (y0, z0), (y1, z1) in zip(path, path[1:]):
        for s in (-1, 1): P.append(bar('cl', (s * (w / 2 - .06), y0, z0 + .01), (s * (w / 2 - .06), y1, z1 + .01), .12, .07, 'hull2', .015, up=(0, .3, 1)))
        P.append(bar('ne', (0, y0 + .08, z0 + .012), (0, y1, z1 + .012), .12, .05, 'screen', .01, up=(0, .3, 1))); d = Vector((0, y1 - y0, z1 - z0)); m = max(1, int(d.length / .75)); [P.append(bar('br', (-.2, y0 + d.y * i / m, z0 + d.z * i / m + .03), (.2, y0 + d.y * i / m, z0 + d.z * i / m + .03), .05, .04, 'hull2', .006)) for i in range(1, m)]
    for s in (-1, 1):
        g = SD((s * w / 2, 0, 0), P, s); q = lambda y, z: (-s * z, y); [g.poly([q(a, b) for a, b in L][::s], 0, .02, 'hull', .006, .03) for L in ([(.2, 1.0), (.2, 1.6), (.75, 1.6), (1.15, 1.42), (1.0, 1.15)], [(1.35, 1.2), (1.45, 1.34), (3.2, .62), (3.4, .3), (3.0, .5)], [(4.1, .12), (4.1, .5), (5.1, .5), (5.1, .12)], [(5.3, .12), (5.3, .5), (7.7, .5), (7.7, .12)])]; wire(P, 'rubber', .035, (s * .34, 7.9, .35), (s * .37, 5.4, .4), (s * .37, 4.1, .5), (s * .36, 2.4, .95), (s * .37, 1.1, 1.3), (s * .36, .1, 1.35))
    bx(P, .86, .12, 1.1, 'hull2', 0, .06, 1.35, .03); g = FR((0, 0, 1.76), P); haz(g, -.3, .16, .3, .3, .002, 3)
    # Lamp trough along the foot of the wall.
    f.poly([(-2.5, 0), (2.5, 0), (2.5, .5), (-2.5, .5)], -.06, .16, 'hull2', 0); bx(P, 5, .05, .5, 'hull2', 0, .52, .2, .0); [f.box(-2.5 + (i + .5) * .5, .27, .36, .13, .16, .185, 'lamp', .012) for i in range(10) if i not in (4, 5)]; [f.box(-2.5 + (i + .5) * .5, .27, .42, .2, .16, .172, 'dark', 0) for i in range(10) if i not in (4, 5)]
    return [finish([join(P, 'raw', False)], 'sulaco_hangar_wall', dist=1, rays=20)]

def tread(P, pts, alt, l=.04, w=.007, h=.005, slot='steel'):
    """Diamond plate: low ridges laid alternately on both diagonals, as one mesh."""
    V, F = [], []
    for p, a in zip(pts, alt):
        t = Vector((1, 0, 1 if a else -1)).normalized() * l; q = Vector((-t.z, 0, t.x)).normalized() * w; k = len(V); V += [p - t, p + q, p + t, p - q, p + Vector((0, h, 0)) - t * .5, p + Vector((0, h, 0)) + t * .5]; F += [(k, k + 1, k + 5, k + 4), (k + 1, k + 2, k + 5), (k + 2, k + 3, k + 4, k + 5), (k + 3, k, k + 4)]
    P.append(mesh('tr', V, F, slot))

def sulaco_hangar_floor():
    """5 x 5 m of deck: grating squares, tread plate, hazard strip running across and a service trap (`hatch`, hinged on its back edge)."""
    P = []; f = FL((0, 0, 0), P); bx(P, 5, .06, 5, 'dark', 0, -.17, 0, 0); hx, hz, hw, hl = .0, .95, 1.6, 1.3
    haz(f, -2.5, -.62, 2.5, -.22, -.004, 10); f.box(0, -.42, 5, .44, -.14, -.004, 'hull2', 0); [f.box(0, v, 5, .025, -.02, .004, 'steel', 0) for v in (-.635, -.205)]
    for i in range(4):                                       # grating squares in front of the strip
        for j in range(3): u, v = -2.5 + (i + .5) * 1.25, -2.5 + (j + .5) * .6166; f.ring(oct_(u, v - .3, 1.23, .6, .01), .03, -.13, 0, 'hull2', 0); grate(f, u, v, 1.17, .54, 26, 6, 'steel', -.004, .035, .007)
    for u, v, w, h in ((-1.68, .93, 1.64, 2.2), (1.68, .93, 1.64, 2.2), (0, .06, 1.7, .46), (0, 2.03, 1.7, .0)):
        if h: f.box(u, v, w - .02, h - .02, -.13, 0, 'hull', .006); m, n = int(w / .13), int(h / .13); tread(P, [f.at(u + (i - (m - 1) / 2) * .125, v + (j - (n - 1) / 2) * .125) for i in range(m) for j in range(n)], [(i + j) % 2 for i in range(m) for j in range(n)])
    f.box(0, 2.27, 5, .46, -.13, 0, 'hull2', .006); [f.box(-2.5 + (i + .5) * .625, 2.27, .5, .3, 0, .004, 'hull', .002) for i in range(8)]; f.box(0, 1.8, 1.7, .42, -.13, 0, 'hull', .006); f.ring(oct_(0, .3, 1.72, 1.29, .02), .05, -.13, .012, 'steel', .02); fw(f, 'KEEP CLEAR', 0, 1.72, .12, 'yellow', 0)
    bx(P, 1.5, .02, 1.1, 'gun', 0, -.135, -.94, 0); [P.append(cyl('pi', .04, 1.45, q, (0, -.09, -.94 + z), axis='x', n=10)) for z, q in ((-.3, 'steel'), (-.15, 'orange'), (.1, 'clad'), (.3, 'steel'))]
    H = []; g = FL((0, .004, 0), H); v0, v1 = .355, 1.535; g.ring(oct_(0, v0, 1.6, v1 - v0, .02), .13, -.06, .006, 'hull2', .01); grate(g, 0, (v0 + v1) / 2, 1.36, v1 - v0 - .24, 24, 12, 'steel', 0, .04, .008)
    for s in (-1, 1): haz(g, -.78, v0 + .02 if s < 0 else v1 - .11, .78, v0 + .11 if s < 0 else v1 - .02, .005, 8, back=None); H.append(cyl('hg', .022, .26, 'steel', (s * .5, .0, -v1 - .01), axis='x', n=12)); g.ring(oct_(s * .45, v0 + .16, .2, .1, .02), .02, 0, .02, 'yellow', 0)
    b = finish([join(P, 'raw', False)], 'floor', dist=.4, rays=20); return [b, finish(H, 'hatch', (0, 0, -1.545), (b,), dist=.3, rays=16)]
def sulaco_plinth():
    """Low octagonal pad between the bays, lamps let into the chamfered rim."""
    P = []; R = lambda r, y: [(r * math.cos(a), y, r * math.sin(a)) for a in [math.pi / 8 + i * math.pi / 4 for i in range(8)]]
    P.append(hull('pl', R(1.98, 0) + R(1.98, .1) + R(1.78, .42), 'white', .02, 1)); P.append(hull('pl', R(1.62, .4) + R(1.6, .45), 'hull', .015, 1)); P.append(hull('pl', R(1.02, .44) + R(1.0, .465), 'white', .01, 1)); P.append(hull('pl', R(2.03, 0) + R(2.03, .05), 'hull2', .01, 1))
    for i in range(8):
        a = i * math.pi / 4 + math.pi / 4; c, s = math.cos(a), math.sin(a); q = 1.98 * math.cos(math.pi / 8); t = 1.78 * math.cos(math.pi / 8); f = Wall((c * q, .1, s * q), (s, 0, -c), (c * (t - q), .32, s * (t - q)), P); f.box(0, .19, .74, .2, 0, .02, 'hull2', .012)
        if i % 2: f.box(0, .19, .62, .11, .02, .028, 'lamp', .004); [f.box(-.25 + k * .1, .19, .014, .12, .02, .036, 'hull2', 0) for k in range(6)]
        else: f.slats(0, .19, .6, .13, 3, 'dark', .02, .012)
        P.append(bolts('b', [(c * 1.3 + s * k, .46, s * 1.3 - c * k) for k in (-.4, 0, .4)], (0, 1, 0), .03, 'steel', .015))
    f = FL((0, .466, 0), P); f.ring(oct_(.42, -.3, .34, .5, .05), .03, 0, .01, 'dark', 0); fw(f, '4', 0, -.18, .4, 'hull2'); return [finish([join(P, 'raw', False)], 'sulaco_plinth', dist=.5, rays=20)]

def sulaco_kiosk():
    """Bay control post: fluted brushed drum, glazed ring on flat posts, striped cap, side desk with its relay box."""
    P, G = [], []; n = 48; ring = lambda y, r, d=.03: [(math.sin(i / n * math.tau) * (r - (d if i % 8 in (3, 4, 5) else 0)), y, math.cos(i / n * math.tau) * (r - (d if i % 8 in (3, 4, 5) else 0))) for i in range(n)]
    P.append(cyl('b', .47, .07, 'hull2', (0, .035, 0), n=48, bev=.01)); P.append(loft('dr', [ring(.07, .45, 0), ring(.16, .45, 0), ring(.2, .45), ring(.84, .45), ring(.88, .45, 0), ring(.96, .45, 0)], 'steel', smooth=False)); P.append(cyl('b', .475, .035, 'hull2', (0, .975, 0), n=48, bev=.008)); P.append(cyl('b', .42, .02, 'dark', (0, .995, 0), n=40))
    for i in range(6):
        a = i * math.pi / 3 + .3; s, c = math.sin(a), math.cos(a); f = Wall((s * .425, .99, c * .425), (c, 0, -s), (0, 1, 0), P); f.box(0, .32, .055, .66, -.02, .02, 'steel', .005); f.box(0, .02, .1, .05, -.03, .03, 'hull2', .005); f.box(0, .64, .1, .05, -.03, .03, 'hull2', .005)
    P.append(cyl('cp', .485, .13, 'dark', (0, 1.71, 0), n=48)); P.append(lathe('cp', [(.49, 1.775), (.485, 1.79), (.42, 1.835), (.15, 1.86), (0, 1.862)], 'hull', n=48)); P.append(cyl('cp', .5, .02, 'steel', (0, 1.64, 0), n=48, bev=.004)); P.append(cyl('lm', .3, .02, 'lamp', (0, 1.63, 0), n=32))
    m = 20
    for i in range(m):
        q = lambda k, y: (math.sin((i + k) / m * math.tau) * .4895, y, math.cos((i + k) / m * math.tau) * .4895); P.append(mesh('hz', [q(a, b) for a, b in ((0, 1.65), (.25, 1.65), (.5, 1.65), (1, 1.77), (.75, 1.77), (.5, 1.77))], [(0, 1, 4, 5), (1, 2, 3, 4)], 'yellow'))
    G.append(lathe('gl', [(.4, 1.0), (.4, 1.63), (.394, 1.63), (.394, 1.0), (.4, 1.0)], 'glass', n=40))
    # Instruments seen through the glass: sloping board, stick, telephone.
    P.append(hull('ds', [(x, y, z) for x in (-.24, .24) for y, z in ((1.0, .1), (1.0, .3), (1.06, .3), (1.2, .12))], 'hull2', .01, 1)); f = Wall((0, 1.135, .215), (1, 0, 0), (0, .14, -.18), P); scr(f, -.1, .0, .18, .14); keys(f, .11, .02, 5, 5, .025, .022, 'white', 'yellow', .002); switches(f, .11, -.075, 5, 1, .03, .002); k = len(P); grip(P, .28, 1.0, -.02)
    # Desk beside the drum.
    prof(P, [(-.36, 0), (.36, 0), (.36, .74), (-.36, .8)], .62, 'steel', -.72, .02); bx(P, .68, .05, .78, 'hull2', -.72, .8, 0, .01); f = FR((-.72, 0, .36), P); [f.poly(trap(-.2 + i * .2, .1, .1, .06, .55), 0, .03, 'steel', .006, .012) for i in range(3)]; g = SD((-1.03, 0, 0), P, -1); [g.poly(trap(-.22 + i * .22, .1, .11, .07, .55), 0, .03, 'steel', .006, .012) for i in range(3)]
    bx(P, .44, .14, .5, 'hull2', -.74, .9, -.04, .015); [bx(P, .4, .02, .05, 'dark', -.74, .975, -.24 + i * .08, .004) for i in range(6)]; bx(P, .12, .06, .3, 'dark', -.5, .855, .1, .015); wire(P, 'rubber', .012, (-.5, .86, .25), (-.44, .84, .4), (-.42, .6, .42), (-.44, .2, .4), (-.5, .03, .5))
    return [finish([join(P, 'raw', False)], 'kiosk', dist=.4, rays=20), finish(G, 'kiosk_glass', dist=.05, rays=4, strength=0)]

def sulaco_dropship_crane():
    """Suspension of the dropship; origin = the origin of ud4l on the deck, bow +Z. Two box heads under the roof beam, one curved hook arm each side."""
    P, A = [], []; top = 7.6
    bx(P, 5.4, .7, 2.6, 'hull', 0, top, -2.3, .04); f = CE((0, top - .35, -2.3), P); f.corr(-2.6, -1.2, 2.6, 1.2, 'clad', .2, .05, 0); g = FR((0, top, -1.0), P); [g.box(-2.25 + i * .75, 0, .62, .5, 0, .03, 'hull', .012, .03) for i in range(7)]; [bx(P, .5, .9, 2.8, 'hull2', s * 2.1, top + .15, -2.3, .04) for s in (-1, 1)]
    for s in (-1, 1):                                        # angular ribbed heads, as above the APC in the still
        P.append(hull('hd', [(s * x, y, z) for z in (-3.4, -1.3) for x, y in ((1.25, 7.3), (3.1, 7.3), (3.1, 6.75), (2.35, 5.75), (1.45, 5.75), (1.25, 6.1))], 'hull', .035, 1))
        for z, q in ((-1.3, 1), (-3.4, -1)):
            f = Wall((s * 2.05, 6.2, z), (q, 0, 0), (0, 1, 0), P); f.poly([(q * s * a, b) for a, b in ((-.55, -.3), (.2, -.3), (.8, .52), (.8, .7), (-.55, .7))][::int(q * s)], 0, .03, 'hull', .01, .03); [f.beam((q * s * (-.45 + i * .2), -.2), (q * s * (-.2 + i * .2), .6), .05, .025, 'hull2', .03, .008) for i in range(4)]; f.box(0, .86, 1.5, .1, 0, .06, 'dark', .02)
        P.append(cyl('nt', .16, .16, 'steel', (s * 1.75, 5.68, -2.3), n=6, bev=.015)); P.append(cyl('nt', .11, .3, 'steel', (s * 1.75, 5.55, -2.3), n=20))
        for x, z in ((2.55, -1.8), (2.75, -2.2), (2.6, -2.8)): wire(P, 'rubber', .055, (s * x, 6.2, z), (s * (x + .15), 5.0, z), (s * (x - .1), 3.6, z + .1), (s * (x - .6), 2.9, z + .1), (s * (x - 1.05), 2.7, z * .5 - 1.15))
        # The arm: cranked box section, narrowing, closed by a hook below the hull.
        Q = []; c = [(1.75, 5.6), (1.75, 4.95), (1.62, 4.6), (1.5, 3.9), (1.62, 3.5), (1.55, 2.6), (1.42, 1.95), (1.2, 1.52), (.85, 1.36), (.62, 1.44)]; wd = [.42, .44, .42, .36, .44, .42, .42, .38, .3, .16]; dp = [.66, .66, .62, .52, .66, .62, .62, .58, .5, .4]; R = []
        for i, (x, y) in enumerate(c):
            a, b = c[max(i - 1, 0)], c[min(i + 1, len(c) - 1)]; t = Vector((b[0] - a[0], b[1] - a[1])).normalized(); m = Vector((-t.y, t.x)) * wd[i] / 2; d = dp[i] / 2; R.append([(s * (x + m.x * k), y + m.y * k, -2.3 + e) for k, e in ((1, -d + .05), (1, d - .05), (.7, d), (-.7, d), (-1, d - .05), (-1, -d + .05), (-.7, -d), (.7, -d))][::-s])
        Q.append(loft('am', R, 'steel', smooth=False)); outer = [(x + .19 if i < 6 else x + .16, y - (.0 if i < 6 else .1)) for i, (x, y) in enumerate(c[:9])]
        for e in (-.12, .12): wire(Q, 'rubber', .045, *[(s * (x + .02), y, -2.3 + e) for x, y in ((2.05, 5.5), (2.1, 4.9), (2.0, 4.3), (1.78, 3.8), (1.94, 3.3), (1.88, 2.5), (1.7, 1.75), (1.36, 1.25), (.95, 1.12))])
        for y, x in ((5.2, 1.76), (4.0, 1.53), (2.3, 1.5)): bx(Q, .5, .1, .7, 'hull2', s * x, y, -2.3, .02); Q.append(bolts('b', [(s * (x + .25), y, -2.3 + e) for e in (-.25, .25)], (s, 0, 0), .03, 'steel', .02))
        g = Wall((s * 1.655, 2.16, -2.3), (0, 0, -s), (s * .15, .72, 0), Q); haz(g, -.24, -.4, .24, -.1, .012, 3); g.box(0, 1.0, .3, .9, .0, .03, 'hull2', .01); bx(Q, .42, .05, .34, 'rubber', s * .85, 1.485, -2.3, .015); A.append((s, Q))
    b = join(P, 'raw', False); arms = [finish(Q, 'arm_l' if s > 0 else 'arm_r', (s * 1.75, 5.55, -2.3), (b,), dist=.6, rays=20) for s, Q in A]; return [finish([b], 'crane', dist=.8, rays=20)] + arms

def chain(P, x, z, y0, y1, r=.03, slot='gun'):
    n = int((y1 - y0) / (r * 2.6))
    for i in range(n):
        a = i % 2 * math.pi / 2; c = (x, y1 - (i + .5) * r * 2.6, z); P.append(tube('ch', [Vector(c) + Vector((math.cos(a) * math.sin(t) * r * .75, math.cos(t) * r * 1.75, math.sin(a) * math.sin(t) * r * .75)) for t in [k / 8 * math.tau for k in range(9)]], r * .28, slot, 4, 0))
def sulaco_chain_hoist():
    """Hoist trolley with its hanging chain and hook."""
    P, H = [], []; bx(P, 1.2, .2, .16, 'hull2', 0, 5.9, 0, .02); bx(P, 1.2, .03, .34, 'hull2', 0, 5.79, 0, .005); bx(P, .5, .3, .36, 'yellow', 0, 5.58, 0, .03); [P.append(cyl('w', .07, .05, 'steel', (x, 5.84, z), axis='z', n=16, bev=.008)) for x in (-.18, .18) for z in (-.13, .13)]; f = FR((0, 5.58, .18), P); haz(f, -.24, -.14, .24, -.06, 0, 5); f.slats(0, .05, .34, .1, 4, 'dark', 0, .012)
    chain(H, 0, 0, 1.2, 5.45); chain(H, .17, 0, 1.9, 5.45, .022); bx(H, .1, .2, .08, 'yellow', 0, 1.12, 0, .02); H.append(tube('hk', [(0, 1.04, 0), (0, .97, 0), (.055, .92, 0), (.075, .85, 0), (.04, .785, 0), (-.03, .78, 0), (-.075, .83, 0), (-.08, .87, 0)], .018, 'steel', 10, 2)); return [finish([join(P, 'raw', False)], 'trolley', dist=.3, rays=16), finish(H, 'chain', (0, 5.45, 0), dist=.1, rays=10)]

def sulaco_catwalk():
    """5 m of side gallery, deck at 3 m, .0 to 1.5 m out of the wall."""
    P = []; f = FL((0, 3.0, 0), P)
    for i in range(4): u = -2.5 + (i + .5) * 1.25; f.ring(oct_(u, -1.42, 1.25, 1.34, .001), .035, -.05, 0, 'hull2', 0); grate(f, u, -.75, 1.18, 1.27, 22, 10, 'steel', -.004, .035, .007)
    for z in (.05, 1.45): g = FR((0, 2.88, z), P); g.box(0, 0, 5, .26, -.045, .045, 'hull', 0); g.box(0, .13, 5, .03, -.08, .08, 'hull2', 0); g.box(0, -.13, 5, .03, -.08, .08, 'hull2', 0)
    g = FR((0, 2.88, 1.495), P); haz(g, -2.5, -.07, 2.5, .07, 0, 16)
    for i in range(5):
        x = -2.5 + (i + .5) * 1.0 if False else -2.0 + i * 1.0; P.append(bar('po', (x, 2.98, 1.46), (x, 4.1, 1.46), .05, .05, 'steel', .008)); bx(P, .1, .14, .04, 'hull2', x, 3.05, 1.5, .008); P.append(bar('ga', (x, 2.8, .1), (x, 2.8, 1.4), .07, .1, 'hull2', .008))
        if i % 2 == 0: P.append(bar('st', (x, 1.75, .06), (x, 2.76, 1.3), .1, .12, 'hull', .015)); bx(P, .22, .5, .08, 'hull2', x, 1.8, .04, .015); P.append(bolts('b', [(x + a, 1.8 + b, .08) for a in (-.07, .07) for b in (-.18, .18)], (0, 0, 1), .022, 'steel', .015))
    for y, r in ((4.1, .028), (3.75, .018), (3.42, .018)): P.append(cyl('ra', r, 5, 'yellow' if y > 4 else 'steel', (0, y, 1.46), axis='x', n=12))
    bx(P, 5, .12, .012, 'hull2', 0, 3.07, 1.44, 0); [bx(P, .9, .05, .12, 'lamp', x, 2.735, .75, .01) for x in (-1.25, 1.25)]; [bx(P, 1.05, .07, .18, 'hull2', x, 2.78, .75, .015) for x in (-1.25, 1.25)]; [P.append(cyl('pi', r, 5, q, (0, 2.68, z), axis='x', n=10)) for r, z, q in ((.05, .22, 'steel'), (.035, .36, 'orange'), (.03, 1.25, 'dark'))]
    return [finish([join(P, 'raw', False)], 'sulaco_catwalk', dist=.5, rays=16)]

def sulaco_airlock():
    """The loading lock in the deck: octagonal well under a hazard coaming, two sliding floor leaves lettered OUTER DOOR. Deck at y 0, leaves at y -4."""
    P = []; W, L, D, c = 3.4, 4.4, 4.0, .85; o = oct_(0, -L / 2, W, L, c); f = FL((0, 0, 0), P)
    d = Vector((0, 0, 0)); f.ring(oct_(0, -2.75, 5, 5.5, .001), .4, -.12, 0, 'hull', 0)
    ot = oct_(0, -2.36, 4.22, 4.72, 1.0); f.ring(ot, .2, -.3, .16, 'white', .06); f.ring(inset(ot, .2), .22, -.5, .1, 'hull2', .06)
    for u0, v0, u1, v1, k in ((-2.5, -2.75, 2.5, -2.38, 9), (-2.5, 2.38, 2.5, 2.75, 9)): haz(f, u0, v0, u1, v1, .002, k, 'red', 'white')
    for s in (-1, 1): g = Wall((s * 2.31, 0, 0), (0, 0, 1), (1, 0, 0), P); g = g if g.n.y > 0 else Wall(g.o, -g.r, g.u, P); haz(g, -2.37, -.19, 2.37, .19, .002, 9, 'red', 'white')
    for s in (-1, 1):
        for q in (-1, 1): f.poly([(s * 2.12, q * 2.4), (s * 2.12, q * 1.36), (s * 1.1, q * 2.4)][::s * q], -.12, .0, 'red', 0)
    e = [Vector(p) for p in o]
    for i in range(8):
        a, b = e[i], e[(i + 1) % 8]; w = (b - a).length; m = (a + b) / 2; r = (b - a) / w; g = Wall((m.x, -D, -m.y), (r.x, 0, -r.y), (0, 1, 0), P); g = g if g.n.dot(Vector((-m.x, 0, m.y))) > 0 else Wall(g.o, -g.r, g.u, P); g.box(0, D / 2, w + .1, D, -.12, 0, 'white', 0)
        for v, h in ((.62, .9), (1.6, .86), (2.6, .94), (3.5, .7)): g.box(0, v, w - .08, h, 0, .025, 'white', .008, .018)
        for v in (.12, 1.13, 2.08, 3.12): g.box(0, v, w, .035, 0, .03, 'hull2', 0)
        if i in (2, 6) or w > 2.4:                           # long sides: fluorescent tubes in their trays
            for u in (-.75, .75):
                for v in (1.6, 2.6): g.box(u, v, .62, .74, .025, .06, 'hull2', .01); [P.append(cyl('fl', .028, .6, 'lamp', g.at(u + k * .15, v, .1), n=10)) for k in (-1, 0, 1)]; [g.box(u, v + k * .33, .56, .06, .06, .12, 'white', .008) for k in (-1, 1)]
            g.ring(oct_(0, 1.25, .5, .7, .03), .02, .026, .032, 'red', 0); fw(g, 'VALVE', 0, 1.72, .08, 'dark', .026); fw(g, '2B78', 0, 1.5, .12, 'dark', .026)
        elif w > 1.5: g.slats(0, 2.6, 1.2, .55, 1, 'hull2', .02, .02); g.corr(-.6, 2.35, .6, 2.85, 'steel', .1, .04, .03); fw(g, 'B/293-5', 0, 3.5, .16, 'dark', .026); fw(g, '/CTS', 0, 3.28, .12, 'dark', .026); [g.box(u, 1.6, .5, .4, .025, .029, 'hull2', 0) for u in (-.45, .45)]
        else: fw(g, 'L/02', 0, 2.5, .13, 'dark', .026); g.box(0, 1.6, .4, .3, .025, .05, 'hull', .008)
        n = 3 if w > 1.5 else 1
        for k in range(n): u = (k - (n - 1) / 2) * w / n; g.box(u, .24, .16, .1, .02, .07, 'hull2', .008); P.append(cyl('rl', .05, .11, 'red', g.at(u, .34, .07), n=14, r2=.038, bev=.008))
        if w > 1.5: fw(g, 'KEEP CLEAR', 0, .5, .09, 'red', .026)
    # Ladder with its black hoop rail over the coaming.
    for s in (-1, 1): P.append(tube('la', [(1.15 + s * .2, -D + .3, 2.08), (1.15 + s * .2, .3, 2.08), (1.15 + s * .2, .75, 2.2), (1.15 + s * .2, .75, 2.5), (1.15 + s * .2, .1, 2.62)], .022, 'dark', 10, 1))
    [P.append(cyl('la', .014, .4, 'dark', (1.15, y, 2.08), axis='x', n=8)) for y in [-D + .4 + i * .28 for i in range(16)]]; bx(P, .07, .8, .05, 'yellow', 1.55, .4, 2.6, .01); f2 = FL((0, .1, 2.26), P); haz(f2, -.7, -.06, .7, .06, .0, 7)
    out = []; b = join(P, 'raw', False)
    for s in (-1, 1):                                        # leaves
        Q = []; g = FL((0, -D + .02, 0), Q); h = [(s * .01, -L / 2), (s * (W / 2 - c), -L / 2), (s * W / 2, -L / 2 + c), (s * W / 2, L / 2 - c), (s * (W / 2 - c), L / 2), (s * .01, L / 2)][::s]; g.poly(h, -.16, 0, 'white', .012); g.poly(inset(h, .16), 0, .02, 'white', .008, .02); g.box(s * .035, 0, .05, L - .02, 0, .012, 'dark', 0)
        [g.beam((s * a[0], a[1]), (s * z[0], z[1]), .03, .012, 'hull', .02, 0) for a, z in (((.4, -1.9), (1.5, -.9)), ((.4, 1.9), (1.5, .9)), ((.75, -1.0), (.75, 1.0)))]; r = (0, 0, 1) if s > 0 else (0, 0, -1); u = (1, 0, 0) if s < 0 else (-1, 0, 0); q = lambda x, z: (s * x, -D + .042, z)
        word(Q, 'OUTER DOOR', q(.1 if s < 0 else .4, 0) if False else q(.16 if (u[0] * s) > 0 else .4, 0), tuple(Vector(r) * (1 if Vector(r).cross(Vector(u)).y > 0 else -1)), u, .24, 'dark'); word(Q, 'DANGER', q(.16 if (u[0] * s) > 0 else .4, 1.55), tuple(Vector(r) * (1 if Vector(r).cross(Vector(u)).y > 0 else -1)), u, .09, 'red'); g.box(s * 1.0, .0, .16, .95, .02, .024, 'yellow', 0); word(Q, 'CHECK SUIT SEALS', (s * 1.0 + (.03 if u[0] < 0 else -.03), -D + .045, 0), tuple(Vector(r) * (1 if Vector(r).cross(Vector(u)).y > 0 else -1)), u, .065, 'dark')
        out.append(finish(Q, 'leaf_l' if s > 0 else 'leaf_r', (s * W / 2, -D, 0), (b,), dist=.5, rays=16))
    return [finish([b], 'airlock', dist=1, rays=20)] + out

def sulaco_bay_door():
    """Tall door through which the loader comes: plain leaf rising in a heavy frame, lit lattice posts on both sides. 5 m module, opening 3.6 x 4.4 m."""
    P = []; f = FR((0, 0, 0), P); w, h = 3.6, 4.4
    for s in (-1, 1): f.box(s * 2.15, 3, .7, 6, -.35, 0, 'hull', 0); f.box(s * 2.22, 2.95, .5, 1.7, 0, .02, 'hull', .012, .03); f.box(s * 2.22, 5.0, .5, 1.6, 0, .02, 'hull', .012, .03)
    f.box(0, (h + 6) / 2, 3.62, 6 - h, -.35, 0, 'hull', 0); [f.box(x, 5.35, 1.7, .9, 0, .03, 'hull', .015, .04) for x in (-.9, .9)]; f.box(0, h + .14, 4.3, .28, -.3, .16, 'hull2', .03); f.box(0, h + .02, 3.7, .06, -.3, .2, 'steel', .01)
    for s in (-1, 1):
        f.box(s * 1.93, 2.2, .26, h, -.3, .16, 'hull2', .02); f.box(s * 1.93, 2.2, .15, h - .3, .16, .17, 'lamp', 0); [f.box(s * (1.93 + a), 2.2, .035, h - .2, .16, .23, 'steel', .006) for a in (-.095, .095)]; [f.box(s * 1.93, .3 + i * .32, .2, .035, .16, .225, 'steel', .004) for i in range(13)]; [f.beam((s * 1.84, .3 + i * .64), (s * 2.02, .62 + i * .64), .025, .05, 'steel', .165, 0) for i in range(6)]
        g = SD((s * 1.8, 0, 0), P, -s); haz(g, -.1, .02, .14, 4.3, .0, 1) if False else None; bx(P, .5, .14, .5, 'hull2', s * 2.05, .07, .1, .03)
    f.box(2.3, 1.35, .3, .42, .0, .09, 'hull2', .015); g = FR((2.3, 1.35, .09), P); keys(g, 0, .08, 3, 4, .045, .038, 'white', 'red', 0); scr(g, 0, -.12, .2, .1, 0, .015); fw(f, 'BAY 2', -.0, 5.25, .34, 'white', .03); fl = FL((0, 0, .22), P); haz(fl, -2.5, -.15, 2.5, .15, .002, 14); bx(P, 5, .02, .9, 'hull2', 0, -.01, -.05, 0)
    b = join(P, 'raw', False); D = []; g = FR((0, 0, -.16), D); g.box(0, h / 2 + .01, w + .06, h, -.1, 0, 'hull', .01); [g.box(0, .75 + i * 1.12, 3.3, .98, 0, .04, 'hull', .012, .04) for i in range(4)] if False else [g.poly(oct_(s * .86, .22, 1.58, h - .5, .18), 0, .035, 'hull', .012, .04) for s in (-1, 1)]; [g.box(0, .55 + i * 1.1, 3.4, .06, .03, .05, 'hull2', .008) for i in range(4)]; haz(g, -1.78, .02, 1.78, .17, .002, 12); fw(g, '02', -.86, 2.6, .6, 'white', .036)
    d = finish(D, 'door', (0, 0, -.16), (b,), dist=.6, rays=20); return [finish([b], 'frame', dist=.8, rays=20), d]

def sulaco_missile_rack():
    """Stowage frame: eight rounds on four pairs of cradles."""
    P = []
    for x in (-1.0, 1.0):
        for z in (-.8, .8): P.append(bar('up', (x, 0, z), (x, 2.5, z), .09, .09, 'yellow', .01)); bx(P, .24, .03, .24, 'hull2', x, .015, z, .005); P.append(bolts('b', [(x + a, .03, z + c) for a in (-.09, .09) for c in (-.09, .09)], (0, 1, 0), .016, 'steel', .012))
    for z in (-.8, .8):
        for y in (.18, .78, 1.38, 1.98): P.append(bar('be', (-1.05, y, z), (1.05, y, z), .06, .09, 'yellow', .008)); [P.append(hull('cr', [(x + a, y + b, z + c) for c in (-.04, .04) for a, b in ((-.2, .02), (.2, .02), (.2, .16), (.1, .075), (-.1, .075), (-.2, .16))][:12], 'rubber', .006, 1)) if False else [bx(P, .06, .14, .09, 'rubber', x + s * .16, y + .09, z, .01, (0, 0, s * -.5)) for s in (-1, 1)] for x in (-.5, .5)]
        P.append(bar('di', (-1, .2, z), (1, 2.4, z), .035, .02, 'steel', 0)); P.append(bar('tp', (-1.05, 2.5, z), (1.05, 2.5, z), .08, .08, 'yellow', .008)); f = FR((0, 2.5, z + .042), P) if z > 0 else None
        if f: haz(f, -1.0, -.035, 1.0, .035, 0, 12)
    for x in (-1, 1): [P.append(bar('si', (x, y, -.8), (x, y, .8), .06, .06, 'yellow', .008)) for y in (.1, 1.3, 2.46)]; P.append(bar('si', (x, .15, -.75), (x, 1.25, .75), .035, .02, 'steel', 0))
    for i, y in enumerate((.18, .78, 1.38, 1.98)):
        for x in (-.5, .5): missile(P, x, y + .2, 0, 2.5, .145, i); [P.append(tube('sp', [(x + math.cos(a) * .15, y + .2 + math.sin(a) * .15, z) for a in [k / 10 * math.pi for k in range(11)]], .008, 'web', 5, 0)) for z in (-.8, .8)]
    return [finish([join(P, 'raw', False)], 'sulaco_missile_rack', dist=.4, rays=20)]

def wheel(P, x, y, z, r, w, slot='rubber'): P.append(lathe('wh', [(0, -w / 2), (r * .55, -w / 2), (r * .62, -w * .42), (r * .8, -w / 2), (r * .96, -w * .4), (r, -w * .2), (r, w * .2), (r * .96, w * .4), (r * .8, w / 2), (r * .62, w * .42), (r * .55, w / 2), (0, w / 2)], slot, (x, y, z), axis='x', n=24)); P.append(cyl('wh', r * .56, w * .9, 'yellow', (x, y, z), axis='x', n=20, bev=.008)); P.append(cyl('wh', r * .2, w * 1.12, 'steel', (x, y, z), axis='x', n=12))
def sulaco_missile_cart():
    """Yellow trolley with two rounds, scissor table and tow bar (the white rounds on yellow stands behind the APC)."""
    P = []; bx(P, 1.1, .12, 2.1, 'yellow', 0, .36, 0, .02); [bx(P, .1, .14, 2.3, 'yellow', s * .52, .42, 0, .015) for s in (-1, 1)]; g = SD((.572, .42, 0), P, 1); haz(g, -1.1, -.05, 1.1, .05, 0, 14); g = SD((-.572, .42, 0), P, -1); haz(g, -1.1, -.05, 1.1, .05, 0, 14)
    for s in (-1, 1): [P.append(bar('sc', (s * .3, .44, -.7 * q), (s * .3, .8, .7 * q), .05, .03, 'steel', .005)) for q in (-1, 1)]; P.append(cyl('pv', .03, .7, 'steel', (0, .62, 0), axis='x', n=12))
    bx(P, .95, .07, 1.7, 'yellow', 0, .84, 0, .015); [bx(P, .9, .06, .1, 'hull2', 0, .9, z, .01) for z in (-.65, .65)]
    for x in (-.24, .24): [bx(P, .05, .14, .1, 'rubber', x + s * .15, .97, z, .01, (0, 0, s * -.5)) for s in (-1, 1) for z in (-.65, .65)]; missile(P, x, 1.09, 0, 2.5, .145, x > 0)
    P.append(tube('tb', [(-.2, .36, 1.05), (0, .36, 1.7), (.2, .36, 1.05)], .025, 'yellow', 8, 0)); P.append(tube('tb', [(0, .36, 1.68), (0, .5, 1.95), (0, .95, 2.15)], .022, 'yellow', 8, 1)); P.append(cyl('tb', .016, .4, 'rubber', (0, .95, 2.15), axis='x', n=10)); bx(P, .28, .2, .3, 'hull2', .3, .52, -.95, .015); f = FR((.3, .52, -.8), P); keys(f, 0, 0, 3, 2, .05, .04, 'yellow', 'red', 0)
    W = []
    for x in (-.45, .45):
        for z in (-.75, .75): Q = []; wheel(Q, x, .19, z, .19, .12); W.append(finish(Q, 'wheel_' + ('f' if z > 0 else 'r') + ('l' if x > 0 else 'r'), (x, .19, z), dist=.1, rays=10)); bx(P, .1, .2, .14, 'hull2', x, .29, z, .01)
    return [finish([join(P, 'raw', False)], 'cart', others=W, dist=.4, rays=20)] + W

def sulaco_power_cart():
    """Yellow service cart D-62x beside the ship: caged machinery, sloping perforated cover, guard of vertical bars, castors."""
    P = []; w, d = 1.25, .8; bx(P, w, .07, d, 'yellow', 0, .25, 0, .012); [P.append(bar('po', (x, .22, z), (x, 1.0 if z > 0 else 1.28, z), .05, .05, 'yellow', .008)) for x in (-w / 2, 0, w / 2) for z in (-d / 2, d / 2)]
    for y in (.62, .95): [P.append(bar('ra', (-w / 2, y, z), (w / 2, y, z), .04, .05, 'yellow', .006)) for z in (-d / 2, d / 2)]; [P.append(bar('ra', (x, y, -d / 2), (x, y, d / 2), .04, .05, 'yellow', .006)) for x in (-w / 2, w / 2)]
    f = Wall((0, 1.17, .04), (1, 0, 0), (0, .3, -.84), P); f.box(0, 0, w + .16, .96, -.03, 0, 'yellow', .012); f.ring(oct_(0, -.48, w + .16, .96, .04), .05, 0, .02, 'yellow', .01); [f.box(-.52 + i * .07, -.16 + j * .066, .034, .034, 0, .003, 'dark', 0) for i in range(16) for j in range(8) if i not in (7, 8)]; [f.box(x, -.3, .3, .06, 0, .02, 'yellow', .006) for x in (-.35, .35)]; f.box(0, -.4, w, .05, 0, .03, 'yellow', .01)
    for i in range(16): P.append(tube('gb', [(-w / 2 + .03 + i * (w - .06) / 15, .58, d / 2 + .03), (-w / 2 + .03 + i * (w - .06) / 15, .2, d / 2 + .06), (-w / 2 + .03 + i * (w - .06) / 15, .12, d / 2)], .012, 'yellow', 6, 0))
    P.append(cyl('mo', .2, .62, 'gun', (-.2, .58, -.05), axis='x', n=24, bev=.02)); [P.append(cyl('mo', .215, .02, 'gun', (-.44 + i * .06, .58, -.05), axis='x', n=24)) for i in range(9)]; bx(P, .4, .42, .5, 'hull2', .36, .52, -.05, .02); g = FR((.36, .55, .2), P); dial(g, -.08, .08, .055); dial(g, .08, .08, .055); keys(g, 0, -.08, 4, 2, .05, .04, 'white', 'red', 0); [P.append(cyl('bt', .075, .5, q, (x, .53, -.3), n=16, bev=.02)) for x, q in ((-.45, 'steel'), (-.27, 'steel'), (-.09, 'red'))]
    hose(P, [(-.3, .75, .1), (-.35, .9, .3), (-.6, .8, .45), (-.72, .4, .3), (-.68, .3, -.1)], .035); hose(P, [(.1, .7, .2), (.0, .85, .36), (-.2, .74, .44), (-.32, .5, .36)], .025, 'dark'); g = FR((.36, .785, d / 2 + .026), P); g.box(0, 0, .42, .12, 0, .008, 'yellow', .003); fw(g, 'D-622', 0, -.035, .07, 'dark', .008); g = FR((0, .95, d / 2 + .026), P); haz(g, -w / 2, -.025, w / 2, .025, 0, 12)
    W = []
    for x in (-.52, .52):
        for z in (-.3, .3): Q = []; wheel(Q, x, .11, z, .11, .06); W.append(finish(Q, 'wheel_' + ('f' if z > 0 else 'r') + ('l' if x > 0 else 'r'), (x, .11, z), dist=.1, rays=10)); bx(P, .09, .1, .1, 'hull2', x, .2, z, .01)
    return [finish([join(P, 'raw', False)], 'cart', others=W, dist=.35, rays=20)] + W

def sulaco_bomb_lift():
    """Low yellow tug with a pair of lifting arms (the yellow jib machines at the left of the hangar still): body, `boom` hinged at the back, wheels."""
    P = []; P.append(hull('bd', [(x, y, z) for x in (-.62, .62) for y, z in ((.28, 1.0), (.28, -1.5), (.62, -1.55), (.98, -1.4), (.98, -.75), (.66, -.55), (.6, .9), (.5, 1.05))], 'yellow', .03, 1)); bx(P, 1.34, .16, .9, 'hull2', 0, .32, -.2, .02); g = FR((0, .8, -.0), P)
    for s in (-1, 1): g = SD((s * .622, .5, 0), P, s); g.box(s * .95, .2, .6, .42, 0, .025, 'yellow', .01, .03); g.slats(s * .95, .2, .44, .26, 6, 'dark', .02, .012); haz(g, -1.0 if s > 0 else -1.0, -.1, 1.0, .02, 0, 10); fw(g, 'D-614', s * -.35, .06, .07, 'dark', .002)
    k = len(P); bx(P, .5, .1, .46, 'rubber', 0, .74, -.36, .04); bx(P, .5, .46, .1, 'rubber', 0, 1.02, -.62, .04, (-.12, 0, 0)); prof(P, [(.35, .62), (.6, .62), (.5, 1.02), (.36, 1.08), (.28, 1.0)], .7, 'hull2', 0, .015); f = Wall((0, 1.04, .32), (-1, 0, 0), (0, .5, .5) if False else (0, .08, .14), P); f = f if f.n.y > 0 else Wall(f.o, -f.r, f.u, P); keys(f, -.18, 0, 5, 3, .035, .03, 'white', 'red', .004); dial(f, .15, 0, .05, .005); P.append(tube('sw', [(math.cos(a) * .17, 1.13 + math.sin(a) * .09, .2 + math.sin(a) * .13) for a in [i / 16 * math.tau for i in range(17)]], .014, 'rubber', 8, 0)); P.append(bar('sw', (0, 1.13, .2), (0, .95, .34), .03, .03, 'steel', .005))
    for x in (-.45, .45): P.append(cyl('hl', .07, .06, 'hull2', (x, .72, .88), axis='z', n=18, bev=.008)); P.append(cyl('hl', .055, .065, 'lamp', (x, .72, .885), axis='z', n=18)); P.append(bar('ro', (x * 1.25, .95, -1.25), (x * 1.25, 1.95, -1.25), .05, .05, 'yellow', .008))
    P.append(bar('ro', (-.58, 1.95, -1.25), (.58, 1.95, -1.25), .05, .05, 'yellow', .008)); P.append(cyl('be', .06, .12, 'orange', (0, 2.05, -1.25), n=16, bev=.02)); bx(P, .16, .03, .12, 'hull2', 0, 1.99, -1.25, .005)
    B = []                                                   # twin boom, pivot between the uprights
    for s in (-1, 1): B.append(hull('bm', [(s * x, y, z) for x in (.44, .54) for y, z in ((1.4, -1.32), (1.56, -1.2), (1.5, .6), (1.36, .7), (1.24, .55), (1.34, -1.2))], 'yellow', .012, 1)); B.append(hull('bm', [(s * x, y, z) for x in (.44, .54) for y, z in ((1.44, .5), (1.46, .74), (.62, 1.5), (.52, 1.5), (.52, 1.38))], 'yellow', .012, 1)); bx(B, .12, .07, 1.0, 'steel', s * .42, .5, 1.95, .015); B.append(cyl('pv', .06, .16, 'steel', (s * .49, 1.44, -1.25), axis='x', n=18, bev=.01)); B.append(cyl('hy', .045, .9, 'hull2', (s * .36, 1.08, .0), rot=(1.15, 0, 0), n=14)); g = SD((s * .541, 1.41, 0), B, s); haz(g, -.55, -.045, .75, .045, 0, 10)
    B.append(cyl('cr', .045, .9, 'yellow', (0, 1.44, .55), axis='x', n=14)); B.append(cyl('cr', .045, .9, 'yellow', (0, .55, 1.45), axis='x', n=14)); [B.append(cyl('hy', .028, .5, 'steel', (s * .36, 1.3, .5), rot=(1.15, 0, 0), n=12)) for s in (-1, 1)]
    W = []
    for x in (-.55, .55):
        for z, r in ((.62, .24), (-1.1, .3)): Q = []; wheel(Q, x, r, z, r, .2); W.append(finish(Q, 'wheel_' + ('f' if z > 0 else 'r') + ('l' if x > 0 else 'r'), (x, r, z), dist=.1, rays=10))
    b = join(P, 'raw', False); bo = finish(B, 'boom', (0, 1.44, -1.25), (b,), dist=.3, rays=16); return [finish([b], 'tug', others=[bo] + W, dist=.4, rays=20), bo] + W

def sulaco_floodlight():
    """Work light on a counterweighted pole: `head` tilts on its yoke."""
    P, H = [], []; P.append(cyl('ba', .32, .08, 'yellow', (0, .04, 0), n=32, bev=.015)); [P.append(bar('lg', (0, .07, 0), (math.sin(a) * .55, .05, math.cos(a) * .55), .07, .05, 'yellow', .01)) for a in (.5, 2.6, 4.7)]; [P.append(cyl('fo', .05, .04, 'rubber', (math.sin(a) * .55, .02, math.cos(a) * .55), n=14)) for a in (.5, 2.6, 4.7)]
    P.append(cyl('po', .04, 1.3, 'hull2', (0, .7, 0), n=18)); P.append(cyl('po', .055, .1, 'yellow', (0, 1.33, 0), n=18, bev=.01)); P.append(cyl('po', .028, .75, 'steel', (0, 1.7, 0), n=16)); bx(P, .28, .36, .2, 'hull2', 0, .5, .14, .015); f = FR((0, .5, .24), P); switches(f, 0, .06, 3, 2, .06); f.box(0, -.09, .2, .08, 0, .006, 'yellow', .002); hose(P, [(0, .35, .22), (.1, .15, .3), (.35, .03, .35), (.7, .03, .2)], .016)
    for s in (-1, 1): P.append(tube('yk', [(0, 2.05, 0), (s * .2, 2.06, 0), (s * .38, 2.15, 0), (s * .38, 2.35, 0)], .018, 'steel', 8, 1)); H.append(cyl('kn', .045, .05, 'dark', (s * .39, 2.35, 0), axis='x', n=14, bev=.008))
    H.append(hull('hd', [(x, y, z) for x, y, z in [(a * .34, 2.35 + b * .24, .1) for a in (-1, 1) for b in (-1, 1)] + [(a * .24, 2.35 + b * .16, -.13) for a in (-1, 1) for b in (-1, 1)]], 'hull2', .015, 1)); f = FR((0, 2.35, .1), H); f.ring(oct_(0, -.25, .7, .5, .04), .045, -.02, .05, 'yellow', .01); [f.box(x, y, .28, .19, .0, .02, 'lamp', .01) for x in (-.15, .15) for y in (-.1, .1)]; [f.box(0, -.2 + i * .1, .62, .008, .05, .06, 'steel', 0) for i in range(5)]; [f.box(-.24 + i * .12, 0, .008, .42, .05, .06, 'steel', 0) for i in range(5)]; b = Wall((0, 2.35, -.13), (-1, 0, 0), (0, 1, 0), H); b.slats(0, 0, .4, .26, 7, 'dark', 0, .03)
    return [finish([join(P, 'raw', False)], 'stand', dist=.3, rays=16), finish(H, 'head', (0, 2.35, 0), dist=.2, rays=16)]

def sulaco_case(P, x, y, z, w, h, d, slot='hull', yaw=0, k=0):
    """Dark stowage case with chamfered corners, ribs and lid line."""
    i0 = len(P); f = FL((0, 0, 0), P); c = min(w, d) * .13; o = oct_(0, -d / 2, w, d, c); f.poly(o, 0, h * .7, slot, .015); f.poly(inset(o, -.012), h * .7, h * .76, 'hull2', .006); f.poly(o, h * .76, h, slot, .015, .03); f.poly(inset(o, .1), h, h + .02, slot, .008, .02)
    for s in (0, 1):
        g = FR((0, 0, d / 2), P) if s == 0 else Wall((0, 0, -d / 2), (-1, 0, 0), (0, 1, 0), P); n = max(2, int(w / .35)); [g.box((i - (n - 1) / 2) * (w - 2 * c) / n, h * .35, .07, h * .6, 0, .025, slot, .008) for i in range(n)]; [g.box(q * w * .27, h * .74, .1, .1, .01, .035, 'steel', .005) for q in (-1, 1)]
        if s == 0: g.box(0, h * .35, .3, h * .24, .026, .03, 'white' if k % 2 else 'yellow', 0); fw(g, ('M-%d' % (17 + k)), 0, h * .35 - .03, .06, 'dark', .031)
    [g2.ring(oct_(0, h * .35, .26, .1, .03), .02, 0, .035, 'rubber', 0) for g2 in (SD((w / 2, 0, 0), P, 1), SD((-w / 2, 0, 0), P, -1))]; at(P, i0, T(x, y, z, yaw))
def sulaco_crate_bay():
    """Stack of stowage cases on a low pallet, held by a net frame: 2.5 m module."""
    P = []; bx(P, 2.4, .1, 1.3, 'hull2', 0, .05, 0, .015); [bx(P, 2.4, .05, .12, 'steel', 0, .125, z, .008) for z in (-.5, 0, .5)]; k = 0
    for a in ((-.58, .15, .05, 1.1, .5, .9), (.6, .15, .08, 1.12, .5, .9), (-.62, .67, .0, 1.05, .42, .8), (.45, .67, -.05, .8, .55, .78), (-.6, 1.11, -.03, .9, .36, .7, 'hull2', .06)): sulaco_case(P, *a, k=k); k += 1
    [P.append(bar('po', (s * 1.18, .05, -.6), (s * 1.18, 1.7, -.6), .06, .06, 'yellow', .008)) for s in (-1, 1)]; [P.append(bar('po', (-1.18, y, -.6), (1.18, y, -.6), .04, .05, 'yellow', .006)) for y in (.6, 1.15, 1.68)]
    for x in (-.35, .8): wire(P, 'web', .014, (x, .14, .66), (x, .62, .6), (x, 1.12 if x < 0 else 1.25, .45), (x, 1.5 if x < 0 else 1.25, .3), (x, 1.5 if x < 0 else 1.26, -.3), (x, 1.3, -.58))
    f = FR((0, .05, .652), P); haz(f, -1.18, -.04, 1.18, .04, 0, 14); return [finish([join(P, 'raw', False)], 'sulaco_crate_bay', dist=.4, rays=20)]

HANGAR = {
    'sulaco_hangar_wall': (sulaco_hangar_wall, {'q': ((3.5, 1.8, 9), (0, 3.4, 0), 50, (760, 760))}),
    'sulaco_hangar_floor': (sulaco_hangar_floor, {'q': ((2.5, 3.4, 5.6), (0, 0, 0), 48, (860, 640))}),
    'sulaco_plinth': (sulaco_plinth, {'q': ((2.2, 1.9, 4.4), (0, .2, 0), 46, (800, 500))}),
    'sulaco_kiosk': (sulaco_kiosk, {'q': ((-1.3, 1.9, 3.4), (-.25, .95, 0), 36, (640, 760))}),
    'sulaco_dropship_crane': (sulaco_dropship_crane, {'q': ((7, 2.2, 6.5), (0, 4.4, -2.3), 46, (800, 760))}),
    'sulaco_chain_hoist': (sulaco_chain_hoist, {'q': ((2, 3, 7), (0, 3.4, 0), 50, (400, 700))}),
    'sulaco_catwalk': (sulaco_catwalk, {'q': ((4.0, 2.2, 6), (0, 3, .5), 48, (860, 600))}),
    'sulaco_airlock': (sulaco_airlock, {'top': ((-1.4, 3.6, 2.6), (.1, -2.6, -.3), 74, (900, 640)), 'q': ((3.5, 4.5, 5.5), (0, -1.2, 0), 50, (800, 640))}),
    'sulaco_bay_door': (sulaco_bay_door, {'q': ((2.4, 1.7, 8.5), (0, 2.8, 0), 50, (760, 760))}),
    'sulaco_missile_rack': (sulaco_missile_rack, {'q': ((3.2, 2.2, 4.2), (0, 1.2, 0), 40, (800, 700))}),
    'sulaco_missile_cart': (sulaco_missile_cart, {'q': ((3.0, 1.9, 3.4), (0, .6, .2), 40, (800, 560))}),
    'sulaco_power_cart': (sulaco_power_cart, {'q': ((-1.4, 1.7, 2.6), (0, .7, 0), 38, (700, 640))}),
    'sulaco_bomb_lift': (sulaco_bomb_lift, {'q': ((3.2, 2.2, 4.2), (0, .85, .2), 42, (800, 640))}),
    'sulaco_floodlight': (sulaco_floodlight, {'q': ((1.3, 1.9, 3.6), (0, 1.25, 0), 44, (460, 720))}),
    'sulaco_crate_bay': (sulaco_crate_bay, {'q': ((1.8, 1.9, 3.6), (0, .75, 0), 42, (800, 600))}),
}
if __name__ == '__main__': run({**HANGAR})

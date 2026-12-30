"""Rooms of the USS Sulaco, the EEV and the rooms of the USCSS Nostromo, after stills of the films. Front +Z, floor y 0, metres.
Repeatable pieces run along X over exactly 5 m (or 2.5 m) and stop flat at both ends, so that copies close up edge to edge."""
import random
from build_ud4l_interior import *

_oct = oct_
def oct_(u, v, w, h, c): return _oct(u, v, w, h, c) if c > .02 else [(u - w / 2, v), (u + w / 2, v), (u + w / 2, v + h), (u - w / 2, v + h)]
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

# ---- Living quarters ---------------------------------------------------------------------------------------------------------------
def foil(P, x, z, y0, y1, r=.075, dx=0, dz=0, seed=0):
    """Hose wrapped in crumpled silver foil, hanging from y1 to y0."""
    q = random.Random(seed); n = int((y1 - y0) / .045); R = []
    for i in range(n + 1): t = i / n; c = Vector((x + dx * t * t, y1 + (y0 - y1) * t, z + dz * t * t)); w = r * (1 - .25 * t); R.append([c + Vector((math.cos(k / 11 * math.tau + i * .35) * w * q.uniform(.82, 1.14), q.uniform(-.014, .014), math.sin(k / 11 * math.tau + i * .35) * w * q.uniform(.82, 1.14))) for k in range(11)])
    P.append(loft('fo', R, 'steel', smooth=False))
def cryo_panel(f):
    """The lit board at the foot of every capsule: clear sheet over cards, keys and two bar displays. f: centre of the .62 x .5 board."""
    f.box(0, 0, .66, .52, -.05, .0, 'steel', .008); f.box(0, 0, .6, .46, 0, .004, 'dark', 0)
    for u, v, w, h, q in ((-.17, .14, .1, .05, 'window'), (-.03, .13, .12, .04, 'window'), (-.05, .06, .13, .06, 'window'), (.1, .05, .11, .07, 'screen'), (-.22, .03, .06, .05, 'white'), (.2, .14, .08, .05, 'white'), (.2, -.15, .12, .04, 'screen'), (.07, -.17, .1, .035, 'screen'), (-.2, -.15, .07, .05, 'hull2')): f.box(u, v, w, h, .004, .012, q, .002)
    keys(f, -.06, -.02, 3, 2, .035, .028, 'white', 'yellow', .004); [f.box(-.13 + i * .021, -.09, .012, .012, .004, .01, 'red' if i % 4 == 0 else 'lamp', 0) for i in range(14)]; [f.box(-.23 + i * .02, -.05 - (i % 3) * .018, .012, .012, .004, .01, ('red', 'yellow', 'lamp')[i % 3], 0) for i in range(6)]; [f.box(.0 + i * .024, .19, .015, .02, .004, .012, 'hull', 0) for i in range(10)]
    P = f.P; o = f.at(-.29, .22, .0); P.append(lathe('kn', [(.026, 0), (.026, .02), (.02, .024), (.02, .045), (.032, .05), (.032, .068), (.0, .075)], 'red', n=14)); P[-1].matrix_world = Matrix.Translation(o) @ f.n.to_track_quat('Y', 'X').to_matrix().to_4x4()

CA, CB = Vector((0, .98, .86)), Vector((0, 1.42, -1.32))       # axis of the capsule tube, foot to head
def sulaco_cryopod():
    """Hypersleep capsule of the Sulaco with its own console. Foot and console +Z, head -Z; capsules stand 1.25 m apart. `lid` lifts on the head end."""
    P, L, G = [], [], []; ax = (CB - CA).normalized(); up = Vector((0, ax.z * -1, ax.y)) if False else ax.cross(Vector((1, 0, 0))).normalized(); up = up if up.y > 0 else -up; R = .43
    c = lambda t, a, r=R, k=1.0: CA + (CB - CA) * t + Vector((math.cos(a) * r, 0, 0)) + up * (math.sin(a) * r * k)
    # Side plates of the trough, with their double black outline, over a tapering keel.
    out = [(1.02, .92), (.86, .98), (-1.4, 1.46), (-1.52, 1.3), (-1.2, .98), (-.5, .62), (.35, .5), (1.05, .5)]
    for s in (-1, 1):
        P.append(prism('sd', out, .03, 'steel', 'x', (s * .455, 0, 0), bev=.008, seg=1)); g = SD((s * .47, 0, 0), P, s); q = lambda z, y: (-s * z, y)
        pl = lambda pts, w, sl, n=0, d=.008: [g.beam(q(*a), q(*b), w, d, sl, n, 0) for a, b in zip(pts, pts[1:])]
        for d in (0, .045): pl([(.92 - d * 1.3, .78 - d), (.8 - d * .8, .6 + d * .2), (-.3, .74 + d * .9), (-.78 + d, 1.0 + d * .4)], .022, 'rubber', .001)
        g.poly([q(a, b) for a, b in ((.5, .88), (.28, .9), (.4, .74))][::-s if False else (1 if s > 0 else -1)], 0, .006, 'glass', 0); pl([(.56, .88), (.42, .7), (.2, .93)], .022, 'rubber', .001)
        # Outer rail: flat box beam on short posts.
        A, B, C = (s * .55, .93, 1.02), (s * .55, 1.02, .6), (s * .55, 1.42, -1.36); P.append(bar('rl', B, C, .05, .13, 'steel', .008)); P.append(bar('rl', A, B, .05, .13, 'steel', .008)); P.append(bar('rl', (s * .55, .55, 1.06), (s * .55, .93, 1.02), .05, .07, 'steel', .008)); [bx(P, .1, .1, .05, 'steel', s * .5, 1.03 + (0.6 - z) * .204, z, .006) for z in (.5, .05, -.4, -.85, -1.25)]
        [P.append(bar('rb', (s * .578, .985 + (.6 - z) * .204, z), (s * .578, 1.1 + (.6 - z) * .204 - .03, z), .02, .025, 'steel', .003)) for z in (.35, -.1, -.55, -1.0)]
        bx(P, .07, .13, .17, 'hull2', s * .6, 1.35, -1.12, .01, (.2, 0, 0)); bx(P, .03, .06, .06, 'white', s * .64, 1.36, -1.1, .006); [wire(P, 'rubber', .012, (s * .6, 1.32, -1.2), (s * (.66 + i * .01), 1.3 - i * .03, -1.42), (s * (.6 + i * .01), 1.0 - i * .05, -1.6), (s * .4, .75 - i * .05, -1.45)) for i in range(3)]
    P.append(hull('kl', [(x, y, z) for x, y, z in [(a * .46, b, d) for a in (-1, 1) for b, d in ((.62, 1.0), (.62, .35), (.72, -.45), (1.05, -1.2), (1.3, -1.48))] + [(a * .33, b, d) for a in (-1, 1) for b, d in ((.42, .95), (.4, .3), (.5, -.5), (.98, -1.3))]], 'hull', .015, 1)); P.append(hull('pd', [(a * w, y, z) for a in (-1, 1) for w, y, z in ((.36, 0, .92), (.36, .5, .98), (.36, .5, -.35), (.36, 0, -.12))], 'steel', .015, 1)); bx(P, .8, .05, 1.2, 'hull2', 0, .025, .38, .01)
    # Padding: white quilted trough and the round bolster at the head.
    n = 22; ring = lambda t, r, e: [c(t, math.pi + math.pi * i / n, r, .82) for i in range(n + 1)] + [c(t, math.tau - math.pi * i / n, r - .05 - e, .74) for i in range(n + 1)]
    P.append(loft('pa', [ring(i / 28, .42, .014 * abs(math.sin(i / 28 * math.pi * 7))) for i in range(29)], 'pad')); bx(P, .5, .06, 1.7, 'pad', 0, 1.0, -.1, .03, (.2, 0, 0)); P.append(lathe('bo', [(0, -.19), (.16, -.17), (.3, -.1), (.35, 0), (.3, .1), (.16, .17), (0, .19)], 'pad', tuple(CB + Vector((0, .05, .16))), axis='z', n=26))
    # Steel end caps: foot shroud, hooded head block.
    arc = lambda t, r: [c(t, i / 20 * math.pi, r) for i in range(21)]
    P.append(loft('fs', [arc(-.07, .4), arc(-.07, .455), arc(.0, .465), arc(.07, .455), arc(.07, .4)], 'steel', closed=False, cap=False)) if False else P.append(loft('fs', [[c(t, i / 20 * math.pi, R0) for i in range(21)] + [c(t, 0, R0) * .5 + c(t, math.pi, R0) * .5 - up * .02] for t, R0 in ((-.09, .36), (-.06, .445), (.045, .455))], 'steel')); P.append(loft('hs', [[c(t, i / 20 * math.pi, R0) for i in range(21)] + [c(t, 0, R0) * .5 + c(t, math.pi, R0) * .5 - up * .12] for t, R0 in ((.985, .47), (1.05, .475), (1.1, .4))], 'steel')); bx(P, 1.0, .3, .22, 'steel', 0, 1.42, -1.46, .03, (.2, 0, 0)); [bx(P, .16, .24, .3, 'steel', s * .46, 1.52, -1.4, .02, (.2, 0, 0)) for s in (-1, 1)]
    P.append(hull('fw', [(x, y, z) for x in (-.45, .45) for y, z in ((.5, 1.04), (.93, 1.04), (.96, .84), (.5, .6))], 'steel', .012, 1))
    # Foot console: sloping lit board, polished hood behind it.
    prof(P, [(1.05, .5), (1.62, .42), (1.72, .56), (1.27, .9), (1.05, .92)], .66, 'steel', 0, .012); prof(P, [(.92, .86), (1.3, .9), (1.12, 1.24), (.98, 1.24), (.86, 1.0)], .74, 'steel', 0, .015); f = Wall((0, .735, 1.5), (1, 0, 0), (0, .34, -.45), P); f = f if f.n.y > 0 else Wall(f.o, -f.r, f.u, P); cryo_panel(f); [f.box(s * .335, 0, .02, .54, -.02, .05, 'steel', .004) for s in (-1, 1)]; g = Wall((0, 1.07, 1.215), (1, 0, 0), (0, .34, -.18), P); g.box(0, 0, .66, .3, 0, .006, 'steel', .003)
    # Lid: black rubber frames, steel spine, two clear bays.
    H = lambda t0, t1, a0, a1, r0, r1, sl, k=10: L.append(loft('fr', [[c(t, a, r) for t, r in ((t0, r0), (t0, r1), (t1, r1), (t1, r0))] for a in [a0 + (a1 - a0) * i / k for i in range(k + 1)]], sl))
    for t0, t1, r1, sl in ((.05, .075, .452, 'rubber'), (.075, .1, .446, 'steel'), (.1, .118, .452, 'rubber'), (.485, .503, .455, 'rubber'), (.503, .535, .448, 'steel'), (.535, .548, .46, 'rubber'), (.548, .58, .448, 'steel'), (.58, .598, .455, 'rubber'), (.93, .948, .455, 'rubber'), (.948, .98, .46, 'steel')): H(t0, t1, .1, math.pi - .1, .42, r1, sl, 20)
    for s in (0, 1):
        A = lambda a: a if s == 0 else math.pi - a
        for t0, t1 in ((.1, .5), (.58, .95)): H(t0, t1, A(.1), A(.2), .42, .452, 'steel', 2); H(t0, t1, A(.2), A(.24), .42, .458, 'rubber', 1)
        H(.1, .5, A(1.27), A(1.32), .42, .456, 'rubber', 1)
    H(.1, .5, 1.32, math.pi - 1.32, .42, .447, 'steel', 4)
    G.append(loft('gl', [[c(t, .1 + (math.pi - .2) * i / 24, .437) for i in range(25)] + [c(t, math.pi - .1 - (math.pi - .2) * i / 24, .431) for i in range(25)] for t in (.09, .96)], 'glass'))
    b = join(P, 'raw', False); l = finish(L, 'lid', tuple(CB), (b,), dist=.3, rays=16); g = finish(G, 'lid_glass', tuple(CB), dist=.05, rays=4, strength=0); return [finish([b], 'capsule', dist=.5, rays=20), l, g]

def sulaco_wake_console():
    """Free-standing revival desk of the capsule row: three of the lit foot boards side by side, monitor hood, telemetry leads."""
    P = []; prof(P, [(-.4, 0), (.28, 0), (.34, .12), (.34, .62), (.46, .74), (.0, 1.02), (-.1, 1.3), (-.4, 1.3)], 2.2, 'steel', 0, .015); f = Wall((0, .885, .235), (1, 0, 0), (0, .28, -.46), P); f = f if f.n.y > 0 else Wall(f.o, -f.r, f.u, P)
    for x in (-.72, 0, .72): g = Wall(f.at(x, 0, .012), f.r, f.u, P); cryo_panel(g)
    h = Wall((0, 1.17, -.045), (1, 0, 0), (0, .28, -.1), P); [scr(h, x, 0, .5, .22, .0, .03) for x in (-.72, 0, .72)]; [keys(h, x, 0, 2, 4, .035, .03, 'white', 'red', 0) for x in (-.36, .36)]; g = FR((0, .35, .34), P); [g.poly(oct_(x, -.22, .64, .44, .05), 0, .015, 'steel', .006, .015) for x in (-.72, 0, .72)]; [g.slats(x, .12, .4, .1, 4, 'dark', .015, .01) for x in (-.72, .72)]; bx(P, 2.26, .08, .7, 'hull2', 0, .04, -.05, .01); bx(P, 2.24, .05, .34, 'hull2', 0, 1.325, -.24, .012)
    for i, x in enumerate((-.9, -.8, .8, .9)): wire(P, ('red', 'yellow', 'white', 'orange')[i], .006, (x, 1.0, .1), (x, .85, .5), (x * 1.05, .4, .52), (x * 1.1, .3, .45)); P.append(cyl('el', .03, .008, 'white', (x * 1.1, .29, .45), axis='z', n=16))
    return [finish([join(P, 'raw', False)], 'sulaco_wake_console', dist=.4, rays=20)]

def ribhose(P, pts, r, slot='steel', ring=.05): hose(P, pts, r, slot, ring, 12)
def sulaco_cryo_wall():
    """5 m of the capsule room wall, 3.4 m high: machinery bay with its stacked arched ducts, chromed cylinder pairs, white panel with orange line."""
    P = []; f = FR((0, 0, 0), P); f.box(0, 1.7, 5, 3.4, -.25, -.12, 'hull2', 0); q = random.Random(7)
    for u, w in ((-1.95, 1.1), (.55, 1.1)):                   # white panels, orange line, louvre, lit window strip
        f.box(u, 1.7, w, 3.4, -.12, 0, 'white', .01); [f.poly(oct_(u, v, w - .12, h, .05), 0, .025, 'white', .008, .02) for v, h in ((.12, .72), (.95, .62), (1.8, 1.4))]; f.box(u, 1.68, w, .045, 0, .03, 'orange', .006); f.slats(u + .3, 2.62, .26, .5, 9, 'hull2', .025, .02); f.box(u - .25, 2.6, .3, .62, .025, .04, 'hull2', .006); f.box(u, 1.26, .7, .36, .02, .06, 'steel', .01); [f.box(u + a, 1.26, .28, .24, .06, .07, 'lamp', .01) for a in (-.17, .17)]
        for a in (-.47, .47): P.append(cyl('ch', .075, 1.5, 'steel', (u + a, .85, .16), n=22, bev=.01)); P.append(cyl('ch', .085, .05, 'steel', (u + a, 1.62, .16), n=22, bev=.008)); [P.append(cyl('ch', .08, .03, 'rubber', (u + a, y, .16), n=22)) for y in (.3, 1.3)]
    for u in (-.7, 1.8):                                      # machinery bays
        for k in range(7): r = .27 + k * .06; P.append(tube('ar', [(u + math.cos(a) * r, 1.55 + math.sin(a) * r * 2.0, .12 + .22 * math.sin(a) - k * .03) for a in [math.pi * i / 16 for i in range(17)]], .036 if k % 2 else .045, ('steel', 'gun', 'steel', 'hull2')[k % 4], 10, 0))
        P.append(cyl('dr', .26, .34, 'steel', (u, 1.5, .12), axis='z', n=28, bev=.03)); P.append(cyl('dr', .15, .42, 'gun', (u, 1.5, .14), axis='z', n=24, bev=.02)); P.append(bolts('b', [(u + math.cos(a) * .22, 1.5 + math.sin(a) * .22, .29) for a in [i * math.tau / 12 for i in range(12)]], (0, 0, 1), .02, 'hull2', .015))
        for i in range(26): x, y = u + q.uniform(-.62, .62), q.uniform(.3, 1.35); r = q.uniform(.045, .1); z = q.uniform(.06, .26); P.append(cyl('mc', r, q.uniform(.12, .3), q.choice(('steel', 'gun', 'gun', 'dark')), (x, y, z), axis=q.choice('xyz'), n=14, bev=.012)) if i % 3 else bx(P, r * 2.6, r * 1.8, .2, q.choice(('gun', 'hull2')), x, y, z, .015)
        for i in range(7): x = u + q.uniform(-.6, .6); wire(P, q.choice(('steel', 'rubber', 'gun')), q.uniform(.014, .024), (x, .1, .2), (x + q.uniform(-.2, .2), .5, .34), (x + q.uniform(-.3, .3), .9, .36), (x + q.uniform(-.2, .2), 1.4, .28))
        f.box(u, .2, 1.36, .1, -.1, .34, 'hull2', .015); f.box(u, 1.02, 1.36, .07, -.1, .2, 'hull2', .01); [P.append(tube('dc', [(u - .68, y, .1), (u, y + .04, .2), (u + .68, y, .1)], .055, 'dark', 10, 2)) for y in (2.98, 3.14)]; ribhose(P, [(u + .55, 3.38, .2), (u + .5, 2.8, .42), (u + .28, 2.35, .46), (u + .2, 1.95, .3)], .075)
    f.box(0, 3.34, 5, .12, -.1, .3, 'hull2', 0); f.box(0, .05, 5, .1, -.12, .08, 'hull2', 0); return [finish([join(P, 'raw', False)], 'sulaco_cryo_wall', dist=.6, rays=20)]

def sulaco_cryo_ceiling():
    """2.5 m of the ceiling above the capsules (two capsules): beams, white terminal box with its chromed cylinders, foil hoses, blue coiled leads. Underside of the deck at y 3.4."""
    P = []; f = CE((0, 3.4, 0), P); f.box(0, 0, 2.5, 5, -.1, 0, 'hull', 0); [bx(P, 2.5, .22, .16, 'hull2', 0, 3.3, z, 0) for z in (-2.3, 0, 2.3)]; f.corr(-1.25, -2.2, 1.25, -.1, 'clad', .125, .03, 0); [f.poly(oct_(x, .12, 1.18, 2.05, .08), 0, .03, 'hull', .01, .03) for x in (-.625, .625)]; bx(P, .16, .18, 5, 'hull2', -1.17, 3.31, 0, .0); [bx(P, .9, .04, .14, 'lamp', x, 3.35, 1.3, .01) for x in (-.625, .625)]
    for i, x in enumerate((-.625, .625)):
        k = len(P); bx(P, .8, .34, .5, 'white', 0, 0, 0, .025); bx(P, .86, .06, .56, 'white', 0, .12, 0, .012); bx(P, .86, .06, .56, 'white', 0, -.13, 0, .012); bx(P, .5, .36, .42, 'white', .04, -.36, .02, .02); g = FR((.04, -.36, .235), P); [g.box(a, .02, .14, .24, 0, .012, 'dark', .004) for a in (-.14, .04)]; [g.box(a, .02, .11, .2, .012, .016, 'hull2', 0) for a in (-.14, .04)]; bx(P, .15, .22, .2, 'white', .37, -.34, .1, .015); h = FR((.37, -.34, .202), P); haz(h, -.055, -.08, .055, .06, 0, 2, 'red', 'white'); g = FR((0, 0, .255), P); [g.slats(a, 0, .2, .14, 5, 'hull2', 0, .012) for a in (-.24, .24)]; fw(g, 'HS-%d' % (i + 7), 0, -.03, .06, 'dark', 0)
        for a in (-.1, .16): P.append(cyl('cy', .085, .3, 'steel', (a, -.68, .02), n=22, bev=.01)); [P.append(cyl('cy', .088, .018, 'dark', (a, y, .02), n=22)) for y in (-.6, -.76)]; [wire(P, ('rubber', 'steel', 'hull2')[j % 3], .011, (a + (j - 1.5) * .03, -.82, .02), (a + (j - 1.5) * .07, -1.1, .05 * j), (a * 1.5 + (j - 1.5) * .1, -1.45, .1 + .06 * j), (a * 1.8 + (j - 1.5) * .12, -1.75, .2)) for j in range(4)]
        [wire(P, 'hull2', .014, (.4 + j * .03, -.45, .1), (.44 + j * .03, -.9, .12), (.46 + j * .04, -1.3, .2), (.4 + j * .05, -1.7, .3)) for j in range(3)]; bx(P, .1, .4, .1, 'steel', 0, .3, 0, .01); at(P, k, T(x, 2.92, -.95))
        foil(P, x - .33, -.35, 1.5, 3.38, .085, .1, .15, i + 3); coil(P, (x + .12, 3.38, -.3), (x + .2, 1.62, -.2), .055, 34, .008, 'clad', 9); coil(P, (x + .3, 3.38, -.42), (x + .26, 1.7, -.32), .05, 30, .008, 'clad', 9)
        ribhose(P, [(x + .42, 3.38, -1.5), (x + .5, 2.9, -1.4), (x + .42, 2.45, -1.25), (x + .5, 2.2, -1.5)], .07)
    return [finish([join(P, 'raw', False)], 'sulaco_cryo_ceiling', dist=.6, rays=16)]

def sulaco_deck_grate():
    """Raised grating between the capsules, cast in a star lattice. 1.25 x .8 m."""
    P = []; f = FL((0, .06, 0), P); bx(P, 1.18, .01, .74, 'dark', 0, .012, 0, 0); f.ring(oct_(0, -.4, 1.25, .8, .015), .045, -.06, .004, 'hull2', .015); m, n = 9, 6; w, h = 1.16 / m, .71 / n
    for i in range(m):
        for j in range(n):
            u, v = (i - (m - 1) / 2) * w, (j - (n - 1) / 2) * h; f.beam((u - w / 2, v - h / 2), (u + w / 2, v + h / 2), .014, .03, 'hull2', -.032, 0); f.beam((u - w / 2, v + h / 2), (u + w / 2, v - h / 2), .014, .029, 'hull2', -.032, 0)
            if (i + j) % 2: f.beam((u, v - h / 2), (u, v + h / 2), .014, .028, 'hull2', -.032, 0)
            else: f.beam((u - w / 2, v), (u + w / 2, v), .014, .028, 'hull2', -.032, 0)
    return [finish([join(P, 'raw', False)], 'sulaco_deck_grate', dist=.15, rays=16)]

def octdoor(f, u, v, w, h, slot='hull', k=0):
    """Wall hatch with cut corners, as on both sides of the food wall: thick frame, raised lobes, handwheel recess."""
    f.ring(oct_(u, v, w, h, w * .2), .07, 0, .07, 'hull', .03); f.poly(oct_(u, v + .09, w - .18, h - .18, w * .16), 0, .025, slot, .01, .02)
    for a, b, r in ((-.13, .72, .15), (.1, .5, .13), (-.08, .27, .16)): o = [(u + a * w + math.cos(t) * r * w, v + b * h + math.sin(t) * r * w * 1.1) for t in [i * math.tau / 14 for i in range(14)]]; f.poly(o, .025, .05, slot, .01, .02); f.poly([(u + a * w + (x - u - a * w) * .45, v + b * h + (y - v - b * h) * .45) for x, y in o], .05, .056, 'dark', 0)
def sulaco_food_wall():
    """5 m end wall of the mess: three food dispensers with their round stores above, hatch with cut corners on each side."""
    P = []; f = FR((0, 0, 0), P); f.box(0, 1.5, 5, 3, -.2, 0, 'hull', 0); f.box(0, 2.93, 5, .14, 0, .25, 'hull2', 0); f.box(0, .06, 5, .12, 0, .06, 'hull2', 0); octdoor(f, -1.95, .35, .85, 2.1); octdoor(f, 1.95, .35, .85, 2.1)
    f.ring(oct_(0, .2, 2.7, 2.5, .22), .1, 0, .16, 'hull', .04)
    for i in range(3):
        u = (i - 1) * .82; f.box(u, 2.32, .74, .46, 0, .1, 'hull', .015); [P.append(cyl('st', .13, .03, 'white', f.at(u + a, 2.33, .11), axis='z', n=22, bev=.008)) for a in (-.18, .18)]; [P.append(cyl('st', .1, .035, 'glass', f.at(u + a, 2.33, .112), axis='z', n=20)) for a in (-.18, .18)]; f.box(u, 2.0, .7, .13, 0, .13, 'white', .01); [f.box(u - .27 + j * .135, 2.0, .1, .085, .13, .137, 'window' if (i + j) % 3 else 'lamp', .002) for j in range(5)]
        f.box(u, 1.58, .74, .62, 0, .04, 'dark', .0); [f.box(u - .27 + j * .135, 1.74, .11, .22, .04, .16, 'steel', .01) for j in range(5)]; [f.poly([(u - .32 + j * .135 + a, 1.42 + b) for a, b in ((0, 0), (.1, 0), (.1, .16), (0, .16))], .04, .14, 'white', .008) for j in range(5)]
        prof(P, [(.0, 1.22), (.36, 1.24), (.38, 1.28), (.14, 1.36), (.0, 1.36)], .74, 'steel', u, .008); f.box(u, .72, .76, .92, 0, .14, 'hull', .012, .02); f.box(u, .92, .6, .3, .14, .15, 'hull2', .004); f.slats(u, .5, .56, .3, 6, 'hull2', .14, .02); f.box(u + .22, .92, .1, .04, .15, .19, 'steel', .008); g = FR((u - .2, .92, .15), P); keys(g, 0, 0, 3, 3, .045, .038, 'white', 'red', 0)
    for u in (-1.3, 1.3): [f.box(u, .55 + j * .42, .22, .16, 0, .05, 'white' if j % 2 else 'hull2', .01) for j in range(5)]; [f.box(u, .55 + j * .42, .14, .05, .05, .055, 'window', 0) for j in (1, 3)]
    for u in (-2.4, 2.4): f.pipe([(u, .12, .08), (u, 2.86, .08)], .04, 'steel')
    return [finish([join(P, 'raw', False)], 'sulaco_food_wall', dist=.5, rays=20)]

def sulaco_mess_panels():
    """5 m side wall of the mess: five backlit panels in chromed frames over blank lockers, fat lagged duct along the ceiling."""
    P = []; f = FR((0, 0, 0), P); f.box(0, 1.5, 5, 3, -.2, 0, 'hull2', 0)
    for i in range(5):
        u = -2 + i; f.poly(oct_(u, .16, .84, .84, .05), 0, .06, 'hull', .012, .025); f.box(u, 1.62, .84, 1.12, 0, .08, 'steel', .012); f.box(u, 1.62, .72, 1.0, .08, .084, 'lamp', 0); f.ring(oct_(u, 1.12, .72, 1.0, .02), .03, .08, .1, 'steel', .01); [f.beam(a, b, .012, .004, 'hull2', .084, 0) for a, b in (((u - .2, 1.3), (u - .2, 1.9)), ((u + .12, 1.25), (u + .12, 1.75)), ((u - .2, 1.6), (u + .12, 1.5)))]; f.box(u, 1.08, .5, .05, .06, .1, 'dark', .006)
        [P.append(cyl('ed', .035, 2.1, 'steel', (u + s * .46, 1.2, .1), n=14)) for s in (-1, 1)]; f.box(u, 2.36, .84, .2, 0, .14, 'hull', .012); f.slats(u, 2.36, .6, .11, 4, 'dark', .14, .012)
    f.box(0, .06, 5, .12, 0, .1, 'white', 0); P.append(cyl('du', .24, 5, 'hull', (0, 2.72, .3), axis='x', n=26)); [P.append(cyl('du', .255, .05, 'steel', (-2.375 + i * .25, 2.72, .3), axis='x', n=26, bev=.008)) for i in range(20)]
    return [finish([join(P, 'raw', False)], 'sulaco_mess_panels', dist=.5, rays=20)]

def sulaco_mess_counter():
    """Serving counter and cabinet of the mess: tall white steel case with sloping lit top, worktop on steel legs running 2.5 m, padded bench in front."""
    P = []; prof(P, [(-.36, .0), (.36, 0), (.36, .92), (-.36, .92)], .74, 'hull', -.88, .012); prof(P, [(-.3, .94), (.34, .94), (.34, 1.14), (.12, 1.42), (-.3, 1.42)], .7, 'white', -.88, .015); f = Wall((-.88, 1.28, .235), (1, 0, 0), (0, .28, -.22), P); f = f if f.n.z > 0 else Wall(f.o, -f.r, f.u, P); f.box(0, 0, .56, .24, 0, .006, 'dark', .003); f.box(-.12, .02, .26, .14, .006, .012, 'lamp', .003); keys(f, .16, .02, 4, 4, .035, .03, 'white', 'yellow', .006); g = FR((-.88, .5, .36), P); g.poly(oct_(0, -.38, .6, .74, .04), 0, .015, 'hull', .006, .015); g.box(.22, .1, .03, .16, .015, .05, 'steel', .008)
    bx(P, 1.76, .06, .8, 'white', .39, .92, 0, .015); bx(P, 1.76, .02, .84, 'steel', .39, .885, 0, .006); [P.append(cyl('lg', .025, .87, 'steel', (x, .44, z), n=14)) for x in (.2, 1.15) for z in (-.32, .32)]; [P.append(cyl('lg', .05, .02, 'steel', (x, .01, z), n=16)) for x in (.2, 1.15) for z in (-.32, .32)]; [P.append(bar('br', (x, .3, -.32), (x, .3, .32), .03, .03, 'steel', .004)) for x in (.2, 1.15)]
    bx(P, 1.7, .08, .3, 'rubber', .42, .46, .78, .035); bx(P, 1.66, .03, .22, 'steel', .42, .405, .78, .005)
    for x in (-.15, .95): P.append(cyl('bl', .022, .39, 'steel', (x, .2, .78), n=12)); P.append(cyl('bl', .1, .015, 'steel', (x, .008, .78), n=20))
    for x in (.1, .6, 1.0): bx(P, .34, .02, .26, 'steel', x, .96, -.05, .008); [bx(P, .1, .03, .09, q, x + a, .975, -.05 + b, .012) for a, b, q in ((-.09, .05, 'yellow'), (.03, .05, 'cloth'), (-.05, -.06, 'white'))]; P.append(cyl('mu', .038, .09, 'white', (x + .13, 1.0, -.08), n=16, bev=.006))
    return [finish([join(P, 'raw', False)], 'sulaco_mess_counter', dist=.4, rays=20)]

def sulaco_locker_bank():
    """2.5 m of ready-room lockers with louvred doors; the fourth door (`door`) opens, gear inside."""
    P, D = [], []; W = .5; bx(P, 2.5, .14, .56, 'hull2', 0, .07, 0, 0); bx(P, 2.5, 2.0, .03, 'hull2', 0, 1.14, -.265, 0); bx(P, 2.5, .05, .58, 'hull', 0, 2.165, 0, 0); f = FR((0, 0, .26), P)
    for i in range(6): bx(P, .035, 2.0, .54, 'hull', -2.5 / 2 + i * W + (.0175 if i == 0 else -.0175 if i == 5 else 0), 1.14, 0, .004)
    def door(P, f, u, k):
        f.box(u, 1.14, .46, 1.96, -.02, .012, 'hull', .006); f.poly(oct_(u, .24, .4, 1.8, .03), .012, .022, 'hull', .005, .012); [f.slats(u, v, .28, .2, 5, 'dark', .02, .015) for v in (.45, 1.86)]; f.box(u + .17, 1.15, .035, .14, .022, .05, 'steel', .008); f.box(u - .02, 1.55, .22, .07, .022, .027, 'white', .002); fw(f, 'L-%02d' % k, u - .02, 1.53, .042, 'dark', .027); f.box(u - .02, 1.3, .2, .14, .022, .026, 'dark' if k % 2 else 'web', .002)
    for i in (0, 1, 2, 4): door(P, f, -1.0 + i * W, 21 + i)
    x = .5; bx(P, .46, .02, .5, 'steel', x, 1.86, 0, .004); bx(P, .46, .02, .5, 'steel', x, .5, 0, .004); P.append(cyl('ra', .012, .46, 'steel', (x, 1.76, 0), axis='x', n=10)); [bx(P, .1, .8, .32, q, x + a, 1.3, -.02, .04, (0, 0, .03 * s)) for a, q, s in ((-.12, 'cloth', 1), (.02, 'armor', -1), (.14, 'web', 1))]; bx(P, .3, .2, .26, 'web', x, .62, .02, .05); P.append(lathe('he', [(.14, 0), (.145, .04), (.13, .1), (.08, .15), (0, .165)], 'armor', (x, 1.875, .02), n=20)); [bx(P, .11, .14, .28, 'rubber', x + a, .22, .02, .04) for a in (-.08, .08)]
    g = FR((0, 0, .26), D); door(D, g, x, 24); bx(D, .3, .4, .004, 'white', x, 1.2, .238, 0); b = join(P, 'raw', False); d = finish(D, 'door', (x - .23, 1.14, .25), (b,), dist=.2, rays=16); return [finish([b], 'lockers', dist=.4, rays=20), d]

def sulaco_shower():
    """2.5 m of the shower bay: two heads on a chromed riser, pressed panels, half partition, drained grating floor."""
    P = []; f = FR((0, 0, -.6), P); f.box(0, 1.25, 2.5, 2.5, -.12, 0, 'hull', 0); fl = FL((0, 0, 0), P); bx(P, 2.5, .04, 1.4, 'hull2', 0, .02, .1, 0); fl = FL((0, .055, .1), P); [fl.ring(oct_(x, -.66, 1.22, 1.32, .02), .04, -.015, .004, 'steel', .006) for x in (-.625, .625)]; [grate(fl, x, 0, 1.14, 1.24, 24, 8, 'steel', 0, .012, .008) for x in (-.625, .625)]
    [f.poly(oct_(x, v, 1.14, h, .06), 0, .02, 'white', .008, .02) for x in (-.625, .625) for v, h in ((.1, .9), (1.06, 1.36))]
    for x in (-.625, .625):
        P.append(cyl('ri', .022, 1.25, 'steel', (x, 1.6, -.52), n=14)); P.append(tube('ar', [(x, 2.2, -.52), (x, 2.26, -.46), (x, 2.24, -.28)], .02, 'steel', 10, 2)); P.append(cyl('hd', .1, .035, 'steel', (x, 2.2, -.24), rot=(.25, 0, 0), n=24, r2=.06, bev=.006)); P.append(cyl('hd', .088, .006, 'dark', (x, 2.178, -.235), rot=(.25, 0, 0), n=20)); bx(P, .34, .12, .07, 'steel', x, 1.05, -.545, .02); [P.append(cyl('va', .042, .05, q, (x + a, 1.05, -.49), axis='z', n=16, bev=.008)) for a, q in ((-.11, 'red'), (.11, 'white'))]; bx(P, .22, .02, .12, 'steel', x + .32, 1.2, -.53, .004); bx(P, .08, .04, .05, 'white', x + .29, 1.23, -.53, .015); P.append(cyl('bo', .025, .13, 'yellow', (x + .37, 1.275, -.53), n=12, bev=.006))
    for x in (-1.22, 0): bx(P, .045, 1.5, 1.2, 'hull', x, .95, 0, .012); bx(P, .06, .05, 1.24, 'steel', x, 1.72, 0, .012); P.append(cyl('ps', .025, 2.4, 'steel', (x, 1.2, .6), n=14)); g = SD((x + .0226, .95, 0), P, 1); g.poly(oct_(0, -.62, 1.0, 1.24, .08), 0, .012, 'white', .006, .015)
    P.append(cyl('hr', .02, 2.5, 'steel', (0, 2.4, .6), axis='x', n=12)); [P.append(cyl('pi', r, 2.5, q, (0, y, -.54), axis='x', n=12)) for y, r, q in ((2.36, .035, 'orange'), (2.45, .03, 'steel'))]; bx(P, 1.2, .04, .12, 'lamp', 0, 2.44, -.38, .01); bx(P, 1.3, .06, .18, 'hull2', 0, 2.48, -.38, .01); P.append(plate('tw', [(.12, 1.76, .3), (.12, 1.2, .3), (.12, 1.2, -.05), (.12, 1.76, -.05)], .02, 'cloth', 0)) if False else bx(P, .075, .6, .4, 'pad', 0, 1.47, .2, .02)
    return [finish([join(P, 'raw', False)], 'sulaco_shower', dist=.4, rays=20)]

def sulaco_briefing_bench():
    """2.5 m bench for the briefing: moulded seats on a steel beam, folding writing tablets."""
    P = []; bx(P, 2.42, .1, .12, 'hull2', 0, .32, -.05, .012)
    for x in (-.85, .85): bx(P, .08, .3, .1, 'hull2', x, .16, -.05, .01); bx(P, .1, .03, .56, 'steel', x, .015, -.03, .008); [P.append(cyl('b', .018, .012, 'dark', (x, .036, z), n=8)) for z in (-.26, .2)]
    for i in range(4):
        x = -.9375 + i * .625; prof(P, [(-.2, .4), (.24, .42), (.29, .455), (.25, .475), (-.16, .455), (-.26, .93), (-.3, .95), (-.31, .9), (-.24, .42)], .54, 'hull', x, .012); bx(P, .48, .05, .4, 'cloth', x, .485, .05, .022); bx(P, .46, .34, .05, 'cloth', x, .74, -.195, .022, (-.2, 0, 0)); bx(P, .1, .06, .1, 'steel', x, .39, -.05, .01)
        P.append(bar('ar', (x + .3, .46, -.12), (x + .3, .68, -.1), .025, .05, 'steel', .005)); bx(P, .05, .03, .34, 'rubber', x + .3, .69, .04, .012); bx(P, .015, .22, .3, 'white', x + .33 if i < 3 else x + .3, .56, .05, .006) if i % 2 else None
        bx(P, .1, .04, .004, 'white', x, .88, -.243, 0, (-.2, 0, 0))
    return [finish([join(P, 'raw', False)], 'sulaco_briefing_bench', dist=.3, rays=20)]

def sulaco_bridge_seat():
    """Bridge chair on its floor rail: `seat` turns on the pedestal."""
    P, S = [], []; [bx(P, .05, .04, 1.2, 'steel', x, .02, 0, .006) for x in (-.18, .18)]; bx(P, .5, .06, .5, 'hull2', 0, .07, 0, .015); P.append(cyl('pd', .13, .06, 'hull', (0, .13, 0), n=26, bev=.012)); P.append(cyl('pd', .07, .2, 'steel', (0, .24, 0), n=22)); hose(P, [(.1, .1, -.2), (.16, .2, -.26), (.1, .32, -.2)], .022)
    bx(S, .5, .08, .5, 'hull2', 0, .37, 0, .02); k = len(S); pilot_seat(S); at(S, k, T(0, .2, 0, s=1.12))
    for s in (-1, 1): prof(S, [(-.16, .6), (.3, .6), (.34, .68), (-.16, .7)], .11, 'hull', s * .33, .012); bx(S, .1, .035, .3, 'rubber', s * .33, .715, -.02, .014); g = FL((s * .33, .7, .24), S); keys(g, 0, .0, 3, 3, .028, .024, 'white', 'red', 0); bx(S, .05, .26, .1, 'hull2', s * .33, .5, -.05, .01)
    p = join(P, 'raw', False); q = finish(S, 'seat', (0, .34, 0), (p,), dist=.2, rays=16); return [finish([p], 'pedestal', dist=.3, rays=16), q]

def sulaco_bridge_console():
    """2.5 m of bridge console: sloping desk, four tubes under a hood, overhead rail of repeaters."""
    P = []; prof(P, [(-.45, 0), (.1, 0), (.16, .5), (.5, .62), (.52, .7), (.05, .84), (-.08, 1.24), (.02, 1.32), (-.02, 1.38), (-.45, 1.38)], 2.5, 'hull', 0, 0); f = Wall((0, .775, .285), (1, 0, 0), (0, .14, -.47), P); f = f if f.n.y > 0 else Wall(f.o, -f.r, f.u, P); f.box(0, 0, 2.4, .42, 0, .006, 'dark', .003)
    for i, x in enumerate((-.9, -.3, .3, .9)): keys(f, x - .11, .02, 7, 6, .034, .028, 'white', 'yellow' if i % 2 else 'red', .006); switches(f, x + .14, .08, 4, 3, .036, .006); f.box(x + .14, -.1, .14, .1, .006, .012, 'screen', .002); [f.box(x - .22 + j * .03, .18, .02, .02, .006, .012, ('red', 'lamp', 'yellow', 'window')[(i + j) % 4], 0) for j in range(15)]
    g = Wall((0, 1.04, -.01), (1, 0, 0), (0, .38, -.12), P); g.box(0, 0, 2.44, .36, -.01, .006, 'hull2', .003); [scr(g, x, .01, .46, .28, .006, .04) for x in (-.9, -.3, .3, .9)]; [dial(g, x, y, .04, .006) for x in (-.6, 0, .6) for y in (-.08, .04)]; b = FR((0, .28, .13), P); [b.poly(oct_(x, -.2, .54, .4, .04), -.02, .03, 'hull2', .008, .015) for x in (-.9, -.3, .3, .9)]
    for x in (-1.1, 1.1): P.append(bar('ps', (x, 1.38, -.3), (x, 2.15, -.2), .06, .08, 'hull2', .01))
    prof(P, [(-.4, 2.12), (.1, 2.16), (.14, 2.4), (-.4, 2.44)], 2.5, 'hull', 0, 0); h = Wall((0, 2.28, .125), (1, 0, 0), (0, .24, .04), P); [scr(h, x, 0, .3, .18, .0, .03) for x in (-1.0, -.6, .6, 1.0)]; keys(h, 0, .03, 14, 3, .05, .034, 'white', 'red', 0); [h.box(-.33 + i * .05, -.08, .03, .03, 0, .006, ('red', 'yellow', 'lamp')[i % 3], 0) for i in range(14)]
    for x in (-.7, .1, .8): wire(P, 'rubber', .016, (x, 2.14, -.25), (x + .1, 1.95, -.3), (x - .05, 1.65, -.32), (x, 1.37, -.3))
    return [finish([join(P, 'raw', False)], 'sulaco_bridge_console', dist=.4, rays=20)]

def sulaco_corridor():
    """2.5 m of gangway, 2.4 m clear and 2.6 m high, along X; open at both ends. Cut-corner section, ribs, padded kick panels, pipes and light troughs."""
    P = []; w = 1.2
    f = FL((0, 0, 0), P); f.box(0, 0, 2.5, 1.5, -.1, 0, 'hull2', 0); pts = [(-1.25 + .06 + i * .125, -.62 + j * .125) for i in range(20) for j in range(11)]; tread(P, [f.at(u, v) for u, v in pts], [int(i) % 2 for i in range(len(pts))]); [f.box(0, s * .97, 2.5, .44, -.1, -.03, 'dark', 0) for s in (-1, 1)]; [grate(f, 0, s * .97, 2.5, .42, 40, 4, 'steel', 0, .025, .008) for s in (-1, 1)]
    for s in (-1, 1):
        g = Wall((0, 0, -s * w), (s, 0, 0), (0, 1, 0), P); g.box(0, .95, 2.5, 1.9, -.12, -.03, 'hull', 0)
        for u in (-.625, .625): g.poly(oct_(u, .14, 1.02, .66, .07), -.03, .035, 'pad', .02, .03); g.poly(oct_(u, .92, 1.02, .86, .08), -.03, .012, 'hull', .01, .025); g.poly(oct_(u, 1.02, .78, .5, .06), .012, .02, 'clad', .004, .008)
        for u in (-1.25, 0, 1.25): a, b = max(u - .08, -1.25), min(u + .08, 1.25); g.poly([(a, 0), (b, 0), (b, 1.9), (a, 1.9)], -.03, .09, 'hull2', 0)
        t = Wall((0, 1.9, -s * w), (s, 0, 0), (0, .7, s * .55), P); Lt = math.hypot(.7, .55); t.box(0, Lt / 2, 2.5, Lt, -.1, -.03, 'hull', 0); [t.box((max(u - .08, -1.25) + min(u + .08, 1.25)) / 2, Lt / 2, min(u + .08, 1.25) - max(u - .08, -1.25), Lt, -.03, .09, 'hull2', 0) for u in (-1.25, 0, 1.25)]; [t.box(u, .3, .86, .16, -.03, .02, 'hull2', .01) for u in (-.625, .625)]; [t.box(u, .3, .74, .09, .02, .03, 'lamp', .004) for u in (-.625, .625)]
        for y, r, q in ((1.8, .035, 'steel'), (1.87, .02, 'orange')): P.append(cyl('pp', r, 2.5, q, (0, y, -s * (w - .13)), axis='x', n=12))
    c = CE((0, 2.6, 0), P); c.box(0, 0, 2.5, 1.32, -.1, 0, 'hull2', 0); [P.append(cyl('dc', .13, 2.5, 'clad', (0, 2.5, z), axis='x', n=18)) for z in (-.32, .32)]; [P.append(cyl('dc', .14, .05, 'steel', (x, 2.5, z), axis='x', n=18, bev=.006)) for z in (-.32, .32) for x in (-.9, -.3, .3, .9)]; bx(P, 2.5, .05, .24, 'hull2', 0, 2.52, 0, 0); [bx(P, .9, .02, .13, 'lamp', x, 2.49, 0, .005) for x in (-.625, .625)]
    g = Wall((0, 0, -w), (1, 0, 0), (0, 1, 0), P); fw(g, 'DECK C', .625, 1.6, .1, 'white', .013); g = Wall((0, 0, w), (-1, 0, 0), (0, 1, 0), P); g.box(-.625, 1.3, .3, .36, .02, .1, 'hull2', .015); k = FR((0, 0, 0), []); k = Wall(g.at(-.625, 1.3, .1), g.r, g.u, P); keys(k, 0, -.07, 3, 3, .06, .045, 'white', 'red', 0); scr(k, 0, .08, .22, .12, 0, .02)
    return [finish([join(P, 'raw', False)], 'sulaco_corridor', dist=.8, rays=20)]

def sulaco_corridor_door():
    """Pressure door across the gangway (faces +Z, 2.4 m clear): cut-corner frame, two sliding leaves."""
    P = []; sec = [(-1.25, 0), (1.25, 0), (1.25, 1.92), (.68, 2.66), (-.68, 2.66), (-1.25, 1.92)]; op = oct_(0, .06, 1.5, 2.12, .3); f = FR((0, 0, 0), P)
    m = 48                                                    # bulkhead: outline of the gangway with the octagonal opening cut out
    o = prism('bh', sec, .24, 'hull', 'z', bev=0); o = cut(o, prism('ct', op, 1, 'hull', 'z', bev=0)) or o; P.append(o)
    for n, r in ((.12, (1, 0, 0)), (-.12, (-1, 0, 0))):
        g = Wall((0, 0, n), r, (0, 1, 0), P); g.ring(oct_(0, -.02, 1.72, 2.28, .36), .11, 0, .07, 'hull2', .03); g.box(0, 2.42, .9, .2, 0, .05, 'hull2', .012); g.box(0, 2.42, .7, .1, .05, .056, 'window', .003); [g.box(s * 1.03, 1.0 + a, .24, .3, 0, .04, 'hull', .01, .02) for s in (-1, 1) for a in (-.66, .72)]; g.box(1.04, 1.2, .2, .32, 0, .07, 'hull2', .012); k = Wall(g.at(1.04, 1.2, .07), g.r, g.u, P); keys(k, 0, -.05, 3, 4, .045, .036, 'white', 'red', 0); k.box(0, .1, .14, .05, 0, .006, 'screen', 0); [haz(Wall(g.at(s * .8, .6, .07), g.u, -g.r, P), -.3, -.04, .7, .04, 0, 8) for s in (-1, 1)]; [P.append(cyl('hy', .035, .6, 'steel', g.at(s * 1.05, 1.95 if False else .85, .05), n=14)) for s in (-1,)]
    bx(P, 1.5, .03, .3, 'steel', 0, .05, 0, .005); b = join(P, 'raw', False); out = []
    for s in (-1, 1):
        D = []
        for n, r in ((.0, 1), (0, -1)):
            g = Wall((0, 0, 0), (r, 0, 0), (0, 1, 0), D); q = s * r; h = [(q * .005, .06), (q * .52, .06), (q * .76, .3), (q * .76, 1.94), (q * .52, 2.18), (q * .005, 2.18)][::q]; g.poly(h, 0, .05, 'hull', .006); g.poly(inset(h, .1), .05, .065, 'white', .006, .015); g.box(q * .05, 1.12, .05, 2.1, .05, .06, 'dark', 0); g.poly(oct_(q * .4, 1.32, .4, .44, .07), .065, .08, 'hull2', .006, .012); g.slats(q * .4, .45, .36, .3, 6, 'hull2', .064, .012); g.box(q * .16, 1.1, .05, .26, .06, .1, 'steel', .01)
            if q > 0: fw(g, 'C-04', q * .4, 1.5, .075, 'white', .08)
        out.append(finish(D, 'leaf_l' if s > 0 else 'leaf_r', (s * .75, 0, 0), (b,), dist=.3, rays=16))
    return [finish([b], 'frame', dist=.5, rays=20)] + out

def sulaco_armory_cage():
    """2.5 m of armoury cage: welded mesh in steel frames; `gate` hinged at one side, issue hatch in the fixed bay."""
    P, G = [], []
    def mesh_(f, u, v, w, h, p=.055): grate(f, u, v, w, h, round(w / p), round(h / p), 'steel', .004, .008, .005)
    def frame(f, u, v, w, h): f.ring(oct_(u, v, w, h, .001), .045, -.022, .022, 'hull2', .004)
    f = FR((0, 0, 0), P); [bx(P, .07, 2.5, .07, 'hull2', x, 1.25, 0, 0) for x in (-1.215, .28, 1.215)]; bx(P, 2.5, .08, .08, 'hull2', 0, 2.46, 0, 0); bx(P, 2.5, .05, .08, 'hull2', 0, .025, 0, 0)
    frame(f, -.467, .06, 1.42, .92); mesh_(f, -.467, .52, 1.34, .84); frame(f, -.467, 1.5, 1.42, .92); mesh_(f, -.467, 1.96, 1.34, .84); bx(P, 1.42, .05, .5, 'steel', -.467, 1.0, .06, .01); [frame(f, x, 1.03, .38, .46) for x in (-.99, .06)]; [mesh_(f, x, 1.26, .3, .38) for x in (-.99, .06)]; frame(f, .747, 2.14, .86, .28); mesh_(f, .747, 2.28, .78, .2)
    f.box(-.467, 2.3, .7, .16, .03, .045, 'yellow', .004); fw(f, 'ARMORY', -.467, 2.25, .09, 'dark', .045); g = FR((0, 0, 0), G); frame(g, .747, .06, .85, 2.06); frame(g, .747, 1.0, .85, .09); mesh_(g, .747, .54, .77, .9); mesh_(g, .747, 1.58, .77, 1.0); g.box(1.06, 1.05, .2, .3, -.03, .04, 'hull2', .012); k = FR((1.06, 1.08, .04), G); keys(k, 0, .03, 3, 3, .04, .034, 'white', 'red', 0); g.box(1.06, .95, .12, .03, .04, .08, 'steel', .008); [G.append(cyl('hg', .025, .14, 'steel', (.32, y, .02), n=12)) for y in (.3, 1.1, 1.9)]
    b = join(P, 'raw', False); q = finish(G, 'gate', (.32, 0, .02), (b,), dist=.2, rays=12); return [finish([b], 'cage', dist=.3, rays=16), q]

def sulaco_armory_bench():
    """Armourer's bench: steel top with rubber mat, vice, swing lamp, bins, magazines and tool board."""
    P = []; bx(P, 2.2, .06, .75, 'steel', 0, .9, 0, .01); bx(P, 1.2, .012, .55, 'rubber', -.1, .936, .04, .004); [bx(P, .07, .87, .07, 'hull2', x, .435, z, .008) for x in (-1.02, 1.02) for z in (-.3, .3)]; bx(P, 2.0, .04, .6, 'hull2', 0, .2, 0, .008); bx(P, .5, .62, .62, 'hull', .76, .55, 0, .01); f = FR((.76, .55, .31), P); [f.box(0, .2 - i * .2, .44, .17, 0, .015, 'hull', .006, .01) for i in range(3)]; [f.box(0, .2 - i * .2, .16, .025, .015, .04, 'steel', .006) for i in range(3)]
    bx(P, 2.2, .95, .04, 'hull2', 0, 1.42, -.36, .008); f = FR((0, 1.42, -.34), P); [f.box(-1.0 + i * .1, .4 - j * .1, .012, .012, 0, .003, 'dark', 0) for i in range(21) for j in range(8)]
    for i, (x, h) in enumerate(((-.95, .28), (-.86, .24), (-.77, .3), (-.68, .22), (-.58, .26))): P.append(cyl('tl', .013, h * .45, 'red' if i % 2 else 'yellow', f.at(x, .22, .02), n=10, bev=.003)); P.append(cyl('tl', .006, h * .6, 'steel', f.at(x, .22 - h * .5, .02), n=8))
    f.box(-.2, .2, .5, .03, 0, .05, 'steel', .004); [f.box(-.4 + i * .1, .1, .06, .2, .005, .045, 'gun', .008, .004) for i in range(5)]; [f.box(-.4 + i * .1, .19, .05, .02, .01, .04, 'brass', .003) for i in range(5)]; [prof(P, [(-.33, y), (-.14, y), (-.14, y + .07), (-.2, y + .14), (-.33, y + .14)], .19, q, .32 + i * .21, .006) for i in range(4) for y, q in ((1.02, 'yellow' if i % 2 else 'red'), (1.22, 'hull'))]
    bx(P, .14, .05, .16, 'hull2', -.85, .955, .24, .01); bx(P, .1, .1, .07, 'gun', -.85, 1.02, .22, .012); bx(P, .13, .08, .03, 'steel', -.85, 1.08, .27, .005); bx(P, .13, .08, .03, 'steel', -.85, 1.08, .33, .005); P.append(cyl('sc', .014, .26, 'steel', (-.85, 1.03, .36), axis='z', n=10)); P.append(cyl('sc', .007, .16, 'steel', (-.85, 1.03, .48), axis='x', n=8))
    P.append(cyl('lb', .05, .03, 'hull2', (.55, .945, -.24), n=18)); P.append(bar('la', (.55, .95, -.24), (.45, 1.42, -.2), .02, .02, 'steel', .003)); P.append(bar('la', (.45, 1.42, -.2), (.15, 1.62, .05), .02, .02, 'steel', .003)); P.append(cyl('lh', .05, .12, 'yellow', (.13, 1.58, .07), rot=(.3, 0, .3), r2=.1, n=20) if False else lathe('lh', [(.02, .1), (.05, .09), (.1, 0), (.095, 0), (.045, .08), (.0, .085)], 'yellow', (.13, 1.52, .07), n=22)); P.append(cyl('lu', .05, .02, 'lamp', (.13, 1.54, .07), n=18))
    bx(P, .62, .05, .06, 'gun', -.12, .975, .06, .012); bx(P, .3, .08, .06, 'gun', -.2, 1.0, .06, .014); bx(P, .05, .1, .05, 'gun', -.02, .99, .14, .012, (1.2, 0, 0)); [P.append(cyl('rd', .012, .05, 'brass', (.2 + i * .035, .965, .2), n=10)) for i in range(5)]; bx(P, .16, .12, .1, 'web', .42, 1.0, .1, .012); P.append(cyl('oi', .035, .13, 'red', (-.5, 1.0, -.1), n=16, bev=.008)); P.append(cyl('oi', .008, .06, 'steel', (-.5, 1.09, -.1), n=8))
    return [finish([join(P, 'raw', False)], 'sulaco_armory_bench', dist=.35, rays=20)]

# ---- EEV ---------------------------------------------------------------------------------------------------------------------------
def eev_type337():
    """Type 337 escape vehicle: slab with five berths side by side and the docking arm at the starboard end. Front +Z, top +Y, port +X; keel at y 0."""
    P = []; X0, X1, AX, H = -3.2, 6.6, -6.6, 2.5; zf, zb = 2.9, -3.3
    P.append(hull('sl', [(x, y, z) for x in (X0, X1 - .5) for y, z in ((H, 1.75), (H, zb + .7), (1.7, zb), (.5, zb), (0, zb + .7), (0, 1.9), (.45, zf), (.8, zf))] + [(X1, y, z) for y, z in ((1.95, 1.75), (1.95, zb + .9), (.6, zb + .7), (.5, 2.2), (.9, 2.4))], 'white', .05, 1))
    f = FL((0, H, 0), P); pitch = 1.78; xs = [X0 + .95 + i * pitch for i in range(5)]
    for i, x in enumerate(xs):                                # berth: flanked strips, teardrop blister cut off flat in front, twin panels, thruster cluster
        f.box(x + pitch / 2, .75, .1, 4.3, 0, .06, 'white', .01) if i < 4 else None; f.box(x, .45, pitch - .22, 3.6, 0, .03, 'white', .01, .02); R = []
        for t in [k / 12 for k in range(13)]: z = 1.0 - t * 2.35; w = .6 * math.sqrt(max(0, 1 - (max(0, t - .12) / .88) ** 1.8)) + .004; h = w * .82; R.append([(x + math.cos(a) * w, H + .02 + math.sin(a) * h, z) for a in [j / 14 * math.pi for j in range(15)]])
        P.append(loft('bl', R, 'white')); P.append(mesh('bf', [(x + math.cos(a) * .55, H + .03 + math.sin(a) * .45, 1.004) for a in [j / 14 * math.pi for j in range(15)]], [tuple(range(15))], 'dark')); P.append(mesh('bf', [(x + math.cos(a) * .55, H + .03 + math.sin(a) * .45, 1.0) for a in [j / 14 * math.pi for j in range(15)]], [tuple(range(14, -1, -1))], 'dark')); [f.box(x + s * .3, -1.36, .42, .3, .03, .055, 'white', .012, .02) for s in (-1, 1)]; g = FL((x, H, zb + 1.3), P); g.box(0, 0, 1.3, .8, .03, .1, 'hull2', .02)
        for a, b in ((-.42, .2), (0, -.1), (.42, .2), (-.2, .28), (.22, .28)):
            c = (x + a, H, zb + 1.3 - b); P.append(cyl('th', .1, .3, 'gun', (c[0], H + .22, c[2]), n=14, bev=.02)); P.append(lathe('th', [(.05, 0), (.13, .16), (.115, .16), (.0, .03)], 'dark', (c[0], H + .36, c[2]), n=16)); [P.append(bar('fn', (c[0], H + .3, c[2]), (c[0] + math.cos(t) * .24, H + .2, c[2] + math.sin(t) * .24), .05, .09, 'gun', .01)) for t in (.5, 2.6, 4.7)]
        wire(P, 'dark', .03, (x - .5, H + .12, zb + 1.5), (x - .2, H + .34, zb + 1.4), (x + .2, H + .3, zb + 1.2), (x + .5, H + .12, zb + 1.1))
    # Sloping front: row of dark panels with the reaction jets, red lower edge.
    g = Wall((0, H, 1.75), (1, 0, 0), (0, H - .8, -(zf - 1.75)), P); Ls = math.hypot(H - .8, zf - 1.75); n = 15; w = (X1 - .5 - X0 - .1) / n; g.box((X0 + X1 - .5) / 2, -Ls / 2, X1 - .5 - X0, Ls, 0, .02, 'hull2', 0)
    for i in range(n):
        u = X0 + .05 + (i + .5) * w; g.poly(oct_(u, -Ls + .1, w - .08, Ls - .2, .05), .02, .05, 'hull2', .012, .015)
        if i % 4 == 1: P.append(lathe('jt', [(.13, 0), (.13, .05), (.07, .07), (.05, .02), (0, .02)], 'steel', n=18)); P[-1].matrix_world = Matrix.Translation(g.at(u, -Ls + .5, .05)) @ g.n.to_track_quat('Y', 'X').to_matrix().to_4x4()
    b = Wall((0, .62, zf), (1, 0, 0), (0, 1, 0), P); b.box((X0 + X1 - .5) / 2, 0, X1 - .5 - X0 - .06, .3, 0, .03, 'red', .01); c = Wall((0, .22, (zf + 1.9) / 2), (1, 0, 0), (0, .45, zf - 1.9), P); c.box((X0 + X1 - .5) / 2, 0, X1 - .5 - X0 - .06, 1.0, 0, .03, 'red', .01); [bx(P, .5, .2, .3, 'hull2', x, .32, zf + .05, .03) for x in (-1.2, 1.6, 4.4)]
    # Port end: hatch in its stepped recess.
    q = 0; e = SD((X1, 0, 0), P, 1); e.ring([(-1.5, .75), (.9, .62), (1.8, .8), (1.8, 1.7), (.9, 1.85), (-1.2, 1.85)], .1, 0, .06, 'hull2', .04); e.poly([(-1.2, .95), (.7, .85), (1.45, 1.05), (1.4, 1.5), (.6, 1.68), (-.9, 1.68)], 0, .05, 'white', .015, .04); e.box(.2, 1.3, .5, .1, .05, .09, 'yellow', .01); [e.box(1.15, 1.05 + i * .14, .2, .05, .05, .08, 'dark', .006) for i in range(4)]
    # Docking arm: long wedge, fluted throat, umbilical socket, hatch.
    az0, az1 = -4.0, 6.0; o = [(AX, -4.0), (AX, 4.9), (AX + .8, az1), (X0 - .4, az1), (X0, 5.4), (X0, -4.0)]; P.append(hull('ar', [(x, y, z) for x, z in o for y in (.35, H + .25)] + [(x, 0, z) for x, z in ((AX + .4, -3.5), (AX + .4, 4.4), (AX + 1, 5.2), (X0 - .3, 4.8), (X0 - .3, -3.5))] + [], 'white', .05, 1)); t = H + .25; fa = FL((0, t, 0), P); xc = (AX + X0) / 2; w = X0 - AX
    fa.ring([(xc - 1.3, -5.6), (xc + 1.1, -5.6), (xc + 1.35, -5.2), (xc + 1.35, 3.4), (xc - 1.3, 3.4)], .12, 0, .1, 'white', .06); P[-1].data.update()
    ar = [o for o in P if o.name.startswith('ar')][-1]; cut(ar, prism('ct', [(5.5, t + .2), (5.42, t - .06), (2.7, t - 1.0), (2.35, t - 1.0), (2.35, t + .2)], 2.16, 'hull', 'x', (xc, 0, 0), bev=0)); sl = Vector((0, .94, 2.72)).normalized(); fs = Wall((xc, t - .53, 4.06), (1, 0, 0), tuple(-sl), P)
    for s in (-1, 1): [bx(P, .09, .32 - i * .03, 5.0, 'white', xc + s * (1.12 - i * .13), t + .14 - i * .015, .1, .02) for i in range(3)]; [P.append(bar('fl', (xc + s * (.1 + i * .2), t + .1, 2.4), (xc + s * (.1 + i * .2), t - .95, 2.52), .1, .14, 'white', .015)) for i in range(5)]; [fs.beam((s * (.1 + i * .2), 1.3), (s * (.07 + i * .09), .4), .05, .05, 'white', 0, .01) for i in range(4)]; g = SD((xc + s * 1.08, t - .3, 3.0), P, -s); g.slats(0, 0, .9, .4, 4, 'white', 0, .04)
    prof(P, [(2.3, t), (2.75, t), (2.4, t + .3), (-3.2, t + .3), (-3.2, t)], 1.75, 'white', xc, .03); fh = FL((xc, t + .3, 0), P); fh.poly([(-.55, -1.6), (.1, -1.6), (.1, -.7), (.55, -.4), (.55, 1.5), (.3, 1.8), (-.3, 1.8), (-.55, 1.5)], 0, .09, 'white', .02, .03); fh.poly(oct_(0, -.1, .8, 1.6, .22), .09, .12, 'white', .012, .02); fh.box(-.22, -1.1, .42, .6, .09, .11, 'hull', .008); [fh.box(-.22, -1.3 + i * .12, .3, .04, .11, .12, 'hull2', 0) for i in range(4)]; fw(fh, '337', .2, .9, .22, 'hull2', .12)
    k = len(P); P.append(cyl('um', .62, .1, 'dark', (xc, t + .06, 4.45), n=36, bev=.02)); P.append(lathe('um', [(.6, 0), (.6, .16), (.55, .2), (.46, .2), (.42, .1), (.42, .0)], 'gun', (xc, t + .03, 4.45), n=36)); P.append(cyl('um', .16, .2, 'gun', (xc, t + .1, 4.45), n=20, bev=.02)); [P.append(cyl('um', .09, .16, 'steel', (xc + math.cos(a) * .28, t + .1, 4.45 + math.sin(a) * .28), n=14, bev=.012)) for a in [i * math.tau / 6 for i in range(6)]]
    at(P, k, Matrix.Translation(fs.at(0, -.45, -.03)) @ fs.n.to_track_quat('Y', 'X').to_matrix().to_4x4() @ T(-xc, -t, -4.45))
    fr = Wall((AX + 2.0, 1.4, az1), (1, 0, 0), (0, 1, 0), P); fr.box(-.1, -.1, 1.9, 1.6, 0, .02, 'red', .01); sd = SD((X0, 0, 0), P, 1); sd.box(-4.2, 1.5, .3, .35, 0, .02, 'hull2', .01)
    # Four salvage clamps at the back, each with its shackle eye.
    for x in (AX + .6, X0 + .9, 2.2, X1 - 1.1):
        z0 = -3.9 if x < X0 else zb + .1; k = len(P); prof(P, [(.5, -.3), (-.4, -.9), (-1.5, .55), (-1.7, .95), (-1.45, 1.35), (-1.0, 1.35), (.3, .15)], .8, 'white', 0, .04); [P.append(cyl('ey', .24, .05, 'dark', (s * .41, .9, -1.32), axis='x', n=22)) for s in (-1, 1)]; [P.append(cyl('ey', .15, .1, 'steel', (s * .42, .9, -1.32), axis='x', n=18, bev=.015)) for s in (-1, 1)]; [bx(P, .03, .5, .4, 'hull2', s * .405, .0, -.5, .01, (-.7, 0, 0)) for s in (-1, 1)]; at(P, k, T(x, 1.9, z0))
    for s, y in ((1, .02),): u = Wall((0, 0, 0), (1, 0, 0), (0, 0, 1), P); [u.box(X0 + 1 + i * 1.78, -.8, 1.5, 3.4, -.02, .04, 'red' if i % 2 else 'hull2', .02, .04) for i in range(5)]
    return [finish([join(P, 'raw', False)], 'eev_type337', dist=1.2, rays=20)]

# ---- USCSS Nostromo ----------------------------------------------------------------------------------------------------------------
def rocta(w, h, c, y0=0, n=4, r=.18):
    """Octagon w x h standing on y0, its eight corners rounded; list of (u, v)."""
    p = [Vector(q) for q in _oct(0, y0, w, h, c)]; out = []
    for i in range(8):
        a, b, d = p[i - 1], p[i], p[(i + 1) % 8]; A, B = b + (a - b).normalized() * r, b + (d - b).normalized() * r; out += [tuple((A * (1 - t) ** 2) + b * (2 * t * (1 - t)) + B * t ** 2) for t in [k / n for k in range(n + 1)]]
    return out
def sweep(P, f, path, sec, slot):
    """Moulding of cross-section sec [(outward, out of the wall)] run round a closed path of the frame f."""
    m, n = len(path), len(sec); ctr = sum((Vector(p) for p in path), Vector((0, 0))) / m; V = []
    for i, p in enumerate(path):
        t = (Vector(path[(i + 1) % m]) - Vector(path[i - 1])).normalized(); q = Vector((t.y, -t.x)); q = q if q.dot(Vector(p) - ctr) > 0 else -q; V += [f.at(*(Vector(p) + q * a), b) for a, b in sec]
    o = mesh('sw', V, [(i * n + j, i * n + (j + 1) % n, (i + 1) % m * n + (j + 1) % n, (i + 1) % m * n + j) for i in range(m) for j in range(n)], slot, True); fix(o); P.append(sharp(o, 40))
def fix(o):
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
def cush(P, w, h, d, slot, x, y, z, bev, rot=(0, 0, 0)): P.append(box('cu', (w, h, d), slot, (x, y, z), rot, bev, 3))
def roll(P, x0, x1, y, z, r, slot='pad', cap=True):
    """Upholstered roll along X with its white end discs."""
    n = 5; L = x1 - x0; pr = [(0, 0), (r * .9, .0), (r, .025)] + [q for i in range(1, n) for q in ((r, L * i / n - .012), (r * .955, L * i / n), (r, L * i / n + .012))] + [(r, L - .025), (r * .9, L), (0, L)]; o = lathe('ro', pr, slot, n=18); o.matrix_world = Matrix.Translation((x0, y, z)) @ Matrix.Rotation(-math.pi / 2, 4, 'Z'); P.append(o)
    if cap: [P.append(cyl('rc', r * .92, .025, 'white', (x, y, z), axis='x', n=20, bev=.006)) for x in (x0 - .006, x1 + .006)]

def nostromo_corridor():
    """2.5 m of the upper gangway along X: thick rounded octagonal frames, padded rolls between them, lit egg-crate ceiling, grated floor."""
    P = []; W, H, c = 2.3, 2.35, .52
    for x, w in ((-1.25, .13), (0, .24), (1.25, .13)):
        f = Wall((x, 0, 0), (0, 0, -1), (0, 1, 0), P); a, b = (0, .13) if x < 0 else (-.13, 0) if x > 0 else (-.12, .12)
        sweep(P, f, rocta(W - .24, H - .12, c, .06), [(.3, a), (.03, a), (0, a + .03), (0, b - .03), (.03, b), (.3, b)] if x == 0 else [(.3, a), (0 if x < 0 else .03, a), (0, a + .03), (0, b - .03), (.03 if x < 0 else 0, b), (.3, b)], 'white')
    for x0, x1 in ((-1.1, -.14), (.14, 1.1)):
        for s in (-1, 1):
            for i, y in enumerate((.65, .89, 1.13, 1.37, 1.61)): roll(P, x0, x1, y, s * (W / 2 + .03), .124)
            for t in (.12, .56, 1.0): roll(P, x0, x1, 1.84 + t * .44, s * (W / 2 + .02 - t * .44), .124)
            k = Wall(((x0 + x1) / 2, .1, s * (W / 2 - c + .12)), (-s, 0, 0) if s > 0 else (1, 0, 0), (0, .42, s * .42), P); k = k if k.n.y > 0 else Wall(k.o, -k.r, k.u, P); k.box(0, .28, x1 - x0 + .02, .62, -.06, 0, 'hull', 0); k.box(0, .28, x1 - x0 - .06, .5, 0, .035, 'pad', .02, .03)
            g = Wall(((x0 + x1) / 2, 1.16, s * (W / 2 + .13)), (-s, 0, 0), (0, 1, 0), P); g = g if g.n.z * s < 0 else Wall(g.o, -g.r, g.u, P); g.box(0, 0, x1 - x0 + .1, 1.5, -.04, 0, 'hull2', 0)
        c0 = CE(((x0 + x1) / 2, H - .02, 0), P); c0.box(0, 0, x1 - x0 + .1, 1.0, -.08, -.03, 'lamp', 0); grate(c0, 0, 0, x1 - x0 + .04, .98, 9, 9, 'white', .02, .045, .012)
    f = FL((0, .055, 0), P); bx(P, 2.5, .03, 1.4, 'hull2', 0, -.0, 0, 0); grate(f, 0, 0, 2.5, 1.1, 28, 9, 'steel', 0, .03, .008); [bx(P, 2.5, .07, .08, 'white', 0, .025, s * .59, 0) for s in (-1, 1)]
    g = Wall((-1.115, 0, 0), (0, 0, -1), (0, 1, 0), P); [g.box(-.09 + i * .09, 2.08, .075, .075, -.0, .012, 'red' if i % 2 else 'white', .003) for i in range(3)]
    b = Wall((.62, 1.16, -(W / 2 - .1)), (1, 0, 0), (0, 1, 0), P); b.box(0, 0, .2, .52, -.1, .03, 'white', .025); b.box(0, .1, .13, .16, .03, .036, 'red', .003); fw(b, 'AIR', 0, .075, .04, 'white', .036); b.box(0, -.12, .12, .12, .03, .05, 'hull2', .01)
    return [finish([join(P, 'raw', False)], 'nostromo_corridor', dist=.6, rays=20)]

def nostromo_ladder():
    """White cast ladder of the junction, rounded openings, 2.5 m."""
    P = []; f = FR((0, 0, 0), P); o = prism('la', [(-.27, 0), (.27, 0), (.27, 2.5), (-.27, 2.5)], .075, 'white', 'z', bev=0)
    for i in range(7): y = .1 + i * .345; cut(o, prism('ct', [(a, b) for a, b in rocta(.42, .27, .07, y, 2, .03)], .3, 'white', 'z', bev=0))
    bevel(o, .012, 2); P.append(o); [bx(P, .1, .05, .1, 'hull', s * .24, .025, 0, .008) for s in (-1, 1)]; return [finish(P, 'nostromo_ladder', dist=.2, rays=16)]

def nested(f, pts, k, w, g, n, d, slot='pad', fill=True):
    """Set of k ridges following an outline inwards."""
    for i in range(k): f.ring(inset(pts, i * (w + g)) if i else pts, w, n, n + d, slot, w * .25)
    if fill: q = inset(pts, k * (w + g)); f.poly(q, n, n + d * 1.6, slot, .02, .05)
def nostromo_maze_panel():
    """Quilted wall of the hypersleep room: octagonal medallion with nested stepped ridges. 2.5 x 2.5 m."""
    P = []; f = FR((0, 0, 0), P); f.box(0, 1.25, 2.5, 2.5, -.12, 0, 'white', 0); f.box(0, .07, 2.5, .14, 0, .06, 'white', 0); out = _oct(0, .16, 2.3, 2.26, .58); nested(f, out, 3, .035, .022, 0, .035, fill=False); inner = inset(out, .185); f.ring(inner, .05, 0, .06, 'pad', .02)
    nested(f, trap(0, 1.56, .86, .5, .66), 5, .024, .018, 0, .045)
    for s in (-1, 1):
        m = [(.1, 1.0), (.3, .8), (.72, .8), (.93, 1.0), (.93, 1.36), (.72, 1.56), (.46, 1.54), (.4, 1.42), (.1, 1.42)]; m = [(s * a, b) for a, b in m][::s]; nested(f, m, 5, .022, .017, 0, .045)
        for q in ([(.03, .4), (.5, .4), (.7, .6), (.68, .76), (.28, .76), (.08, .95), (.03, .95)], [(.76, .64), (.93, .8), (.93, .93), (.75, .76)], [(.47, 1.6), (.74, 1.6), (.93, 1.42), (.93, 1.74), (.55, 2.1), (.32, 2.1)]): f.poly([(s * a, b) for a, b in q][::s], 0, .055, 'pad', .02, .03)
        [f.box(s * 1.2, y, .05, .3, 0, .03, 'white', .01) for y in (.5, 1.25, 2.0)]; f.pipe([(s * 1.235, .14, .02), (s * 1.235, 2.5, .02)], .018, 'white')
    f.box(0, 1.49, .15, .11, 0, .07, 'white', .01); f.box(0, 1.49, .11, .07, .07, .074, 'dark', 0); f.box(0, 1.49, .08, .02, .074, .077, 'window', 0); f.box(0, .3, 1.1, .12, 0, .04, 'pad', .02); return [finish([join(P, 'raw', False)], 'nostromo_maze_panel', dist=.25, rays=20)]

PL = 2.72                                                     # reach of a capsule from the centre of the star
def nostromo_cryo_hub():
    """Middle of the hypersleep star: octagonal white pylon, instrument face towards +Z. The seven capsules go at 45 k degrees, k = 1..7."""
    P = []; R = lambda r, y: [(r * math.cos(a), y, r * math.sin(a)) for a in [math.pi / 8 + i * math.pi / 4 for i in range(8)]]
    for a, b in ((R(.95, 0) + R(.95, .32), 'white'), (R(.88, .3) + R(.58, .86), 'white'), (R(.58, .84) + R(.5, 1.12), 'white'), (R(.56, 1.12) + R(.56, 1.2), 'white'), (R(.4, 1.2) + R(.3, 1.32), 'white'), (R(.2, 1.32) + R(.12, 1.42), 'hull')): P.append(hull('hb', a, b, .02, 1))
    for i in range(8):
        a = i * math.pi / 4; s, c = math.sin(a), math.cos(a); q = math.cos(math.pi / 8); f = Wall((s * .88 * q, .3, c * .88 * q), (c, 0, -s), (-s * .3 * q, .56, -c * .3 * q), P)
        if i == 0: keys(f, 0, .42, 8, 2, .034, .026, 'hull', 'red', .002); f.box(0, .31, .32, .1, 0, .006, 'hull2', .003); [f.box(-.12 + k * .035, .31, .022, .04, .006, .012, ('white', 'lamp', 'yellow')[k % 3], 0) for k in range(8)]; f.box(0, .2, .13, .06, 0, .02, 'white', .008); f.box(0, .205, .1, .03, .02, .023, 'window', 0); switches(f, 0, .12, 6, 1, .045, .0)
        g = Wall((s * .57 * q, .93, c * .57 * q), (c, 0, -s), (-s * .06, 1, -c * .06), P); g.box(0, .04, .16, .09, 0, .015, 'hull', .006); g.box(0, .04, .12, .055, .015, .018, 'dark', 0); g.box(0, .04, .09, .015, .018, .021, 'window', 0)
        if i == 0: h = Wall((s * .955 * q, 0, c * .955 * q), (c, 0, -s), (0, 1, 0), P); h.box(0, .16, .2, .2, 0, .006, 'red', .003); h.box(0, .16, .17, .17, .006, .009, 'white', 0); h.poly([(-.05, .21), (0, .15), (.05, .21)][::-1], .009, .012, 'dark', 0); h.box(0, .12, .1, .014, .009, .012, 'red', 0)
        [f.box(-.14 + k * .04, .575, .02, .03, -.01, .03, 'hull', .003) for k in range(8)]
    return [finish([join(P, 'raw', False)], 'nostromo_cryo_hub', dist=.4, rays=20)]
def nostromo_cryopod():
    """One capsule of the star; origin at the centre of the star, feet towards +Z. `lid`: clear shell on a white rim hinged at the hub."""
    P, L, G = [], [], []; z0, z1 = .72, PL; oval = lambda t, k=1.0: ((.33 * math.sin(t) * (1 + .06 * math.cos(t))) * k, 1.62 + (.84 + (k - 1) * .33) * -math.cos(t))
    P.append(hull('pb', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((.3, .3, z0), (.3, .62, z0), (.52, .3, 1.35), (.5, .66, 1.35), (.52, .3, z1 - .12), (.47, .6, z1 - .12), (.44, .3, z1), (.4, .54, z1))], 'white', .04, 2)); P.append(hull('pf', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((.2, 0, .8), (.36, 0, 1.5), (.36, 0, 2.3), (.24, .32, .8), (.44, .32, 1.4), (.44, .32, 2.5))], 'white', .02, 1))
    n = 36; body = P[0]; cut(body, loft('ct', [[(x, y, z) for x, z in [oval(i / n * math.tau, k) for i in range(n)]] for y, k in ((.42, .86), (.55, .98), (.9, 1.02))], 'pad', smooth=True)); P.append(loft('bd', [[(x, y, z) for x, z in [oval(i / n * math.tau, k) for i in range(n)]] for y, k in ((.405, .86), (.44, .84), (.45, .6))], 'pad')); bx(P, .34, .07, .22, 'pad', 0, .475, .98, .03)
    ring = lambda k, y: [Vector((x, y, z)) for x, z in [oval(i / n * math.tau, k) for i in range(n + 1)]]
    yr = lambda p: .645 + .0 * p.z; P.append(tube('rm', [Vector((p.x, .652, p.z)) for p in ring(1.03, 0)], .018, 'white', 8, 0)); f = SD((.505, .46, 1.9), P, 1); f.box(0, 0, 1.3, .012, -.01, .008, 'hull', 0); f = FR((0, .42, z1), P); f.box(0, 0, .3, .12, -.02, .012, 'hull', .006); fw(f, '723', 0, -.02, .05, 'dark', .012)
    [L.append(tube('lr', [Vector((p.x, .69 + e, p.z)) for p in ring(1.03 + e, 0)], .014, 'white', 8, 0)) for e in (0, .05)]; [L.append(bar('lh', (s * .12, .7, .84), (s * .12, .72, .7), .03, .03, 'steel', .005)) for s in (-1, 1)]
    prof_ = [(1.03, .69), (1.0, .8), (.86, .92), (.6, 1.0), (.3, 1.03), (.02, 1.035)]; G.append(loft('gs', [[(x, y, z) for x, z in [oval(i / n * math.tau, k) for i in range(n)]] for k, y in prof_], 'glass', cap=False)); H = (0, .7, .74); b = join(P, 'raw', False); return [finish([b], 'capsule', dist=.4, rays=20), finish(L, 'lid', H, dist=.1, rays=10), finish(G, 'lid_glass', H, dist=.05, rays=4, strength=0)]

def nostromo_airlock_wall():
    """5 m wall with the rounded airlock door in its octagonal recess, lamp slits, lockers and pressed pipework. `door` slides sideways."""
    P = []; f = FR((0, 0, 0), P); H = 2.6; dw = rocta(1.3, 1.62, .27, .42, 5, .18); o = prism('w', [(-2.5, 0), (2.5, 0), (2.5, H), (-2.5, H)], .3, 'white', 'z', (0, 0, -.15), bev=0); cut(o, prism('ct', dw, 1.5, 'white', 'z', bev=0)); P.append(o)
    octo = [(-1.2, .72), (-.62, .3), (.62, .3), (1.2, .72), (1.2, 1.72), (.62, 2.14), (-.62, 2.14), (-1.2, 1.72)]; f.ring(octo, .1, 0, .07, 'white', .04); sweep(P, f, dw, [(-.006, -.3), (-.006, .06), (.02, .085), (.07, .085), (.1, .05), (.1, 0)], 'white'); [f.poly([(s * a, b) for a, b in q][::s], 0, .025, 'white', .012, .02) for s in (-1, 1) for q in ([(.78, .72), (1.05, .84), (1.05, 1.6), (.78, 1.72)],)]
    for s in (-1, 1):
        f.box(s * 1.42, 1.28, .15, 1.12, 0, .02, 'white', .01); f.box(s * 1.42, 1.28, .09, 1.04, .02, .026, 'lamp', 0); [f.box(s * 1.42, .8 + i * .08, .1, .014, .026, .036, 'white', 0) for i in range(13)]
        # Locker flap and monitor.
        f.poly(_oct(s * 2.02, 1.28, .82, .74, .14), 0, .035, 'white', .015, .03); f.poly(_oct(s * 2.02, 1.36, .66, .56, .08), .035, .06, 'hull', .012, .015); f.box(s * 2.02, 1.8, .26, .13, .06, .1, 'hull', .012); f.box(s * 2.02, 1.4, .24, .08, .06, .1, 'hull', .012); f.poly([(s * 2.02 + a, 1.52 + b) for a, b in ((-.045, .03), (0, -.03), (.045, .03), (.02, .03), (.02, .07), (-.02, .07), (-.02, .03))], .06, .064, 'red', 0); r = rocta(.66, .5, .1, .7, 3, .05); f.ring([(s * 2.02 + a, b) for a, b in r], .06, 0, .05, 'white', .02); f.poly([(s * 2.02 + a, b) for a, b in inset(r, .07)], 0, .006, 'dark', 0)
        for y, r0 in ((.42, .055), (.27, .06)): P.append(tube('pi', [(s * 1.62, y - .07, .0), (s * 1.7, y, .08), (s * 2.36, y, .08), (s * 2.46, y - .07, 0)], r0, 'white', 12, 1))
        for q, y0 in (((.7, .08, 1.36, .6), 0), ((.62, 2.12, 1.36, 2.55), 1)):   # triangular pressed fields full of pipes
            x0, a, x1, b = q; tr = [(x0, a), (x1, a), (x1, b)] if y0 == 0 else [(x0, b), (x1, a), (x1, b)]; tr = [(s * u, v) for u, v in tr]; tr = tr if area2(tr) > 0 else tr[::-1]; f.ring(tr, .025, 0, .03, 'white', .01); rr = random.Random(int(q[1] * 100) + s); cx, cy = sum(u for u, v in tr) / 3, sum(v for u, v in tr) / 3
            for i in range(4): t = rr.uniform(.0, .55); m = [(cx + (u - cx) * (.25 + i * .15), cy + (v - cy) * (.25 + i * .15)) for u, v in tr]; P.append(tube('tp', [f.at(*m[0], .012), f.at(*m[1], .016), f.at(*m[2], .012)], .014, 'white', 7, 1))
            P.append(cyl('tv', .05, .03, 'white', f.at(cx, cy, .02), axis='z', n=16, bev=.008))
        [f.box(s * (1.62 + i * .33), 2.36, .3, .38, 0, .02, 'white', .01, .012) for i in range(3)]; [f.box(s * (1.62 + i * .33), 2.3, .09, .11, .02, .035, 'hull', .004) for i in range(3)]
    f.box(0, 2.38, .92, .3, 0, .05, 'hull', .015); [f.box(-.18 + i * .16, 2.38, .1, .1, .05, .056, q, .003) for i, q in enumerate(('white', 'dark', 'dark'))]; [f.box(x, 2.34 + i * .06, .07, .03, .05, .056, 'dark', 0) for x in (-.36, .36) for i in range(2)]; f.box(0, .1, .74, .1, 0, .06, 'hull', .015); fw(f, 'AIRLOCK', 0, .215, .035, 'red', 0); f.box(-1.42, 1.98, .14, .14, 0, .03, 'hull', .008); [f.box(-1.45 + i * .06, 1.98 + j * .05 - .02, .03, .03, .03, .04, 'red' if i == j else 'white', .004) for i in range(2) for j in range(2)]
    b = join(P, 'raw', False); D = []; g = FR((0, 0, -.2), D); g.poly(rocta(1.44, 1.76, .24, .35, 3, .1), -.06, 0, 'white', 0); [g.poly([(s * a, b_) for a, b_ in q][::s], 0, .025, 'white', .012, .025) for s in (-1, 1) for q in ([(.14, .6), (.46, .64), (.46, .84), (.14, .9)], [(.2, 1.0), (.46, .96), (.46, 1.42), (.2, 1.38)], [(.14, 1.52), (.46, 1.56), (.46, 1.78), (.14, 1.84)])]; [g.box(x, y, .09, .09, 0, .012, 'red', .003) for x, y in ((0, 1.22), (-.1, 1.62), (.1, 1.22), (-.1, .72))]; [g.box(x, y, .04, .05, .012, .015, 'white', 0) for x, y in ((0, 1.22), (-.1, 1.62), (.1, 1.22), (-.1, .72))]
    return [finish([b], 'wall', dist=.4, rays=20), finish(D, 'door', (0, .38, -.2), dist=.2, rays=16)]

def nostromo_muthur():
    """Interface room of MU/TH/UR: twelve-sided dome of lamp panels, door bay to the back, three monitors. Seen from inside; clear radius 1.9 m, the open bay faces +Z."""
    P = []; N = 12; R0 = 1.95; rnd = random.Random(6); lv = [(0, 1.95), (.42, 1.97), (.98, 1.97), (1.24, 1.95), (1.5, 1.9), (2.0, 1.62), (2.38, 1.16), (2.56, .62)]
    P.append(cyl('fl', 2.05, .06, 'hull', (0, -.03, 0), n=N)); pt = lambda i, r, y: Vector((math.sin(i / N * math.tau) * r, y, math.cos(i / N * math.tau) * r)); LV, LF = [], []
    for i in range(N):
        if i == 0: continue                                   # way in for the camera and the player
        a0, a1 = i - .5, i + .5; door = i == N // 2
        for l, ((y0, r0), (y1, r1)) in enumerate(zip(lv, lv[1:])):
            if door and y0 < 2.0: continue
            q = [pt(a0, r0, y0), pt(a1, r0, y0), pt(a1, r1, y1), pt(a0, r1, y1)]; c = sum(q, Vector()) / 4; rt = (q[0] - q[1]).normalized(); up = ((q[2] + q[3]) - (q[0] + q[1])).normalized(); f = Wall(c, rt, up, P); f = f if f.n.dot(c - Vector((0, 1.2, 0))) < 0 else Wall(c, -rt, up, P)
            h = ((q[2] + q[3]) / 2 - (q[0] + q[1]) / 2).length; wb, wt = (q[1] - q[0]).length, (q[2] - q[3]).length; f.poly([(-wb / 2 - .02, -h / 2 - .01), (wb / 2 + .02, -h / 2 - .01), (wt / 2 + .02, h / 2 + .01), (-wt / 2 - .02, h / 2 + .01)], -.06, 0, 'white', 0); mon = l == 2 - 1 and i in (3, 5, 7, 9)
            cells = 2 if l in (1, 2, 3, 4, 5) else 1
            for k in range(cells):
                w = min(wb, wt) if l < 5 else (wb + wt) / 2; w -= .06; u = (k - (cells - 1) / 2) * w / cells
                if mon and k == 0: f.box(u, 0, w / cells - .03, h - .06, 0, .05, 'white', .015, .02); f.box(u, 0, w / cells * .84, h * .74, .05, .056, 'hull2', .003); f.box(u, 0, w / cells * .72, h * .6, .056, .06, 'screen', .003); continue
                cw, ch = w / cells - .03, h - .05
                if cw < .12: continue
                f.box(u, 0, cw, ch, 0, .025, 'white', .008, .012); nx, ny = max(2, int(cw / .052)), max(1, int(ch / .062)); full = rnd.random() > .35
                for a in range(nx):
                    for b in range(ny):
                        if (not full and (a * 3 // nx) % 2 == 1) or rnd.random() < .12: continue
                        x, y = u + (a - (nx - 1) / 2) * (cw - .06) / nx, (b - (ny - 1) / 2) * (ch - .05) / ny; j = len(LV); LV += [f.at(x + e, y + g, .0275) for e, g in ((-.0062, -.0085), (.0062, -.0085), (.0062, .0085), (-.0062, .0085))]; LF.append((j, j + 1, j + 2, j + 3))
    P.append(mesh('lp', LV, LF, 'window')); top = CE((0, 2.56, 0), P); top.poly([(math.sin((i - .5) / N * math.tau) * .64, math.cos((i - .5) / N * math.tau) * .64) for i in range(N)][::-1], -.05, 0, 'white', 0); top.poly([(math.sin(i / 8 * math.tau) * .34, math.cos(i / 8 * math.tau) * .34) for i in range(8)][::-1], 0, .02, 'lamp', .008)
    # Door bay: padded octagonal tunnel with the dark hatch.
    f = Wall((0, 0, -1.86), (1, 0, 0), (0, 1, 0), P); [bx(P, .09, 2.02, .56, 'white', s * .55, 1.0, -2.03, .02) for s in (-1, 1)]; bx(P, 1.14, .1, .5, 'white', 0, 2.03, -2.05, .02); f = Wall((0, 0, -2.28), (1, 0, 0), (0, 1, 0), P); f.box(0, 1.0, 1.1, 2.05, -.06, 0, 'white', 0); sweep(P, f, rocta(.62, 1.42, .16, .32, 3, .05), [(0, 0), (0, .05), (.03, .08), (.12, .08), (.15, .04), (.15, 0)], 'pad'); f.poly(rocta(.62, 1.42, .16, .32, 2, .05), 0, .02, 'hull2', .004); [f.box(-.18 + i * .09, .6 + j * .12, .05, .07, .02, .03, 'dark', 0) for i in range(5) for j in range(9)]
    for s in (-1, 1): f.beam((s * .5, 1.5), (s * .22, 1.98), .16, .36, 'pad', .02, .03); f.box(s * .44, 1.0, .1, .9, 0, .34, 'pad', .03)
    # Lamp hood, console with keyboard, padded swivel chair.
    P.append(hull('ho', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((.42, 1.98, -1.72), (.3, 2.5, -.75), (.42, 2.08, -1.8), (.3, 2.56, -.75))], 'white', .01, 1)); prof(P, [(.95, 0), (.62, 0), (.62, .66), (.42, .74), (.44, .8), (.72, .86), (.8, 1.06), (.95, 1.06)], 1.3, 'white', 0, .02); g = Wall((0, .835, .58), (-1, 0, 0), (0, .06, .28), P); keys(g, 0, 0, 14, 4, .045, .04, 'white', 'hull', .002); g = Wall((0, .965, .755), (-1, 0, 0), (0, .2, .08), P); scr(g, -.34, 0, .3, .16, 0, .02); scr(g, .34, 0, .3, .16, 0, .02); keys(g, 0, 0, 5, 3, .04, .034, 'red', 'white', 0); h = FR((0, 0, .95), P); [h.poly(_oct(x, .12, .56, .8, .06), 0, .02, 'white', .01, .02) for x in (-.32, .32)]; [h.slats(x, .8, .4, .12, 4, 'hull', .02, .012) for x in (-.32, .32)]
    k = len(P); nseat(P); at(P, k, T(0, 0, -.12)); return [finish([join(P, 'raw', False)], 'nostromo_muthur', dist=.5, rays=14)]

def nseat(P):
    """Cream padded chair of the ship's stations: winged headrest, deep arms; faces +Z."""
    P.append(cyl('ns', .28, .05, 'white', (0, .025, 0), n=28, bev=.012)); P.append(cyl('ns', .06, .32, 'steel', (0, .2, 0), n=18)); bx(P, .52, .08, .5, 'white', 0, .37, 0, .03); cush(P, .46, .13, .48, 'pad', 0, .46, .02, .05)
    for i, (y, w) in enumerate(((.64, .46), (.84, .48), (1.03, .46))): cush(P, w, .19, .12, 'pad', 0, y, -.23 - i * .025, .06, (-.13, 0, 0))
    bx(P, .56, .7, .05, 'white', 0, .82, -.33, .02, (-.13, 0, 0)); cush(P, .32, .22, .11, 'pad', 0, 1.25, -.31, .06, (-.05, 0, 0)); bx(P, .4, .3, .05, 'white', 0, 1.24, -.38, .02, (-.05, 0, 0))
    for s in (-1, 1): cush(P, .07, .2, .13, 'pad', s * .18, 1.25, -.27, .03, (0, s * -.5, 0)); cush(P, .11, .09, .4, 'pad', s * .32, .66, -.03, .035); bx(P, .07, .26, .34, 'white', s * .33, .5, -.04, .02)
def nostromo_seat():
    """Station chair of the Nostromo."""
    P = []; nseat(P); return [finish(P, 'nostromo_seat', dist=.25, rays=20)]

def nostromo_bridge_console():
    """2.5 m of a bridge station: low desk crowded with keys and pin lights, bank of tubes, overhead instrument boom."""
    P = []; prof(P, [(-.4, 0), (.18, 0), (.22, .5), (.46, .64), (.46, .7), (.04, .8), (-.02, 1.16), (.06, 1.22), (.02, 1.3), (-.4, 1.3)], 2.5, 'hull2', 0, 0); f = Wall((0, .753, .25), (1, 0, 0), (0, .1, -.42), P); f = f if f.n.y > 0 else Wall(f.o, -f.r, f.u, P); rnd = random.Random(8); f.box(0, 0, 2.42, .4, 0, .008, 'dark', .003)
    for x in (-.95, -.32, .32, .95): keys(f, x - .1, -.04, 8, 5, .032, .026, 'white', 'yellow', .008); [f.box(x - .22 + i * .034, .12, .016, .016, .008, .02, ('red', 'yellow', 'lamp', 'window', 'red')[(i * 3 + int(x * 9)) % 5], 0) for i in range(14)]; switches(f, x + .15, .03, 4, 3, .036, .008); dial(f, x + .14, -.1, .035, .008); f.box(x + .22, -.1, .06, .06, .008, .014, 'screen', 0)
    g = Wall((0, .98, .01), (1, 0, 0), (0, .36, -.06), P); g.box(0, 0, 2.44, .34, -.01, .008, 'hull', .003); [scr(g, x, 0, .34, .26, .008, .06, 'hull2') for x in (-1.0, -.6, .2, .62)]; [f2.box(0, 0, .3, .28, 0, .01, 'dark', .004) for f2 in (Wall(g.at(-.2, 0, .008), g.r, g.u, P), Wall(g.at(1.02, 0, .008), g.r, g.u, P))]; [keys(g, x, 0, 6, 6, .042, .038, 'white', 'red', .018) for x in (-.2, 1.02)]; b = FR((0, .25, .2), P); [b.poly(_oct(x, -.18, .56, .36, .05), -.01, .02, 'hull', .008, .015) for x in (-.95, -.32, .32, .95)]; [b.slats(x, 0, .4, .16, 5, 'dark', .02, .012) for x in (-.95, .32)]
    # Overhead boom: boxes on a rail with cables.
    bx(P, 2.5, .08, .1, 'steel', 0, 2.3, -.1, 0); [P.append(bar('up', (x, 1.28, -.3), (x, 2.3, -.12), .06, .07, 'hull2', .01)) for x in (-1.15, 1.15)]
    for x, w, t in ((-.75, .5, .3), (-.12, .44, .25), (.5, .52, .35)): k = len(P); bx(P, w, .26, .34, 'hull2', 0, 0, 0, .02); h = FR((0, 0, .17), P); scr(h, -w * .2, 0, w * .42, .18, 0, .025); keys(h, w * .24, 0, 3, 5, .035, .03, 'white', 'red', 0); u = CE((0, -.13, 0), P); [u.box(-w * .3 + i * .06, .05, .025, .025, 0, .008, ('red', 'lamp', 'yellow')[i % 3], 0) for i in range(6)]; at(P, k, T(x, 2.08, .1, pitch=t)); wire(P, 'rubber', .018, (x, 2.16, -.05), (x + .1, 2.0, -.24), (x + .05, 1.6, -.33), (x + .1, 1.28, -.3)); wire(P, 'rubber', .012, (x + .1, 2.16, -.05), (x + .22, 1.9, -.26), (x + .16, 1.5, -.34), (x + .2, 1.28, -.3))
    return [finish([join(P, 'raw', False)], 'nostromo_bridge_console', dist=.35, rays=20)]

def nostromo_bridge_port():
    """Round forward window of the bridge blister: stepped rings, four-way strut frame round a lozenge pane, instrument cluster hanging in the top. 3.2 m across."""
    P, G = [], []; f = FR((0, 0, 0), P); C = (0, 1.7); R = 1.3; cir = lambda r, n=64: [(C[0] + r * math.sin(i / n * math.tau), C[1] + r * math.cos(i / n * math.tau)) for i in range(n)]
    sweep(P, f, cir(R), [(0, -.35), (0, -.02), (.05, .03), (.12, .03), (.12, .0), (.17, .0), (.17, .09), (.24, .13), (.33, .13), (.36, .09), (.36, -.35)], 'hull2'); [f.box(C[0] + math.sin(a) * (R + .28), C[1] + math.cos(a) * (R + .28), .03, .03, .13, .14, 'steel', 0) for a in [i / 24 * math.tau for i in range(24)]]; [P.append(bar('ls', f.at(C[0] + math.sin(a) * (R - .012), C[1] + math.cos(a) * (R - .012), -.3), f.at(C[0] + math.sin(a) * (R - .012), C[1] + math.cos(a) * (R - .012), -.06), .02, .012, 'red' if i % 2 else 'window', 0)) for i, a in enumerate([-1.0 - i * .07 for i in range(12)])]
    lo = [(-.62, 1.5), (-.5, 1.26), (.5, 1.26), (.62, 1.5), (.5, 1.74), (-.5, 1.74)]; lo = lo if area2(lo) > 0 else lo[::-1]; f.ring(lo, .07, -.33, -.2, 'hull2', .02)
    for a, b in (((-.5, 1.74), (-.62, 2.84)), ((.5, 1.74), (.62, 2.84)), ((-.5, 1.26), (-.8, .66)), ((.5, 1.26), (.8, .66)), ((-.62, 1.5), (-1.29, 1.72)), ((.62, 1.5), (1.29, 1.72))): f.beam(a, b, .09, .12, 'hull2', -.33, .015); d = Vector(b) - Vector(a); [f.box(a[0] + d.x * t, a[1] + d.y * t, .05, .02, -.21, -.2, 'steel', 0) for t in (.25, .5, .75)]
    for x, y, w, h in ((-.18, 2.62, .5, .3), (.3, 2.55, .42, .26), (0, 2.8, .9, .2)): bx(P, w, h, .4, 'hull2', x, y, -.05, .025); g = FR((x, y, .15), P); g.slats(-w * .22, 0, w * .4, h * .6, 4, 'dark', 0, .012); g.box(w * .2, 0, w * .3, h * .5, 0, .008, 'dark', .003)
    [wire(P, 'rubber', .02, (x, 2.7, .1), (x + .12, 2.4, .16), (x + .3, 2.55, .12), (x + .36, 2.85, .06)) for x in (-.6, -.1, .3)]; G.append(cyl('pg', R + .03, .015, 'glass', (0, 1.7, -.34), axis='z', n=48)); return [finish([join(P, 'raw', False)], 'port', dist=.4, rays=20), finish(G, 'port_glass', dist=.05, rays=4, strength=0)]

def nostromo_mess_table():
    """Round white mess table with moulded stools and the big round ceiling lamp above it (`lamp` separate)."""
    P, L = [], []; P.append(lathe('tb', [(0, .7), (.86, .7), (.93, .715), (.95, .74), (.93, .765), (0, .765)], 'white', n=56)); P.append(lathe('tb', [(0, 0), (.42, 0), (.42, .04), (.2, .1), (.15, .3), (.17, .58), (.34, .7), (0, .7)], 'white', n=36)); P.append(cyl('tc', .3, .012, 'hull', (0, .77, 0), n=36))
    for i in range(6): a = i * math.tau / 6 + .26; x, z = math.sin(a) * 1.25, math.cos(a) * 1.25; P.append(lathe('st', [(0, 0), (.17, 0), (.17, .03), (.06, .08), (.055, .34), (.15, .4), (.2, .42), (0, .42)], 'white', (x, 0, z), n=24)); P.append(lathe('sc', [(0, .42), (.19, .42), (.21, .45), (.19, .485), (0, .49)], 'pad', (x, 0, z), n=26))
    R = random.Random(3)
    for i, (x, z, h, q) in enumerate(((-.12, .1, .3, 'web'), (.14, -.05, .24, 'yellow'), (.02, -.2, .2, 'orange'))): bx(P, .12, h * .6, .12, q, x, .775 + h * .3, z, .004); P.append(box('jr', (.135, h, .135), 'glass', (x, .775 + h / 2, z), bev=.006, seg=1)); bx(P, .14, .02, .14, 'white', x, .78 + h, z, .006)
    for i in range(6): a = i * math.tau / 6 + .26; x, z = math.sin(a) * .64, math.cos(a) * .64; P.append(lathe('bo', [(0, .775), (.05, .775), (.09, .82), (.085, .82), (.045, .782), (0, .782)], 'white', (x, 0, z), n=22)); P.append(cyl('mu', .038, .09, 'white', (x + math.cos(a) * .17, .815, z - math.sin(a) * .17), n=18, bev=.006)); bx(P, .012, .004, .15, 'steel', x - math.cos(a) * .13, .772, z + math.sin(a) * .13, 0, (0, a, 0))
    L.append(lathe('lm', [(0, 2.3), (.3, 2.3), (.62, 2.24), (.8, 2.16), (.82, 2.1), (.78, 2.09), (.74, 2.1), (0, 2.12)], 'white', n=56)); L.append(cyl('ll', .73, .015, 'lamp', (0, 2.105, 0), n=48)); L.append(lathe('lc', [(0, 2.02), (.17, 2.02), (.19, 2.04), (.19, 2.11), (0, 2.11)], 'white', n=36)); L.append(cyl('lc', .15, .012, 'lamp', (0, 2.018, 0), n=30)); L.append(cyl('ls', .06, .25, 'hull', (0, 2.42, 0), n=18)); return [finish([join(P, 'raw', False)], 'table', dist=.3, rays=20), finish(L, 'lamp', (0, 2.54, 0), dist=.3, rays=16)]

def nostromo_wall_ribbed():
    """2.5 m of junction wall with vertical tooth racks and round studs, as behind the ladder."""
    P = []; f = FR((0, 0, 0), P); f.box(0, 1.25, 2.5, 2.5, -.12, 0, 'white', 0)
    for i in range(5):
        u = -1.0 + i * .5; f.box(u - .11, 1.25, .2, 2.3, 0, .06, 'white', .015, .015); f.box(u + .1, 1.25, .15, 2.3, 0, .012, 'dark', 0); [f.box(u + s * .075 + .1, 1.25, .02, 2.3, 0, .05, 'white', .004) for s in (-1, 1)]; [f.box(u + .1, .16 + j * .055, .12, .022, .012, .035, 'hull', 0) for j in range(40)]; P.append(cyl('sd', .06, .04, 'white', f.at(u - .11, 1.12, .07), axis='z', n=22, bev=.01))
        if i % 2 == 0: P.append(cyl('kn', .04, .06, ('red', 'yellow', 'red')[i // 2], f.at(u + .1, 1.62 - i * .16, .05), axis='z', n=16, bev=.01)); P.append(cyl('kn', .06, .02, 'steel', f.at(u + .1, 1.62 - i * .16, .03), axis='z', n=20)); P.append(cyl('kn', .055, .05, 'hull2', f.at(u + .1, 1.8, .05), axis='z', n=18, bev=.01))
    f.box(0, .05, 2.5, .1, 0, .08, 'hull', 0); f.box(0, 2.45, 2.5, .1, 0, .08, 'white', 0); return [finish([join(P, 'raw', False)], 'nostromo_wall_ribbed', dist=.3, rays=20)]

V = lambda e, t=(0, 1.2, 0), f=44, w=800, h=640: {'q': (e, t, f, (w, h))}
QUARTERS = {
    'sulaco_cryopod': (sulaco_cryopod, {'q': ((2.3, 2.5, 3.5), (.1, .85, .1), 40, (900, 640)), 's': ((4.6, 1.5, .2), (0, .8, 0), 40, (900, 540))}),
    'sulaco_wake_console': (sulaco_wake_console, V((1.4, 1.9, 2.8), (0, .75, 0))), 'sulaco_cryo_wall': (sulaco_cryo_wall, V((2.2, 1.7, 5.4), (0, 1.7, 0), 52)),
    'sulaco_cryo_ceiling': (sulaco_cryo_ceiling, V((1.6, 1.3, 3.6), (0, 2.5, -.5), 54)), 'sulaco_deck_grate': (sulaco_deck_grate, V((.7, 1.2, 1.4), (0, 0, 0), 40, 640, 480)),
    'sulaco_food_wall': (sulaco_food_wall, V((1.4, 1.6, 5.2), (0, 1.5, 0), 50)), 'sulaco_mess_panels': (sulaco_mess_panels, V((3.2, 1.6, 4.4), (0, 1.5, 0), 56)), 'sulaco_mess_counter': (sulaco_mess_counter, V((-1.6, 1.9, 3.4), (.1, .7, .2), 40)),
    'sulaco_locker_bank': (sulaco_locker_bank, V((1.4, 1.6, 4.2), (0, 1.1, 0))), 'sulaco_shower': (sulaco_shower, V((1.4, 1.8, 4.2), (0, 1.2, 0))), 'sulaco_briefing_bench': (sulaco_briefing_bench, V((1.6, 1.6, 3.2), (0, .45, 0), 42, 800, 480)),
    'sulaco_bridge_seat': (sulaco_bridge_seat, V((1.1, 1.5, 2.2), (0, .7, 0), 40, 560, 700)), 'sulaco_bridge_console': (sulaco_bridge_console, V((1.2, 1.7, 3.6), (0, 1.2, 0))), 'sulaco_corridor': (sulaco_corridor, V((3.4, 1.5, .25), (0, 1.25, 0), 60)),
    'sulaco_corridor_door': (sulaco_corridor_door, V((1.5, 1.6, 4.4), (0, 1.3, 0))), 'sulaco_armory_cage': (sulaco_armory_cage, V((1.5, 1.6, 4.2), (0, 1.2, 0))), 'sulaco_armory_bench': (sulaco_armory_bench, V((1.3, 1.9, 3.0), (0, .95, 0), 42)),
    'eev_type337': (eev_type337, {'ref': ((-9, 15, 15), (-1, 1, .8), 38, (1000, 640)), 'sch': ((9, 14, 16), (-.5, 1, .4), 38, (1000, 700))}),
}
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
NOSTROMO = {
    'nostromo_corridor': (nostromo_corridor, V((1.9, 1.35, .15), (0, 1.15, 0), 78)), 'nostromo_ladder': (nostromo_ladder, V((1.2, 1.5, 3.6), (0, 1.25, 0), 44, 360, 640)), 'nostromo_maze_panel': (nostromo_maze_panel, V((.9, 1.4, 4.0), (0, 1.25, 0), 40, 700, 700)),
    'nostromo_cryo_hub': (nostromo_cryo_hub, V((.6, 1.5, 3.2), (0, .65, 0), 36, 700, 640)), 'nostromo_cryopod': (nostromo_cryopod, V((2.4, 2.0, 3.8), (0, .5, 1.7), 38, 800, 600)), 'nostromo_airlock_wall': (nostromo_airlock_wall, V((0, 1.3, 5.0), (0, 1.3, 0), 52, 1100, 580)),
    'nostromo_muthur': (nostromo_muthur, V((-.55, 1.5, 1.7), (.25, 1.5, -1), 92, 1000, 430)), 'nostromo_seat': (nostromo_seat, V((1.0, 1.3, 2.0), (0, .7, 0), 42, 560, 700)), 'nostromo_bridge_console': (nostromo_bridge_console, V((1.2, 1.8, 3.4), (0, 1.15, 0), 46)),
    'nostromo_bridge_port': (nostromo_bridge_port, V((.6, 1.6, 4.8), (0, 1.7, 0), 44, 760, 700)), 'nostromo_mess_table': (nostromo_mess_table, V((1.6, 1.6, 3.8), (0, 1.1, 0), 46)), 'nostromo_wall_ribbed': (nostromo_wall_ribbed, V((1.2, 1.5, 3.8), (0, 1.25, 0), 44)),
}
if __name__ == '__main__': run({**NOSTROMO, **HANGAR, **QUARTERS})

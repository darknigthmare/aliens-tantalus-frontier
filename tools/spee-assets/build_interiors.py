"""Rooms of Hadley's Hope and of the Sulaco: doors, corridor bay, furniture. Footprints follow PROP_SIZE of src/spee/game/site.mjs.
Shapes from film stills and from Ron Cobb's airlock, med lab and operating room drawings; each function says what is seen and what is supplied."""
import sys
sys.dont_write_bytecode = True
from colony_parts import *
from build_colony import beam3

def bx(P, w, h, d, slot, x, y, z, bev=.012, rot=(0, 0, 0)): P.append(box('b', (w, h, d), slot, (x, y, z), rot, bev=bev, seg=1)); return P[-1]
def rod(P, slot, r, *p, n=8): P.append(tube('t', list(p), r, slot, n, 0))
FR = lambda o, P: Wall(o, (1, 0, 0), (0, 1, 0), P)

def colony_door():
    """N lock of the airlock drawing: octagon across the joint, six pressed trapezoids; clear width 2.4 m, 2.5 m high."""
    P = []; w, h, c = 2.4, 2.5, .38
    out = [(-1.52, 0), (1.52, 0), (1.52, 2.45), (1.22, 2.9), (-1.22, 2.9), (-1.52, 2.45)]; inn = [(-1.2, .02), (1.2, .02), (1.2, h - c), (1.2 - c, h), (-1.2 + c, h), (-1.2, h - c)]; m = 6
    for s in (1, -1):
        z0, z1 = s * .1, s * .29; V = [(x, y, z) for z in (z0, z1) for q in (out, inn) for x, y in q]; q = lambda a, b: [(a * m + i, a * m + (i + 1) % m, b * m + (i + 1) % m, b * m + i) for i in range(m)]; o = mesh('fr', V, q(0, 1) + q(2, 3) + q(0, 2) + q(1, 3), 'hull'); P.append(bevel(o, .015, 1))
        f = Wall((0, 0, s * .29), (s, 0, 0), (0, 1, 0), P); f.ring(inset(inn, -.1), .07, 0, .03, 'dark')
        for t in (-1, 1):                                     # keypad, comm link, handrail, sloped vent foot
            f.box(t * 1.37, 1.3, .16, .34, 0, .06, 'hull2', .01); [f.box(t * 1.37 + (i - 1) * .04, 1.22 + j * .045, .028, .03, .06, .07, 'white' if (i + j) % 4 else 'red', 0) for i in range(3) for j in range(3)]; f.box(t * 1.37, 1.41, .11, .06, .06, .066, 'screen' if t > 0 else 'dark', 0); f.box(t * 1.37, 1.72, .14, .2, 0, .05, 'dark', .01); f.slats(t * 1.37, .42, .2, .5, 7, 'hull2', .0, .05)
            f.pipe([(t * 1.36, 2.2, .06), (t * 1.12, 2.68, .06), (t * .25, 2.68, .06)], .022, 'yellow', 8)
        f.box(0, 2.72, .5, .12, 0, .05, 'hull2', .01); f.box(0, 2.72, .4, .06, .05, .056, 'lamp', 0);
    bx(P, 2.42, .03, .5, 'steel', 0, .015, 0, 0); [bx(P, 2.38, .006, .02, 'dark', 0, .032, z, 0) for z in (-.2, -.13, -.06, .06, .13, .2)]
    R = []
    for s, n in ((1, 'leaf_l'), (-1, 'leaf_r')):
        Q = []; f0 = Wall((0, 0, 0), (1, 0, 0), (0, 1, 0), Q); f0.poly([(0, .04), (s * 1.24, .04), (s * 1.24, h - c), (s * (1.24 - c), h + .02), (0, h + .02)][::s], -.06, .06, 'hull', .008)
        for k in (1, -1):
            g = Wall((0, 0, k * .06), (k, 0, 0), (0, 1, 0), Q); t = s * k
            g.poly([(0, .95), (t * .2, .95), (t * .36, 1.11), (t * .36, 1.45), (t * .2, 1.61), (0, 1.61)][::t], 0, .035, 'hull2', .008, .02); g.poly([(t * .02, 1.1), (t * .14, 1.1), (t * .24, 1.2), (t * .24, 1.36), (t * .14, 1.46), (t * .02, 1.46)][::t], .035, .04, 'yellow', 0)
            for p in ([(.06, 1.7), (.26, 1.7), (.46, 1.5), (1.1, 1.5), (1.1, 1.98), (.8, 2.36), (.06, 2.36)], [(.06, .16), (1.1, .16), (1.1, 1.06), (.46, 1.06), (.26, .86), (.06, .86)]):
                p = [(t * a, b) for a, b in p][::t]; m_ = len(p); V = [g.at(*a, 0) for a in p]; g.poly(p, 0, .03, 'clad', .006, .035)
            g.poly([(t * .52, 1.14), (t * 1.1, 1.14), (t * 1.1, 1.42), (t * .52, 1.42)][::t], 0, .03, 'hull2', .006, .03); g.box(t * .72, 1.93, .3, .2, .03, .05, 'dark', .01); g.box(t * .72, 1.93, .24, .14, .05, .054, 'glass', 0); g.box(t * .2, .5, .06, .3, .03, .06, 'steel', .01)
        bx(Q, .03, 2.44, .13, 'rubber', s * .015, 1.27, 0, 0); R.append(finish(Q, n, (s * .6, 0, 0), dist=.25))
    return [finish(P, 'frame', others=R, floor=0, dist=.4)] + R

def colony_corridor():
    """One 4 m bay along Z. Walls lean out up to a light rail at hip height, then in to the ceiling; A-frames, pipes below the rail, grating floor."""
    P = []; L = 4.0; a, b, c, y1, y2 = 1.15, 1.9, 1.05, 1.02, 2.75
    for s in (-1, 1):
        lo = Wall((s * a, .02, 0), (0, 0, s), (s * (b - a), y1 - .02, 0), P); Ll = math.hypot(b - a, y1 - .02); up = Wall((s * b, y1, 0), (0, 0, s), (-s * (b - c), y2 - y1, 0), P); Lu = math.hypot(b - c, y2 - y1)
        lo.box(0, Ll / 2, L, Ll, -.22, -.16, 'hull2', 0); up.box(0, Lu / 2, L, Lu, -.16, -.1, 'clad', 0)
        for z in (-1, 1):                                     # two bays of pressed panels between the frames
            up.poly(oct_(z, .22, 1.62, 1.5, .16), -.1, -.045, 'hull', .01, .03)
            for i in range(5): up.box(z - .58 + i * .29, .97, .13, 1.12, -.045, -.015, 'orange', .008, .02)
            up.box(z, 1.62 + .12, 1.5, .1, -.1, -.02, 'hull2', .01); up.box(z + .55, 1.85, .28, .16, -.1, .0, 'hull2', .01)
        for z in (-2 + .12, 0, 2 - .12):                      # ribs: lower strut, upper strut and the knee
            lo.box(z, Ll / 2, .2, Ll + .05, -.16, .05, 'hull', .015); up.box(z, Lu / 2, .2, Lu, -.1, .1, 'hull', .015); P.append(beam3((s * (b - .06), y1 + .06, z), (s * (a + .02), .5, z), .1, .1, 'hull', .01)); bx(P, .2, .34, .24, 'hull2', s * (b - .1), y1, z)
            P.append(beam3((s * 1.42, 1.98, z), (s * .72, 2.68, z), .14, .1, 'hull', .012))
        for z in (-1, 1): bx(P, .16, .12, 1.72, 'hull2', s * (b - .16), y1 + .02, z); bx(P, .05, .07, 1.5, 'lamp', s * (b - .255), y1 + .02, z, 0); [bx(P, .2, .015, .035, 'dark', s * (b - .17), y1 + .09, z - .75 + i * .1, 0) for i in range(16)]
        for r, x, y, q in ((.09, 1.5, .28, 'steel'), (.055, 1.44, .5, 'steel'), (.045, 1.58, .62, 'orange'), (.07, 1.62, .78, 'steel')): P.append(cyl('p', r, L, q, (s * x, y, 0), axis='z', n=12)); [P.append(cyl('p', r + .014, .06, 'dark', (s * x, y, z), axis='z', n=12)) for z in (-1.1, 1.1)]
    # Floor: plank grating as on the set photograph: steel strips with slots, edge channels, a dark void under it.
    bx(P, 2.5, .03, L, 'dark', 0, -.1, 0, 0)
    for x in (-.56, .56):
        for z in (-1.5, -.5, .5, 1.5):
            f = Wall((x, .0, z), (1, 0, 0), (0, 0, -1), P); f.ring([(-.55, -.49), (.55, -.49), (.55, .49), (-.55, .49)], .035, -.05, 0, 'steel')
            for i in range(11): f.box(0, -.42 + i * .084, 1.04, .045, -.035, -.003, 'steel', 0)
            for i in (-.26, 0, .26): f.box(i, 0, .03, .93, -.045, -.001, 'hull2', 0)
    for s in (-1, 1): bx(P, .1, .1, L, 'hull', s * 1.15, -.02, 0, .01)
    # Ceiling: cross beams, open cable tray, corrugated duct, light slots.
    bx(P, 2.3, .05, L, 'dark', 0, 2.95, 0, 0)
    for z in (-1.88, 0, 1.88): bx(P, 2.24, .2, .22, 'hull', 0, 2.8, z)
    for x, r, q in ((-.8, .07, 'steel'), (-.62, .05, 'orange'), (-.5, .05, 'orange'), (-.36, .06, 'steel'), (.75, .09, 'steel'), (.92, .05, 'dark')): P.append(cyl('c', r, L, q, (x, 2.83, 0), axis='z', n=10))
    for z in (-1, 1): f = Wall((.2, 2.8, z), (1, 0, 0), (0, 0, 1), P); f.corr(-.4, -.8, .35, .8, 'clad', .15, .03); bx(P, .3, .05, 1.2, 'hull2', -1.0 + .02, 2.74, z, .01, (0, 0, .8)); [bx(P, 2.0, .03, .04, 'steel', 0, 2.72, z - .6 + i * .4, 0) for i in range(4)]
    return [finish(P, 'colony_corridor', dist=.6)]

def ops_table():
    """Light table of the operations room: lit border round a flat screen, set in a black sloping apron on a console base."""
    P = []; w, d, h = 2.4, 1.6, .98
    P.append(hull('a', [(s * x, y, q * z) for s in (-1, 1) for q in (-1, 1) for x, y, z in ((1.2, h - .1, .8), (1.2, h - .22, .8), (1.08, h, .68), (.98, h - .34, .6))], 'hull2', .012, 2)); P.append(hull('b', [(s * x, y, q * z) for s in (-1, 1) for q in (-1, 1) for x, y, z in ((.78, .1, .46), (.94, h - .3, .56))], 'hull', .02, 1)); bx(P, 1.44, .12, .8, 'dark', 0, .06, 0)
    f = Wall((0, h, 0), (1, 0, 0), (0, 0, -1), P); r = [(-1.06, -.66), (1.06, -.66), (1.06, .66), (-1.06, .66)]; f.ring(r, .03, -.01, .012, 'hull'); f.ring(inset(r, .03), .075, -.01, .004, 'lamp'); f.ring(inset(r, .105), .02, -.01, .008, 'dark'); q = inset(r, .125); f.poly(q, -.012, .002, 'screen', 0)
    for s in (-1, 1):
        g = Wall((0, h - .16, s * .8), (s, 0, 0), (0, 1, 0), P); [g.box(x, -.0, .3, .075, 0, .012, 'dark', .004) for x in (-.8, -.4, .4, .8)]; [g.box(-.08 + i * .032, 0, .02, .03, 0, .01, 'white' if i % 3 else 'red', 0) for i in range(6)]
        g = Wall((0, .36, s * .5), (s, 0, 0), (0, 1, s * .22), P); [g.box(x, .0, .5, .38, 0, .02, 'clad', .008, .015) for x in (-.55, 0, .55)]; [g.slats(x, .04, .38, .2, 5, 'dark', .02, .015) for x in (-.55, .55)]
        g = Wall((s * .86, .4, 0), (0, 0, -s), (s * .2, 1, 0), P); g.box(0, 0, .8, .4, -.005, .02, 'clad', .008, .015); g.slats(0, 0, .6, .26, 6, 'dark', .02, .015); rod(P, 'steel', .016, (s * 1.0, h - .2, .8), (s * 1.0, h - .2, .85), (s * .2, h - .2, .85), (s * .2, h - .2, .8))
    P.append(cyl('k', .05, .02, 'dark', (.98, h - .035, .735), (math.radians(40), 0, 0), n=16))
    objects = [finish(P, 'ops_table', floor=0, dist=.35)]
    # Normalized UVs belong only to the horizontal screen; every physical vertex stays unchanged.
    for o in objects:
        me = o.data
        faces = [f for f in me.polygons if me.materials[f.material_index].name.split('.')[0] == 'screen']
        vertices = [me.vertices[me.loops[i].vertex_index].co for f in faces for i in f.loop_indices]
        if not vertices: continue
        x0, x1 = min(v.x for v in vertices), max(v.x for v in vertices)
        z0, z1 = min(v.z for v in vertices), max(v.z for v in vertices)
        uv = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
        for face in faces:
            for i in face.loop_indices:
                v = me.vertices[me.loops[i].vertex_index].co
                uv.data[i].uv = ((x1 - v.x) / (x1 - x0), (v.z - z0) / (z1 - z0))
    return objects

def keys(f, u, v, nx, ny, w, h, slot='white', alt='dark', n=0):
    for i in range(nx):
        for j in range(ny): f.box(u + (i - (nx - 1) / 2) * w * 1.35, v + (j - (ny - 1) / 2) * h * 1.4, w, h, n, n + .008, alt if (i * 3 + j * 5) % 7 == 0 else slot, 0)

def ops_console():
    """Twin tube console: raked keyboard of white keys under a hooded box with two screens (console seen beside the capsules and in operations)."""
    P = []; w = 1.0; sec = [(-.38, .08), (.26, .08), (.32, .72), (.39, .78), (.39, .84), (.04, .95), (-.05, 1.44), (-.12, 1.5), (-.38, 1.5)]
    P.append(prism('c', sec, w - .06, 'hull2', 'x', bev=.012, seg=1)); [P.append(prism('s', [(z * 1.02, y + (.012 if y > 1 else 0)) for z, y in sec], .035, 'hull', 'x', (s * (w / 2 - .018), 0, 0), bev=.01, seg=1)) for s in (-1, 1)]; bx(P, .92, .08, .6, 'dark', 0, .04, -.03, 0)
    f = Wall((0, .95, .04), (1, 0, 0), (0, .49, -.09), P); f.poly(oct_(0, .04, .9, .44, .04), -.01, .02, 'dark', .006)
    for s in (-1, 1): r = oct_(s * .215, .08, .39, .33, .03); f.ring(r, .028, .02, .06, 'hull', .012); f.poly(inset(r, .035), .02, .026, 'screen', 0)
    keys(f, 0, .45, 14, 1, .035, .018, 'yellow', 'red'); g = Wall((0, .84, .39), (1, 0, 0), (0, .11, -.35), P); keys(g, -.24, .17, 6, 4, .034, .03); keys(g, .1, .17, 5, 5, .03, .024); keys(g, .34, .18, 3, 4, .032, .03, 'yellow'); g.box(0, .32, .9, .02, 0, .012, 'steel', 0); g.box(.42, .06, .06, .06, 0, .03, 'red', .01)
    h = Wall((0, .1, .27), (1, 0, 0), (0, .62, .06), P); h.box(-.22, .32, .4, .52, 0, .015, 'hull', .008, .012); h.box(.22, .32, .4, .52, 0, .015, 'hull', .008, .012); h.slats(-.22, .22, .3, .24, 7, 'dark', .015, .012); h.box(.22, .48, .28, .1, .015, .022, 'dark', 0); h.box(.36, .3, .03, .1, .015, .04, 'steel', .005)
    k = Wall((0, 1.505, -.25), (1, 0, 0), (0, 0, -1), P); k.slats(0, 0, .8, .18, 7, 'dark', 0, .012); r = Wall((0, .1, -.38), (-1, 0, 0), (0, 1, 0), P); r.box(0, .66, .84, 1.16, 0, .012, 'hull', .006); r.slats(0, .9, .6, .4, 9, 'dark', .012, .012); rod(P, 'rubber', .02, (.3, .3, -.38), (.3, .3, -.4), (.3, .05, -.4)); return [finish(P, 'ops_console', floor=0, dist=.3)]

def medlab_tank():
    """Aliens film stasis canister: Propstore London 2024 lot 14, 33 x 33 x 86.5 cm.
    The .92 m cabinet is a project floor adapter, separate from the removable canister.
    Glass 1.067..1.581, inner radius .137; safe specimen cylinder 1.082..1.566, origin (0, 1.324, 0).
    """
    # Primary source: propstore.com/product/aliens-1986/lot-14-facehugger-stasis-tube/
    # Three side rods, straight foot, open head, hose socket and two toggles follow the auction photographs.
    P = []; B = []; H = []; R = []; G = []; y = .92
    bx(P, 1.06, .8, .9, 'hull', 0, .48, 0, .02); bx(P, 1.0, .08, .84, 'dark', 0, .04, 0, 0); bx(P, 1.1, .05, 1.0, 'white', 0, y - .025, .02, .012)
    f = FR((0, .1, .45), P)
    for x in (-.255, .255): f.box(x, .4, .46, .66, 0, .02, 'white', .008, .015)
    for s in (-1, 1): f.box(s * .06, .5, .02, .16, .02, .045, 'steel', .005)
    f.box(.3, .62, .2, .1, .02, .026, 'dark', 0)
    # The canister has a continuous cylindrical foot, not an open stand under its glass.
    B.append(lathe('foot', [(.22, y), (.242, y), (.248, y + .018), (.248, 1.055), (.251, 1.06), (.251, 1.17), (.264, 1.176), (.264, 1.224), (.235, 1.224), (.235, 1.19)], 'steel', n=64))
    B.append(lathe('foot_seam', [(.248, 1.049), (.251, 1.05), (.251, 1.055), (.248, 1.058)], 'dark', n=64))
    B.append(cyl('floor', .235, .016, 'steel', (0, 1.194, 0), n=64))
    L = [cyl('uplight', .207, .008, 'lamp', (0, 1.208, 0), n=64)]
    # One open shell avoids doubled transparent walls and opaque disk caps across the specimen.
    n = 64; t0, t1, r = 1.21, 2.22, .244
    V = [(r * math.cos(i * math.tau / n), t, r * math.sin(i * math.tau / n)) for t in (t0, t1) for i in range(n)]
    G.append(mesh('glass_wall', V, [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], 'glass', True))
    H.append(lathe('head_collar', [(.235, 2.20), (.266, 2.20), (.266, 2.264), (.252, 2.27), (.235, 2.27)], 'steel', n=64))
    H.append(lathe('head_rim', [(.235, 2.596), (.252, 2.596), (.252, 2.62), (.235, 2.62)], 'steel', n=64))
    # Four curved posts leave genuine through-openings around the trapezoid control plate.
    for j in range(4):
        V = []; levels = [(2.268, .39), (2.284, .49), (2.58, .49), (2.598, .39)]
        for yy, gap in levels:
            for rr in (.235, .252):
                for i in range(7):
                    a = j * math.pi / 2 + gap + (math.pi / 2 - gap * 2) * i / 6
                    V.append((rr * math.sin(a), yy, rr * math.cos(a)))
        F = []
        for k in range(3):
            for i in range(6):
                q = k * 14 + i; F += [(q, q + 1, q + 15, q + 14), (q + 7, q + 21, q + 22, q + 8)]
            for i in (0, 6): q = k * 14 + i; F.append((q, q + 14, q + 21, q + 7))
        for k in (0, 3):
            for i in range(6): q = k * 14 + i; F.append((q, q + 7, q + 8, q + 1))
        H.append(mesh('head_post', V, F, 'steel', True))
    f = FR((0, 0, .215), H)
    plate = [(-.1, 2.286), (.1, 2.286), (.062, 2.588), (-.062, 2.588)]
    f.poly(plate, -.006, .018, 'steel', .003); f.ring(inset(plate, .009), .004, .018, .021, 'dark'); f.poly(inset(plate, .017), .018, .022, 'hull2', .001)
    for rad, dep, z, slot in ((.049, .008, .244, 'steel'), (.038, .012, .253, 'dark'), (.031, .016, .264, 'steel'), (.022, .004, .276, 'dark'), (.014, .004, .279, 'steel')):
        H.append(cyl('valve', rad, dep, slot, (0, 2.51, z), axis='z', n=24))
    for s in (-1, 1):
        H.append(cyl('toggle', .012, .022, 'steel', (s * .032, 2.339, .252), axis='z', n=12))
        rod(H, 'steel', .005, (s * .032, 2.34, .264), (s * .045, 2.365, .277), n=8)
    bx(H, .057, .008, .027, 'steel', 0, 2.623, 0, .002)
    # Two lateral rods and a rear rod clamp the head to the foot; front glass stays legible.
    for x, z in ((-.26, 0), (.26, 0), (0, -.26)):
        R.append(cyl('tie_rod', .009, 1.16, 'steel', (x, 1.735, z), n=12))
        for yy in (1.183, 2.27):
            bx(R, .04, .016, .04, 'steel', x, yy, z, .002)
            R.append(cyl('tie_nut', .017, .024, 'steel', (x, yy + (.02 if yy > 2 else -.02), z), n=6))
    parts = [finish(P, 'cabinet_adapter', floor=0, dist=.35), finish(B, 'canister_base', dist=.1), finish(H, 'canister_head', dist=.08), finish(R, 'tie_rods', dist=.03), finish(L, 'internal_light', dist=.01, strength=0), finish(G, 'glass', dist=.01, strength=0)]
    # Calibrate the three measured zones independently; the floor cabinet is never part of the film prop.
    for o in parts[1:]:
        for v in o.data.vertices:
            x, yy, z = v.co; yy = .92 + (yy - .92) * .147 / .29 if yy <= 1.21 else 1.067 + (yy - 1.21) * .514 / 1.01 if yy <= 2.22 else 1.581 + (yy - 2.22) * .204 / .407
            v.co = (x * .143 / .244, yy, z * .143 / .244)
    parts[-1]['cavity'] = {'origin': [0, 1.324, 0], 'radius': .137, 'minY': 1.067, 'maxY': 1.581, 'safeRadius': .128, 'safeMinY': 1.082, 'safeMaxY': 1.566}
    parts[0]['adaptation'] = 'Project floor cabinet, 0.92 m tabletop; separate from measured film canister'
    parts[1]['reference'] = 'Propstore London 2024 lot 14: canister 0.33 x 0.33 x 0.865 m'
    return parts

def medlab_table():
    """Operating table of the drawing: deep pedestal, sliding deck in three pads, control block at the foot; the examination lamp is its own part."""
    P = []; bx(P, 1.5, .1, .62, 'dark', 0, .05, 0, .01); P.append(hull('p', [(s * x, y, q * z) for s in (-1, 1) for q in (-1, 1) for x, y, z in ((.7, .1, .28), (.62, .42, .24), (.8, .56, .33), (.8, .66, .33))], 'hull', .015, 1)); bx(P, 1.95, .08, .74, 'white', .02, .72, 0, .02); bx(P, 2.05, .045, .8, 'steel', 0, .782, 0, .012)
    for x, w, r in ((-.72, .5, -.0), (-.02, .82, 0), (.68, .5, 0)): bx(P, w, .1, .66, 'pad', x, .85, 0, .03)
    bx(P, .34, .07, .4, 'white', -.78, .93, 0, .03)
    for s in (-1, 1): rod(P, 'steel', .013, (-.7, .8, s * .42), (-.7, .8, s * .46), (.7, .8, s * .46), (.7, .8, s * .42)); f = Wall((0, .26, s * .27), (s, 0, 0), (0, 1, 0), P); [f.box(x, .0, .36, .24, -.02, .02, 'hull2', .008, .012) for x in (-.42, 0, .42)]
    P.append(hull('cb', [(x, y, s * z) for s in (-1, 1) for x, y, z in ((.62, .12, .36), (1.02, .12, .36), (.62, .5, .36), (1.02, .5, .36), (.62, .66, .36), (.9, .66, .36))], 'white', .015, 1)); g = Wall((.96, .58, 0), (0, 0, -1), (-.12, .16, 0), P); g.box(0, 0, .56, .14, -.01, .008, 'dark', 0); keys(g, -.02, 0, 9, 2, .03, .03, n=.008); g.box(.23, 0, .08, .08, .008, .012, 'screen', 0)
    P.append(cyl('ps', .035, .5, 'steel', (-.92, .55, -.4), n=12)); body = finish(P, 'table', floor=0, dist=.35); Q = []
    rod(Q, 'steel', .022, (-.92, .8, -.4), (-.92, 1.72, -.4), (-.7, 1.95, -.3), (-.25, 1.92, -.05), n=10); Q.append(lathe('l', [(.03, .1), (.08, .09), (.22, .0), (.24, -.04), (.22, -.05), (.05, -.03)], 'white', (-.2, 1.86, -.02), n=28)); Q.append(cyl('g', .2, .012, 'lamp', (-.2, 1.815, -.02), n=28)); Q.append(cyl('j', .035, .08, 'dark', (-.92, 1.72, -.4), n=12)); return [body, finish(Q, 'exam_lamp', (-.92, .8, -.4), dist=.2)]

def bunk():
    """Colony bunk. The film shows the hospital cot with bent tube ends and tin shelf; the double bunk is built from those same tubes and sheets."""
    P = []; w, h, d = 1.98, 1.88, .96
    for s in (-1, 1):
        x = s * (w / 2 - .03); rod(P, 'white', .024, (x, .02, -d / 2 + .04), (x, h - .1, -d / 2 + .04), (x, h - .02, -d / 2 + .12), (x, h - .02, d / 2 - .12), (x, h - .1, d / 2 - .04), (x, .02, d / 2 - .04), n=10); [rod(P, 'white', .014, (x, y, -d / 2 + .04), (x, y, d / 2 - .04)) for y in (.3, .62, .78, 1.24, 1.56, 1.7)]; [P.append(cyl('ft', .032, .04, 'rubber', (x, .02, z * (d / 2 - .04)), n=10)) for z in (-1, 1)]
    for y in (.4, 1.34):
        bx(P, w - .08, .06, d - .06, 'hull', 0, y - .02, 0, .012); bx(P, w - .14, .14, d - .1, 'pad', 0, y + .08, 0, .04); bx(P, 1.2, .05, d - .08, 'cloth', .3, y + .145, 0, .02); bx(P, .1, .062, d - .07, 'white', -.27, y + .146, 0, .02); bx(P, .4, .1, .6, 'white', -.7, y + .19, 0, .04)
        f = FR((0, y - .02, d / 2 - .03), P); f.box(0, 0, 1.7, .035, 0, .012, 'hull2', 0); [f.box(x, .0, .05, .06, 0, .03, 'steel', 0) for x in (-.8, 0, .8)]
    for x in (.42, .78): rod(P, 'steel', .014, (x, .1, d / 2 + .0), (x, 1.62, d / 2 + .0))
    for i in range(5): rod(P, 'steel', .012, (.42, .3 + i * .28, d / 2), (.78, .3 + i * .28, d / 2))
    rod(P, 'white', .014, (-.75, 1.36, d / 2 - .04), (-.75, 1.66, d / 2 - .04), (.25, 1.66, d / 2 - .04), (.25, 1.36, d / 2 - .04)); bx(P, w - .1, .5, .02, 'clad', 0, .82, -d / 2 + .03, .005); bx(P, .34, .1, .12, 'hull2', -.7, 1.08, -d / 2 + .1); bx(P, .28, .05, .02, 'lamp', -.7, 1.06, -d / 2 + .165, 0); bx(P, .7, .22, .36, 'hull2', -.4, .16, .2, .015); f = FR((-.4, .16, .38), P); f.box(0, 0, .56, .14, 0, .01, 'dark', 0); [f.box(x, .05, .05, .05, .0, .02, 'steel', 0) for x in (-.25, .25)]; return [finish(P, 'bunk', floor=0, dist=.35)]

def locker():
    """Med lab wall cabinets: two high, off-white steel, black outline printed near the edge, round latch top right, triangular sign."""
    P = []; bx(P, .98, .08, .54, 'dark', 0, .04, 0, 0)
    for s in (-1, 1):
        for y in (.085, 1.035):
            x = s * .25; bx(P, .494, .94, .56, 'white', x, y + .47, -.01, .01); f = FR((x, y, .27), P); f.box(0, .47, .47, .915, 0, .022, 'white', .008); r = [(-.2, .05), (.2, .05), (.2, .89), (-.2, .89)]; f.ring(r, .006, .021, .024, 'dark'); f.ring([(.12, .77), (.2, .77), (.2, .89), (.12, .89)], .006, .021, .024, 'dark'); f.box(.16, .83, .04, .05, .02, .036, 'steel', .008)
            if (s > 0) == (y < 1): f.ring([(-.17, .66), (-.06, .66), (-.115, .86)], .014, .021, .024, 'dark'); f.box(-.115, .71, .035, .035, .021, .024, 'dark', 0)
            else: f.box(-.1, .8, .12, .05, .021, .024, 'dark', 0)
            f.slats(0, .12, .3, .06, 3, 'hull2', .02, .008); [P.append(cyl('h', .012, .07, 'steel', (x - .235, y + v, .285), n=8)) for v in (.14, .8)]
    for s in (-1, 1): g = Wall((s * .497, 1.0, 0), (0, 0, -s), (0, 1, 0), P); [g.box(0, v, .46, .84, -.005, .003, 'white', .003, .01) for v in (-.48, .48)]
    return [finish(P, 'locker', floor=0, dist=.25)]

def cryotube():
    """Hypersleep capsule. Head at -X, foot and instrument sill at +X. The lid (clear barrel in a black lined bright frame) hinges at the foot; closed here."""
    P = []; w = .46
    side = [(1.1, .0), (1.1, .3), (.86, .47), (.7, .5), (.42, .53), (.1, .6), (-.66, .86), (-.98, .86), (-1.1, .7), (-1.1, .5), (-.6, .28), (-.3, 0)]
    # Trough built of two cheeks, a floor and closed ends, so that the bed is really hollow.
    for s in (-1, 1): P.append(prism('ck', side, .06, 'steel', 'x', bev=.01, seg=1)); P[-1].matrix_world = Matrix.Translation((0, 0, s * w)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    core = [(1.08, .0), (1.08, .28), (.86, .45), (.72, .47), (.62, .3), (.1, .34), (-.62, .58), (-1.0, .76), (-1.08, .68), (-1.08, .5), (-.6, .26), (-.3, .0)]; P.append(prism('co', core, 2 * w, 'hull', 'x', bev=0)); P[-1].matrix_world = Matrix.Rotation(math.pi / 2, 4, 'Y')
    pad = [(.6, .32), (.1, .36), (-.62, .6), (-.96, .76), (-.9, .84), (-.6, .69), (.1, .45), (.58, .41)]; o = prism('pd', pad, .8, 'pad', 'x', bev=.035, seg=2); o.matrix_world = Matrix.Rotation(math.pi / 2, 4, 'Y'); P.append(o); P.append(box('pl', (.3, .1, .62), 'pad', (-.79, .8, 0), (0, 0, -.42), bev=.045, seg=2))
    for x, y in ((.35, .43), (.05, .48), (-.2, .57), (-.45, .66)): bx(P, .012, .02, .78, 'white', x, y - .012, 0, 0)
    for s in (-1, 1):                                         # stepped black lines and louvre on the flank
        f = Wall((0, 0, s * (w + .03)), (s, 0, 0), (0, 1, 0), P); L = lambda *p: [f.beam((s * a[0], a[1]), (s * b[0], b[1]), .016, .003, 'dark', 0, 0) for a, b in zip(p, p[1:])]; L((.8, .42), (.4, .45), (.08, .52), (-.68, .78), (-.96, .78)); L((.66, .3), (.3, .3), (.12, .4), (-.36, .56)); L((.66, .24), (.26, .24), (.1, .33), (-.3, .46)); f.poly([(s * a, b) for a, b in ((.22, .08), (.82, .08), (.82, .22), (.22, .22))][::s], 0, .012, 'hull', .004); f.slats(s * .52, .15, .5, .1, 4, 'dark', .012, .01); f.box(s * -.02, .16, .2, .14, 0, .01, 'hull2', .004)
    g = Wall((1.1, .3, 0), (0, 0, -1), (-.24, .17, 0), P); g.box(0, .15, .82, .25, 0, .025, 'hull2', .006); g.ring([(-.4, .04), (.4, .04), (.4, .26), (-.4, .26)], .012, .024, .034, 'steel'); keys(g, -.2, .15, 6, 4, .03, .026, 'white', 'lamp', .025); keys(g, .1, .15, 4, 3, .034, .03, 'yellow', 'red', .025); g.box(.3, .15, .12, .12, .025, .03, 'screen', 0)
    bx(P, .02, .14, .7, 'hull2', 1.105, .14, 0, .005); f = Wall((1.112, .14, 0), (0, 0, -1), (0, 1, 0), P); f.slats(0, 0, .6, .1, 4, 'dark', 0, .01)
    for s in (-1, 1): bx(P, .1, .1, .04, 'steel', .66, .53, s * .5, .012); P.append(cyl('hg', .03, .06, 'dark', (.66, .555, s * .505), axis='z', n=14)); rod(P, 'steel', .014, (.3, .36, s * .5), (-.12, .54, s * .5)); rod(P, 'steel', .022, (.3, .36, s * .5), (.1, .446, s * .5))
    bx(P, .1, .4, .5, 'hull2', -1.06, .3, 0, .02); rod(P, 'steel', .035, (-1.05, .2, .15), (-1.05, .05, .15), (-.7, .05, .15), n=10); rod(P, 'rubber', .025, (-1.05, .3, -.15), (-1.0, .04, -.2), (-.6, .04, -.2)); bx(P, .2, .1, .7, 'hull', -.9, .16, 0, .01); [bx(P, .1, .5, .06, 'hull', -.92, .25, s * .3, .01) for s in (-1, 1)]
    # Lid: barrel vault whose axis follows the bed; foot cap in bright sheet, window with a wide bright frame.
    Q = []; G = []; a = (.62, .52); b = (-.98, .88); ax = Vector((b[0] - a[0], b[1] - a[1], 0)); Ln = ax.length; ax.normalize(); up = Vector((0, 0, 1)).cross(ax); up = up if up.y > 0 else -up; o = Vector((a[0], a[1], 0))
    pt = lambda t, ang, r: o + ax * (t * Ln) + Vector((0, 0, 1)) * (r * math.cos(ang) * 1.0) + up * (r * .74 * math.sin(ang)); n = 18
    def vault(t0, t1, r0, r1, a0, a1, slot, T, k=n):
        A = [a0 + (a1 - a0) * i / k for i in range(k + 1)]; V = [pt(t, q, r) for t in (t0, t1) for r in (r0, r1) for q in A]; m = k + 1; F = []
        for i in range(k): F += [(m + i, m + i + 1, 3 * m + i + 1, 3 * m + i), (i, 2 * m + i, 2 * m + i + 1, i + 1), (i, i + 1, m + i + 1, m + i), (2 * m + i, 3 * m + i, 3 * m + i + 1, 2 * m + i + 1)]
        F += [(0, m, 3 * m, 2 * m), (k, 2 * m + k, 3 * m + k, m + k)]; q = mesh('v', V, F, slot, True); sharp(q); T.append(q)
    A0, A1, pi = math.radians(28), math.radians(152), math.pi; R0, R1 = .435, .47
    vault(0, .17, R0, R1, 0, pi, 'steel', Q); vault(.9, 1, R0, R1, 0, pi, 'steel', Q); vault(.17, .9, R0, R1, 0, A0, 'steel', Q, 6); vault(.17, .9, R0, R1, A1, pi, 'steel', Q, 6); vault(.17, .9, R0 + .008, R1 - .012, A0, A1, 'glass', G)
    for t0, t1 in ((.0, .012), (.155, .172), (.898, .915), (.985, 1.0)): vault(t0, t1, R1 - .002, R1 + .005, 0, pi, 'dark', Q)
    for q0, q1 in ((A0 - .03, A0 + .01), (A1 - .01, A1 + .03), (0, .05), (pi - .05, pi)): vault(0 if q0 in (0, pi - .05) else .17, 1 if q0 in (0, pi - .05) else .9, R1 - .002, R1 + .005, q0, q1, 'dark', Q, 2)
    for t in (0, 1):                                          # end walls of the barrel
        V = [pt(t + e, q, R0 + .01) for e in (0, .012 * (1 if t == 0 else -1)) for q in [pi * i / n for i in range(n + 1)]]; m = n + 1; Q.append(mesh('en', V, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, (i + 1) % m, (i + 1) % m + m, i + m) for i in range(m)], 'steel' if t == 0 else 'hull'))
    for s in (-1, 1): Q.append(beam3((.66, .555, s * .475), tuple(pt(.1, .0 if s > 0 else pi, .47)), .05, .02, 'steel', .005))
    pv = (.66, .555, 0); lid = join(Q, 'l', False); gl = join(G, 'g', False); body = finish(P, 'body', others=(), floor=0, dist=.35); return [body, finish([lid], 'lid', pv, dist=.15), finish([gl], 'lid_glass', pv, dist=.05, rays=8, strength=0)]

def mess_table():
    """Sulaco mess: long white table with a sunk black service channel of gratings down the middle, benches on both sides (benches hardly show on the stills)."""
    P = []; w, d, h = 2.4, .92, .76
    for s in (-1, 1): bx(P, w, .05, .33, 'white', 0, h - .025, s * .295, .014); bx(P, .05, .05, .27, 'white', s * (w / 2 - .025), h - .025, 0, 0)
    bx(P, w - .1, .02, .28, 'dark', 0, h - .055, 0, 0); f = Wall((0, h - .044, 0), (1, 0, 0), (0, 0, -1), P)
    for u in (-.86, .1, .86): f.ring([(u - .24, -.12), (u + .24, -.12), (u + .24, .12), (u - .24, .12)], .014, 0, .036, 'steel'); [f.box(u - .21 + i * .035, 0, .012, .215, .005, .03, 'steel', 0) for i in range(13)]
    f.box(-.38, 0, .36, .22, 0, .05, 'hull2', .01); [P.append(cyl('hl', .042, .012, 'dark', (-.5 + i * .12, h + .008, 0), n=14)) for i in range(3)]; bx(P, .24, .1, .16, 'pad', .48, h + .02, 0, .012)
    bx(P, w - .06, .05, d - .06, 'steel', 0, h - .085, 0, .01)
    for s in (-1, 1): P.append(prism('lg', [(-.34, 0), (.34, 0), (.34, .06), (.14, .16), (.14, .56), (.3, .67), (-.3, .67), (-.14, .56), (-.14, .16), (-.34, .06)], .1, 'steel', 'x', (s * .8, 0, 0), bev=.012, seg=1)); bx(P, .14, .025, .72, 'dark', s * .8, .0125, 0, 0)
    bx(P, 1.5, .1, .06, 'steel', 0, .3, 0); out = [finish(P, 'table', floor=0, dist=.35)]
    for s, n in ((1, 'bench_l'), (-1, 'bench_r')):
        Q = []; z = s * .72; bx(Q, w - .1, .05, .3, 'white', 0, .44, z, .018); bx(Q, w - .2, .04, .2, 'steel', 0, .4, z, .005)
        for x in (-.8, .8): Q.append(prism('bl', [(-.14, 0), (.14, 0), (.14, .04), (.06, .1), (.06, .32), (.12, .39), (-.12, .39), (-.06, .32), (-.06, .1), (-.14, .04)], .07, 'steel', 'x', (x, 0, z), bev=.008, seg=1))
        out.append(finish(Q, n, (0, 0, z), floor=0, dist=.3))
    return out

RACK = [(-.82 + i * .205, 1.02, .02) for i in range(9)]
def weapon_rack():
    """Sulaco armoury: rifles stand muzzle up in a row on a bright sheet wall, held by a slotted white rail; louvred lockers under them. Empty: the game hangs its own rifles at RACK."""
    P = []; w, h = 1.96, 2.1; bx(P, w, h, .05, 'steel', 0, h / 2, -.235, .01); bx(P, w, .7, .42, 'hull', 0, .39, -.0, .012); bx(P, w - .06, .06, .38, 'dark', 0, .03, 0, 0); bx(P, w + .02, .04, .5, 'steel', 0, .76, .01, .01)
    f = FR((0, .06, .21), P)
    for i in range(3): u = -.64 + i * .64; f.box(u, .33, .58, .58, 0, .018, 'white', .008, .012); f.slats(u, .4, .46, .32, 9, 'hull2', .018, .014); f.box(u + .2, .12, .08, .05, .018, .036, 'steel', .005)
    g = FR((0, 0, -.21), P)                                   # slotted rail and barrel rail
    for y, slot, dd in ((1.36, 'white', .13), (1.78, 'steel', .1)):
        g.box(0, y, w - .06, .11, 0, .03, slot, .006)
        for i in range(10): g.box(-.92 + i * .205, y, .055, .09, .03, dd, slot, .008)
        for i in range(38): g.box(-.93 + i * .05, y, .02, .07, .029, .033, 'dark', 0)
    for i in range(9): x = RACK[i][0]; bx(P, .1, .035, .2, 'rubber', x, .797, .02, .008); [bx(P, .016, .1, .18, 'steel', x + s * .058, .83, .02, 0) for s in (-1, 1)]
    for s in (-1, 1): bx(P, .05, h, .3, 'hull', s * (w / 2 - .01), h / 2, -.12, .012); P.append(beam3((s * (w / 2 - .01), .77, .21), (s * (w / 2 - .01), 1.95, .02), .05, .05, 'hull', .008))
    bx(P, w + .02, .12, .36, 'hull2', 0, h + .02, -.09, .015); bx(P, w - .3, .02, .1, 'lamp', 0, h - .045, .0, 0); g.box(0, 1.98, .7, .1, 0, .012, 'yellow', 0); [g.poly([(-.33 + i * .1, 1.94), (-.28 + i * .1, 1.94), (-.22 + i * .1, 2.02), (-.27 + i * .1, 2.02)], .012, .015, 'dark', 0) for i in range(6)]
    return [finish(P, 'weapon_rack', floor=0, dist=.35)]

def crate_uscm():
    """Military transit case. No clear film frame found: moulded ribs, corner caps, latches and stencil are supplied."""
    P = []; w, h, d = 1.24, 1.2, 1.24; bx(P, w - .06, h * .66, d - .06, 'armor', 0, .1 + h * .33, 0, .03); bx(P, w - .04, h * .24, d - .04, 'armor', 0, .1 + h * .66 + h * .12 + .012, 0, .04); bx(P, w - .09, .03, d - .09, 'rubber', 0, .1 + h * .66 + .004, 0, 0); [bx(P, .16, .1, d - .02, 'dark', x, .05, 0, .01) for x in (-.42, 0, .42)]
    for k, (r, n) in enumerate((((1, 0, 0), (0, 0, 1)), ((0, 0, -1), (1, 0, 0)), ((-1, 0, 0), (0, 0, -1)), ((0, 0, 1), (-1, 0, 0)))):
        f = Wall(Vector(n) * (w / 2 - .03) + Vector((0, .1, 0)), r, (0, 1, 0), P); [f.box(u, .4, .09, .7, 0, .03, 'armor', .012) for u in (-.4, .4)]; [f.box(u, .94, .09, .2, 0, .035, 'armor', .012) for u in (-.4, .4)]; f.box(0, .4, .6, .5, 0, .012, 'hull2', .006, .01)
        for u in (-.4, .4): f.box(u, .8, .07, .15, .025, .05, 'steel', .006); f.box(u, .8, .04, .05, .05, .06, 'dark', 0)
        if k % 2: f.ring([(-.17, .3), (.17, .3), (.17, .46), (-.17, .46)], .02, .01, .03, 'dark'); f.pipe([(-.12, .42, .015), (-.12, .42, .05), (.12, .42, .05), (.12, .42, .015)], .012, 'steel', 8)
        else: P.extend(text('0426', f.at(-.24, .46, .0125), r, (0, 1, 0), .12, 'white')); f.box(0, .3, .46, .05, .012, .0145, 'yellow', 0); f.box(-.13, .2, .2, .06, .012, .0145, 'white', 0)
    for s in (-1, 1):
        for q in (-1, 1): bx(P, .13, .13, .13, 'hull2', s * (w / 2 - .055), 1.1 - .03, q * (d / 2 - .055), .02); bx(P, .13, .15, .13, 'hull2', s * (w / 2 - .055), .17, q * (d / 2 - .055), .02)
    t = Wall((0, .1 + h * .9 + .01, 0), (1, 0, 0), (0, 0, -1), P); t.box(0, 0, .84, .84, 0, .02, 'armor', .01, .02); t.box(0, 0, .5, .2, .02, .026, 'hull2', 0); [t.box(u, 0, .07, 1.0, .0, .03, 'armor', .012) for u in (-.4, .4)]; return [finish(P, 'crate_uscm', floor=0, dist=.3)]

def barrel():
    """200 litre drum as those stacked in the colony street, bung side up."""
    P = [lathe('d', [(.29, .0), (.3, .02), (.3, .05), (.287, .06), (.287, .31), (.297, .325), (.3, .345), (.297, .365), (.287, .38), (.287, .6), (.297, .615), (.3, .635), (.297, .655), (.287, .67), (.287, .86), (.3, .87), (.3, .9), (.29, .905), (.285, .9), (.283, .875), (.03, .875)], 'yellow', n=48)]; P[0].matrix_world = Matrix.Scale(1.2, 4)
    P[0].data.transform(P[0].matrix_world); P[0].matrix_world = Matrix.Identity(4); y = .875 * 1.2
    for x, z, r in ((.21, .06, .045), (-.2, -.1, .028)): P.append(lathe('b', [(r, 0), (r, .012), (r * .8, .022), (r * .3, .022)], 'steel', (x, y, z), n=18)); P.append(box('b', (r * 1.4, .01, .012), 'dark', (x, y + .026, z), bev=0))
    P.append(lathe('rg', [(.345, 1.03), (.366, 1.035), (.37, 1.055), (.362, 1.08), (.348, 1.082)], 'dark', n=48)); P.append(box('cl', (.1, .035, .03), 'steel', (0, 1.056, .378), bev=.006, seg=1))
    for a in (0, 2.4):                                        # hazard label, wrapped on the drum
        for (y0, y1, slot, e, k) in ((.46, .68, 'white', .24, .0015), (.475, .53, 'dark', .22, .003), (.56, .66, 'red', .09, .003)):
            m = 7; V = [(r * math.sin(a - e + 2 * e * i / (m - 1)), yy, r * math.cos(a - e + 2 * e * i / (m - 1))) for r in (.34, .3446 + k) for yy in (y0, y1) for i in range(m)]; F = [(2 * m + i, 2 * m + i + 1, 3 * m + i + 1, 3 * m + i) for i in range(m - 1)] + [(i, m + i, m + i + 1, i + 1) for i in range(m - 1)] + [(i, i + 1, 2 * m + i + 1, 2 * m + i) for i in range(m - 1)] + [(m + i, 3 * m + i, 3 * m + i + 1, m + i + 1) for i in range(m - 1)] + [(0, 2 * m, 3 * m, m), (m - 1, 2 * m - 1, 4 * m - 1, 3 * m - 1)]; P.append(mesh('lb', V, F, slot, True))
    return [finish(P, 'barrel', floor=0, dist=.25)]

V = lambda e, t, f=36: (e, t, f * 1.28 if f < 50 else f, (640, 480))
TABLE = {
 'colony_door': (colony_door, {'q': V((1.6, 1.7, 5.2), (0, 1.4, 0))}),
 'colony_corridor': (colony_corridor, {'film': V((-.3, 1.5, 3.6), (.1, 1.35, -2), 62), 'high': V((0, 2.4, 3.8), (0, .9, -1.5), 60)}),
 'ops_table': (ops_table, {'q': V((1.8, 2.1, 2.9), (0, .6, 0))}),
 'ops_console': (ops_console, {'q': V((1.1, 1.7, 2.1), (0, .8, 0))}),
 'medlab_tank': (medlab_tank, {'q': V((.9, 1.8, 3.4), (0, 1.25, 0), 44)}),
 'medlab_table': (medlab_table, {'q': V((2.0, 1.7, 2.9), (0, .85, 0), 42)}),
 'bunk': (bunk, {'q': V((1.8, 1.7, 3.4), (0, .9, 0), 40)}),
 'locker': (locker, {'q': V((-1.3, 1.5, 2.9), (0, 1.0, 0), 42)}),
 'cryotube': (cryotube, {'q': V((2.3, 1.7, 2.2), (0, .5, 0), 40)}),
 'mess_table': (mess_table, {'q': V((1.9, 1.9, 2.9), (0, .4, 0), 42)}),
 'weapon_rack': (weapon_rack, {'q': V((1.5, 1.6, 3.6), (0, 1.0, 0), 42)}),
 'crate_uscm': (crate_uscm, {'q': V((1.8, 1.9, 2.8), (0, .58, 0), 34)}),
 'barrel': (barrel, {'q': V((1.0, 1.5, 2.2), (0, .52, 0), 34)}),
}
if __name__ == '__main__': run(TABLE)

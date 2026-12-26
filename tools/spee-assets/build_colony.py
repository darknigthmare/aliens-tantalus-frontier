"""Hadley's Hope exteriors: hh_operations hh_module hh_garage hh_tower hh_windbreak atmosphere_processor daihotai_tractor.
Measured on Ron Cobb's 1985 drawings (operations elevation 30.5 px/m, tractor plan 120 px/m), on photographs of the
original cooling tower miniature and of the finished processor miniature, and on film frames. What is not documented is said beside it."""
from colony_parts import *

# Hexagonal life support module of the drawing: waist 8.75 m wide at 4.8 m, roof and sill 4.5 m wide, roof at 8.6 m.
W, H, T, B, S = 4.38, 4.8, 8.6, .95, 2.26

def roof_kit(P, y, items):
    for k, x, z, a in items:
        if k == 'box': P.append(box('h', (1.5 * a, .7, 1.1), 'hull', (x, y + .37, z), bev=.05, seg=1)); P.append(box('h', (1.2 * a, .05, .8), 'dark', (x, y + .74, z), bev=0)); f = Wall((x, y + .37, z + .55), (1, 0, 0), (0, 1, 0), P); f.slats(0, 0, 1.2 * a, .5, 5, 'dark', 0, .05)
        if k == 'vent': P.append(lathe('v', [(.3, 0), (.3, .7), (.42, .74), (.42, .95), (.2, 1.02)], 'steel', (x, y, z), n=14))
        if k == 'duct': P.append(box('d', (a, .35, .5), 'clad', (x, y + .3, z), bev=.04, seg=1)); [P.append(box('d', (.08, .45, .6), 'hull2', (x - a / 2 + .3 + i * (a - .6) / 3, y + .26, z), bev=0)) for i in range(4)]
        if k == 'pipe': P.append(cyl('p', .09, a, 'steel', (x, y + .22, z), axis='x', n=10)); [P.append(box('p', (.1, .2, .3), 'dark', (x - a / 2 + .2 + i * (a - .4) / 3, y + .1, z), bev=0)) for i in range(4)]
        if k == 'mast': P.append(cyl('m', .05, a, 'steel', (x, y + a / 2, z), n=8, r2=.025)); P.append(box('m', (.7, .04, .04), 'steel', (x, y + a * .7, z), bev=0)); P.append(cyl('m', .06, .1, 'lamp', (x, y + a, z), n=8))

def pressure_door(f, u, v, w=1.5, h=2.2, slot='yellow'):
    """Octagonal lock door with its porch light, after the airlock drawing."""
    p = oct_(u, v, w, h, .28); f.poly(inset(p, -.02), 0, .05, slot, 0); f.ring(inset(p, -.24), .24, 0, .3, 'hull2', .03); f.box(u, v + h / 2, .05, h - .1, .05, .07, 'dark', 0)
    for q in (oct_(u, v + h * .36, w * .5, h * .28, .14),): f.ring(q, .06, .05, .1, 'dark')
    for s in (-1, 1): f.poly(trap(u + s * w * .23, v + .18, w * .28, w * .2, h * .2), .05, .09, 'hull2', 0, .03); f.poly(trap(u + s * w * .23, v + h * .72, w * .2, w * .28, h * .18), .05, .09, 'hull2', 0, .03); f.pipe([(u + s * (w / 2 + .32), v + .1, .1), (u + s * (w / 2 + .32), v + .1, .4), (u + s * (w / 2 + .32), v + 1.1, .4), (u + s * (w / 2 + .32), v + 1.1, .1)], .035, 'yellow', 8)
    f.box(u, v + h + .42, w * .9, .16, .1, .42, 'hull2', .02); f.box(u, v + h + .32, w * .7, .05, .14, .38, 'lamp', 0); f.box(u + w / 2 + .3, v + 1.35, .2, .34, 0, .12, 'dark', .02); f.box(u + w / 2 + .3, v + 1.42, .1, .06, .12, .13, 'lamp', 0)

def ramp(P, x, z0, z1, y, w=2.2):
    P.append(prism('r', [(z0, y), (z1, .03), (z1, 0), (z0, 0)], w, 'concrete', 'x', (x, 0, 0), bev=.02, seg=1))
    n = int((z1 - z0) / .3); L = math.hypot(z1 - z0, y); f = Wall((x, y, z0), (1, 0, 0), (0, y, -(z1 - z0)), P)
    for i in range(n): f.box(0, -(i + .5) * L / n, w * .82, .07, -.01, .025, 'steel', 0)
    for s in (-1, 1): P.append(tube('h', [(x + s * w * .48, y, z0 + .1), (x + s * w * .48, y + 1, z0 + .1), (x + s * w * .48, 1.0, z1 - .2), (x + s * w * .48, 0, z1 - .2)], .035, 'yellow', 8, 0))

def nose(P, cx, z, code=None):
    """End of an A module: at the waist it reaches 3.9 m out of the block, struts run back to the roof corners, a concrete support stands under it."""
    k, D = 1.97, 3.9; e = .22
    core = [(cx + s * a, y, zz) for s in (-1, 1) for a, y, zz in ((S - .3, T - .25, z - .3), (W - .5, H, z - .3), (k - .15, H, z + D - .75))]; P.append(hull('n', core, 'clad', .04, 1))
    r, w, t = [(cx + s * S, T - .12, z) for s in (-1, 1)], [(cx + s * W, H, z) for s in (-1, 1)], [(cx + s * k, H, z + D) for s in (-1, 1)]; b = [(cx + s * S, B, z) for s in (-1, 1)]
    def ln(a, c, w=.34, d=.34, q='hull'): P.append(beam3(a, c, w, d, q))
    for i in (0, 1): ln(r[i], t[i]); ln(r[i], w[i]); ln(w[i], t[i], .4, .5); ln(w[i], b[i]); ln(t[i], b[i], .3, .3)
    ln(t[0], t[1], .4, .5); ln(r[0], r[1], .4, .4); ln(b[0], b[1], .3, .3, 'hull2')
    # The V truss and the grey panel hanging in it.
    f = Wall((cx, H, z + D), (1, 0, 0), Vector((0, T - H, -D)), P); L = math.hypot(T - H, D)
    for s in (-1, 1): f.beam((s * 1.8, L - .5), (s * .5, 1.3), .3, .22, 'hull', -.16); f.beam((s * 1.55, .35), (s * .62, 1.75), .2, .16, 'hull2', -.16); f.slats(s * 1.45, 2.0, .5, 1.5, 7, 'dark', -.42, .06)
    f.box(0, 1.25, 1.25, .28, -.16, .08, 'hull', .03); f.poly(trap(0, 1.6, .9, 2.3, L - 2.4), -.5, -.3, 'hull2', .03); f.poly(trap(0, 2.0, .6, 1.5, 1.7), -.3, -.24, 'dark', 0, .04)
    for s in (-1, 1):                                         # sloped flanks: louvres and a lit slot
        g = Wall(Vector(w[(s + 1) // 2]) * .5 + Vector(t[(s + 1) // 2]) * .5, (Vector(t[1]) - Vector(w[1])) if s < 0 else (Vector(w[1]) - Vector(t[1])), Vector(r[(s + 1) // 2]) - (Vector(w[(s + 1) // 2]) + Vector(t[(s + 1) // 2])) / 2, P)
        g.poly(trap(0, .5, 2.6, 1.5, 1.5), -.75, -.2, 'hull2', .03); g.slats(0, 1.25, 1.35, .95, 6, 'dark', -.2, .07); g.box(0, .3, 1.7, .14, -.4, -.12, 'window' if s > 0 else 'hull', 0)
        for a in (.4, .6): c = [Vector(w[(s + 1) // 2]).lerp(Vector(t[(s + 1) // 2]), a), Vector(b[(s + 1) // 2]).lerp(Vector(t[(s + 1) // 2]), a * .5)]; ln(c[0], c[1], .16, .16, 'hull2')
    for s in (-1, 1):
        for q in (r, t): P.append(box('j', (.5, .5, .5), 'hull2', q[(s + 1) // 2], bev=.05, seg=1)); P.append(box('j', (.26, .26, .56), 'dark', q[(s + 1) // 2], bev=0))
        P.append(box('j', (.62, .7, .7), 'hull', (cx + s * 1.85, T + .3, z - .3), bev=.05, seg=1)); P.append(box('j', (.3, .3, .06), 'dark', (cx + s * 1.85, T + .3, z + .07), bev=0))
    P.append(prism('c', [(z + D, 0), (z + D, H - .3), (z + D - .8, H - .3), (z - .2, H - 3.6), (z - .2, 0)], 4.1, 'concrete', 'x', (cx, 0, 0), bev=.06, seg=1)); f = Wall((cx, 0, z + D), (1, 0, 0), (0, 1, 0), P)
    f.poly(trap(0, 3.9, 2.0, 1.4, .5), 0, .12, 'hull2', .02); f.box(0, .22, 4.3, .44, 0, .14, 'concrete', .04)
    for s in (-1, 1): f.box(s * 1.35, 2.3, .06, 3.0, 0, .02, 'dark', 0)
    if code: P.extend(text(code, f.at(-1.75, 1.45, .012), (1, 0, 0), (0, 1, 0), .95, 'dark'))

def beam3(a, b, w, d, slot, bev=.03, up=(0, 1, 0)):
    a, b = Vector(a), Vector(b); z = (b - a).normalized(); x = Vector(up).cross(z); x = Vector((1, 0, 0)) if x.length < 1e-3 else x.normalized(); y = z.cross(x); o = box('b', (w, d, (b - a).length), slot, bev=bev, seg=1); o.matrix_world = Matrix.Translation((a + b) / 2) @ Matrix((x, y, z)).transposed().to_4x4(); return o

def hexblock(P, axis, c, z0, z1, slot='hull2', cut=.18):
    q = [(-S + cut, T - cut), (S - cut, T - cut), (W - cut, H), (S - cut, B), (-S + cut, B), (-W + cut, H)]; P.append(prism('x', q, z1 - z0, slot, axis, (c, 0, (z0 + z1) / 2) if axis == 'z' else ((z0 + z1) / 2, 0, c), bev=0))

def flank(P, x, s, z0, z1, wins=True):
    """Long sloped side of a module between its frames: horizontal sheet, girders every 3 m, storm windows upstairs."""
    n = round((z1 - z0) / 3); L = math.hypot(W - S, T - H); up = Wall((x + s * W, H, (z0 + z1) / 2), (0, 0, -s), (-s * (W - S), T - H, 0), P); lo = Wall((x + s * W, H, (z0 + z1) / 2), (0, 0, -s), (s * (W - S), H - B, 0), P); D = z1 - z0; L2 = math.hypot(W - S, H - B)
    for i in range(n + 1):
        u = -D / 2 + i * D / n; up.box(u, L / 2, .3, L, -.2, .12, 'hull', .03); lo.box(u, -L2 / 2, .3, L2, -.2, .12, 'hull', .03); P.append(box('j', (.42, .55, .5), 'hull', up.at(u, 0, -.05), bev=.05, seg=1))
    for i in range(n):
        u = -D / 2 + (i + .5) * D / n; w = D / n - .3; up.corr(u - w / 2, .3, u + w / 2, L - .15, pitch=.3, along='v', n=-.12); lo.corr(u - w / 2, -L2 + .15, u + w / 2, -.3, pitch=.3, along='v', n=-.12)
        if wins: up.storm(trap(u, 1.15, 1.7, 1.15, 1.15), (.0, .55, .95, .3)[i % 4])
        if i % 2: lo.beam((u - w / 2, -L2 + .2), (u + w / 2, -.35), .16, .14, 'hull', -.08)
        else: lo.poly(trap(u, -2.6, 1.2, 1.7, 1.4), -.1, .06, 'hull2', .02, .06); lo.slats(u, -1.9, .9, .8, 6, 'dark', .06, .05)
    up.box(0, 0, D + .3, .42, -.25, .2, 'hull', .04); up.box(0, L - .05, D + .3, .3, -.2, .16, 'hull', .04)

def operations():
    P = []; C = 8.95; z0, z1 = -6.5, 4.0                      # the drawing gives 90 ft of depth; shortened to 10.5 m so that the block fits a plot
    for s in (-1, 1): hexblock(P, 'z', s * C, z0, z1); nose(P, s * C, z1, '0710' if s < 0 else None); flank(P, s * C, s, z0 + .15, z1 - .15)
    # B modules between them: battered wall, upper half leaning back, lower half leaning in under it.
    bz = z1 - 1.1; P.append(hull('m', [(x, y, z) for x in (-6.4, 6.4) for y, z in ((T - .3, bz - .95), (H, bz), (B, bz - .8), (B, z0 + .8), (H, z0 + .2), (T - .3, z0 + .9))], 'hull2', 0))
    for q, (o, u, L) in enumerate((((0, H, bz), (0, T - .3 - H, -.95), 3.62), ((0, H, bz), (0, H - B, .8), 3.93))):
        f = Wall(o, (1, 0, 0), u, P); g = 1 if q == 0 else -1; Y = lambda a: a * g
        f.box(0, Y(L - .16), 11.6 if q == 0 else 9, .3, -.05, .22, 'hull', .04)
        for i in range(-3, 4):                                # row of pressed ribs in the middle, as drawn
            if q == 1 and abs(i) < 2: continue
            f.box(i * .82, Y(1.75), .56, 2.35, 0, .16, 'hull', .02, .07); f.box(i * .82, Y(1.75), .2, 1.9, .16, .18, 'dark', 0)
        for s in (-1, 1):                                     # trapezoid windows and slanted posts at both ends
            p = trap(s * 4.05, .95, 1.0, 2.0, 1.45) if q == 0 else [(s * 4.05 + a, -b) for a, b in ((-1.0, 2.4), (1.0, 2.4), (.5, .95), (-.5, .95))]; f.storm(p, .35 if (s > 0) ^ (q == 0) else 0)
            f.beam((s * 3.15, Y(3.2)), (s * 3.75, Y(.45)), .22, .22, 'hull'); f.beam((s * 5.3, Y(3.2)), (s * 4.35, Y(.45)), .22, .22, 'hull'); f.box(s * 4.1, Y(2.95), 1.7, .3, 0, .1, 'hull2', .02); f.pipe([(s * 3.0, Y(.4), .1), (s * 3.0, Y(3.4), .1)], .05, 'steel', 8)
    f = Wall((0, H, bz), (1, 0, 0), (0, 1, 0), P); f.box(0, 0, 10.4, .55, -.3, .42, 'hull', .05); f.box(0, 0, .35, .7, .4, .5, 'hull2', .02)
    for i in range(-6, 7): f.box(i * .75, 0, .1, .22, .42, .46, 'dark', 0)
    # Personnel lock under the middle: placed here for the game, the drawing has a vehicle ramp going down at this spot.
    P.append(box('l', (3.2, 3.5, 2.2), 'hull2', (0, 2.05, bz - .1), bev=.12, seg=1)); f = Wall((0, .35, bz + 1.0), (1, 0, 0), (0, 1, 0), P); pressure_door(f, 0, .1); f.box(0, 3.35, 3.4, .2, -.4, .3, 'hull', .04); ramp(P, 0, bz + 1.0, bz + 3.2, .42)
    # Raised deck across both modules with the control room glazing; its left end is the tall slanted shutter wall of the drawing.
    P.append(prism('k', [(-12.1, T - .4), (-9.6, 11.3), (-8.9, 11.3), (-7.4, 10.15), (11.0, 10.15), (11.9, T - .4)], 5.0, 'hull2', 'z', (0, 0, -2.6), bev=.06, seg=1)); f = Wall((0, T - .3, -.1), (1, 0, 0), (0, 1, 0), P)
    for i in range(9):
        u = -6.4 + i * 1.95; f.ring([(u - .85, .35), (u + .85, .35), (u + .78, 1.3), (u - .78, 1.3)], .1, 0, .18, 'hull', .04); f.box(u, .82, 1.5, .8, -.02, .05, 'window' if i in (1, 2, 3, 5, 7) else 'dark', 0)
        if i % 2 == 0: f.slats(u, 1.05, 1.45, .4, 3, 'hull2', .05, .08)
    f.box(1.8, 1.62, 18.6, .16, -.1, .34, 'hull', .03); g = Wall((-9.85 - 1.0, 10.0, -2.6), (0, 0, 1), (2.5, 2.7, 0), P); L = 3.5
    for i in range(6): g.box(-2.1 + i * .84, 0, .66, L, 0, .12, 'hull', .02, .04)
    for v in (-1.1, 0, 1.1): g.box(0, v, 5.2, .14, .1, .2, 'hull2', .02)
    # Main lock on the left flank with its ramp, as drawn.
    P.append(box('ml', (3.0, 4.2, 3.6), 'hull2', (-13.2, 2.9, .8), bev=.12, seg=1)); P.append(box('ml', (3.3, .8, 3.9), 'hull', (-13.2, 5.0, .8), bev=.08, seg=1)); f = Wall((-14.7, .7, .8), (0, 0, 1), (0, 1, 0), P); pressure_door(f, 0, .1, 1.9, 2.5, 'hull')
    P.append(prism('r', [(-14.7, .75), (-17.0, .03), (-17.0, 0), (-14.7, 0)], 2.6, 'concrete', 'z', (0, 0, .8), bev=.02, seg=1)); P.append(beam3((-16.6, 0, -.75), (-12.6, 6.2, -.75), .45, .45, 'hull', .04)); P.append(beam3((-16.6, 0, 2.35), (-12.6, 6.2, 2.35), .45, .45, 'hull', .04))
    f = Wall((0, H, z0 + .2), (-1, 0, 0), (0, 1, 0), P)       # plain rear
    f.corr(-6.0, -3.6, 6.0, 3.4, pitch=.4, d=.07, n=.02)
    for i in range(5): f.box(-6 + i * 3, 0, .3, 7.2, .02, .22, 'hull', .03)
    for s in (-1, 1): g = Wall((s * C, H, z0), (-1, 0, 0), (0, 1, 0), P); g.poly([(-S, 3.7), (-W, 0), (-S, -3.8), (S, -3.8), (W, 0), (S, 3.7)], -.1, .1, 'hull2', .05); g.box(0, 0, 8.6, .4, .1, .3, 'hull', .04); [g.beam((a * 2.1, 3.6), (a * 4.2, 0), .3, .2, 'hull', .1) or g.beam((a * 2.1, -3.7), (a * 4.2, 0), .3, .2, 'hull', .1) for a in (-1, 1)]; g.slats(0, 1.8, 2.6, 1.8, 9, 'dark', .1, .1); g.slats(0, -1.9, 2.6, 1.8, 9, 'dark', .1, .1)
    P.append(box('pl', (25, .95, z1 - z0 - 1.6), 'concrete', (0, .47, (z0 + z1) / 2), bev=.05, seg=1))
    roof_kit(P, T - .18, (('duct', 9, 1.5, 3), ('vent', 7.6, 2.8, 1), ('vent', -7.8, 1.6, 1), ('box', -9.6, 2.4, 1), ('pipe', 0, .6, 12), ('pipe', 0, .95, 12))); roof_kit(P, 10.12, (('box', 4, -2.4, 1.3), ('box', -4.5, -3.4, 1), ('vent', 7.8, -1.6, 1), ('vent', 9, -1.6, 1), ('duct', 0, -1.4, 4), ('mast', 9.6, -4, 4.5), ('mast', -6.6, -4.2, 3)))
    P.append(lathe('ds', [(.05, 0), (.5, .08), (.9, .28), (1.1, .5), (1.06, .5), (.85, .33), (.4, .16), (.04, .1)], 'steel', (6.4, 11.4, -3.9), (.9, .3, 0), n=20)); P.append(cyl('ds', .12, 1.2, 'hull2', (6.4, 10.8, -4), n=10))
    return [finish(P, 'hh_operations', floor=0, dist=1.6, rays=24)]

def module():
    P = []; L = 6.0
    hexblock(P, 'x', 0, -L, L)
    for s in (1, -1):                                         # both long sides
        L1 = math.hypot(W - S, T - H); L2 = math.hypot(W - S, H - B); up = Wall((0, H, s * W), (s, 0, 0), (0, T - H, -s * (W - S)), P); lo = Wall((0, H, s * W), (s, 0, 0), (0, H - B, s * (W - S)), P)
        for i in range(5): u = -L + .15 + i * (2 * L - .3) / 4; up.box(u, L1 / 2, .34, L1, -.2, .14, 'hull', .03); lo.box(u, -L2 / 2, .34, L2, -.2, .14, 'hull', .03); P.append(box('j', (.55, .55, .5), 'hull', up.at(u, 0, 0), bev=.05, seg=1)); P.append(box('j', (.5, .5, .5), 'hull2', up.at(u, L1, 0), bev=.04, seg=1))
        for i in range(4):
            u = -4.4 + i * 2.93; w = 2.6; up.corr(u - w / 2, .3, u + w / 2, L1 - .15, pitch=.3, along='v', n=-.12); up.storm(trap(u, 1.15, 1.8, 1.15, 1.25), (.3, 0, .95, .5)[(i + (s < 0)) % 4])
            up.beam((u - w / 2, L1 - .3), (u - .72, .4), .14, .12, 'hull2', -.08); up.beam((u + w / 2, L1 - .3), (u + .72, .4), .14, .12, 'hull2', -.08)
            if s > 0 and i == 1: continue
            lo.corr(u - w / 2, -L2 + .15, u + w / 2, -.3, pitch=.3, along='v', n=-.12)
            if i % 2: lo.storm([(u + a, -b) for a, b in ((-.6, 2.2), (.6, 2.2), (.9, 1.15), (-.9, 1.15))], (.55, 0)[s > 0])
            else: lo.poly(trap(u, -2.9, 1.2, 1.8, 1.7), -.1, .08, 'hull2', .02, .06); lo.slats(u, -2.0, .95, 1.0, 7, 'dark', .08, .05); lo.beam((u - w / 2, -L2 + .2), (u - .75, -.4), .14, .12, 'hull2', -.08)
            lo.pipe([(u + 1.05, -.3, .1), (u + 1.05, -L2, .1)], .05, 'steel', 8)
        for a, r in ((-.42, .06), (-.6, .04)): lo.pipe([(-L + .4, a, .2), (L - .4, a, .2)], r, 'steel', 8) if s < 0 else None
        up.box(0, 0, 2 * L + .2, .44, -.25, .22, 'hull', .04); up.box(0, L1 - .05, 2 * L + .1, .3, -.2, .18, 'hull', .04); lo.box(0, -L2 + .1, 2 * L, .26, -.2, .12, 'hull2', .03)
        for x in (-5.35, 2.93, 5.35) if s > 0 else (-5.35, -2.93, 0, 2.93, 5.35): P.append(prism('c', [(s * 3.9, 0), (s * 3.9, 2.9), (s * 3.2, 2.9), (s * 1.8, .9), (s * 1.8, 0)], 1.0, 'concrete', 'x', (x, 0, 0), bev=.05, seg=1))
    # Lock porch in the second bay, door numbered on the header.
    x = -1.47; P.append(box('l', (3.0, 3.6, 2.6), 'hull2', (x, 2.2, 3.5), bev=.12, seg=1)); f = Wall((x, .4, 4.8), (1, 0, 0), (0, 1, 0), P); pressure_door(f, 0, .1); f.box(0, 3.45, 3.2, .22, -.5, .35, 'hull', .04); P.extend(text('02', f.at(-1.35, 2.75, .008), (1, 0, 0), (0, 1, 0), .42, 'yellow')); ramp(P, x, 4.8, 6.9, .48)
    for s in (-1, 1): f = Wall((s * 1.62 + x, 2.2, 3.7), (0, 0, -s), (0, 1, 0), P); f.poly(oct_(0, -1.2, 1.5, 2.3, .3), 0, .06, 'hull', .02, .05)
    for s in (-1, 1):                                         # gables: hexagonal frame, V truss, louvres, link door to the next module
        f = Wall((s * L, H, 0), (0, 0, -s), (0, 1, 0), P); hx = [(-S, 3.75), (-W, 0), (-S, -3.8), (S, -3.8), (W, 0), (S, 3.75)]; f.ring(hx[::-1], .42, -.1, .34, 'hull', .08); f.box(0, 0, 8.3, .4, -.05, .36, 'hull', .04)
        f.corr(-2.6, .2, 2.6, 3.4, pitch=.3, along='u', n=0)
        for a in (-1, 1): f.beam((a * 1.9, 3.4), (a * .65, .9), .28, .2, 'hull', .04); f.beam((a * 2.0, .3), (a * .75, 1.6), .2, .14, 'hull2', .04); f.beam((a * 3.9, 0), (a * 2.1, -3.5), .24, .2, 'hull', .02); f.slats(a * 2.6, 1.2, .8, 1.4, 7, 'dark', .02, .08); f.poly([(a * 1.4, -.5), (a * 3.2, -.5), (a * 2.0, -3.2), (a * 1.4, -3.2)][::a], -.02, .1, 'hull2', .02, .06)
        f.box(0, 2.3, 1.3, 1.3, .05, .16, 'hull2', .03, .05); f.slats(0, 2.3, 1.0, 1.0, 7, 'dark', .16, .05); f.poly(oct_(0, -3.6, 2.2, 2.9, .4), 0, .24, 'hull2', .03); f.ring(oct_(0, -3.6, 2.4, 3.1, .45), .26, .1, .4, 'hull', .05); f.box(0, -2.1, .06, 2.6, .24, .26, 'dark', 0)
    P.append(box('pl', (11.6, .95, 3.6), 'concrete', (0, .47, 0), bev=.05, seg=1))
    for i in range(5): P.append(box('rb', (.3, .16, 4.2), 'hull', (-L + .15 + i * 2.925, T - .1, 0), bev=.03, seg=1))
    roof_kit(P, T - .18, (('box', -3.6, .8, 1.1), ('duct', 1.4, .9, 4.4), ('vent', 4.6, -1, 1), ('vent', 3.8, -1, 1), ('pipe', 0, -.4, 11), ('pipe', 0, -.75, 11), ('box', -4.3, -1.2, .8), ('mast', 5.2, 1.2, 2.6)))
    return [finish(P, 'hh_module', floor=0, dist=1.4, rays=24)]

def coffers(f, u, w, L):
    """Pressed relief of the blast wall drawing for one bay of width w on a slope of length L."""
    a = w * .82; b = [(u - a * .34, L * .06), (u + a * .34, L * .06), (u + a * .5, L * .2), (u + a * .5, L * .33), (u - a * .5, L * .33), (u - a * .5, L * .2)]; f.poly(b, -.02, .02, 'concrete', 0); f.ring(b, .12, 0, .2, 'concrete', .14)
    for s in (-1, 1):
        p = [(u + s * a * .5, L * .39), (u + s * a * .5, L * .56), (u + s * a * .13, L * .56), (u + s * a * .13, L * .45), (u + s * a * .2, L * .39)][::-s]; f.poly(p, 0, .03, 'concrete', 0); f.ring(p, .08, 0, .2, 'concrete', .1)
    p = [(u - a * .5, L * .64), (u + a * .5, L * .64), (u + a * .5, L * .71), (u + a * .24, L * .87), (u - a * .24, L * .87), (u - a * .5, L * .71)]; f.poly(p, 0, .03, 'concrete', 0); f.ring(p, .1, 0, .2, 'concrete', .12)
    for s in (-1, 1): f.box(u + s * .13, L * .5, .12, .32, 0, .1, 'dark', 0)

def windbreak():
    """10 m of storm wall: outer face (+Z) leaning back 28 degrees, buttressed rear, both ends plain so that segments butt together."""
    P = []; h, d0, d1 = 7.0, 4.3, .55; P.append(prism('w', [(d0, 0), (d0, .5), (d1, h), (-.35, h), (-.35, 0)], 10, 'concrete', 'x', bev=0)); o = Vector((0, .5, d0)); L = math.hypot(h - .5, d0 - d1); f = Wall(o, (1, 0, 0), (0, h - .5, d1 - d0), P)
    for u in (-2.5, 2.5): coffers(f, u, 5, L)
    for u in (-4.86, 0, 4.86): f.box(u, L / 2, .28 if u else .5, L, 0, .26, 'concrete', .03)
    for i in range(20): f.box(-4.75 + i * .5, L * .93, .3, L * .09, 0, .08, 'hull2', 0, .03)
    P.append(box('cp', (10, .3, 1.3), 'hull', (0, h + .1, .1), bev=.05, seg=1)); P.append(box('ft', (10, .5, .5), 'concrete', (0, .25, d0 + .1), bev=.05, seg=1))
    for i in (-1, 0, 1):
        x = i * 3.33; P.append(prism('bt', [(-.3, 0), (-.3, h - .3), (-.75, h - .3), (-1.7, 3.0), (-1.7, 0)], .7, 'concrete', 'x', (x, 0, 0), bev=.04, seg=1)); 
        if i > 0: continue
        P.append(box('bx', (1.3, 1.7, .75), 'hull2', (x + 1.6, .95, -.7), bev=.06, seg=1)); g = Wall((x + 1.6, .95, -1.075), (-1, 0, 0), (0, 1, 0), P); g.slats(0, .1, 1.0, 1.1, 7, 'dark', 0, .05)
    r = Wall((0, 0, -.35), (-1, 0, 0), (0, 1, 0), P)
    for u in (-3.33, 0, 3.33): r.corr(u - 1.6 + .05, 2.1, u + 1.6 - .05, 6.3, pitch=.4, n=.02)
    r.pipe([(-5, 2.0, .14), (5, 2.0, .14)], .08); r.pipe([(-5, 1.75, .14), (5, 1.75, .14)], .05, 'yellow')
    for u in (-2.5, 2.5): P.append(box('lp', (.5, .22, .3), 'hull2', (u, h + .36, .45), bev=.03, seg=1)); P.append(box('lp', (.4, .12, .04), 'lamp', (u, h + .36, .62), bev=0))
    return [finish(P, 'hh_windbreak', floor=0, dist=1.4, rays=24)]

def garage():
    """Vehicle lock: the lock cut through the leaning wall comes from the blast wall drawing, the shed behind it is an extension of it."""
    P = []; h, X, zf = 7.4, 7.6, 6.0; lean = 2.3; zt = zf - lean; oh, ow = 4.2, 5.2; L = math.hypot(h, lean)
    fz = lambda y: zf - lean * y / h
    for s in (-1, 1): P.append(hull('sd', [(s * x, y, z) for x in (3.3, X) for y, z in ((0, zf), (h, zt), (h, zt - 1.0), (0, zt - 1.0))], 'concrete', .04, 1))
    P.append(hull('hd', [(x, y, z) for x in (-3.3, 3.3) for y, z in ((5.0, fz(5.0)), (h, zt), (h, zt - 1), (5.0, zt - 1))], 'concrete', 0))
    for s in (-1, 1): P.append(hull('cf', [(s * x, y, z) for x, y in ((3.32, 4.2), (3.32, 5.05), (2.5, 5.05)) for z in (fz(y), zt - 1)], 'concrete', 0))
    f = Wall((0, 0, zf), (1, 0, 0), (0, h, -lean), P)
    for s in (-1, 1):
        coffers(f, s * 5.55, 3.7, L); [f.box(s * u, L / 2, .3, L, 0, .28, 'concrete', .03) for u in (3.62, 7.45)]
    f.box(0, L - .3, 15.2, .5, 0, .34, 'hull', .05)
    # Lock: a chamfered box pushed through the slope, 5.2 x 4.2 m clear.
    fr = [(-3.3, 0), (3.3, 0), (3.3, 4.3), (2.6, 5.0), (-2.6, 5.0), (-3.3, 4.3)]; ip = [(-ow / 2, .12), (ow / 2, .12), (ow / 2, oh - .55), (ow / 2 - .55, oh), (-ow / 2 + .55, oh), (-ow / 2, oh - .55)]; za, zb = zf + .55, -1.2
    m = 6; V = [(x, y, z) for z in (za, zb) for p in (fr, ip) for x, y in p]; q = lambda a, b: [(a * m + i, a * m + (i + 1) % m, b * m + (i + 1) % m, b * m + i) for i in range(m)]; P.append(mesh('lk', V, q(0, 1) + q(2, 3) + q(0, 2) + q(1, 3), 'hull2'))
    f = Wall((0, 0, za), (1, 0, 0), (0, 1, 0), P); f.ring(fr, .3, -.02, .14, 'hull', .06); [f.poly([(s * 2.75, .3), (s * 3.15, .3), (s * 3.15, 1.4), (s * 2.75, 1.4)][::s], .14 - .16, .17, 'yellow', 0) for s in (-1, 1)]
    for i in range(6): f.poly([(-2.3 + i * .8, 4.45), (-2.0 + i * .8, 4.45), (-1.75 + i * .8, 4.78), (-2.05 + i * .8, 4.78)], -.02, .15, 'yellow', 0)
    P.append(box('bw', (6.4, 4.9, .3), 'hull2', (0, 2.5, zb), bev=0)); g = Wall((0, 0, zb + .16), (1, 0, 0), (0, 1, 0), P); g.ring(oct_(0, .15, 4.6, 3.8, .9), .3, 0, .2, 'hull', .06); g.box(0, 2.0, .08, 3.5, 0, .05, 'dark', 0)
    for s in (-1, 1): g.poly([(s * .3, 2.3), (s * 1.8, 2.3), (s * 1.4, 3.5), (s * .3, 3.5)][::s], 0, .1, 'hull', .02, .06); g.poly([(s * .3, .5), (s * 1.4, .5), (s * 1.8, 1.7), (s * .3, 1.7)][::s], 0, .1, 'hull', .02, .06)
    for z in (4.6, 2.9, 1.2, -.4):                            # ribs, strip lights and conduits inside the lock
        for s in (-1, 1): P.append(box('ir', (.22, 3.4, .3), 'hull', (s * 2.52, 1.9, z), bev=.03, seg=1)); P.append(box('il', (.08, .12, 1.0), 'lamp', (s * 2.56, 2.9, z - .8), bev=0)); P.append(beam3((s * 2.52, 3.55, z), (s * 2.0, 4.1, z), .3, .2, 'hull', .02))
        P.append(box('ir', (4.1, .16, .3), 'hull', (0, 4.12, z), bev=.03, seg=1))
    for s in (-1, 1): P.append(cyl('ip', .07, 6.8, 'steel', (s * 2.45, .9, 2.4), axis='z', n=10)); P.append(cyl('ip', .05, 6.8, 'orange', (s * 2.47, 1.12, 2.4), axis='z', n=10))
    for s in (-1, 1): P.append(box('fh', (2.3, .5, 1.1), 'hull2', (s * 1.45, 5.2, zf - .1), bev=.08, seg=1)); g = Wall((s * 1.45, 5.2, zf + .45), (1, 0, 0), (0, 1, 0), P); g.slats(0, 0, 2.0, .3, 3, 'dark', 0, .05)
    P.append(box('fl', (5.2, .06, 7.4), 'steel', (0, .13, 2.5), bev=0)); [P.append(box('fl', (.1, .04, 7.4), 'dark', (x, .165, 2.5), bev=0)) for x in (-1.7, -1.2, 1.2, 1.7)]
    P.append(prism('rm', [(za, .14), (za + 2.2, .02), (za + 2.2, 0), (za, 0)], 5.6, 'concrete', 'x', bev=0)); [P.append(box('rm', (5.0, .03, .1), 'steel', (0, .135 - i * .02, za + .25 + i * .34), bev=0)) for i in range(6)]
    # Shed.
    zr = -6.0; sec = [(-X, 0), (-X, 5.2), (-X + 1.6, 6.9), (X - 1.6, 6.9), (X, 5.2), (X, 0)]; P.append(prism('sh', sec, zt - .9 - zr, 'hull2', 'z', (0, 0, (zt - .9 + zr) / 2), bev=.05, seg=1)); D = zt - 1 - zr; zc = (zt - 1 + zr) / 2
    # The lock tube runs through the shed; keep the volumes from fighting by cutting the shed open there.
    cut(P[-1], prism('ct', [(-3.29, -1), (3.29, -1), (3.29, 4.29), (2.59, 4.99), (-2.59, 4.99), (-3.29, 4.29)], 6.5, 'hull2', 'z', (0, 0, zb + .1 + 3.25), bev=0))
    for s in (-1, 1):
        f = Wall((s * X, 0, zc), (0, 0, -s), (0, 1, 0), P); g = Wall((s * X, 5.2, zc), (0, 0, -s), (-s * 1.6, 1.7, 0), P)
        for i in range(4):
            u = -D / 2 + .2 + i * (D - .4) / 3; f.box(u, 2.6, .34, 5.2, 0, .22, 'hull', .03); g.box(u, 1.17, .34, 2.4, 0, .22, 'hull', .03)
            if i < 3: c = u + (D - .4) / 6; w = (D - .4) / 3 - .34; f.corr(c - w / 2, .6, c + w / 2, 5.0, pitch=.3, along='v', n=.02); f.storm(trap(c, 3.0, 1.7, 1.2, 1.1), (.4, .95, 0)[i]); g.slats(c, 1.1, w * .7, 1.4, 7, 'dark', .02, .08); f.poly(trap(c, .8, 1.5, 1.1, 1.3), .07, .16, 'hull2', .02, .05)
        f.box(0, 5.15, D, .3, 0, .3, 'hull', .04); f.box(0, .3, D, .6, 0, .3, 'concrete', .04)
    f = Wall((0, 0, zr), (-1, 0, 0), (0, 1, 0), P); f.corr(-6.8, .6, 6.8, 5.0, pitch=.4, d=.07, n=.02); [f.box(u, 2.9, .32, 5.8, 0, .24, 'hull', .03) for u in (-7.2, -3.6, 0, 3.6, 7.2)]; f.box(0, 5.2, 15, .3, 0, .28, 'hull', .04); pressure_door(f, 1.8, .15)
    P.append(box('cr', (.7, .5, 9.4), 'yellow', (0, 7.2, -1.2), bev=.04, seg=1)); [P.append(box('cr', (1.4, .3, .4), 'hull2', (0, 7.0, z), bev=.03, seg=1)) for z in (-5, -1.4, 2)]
    roof_kit(P, 6.88, (('box', -4, -3, 1.2), ('box', 4, -3.4, 1.2), ('duct', 3.6, .4, 3.6), ('vent', -4.8, .4, 1), ('vent', -3.9, .4, 1), ('mast', 5.4, 1.6, 3)))
    P.append(box('sp', (.7, .35, .4), 'hull2', (0, 5.75, zf + .05), bev=.03, seg=1)); P.append(box('sp', (.55, .2, .04), 'lamp', (0, 5.75, zf + .27), bev=0))
    # Leaves after the N lock of the airlock drawing: octagon in the middle, trapezoids round it. Closed at z = 4.9, each slides 2.5 m into the frame.
    out = []; zd = 4.9
    for s, n in ((1, 'door_l'), (-1, 'door_r')):
        Q = []; pts = [(0, .16), (s * ow / 2, .16), (s * ow / 2, oh - .57), (s * (ow / 2 - .55), oh - .03), (0, oh - .03)][::s]; f = Wall((0, 0, zd), (1, 0, 0), (0, 1, 0), Q); f.poly(pts, -.12, .12, 'hull', .02)
        for g, k in ((Wall((0, 0, zd + .12), (1, 0, 0), (0, 1, 0), Q), 1), (Wall((0, 0, zd - .12), (-1, 0, 0), (0, 1, 0), Q), -1)):
            t = s * k; g.poly([(0, 1.45), (t * .4, 1.45), (t * .75, 1.8), (t * .75, 2.5), (t * .4, 2.85), (0, 2.85)][::t], 0, .09, 'yellow', .02, .04); g.poly([(t * .1, 1.75), (t * .32, 1.75), (t * .5, 1.95), (t * .5, 2.35), (t * .32, 2.55), (t * .1, 2.55)][::t], .09, .11, 'dark', 0)
            for p in ([(.15, 3.05), (.62, 3.05), (1.05, 2.65), (2.35, 2.65), (2.35, 3.4), (1.9, 3.9), (.15, 3.9)], [(.15, .35), (2.35, .35), (2.35, 1.65), (1.05, 1.65), (.62, 1.25), (.15, 1.25)]):
                c = [(t * a, b) for a, b in p][::t]; g.poly(c, 0, .05, 'hull2', 0, .05); g.poly(inset([(t * a, b) for a, b in ((.4, p[0][1] + .2), (.75, p[0][1] + .2), (.75, p[0][1] + .6), (.4, p[0][1] + .6))][::t], 0), .05, .09, 'dark', 0)
            g.poly([(t * 1.0, 1.85), (t * 2.35, 1.85), (t * 2.35, 2.45), (t * 1.0, 2.45)][::t], 0, .07, 'hull2', .02, .05)
        Q.append(box('sl', (.06, oh - .2, .28), 'dark', (s * .03, oh / 2 + .06, zd), bev=0)); out.append(finish(Q, n, (s * ow / 4, 0, zd), dist=.5, rays=24))
    return [finish(P, 'hh_garage', floor=0, dist=1.3, rays=24)] + out

def lattice(P, w, y0, y1, n, slot='steel', x=0, z=0, r=.09, d=.05):
    """Square mast with crossed bracing on the four faces."""
    a = w / 2
    for i in (-1, 1):
        for j in (-1, 1): P.append(box('lg', (r * 1.6, y1 - y0, r * 1.6), slot, (x + i * a, (y0 + y1) / 2, z + j * a), bev=0))
    for k in range(n):
        y, q = y0 + k * (y1 - y0) / n, y0 + (k + 1) * (y1 - y0) / n
        for s in (-1, 1):
            P.append(box('h', (w, d, d), slot, (x, q, z + s * a), bev=0)); P.append(box('h', (d, d, w), slot, (x + s * a, q, z), bev=0))
            for g in (-1, 1): P.append(beam3((x - a * g, y, z + s * a), (x + a * g, q, z + s * a), d, d, slot, 0)); P.append(beam3((x + s * a, y, z - a * g), (x + s * a, q, z + a * g), d, d, slot, 0))

def tower():
    """Lattice beacon mast of the landing field: radome on top, floodlight on the side, dishes, on a flat roofed technical cabin."""
    P = []; P.append(hull('cb', [(x * a, y, z * b) for x in (-1, 1) for z in (-1, 1) for a, b, y in ((2.6, 2.4, 0), (2.6, 2.4, 1.0), (2.1, 1.9, 3.1))], 'hull2', .06, 1)); P.append(box('cb', (5.6, .5, 5.2), 'concrete', (0, .25, 0), bev=.05, seg=1)); P.append(box('cb', (4.6, .3, 4.2), 'hull', (0, 3.15, 0), bev=.05, seg=1))
    for s in (-1, 1): f = Wall((0, 1.0, s * 2.4), (s, 0, 0), (0, 2.1, -s * .5), P); f.corr(-2.2, .1, 2.2, 1.9, pitch=.3, n=.01); [f.box(u, 1.0, .24, 2.1, 0, .16, 'hull', .03) for u in (-2.2, 2.2)]; f = Wall((s * 2.6, 1.0, 0), (0, 0, -s), (-s * .5, 2.1, 0), P); f.storm(trap(0, .7, 1.8, 1.2, .9), .4 if s < 0 else 0); [f.box(u, 1.0, .24, 2.1, 0, .16, 'hull', .03) for u in (-1.9, 1.9)]
    P.append(box('pr', (2.0, 2.9, 1.0), 'hull2', (0, 1.7, 2.3), bev=.08, seg=1)); f = Wall((0, .4, 2.8), (1, 0, 0), (0, 1, 0), P); pressure_door(f, 0, .1, 1.2, 2.1)
    lattice(P, 2.0, 3.3, 21.3, 10, 'hull2', r=.1, d=.07)
    for y, w in ((9, 3.2), (15, 3.2), (21.3, 3.0)):           # service platforms with rails
        P.append(box('pf', (w, .1, w), 'steel', (0, y, 0), bev=.02, seg=1)); [P.append(box('pf', (w, .12, .08), 'yellow', (0, y, s * w / 2), bev=0)) for s in (-1, 1)]; [P.append(box('pf', (.08, .12, w), 'yellow', (s * w / 2, y, 0), bev=0)) for s in (-1, 1)]
        e = w / 2 - .05; P.append(tube('rl', [(-e, y + 1, -e), (e, y + 1, -e), (e, y + 1, e), (-e, y + 1, e), (-e, y + 1, -e)], .03, 'hull', 6, 0)); [P.append(box('rl', (.05, 1, .05), 'hull', (i * e, y + .5, j * e), bev=0)) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j]
    for k in range(36): P.append(box('ld', (.5, .04, .04), 'steel', (0, 3.6 + k * .5, 1.12), bev=0))
    for s in (-1, 1): P.append(box('ld', (.04, 18, .05), 'steel', (s * .25, 12.3, 1.12), bev=0))
    P.append(lathe('rk', [(.5, 0), (.9, .15), (.9, .5), (.6, .6)], 'hull', (0, 21.35, 0), n=24)); P.append(lathe('rd', [(max(.02, 1.45 * math.cos(a)), 1.75 + 1.45 * math.sin(a)) for a in [-.75 + i * (2.3 / 9) for i in range(10)]], 'white', (0, 21.35, 0), n=28))
    def dish(x, y, z, yaw, r=.8): P.append(lathe('ds', [(.06, -.22), (r * .5, -.12), (r, .12), (r, .17), (r * .95, .17), (r * .5, -.05), (.05, -.12)], 'white', (x, y, z), (math.pi / 2, yaw, 0), n=20)); P.append(beam3((x, y, z), (x * .6, y, z * .6), .12, .12, 'dark', 0)); d = Vector((math.sin(yaw), 0, math.cos(yaw))); P.append(beam3((x, y, z), Vector((x, y, z)) + d * .5, .05, .05, 'dark', 0)); P.append(cyl('fh', .09, .14, 'dark', Vector((x, y, z)) + d * .52, (0, 0, 0), n=8))
    for a in ((1.75, 18.6, .6, 1.2), (1.75, 17.0, .6, 1.2), (1.75, 18.6, -1.0, 2.2), (-1.75, 11.6, .4, -1.2), (.4, 17.6, -1.75, 3.0)): dish(*a)
    for x, z in ((1.45, 1.45), (-1.45, -1.45), (1.45, -1.45), (-1.45, 1.45)): P.append(cyl('rb', .1, .22, 'red', (x, 22.45, z), n=10)); P.append(cyl('rb', .11, .05, 'dark', (x, 22.32, z), n=10))
    for y in (9.2, 15.2): [P.append(cyl('rb', .1, .2, 'red', (s * 1.5, y + .95, 1.5), n=10)) for s in (-1, 1)]
    P.append(cyl('ms', .05, 3.2, 'steel', (1.2, 23.2, -1.2), n=8, r2=.02)); P.append(cyl('ms', .05, 2.4, 'steel', (-1.2, 22.8, 1.2), n=8, r2=.02)); roof_kit(P, 3.28, (('box', -1.4, -1.2, .6), ('vent', 1.7, 1.2, 1)))
    # Floodlight of the landing shot: its own part, turns on its bracket.
    Q = [lathe('fl', [(.2, -.45), (.42, -.3), (.55, .1), (.6, .12), (.6, .2), (.5, .2)], 'hull2', (-1.6, 15.9, 1.6), axis='z', n=24), cyl('fg', .49, .04, 'lamp', (-1.6, 15.9, 1.8), axis='z', n=24), tube('fy', [(-2.25, 15.9, 1.6), (-2.25, 15.15, 1.6), (-.95, 15.15, 1.6), (-.95, 15.9, 1.6)], .05, 'yellow', 8, 0)]
    return [finish(P, 'hh_tower', floor=0, dist=1.2, rays=20), finish(Q, 'floodlight', (-1.6, 15.9, 1.6), dist=.5)]

# --- Atmosphere processor -------------------------------------------------------------------------------------------
R = 230.0                                                     # base radius of the cone in metres: 200 m to the nozzle rim
def tw(p): return [((x - 752) / 1475 * .86 * R, (905 - y) / 1475 * .86 * R) for x, y in p]
def cooling_tower(P, a):
    """Outline read off the front photograph of the original miniature (1475 px = foot spread)."""
    c, s = math.cos(a), math.sin(a); rr = 1.06 * R; o = (rr * s, 0, rr * c); f = Wall(o, (c, 0, -s), (0, 1, 0), P); k = .86 * R / 1475
    mir = lambda p: [(1504 - x, y) for x, y in p][::-1]; lean = .06
    def solid(p, n0, n1, slot, bev=.5, i=0): q = tw(p); q = q[::-1] if area2(q) < 0 else q; return f.poly(q, n0, n1, slot, bev, i)
    t = .034 * R
    body = [[(634, 62), (658, 62), (660, 132), (752, 132), (752, 292), (708, 292), (708, 345), (722, 362), (722, 505), (714, 545), (625, 548), (607, 590), (626, 635), (640, 668), (518, 668), (500, 565), (526, 530), (577, 285), (598, 262)]]
    for p in (body[0], mir(body[0])): solid(p, -t, t, 'hull2', 0)
    solid([(630, 632), (874, 632), (864, 672), (640, 672)], -t * .7, t * .7, 'hull2', .4)
    leg = [(500, 563), (518, 668), (300, 772), (150, 838), (12, 905), (90, 845), (240, 740)]
    for p in (leg, mir(leg)): solid(p, -t * .8, t * .8, 'hull2', .5)
    for p in ([(290, 706), (400, 634), (440, 700), (318, 757)], [(90, 850), (200, 780), (228, 800), (120, 850)], [(430, 618), (490, 580), (505, 655), (452, 690)]):
        for q in (p, mir(p)): solid(q, t * .75, t * .98, 'hull', .2)
    # Ribbed radiator field in its octagonal frame, both sides.
    g = [(690, 172), (814, 172), (896, 300), (926, 440), (884, 498), (786, 498), (786, 362), (800, 345), (800, 292), (704, 292), (704, 345), (718, 362), (718, 498), (622, 498), (578, 440), (608, 300)]
    for w, sg in ((f, 1), (Wall(o, (-c, 0, s), (0, 1, 0), P), -1)):
        for x0, x1, y0, y1 in ((676, 752, 172, 290), (752, 828, 172, 290), (608, 704, 292, 345), (800, 896, 292, 345), (592, 718, 348, 440), (786, 912, 348, 440), (600, 718, 440, 498), (786, 904, 440, 498)):
            (u0, v1), (u1, v0) = tw([(x0 + 3, y0), (x1 - 3, y1)]); w.corr(u0, v0, u1, v1, 'hull', .022 * R, .004 * R, t + .2)
        for q in ([(690, 172), (608, 300), (598, 290), (682, 160)], [(608, 300), (578, 440), (566, 440), (598, 296)], [(578, 440), (622, 500), (614, 512), (566, 440)], [(622, 498), (716, 498), (716, 512), (616, 512)]):
            for z in (q, mir(q)): z = [(-u, v) if sg < 0 else (u, v) for u, v in tw(z)]; z = z[::-1] if area2(z) < 0 else z; w.poly(z, t, t + .008 * R, 'hull', 0)
        z = tw([(682, 160), (822, 160), (814, 174), (690, 174)]); w.poly(z[::-1] if area2(z) < 0 else z, t, t + .008 * R, 'hull', 0)
        for x in (672, 780): (u0, v1), (u1, v0) = tw([(x, 119), (x + 54, 134)]); w.poly([(u0, v0), (u1, v0), (u1, v1), (u0, v1)], -t, t * .4, 'hull', 0)
    # The pair of bright pipes in the slot, the slit of light, the beacons on the two horns.
    for s1 in (-1, 1): q = [(752 + s1 * x, y) for x, y in ((44, 330), (32, 332), (22, 342), (17, 360), (17, 485), (22, 505), (32, 522))]; P.append(tube('pp', [f.at(*u, 0) for u in tw(q)], .0075 * R, 'steel', 12, 0))
    (u, v), = tw([(752, 322)]); f.box(u, v, 38 * k, 22 * k, -t * .5, t * .5, 'hull2', .2); (u, v), = tw([(752, 420)]); f.box(u, v, 8 * k, 190 * k, -t * .3, t * .3, 'dark', 0)
    for x in (646, 858): (u, v), = tw([(x, 58)]); f.box(u, v, 10 * k, 12 * k, -.8, .8, 'red', 0)

def processor():
    P = []; N = 180; TW = [math.radians(30 + 60 * i) for i in range(6)]
    hw = math.radians(12); isopen = lambda i: min(abs((math.radians((i + .5) * 360 / N) - a + math.pi) % math.tau - math.pi) for a in TW) < hw
    # Shell: skirt broken by six openings, straight cone at 40 degrees, all one closed surface.
    y0, y1, y2 = .015, .125, .52; rad = lambda y: 1.09 - (y - 0) * (1.09 - .49) / .52; ri = .74; bm = bmesh.new(); cache = {}
    def v(i, r, y):
        i %= N; k = (i, round(r, 4), round(y, 4)); a = i * math.tau / N
        if k not in cache: cache[k] = bm.verts.new((r * R * math.sin(a), y * R, r * R * math.cos(a)))
        return cache[k]
    def q(*p): p = list(dict.fromkeys(p)); bm.faces.new(p)
    for i in range(N):
        j = i + 1; q(v(i, rad(y1), y1), v(j, rad(y1), y1), v(j, rad(y2), y2), v(i, rad(y2), y2)); q(v(i, rad(y2), y2), v(j, rad(y2), y2), v(j, .05, y2), v(i, .05, y2))
        if isopen(i):
            q(v(i, rad(y1), y1), v(j, rad(y1), y1), v(j, ri, y1), v(i, ri, y1)); q(v(i, ri, y1), v(j, ri, y1), v(j, ri, y0), v(i, ri, y0)); q(v(i, ri, y0), v(j, ri, y0), v(j, .05, y0), v(i, .05, y0))
            for a, o in ((i, isopen(i - 1)), (j, isopen(j % N))):
                if not o: q(v(a, rad(y1), y1), v(a, rad(y0), y0), v(a, ri, y0), v(a, ri, y1))
        else: q(v(i, rad(y0), y0), v(j, rad(y0), y0), v(j, rad(y1), y1), v(i, rad(y1), y1)); q(v(i, rad(y0), y0), v(j, rad(y0), y0), v(j, ri, y0), v(i, ri, y0)); q(v(i, ri, y0), v(j, ri, y0), v(j, .05, y0), v(i, .05, y0))
    for y in (y0, y2): bm.faces.new([v(i, .05, y) for i in range(N)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('sh'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('sh', me); bpy.context.collection.objects.link(o); me.materials.append(lib.material('clad')); me.shade_smooth(); sharp(o, 12); P.append(o)
    # Cladding: staggered plates a hand above the cone, so the surface reads in tiers with seams like the painted sheets of the miniature.
    sl = math.atan2(.52, .60)
    def on_cone(a, y): r = rad(y); return Wall((r * R * math.sin(a), y * R, r * R * math.cos(a)), (math.cos(a), 0, -math.sin(a)), Vector((-math.sin(a) * .6, .52, -math.cos(a) * .6)), P)
    import random; rn = random.Random(426)
    for tier, (ya, yb, n) in enumerate(((.135, .235, 48), (.235, .34, 36), (.34, .43, 36), (.43, .515, 24))):
        for i in range(n):
            if rn.random() < .3: continue
            a = (i + .5 + tier * .25) * math.tau / n; f = on_cone(a, ya); L = (yb - ya) / math.sin(sl) * R; w0, w1 = 2 * rad(ya) * R * math.tan(math.pi / n) * .985, 2 * rad(yb) * R * math.tan(math.pi / n) * .985; h = L * rn.choice((.97, .97, .7)); w1 = w0 + (w1 - w0) * h / L
            f.poly(trap(0, .3, w0, w1, h - .3), -.4, rn.choice((.45, .7, .95)), 'clad', 0)
    for i in range(12): a = (i + .5) * math.tau / 12; A = on_cone(a, .14).at(0, 0, .8); Bq = on_cone(a, .515).at(0, 0, .8); P.append(beam3(A, Bq, 1.6 if i % 2 else 3.0, 1.6, 'hull', 0))
    for i in range(40): a = rn.random() * math.tau; f = on_cone(a, .16 + rn.random() * .33); f.box(0, 0, 2 + rn.random() * 5, 2 + rn.random() * 3, 0, 2, 'hull2', 0)
    # Coolant pipes down the slope on the lee side, seen on the right of the photograph.
    for d in (0, .012, .024): a = math.radians(92) + d; P.append(tube('cp', [on_cone(a, y).at(0, 0, 3.2) for y in (.16, .5)], 1.7, 'steel', 8, 0))
    # Nozzle: ribbed, leaning in, a band of light at its foot and slots under the rim.
    P.append(lathe('nz', [(.40 * R, .5 * R), (.485 * R, .5 * R), (.485 * R, .53 * R), (.462 * R, .535 * R)], 'hull', n=72)); P.append(lathe('lb', [(.2 * R, .53 * R), (.458 * R, .53 * R), (.436 * R, .615 * R), (.2 * R, .615 * R)], 'window', n=72))
    rz = lambda y: .444 - (y - .61) * (.444 - .335) / .31
    P.append(lathe('nz', [(.30 * R, .612 * R), (rz(.612) * R, .612 * R), (rz(.92) * R, .92 * R), (.322 * R, .92 * R), (.30 * R, .80 * R), (.05 * R, .77 * R)], 'clad', n=96))
    for i in range(12): a = i * math.tau / 12; d = Vector((math.sin(a), 0, math.cos(a))); P.append(beam3(d * .447 * R + Vector((0, .53 * R, 0)), d * (rz(.62)) * R + Vector((0, .62 * R, 0)), 3 if i % 2 else 5, 3, 'hull', 0))
    for i in range(48):                                       # pressed sheets with shallow joints
        a = (i + .5) * math.tau / 48; n = Vector((math.sin(a), 0, math.cos(a))); f = Wall(n * rz(.625) * R * math.cos(math.pi / 96) + Vector((0, .625 * R, 0)), (math.cos(a), 0, -math.sin(a)), Vector((0, .31, 0)) - n * (.444 - .335), P); L = .272 * R; f.poly(trap(0, 0, 2 * rz(.625) * R * math.tan(math.pi / 48) * (.93 if i % 3 else .8), 2 * rz(.885) * R * math.tan(math.pi / 48) * (.93 if i % 3 else .8), L), -.6, (.9, .5, 1.3)[i % 3], 'clad', 0)
        if i % 2: f.box(0, L + .022 * R, .026 * R, .007 * R, -1, .8, 'dark', 0)
    P.append(lathe('rm', [(.318 * R, .918 * R), (.341 * R, .918 * R), (.341 * R, .928 * R), (.318 * R, .928 * R)], 'hull', n=72))
    for a in (math.radians(-68), math.radians(78)):           # the two slender masts on the rim
        d = Vector((math.sin(a), 0, math.cos(a))) * .345 * R
        for k, (w, ya, yb) in enumerate(((5.5, .85, .95), (2.6, .95, 1.07), (1.1, 1.07, 1.18))): P.append(box('ma', (w, (yb - ya) * R, w), 'hull2', d + Vector((0, (ya + yb) / 2 * R, 0)), bev=0))
        P.append(box('ma', (2.2, 2.2, 2.2), 'red', d + Vector((0, 1.182 * R, 0)), bev=0)); P.append(box('ma', (4, 3.4, 4), 'lamp', d + Vector((0, .985 * R, 0)), bev=0))
    # Openings: process floors behind, thick pipe arch in front.
    for a in TW:
        c, s = math.cos(a), math.sin(a); f = Wall((ri * R * s, 0, ri * R * c), (c, 0, -s), (0, 1, 0), P); w = 2 * ri * R * math.tan(hw) * .94
        for k in range(3): f.box(0, (.03 + .032 * k) * R, w, .004 * R, 0, .05 * R, 'hull2', 0); [f.box((u - 3) * w / 7, (.045 + .032 * k) * R, w / 7 * .7, .018 * R, 0, .006 * R, 'window' if (u * 3 + k * 5) % 7 < 6 else 'dark', 0) for u in range(7)]
        for u in (-.33, .0, .3): P.append(cyl('tk', .021 * R, .105 * R, 'steel', f.at(u * w, .065 * R, .07 * R), n=14))
        for u in range(9): f.box((u - 4) * w / 9, .02 * R, w / 16, .02 * R + u % 3 * 2, .12 * R, .17 * R, 'hull2', 0); f.box((u - 4) * w / 9, .034 * R, w / 40, 1.2, .165 * R, .172 * R, 'lamp', 0)
        o = (rad(.07) + .005) * R; g = Wall((o * s, 0, o * c), (c, 0, -s), (0, .6 * 0 + .52, 0), P); W2 = .215; P.append(tube('ar', [Vector((g.at(x * R, 0) + Vector((0, y * R, 0)) - Vector((s, 0, c)) * (y - .07) * 1.15 * R)) for x, y in ((-W2 * .6, .02), (-W2 * .95, .028), (-W2, .05), (-W2 * .6, .108), (-W2 * .5, .118), (W2 * .5, .118), (W2 * .6, .108), (W2, .05), (W2 * .95, .028), (W2 * .6, .02))], .0085 * R, 'steel', 10, 0))
        for x in (-.12, 0, .12): f2 = Wall((1.10 * R * s, 0, 1.10 * R * c), (c, 0, -s), (0, 1, 0), P); f2.box(x * R, .008 * R, .10 * R, .016 * R, -.06 * R, .02 * R, 'hull2', .4)
        cooling_tower(P, a)
    # Landing apron: low faceted plinths with sloped roofs between the towers, buttress feet of the drawing.
    for i in range(6):
        a = i * math.tau / 6; c, s = math.cos(a), math.sin(a); X, Z = Vector((c, 0, -s)), Vector((s, 0, c)); pt = lambda x, y, z: tuple(X * x * R + Z * z * R + Vector((0, y * R, 0)))
        P.append(hull('ap', [pt(x, y, z) for x, y, z in ((-.34, 0, .96), (.34, 0, .96), (-.34, .042, .96), (.34, .042, .96), (-.20, 0, 1.30), (.20, 0, 1.30), (-.20, .03, 1.30), (.20, .03, 1.30))], 'hull2', .5, 1)); P.append(hull('ap', [pt(x, y, z) for x, y, z in ((-.12, .02, 1.0), (.12, .02, 1.0), (0, .088, 1.0), (-.05, .02, 1.26), (.05, .02, 1.26), (0, .03, 1.26))], 'hull', .4, 1))
        for x in (-.25, -.15, .15, .25): P.append(hull('bt', [pt(x + d, y, z) for d in (-.012, .012) for y, z in ((0, .95), (.115, .955), (.03, 1.13), (0, 1.13))], 'hull', 0))
        for k in range(4): P.append(cyl('vp', .006 * R, .03 * R, 'steel', Vector(pt(.26 + k * .016, .02, 1.17)), n=8))
    P.append(cyl('gr', 1.12 * R, .014 * R, 'hull2', (0, .007 * R, 0), n=72)); return [finish(P, 'atmosphere_processor', floor=0, dist=22, rays=20)]

# --- Colony tractor --------------------------------------------------------------------------------------------------
# Side elevation: 120 px per metre, ground at y 1130 px, first axle at x 920 px. Forward is -x on the sheet, +Z here.
sy = lambda y: (1130 - y) / 120
sz = lambda x: (1063 - x) / 120
WR, WZ = .665, [sz(920), sz(1140), sz(1360)]; TX = 1.36
def tyre():
    P = [lathe('ty', [(.05, -.28), (.36, -.3), (.37, -.49), (.44, -.52), (.6, -.44), (.655, -.3), (.665, 0), (.655, .3), (.6, .44), (.44, .52), (.37, .49), (.36, .3), (.05, .28)], 'rubber', axis='x', n=40)]
    for i in range(22):
        for s in (-1, 1): a = (i + (s > 0) * .5) * math.tau / 22; o = box('tr', (.44, .045, .085), 'rubber', bev=0); o.matrix_world = Matrix.Rotation(a, 4, 'X') @ Matrix.Translation((s * .23, .655, 0)) @ Matrix.Rotation(s * .35, 4, 'Y'); P.append(o)
    for s in (-1, 1):
        P.append(lathe('hb', [(.04, s * .5), (.1, s * .5), (.12, s * .44), (.3, s * .4), (.33, s * .47), (.38, s * .5), (.38, s * .36), (.04, s * .3)][::s], 'hull2', axis='x', n=32)); P.append(cyl('hc', .09, .05, 'steel', (s * .5, 0, 0), axis='x', n=16))
        for i in range(5): a = i * math.tau / 5 + .3; P.append(cyl('lg', .045, .06, 'steel', (s * .44, .21 * math.cos(a), .21 * math.sin(a)), axis='x', n=8)); o = box('lb', (.04, .09, .07), 'dark', bev=0); o.matrix_world = Matrix.Rotation(a, 4, 'X') @ Matrix.Translation((s * .435, .28, 0)); P.append(o)
    return P

def tractor():
    P = []; G = []; F = sz
    # Hull after the plan and the side view: rear box, sloped shoulders, glazed nose narrowing to 1.35 m half width at the sill.
    lo, mid, top = sy(975), sy(860), sy(770)
    P.append(hull('bd', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((1.62, sy(945), F(975)), (1.62, sy(945), F(1440)), (1.62, sy(870), F(975)), (1.62, sy(870), F(1400)), (1.18, top, F(985)), (1.18, top, F(1350)), (1.5, sy(985), F(1000)), (1.5, sy(985), F(1420)))], 'hull', .035, 2))
    P.append(hull('cb', [(s * x, y, z) for s in (-1, 1) for x, y, z in ((1.6, sy(945), F(985)), (1.6, sy(870), F(985)), (1.25, sy(785), F(985)), (1.6, sy(945), F(895)), (1.55, sy(870), F(890)), (1.22, sy(822), F(890)), (1.4, sy(985), F(870)), (1.4, sy(985), F(985)))], 'hull', .03, 2))
    # Skirt line and wheel guards.
    P.append(prism('sk', [(F(690), sy(1000)), (F(880), sy(955)), (F(1000), sy(952)), (F(1000), sy(985)), (F(890), sy(985)), (F(700), sy(1012))], 3.1, 'hull2', 'x', bev=.02, seg=1)); P.append(box('ch', (1.5, .34, 5.0), 'hull2', (0, sy(1030), F(1130)), bev=.04, seg=1)); P.append(box('ch', (2.9, .3, 4.4), 'dark', (0, sy(998), F(1200)), bev=.02, seg=1))
    # Glazed nose: corner points of the frame (half width, y, z).
    # The cab is not symmetrical on the drawing: the narrow entry pane sits left of the centre line, the driver's wide pane on the right.
    A = lambda s: ((.87, sy(985), F(684)), (1.36, sy(958), F(772)), (1.55, sy(945), F(890))) if s > 0 else ((-.33, sy(985), F(684)), (-1.34, sy(935), F(745)), (-1.6, sy(925), F(890)))
    Bm = lambda s: ((.87, sy(868), F(765)), (1.42, sy(868), F(800)), (1.55, sy(868), F(890))) if s > 0 else ((-.17, sy(868), F(765)), (-1.4, sy(868), F(785)), (-1.55, sy(868), F(890)))
    Cq = lambda s: ((.85, sy(822), F(860)), (1.08, sy(822), F(868)), (1.22, sy(822), F(892))) if s > 0 else ((-.17, sy(822), F(860)), (-1.05, sy(822), F(868)), (-1.22, sy(822), F(892)))
    fr = lambda a, b, w=.09: P.append(beam3(a, b, w, w, 'hull', .015))
    for s in (-1, 1):
        a, b, c = A(s), Bm(s), Cq(s)
        for i in range(3): fr(a[i], b[i]); fr(b[i], c[i], .08)
        for r in (a, b, c): fr(r[0], r[1], .1); fr(r[1], r[2], .1)
        fr(a[1], b[2], .06); fr(b[1], c[2], .05)
        for k, u in enumerate(((a[0], a[1], b[1], b[0]), (b[0], b[1], c[1], c[0]), (a[1], a[2], b[2], b[1]), (b[1], b[2], c[2], c[1]))): u = u[::s]; cc = sum((Vector(p) for p in u), Vector()) / 4; (P if s < 0 and k == 1 else G).append(hull('gl', [cc + (Vector(p) - cc) * .985 + Vector((0, 0, z)) for p in u for z in (0, -.02)], 'hull' if s < 0 and k == 1 else 'glass', 0))
    G.append(hull('gl', [Vector(q[0]) + Vector((0, 0, d)) for s in (-1, 1) for q in (A(s), Bm(s), Cq(s)) for d in (-.005, -.02)], 'glass', 0))
    for r in (0, 1, 2): p = [(A, Bm, Cq)[r](s)[0] for s in (-1, 1)]; fr(p[0], p[1], .09 if r != 1 else .05)
    P.append(prism('rf', [(F(862), sy(828)), (F(862), sy(818)), (F(1000), sy(778)), (F(1000), sy(800))], 2.46, 'hull', 'x', bev=.01, seg=1)); P.append(box('in', (2.6, .06, 1.5), 'dark', (0, sy(972), F(800)), bev=0)); P.append(box('in', (2.7, 1.1, .05), 'dark', (0, sy(885), F(893)), bev=0))
    P.append(box('ds', (1.0, .3, .3), 'dark', (0, sy(940), F(765)), bev=.03, seg=1)); P.append(box('ds', (.36, .26, .03), 'screen', (.2, sy(915), F(772)), (.3, 0, 0), bev=0))
    for s in (-1, 1): P.append(box('st', (.5, .12, .5), 'pad', (s * .62, sy(935), F(840)), bev=.03, seg=1)); P.append(box('st', (.5, .62, .12), 'pad', (s * .62, sy(900), F(868)), (-.15, 0, 0), bev=.03, seg=1))
    # Bumper frame, lamps, tow points.
    for s in (-1, 1): P.append(tube('bp', [(s * 1.15, sy(1000), F(690)), (s * 1.25, sy(1000), F(660)), (s * 1.25, sy(1045), F(664)), (s * 1.05, sy(1068), F(760)), (s * 1.0, sy(1068), F(790)), (s * 1.0, sy(1000), F(812))], .035, 'steel', 8, 0)); P.append(box('hl', (.32, .28, .26), 'hull2', (s * 1.05, sy(1030), F(712)), bev=.04, seg=1)); P.append(cyl('hl', .11, .03, 'lamp', (s * 1.05, sy(1030), F(695)), axis='z', n=16)); P.append(box('hl', (.16, .55, .12), 'hull', (s * .72, sy(1030), F(700)), bev=.02, seg=1))
    P.append(box('bp', (2.3, .12, .16), 'hull2', (0, sy(1062), F(690)), bev=.03, seg=1)); P.append(box('bp', (1.3, .3, .4), 'dark', (0, sy(1025), F(735)), bev=.03, seg=1))
    # Roof load: two light boxes on the nose, lamp bar, long hatch, rack rails, dish.
    P.append(box('rb', (.8, .38, .9), 'hull2', (-1.14, sy(828), F(800)), bev=.05, seg=1)); P.append(box('rb', (.62, .24, .03), 'glass', (-1.14, sy(828), F(746)), bev=0)); P.append(box('rb', (.5, .36, .42), 'hull2', (-.44, sy(828), F(800)), bev=.04, seg=1)); f = Wall((-.44, sy(828), F(800) + .21), (1, 0, 0), (0, 1, 0), P); f.slats(0, 0, .36, .3, 5, 'dark', 0, .03)
    for x in (-1.35, -.95, -.6, .6, .95, 1.35): P.append(box('lb', (.32, .34, .34), 'hull2', (x, sy(782), F(918)), bev=.04, seg=1)); P.append(box('lb', (.24, .24, .03), 'lamp' if x in (.6, -.95) else 'glass', (x, sy(782), F(918) + .175), bev=0))
    P.append(cyl('lb', .035, 3.1, 'steel', (0, sy(766), F(935)), axis='x', n=8)); y = top
    P.append(hull('ht', [(s * x, yy, z) for s in (-1, 1) for x, yy, z in ((.62, y, F(975)), (.62, y, F(1265)), (.45, y + .32, F(1040)), (.45, y + .32, F(1240)), (.62, y + .12, F(1262)))], 'hull2', .03, 1)); [P.append(box('hr', (.06, .05, 1.2), 'hull', (s * .3, y + .33, F(1140)), bev=.01, seg=1)) for s in (-1, 0, 1)]; [P.append(box('hp', (.2, .16, .6), 'dark', (s * .5, y + .3, F(1200)), bev=.04, seg=1)) for s in (-1, 1)]
    rail = lambda *p: P.append(tube('rr', p, .032, 'steel', 8, 0))
    for s in (-1, 1):
        for x0, x1 in ((1110, 1208), (1240, 1335)): rail((s * 1.72, sy(912), F(x0)), (s * 1.72, sy(865), F(x0)), (s * 1.3, sy(745), F(x0)), (s * 1.3, sy(745), F(x1)), (s * 1.72, sy(865), F(x1)), (s * 1.72, sy(912), F(x1)), (s * 1.72, sy(912), F(x0)))
        rail((s * 1.52, sy(805), F(1100)), (s * 1.52, sy(805), F(1360))); rail((s * 1.64, sy(858), F(960)), (s * 1.66, sy(858), F(1410))); rail((s * 1.25, sy(785), F(1350)), (s * 1.66, sy(870), F(1412)))
        rail((s * 1.6, sy(955), F(970)), (s * 1.66, sy(850), F(965)), (s * 1.28, sy(778), F(975)), (s * 1.28, sy(778), F(1075)), (s * 1.66, sy(850), F(1085)), (s * 1.66, sy(950), F(1085)))
        f = Wall((s * 1.625, sy(945), F(1030)), (0, 0, -s), (0, 1, 0), P); f.ring([(-.42, .02), (.42, .02), (.42, .62), (-.42, .62)], .07, 0, .05, 'hull2'); f.box(.0, .3, .66, .5, 0, .03, 'hull', .01); f.box(s * -.2, .38, .16, .22, .03, .07, 'dark', .01); f.box(s * .25, .3, .05, .2, .03, .09, 'steel', .01)
        g = Wall((s * 1.62, sy(870), F(1030)), (0, 0, -s), (-s * .44, top - sy(870), 0), P); g.box(0, .42, .66, .72, 0, .04, 'hull', .02); g.box(0, .5, .4, .3, .04, .06, 'glass', 0)
        f = Wall((s * 1.66, sy(985), F(1080)), (0, 0, -s), (0, 1, 0), P); f.box(0, 0, 1.3, .24, -.1, .1, 'hull2', .02); [f.box(-.55 + i * .1, 0, .05, .16, .1, .11, 'dark', 0) for i in range(12)]; P.append(box('bx', (.35, .3, .9), 'hull', (s * 1.7, sy(965), F(1240)), bev=.04, seg=1)); P.append(box('bx', (.3, .34, .5), 'hull2', (s * 1.72, sy(900), F(935)), bev=.04, seg=1)); rail((s * 1.7, sy(975), F(1010)), (s * 1.7, sy(1012), F(1030)), (s * 1.7, sy(1012), F(1095)), (s * 1.7, sy(975), F(1110)))
        P.append(beam3((s * 1.0, sy(955), F(1405)), (s * 1.0, sy(1005), F(1468)), .7, .05, 'hull2', .01)); P.append(box('tl', (.24, .14, .05), 'red', (s * 1.3, sy(920), F(1441)), bev=.01, seg=1))
        for z in WZ: P.append(beam3((s * .6, sy(1010), z), (s * .92, WR, z), .16, .26, 'hull2', .03)); P.append(cyl('dp', .05, .5, 'steel', (s * .8, sy(1010), z + .2), (.3, 0, 0), n=8))
        P.append(beam3((s * .74, WR, WZ[0]), (s * .74, WR, WZ[2]), .12, .2, 'dark', .02))
    f = Wall((0, sy(985), F(1430)), (-1, 0, 0), (0, 1, .33), P); f.poly(trap(0, .3, 2.6, 1.9, 1.35), 0, .05, 'hull2', .02); f.box(0, .55, 2.7, .1, 0, .1, 'hull', .02); f.box(0, 1.0, .05, 1.2, .05, .07, 'dark', 0); [f.box(s * .3, .9, .06, .3, .05, .1, 'steel', .01) for s in (-1, 1)]
    P.append(lathe('db', [(.22, 0), (.22, .08), (.12, .12), (.12, .35)], 'hull2', (.45, top, F(1330)), n=16))
    D = [lathe('ds', [(.05, -.1), (.25, -.05), (.52, .12), (.52, .15), (.48, .15), (.24, 0), (.05, -.05)], 'hull', (.45, sy(692), F(1318)), axis='z', n=28), beam3((.45, sy(692), F(1318) - .05), (.45, sy(692), F(1318) - .38), .16, .16, 'hull2', .03), box('d2', (.4, .22, .2), 'hull2', (.45, sy(692), F(1360)), bev=.04, seg=1), cyl('d3', .05, .3, 'dark', (.45, sy(692), F(1300)), axis='z', n=8), beam3((.45, sy(738), F(1330)), (.45, sy(700), F(1355)), .1, .1, 'hull2', .02)]
    glass = join(G, 'g', False); b = join(P, 'raw', False); out = []
    for k, z in zip(('front', 'mid', 'rear'), WZ):
        for s, n in ((1, 'l'), (-1, 'r')): W_ = tyre(); [setattr(o, 'matrix_world', Matrix.Translation((s * TX, WR, z)) @ o.matrix_world) for o in W_]; out.append(finish(W_, f'wheel_{k}_{n}', (s * TX, WR, z), (b,), dist=.35, rays=20))
    return [finish([b], 'hull', others=out, floor=0, dist=.7, rays=24), finish(D, 'dish', (.45, sy(738), F(1330)), dist=.4), finish([glass], 'canopy', dist=.05, rays=8, strength=0)] + out

TABLE = {
 'hh_operations': (operations, {'front': ((0, 5.5, 46), (0, 5, 0), 40), 'q': ((-26, 9, 26), (-1, 4, 0), 44)}),
 'hh_module': (module, {'front': ((0, 3, 26), (0, 4.2, 0), 38), 'q': ((15, 4.5, 17), (0, 4, 0), 42)}),
 'hh_garage': (garage, {'front': ((9, 2.2, 21), (0, 3.2, 0), 42), 'q': ((-19, 9, -14), (0, 3, 0), 44)}),
 'hh_tower': (tower, {'q': ((14, 3, 30), (0, 12, 0), 44, (560, 760))}),
 'hh_windbreak': (windbreak, {'front': ((9, 2, 17), (0, 3, 0), 36), 'back': ((-9, 3, -13), (0, 3, 0), 40)}),
 # Preview in units of a tenth: the camera of lib.render stops at 500 m. Lens and distance solved from the miniature photograph.
 'atmosphere_processor': (processor, {'photo': ((24.13, .69, 59.7), (24.13 - 40 * math.sin(.517), .69 + 7.8, 59.7 - 40 * math.cos(.517)), 48.9, (960, 540)), 'top': ((30, 26, 33), (0, 6, 0), 62), 'tower': ((24.1, 5.7, 41.8), (12.2, 5.7, 21.1), 50)}, .1),
 'daihotai_tractor': (tractor, {'side': ((18, 1.7, 0), (0, 1.9, 0), 24), 'front': ((0, 1.7, 18), (0, 1.9, 0), 22), 'q': ((6, 2.6, 7.5), (0, 1.5, 0), 38)}),
}
if __name__ == '__main__': run(TABLE)

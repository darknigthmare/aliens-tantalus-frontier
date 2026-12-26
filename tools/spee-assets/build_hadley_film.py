# V199 — Two pieces of Hadley's Hope seen in the special edition of Aliens (1986).
# Tricycle: after the photograph of the original prop (harryharris.com/miscprop.htm). Sign: name, population and greeting; its frame is an interpretation.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_hadley_props import *
import numpy as np

def hh_trike():
    out = []; R, r, zf, zr = .205, .135, .30, -.34
    P = []   # cream shell: low seat pan that climbs to the head tube
    ring = lambda z, y, w, h: [(math.cos(a) * w * (1 - .25 * (math.sin(a) > 0) * abs(math.cos(a)) ** 6), y + math.sin(a) * h, z) for a in np.arange(28) / 28 * math.tau]
    P.append(loft('b', [ring(*q) for q in ((-.44, .150, .10, .020), (-.42, .150, .15, .032), (-.30, .145, .165, .036), (-.12, .140, .150, .038), (-.01, .145, .105, .042), (.07, .185, .065, .048), (.125, .265, .046, .046), (.155, .345, .040, .040), (.165, .400, .034, .030), (.166, .412, .02, .02))], 'white'))
    P.append(loft('bk', [ring(z, y, w, h) for z, y, w, h in ((-.445, .17, .14, .012), (-.440, .22, .145, .014), (-.450, .27, .135, .014), (-.455, .285, .11, .010))], 'white'))
    [P.append(box('st', (.05, .006, .022), 'dark', (s * .09, .182, z), (0, s * .3, 0), bev=.002, seg=1)) for s in (-1, 1) for z in (-.36, -.29, -.22, -.15, -.08)]; P.append(box('dc', (.09, .005, .15), 'orange', (0, .183, -.24), (0, .2, 0), bev=.002, seg=1)); cy(P, .012, .40, 'steel', 0, r, zr, 'x', 12)
    out.append(finish(P, 'frame', floor=0, dist=.2)); F = []
    for s in (-1, 1): F.append(loft('fk', [[(s * (.058 + .012 * math.cos(a)), y + math.sin(a) * h * .4, z + math.sin(a) * h) for a in np.arange(14) / 14 * math.tau] for y, z, h in ((R - .02, zf + .005, .016), (R + .02, zf, .026), (.30, .262, .036), (.38, .228, .042), (.43, .205, .034))], 'orange'))
    F.append(box('fc', (.15, .055, .085), 'orange', (0, .425, .208), (-.42, 0, 0), bev=.02, seg=3)); cy(F, .02, .10, 'steel', 0, .455, .190, 'y', 14)
    for s in (-1, 1): rod(F, 'hull2', .021, (0, .485, .178), (s * .055, .500, .172), (s * .12, .560, .150), (s * .185, .575, .085), (s * .215, .560, .020), n=14, smooth=2); rod(F, 'hull2', .024, (s * .204, .566, .045), (s * .222, .556, -.012), n=14)
    f = Wall((0, .470, .262), (1, 0, 0), (0, .96, -.28), F); f.box(0, 0, .17, .085, 0, .012, 'dark', .003); pts = [(-.062, .026), (-.036, -.022), (0, .022), (.036, -.022), (.062, .026)]; [f.pipe([(a[0], a[1], .014), (b[0], b[1], .014)], .0065, 'yellow') for a, b in zip(pts, pts[1:])]
    out.append(finish(F, 'steering', (0, .43, .2), dist=.2))
    def big(x, y, z, R_, w, n):
        W = []; prof = [(.02, -w * .30), (R_ * .30, -w * .34), (R_ * .34, -w * .20), (R_ * .80, -w * .22), (R_ * .84, -w * .46), (R_ * .95, -w * .5), (R_, -w * .40), (R_, w * .40), (R_ * .95, w * .5), (R_ * .84, w * .46), (R_ * .80, w * .22), (R_ * .34, w * .20), (R_ * .30, w * .34), (.02, w * .30)]; la(W, prof, 'hull', x, y, z, 48, 'x')
        for i in range(44): a = i / 44 * math.tau; W.append(box('tr', (w * .86, .010, .010), 'hull', (x, y + math.cos(a) * R_, z + math.sin(a) * R_), (a, 0, 0), bev=.002, seg=1))
        for s in (-1, 1):
            for i in range(7): a = i / 7 * math.tau; W.append(box('sp', (.010, R_ * .46, .020), 'hull', (x + s * w * .24, y + math.cos(a) * R_ * .57, z + math.sin(a) * R_ * .57), (a, 0, 0), bev=.003, seg=1)); cy(W, .009, .006, 'dark', x + s * w * .27, y + math.cos(a + .45) * R_ * .64, z + math.sin(a + .45) * R_ * .64, 'x', 8)
            cy(W, .022, .012, 'white', x + s * w * .36, y, z, 'x', 14)
        if n == 'wheel_front':
            for s in (-1, 1): rod(W, 'steel', .007, (0, y, z), (s * .075, y, z), (s * .080, y - s * .085, z), (s * .13, y - s * .085, z)); W.append(box('pd', (.085, .026, .062), 'white', (s * .125, y - s * .085, z), bev=.006, seg=2)); [W.append(box('ps', (.012, .028, .064), 'red', (s * .125 + q * .024, y - s * .085, z), bev=.002, seg=1)) for q in (-1, 1)]
        out.append(finish(W, n, (x, y, z), dist=.1))
    big(0, R, zf, R, .085, 'wheel_front'); big(.225, r, zr, r, .115, 'wheel_l'); big(-.225, r, zr, r, .115, 'wheel_r'); return out

def hh_sign():
    P = []
    for x in (-1.5, 1.5): bx(P, .14, 3.3, .14, 'hull2', x, 1.65, 0, .012); bx(P, .42, .08, .42, 'concrete', x, .04, 0, .01); bx(P, .05, 1.2, .05, 'hull2', x, .55, -.36, .006, (.6, 0, 0))
    f = FR((0, 0, .08), P); q = [(-1.8, 1.25), (1.8, 1.25), (1.8, 3.15), (-1.8, 3.15)]; f.poly(q, 0, .05, 'hull2', .01); f.poly([(-1.74, 1.31), (1.74, 1.31), (1.74, 3.09), (-1.74, 3.09)], .05, .062, 'white', .004)
    words(f, "HADLEY'S HOPE", 0, 2.55, .34, 'dark', .064); f.box(0, 2.46, 3.3, .025, .062, .068, 'dark', .002); words(f, 'POP. 158', 0, 2.05, .26, 'dark', .064); words(f, 'HAVE A NICE DAY', 0, 1.52, .20, 'dark', .064)
    screws(f, [(x, y) for x in (-1.66, 1.66) for y in (1.4, 2.2, 3.0)], .018, n=.062)
    for x in (-1.1, 0, 1.1): rod(P, 'hull2', .018, (x, 3.12, .05), (x, 3.36, .16), (x, 3.36, .5), smooth=1); P.append(cyl('lp', .07, .16, 'hull2', (x, 3.32, .52), (.6, 0, 0), n=16, r2=.045)); P.append(cyl('ll', .058, .012, 'lamp', (x, 3.25, .57), (.6, 0, 0), n=16))
    return [finish(P, 'sign', floor=0, dist=.35)]

if __name__ == '__main__': run({'hh_trike': (hh_trike, Q(.95, .28)), 'hh_sign': (hh_sign, {'q': V((1.8, 1.9, 7.8), (0, 1.75, 0), 38)})})

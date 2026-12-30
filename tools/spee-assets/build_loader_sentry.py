"""P-5000 Power Loader and UA 571-C sentry gun. The loader follows the side drawing of the Colonial Marines technical manual
(fig. 5.2, 573 px per metre so that the pilot's eyes sit where the game puts the camera); widths and paint from film frames.
The sentry follows the film frames where two of them stand in the service tunnel."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from build_apc import hull, plate, bar, bolts, text, join, finish
from build_dropship import mirror_fast

import lib
_bevel, _cyl, _lathe = lib.bevel, lib.cyl, lib.lathe
def _n(r, n): return min(n, 10 if r < .014 else 12 if r < .03 else 18 if r < .055 else 24 if r < .09 else 32)
def _b(o, w=.01, seg=2, angle=35): return _bevel(o, w, 1 if w <= .0085 else seg, angle)     # one step is enough on small edges
lib.bevel = _b
def cyl(name, r, h, slot, pos=(0, 0, 0), rot=(0, 0, 0), n=32, r2=None, bev=0, axis='y'): return _cyl(name, r, h, slot, pos, rot, n if n < 9 else _n(max(r, r2 or 0), n), r2, bev, axis)
def lathe(name, prof, slot, pos=(0, 0, 0), rot=(0, 0, 0), n=40, axis='y', scale=(1, 1, 1)): return _lathe(name, prof, slot, pos, rot, _n(max(q[0] for q in prof), n), axis, scale)

K = 573
def zy(p): return ((1200 - p[0]) / K, (1790 - p[1]) / K)
def at(x, p): z, y = zy(p); return Vector((x, y, z))
def slab(name, px, x, w, slot='yellow', bev=.012): return prism(name, [zy(p) for p in px], w, slot, pos=(x, 0, 0), bev=bev)
def disc(name, x, p, r, w, slot='yellow', bev=.008, n=40): return cyl(name, r / K, w, slot, at(x, p), axis='x', n=n, bev=bev)
def pipe(name, x, pts, r, slot='rubber', n=7):
    P = [at(q[2] if len(q) > 2 else x, q) for q in pts]; F = []
    for i in range(len(P) - 1):
        a, b, c, d = [P[max(0, min(len(P) - 1, i + j))] for j in (-1, 0, 1, 2)]
        for k in range(4): u = k / 4; F.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    F.append(P[-1]); return tube(name, F, r, slot, n, 0)
def rod(name, a, b, r, slot, n=20, bev=.005):
    a, b = Vector(a), Vector(b); o = cyl(name, r, (b - a).length, slot, axis='z', n=n, bev=bev); o.matrix_world = Matrix.Translation((a + b) / 2) @ (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def stripes(x, quad, n, side=1, lean=.8, slot='dark', off=.003):
    """Diagonal hazard bars laid on a flat side; quad: four drawing points (top left, top right, bottom right, bottom left)."""
    a, b, c, d = [at(x + side * off, q) for q in quad]; out = []
    for i in range(n):
        u0, u1 = (i + .1) / n, (i + .55) / n; s = lean / n; f = lambda u, v: a.lerp(b, min(1, max(0, u))).lerp(d.lerp(c, min(1, max(0, u))), v)
        out.append(plate('hz', [f(u0 + s, 0), f(u1 + s, 0), f(u1, 1), f(u0, 1)], .004, slot, 0))
    return out
def dial(x, p, r, s=1):
    """Round cap with a raised rim, a half-moon and two slots."""
    c = at(x, p); r /= K; o = [lathe('dl', [(r * .78, 0), (r, 0), (r, .014), (r * .92, .02), (r * .78, .008)], 'yellow', c, (0, 0, 0 if s > 0 else math.pi), axis='x', n=40)]
    V = [c + Vector((s * .004, r * .55 * math.sin(a), r * .55 * math.cos(a))) for a in [i / 14 * math.pi for i in range(15)]]; o.append(plate('dm', V, .008, 'hull2', 0))
    o.append(box('dt', (.02, r * .22, r * .5), 'red', c + Vector((s * .004, -r * .12, 0)), bev=.003))
    for q in (-1, 1): o.append(box('ds', (.014, r * .14, r * .34), 'dark', c + Vector((s * .004, -r * .45, q * r * .5)), (q * .7, 0, 0), bev=.002))
    o.append(bolts('db', [c + Vector((s * .014, r * .87 * math.cos(a), r * .87 * math.sin(a))) for a in [i * .7854 for i in range(8)]], (s, 0, 0), .007, 'steel', .008)); return o

LX, AX = .43, .66                          # leg and arm planes
def leg():
    # Keep the authored surfaces, but separate them at their visible hinge axes.
    parts = {k: [] for k in ('foot', 'shin', 'thigh', 'knee_barrel', 'knee_piston', 'ankle_barrel_inner', 'ankle_piston_inner', 'ankle_barrel_outer', 'ankle_piston_outer')}
    P = parts['foot']; add = P.append; x, w = LX, .2; o = x + w / 2
    foot = [(1120, 1640), (1190, 1655), (1225, 1745), (1340, 1745), (1430, 1655), (1520, 1655), (1495, 1735), (1420, 1790), (1085, 1790), (1040, 1715)]
    add(slab('ft', foot, x, .34)); add(slab('ftt', [(1130, 1628), (1180, 1640), (1195, 1660), (1110, 1660)], x, .3, bev=.006))
    for s in (-1, 1): P.extend(stripes(x + s * .17, [(1125, 1665), (1200, 1690), (1225, 1770), (1075, 1770)], 4, s, 1.0)); P.extend(stripes(x + s * .17, [(1432, 1672), (1508, 1672), (1485, 1735), (1400, 1735)], 3, s, .9)); add(slab('tr', [(1080, 1780), (1430, 1780), (1420, 1794), (1085, 1794)], x + s * .1, .1, 'dark', .003))
    for k in range(9): add(slab('td', [(1105 + k * 36, 1772), (1120 + k * 36, 1772), (1120 + k * 36, 1796), (1105 + k * 36, 1796)], x, .36, 'rubber', .003))
    for q0, q1 in (((1118, 1642), (1042, 1713)), ((1040, 1718), (1084, 1788))):
        for k in range(4): a = -.15 + k * .08; m = 1 if q0[1] < 1700 else -1; sk = .035 * m; f = Vector((0, .002, .003)); add(plate('tz', [at(x + a + sk, q0) + f, at(x + a + .04 + sk, q0) + f, at(x + a + .04 - sk * 0, q1) + f, at(x + a, q1) + f], .004, 'dark', 0))
    add(disc('an', x, (1340, 1655), 86, .28)); P.extend(dial(x + .14, (1340, 1655), 80)); P.extend(dial(x - .14, (1340, 1655), 80, -1)); add(disc('an2', x, (1340, 1655), 30, .34, 'steel'))
    P = parts['shin']; add = P.append
    shin = slab('sh', [(1165, 1130), (1390, 1130), (1455, 1340), (1487, 1470), (1420, 1615), (1270, 1625), (1262, 1560), (1185, 1480), (1145, 1410), (1175, 1370)], x, w, bev=0)
    for q in ([(1190, 1155), (1220, 1155), (1222, 1310), (1192, 1310)], [(1234, 1200), (1256, 1212), (1258, 1305), (1236, 1305)], [(1190, 1355), (1262, 1355), (1266, 1455), (1200, 1440)]): cut(shin, slab('c', q, x, .5, 'dark', 0))
    add(bevel(shin, .012, 2)); add(slab('shc', [(1185, 1150), (1262, 1150), (1268, 1460), (1195, 1445)], x, .09, 'dark', 0))
    add(slab('shp', [(1395, 1165), (1385, 1262), (1452, 1500), (1412, 1595), (1285, 1600), (1278, 1330), (1272, 1150)], o + .008, .03, bev=.01)); add(slab('shr', [(1400, 1165), (1475, 1400), (1487, 1470), (1470, 1500), (1462, 1470), (1388, 1262)], o + .004, .02, bev=.006)); add(slab('shi', [(1385, 1165), (1452, 1500), (1412, 1595), (1285, 1600), (1278, 1150)], x - w / 2 - .006, .025, bev=.01))
    add(slab('bg', [(1318, 1302), (1390, 1302), (1396, 1348), (1318, 1355)], o + .026, .014, bev=.004)); add(slab('bg2', [(1338, 1322), (1378, 1322), (1378, 1334), (1338, 1334)], o + .036, .01, 'hull2', .002)); add(slab('lg', [(1296, 1198), (1372, 1198), (1372, 1262), (1296, 1262)], o + .025, .004, 'dark', 0)); c = at(o + .028, (1334, 1230)); add(plate('lg2', [c + Vector((0, .045 * math.sin(a), -.045 * math.cos(a))) for a in [i * .3927 for i in range(16)]], .004, 'yellow', 0)); c.x += .002
    for a, b in (((-.012, .033), (.006, .033)), ((-.012, -.033), (.006, -.033)), ((-.012, .033), (-.012, -.033)), ((.004, 0), (.045, 0))): add(bar('lg3', c + Vector((0, a[1], -a[0])), c + Vector((0, b[1], -b[0])), .012, .004, 'dark', 0, up=(1, 0, 0)))
    for q in P:
        if q.name.startswith(('lg2', 'lg3')): q['mid'], q['dir'] = list(c), [0, 0, -1]
    P.extend(text('PUL', at(o + .025, (1300, 1287)), (0, 0, -1), (0, 1, 0), .034, 'dark', w=.034, t=.009, thick=.004)); add(box('lgw', (.004, .02, .009), 'dark', at(o + .025, (1334, 1281)), bev=0))
    for q in ((1375, 1213), (1425, 1452), (1290, 1500)): add(bolts('b', [at(o + .022, q)], (1, 0, 0), .012, 'steel', .012))
    add(disc('kn', x, (1313, 1118), 76, .27)); P.extend(dial(x + .135, (1313, 1118), 74)); P.extend(dial(x - .135, (1313, 1118), 74, -1))
    P = parts['thigh']; add = P.append
    th = slab('th', [(1140, 900), (1365, 895), (1365, 1050), (1392, 1125), (1165, 1125), (1130, 1050), (1130, 960)], x, w, bev=0)
    for q in ([(1222, 942), (1268, 942), (1278, 1035), (1252, 1035)], [(1160, 945), (1204, 945), (1210, 988), (1165, 988)], [(1185, 1022), (1232, 1030), (1238, 1085), (1190, 1085)]): cut(th, slab('c', q, x, .5, 'dark', 0))
    add(bevel(th, .012, 2)); add(slab('thc', [(1150, 935), (1285, 935), (1285, 1092), (1170, 1092)], x, .09, 'dark', 0)); add(slab('thp', [(1200, 905), (1355, 905), (1352, 1048), (1262, 1048)], o + .004, .016, bev=.005)) if False else None
    for q in ((1203, 937), (1300, 965), (1230, 1008), (1305, 1028), (1250, 1058)): add(bolts('b', [at(o, q)], (1, 0, 0), .011, 'steel', .014))
    r, u = (at(0, (1338, 925)) - at(0, (1322, 1030))).normalized(), None; P.extend(text('57328', at(o + .004, (1352, 1032)), r, Vector((0, .15, 1)), .036, 'dark'))
    # Knee ram behind the leg, small ram on the ankle.
    a, b = at(x, (1385, 970)), at(x, (1500, 1348)); m = a.lerp(b, .5)
    parts['knee_barrel'].extend([rod('r1', a.lerp(b, .08), m, .046, 'yellow'), rod('r1c', m - (b - a).normalized() * .02, m + (b - a).normalized() * .015, .053, 'yellow')])
    parts['knee_piston'].append(rod('r2', m, b, .026, 'steel'))
    for p, key in ((a, 'thigh'), (b, 'shin')): parts[key].extend([cyl('pv', .05, .14, 'yellow', p, axis='x', n=24, bev=.01), cyl('pv2', .022, .17, 'steel', p, axis='x', n=16)])
    add(slab('pvb', [(1345, 930), (1392, 948), (1396, 992), (1345, 1010)], x, .07)); parts['shin'].extend([slab('pvb2', [(1440, 1320), (1510, 1325), (1508, 1372), (1465, 1400)], x, .07), box('pvr', (.1, .03, .05), 'red', b + Vector((.06, .03, .06)), bev=.004)])
    for d, key in ((-.06, 'inner'), (.06, 'outer')):
        parts['ankle_barrel_' + key].append(rod('s1', at(x + d, (1185, 1500)), at(x + d, (1205, 1585)), .022, 'yellow', 14))
        parts['ankle_piston_' + key].append(rod('s2', at(x + d, (1205, 1585)), at(x + d, (1226, 1690)), .013, 'steel', 12))
        parts['shin'].append(slab('s3', [(1165, 1478), (1200, 1460), (1215, 1500), (1180, 1522)], x + d, .03, bev=.005))
    # Boot rest for the pilot, on the inside of the shin.
    P = parts['shin']; add = P.append
    add(slab('rs', [(1005, 1390), (1018, 1390), (1050, 1415), (1170, 1402), (1198, 1480), (1170, 1530), (1045, 1482), (1003, 1425)], x - .19, .2)); add(slab('rs2', [(1048, 1405), (1060, 1385), (1066, 1412), (1168, 1398), (1168, 1410), (1050, 1424)], x - .19, .19, 'dark', .004)); P.extend(stripes(x - .09, [(1015, 1410), (1060, 1425), (1120, 1500), (1045, 1475)], 3)); add(box('rsx', (.1, .08, .1), 'yellow', at(x - .12, (1185, 1440)), bev=.012))
    for k in range(3): add(tube('st', [at(x - .3 + 0 * k, (1100 + k * 30, 1400)), at(x - .19, (1095 + k * 28, 1345)), at(x - .09, (1100 + k * 30, 1400))], .008, 'red', 6)) if k < 2 else None
    # shortcut: the flexible loops follow the thigh rigidly; use deforming hoses for a larger gait.
    P = parts['thigh']; add = P.append
    P.extend([pipe('h', x + .02, [(1435, 1022), (1500, 1010), (1590, 1050), (1650, 1010, x - .05), (1670, 900, x - .12), (1650, 800, x - .15)], .014), pipe('h', x + .02, [(1470, 1120), (1560, 1118), (1640, 1090), (1680, 980, x - .04), (1690, 860, x - .1), (1660, 760, x - .15)], .014)])
    for p in ((1435, 1022), (1470, 1120)): add(cyl('hf', .022, .05, 'steel', at(x + .02, p), axis='z', n=12, bev=.004))
    return parts

def shoulder():
    P = []; add = P.append; x, w = AX, .22; o = x + w / 2
    main = [(1420, 300), (1565, 220), (1612, 265), (1560, 485), (1622, 605), (1605, 635), (1560, 602), (1470, 575), (1185, 740), (1110, 690), (1110, 605), (1150, 580), (1395, 325)]
    b = slab('sb', main, x, w, bev=0); cut(b, slab('c', [(1435, 325), (1475, 302), (1522, 350), (1505, 408), (1425, 385)], o, .08, 'dark', 0)); add(bevel(b, .014, 2))
    add(slab('sbd', [(1435, 325), (1475, 302), (1522, 350), (1505, 408), (1425, 385)], o - .035, .01, 'dark', 0)); add(slab('sbe', [(1430, 335), (1448, 322), (1515, 390), (1502, 402)], o - .012, .03, bev=.006)); add(disc('sbf', o - .015, (1462, 355), 14, .04, 'steel'))
    # Raised side skin with a stepped lower edge, as pressed metal.
    add(slab('sk', [(1408, 335), (1420, 400), (1505, 425), (1555, 480), (1465, 470), (1395, 515), (1350, 505), (1212, 622), (1205, 690), (1188, 722), (1125, 662), (1125, 610), (1160, 588)], o + .006, .026, bev=.009)); add(slab('sk2', [(1560, 232), (1598, 262), (1560, 420), (1532, 350), (1480, 290)], o + .004, .02, bev=.007)); add(slab('sk3', [(1220, 635), (1360, 520), (1395, 530), (1462, 485), (1540, 580), (1470, 562), (1220, 700)], o + .002, .014, bev=.006))
    P.extend(stripes(o + .014, [(1545, 252), (1592, 262), (1582, 300), (1552, 285)], 2, 1, .3))
    c = at(o + .02, (1385, 483)); add(lathe('rg', [(.02, 0), (.038, 0), (.038, .008), (.03, .012), (.02, .005)], 'yellow', c, axis='x', n=28)); add(slab('pl', [(1395, 415), (1410, 400), (1462, 435), (1455, 465), (1435, 462)], o + .026, .02, bev=.006)); add(disc('pl1', o + .034, (1410, 425), 10, .02, 'steel')); add(disc('pl2', o + .034, (1444, 446), 14, .02, 'red'))
    add(slab('bk', [(1168, 600), (1210, 550), (1236, 572), (1192, 624)], o + .024, .02, bev=.006)); add(slab('bk1', [(1190, 598), (1212, 572), (1222, 582), (1200, 608)], o + .034, .012, 'dark', .002)); add(slab('bk2', [(1172, 645), (1190, 640), (1198, 680), (1180, 686)], o + .022, .02, bev=.005))
    r = (at(0, (1350, 535)) - at(0, (1230, 640))).normalized(); P.extend(text('S-7328', at(o + .01, (1232, 655)), r * 1, Vector((0, .66, .75)), .05, 'dark', thick=.004))
    # Bay number on the rear of the plate.
    d, u = Vector((0, -.7071, -.7071)), Vector((0, .7071, -.7071)); c = at(o + .02, (1492, 500)); V = lambda a, b: c + d * a + u * b
    add(plate('np', [V(-.055, -.075), V(.055, -.075), V(.055, .08), V(-.055, .08)], .02, 'yellow', .003)); F = c + Vector((.011, 0, 0)); P.extend(text('4', F - d * .03 - u * .047, d, u, .1, 'dark', w=.06, t=.017, thick=.004))
    for b0 in (.064, -.066): P.append(plate('nw', [F + d * a + u * (b0 + b) for a, b in ((-.045, -.004), (.045, -.004), (.045, .004), (-.045, .004))], .004, 'dark', 0))
    for q in ((1310, 425), (1375, 612), (1278, 668), (1562, 372), (1545, 428), (1150, 625)): add(bolts('b', [at(o + .012, q)], (1, 0, 0), .011, 'steel', .014))
    add(disc('pv', x, (1577, 592), 26, .28)); add(disc('pv2', x, (1577, 592), 13, .31, 'dark')); add(disc('tp', x, (1655, 365), 30, .2)); add(slab('tpb', [(1590, 290), (1620, 300), (1690, 390), (1660, 400), (1595, 350)], x, .1)); 
    # Back ram and the diagonal arm ram.
    a, b = at(x, (1655, 365)), at(x - .02, (1712, 930)); add(rod('br', a.lerp(b, .1), a.lerp(b, .6), .058, 'yellow')); add(rod('br1', a.lerp(b, .1), a.lerp(b, .2), .068, 'yellow')); add(rod('br2', a.lerp(b, .58), a.lerp(b, .94), .032, 'steel')); add(rod('br3', a.lerp(b, .57), a.lerp(b, .62), .064, 'yellow')); add(rod('br0', a, a.lerp(b, .12), .03, 'steel')); add(box('brf', (.16, .05, .16), 'yellow', b + Vector((0, -.01, 0)), bev=.01))
    a, b = at(x + .02, (1577, 592)), at(x + .02, (1250, 868)); add(rod('ar', a, a.lerp(b, .35), .026, 'steel')); add(rod('ar1', a.lerp(b, .33), a.lerp(b, .9), .055, 'yellow')); add(rod('ar2', a.lerp(b, .3), a.lerp(b, .38), .066, 'yellow')); add(rod('ar3', a.lerp(b, .86), b, .07, 'yellow')); add(rod('arr', a.lerp(b, .5), a.lerp(b, .72), .0565, 'red'))
    P.extend([pipe('h', x, [(1690, 430, x + .07), (1695, 520, x + .08), (1640, 650), (1560, 700, x - .06), (1510, 690, x - .12)], .016), pipe('h', x, [(1470, 770, x + .06), (1560, 720, x + .1), (1640, 640, x + .06), (1700, 740), (1690, 860, x - .08), (1580, 960, x - .1), (1460, 900, x - .06), (1440, 800, x - .1)], .016), pipe('h', x, [(1350, 860, x + .08), (1420, 820, x + .12), (1500, 880, x + .06), (1590, 945), (1680, 860, x - .08), (1660, 700, x - .16), (1580, 670, x - .2)], .016), pipe('h', x, [(1360, 850, x + .05), (1430, 830, x + .07), (1480, 760, x), (1580, 740, x - .1), (1640, 780, x - .2)], .014), pipe('h', x, [(1730, 760, x + .02), (1720, 830, x + .06), (1660, 820, x), (1600, 770, x - .1), (1540, 730, x - .2)], .016)]); return P

def arm():
    """Forearm and claw: turn about the elbow."""
    P = []; add = P.append; x, w = AX, .2; o = x + w / 2
    f = slab('fa', [(655, 655), (700, 640), (735, 617), (990, 640), (1065, 655), (1110, 638), (1165, 662), (1182, 715), (1168, 768), (1240, 850), (1238, 885), (1210, 890), (1130, 800), (1065, 778), (735, 817), (690, 795), (655, 780)], x, w, bev=0)
    for s in (-1, 1): cut(f, slab('c', [(845, 690), (1055, 690), (1055, 750), (845, 750)], x + s * w / 2, .03, 'yellow', 0)); P.extend(stripes(x + s * (w / 2 - .015), [(848, 692), (1052, 692), (1052, 748), (848, 748)], 5, s, 1.6))
    add(bevel(f, .012, 2)); add(slab('fr', [(800, 672), (1110, 672), (1110, 682), (800, 682)], o + .004, .016, bev=.003)); add(slab('fr', [(800, 757), (1110, 757), (1110, 767), (800, 767)], o + .004, .016, bev=.003)); add(slab('fr', [(790, 672), (802, 672), (802, 767), (790, 767)], o + .004, .016, bev=.003))
    for y in (650, 790): add(slab('fs', [(690, y - 5), (1040, y - 5), (1040, y + 5), (690, y + 5)], x, w + .02, 'yellow', .003))
    add(disc('el', x, (1110, 710), 74, w + .05)); add(lathe('elr', [(.05, 0), (.125, 0), (.125, .008), (.112, .014), (.05, .006)], 'yellow', at(o + .024, (1110, 710)), axis='x', n=40)); add(slab('elb', [(1070, 700), (1140, 700), (1140, 735), (1070, 735)], o + .032, .022, 'dark', .006)); add(disc('elc', o + .042, (1105, 718), 12, .02, 'steel')); add(disc('ep', x, (1238, 855), 16, w + .06, 'steel'))
    add(slab('fb', [(895, 795), (1000, 780), (985, 830), (900, 815)], x, .13, bev=.008))
    # Wrist and rotating flange.
    c = at(x, (735, 717)); add(loft('wr', [[at(x, (px, 717)) + Vector((r * math.cos(a), r * math.sin(a), 0)) for a in [i / 24 * math.tau for i in range(24)]] for px, r in ((790, .085), (700, .085), (690, .078), (640, .05), (610, .07))], 'steel')); add(rod('fl', at(x, (622, 717)), at(x, (604, 717)), .145, 'yellow', 44)); add(rod('fl2', at(x, (602, 717)), at(x, (592, 717)), .135, 'yellow', 44)); add(bolts('b', [at(x, (622, 717)) + Vector((.125 * math.cos(a), .125 * math.sin(a), 0)) for a in [i * .628 for i in range(10)]], (0, 0, -1), .012, 'steel', .012))
    # Claw frame.
    for s in (-1, 1):
        g = slab('cf', [(472, 500), (440, 472), (528, 472), (590, 640), (590, 800), (528, 965), (440, 965), (472, 935)], x + s * .12, .035, bev=0)
        for q in ([(540, 550), (572, 640), (540, 640)], [(540, 685), (582, 685), (582, 745), (540, 745)], [(540, 790), (572, 790), (540, 880)]): cut(g, slab('c', q, x + s * .12, .2, 'dark', 0))
        add(bevel(g, .006, 2)); add(slab('cr', [(505, 655), (592, 655), (592, 675), (505, 675)], x + s * .145, .03, bev=.004)); add(slab('cr', [(505, 755), (592, 755), (592, 775), (505, 775)], x + s * .145, .03, bev=.004))
    add(slab('cp', [(470, 495), (528, 495), (528, 940), (470, 940)], x, .22, bev=.008)); add(slab('cp2', [(484, 510), (524, 510), (524, 922), (484, 922)], x, .27, 'hull2', .004)); add(slab('cb', [(530, 630), (594, 630), (594, 806), (530, 806)], x, .2, bev=.008)); add(rod('cs', at(x, (445, 480)), at(x, (445, 955)), .016, 'steel'))
    for y, sg in ((0, 1), (1, -1)):
        T = [(50, 540), (50, 557), (465, 557), (465, 500), (415, 500), (360, 520), (290, 527)]; T = T if y == 0 else [(px, 1435 - py) for px, py in T]
        for s in (-1, 1):
            add(slab('ti', T, x + s * .085, .07, bev=.006)); q = [(60, 541), (300, 530), (300, 554), (60, 554)]; q = q if y == 0 else [(px, 1435 - py) for px, py in q]; P.extend(stripes(x + s * .12, q, 6, s, .8)); 
            for k in range(9): px = 62 + k * 13; add(slab('te', [(px, 557), (px + 10, 557), (px + 5, 573)] if y == 0 else [(px, 878), (px + 10, 878), (px + 5, 862)], x + s * .085, .064, 'steel', 0))
        add(slab('tb', [(415, 492), (475, 492), (475, 560), (415, 560)] if y == 0 else [(415, 943), (475, 943), (475, 875), (415, 875)], x, .28, bev=.008)); add(cyl('tn', .026, .05, 'steel', at(x, (445, 468 if y == 0 else 968)), n=6)); add(box('hb', (.07, .06, .05), 'yellow', at(x + .06, (572, 570 if y == 0 else 860)), bev=.006))
    P.extend([pipe('h', x, [(585, 571, x + .06), (625, 571, x + .07), (680, 650, x + .13), (735, 780, x + .13), (830, 800, x + .13), (930, 775, x + .13), (1020, 775, x + .1)], .014), pipe('h', x, [(585, 860, x + .06), (640, 870, x + .06), (720, 935, x + .03), (830, 940), (930, 890), (1000, 820, x + .04)], .014), pipe('h', x, [(1010, 815, x + .04), (1090, 860, x + .08), (1200, 905, x + .12), (1300, 905, x + .12)], .016)])
    for p in ((625, 571), (625, 862)): add(rod('hf', at(x + .06, (580, p[1])), at(x + .06, p), .02, 'steel', 12))
    add(bolts('b', [at(o + .002, q) for q in ((720, 665), (770, 700), (770, 740), (1030, 662))], (1, 0, 0), .01, 'steel', .012)); return P

def spine():
    P = []; add = P.append
    # Back frame: side plates, padded back rest, pump block.
    for s in (-1, 1):
        x = s * .3; add(slab('bf', [(1235, 380), (1400, 325), (1540, 330), (1480, 600), (1440, 720), (1455, 900), (1180, 905), (1210, 760), (1330, 690), (1330, 640), (1225, 520)], x, .05)); add(slab('jo', [(1290, 640), (1450, 560), (1480, 690), (1400, 760), (1300, 740)], s * .43, .24)); add(disc('hj', s * .36, (1290, 830), 80, .2)); add(disc('hj2', s * .46, (1290, 830), 50, .06, 'steel'))
        add(slab('hp', [(1200, 800), (1390, 790), (1400, 905), (1190, 905)], s * .4, .16)); add(slab('sa', [(1420, 330), (1560, 300), (1580, 420), (1470, 470)], s * .45, .24, bev=.02))
        # Head block and cage.
        add(slab('hb', [(1218, 190), (1312, 190), (1415, 298), (1398, 325), (1272, 375), (1218, 375)], s * .27, .06)); 
        for q in ([(1284, 255), (1306, 255), (1308, 292), (1284, 288)], [(1318, 255), (1342, 262), (1342, 298), (1318, 293)], [(1352, 268), (1395, 298), (1352, 300)]): add(slab('hw', q, s * .303, .008, 'dark', 0))
        add(slab('hs', [(1238, 245), (1270, 245), (1270, 375), (1238, 375)], s * .31, .05, bev=.006)); pts = [(1218, 218), (1150, 216), (1085, 218), (1040, 245), (975, 312), (956, 345), (954, 460), (956, 590), (985, 625), (1060, 650)]
        add(pipe('cg', s * .27, pts, .028, 'yellow', 12)); add(pipe('cg2', s * .27, [(956, 337), (1050, 337), (1220, 337)], .022, 'yellow', 12)); add(rod('pad', at(s * .27, (1052, 337)), at(s * .27, (1214, 337)), .042, 'dark', 24, .012)); add(pipe('wi', s * .3, [(1218, 205), (1085, 202), (1035, 230), (965, 305), (940, 345), (940, 560), (975, 640)], .008, 'rubber', 6))
        for q in ((1160, 212), (1010, 275), (954, 420), (954, 540)): add(cyl('tie', .032, .012, 'rubber', at(s * .27, q), (0 if q[0] < 1000 else 1.57, 0, 0), n=14))
        for k in range(3): add(cyl('ant', .009 + .004 * (k == 0), .1, 'dark', at(s * .22, (1430, 290 - 30 - k * 57)), n=10)) 
        add(cyl('antb', .024, .09, 'yellow', at(s * .22, (1430, 285)), n=16, bev=.005)); add(cyl('ant2', .02, .1, 'yellow', at(s * .22, (1430, 125)), n=14, r2=.011)); add(cyl('ant3', .013, .2, 'dark', at(s * .22, (1430, 205)), n=12)); add(cyl('ant4', .004, .09, 'steel', at(s * .22, (1430, 82)), n=8))
        # Hand grips on the cage uprights.
        add(rod('gr', at(s * .31, (930, 565)), at(s * .31, (930, 635)), .02, 'rubber', 16)); add(cyl('gt', .013, .02, 'red', at(s * .31, (930, 558)), n=12)); add(box('gb', (.05, .03, .06), 'yellow', at(s * .29, (945, 640)), bev=.006))
        P.extend([pipe('h', 0, [(1540, 720, s * .25), (1620, 660, s * .3), (1690, 720, s * .28), (1700, 850, s * .2), (1620, 940, s * .15), (1540, 900, s * .1)], .016), pipe('h', 0, [(1560, 750, s * .2), (1640, 720, s * .24), (1670, 820, s * .2), (1600, 890, s * .1)], .014)])
    for y0, sl in ((560, 'yellow'), (612, 'yellow')): add(rod('cb', at(-.27, (956, y0)), at(.27, (956, y0)), .022, sl, 14))
    add(rod('cb', at(-.27, (985, 300)), at(.27, (985, 300)), .026, 'yellow', 14)); add(rod('cb', at(-.27, (1150, 216)), at(.27, (1150, 216)), .02, 'yellow', 14))
    # Wire guard over the pilot's head.
    for k in range(13): add(plate('wg', [at(-.24, (1160 + k * 0 - k * 0, 214)) + Vector((k * .04, 0, 0)), at(-.24, (1215, 214)) + Vector((k * .04, 0, 0)), at(-.236, (1215, 214)) + Vector((k * .04, 0, 0)), at(-.236, (1160, 214)) + Vector((k * .04, 0, 0))], .004, 'gun', 0))
    for k in range(4): add(box('wg2', (.5, .004, .004), 'gun', at(0, (1165 + k * 14, 214)), bev=0))
    add(slab('ht', [(1218, 190), (1312, 190), (1400, 290), (1390, 310), (1300, 225), (1218, 225)], 0, .54)); add(slab('hbk', [(1262, 225), (1380, 300), (1300, 370), (1262, 370)], 0, .5, 'dark', .01)); add(slab('hr', [(1218, 270), (1245, 262), (1262, 300), (1262, 380), (1225, 380)], 0, .3, 'rubber', .02))
    add(slab('br', [(1240, 400), (1300, 385), (1330, 560), (1300, 860), (1235, 860), (1250, 560)], 0, .5, 'dark', .025)); add(slab('bp', [(1300, 370), (1520, 320), (1500, 600), (1440, 720), (1450, 880), (1300, 880), (1330, 560)], 0, .54, bev=.02))
    for s in (-1, 1): add(slab('hns', [(1232, 400), (1242, 400), (1252, 560), (1238, 760), (1228, 760), (1238, 560)], s * .12, .05, 'web' if False else 'rubber', .004))
    add(slab('pk', [(1215, 880), (1450, 880), (1430, 960), (1240, 960)], 0, .62, bev=.015)); add(slab('pm', [(1480, 660), (1560, 640), (1730, 940), (1600, 945), (1450, 700)], 0, .36, 'steel', .015)); add(slab('pm2', [(1500, 790), (1520, 780), (1610, 900), (1590, 912)], 0, .4, 'dark', .004)); add(slab('pl', [(1590, 930), (1728, 930), (1728, 945), (1590, 945)], 0, .5, bev=.004))
    for k in range(5):
        for s in (-1, 1): add(rod('ft', at(s * (.06 + .05 * (k % 2)), (1530 + k * 17, 700 + k * 24)), at(s * (.06 + .05 * (k % 2)), (1570 + k * 17, 670 + k * 24)), .017, 'brass', 10, .003))
    add(slab('eg', [(1500, 330), (1600, 300), (1640, 420), (1600, 640), (1500, 640)], 0, .34, 'yellow', .02))
    for s in (-1, 1): add(rod('ec', at(s * .215, (1560, 330)), at(s * .215, (1585, 620)), .05, 'yellow', 24, .01)); add(rod('ec2', at(s * .215, (1562, 350)), at(s * .215, (1565, 385)), .053, 'dark', 24, .003))
    for k in range(7): add(box('ev', (.28, .012, .02), 'dark', at(0, (1627 - k * 4, 440 + k * 26)), bev=0))
    add(box('bb', (.2, .03, .16), 'yellow', at(0, (1265, 186)), bev=.008)); add(slab('bbx', [(1225, 176), (1308, 176), (1308, 190), (1225, 190)], 0, .17, 'dark', .004)); return P

def loader():
    reset(); legs, shoulders, A = leg(), shoulder(), arm()
    R = [mirror_fast(o) for o in shoulders]; B = [mirror_fast(o) for o in A]
    # Sibling parts use absolute rest pivots, as expected by machine-models.mjs.
    pivots = {'thigh': at(LX, (1290, 830)), 'shin': at(LX, (1313, 1118)), 'foot': at(LX, (1340, 1655)),
              'knee_barrel': at(LX, (1385, 970)), 'knee_piston': at(LX, (1500, 1348))}
    for d, key in ((-.06, 'inner'), (.06, 'outer')):
        pivots['ankle_barrel_' + key] = at(LX + d, (1185, 1500))
        pivots['ankle_piston_' + key] = at(LX + d, (1226, 1690))
    raw = [(join(spine() + shoulders + R, 'b', False), 'body', Vector((0, 0, 0))),
           (join(A, 'a', False), 'arm_l', at(AX, (1110, 710))),
           (join(B, 'r', False), 'arm_r', at(-AX, (1110, 710)))]
    for key, objects in legs.items():
        right = [mirror_fast(o) for o in objects]; p = pivots[key]
        raw.extend([(join(objects, key + '_l', False), key + '_l', p), (join(right, key + '_r', False), key + '_r', Vector((-p.x, p.y, p.z)))])
    # AO is baked against every rest surface before any mesh is rebased to its hinge.
    # finish() mutates its mesh, so freeze the blockers while the parts are processed.
    blockers = [o.copy() for o, _, _ in raw]
    out = []
    for i, (o, name, p) in enumerate(raw):
        out.append(finish([o], name, p, [q for j, q in enumerate(blockers) if j != i], floor=0, dist=.35 if name.startswith('arm_') else .45, rays=32 if name.startswith('arm_') else 28))
    for q in blockers: bpy.data.objects.remove(q)
    bc = lathe('beacon', [(.02, 0), (.07, 0), (.072, .01), (.068, .1), (.06, .118), (.02, .122)], 'lamp', at(0, (1267, 178)), n=36)
    out.append(finish([bc], 'beacon', at(0, (1267, 178)), dist=.05))
    for side, s in (('l', 1), ('r', -1)):
        for key, pos, parent in (('grip', at(s * .31, (930, 600)), 'body'), ('bootrest', at(s * (LX - .19), (1108, 1412 - (1108 - 1066) * 14 / 102)), 'shin_' + side)):
            q = bpy.data.objects.new(key + '_' + side, None); bpy.context.collection.objects.link(q); q.matrix_world = Matrix.Translation(pos); q['rig_parent'] = parent; out.append(q)
    return out

def bellows(name, pts, r, slot='rubber', pitch=.015, n=11):
    """Corrugated conduit along a smooth curve."""
    P = [Vector(p) for p in pts]; F = []
    for i in range(len(P) - 1):
        a, b, c, d = [P[max(0, min(len(P) - 1, i + j))] for j in (-1, 0, 1, 2)]
        for k in range(12): u = k / 12; F.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    F.append(P[-1]); D = [0]
    for a, b in zip(F, F[1:]): D.append(D[-1] + (b - a).length)
    m = max(2, int(D[-1] / pitch)) * 2; R = []; j = 0; up = None
    for i in range(m + 1):
        s = D[-1] * i / m
        while j < len(D) - 2 and D[j + 1] < s: j += 1
        u = (s - D[j]) / max(1e-6, D[j + 1] - D[j]); p = F[j].lerp(F[j + 1], u); d = (F[j + 1] - F[j]).normalized(); up = (up - d * up.dot(d)).normalized() if up else d.orthogonal().normalized(); q = d.cross(up); rr = r * (1 if i % 2 else .84); R.append([p + (up * math.cos(a) + q * math.sin(a)) * rr for a in [k / n * math.tau for k in range(n)]])
    o = loft(name, R, slot); o.data.shade_smooth(); return o

def sentry():
    reset(); Y = .62; H = []; add = H.append       # Y: top of the fixed plate; the head turns above it
    # Turning stand: upper plate, gusset, post, two armoured conduits.
    add(lathe('pt', [(.03, 0), (.128, 0), (.13, .004), (.13, .034), (.124, .038), (.03, .038)], 'hull', (0, Y, 0), n=48)); add(prism('gs', [(-.105, .038), (.105, .038), (.1, .05), (.03, .135), (-.03, .135), (-.1, .05)], .014, 'hull', 'z', (0, Y, 0), bev=.004)); add(prism('gs2', [(-.08, .038), (.08, .038), (.03, .125), (-.03, .125)], .014, 'hull', 'x', (0, Y, 0), bev=.004)); add(cyl('po', .024, .22, 'hull', (0, Y + .14, 0), n=24)); add(cyl('po2', .031, .04, 'hull', (0, Y + .13, 0), n=24, bev=.004))
    for q in ([(-.085, Y + .04, .03), (-.112, Y + .055, .04), (-.118, Y + .11, .045), (-.11, Y + .2, .04)], [(.115, Y + .04, .03), (.118, Y + .06, .04), (.085, Y + .12, .045), (.07, Y + .2, .04)]): add(bellows('cd', q, .034))
    c = Y + .37                                       # bore height
    # Cradle: notched front plate, trays, gun body offset to the right with the barrel jacket.
    add(prism('cr', [(-.14, .19), (.035, .19), (.032, .325), (-.03, .262), (-.09, .262), (-.145, .285)], .02, 'steel', 'z', (0, Y, .1), bev=.004)); add(box('cb', (.2, .03, .34), 'hull2', (-.045, Y + .205, -.05), bev=.006)); add(box('cs', (.016, .15, .3), 'hull2', (.04, Y + .27, -.05), bev=.005))
    add(hull('bx', [(x, c + y, z) for x, y in ((-.18, -.068), (-.02, -.068), (-.02, .05), (-.045, .078), (-.155, .078), (-.18, .05)) for z in (-.3, .16)], 'hull', .007)); add(prism('sh', [(-.082, -.086), (.075, -.086), (.075, -.02), (.062, .075), (-.082, .075)], .13, 'hull', 'z', (-.1, c, .17), bev=.008)); add(box('shi', (.125, .12, .02), 'dark', (-.105, c - .004, .235), bev=.006)); add(box('shr', (.14, .012, .05), 'gun', (-.105, c - .066, .25), bev=.004))
    j = lathe('bj', [(.03, .16), (.046, .16), (.046, .25), (.04, .255), (.04, .46), (.034, .47), (.034, .49), (.03, .49)], 'gun', (-.105, c, 0), axis='z', n=28); add(j)
    for k in range(6):
        for q in range(4): a = k * math.tau / 6 + q * .26; add(box('sl', (.012, .004, .034), 'dark', (-.105 + .0395 * math.cos(a), c + .0395 * math.sin(a), .285 + q * .048), (0, 0, a - math.pi / 2), bev=0))
    add(lathe('mz', [(.018, .485), (.036, .485), (.044, .5), (.05, .54), (.043, .54), (.03, .51), (.018, .505)], 'gun', (-.105, c, 0), axis='z', n=28))
    for k in range(6): a = k * math.tau / 6; add(box('mn', (.014, .008, .022), 'gun', (-.105 + .05 * math.cos(a), c + .05 * math.sin(a), .532), (0, 0, a - math.pi / 2), bev=.002))
    add(cyl('bo', .016, .02, 'dark', (-.105, c, .497), axis='z', n=16)); add(cyl('bt', .04, .1, 'gun', (-.1, c, -.35), axis='z', n=24, bev=.008)); add(box('bs', (.07, .08, .06), 'gun', (-.1, c, -.42), bev=.012))
    # Right flap, and the riveted armour box that hides the feed on the left.
    add(hull('fp', [(x, Y + y, z) for x, y, z in ((-.235, .335, .17), (-.225, .335, .17), (-.235, .2, .17), (-.225, .2, .17), (-.235, .335, -.1), (-.225, .335, -.1), (-.235, .19, -.1), (-.225, .19, -.1))], 'hull', .003)); add(hull('fp2', [(x, Y + y, z) for x, y in ((-.236, .2), (-.226, .205), (-.16, .135), (-.155, .143)) for z in (.16, -.1)], 'hull', .003)); add(box('fpb', (.06, .02, .1), 'hull2', (-.2, Y + .325, .02), bev=.004))
    add(prism('ab', [(.05, .455), (.186, .45), (.184, .175), (.17, .17), (.088, .172), (.075, .185)], .3, 'hull', 'z', (0, Y, -.0), bev=.008)); add(prism('ab2', [(.057, .447), (.18, .442), (.178, .182), (.095, .182), (.083, .19)], .012, 'hull', 'z', (0, Y, .155), bev=.004)); add(bolts('b', [(x, Y + y, .16) for x, y in ((.07, .43), (.12, .43), (.17, .43), (.08, .33), (.17, .33), (.09, .23), (.17, .23), (.1, .195), (.165, .195))], (0, 0, 1), .005, 'steel', .005)); add(box('abl', (.03, .02, .05), 'steel', (.06, Y + .21, .11), bev=.004))
    # Drum: C-shaped ammunition magazine with ribs, on its tray.
    D = Vector((.255, Y + .315, .02)); R0, R1 = .068, .118; A = [-.62 * math.pi + i / 22 * 1.3 * math.pi for i in range(23)]
    add(loft('dr', [[D + Vector((r * math.cos(a), r * math.sin(a), z)) for r, z in ((R0, -.05), (R0, .05), (R0 + .006, .056), (R1 - .008, .056), (R1, .048), (R1, -.048), (R1 - .008, -.056), (R0 + .006, -.056))] for a in A], 'hull', smooth=False)); add(cyl('dr1', .066, .08, 'steel', D, axis='z', n=36, bev=.004)); add(cyl('dr2', .07, .06, 'dark', D, axis='z', n=36))
    for i in range(9): a = -.5 * math.pi + i * .4; q = D + Vector((.099 * math.cos(a), .099 * math.sin(a), .057)); add(box('drr', (.03, .006, .006), 'hull', q, (0, 0, a), bev=.002))
    add(hull('drt', [(x, Y + y, z) for x, y in ((.18, .19), (.32, .19), (.335, .21), (.18, .215)) for z in (-.05, .07)], 'hull', .005)); add(box('drb', (.055, .06, .02), 'steel', (.205, Y + .165, .05), bev=.004)); add(box('drc', (.04, .05, .06), 'gun', (.19, Y + .43, .02), bev=.006))
    top = len(H)
    # Sensor head: hump with its front window, camera rail, big search dome beside a smaller one, box on top.
    add(hull('hu', [(x, Y + y, z) for x, y in ((-.11, .47), (-.11, .51), (-.085, .53), (.02, .53), (.045, .51), (.045, .47)) for z in (.08, -.12)], 'gun', .006)); add(box('huw', (.06, .042, .012), 'glass', (-.045, Y + .502, .083), bev=.003)); add(box('ra', (.13, .03, .16), 'gun', (.075, Y + .53, -.01), bev=.006)); add(box('ra2', (.16, .016, .1), 'gun', (.08, Y + .555, .0), bev=.004)); add(box('ra3', (.03, .06, .05), 'gun', (.13, Y + .5, -.02), bev=.005)); add(box('ra4', (.04, .04, .05), 'gun', (.15, Y + .49, .03), bev=.005))
    add(cyl('ne', .02, .05, 'gun', (.07, Y + .58, 0), n=16)); add(lathe('do', [(.0005, .075), (.022, .072), (.043, .062), (.06, .046), (.07, .026), (.073, .0), (.073, -.05), (.066, -.06), (.03, -.062)], 'glass', (.02, Y + .635, .04), axis='z', n=40)); add(lathe('dor', [(.07, -.02), (.0775, -.02), (.0775, .004), (.07, .004)], 'gun', (.02, Y + .635, .04), axis='z', n=40))
    add(lathe('d2', [(.0005, .05), (.017, .047), (.033, .036), (.043, .02), (.046, .0), (.046, -.07), (.03, -.075)], 'glass', (.135, Y + .64, .03), axis='z', n=32)); add(lathe('d2r', [(.044, -.03), (.052, -.03), (.052, -.012), (.044, -.012)], 'gun', (.135, Y + .64, .03), axis='z', n=32)); add(box('sb', (.1, .06, .12), 'gun', (.065, Y + .7, -.03), bev=.006)); add(box('sb2', (.13, .1, .06), 'gun', (.075, Y + .63, -.06), bev=.008)); add(cyl('led', .005, .008, 'red', (.1, Y + .705, .033), axis='z', n=10)); add(tube('wi', [(.1, Y + .7, -.09), (.13, Y + .68, -.14), (.11, Y + .55, -.16), (.05, Y + .48, -.12)], .005, 'rubber', 6))
    for o in H[top:]: o.matrix_world = Matrix.Translation((0, -.038, 0)) @ o.matrix_world
    add(bellows('cd3', [(-.02, Y + .2, -.12), (.01, Y + .12, -.13), (.03, Y + .04, -.08)], .016, pitch=.013, n=8))
    # Propstore's surviving MG42 prop has a slanted column, flat slotted outriggers and rectangular pads.
    # The returned camera lens is absent on that exhibit; keep the film/NECA sensor reconstruction above.
    from weapon_parts import soft
    B = []; add = B.append
    add(lathe('p2', [(.03, -.04), (.124, -.04), (.13, -.034), (.13, -.004), (.126, 0), (.03, 0)], 'hull', (0, Y, 0), n=48))
    add(cyl('nk', .062, .105, 'hull', (0, Y - .09, 0), n=32, bev=.006))
    base, neck = Vector((0, .155, .245)), Vector((0, Y - .145, 0))
    add(rod('raked_column', base, neck, .042, 'hull', 24, .004))
    add(rod('column_collar', neck.lerp(base, .09), neck.lerp(base, .26), .052, 'hull', 24, .004))
    add(cyl('elevating_boss', .049, .095, 'hull', base, axis='x', n=24, bev=.005))
    for side in (-1, 1):
        add(cyl('elevation_lock', .028, .009, 'steel', base + Vector((side * .053, 0, 0)), axis='x', n=6, bev=.003))
    def slotted_leg(name, start, end, width=.065):
        direction = end - start; length = direction.length
        outline = [(0, -width / 2), (length * .2, -width * .48), (length, -width * .23), (length, width * .23), (length * .2, width * .48), (0, width / 2)]
        slots = []
        for lo, hi in ((.17, .39), (.46, .7), (.76, .9)):
            h = width * (.27 - .13 * hi)
            slots.append([(length * lo, -h), (length * hi, -h * .8), (length * hi, h * .8), (length * lo, h)])
        leg = soft(None, outline, .022, 'hull', .001, slots, steps=2, grid=.025)
        forward = direction.normalized(); right = Vector((0, 1, 0)).cross(forward).normalized(); up = forward.cross(right)
        leg.matrix_world = Matrix(((right.x, up.x, forward.x, start.x), (right.y, up.y, forward.y, start.y), (right.z, up.z, forward.z, start.z), (0, 0, 0, 1))); add(leg)
    for side in (-1, 1):
        foot = Vector((side * .34, .018, -.36))
        slotted_leg('slotted_rear_outrigger', base + Vector((side * .025, 0, -.015)), foot)
        add(box('rectangular_foot', (.105, .018, .095), 'hull', foot - Vector((0, .009, 0)), bev=.003))
        add(rod('leg_hinge', base + Vector((side * .035, 0, -.01)), base + Vector((side * .055, 0, -.01)), .032, 'hull', 20, .003))
        add(bar('leg_brace', neck.lerp(base, .47) + Vector((side * .025, 0, 0)), base.lerp(foot, .45), .012, .012, 'hull', .002))
    front = Vector((0, .018, .43))
    for side in (-1, 1):
        add(bar('front_fork', base + Vector((side * .033, 0, .018)), front + Vector((side * .033, 0, 0)), .016, .025, 'hull', .003))
    add(box('front_foot', (.125, .018, .105), 'hull', front - Vector((0, .009, 0)), bev=.003))
    add(bar('front_crossbar', front + Vector((-.04, .035, -.035)), front + Vector((.04, .035, -.035)), .015, .015, 'hull', .002))
    # Separate tall control battery with a top handle, two bands and flexible leads, as on the prop.
    battery = Vector((.43, .22, -.16))
    add(box('battery_foot', (.2, .03, .15), 'hull', (.43, .015, -.16), bev=.003))
    add(box('battery_case', (.18, .38, .13), 'hull', battery, bev=.008))
    add(box('battery_lid', (.19, .035, .14), 'hull2', battery + Vector((0, .205, 0)), bev=.006))
    for y0 in (-.11, .11):
        add(box('battery_band', (.188, .018, .138), 'dark', battery + Vector((0, y0, 0)), bev=.002))
        add(box('battery_clasp', (.037, .025, .009), 'steel', battery + Vector((0, y0, .074)), bev=.002))
    add(tube('battery_handle', [battery + Vector((x, yy, 0)) for x, yy in ((-.065, .222), (-.055, .27), (.055, .27), (.065, .222))], .009, 'hull', 8, 0))
    add(cyl('battery_switch', .006, .01, 'red', battery + Vector((-.045, .229, .035)), n=10))
    add(box('battery_warning', (.125, .008, .001), 'yellow', battery + Vector((0, -.09, .066)), bev=0))
    add(bellows('traverse_power_lead', [(-.02, Y - .08, .02), (-.1, .37, .1), (-.06, .16, .12), (.13, .12, .02), (.32, .3, -.13), (.43, .435, -.16)], .012, pitch=.016, n=8))
    add(bellows('head_power_lead', [(-.19, Y + .22, -.12), (-.23, .6, -.15), (-.2, .38, -.2), (.09, .22, -.26), (.34, .3, -.2), (.4, .435, -.16)], .009, pitch=.014, n=8))
    b = join(B, 'b', False); h = join(H, 'h', False)
    head = finish([h], 'head', (0, Y, 0), (b,), dist=.2)
    out = [finish([b], 'stand', others=(head,), floor=0, dist=.25), head]
    # Functional markers remain in game axes and metres; the renderer attaches these siblings to the yaw head.
    for name, pos in (('barrel_pivot', (-.105, c, .1)), ('muzzle', (-.105, c, .54)), ('sensor', (.02, Y + .597, .115))):
        marker = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(marker); marker.matrix_world = Matrix.Translation(pos); out.append(marker)
    return out

if __name__ == '__main__':
    only = [a for a in sys.argv if a in ('p5000', 'ua571c')]
    if not only or 'p5000' in only:
        o = loader(); export(o, 'p5000', export_extras=True)
        if PREVIEW:
            for n, e, t, f in (('pl-side', (30, 1.55, .35), (0, 1.5, .35), 7), ('pl-34', (-4.4, 1.9, -2.6), (0, 1.5, .45), 40), ('pl-front', (.6, 1.1, 6.2), (0, 1.55, 0), 38), ('pl-film', (4.4, 1.5, 3.6), (0, 1.7, .3), 38)): render(f'{PREVIEW}/{n}.png', e, t, f, (800, 760), 14)
    if not only or 'ua571c' in only:
        o = sentry(); export(o, 'ua571c')
        if PREVIEW:
            for n, e, t, f in (('ua-film', (.75, .95, 2.5), (.03, .86, 0), 26), ('ua-side', (-3, 1.0, .1), (0, .7, 0), 30), ('ua-left', (2.0, 1.2, 1.7), (0, .7, 0), 32), ('ua-back', (1.0, 1.1, -2.5), (0, .72, 0), 30)): render(f'{PREVIEW}/{n}.png', e, t, f, (760, 900), 14)

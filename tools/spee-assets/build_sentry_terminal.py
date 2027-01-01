"""Portable single-display terminal observed in the sentry-control film frame.

References: avpcentral.com/images/sentry-gun/sentry-gun-laptop.webp and
avpcentral.com/images/sentry-gun/sentry-gun-display.webp. These perspective
frames establish the visible construction, not hidden surfaces or metre sizes.
The floor support remains a separate SPEE adapter.
Run with Blender: --python build_sentry_terminal.py -- hh_sentry_terminal.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from colony_parts import *
from build_interiors import bx, rod


def hh_sentry_terminal():
    support, case, keys = [], [], []
    bx(support, .94, .84, .64, 'adapter', 0, .45, -.015, .014)
    bx(support, .98, .04, .72, 'adapter', 0, .90, .015, .008)
    bx(support, .89, .05, .57, 'rubber', 0, .025, -.015, .006)
    # The keyboard, support and native interaction anchor are retained.
    bx(case, .78, .075, .52, 'casing', 0, .9575, .065, .012)
    bx(case, .746, .016, .48, 'casing', 0, 1.003, .065, .006)
    for x in (-.365, .365):
        bx(case, .019, .025, .48, 'rubber', x, 1.009, .065, .003)
    rod(case, 'rubber', .012, (-.37, .98, -.13), (-.47, .98, -.2), (-.48, .92, -.31), (-.5, .92, -.36), n=10)
    # The visible lower liaison is a broad enclosed carter, with thick side cheeks.
    # No exposed central spindle or separate little hinge barrels are observed.
    liaison = [(-.225, 1.005), (-.04, 1.005), (-.025, 1.025),
               (-.035, 1.105), (-.20, 1.125), (-.235, 1.095)]
    case.append(prism('liaison_housing', liaison, .755, 'casing', axis='x', bev=.007, seg=1))
    for x in (-.398, .398):
        case.append(prism('liaison_cheek', liaison, .043, 'casing', axis='x', pos=(x, 0, 0), bev=.004, seg=1))
    f = Wall((0, 1.026, -.13), (1, 0, 0), (0, 1, -.28), case)
    f.box(0, .3125, .84, .645, -.12, .012, 'casing', .009)
    # Four successive rectangles form the outer lip, the broad lower band,
    # its actual bevel, and the recessed gasket plane. The lower band is wider
    # than the side inset; uniform ring() insets would erase that distinction.
    outlines = [[(-.42,.133),(.42,.133),(.42,.635),(-.42,.635)],
                [(-.42,.133),(.42,.133),(.42,.635),(-.42,.635)],
                [(-.355,.176),(.355,.176),(.355,.568),(-.355,.568)],
                [(-.319,.196),(.319,.196),(.319,.530),(-.319,.530)]]
    depths=[.012,.072,.072,.024]
    vertices=[f.at(u,v,n) for outline,n in zip(outlines,depths) for u,v in outline]
    faces=[(q*4+i,q*4+(i+1)%4,(q+1)%4*4+(i+1)%4,(q+1)%4*4+i) for q in range(4) for i in range(4)]
    case.append(mesh('bevelled_display_surround',vertices,faces,'casing'))
    # Below that band, the solid front changes inclination before reaching
    # the existing transverse liaison. This is a face, not a strip over the UI.
    profile=[(-.01,-.12),(.133,-.12),(.133,.072),(.015,.150)]
    vertices=[f.at(u,v,n) for u in [-.42,.42] for v,n in profile]
    case.append(mesh('inclined_lower_lid_face',vertices,[(0,1,2,3),(7,6,5,4)]+[(i,(i+1)%4,(i+1)%4+4,i+4)for i in range(4)],'casing'))
    f.ring([(-.319,.196),(.319,.196),(.319,.530),(-.319,.530)], .014, .022, .035, 'rubber', .003)
    display=[]
    panel=Wall((0,1.026,-.13),(1,0,0),(0,1,-.28),display)
    panel.poly([(-.30,.213),(.30,.213),(.30,.513),(-.30,.513)],.039,.04,'screen',0)
    for row in range(5):
        for col in range(14):
            if row == 4 and 3 <= col <= 9:
                continue
            bx(keys, .039, .011, .031, 'keycap', -.294 + col * .045, 1.026 + .001 * row, .015 + row * .048, .002)
    bx(keys, .31, .011, .031, 'keycap', -.002, 1.030, .207, .002)
    bx(keys, .62, .006, .285, 'rubber', 0, 1.014, .11, .002)
    parts = [finish(support, 'support_adapter', floor=0, dist=.2),
             finish(case, 'portable_case', dist=.12), finish(keys, 'keyboard', dist=.035),
             finish(display, 'single_display', dist=.01, strength=0)]
    # finish() gives metric surface UVs; the one emissive surface needs one image.
    for obj in parts[-1:]:
        uv = obj.data.uv_layers.active
        points = [v.co for v in obj.data.vertices]
        xmin, xmax = min(v.x for v in points), max(v.x for v in points)
        ymin, ymax = min(v.y for v in points), max(v.y for v in points)
        for loop in obj.data.loops:
            p = obj.data.vertices[loop.vertex_index].co
            uv.data[loop.index].uv = ((p.x - xmin) / (xmax - xmin), (p.y - ymin) / (ymax - ymin))
    parts[0]['adaptation'] = 'SPEE floor support; not part of the filmed portable terminal'
    parts[1]['reference'] = 'Single hinged display, lower keyboard, side cable; visible film frame only'
    parts[1]['metricStatus'] = 'Project scale preserving the old interaction anchor; not a measured original prop'
    return parts


if __name__ == '__main__':
    run({'hh_sentry_terminal': (hh_sentry_terminal, {'q': ((1.1, 1.6, 2.0), (0, 1.05, 0), 35)})})

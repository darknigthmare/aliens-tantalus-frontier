#!/usr/bin/env python3
"""Replay the same six decorative placements in two modes and four viewports.

Start a new campaign with the native Node simulation and walk to both rooms.
Only the saved viewpoints are imported in Chromium. Compare the previous
standalone, the current one and a run blocking just the three new PNGs.
"""
import argparse
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
VISUAL = Path('dlc/fleuve-de-la-douleur/visual-v1')
HTML = VISUAL / 'JOUER.html'
BASE = '6bf49e217a431994c44e5ae1771ba79a31555b0c'
PREVIOUS = '6bf5678e7cfa5ac3ef3cd3dfb19670ea682fea86960d084c22094e828c417b90'
SIZES = [(1366, 768), (390, 844), (320, 568), (844, 390)]
# Placement ID, sprite ID and a player viewpoint on the continuous route.
TARGETS = [
    ('briefing-set-1', 'prop-briefing-shelf', 515),
    ('briefing-detail-1', 'prop-briefing-case', 745),
    ('armory-v09-0', 'prop-storage-cabinet', 310),
    ('armory-v09-2', 'prop-storage-cabinet', 650),
    ('armory-v09-5', 'prop-storage-cabinet', 1350),
    ('armory-v09-7', 'prop-storage-cabinet', 1720),
]
PILOT = r"""
const C = require('./dlc/fleuve-de-la-douleur/src/river-of-pain/core.js');
const saves = {};
for (const mode of ['hybrid', 'classic']) {
  const sim = new C.Simulation(C.createState('story', mode));
  const step = (input={}) => { sim.update(.04, input); sim.drain(); };
  function walk(goal) {
    const target = {x: goal.x, z: mode === 'classic' ? .7 : goal.z};
    const p = sim.s.player;
    for (let i = 0; i < 1000; i++) {
      if (C.dist(p, target) < 9) return;
      const waypoint = C.localPath(sim.collisionRoom, p, target, mode)[0] || target;
      const x = waypoint.x - p.x, z = (waypoint.z - p.z) * 600, d = Math.hypot(x, z) || 1;
      step({x: x / d, z: z / d});
    }
    throw Error('Walk interrupted at ' + sim.s.room + '/' + p.x + ' to ' + target.x);
  }
  function enter(to) {
    walk(sim.room.portals.find(p => p.to === to));
    for (let n = 0; n < 250 && sim.s.room !== to; n++) {
      if (!sim.s.work && !sim.s.passages.transit) sim.interact();
      step();
    }
    if (sim.s.room !== to) throw Error('Could not reach '+to+' from '+sim.s.room);
    for (let n = 0; n < 20; n++) step();
  }
  function capture(x) {
    walk({x,z:.7});
    for (let n = 0; n < 10; n++) step();
    const snapshot = C.parseSave(sim.save());
    snapshot.savedAt = '2026-12-15T00:00:00.000Z';
    saves[[mode,sim.s.room,x].join('-')] = JSON.stringify(snapshot);
  }
  for (const room of C.route(sim.s.room,'briefing',sim.s.character,sim.s.flags).slice(1)) enter(room);
  capture(515);
  capture(745);
  enter('armory');
  capture(310);
  capture(650);
  capture(1350);
  capture(1720);
}
process.stdout.write(JSON.stringify(saves));
"""

# Record an actual room render. A second isolated draw omits just the target
# image to check that later layers did not paint over it. The final draw
# restores the unmodified renderer before capturing the screenshot.
OBSERVE = r"""({save, id}) => {
  ROP_QA.load(save);
  const sim = ROP_APP.simulation, r = ROP_APP.renderer, ctx = r.ctx;
  const prop = r.prop, draw = ROP_SPRITES.draw, rect = ctx.fillRect, text = ctx.fillText;
  const drawImage = ctx.drawImage;
  const state = sim.save(), data = JSON.stringify(sim.room);
  const item = sim.room.props.find(p => p.id === id);
  const out = {id, room:sim.room.id, mode:sim.s.mode, calls:0, images:[], labels:[], rectangles:[]};
  if (!item || item.collidable || item.footprint) throw Error('Invalid placement '+id);
  let current = false, omit = false, record = false;
  r.prop = function(body, ...args) {
    const prior = current;
    current = body.id === id;
    if (current && record) out.calls++;
    try { return prop.call(this, body, ...args); }
    finally { current = prior; }
  };
  ctx.drawImage = function(img, ...args) {
    if (record && img.src?.endsWith('/planes/'+sim.room.id+'.png')) out.plate = true;
    return drawImage.call(this,img,...args);
  };
  ctx.fillRect = function(...args) {
    if (current && record) out.rectangles.push(args);
    return rect.apply(this, args);
  };
  ctx.fillText = function(...args) {
    if (current && record) out.labels.push(args[0]);
    return text.apply(this, args);
  };
  ROP_SPRITES.draw = function(c, entry, at) {
    if (current && omit) return true;
    const ok = draw.call(this, c, entry, at);
    if (current && record && ok) {
      const a = entry.asset, b = a.bounds, unit = a.height / b.h * at.scale;
      const x = at.x + (b.x - a.anchor.x)*unit, y = at.y + (b.y - a.anchor.y)*unit;
      const w = b.w*unit, h = b.h*unit;
      if (x < 0 || y < 0 || x+w > r.w || y+h > r.h) throw Error('Clipped '+id+' at '+r.w);
      const origin = r.project(item.x, item.z);
      out.images.push(a.id);
      out.bounds = [x,y,w,h].map(n=>+n.toFixed(3));
      out.offset = [(at.x-origin.x)/r.scale, (at.y-origin.y)/r.scale].map(n=>+n.toFixed(3));
      out.ratio = b.w / b.h;
    }
    return ok;
  };
  try {
    r.render(sim,0);
    record = true;
    r.render(sim,0);
    record = false;
    if (out.images.length) {
      const pixels = () => ctx.getImageData(...out.bounds.map(Math.floor)).data;
      const actual = pixels();
      omit = true;
      r.render(sim,0);
      const control = pixels();
      let changed = 0;
      for(let i=0; i<actual.length; i+=4) {
        if(Math.max(...[0,1,2].map(c=>Math.abs(actual[i+c]-control[i+c])))>5) changed++;
      }
      out.visible = changed;
      out.pixels = actual.length/4;
      omit = false;
    }
  } finally {
    ctx.drawImage = drawImage;
    r.prop = prop; ROP_SPRITES.draw = draw; ctx.fillRect = rect; ctx.fillText = text;
    r.render(sim,0);
  }
  out.sameSave = sim.save() === state;
  out.sameRoom = JSON.stringify(sim.room) === data;
  return out;
}"""


def digest(content):
    return sha256(content).hexdigest()


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def observe(browser, route, stage, previous, saves, output, report):
    page = browser.new_page(device_scale_factor=1, reduced_motion='reduce', locale='fr-FR')
    page.on('pageerror', lambda exc: report['errors'].append(str(exc)))
    page.clock.install(time='2026-12-15T00:00:00Z')
    page.clock.pause_at('2026-12-15T00:00:01Z')
    if stage == 'before':
        page.route(route, lambda req: req.fulfill(content_type='text/html', body=previous))
    assets = sorted({asset for _, asset, _ in TARGETS})
    if stage == 'fallback':
        for asset in assets:
            page.route('**/assets/' + asset + '.png', lambda req: req.abort())
    page.goto(route, wait_until='domcontentloaded', timeout=90000)
    registry = page.evaluate("""async () => {
      const entries = await ROP_SPRITES.settled;
      return Object.fromEntries(entries.map(e=>[e.asset.id,e.status]));
    }""")
    failed = sorted(key for key, value in registry.items() if value != 'ready')
    assert failed == (assets if stage == 'fallback' else []), (stage, failed)
    assert len(registry) == (190 if stage == 'before' else 193)
    # Both painted backgrounds are lazy-loaded by the production renderer.
    # Let the browser finish fetching them before measuring the first frame.
    for key in ('hybrid-briefing-515', 'hybrid-armory-310'):
        page.evaluate("""async save => {
          ROP_QA.load(save);
          ROP_APP.renderer.render(ROP_APP.simulation, 0);
          const backdrop = new Image();
          backdrop.src = 'planes/'+ROP_APP.simulation.room.id+'.png';
          await backdrop.decode();
        }""", saves[key])
    results = {}
    for width, height in SIZES:
        page.set_viewport_size(dict(width=width, height=height))
        for mode in ['hybrid', 'classic']:
            for ident, asset, x in TARGETS:
                room = ident.split('-')[0]
                key = f'{mode}-{room}-{x}'
                save = saves[key]
                row = page.evaluate(OBSERVE, dict(save=save, id=ident))
                assert row.get('plate') and row['sameRoom'] and row['sameSave'] and row['calls'] == 1, row
                assert row['mode'] == mode and row['room'] == room
                assert row['images'] == ([asset] if stage == 'after' else []), row
                if stage == 'after':
                    assert row['visible'] > row['pixels'] * .08, row
                    if mode == 'hybrid' and width in (1366, 390):
                        suffix = '' if x in (515, 310) else f'-{x}'
                        name = f'{room}{suffix}-{width}.png'
                        report['captures'][name] = digest(page.screenshot(path=output / name))
                else:
                    assert row['rectangles'], row
                results[width, height, mode, ident] = dict(row, save=digest(save.encode()))
        print(stage, width, 'OK', flush=True)
    page.close()
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--previous', type=Path, help='Exact PASS24 JOUER.html for a shallow checkout')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    root = ROOT / os.environ.get('ATF_BUILD_OUTPUT','dist') if args.built else ROOT
    previous = args.previous.read_bytes() if args.previous else subprocess.check_output(
        ['git', 'show', BASE + ':' + str(HTML)], cwd=ROOT)
    assert digest(previous) == PREVIOUS
    saves = json.loads(subprocess.check_output(['node', '-e', PILOT], cwd=ROOT))
    assert len(saves) == 12
    for save in saves.values():
        state = json.loads(save)['state']
        route = ['pad', 'airlock', 'concourse', 'ops', 'briefing', 'armory']
        assert state['visited'] == route[:route.index(state['room'])+1]
    report = dict(schema=1, reference=BASE, beforeSha256=PREVIOUS,
                  afterSha256=digest((root / HTML).read_bytes()),
                  method='Deux parcours depuis le départ du jeu via le moteur Node. Le pont QA de Chromium importe douze sauvegardes. Horloge figée et mouvements réduits. Un rendu témoin omet chaque image pour mesurer sa contribution au canevas.',
                  errors=[], captures={}, views=[], placements=[])
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(root / VISUAL))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        route = f'http://127.0.0.1:{server.server_port}/JOUER.html?qa'
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        after, before, fallback = [observe(browser, route, stage, previous, saves, args.output, report)
                                   for stage in ['after', 'before', 'fallback']]
        browser.close()
        server.shutdown()
    assert not report['errors'] and len(before) == len(after) == len(fallback) == 48
    for key, row in after.items():
        width, height, mode, ident = key
        assert before[key] == fallback[key], key
        assert before[key]['labels'] == row['labels'] and before[key]['save'] == row['save']
        report['views'].append(dict(width=width, height=height, before=bool(before[key]['images']),
                                    fallback=True, nativeRects=len(before[key]['rectangles']), **row))
    for ident, asset, _ in TARGETS:
        views = [v for v in report['views'] if v['id'] == ident]
        assert len(views) == 8
        report['placements'].append(dict(id=ident, room=views[0]['room'], assetId=asset,
                                         before=all(r['before'] for r in views),
                                         after=all(r['images'] == [asset] for r in views)))
    report['coverage'] = {key: sum(row[key] for row in report['placements']) for key in ('before', 'after')}
    report['coverage']['total'] = len(report['placements'])
    (args.output / 'RIVER_PROPS_PASS25_20261215.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print(report['coverage'])


if __name__ == '__main__':
    main()

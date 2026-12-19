#!/usr/bin/env python3
"""Replay individual effect events and saves from both native traversal modes."""
import argparse
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
CASES = r"""const { traverse } = require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const result = {};
for (const mode of ['HYBRID','CLASSIC']) {
  const cases = result[mode] = {};
  const run = traverse(mode, false, 'exploration', {
    fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true,
    pursuitTour: true, sensorTour: true, lightingTour: true, storageTour: true,
    observeEvents(g, events) {
      for (const event of events) {
        const id = event.type === 'hit' ? 'impact' : event.type !== 'shot' ? null :
          ['foam','flame'].includes(event.weapon) ? event.weapon : event.weapon === 'pistol' ? 'muzzle' : null;
        if (!id || cases[id]) continue;
        if (id === 'impact' && Math.abs(event.x - g.p.x) > 445) continue;
        if (id === 'foam' && !g.rs.enemies.some(a => a.kind === 'captureAdult' && a.foam > .1)) continue;
        if (g.validate(g.state)) cases[id] = {room:g.room.id, save:g.exportSave(), event};
      }
    },
  });
  if (!run.passed || run.rooms.length !== 50 || run.objectives !== 33 || Object.keys(cases).length !== 4)
    throw Error('Missing a campaign effect for ' + mode);
}
process.stdout.write(JSON.stringify(result));
"""
OBSERVER = r"""() => {
  const {game: g, renderer: r} = __sos, c = r.ctx;
  const draw = c.drawImage.bind(c);
  const round = x => Math.round(x * 1000) / 1000;
  let active, records, initial;
  // Read the native canvas matrix at the actual draw call. A frame's
  // registration can differ from its geometric centre.
  c.drawImage = function (image, ...args) {
    const id = image.src?.split('/sprites/effects/')[1]?.split('.png')[0];
    if (active && (id === active || id?.startsWith(active + '-'))) {
      const row = SoSArtPack.assets.effects[id];
      const anchor = row.groundAnchor || row.impactAnchor || row.emissionAnchor;
      const [l, t, w, h, x, y, dw, dh] = args;
      const point = (i, j) => c.getTransform().transformPoint({x:x + (i-l)*dw/w, y:y + (j-t)*dh/h});
      const p = point(...anchor);
      const corners = [point(l,t), point(l+w,t), point(l,t+h), point(l+w,t+h)];
      const inside = corners.every(a => a.x >= 0 && a.x <= r.canvas.width && a.y >= 0 && a.y <= r.canvas.height);
      const distance = (a,b) => round(Math.hypot(a.x - b.x, a.y - b.y));
      records.push({id, source:args.slice(0,4), anchor:[round(p.x),round(p.y)],
        width:distance(corners[0], corners[1]), height:distance(corners[0],corners[2]),
        alpha:round(c.globalAlpha), inside});
    }
    return draw(image, ...args);
  };
  window.loadCase = ({id,save,event}) => {
    __sos.closeAll(); __sos.freeze();
    active = null;
    // Warm up the room and let the normal room-change logic clear the
    // old presentation queue. Restore again before replaying the event.
    g.importSave(save); g.drainEvents(); __sos.updateHUD();
    r.reduced = false; r.lastRoom = null; r.resize(); r.draw(g.time, 0);
    g.importSave(save); g.drainEvents(); r.addEffect(event);
    if (r.effects.length !== 1) throw Error('Expected one recorded effect');
    active = id; initial = null;
    return {room:g.room.id, mode:g.state.presentation};
  };
  window.sample = ([frame, ticks, elapsed]) => {
    // Step clear of the cargo ramp so the last bubbles are visible.
    const move = frame === 'foam-fade' ? 50 : 0;
    for (let i=0; i<ticks; i++) {
      g.step(.05, i < move ? {left:true} : {}); g.drainEvents();
      if (move && i < move + 55) r.draw(g.time, .05);
    }
    const save = g.exportSave();
    function paint(reduced, dt) {
      records = []; r.reduced = reduced; r.draw(g.time, dt);
      if (save !== g.exportSave() || !g.validate(g.state) || g.state.failed)
        throw Error('A frame changed the save or left the native run');
      return records;
    }
    const draws = paint(false, elapsed);
    const paused = paint(false, 0);
    const reduced = paint(true, 0);
    if (JSON.stringify(draws) !== JSON.stringify(paused)) throw Error('Pause advanced a frame');
    if (draws.length !== reduced.length) throw Error('Reduced motion changed the lifetime');
    const again = paint(false,0);
    if (JSON.stringify(draws) !== JSON.stringify(again)) throw Error('Cannot restore motion on same frame');
    // The reduced-motion setting can change the player's stance. Check
    // transient phases against the first contact in the same stance.
    // Foam follows a moving actor, so project its feet at every sample.
    if (!initial && draws.length) initial = draws[0].anchor;
    let reference = initial;
    if (active === 'foam' && draws.length) {
      const actor = g.rs.enemies.find(a=>a.kind==='captureAdult');
      const p = r.pos(actor.x, g.zFor(actor));
      reference = [round(p.x*r.canvas.width/r.W), round(p.y*r.canvas.height/r.H)];
    }
    const error = draws.length ? round(Math.max(...draws[0].anchor.map((v,k)=>Math.abs(v-reference[k])))) : 0;
    if (error > .002) throw Error('Registration moved ' + error);
    return {frame, ticks, leftTicks:move, elapsed, draws, reduced, reference, error, sameSave:true, paused:true};
  };
  window.restart = () => {
    const raw = g.exportSave();
    g.importSave(raw); g.drainEvents(); r.lastRoom = null;
    return sample(['reloaded',0,0]);
  };
}
"""


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def checksum(data):
    return sha256(data).hexdigest()


def start(browser, url, report, blocked=False):
    page = browser.new_page(viewport={'width': 1060, 'height': 610}, device_scale_factor=1)
    page.on('pageerror', lambda e: report['errors'].append(str(e)))
    page.on('response', lambda r: report['errors'].append(r.url) if r.status >= 400 else None)
    if blocked:
        def omit(route):
            report['blocked'].append(route.request.url.split('/')[-1])
            route.abort()
        for role in ROLES:
            page.route('**/effects/' + role + '-rise.png', omit)
    page.clock.install(time='2026-12-14T16:00:00Z')
    page.clock.pause_at('2026-12-14T16:00:01Z')
    page.goto(url, wait_until='domcontentloaded')
    page.evaluate("""async () => {
      document.getElementById('difficulty').value = 'exploration';
      document.getElementById('newBtn').click();
      __sos.closeAll(); __sos.freeze();
      await SoSPngRenderer.preload(['effects', 'characters', 'creatures', 'weapons']);
    }""")
    page.evaluate(OBSERVER)
    return page


ROLES = ['flame', 'impact', 'muzzle', 'foam']


def cycle(page, out, report, mode, role, item, fallback=False):
    room = item['room']
    key = mode + '-' + room + '-' + role
    report['sources'][key] = dict(save=checksum(item['save'].encode()),
                                  event=checksum(json.dumps(item['event'], separators=(',', ':')).encode()))
    info = page.evaluate('row => loadCase(row)', dict(id=role, **item))
    assert info == dict(room=room, mode=mode)
    for _ in range(160):
        if page.evaluate("!Object.values(SoSPngRenderer.status().assets).includes('loading')"):
            break
        page.wait_for_timeout(50)
    else:
        raise TimeoutError('A room image is still loading')
    row = dict(mode=mode, room=room, effect=role, source=key, steps=[])
    if role == 'foam':
        plan = [(0, .02), (8, .05), (318, .05), (110, .05)]
    elif role == 'impact':
        plan = [(0, .02), (0, .04), (0, .04), (0, .035), (0, .026), (0, .04), (0, .04)]
    else:
        plan = [(0, .02), (0, .044), (0, .034), (0, .04)]
    names = [role+'-rise', role, role+'-fade', 'clear']
    if role == 'impact':
        names = [role+'-rise', 'hold-rise', role, 'hold', role+'-fade', 'hold-fade', 'clear']
    for frame, (ticks, dt) in zip(names, plan, strict=True):
        step = page.evaluate('v => sample(v)', [frame, ticks, dt])
        row['steps'].append(step)
        ids = [d['id'] for d in step['draws']]
        reduced = [d['id'] for d in step['reduced']]
        expected = role + frame[4:] if frame.startswith('hold') else frame
        if fallback:
            assert ids == reduced == [role], step
            report['fallback'].append(row)
            return
        assert ids == ([] if expected == 'clear' else [expected]), (role, step)
        assert reduced == ([role] if ids else []), step
        assert all(d['inside'] for d in step['draws']), step
        if ids and not frame.startswith('hold'):
            name = mode + '-' + room + '-' + frame + '.png'
            data = page.screenshot(path=out / name)
            report['captures'][name] = checksum(data)
    page.evaluate('row => loadCase(row)', dict(id=role, **item))
    page.evaluate("() => sample(['first',0,.02])")
    row['resumed'] = page.evaluate("() => restart()")
    assert [d['id'] for d in row['resumed']['draws']] == (['foam'] if role == 'foam' else [])
    report['cycles'].append(row)
    print(key, 'OK', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT in (out, *out.parents) or out.exists() and any(out.iterdir()):
        parser.error('Choose an empty directory outside the repository.')
    out.mkdir(exist_ok=True, parents=True)
    web = ROOT / 'dist' if args.built else ROOT
    report = dict(version='0.10.20', errors=[], blocked=[], sources={}, captures={}, cycles=[], fallback=[],
                  method='Sauvegardes et événements isolés de deux parcours complets du pilote moteur. '
                         'Dans Chromium, reprise de chaque sauvegarde, puis lecture de l’événement observé '
                         'sur le canevas de la campagne. Les éclats avancent sur la durée du rendu et la mousse '
                         'sur le temps simulé, avec un déplacement de 50 pas vers la gauche pour quitter la rampe. '
                         'Quatre essais bloquent chacun une image de début.')
    scenarios = json.loads(subprocess.check_output(['node', '-e', CASES], cwd=ROOT))
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(web / 'dlc'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/sea-of-sorrows-visual/?qa'
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        for fallback in [False, True]:
            page = start(browser, url, report, fallback)
            for mode in (['HYBRID'] if fallback else scenarios):
                for role in ROLES:
                    cycle(page, out, report, mode, role, scenarios[mode][role], fallback)
            page.close()
        browser.close()
        server.shutdown()
    report['blocked'].sort()
    assert report['blocked'] == sorted(role + '-rise.png' for role in ROLES)
    assert not report['errors'] and len(report['captures']) == 24
    (out / 'vfx.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()

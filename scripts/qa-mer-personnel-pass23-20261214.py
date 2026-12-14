#!/usr/bin/env python3
"""Replay the cryogenic transfer using saves from two genuine campaign runs.

The save imports use the opt-in QA bridge. In addition to comparing those
states, walk up to the console in Chromium, complete the native interaction,
then reload that save. No cast member, room, inventory or flag is injected.
"""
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
VISUAL = Path('dlc/sea-of-sorrows-visual')
SAVES = r"""const { traverse } = require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const result = {};
for (const mode of ['HYBRID', 'CLASSIC']) {
  const saves = result[mode] = {};
  const run = traverse(mode, false, 'exploration', {
    fullTour:true, defensive:true, resumeEach:true, fieldFeatures:true,
    pursuitTour:true, sensorTour:true, lightingTour:true, storageTour:true,
    observe(g) {
      if (!['s38','s39'].includes(g.room.id)) return;
      const name = g.room.id === 's39' ? 'exit' : g.state.flags.specimens_delivered ? 'received' : g.p.x > 850 ? 'approach' : 'arrival';
      if (!(name in saves) && g.validate(g.state)) {
        saves[name] = g.exportSave();
      }
    },
  });
  if (!run.passed || run.rooms.length !== 50 || run.objectives !== 33 || Object.keys(saves).length !== 4)
    throw Error('Missing a campaign state for ' + mode);
}
process.stdout.write(JSON.stringify(result));
"""
OBSERVE = r"""() => {
  const {game: g, renderer: r} = __sos, c = r.ctx;
  const drawImage = c.drawImage.bind(c);
  const round = x => Math.round(x*1000)/1000;
  let worker, pane;
  c.drawImage = (image, ...args) => {
    const key = image.src?.split('/sprites/')[1];
    if (key === 'decor/viewport.png') pane++;
    if (key === 'characters/worker.png') {
      const [l,t,w,h,x,y,dw,dh] = args;
      const m = c.getTransform(), a = m.transformPoint({x,y});
      const b = m.transformPoint({x:x+dw,y:y+dh});
      const {pivot} = SoSArtPack.assets.characters.worker;
      const p = m.transformPoint({x:x+dw*(pivot[0]-l)/w,y:y+dh*(pivot[1]-t)/h});
      worker.push({crop:[l,t,w,h], foot:[round(p.x),round(p.y)],
        edges:[a.x,a.y,r.canvas.width-b.x,r.canvas.height-b.y].map(round)});
    }
    return drawImage(image, ...args);
  };
  window.restore = save => {
    __sos.closeAll(); __sos.freeze(); g.importSave(save); g.drainEvents();
    __sos.updateHUD(); r.resize(); r.lastRoom=null;
  };
  window.observe = (reduced=false) => {
    worker=[]; pane=0; r.reduced=reduced;
    const before = g.exportSave();
    r.draw(g.time, 0);
    if (before!==g.exportSave() || !g.validate(g.state)) throw Error('A frame changed the save');
    return {room:g.room.id, cast:g.castForRoom().map(a=>a.id), flag:!!g.state.flags.specimens_delivered,
      task:g.current?.id, pane, worker};
  };
  window.transfer = () => {
    if (g.room.id!=='s38' || g.state.flags.specimens_delivered) throw Error('Wrong initial position');
    for (let i=0;i<10 && g.p.x<915;i++) g.step(.05,{right:true});
    if (g.nearby()?.id!=='o17-01') throw Error('The transfer terminal cannot be reached');
    for (let i=0;i<30;i++) g.step(.05,{use:true});
    if (g.activeWork?.id!=='o17-01') throw Error('Transfer did not start');
    const midway=observe();
    for (let i=0;i<30;i++) g.step(.05,{use:true});
    __sos.updateHUD(); r.resize();
    const after=observe(), save=g.exportSave();
    restore(save);
    return {midway,after,reloaded:observe()};
  };
}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT in (out, *out.parents) or out.exists() and any(out.iterdir()):
        parser.error('Choose an empty output directory outside the repository.')
    out.mkdir(exist_ok=True, parents=True)
    web = ROOT / 'dist' if args.built else ROOT
    saves = json.loads(subprocess.check_output(['node', '-e', SAVES], cwd=ROOT, text=True))
    report = dict(views=[], transfers={}, captures={}, errors=[], blocked=[],
                  workerSha256=sha256((web / VISUAL / 'sprites/characters/worker.png').read_bytes()).hexdigest())

    class Server(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Server, directory=str(web / 'dlc'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        url = f'http://127.0.0.1:{server.server_port}/sea-of-sorrows-visual/'

        def new_page():
            p = browser.new_page(device_scale_factor=1)
            p.on('pageerror', lambda e: report['errors'].append(str(e)))
            p.on('response', lambda r: report['errors'].append(r.url) if r.status >= 400 else None)
            return p

        def start(missing=False):
            p = new_page()
            p.clock.install(time='2026-12-14T14:00:00Z')
            p.clock.pause_at('2026-12-14T14:00:01Z')
            if missing:
                p.route('**/characters/worker.png', lambda route: route.abort())
            p.on('requestfailed', lambda r: (report['blocked'] if missing and
                 r.url.endswith('/characters/worker.png') else report['errors']).append(r.url.rsplit('/', 1)[-1]))
            p.goto(url + '?qa', wait_until='domcontentloaded')
            p.evaluate("""() => {
              document.getElementById('difficulty').value = 'exploration';
              document.getElementById('newBtn').click();
              __sos.closeAll(); __sos.freeze();
            }""")
            p.clock.fast_forward(5000)
            p.evaluate(OBSERVE)
            return p

        def capture(p, name):
            report['captures'][name] = sha256(p.screenshot(path=out / name)).hexdigest()

        p = start()
        p.evaluate("() => SoSPngRenderer.preload(['backdrop','decor'])")
        p.evaluate('s=>{restore(s);observe()}', saves['HYBRID']['approach'])
        assert p.evaluate("!SoSPngRenderer.status().assets['characters/worker']")
        # Exercise the demand-driven path before warming other images for the captures.
        p.evaluate('s=>{restore(s);observe()}', saves['HYBRID']['received'])
        assert p.evaluate("!!SoSPngRenderer.status().assets['characters/worker']")
        p.evaluate("""() => SoSPngRenderer.preload(['decor','backdrop','characters','equipment',
                                                  'stretchers','parasites','terrain','objectives'])""")
        for width, height in [(1366, 768), (390, 844), (844, 390)]:
            p.set_viewport_size(dict(width=width, height=height))
            for mode, states in saves.items():
                samples = {}
                for state, raw in states.items():
                    p.evaluate('s=>restore(s)', raw)
                    frame = p.evaluate('observe()')
                    assert frame == p.evaluate('observe(true)')
                    assert frame['flag'] == (state in ('received', 'exit'))
                    assert frame['pane'] == 1
                    assert 'worker' not in frame['cast']
                    assert len(frame['worker']) == int(state == 'received')
                    if state == 'received':
                        assert min(frame['worker'][0]['edges']) >= 0
                        if mode == 'HYBRID':
                            capture(p, f'worker-{width}-{mode}.png')
                    samples[state] = frame
                report['views'].append(dict(width=width, height=height, mode=mode, samples=samples))
                if width == 1366:
                    p.evaluate('s=>restore(s)', states['approach'])
                    transfer = p.evaluate('transfer()')
                    assert transfer['midway']['worker'] == [] and not transfer['midway']['flag']
                    assert transfer['after'] == transfer['reloaded'] == samples['received'], (transfer, samples['received'])
                    report['transfers'][mode] = transfer
                print(mode, width, 'ok', flush=True)
        p.close()
        p = start(missing=True)
        p.evaluate('s=>{restore(s);observe()}', saves['HYBRID']['received'])
        p.evaluate("() => SoSPngRenderer.preload(['backdrop','decor'])")
        p.evaluate('observe()')
        p.evaluate("() => SoSPngRenderer.preload(['characters'])")
        assert p.evaluate("""SoSPngRenderer.status().assets['characters/worker']==='failed' &&
                            SoSPngRenderer.status().assets['decor/viewport']==='ready'""")
        fallback = p.evaluate('observe()')
        assert fallback['pane'] == 1 and not fallback['worker'] and fallback['flag']
        report['fallback'] = fallback
        p.close()

        p = new_page()
        p.goto(url + 'galerie.html', wait_until='domcontentloaded')
        p.fill('#search', 'Personnel')
        p.locator('[data-asset="characters/worker"] .preview').click()
        p.evaluate("() => document.getElementById('detail-image').decode()")
        gallery = p.locator('#detail').evaluate("""d=>({
          title:d.querySelector('#detail-title').textContent,
          download:d.querySelector('#detail-download').download,
          size:['naturalWidth','naturalHeight'].map(n=>d.querySelector('#detail-image')[n])})""")
        assert gallery['download'] == 'characters-worker.png' and 'Personnel' in gallery['title']
        report['gallery'] = gallery
        capture(p, 'worker-gallery.png')
        p.keyboard.press('Escape')
        assert not p.locator('#detail').is_visible()
        browser.close()
        server.shutdown()
    assert not report['errors'] and report['blocked'] == ['worker.png'], report['errors']
    (out / 'worker.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Replay the five PASS21 saved encounters in each of the two presentation modes.

The previous drawing adapter can be served in isolation for a paired comparison.
The old campaign, atlas, controls and all PNGs are shared by both builds.
"""
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import argparse
import json
import subprocess

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
BASE = '780e8df9415522a14d7917710eb7aa5dcf9be6f0'
ADAPTER = 'dlc/sea-of-sorrows-visual/src/png-renderer.js'
SAVES = r"""const { traverse } = require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const result = {};
for (const mode of ['HYBRID', 'CLASSIC']) {
  const saves = result[mode] = {};
  const run = traverse(mode, false, 'exploration', {
    fullTour: true, defensive: true, resumeEach: true, fieldFeatures: true,
    pursuitTour: true, sensorTour: true, lightingTour: true, storageTour: true,
    observe(g) {
      function save(name) {
        if (!(name in saves) && g.validate(g.state)) saves[name] = g.exportSave();
      }
      for (const e of g.rs.enemies) {
        if (e.kind === 'captureAdult' && e.mode === 'stunned') save('stunned');
        if (Math.abs(e.x - g.p.x) >= 380) continue;
        if (e.mode === 'dead' && ['adult', 'queen'].includes(e.kind)) save(e.kind + '-dead');
        if (e.hp <= 0 || ['captured', 'stunned'].includes(e.mode)) continue;
        if (e.kind === 'adult' && e.moving) save('adult-moving');
        if (e.kind === 'queen' && e.attack) save('queen-alert');
      }
    },
  });
  if (!run.passed || run.rooms.length !== 50 || run.objectives !== 33 || Object.keys(saves).length !== 5)
    throw Error('Missing a campaign state for ' + mode);
}
process.stdout.write(JSON.stringify(result));
"""
OBSERVE = r"""() => {
  const {game: g, renderer: r} = __sos, c = r.ctx, paint = c.drawImage.bind(c);
  let owner, draws;
  const round = n => Math.round(n * 1000) / 1000;
  for (const method of ['alien', 'corpse']) {
    const native = r[method].bind(r);
    r[method] = function (e, ...args) {
      owner = e;
      try { return native(e, ...args); }
      finally { owner = null; }
    };
  }
  c.drawImage = function (image, ...args) {
    const key = image.src?.split('/sprites/')[1]?.split('.png')[0];
    if (owner && /^(creatures|corpses)\//.test(key)) {
      const [group, id] = key.split('/');
      const {pivot} = SoSArtPack.assets[group][id];
      const [l, t, w, h, x, y, dw, dh] = args;
      const point = (x, y) => c.getTransform().transformPoint({x, y});
      const contact = point(x + (pivot[0] - l) * dw / w, y + (pivot[1] - t) * dh / h);
      const anchor = r.pos(owner.x, g.zFor(owner));
      const error = Math.max(Math.abs(contact.x - anchor.x * r.canvas.width / r.W),
        Math.abs(contact.y - anchor.y * r.canvas.height / r.H));
      const a = point(x, y), b = point(x + dw, y + dh);
      const edges = [Math.min(a.x, b.x), a.y, r.canvas.width - Math.max(a.x, b.x), r.canvas.height - b.y].map(round);
      draws.push({key, edges, error:round(error), full:edges.every(n => n >= 0)});
    }
    return paint(image, ...args);
  };
  window.testFrame = (save, reduced) => {
    __sos.closeAll(); __sos.freeze(); g.importSave(save); g.drainEvents();
    __sos.updateHUD(); r.resize(); r.lastRoom = null; r.reduced = reduced;
    const snapshot = g.exportSave();
    function sample() {
      draws = []; r.draw(g.time, 0);
      const rect = r.canvas.getBoundingClientRect();
      const p = r.pos(g.p.x, g.p.z);
      const mapped = r.mouse(rect.left + p.x * rect.width / r.W, rect.top + p.y * rect.height / r.H);
      if (snapshot !== g.exportSave() || !g.validate(g.state)) throw Error('Painting changed a saved state');
      if (Math.abs(mapped.x - g.p.x) > 1e-6 || Math.abs(mapped.z - g.p.z) > 1e-6)
        throw Error('Pointer projection did not return to the player');
      if (p.x < 0 || p.x > r.W || p.y < 0 || p.y > r.H || r.camera < 0 || r.camera + r.W > g.room.width + 1e-6)
        throw Error('Camera left the room or lost the player');
      return {room:g.room.id, width:r.canvas.width, height:r.canvas.height,
        player:[round(p.x * rect.width / r.W), round(p.y * rect.height / r.H)],
        camera:round(r.camera), draws};
    }
    const first = sample();
    if (JSON.stringify(first) !== JSON.stringify(sample())) throw Error('Unstable paused frame');
    return first;
  };
}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    branch = parser.add_mutually_exclusive_group()
    branch.add_argument('--before', action='store_true', help='Serve only the original renderer from the PASS21 commit.')
    branch.add_argument('--built', action='store_true', help='Serve the compiled distribution.')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT in (out, *out.parents) or out.exists() and any(out.iterdir()):
        parser.error('Select an empty output directory outside the repository.')
    out.mkdir(exist_ok=True, parents=True)
    web = ROOT / 'dist' if args.built else ROOT
    source = (subprocess.check_output(['git', 'show', BASE + ':' + ADAPTER], cwd=ROOT)
              if args.before else (web / ADAPTER).read_bytes())
    if args.built:
        assert source == (ROOT / ADAPTER).read_bytes()
    saves = json.loads(subprocess.check_output(['node', '-e', SAVES], cwd=ROOT))
    report = dict(rendererSha256=sha256(source).hexdigest(), mobile=[], additional=[], captures={}, errors=[])

    class Server(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            if args.before and self.path == '/' + ADAPTER.removeprefix('dlc/'):
                self.send_response(200)
                self.send_header('Content-Type', 'text/javascript')
                self.send_header('Content-Length', str(len(source)))
                self.end_headers()
                self.wfile.write(source)
            else:
                super().do_GET()

    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Server, directory=str(web / 'dlc'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        page = browser.new_page(device_scale_factor=1)
        page.clock.install(time='2026-12-14T14:00:00Z')
        page.clock.pause_at('2026-12-14T14:00:01Z')
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.on('response', lambda response: report['errors'].append(response.url) if response.status >= 400 else None)
        page.goto(f'http://127.0.0.1:{server.server_port}/sea-of-sorrows-visual/?qa', wait_until='domcontentloaded')
        page.evaluate("""() => {
          document.getElementById('difficulty').value = 'exploration';
          document.getElementById('newBtn').click();
          __sos.closeAll(); __sos.freeze();
        }""")
        page.evaluate("""async () => {
          await SoSPngRenderer.preload(['creatures','corpses','effects','characters','decor','terrain','backdrop','equipment','obstacles']);
        }""")
        page.clock.fast_forward(5000)
        page.evaluate(OBSERVE)
        for width, height in [(768, 1024), (390, 844), (844, 390), (320, 700), (430, 932)]:
            page.set_viewport_size({'width': width, 'height': height})
            page.evaluate('() => __sos.renderer.resize()')
            for mode, cases in saves.items():
                visible = 0
                for name, raw in cases.items():
                    frame = page.evaluate('save => testFrame(save, false)', raw)
                    assert len(frame['draws']) == 1
                    visible += int(frame['draws'][0]['full'])
                    if mode == 'HYBRID' and width in (390, 844):
                        filename = f'{width}-{mode}-{name}.png'
                        data = page.screenshot(path=out / filename)
                        report['captures'][filename] = sha256(data).hexdigest()
                    reduced = page.evaluate('save => testFrame(save, true)', raw)
                    reloaded = page.evaluate('save => testFrame(save, false)', raw)
                    assert reloaded == frame, (width, height, mode, name, reloaded, frame)
                    row = dict(width=width, height=height, mode=mode, save=name, saveSha256=sha256(raw.encode()).hexdigest(),
                               frame=frame, reduced=reduced)
                    report['mobile' if width in (390, 844) else 'additional'].append(row)
                print(mode, width, height, visible, 'of', len(cases), flush=True)
        browser.close()
        server.shutdown()
    (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
    assert not report['errors']
    if not args.before:
        for row in report['mobile']:
            for view in ('frame', 'reduced'):
                assert len(row[view]['draws']) == 1 and row[view]['draws'][0]['full'], row


if __name__ == '__main__':
    main()

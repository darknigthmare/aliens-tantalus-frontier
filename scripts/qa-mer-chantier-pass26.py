#!/usr/bin/env python3
"""Replay the survey in Chromium. Both saves come from complete campaign runs.

Only the opt-in bridge imports the saves. The browser holds the normal E key
and the production animation loop paints every frame. The observer only reads
drawImage parameters and saved work. Screenshots stay outside the repository.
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
VISUAL = Path('dlc/sea-of-sorrows-visual')
SIZES = [(1366, 768), (1024, 576), (844, 390), (390, 844), (320, 568)]
STATES = {'idle': 'excavator', 'lower': 'excavator-lower', 'curl': 'excavator-curl'}
SAVES = r"""const {traverse} = require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const saves = {};
for (const mode of ['HYBRID','CLASSIC']) {
  const run = traverse(mode, false, 'exploration', {
    fullTour:true, defensive:true, resumeEach:true, fieldFeatures:true,
    pursuitTour:true, sensorTour:true, lightingTour:true, storageTour:true,
    observe(g) {
      if (g.room.id==='s21' && g.current?.id==='o07-02' && !g.rs.work['o07-02'] &&
          g.nearby()?.id==='o07-02' && g.validate(g.state)) saves[mode]=g.exportSave();
    }
  });
  if (!run.passed || run.rooms.length!==50 || run.objectives!==33 || !saves[mode])
    throw Error('Incomplete survey tour: '+mode);
}
process.stdout.write(JSON.stringify(saves));"""

OBSERVE = r"""() => {
  const {game:g, renderer:r, cueBus} = __sos, c=r.ctx;
  const draw=c.drawImage.bind(c), round=x=>Math.round(x*100)/100;
  let pictures=[];
  c.drawImage = (image,...args) => {
    const result=draw(image,...args);
    const name=image.src?.split('/sprites/decor/')[1]?.split('.')[0];
    if (!name?.startsWith('excavator')) return result;
    const {pivot,trackAnchor,trackEndAnchor}=SoSArtPack.assets.decor[name];
    const [l,t,w,h,x,y,dw,dh]=args, m=c.getTransform();
    const a=m.transformPoint({x,y}), b=m.transformPoint({x:x+dw,y:y+dh});
    function at([u,v]) {
      const p=m.transformPoint({x:x+dw*(u-l)/w, y:y+dh*(v-t)/h});
      return [round(p.x),round(p.y)];
    }
    pictures.push({asset:'decor/'+name, pivot:at(pivot), track:at(trackAnchor || [110,866]),
      trackEnd:at(trackEndAnchor || [857,894]), cameraPx:round(r.camera*r.canvas.width/r.W),
      edges:[a.x,a.y,r.canvas.width-b.x,r.canvas.height-b.y].map(round), flip:m.a<0});
    return result;
  };
  window.restoreSurvey=({save,direction,reduced})=>{
    if (r.reduced!==reduced) {
      __sos.showOptions('display');
      document.getElementById('displayReduced').click();
    }
    __sos.closeAll(); __sos.freeze(); g.importSave(save); g.drainEvents(); cueBus.reset();
    if (direction) g.step(.05,{[direction]:true});
    if (!g.validate(g.state) || g.nearby()?.id!=='o07-02' || r.reduced!==reduced)
      throw Error('Invalid survey approach or accessibility setting');
    __sos.updateHUD(); r.resize(); r.draw(g.time,0);
  };
  window.readSurvey=()=>{
    pictures=[];
    const save=g.exportSave(), tick=g.state.stats.time;
    r.draw(g.time,0);
    if (!g.validate(g.state) || save!==g.exportSave() || g.state.stats.time!==tick)
      throw Error('Presentation altered a profile');
    const legend=document.getElementById('soundCaption');
    if (legend.getAttribute('aria-hidden')!=='false') throw Error('Captions disabled');
    if (pictures.length!==1) throw Error('Ambiguous excavator: '+JSON.stringify(pictures));
    return {phase:SoSPngRenderer.excavatorPhase(g), elapsed:round(g.rs.work['o07-02']||0),
      complete:!!g.state.flags.dig_seen, working:g.activeWork?.id==='o07-02',
      facing:g.p.facing, reduced:r.reduced, caption:legend.textContent, ...pictures[0]};
  };
}"""


def sample(page, phase, static=False):
    frame = page.evaluate('readSurvey()')
    name = STATES['idle' if static else phase]
    assert frame['phase'] == phase and frame['asset'] == 'decor/' + name, frame
    assert min(frame['edges']) >= 0 and not frame['flip'], frame
    return frame


def approach(page, save, direction='left', reduced=False):
    page.evaluate('restoreSurvey', dict(save=save, direction=direction, reduced=reduced))
    page.clock.fast_forward(250)
    page.evaluate('__sos.closeAll()')


def advance(page, ticks):
    # fast_forward fires a single animation frame. The engine caps dt at 50 ms.
    for _ in range(ticks):
        page.clock.fast_forward(50)


def cycle(page, save, direction, capture=None, reduced=False, fallback=False):
    approach(page, save, direction, reduced)
    frames = []
    page.keyboard.down('KeyE')
    try:
        for name, ticks, phase in [('before', 0, 'idle'), ('start', 5, 'idle'),
                                   ('lower', 15, 'lower'), ('curl', 20, 'curl'),
                                   ('return', 15, 'idle'), ('complete', 7, 'idle')]:
            advance(page, ticks)
            frame = sample(page, phase, reduced or fallback)
            assert frame['complete'] == (name == 'complete'), frame
            assert frame['working'] == (name not in ('before', 'complete')), frame
            assert frame['facing'] == (-1 if direction == 'left' else 1), frame
            if capture and name != 'complete':
                capture(name)
            frames.append(dict(name=name, **frame))
    finally:
        page.keyboard.up('KeyE')
    return frames


def interruption(page, save):
    approach(page, save)
    page.keyboard.down('KeyE')
    advance(page, 20)
    page.keyboard.up('KeyE')
    before = sample(page, 'lower')
    advance(page, 4)
    released = sample(page, 'lower')
    page.evaluate('__sos.freeze()')
    frozen = page.evaluate('__sos.game.exportSave()')
    page.clock.fast_forward(25000)
    paused = sample(page, 'lower')
    assert page.evaluate('__sos.game.exportSave()') == frozen
    approach(page, frozen, direction=None)
    resumed = sample(page, 'lower')
    assert all(f['elapsed'] == before['elapsed'] and not f['working'] for f in (released, paused, resumed))
    page.keyboard.down('KeyE')
    advance(page, 20)
    curl = sample(page, 'curl')
    advance(page, 22)
    page.keyboard.up('KeyE')
    done = sample(page, 'idle')
    assert done['complete']
    return dict(before=before, released=released, paused=paused, resumed=resumed, curl=curl, done=done)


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
    web = Path(os.environ.get('ATF_BUILD_OUTPUT', ROOT / 'dist')).resolve() if args.built else ROOT
    saves = json.loads(subprocess.check_output(['node', '-e', SAVES], cwd=ROOT, text=True))
    report = dict(scope=['s21'], operationId='o07-02', views=[], captures={}, errors=[], blocked=[],
                  checks=['Held E on both approaches', 'Camera-relative pivot and wheel centres',
                          'Release, 25 s pause, export and reload', 'Reduced motion', 'Blocked lower PNG'],
                  sources={k: sha256((web / VISUAL / f'sprites/decor/{v}.png').read_bytes()).hexdigest()
                           for k, v in STATES.items()},
                  saveSources={k: sha256(v.encode()).hexdigest() for k, v in saves.items()})

    class Server(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = partial(Server, directory=str(web / 'dlc'))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        url = f'http://127.0.0.1:{server.server_port}/sea-of-sorrows-visual/'

        def start(block=False):
            page = browser.new_page(viewport=dict(width=1366, height=768), device_scale_factor=1)
            page.on('pageerror', lambda e: report['errors'].append(str(e)))
            page.on('response', lambda r: report['errors'].append(r.url) if r.status >= 400 else None)
            page.on('requestfailed', lambda r: (
                report['blocked'] if block and r.url == url+'sprites/decor/excavator-lower.png'
                else report['errors']).append(r.url.rsplit('/', 1)[-1]))
            page.clock.install(time='2026-12-15T05:00:00Z')
            page.clock.pause_at('2026-12-15T05:00:01Z')
            if block:
                page.route('**/decor/excavator-lower.png', lambda route: route.abort())
            page.goto(url+'?qa', wait_until='domcontentloaded')
            page.evaluate("""() => {
              document.getElementById('difficulty').value='exploration';
              document.getElementById('newBtn').click();
              __sos.closeAll(); __sos.freeze();
            }""")
            page.clock.fast_forward(5000)
            page.evaluate(OBSERVE)
            page.evaluate('restoreSurvey', dict(save=saves['HYBRID'], direction='left', reduced=False))
            page.wait_for_load_state('networkidle')
            return page

        page = start()
        for mode, save in saves.items():
            for width, height in SIZES:
                page.set_viewport_size(dict(width=width, height=height))
                for direction in ('left', 'right'):
                    def capture(name):
                        key = f'chantier-{mode}-{width}-{direction}-{name}.png'
                        report['captures'][key] = sha256(page.screenshot(path=out / key)).hexdigest()

                    frames = cycle(page, save, direction, capture if width in (1366, 390) else None)
                    report['views'].append(dict(mode=mode, width=width, height=height,
                                                direction=direction, frames=frames))
                print(mode, width, 'ok', flush=True)
        page.set_viewport_size(dict(width=1366, height=768))
        report['interruption'] = interruption(page, saves['HYBRID'])
        report['reduced'] = cycle(page, saves['CLASSIC'], 'left', reduced=True)
        page.close()
        page = start(block=True)
        report['fallback'] = cycle(page, saves['HYBRID'], 'right', fallback=True)
        page.close()
        browser.close()
        server.shutdown()
    assert report['blocked'] == ['excavator-lower.png'] and not report['errors'], report['errors']
    (out / 'chantier.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print('PASS', len(report['views']), 'views,', len(report['captures']), 'screenshots')


if __name__ == '__main__':
    main()

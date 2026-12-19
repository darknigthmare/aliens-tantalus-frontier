#!/usr/bin/env python3
"""Check both views of the shared shelves on real campaign saves.

Four complete runs of the campaign driver give us the two allocations in
each presentation. The opt-in QA bridge imports these saves, approaches the
shelf via ordinary movement, and observes production draw calls. No position,
room, inventory, objective or completion flag is assigned by the probe.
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
SIZES = [(1366, 768), (1024, 576), (390, 844), (320, 568), (844, 390)]
LANDSCAPE = [(480, 320), (534, 320), (568, 320), (640, 360), (651, 320), (667, 375),
             (720, 360), (768, 384), (801, 360), (812, 375), (844, 390), (896, 414),
             (932, 430), (1024, 440)]
SOURCES = {'stocked': 'armory-rack-stocked', 'empty': 'armory-rack'}
SAVES = r"""const {traverse} = require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const saves = {};
for (const mode of ['HYBRID','CLASSIC']) {
  saves[mode] = {};
  for (const claimed of [false,true]) {
    const nearest = {}, states = {};
    const run = traverse(mode, false, 'exploration', {
      fullTour:true, defensive:true, resumeEach:true, fieldFeatures:true,
      pursuitTour:true, sensorTour:true, lightingTour:true, storageTour:true,
      armoryTour:claimed,
      observe(g) {
        const {id,armoryRack} = g.room;
        if (!armoryRack || !g.state.flags.equipped || g.state.armory.claimed !== claimed) return;
        const distance = g.distance(g.p,armoryRack);
        if (distance < (nearest[id] ?? Infinity) && g.validate(g.state)) {
          nearest[id] = distance;
          states[id] = g.exportSave();
        }
      }
    });
    if (!run.passed || run.rooms.length!==50 || run.objectives!==33 ||
        Object.keys(states).sort().join()!=='s09,s17') throw Error('Incomplete shelf tour');
    saves[mode][claimed?'empty':'stocked'] = states;
  }
}
process.stdout.write(JSON.stringify(saves));"""

OBSERVE = r"""() => {
  const {game:g, renderer:r} = __sos, c = r.ctx;
  const drawImage = c.drawImage.bind(c), fillText = c.fillText.bind(c);
  const round = x => Math.round(x*100)/100;
  let pictures = [], labels = [];
  c.drawImage = (image,...args) => {
    const key=image.src?.split('/sprites/equipment/')[1];
    if (key==='armory-rack-stocked.png' || key==='armory-rack.png') {
      const [l,t,w,h,x,y,dw,dh] = args;
      const m=c.getTransform(), a=m.transformPoint({x,y}), b=m.transformPoint({x:x+dw,y:y+dh});
      const {pivot}=SoSArtPack.assets.equipment[key.slice(0,-4)];
      const p=m.transformPoint({x:x+dw*(pivot[0]-l)/w,y:y+dh*(pivot[1]-t)/h});
      pictures.push({key, crop:[l,t,w,h], foot:[round(p.x),round(p.y)],
        edges:[a.x,a.y,r.canvas.width-b.x,r.canvas.height-b.y].map(round)});
    }
    return drawImage(image,...args);
  };
  c.fillText = (text,x,y,...args) => {
    if (text==='ALLOCATION RETIRÉE' || text==='DOTATION SCELLÉE') {
      const m=c.getTransform(), p=m.transformPoint({x,y}), half=c.measureText(text).width*m.a/2;
      labels.push({text, size:round(parseFloat(c.font)*m.d), baseline:round(p.y),
        margins:[p.x-half,r.canvas.width-p.x-half].map(round)});
    }
    return fillText(text,x,y,...args);
  };
  window.restore = (save, approach=true) => {
    __sos.closeAll(); __sos.freeze(); g.importSave(save); g.drainEvents();
    if (approach) {
      const a=g.room.armoryRack;
      for(let i=0;i<32 && g.p.x<a.x-10;i++) g.step(.05,{right:true});
      if(g.nearby()?.id!==a.id) throw Error('Shelf unreachable: '+g.room.id);
      g.drainEvents();
    }
    __sos.updateHUD(); r.resize(); r.lastRoom=null;
  };
  window.observe = (reduced=false) => {
    pictures=[]; labels=[]; r.reduced=reduced;
    const metric=()=>SoSPngRenderer.status().methods.armoryRack;
    const first=metric(), save=g.exportSave();
    r.draw(g.time,0);
    if(save!==g.exportSave() || !g.validate(g.state)) throw Error('Frame altered the profile');
    const last=metric();
    if(last.calls-first.calls!==1 || last.pngCalls-first.pngCalls!==pictures.length)
      throw Error('Ambiguous shelf rendering');
    return {room:g.room.id, mode:g.state.presentation, claimed:g.state.armory.claimed,
      native:last.vectorCalls-first.vectorCalls, pictures, labels};
  };
}"""


LANDSCAPE_HUD = r"""save => {
  restore(save,false);
  const frame=observe();
  const fits = el => {
    const b=el.getBoundingClientRect();
    return b.width>0 && b.height>0 && b.left>=0 && b.top>=0 && b.right<=innerWidth &&
      b.bottom<=innerHeight && el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1;
  };
  const panels=['hud','viewport','mission','signalRail','touchControls'].map(id=>document.getElementById(id));
  const buttons=[...document.querySelectorAll('.navbuttons button,#touchControls button')];
  const reached=buttons.filter(el=>{
    const b=el.getBoundingClientRect();
    return fits(el) && document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el;
  }).map(el=>el.id||el.dataset.key);
  const pause=getComputedStyle(document.getElementById('pauseBtn'),'::before');
  return {width:innerWidth,height:innerHeight,coarse:matchMedia('(pointer:coarse)').matches,
    bars:[pause.borderLeftWidth,pause.borderRightWidth,pause.height].map(parseFloat),reached,
    panels:panels.filter(fits).map(el=>el.id),canvas:panels[1].clientHeight,
    image:frame.pictures[0]?.key, room:frame.room};
}"""


def approach(page, save, touch):
    """Also check the physical controls from the workshop's saved approach."""
    page.evaluate("s=>{restore(s,false);__sos.closeAll()}", save)
    read = "()=>[__sos.game.p.x, __sos.game.state.armory.claimed, __sos.game.state.objectiveIndex]"
    start = page.evaluate(read)
    if touch:
        cdp = page.context.new_cdp_session(page)
        cdp.send('Emulation.setTouchEmulationEnabled', {'enabled': True})
        box = page.locator('#touchControls [data-key="ArrowRight"]').bounding_box()
        point = {k: box[k] + box[side]/2 for k, side in [('x', 'width'), ('y', 'height')]}
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [point]})
    else:
        page.keyboard.down('ArrowRight')
    page.clock.run_for(240)
    if touch:
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        cdp.send('Emulation.setTouchEmulationEnabled', {'enabled': False})
        cdp.detach()
    else:
        page.keyboard.up('ArrowRight')
    end = page.evaluate(read)
    assert end[0] > start[0] and end[1:] == start[1:], (start, end)
    page.evaluate('__sos.freeze()')
    return dict(control='touch' if touch else 'keyboard', start=start, end=end)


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
    report = dict(views=[], controls=[], landscape=[], captures={}, errors=[], blocked=[], fallback={},
                  sources={k: sha256((web / VISUAL / f'sprites/equipment/{v}.png').read_bytes()).hexdigest()
                           for k, v in SOURCES.items()})

    class Server(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Server, directory=str(web / 'dlc'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        url = f'http://127.0.0.1:{server.server_port}/sea-of-sorrows-visual/'

        def new_page(block=False):
            p = browser.new_page(device_scale_factor=1)
            p.on('pageerror', lambda e: report['errors'].append(str(e)))
            p.on('response', lambda r: report['errors'].append(r.url) if r.status >= 400 else None)
            p.on('requestfailed', lambda r: (report['blocked'] if block and
                 r.url.startswith(url+'sprites/equipment/armory-rack') else report['errors']).append(r.url.rsplit('/', 1)[-1]))
            return p

        def start(block=False):
            p = new_page(block)
            p.clock.install(time='2026-12-14T14:00:00Z')
            p.clock.pause_at('2026-12-14T14:00:01Z')
            if block:
                p.route('**/equipment/armory-rack*.png', lambda route: route.abort())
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
        p.evaluate('s=>{restore(s);observe()}', saves['HYBRID']['stocked']['s09'])
        assert p.evaluate("""!!SoSPngRenderer.status().assets['equipment/armory-rack-stocked'] &&
                            !SoSPngRenderer.status().assets['equipment/armory-rack']""")
        # Settle the lazy components first so that the initial capture shows
        # the same complete room as subsequent visits.
        p.evaluate("""SoSPngRenderer.preload(['backdrop','decor','equipment','doors','characters',
                                               'terrain','devices','obstacles','objectives','weapons'])""")
        for width, height in SIZES:
            p.set_viewport_size(dict(width=width, height=height))
            for mode, states in saves.items():
                samples = {}
                for room in ['s09', 's17']:
                    for state, key in SOURCES.items():
                        p.evaluate('s=>restore(s)', states[state][room])
                        frame = p.evaluate('observe()')
                        assert frame == p.evaluate('observe(true)'), frame
                        assert frame['mode'] == mode and frame['room'] == room and frame['claimed'] == (state=='empty')
                        assert not frame['native'] and len(frame['pictures']) == len(frame['labels']) == 1, frame
                        picture, label = frame['pictures'][0], frame['labels'][0]
                        assert picture['key'] == key + '.png' and min(picture['edges']) >= 0, frame
                        assert min(label['margins']) >= 0 and label['size'] >= 10.99, frame
                        assert label['baseline'] < picture['edges'][1], frame
                        if mode == 'HYBRID' and (width == 1366 or state == 'stocked'):
                            capture(p, f'rack-{room}-{state}-{width}.png')
                        samples[room+'-'+state] = frame
                report['views'].append(dict(width=width, height=height, mode=mode, samples=samples))
                if width in (1366, 390):
                    move = approach(p, states['stocked']['s17'], width == 390)
                    report['controls'].append(dict(mode=mode, width=width, **move))
                print(mode, width, 'ok', flush=True)
        # A long workshop objective and the progress bar share space with
        # both strips of controls. Check the center hit of every button.
        cdp = p.context.new_cdp_session(p)
        cdp.send('Emulation.setTouchEmulationEnabled', {'enabled': True})
        for width, height in LANDSCAPE:
            p.set_viewport_size(dict(width=width, height=height))
            hud = p.evaluate(LANDSCAPE_HUD, saves['HYBRID']['stocked']['s17'])
            assert hud['coarse'] and hud['bars'] == [3, 3, 12], hud
            assert len(hud['reached']) == 13 and len(hud['panels']) == 5 and hud['canvas'] >= 100, hud
            report['landscape'].append(hud)
            if width in (568, 667, 844):
                # The native resize listener resets the bitmap independently
                # of the layout. Let it run before drawing the frozen frame.
                p.clock.run_for(48)
                assert p.evaluate("observe().pictures[0].key") == hud['image']
                capture(p, f'rack-hud-{width}.png')
        cdp.detach()
        p.close()
        p = start(block=True)
        p.evaluate("SoSPngRenderer.preload(['equipment'])")
        for state, key in SOURCES.items():
            p.evaluate('s=>restore(s)', saves['HYBRID'][state]['s09'])
            frame = p.evaluate('observe()')
            assert not frame['pictures'] and frame['native'] == 1, frame
            assert p.evaluate("key=>SoSPngRenderer.status().assets['equipment/'+key]==='failed'", key)
            report['fallback'][state] = frame
        p.wait_for_load_state('networkidle')
        p.close()
        p = new_page()
        p.goto(url + 'galerie.html', wait_until='domcontentloaded')
        p.fill('#search', 'armory-rack-stocked')
        p.locator('[data-asset="equipment/armory-rack-stocked"] .preview').click()
        p.evaluate("document.getElementById('detail-image').decode()")
        gallery = p.locator('#detail').evaluate("""d=>({
          title:d.querySelector('#detail-title').textContent,
          download:d.querySelector('#detail-download').download,
          size:['naturalWidth','naturalHeight'].map(n=>d.querySelector('#detail-image')[n])})""")
        assert gallery['download'] == 'equipment-armory-rack-stocked.png'
        report['gallery'] = gallery
        capture(p, 'rack-gallery.png')
        p.keyboard.press('Escape')
        assert not p.locator('#detail').is_visible()
        browser.close()
        server.shutdown()
    report['blocked'].sort()
    assert not report['errors'] and report['blocked'] == sorted(k+'.png' for k in SOURCES.values()), report['errors']
    (out / 'rack.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()

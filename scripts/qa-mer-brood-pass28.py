#!/usr/bin/env python3
"""Observe one non-interactive S32 egg through the real survey's E key.

Both approach saves come from the campaign driver. The test reads Canvas
transforms and work in the production page. No progress, creature, inventory
or room is assigned. Screenshots are stored outside the repository.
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
VISUAL = 'sea-of-sorrows-visual'
SIZES = [(1366, 768), (1024, 576), (844, 390), (390, 844), (320, 568)]
STAGES = {'closed':'egg', 'tense':'egg-tense', 'opening':'egg-opening', 'open':'egg-open'}
SAVES = r"""const {traverse}=require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const saves={};
for(const mode of ['HYBRID','CLASSIC']) {
  const rooms={};
  const run=traverse(mode,false,'exploration',{fullTour:true,defensive:true,fieldFeatures:true,
    pursuitTour:true,sensorTour:true,lightingTour:true,storageTour:true,observe(g) {
      if(!['s32','s33'].includes(g.room.id))return;
      if(g.room.id==='s32' && g.current?.id==='o12-02' && g.nearby()?.id==='o12-02' &&
          !g.rs.work['o12-02'] && g.validate(g.state))rooms.approach=g.exportSave();
      if(g.state.flags.brood_seen && !rooms[g.room.id] && g.validate(g.state))
        rooms[g.room.id]=g.exportSave();
    }});
  if(!run.passed || run.rooms.length!==50 || run.objectives!==33 || Object.keys(rooms).length!==3)
    throw Error('Incomplete tour '+mode);
  saves[mode]=rooms;
}
process.stdout.write(JSON.stringify(saves));"""

OBSERVE = r"""()=>{
  const {game:g,renderer:r,cueBus}=__sos, c=r.ctx, draw=c.drawImage.bind(c);
  const round=n=>Math.round(n*1000)/1000;
  let eggs=[];
  c.drawImage=(png,...args)=>{
    const result=draw(png,...args);
    const key=png.src?.split('/sprites/organic/')[1]?.split('.')[0];
    if(!key?.startsWith('egg'))return result;
    const [x,y]=SoSArtPack.assets.organic[key].pivot, [l,t,w,h,u,v,dw,dh]=args, m=c.getTransform();
    const a=m.transformPoint({x:u,y:v}), b=m.transformPoint({x:u+dw,y:v+dh});
    const foot=m.transformPoint({x:u+(x-l)*dw/w,y:v+(y-t)*dh/h});
    const q=r.pos(2045,.2);
    const error=Math.hypot(foot.x-q.x*r.canvas.width/r.W,foot.y-q.y*r.canvas.height/r.H);
    eggs.push({asset:'organic/'+key, pivot:[round(foot.x),round(foot.y)],error:round(error),
      edges:[a.x,a.y,r.canvas.width-b.x,r.canvas.height-b.y].map(round)});
    return result;
  };
  window.restoreBrood=({save,reduced})=>{
    if(r.reduced!==reduced){
      __sos.showOptions('display');
      document.getElementById('displayReduced').click();
    }
    __sos.closeAll();__sos.freeze();g.importSave(save);g.drainEvents();cueBus.reset();
    if(!g.validate(g.state) || r.reduced!==reduced)throw Error('Invalid save or display setting');
    __sos.updateHUD();r.resize();r.draw(g.time,0);
  };
  window.readBrood=()=>{
    const save=g.exportSave();
    eggs=[];r.draw(g.time,0);
    if(save!==g.exportSave() || !g.validate(g.state))throw Error('Rendering changed campaign state');
    if(eggs.length!==1)throw Error('Expected a single egg in s32, got '+eggs.length);
    const legend=document.getElementById('soundCaption');
    if(legend.getAttribute('aria-hidden')!=='false')throw Error('Captions are hidden');
    return {room:g.room.id,phase:SoSPngRenderer.broodPhase(g),elapsed:round(g.rs.work['o12-02']||0),
      working:g.activeWork?.id==='o12-02',complete:!!g.state.flags.brood_seen,
      enemyCount:g.rs.enemies.length,liveCount:g.rs.enemies.filter(e=>e.hp>0).length,
      cameraPx:round(r.camera*r.canvas.width/r.W),caption:legend.textContent,...eggs[0]};
  };
  window.guardBrood=()=>{
    const save=g.exportSave();
    eggs=[]; r.draw(g.time,0);
    const scene=eggs.map(e=>e.asset);
    eggs=[]; r.egg({x:1879,z:.24},.8);
    if(save!==g.exportSave())throw Error('Guard changed campaign state');
    return {room:g.room.id,complete:!!g.state.flags.brood_seen,scene,other:eggs.map(e=>e.asset)};
  };
}"""


def restore(page, save, reduced=False):
    page.evaluate('restoreBrood', dict(save=save, reduced=reduced))
    page.clock.fast_forward(250)
    page.evaluate('__sos.closeAll()')


def tick(page, steps):
    # Each fast-forward dispatches a native frame capped at the 50 ms step.
    for _ in range(steps):
        page.clock.fast_forward(50)


def sample(page, phase, static=False):
    frame = page.evaluate('readBrood()')
    stage = 'closed' if static and not frame['complete'] else phase
    assert frame['phase'] == phase and frame['asset'] == 'organic/'+STAGES[stage], frame
    assert frame['error'] <= .01 and min(frame['edges']) >= 0, frame
    return frame


def cycle(page, save, capture=None, reduced=False, blocked=False):
    restore(page, save, reduced)
    frames = []
    page.keyboard.down('KeyE')
    try:
        for name, steps, phase in [('before',0,'closed'), ('closed',5,'closed'), ('tense',10,'tense'),
                                   ('opening',15,'opening'), ('open',15,'open'), ('complete',6,'open')]:
            tick(page, steps)
            frame = sample(page, phase, reduced or blocked)
            assert frame['working'] == (name not in ('before','complete')), frame
            assert frame['complete'] == (name == 'complete'), frame
            frames.append(dict(name=name, **frame))
            if capture and name in STAGES:
                capture(name)
    finally:
        page.keyboard.up('KeyE')
    # Close the story through the bridge and test both a later clock and a
    # fresh import. Neither should replay the activation or reseal the egg.
    page.evaluate('__sos.closeAll()')
    tick(page, 8)
    saved = page.evaluate('__sos.game.exportSave()')
    restore(page, saved, reduced)
    page.clock.fast_forward(30000)
    stable = sample(page, 'open')
    assert stable['complete'] and not stable['working'], stable
    if capture:
        capture('stable')
    frames.append(dict(name='stable', **stable))
    population = {(f['enemyCount'], f['liveCount']) for f in frames}
    assert len(population) == 1, frames
    return frames


def interruption(page, save):
    restore(page, save)
    page.keyboard.down('KeyE')
    tick(page, 30)
    page.keyboard.up('KeyE')
    before = sample(page, 'opening')
    tick(page, 2)
    released = sample(page, 'opening')
    page.evaluate('__sos.freeze()')
    saved = page.evaluate('__sos.game.exportSave()')
    page.clock.fast_forward(25000)
    paused = sample(page, 'opening')
    assert page.evaluate('__sos.game.exportSave()') == saved
    restore(page, saved)
    resumed = sample(page, 'opening')
    assert all(f['elapsed'] == before['elapsed'] and not f['working'] for f in (released,paused,resumed))
    page.keyboard.down('KeyE')
    tick(page, 15)
    opened = sample(page, 'open')
    tick(page, 6)
    page.keyboard.up('KeyE')
    completed = sample(page, 'open')
    assert completed['complete']
    return dict(before=before, released=released, paused=paused, resumed=resumed,
                opened=opened, completed=completed)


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
    saves = json.loads(subprocess.check_output(['node','-e',SAVES], cwd=ROOT))
    report = dict(scope=['s32'], operationId='o12-02', views=[], captures={}, errors=[], blocked=[],
                  interruptions={}, guards={}, fallback=[],
                  sources={phase: sha256((web/'dlc'/VISUAL/f'sprites/organic/{key}.png').read_bytes()).hexdigest()
                           for phase,key in STAGES.items()},
                  saveSources={mode:{id:sha256(save.encode()).hexdigest() for id,save in rooms.items()}
                               for mode,rooms in saves.items()})

    class Server(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(('127.0.0.1',0), partial(Server, directory=str(web/'dlc'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium, args=['--disable-gpu'])
        url = f'http://127.0.0.1:{server.server_port}/{VISUAL}/'
        report['chromium'] = browser.version

        def start(block=False):
            p = browser.new_page(viewport=dict(width=1366,height=768), device_scale_factor=1)
            p.on('pageerror', lambda error: report['errors'].append(str(error)))
            p.on('response', lambda r: report['errors'].append(r.url) if r.status>=400 else None)
            p.on('requestfailed', lambda r: (report['blocked'] if block and
                 r.url==url+'sprites/organic/egg-opening.png' else report['errors']).append(r.url.rsplit('/',1)[-1]))
            p.clock.install(time='2026-12-15T05:00:00Z')
            p.clock.pause_at('2026-12-15T05:00:01Z')
            if block:
                p.route('**/organic/egg-opening.png', lambda route: route.abort())
            p.goto(url+'?qa', wait_until='load')
            p.evaluate("""()=>{
              document.getElementById('difficulty').value='exploration';
              document.getElementById('newBtn').click();
              __sos.closeAll();__sos.freeze();
            }""")
            p.clock.fast_forward(5000)
            p.evaluate(OBSERVE)
            p.evaluate('restoreBrood', dict(save=saves['HYBRID']['approach'], reduced=False))
            p.wait_for_load_state('networkidle')
            return p

        page = start()
        for mode, rooms in saves.items():
            for width,height in SIZES:
                page.set_viewport_size(dict(width=width,height=height))

                def capture(name):
                    key = f'brood-{mode}-{width}-{name}.png'
                    report['captures'][key] = sha256(page.screenshot(path=out/key)).hexdigest()

                for reduced in (False,True):
                    frames = cycle(page, rooms['approach'], capture if width in (1366,390) and not reduced else None,
                                   reduced=reduced)
                    report['views'].append(dict(mode=mode,width=width,height=height,reduced=reduced,frames=frames))
                print(mode, width, 'ok', flush=True)
            page.set_viewport_size(dict(width=1366,height=768))
            report['interruptions'][mode] = interruption(page, rooms['approach'])
            report['guards'][mode] = []
            for room in ('s32','s33'):
                restore(page, rooms[room])
                guard = page.evaluate('guardBrood()')
                assert guard['other'] == ['organic/egg'], guard
                assert guard['scene'] == (['organic/egg-open'] if room=='s32' else []), guard
                report['guards'][mode].append(guard)
        page.close()
        page = start(block=True)
        report['fallback'] = cycle(page, saves['HYBRID']['approach'], blocked=True)
        page.close()
        browser.close()
        server.shutdown()
    assert report['blocked'] == ['egg-opening.png'] and not report['errors'], report['errors']
    (out/'brood.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print('PASS', len(report['views']), 'views,', len(report['captures']), 'screenshots')


if __name__ == '__main__':
    main()

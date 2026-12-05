"""Observe the existing Karine hold patrol with real RAF and original PNG decoding.

This is a prepared-room rendering check, not a campaign walkthrough. The QA
room entry and player starting position are declared fixtures. Actors, routes,
speeds, phases and simulation time are never assigned by this observer.
"""
import argparse
import functools
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--video', action='store_true', help='Also record WebM when Playwright FFmpeg is installed')
args = parser.parse_args()
root = args.root.resolve()
output = args.output.resolve()
if output == root or root in output.parents:
    parser.error('Evidence must remain outside the checkout')
if output.exists() and any(output.iterdir()):
    parser.error('Use a new empty evidence directory')
output.mkdir(parents=True, exist_ok=True)
paths = ['dlc/covenant/index.html', 'dlc/covenant/sprites-v011.json',
         'modules/covenant/dlc/covenant/sprite-art-v011.js',
         'modules/covenant/dlc/covenant/sprite-registry-v011.js',
         'modules/covenant/dlc/covenant/core.js', 'modules/covenant/dlc/covenant/content.js',
         'assets/openai/sprites/alien-covenant-v022/manifest.json']
paths += ['assets/openai/sprites/alien-covenant-v022/' + key + '-walk-' + str(i).zfill(2) + '.png'
          for key in ['karine'] for i in range(1, 9)]
hashes = lambda: {p: hashlib.sha256((root / p).read_bytes()).hexdigest() for p in paths}
report = dict(ok=False, sourceBefore=hashes(), checks=[], contexts=[], errors=[],
              fixture='QA go(landerhold,true), player x120/z0.92; real native patrols and RAF thereafter. No actor, route, speed, phase, facing or time writes.',
              limitations=['Prepared rendering contexts, not full campaign traversal or human playtest.',
                           'Generated game walks; film likeness and motion fidelity are not certified.',
                           'Mobile viewport/touch are Chromium emulation, not a physical phone.'])
def flush():
    (output / 'browser.json').write_text(json.dumps(report, indent=2) + '\n')
def check(name, condition):
    report['checks'].append(dict(name=name, ok=bool(condition)))
    flush()
    print(('PASS ' if condition else 'FAIL ') + name, flush=True)
    assert condition, name
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(root)))
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path='/usr/bin/chromium')
        report['chromium'] = browser.version
        cases = [(name, failed, size) for name, size in [('desktop', dict(width=1600, height=1000)),
                 ('mobile', dict(width=390, height=844))] for failed in [False, True]]
        for viewport_name, failed, size in cases:
            mode = viewport_name + ('-failed-karine-phase' if failed else '-normal')
            context = browser.new_context(viewport=size, is_mobile=viewport_name=='mobile', has_touch=viewport_name=='mobile', service_workers='block',
                **({'record_video_dir': str(output / 'video')} if args.video else {}))
            if failed:
                context.route('**/alien-covenant-v022/karine-walk-04.png', lambda route: route.abort())
            page = context.new_page()
            page.on('pageerror', lambda error: report['errors'].append(str(error)))
            page.goto('http://127.0.0.1:' + str(server.server_port) + '/dlc/covenant/?qa=1', wait_until='load')
            page.wait_for_function('!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==="ready"')
            fixture = page.evaluate('''() => {
              const q=__COVENANT_QA__,e=q.engine;q.go('landerhold',true);
              e.state.player.x=120;e.state.player.z=.92;
              const r=q.renderer;r.karineDrawsV022={};r.karineFallbacksV022={};r.karinePositionsV022={};
              r.karineOriginalPoseV022=r.drawPose;r.karineOriginalHumanV022=r.human;
              r.drawPose=function(sprite,height,anchor){
                if(sprite.cycle==='karine-walk'){
                  const key=sprite.entry.key,a=e.state.crew['karine-hold'],m=this.c.getTransform();
                  const obs=this.npcWalkObservationsV019.get(a.id);
                  const b=sprite.entry.alphaBounds,pivot=anchor||sprite.entry.anchor,k=height/(b[3]-b[1]);
                  const edges=[m.e+(b[0]-pivot[0])*k*m.a,m.e+(b[2]-pivot[0])*k*m.a];
                  this.karineDrawsV022[sprite.entry.id+':'+a.facing]={id:sprite.entry.id,actor:a.id,
                    x:a.x,z:a.z,time:e.state.time,phase:a.phase,facing:a.facing,
                    moved:!!obs?.moving,a:m.a,d:m.d,height,
                    groundError:Math.abs(m.f/this.scale-this.project(a.x,a.z).y),
                    fullyVisible:Math.min(...edges)>=0&&Math.max(...edges)<=this.canvas.width
                      &&m.f+(b[1]-pivot[1])*k*m.d>=0&&m.f<=this.canvas.height,
                    supportAtAlphaBottom:sprite.entry.anchor[1]===sprite.entry.alphaBounds[3]};
                }return this.karineOriginalPoseV022(sprite,height,anchor);
              };
              r.human=function(actor,role,moving){const before=this.spriteDrawsV011.human;
                if(role==='karine'&&actor.phase==='walk')this.karinePositionsV022[actor.x+':'+actor.facing]={x:actor.x,facing:actor.facing};
                const result=this.karineOriginalHumanV022(actor,role,moving);
                if(role==='karine'&&actor.phase==='walk'&&before===this.spriteDrawsV011.human)
                  this.karineFallbacksV022[actor.id]=(this.karineFallbacksV022[actor.id]||0)+1;
                return result;};
              return {room:e.room.id,player:{...e.state.player},actors:e.crew().map(a=>({...a})),
                definitions:e.crew().map(a=>e.actorDefs.get(a.id))};
            }''')
            check(mode + ': original Karine presence and route exist',
                  {a['id'] for a in fixture['actors']} == {'karine-hold'})
            expected = [] if failed else ['karine']
            if failed:
                page.wait_for_function("""()=>{const q=__COVENANT_QA__,a=q.engine.state.crew['karine-hold'];return (q.renderer.karineFallbacksV022[a.id]||0)>10&&a.x>380}""",timeout=90000)
            page.wait_for_function('''keys=>keys.every(key=>[-1,1].every(facing=>
              Array.from({length:8},(_,i)=>key+'-walk-'+String(i+1).padStart(2,'0')).every(id=>{
                const row=__COVENANT_QA__.renderer.karineDrawsV022[id+':'+facing];
                return row?.moved&&row.phase==='walk'&&row.a*facing>0&&row.d>0;})))''',
                arg=expected, timeout=90000)
            frozen = page.evaluate('''() => {const q=__COVENANT_QA__;q.freeze();
              const before=JSON.stringify(q.engine.state);q.renderer.frame(0,{});
              return {pure:before===JSON.stringify(q.engine.state),state:q.snapshot(),
                draws:Object.values(q.renderer.karineDrawsV022),fallbacks:q.renderer.karineFallbacksV022,
                registry:CovenantSpritesV011.inspect(),positions:Object.values(q.renderer.karinePositionsV022)};}''')
            if failed:
                check(mode + ': native patrol moves while unavailable images use fallback',
                      max(p['x'] for p in frozen['positions']) - min(p['x'] for p in frozen['positions']) > 20)
            else:
                check(mode + ': all eight phases draw in both native travel directions', len(frozen['draws']) == 16)
            check(mode + ': rendering does not write simulation state', frozen['pure'])
            if failed:
                check(mode + ': failed phase disables the entire Karine cycle and preserves visible fallback',
                      not any(d['actor'] == 'karine-hold' for d in frozen['draws'])
                      and frozen['fallbacks'].get('karine-hold', 0) > 0
                      and next(c for c in frozen['registry']['cycles'] if c['key']=='karine')['ready'] is False
)
            else:
                check(mode + ': all eight original Karine walk images decoded',
                      len([i for i in frozen['registry']['images'] if i['id'].startswith('karine-walk-') and i['status']=='ready']) == 8)
                check(mode + ': every measured support touches the native floor in both directions',
                      len(frozen['draws']) == 16 and all(d['groundError'] < .01 and d['supportAtAlphaBottom']
                          and d['fullyVisible'] for d in frozen['draws']))
                last = page.evaluate('Object.values(__COVENANT_QA__.renderer.karineDrawsV022).at(-1)')
                page.wait_for_timeout(180)
                paused = page.evaluate('''()=>{const q=__COVENANT_QA__,before=JSON.stringify(q.snapshot());
                  q.renderer.frame(0,{});return {pure:before===JSON.stringify(q.snapshot()),
                    draw:Object.values(q.renderer.karineDrawsV022).at(-1)}}''')
                check(mode + ': pause preserves the exact Karine phase and simulation', paused['pure'] and paused['draw'] == last)
            page.locator('#scene').screenshot(path=str(output / (mode+'.png')))
            report['contexts'].append(dict(mode=mode, viewport=size, mobileEmulated=viewport_name=='mobile', fixture=fixture, observation=frozen, capture=mode+'.png'))
            flush()
            context.close()
        browser.close()
    report['sourceAfter'] = hashes()
    check('Native PNGs and runtime sources remain unchanged during observation', report['sourceBefore']==report['sourceAfter'])
    check('No browser page errors', not report['errors'])
    report['ok'] = True
finally:
    server.shutdown();server.server_close();thread.join(timeout=2);flush()

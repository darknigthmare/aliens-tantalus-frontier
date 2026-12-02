"""Observe two existing bridge patrols with real RAF and original PNG decoding.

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
         'assets/openai/sprites/alien-covenant-v015/manifest.json']
paths += ['assets/openai/sprites/alien-covenant-v015/' + key + '-walk-' + str(i).zfill(2) + '.png'
          for key in ['ricks', 'oram'] for i in range(1, 9)]
hashes = lambda: {p: hashlib.sha256((root / p).read_bytes()).hexdigest() for p in paths}
report = dict(ok=False, sourceBefore=hashes(), checks=[], contexts=[], errors=[],
              fixture='QA go(bridge,true), player x1505/z0.92; real native patrols and RAF thereafter. No actor, route, speed, phase, facing or time writes.',
              limitations=['Prepared rendering contexts, not full campaign traversal or human playtest.',
                           'Generated game walks; film likeness and motion fidelity are not certified.'])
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
        for failed in [False, True]:
            mode = 'failed-ricks-phase' if failed else 'normal'
            context = browser.new_context(viewport=dict(width=1600, height=1000), service_workers='block')
            if failed:
                context.route('**/alien-covenant-v015/ricks-walk-04.png', lambda route: route.abort())
            page = context.new_page()
            page.on('pageerror', lambda error: report['errors'].append(str(error)))
            page.goto('http://127.0.0.1:' + str(server.server_port) + '/dlc/covenant/?qa=1', wait_until='load')
            page.wait_for_function('!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==="ready"')
            fixture = page.evaluate('''() => {
              const q=__COVENANT_QA__,e=q.engine;q.go('bridge',true);
              e.state.player.x=1505;e.state.player.z=.92;
              const r=q.renderer;r.bridgeDrawsV019={};r.bridgeFallbacksV019={};
              r.bridgeOriginalPoseV019=r.drawPose;r.bridgeOriginalHumanV019=r.human;
              r.drawPose=function(sprite,height,anchor){
                if(['ricks-walk','oram-walk'].includes(sprite.cycle)){
                  const key=sprite.entry.key,a=e.state.crew[key+'-bridge'],m=this.c.getTransform();
                  const obs=this.npcWalkObservationsV019.get(a.id);
                  this.bridgeDrawsV019[sprite.entry.id+':'+a.facing]={id:sprite.entry.id,actor:a.id,
                    x:a.x,z:a.z,time:e.state.time,phase:a.phase,facing:a.facing,
                    moved:!!obs?.moving,a:m.a,d:m.d,height};
                }return this.bridgeOriginalPoseV019(sprite,height,anchor);
              };
              r.human=function(actor,role,moving){const before=this.spriteDrawsV011.human;
                const result=this.bridgeOriginalHumanV019(actor,role,moving);
                if(['ricks','oram'].includes(role)&&actor.phase==='walk'&&before===this.spriteDrawsV011.human)
                  this.bridgeFallbacksV019[actor.id]=(this.bridgeFallbacksV019[actor.id]||0)+1;
                return result;};
              return {room:e.room.id,player:{...e.state.player},actors:e.crew().map(a=>({...a})),
                definitions:e.crew().map(a=>e.actorDefs.get(a.id))};
            }''')
            check(mode + ': original bridge presences and routes exist',
                  {a['id'] for a in fixture['actors']} == {'ricks-bridge', 'oram-bridge'})
            expected = ['oram'] if failed else ['ricks', 'oram']
            page.wait_for_function('''keys=>keys.every(key=>[-1,1].every(facing=>
              Array.from({length:8},(_,i)=>key+'-walk-'+String(i+1).padStart(2,'0')).every(id=>{
                const row=__COVENANT_QA__.renderer.bridgeDrawsV019[id+':'+facing];
                return row?.moved&&row.phase==='walk'&&row.a*facing>0&&row.d>0;})))''',
                arg=expected, timeout=90000)
            frozen = page.evaluate('''() => {const q=__COVENANT_QA__;q.freeze();
              const before=JSON.stringify(q.engine.state);q.renderer.frame(0,{});
              return {pure:before===JSON.stringify(q.engine.state),state:q.snapshot(),
                draws:Object.values(q.renderer.bridgeDrawsV019),fallbacks:q.renderer.bridgeFallbacksV019,
                registry:CovenantSpritesV011.inspect()};}''')
            check(mode + ': all intended phases draw in both native travel directions',
                  all(len([d for d in frozen['draws'] if d['actor'] == key+'-bridge']) == 16 for key in expected))
            check(mode + ': rendering does not write simulation state', frozen['pure'])
            if failed:
                check(mode + ': failed phase disables entire Ricks cycle only',
                      not any(d['actor'] == 'ricks-bridge' for d in frozen['draws'])
                      and frozen['fallbacks'].get('ricks-bridge', 0) > 0
                      and next(c for c in frozen['registry']['cycles'] if c['key']=='ricks')['ready'] is False
                      and next(c for c in frozen['registry']['cycles'] if c['key']=='oram')['ready'] is True)
            else:
                check(mode + ': all sixteen original walk images decoded',
                      len([i for i in frozen['registry']['images'] if i['id'].startswith(('ricks-walk-','oram-walk-')) and i['status']=='ready']) == 16)
            page.locator('#scene').screenshot(path=str(output / (mode+'.png')))
            report['contexts'].append(dict(mode=mode, fixture=fixture, observation=frozen, capture=mode+'.png'))
            flush()
            context.close()
        browser.close()
    report['sourceAfter'] = hashes()
    check('Native PNGs and runtime sources remain unchanged during observation', report['sourceBefore']==report['sourceAfter'])
    check('No browser page errors', not report['errors'])
    report['ok'] = True
finally:
    server.shutdown();server.server_close();thread.join(timeout=2);flush()

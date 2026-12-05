"""Observe the existing Weyland hold patrol with real RAF and original PNG decoding.

This observer enters the independent tableau through its public UI and reaches
the existing patrol using native keyboard or emulated touch controls. Actors,
routes, positions, speeds, phases and simulation time are never assigned.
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
         'assets/openai/sprites/alien-covenant-v024/manifest.json']
paths += ['assets/openai/sprites/alien-covenant-v024/' + key + '-walk-' + str(i).zfill(2) + '.png'
          for key in ['weyland'] for i in range(1, 9)]
hashes = lambda: {p: hashlib.sha256((root / p).read_bytes()).hexdigest() for p in paths}
report = dict(ok=False, sourceBefore=hashes(), checks=[], contexts=[], errors=[],
              fixture='Public new campaign, pause/title, Prologue button, native keyboard or Chromium touch-control movement to x>=1320. No room/player/actor/route/speed/phase/facing/time edits. Read-only renderer instrumentation, native pause and explicit scene export/import. Public tableau exit and campaign resume verify isolation',
              limitations=['Public opening/tableau journeys, not full campaign traversal or human playtest.',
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
            mode = viewport_name + ('-failed-weyland-phase' if failed else '-normal')
            context = browser.new_context(viewport=size, is_mobile=viewport_name=='mobile', has_touch=viewport_name=='mobile', service_workers='block',
                **({'record_video_dir': str(output / 'video')} if args.video else {}))
            if failed:
                context.route('**/alien-covenant-v024/weyland-walk-04.png', lambda route: route.abort())
            page = context.new_page()
            page.on('pageerror', lambda error: report['errors'].append(str(error)))
            page.goto('http://127.0.0.1:' + str(server.server_port) + '/dlc/covenant/?qa=1', wait_until='load')
            page.wait_for_function('!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==="ready"')
            page.locator('#begin').click()
            page.wait_for_function("!__COVENANT_QA__.engine.paused&&__COVENANT_QA__.engine.room.id==='cryo'")
            page.keyboard.press('Escape')
            page.locator('[data-do="title"]').click()
            campaign = page.evaluate("localStorage.getItem('atf.mire.covenant.v1')")
            check(mode + ': a real new campaign archive exists before opening the tableau',
                  bool(campaign) and page.locator('#prologueFront').is_visible())
            page.locator('#prologueFront').click()
            page.wait_for_function("__COVENANT_QA__.engine.room.id==='whiteroom'&&!__COVENANT_QA__.engine.paused")
            start_x = page.evaluate('__COVENANT_QA__.engine.state.player.x')
            if viewport_name == 'mobile':
                control = page.locator('[data-hold="right"]')
                box = control.bounding_box()
                assert box, 'Native mobile right control must be visible'
                touch = context.new_cdp_session(page)
                touch.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=1)]))
                page.wait_for_function('__COVENANT_QA__.engine.state.player.x>=1320', timeout=20000)
                touch.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
            else:
                page.keyboard.down('ArrowRight')
                page.wait_for_function('__COVENANT_QA__.engine.state.player.x>=1320', timeout=20000)
                page.keyboard.up('ArrowRight')
            end_x = page.evaluate('__COVENANT_QA__.engine.state.player.x')
            check(mode + ': real keyboard or emulated touch movement reaches Weyland without position edits', end_x-start_x>100)
            fixture = page.evaluate('''() => {
              const q=__COVENANT_QA__,e=q.engine;
              const r=q.renderer;r.weylandDrawsV024={};r.weylandFallbacksV024={};r.weylandPositionsV024={};
              r.weylandOriginalPoseV024=r.drawPose;r.weylandOriginalHumanV024=r.human;
              r.drawPose=function(sprite,height,anchor){
                if(sprite.cycle==='weyland-walk'){
                  this.weylandWalkCountV024=(this.weylandWalkCountV024||0)+1;
                  const key=sprite.entry.key,a=e.state.crew['weyland-opening'],m=this.c.getTransform();
                  const obs=this.npcWalkObservationsV019.get(a.id);
                  const b=sprite.entry.alphaBounds,pivot=anchor||sprite.entry.anchor,k=height/(b[3]-b[1]);
                  const edges=[m.e+(b[0]-pivot[0])*k*m.a,m.e+(b[2]-pivot[0])*k*m.a];
                  this.weylandDrawsV024[sprite.entry.id+':'+a.facing]={id:sprite.entry.id,actor:a.id,
                    x:a.x,z:a.z,time:e.state.time,phase:a.phase,facing:a.facing,
                    moved:!!obs?.moving,a:m.a,d:m.d,height,
                    groundError:Math.abs(m.f/this.scale-this.project(a.x,a.z).y),
                    fullyVisible:Math.min(...edges)>=0&&Math.max(...edges)<=this.canvas.width
                      &&m.f+(b[1]-pivot[1])*k*m.d>=0&&m.f<=this.canvas.height,
                    supportAtAlphaBottom:sprite.entry.anchor[1]===sprite.entry.alphaBounds[3]};
                }return this.weylandOriginalPoseV024(sprite,height,anchor);
              };
              r.human=function(actor,role,moving){const before=this.spriteDrawsV011.human;
                if(role==='weyland'&&actor.phase==='walk')this.weylandPositionsV024[actor.x+':'+actor.facing]={x:actor.x,facing:actor.facing};
                const result=this.weylandOriginalHumanV024(actor,role,moving);
                if(role==='weyland'&&actor.phase==='walk'&&before===this.spriteDrawsV011.human)
                  this.weylandFallbacksV024[actor.id]=(this.weylandFallbacksV024[actor.id]||0)+1;
                return result;};
              return {room:e.room.id,tableau:e.room.tableau,exits:e.room.exits,player:{...e.state.player},actors:e.crew().map(a=>({...a})),
                definitions:e.crew().map(a=>e.actorDefs.get(a.id))};
            }''')
            check(mode + ': original Weyland presence and route exist',
                  {a['id'] for a in fixture['actors']} == {'weyland-opening'} and fixture['tableau'] is True and not fixture['exits'])
            expected = [] if failed else ['weyland']
            if failed:
                page.wait_for_function("""()=>{const q=__COVENANT_QA__,a=q.engine.state.crew['weyland-opening'];const xs=Object.values(q.renderer.weylandPositionsV024).map(p=>p.x);return (q.renderer.weylandFallbacksV024[a.id]||0)>10&&xs.length>2&&Math.max(...xs)-Math.min(...xs)>20}""",timeout=90000)
            page.wait_for_function('''keys=>keys.every(key=>[-1,1].every(facing=>
              Array.from({length:8},(_,i)=>key+'-walk-'+String(i+1).padStart(2,'0')).every(id=>{
                const row=__COVENANT_QA__.renderer.weylandDrawsV024[id+':'+facing];
                return row?.moved&&row.phase==='walk'&&row.a*facing>0&&row.d>0;})))''',
                arg=expected, timeout=90000)
            frozen = page.evaluate('''() => {const q=__COVENANT_QA__;q.freeze();
              const before=JSON.stringify(q.engine.state);q.renderer.frame(0,{});
              return {pure:before===JSON.stringify(q.engine.state),state:q.snapshot(),
                draws:Object.values(q.renderer.weylandDrawsV024),fallbacks:q.renderer.weylandFallbacksV024,
                registry:CovenantSpritesV011.inspect(),positions:Object.values(q.renderer.weylandPositionsV024)};}''')
            if failed:
                check(mode + ': native patrol moves while unavailable images use fallback',
                      max(p['x'] for p in frozen['positions']) - min(p['x'] for p in frozen['positions']) > 20)
            else:
                check(mode + ': all eight phases draw in both native travel directions', len(frozen['draws']) == 16)
            check(mode + ': rendering does not write simulation state', frozen['pure'])
            if failed:
                check(mode + ': failed phase disables the entire Weyland cycle and preserves visible fallback',
                      not any(d['actor'] == 'weyland-opening' for d in frozen['draws'])
                      and frozen['fallbacks'].get('weyland-opening', 0) > 0
                      and next(c for c in frozen['registry']['cycles'] if c['key']=='weyland')['ready'] is False
)
            else:
                check(mode + ': all eight original Weyland walk images decoded',
                      len([i for i in frozen['registry']['images'] if i['id'].startswith('weyland-walk-') and i['status']=='ready']) == 8)
                check(mode + ': every measured support touches the native floor in both directions',
                      len(frozen['draws']) == 16 and all(d['groundError'] < .01 and d['supportAtAlphaBottom']
                          and d['fullyVisible'] for d in frozen['draws']))
                last = page.evaluate('Object.values(__COVENANT_QA__.renderer.weylandDrawsV024).at(-1)')
                page.wait_for_timeout(180)
                paused = page.evaluate('''()=>{const q=__COVENANT_QA__,before=JSON.stringify(q.snapshot());
                  q.renderer.frame(0,{});return {pure:before===JSON.stringify(q.snapshot()),
                    draw:Object.values(q.renderer.weylandDrawsV024).at(-1)}}''')
                check(mode + ': pause preserves the exact Weyland phase and simulation', paused['pure'] and paused['draw'] == last)
            page.locator('#scene').screenshot(path=str(output / (mode+'.png')))
            campaign_untouched = page.evaluate("localStorage.getItem('atf.mire.covenant.v1')") == campaign
            check(mode + ': walking and pausing in the independent tableau preserve exact campaign archive bytes', campaign_untouched)
            continuation = dict(campaignArchivePreserved=campaign_untouched, playerStartX=start_x, playerEndX=end_x)
            if not failed:
                roundtrip = page.evaluate('''() => {const q=__COVENANT_QA__,e=q.engine,r=q.renderer;
                  const archive=e.export(),a=e.state.crew['weyland-opening'],count=r.weylandWalkCountV024;
                  e.import(archive);q.freeze();return {positionPreserved:e.state.crew['weyland-opening'].x===a.x,
                    freshStateRequiresDisplacement:r.weylandWalkCountV024===count,count};}''')
                check(mode + ': explicit scene archive import preserves position and requires fresh displacement',
                      roundtrip['positionPreserved'] and roundtrip['freshStateRequiresDisplacement'])
                page.evaluate('__COVENANT_QA__.resume()')
                page.wait_for_function('count=>(__COVENANT_QA__.renderer.weylandWalkCountV024||0)>count+2', arg=roundtrip['count'], timeout=30000)
                check(mode + ': resumed native movement draws the cycle after explicit scene import', True)
                continuation['roundtrip'] = roundtrip
            page.locator('#leaveScene').click()
            page.wait_for_function('!document.querySelector("#front").hidden')
            check(mode + ': public tableau exit preserves exact campaign archive bytes',
                  page.evaluate("localStorage.getItem('atf.mire.covenant.v1')") == campaign)
            page.locator('#resume').click()
            page.wait_for_function("__COVENANT_QA__.engine.room.id==='cryo'")
            resumed = page.evaluate('''() => {const q=__COVENANT_QA__;q.freeze();return {state:q.engine.state,
              tableau:!!q.engine.room.tableau,actorIds:q.engine.crew().map(a=>a.id)}}''')
            original = json.loads(campaign)['state']
            check(mode + ': public campaign resume excludes Weyland and preserves prior mission progress',
                  not resumed['tableau'] and 'weyland-opening' not in resumed['actorIds']
                  and resumed['state']['actions'] == original['actions']
                  and resumed['state']['visited'] == original['visited'])
            continuation['campaignResume'] = dict(room=resumed['state']['room'],actorIds=resumed['actorIds'])
            report['contexts'].append(dict(mode=mode, viewport=size, mobileEmulated=viewport_name=='mobile', fixture=fixture, observation=frozen, capture=mode+'.png', continuation=continuation))
            flush()
            context.close()
        browser.close()
    report['sourceAfter'] = hashes()
    check('Native PNGs and runtime sources remain unchanged during observation', report['sourceBefore']==report['sourceAfter'])
    check('No browser page errors', not report['errors'])
    report['ok'] = True
finally:
    server.shutdown();server.server_close();thread.join(timeout=2);flush()

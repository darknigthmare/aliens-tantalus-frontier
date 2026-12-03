"""Observe both injured-Walter consumers through public imports and real input.

Each prepared archive is made by a fresh native CovenantEngine.enter(room),
outside the browser. The public file-import UI loads it; no pose, position,
route, facing, speed, progress, enemy or simulation-clock assignments follow.
Read-only renderer wrappers record original PNGs, support and transforms.
"""
import argparse
import functools
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import threading
import time
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
root, output = args.root.resolve(), args.output.resolve()
if output == root or root in output.parents:
    parser.error('Evidence must remain outside the checkout')
if output.exists() and any(output.iterdir()):
    parser.error('Use a new empty evidence directory')
output.mkdir(parents=True, exist_ok=True)
paths = ['dlc/covenant/index.html', 'dlc/covenant/sprites-v011.json',
         'modules/covenant/dlc/covenant/sprite-art-v011.js',
         'modules/covenant/dlc/covenant/sprite-registry-v011.js',
         'modules/covenant/dlc/covenant/core.js', 'modules/covenant/dlc/covenant/content.js',
         'assets/openai/sprites/alien-covenant-v025/manifest.json']
paths += ['assets/openai/sprites/alien-covenant-v025/walter-injured-' + side + '-walk-' + str(i).zfill(2) + '.png'
          for side in ['right', 'left'] for i in range(1, 9)]
hashes = lambda: {p: hashlib.sha256((root / p).read_bytes()).hexdigest() for p in paths}
report = dict(ok=False, sourceBefore=hashes(), checks=[], contexts=[], errors=[],
    fixture='Fresh native Engine.enter(nave|returncryo) archives imported with the public file chooser. Real keyboard or Chromium touch controls reach the first local mission action and unchanged patrol. Read-only renderer wrappers; explicit native pause. No simulation or movement injections.',
    limitations=['Prepared room archives are not a full campaign traversal or human playtest.',
                 'Mobile viewport and touch are Chromium emulation, not a physical phone.',
                 'Sixteen independent generated game poses; likeness, costume details and filmed gait are not certified 1:1.',
                 'Neither native consumer has an untilVisited retirement rule. Departure tests room-scoped absence, not an invented narrative retirement.',
                 'NPCs have no native jump/fall route. Airborne and stale-observation rejection are separate Node fixtures.'])

def flush():
    (output / 'browser.json').write_text(json.dumps(report, indent=2) + '\n')

def check(name, condition):
    report['checks'].append(dict(name=name, ok=bool(condition)))
    flush()
    print(('PASS ' if condition else 'FAIL ') + name, flush=True)
    assert condition, name

def snapshot(page):
    return page.evaluate('''() => {const e=__COVENANT_QA__.engine;return {
      room:e.room.id,paused:e.paused,dead:e.dead,player:{...e.state.player},time:e.state.time,
      actions:e.state.actions.slice(),crew:e.crew().map(a=>({...a}))};}''')

def import_file(page, archive, front=True):
    with page.expect_file_chooser() as chooser:
        page.locator('#importFront' if front else '[data-do="import"]').click()
    chooser.value.set_files(str(archive))

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

prepared = {}
for room in ['nave', 'returncryo']:
    code = ("const d=require('./modules/covenant/dlc/covenant/content.js');"
            "const {CovenantEngine}=require('./modules/covenant/dlc/covenant/core.js');"
            "const e=new CovenantEngine(d,{difficulty:'explorer'});e.enter(" + json.dumps(room) + ",'');"
            "process.stdout.write(JSON.stringify(e.export()));")
    result = subprocess.run(['node', '-e', code], cwd=root, text=True, capture_output=True, check=True)
    archive = output / ('prepared-' + room + '.json')
    archive.write_text(result.stdout + '\n')
    prepared[room] = archive
host_module = (root / 'src/save.js').as_uri()
code = ("import {createDefaultSave} from " + json.dumps(host_module) + ";"
        "const values={'atf-v78-selected-profile':'1'};for(const p of [1,2,3]){"
        "const s=createDefaultSave(p);s.player.name='QA Walter '+p;"
        "values['atf-v47-profile-'+p]=JSON.stringify(s);}console.log(JSON.stringify(values));")
host = json.loads(subprocess.run(['node', '--input-type=module', '-e', code],
    cwd=root, text=True, capture_output=True, check=True).stdout)
report['preparedArchives'] = {room:dict(path=p.name,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
                              for room,p in prepared.items()}
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(root)))
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path='/usr/bin/chromium')
        report['chromium'] = browser.version
        for viewport_name, size in [('desktop',dict(width=1600,height=1000)),('mobile',dict(width=390,height=844))]:
          for room, actor_id in [('nave','walter-nave'),('returncryo','synthetic-return')]:
           for failed in [False, True]:
            mode = viewport_name + '-' + room + ('-failed-walter-phase' if failed else '-normal')
            context = browser.new_context(viewport=size, is_mobile=viewport_name=='mobile',
                has_touch=viewport_name=='mobile', service_workers='block')
            context.add_init_script("if(!sessionStorage.getItem('walter-v025-host-seeded')){for(const [k,v] of Object.entries(" + json.dumps(host) + "))localStorage.setItem(k,v);sessionStorage.setItem('walter-v025-host-seeded','true');}")
            if failed:
                context.route('**/alien-covenant-v025/walter-injured-left-walk-04.png', lambda route: route.abort())
            page = context.new_page()
            page.set_default_timeout(20000)
            page.on('pageerror', lambda error: report['errors'].append(str(error)))
            page.goto('http://127.0.0.1:' + str(server.server_port) + '/dlc/covenant/?qa=1',wait_until='load')
            page.wait_for_function('!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==="ready"')
            import_file(page, prepared[room])
            page.wait_for_function('room=>__COVENANT_QA__.engine.room.id===room&&!__COVENANT_QA__.engine.paused',arg=room)
            initial = snapshot(page)
            check(mode + ': public import enters only the declared native room and consumer',
                initial['room']==room and [a['id'] for a in initial['crew']]==[actor_id]
                and initial['actions']==[] and abs(initial['player']['x']-160)<30)
            touch = context.new_cdp_session(page) if viewport_name=='mobile' else None

            def hold(key, predicate):
                if touch:
                    box = page.locator('[data-hold="' + {'ArrowRight':'right','ArrowLeft':'left','ArrowUp':'up','ArrowDown':'down'}[key] + '"]').bounding_box()
                    assert box, 'Native touch control must be visible'
                    touch.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=1)]))
                else:
                    page.keyboard.down(key)
                try:
                    page.wait_for_function(predicate,timeout=30000)
                finally:
                    if touch:
                        touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
                    else:
                        page.keyboard.up(key)

            def move(x=None,z=None):
                p = snapshot(page)['player']
                if z is not None and abs(z-p['z'])>.015 and room=='nave':
                    key='ArrowDown' if z>p['z'] else 'ArrowUp'
                    op='>=' if z>p['z'] else '<='
                    hold(key,'__COVENANT_QA__.engine.state.player.z'+op+str(z))
                p = snapshot(page)['player']
                if x is not None and abs(x-p['x'])>12:
                    key='ArrowRight' if x>p['x'] else 'ArrowLeft'
                    op='>=' if x>p['x'] else '<='
                    hold(key,'__COVENANT_QA__.engine.state.player.x'+op+str(x))

            def interact():
                if touch:
                    page.locator('[data-command="interact"]').tap()
                else:
                    page.keyboard.press('e')

            move(x=920 if room=='nave' else 900,z=.72 if room=='nave' else .5)
            interact()
            mission=room+'-a1'
            page.wait_for_function('id=>__COVENANT_QA__.engine.state.actions.includes(id)',arg=mission)
            check(mode + ': real input completes the original first local mission action',mission in snapshot(page)['actions'])
            if room=='nave':
                move(z=.30)
                move(x=1710)
            else:
                move(x=1450)
            fixture = page.evaluate('''id => {
              const q=__COVENANT_QA__,e=q.engine,r=q.renderer;
              r.walterDrawsV025={};r.walterFallbacksV025={};r.walterPositionsV025={};r.walterWalkCountV025=0;
              r.walterOriginalPoseV025=r.drawPose;r.walterOriginalHumanV025=r.human;
              r.drawPose=function(sprite,height,anchor){
                if(sprite.cycle?.startsWith('walter-injured-')){
                  const a=e.state.crew[id],m=this.c.getTransform(),obs=this.npcWalkObservationsV019.get(id);
                  const b=sprite.entry.alphaBounds,pivot=anchor||sprite.entry.anchor,k=height/(b[3]-b[1]);
                  const edges=[m.e+(b[0]-pivot[0])*k*m.a,m.e+(b[2]-pivot[0])*k*m.a];
                  this.walterWalkCountV025++;
                  this.walterDrawsV025[sprite.entry.id]={id:sprite.entry.id,actor:id,profile:e.appearance(a,e.crewRole(a)).id,
                    x:a.x,z:a.z,time:e.state.time,phase:a.phase,facing:a.facing,sourceFacing:sprite.entry.sourceFacing,
                    moved:!!obs?.moving,a:m.a,d:m.d,height,groundError:Math.abs(m.f/this.scale-this.project(a.x,a.z).y),
                    fullyVisible:Math.min(...edges)>=0&&Math.max(...edges)<=this.canvas.width
                      &&m.f+(b[1]-pivot[1])*k*m.d>=0&&m.f<=this.canvas.height,
                    supportAtAlphaBottom:sprite.entry.anchor[1]===sprite.entry.alphaBounds[3]};
                }return this.walterOriginalPoseV025(sprite,height,anchor);
              };
              r.human=function(a,role,moving){const before=this.spriteDrawsV011.human;
                if(a.id===id&&a.phase==='walk')this.walterPositionsV025[a.x+':'+a.facing]={x:a.x,z:a.z,facing:a.facing};
                const result=this.walterOriginalHumanV025(a,role,moving);
                if(a.id===id&&a.phase==='walk'&&before===this.spriteDrawsV011.human)
                  this.walterFallbacksV025[id]=(this.walterFallbacksV025[id]||0)+1;
                return result;};
              const a=e.state.crew[id],d=e.actorDefs.get(id);
              return {room:e.room.id,player:{...e.state.player},actor:{...a},definition:d,
                profile:e.appearance(a,e.crewRole(a)),enemyIds:e.enemies().map(a=>a.id)};
            }''',actor_id)
            expected_route=[dict(x=1920,z=.12),dict(x=2050,z=.12)] if room=='nave' else [dict(x=1630,z=.5),dict(x=1710,z=.5)]
            check(mode + ': observed costume and both native route endpoints are unchanged',
                fixture['definition']['route']==expected_route and fixture['definition']['speed']==26
                and fixture['profile']['id']=='walter-injured' and not fixture['profile'].get('gun')
                and not fixture['definition'].get('untilVisited') and not fixture['enemyIds'])
            if failed:
                page.wait_for_function('''id=>{const r=__COVENANT_QA__.renderer,p=Object.values(r.walterPositionsV025);
                  return (r.walterFallbacksV025[id]||0)>10&&[-1,1].every(f=>p.some(a=>a.facing===f))
                    &&Math.max(...p.map(a=>a.x))-Math.min(...p.map(a=>a.x))>20;}''',arg=actor_id,timeout=90000)
            else:
                page.wait_for_function('''()=>['right','left'].every(side=>Array.from({length:8},(_,i)=>
                  'walter-injured-'+side+'-walk-'+String(i+1).padStart(2,'0')).every(id=>{
                    const d=__COVENANT_QA__.renderer.walterDrawsV025[id];
                    return d?.moved&&d.phase==='walk'&&d.a>0&&d.d>0&&d.facing===d.sourceFacing;
                  }))''',timeout=90000)
            frozen=page.evaluate('''()=>{const q=__COVENANT_QA__,r=q.renderer;q.freeze();
              const before=JSON.stringify(q.snapshot());r.frame(0,{});return {pure:before===JSON.stringify(q.snapshot()),
                state:q.snapshot(),draws:Object.values(r.walterDrawsV025),fallbacks:r.walterFallbacksV025,
                positions:Object.values(r.walterPositionsV025),registry:CovenantSpritesV011.inspect()};}''')
            check(mode + ': renderer observation preserves simulation state',frozen['pure'])
            if failed:
                check(mode + ': one unavailable left phase disables both complete direction groups',
                    not frozen['draws'] and frozen['fallbacks'].get(actor_id,0)>10
                    and all(not c['ready'] for c in frozen['registry']['cycles'] if c['key'].startswith('walter-injured-'))
                    and {p['facing'] for p in frozen['positions']}=={-1,1})
            else:
                check(mode + ': all sixteen independent originals decode and draw without reflection',
                    len(frozen['draws'])==16 and all(d['a']>0 and d['facing']==d['sourceFacing'] and d['profile']=='walter-injured' for d in frozen['draws'])
                    and len([i for i in frozen['registry']['images'] if i['id'].startswith('walter-injured-') and i['status']=='ready'])==16)
                check(mode + ': every measured support reaches native floor within the canvas',
                    len(frozen['draws'])==16 and all(d['groundError']<.01 and d['supportAtAlphaBottom'] and d['fullyVisible'] for d in frozen['draws']))
            page.locator('#scene').screenshot(path=str(output/(mode+'.png')))
            page.evaluate('__COVENANT_QA__.resume()')
            page.locator('#pauseBtn').click()
            paused=snapshot(page)
            pause_state=page.evaluate('JSON.stringify(__COVENANT_QA__.snapshot())')
            page.wait_for_timeout(180)
            check(mode + ': public pause freezes phase, mission state and simulation time',paused['paused']
                and page.evaluate('JSON.stringify(__COVENANT_QA__.snapshot())')==pause_state)
            page.locator('[data-do="save"]').click()
            saved=page.evaluate("JSON.parse(localStorage.getItem('atf.mire.covenant.v1'))")
            with page.expect_download() as downloaded:
                page.locator('[data-do="export"]').click()
            exported=output/(mode+'-export.json')
            downloaded.value.save_as(str(exported))
            payload=json.loads(exported.read_text())
            check(mode + ': public save and export preserve the same native actor and completed mission',
                payload['state']==saved['state'] and payload['state']['room']==room
                and mission in payload['state']['actions'] and payload['format']=='ATF-COVENANT'
                and payload['version']==1 and payload['revision']==10)
            page.locator('[data-do="title"]').click()
            start=time.monotonic()
            import_file(page,exported)
            page.wait_for_function('room=>__COVENANT_QA__.engine.room.id===room&&!__COVENANT_QA__.engine.paused',arg=room)
            page.locator('#pauseBtn').click()
            imported=snapshot(page)
            imported_actor=next(a for a in imported['crew'] if a['id']==actor_id)
            elapsed=time.monotonic()-start
            check(mode + ': public archive import preserves mission and actor within real elapsed movement',
                imported['room']==room and imported['actions']==payload['state']['actions']
                and abs(imported_actor['x']-payload['state']['crew'][actor_id]['x'])<=26*elapsed+1)
            page.locator('[data-do="title"]').click()
            reload_saved=page.evaluate("JSON.parse(localStorage.getItem('atf.mire.covenant.v1'))")
            page.reload(wait_until='load')
            page.wait_for_function('!!window.__COVENANT_QA__')
            start=time.monotonic()
            page.locator('#resume').click()
            page.wait_for_function('room=>__COVENANT_QA__.engine.room.id===room&&!__COVENANT_QA__.engine.paused',arg=room)
            page.locator('#pauseBtn').click()
            reloaded=snapshot(page)
            reloaded_actor=next(a for a in reloaded['crew'] if a['id']==actor_id)
            check(mode + ': real page reload and Resume preserve the native archive and mission',
                reloaded['room']==room and reloaded['actions']==reload_saved['state']['actions']
                and abs(reloaded_actor['x']-reload_saved['state']['crew'][actor_id]['x'])<=26*(time.monotonic()-start)+1)
            page.locator('[data-do="cancel"]').click()
            if room=='nave':
                move(x=1250,z=.30)
                move(z=.5)
                move(x=65)
                destination='catacomb'
            else:
                move(x=530)
                destination='colonistvault'
            interact()
            page.wait_for_function('room=>__COVENANT_QA__.engine.room.id===room',arg=destination)
            departed=page.evaluate('''()=>{const q=__COVENANT_QA__;q.freeze();return {
              room:q.engine.room.id,crew:q.engine.crew().map(a=>a.id),actions:q.engine.state.actions.slice()};}''')
            check(mode + ': real existing exit removes the consumer from the current room without invented retirement',
                departed['room']==destination and actor_id not in departed['crew'] and mission in departed['actions'])
            storage=page.evaluate('Object.fromEntries(Object.entries(localStorage))')
            check(mode + ': all three host campaign profiles remain byte-identical',all(storage.get(k)==v for k,v in host.items()))
            report['contexts'].append(dict(mode=mode,viewport=size,mobileEmulated=viewport_name=='mobile',
                fixture=fixture,observation=frozen,capture=mode+'.png',archive=dict(export=exported.name,
                sha256=hashlib.sha256(exported.read_bytes()).hexdigest(),importElapsedSeconds=elapsed),departure=departed))
            flush()
            context.close()
        browser.close()
    report['sourceAfter']=hashes()
    check('Native PNGs and runtime sources remain byte-identical during observation',report['sourceBefore']==report['sourceAfter'])
    check('No browser page errors',not report['errors'])
    report['ok']=True
finally:
    server.shutdown();server.server_close();thread.join(timeout=2);flush()

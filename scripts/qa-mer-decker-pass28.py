"""Compare the two visual adapters on engine saves reached by normal traversal."""
import argparse
import base64
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'e276bc6abd28a598b2f005a534ed986200bf7e91'
WEB = 'dlc/sea-of-sorrows-visual/'
PATHS = [WEB+'src/'+s+'.js' for s in ('art-pack', 'png-renderer')]
ACTIONS = ['run', 'o01-01', 'o03-01', 'o03-02', 'o04-02']
SAVES = r"""
const {traverse}=require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const pairs={};
for(const mode of ['HYBRID','CLASSIC']) {
  const saves={}; pairs[mode]=saves;
  const tour=traverse(mode,false,'exploration',{
    fullTour:true,defensive:true,fieldFeatures:true,storageTour:true,sensorTour:true,
    lightingTour:true,pursuitTour:true,
    observe(g) {
      const job=g.current, n=g.nearby();
      if (!job || g.state.inventory.pistol || n?.id!==job.id || !g.operation(n)) return;
      if (!g.activeWork && !g.rs.work[n.id] && g.validate(g.state)) saves[n.id]=g.exportSave();
    }
  });
  if (!tour.passed || tour.rooms.length!==50 || tour.objectives!==33) throw Error(mode);
}
process.stdout.write(JSON.stringify(pairs));
"""

# A full render is requested after each 1/30 step. Observe actual texture
# draws, not the pose selector. Restart the same saved scene for reduced motion.
OBSERVE = r"""() => {
  const {game:g, renderer:r}=__sos;
  const ctx=r.ctx, draw=ctx.drawImage, human=r.human;
  let seen, drawing=false;
  r.human=function (actor,...args) {
    drawing=actor===g.p;
    try{return human.call(this,actor,...args)}finally{drawing=false}
  };
  ctx.drawImage=function (image,...args) {
    draw.call(this,image,...args);
    const match=drawing && image.src?.match(/\/characters\/(decker[^/]*?)\.png$/);
    if(match) seen=match[1];
  };
  window.replay=async ({action,save,capture,reduced})=>{
    __sos.closeAll(); __sos.freeze(); g.importSave(save); g.drainEvents();
    r.reduced=reduced; r.resize();
    const room=g.room.id, run=action==='run';
    if(g.current?.id!==(run?'o01-01':action))throw Error('Incorrect start');
    const poses=[], shots={}, directions={'-1':[], '1':[]};
    function paint(dt) {
      seen=null;
      r.draw(g.time,dt);
      if(!seen && !g.state.flags.equipped) throw Error(room+' player missing');
      return seen||'equipped';
    }
    const add=(arr,x)=>{if(arr.at(-1)!==x)arr.push(x)};
    const record=t=>{
      const id=paint(t);
      add(poses,id);
      if(run && g.p.moving && id.startsWith('decker-run'))add(directions[g.p.facing],id);
      if(capture && !shots[id] && (id.startsWith('decker-interact') ||
          (id.startsWith('decker-run') && g.p.facing===1))) {
        shots[id]=r.canvas.toDataURL('image/png').split(',')[1];
      }
      return id;
    };
    record(0);
    let frame=0, paused=false, completed=false;
    const before=g.state.stats.operations;
    for(;frame<120;frame++){
      const input=run ? (frame<18?{left:true,run:true}:frame<36?{right:true,run:true}:
        frame<41?{right:true}:{}) : {use:true};
      g.step(1/30,input); g.drainEvents();
      const id=record(1/30);
      if(frame===(run?8:33)){
        const snapshot=g.exportSave();
        if(paint(0)!==id || paint(0)!==id || snapshot!==g.exportSave())throw Error('Pause drift');
        paused=true;
      }
      if(run ? frame===41 : g.current?.id!==action){
        completed=run ? !g.p.moving && g.p.stamina<100 : g.state.stats.operations===before+1;
        break;
      }
    }
    if(!paused||!completed||!g.validate(g.state)||g.state.failed)throw Error('Incomplete '+action);
    const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(g.exportSave()));
    return {room,poses,directions,paused,completed,shots,frames:frame+1,
      stateSha256:[...new Uint8Array(data)].map(x=>x.toString(16).padStart(2,'0')).join('')};
  };
}"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run(browser, url, saves, old, errors, out, captures):
    rows = {}
    for mode, width, height in [('HYBRID', 1366, 768), ('CLASSIC', 390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height))
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
        for path, data in old.items():
            page.route(url+path, lambda route, request, blob=data:
                       route.fulfill(body=blob, content_type='text/javascript'))
        page.clock.install(time='2026-12-15T05:00:00Z')
        page.clock.pause_at('2026-12-15T05:00:01Z')
        page.goto(url+WEB+'?qa')
        page.evaluate("""async () => {
          document.getElementById('newBtn').click();
          __sos.closeAll(); __sos.freeze();
          await SoSPngRenderer.preload(['characters']);
        }""")
        page.evaluate(OBSERVE)
        for action in ACTIONS:
            save = saves[mode]['o01-01' if action == 'run' else action]
            case = dict(action=action, save=save, capture=not old, reduced=False)
            result = page.evaluate('replay', case)
            for pose, data in result.pop('shots').items():
                name = f'{mode}-{action}-{pose}.png'
                image = base64.b64decode(data)
                (out/name).write_bytes(image)
                captures[name] = sha256(image).hexdigest()
            if not old:
                static = page.evaluate('replay', dict(case, reduced=True, capture=False))
                assert result['stateSha256'] == static['stateSha256']
                assert not any(p.startswith(('decker-run','decker-interact')) for p in static['poses'])
            rows[mode,action] = dict(mode=mode, action=action, width=width, height=height,
                                     saveSha256=sha256(save.encode()).hexdigest(), **result)
            print('previous' if old else 'current', mode, action, result['poses'], flush=True)
        page.close()
    return rows


def main(args):
    out = args.output
    out.mkdir(exist_ok=True, parents=True)
    saves = json.loads(subprocess.check_output(['node','-e',SAVES], cwd=ROOT))
    old = {path:subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT) for path in PATHS}
    errors, captures, cases = [], {}, []
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        url = f'http://127.0.0.1:{server.server_port}/'
        prior = run(browser,url,saves,old,errors,out,captures)
        current = run(browser,url,saves,{},errors,out,captures)
        version = browser.version
        browser.close()
        server.shutdown()
    for key, row in current.items():
        past = prior[key]
        for field in ('saveSha256','stateSha256','frames','completed','room'):
            assert row[field] == past[field], (field,key)
        assert not any(p.startswith(('decker-run','decker-interact')) for p in past['poses'])
        if row['action']=='run':
            for poses in row['directions'].values():
                assert poses[:4]==['decker-run-'+p for p in ['a','pass-a','b','pass-b']], poses
        else:
            assert [p for p in row['poses'] if p.startswith('decker-interact')]==[
                'decker-interact-lift','decker-interact-reach','decker-interact-lift']
        row.update(before=past['poses'], after=row.pop('poses'), sameState=True, reduced=True)
        cases.append(row)
    assert not errors and len(captures)==24 and len(cases)==10, (errors,len(captures))
    result=dict(coverage=dict(before=0,after=len(cases),total=10), errors=errors,
                cases=cases, captures=captures, chromium=version, baseline=BASE,
                beforeFiles={path:sha256(data).hexdigest() for path,data in old.items()},
                afterFiles={path:sha256((ROOT/path).read_bytes()).hexdigest() for path in PATHS})
    (out/'decker-actions.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--chromium',default='/usr/bin/chromium')
    main(parser.parse_args())

"""Observe the native surface renderer at all 32 reviewed placements of the five V026 sprites.

The QA room loader, player position, camera and pause are declared fixtures.
Only the five new PNG requests are blocked in the failure contexts.
"""
import argparse
import functools
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import threading
from openpyxl import load_workbook
from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parents[1]
PACK = 'assets/openai/sprites/alien-covenant-v026'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=SOURCE)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--browser-executable', default='/usr/bin/chromium')
args = parser.parse_args()
root, output = args.root.resolve(), args.output.resolve()
if output == SOURCE or SOURCE in output.parents or output == root or root in output.parents or output.exists() and any(output.iterdir()):
    parser.error('Use a new empty evidence folder outside source and distribution')
output.mkdir(parents=True, exist_ok=True)
paths = ['dlc/covenant/index.html', 'dlc/covenant/sprites-v011.json']
art = json.loads((SOURCE / PACK / 'manifest.json').read_text())['assets']
occurrences = {p['id']: (asset, p) for asset in art for p in asset['nativeOccurrences']}
assert len(occurrences) == 17 and len(art) == 5
# Match all four families against the original workbook, never just a list
# copied from the runtime. The workbook and the signed V026 pack stay unchanged.
book = json.loads((SOURCE / PACK / 'manifest.json').read_text())['sourceWorkbook']
assert sha256((SOURCE / book['path']).read_bytes()).hexdigest() == book['sha256']
native = json.loads(subprocess.check_output(['node', '-e', '''
 const base='./modules/covenant/dlc/covenant/';
 const {compileManifest}=require(base+'sprite-registry-v011.js');
 const compiled=compileManifest(require('./dlc/covenant/sprites-v011.json'));
 const placements=[];
 for(const room of require(base+'content.js').rooms) for(const p of room.props) {
   const entry=compiled.resolve('prop',p.id,'idle',room.id);
   if(entry?.surfaceKind) placements.push({...p,room:room.id,sprite:entry.id});
 }
 console.log(JSON.stringify(placements));
'''], cwd=SOURCE, text=True))
by_id = {p['id']: p for p in native}
assert len(native) == len(by_id) == 32
assets = {a['id']: a for a in art}
wb = load_workbook(SOURCE / book['path'], read_only=True)
columns = ('id', 'kind', 'room', 'x', 'z', 'w', 'h', 'solid')
try:
    for i, row in enumerate(wb['Occurrences'].values, 1):
        if row[1] not in {a['propKind'] for a in art}:
            continue
        p = by_id[row[0]]
        assert tuple(p[k] for k in columns) == row[:8]
        asset = assets[p['sprite']]
        assert asset['propKind'] == p['kind']
        if p['id'] in occurrences:
            prior, occurrence = occurrences[p['id']]
            assert prior is asset and occurrence['excelRow'] == i
        else:
            occurrences[p['id']] = (asset, dict(p, excelRow=i))
            asset['rooms'].append(p['room'])
finally:
    wb.close()
assert set(occurrences) == set(by_id)
assert [p['id'] for p in native if p['solid']] == ['surveyblind-v8-p10']
paths += [a['path'] for a in art]


def hashes():
    return {p: sha256((root / p).read_bytes()).hexdigest() for p in paths}


report = dict(ok=False, crossings=[], sourceBefore=hashes(), checks=[], contexts=[], errors=[],
              fixture='Native go(room,true), player x, z and camera prepared for each view, paused simulation. '
                      'Separate image-failure contexts. Walking and jumping use native ticks at 60 Hz.',
              limitations=['Prepared rendering fixtures, no campaign progression claimed.',
                           'Mobile viewport emulated. No film-accuracy certification.'])
for p in paths:
    if sha256((SOURCE / p).read_bytes()).hexdigest() != report['sourceBefore'][p]:
        raise ValueError('Served bytes differ from source for ' + p)


def check(name, ok, details=None):
    report['checks'].append(dict(name=name, ok=bool(ok)))
    if not ok:
        raise AssertionError(name if details is None else (name, details))


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


# Observe the real draw dispatch and the inherited Canvas fallback. No prop is
# moved. The support line comes from the actual projected x/z, even on side maps.
observer = """()=>{
  const r=__COVENANT_QA__.renderer, parent=Object.getPrototypeOf(Object.getPrototypeOf(r));
  const prop=r.prop, legacy=parent.prop, draw=r.c.drawImage.bind(r.c);
  r.prop=function(o){this.observedProp=o;try{return prop.call(this,o)}finally{this.observedProp=null}};
  parent.prop=function(o){this.fallbacks?.push(o.id);return legacy.call(this,o)};
  r.c.drawImage=function(image,...a){
    const o=r.observedProp;
    if(o&&r.draws&&image.src?.includes('/alien-covenant-v026/')){
      const t=r.c.getTransform(), p=r.propPoint(o), k=r.scale;
      const footX=t.a*(a[4]+a[6]/2)+t.c*(a[5]+a[7])+t.e;
      const footY=t.b*(a[4]+a[6]/2)+t.d*(a[5]+a[7])+t.f;
      const upper=o.id==='surveyblind-v8-p10' && t.a<0;
      const halfWidth=Math.abs(t.a)*a[6]/2;
      const visible=footX-halfWidth>=0 && footX+halfWidth<=r.canvas.width;
      // The V017 fern extends 100 units past the right side of Windfall.
      // Its entire in-room portion must appear at the natural camera limit.
      const edge=o.id==='windfall-v8-p9' && o.x===2370 && o.w===260 &&
        __COVENANT_QA__.engine.room.width===2400 && footX-halfWidth>=0 &&
        footX<r.canvas.width && footX+halfWidth>r.canvas.width &&
        Math.abs(r.camera+r.W-2400)<1e-5;
      const ground=upper?p.y+(a[7]-o.h)*p.s:p.y;
      r.draws.push({id:o.id,upper,src:image.src.split('/').pop(),
        size:[image.naturalWidth,image.naturalHeight],crop:a.slice(0,4),
        drawn:a.slice(6),centreError:Math.abs(footX-p.x*k),groundError:Math.abs(footY-ground*k),
        visible,edge});
    }
    return draw(image,...a);
  };
}"""
# Large maps need two views. Player and camera remain clear of the inspected props.
views = [('landing', 1200), ('forest', 1000), ('forest', 2040), ('garden', 530),
         ('aqueduct', 1450), ('windfall', 925), ('sporehollow', 925), ('reeds', 2200),
         ('wheat', 2070), ('ravine', 1260), ('burning', 1680), ('plaza', 2110),
         ('lifter', 1300), ('cargo', 690), ('garden', 1740), ('windfall', 2050),
         ('sporehollow', 2050), ('surveyblind', 1020)]
server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=args.browser_executable,
                                     args=['--no-sandbox', '--disable-dev-shm-usage'])
        report['browser'] = browser.version
        for mode, viewport in [('desktop', (1728, 900)), ('mobile', (844, 390))]:
            controls = {}
            for failed in (False, True):
                context = browser.new_context(viewport=dict(width=viewport[0], height=viewport[1]),
                                              has_touch=mode == 'mobile', service_workers='block')
                if failed:
                    for asset in art:
                        context.route('**/' + asset['path'], lambda route: route.abort())
                page = context.new_page()
                page.on('pageerror', lambda e: report['errors'].append(str(e)))
                page.goto(f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1', wait_until='load')
                page.wait_for_function('!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==="ready"')
                page.evaluate(observer)
                seen = set()
                for room, x in views:
                    label = f"{mode}-{room}-{x}-" + ('fallback' if failed else 'normal')
                    page.evaluate("""([room,x])=>{
                      const q=__COVENANT_QA__,r=q.renderer;
                      q.go(room,true);q.engine.state.player.x=x-170;q.engine.state.player.z=.68;q.freeze();
                      r.camera=Math.max(0,Math.min(x-r.W/2,q.engine.room.width-r.W));r.frame(0);
                    }""", [room, x])
                    wanted = [a['id'] for a in art if room in a['rooms']]
                    page.wait_for_function("""ids=>{
                      const rows=CovenantSpritesV011.inspect().images;
                      return ids.every(id=>rows.some(r=>r.id===id&&r.status!=='loading'));
                    }""", arg=wanted)
                    result = page.evaluate("""()=>{
                      const q=__COVENANT_QA__,r=q.renderer,e=q.engine,before=JSON.stringify(e.state);
                      r.draws=[];r.fallbacks=[];r.frame(0);
                      return {pure:before===JSON.stringify(e.state),draws:r.draws,fallbacks:r.fallbacks,
                        camera:r.camera,width:r.W,room:e.room.id,props:e.room.props.map(({id,kind,x,z,w,h,solid})=>
                          ({id,kind,x,z,w,h,solid})),controls:[e.room.actions,e.room.exits,e.solidProps()],
                        images:CovenantSpritesV011.inspect().images};
                    }""")
                    check(label + ' · native room and simulation', result['pure'] and room == result['room'])
                    statuses = {r['id']: r['status'] for r in result['images']}
                    check(label + ' · PNG requests', all(statuses[k] == ('unavailable' if failed else 'ready')
                                                         for k in wanted))
                    native = {p['id']: p for p in result['props'] if p['id'] in occurrences}
                    check(label + ' · geometry', bool(native) and all(
                        all(occurrences[pid][1][k] == v for k, v in p.items()) and p['solid'] == (pid == 'surveyblind-v8-p10')
                        for pid, p in native.items()))
                    if failed:
                        check(label + ' · inherited drawing', not result['draws']
                              and set(native) <= set(result['fallbacks']))
                        check(label + ' · actions, exits and solids', controls[room, x] == result['controls'])
                        seen.update(native)
                    else:
                        controls[room, x] = result['controls']
                        if room == 'surveyblind':
                            log = [d for d in result['draws'] if d['id'] == 'surveyblind-v8-p10']
                            check(label + ' · two overlapping logs reach collision height',
                                  [d['upper'] for d in log] == [False, True]
                                  and sum(d['drawn'][1] for d in log) >= native['surveyblind-v8-p10']['h'])
                        for draw in result['draws']:
                            asset, prop = occurrences[draw['id']]
                            l, t, right, bottom = asset['alphaBounds']
                            w, h = draw['drawn']
                            check(label + ' · ' + prop['id'] + ' · source and support',
                                  draw['src'] == asset['id'] + '.png'
                                  and draw['size'] == [asset['width'], asset['height']]
                                  and draw['crop'] == [l, t, right - l, bottom - t]
                                  and 0 < w <= prop['w'] + 1e-8 and 0 < h <= prop['h'] + 1e-8
                                  and abs(w / h - (right - l) / (bottom - t)) < 1e-8
                                  and max(draw['centreError'], draw['groundError']) <= 1 / 1024)
                            if draw['visible'] or draw['edge']:
                                seen.add(prop['id'])
                    capture = output / (label + '.png')
                    page.screenshot(path=str(capture))
                    report['contexts'].append(dict(name=label, viewport=mode, room=room, centre=x, failed=failed,
                                                   camera=result['camera'], width=result['width'],
                                                   capture=capture.name, sha256=sha256(capture.read_bytes()).hexdigest(),
                                                   draws=result['draws'],
                                                   fallbacks=sorted(set(result['fallbacks']) & set(native))))
                check(mode + (' · all fallback placements' if failed else ' · all placements in frame'),
                      seen == set(occurrences), seen ^ set(occurrences))
                # Advance the native engine synchronously at 60 Hz, starting on
                # each bank. The same controls must work with all five files offline.
                for direction in (-1, 1):
                    travel = page.evaluate("""direction=>{
                      const q=__COVENANT_QA__, e=q.engine;
                      function traverse(jump){
                        q.go('surveyblind',true);
                        const p=e.state.player, log=e.solidProps().find(o=>o.id==='surveyblind-v8-p10');
                        const x0=log.x-direction*105;
                        Object.assign(p,{x:x0,z:log.z,facing:direction});
                        q.resume();
                        const started=jump&&e.jump(),keys=direction===1?{right:true}:{left:true};
                        let peak=0,onTop=false;
                        for(let i=0;i<95;i++){
                          e.tick(1/60,keys);
                          peak=Math.max(peak,p.y);
                          if(p.y===log.h&&e.grounded())onTop=true;
                        }
                        q.freeze();
                        return {x0,x:p.x,y:p.y,started,onTop,peak,room:e.room.id,ground:e.grounded()};
                      }
                      return {direction,walk:traverse(false),jump:traverse(true)};
                    }""", direction)
                    label = f"{mode} · {direction} · " + ('fallback' if failed else 'normal')
                    walk, jump = travel['walk'], travel['jump']
                    check(label + ' · walk up to the log',
                          walk['room'] == 'surveyblind' and walk['ground'] and walk['peak'] == 0
                          and 74 <= direction * (655 - walk['x']) < 77)
                    check(label + ' · jump, land on the log, walk off the other side',
                          jump['started'] and jump['onTop'] and jump['peak'] > 40 and jump['ground']
                          and jump['room'] == 'surveyblind' and jump['y'] == 0
                          and direction * (jump['x'] - 655) > 74)
                    if failed:
                        check(label + ' · same movement without art', controls[direction] == travel)
                    else:
                        controls[direction] = travel
                    report['crossings'].append(dict(viewport=mode, failed=failed, **travel))
                context.close()
        browser.close()
        check('No browser page errors', not report['errors'])
        report['sourceAfter'] = hashes()
        check('Reviewed source bytes stable', report['sourceBefore'] == report['sourceAfter'])
        report['ok'] = True
finally:
    server.shutdown()
    server.server_close()
    (output / 'browser.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(dict(ok=report['ok'], checks=len(report['checks']), contexts=len(report['contexts']))))

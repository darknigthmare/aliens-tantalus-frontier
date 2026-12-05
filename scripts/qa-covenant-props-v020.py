"""Decode the two unchanged seat originals at four native decorative occurrences.

Prepared rooms, player position and pause are declared fixtures. Rendering and
image-request failure are observed without altering native props or controls.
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
parser.add_argument('--browser-executable', default='/usr/bin/chromium')
args = parser.parse_args()
root, output = args.root.resolve(), args.output.resolve()
if root == output or root in output.parents or output.exists() and any(output.iterdir()):
    parser.error('Use a new empty evidence directory outside the checkout')
output.mkdir(parents=True, exist_ok=True)
ids = ['prop-seat-covenant-bridge', 'prop-seat-lander']
paths = ['dlc/covenant/index.html', 'dlc/covenant/sprites-v011.json',
         'modules/covenant/dlc/covenant/sprite-art-v011.js',
         'modules/covenant/dlc/covenant/sprite-registry-v011.js',
         'modules/covenant/dlc/covenant/core.js', 'modules/covenant/dlc/covenant/content.js',
         'assets/openai/sprites/alien-covenant-v015/manifest.json',
         'docs/covenant/PROP_ADMISSIONS_V020.json']
paths += ['assets/openai/sprites/alien-covenant-v015/' + identity + '.png' for identity in ids]
hashes = lambda: {path: hashlib.sha256((root / path).read_bytes()).hexdigest() for path in paths}
report = dict(ok=False, sourceBefore=hashes(), checks=[], contexts=[], errors=[],
    fixture='go(room,true), player x1000/z0.92, paused simulation; native props, projection, renderer and controls unchanged. Failed contexts abort only the two seat PNG requests.',
    limitations=['Prepared rendering fixtures are not a campaign playthrough.',
                 'Production concept references do not certify the final film set or 1:1 fidelity.',
                 'No occupied-seat state, seating interaction or console graphic is added.'])

def check(name, ok, detail=None):
    report['checks'].append(dict(name=name, ok=bool(ok), detail=detail))
    if not ok:
        raise AssertionError(name + ': ' + str(detail))

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=args.browser_executable,
                                    args=['--no-sandbox', '--disable-dev-shm-usage'])
        report['browser'] = browser.version
        for failed in (False, True):
            context = browser.new_context(viewport=dict(width=1920, height=1080), service_workers='block')
            if failed:
                for identity in ids:
                    context.route('**/alien-covenant-v015/' + identity + '.png', lambda route: route.abort())
            page = context.new_page()
            page.on('pageerror', lambda error: report['errors'].append(str(error)))
            page.goto(f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1', wait_until='load')
            page.wait_for_function('!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==="ready"')
            for room in ('bridge', 'landercockpit'):
                page.evaluate(r'''room=>{
                  const q=__COVENANT_QA__;q.go(room,true);q.engine.state.player.x=1000;
                  q.engine.state.player.z=.92;q.freeze();q.renderer.camera=0;
                  const r=q.renderer;r.seatDrawsV020=[];r.seatContactsV020=[];r.seatActiveV020=null;
                  if(!r.seatOriginalPropV020){
                    r.seatOriginalPropV020=r.prop;r.seatOriginalDrawV020=r.c.drawImage.bind(r.c);
                    r.prop=function(o){this.seatActiveV020=o;try{return this.seatOriginalPropV020(o)}finally{this.seatActiveV020=null}};
                    r.seatOriginalEllipseV020=r.ellipse;
                    r.ellipse=function(x,y,rx,ry,color){
                      if(this.seatActiveV020&&color==='#020f0b90'){
                        const o=this.seatPresentationV020(this.seatActiveV020),p=this.propPoint(o);
                        this.seatContactsV020.push({instance:o.id,x,y,rx,ry,expected:[p.x,p.y+p.s]});
                      }return this.seatOriginalEllipseV020(x,y,rx,ry,color);
                    };
                    r.c.drawImage=function(image,...a){
                      const o=r.seatActiveV020;
                      if(o&&/prop-seat-(?:covenant-bridge|lander)\.png$/.test(image.src||'')){
                        const t=r.c.getTransform(),presented=r.seatPresentationV020(o)||o,p=r.propPoint(presented),k=r.scale;
                        const foot={x:t.a*a[4]+t.c*(a[5]+a[7])+t.e,y:t.b*a[4]+t.d*(a[5]+a[7])+t.f};
                        r.seatDrawsV020.push({instance:o.id,src:image.src.split('/').pop(),
                          decoded:[image.naturalWidth,image.naturalHeight],crop:a.slice(0,4),
                          width:a[6],height:a[7],maxWidth:o.w,maxHeight:o.h,
                          groundError:Math.abs(foot.y-p.y*k),
                          nativeX:o.x,presentedX:presented.x,screenX:p.x,screenY:p.y,scale:p.s});
                      }return r.seatOriginalDrawV020(image,...a);
                    };
                  }
                }''', room)
                for _ in range(100):
                    page.evaluate('__COVENANT_QA__.renderer.frame(0)')
                    statuses = page.evaluate('CovenantSpritesV011.inspect().images.filter(row=>row.id.startsWith("prop-seat-"))')
                    relevant = [row for row in statuses if row['id'] == ('prop-seat-covenant-bridge' if room == 'bridge' else 'prop-seat-lander')]
                    if relevant and relevant[0]['status'] != 'loading':
                        break
                    page.wait_for_timeout(50)
                result = page.evaluate('''()=>{
                  const q=__COVENANT_QA__,r=q.renderer,before=JSON.stringify(q.engine.state);
                  r.seatDrawsV020=[];r.seatContactsV020=[];r.frame(0);
                  const controls=q.engine.room.actions.map(a=>({id:a.id,x:a.x,z:a.z,done:q.engine.done(a.id)}));
                  return {pure:before===JSON.stringify(q.engine.state),draws:r.seatDrawsV020,contacts:r.seatContactsV020,
                    controls,props:q.engine.room.props,
                    seats:q.engine.room.props.map(o=>r.seatPresentationV020(o)).filter(Boolean),
                    exits:q.engine.room.exits,status:CovenantSpritesV011.inspect().images};
                }''')
                check(room + ': renderer preserves native simulation', result['pure'])
                expected = 3 if room == 'bridge' else 1
                check(room + ': every seat has a contact shadow at the shared native floor anchor',
                      len(result['contacts']) == expected and all(row['x'] == row['expected'][0]
                          and row['y'] == row['expected'][1] and row['rx'] > 0 and row['ry'] > 0
                          for row in result['contacts']), result['contacts'])
                for seat in result['seats']:
                    for exit in result['exits']:
                        # The widest native rear-wall bulkhead panel is 263
                        # units; foreground/end-wall panels are 195. Include
                        # the full native seat footprint and a 16-unit gap.
                        half = 131.5 if exit.get('threshold', {}).get('support') == 'rear-wall' else 97.5
                        if abs(seat['x'] - exit['x']) < half + seat['w'] / 2 + 16:
                            raise AssertionError('Seat presentation overlaps a native threshold envelope')
                if failed:
                    check(room + ': unavailable originals retain native seat rendering', not result['draws'])
                else:
                    check(room + ': exact native occurrences decode the original seat',
                          len(result['draws']) == expected and all(row['decoded'] == [1024, 1536] for row in result['draws']), result['draws'])
                    check(room + ': seats fit native footprints and touch the native support line',
                          all(row['width'] <= row['maxWidth'] + 1e-8 and row['height'] <= row['maxHeight'] + 1e-8
                              and row['groundError'] < .01 for row in result['draws']), result['draws'])
                name = room + ('-fallback' if failed else '-normal')
                page.screenshot(path=str(output / (name + '.png')))
                report['contexts'].append(dict(room=room, failedImages=failed, capture=name + '.png', **result))
            context.close()
        for room in ('bridge', 'landercockpit'):
            native, fallback = [row for row in report['contexts'] if row['room'] == room]
            check(room + ': native controls and prop definitions survive image failure unchanged',
                  native['controls'] == fallback['controls'] and native['props'] == fallback['props']
                  and native['seats'] == fallback['seats'])
        check('No browser page errors', not report['errors'], report['errors'])
        report['sourceAfter'] = hashes()
        check('Original PNGs, historical source and current runtime bytes remain unchanged', report['sourceBefore'] == report['sourceAfter'])
        report['ok'] = True
        browser.close()
finally:
    server.shutdown()
    server.server_close()
    (output / 'browser.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(dict(ok=report['ok'], checks=len(report['checks']), contexts=len(report['contexts']))))

"""Use the V132 modules from the derived page. Load a fresh inspection room
per case and prepare its door ledger for display. These are render fixtures.
Node tests separately exercise the native breach, export and import.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from functools import partial
from playwright.sync_api import sync_playwright
import argparse
import json
import subprocess
import hashlib

root = Path(__file__).resolve().parents[1]
arg = argparse.ArgumentParser(description=__doc__)
arg.add_argument('--output', type=Path, required=True)
arg.add_argument('--built', type=Path)
args = arg.parse_args()
out = args.output.resolve()
if root in [out, *out.parents] or (out.exists() and any(out.iterdir())):
    arg.error('Use a new directory outside the source checkout and build.')
out.mkdir(parents=True, exist_ok=True)
base = args.built.resolve() if args.built else root
script = """
import {readFileSync} from 'node:fs';
import {parseAliens1986RegistryV116 as parse,renderAliens1986RasterV116 as build} from './scripts/derive-aliens1986-raster-v116.mjs';
const html=process.argv[1]?readFileSync(process.argv[1],'utf8'):(await build()).html;
process.stdout.write(JSON.stringify(parse(html).registry));
"""
registry = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', script,
    str(base / 'dlc/aliens-1986/game.html') if args.built else ''], cwd=root))
art = json.loads((root / 'docs/development/ALIENS1986_FRAMES_PASS16.json').read_text())['assets']
report = dict(fixture=__doc__, cases=[], errors=[], built=bool(args.built))
for a in art:
    assert hashlib.sha256((base / a['path']).read_bytes()).hexdigest() == a['sha256']


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        key = urlsplit(self.path).path.lstrip('/')
        if key == 'frame-test':
            body = '<style>body{margin:0;background:#101619}canvas{width:100%}</style><canvas></canvas>'
            kind = 'text/html'
        elif key in registry:
            entry = registry[key]
            body = entry['source']
            for alias, target in entry['deps'].items():
                for quote in ['"', "'"]:
                    body = body.replace(quote+alias+quote, quote+'/'+target+quote)
            kind = 'text/javascript'
        elif key.startswith('assets/'):
            return super().do_GET()
        else:
            return self.send_error(404)
        payload = body.encode()
        self.send_response(200)
        self.send_header('Content-Type', kind+';charset=utf-8')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


runner = """async ({id,blocked})=>{
  const {Renderer}=await import('/preview/renderer.mjs');
  const O=await import('/src/operation-v114.mjs');
  const {exitsFor}=await import('/src/operation-scenes-v114.mjs');
  const {hatchBox}=await import('/src/contact-v114.mjs');
  const rail=id.startsWith('rail'),front=id==='frame-breached';
  const roomId=rail||front?'v106-hadley':'v107-operations';
  const s=O.createSession({mode:'inspection',roomId}),w=O.currentWorld(s);
  const exit=exitsFor(roomId).find(e=>e.id===(rail?'hadley-to-ops':front?'hadley-to-mess':'ops-to-logistics'));
  const box=hatchBox(exit),h=s.engineering.links[exit.linkId],gate=s.contacts.links[exit.linkId];
  s.mode='operation';
  h.breached=id.endsWith('breached');gate.open=h.breached;
  h.hp=h.breached?0:id.endsWith('damaged')?72:100;
  h.brace=id.endsWith('reinforced')?72:0;
  const state={structural:h,linkOpen:gate.open,opening:false};
  const player=w.actors.find(a=>a.kind==='player');
  player.x=rail?1240:front?750:190;
  const r=new Renderer(document.querySelector('canvas'));
  r.reducedMotion=true;
  const calls=[],native=r.c.drawImage;
  r.c.drawImage=function(img,...args){
    if(img.src?.endsWith('/'+id+'.png'))calls.push(args);
    return native.call(this,img,...args);
  };
  const ledger=()=>JSON.stringify([gate,h,w.doors,s.contacts,s.engineering]);
  const start=ledger();
  r.render(w,{session:s});
  // Let all visual layers finish loading before measuring the second frame.
  const limit=performance.now()+32000;
  while(!blocked&&!r.frameStatusV132()?.draws[id]&&performance.now()<limit){
    await new Promise(done=>setTimeout(done,120));r.render(w,{session:s});
  }
  await new Promise(done=>setTimeout(done,400));
  calls.length=0;
  r.render(w,{session:s});
  const a=r.project(box),b=r.project({x:box.x+box.w,z:box.z+box.d});
  return {id,roomId,exitId:exit.id,status:r.frameStatusV132(),calls:calls.length,
    inView:a.x>=0&&b.x<=1280,stable:start===ledger(),blocked};
}"""
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(base))) as srv:
    Thread(target=srv.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
            report['browser'] = browser.version
            for blocked in [False, True]:
                page = browser.new_page(viewport={'width': 1280, 'height': 720})
                page.set_default_timeout(60000)
                page.on('pageerror', lambda e: report['errors'].append(str(e)))
                if blocked:
                    page.route('**/assets/story/aliens1986-pass16/*', lambda route: route.abort())
                page.goto(f'http://127.0.0.1:{srv.server_port}/frame-test')
                for a in art:
                    result = page.evaluate(runner, dict(id=a['id'], blocked=blocked))
                    assert result['inView'] and result['stable'] and bool(result['calls']) != blocked, result
                    if not blocked:
                        target = out / (a['id']+'.png')
                        page.screenshot(path=target)
                        result.update(capture=target.name, sha256=hashlib.sha256(target.read_bytes()).hexdigest())
                    report['cases'].append(result)
                    print(a['id'], 'blocked' if blocked else 'visible', flush=True)
                page.close()
            browser.close()
        assert not report['errors'] and len(report['cases']) == 18
    finally:
        srv.shutdown()
        (out/'report.json').write_text(json.dumps(report, indent=2)+'\n')

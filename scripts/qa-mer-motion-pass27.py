#!/usr/bin/env python3
"""Replay the same campaign saves on the two presentation adapters in Chromium."""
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
BASE = 'f00403fbb2a1fa42fbca68bd60bc02da033062d9'
WEB = 'dlc/sea-of-sorrows-visual/'
SCRIPTS = [WEB + 'src/' + name for name in ('art-pack.js', 'png-renderer.js')]
RATES = [20, 24, 25, 30, 50, 60, 90, 120, 144]

# Draw just the selected actor between the full-scene checks. The recording
# intercepts drawImage after the native draw, never a proposed pose or timer.
REPLAY = r"""async ({scene, fps, capture}) => {
  const {game:g, renderer:r} = __sos;
  g.importSave(scene.save);
  g.drainEvents();
  const e = g.rs.enemies.find(a=>a.id===scene.enemyId);
  if (g.room.id!==scene.room || e.kind!==scene.kind || e.attack) throw Error('Invalid initial state');
  r.resize();
  r.draw(g.time, 0);
  let pose, active=false;
  const ctx=r.ctx, draw=ctx.drawImage, actor=r.alien;
  const log=[], samples=[];
  r.alien=function (subject,...args) {
    active = subject===e;
    try { return actor.call(this,subject,...args); } finally { active=false; }
  };
  ctx.drawImage=function (image,...args) {
    draw.call(this,image,...args);
    if (!active) return;
    const match=image.src?.match(/\/sprites\/creatures\/([^/]+)\.png$/);
    if (match) pose=match[1];
  };
  const frames=Math.ceil(scene.frames*fps/30);
  let ready=0, reach=0, finished=0;
  try {
    for (let n=0;n<frames;n++) {
      g.step(1/fps,{}); g.drainEvents();
      if (g.state.failed || e.hp<=0 || g.room.id!==scene.room) throw Error(scene.enemyId+' replay interrupted at '+n+' of '+frames);
      pose=null;
      if (capture) r.draw(g.time,1/fps);
      else r.alien(e,g.time);
      if (!pose) throw Error(scene.enemyId+' missing draw '+n);
      if (log.at(-1)!==pose) { log.push(pose); samples.push(n); }
      if (e.attack) {
        if (1-e.attack.remaining/e.attack.duration>=.75) reach++;
        else ready++;
      } else if (reach && e.cooldown>0) finished++;
    }
  } finally {
    ctx.drawImage=draw;
    r.alien=actor;
  }
  const state=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(g.exportSave()));
  return {log,samples,frames,ready,reach,finished,
    state:[...new Uint8Array(state)].map(n=>n.toString(16).padStart(2,'0')).join('')};
}"""


def chain(kind):
    base = 'adult' if kind == 'captureAdult' else kind
    if kind == 'queen':
        return ['queen-step-1', 'queen-step-2', 'queen-reach', 'queen-step-2', 'queen-step-1', 'queen']
    return [base+'-ready', base+'-reach', base+'-ready', base]


def complete(row, kind):
    expected = chain(kind)
    return any(row[i:i+len(expected)] == expected for i in range(len(row)))


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def run(browser, base, previous, saves, errors):
    page = browser.new_page(viewport=dict(width=1366, height=768))
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    for path, blob in previous.items():
        page.route(base+path, lambda route, request, data=blob: route.fulfill(body=data, content_type='text/javascript'))
    page.clock.install(time='2026-12-15T05:00:00Z')
    page.clock.pause_at('2026-12-15T05:00:01Z')
    page.goto(base+WEB+'?qa')
    page.evaluate("""async () => {
      document.getElementById('newBtn').click();
      __sos.closeAll(); __sos.freeze();
      await SoSPngRenderer.preload(['creatures','corpses']);
    }""")
    rows = {}
    for mode, scenes in saves.items():
        for scene in scenes:
            for rate in RATES:
                data = dict(scene=scene, fps=rate, capture=rate == 30)
                result = page.evaluate(REPLAY, data)
                assert min(result[k] for k in ('ready', 'reach', 'finished')) > 0, (mode, scene['kind'], rate, result)
                rows[(mode, scene['kind'], rate)] = result
    page.close()
    return rows


def main(args):
    saves = json.loads(subprocess.check_output(['node', 'scripts/mer-encounters-pass27.cjs'], cwd=ROOT))
    originals = {path: subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT) for path in SCRIPTS}
    errors = []
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        url = f'http://127.0.0.1:{server.server_port}/'
        before = run(browser,url,originals,saves,errors)
        after = run(browser,url,{},saves,errors)
        version = browser.version
        browser.close()
        server.shutdown()
    cases = []
    for key, current in after.items():
        mode, kind, fps = key
        scene = next(s for s in saves[mode] if s['kind']==kind)
        past = before[key]
        assert past['state']==current['state'], key
        assert complete(current['log'], kind), (key,current)
        cases.append(dict(mode=mode, kind=kind, room=scene['room'], enemyId=scene['enemyId'], fps=fps,
                          before=past['log'], after=current['log'], frames=current['frames'],
                          offsets=current['samples'], sameState=True, stateSha256=current['state'],
                          saveSha256=sha256(scene['save'].encode()).hexdigest(), fullScene=fps==30))
    coverage = dict(before=sum(complete(r['before'],r['kind']) for r in cases),
                    after=sum(complete(r['after'],r['kind']) for r in cases),total=len(cases))
    assert coverage==dict(before=0, after=72, total=72) and not errors, (coverage,errors)
    result = dict(coverage=coverage,chromium=version,errors=errors,baseline=BASE,
                  beforeFiles={path:sha256(blob).hexdigest() for path,blob in originals.items()},
                  afterFiles={path:sha256((ROOT/path).read_bytes()).hexdigest() for path in SCRIPTS},
                  rates=RATES,cases=cases,captures={})
    args.output.mkdir(exist_ok=True,parents=True)
    (args.output/'motion.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(coverage,version)


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--chromium',default='/usr/bin/chromium')
    main(parser.parse_args())

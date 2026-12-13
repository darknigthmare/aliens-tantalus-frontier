"""Exercise the standalone Covenant bundle on desktop and landscape mobile.
Prepared QA rooms, empty hands, camera and initial positions are fixtures.
The engine advances at 60 Hz. Images are also tested with the eleven requests blocked.
"""
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import argparse
import json
from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parents[1]
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--output', required=True, type=Path)
args.add_argument('--root', default=SOURCE, type=Path)
args.add_argument('--browser-executable', default='/usr/bin/chromium')
opts = args.parse_args()
output, root = opts.output.resolve(), opts.root.resolve()
if {root, SOURCE}.intersection([output, *output.parents]) or (output.exists() and any(output.iterdir())):
    args.error('Use a fresh evidence directory outside the repository and build')
output.mkdir(parents=True, exist_ok=True)
rooms = dict(cryo='daniels-work-run', landing='daniels-run', sailaccess='daniels-eva-run',
             whiteroom='david-young-run', necropolis='david-walk', court='david-walk')
archive = ['lope', 'rosenthal', 'hallett', 'ledward', 'cole', 'ankor']
paths = ['dlc/covenant/index.html'] + ['assets/story/covenant-pass13/' + k + '.png' for k in sorted(set(rooms.values())) + [name + '-walk' for name in archive]]
files = {path: sha256((root / path).read_bytes()).hexdigest() for path in paths}
assert all(sha256((SOURCE / path).read_bytes()).hexdigest() == files[path] for path in files)
report = dict(files=files, fixture=__doc__, views=[], archives=[], errors=[])


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


prepare = """room => {
  const q = __COVENANT_QA__, e = q.engine, r = q.renderer;
  q.go(room, true);
  e.state.weapon = false;
  const npc = e.state.crew['david-' + room], player = e.state.player;
  player.x = npc ? npc.x - 348 : 350;
  player.z = .68;
  // Advance the actual waiting timer, without assigning patrol positions or phases.
  if (npc) for (let i = 0; i < 265; i++) e.tick(1/60, {});
  for (let i = 0; i < 3; i++) {
    e.tick(1/60, npc ? {} : {right:true, run:true});
    r.camera = Math.max(0, Math.min(e.room.width - r.W, player.x - r.W / 3));
    r.frame(0);
  }
  q.freeze();
  return {room:e.room.id, moving:npc ? npc.phase : e.motion.run};
}"""

exercise = """([room,id]) => {
  const q = __COVENANT_QA__, e = q.engine, r = q.renderer, seen = new Set();
  const npc = e.state.crew['david-' + room], actor = npc || e.state.player;
  const x = actor.x, t = e.state.time;
  const draw = r.c.drawImage, frames = r.spriteFrameDrawsV012;
  let count = 0, native = 0, last = '', shifted = false;
  const parent = Object.getPrototypeOf(Object.getPrototypeOf(r)), human = parent.human;
  parent.human = function (a, ...rest) {
    if (a === actor) native++;
    return human.call(this, a, ...rest);
  };
  r.c.drawImage = function (img, ...args) {
    if (img.src?.endsWith('/' + id + '.png')) {
      if (args.length !== 8 || Math.abs(args[5] + args[7]) > .001)
        throw Error('Invalid foot line');
      seen.add(args.slice(0,4).join(','));
      last = args.join(',');
      count++;
    }
    return draw.call(this, img, ...args);
  };
  try {
    q.resume();
    for (let i = 0; i < 93; i++) {
      const a = actor.x;
      e.tick(1/60, npc ? {} : {right:true,run:true});
      const before = JSON.stringify(e.state), previous = count;
      if (i === 0 || i === 92) r.frame(0);
      else r.human(actor, npc ? e.crewRole(actor) : "daniels", npc ? actor.phase === "walk" : e.motion.moving);
      if (JSON.stringify(e.state) !== before) throw Error('Renderer changed state');
      if (previous < count && actor.x === a) shifted = true;
    }
    const held = last;
    q.freeze(); r.frame(0);
    const paused = last === held && e.paused;
    const result = {room, id, frames:seen.size, count, native, paused, shifted,
      drawn:Object.keys(frames).filter(k => k.startsWith(id + '-0') && frames[k] > 0).length,
      distance:actor.x-x, elapsed:e.state.time-t};
    return result;
  } finally {
    parent.human = human;
    r.c.drawImage = draw;
  }
}"""

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(root))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=opts.browser_executable, args=['--no-sandbox'])
            report['chromium'] = browser.version
            for mobile in (False, True):
                for blocked in (False, True):
                    mode = 'mobile' if mobile else 'desktop'
                    viewport = dict(width=844, height=390) if mobile else dict(width=1366, height=768)
                    context = browser.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile)
                    if blocked:
                        context.route('**/assets/story/covenant-pass13/*.png', lambda route: route.abort())
                    page = context.new_page()
                    page.on('pageerror', lambda err: report['errors'].append(str(err)))
                    page.goto(f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1')
                    page.wait_for_function('!!window.__COVENANT_QA__ && CovenantSpritesV011.inspect().status==="ready"')
                    for room, sheet in rooms.items():
                        start = page.evaluate(prepare, room)
                        assert start['room'] == room and start['moving'] in [True, 'walk'], start
                        page.wait_for_function("""([id,status]) => CovenantSpritesV011.inspect().images
                            .some(row=>row.id===id && row.status===status)""",
                            arg=[sheet, 'unavailable' if blocked else 'ready'], timeout=30000)
                        view = page.evaluate(exercise, [room, sheet])
                        view.update(mode=mode, blocked=blocked, viewport=viewport)
                        assert view['distance'] > 0 and view['paused'] and not view['shifted'], view
                        assert view['frames'] == (0 if blocked else 8), view
                        if blocked:
                            assert view['native'] > 0 and view['count'] == 0, view
                        else:
                            assert view['drawn'] == 8 and view['count'] >= 93, view
                        shot = output / f"{mode}-{room}-{'fallback' if blocked else 'normal'}.png"
                        page.screenshot(path=shot)
                        view.update(capture=shot.name, sha256=sha256(shot.read_bytes()).hexdigest())
                        report['views'].append(view)
                    # Unlock the voice records via the QA room preparation, never by
                    # selecting hidden list items. Inspect one full lap using the controls.
                    page.evaluate("""() => {
                        const q=__COVENANT_QA__;
                        q.go('landing',true);
                        q.freeze();
                        q.openCodex();
                    }""")
                    for name in archive:
                        voice = 'voice-' + name + ('-landing' if name == 'lope' else '-expedition')
                        before = page.evaluate('JSON.stringify(__COVENANT_QA__.engine.state)')
                        panel = page.locator('.expedition-record')
                        button = page.locator(f'[data-entry="{voice}"]')
                        if blocked:
                            with page.expect_event('requestfailed', predicate=lambda req: req.url.endswith('/' + name + '-walk.png')):
                                button.evaluate('(node) => node.click()')
                            assert panel.count() == 0 and page.locator('#codexRead p').text_content().strip()
                            unique = 0
                        else:
                            button.evaluate('(node) => node.click()')
                            panel.wait_for(timeout=30000)
                            unique = page.evaluate("""() => {
                                const host=document.querySelector('.expedition-record');
                                const canvas=host.querySelector('canvas'), c=canvas.getContext('2d');
                                const next=host.querySelectorAll('button')[1];
                                const signatures=new Set();
                                for(let i=0;i<8;i++){
                                  const p=c.getImageData(0,0,384,384).data;
                                  let hash=0, solid=0, edges=0;
                                  for(let j=3;j<p.length;j+=4){
                                    hash=(Math.imul(hash,31)+p[j])|0;
                                    if(p[j]>60){
                                      solid++;
                                      if((j>>2)%384===0 || (j>>2)%384===383)edges++;
                                    }
                                  }
                                  if(solid<10000 || edges>0)throw Error('Empty or clipped frame');
                                  signatures.add(hash);
                                  next.click();
                                }
                                return signatures.size;
                            }""")
                            assert unique == 8, name
                            panel.scroll_into_view_if_needed()
                            shot = output / f'{mode}-{name}-archive.png'
                            page.screenshot(path=shot)
                            if name == 'lope':
                                panel.get_by_text('Lire', exact=True).click()
                                page.wait_for_function("""!document.querySelector('.expedition-position').textContent.includes('1 / 8')""")
                                panel.get_by_text('Pause', exact=True).click()
                        assert before == page.evaluate('JSON.stringify(__COVENANT_QA__.engine.state)')
                        report['archives'].append(dict(mode=mode, id=voice, frames=unique, blocked=blocked))
                    page.evaluate("""() => {
                        const q=__COVENANT_QA__;
                        q.engine.state.codex = ['canon'];
                        document.querySelector('#codexSearch').dispatchEvent(new Event('input',{bubbles:true}));
                    }""")
                    assert page.locator('.expedition-record, [data-entry^="voice-"]').count() == 0
                    context.close()
            browser.close()
    finally:
        server.shutdown()
        (output / 'checks.json').write_text(json.dumps(report, indent=2) + '\n')
assert not report['errors'] and len(report['views']) == 24, report['errors']
assert len(report['archives']) == 24
print('Covenant PASS13 • 48 contrôles, six salles, six dossiers, deux formats et repli natif')

"""Covenant PASS14. Native patrol ticks and prepared search states in seven QA rooms.
The campaign codex is prepared by go(room, true). The camera and search timers
are fixtures. We never assign the measured patrol positions or renderer frames.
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
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', required=True, type=Path)
parser.add_argument('--root', type=Path, default=SOURCE)
parser.add_argument('--browser-executable', default='/usr/bin/chromium')
args = parser.parse_args()
root, output = args.root.resolve(), args.output.resolve()
if {root, SOURCE}.intersection([output, *output.parents]) or output.exists() and any(output.iterdir()):
    parser.error('Provide an empty directory outside the source tree and build')
output.mkdir(parents=True, exist_ok=True)
rooms = dict(burning='neomorph', reeds='neomorph', effigybasin='neomorph',
             crypt='facehugger', catacomb='facehugger', lifter='protomorph', cargo='protomorph')
files = ['dlc/covenant/index.html'] + sorted(str(p.relative_to(SOURCE)) for p in
                                            (SOURCE / 'assets/story/covenant-pass14').glob('*.png'))
assert len(files) == 12
fingerprints = {name: sha256((root / name).read_bytes()).hexdigest() for name in files}
assert all(sha256((SOURCE / name).read_bytes()).hexdigest() == digest for name, digest in fingerprints.items())
report = dict(fixture=__doc__, files=fingerprints, views=[], codex=[], errors=[])


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


prepare = """room => {
  const q=__COVENANT_QA__, e=q.engine, r=q.renderer;
  q.go(room,true);
  const a=e.enemies()[0];
  const x=a.x;
  r.camera=Math.max(0,Math.min(e.room.width-r.W, x-r.W/2));
  for(let i=0;i<3;i++) {
    r.creature(a);
    e.tick(.05,{});
  }
  q.freeze();
  r.camera=Math.max(0,Math.min(e.room.width-r.W, x-r.W/2));
  r.creature(a);
  return {id:a.id, room:e.room.id, distance:a.x-x};
}"""

exercise = """([state,id]) => {
  const q=__COVENANT_QA__,r=q.renderer,e=q.engine,a=e.enemies()[0];
  const start=a.x, frames=new Set(), draw=r.c.drawImage;
  let held='', calls=0, footError=0, wrongPhase=false;
  if(state==='idle') {
    a.phase='search';
    a.timer=0;
    a.search=4;
  }
  r.c.drawImage=function(img,...args){
    if(img.src?.includes('/covenant-pass14/')){
      if(!img.src.endsWith('/'+id+'.png')) wrongPhase=true;
      if(args.length!==8) throw Error('Source rectangle required');
      frames.add(args.slice(0,4).join(','));
      held=args.join(',');
      footError=Math.max(footError,Math.abs(args[5]+args[7]));
      calls++;
    }
    return draw.call(this,img,...args);
  };
  try{
    q.resume();
    for(let i=0;i<(state==='move'?60:35);i++){
      e.tick(.05,{});
      const before=JSON.stringify(e.state);
      r.creature(a);
      if(before!==JSON.stringify(e.state))throw Error('A draw modified the save');
    }
    const before=held;
    q.freeze();
    r.camera=Math.max(0,Math.min(e.room.width-r.W,a.x-r.W/2));
    r.frame(0);
    r.creature(a);
    return {id,actor:a.id,phase:a.phase,room:e.room.id,dx:a.x-start,rectangles:frames.size,
            wrongPhase,footError,paused:e.paused && before===held,calls};
  }finally{r.c.drawImage=draw;}
}"""


def capture(page, name):
    path = output / (name + '.png')
    page.screenshot(path=path, timeout=60000)
    return dict(capture=path.name, sha256=sha256(path.read_bytes()).hexdigest())


def check_iris(page, mode, blocked):
    page.evaluate("""() => {
      const q=__COVENANT_QA__;
      q.go('juggernaut',true);
      q.freeze();
      q.openCodex();
    }""")
    before = page.evaluate('JSON.stringify(__COVENANT_QA__.engine.state)')
    button = page.locator('[data-entry="room-juggernaut"]')
    if blocked:
        with page.expect_event('requestfailed', predicate=lambda req: req.url.endswith('iris-50.png')):
            button.evaluate('(node)=>node.click()')
        assert page.locator('.bay-record').count() == 0
        assert page.locator('#codexRead p').inner_text().strip()
        report['codex'].append(dict(mode=mode, blocked=True, textRetained=True))
        return
    button.evaluate('(node)=>node.click()')
    card = page.locator('.bay-record')
    card.wait_for()
    card.scroll_into_view_if_needed()
    buttons = card.locator('button')
    slider = card.locator('input')
    def position(index):
        assert slider.input_value() == str(index * 25)
        assert card.locator('img').get_attribute('src').endswith('/iris-' + str(index * 25) + '.png')
        assert card.locator('output').text_content() == f'{index+1} / 5'
        assert buttons.first.is_disabled() == (index == 0)
        assert buttons.last.is_disabled() == (index == 4)
    for i in range(5):
        if i:
            buttons.last.click()
        position(i)
        record = dict(mode=mode, blocked=False, index=i)
        record.update(capture(page, f'{mode}-iris-{i*25}'))
        report['codex'].append(record)
    for i in range(3, -1, -1):
        buttons.first.click()
        position(i)
    slider.press('ArrowRight')
    position(1)
    assert page.evaluate('JSON.stringify(__COVENANT_QA__.engine.state)') == before
    page.evaluate("""() => {
      __COVENANT_QA__.engine.state.codex=['canon'];
      document.querySelector('#codexSearch').dispatchEvent(new Event('input',{bubbles:true}));
    }""")
    assert not page.locator('.bay-record,[data-entry="room-juggernaut"]').count()


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(root))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=args.browser_executable, args=['--no-sandbox'])
            report['chromium'] = browser.version
            for mobile in (False, True):
                mode = 'mobile' if mobile else 'desktop'
                viewport = dict(width=844, height=390) if mobile else dict(width=1366, height=768)
                for blocked in (False, True):
                    context = browser.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile)
                    if blocked:
                        context.route('**/assets/story/covenant-pass14/*.png', lambda route:
                                      route.abort() if '/iris-' not in route.request.url
                                      or route.request.url.endswith('iris-50.png') else route.continue_())
                    page = context.new_page()
                    page.on('pageerror', lambda e: report['errors'].append(str(e)))
                    page.goto(f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1')
                    page.wait_for_function('!!window.__COVENANT_QA__ && CovenantSpritesV011.inspect().status==="ready"')
                    for room, key in rooms.items():
                        setup = page.evaluate(prepare, room)
                        assert setup['room'] == room and setup['distance'] > 0, setup
                        page.wait_for_function("""([key,status]) => ['idle','move'].every(type =>
                            CovenantSpritesV011.inspect().images.some(row =>
                              row.id===key+'-'+type && row.status===status))""",
                            arg=[key, 'unavailable' if blocked else 'ready'])
                        for action in ['move', 'idle']:
                            item = page.evaluate(exercise, [action, key + '-' + action])
                            assert item['paused'] and not item['wrongPhase'] and item['footError'] < .001, item
                            assert (item['dx'] > 0) == (action == 'move'), item
                            assert item['rectangles'] == (0 if blocked else 4), item
                            assert item['calls'] == 0 if blocked else item['calls'] >= 35, item
                            item.update(mode=mode, blocked=blocked, viewport=viewport)
                            if not blocked or room in ['burning', 'cargo', 'crypt'] and action == 'move':
                                item.update(capture(page, f"{mode}-{room}-{action}" + ('-fallback' if blocked else '')))
                            report['views'].append(item)
                    check_iris(page, mode, blocked)
                    context.close()
                    print(mode, 'fallback' if blocked else 'normal', 'passed', flush=True)
            browser.close()
    finally:
        server.shutdown()
        (output / 'checks.json').write_text(json.dumps(report, indent=2) + '\n')
assert not report['errors'] and len(report['views']) == 56 and len(report['codex']) == 12, report['errors']
print('68 contrôles • 7 salles, 3 profils, 5 crans de l’iris, deux formats et repli')

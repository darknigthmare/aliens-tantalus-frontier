"""Covenant PASS18. QA loads prepared rooms, freezes the simulation and draws
the real scenery at both camera limits. This is a render and fallback check,
not a continuous playthrough. A separate run blocks only the new paintings.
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

folder = Path('assets/story/covenant-pass18')
files = sorted((SOURCE / folder).glob('*.png'))
assert len(files) == 41
fingerprints = {p.stem: sha256(p.read_bytes()).hexdigest() for p in files}
assert all(sha256((root / folder / p.name).read_bytes()).hexdigest() == fingerprints[p.stem] for p in files)
report = dict(fixture=__doc__, files=fingerprints, rooms=[], journal=[], errors=[])


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def capture(page, name):
    path = output / (name + '.png')
    page.screenshot(path=path, timeout=60000)
    return dict(capture=path.name, sha256=sha256(path.read_bytes()).hexdigest())


def check(page, room, mode, blocked):
    page.evaluate('''id=>{
      const q=__COVENANT_QA__;
      q.go(id);
      q.freeze();
    }''', room)
    page.wait_for_function('''id=>CovenantSpritesV011.inspect().images.some(
      a=>a.id==='interior-'+id && a.status!=='loading')''', arg=room, timeout=30000)
    result = page.evaluate('''id=>{
      const q=__COVENANT_QA__, r=q.renderer, e=q.engine;
      const before=JSON.stringify(q.snapshot()), calls=[], draw=r.c.drawImage;
      const active=CovenantSpritesV011.inspect().images.filter(a=>/^(landscape|interior)-/.test(a.id));
      r.c.drawImage=function(image,...args){
        if(image.src?.includes('/assets/story/covenant-pass18/')) calls.push([image.src.split('/').pop(), ...args]);
        return draw.call(this,image,...args);
      };
      const original=r.camera, reduced=r.reduceFX, max=Math.max(0,e.room.width-r.W);
      // Two contrasting previous frames must give the same floor seam. The
      // archaeology floors start at 525 and 549 depending on the view.
      const floor = e.room.crawl ? 360 : e.room.id==='whiteroom' ? 490 : e.room.id==='sailaccess' ? 488 :
        e.room.archaeology ? (e.room.view==='side' ? 549 : 525) : ['funeralairlock','evaprep','landerhold',
        'landercockpit','landermed','washroom','colonistvault'].includes(id) ? 505 : 514;
      const seam = color => {
        const c=r.c;
        c.save();
        try {
          c.fillStyle=color; c.fillRect(0,floor-10,r.W,20);
          r.background();
          const y=Math.floor((floor-5)*r.scale);
          return c.getImageData(2,y,r.canvas.width-4,Math.ceil(10*r.scale)).data;
        } finally { c.restore(); }
      };
      const first=seam('#ff00ff'), second=seam('#00ff00');
      const seamStable=first.every((v,i)=>v===second[i]);
      calls.length=0;
      try{
        r.reduceFX=false;
        for(const value of [0,max]){r.camera=value;r.background();}
        r.reduceFX=true;
        for(const value of [0,max]){r.camera=value;r.background();}
      } finally{r.c.drawImage=draw;r.camera=original;r.reduceFX=reduced;}
      q.freeze();
      const height=floor;
      return {id, height, seamStable, calls, max, width:r.W, status:active.find(a=>a.id==='interior-'+id)?.status,
        cache:active.length, stable:before===JSON.stringify(q.snapshot())};
    }''', room)
    assert result['seamStable'] and result['stable'] and 1 <= result['cache'] <= 2, result
    calls = result['calls']
    if blocked:
        assert not calls and result['status'] == 'unavailable', result
    else:
        assert result['status'] == 'ready' and len(calls) == 4, result
        for name, x, y, w, h in calls:
            assert name == room+'.png' and x <= .001 and y <= .001 and x+w >= result['width']-.001, result
            assert y+h >= result['height']-.001, result
        assert calls[2] == calls[3] and abs(calls[0][1]-calls[1][1]-.16*result['max']) < .001, result
    if not blocked:
        info = page.evaluate('''id => {
          const q=__COVENANT_QA__, r=q.renderer, e=q.engine;
          const entry=CovenantSpriteRegistryV011.INTERIORS[id];
          const visited=e.state.visited;
          return {ratio:entry.width/entry.height, visited:visited.includes(id)};
        }''',room)
        assert info['visited']
        assert all(abs(row[3]/row[4]-info['ratio']) < .00001 for row in calls)
    if not blocked or room in ('cargo','coolantduct','whiteroom'):
        page.wait_for_timeout(240)
        result.update(capture(page, mode+'-'+room+('-fallback' if blocked else '')))
    result.update(mode=mode, blocked=blocked)
    report['rooms'].append(result)


def album(page, mode, blocked):
    # Only prepare these four destinations. Read the visited list as it
    # was recorded by enter(), without writing any discovery flags.
    state = page.evaluate("""() => {
      const q=__COVENANT_QA__;
      q.go('landing'); q.go('wheat',false); q.go('ravine',false); q.go('service',false);
      q.freeze();
      const visited=[...q.engine.state.visited];
      const original=JSON.stringify(q.snapshot());
      q.openJournal();
      return {visited, original};
    }""")
    el = page.locator('.route-album')
    el.wait_for(state='attached')
    options = el.locator('option').evaluate_all('(els)=>els.map(a=>a.value)')
    assert set(state['visited']) == set(options) and 'whiteroom' not in options, (state['visited'], options)
    assert el.locator('select').input_value() == 'service'
    if blocked:
        page.wait_for_function("document.querySelector('.route-album .notice').textContent.includes('indisponible')")
    else:
        page.wait_for_function("document.querySelector('.route-album img')?.naturalWidth>0")
    for room in ('wheat','landing','ravine'):
        el.locator('select').select_option(room)
        page.wait_for_function("document.querySelector('.route-album img')?.naturalWidth>0")
        assert el.locator('img').get_attribute('alt') == el.locator('option:checked').text_content()
    el.locator('button').last.click()
    assert el.locator('select').input_value()==options[(options.index('ravine')+1)%len(options)]
    el.locator('button').first.click()
    assert el.locator('select').input_value()=='ravine'
    assert el.evaluate('(el)=>el.scrollWidth<=el.clientWidth+1')
    assert el.locator('img').evaluate('(img)=>img.clientWidth>img.closest("section").clientWidth*.55')
    if not blocked:
        el.scroll_into_view_if_needed()
        capture(page,mode+'-journal')
    assert state['original']==page.evaluate('JSON.stringify(__COVENANT_QA__.snapshot())')
    report['journal'].append(dict(mode=mode,blocked=blocked,ids=options,stable=True))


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
                    failed = set()
                    context = browser.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile)
                    if blocked:
                        def block(route):
                            failed.add(route.request.url.split('/assets/')[-1])
                            route.abort()
                        context.route('**/assets/story/covenant-pass18/*.png', block)
                    page = context.new_page()
                    page.on('pageerror', lambda e: report['errors'].append(str(e)))
                    page.goto(f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1')
                    page.wait_for_function('!!window.__COVENANT_QA__ && CovenantSpritesV011.inspect().status==="ready"')
                    for room in fingerprints:
                        check(page, room, mode, blocked)
                    if blocked:
                        assert failed == {'story/covenant-pass18/'+room+'.png' for room in fingerprints}
                    album(page, mode, blocked)
                    context.close()
                    print(mode, 'fallback' if blocked else 'normal', 'passed', flush=True)
            browser.close()
    finally:
        server.shutdown()
        (output / 'checks.json').write_text(json.dumps(report, indent=2) + '\n')
assert not report['errors'] and len(report['rooms']) == 164 and len(report['journal']) == 4
print('164 observations sur 41 sites, dont les repliements. Quatre vérifications du carnet.')

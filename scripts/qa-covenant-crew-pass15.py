"""Covenant PASS15. Room loading, preceding action records and proximity are
prepared. tryAction and the dialogue controls drive the actual transitions.
No contacts or voice entries are injected. A second run blocks the artwork.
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
folder = SOURCE / 'assets/story/covenant-pass15'
old = SOURCE / 'assets/openai/sprites/alien-covenant-v015'
files = ['dlc/covenant/index.html'] + sorted(str(p.relative_to(SOURCE)) for p in [
    *folder.glob('*.png'), *old.glob('prop-console-*.png'),
    old / 'prop-medbay-table.png', old / 'prop-holotable-covenant-bridge.png'])
assert len(files) == 15
fingerprints = {name: sha256((root / name).read_bytes()).hexdigest() for name in files}
assert all(sha256((SOURCE / name).read_bytes()).hexdigest() == digest for name, digest in fingerprints.items())
report = dict(fixture=__doc__, files=fingerprints, stations=[], contacts=[], errors=[])


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def capture(page, name):
    path = output / (name + '.png')
    page.screenshot(path=path, timeout=60000)
    return dict(capture=path.name, sha256=sha256(path.read_bytes()).hexdigest())


def stations(page, mode, blocked):
    cases = page.evaluate("Object.entries(CovenantSpriteRegistryV011.STATIONS)")
    assert len(cases) == 8
    for key, site in cases:
        for active in (False, True):
            test = page.evaluate("""([id,s,active])=>{
              const q=__COVENANT_QA__, e=q.engine, r=q.renderer;
              if(!active){
                q.go(s.room, false);
                e.reset('explorer'); e.enter(s.room,'');
                for(const a of e.room.actions){
                  Object.assign(e.state.player,{x:a.x,z:a.z,y:0});
                  if(a.id===s.action)break;
                  if(!e.tryAction(a.id))throw Error('prior interaction');
                }
              }else{
                q.resume();
                const a=e.room.actions.find(a=>a.id===s.action);
                Object.assign(e.state.player,{x:a.x,z:a.z,y:0});
                if(!e.tryAction(s.action))throw Error('interaction '+s.action);
                e.import(q.snapshot());
              }
              if(e.done(s.action)!==active)throw Error('action not preserved');
              Object.assign(e.state.player,{x:s.x+110,z:.55,y:0});
              q.freeze();
              const art=CovenantSpriteRegistryV011.STATION_ART[s.image+(active?'':'-base')];
              r.prop(e.room.props.find(o=>o.id===id));
              return {key:id,action:s.action,active,room:s.room,art:art.id,path:art.path};
            }""", [key, site, active])
            page.wait_for_function("""([id,status]) => CovenantSpritesV011.inspect().images
                .some(a=>a.id===id && a.status===status)""", arg=[test['art'], 'unavailable' if blocked else 'ready'])
            sample = page.evaluate("""({key,path})=>{
              const q=__COVENANT_QA__,e=q.engine,r=q.renderer, prop=e.room.props.find(o=>o.id===key);
              const before=JSON.stringify(q.snapshot()), images=[], draw=r.c.drawImage;
              r.c.drawImage=function(image,...args) {
                if(image.src?.endsWith(path))images.push(args);
                return draw.call(this,image,...args);
              };
              try {
                r.frame(0,{});
                const onScene=images.length;
                images.length=0; r.prop(prop);
                q.freeze();
                return {onScene, calls:images.length,unchanged:before===JSON.stringify(q.snapshot())};
              }finally{r.c.drawImage=draw;}
            }""", test)
            assert sample['unchanged'] and bool(sample['onScene']) != blocked, (test, sample, blocked)
            assert bool(sample['calls']) != blocked
            test.update(sample, mode=mode, blocked=blocked)
            if not blocked or key == 'bridge-p0':
                test.update(capture(page, f"{mode}-{key}-{'on' if active else 'off'}" + ('-fallback' if blocked else '')))
            report['stations'].append(test)


def contacts(page, mode, blocked):
    actors = page.evaluate("Object.keys(CovenantSpriteRegistryV011.CREW_PORTRAITS)")
    assert len(actors) == 6
    for key in actors:
        test = page.evaluate("""id=>{
          const q=__COVENANT_QA__, e=q.engine, d=e.actorDefs.get(id);
          q.go(d.room,false); e.reset('explorer');e.enter(d.room,'');
          const a=e.crew().find(p=>p.id===id);
          Object.assign(e.state.player,{x:a.x-36,z:a.z,y:0});
          if(e.state.codex.includes(d.codex)||!q.openDialogue())throw Error(id);
          return {key:id,room:d.room,name:d.name,voice:d.codex,path:CovenantSpriteRegistryV011.CREW_PORTRAITS[id].path};
        }""", key)
        portrait = page.locator('.speaker-plate .contact-portrait')
        if not blocked:
            portrait.wait_for()
            assert portrait.get_attribute('src') == test['path']
            assert portrait.evaluate('(node)=>node.getBoundingClientRect().width') > 40
        assert page.locator('.speaker-plate h3').inner_text().casefold() == test['name'].casefold()
        topic = 'route' if key == 'lope-landing' else 'poste'
        btn = page.locator(f'[data-topic="{topic}"]')
        btn.click()
        assert btn.get_attribute('data-read') == 'true'
        assert page.locator('#dialogueAnswer p').inner_text().strip()
        assert portrait.count() == (0 if blocked else 1)
        test.update(mode=mode, blocked=blocked, topic=topic)
        if not blocked or key == 'lope-landing':
            test.update(capture(page, f"{mode}-{key}" + ('-fallback' if blocked else '')))
        page.locator('.dialogue-scene [data-do="cancel"]').click()
        stored = page.evaluate("""()=> {
          const q=__COVENANT_QA__,e=q.engine;
          e.import(q.snapshot());q.openCodex();
          return e.state.contacts;
        }""")
        assert stored == [key + ':' + topic], stored
        assert page.locator('[data-entry^="voice-"]').count() == 1
        page.locator(f'[data-entry="{test["voice"]}"]').click()
        archive = page.locator('.expedition-record')
        archive.wait_for()
        if not blocked:
            pic = archive.locator('.contact-portrait')
            pic.wait_for()
            assert pic.get_attribute('src') == test['path']
            if key == 'rosenthal-expedition':
                archive.scroll_into_view_if_needed()
                test['archive'] = capture(page, mode + '-archive')
        else:
            assert archive.locator('.contact-portrait').count() == 0
        page.keyboard.press('Escape')
        page.locator('#panel').wait_for(state='hidden')
        report['contacts'].append(test)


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
                        context.route('**/assets/story/covenant-pass15/*.png', block)
                        context.route('**/assets/openai/sprites/alien-covenant-v015/prop-*.png',
                                      lambda route: route.continue_() if '/prop-seat-' in route.request.url else block(route))
                    page = context.new_page()
                    page.on('pageerror', lambda e: report['errors'].append(str(e)))
                    page.goto(f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1')
                    page.wait_for_function('!!window.__COVENANT_QA__ && CovenantSpritesV011.inspect().status==="ready"')
                    stations(page, mode, blocked)
                    contacts(page, mode, blocked)
                    if blocked:
                        assert failed == {name.removeprefix('assets/') for name in files[1:]}
                    context.close()
                    print(mode, 'fallback' if blocked else 'normal', 'passed', flush=True)
            browser.close()
    finally:
        server.shutdown()
        (output / 'checks.json').write_text(json.dumps(report, indent=2) + '\n')
assert not report['errors'] and len(report['stations']) == 64 and len(report['contacts']) == 24
print('88 contrôles • deux formats, huit meubles, six dialogues avec reprise et repli')

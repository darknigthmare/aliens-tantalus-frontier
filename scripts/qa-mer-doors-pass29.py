"""Reopen the 50 room plans from two uninterrupted exploration runs."""
from argparse import ArgumentParser
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
VISUAL = Path('dlc/sea-of-sorrows-visual')
BASE = '6a34213d720a29b429d72488dee18e5fabbe63d1'
MODES = ['HYBRID', 'CLASSIC']
SAVES = """
const {traverse} = require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const saves = {};
for(const mode of ['HYBRID','CLASSIC']) {
  const rooms = saves[mode] = {};
  const run = traverse(mode,false,'exploration',{
    fullTour:true, defensive:true, fieldFeatures:true, storageTour:true, sensorTour:true,
    lightingTour:true, pursuitTour:true,
    featureSnapshot(g, event) {
      // Prefer a real closed partition in these room plans to test detours.
      if(event.startsWith('closed-') && ['s13','s15','s18'].includes(g.room.id) && g.validate(g.state))
        rooms[g.room.id]=g.exportSave();
    },
    observe(g) {
      if(!rooms[g.room.id] && g.validate(g.state)) rooms[g.room.id]=g.exportSave();
    }
  });
  if (!run.passed || run.rooms.length!==50 || run.objectives!==33 || Object.keys(rooms).length!==50)
    throw Error(mode+' · '+Object.keys(rooms));
}
process.stdout.write(JSON.stringify(saves))
"""

# The plan is populated by the visual adapter on the next draw, even while
# paused. Rebuild synchronously in the exhaustive test, then test normal input.
INSTALL = """() => {
  const {game:g} = __sos;
  window.setup = (save,local=true) => {
    __sos.closeAll(); __sos.freeze(); g.importSave(save); g.drainEvents();
    if (!g.validate(g.state)) throw Error('Invalid save');
    __sos.showMap(g.room.zone,local);
    SoSEquipmentArt.decorate(g);
    return g.exportSave();
  };
  window.examine = save => {
    const before = setup(save);
    const select = document.getElementById('routeTarget');
    const names = new Map([...select.options].map(o=>[o.value,o.textContent]));
    const group = document.querySelector('.sos-local');
    const plan = document.querySelector('.roomPlan');
    const buttons = [...group.querySelectorAll('[data-local-exit]')];
    const y = p => 80+g.zFor(p)*480;
    function check(ok,msg){ if (!ok) throw Error(g.room.id+' · '+msg); }
    check(buttons.length===g.room.doors.length,'count');
    const labels = plan.querySelectorAll(':scope > circle[r="20"] + text');
    check(labels.length===buttons.length,'threshold labels');
    for (const text of labels) {
      const box = text.getBBox();
      check(box.x>=0 && box.x+box.width<=g.room.width,'cropped name');
    }
    return g.room.doors.map(door=>{
      const button = buttons.find(b=>b.dataset.localExit===door.id);
      button.click();
      const access = g.doorStatus(door);
      const barrier = g.routeBarrier([door]);
      const points = barrier ? [] : g.pathTo(g.p,door);
      const status = barrier?'blocked':!points.length?'unreachable':access.open?'open':'locked';
      const text = group.querySelector('.sos-local-detail');
      const ring = plan.querySelector('g circle');
      const line = plan.querySelector('g polyline');
      check(ring && Number(ring.getAttribute('cx'))===door.x &&
        Math.abs(Number(ring.getAttribute('cy'))-y(door))<.01,'exit placement');
      check(text.firstChild.textContent===names.get(door.to),'name');
      check(group.dataset.exit===door.id && group.dataset.status===status,'status');
      check(button.getAttribute('aria-pressed')==='true' &&
        group.querySelectorAll('[aria-pressed=true]').length===1,'selection');
      if(!access.open) check(text.textContent.includes(access.reason),'condition');
      if(barrier) check(text.textContent.includes(barrier.label),'partition');
      check(text.textContent.includes('Aller simple')===!SoSCore.ROOMS[door.to].doors.some(d=>d.pair===door.pair),'return');
      if(points.length){
        check(line && line.points.numberOfItems===points.length+1,'polyline');
        [g.p,...points].forEach((p,i)=>{
          const q = line.points.getItem(i);
          check(Math.hypot(p.x-q.x,y(p)-q.y)<.01,'path');
        });
      }else check(!line,'imaginary path');
      check(group.querySelector('.sos-local-action').disabled===(status!=='open'&&g.state.waypoint!==door.to),'button');
      check(g.exportSave()===before,'preview changed the party or the waypoint');
      return {room:g.room.id,id:door.id,to:door.to,mount:door.portal.mount,type:door.portal.type,
        open:access.open,barrier:barrier?.id??null,points:points.length,status};
    });
  };
}"""


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def inspect(browser, url, saves, out, report):
    def start(width, height, touch, previous=False):
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, locale='fr-FR')
        page.on('pageerror', lambda e: report['errors'].append(str(e)))
        if previous:
            def serve(route):
                name = route.request.url.split('/')[-1]
                kind = 'text/css' if name.endswith('.css') else 'application/javascript'
                route.fulfill(body=previous_files[name],content_type=kind)

            previous_files = {}
            for name in ['equipment-ui.js', 'equipment-ui.css']:
                previous_files[name] = subprocess.check_output(['git', 'show', BASE+':'+str(VISUAL/'src'/name)], cwd=ROOT)
                page.route('**/src/'+name, serve)
        page.goto(url, wait_until='domcontentloaded')
        page.evaluate("()=>{document.getElementById('newBtn').click();__sos.closeAll();__sos.freeze()}")
        page.evaluate(INSTALL)
        return page

    page = start(1366, 768, False, True)
    page.evaluate('save=>setup(save)', saves['HYBRID']['s01'])
    assert page.locator('.roomPlan').count() == 1 and page.locator('[data-local-exit]').count() == 0
    page.close()
    page = start(1366, 768, False)
    for mode in MODES:
        rows = []
        for room, save in sorted(saves[mode].items()):
            doors = page.evaluate('save=>examine(save)', save)
            assert doors and all(d['room'] == room for d in doors)
            rows.extend(doors)
        assert len(rows) == len(set(d['id'] for d in rows)) == 113
        report['modes'][mode] = dict(rooms=len(saves[mode]), doors=rows)
        print(mode, len(rows), 'passages', flush=True)
    page.close()

    layouts = [(1366, 768, False, 'HYBRID'), (390, 844, True, 'HYBRID'),
               (844, 390, True, 'CLASSIC'), (320, 568, False, 'CLASSIC')]
    for width, height, touch, mode in layouts:
        rows = report['modes'][mode]['doors']
        candidates = [d for d in rows if d['status'] == 'open']
        preferred = {1366:'link-47-a',390:'link-04-a',844:'link-05-a',320:'link-01-a'}
        row = next(d for d in candidates if d['id']==preferred[width])
        room, door = row['room'], row['id']
        page = start(width, height, touch)
        before = page.evaluate('save=>setup(save,false)', saves[mode][room])

        def press(selector):
            button = page.locator(selector)
            if touch:
                button.tap()
            else:
                button.focus()
                button.press('Enter')

        press('#localMap')
        selector = '[data-local-exit="'+door+'"]'
        press(selector)
        page.wait_for_selector('.sos-local[data-exit="'+door+'"]')
        assert page.evaluate('__sos.game.exportSave()') == before
        assert page.evaluate("""() => {
          const g=document.querySelector('.sos-local'), box=g.getBoundingClientRect();
          return g.scrollWidth<=g.clientWidth+1 && box.left>=0 && box.right<=innerWidth+.1 &&
            [...g.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44);
        }""")
        page.locator('.sos-local').evaluate("e=>e.scrollIntoView({block:'center'})")
        capture = 'plan-'+str(width)+'.png'
        report['captures'][capture] = sha256(page.screenshot(path=out/capture)).hexdigest()
        press('.sos-local-action')
        page.wait_for_selector('.sos-local[data-exit="'+door+'"]')
        assert page.evaluate('__sos.game.state.waypoint') == row['to']
        page.wait_for_function("document.activeElement.matches('.sos-local-action')", timeout=5000)
        press('.sos-local-action')
        page.wait_for_selector('.sos-local')
        assert page.evaluate('__sos.game.state.waypoint') is None
        assert page.evaluate('__sos.game.exportSave()') == before
        report['views'].append(dict(mode=mode,width=width,height=height,touch=touch,room=room,
                                    id=door,mark=True,clear=True,unchanged=True))
        print(width, room, door, 'marked and cleared', flush=True)
        page.close()


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    out = args.output.resolve()
    if out.is_relative_to(ROOT):
        parser.error('Choose an output directory outside the checkout.')
    out.mkdir(exist_ok=True, parents=True)
    web = Path(os.environ.get('ATF_BUILD_OUTPUT', ROOT/'dist')).resolve() if args.built else ROOT
    saves = json.loads(subprocess.check_output(['node','-e',SAVES], cwd=ROOT))
    report = dict(coverage=dict(before=0,after=113,total=113),baseline=BASE,errors=[],captures={},modes={},views=[])
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(web))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        inspect(browser, f'http://127.0.0.1:{server.server_port}/{VISUAL}/?qa', saves, out, report)
        browser.close()
        server.shutdown()
    assert not report['errors'], report['errors']
    (out/'doors.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')


if __name__ == '__main__':
    main()

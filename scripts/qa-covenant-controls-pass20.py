"""Run the published Covenant controls, starting at the ordinary title.
Play the memory, leave it, start a new expedition, open and close each menu
and jump on the first floor. QA reads physics only. No room placements.
"""
import argparse
import json
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


sizes = [(320, 640), (360, 760), (390, 844), (480, 800), (481, 768),
         (520, 760), (521, 760), (568, 320), (650, 740), (651, 740),
         (680, 720), (681, 720), (800, 640), (801, 640), (844, 390), (1366, 768)]
buttons = {'fidelityBtn': 'Registre de fidélité', 'mapBtn': 'Votre parcours',
           'codexBtn': 'Dossiers récupérés', 'pauseBtn': 'Une respiration'}


def test_page(page, out, report):
    def geometry(memory):
        page.wait_for_function("""()=>CovenantSpritesV011.inspect().images.some(i=>
            i.id==='interior-'+__COVENANT_QA__.engine.room.id&&i.status==='ready')""")
        page.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))')
        for w, h in sizes:
            page.set_viewport_size(dict(width=w, height=h))
            info = page.evaluate("""() => {
                const top = document.querySelector('#top');
                const list = s => Array.from(document.querySelectorAll(s)).filter(b=>b.getClientRects().length);
                const nav = list('#top button');
                const touch = list('#touch button');
                const symbols = list('.helm-icon').map(icon=>{
                   const box=icon.getBoundingClientRect();
                   const b=icon.closest('button');
                   const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
                   return b.contains(hit) && box.width>=16 && box.height>=16 &&
                          icon.querySelector('path').getTotalLength()>2 && !!b.getAttribute('aria-label');
                });
                const actions=list('#fieldBar .field-actions button');
                const cropped=actions.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.innerText);
                const clipped=[...nav,...touch,...actions].filter(b=>{
                   const r=b.getBoundingClientRect();
                   return r.left<0 || r.right>innerWidth+0.5 || r.top<0 || r.bottom>innerHeight+0.5;
                });
                return {width:innerWidth,height:innerHeight,nav:nav.length,touch:touch.length,
                        actions:actions.length,cropped,clipped:clipped.map(b=>b.outerHTML.slice(0,75)),icons:symbols.length,
                        accessible:symbols.every(Boolean),topOverflow:top.scrollWidth>top.clientWidth+1,
                        phantom:nav.some(b=>!['normal','none'].includes(getComputedStyle(b,'::after').content))};
            }""")
            info['memory'] = memory
            report['layouts'].append(info)
            assert info['nav'] == (5 if memory else 4) and info['touch'] == 9, info
            assert not info['cropped'] and (memory or info['actions'] == 7), info
            assert info['width'] == w and info['height'] == h, info
            assert info['icons'] == 6 + (info['nav'] if w <= 650 else 1), info
            assert info['accessible'] and not info['phantom'] and not info['topOverflow'] and not info['clipped'], info
            if w in [320, 390, 844, 1366]:
                name = ('souvenir' if memory else 'expedition') + '-' + str(w) + '.png'
                report['captures'][name] = sha256(page.screenshot(path=out/name)).hexdigest()

    page.locator('#prologueFront').tap()
    page.locator('#leaveScene').wait_for()
    geometry(True)
    page.set_viewport_size(dict(width=320, height=640))
    page.locator('#leaveScene').tap()
    page.locator('#begin').tap()
    page.locator('#top').wait_for()
    assert not page.locator('#leaveScene').is_visible()
    geometry(False)
    for width, height in [(320, 640), (844, 390), (1366, 768)]:
        page.set_viewport_size(dict(width=width, height=height))
        for button, expected in buttons.items():
            page.locator('#'+button).tap()
            page.locator('#panel[open]').wait_for()
            assert page.locator('#panelTitle').inner_text().strip() == expected, button
            page.locator('#closePanel').tap()
            page.locator('#panel').wait_for(state='hidden')
            report['menus'].append([width, button])
        page.locator('#touch [data-command=jump]').tap()
        page.wait_for_function('()=>__COVENANT_QA__.engine.state.player.y>0')
        page.wait_for_function('()=>__COVENANT_QA__.engine.grounded()')
        report['jumps'].append(width)


def main():
    source = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=source)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--browser-executable', default='/usr/bin/chromium')
    args = parser.parse_args()
    root, out = args.root.resolve(), args.output.resolve()
    if {root, source}.intersection([out, *out.parents]) or out.exists() and any(out.iterdir()):
        parser.error('Choose an empty output directory outside the source and build trees')
    out.mkdir(parents=True, exist_ok=True)
    report = dict(method=__doc__, errors=[], layouts=[], menus=[], captures={}, jumps=[], ok=False)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=args.browser_executable, args=['--no-sandbox'])
                report['browser'] = browser.version
                page = browser.new_page(viewport=dict(width=390, height=844), is_mobile=True, has_touch=True)
                page.on('pageerror', lambda err: report['errors'].append(str(err)))
                page.goto(f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1')
                page.wait_for_function("!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==='ready'")
                test_page(page, out, report)
                browser.close()
                assert not report['errors']
                report['ok'] = True
        finally:
            server.shutdown()
            (out/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print(len(report['layouts']), 'layouts,', len(report['menus']), 'menu round trips,', len(report['jumps']), 'jumps')


if __name__ == '__main__':
    main()

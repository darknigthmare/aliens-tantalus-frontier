"""Exercise the field journal in a fresh save. Walk to the first survey and
interrupt it, then resume and reload. Only the last multi-site menu uses a
prepared room. QA observers read game state and record sound cues.
"""
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import argparse
import json

source = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=source)
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--browser-executable', default='/usr/bin/chromium')
args = parser.parse_args()
root, out = args.root.resolve(), args.output.resolve()
if {root, source}.intersection([out, *out.parents]) or out.exists() and any(out.iterdir()):
    parser.error('Output must be empty and outside the source and build trees')
out.mkdir(parents=True, exist_ok=True)
report = dict(method=__doc__, errors=[], cases=[])


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(browser, mobile):
    width, height = (844, 390) if mobile else (1366, 768)
    name = 'mobile' if mobile else 'desktop'
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=mobile, has_touch=mobile,
                            reduced_motion='reduce' if mobile else 'no-preference')
    page.set_default_timeout(60000)
    page.on('pageerror', lambda err: report['errors'].append(str(err)))
    item = dict(screen=name, captures={})
    report['cases'].append(item)

    def save(label):
        path = out / (name+'-'+label+'.png')
        item['captures'][path.name] = sha256(page.screenshot(path=path)).hexdigest()

    def press(selector):
        btn = page.locator(selector)
        btn.tap() if mobile else btn.click()

    def wait(condition):
        page.wait_for_function('()=>{const q=__COVENANT_QA__,e=q.engine,r=q.renderer;return '+condition+'}')

    def menu():
        press('#journalBtn')
        page.locator('.survey-console').wait_for()
        assert page.locator('.survey-console').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        page.locator('.survey-console').scroll_into_view_if_needed()

    page.goto(url)
    page.wait_for_function("!!window.__COVENANT_QA__&&CovenantSpritesV011.inspect().status==='ready'")
    press('#begin')
    wait("!e.paused && e.room.id==='cryo'")
    if not mobile:
        press('#pauseBtn')
        page.locator('#audioToggle').check()
        press('#panelBody [data-do=cancel]')
    page.evaluate("""()=>{
      const r=__COVENANT_QA__.renderer,s=r.surveyConsole;
      window.cues=[];window.soundNotes=[];window.modes=[];
      const old=s.chime;
      s.chime=function(k){cues.push(k);return old.call(this,k)};
      const ctx=s.sound.context;
      if(ctx){
        const osc=ctx.createOscillator.bind(ctx);
        ctx.createOscillator=()=>{const o=osc(),start=o.start.bind(o);
          o.start=(t)=>{soundNotes.push(o.frequency.value);return start(t)};return o};
      }
      const obs=s.observe;
      s.observe=function(){const a=obs.call(this);
        if(a && modes.at(-1)!==a.mode)modes.push(a.mode);return a};
    }""")
    menu()
    progress = page.locator('.survey-progress progress')
    assert progress.evaluate_all('(a)=>a.map(t=>[t.value,t.max])') == [[1,57],[0,19],[0,32]]
    assert 'Le dernier cycle' not in page.locator('.survey-console').inner_text()
    save('carnet')
    press('.survey-site button')
    wait("modes.includes('go') && !e.paused")
    save('guide')
    menu()
    assert 'Retirer' in page.locator('.survey-site button').inner_text()
    press('.survey-site button')
    wait('!r.surveyConsole.pin && !e.paused')
    menu()
    press('.survey-site button')
    page.keyboard.down('ArrowRight')
    try:
        wait("e.state.player.x>=1060")
    finally:
        page.keyboard.up('ArrowRight')
    wait("modes.includes('ready')")
    press('[data-command=survey]') if mobile else page.keyboard.press('n')
    wait('e.scanning && e.state.surveyProgress[e.scanning]>.12')
    page.keyboard.down('ArrowLeft')
    try:
        wait("!e.scanning && cues.includes('stop')")
    finally:
        page.keyboard.up('ArrowLeft')
    menu()
    pct = page.locator('.survey-site progress').evaluate('el=>el.value')
    assert 0 < pct < 100
    item['retainedPercent'] = pct
    save('interruption')
    press('#closePanel')
    wait('!!e.nearestSurvey()')
    press('[data-command=survey]') if mobile else page.keyboard.press('n')
    wait("modes.includes('scan') && e.scanning && e.state.surveyProgress[e.scanning]>.52")
    save('scan')
    wait("modes.includes('done') && e.state.surveys.length===1 && !r.surveyConsole.pin")
    item.update(page.evaluate("""()=>({modes,cues,soundNotes,
        reduced:__COVENANT_QA__.renderer.reduceFX,actions:__COVENANT_QA__.engine.state.actions})"""))
    assert item['reduced'] == mobile
    assert set(item['modes']) == {'go','ready','scan','done'}
    assert set(item['cues']) == {'start','near','half','stop','done'} and item['cues'].count('done') == 1
    notes = [n for n in item['soundNotes'] if n in (660,392,523,784,415,311,659)]
    assert (not notes if mobile else all(n in notes for n in (660,392,523,784,415,311,659))), item
    page.reload()
    press('#resume')
    wait("!e.paused && e.state.surveys.length===1 && !r.surveyConsole.pin")
    menu()
    assert page.locator('.survey-site button').count() == 0
    assert 'Le dernier cycle' in page.locator('.survey-console').inner_text()
    assert progress.nth(1).evaluate('bar=>bar.value') == 1
    save('archive')
    press('#closePanel')
    page.evaluate("__COVENANT_QA__.go('aqueduct')")
    menu()
    assert page.locator('.survey-site button').count() == 3
    save('aqueduc')
    page.locator('.survey-site button').nth(2).click()
    wait('!e.paused && r.surveyConsole.pin===e.room.surveys[2].id')
    page.evaluate("__COVENANT_QA__.go('service')")
    wait('!r.surveyConsole.pin')
    item['reloaded'] = item['thirdPoint'] = item['pinCleared'] = True
    page.close()
    print(name, 'OK', flush=True)


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root))) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/dlc/covenant/?qa=1'
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=args.browser_executable, args=['--no-sandbox'])
            report['browser'] = browser.version
            for mobile in [False, True]:
                exercise(browser, mobile)
            browser.close()
        assert not report['errors']
        report['ok'] = True
    finally:
        server.shutdown()
        (out/'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')

"""Migrate a PASS14 profile through title import and fly all fifteen gates.

The fixture resolves all eight older expedition maps with public PASS14
orders and no claimed outcomes. The ship starts after Act V with three
prior landings and the first two Nacre debriefs seen. Movement uses canvas
pointer events, a native range control and buttons. No game state injection
or clock replacement is used after import.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

repo = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base', default='http://127.0.0.1:4173/')
parser.add_argument('--output', required=True, type=Path)
args = parser.parse_args()
out = args.output.resolve()
if out == repo or repo in out.parents:
    raise SystemExit('Keep evidence outside the repository.')
out.mkdir(exist_ok=True, parents=True)

fixture = """import {createDefaultSave} from './src/save.js';
import {EXPEDITIONS_PASS14, decideFrontPass14} from './src/fronts-pass14.js';
const save = createDefaultSave();
save.needsPlayerCreationV84 = false;
save.player.name = 'QA Nacre';
save.scene = 'command';
save.settings.reducedMotion = true;
save.storyCampaignV188.act5 = { schema:188, phase:'complete', decision:{option:'hold',ending:'freight-first'} };
save.galaxy.unlockedWorldIds.push(...Object.values(EXPEDITIONS_PASS14).map(r => r.world), 'world-17-gateway-station');
save.strategy.insertionSeenWorldIdsV188 = ['world-01-acheron-lv-426','world-03-fiorina-161','world-04-sevastopol'];
save.sideCampaignsV188.queens = { phase:'accepted',callDay:1,acceptedDay:1,arrivedDay:1,
  done:['queens-1-1-quai','queens-1-2-bassins'], scenesSeen:['queens-1-1-quai','queens-1-2-bassins'] };
const routes = {
  reef: 'tmttt mtmll lmttt nest', clemence: 'mlll ttmlm lmmt seal mmlmt',
  directive: 'save mttt lmttt ttml lmmtt loyal rescue attuned attuned attuned ttmlmm coexistence',
  builders: 'lmmt llmm ttmml ttmll escort lmmt mttmm mtmlm ttmll lmttt erase',
  transport: 'mmlm lmttt tttmm read colony ttmlm',
  acheron: 'llmmt tmmt tmlmt icc', fury: 'ttmll mttmm anonymous', sevastopol: 'llmmm ttmm embark'
};
for (const [key,path] of Object.entries(routes)) {
  for (const word of path.split(' ')) {
    const orders = /^[tml]+$/.test(word) ? [...word].map(c => ({t:'top',m:'mid',l:'low'}[c])) : [word];
    for (const id of orders) {
      const next = decideFrontPass14(save, key, id);
      if (!next) throw new Error(key + ' order ' + id);
      save.frontsPass14=next;
    }
  }
  if (!save.frontsPass14.reports[key]) throw new Error('Incomplete route ' + key);
}
delete save.frontsPass15;
console.log(JSON.stringify(save));"""
data = subprocess.check_output(['node', '--input-type=module', '-e', fixture], cwd=repo)
(out / 'nacre-profile.json').write_bytes(data)
report = {'status': 'failed', 'fixture': hashlib.sha256(data).hexdigest(), 'method': __doc__,
          'checks': [], 'captures': {}, 'errors': [], 'httpErrors': [], 'actions': []}


def verify(label, condition):
    assert condition, label
    print('PASS', label, flush=True)
    report['checks'].append(label)


def check_mood(scene):
    print('Audio check', scene, page.evaluate("""() => {const a = __ATF_AUDIO_V77__;
      return [a.scene, a.context?.state, a.musicStatus, a.manifestStatus, a.volumes];}"""), flush=True)
    page.wait_for_function("""scene => {
      const audio = __ATF_AUDIO_V77__;
      return audio.scene === scene && audio.musicStatus === 'playing' &&
        [...audio.musicVoices].some(v => !v.stopping && v.scene === scene &&
          !v.audio.paused && v.audio.currentTime > .05 && v.audio.volume > 0);
    }""", arg=scene)
    verify('Audio ' + scene, True)


def capture(name):
    raw = modal.screenshot(path=str(out / (name + '.png')))
    report['captures'][name] = hashlib.sha256(raw).hexdigest()


def front(name):
    print('Opening', name, page.evaluate("""() => [...document.querySelectorAll('.content-scene-v188,dialog[open]')].map(d => d.innerText.slice(0,80))"""), flush=True)
    page.locator('[data-open-front-pass13="' + name + '"]').click()
    modal.wait_for(state='visible')
    verify(name + ' fits the viewport', modal.evaluate("""d =>
      d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().right <= innerWidth"""))


def click(*choices):
    for choice in choices:
        control = modal.locator('[data-front-action="' + choice + '"]')
        control.click()
        report['actions'].append(choice)
        assert modal.locator('[role=alert]').inner_text() == ''


def close():
    page.keyboard.press('Escape')
    modal.wait_for(state='detached')
    check_mood('briefing')


def command():
    if page.locator('#menu-toggle').is_visible() and 'open' not in page.locator('.rail').get_attribute('class').split():
        page.locator('#menu-toggle').click()
    page.locator('#nav [data-view=command]').click()
    check_mood('briefing')


def pilot():
    page.locator('[data-nacre-open]').click()
    modal.wait_for(state='visible')
    page.wait_for_function("""() => !!document.querySelector('dialog[open] canvas[data-hull="manta-6"]')""")
    verify('MANTA hull in viewport', modal.evaluate("""d =>
      d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().right <= innerWidth"""))


def aim(depth):
    canvas = modal.locator('canvas')
    rect = canvas.bounding_box()
    canvas.click(position={'x': rect['width'] * .55, 'y': rect['height'] * depth / 432})
    report['actions'].append('depth ' + str(depth))


def go():
    modal.locator('[data-nacre-go]').click()
    report['actions'].append('cross')


def completed(count):
    page.wait_for_function("""n => document.querySelector('dialog[open]')?.dataset.crossings === String(n)""", arg=count)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
    report['browser'] = browser.version
    page = browser.new_page(viewport={'width': 1440, 'height': 960}, service_workers='block')
    page.set_default_timeout(110000)
    page.on('pageerror', lambda err: report['errors'].append(str(err)))
    page.on('response', lambda res: report['httpErrors'].append(res.url) if res.status >= 400 else None)
    modal = page.locator('dialog[data-front-pass13][open]')
    try:
        page.goto(args.base, wait_until='domcontentloaded')
        page.locator('#intro-v188').wait_for(state='detached')
        # Busy machines can exceed the director's eight-second initial
        # request budget. Honour its real retry schedule. The next native
        # title gesture then requests the manifest through the usual path.
        page.wait_for_function('()=>!__ATF_AUDIO_V77__.manifestPending')
        report['initialManifest'] = page.evaluate('()=>__ATF_AUDIO_V77__.manifestStatus')
        print('Manifest', report['initialManifest'], flush=True)
        if report['initialManifest'] == 'unavailable':
            page.wait_for_function('()=>__ATF_AUDIO_V77__.manifestRetryAt <= Date.now()', polling=150)
        page.locator('#title-start').click()
        page.locator('#title-options').click()
        check_mood('menu')
        page.locator('#save-import').set_input_files(str(out / 'nacre-profile.json'))
        page.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA Nacre"')
        command()
        verify('Old reports start pending', page.locator('[data-return-sign]').count() == 8)
        population = page.evaluate("() => __ATF_V51__.saveSystem.data.galaxy.worldState['world-05-lethe'].population")
        for key in ['reef','clemence','directive','builders','transport','acheron','fury','sevastopol']:
            page.locator('[data-return-sign="' + key + '"]').click()
            report['actions'].append('file ' + key)
            verify(key + ' can only be filed once', not page.locator('[data-return-sign="' + key + '"]').count())
        verify('Colony receives the sleepers', page.evaluate(
            "() => __ATF_V51__.saveSystem.data.galaxy.worldState['world-05-lethe'].population") == population + 2000)
        # Frame the complete ledger inside one viewport. When the browser
        # scrolls a tall element to capture it, the fixed page title can
        # otherwise appear over the middle of the receipt.
        page.set_viewport_size({'width': 1440, 'height': 2240})
        page.locator('#returns-pass15').evaluate('el => el.scrollIntoView({block:"center",behavior:"instant"})')
        raw = page.locator('#returns-pass15').screenshot(path=str(out / 'registre.png'))
        page.set_viewport_size({'width': 1440, 'height': 960})
        report['captures']['registre'] = hashlib.sha256(raw).hexdigest()

        pilot()
        check_mood('queens')
        aim(385)
        go()
        modal.locator('[role=status]').filter(has_text='paroi').wait_for()
        verify('Collision preserves the checkpoint', modal.get_attribute('data-crossings') == '0')
        for i, depth in enumerate([135,196,310,237,330,172,146,200,345,195,334,200,207,173,64]):
            if i == 5:
                check_mood('deep')
                close()
                page.set_viewport_size({'width': 390, 'height': 844})
                pilot()
                check_mood('deep')
                verify('Resume at the nest', modal.get_attribute('data-crossings') == '5')
            if i == 10:
                page.set_viewport_size({'width': 1440, 'height': 960})
                check_mood('queens')
            aim(depth)
            if i in (0,5,10):
                capture({0:'poursuite', 5:'nid', 10:'remontee'}[i])
            go()
            completed(i + 1)
            verify('Gate ' + str(i + 1), modal.get_attribute('data-crossings') == str(i + 1))
        capture('quart')
        verify('First ascent recorded', page.evaluate(
            '() => __ATF_V51__.saveSystem.data.frontsPass15.firstDive.length === 15'))
        close()
        front('gateway')
        click('szabo','freight','main')
        check_mood('hearing')
        verify('Four new exhibits at the hearing', '4 pièces au dépôt' in modal.inner_text())
        capture('gateway')
        click('transport-log','compare','acheron-beacons','queue','clemence-register','instruction')
        verify('Exhibits admitted', 'conservation des registres' in modal.inner_text())
        close()
        verify('No false deployment', page.evaluate('() => !__ATF_V51__.saveSystem.data.galaxy.completedCampaignIds.length'))
        verify('Clean console and HTTP', not report['errors'] and not report['httpErrors'])
        report['status'] = 'passed'
    except Exception as error:
        report['error'] = str(error)
        page.screenshot(path=str(out / 'failure.png'))
        raise
    finally:
        (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        browser.close()

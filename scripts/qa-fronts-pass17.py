"""Pilot the MANTA-6 and explore both flooded trawlers under Chromium.

Import a pre-PASS17 slot which has visited the Depths orbit but has no
survey, coordinates, reward or contacts. Use keyboard, mouse and touch
controls. No game clock replacement or game state injection after import.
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
const save=createDefaultSave();
save.needsPlayerCreationV84=false;
save.player.name='QA Depths';
save.scene='command';
save.settings.reducedMotion=true;
save.galaxy.unlockedWorldIds.push('world-63-nacre-7-depths');
save.galaxy.shipWorldIdV116='world-63-nacre-7-depths';
delete save.nacreDepthsPass16;
delete save.nacreWrecksPass17;
console.log(JSON.stringify(save));"""
data = subprocess.check_output(['node', '--input-type=module', '-e', fixture], cwd=repo)
(out / 'depths-profile.json').write_bytes(data)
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


def close():
    page.keyboard.press('Escape')
    modal.wait_for(state='detached')
    check_mood('briefing')


def command():
    if page.locator('#menu-toggle').is_visible() and 'open' not in page.locator('.rail').get_attribute('class').split():
        page.locator('#menu-toggle').click()
    page.locator('#nav [data-view=command]').click()
    check_mood('briefing')


def open_chart(probe=False):
    page.locator('[data-depths-open]').click()
    modal.wait_for(state='visible')
    check_mood('deep')
    modal.locator('[data-wreck] canvas[data-art=ready]' if probe else 'canvas[data-second-boat=ready][data-art=ready]').wait_for(state='visible')
    verify('Fits viewport', modal.evaluate("""d =>
      d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().right <= innerWidth"""))


def move(x, y, contact=None, touch=False):
    # The displayed offset and half-screen camera clamp convert chart
    # waypoints into real mouse/touch coordinates. No waypoint is injected.
    px, py = canvas.evaluate('c => [+c.dataset.x, +c.dataset.y]')
    ox = max(0, min(1060, px - 480))
    oy = max(0, min(616, py - 252))
    rect = canvas.bounding_box()
    local = {'x': (x - ox) * rect['width'] / 960, 'y': (y - oy) * rect['height'] / 504}
    assert 0 <= x - ox <= 960 and 0 <= y - oy <= 504, (px, py, x, y)
    method = canvas.tap if touch else canvas.click
    method(position=local)
    report['actions'].append(['tap' if touch else 'click', x, y])
    print('Course', x, y, contact, flush=True)
    page.wait_for_function("""([x,y,id]) => {
      const d=document.querySelector('dialog[open] canvas').dataset;
      return id ? d.events.split(' ').includes(id) : Math.hypot(+d.x-x,+d.y-y)<28;
    }""", arg=[x, y, contact], timeout=22000)
    if contact:
        verify('Contact ' + contact, contact in canvas.get_attribute('data-events').split())
    else:
        page.wait_for_timeout(350)


def inspect(site, route, touch=False):
    surface = modal.locator('[data-wreck=' + site + '] canvas[data-art=ready]')
    surface.wait_for(state='visible')
    keys = {'L': 'ArrowLeft', 'R': 'ArrowRight', 'U': 'ArrowUp', 'D': 'ArrowDown', 'X': 'e', 'H': 'e', 'T': 'e'}
    for op in route:
        old = page.evaluate('()=>__ATF_V51__.saveSystem.data.nacreWrecksPass17.revision')
        if touch:
            button = '[data-probe-action]' if op in 'XHT' else '[data-probe-move=' + op + ']'
            modal.locator(button).tap()
        else:
            page.keyboard.press(keys[op])
        current = page.evaluate('()=>__ATF_V51__.saveSystem.data.nacreWrecksPass17.revision')
        assert current == old + 1, (site, op, old, current)
    report['actions'].append(['touch' if touch else 'keys', site, route])
    verify(site + ' · ' + route, not report['errors'])


def freeze():
    return page.evaluate("""() => {
      const s = __ATF_V51__.saveSystem.data;
      return [s.nacreDepthsPass16.run.ticks, s.nacreDepthsPass16.run.battery,
        s.nacreWrecksPass17.active.trace, document.querySelector('[data-wreck] canvas').dataset.pos];
    }""")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
    report['browser'] = browser.version
    page = browser.new_page(viewport={'width': 1440, 'height': 960}, service_workers='block', has_touch=True)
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
        page.locator('#save-import').set_input_files(str(out / 'depths-profile.json'))
        page.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA Depths"')
        command()
        canvas = modal.locator('canvas')
        open_chart()
        initial_research = page.evaluate('()=>__ATF_V51__.saveSystem.data.galaxy.resources.research')
        page.keyboard.down('ArrowRight')
        page.wait_for_function("() => +document.querySelector('dialog[open] canvas').dataset.x > 208")
        page.keyboard.up('ArrowRight')
        verify('Keyboard thrust', int(canvas.get_attribute('data-x')) > 208)
        move(656,202,'west')
        capture('chalutier-a')
        page.keyboard.press('e')
        inspect('west', 'URRRDX')
        capture('timonerie')
        frozen = freeze()
        close()
        open_chart(True)
        verify('Resume inside A with the same tether and no battery drain', freeze() == frozen)
        inspect('west', 'URRRRRDX')
        capture('archive-a')
        inspect('west', 'HT')
        modal.locator('canvas[data-second-boat=ready]').wait_for(state='visible')
        verify('First record aboard', page.evaluate('()=>!!__ATF_V51__.saveSystem.data.nacreWrecksPass17.west'))
        move(765,345)
        move(1130,348)
        move(1240,246,'charge')
        page.keyboard.press('p')
        before = canvas.get_attribute('data-tick')
        page.wait_for_timeout(450)
        verify('Pause freezes battery and time', canvas.get_attribute('data-tick') == before)
        close()
        page.set_viewport_size({'width':390,'height':844})
        open_chart()
        verify('Exact saved contacts on mobile', canvas.get_attribute('data-events') == 'west charge')
        move(1440,338,touch=True)
        move(1640,576,'east',True)
        capture('chalutier-b')
        modal.locator('[data-depth-choice=explore-east]').tap()
        inspect('east','DDDX', True)
        capture('cale')
        frozen = freeze()
        close()
        open_chart(True)
        verify('Touch resume inside B', freeze() == frozen)
        inspect('east','ULLLLLUXDLDLX', True)
        capture('archive-b')
        inspect('east','HT', True)
        modal.locator('canvas[data-second-boat=ready]').wait_for(state='visible')
        verify('No early research reward', page.evaluate('()=>__ATF_V51__.saveSystem.data.galaxy.resources.research') == initial_research)
        move(1610,743,touch=True)
        move(1522,875,touch=True)
        move(1170,920,touch=True)
        move(928,926,'beacon',True)
        capture('balise')
        move(765,755,touch=True)
        move(754,579,touch=True)
        move(768,380,touch=True)
        move(620,329,touch=True)
        move(260,255,touch=True)
        move(174,236,touch=True)
        modal.locator('[data-depth-choice=fleet]').click()
        page.wait_for_function("() => document.querySelector('dialog[open]')?.dataset.depthFinished === 'fleet'")
        capture('retour')
        verify('Both records and single six-point bonus', page.evaluate('''n=>{
          const s=__ATF_V51__.saveSystem.data, w=s.nacreWrecksPass17;
          return !!w.west && !!w.east && !w.active && w.delivered && s.galaxy.resources.research === n + 6;
        }''', initial_research))
        verify('Beacon and both trawler logs received', page.evaluate("""() => {
          const s=__ATF_V51__.saveSystem.data;
          return s.nacreDepthsPass16.report.choice==='fleet' && !!s.nacreDepthsPass16.trawlers &&
          s.galaxy.resources.credits===3340 && s.galaxy.resources.fuel===67 && !s.galaxy.completedCampaignIds.length;
        }"""))
        close()
        verify('Clean console and HTTP', not report['errors'] and not report['httpErrors'])
        report['status'] = 'passed'
    except Exception as error:
        report['error'] = str(error)
        page.screenshot(path=str(out / 'failure.png'))
        raise
    finally:
        (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        browser.close()

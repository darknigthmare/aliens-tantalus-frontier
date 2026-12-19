"""Play both optional fronts through the actual import control and command panels.

The disclosed fixture unlocks the destinations and includes Wren's completed
notebook mission. No campaign reward is claimed. State and music are only
observed. The program neither replaces the game clock nor modifies storage.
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

fixture = """import { createDefaultSave } from './src/save.js';
const save = createDefaultSave();
save.needsPlayerCreationV84 = false;
save.player.name = 'QA Gateway';
save.scene = 'command';
save.settings.reducedMotion = true;
save.galaxy.unlockedWorldIds.push('world-17-gateway-station', 'world-25-lv-742');
save.galaxy.completedCampaignIds.push('colony-a-quai');
save.colonyMissionsV188.rewarded.push('colony-a-quai');
save.colonyMissionsV188.scenesSeen.push('colony-a-quai');
console.log(JSON.stringify(save));"""
data = subprocess.check_output(['node', '--input-type=module', '-e', fixture], cwd=repo)
(out / 'gateway-profile.json').write_bytes(data)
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
        page.locator('#save-import').set_input_files(str(out / 'gateway-profile.json'))
        page.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA Gateway"')
        command()
        front('gateway')
        check_mood('inquiry')
        click('wren', 'freight')
        capture('01-docks')
        click('main')
        check_mood('hearing')
        verify('Wren present at the hearing', 'Tomas Wren' in modal.inner_text())
        click('wren-testimony')
        capture('02-hearing')
        close()
        front('gateway')
        check_mood('hearing')
        click('compare', 'reserve', 'queue', 'reserve', 'instruction')
        verify('One admitted exhibit and the escorted witness secure preservation of the records',
               'conservation des registres' in modal.inner_text())
        close()
        page.set_viewport_size({'width': 390, 'height': 844})
        front('reserve')
        check_mood('reserve')
        click('markers', 'rope', 'notch', 'sample')
        capture('03-pursuit')
        click('bridge', 'motor')
        verify('Wrong way closes the airlock', modal.locator('[data-front-action=retry]').is_visible())
        click('retry', 'shaft', 'motor', 'send')
        capture('04-guard')
        verify('The elder diverts the tide', 'Garde du Seuil' in modal.inner_text())
        close()
        front('reserve')
        check_mood('reserve')
        click('send', 'send', 'send')
        verify('Final evacuation, sample and saved actions', 'Inez reçoit le fragment' in modal.inner_text())
        capture('05-return')
        close()
        verify('No main campaign completion is added', page.evaluate("""() =>
          JSON.stringify(__ATF_V51__.saveSystem.data.galaxy.completedCampaignIds) === '["colony-a-quai"]'"""))
        verify('Clean console and HTTP', not report['errors'] and not report['httpErrors'])
        report['status'] = 'passed'
    except Exception as error:
        report['error'] = str(error)
        page.screenshot(path=str(out / 'failure.png'))
        raise
    finally:
        (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        browser.close()

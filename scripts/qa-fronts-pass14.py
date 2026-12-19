"""Play the eight post-credit routes through native title import and Command.

The fixture starts after Act V. It grants route access, three previous
landings, and the first two Nacre missions including their debriefs. It contains no expedition
journal, witness, result, or reward. Only real clicks and keyboard orders
change the imported game. The script observes audio and mission state.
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
import {EXPEDITIONS_PASS14} from './src/fronts-pass14.js';
const save = createDefaultSave();
save.needsPlayerCreationV84 = false;
save.player.name = 'QA Tyndare';
save.scene = 'command';
save.settings.reducedMotion = true;
save.storyCampaignV188.act5 = { schema:188, phase:'complete', decision:{option:'hold',ending:'freight-first'} };
save.galaxy.unlockedWorldIds.push(...Object.values(EXPEDITIONS_PASS14).map(r => r.world), 'world-17-gateway-station');
save.strategy.insertionSeenWorldIdsV188 = ['world-01-acheron-lv-426','world-03-fiorina-161','world-04-sevastopol'];
save.sideCampaignsV188.queens = { phase:'accepted',callDay:1,acceptedDay:1,arrivedDay:1,
  done:['queens-1-1-quai','queens-1-2-bassins'], scenesSeen:['queens-1-1-quai','queens-1-2-bassins'] };
console.log(JSON.stringify(save));"""
data = subprocess.check_output(['node', '--input-type=module', '-e', fixture], cwd=repo)
(out / 'tyndare-profile.json').write_bytes(data)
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


# Lane words use t (top), m (middle), l (bottom). Other words select buttons.
# Hand the production code no target coordinates or scene transitions.
plan = [
    ('reef', 'queens-1-4-recifs', 'queens', ['tmttt', 'mtmll', 'lmttt', 'nest']),
    ('clemence', 'fever-2-1', 'fever', ['mlll']),
    ('clemence', 'fever-2-2', 'fever', ['ttmlm']),
    ('clemence', 'fever-2-3', 'fever', ['lmmt', 'names']),
    ('clemence', 'fever-2-4', 'fever', ['mmlmt']),
    ('directive', 'synth-2-1', 'synthetics', ['save']),
    ('directive', 'synth-2-2', 'synthetics', ['mttt']),
    ('directive', 'synth-2-3', 'synthetics', ['lmttt']),
    ('directive', 'synth-2-4', 'synthetics', ['ttml']),
    ('directive', 'synth-2-5', 'synthetics', ['lmmtt']),
    ('directive', 'synth-3-1', 'choir', ['loyal']),
    ('directive', 'synth-3-3', 'choir', ['rescue']),
    ('directive', 'synth-3-4', 'choir', ['attuned', 'attuned', 'attuned', 'ttmlmm', 'coexistence']),
    ('builders', 'builders-1-1', 'builders', ['lmmt']),
    ('builders', 'builders-1-2', 'builders', ['llmm']),
    ('builders', 'builders-1-3', 'builders', ['ttmml']),
    ('builders', 'builders-1-4', 'builders', ['ttmll']),
    ('builders', 'builders-1-5', 'builders', ['escort']),
    ('builders', 'builders-3-1', 'builders', ['lmmt']),
    ('builders', 'builders-3-2', 'builders', ['mttmm']),
    ('builders', 'builders-3-3', 'builders', ['mtmlm']),
    ('builders', 'builders-3-4', 'sleeper', ['ttmll']),
    ('builders', 'builders-3-5', 'sleeper', ['lmttt', 'erase']),
    ('transport', 'bench-2-1', 'company', ['mmlm']),
    ('transport', 'bench-2-2', 'company', ['lmttt']),
    ('transport', 'bench-2-3', 'company', ['tttmm', 'read']),
    ('transport', 'bench-2-4', 'company', ['asphodel', 'ttmlm']),
    ('acheron', 'legacy-acheron-1', 'legacy', ['llmmt']),
    ('acheron', 'legacy-acheron-2', 'legacy', ['tmmt']),
    ('acheron', 'legacy-acheron-3', 'legacy', ['tmlmt', 'icc']),
    ('fury', 'legacy-fury-1', 'legacy', ['ttmll']),
    ('fury', 'legacy-fury-2', 'legacy', ['mttmm', 'sealed']),
    ('sevastopol', 'legacy-sevastopol-1', 'legacy', ['llmmm']),
    ('sevastopol', 'legacy-sevastopol-2', 'legacy', ['ttmm', 'embark']),
]
directions = {'t': 'ArrowUp', 'm': 'ArrowRight', 'l': 'ArrowDown'}


def orders(words):
    for word in words:
        if set(word) <= directions.keys():
            for letter in word:
                page.keyboard.press(directions[letter])
                report['actions'].append(directions[letter])
                assert modal.locator('[role=alert]').inner_text() == ''
        else:
            click(word)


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
        page.locator('#save-import').set_input_files(str(out / 'tyndare-profile.json'))
        page.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA Tyndare"')
        command()
        active, score = None, None
        for route, mission, music, words in plan:
            if route != active:
                if active:
                    verify(active + ' completed', modal.locator('[data-front-action=again]').is_visible())
                    close()
                if route == 'transport':
                    page.set_viewport_size({'width': 390, 'height': 844})
                front(route)
                active, score = route, None
            verify(mission, modal.get_attribute('data-mission') == mission)
            if score != music:
                check_mood(music)
                score = music
            if mission in {'queens-1-4-recifs', 'fever-2-3', 'synth-2-3', 'synth-3-4',
                           'builders-1-4', 'builders-3-5', 'bench-2-2', 'legacy-acheron-2',
                           'legacy-fury-1', 'legacy-sevastopol-1'}:
                capture(mission)
            if mission == 'fever-2-3':
                orders(['t'])
                verify('A missed beacon stops the corridor', modal.locator('[data-front-action=retry]').is_visible())
                click('retry')
            if mission == 'builders-3-3':
                close()
                front(route)
                verify('Resume at the seed chamber', modal.get_attribute('data-mission') == mission)
                check_mood(music)
            orders(words)
            if mission == 'synth-3-4':
                verify('Three voices accord', 'directive est retirée' in modal.inner_text())
        verify(active + ' completed', modal.locator('[data-front-action=again]').is_visible())
        close()
        front('gateway')
        click('szabo', 'freight', 'main')
        check_mood('hearing')
        verify('Szabo now testifies in Gateway', 'Hana Szabo témoigne' in modal.inner_text())
        capture('gateway-szabo')
        close()
        verify('Eight persistent reports and no false deployment', page.evaluate("""() => {
          const s = __ATF_V51__.saveSystem.data;
          return Object.keys(s.frontsPass14.reports).length === 8 && !s.galaxy.completedCampaignIds.length;
        }"""))
        verify('Clean console and HTTP', not report['errors'] and not report['httpErrors'])
        report['status'] = 'passed'
    except Exception as error:
        report['error'] = str(error)
        page.screenshot(path=str(out / 'failure.png'))
        raise
    finally:
        (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        browser.close()

"""Guide the three boats of Sous-Récif in the live command view.

Import an older profile in orbit at Nacre-7, with Act V and The Drowned
Quay completed. All rescue actions then use keys, buttons or touches.
No state or clock injection after the import. Check the live music and
the persisted profile across a page reload and mobile viewport change.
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
save.player.name='QA Phare';
save.scene='command';
save.settings.reducedMotion=false;
save.galaxy.unlockedWorldIds.push('world-31-nacre-7');
save.galaxy.shipWorldIdV116='world-31-nacre-7';
save.galaxy.completedCampaignIds.push('queens-1-1-quai');
save.storyCampaignV188.act5={schema:188,phase:'complete',decision:{option:'hold',ending:'freight-first'}};
Object.assign(save.sideCampaignsV188.queens,{phase:'accepted',callDay:1,acceptedDay:1,arrivedDay:1,
  done:['queens-1-1-quai'],scenesSeen:['queens-1-1-quai']});
delete save.nacreWatchPass18;
console.log(JSON.stringify(save));"""
data = subprocess.check_output(['node', '--input-type=module', '-e', fixture], cwd=repo)
(out / 'watch-profile.json').write_bytes(data)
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
    page.wait_for_timeout(500)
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


def open_watch(stage):
    launch = page.locator('[data-watch-open]')
    verify('Watch is unlocked', launch.is_enabled())
    launch.click()
    modal.wait_for(state='visible')
    check_mood('deep')
    modal.locator('canvas[data-art=ready]').wait_for(state='visible')
    check_stage(stage)


def check_stage(stage):
    verify('Stage ' + stage, modal.get_attribute('data-watch-stage') == stage)
    verify('Fits viewport', modal.evaluate("""d => {
      const r = d.getBoundingClientRect();
      return d.scrollWidth <= d.clientWidth + 1 && d.scrollHeight <= d.clientHeight + 1 &&
        r.right <= innerWidth && r.bottom <= innerHeight && r.left >= 0 && r.top >= 0;
    }"""))


def watch():
    return page.evaluate('()=>__ATF_V51__.saveSystem.data.nacreWatchPass18')


def steer(sequence, touch=False):
    keys = {'U': 'ArrowUp', 'D': 'ArrowDown', 'F': 'ArrowRight', 'W': 't'}
    for op in sequence:
        old = watch()['revision']
        phase = modal.get_attribute('data-watch-stage')
        if touch:
            modal.locator('[data-watch-move="' + op + '"]').tap()
        else:
            key = keys.get(op, op.lower())
            if phase == 'signal' and op in 'UD':
                key = 'ArrowLeft' if op == 'U' else 'ArrowRight'
            page.keyboard.press(key)
        report['actions'].append([phase, 'touch' if touch else 'key', op])
        assert watch()['revision'] == old + 1, (phase, op, watch())
    verify('Rescue · ' + sequence, not report['errors'])


def stats():
    return page.evaluate("""()=>{const s=__ATF_V51__.saveSystem.data,g=s.galaxy;
      return [g.worldState['world-31-nacre-7'].stability,g.resources.fuel,g.resources.research,
        g.completedCampaignIds,s.sideCampaignsV188.queens.done,s.sideCampaignsV188.queens.contracts];}""")


def enter():
    page.locator('#intro-v188').wait_for(state='detached')
    page.wait_for_function('()=>!__ATF_AUDIO_V77__.manifestPending')
    status = page.evaluate('()=>__ATF_AUDIO_V77__.manifestStatus')
    if status == 'unavailable':
        page.wait_for_function('()=>__ATF_AUDIO_V77__.manifestRetryAt <= Date.now()', polling=150)
    page.locator('#title-start').click()
    page.locator('#title-options').click()
    check_mood('menu')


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
        enter()
        page.locator('#save-import').set_input_files(str(out / 'watch-profile.json'))
        page.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA Phare"')
        command()
        before = stats()
        verify('No progress imported', watch() == {'schema':18,'revision':0,'trace':'','report':None})
        open_watch('lens')
        capture('phare')
        page.keyboard.press('e')
        verify('Lamp interlock', watch()['revision'] == 0)
        steer('AABE')
        check_stage('signal')
        steer('UE')
        capture('faisceau')
        steer('DDDEDDDE')
        check_stage('channel')
        steer('UW')
        capture('courant')
        frozen = watch()
        close()
        page.reload(wait_until='domcontentloaded')
        enter()
        command()
        open_watch('channel')
        verify('Exact channel and tide after reload', frozen == watch())
        steer('RFDDFUUU')
        check_stage('pier')
        steer('UUU')
        capture('accostage')
        steer('FDDE')
        verify('First boat moored', modal.get_attribute('data-landed')=='1')
        close()
        page.set_viewport_size({'width':390,'height':844})
        open_watch('channel')
        steer('UUUFFFDD',True)
        check_stage('pier')
        steer('UUUF',True)
        frozen = watch()
        capture('ponton-mobile')
        close()
        open_watch('pier')
        verify('Exact touch resume', frozen == watch())
        steer('FDDE',True)
        verify('Second boat moored', modal.get_attribute('data-landed')=='2')
        steer('FUDD',True)
        capture('passe-mobile')
        steer('FUFD',True)
        check_stage('pier')
        steer('UUUU',True)
        page.keyboard.press('ArrowUp')
        verify('No fifth gear', watch()['trace'].endswith('UUUU'))
        steer('DDFDE',True)
        check_stage('file')
        verify('No early rewards', stats() == before)
        capture('bilan-mobile')
        page.set_viewport_size({'width':1440,'height':960})
        modal.locator('[data-watch-move=harbour]').click()
        check_stage('end')
        capture('retour')
        verify('All three tide recorders and harbour reward',
               stats() == [before[0]+6,before[1],before[2]+3,*before[3:]])
        verify('Only watch ledger changed', watch()['report']['choice']=='harbour' and not watch()['trace'])
        close()
        open_watch('lens')
        verify('Replay leaves first rewards intact', stats() == [before[0]+6,before[1],before[2]+3,*before[3:]])
        close()
        report['before'], report['after'] = before,stats()
        verify('Clean console and HTTP', not report['errors'] and not report['httpErrors'])
        report['status'] = 'passed'
    except Exception as error:
        report['error'] = str(error)
        page.screenshot(path=str(out / 'failure.png'))
        raise
    finally:
        (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
        browser.close()

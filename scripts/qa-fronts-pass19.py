"""Operate the two aquaculture pens of Sous-Récif in the live command view.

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
save.player.name='QA Bassins';
save.scene='command';
save.settings.reducedMotion=false;
save.galaxy.unlockedWorldIds.push('world-31-nacre-7');
save.galaxy.shipWorldIdV116='world-31-nacre-7';
save.galaxy.completedCampaignIds.push('queens-1-1-quai');
save.storyCampaignV188.act5={schema:188,phase:'complete',decision:{option:'hold',ending:'freight-first'}};
Object.assign(save.sideCampaignsV188.queens,{phase:'accepted',callDay:1,acceptedDay:1,arrivedDay:1,
  done:['queens-1-1-quai'],scenesSeen:['queens-1-1-quai']});
delete save.nacrePoolsPass19;
console.log(JSON.stringify(save));"""
data = subprocess.check_output(['node', '--input-type=module', '-e', fixture], cwd=repo)
(out / 'pools-profile.json').write_bytes(data)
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
    page.wait_for_timeout(750)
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


def listen():
    # Observe actual native buffer voices without wrapping the director,
    # input handlers, AudioContext or requestAnimationFrame.
    page.evaluate("""()=>{const a=__ATF_AUDIO_V77__, keys=new Set();
      window.readCues=()=>[...keys];
      new MutationObserver(()=>{
        for (const voice of a.effectVoices)
          for(const [id,buffer] of a.effectBuffers) if(voice.buffer===buffer) keys.add(id);
      }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-progress','data-revision','data-pool-sound']});
    }""")


def heard():
    report['nativeCues']=sorted(set(report.get('nativeCues',[])) | set(page.evaluate('()=>window.readCues()')))


def open_pools(stage):
    launch = page.locator('[data-pools-open]')
    verify('Pens are unlocked', launch.is_enabled())
    launch.click()
    modal.wait_for(state='visible')
    check_mood('deep')
    modal.locator('canvas[data-art=ready]').wait_for(state='visible')
    check_stage(stage)


def check_stage(stage):
    verify('Stage ' + stage, modal.get_attribute('data-pool-stage') == stage)
    verify('Fits viewport', modal.evaluate("""d => {
      const r = d.getBoundingClientRect();
      return d.scrollWidth <= d.clientWidth + 1 && d.scrollHeight <= d.clientHeight + 1 &&
        r.right <= innerWidth && r.bottom <= innerHeight && r.left >= 0 && r.top >= 0;
    }"""))


def pools():
    return page.evaluate('()=>__ATF_V51__.saveSystem.data.nacrePoolsPass19')



def cue(expected):
    actual = modal.get_attribute('data-pool-sound')
    verify('WAV ' + (expected or 'muted'), actual == expected)


def steer(sequence, touch=False):
    for op in sequence:
        old = pools()['revision']
        phase = modal.get_attribute('data-pool-stage')
        if touch:
            modal.locator('[data-pool-command=' + op + ']').tap()
        else:
            key = modal.locator('[data-pool-command=' + op + ']').inner_text()[0]
            page.keyboard.press(key)
        report['actions'].append([phase,'touch' if touch else 'keyboard',op,modal.get_attribute('data-pool-sound')])
        assert pools()['revision'] == old + 1, (phase, op, pools())
    verify('Move ' + sequence, not report['errors'])


def stats():
    return page.evaluate("""()=>{const s=__ATF_V51__.saveSystem.data,g=s.galaxy;
      return [g.worldState['world-31-nacre-7'].stability,g.resources.fuel,g.resources.research,g.worldState['world-31-nacre-7'].population,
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
        page.locator('#save-import').set_input_files(str(out / 'pools-profile.json'))
        page.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA Bassins"')
        command()
        before = stats()
        verify('Empty legacy profile', pools()=={'schema':19,'revision':0,'trace':'','report':None,'quiet':False,'still':False})
        open_pools('pump')
        page.wait_for_function("""()=>['step-water','lift-arrive','lift-depart','door-locked','container-knock','airlock-depressurize',
          'ui','tracker-pulse','door-open'].every(k=>__ATF_AUDIO_V77__.effectBuffers.has(k))""")
        listen()
        steer('A')
        cue('step-water')
        page.keyboard.press('1')
        cue('door-locked')
        verify('Level guard rejects imbalance',pools()['trace']=='A')
        page.keyboard.press('r')
        cue('ui')
        verify('Undo restores two full tanks',not pools()['trace'])
        steer('AB')
        capture('pompes')
        steer('C')
        cue('airlock-depressurize')
        steer('AB')
        check_stage('net')
        steer('LHT')
        cue('lift-depart')
        capture('treuil')
        page.keyboard.press('h')
        modal.locator('[data-pool-command=quiet]').click()
        modal.locator('[data-pool-command=still]').click()
        verify('Motion suspended during help',modal.get_attribute('data-motion')=='still')
        capture('aide')
        page.keyboard.press('Escape')
        verify('Escape dismisses help only',modal.is_visible() and modal.locator('[data-pools-help]').get_attribute('aria-expanded')=='false')
        steer('L')
        cue('')
        saved = pools()
        close()
        heard()
        page.reload(wait_until='domcontentloaded')
        enter()
        command()
        open_pools('net')
        listen()
        verify('Settings and hoist preserved by reload',pools()==saved and saved['quiet'] and saved['still'])
        page.keyboard.press('h')
        modal.locator('[data-pool-command=quiet]').click()
        modal.locator('[data-pool-command=still]').click()
        modal.locator('[data-pools-back]').click()
        steer('T')
        cue('lift-arrive')
        steer('E')
        cue('container-knock')
        verify('First rescue',modal.get_attribute('data-rescued')=='1')
        close()
        page.set_viewport_size({'width':390,'height':844})
        open_pools('net')
        steer('TLLHT',True)
        capture('filet-mobile')
        steer('E',True)
        verify('Second rescue',modal.get_attribute('data-rescued')=='2')
        check_stage('pump')
        steer('ABC',True)
        capture('pompes-mobile')
        steer('AB',True)
        check_stage('lab')
        saved=pools()
        modal.locator('[data-pool-command=A]').tap()
        verify('Reject out-of-order note',pools()==saved)
        steer('C',True)
        cue('tracker-pulse')
        close()
        open_pools('lab')
        verify('First page reloaded',pools()['trace']==saved['trace']+'C')
        steer('A',True)
        capture('carnets-mobile')
        page.set_viewport_size({'width':1440,'height':960})
        capture('carnets')
        steer('B')
        check_stage('file')
        verify('No early rewards',stats()==before)
        modal.locator('[data-pool-command=logs]').click()
        cue('door-open')
        check_stage('end')
        capture('retour')
        after=stats()
        verify('Two survivors and one capped research reward',after==[before[0],before[1],before[2]+8,before[3]+2,*before[4:]])
        close()
        open_pools('pump')
        verify('First report remains available',pools()['report']['choice']=='logs' and not pools()['trace'])
        page.keyboard.press('h')
        verify('All three diary pages accessible after replay',all(x in modal.locator('#pools-guide').inner_text() for x in ['Jour 1 ·','Jour 17 ·','Jour 42 ·']))
        page.keyboard.press('Escape')
        close()
        report['before'],report['after']=before,after
        page.locator('[data-watch-open]').click()
        modal.locator('canvas[data-art=ready]').wait_for()
        check_mood('deep')
        page.wait_for_function("()=>['tracker-near','tracker-far','step-grating'].every(k=>__ATF_AUDIO_V77__.effectBuffers.has(k))")
        for op in 'AABEUEDDDEDDDEUFDDFUUUU':
            modal.locator('[data-watch-move='+op+']').click()
        verify('Lighthouse and pass linked to native cues',modal.get_attribute('data-watch-stage')=='pier')
        heard()
        required={'step-water','lift-arrive','lift-depart','door-locked','container-knock','airlock-depressurize',
                  'ui','tracker-pulse','door-open','tracker-near','tracker-far','step-grating'}
        print('Native voice buffers', report['nativeCues'], flush=True)
        verify('Twelve WAVs used by native Web Audio sources',required.issubset(set(report['nativeCues'])))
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

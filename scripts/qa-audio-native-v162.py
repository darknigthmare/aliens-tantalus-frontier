"""Native audio QA: real controls, original banks and read-only runtime observations.

Root alone runs Chromium. The controlled missing-manifest and missing-arrangement
scenarios use HTTP404 routes; no game/audio method, actor, clock, storage or visibility field
is replaced. Native browser tab/window controls request an actual hidden state.
"""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base', default=os.environ.get('ATF_BASE_URL', 'http://127.0.0.1:4173'))
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
repo = Path(__file__).resolve().parents[1]
output = args.output.resolve()
if output == repo or repo in output.parents:
    raise SystemExit('Keep evidence outside the repository.')
output.mkdir(parents=True, exist_ok=True)
report = {'status': 'running', 'checks': [], 'captures': [], 'pageErrors': [], 'requestFailures': [], 'httpErrors': [],
          'controlledHttpResponses': [], 'audioResponses': [],
          'method': 'Native title/navigation, Save file input, keyboard sliders, held fire, real reload, native tab/window switching. Read-only audio observations. Separate browser transfers for the 25 extra scores outside this mission. HTTP404 for one absent manifest and five missing long arrangements in separate contexts.',
          'limitations': ['Automated Chromium, not human listening or physical speaker/headphone validation.',
                         'Every published effect buffer and the advancing original music tracks prove decode/playback, not canonical franchise sound or recorded audible output.',
                         'The primary profile plays M-01 through M-06. qa-music-pass12.py separately tests native playback of M-06 through M-31.',
                         'Background playback may continue or pause under browser policy; only an actually observed hidden state is counted as hidden-tab coverage.']}


def step(label):
    report['phase'] = label
    print('STEP ' + label, flush=True)


def check(label, condition):
    assert condition, label
    report['checks'].append(label)
    print('PASS ' + label, flush=True)


def published_banks(manifest):
    return {kind: {slot_id: slot['sources'] for slot_id, slot in manifest['tracks'][kind].items()
                   if slot['sources']} for kind in ['sfx', 'music']}


manifest_path = repo / 'assets/audio/manifest.json'
published_manifest = json.loads(manifest_path.read_text())
expected_banks = published_banks(published_manifest)
expected_effect_ids = sorted(expected_banks['sfx'])
expected_sources = [source for slots in expected_banks.values() for sources in slots.values() for source in sources]
expected_paths = [source['path'] for source in expected_sources]
assert expected_effect_ids and len(expected_paths) == len(set(expected_paths)), 'Published audio sources must be nonempty and unique.'
report['publishedBanks'] = {'manifestSha256': hashlib.sha256(manifest_path.read_bytes()).hexdigest(),
                          'effectIds': expected_effect_ids, 'musicIds': sorted(expected_banks['music']),
                          'sourcePaths': expected_paths}


def capture(page, name):
    page.screenshot(path=str(output / name), full_page=True)
    report['captures'].append(name)


OBSERVE = '''()=>{const a=globalThis.__ATF_AUDIO_V77__;return a?{
 enabled:a.enabled,disposed:a.disposed,context:a.context?.state||null,unlock:a.unlockStatus,
 manifestStatus:a.manifestStatus,manifest:structuredClone(a.manifest),scene:a.scene,generation:a.sceneGeneration,
 pending:a.musicPendingGeneration,status:a.musicStatus,volumes:{...a.volumes},
 effects:[...a.effectBuffers].map(([id,b])=>({id,duration:b.duration,channels:b.numberOfChannels,length:b.length})),
 voices:a.effectVoices.size,timers:a.timers.size,hidden:document.hidden,visibility:document.visibilityState,
 music:[...a.musicVoices].map(v=>({scene:v.scene,stopping:v.stopping,paused:v.audio.paused,loop:v.audio.loop,
 time:v.audio.currentTime,duration:v.audio.duration,volume:v.audio.volume,readyState:v.audio.readyState})),
 codecs:['audio/wav','audio/ogg','audio/webm'].map(mime=>({mime,support:a.probe?.canPlayType?.(mime)||''})),
 running:!!globalThis.__ATF_GAME__?.running,mission:globalThis.__ATF_GAME__?.mission?.state,
 shots:globalThis.__ATF_GAME__?.player?.shots||0}:null}'''


def observed(page):
    return page.evaluate(OBSERVE)


def watch(page, scenario):
    page.on('pageerror', lambda e: report['pageErrors'].append({'scenario': scenario, 'error': str(e)}))
    page.on('requestfailed', lambda r: report['requestFailures'].append({'scenario': scenario, 'url': r.url, 'failure': r.failure}))

    def response_seen(response):
        path = urlparse(response.url).path
        if response.status >= 400:
            row = {'scenario': scenario, 'url': response.url, 'status': response.status}
            missing_manifest = scenario == 'missing-manifest-404' and path == '/assets/audio/manifest.json'
            missing_long = scenario == 'missing-arrangements' and path in {
                '/assets/audio/music/' + scene + '.webm' for scene in arrangements}
            if response.status == 404 and (missing_manifest or missing_long):
                report['controlledHttpResponses'].append(row)
            else:
                report['httpErrors'].append(row)
        # Count each published bank in the scenario in which it is actually used.
        # The long mission score is heard on the primary page. The missing alert uses the short mission loop.
        old_bank = scenario == 'missing-arrangements' and path in {
            '/assets/audio/music/menu.ogg', '/assets/audio/music/hub.ogg', '/assets/audio/music/mission.ogg'}
        crisis_bank = scenario == 'crisis' and path == '/assets/audio/music/alert.webm'
        if (scenario == 'native-banks' or old_bank or crisis_bank) and path.startswith('/assets/audio/') and path.endswith(('.wav', '.ogg', '.webm')) and response.ok:
            try:
                raw = response.body()
                report['audioResponses'].append({'scenario': scenario, 'path': path, 'url': response.url, 'status': response.status,
                    'mime': response.headers.get('content-type', '').split(';')[0].lower(),
                    'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()})
            except Exception as error:
                report.setdefault('audioResponseReadErrors', []).append({'path': path, 'error': str(error)})
    page.on('response', response_seen)


def open_view(page, view):
    if page.locator(f'[data-panel="{view}"].active').is_visible():
        return
    if page.locator('#exit-hub').is_visible():
        page.locator('#exit-hub').click()
    if page.locator(f'[data-panel="{view}"].active').is_visible():
        return
    menu = page.locator('#menu-toggle')
    if menu.is_visible() and 'open' not in (page.locator('.rail').get_attribute('class') or '').split():
        menu.click()
    page.locator(f'#nav [data-view="{view}"]').click()


def remaining_ui_budget(deadline):
    milliseconds = int((deadline - time.monotonic()) * 1000)
    if milliseconds <= 0:
        raise TimeoutError('The native UI did not become ready within its existing time budget.')
    return milliseconds


def open_title_settings(page):
    # During the intro fade, pointer events already reach the title while its
    # capture listener still owns the keyboard. Wait for the actual handoff.
    deadline = time.monotonic() + 45
    page.locator('#intro-v188').wait_for(state='detached', timeout=remaining_ui_budget(deadline))
    page.locator('#title-start').click(timeout=remaining_ui_budget(deadline))
    page.locator('#title-options').click(timeout=remaining_ui_budget(deadline))
    page.locator('.view[data-panel="settings"].active').wait_for(state='visible', timeout=remaining_ui_budget(deadline))


def playing(page, scene, *, short=False):
    page.wait_for_function('''scene=>{const a=__ATF_AUDIO_V77__;return a.scene===scene&&a.musicStatus==='playing'
      &&[...a.musicVoices].some(v=>v.scene===scene&&!v.stopping&&!v.audio.paused
        &&Number.isFinite(v.audio.duration)&&v.audio.currentTime>.12&&v.audio.volume>0)}''', arg=scene, timeout=45000)
    state = observed(page)
    live = [v for v in state['music'] if v['scene'] == scene and not v['stopping']]
    duration = 24 if short else 180 if scene == 'mission' else arrangements[scene]
    check('Actual ' + scene + ' music decodes and advances after native gestures (' + str(duration) + ' s)',
          len(live) == 1 and abs(live[0]['duration'] - duration) < .05 and live[0]['volume'] > 0
          and live[0]['loop'] == (short or scene != 'menu'))
    return state


def slider(page, selector, position):
    deadline = time.monotonic() + 30
    target = page.locator(selector)
    key = 'Home' if position == 0 else 'End'
    journey = {'selector': selector, 'key': key, 'requestedValue': position}
    report.setdefault('sliderInputs', []).append(journey)
    target.wait_for(state='visible', timeout=remaining_ui_budget(deadline))
    assert target.is_enabled(timeout=remaining_ui_budget(deadline)), selector + ': the native range is enabled'
    target.focus(timeout=remaining_ui_budget(deadline))
    read_control = '''element=>({value:element.value,focused:document.activeElement===element,
      inert:!!element.closest('[inert]'),introPresent:!!document.querySelector('#intro-v188')})'''
    journey['before'] = target.evaluate(read_control, timeout=remaining_ui_budget(deadline))
    assert journey['before']['focused'] and not journey['before']['inert'] and not journey['before']['introPresent'], \
        selector + ': the native range owns keyboard input after the intro'
    target.press(key, timeout=remaining_ui_budget(deadline))
    journey['after'] = target.evaluate(read_control, timeout=remaining_ui_budget(deadline))
    assert journey['after']['focused'] and float(journey['after']['value']) == position, \
        selector + ': the native range receives ' + key + ' and reaches the requested value'


def verify_bank_transfer(source, actual):
    expected = {key: source[key] for key in ['mime', 'bytes', 'sha256']}
    observed_transfer = {key: actual.get(key) for key in expected} if actual else None
    accepted_alias = bool(actual and source['mime'] == 'audio/wav' and actual['mime'] == 'audio/x-wav')
    webm_alias = bool(actual and source['mime'] == 'audio/webm' and actual['mime'] == 'video/webm')
    return {'path': source['path'], 'expected': expected, 'actual': observed_transfer,
            'acceptedMimeAlias': 'audio/x-wav -> audio/wav' if accepted_alias else 'video/webm -> audio/webm' if webm_alias else None,
            'mimeAccepted': bool(actual and (actual['mime'] == source['mime'] or accepted_alias or webm_alias)),
            'bytesAndSha256Exact': bool(actual and all(actual[key] == source[key] for key in ['bytes', 'sha256']))}


def native_hidden_probe(page, context):
    """Request native browser visibility; never assign document.hidden."""
    initial = observed(page)
    other = context.new_page()
    other.goto('about:blank')
    other.bring_to_front()
    method = 'native-second-tab'
    window_session = None
    window_id = None
    try:
        page.wait_for_function('()=>document.hidden', polling=100, timeout=3000)
    except Exception:
        # Native browser window minimization is a second actual browser action,
        # not a DOM override. Some headless providers do not expose windows.
        try:
            window_session = context.new_cdp_session(page)
            target_id = window_session.send('Target.getTargetInfo')['targetInfo']['targetId']
            window_id = window_session.send('Browser.getWindowForTarget', {'targetId': target_id})['windowId']
            window_session.send('Browser.setWindowBounds', {'windowId': window_id, 'bounds': {'windowState': 'minimized'}})
            page.wait_for_function('()=>document.hidden', polling=100, timeout=3000)
            method = 'native-window-minimization'
        except Exception as error:
            report.setdefault('visibilityLimitations', []).append(str(error))
    hidden = observed(page)
    # Read clocks before/after a short native background interval; no timer,
    # visibility, media or engine property is injected by this observation.
    page.wait_for_timeout(300)
    later = observed(page)
    if window_session is not None and window_id is not None:
        try:
            window_session.send('Browser.setWindowBounds', {'windowId': window_id, 'bounds': {'windowState': 'normal'}})
        except Exception as error:
            report.setdefault('visibilityLimitations', []).append(str(error))
    other.close()
    page.bring_to_front()
    page.wait_for_function('()=>!document.hidden', polling=100)
    restored = observed(page)
    actual = hidden['hidden'] is True and later['hidden'] is True
    report['visibilityJourney'] = {'method': method, 'actualHiddenStateObserved': actual,
                                   'before': initial, 'hidden': hidden, 'later': later, 'restored': restored}
    check('Native browser tab/window switching never adds duplicate or obsolete music owners',
          all(s['scene'] == 'mission' and len(s['music']) <= 2
              and all(v['scene'] == 'mission' or v['stopping'] for v in s['music']) for s in [initial, hidden, later, restored]))
    if actual:
        check('A real hidden browser state preserves the current bounded audio owner without delayed effects',
              hidden['generation'] == later['generation'] and later['timers'] == 0)
    else:
        report['limitations'].append('This browser did not expose an actual hidden state after native tab/window actions; hidden-tab audio behavior is not certified by this run.')


arrangements = {'menu': 150, 'hub': 180, 'alert': 150, 'travel': 180, 'briefing': 120}
script = """import{createDefaultSave}from'./src/save.js';const s=createDefaultSave();s.needsPlayerCreationV84=false;
s.player.name='QA audio V162';s.scene='command';s.strategy.plannedCampaignId='pair-004-frontier';
s.settings.reducedMotion=true;s.settings.music=.6;s.settings.effects=.7;console.log(JSON.stringify(s));"""
raw_profile = subprocess.run(['node', '--input-type=module', '-e', script], cwd=repo,
                             capture_output=True, text=True, check=True).stdout.encode()
(output / 'disclosed-audio-profile-v162.json').write_bytes(raw_profile)
report['fixtureSha256'] = hashlib.sha256(raw_profile).hexdigest()
crisis_script = script.replace('console.log(JSON.stringify(s))', """import {createHubCrisis} from './src/world-crisis-core.js';
s.player.name='QA crise';createHubCrisis(s,{kind:'synthetic',force:true});console.log(JSON.stringify(s))""")
raw_crisis = subprocess.run(['node', '--input-type=module', '-e', crisis_script], cwd=repo,
                            capture_output=True, text=True, check=True).stdout.encode()
(output / 'disclosed-crisis-profile-pass11.json').write_bytes(raw_crisis)
report['crisisFixtureSha256'] = hashlib.sha256(raw_crisis).hexdigest()


def import_crisis(target):
    open_view(target, 'settings')
    target.locator('#save-import').set_input_files({'name': 'crisis-profile.json', 'mimeType': 'application/json', 'buffer': raw_crisis})
    target.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA crise"')
    open_view(target, 'hub')
    target.wait_for_function('()=>__ATF_HUB__.running&&!!__ATF_V51__.saveSystem.data.hub.activeCrisis?.id')



source_paths = sorted([*repo.glob('src/**/*.js'), *repo.glob('*.css'), repo / 'sw.js', repo / 'index.html',
                       manifest_path, Path(__file__).resolve()])
source_start = {str(p.relative_to(repo)): hashlib.sha256(p.read_bytes()).hexdigest() for p in source_paths}
(output / 'profile-source-start.json').write_text(json.dumps(source_start, indent=2))

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=os.environ.get('ATF_QA_HEADLESS', '1') != '0',
        executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
    report['tooling'] = {'chromium': browser.version}
    context = browser.new_context(viewport={'width': 1600, 'height': 1000}, service_workers='block')
    page = context.new_page(); page.set_default_timeout(30000); watch(page, 'native-banks')
    pending_menu = []
    hold_menu = [True]
    def delayed_menu(route):
        if hold_menu[0]:
            pending_menu.append(route)
        else:
            route.continue_()
    page.route('**/assets/audio/music/menu.webm*', delayed_menu)
    try:
        step('native gesture unlock, real bank loading and mute during a disclosed pending music transfer')
        page.goto(args.base, wait_until='domcontentloaded')
        open_title_settings(page)
        # The menu transfer is deliberately held only until the native mute.
        # Waiting for every effect here would spend its real network timeout.
        page.wait_for_function('()=>__ATF_AUDIO_V77__?.context?.state==="running"&&__ATF_AUDIO_V77__.manifestStatus==="ready"')
        deadline = time.monotonic() + 20
        while not pending_menu and time.monotonic() < deadline:
            page.wait_for_timeout(50)
        check('The native unlock requests the real menu bank before the controlled transfer is released', bool(pending_menu))
        slider(page, '#setting-music', 0)
        hold_menu[0] = False
        for route in pending_menu:
            route.continue_()
        page.wait_for_function('()=>__ATF_AUDIO_V77__.volumes.music===0&&!__ATF_AUDIO_V77__.musicVoices.size&&__ATF_AUDIO_V77__.musicPendingGeneration===-1')
        check('Muting during the real pending music transfer leaves no late media voice', observed(page)['music'] == [])
        slider(page, '#setting-music', 1)
        page.wait_for_function('''expected=>{const a=__ATF_AUDIO_V77__,ids=[...a.effectBuffers.keys()].sort();
          return a.context?.state==='running'&&ids.length===expected.length&&ids.every((id,index)=>id===expected[index]);}''',
                               arg=expected_effect_ids)
        menu = playing(page, 'menu')
        check('The runtime accepts exactly the published effect and music sources',
              published_banks(menu['manifest']) == expected_banks)
        check('Every published effect decodes into a bounded reusable native buffer',
              sorted(e['id'] for e in menu['effects']) == expected_effect_ids
              and all(e['length'] > 0 and e['channels'] == 1 and math.isfinite(e['duration']) and e['duration'] > 0 for e in menu['effects']))
        capture(page, '01-original-menu-banks.png')

        step('native profile import and rapid scene changes')
        page.locator('#save-import').set_input_files({'name': 'audio-profile.json', 'mimeType': 'application/json', 'buffer': raw_profile})
        page.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA audio V162"')
        open_view(page, 'hub')
        page.wait_for_function('()=>__ATF_HUB__?.running')
        playing(page, 'hub')
        capture(page, '02-original-hub-music.png')
        for _ in range(2):
            page.locator('#exit-hub').click()
            open_view(page, 'hub')
            page.wait_for_function('()=>__ATF_HUB__.running')
        page.locator('#exit-hub').click()
        playing(page, 'briefing')
        page.wait_for_function('()=>__ATF_AUDIO_V77__.musicVoices.size===1')
        check('Rapid real navigation retires old loops and leaves one current media element',
              len(observed(page)['music']) == 1 and observed(page)['music'][0]['scene'] == 'briefing')
        open_view(page, 'galaxy')
        playing(page, 'travel')
        capture(page, '05-galaxy-travel.png')
        open_view(page, 'command')
        playing(page, 'briefing')
        capture(page, '06-command-briefing.png')
        selected = page.locator('#command-mission-v110')
        if selected.input_value() != 'pair-004-frontier':
            selected.select_option('pair-004-frontier')
        page.locator('#operation-launch').click()
        # The unchanged default profile hears Velez before an operation exists.
        reminder = page.locator('dialog.content-scene-v188').filter(has=page.get_by_role('heading', name='Sergent Velez · avant le départ', exact=True))
        reminder.locator('[data-content-choice-v188="depart"]').click()
        for _ in range(12):
            if page.evaluate('()=>!!__ATF_GAME__?.running&&__ATF_GAME__.mission?.state==="active"'):
                break
            advance = page.locator('[data-insertion-action="advance"]')
            if advance.is_visible():
                advance.click()
            else:
                page.wait_for_timeout(100)
        page.wait_for_function('()=>__ATF_GAME__?.running&&__ATF_GAME__.mission?.state==="active"&&!__ATF_GAME__.enemyAtlasLoadingPausedV65', timeout=90000)
        playing(page, 'mission')
        page.wait_for_function('()=>__ATF_AUDIO_V77__.musicVoices.size===1')
        # The mission becomes active before the insertion hands control back.
        # On a slow renderer, wait for the landing or its native skip prompt.
        page.wait_for_function('()=>!__ATF_GAME__.handoverV188?.blocking||__ATF_GAME__.handoverV188.t>.25', timeout=45000)
        if page.evaluate('()=>!!__ATF_GAME__.handoverV188?.blocking'):
            page.keyboard.press('Enter')
        page.wait_for_function('()=>!__ATF_GAME__.handoverV188?.blocking')
        before_fire = observed(page)
        page.locator('#game-canvas').click(position={'x': 420, 'y': 340})
        page.keyboard.down('KeyF')
        try:
            page.wait_for_function('''shots=>__ATF_GAME__.player.shots>shots
              &&__ATF_AUDIO_V77__.effectVoices.size>0''', arg=before_fire['shots'], timeout=10000)
            firing = observed(page)
        finally:
            page.keyboard.up('KeyF')
        check('A real mission firing gesture starts an actual bounded effect voice',
              firing['shots'] > before_fire['shots'] and 0 < firing['voices'] <= 24)
        report['nativeFire'] = {'before': before_fire, 'during': firing}
        capture(page, '03-original-mission-music.png')
        native_hidden_probe(page, context)
        # A real gesture owns any resume required by the browser's policy.
        page.locator('#game-canvas').click(position={'x': 420, 'y': 340})
        playing(page, 'mission')
        step('a real saved ship crisis takes priority over the regular hub loop')
        crisis_ctx = browser.new_context(viewport={'width': 1600, 'height': 1000}, service_workers='block')
        crisis_page = crisis_ctx.new_page()
        watch(crisis_page, 'crisis')
        crisis_page.goto(args.base, wait_until='domcontentloaded')
        open_title_settings(crisis_page)
        import_crisis(crisis_page)
        playing(crisis_page, 'alert')
        capture(crisis_page, '07-ship-alert.png')
        crisis_ctx.close()

        step('controlled HTTP404 on all five scores exercises the three original loops')
        old_ctx = browser.new_context(viewport={'width': 1600, 'height': 1000}, service_workers='block')
        legacy = old_ctx.new_page()
        watch(legacy, 'missing-arrangements')
        for scene in arrangements:
            legacy.route('**/assets/audio/music/' + scene + '.webm*',
                         lambda route: route.fulfill(status=404, content_type='audio/webm', body=''))
        legacy.goto(args.base, wait_until='domcontentloaded')
        open_title_settings(legacy)
        playing(legacy, 'menu', short=True)
        legacy.locator('#save-import').set_input_files({'name': 'audio-profile.json', 'mimeType': 'application/json', 'buffer': raw_profile})
        legacy.wait_for_function('()=>__ATF_V51__.saveSystem.data.player.name==="QA audio V162"')
        open_view(legacy, 'hub')
        legacy.wait_for_function('()=>__ATF_HUB__?.running')
        playing(legacy, 'hub', short=True)
        open_view(legacy, 'command')
        playing(legacy, 'briefing', short=True)
        open_view(legacy, 'galaxy')
        playing(legacy, 'travel', short=True)
        import_crisis(legacy)
        playing(legacy, 'alert', short=True)
        check('All five inaccessible scores fall back to the original 24-second tracks',
              {urlparse(row['url']).path for row in report['controlledHttpResponses']
               if row['scenario'] == 'missing-arrangements'} == {'/assets/audio/music/' + scene + '.webm' for scene in arrangements})
        old_ctx.close()
        page.bring_to_front()

        # These scenes require other campaigns, bosses and mutually exclusive
        # endings. Verify their exact HTTP transfers here without changing the
        # game state. The separate PASS12 recipe exercises each decoder.
        step('separate HTTP checks for scores outside the selected campaigns')
        extra_scores = [source['path'] for scene, sources in expected_banks['music'].items()
                        if scene not in arrangements and scene != 'mission' for source in sources]
        assert len(extra_scores) == 25
        report['additionalTransferPaths'] = extra_scores
        for path in extra_scores:
            page.evaluate('''async path => { const response = await fetch(path);
              if (!response.ok) throw Error(path);
              await response.arrayBuffer(); }''', path)
        # The browser can finish fetch() before Playwright has copied the
        # last response body into Python. Let the callbacks complete before
        # taking the snapshot. Missing or duplicate transfers still fail.
        deadline = time.monotonic() + 10
        pending_paths = set(expected_paths)
        while pending_paths and time.monotonic() < deadline:
            pending_paths.difference_update(row['path'] for row in report['audioResponses'])
            if pending_paths:
                page.wait_for_timeout(25)
        received = {}
        for entry in report['audioResponses']:
            received.setdefault(entry['path'], []).append(entry)
        report['bankTransferVerification'] = []
        for source in expected_sources:
            transfers = received.get(source['path'], [])
            row = verify_bank_transfer(source, transfers[0] if len(transfers) == 1 else None)
            report['bankTransferVerification'].append({**row, 'transferCount': len(transfers)})
        report['unexpectedAudioPaths'] = sorted(set(received) - set(expected_paths))
        report['duplicateAudioPaths'] = sorted(path for path, transfers in received.items() if len(transfers) != 1)
        report['httpMimePolicy'] = {'exactTypes': ['audio/wav', 'audio/ogg', 'audio/webm'],
                                   'explicitAliases': {'audio/x-wav': 'audio/wav', 'video/webm': 'audio/webm'},
                                   'unknownTypesAccepted': False, 'bytesAndSha256MustMatchExactly': True}
        check('Every published audio source transfers once with exact bytes/SHA256 and the declared MIME or explicit WAV or WebM alias',
              set(received) == set(expected_paths) and not report['duplicateAudioPaths']
              and all(row['transferCount'] == 1 and row['mimeAccepted'] and row['bytesAndSha256Exact']
                      for row in report['bankTransferVerification']))
        report['decodedNativeBanks'] = observed(page)

        step('native mute settings and actual reload')
        page.locator('#retreat-mission').click()
        open_view(page, 'settings')
        slider(page, '#setting-music', 0); slider(page, '#setting-effects', 0)
        page.wait_for_function('()=>!__ATF_AUDIO_V77__.musicVoices.size&&!__ATF_AUDIO_V77__.effectVoices.size&&!__ATF_AUDIO_V77__.timers.size')
        page.reload(wait_until='domcontentloaded')
        open_title_settings(page)
        after_reload = observed(page)
        check('Native slider mute survives reload without reviving mission media or delayed effects',
              after_reload['volumes']['music'] == after_reload['volumes']['effects'] == 0
              and after_reload['music'] == [] and after_reload['voices'] == after_reload['timers'] == 0
              and page.locator('#setting-music').input_value() == '0' and page.locator('#setting-effects').input_value() == '0')
        capture(page, '04-muted-after-reload.png')
        slider(page, '#setting-effects', 1); slider(page, '#setting-music', 1)
        playing(page, 'menu')
        check('Unmuting after reload starts only the currently visible menu scene',
              all(v['scene'] == 'menu' or v['stopping'] for v in observed(page)['music']))

        step('controlled missing optional manifest preserves native controls and the unlocked audio context')
        fallback_context = browser.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block')
        fallback = fallback_context.new_page(); fallback.set_default_timeout(30000); watch(fallback, 'missing-manifest-404')
        fallback.route('**/assets/audio/manifest.json', lambda route: route.fulfill(status=404, content_type='application/json', body='{}'))
        fallback.goto(args.base, wait_until='domcontentloaded')
        open_title_settings(fallback)
        fallback.wait_for_function('()=>__ATF_AUDIO_V77__.manifestStatus==="unavailable"&&__ATF_AUDIO_V77__.context?.state==="running"&&__ATF_AUDIO_V77__.musicStatus==="silent-missing"')
        state = observed(fallback)
        check('The controlled HTTP404 manifest leaves an unlocked context, no fake decoded bank and no music voice',
              any(row['scenario'] == 'missing-manifest-404' for row in report['controlledHttpResponses']) and state['effects'] == [] and state['music'] == [] and state['context'] == 'running')
        slider(fallback, '#setting-music', 0); slider(fallback, '#setting-music', 1)
        fallback.wait_for_function('()=>__ATF_AUDIO_V77__.musicStatus==="silent-missing"')
        check('Native controls remain available and music stays silent with the optional manifest unavailable',
              fallback.locator('[data-panel="settings"].active').is_visible()
              and fallback.locator('#setting-effects').is_enabled()
              and observed(fallback)['manifestStatus'] == 'unavailable'
              and observed(fallback)['context'] == 'running' and observed(fallback)['music'] == [])
        capture(fallback, '05-controlled-manifest-absent.png')
        report['controlledFallback'] = observed(fallback)
        fallback_context.close()
        unexpected_requests = [e for e in report['requestFailures'] if e.get('failure') != 'net::ERR_ABORTED']
        check('No unexpected script, HTTP or request failures occur',
              not report['pageErrors'] and not report['httpErrors'] and not unexpected_requests and not report.get('audioResponseReadErrors'))
        report['status'] = 'passed'
    except Exception as error:
        report['status'] = 'failed'; report['error'] = str(error)
        try:
            report['failureState'] = observed(page)
            page.screenshot(path=str(output / 'failure.png'), full_page=True)
        except Exception:
            pass
        raise
    finally:
        for route in pending_menu:
            try:
                route.continue_()
            except Exception:
                pass
        source_end = {str(p.relative_to(repo)): hashlib.sha256(p.read_bytes()).hexdigest() for p in source_paths}
        (output / 'profile-source-end.json').write_text(json.dumps(source_end, indent=2))
        report['sourceUnchanged'] = source_start == source_end
        if not report['sourceUnchanged']:
            report['status'] = 'failed'
            report['error'] = 'Source files changed during the native audio recipe.'
        report['captureSha256'] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in output.glob('*.png')}
        (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        browser.close()
    if report['status'] != 'passed':
        raise SystemExit(1)

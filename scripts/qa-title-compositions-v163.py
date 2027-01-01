"""Native visual matrix for the three delivered title compositions.

Profiles are declared initial JSON inputs. Evaluation only observes the title,
its assets, focus and profile; it never calls a controller or changes runtime.
This matrix does not turn three presets into the missing twenty art presets.
"""
import argparse
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base', default=os.environ.get('ATF_BASE_URL', 'http://127.0.0.1:4173'))
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--stage', choices=['before', 'after'], default='after')
parser.add_argument('--viewports', nargs='+', choices=['desktop', 'mobile'], default=['desktop', 'mobile'])
parser.add_argument('--prepare-only', action='store_true')
args = parser.parse_args()
repo = Path(__file__).resolve().parents[1]
output = args.output.resolve()
if output == repo or repo in output.parents:
    raise SystemExit('Keep evidence outside the repository.')
output.mkdir(parents=True, exist_ok=True)
presets = ['frontier-night', 'storm-terminator', 'ember-quarantine']
modes = ['full', 'reduced', 'static']
# Authored exterior compositions (catalogue V79/V87). Static intentionally
# omits the near-star layers and image scan sweep; its retained procedural VFX
# is frozen by the native static mode. A layer-count minimum cannot express it.
COMMON_LAYERS = {
    'deep-space': 'space', 'stars-far': 'stars', 'frontier-nebula': 'nebula',
    'frontier-world': 'planet', 'terminator-glow': 'atmosphere',
    'storm-bands': 'clouds', 'sensor-sweep': 'vfx',
    'bitmap-space-01-deep-frontier': 'space', 'bitmap-stars-01-distant-field': 'stars',
    'bitmap-nebula-01-cold-ion': 'nebula'}
MOTION_LAYERS = {'stars-near': 'stars', 'bitmap-stars-02-near-sparks': 'stars',
                 'bitmap-vfx-03-scan-sweep': 'vfx'}
PRESET_LAYERS = {
    'frontier-night': {'shipId': 'uss-sulaco',
        'shipAssetIds': ['orbitals-uss-sulaco-reference-v87', 'orbitals-uss-sulaco-rear-quarter-v90'], 'layers': {
        'bitmap-planet-01-acheron': 'planet', 'bitmap-atmosphere-02-acheron-storm': 'atmosphere',
        'bitmap-clouds-01-acheron-storm': 'clouds'}},
    'storm-terminator': {'shipId': 'uscss-nostromo',
        'shipAssetIds': ['orbitals-uscss-nostromo-reference-v87', 'orbitals-uscss-nostromo-front-quarter-v90'], 'layers': {
        'bitmap-planet-02-ceto-basin': 'planet', 'bitmap-atmosphere-01-ceto-cyan': 'atmosphere'}},
    'ember-quarantine': {'shipId': 'narcissus',
        'shipAssetIds': ['orbitals-narcissus-reference-v87', 'orbitals-narcissus-front-quarter-v90', 'orbitals-narcissus-side-quarter-v90'], 'layers': {
        'bitmap-planet-03-mire-9': 'planet', 'bitmap-atmosphere-03-mire-9': 'atmosphere'}}}


def expected_composition(preset, mode, ship_asset_id):
    expected = {**COMMON_LAYERS, **PRESET_LAYERS[preset]['layers'],
                'bitmap-' + ship_asset_id: 'orbitals'}
    if mode != 'static':
        expected.update(MOTION_LAYERS)
    return expected


def composition_matches(before, preset, mode):
    scene = before['title']['scene']
    expected = expected_composition(preset, mode, scene['shipAssetId'])
    layers = before['layers']
    return (scene['presetId'] == preset and scene['mode'] == mode
            and scene['shipId'] == PRESET_LAYERS[preset]['shipId']
            and scene['shipAssetId'] in PRESET_LAYERS[preset]['shipAssetIds']
            and before['sceneData']['mode'] == mode
            and scene['layerCount'] == len(layers) == len(expected)
            and {layer['id']: layer['role'] for layer in layers} == expected
            and set(scene['roles']) == set(expected.values())
            and len(before['images']) == sum(layer_id.startswith('bitmap-') for layer_id in expected)
            # V188 appends its planet-effects canvas beside the catalogue
            # layers. It is a separate renderer, with one exact DOM contract;
            # every other child still participates in the strict layer count.
            and before.get('planetEffects') == [{'tag': 'CANVAS',
                'classes': ['title-vfx-v188', 'title-vfx-v188--planet'],
                'ariaHidden': 'true', 'id': '', 'dataset': {}, 'childCount': 0}]
            and all(layer['renderer'] == ('image' if layer['id'].startswith('bitmap-') else 'procedural')
                    and (not layer['id'].startswith('bitmap-') or layer['assetId'] == layer['id'][7:])
                    for layer in layers))


report = {'status': 'running', 'stage': args.stage, 'phase': 'prepare', 'checks': [], 'captures': [], 'rows': [],
          'pageErrors': [], 'requestFailures': [], 'httpErrors': [],
          'method': 'Declared initial profile via native Save file input; actual title preview, keyboard menu, Options/return controls and native link to both game choices; read-only title/profile/launcher observations.',
          'limitations': ['Automated Chromium, not human QA or canonical1:1 certification.',
                         'Only the three existing dedicated compositions are represented. The seventeen additional planet art sets and35 historical art slots are not supplied by this matrix.',
                         'No fallback asset failure is induced; production asset readiness is measured.']}


def check(label, condition):
    assert condition, label
    report['checks'].append(label)
    print('PASS ' + label, flush=True)


def profile_changes(before, after, path=''):
    """Retain every changed JSON value; expected commit fields stay visible."""
    missing = object()

    def visit(left, right, pointer):
        if type(left) is type(right) and not isinstance(left, (dict, list)) and left == right:
            return []
        if isinstance(left, dict) and isinstance(right, dict):
            result = []
            for key in sorted(set(left) | set(right)):
                token = str(key).replace('~', '~0').replace('/', '~1')
                result.extend(visit(left.get(key, missing), right.get(key, missing), pointer + '/' + token))
            return result
        if isinstance(left, list) and isinstance(right, list):
            result = []
            for index in range(max(len(left), len(right))):
                result.extend(visit(left[index] if index < len(left) else missing,
                                    right[index] if index < len(right) else missing, pointer + '/' + str(index)))
            return result
        change = {'path': pointer, 'beforePresent': left is not missing, 'afterPresent': right is not missing}
        if left is not missing:
            change['before'] = left
        if right is not missing:
            change['after'] = right
        return [change]

    return visit(before, after, path)


def phase(label):
    report['phase'] = label
    print('STEP ' + label, flush=True)


def identity():
    with urllib.request.urlopen(args.base.rstrip('/') + '/build-info.json', timeout=20) as response:
        raw = response.read()
    info = json.loads(raw)
    return {'sourceCommit': info['sourceCommit'], 'buildId': info['buildId'],
            'buildInfoSha256': hashlib.sha256(raw).hexdigest()}


def fixture(preset, mode):
    code = """import{createDefaultSave}from'./src/save.js';const s=createDefaultSave();
s.needsPlayerCreationV84=false;s.player.name='QA Title '+process.argv[1]+' '+process.argv[2]+' V163';
s.settings.reducedMotion=false;s.settings.quality='high';s.scene='command';
s.presentation={...s.presentation,titleScene:{presetId:process.argv[1],motionMode:process.argv[2],seed:'native-title-composition-v163'}};
console.log(JSON.stringify(s));"""
    raw = subprocess.run(['node', '--input-type=module', '-e', code, preset, mode], cwd=repo,
                         capture_output=True, check=True).stdout.strip()
    profile = json.loads(raw)
    (output / f'initial-{preset}-{mode}.json').write_bytes(raw)
    return raw, profile


fixtures = {(preset, mode): fixture(preset, mode) for preset in presets for mode in modes}
report['fixtures'] = [{'preset': key[0], 'mode': key[1], 'sha256': hashlib.sha256(value[0]).hexdigest(),
                      'declaredChanges': ['named isolated existing identity', 'needsPlayerCreationV84=false', 'scene=command',
                                          'reducedMotion=false', 'quality=high', 'explicit existing title preset/mode and fixed presentation seed']}
                     for key, value in fixtures.items()]
if args.prepare_only:
    report['status'] = 'fixtures-prepared-no-browser'
    (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(json.dumps({'status': report['status'], 'fixtures': len(fixtures)}))
    raise SystemExit(0)
report['identityBefore'] = identity()

OBSERVE = """()=>{const t=__ATF_V61__.snapshot(),root=document.querySelector('#title-scene-v79');
 return {title:t,focus:document.activeElement?.id,
 focusAction:document.activeElement?.id||(document.activeElement?.matches('[data-game-launcher-return]')?'[data-game-launcher-return]':null),
 language:document.documentElement.lang,sceneData:{...root.dataset},
 flight:{x:root.style.getPropertyValue('--title-flight-x-v88'),y:root.style.getPropertyValue('--title-flight-y-v88')},
layers:[...root.children].filter(n=>!n.matches('canvas.title-vfx-v188.title-vfx-v188--planet'))
 .map(n=>({id:n.dataset.layerId,role:n.dataset.role,renderer:n.dataset.renderer,assetId:n.dataset.assetId||null})),
planetEffects:[...root.children].filter(n=>n.matches('canvas.title-vfx-v188.title-vfx-v188--planet'))
 .map(n=>({tag:n.tagName,classes:[...n.classList].sort(),ariaHidden:n.getAttribute('aria-hidden'),
 id:n.id,dataset:{...n.dataset},childCount:n.children.length})),
 images:[...root.querySelectorAll('[data-renderer="image"]')].map(n=>({id:n.dataset.assetId,status:n.dataset.assetStatus,
 hidden:n.hidden,angle:n.dataset.shipAngle,background:getComputedStyle(n).backgroundImage})),
 controls:[...document.querySelectorAll('#title-menu button, #title-menu a[href]')].filter(n=>!n.hidden).map(n=>{const r=n.getBoundingClientRect();
 return{id:n.id,action:n.id||(n.matches('[data-game-launcher-return]')?'[data-game-launcher-return]':null),
 tag:n.tagName,href:n.getAttribute('href'),text:n.textContent,disabled:!!n.disabled,x:r.x,y:r.y,w:r.width,h:r.height,visible:!!n.getClientRects().length};}),
 profile:structuredClone(__ATF_V51__.saveSystem.data)};}"""


def observed_launcher(page):
    return page.evaluate("""()=>({url:location.href,path:location.pathname,search:location.search,language:document.documentElement.lang,
      launcherPresent:!!document.querySelector('#game-launcher'),
      cards:[...document.querySelectorAll('#game-launcher .launcher-game')].map(n=>({id:n.id,href:n.getAttribute('href'),visible:!!n.getClientRects().length}))})""")


def observed(page):
    return page.evaluate(OBSERVE)


def capture(page, name):
    page.locator('#title-screen').screenshot(path=str(output / name))
    report['captures'].append(name)


def open_settings(page):
    if page.locator('[data-panel="settings"].active').is_visible():
        return
    exit_hub = page.locator('#exit-hub')
    if exit_hub.is_visible():
        exit_hub.click()
        page.wait_for_function('()=>!document.documentElement.classList.contains("hub-mode")')
    menu = page.locator('#menu-toggle')
    if menu.is_visible() and 'open' not in (page.locator('.rail').get_attribute('class') or '').split():
        menu.click()
    page.locator('#nav [data-view="settings"]').click()


def ready(page):
    page.wait_for_function('''()=>{const t=__ATF_V61__?.snapshot(),r=document.querySelector('#title-scene-v79');
      return t?.visible&&t.scene?.active&&t.scene.status==='ready'&&t.scene.readyAssetCount>0
        &&r.querySelector(':scope > canvas.title-vfx-v188.title-vfx-v188--planet')
        &&![...r.querySelectorAll('[data-renderer="image"]')].some(n=>n.dataset.assetStatus==='loading');}''', timeout=90000)


def open_preview_menu_after_intro(page, menu_key_trace, timeout=30000):
    # Fade is mouse-transparent while its capture listener still owns keys.
    # Detachment, the one Enter and menu admission share the existing 30 s.
    deadline = time.monotonic() + timeout / 1000

    def remaining():
        milliseconds = int((deadline - time.monotonic()) * 1000)
        if milliseconds <= 0:
            raise TimeoutError('Title preview entry exceeded its original budget.')
        return milliseconds

    page.locator('#intro-v188').wait_for(state='detached', timeout=remaining())
    if page.evaluate('()=>__ATF_V61__.snapshot().state') == 'idle':
        remaining()
        menu_key_trace['keyRequested'] = True
        page.keyboard.press('Enter')
    page.wait_for_function('()=>__ATF_V61__.snapshot().state==="menu"', timeout=remaining())


def start_title_menu_key_trace(page):
    # Passive, bounded observation of this one Enter transition. No key is
    # repeated and no title/runtime/profile field is assigned by the trace.
    return page.evaluate_handle('''()=>{
      const rows=[],listeners=[],timers=new Set(),maxRows=64;let dropped=0;
      const identity=n=>n?{tag:n.tagName||n.nodeName||(n===window?'WINDOW':null),id:n.id||null,role:n.getAttribute?.('role')||null}:null;
      const native=()=>{const t=__ATF_V61__.snapshot(),root=document.querySelector('#title-screen'),intro=document.querySelector('#intro-v188');
        return {state:t.state,visible:t.visible,menuVisible:t.menuVisible,rootHidden:root?.hidden,
          sceneStatus:t.scene?.status||null,sceneActive:t.scene?.active||false,
          introPhase:intro?.dataset.phase||null,introHidden:intro?.hidden??null};};
      const record=value=>{if(rows.length>=maxRows){dropped++;return;}
        rows.push({...value,atMs:performance.now(),focus:identity(document.activeElement),
          documentFocused:document.hasFocus(),documentHidden:document.hidden,native:native()});};
      for(const [host,label] of [[window,'window'],[document,'document']])for(const capture of [true,false]){
        const listener=event=>{
          if(rows.length>=maxRows){dropped++;return;}
          const entry={type:event.type,listener:label,capture,eventPhase:event.eventPhase,
            key:event.key||null,code:event.code||null,repeat:!!event.repeat,defaultPrevented:event.defaultPrevented,
            ctrlKey:!!event.ctrlKey,altKey:!!event.altKey,metaKey:!!event.metaKey,shiftKey:!!event.shiftKey,isComposing:!!event.isComposing,
            trusted:event.isTrusted,target:identity(event.target),relatedTarget:identity(event.relatedTarget),
            path:event.composedPath().slice(0,8).map(identity)};
          record(entry);
          if(label==='window'&&capture&&['keydown','keyup'].includes(event.type)){
            const timer=setTimeout(()=>{timers.delete(timer);record({...entry,listener:'next-task',capture:null,
              eventPhase:null,defaultPrevented:event.defaultPrevented});},0);timers.add(timer);
          }
        };
        for(const type of ['keydown','keyup','focusin','focusout']){
          host.addEventListener(type,listener,{capture,passive:true});listeners.push([host,type,listener,capture]);
        }
      }
      record({type:'armed',expectedCode:'Enter'});
      return {stop(){for(const [host,type,listener,capture] of listeners)host.removeEventListener(type,listener,capture);
        for(const timer of timers)clearTimeout(timer);record({type:'collected'});return {maxRows,dropped,rows};}};
    }''')


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, **({'executable_path': os.environ['ATF_CHROMIUM_EXECUTABLE']} if os.environ.get('ATF_CHROMIUM_EXECUTABLE') else {}))
    report['tooling'] = {'playwright': importlib.metadata.version('playwright'), 'chromium': browser.version}
    try:
        for viewport in args.viewports:
            size = {'width': 1600, 'height': 1000} if viewport == 'desktop' else {'width': 390, 'height': 844}
            for preset in presets:
                for mode in modes:
                    label = f'{viewport}-{preset}-{mode}'
                    phase(label + ': native import, preview and keyboard menu')
                    context = browser.new_context(viewport=size, service_workers='block', reduced_motion='no-preference')
                    page = context.new_page()
                    page.set_default_timeout(30000)
                    page.on('pageerror', lambda error: report['pageErrors'].append(str(error)))
                    page.on('requestfailed', lambda request: report['requestFailures'].append({'url': request.url, 'failure': request.failure}))
                    page.on('response', lambda response: report['httpErrors'].append({'url': response.url, 'status': response.status}) if response.status >= 400 else None)
                    page.on('dialog', lambda dialog: dialog.accept())
                    raw, initial = fixtures[(preset, mode)]
                    page.goto(args.base.rstrip('/') + '/tantalus/', wait_until='domcontentloaded')
                    page.locator('#title-start').click(timeout=45000)
                    page.locator('#title-options').click()
                    page.locator('#save-import').set_input_files({'name': label + '.json', 'mimeType': 'application/json', 'buffer': raw})
                    page.wait_for_function('name=>__ATF_V51__.saveSystem.data.player.name===name', arg=initial['player']['name'])
                    open_settings(page)
                    page.locator('#setting-title-preview-v87').click()
                    ready(page)
                    key_trace = None
                    menu_key_trace = {'keyRequested': False}
                    report.setdefault('menuKeyTraces', {})[label] = menu_key_trace
                    try:
                        key_trace = start_title_menu_key_trace(page)
                        open_preview_menu_after_intro(page, menu_key_trace)
                    finally:
                        if key_trace is not None:
                            try:
                                menu_key_trace['keyEvents'] = key_trace.evaluate('trace=>trace.stop()')
                            except Exception as error:
                                menu_key_trace['keyEvents'] = {'collectionError': str(error)}
                            finally:
                                try:
                                    key_trace.dispose()
                                except Exception:
                                    pass
                    before = observed(page)
                    report['activeCompositionContract'] = {'id': label, 'preset': preset, 'mode': mode,
                        'shipId': PRESET_LAYERS[preset]['shipId'],
                        'expectedLayerRoles': expected_composition(preset, mode, before['title']['scene']['shipAssetId'])}
                    check(label + ': actual delivered layered preset and requested motion mode',
                          composition_matches(before, preset, mode))
                    check(label + ': production images decoded without fallback failure', before['title']['scene']['missingAssetCount'] == 0
                          and before['title']['scene']['readyAssetCount'] >= 4 and not before['title']['scene']['fallbackVisible']
                          and all(image['status'] == 'ready' for image in before['images']))
                    check(label + ': every visible menu control fits viewport', all(not c['visible'] or (c['x'] >= 0 and c['y'] >= 0
                          and c['x'] + c['w'] <= size['width'] + .5 and c['y'] + c['h'] <= size['height'] + .5) for c in before['controls']))
                    capture(page, label + '-menu.png')
                    # Real arrow keys exercise the main menu and the deferred
                    # Forge button without entering any of those destinations.
                    # Owner decision 2026-12-06 (review C): every DLC entry,
                    # Alien: Blackout included, lives in the EXTENSIONS sub-menu.
                    page.keyboard.press('Home')
                    page.wait_for_function('()=>document.activeElement?.id==="title-continue"')
                    expected_focus = ['title-continue', 'title-new', 'title-dlc', 'title-forge', 'title-options', '[data-game-launcher-return]']
                    check(label + ': all six native main-menu actions include the single game-choice link',
                          [c['action'] for c in before['controls'] if c['visible'] and not c['disabled']] == expected_focus
                          and [(c['tag'], c['href'], c['text']) for c in before['controls'] if c['action'] == '[data-game-launcher-return]']
                          == [('A', '/?lang=' + ('en' if before['language'] == 'en' else 'fr'), 'CHOOSE A GAME' if before['language'] == 'en' else 'CHOISIR UN JEU')])
                    focus_order = []
                    for _ in range(len(expected_focus)):
                        focus_order.append(observed(page)['focusAction'])
                        page.keyboard.press('ArrowDown')
                    check(label + ': native keyboard reaches each existing menu action once', focus_order == expected_focus)
                    check(label + ': native keyboard wraps to the first menu action',
                          observed(page)['focusAction'] == expected_focus[0])
                    page.keyboard.press('ArrowDown')
                    page.keyboard.press('ArrowDown')
                    page.wait_for_function('()=>document.activeElement?.id==="title-dlc"')
                    page.keyboard.press('Enter')
                    page.wait_for_function('()=>__ATF_V61__.snapshot().state==="dlc"&&document.activeElement?.id==="title-dlc-avp"')
                    expected_dlc_focus = ['title-dlc-avp', 'title-dlc-isolation', 'title-river-of-pain', 'title-aliens1986',
                                          'title-alien-earth', 'title-covenant', 'title-hors-des-ombres', 'title-expeditions',
                                          'title-blackout', 'title-dlc-back']
                    dlc_focus_order = []
                    for _ in range(len(expected_dlc_focus)):
                        dlc_focus_order.append(observed(page)['focus'])
                        page.keyboard.press('ArrowDown')
                    check(label + ': native keyboard reaches each DLC entry once, Blackout before RETOUR',
                          dlc_focus_order == expected_dlc_focus)
                    check(label + ': native keyboard wraps to the first DLC entry', observed(page)['focus'] == expected_dlc_focus[0])
                    page.keyboard.press('Escape')
                    page.wait_for_function('()=>__ATF_V61__.snapshot().state==="menu"&&document.activeElement?.id==="title-dlc"')
                    page.keyboard.press('End')
                    page.wait_for_function("()=>document.activeElement?.matches('#title-menu [data-game-launcher-return]')")
                    check(label + ': native End reaches the final game-choice action',
                          observed(page)['focusAction'] == expected_focus[-1])
                    page.keyboard.press('ArrowUp')
                    page.wait_for_function('()=>document.activeElement?.id==="title-options"')
                    page.keyboard.press('Enter')
                    page.wait_for_function('()=>!__ATF_V61__.snapshot().visible&&document.querySelector("[data-panel=settings]").classList.contains("active")')
                    page.locator('#return-title').click()
                    ready(page)
                    page.wait_for_function('()=>document.activeElement?.id==="title-options"')
                    after = observed(page)
                    # Return to title invokes the real commitCurrentRuntimeV78:
                    # SaveSystem updates the root save timestamp and migration
                    # provenance. Retain all values before asserting so any
                    # unexpected gameplay or metadata mutation remains visible.
                    changes = profile_changes(before['profile'], after['profile'])
                    report['rows'].append({'id': label, 'initialProfileSha256': hashlib.sha256(raw).hexdigest(),
                                           'before': before, 'after': after, 'focusOrder': focus_order, 'dlcFocusOrder': dlc_focus_order,
                                           'profileChanges': changes,
                                           'expectedNativeCommitMetadata': {
                                               'updatedAt': 'finite nondecreasing root save timestamp',
                                               'migratedFrom': before['profile']['release']}})
                    check(label + ': Options returns to the same native composition and focus', after['title']['state'] == 'menu'
                          and after['focus'] == 'title-options' and all(before['title']['scene'][key] == after['title']['scene'][key]
                          for key in ['presetId', 'mode', 'placementId', 'shipAssetId', 'shipAngleId']))
                    check(label + ': native title return writes only the declared commit metadata',
                          type(after['profile'].get('updatedAt')) is int
                          and after['profile']['updatedAt'] >= before['profile']['updatedAt']
                          and after['profile'].get('migratedFrom') == before['profile']['release'])
                    expected_profile = {**before['profile'], 'updatedAt': after['profile']['updatedAt'],
                                        'migratedFrom': before['profile']['release']}
                    check(label + ': title and Options preserve every other exact profile value',
                          not profile_changes(expected_profile, after['profile']))
                    capture(page, label + '-options-return.png')
                    check(label + ': game-choice link follows the current language after Options return',
                          [(c['tag'], c['href'], c['text']) for c in after['controls'] if c['action'] == '[data-game-launcher-return]']
                          == [('A', '/?lang=' + ('en' if after['language'] == 'en' else 'fr'), 'CHOOSE A GAME' if after['language'] == 'en' else 'CHOISIR UN JEU')])
                    launcher_href = next(c['href'] for c in after['controls'] if c['action'] == '[data-game-launcher-return]')
                    page.keyboard.press('End')
                    page.wait_for_function("()=>document.activeElement?.matches('#title-menu [data-game-launcher-return]')")
                    page.keyboard.press('Enter')
                    page.wait_for_function('''()=>location.pathname==='/'&&document.querySelector('#game-launcher')
                      &&document.querySelector('#launch-tantalus')?.getAttribute('href')==='/tantalus/#lang='+document.documentElement.lang
                      &&document.querySelector('#launch-uscm')?.getAttribute('href')==='/uscm/game.html?lang='+document.documentElement.lang''')
                    launcher = observed_launcher(page)
                    launcher['requestedHref'] = launcher_href
                    report['rows'][-1]['launcherReturn'] = launcher
                    check(label + ': native End and Enter return to both real game choices in the current language',
                          launcher_href == '/?lang=' + ('en' if after['language'] == 'en' else 'fr')
                          and launcher['path'] == '/' and launcher['search'] == launcher_href[1:]
                          and launcher['language'] == after['language']
                          and [c['id'] for c in launcher['cards']] == ['launch-tantalus', 'launch-uscm']
                          and all(c['visible'] for c in launcher['cards']))
                    name = label + '-game-choice.png'
                    page.locator('#game-launcher').screenshot(path=str(output / name))
                    report['captures'].append(name)
                    context.close()
        check('no browser runtime, network or HTTP error during delivered title matrix', not report['pageErrors']
              and not report['requestFailures'] and not report['httpErrors'])
        report['identityAfter'] = identity()
        check('the same served build completed every matrix case', report['identityAfter'] == report['identityBefore'])
        report['status'] = 'passed'
    except Exception as error:
        report['status'] = 'failed'
        report['error'] = repr(error)
        if 'page' in locals() and not page.is_closed():
            try:
                page.screenshot(path=str(output / 'failure.png'), full_page=True)
                report['failureObservation'] = observed(page) if page.locator('#title-scene-v79').count() else {'view': 'launcher-or-navigation', 'observation': observed_launcher(page)}
            except Exception:
                pass
        raise
    finally:
        (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        browser.close()

"""ROOT-run production-browser journey for the original Dossier de Lethe.

Only native buttons/keys/pointer events change game state. Evaluation observes.
The fresh profile and the legacy resume derived from its real checkpoint are
declared imports; no earlier QZ18/APC/colony travel is fabricated by this pilot.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import time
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
          'method': 'Production title/Save picker; disclosed unplayed default profile; native Dossier plan buttons; authored C12 preparation, pause/reload; complete C12 keyboard/pointer combat and extraction; three return questions; reload; authored Cocon opening, real resin release, native save/retreat, legacy resume imported from that actual checkpoint.',
          'limitations': ['Automated native controls, not human QA or canonical/film1:1 certification.',
                          'This run completes C12 freshly. It does not claim a fresh QZ18/APC victory or full Cocon colony/quarantine traversal.',
                          'The legacy fixture copies the actual Cocon native save produced here; only its player name and insertionState are changed.',
                          'Illustrated radio scenes use existing project assets; missing Blackout/Earth archives are not recreated.',
                          'The Dossier covers four original operations. Other catalogue campaigns remain outside this evidence.']}


def check(label, condition):
    assert condition, label
    report['checks'].append(label)
    print('PASS ' + label, flush=True)


def phase(label):
    report['phase'] = label
    print('STEP ' + label, flush=True)


def manifest():
    paths = sorted([*repo.glob('src/**/*.js'), *repo.glob('*.css'), repo / 'index.html', repo / 'sw.js',
                    repo / 'package.json', repo / 'package-lock.json', Path(__file__).resolve()])
    return {str(p.relative_to(repo)): hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}


def observed(page):
    return page.evaluate('''()=>{const s=__ATF_V51__.saveSystem.data,e=__ATF_GAME__;return {
      save:structuredClone(s),running:e.running,paused:e.paused,mission:e.mission?.state,
      handover:e.handoverV188?{kind:e.handoverV188.kind,blocking:e.handoverV188.blocking}:null,
      player:e.player?{x:e.player.x,y:e.player.y,w:e.player.w,h:e.player.h,vx:e.player.vx,
        health:e.player.health,armor:e.player.armor,ammo:e.player.ammo,ammoReserve:e.player.ammoReserve,
        magazineSize:e.player.magazineSize,reloading:e.player.reloading,grounded:e.player.grounded,
        climbing:e.player.climbing,fieldAction:e.player.fieldActionV124?{...e.player.fieldActionV124}:null,
        alive:e.player.alive}:null,
      medkits:e.inventory?.medkits||0,
      contacts:(e.enemies||[]).filter(n=>n.alive).map(n=>({id:n.id,x:n.x,y:n.y,w:n.w,h:n.h})),
      camera:{...e.camera},c12:e.c12HordeV121?structuredClone(e.c12HordeV121):null,
      cocoon:e.blackCocoonV121?structuredClone(e.blackCocoonV121):null,
      target:e.enemies?.filter(n=>n.alive).sort((a,b)=>Math.abs(a.x-e.player.x)-Math.abs(b.x-e.player.x))
        .map(n=>({x:n.x+n.w/2,y:n.y+n.h/2}))[0]||null,
      insertionVisible:!document.querySelector('#mission-insertion-v62')?.hidden,
      canvas:{width:e.canvas.width,height:e.canvas.height}};}''')


def open_view(page, view):
    target = page.locator(f'[data-panel="{view}"].active')
    if target.is_visible():
        return
    if page.locator('#exit-hub').is_visible():
        page.locator('#exit-hub').click()
        page.wait_for_function('()=>!document.documentElement.classList.contains("hub-mode")')
        if target.is_visible():
            return
    menu = page.locator('#menu-toggle')
    if menu.is_visible() and 'open' not in (page.locator('.rail').get_attribute('class') or '').split():
        menu.click()
    page.locator(f'#nav [data-view="{view}"]').click()


def open_plan(page):
    open_view(page, 'command')
    page.locator('[data-panel="command"].active #operation-launch').wait_for(state='visible')


def capture(page, name, selector='#game-canvas'):
    page.locator(selector).screenshot(path=str(output / name))
    report['captures'].append(name)


def verify_insertion_layout(page, label):
    # Measure the real component, its actual reading viewport and every prose
    # block. Native wheel input proves the last actions can really be reached.
    original_viewport = dict(page.viewport_size)
    measure = '''async root => {
      await document.fonts.ready;
      const parent=root.closest('.play-view'),panel=root.querySelector('.mission-insertion-v62__panel');
      const box=node=>{const r=node.getBoundingClientRect(),style=getComputedStyle(node);
        const range=document.createRange();range.selectNodeContents(node);
        return {text:node.textContent.trim(),left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,
          clientWidth:node.clientWidth,scrollWidth:node.scrollWidth,clientHeight:node.clientHeight,
          scrollHeight:node.scrollHeight,scrollTop:node.scrollTop,fontSize:style.fontSize,overflowY:style.overflowY,action:node.dataset.insertionAction||null,
          textRects:[...range.getClientRects()].filter(b=>b.width&&b.height).map(b=>({left:b.left,right:b.right}))};};
      const photo=parent.querySelector(':scope > [data-field-media-capture-v135]');
      return {viewport:innerWidth,parent:box(parent),root:box(root),panel:box(panel),
        photoCapture:photo&&!photo.hidden&&photo.getClientRects().length?box(photo):null,
        containers:[root.querySelector('.mission-insertion-v62__header'),root.querySelector('.mission-insertion-v62__body')].map(box),
        heading:box(panel.querySelector(':scope > h2')),
        prose:[...root.querySelectorAll(`.mission-insertion-v62__header h2,.mission-insertion-v62__header p,
          .mission-insertion-v62__panel h2,.mission-insertion-v62__panel h3,.mission-insertion-v62__panel p,
          .mission-insertion-v62__dialogue-line > div,.mission-insertion-v62__story-choice > strong,
          .mission-insertion-v62__story-choice > span,.mission-insertion-v62__shot-label,.mission-insertion-v62__credit,
          .mission-insertion-v62__live`)].filter(n=>n.getClientRects().length).map(box),
        controls:[...panel.querySelectorAll('button')].filter(n=>!n.hidden&&n.getClientRects().length).map(box)};
    }'''
    settle = '()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))'
    try:
        for width in [1600, 390, 320]:
            page.set_viewport_size({'width': width, 'height': 1000})
            page.mouse.move(width / 2, 500)
            page.mouse.wheel(0, -100000)
            page.evaluate(settle)
            row = page.locator('#mission-insertion-v62').evaluate(measure)
            row['label'] = label
            report.setdefault('insertionLayoutMeasurements', []).append(row)
            parent, root, panel = row['parent'], row['root'], row['panel']
            check(label + ': insertion uses its complete real reading viewport without horizontal overflow at ' + str(width) + 'px',
                  parent['left'] >= -1 and parent['right'] <= width + 1 and parent['width'] >= width - 1
                  and abs(root['left'] - parent['left']) <= 1 and abs(root['width'] - parent['clientWidth']) <= 1
                  and parent['scrollWidth'] <= parent['clientWidth'] + 1 and root['scrollWidth'] <= root['clientWidth'] + 1
                  and all(c['scrollWidth'] <= c['clientWidth'] + 1 and c['left'] >= root['left'] - 1
                      and c['right'] <= root['right'] + 1 for c in [panel] + row['containers']))
            check(label + ': header, dialogue and every prose line stay within their actual component at ' + str(width) + 'px',
                  bool(row['prose']) and all(text['scrollWidth'] <= text['clientWidth'] + 1
                      and text['left'] >= root['left'] - 1 and text['right'] <= root['right'] + 1
                      and all(line['left'] >= text['left'] - 1 and line['right'] <= text['right'] + 1 for line in text['textRects'])
                      for text in row['prose']))
            check(label + ': every visible preparation choice and action fits its native panel at ' + str(width) + 'px',
                  bool(row['controls']) and all(c['scrollWidth'] <= c['clientWidth'] + 1
                      and c['left'] >= panel['left'] - 1 and c['right'] <= panel['right'] + 1 for c in row['controls']))
            photo = row['photoCapture']
            check(label + ': photograph action stays readable in the reading flow without covering insertion at ' + str(width) + 'px',
                  photo is not None and photo['scrollWidth'] <= photo['clientWidth'] + 1
                  and photo['left'] >= parent['left'] - 1 and photo['right'] <= parent['right'] + 1
                  and (photo['bottom'] <= root['top'] + 1 or photo['top'] >= root['bottom'] - 1))
            viewport_file = label + '-viewport-' + str(width) + 'px.png'
            page.screenshot(path=str(output / viewport_file))
            report['captures'].append(viewport_file)
            capture(page, label + '-layout-' + str(width) + 'px.png', '#mission-insertion-v62')
            # Return the pointer to the actual scroll owner after element capture;
            # no DOM scroll setter or programmatic game control is used.
            page.mouse.move(width / 2, 500)
            page.mouse.wheel(0, -100000)
            page.evaluate(settle)
            scroll_start = page.locator('#mission-insertion-v62').evaluate(measure)
            row['nativeScrollStart'] = scroll_start['parent']
            for _ in range(12):
                page.mouse.wheel(0, 800)
                page.evaluate(settle)
                reached = page.locator('#mission-insertion-v62').evaluate(measure)
                final_actions = [c for c in reached['controls'] if c['action'] in ['advance', 'pause']]
                photo_end = reached['photoCapture']
                if (final_actions and all(c['top'] >= 0 and c['bottom'] <= 1000 for c in final_actions)
                        and photo_end is not None and photo_end['top'] >= 0 and photo_end['bottom'] <= 1000):
                    break
            row['nativeScrollEnd'] = {'parent': reached['parent'], 'controls': reached['controls'], 'photoCapture': reached['photoCapture']}
            check(label + ': native wheel reaches every final action in the real reading viewport at ' + str(width) + 'px',
                  reached['parent']['overflowY'] in ['auto', 'scroll']
                  and scroll_start['parent']['scrollTop'] <= 1
                  and (scroll_start['parent']['scrollHeight'] <= scroll_start['parent']['clientHeight'] + 1
                       or reached['parent']['scrollTop'] > scroll_start['parent']['scrollTop'])
                  and {c['action'] for c in final_actions} == {'advance', 'pause'}
                  and all(c['top'] >= 0 and c['bottom'] <= 1000 for c in final_actions)
                  and photo_end is not None and photo_end['top'] >= 0 and photo_end['bottom'] <= 1000)
            end_file = label + '-viewport-actions-' + str(width) + 'px.png'
            page.screenshot(path=str(output / end_file))
            report['captures'].append(end_file)
    finally:
        page.set_viewport_size(original_viewport)


def continue_profile(page):
    page.locator('#title-start').click(timeout=45000)
    page.locator('#title-continue').click()


def import_profile(page, raw, name):
    open_view(page, 'settings')
    page.locator('#save-import').set_input_files({'name': name, 'mimeType': 'application/json', 'buffer': raw})
    page.wait_for_function("()=>document.querySelector('#save-import').value==='' ")


def advance_to(page, target):
    for _ in range(8):
        current = page.locator('#mission-insertion-v62').get_attribute('data-insertion-phase')
        if current == target:
            return
        page.locator('[data-insertion-action="advance"]').click()
        page.wait_for_function('previous=>document.querySelector("#mission-insertion-v62").dataset.insertionPhase!==previous', arg=current)
    raise AssertionError('Insertion did not reach ' + target)


def start_runtime(page, campaign):
    advance_to(page, 'player-control')
    page.locator('[data-insertion-action="advance"]').click()
    runtime_ready = '''id=>__ATF_GAME__?.running&&__ATF_GAME__.mission?.state==="active"
      &&__ATF_V51__.saveSystem.data.strategy.currentOperation?.campaignId===id
      &&!document.querySelector('#mission-runtime-v62').hidden
      &&!__ATF_GAME__.dropshipHandoverBlocksV188?.()'''
    # The reading panel can complete before the V188 flight grants control.
    # Observe either its public skip button or an already active runtime, so
    # launches/resumes without a flight still follow their native path.
    deadline = time.monotonic() + 30

    def remaining():
        milliseconds = int((deadline - time.monotonic()) * 1000)
        if milliseconds <= 0:
            raise TimeoutError('Lethe runtime readiness exceeded its launch budget.')
        return milliseconds

    skip_selector = '.insertion-cinematic-v188[data-direction="insertion"] .insertion-skip-v188'
    page.wait_for_function(f'''id=>{{
      const skip = document.querySelector('{skip_selector}');
      return ({runtime_ready})(id) || Boolean(skip && skip.getClientRects().length
        && getComputedStyle(skip).visibility !== 'hidden');
    }}''', arg=campaign, timeout=remaining())
    skip = page.locator(skip_selector)
    if skip.is_visible():
        skip.click(timeout=remaining())
    page.wait_for_function(runtime_ready, arg=campaign, timeout=remaining())
    page.locator('#game-canvas').focus()


def protected(save):
    # Compare every economic/progression field owned by the operation. Hub
    # animation clocks are not an economic authority and run during navigation.
    return {key: save[key] for key in ['clock', 'galaxy', 'crew', 'player', 'archiveRelayArchivesV122',
                                     'convoyReturnHistoryV162', 'strategy']}


def question_protected(save):
    copy = json.loads(json.dumps(save))
    # SaveSystem owns this wall-clock write timestamp; every other field stays
    # in the strict equality comparison, apart from the two reading fields.
    copy.pop('updatedAt', None)
    for row in copy['letheContinuityV163']['chapters'].values():
        for kind in ['firstSuccess', 'latestReturn']:
            if row[kind]:
                row[kind].pop('readTopics', None)
                row[kind].pop('activeTopic', None)
    return copy


def hold_until(page, key, condition, timeout=30000):
    # A key pressed while an atlas loads is deferred as a discrete action,
    # not registered as a held key. Observe admission and reacquire a lost
    # hold with public key events, within one unchanged wall-time budget.
    deadline = time.monotonic() + timeout / 1000
    trace = []
    receipt = {'key': key, 'timeoutMs': timeout, 'observations': trace}
    report.setdefault('nativeHeldInputObservations', []).append(receipt)
    read = '''({key})=>{const e=globalThis.__ATF_GAME__,canvas=document.querySelector('#game-canvas');
      const choice=e?.selectInteractionTargetV188?.(e.player);
      const visible=Boolean(canvas?.getClientRects().length&&getComputedStyle(canvas).visibility!=='hidden');
      return {satisfied:Boolean((__HELD_CONDITION__)()),running:Boolean(e?.running),mission:e?.mission?.state,
        alive:Boolean(e?.player?.alive),paused:Boolean(e?.paused),atlasLoading:Boolean(e?.enemyAtlasLoadingPausedV65),
        casteLoading:Boolean(e?.userCasteLoadingV88),keyHeld:Boolean(e?.keys?.has(key)),
        focused:document.activeElement===canvas&&document.hasFocus(),visible,hidden:document.hidden,
        ready:visible&&!document.hidden&&Boolean(e?.canPerformGameplayAction?.(e.player,{allowVent:true,allowSquadTask:true})),
        interaction:choice?{kind:choice.kind,action:choice.target?.action,prop:choice.target?.prop}:null,
        cocoon:e?.blackCocoonV121?{phase:e.blackCocoonV121.phase,progress:e.blackCocoonV121.cocoonProgress,
          action:e.blackCocoonV121.action?{...e.blackCocoonV121.action}:null,freed:e.blackCocoonV121.freed}:null};}'''.replace('__HELD_CONDITION__', condition)
    sent = False
    lost = False
    previous_flags = None
    state = None

    def remaining():
        milliseconds = int((deadline - time.monotonic()) * 1000)
        if milliseconds <= 0:
            raise TimeoutError(f'Native held input {key} exceeded its {timeout} ms budget.')
        return milliseconds

    def note(event):
        trace.append({'event': event, 'elapsedWallSeconds': timeout / 1000 - (deadline - time.monotonic()),
                      'state': state})

    try:
        while True:
            remaining()
            state = page.evaluate(read, {'key': key})
            flags = tuple(state[k] for k in ['ready', 'focused', 'atlasLoading', 'casteLoading', 'keyHeld', 'paused'])
            if flags != previous_flags:
                note('observed')
                previous_flags = flags
            if state['satisfied']:
                note('completed')
                return
            assert state['running'] and state['alive'] and state['mission'] == 'active', \
                'A native held action requires its living operator and active mission.'
            if sent and not state['keyHeld'] and not lost:
                lost = True
                note('hold-not-registered-or-lost')
            if state['ready']:
                if not state['focused']:
                    page.locator('#game-canvas').focus(timeout=remaining())
                elif not sent or lost and not state['keyHeld']:
                    if sent:
                        page.keyboard.up(key)
                    page.keyboard.down(key)
                    note('rearmed' if sent else 'pressed')
                    sent = True
                    lost = False
            if state['keyHeld']:
                lost = False
            page.wait_for_timeout(min(100, remaining()))
    except Exception as error:
        receipt['error'] = str(error)
        note('failed')
        raise
    finally:
        page.keyboard.up(key)


def c12_controls(state):
    """Choose native inputs from the authored C-12 geometry and current HUD state.

    The low swarm cannot be shot reliably by a distant horizontal eight-way
    aim. The dossier explicitly offers the ladder/walkway: defend the first
    breach, climb on the swarm warning, then leave when the lift is ready.
    """
    c12, player = state['c12'], state['player']
    center = player['x'] + player['w'] / 2
    feet = player['y'] + player['h']
    contacts = [n for n in state['contacts'] if abs(n['y'] + n['h'] - feet) < 70]
    nearest = min(contacts, key=lambda n: abs(n['x'] + n['w'] / 2 - center), default=None)
    target = {'x': nearest['x'] + nearest['w'] / 2, 'y': nearest['y'] + nearest['h'] / 2} if nearest else None
    wanted = set()
    if not c12['ammoTaken']:
        stage = 'ammunition'
        # Move onto the reserve before the relay; E selects the nearer action.
        wanted.add('KeyA' if center > 780 else 'KeyD' if center < 740 else 'KeyE')
    elif not c12['activated']:
        stage = 'relay'
        wanted.add('KeyD' if center < 825 else 'KeyA' if center > 865 else 'KeyE')
    elif c12['defenceElapsed'] >= 45:
        stage = 'evacuation'
        wanted.add('KeyD' if center < 1130 else 'KeyA' if center > 1190 else 'KeyE')
    elif 'swarm-breach' not in c12['journal'] and player['health'] > 60:
        stage = 'ground-defence'
        if center < 835:
            wanted.add('KeyD')
        elif center > 895:
            wanted.add('KeyA')
    elif feet > 357:
        stage = 'ladder'
        wanted.add('KeyD' if center < 835 else 'KeyA' if center > 895 else 'KeyW')
    else:
        stage = 'walkway-defence'

    # H needs 2.2 seconds of stable ground and cancels on movement/impact.
    # Use the upper refuge only with enough room; an interrupted treatment
    # never turns a failed mission into an accepted return.
    safe_to_treat = not nearest or abs(target['x'] - center) > 360
    if player['fieldAction']:
        return set(), None, 'medical'
    if stage == 'walkway-defence' and player['grounded'] and player['health'] <= 60 \
            and state['medkits'] > 0 and safe_to_treat:
        return {'KeyH'}, None, 'medical'
    if target and c12['activated']:
        wanted.add('KeyF')
    # A repeated R during the transaction is a mistimed tactical attempt.
    # Reload once, between targets or when empty, and let its real clock run.
    if c12['activated'] and not player['reloading'] and player['ammoReserve'] > 0 \
            and (player['ammo'] == 0 or not target and player['ammo'] < player['magazineSize']):
        wanted.add('KeyR')
    return wanted, target, stage


def complete_c12(page):
    held = set()
    checkpoints = []
    stages = []
    report['nativeC12Observations'] = checkpoints
    report['nativeC12Route'] = stages
    start = time.monotonic()

    def remaining():
        milliseconds = int((start + 600 - time.monotonic()) * 1000)
        if milliseconds <= 0:
            raise TimeoutError('Native C12 journey exceeded 600 wall seconds.')
        return milliseconds

    page.locator('#game-canvas').focus()
    first = observed(page)
    box = page.locator('#game-canvas').bounding_box()
    page.mouse.move(box['x'] + 50 * box['width'] / first['canvas']['width'],
                    box['y'] + 520 * box['height'] / first['canvas']['height'])
    page.mouse.down(button='right')
    try:
        while time.monotonic() - start < 600:
            state = observed(page)
            if state['save']['strategy']['currentOperation'] is None:
                break
            if state['mission'] == 'complete':
                # Completion is held during the real boarding. Stop combat
                # inputs and let that sequence commit its native result.
                assert state['running'] and state['player']['alive'] and state['handover'] \
                    and state['handover']['kind'] == 'extraction', 'A pending C12 return must own its actual extraction boarding.'
                for key in held:
                    page.keyboard.up(key)
                held = set()
                page.mouse.up(button='right')
                page.wait_for_function('()=>__ATF_V51__.saveSystem.data.strategy.currentOperation===null', timeout=remaining())
                break
            check_live = state['running'] and state['player']['alive'] and state['mission'] == 'active'
            assert check_live, 'Native C12 operator must remain alive in its active operation.'
            c12 = state['c12']
            wanted, target, route_stage = c12_controls(state)
            if target:
                box = page.locator('#game-canvas').bounding_box()
                page.mouse.move(box['x'] + (target['x'] - state['camera']['x']) * box['width'] / state['canvas']['width'],
                                box['y'] + (target['y'] - state['camera']['y']) * box['height'] / state['canvas']['height'])
            for key in held - wanted:
                page.keyboard.up(key)
            for key in wanted - held:
                page.keyboard.down(key)
            held = wanted
            if not stages or stages[-1]['stage'] != route_stage:
                stages.append({'stage': route_stage, 'defenceElapsed': c12['defenceElapsed'],
                               'ammoTaken': c12['ammoTaken'], 'player': state['player'], 'medkits': state['medkits']})
            bucket = int(c12['defenceElapsed'] // 10)
            if not checkpoints or checkpoints[-1]['bucket'] != bucket:
                checkpoints.append({'bucket': bucket, 'defenceElapsed': c12['defenceElapsed'], 'emitted': c12['emitted'],
                                    'routeStage': route_stage, 'ammoTaken': c12['ammoTaken'], 'cargoTaken': c12['cargoTaken'],
                                    'player': state['player'], 'medkits': state['medkits'], 'elapsedWallSeconds': time.monotonic() - start})
                if bucket in [1, 3]:
                    capture(page, f'04-c12-native-defence-{bucket}.png')
            page.wait_for_timeout(100)
        else:
            raise AssertionError('Native C12 journey exceeded 600 wall seconds.')
    finally:
        for key in held:
            page.keyboard.up(key)
        page.mouse.up(button='right')
    extraction_skip = page.locator('.insertion-cinematic-v188[data-direction="extraction"] .insertion-skip-v188')
    if extraction_skip.is_visible():
        extraction_skip.click(timeout=remaining())
    page.wait_for_function('''()=>!document.querySelector('.insertion-cinematic-v188[data-direction="extraction"]')
      &&__ATF_V51__.saveSystem.data.strategy.currentOperation===null''', timeout=remaining())
    report['nativeC12Observations'] = checkpoints


source_start = manifest()
(output / 'runtime-source-start-v163.json').write_text(json.dumps(source_start, indent=2))
script = """import{createDefaultSave}from'./src/save.js';const s=createDefaultSave();s.needsPlayerCreationV84=false;s.player.name='QA Lethe V163';s.strategy.plannedCampaignId='special-c12-horde';s.worldId='world-05-lethe';s.scene='hub';s.settings.reducedMotion=false;console.log(JSON.stringify(s));"""
raw = subprocess.run(['node', '--input-type=module', '-e', script], cwd=repo, capture_output=True, text=True, check=True).stdout.encode()
(output / 'disclosed-unplayed-lethe-profile.json').write_bytes(raw)
report['fixtureSha256'] = hashlib.sha256(raw).hexdigest()

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, **({'executable_path': os.environ['ATF_CHROMIUM_EXECUTABLE']} if os.environ.get('ATF_CHROMIUM_EXECUTABLE') else {}))
    context = browser.new_context(viewport={'width': 1600, 'height': 1000}, service_workers='block')
    page = context.new_page()
    page.set_default_timeout(30000)
    page.on('pageerror', lambda e: report['pageErrors'].append(str(e)))
    page.on('requestfailed', lambda r: report['requestFailures'].append({'url': r.url, 'failure': r.failure}))
    page.on('response', lambda r: report['httpErrors'].append({'url': r.url, 'status': r.status}) if r.status >= 400 else None)
    page.on('dialog', lambda d: d.accept())
    try:
        phase('native unplayed Dossier and plan ownership')
        page.goto(args.base.rstrip('/') + '/tantalus/', wait_until='domcontentloaded')
        page.locator('#title-start').click(timeout=45000)
        page.locator('#title-options').click()
        page.locator('#save-import').set_input_files({'name': 'unplayed-lethe.json', 'mimeType': 'application/json', 'buffer': raw})
        page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Lethe V163'")
        open_plan(page)
        check('four original chapter cards begin without fabricated progress', page.locator('[data-lethe-chapter]').count() == 4 and page.locator('[data-lethe-chapter-count]').get_attribute('data-lethe-chapter-count') == '0')
        capture(page, '01-dossier-unplayed.png', '[data-lethe-continuity]')
        before_plan = observed(page)['save']
        page.locator('[data-lethe-plan="special-c12-horde"]').click()
        after_plan = observed(page)['save']
        expected_plan = json.loads(json.dumps(before_plan)); expected_plan['strategy']['plannedCampaignId'] = 'special-c12-horde'
        check('chapter preparation selects only the existing native plan', protected(after_plan) == protected(expected_plan) and after_plan['strategy']['currentOperation'] is None)

        phase('C12 authored choice and actual insertion pause/reload')
        page.locator('#operation-launch').click()
        reminder = page.locator('dialog.content-scene-v188[open]')
        reminder.wait_for(state='visible')
        departure_choice = {
            'title': reminder.locator('h2').inner_text(),
            'text': reminder.locator('p[aria-live="polite"]').inner_text(),
            'armory': reminder.locator('[data-content-choice-v188="armory"]').inner_text(),
            'depart': reminder.locator('[data-content-choice-v188="depart"]').inner_text(),
            'choice': 'depart', 'method': 'native button click'
        }
        check('first C12 departure presents the exact native Velez loadout reminder',
              departure_choice['title'] == 'Sergent Velez · avant le départ'
              and departure_choice['text'] == '« Echo-9, vous descendez au pistolet ? Le M41A est dans votre dotation. Passez à l’armurerie et prenez-le en main avant de monter dans le dropship. Après, c’est votre peau. »'
              and departure_choice['armory'] == 'PASSER À L’ARMURERIE'
              and departure_choice['depart'] == 'PARTIR AINSI')
        reminder.get_by_role('button', name='PARTIR AINSI', exact=True).click()
        reminder.wait_for(state='detached')
        report['departureChoices'] = [departure_choice]
        page.locator('#mission-insertion-v62').wait_for(state='visible')
        capture(page, '02-c12-authored-briefing.png', '#mission-insertion-v62')
        advance_to(page, 'preparation')
        before_choice = observed(page)['save']
        page.locator('[data-story-protocol="lift-review"]').click()
        selected = observed(page)['save']
        payload = next(p for p in selected['strategy']['currentOperation']['insertionState']['phases'] if p['kind'] == 'preparation')['payload']['letheStoryV163']
        check('preparation stores only its explicit reading protocol without changing rewards', payload['protocolId'] == 'lift-review' and selected['galaxy'] == before_choice['galaxy'] and selected['clock'] == before_choice['clock'])
        page.locator('[data-insertion-action="pause"]').click()
        paused = observed(page)['save']
        page.reload(wait_until='domcontentloaded'); continue_profile(page); open_plan(page)
        page.locator('#operation-launch').click()
        page.locator('[data-insertion-action="resume"]').click()
        resumed = observed(page)['save']
        check('reload restores the same insertion phase, choice, operation and strategic payment', page.locator('[data-story-protocol="lift-review"]').get_attribute('aria-pressed') == 'true' and resumed['strategy']['currentOperation']['id'] == paused['strategy']['currentOperation']['id'] and resumed['galaxy'] == paused['galaxy'] and resumed['clock'] == paused['clock'])
        capture(page, '03-c12-preparation-resumed.png', '#mission-insertion-v62')
        verify_insertion_layout(page, 'c12-preparation-resumed')
        start_runtime(page, 'special-c12-horde')
        complete_c12(page)
        victory = observed(page)['save']
        check('real C12 controls and sas extraction persist one native confirmed return', victory['strategy']['lastOperation']['success'] is True and victory['strategy']['lastOperation']['campaignId'] == 'special-c12-horde' and victory['letheContinuityV163']['chapters']['c12']['firstSuccess']['operationId'] == victory['strategy']['lastOperation']['id'])
        capture(page, '05-c12-native-extracted.png')
        page.locator('#retreat-mission').click(); open_plan(page)
        check('only C12 is confirmed after its genuine native return', page.locator('[data-lethe-chapter-count]').get_attribute('data-lethe-chapter-count') == '1' and page.locator('[data-lethe-chapter="c12"]').get_attribute('data-complete') == 'true')
        page.locator('[data-lethe-chapter="c12"] summary').click()
        capture(page, '06-c12-return-dossier.png', '[data-lethe-continuity]')
        before_questions = observed(page)['save']
        for topic in ['objective', 'conduct', 'return', 'objective', 'conduct', 'return']:
            button = page.locator(f'[data-lethe-chapter="c12"] [data-lethe-review="{topic}"]')
            button.click()
            check('native question ' + topic + ' preserves focus, payment and operation facts',
                  page.evaluate('topic=>document.activeElement?.isConnected&&document.activeElement.dataset.letheReview===topic', topic)
                  and question_protected(observed(page)['save']) == question_protected(before_questions))
        read_save = observed(page)['save']
        check('three explicit question topics are recorded without an automatic reading', read_save['letheContinuityV163']['chapters']['c12']['latestReturn']['readTopics'] == ['objective', 'conduct', 'return'])
        page.reload(wait_until='domcontentloaded'); continue_profile(page); open_plan(page)
        reloaded = observed(page)['save']
        check('notebook, native receipt and economy survive a real profile reload', reloaded['letheContinuityV163'] == read_save['letheContinuityV163'] and reloaded['galaxy'] == read_save['galaxy'] and reloaded['clock'] == read_save['clock'] and reloaded['strategy']['lastOperation']['id'] == read_save['strategy']['lastOperation']['id'])

        phase('Cocon native opening, partial return and genuine older checkpoint compatibility')
        page.locator('[data-lethe-plan="special-black-cocoon"]').click(); page.locator('#operation-launch').click()
        page.locator('#mission-insertion-v62').wait_for(state='visible')
        capture(page, '07-cocoon-authored-briefing.png', '#mission-insertion-v62')
        advance_to(page, 'preparation'); page.locator('[data-story-protocol="quarantine-review"]').click()
        start_runtime(page, 'special-black-cocoon')
        hold_until(page, 'KeyE', '()=>__ATF_GAME__.blackCocoonV121.freed===true', 90000)
        page.locator('#mission-save-v160').click()
        mid = observed(page)['save']
        check('legacy fixture basis is an actual native freed Cocon checkpoint', mid['strategy']['currentOperation']['resumeState']['specialOperation']['blackCocoonV121']['freed'] is True)
        capture(page, '08-cocoon-native-release.png')
        page.locator('#retreat-mission').click(); open_plan(page)
        retreat = observed(page)['save']
        check('Cocon retreat keeps C12 confirmed, records partial facts and never certifies quarantine', retreat['letheContinuityV163']['chapters']['c12']['firstSuccess'] is not None and retreat['letheContinuityV163']['chapters']['cocoon']['firstSuccess'] is None and retreat['letheContinuityV163']['chapters']['cocoon']['latestReturn']['summary']['freed'] is True and retreat['letheContinuityV163']['chapters']['cocoon']['latestReturn']['summary']['quarantineComplete'] is False)
        legacy = json.loads(json.dumps(mid)); legacy['strategy']['currentOperation']['insertionState'] = None; legacy['player']['name'] = 'QA Lethe native legacy V163'
        legacy_raw = json.dumps(legacy).encode(); (output / 'disclosed-legacy-from-native-cocoon-save.json').write_bytes(legacy_raw)
        report['legacyFixtureSha256'] = hashlib.sha256(legacy_raw).hexdigest()
        import_profile(page, legacy_raw, 'legacy-native-cocoon.json'); open_plan(page); page.locator('#operation-launch').click()
        page.wait_for_function('()=>__ATF_GAME__.running&&__ATF_GAME__.isBlackCocoonV121?.()&&!document.querySelector("#mission-runtime-v62").hidden')
        legacy_state = observed(page)
        check('an older saved Cocon level bypasses the new opening and preserves its exact operation ownership', not legacy_state['insertionVisible'] and legacy_state['save']['strategy']['currentOperation']['insertionState'] is None and legacy_state['save']['strategy']['currentOperation']['id'] == mid['strategy']['currentOperation']['id'] and legacy_state['cocoon']['freed'] is True and abs(legacy_state['player']['x'] - mid['strategy']['currentOperation']['resumeState']['player']['x']) < 5)
        capture(page, '09-cocoon-native-legacy-resume.png')
        cinematic = page.locator('.cinematic-v188[role="dialog"]')
        cinematic.wait_for(state='visible')
        cinematic_choice = {
            'title': cinematic.get_attribute('aria-label'),
            'control': cinematic.locator('.cinematic-skip-v188').inner_text(),
            'choice': 'skip', 'method': 'native displayed cinematic button'
        }
        check('legacy Cocon resume presents its exact authored last-images cinematic',
              cinematic_choice['title'] == 'Les dernières images'
              and cinematic_choice['control'] == 'PASSER (ÉCHAP)')
        cinematic.get_by_role('button', name='PASSER (ÉCHAP)', exact=True).click()
        cinematic.wait_for(state='detached')
        report['cinematicChoices'] = [cinematic_choice]
        page.locator('#retreat-mission').click(); open_plan(page)
        check('legacy partial return cannot repay the previous C12 victory or become a full Cocon return', observed(page)['save']['letheContinuityV163']['chapters']['c12']['firstSuccess']['operationId'] == read_save['strategy']['lastOperation']['id'] and observed(page)['save']['letheContinuityV163']['chapters']['cocoon']['firstSuccess'] is None)
        capture(page, '10-dossier-retained-after-legacy-return.png', '[data-lethe-continuity]')
        check('native journey has no JavaScript exception or failed application request', not report['pageErrors'] and not report['httpErrors'] and not [r for r in report['requestFailures'] if r['failure'] != 'net::ERR_ABORTED'])
        report['status'] = 'passed'
    except Exception as error:
        report['status'] = 'failed'; report['error'] = str(error)
        try:
            page.screenshot(path=str(output / 'failure.png'), full_page=True)
            report['captures'].append('failure.png')
            (output / 'failure-state.json').write_text(json.dumps(observed(page), indent=2))
        except Exception:
            pass
        raise
    finally:
        source_end = manifest(); (output / 'runtime-source-end-v163.json').write_text(json.dumps(source_end, indent=2))
        report['sourceUnchanged'] = source_start == source_end
        (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
        browser.close()
if not report['sourceUnchanged']:
    raise SystemExit('Runtime or QA source changed during this journey.')

"""Observe the local source UI with a completed-onboarding save and flat Forge map.
No run-time injection or actor manipulation. Uses a fresh browser profile per pair.
"""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright


repo = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--base', default='http://127.0.0.1:4173')
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--only', choices=['survey', 'boiler', 'rescue', 'relay'], help='Replay one ensemble in isolation')
args = parser.parse_args()
assert urlparse(args.base).hostname in ['localhost', '127.0.0.1', '::1']
output = args.output.resolve()
if output == repo or repo in output.parents or output.exists() and any(output.iterdir()):
    parser.error('Choose an empty output directory outside the repository.')
output.mkdir(exist_ok=True, parents=True)
report = {'scope': 'local working tree, service workers blocked, no human or source-fidelity approval',
          'setup': 'imported default save with completed onboarding, coop on, J1 packed outfits, J2 unpacked, reduced motion for boiler and relay, flat Forge floor',
          'captures': {}, 'states': {}, 'errors': []}
fixture = subprocess.check_output(['node', '--input-type=module', '-e', """
import { createDefaultSave } from './src/save.js';
import { createPlayerOnboardingV84, normalizePlayerOnboardingV84 } from './src/player-onboarding-v84.js';
import { PLAYER_ENSEMBLE_PRESETS_PASS15 } from './src/player-ensembles-pass15.js';
const s = createDefaultSave();
s.needsPlayerCreationV84 = false;
s.scene = 'hub';
s.player.name = 'QA Tenues';
s.onboardingV84 = normalizePlayerOnboardingV84({
  ...createPlayerOnboardingV84({ name: s.player.name, callsign: 'QUART' }), phase: 'complete' });
s.settings.coop = true;
s.settings.reducedMotion = true;
console.log(JSON.stringify({initial:s, ensembles:PLAYER_ENSEMBLE_PRESETS_PASS15.filter(k=>k.slots.back), partners:PLAYER_ENSEMBLE_PRESETS_PASS15.filter(k=>!k.slots.back)}));
"""], cwd=repo)
setup = json.loads(fixture)
plan = {'schema': 2, 'kind': 'mission', 'name': 'QA tenues', 'size': [48, 18],
        'tiles': [{'position': str(x) + ':16', 'type': 'floor'} for x in range(48)] +
                 [{'position': '2:15', 'type': 'spawn'}, {'position': '46:15', 'type': 'objective'},
                  {'position': '4:15', 'type': 'terminal'}]}
(output / 'fixtures.json').write_text(json.dumps({'setup': setup, 'plan': plan}, ensure_ascii=False))


def open_view(page, view):
    if view != 'hub' and page.locator('#exit-hub').is_visible():
        page.locator('#exit-hub').click()
    toggle = page.locator('#menu-toggle')
    if toggle.is_visible() and 'open' not in page.locator('.rail').get_attribute('class').split():
        toggle.click()
    page.locator('[data-view="' + view + '"]').click()


def capture(name, data):
    assert data.startswith(b'\x89PNG\r\n\x1a\n')
    (output / name).write_bytes(data)
    report['captures'][name] = hashlib.sha256(data).hexdigest()


def selection(page, owner='player'):
    return page.evaluate('''owner=>__ATF_V51__.saveSystem.data.player[
      owner === "player" ? "appearanceV126" : "coopAppearanceV126"].slots''', owner)


def canvas_bytes(canvas):
    return base64.b64decode(canvas.evaluate("c=>c.toDataURL('image/png').split(',')[1]"))


def crew(page, kit):
    open_view(page, 'crew')
    page.locator('[data-costume-filter="query"]').fill('')
    page.locator('[data-costume-filter="availability"]').select_option('ensemble')
    assert page.locator('[data-archive-costume]').count() == 4
    page.locator('[data-costume-filter="query"]').fill(kit['name'].split(' · ')[0])
    card = page.locator('[data-archive-costume="' + kit['archiveId'] + '"]')
    assert card.locator('[data-costume-id]').count() == 0
    card.locator('aside').scroll_into_view_if_needed()
    if kit['key'] == 'boiler':
        card.locator('[data-ensemble-steward-pass13]').check()
    card.locator('[data-ensemble-head-pass15]').check()
    assert card.locator('[data-ensemble-alternate-pass14]').is_checked()
    card.locator('[data-ensemble-alternate-pass14]').uncheck()
    assert not card.locator('[data-ensemble-head-pass15]').is_checked()
    card.locator('[data-ensemble-head-pass15]').check()
    if kit['key'] == 'boiler':
        assert not card.locator('[data-ensemble-steward-pass13]').is_checked()
    card.locator('[data-ensemble-field-pass13]').set_checked(bool(kit['slots']['back']))
    assert card.locator('[data-ensemble-name-pass14]').text_content() == kit['name']
    return card


def poses(page, card, kit):
    key = kit['key']
    card.locator('summary').click()
    assert card.locator('details p').count() >= 2
    card.locator('aside').scroll_into_view_if_needed()
    pose = card.locator('[data-ensemble-pose-pass12]')
    facing = card.locator('[data-ensemble-facing-pass12]')
    modes = pose.locator('option').evaluate_all('nodes => nodes.map(n=>n.value)')
    assert len(modes) == 14
    assert modes[8:] == ['run', 'crouch-walk', 'jump', 'climb-hold', 'downed', 'death']
    player = card.locator('[data-ensemble-play-pass13]')
    slider = card.locator('[data-ensemble-time-pass13]')
    pose.select_option('walk')
    layer = 'canvas[data-ensemble-preset-pass13="' + kit['id'] + '"]'
    snapshots = []
    for sample in ['0.1', '0.45', '0.85']:
        slider.fill(sample)
        canvas = card.locator(layer + '[data-ensemble-seconds-pass13="' + sample + '"]')
        snapshots.append(canvas_bytes(canvas))
        capture(key + '-step-' + sample + '.png', snapshots[-1])
    assert len(set(snapshots)) == 3
    if key in ['boiler', 'relay']:
        assert player.is_disabled()
    else:
        player.click()
        moving = card.locator(layer + ':not([data-ensemble-seconds-pass13])')
        moving.wait_for()
        initial = canvas_bytes(moving)
        page.wait_for_timeout(180)
        assert canvas_bytes(moving) != initial
        player.click()
        assert player.get_attribute('aria-pressed') == 'false'
        paused = canvas_bytes(moving)
        page.wait_for_timeout(180)
        assert canvas_bytes(moving) == paused
    hashes = set()
    for mode in modes:
        pose.select_option(mode)
        for sign in ['1', '-1']:
            facing.select_option(sign)
            canvas = card.locator('canvas[data-ensemble-preset-pass13="' + kit['id'] + '"]' +
                                  '[data-appearance-animation-v127="' + mode + '"]' +
                                  '[data-ensemble-direction-pass12="' + sign + '"]')
            name = key + '-' + mode + ('-right' if sign == '1' else '-left') + '.png'
            capture(name, canvas_bytes(canvas))
            assert report['captures'][name] not in hashes, name
            hashes.add(report['captures'][name])
    assert card.locator('canvas').count() == 1
    capture(key + '-card.png', card.locator('aside').screenshot())


def prepare(page, card, kit, owner):
    other = 'coop' if owner == 'player' else 'player'
    previous, unchanged = selection(page, owner), selection(page, other)
    action = 'data-costume-appearance-v129' if owner == 'player' else 'data-ensemble-coop-pass12'
    card.locator('[' + action + ']').click()
    choice = page.locator('[data-appearance-preset-v129="' + kit['id'] + '"]')
    choice.wait_for()
    assert choice.get_attribute('data-appearance-owner-v126') == owner
    assert choice.evaluate('b=>document.activeElement===b')
    assert selection(page, owner) == previous and selection(page, other) == unchanged
    choice.click()
    assert selection(page, owner) == kit['slots'] and selection(page, other) == unchanged


def coop_mission(page, kit, partner):
    canvas = page.locator('#game-canvas')
    page.wait_for_function("""()=> {
        const g=window.__ATF_GAME__;
        return g?.running && g.coopEnabled &&
          [g.player, g.coop].every(p=>p.grounded && p.playerAppearanceVisualV126?.drawn);
    }""")
    canvas.focus()
    for label, keys, sign in [('right', ['KeyD', 'KeyL'], 1), ('left', ['KeyA', 'KeyJ'], -1),
                               ('crouch', ['KeyS', 'KeyK'], 0)]:
        before = page.evaluate('()=>[__ATF_GAME__.player.x,__ATF_GAME__.coop.x]')
        for key in keys:
            page.keyboard.down(key)
        try:
            page.wait_for_function("""([before,sign])=>{
              const g=window.__ATF_GAME__;
              return [g.player,g.coop].every((p,i)=>p.playerAppearanceVisualV126?.drawn &&
                (sign ? sign*(p.x-before[i]) >= (sign===1 ? 90 : 36) : p.crouching));
            }""", arg=[before, sign])
            states = page.evaluate("""()=>{
              const g=window.__ATF_GAME__;
              return [g.player,g.coop].map(p=>{
                const v=p.playerAppearanceVisualV126;
                return {x:p.x,y:p.y,w:p.w,h:p.h,facing:p.facing,crouching:p.crouching,
                  selected:v.selected.slots, pieces:v.layers.filter(l=>['torso','arms','legs','back','helmet'].includes(l.slot))
                    .map(l=>[l.slot,l.itemId])};
              });
            }""")
            for state, outfit in zip(states, [kit, partner]):
                assert state['selected'] == outfit['slots'], state
                assert [state['w'], state['h']] == [42, 92], state
                for slot in ['torso', 'arms', 'legs', 'back', 'helmet']:
                    if outfit['slots'][slot]:
                        assert [slot, outfit['slots'][slot]] in state['pieces'], state
                    else:
                        assert all(name != slot for name, _ in state['pieces']), state
            name = kit['key'] + '-' + partner['key'] + '-' + label
            report['states'][name] = states
            capture(name + '.png', canvas_bytes(canvas))
        finally:
            for key in keys:
                page.keyboard.up(key)
        page.wait_for_function("""()=>[__ATF_GAME__.player,__ATF_GAME__.coop]
          .every(p=>Math.abs(p.vx)<1 && p.grounded && !p.crouching)""")


def run(page, kit, partner):
    key = kit['key']
    print(key, 'import', flush=True)
    page.on('pageerror', lambda error: report['errors'].append(str(error)))
    page.on('response', lambda r: report['errors'].append([r.status, r.url]) if r.status >= 400 else None)
    page.on('dialog', lambda d: d.accept())
    page.goto(args.base, wait_until='domcontentloaded')
    page.locator('#title-start').click()
    page.locator('#title-options').click()
    setup['initial']['settings']['reducedMotion'] = key in ['boiler', 'relay']
    page.locator('#save-import').set_input_files({'name': 'qa.json', 'mimeType': 'application/json',
                                                'buffer': json.dumps(setup['initial']).encode()})
    page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Tenues'")
    print(key, 'poses', flush=True)
    card = crew(page, kit)
    before = [selection(page, owner) for owner in ['player', 'coop']]
    poses(page, card, kit)
    assert before == [selection(page, owner) for owner in ['player', 'coop']]
    print(key, 'prepare', flush=True)
    prepare(page, card, kit, 'player')
    prepare(page, crew(page, partner), partner, 'coop')
    print(key, 'reload', flush=True)
    page.reload(wait_until='domcontentloaded')
    page.locator('#title-start').click()
    page.locator('#title-continue').click()
    page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Tenues'")
    assert selection(page) == kit['slots'] and selection(page, 'coop') == partner['slots']
    print(key, 'prepared pieces', flush=True)
    page.locator('#hub-canvas').wait_for(state='visible')
    for outfit, owner in [(kit, 'player'), (partner, 'coop')]:
        slot = crew(page, outfit).locator('[data-prepared-pass12="' + owner + '"]')
        assert slot.inner_text() == outfit['name']
    open_view(page, 'armory')
    page.locator('#return-title').click()
    page.locator('#title-start').click()
    page.locator('#title-forge').click()
    print(key, 'mission', flush=True)
    page.locator('#editor-import').set_input_files({'name': 'floor.json', 'mimeType': 'application/json',
                                                  'buffer': json.dumps(plan).encode()})
    page.wait_for_function("()=>document.querySelector('#editor-import').value===''")
    page.locator('#editor-play').click()
    coop_mission(page, kit, partner)


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
    report['chromium'] = browser.version
    kits = setup['ensembles']
    for i, kit in enumerate(kits):
        if args.only and kit['key'] != args.only:
            continue
        ctx = browser.new_context(viewport={'width': 1600, 'height': 1000}, service_workers='block')
        page = ctx.new_page()
        page.set_default_timeout(240000)
        try:
            run(page, kit, setup['partners'][(i + 1) % len(kits)])
        except Exception:
            page.screenshot(path=str(output / 'failure.png'))
            print(page.evaluate('''()=>{
              const g=window.__ATF_GAME__;
              return [g?.running,g?.coopEnabled,[g?.player,g?.coop].map(p=>
                p && [p.x,p.y,p.vx,p.grounded,p.crouching,p.playerAppearanceVisualV126?.drawn])];
            }'''))
            raise
        finally:
            ctx.close()
            (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    browser.close()
    assert not report['errors'], report['errors']
    print(len(report['states']), 'paired movement observations and', len(report['captures']), 'captures')

"""Observe the local source UI with a completed-onboarding save and flat Forge map.
No run-time injection or actor manipulation. Uses a fresh browser profile per outfit.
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
parser.add_argument('--only', choices=['watch', 'liaison', 'specialist', 'technician'], help='Replay one ensemble in isolation')
args = parser.parse_args()
assert urlparse(args.base).hostname in ['localhost', '127.0.0.1', '::1']
output = args.output.resolve()
if output == repo or repo in output.parents or output.exists() and any(output.iterdir()):
    parser.error('Choose an empty output directory outside the repository.')
output.mkdir(exist_ok=True, parents=True)
report = {'scope': 'local working tree, service workers blocked, no human or source-fidelity approval',
          'setup': 'imported default save with completed onboarding, coop off and reduced motion on, flat Forge floor',
          'captures': {}, 'states': {}, 'errors': []}
fixture = subprocess.check_output(['node', '--input-type=module', '-e', """
import { createDefaultSave } from './src/save.js';
import { createPlayerOnboardingV84, normalizePlayerOnboardingV84 } from './src/player-onboarding-v84.js';
import { PLAYER_ENSEMBLE_PRESETS_PASS11 } from './src/player-ensembles-pass11.js';
const s = createDefaultSave();
s.needsPlayerCreationV84 = false;
s.scene = 'hub';
s.player.name = 'QA Tenues';
s.onboardingV84 = normalizePlayerOnboardingV84({
  ...createPlayerOnboardingV84({ name: s.player.name, callsign: 'QUART' }), phase: 'complete' });
s.settings.coop = false;
s.settings.reducedMotion = true;
console.log(JSON.stringify({initial:s, ensembles:PLAYER_ENSEMBLE_PRESETS_PASS11}));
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


def walk(page, surface, kit):
    key = kit['key'] + '-' + surface
    canvas = page.locator('#' + ('hub' if surface == 'hub' else 'game') + '-canvas')
    engine = '__ATF_HUB__' if surface == 'hub' else '__ATF_GAME__'
    page.wait_for_function('k=>window[k]?.running && window[k].player?.playerAppearanceVisualV126?.drawn', arg=engine)
    start = page.evaluate('k=>window[k].player.x', engine)
    canvas.focus()
    for control, sign, distance in [('KeyD', 1, 80), ('KeyA', -1, 12)]:
        page.keyboard.down(control)
        try:
            page.wait_for_function('([k,s,x])=>s*(window[k].player.x-x)>=0', arg=[engine, sign, start + distance])
        finally:
            page.keyboard.up(control)
        page.wait_for_function('k=>Math.abs(window[k].player.vx)<1 && window[k].player.playerAppearanceVisualV126.drawn', arg=engine)
        state = page.evaluate("""k=>{
          const p=window[k].player,v=p.playerAppearanceVisualV126;
          return {x:p.x,y:p.y,w:p.w,h:p.h,facing:p.facing,selected:v.selected.slots,
            pieces:v.layers.filter(l=>['torso','arms','legs'].includes(l.slot)).map(l=>[l.slot,l.itemId])};
        }""", engine)
        assert state['selected'] == kit['slots'], state
        assert [state['w'], state['h']] == [44 if surface == 'hub' else 42, 92], state
        for slot in ['torso', 'arms', 'legs']:
            assert [slot, kit['slots'][slot]] in state['pieces'], state
        if surface == 'hub':
            assert state['facing'] == sign, state
        label = key + ('-right' if sign == 1 else '-left')
        report['states'][label] = state
        capture(label + '.png', canvas_bytes(canvas))


def run(page, kit, partner):
    key = kit['key']
    print(key, 'import', flush=True)
    page.on('pageerror', lambda error: report['errors'].append(str(error)))
    page.on('response', lambda r: report['errors'].append([r.status, r.url]) if r.status >= 400 else None)
    page.on('dialog', lambda d: d.accept())
    page.goto(args.base, wait_until='domcontentloaded')
    page.locator('#title-start').click()
    page.locator('#title-options').click()
    page.locator('#save-import').set_input_files({'name': 'qa.json', 'mimeType': 'application/json',
                                                'buffer': json.dumps(setup['initial']).encode()})
    page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Tenues'")
    before = selection(page)
    open_view(page, 'crew')
    page.locator('[data-costume-filter="query"]').fill(kit['name'])
    card = page.locator('[data-archive-costume="' + kit['archiveId'] + '"]')
    card.locator('aside').scroll_into_view_if_needed()
    image = card.locator('canvas[data-ensemble-pass11="' + kit['id'] + '"]')
    image.wait_for()
    assert card.locator('[data-costume-id]').count() == 0
    capture(key + '-archive.png', canvas_bytes(image))
    capture(key + '-card.png', card.locator('aside').screenshot())
    print(key, 'armory', flush=True)
    card.locator('[data-costume-appearance-v129="' + kit['id'] + '"]').click()
    button = page.locator('[data-appearance-preset-v129="' + kit['id'] + '"]')
    button.wait_for()
    assert button.evaluate('b=>document.activeElement===b') and selection(page) == before
    button.click()
    assert selection(page) == kit['slots']
    for owner in ['coop', 'player']:
        page.locator('.appearance-owners-v126 [data-appearance-owner-v126="' + owner + '"]').click()
        if owner == 'coop':
            page.locator('[data-appearance-preset-v129="' + partner['id'] + '"]').click()
        assert selection(page, 'coop') == partner['slots']
        assert selection(page) == kit['slots']
    preview = page.locator('#player-appearance-preview-v126')
    for animation in ['idle', 'walk', 'crouch', 'climb-up']:
        page.locator('#player-appearance-animation-v127').select_option(animation)
        for facing in [1, -1]:
            page.locator('[data-appearance-facing-v126="' + str(facing) + '"]').click()
            page.wait_for_function("""a=>{
              const d=document.querySelector('#player-appearance-preview-v126')?.dataset;
              return d?.appearanceReadyV126==='true' && d.appearanceAnimationV127===a;
            }""", arg=animation)
            capture(key + '-' + animation + ('-right' if facing == 1 else '-left') + '.png', canvas_bytes(preview))
    print(key, 'reload', flush=True)
    page.reload(wait_until='domcontentloaded')
    page.locator('#title-start').click()
    page.locator('#title-continue').click()
    page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Tenues'")
    assert selection(page) == kit['slots'] and selection(page, 'coop') == partner['slots']
    print(key, 'hub', flush=True)
    page.locator('#hub-canvas').wait_for(state='visible')
    walk(page, 'hub', kit)
    open_view(page, 'armory')
    page.locator('#return-title').click()
    page.locator('#title-start').click()
    page.locator('#title-forge').click()
    print(key, 'mission', flush=True)
    page.locator('#editor-import').set_input_files({'name': 'floor.json', 'mimeType': 'application/json',
                                                  'buffer': json.dumps(plan).encode()})
    page.wait_for_function("()=>document.querySelector('#editor-import').value===''")
    page.locator('#editor-play').click()
    walk(page, 'mission', kit)


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
    report['chromium'] = browser.version
    kits = setup['ensembles']
    for i, kit in enumerate(kits):
        if args.only and kit['key'] != args.only:
            continue
        ctx = browser.new_context(viewport={'width': 1600, 'height': 1000}, service_workers='block')
        page = ctx.new_page()
        page.set_default_timeout(90000)
        try:
            run(page, kit, kits[(i + 1) % len(kits)])
        except Exception:
            page.screenshot(path=str(output / 'failure.png'))
            raise
        finally:
            ctx.close()
            (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    browser.close()
    assert not report['errors'], report['errors']
    print(len(report['states']), 'movement observations and', len(report['captures']), 'captures')

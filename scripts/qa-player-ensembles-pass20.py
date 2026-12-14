"""Compare the Tantalus presets in the actual archive UI and follow selection to the armory.
Run against a local static server with a fresh profile per viewport.
"""
import argparse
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
args = parser.parse_args()
assert urlparse(args.base).hostname in ['localhost', '127.0.0.1', '::1']
output = args.output.resolve()
if output == repo or repo in output.parents or output.exists() and any(output.iterdir()):
    parser.error('Choose an empty output directory outside the repository.')
output.mkdir(exist_ok=True, parents=True)
report = {'scope': 'local working tree, service workers blocked, no human or source-fidelity approval',
          'setup': 'imported default save with completed onboarding, coop on and reduced motion on',
          'captures': {}, 'states': {}, 'errors': []}
fixture = subprocess.check_output(['node', '--input-type=module', '-e', """
import { createDefaultSave } from './src/save.js';
import { createPlayerOnboardingV84, normalizePlayerOnboardingV84 } from './src/player-onboarding-v84.js';
import { PLAYER_ENSEMBLE_PRESETS_PASS11 } from './src/player-ensembles-pass11.js';
import { ensembleChoicesPass20 } from './src/player-ensembles-pass20.js';
const s = createDefaultSave();
s.needsPlayerCreationV84 = false;
s.scene = 'hub';
s.player.name = 'QA Tenues';
s.onboardingV84 = normalizePlayerOnboardingV84({
  ...createPlayerOnboardingV84({ name: s.player.name, callsign: 'QUART' }), phase: 'complete' });
s.settings.coop = true;
s.settings.reducedMotion = true;
console.log(JSON.stringify({initial:s, ensembles:PLAYER_ENSEMBLE_PRESETS_PASS11.map(kit=>({...kit,
  variants:ensembleChoicesPass20(kit.archiveId).map(({preset})=>preset) }))}));
"""], cwd=repo)
setup = json.loads(fixture)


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


def crew(page, kit):
    open_view(page, 'crew')
    page.locator('[data-costume-filter="query"]').fill('')
    page.locator('[data-costume-filter="availability"]').select_option('ensemble')
    assert page.locator('[data-archive-costume]').count() == 4
    page.locator('[data-costume-filter="query"]').fill(kit['name'])
    card = page.locator('[data-archive-costume="' + kit['archiveId'] + '"]')
    assert card.locator('[data-costume-id]').count() == 0
    card.locator('aside').scroll_into_view_if_needed()
    return card


def load(page):
    page.set_default_timeout(60000)
    page.on('pageerror', lambda error: report['errors'].append(str(error)))
    page.on('response', lambda res: report['errors'].append([res.status, res.url]) if res.status >= 400 else None)
    page.on('dialog', lambda d: d.accept())
    page.goto(args.base, wait_until='domcontentloaded')
    page.locator('#title-start').click()
    page.locator('#title-options').click()
    page.locator('#save-import').set_input_files({'name': 'qa.json', 'mimeType': 'application/json',
                                                  'buffer': json.dumps(setup['initial']).encode()})
    page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Tenues'")


def pair(dialog, left, right, pose, sign, seconds):
    for variant in (left, right):
        dialog.locator('canvas[data-preset="' + variant['id'] + '"][data-appearance-animation-v127="' + pose +
                       '"][data-direction="' + sign + '"][data-instant="' + seconds +
                       '"][data-appearance-ready-v126=true]').first.wait_for(timeout=10000)
    assert dialog.locator('canvas').count() == 2
    assert dialog.locator('canvas').evaluate_all('''nodes => {
      const [a,b] = nodes.map(node=>node.toDataURL());
      return (a === b) === (nodes[0].dataset.preset === nodes[1].dataset.preset);
    }''')
    assert dialog.evaluate("""d=>d.scrollWidth <= d.clientWidth + 1 && d.getBoundingClientRect().left >= 0 &&
      d.getBoundingClientRect().right <= innerWidth && [...d.querySelectorAll('button,select,input')].every(n=>
        n.getBoundingClientRect().height >= 43)""")


def check(page, platform, kit, owner):
    print(platform, kit['key'], flush=True)
    card = crew(page, kit)
    assert card.locator('aside').evaluate("""a=> {
      const range = a.querySelector('input[type=range]').getBoundingClientRect();
      const play = a.querySelector('[data-ensemble-play-pass13]').getBoundingClientRect();
      return (range.right <= play.left || range.bottom <= play.top) &&
        [...a.querySelectorAll('input[type=checkbox]')].every(i=>i.getBoundingClientRect().width <= 28);
    }""")
    variants = kit['variants']
    before = [selection(page, player) for player in ['player', 'coop']]
    trigger = card.locator('[data-compare-pass20]')
    dialog = page.locator('dialog.ensemble-compare-pass20[open]')
    trigger.click()
    dialog.wait_for()
    assert dialog.locator('[data-choice=A] option').count() == len(variants)
    assert dialog.locator('[data-pose] option').count() == 14
    pair(dialog, variants[0], variants[-1], 'idle', '1', '0.4')
    page.keyboard.press('Escape')
    dialog.wait_for(state='detached')
    assert trigger.evaluate('e=>document.activeElement===e')
    trigger.click()
    motion = 'crouch-walk' if platform == 'desktop' else 'climb-up'
    sign = '-1' if platform == 'desktop' else '1'
    dialog.locator('[data-pose]').select_option(motion)
    dialog.locator('[data-facing]').select_option(sign)
    time = dialog.locator('input[type=range]')
    time.focus()
    time.press('ArrowRight')
    seconds = time.input_value()
    assert seconds == ('0.4' if platform == 'desktop' else '0.6')
    for variant in variants:
        dialog.locator('[data-choice=B]').select_option(variant['id'])
        pair(dialog, variants[0], variant, motion, sign, seconds)
        report['states'][platform + '/' + variant['id']] = [motion, sign, seconds]
    assert before == [selection(page, player) for player in ['player', 'coop']]
    # For the liaison dossier, retain Intendance in one view and a headdress in the other.
    a = variants[4]
    b = variants[-1]
    if platform == 'mobile':
        dialog.locator('[data-choice=A]').select_option(a['id'])
        pair(dialog, a, b, motion, sign, seconds)
    capture(platform + '-' + kit['key'] + '.png', dialog.screenshot())
    choice, chosen = ('B', b) if platform == 'desktop' else ('A', a)
    dialog.locator('[data-pick=' + choice + ']').click()
    dialog.wait_for(state='detached')
    assert card.locator('[data-ensemble-name-pass14]').inner_text() == chosen['name']
    card.locator('canvas[data-ensemble-preset-pass13="' + chosen['id'] + '"][data-ensemble-direction-pass12="' +
                 sign + '"][data-ensemble-seconds-pass13="' + seconds + '"]').wait_for(timeout=15000)
    assert before == [selection(page, player) for player in ['player', 'coop']]
    action = 'data-costume-appearance-v129' if owner == 'player' else 'data-ensemble-coop-pass12'
    card.locator('[' + action + ']').click()
    target = page.locator('[data-appearance-preset-v129="' + chosen['id'] + '"]')
    target.wait_for()
    assert target.get_attribute('data-appearance-owner-v126') == owner
    assert target.evaluate('b=>document.activeElement===b')
    assert before == [selection(page, player) for player in ['player', 'coop']]
    target.click()
    assert selection(page, owner) == chosen['slots']
    other = 'coop' if owner == 'player' else 'player'
    assert selection(page, other) == before[1 if owner == 'player' else 0]
    report.setdefault('selected', {})[platform + '/' + kit['key']] = [owner, chosen['id']]


with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
    report['chromium'] = browser.version
    for platform, width, height in [('desktop', 1440, 1024), ('mobile', 390, 844)]:
        ctx = browser.new_context(viewport={'width': width, 'height': height},
                                  has_touch=platform == 'mobile', service_workers='block')
        page = ctx.new_page()
        try:
            load(page)
            for index, kit in enumerate(setup['ensembles']):
                check(page, platform, kit, 'player' if index % 2 == 0 else 'coop')
            before = [selection(page, player) for player in ['player', 'coop']]
            page.reload(wait_until='domcontentloaded')
            page.locator('#title-start').click()
            page.locator('#title-continue').click()
            assert before == [selection(page, player) for player in ['player', 'coop']]
        except Exception:
            page.screenshot(path=str(output / 'failure.png'))
            print(page.locator('dialog.ensemble-compare-pass20').all_inner_texts(), flush=True)
            raise
        finally:
            ctx.close()
            (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    browser.close()
    assert not report['errors'], report['errors']
    assert len(report['states']) == 50 and len(report['selected']) == 8 and len(report['captures']) == 8
    print('50 comparisons, 8 preparations, 2 reloads')

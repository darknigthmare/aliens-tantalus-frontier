"""Observe the local source UI with a completed-onboarding save and flat Forge map.
No run-time injection or actor manipulation. Uses a fresh browser profile per revision.
"""
import argparse
import base64
import hashlib
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import threading
from pathlib import Path
import subprocess
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright


repo = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--baseline', default='e957f9c6', help='Git revision of both pre-fix modules')
parser.add_argument('--only', choices=['before', 'after'])
args = parser.parse_args()
root = args.output.resolve()
if root == repo or repo in root.parents or root.exists() and any(root.iterdir()):
    parser.error('Choose an empty output directory outside the repository.')
root.mkdir(exist_ok=True, parents=True)
modules = ['src/player-locomotion-rig-v129.js', 'src/player-modular-rig-v126.js', 'src/player-posture-v188.js']
report = {'scope': 'Source, service workers disabled. Only the three rig modules change in the control.',
          'baseline': args.baseline, 'sources': {}, 'captures': {}, 'states': {}, 'errors': []}
fixture = subprocess.check_output(['node', '--input-type=module', '-e', """
import { createDefaultSave } from './src/save.js';
import { createPlayerOnboardingV84, normalizePlayerOnboardingV84 } from './src/player-onboarding-v84.js';
import { PLAYER_ENSEMBLE_PRESETS_PASS15 } from './src/player-ensembles-pass15.js';
import { equipPlayerAppearancePresetV129 } from './src/player-appearance-v126.js';
const s = createDefaultSave();
s.needsPlayerCreationV84 = false;
s.scene = 'hub';
s.player.name = 'QA Tenues';
s.onboardingV84 = normalizePlayerOnboardingV84({
  ...createPlayerOnboardingV84({ name: s.player.name, callsign: 'QUART' }), phase: 'complete' });
s.settings.coop = true;
s.settings.reducedMotion = false;
const pick = (key, pack) => PLAYER_ENSEMBLE_PRESETS_PASS15.find(k=>k.key===key && !!k.slots.back===pack);
const player = pick('rescue', true), coop = pick('relay', false);
for (const [owner, kit] of Object.entries({player, coop})) equipPlayerAppearancePresetV129(s, {owner, presetId:kit.id});
console.log(JSON.stringify({initial:s, player,coop}));
"""], cwd=repo)
setup = json.loads(fixture)
plan = {'schema': 2, 'kind': 'mission', 'name': 'QA tenues', 'size': [48, 18],
        'tiles': [{'position': str(x) + ':16', 'type': 'floor'} for x in range(48)] +
                 [{'position': '2:15', 'type': 'spawn'}, {'position': '46:15', 'type': 'objective'},
                  {'position': '4:15', 'type': 'terminal'}]}
(root / 'fixtures.json').write_text(json.dumps({'setup': setup, 'plan': plan}, ensure_ascii=False))


def open_view(page, view):
    if view != 'hub' and page.locator('#exit-hub').is_visible():
        page.locator('#exit-hub').click()
    toggle = page.locator('#menu-toggle')
    if toggle.is_visible() and 'open' not in page.locator('.rail').get_attribute('class').split():
        toggle.click()
    page.locator('[data-view="' + view + '"]').click()


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        resource = urlsplit(self.path).path
        if resource == '/preview.html' or resource in self.server.rig:
            self.send_response(200)
            self.send_header('Content-Type', 'text/html' if resource == '/preview.html' else 'text/javascript')
            data = self.server.rig.get(resource, b'<!doctype html><html lang="fr"><title>QA</title></html>')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        else:
            super().do_GET()

    def log_message(self, *args):
        pass


def capture(name, image):
    key = variant + '/' + name + '.png'
    data = base64.b64decode(image, validate=True)
    assert data.startswith(b'\x89PNG\r\n\x1a\n')
    (root / key).write_bytes(data)
    report['captures'][key] = hashlib.sha256(data).hexdigest()


def preview(page):
    page.goto(url + '/preview.html')
    page.evaluate("""async()=>{
      window.preview=(await import('/src/player-appearance-preview-v126.js')).createPlayerAppearancePreviewV126;
      window.kits=(await import('/src/player-ensembles-pass15.js')).PLAYER_ENSEMBLE_PRESETS_PASS15;
    }""")
    for key in ['rescue', 'relay', 'boiler', 'survey']:
        for facing, sign in [('left', -1), ('right', 1)]:
            for animation, time in [('crouch', 0), ('walk', .35)] + [('crouch-walk', t) for t in [.2, .25, .35, .4, .55]]:
                image = page.evaluate("""async ([key, facing, animation, stillSeconds])=>{
                  const c=document.createElement('canvas'); c.width=640; c.height=560;
                  const kit=kits.find(k=>k.key===key && !k.slots.back);
                  const api=preview(c,{appearance:{schema:126,slots:kit.slots},animation,facing,stillSeconds});
                  if (!await api.ready) throw Error(JSON.stringify(api.getSnapshot()));
                  const result=c.toDataURL('image/png').split(',')[1];
                  api.dispose();return result;
                }""", [key, sign, animation, time])
                capture(f'{key}-{facing}-{animation}-{time}', image)
        print(variant, 'preview', key, flush=True)


def mission(page):
    page.goto(url, wait_until='domcontentloaded')
    page.locator('#title-start').click()
    page.locator('#title-options').click()
    page.locator('#save-import').set_input_files({'name': 'qa.json', 'mimeType': 'application/json',
                                                  'buffer': json.dumps(setup['initial']).encode()})
    page.wait_for_function("()=>__ATF_V51__?.saveSystem.data.player.name==='QA Tenues'")
    open_view(page, 'armory')
    page.locator('#return-title').click()
    page.locator('#title-start').click()
    page.locator('#title-forge').click()
    page.locator('#editor-import').set_input_files({'name': 'floor.json', 'mimeType': 'application/json',
                                                    'buffer': json.dumps(plan).encode()})
    page.wait_for_function("()=>document.querySelector('#editor-import').value===''")
    page.locator('#editor-play').click()
    page.wait_for_function("""()=>{
      const g=window.__ATF_GAME__;
      return g?.running && g.coopEnabled && [g.player,g.coop].every(p=>p.grounded && p.playerAppearanceVisualV126?.drawn);
    }""")
    page.locator('#game-canvas').focus()
    for label, keys, sign, low, distance in [
            ('walk', ['KeyD', 'KeyL'], 1, False, 120),
            ('right', ['KeyS', 'KeyK', 'KeyD', 'KeyL'], 1, True, 54),
            ('left', ['KeyS', 'KeyK', 'KeyA', 'KeyJ'], -1, True, 54),
            ('rise', [], 0, False, 0)]:
        before = page.evaluate('()=>[__ATF_GAME__.player.x,__ATF_GAME__.coop.x]')
        for key in keys:
            page.keyboard.down(key)
        try:
            for checkpoint in ([distance, distance + 12, distance + 24] if low else [distance]):
                observed = page.wait_for_function("""([before,sign,low,distance])=>{
                  const g=__ATF_GAME__,pair=[g.player,g.coop];
                  if (!pair.every((p,i)=>p.playerAppearanceVisualV126?.drawn && p.grounded &&
                    !!p.crouching===low && (sign ? sign===p.facing && sign*p.vx>40 && sign*(p.x-before[i])>=distance
                    : Math.abs(p.vx)<1))) return false;
                  return { states:pair.map(p=>({x:p.x,y:p.y,w:p.w,h:p.h,facing:p.facing,crouching:p.crouching,
                    vx:p.vx,cycles:p.playerLocomotionStateV129?.cycles,gait:p.playerLocomotionStateV129?.gait,
                    selected:p.playerAppearanceVisualV126.selected.slots})),
                    image:document.querySelector('#game-canvas').toDataURL('image/png').split(',')[1] };
                }""", arg=[before, sign, low, checkpoint], timeout=30000).json_value()
                for state, owner in zip(observed['states'], ['player', 'coop']):
                    assert state['selected'] == setup[owner]['slots'], state
                    assert [state['w'], state['h']] == [42, 92], state
                name = f'mission-{label}-{checkpoint}'
                report['states'][variant + '/' + name] = observed['states']
                capture(name, observed['image'])
                print(variant, name, flush=True)
        finally:
            for key in reversed(keys):
                page.keyboard.up(key)
        page.wait_for_function("""()=>[__ATF_GAME__.player,__ATF_GAME__.coop]
          .every(p=>Math.abs(p.vx)<1 && p.grounded && !p.crouching)""")
        page.wait_for_timeout(350)


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(repo))) as server, sync_playwright() as pw:
    url = 'http://127.0.0.1:' + str(server.server_port)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    report['chromium'] = browser.version
    for variant in ([args.only] if args.only else ['before', 'after']):
        (root / variant).mkdir()
        server.rig = {'/' + name: subprocess.check_output(['git', 'show', args.baseline + ':' + name], cwd=repo)
                      if variant == 'before' else (repo / name).read_bytes() for name in modules}
        report['sources'][variant] = {name: hashlib.sha256(data).hexdigest() for name, data in server.rig.items()}
        context = browser.new_context(service_workers='block')
        page = context.new_page()
        page.set_default_timeout(180000)
        page.on('pageerror', lambda error: report['errors'].append(str(error)))
        page.on('response', lambda r: report['errors'].append([r.status, r.url]) if r.status >= 400 else None)
        page.on('dialog', lambda d: d.accept())
        preview(page)
        mission(page)
        context.close()
        (root / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
    browser.close()
    server.shutdown()
assert not report['errors'], report['errors']
if not args.only:
    for key, digest in report['captures'].items():
        if key.startswith('before/') and '/mission-' not in key:
            same = digest == report['captures'][key.replace('before/', 'after/')]
            assert same == ('-walk-' in key and '-crouch-' not in key), key

#!/usr/bin/env python3
"""Check S05's optional map note from saves of two complete campaign pilots.

Only the map interactions take place in Chromium. Separate negative cases
alter presentation metadata or deny a PNG, never the saved game or the art.
"""
import argparse
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
VISUAL = Path('dlc/sea-of-sorrows-visual')
ASSET = 'decor/audio-tranquillizer'
PNG = 'sprites/' + ASSET + '.png'
NOTE = 'details[data-audio="tranquillizer"]'
SAVES = r"""const {traverse} = require('./dlc/sea-of-sorrows/qa/tactical.cjs');
const result = {};
for (const mode of ['HYBRID', 'CLASSIC']) {
  const saves = result[mode] = {};
  const run = traverse(mode, false, 'exploration', {
    fullTour:true, defensive:true, resumeEach:true, fieldFeatures:true,
    pursuitTour:true, sensorTour:true, lightingTour:true, storageTour:true,
    observe(g) {
      const room = g.room.id;
      if (['s01','s04','s05','s06','s07','s08'].includes(room) && !saves[room] && g.validate(g.state))
        saves[room] = g.exportSave();
    },
  });
  if (!run.passed || run.rooms.length !== 50 || run.objectives !== 33 || Object.keys(saves).length !== 6)
    throw Error('Incomplete campaign pilot ' + mode);
}
process.stdout.write(JSON.stringify(result));
"""
RESTORE = r"""save => {
  const q = __sos, g = q.game;
  q.closeAll(); q.freeze(); g.importSave(save); g.drainEvents(); q.updateHUD();
  q.renderer.resize(); q.renderer.lastRoom = null; q.renderer.draw(g.time, 0);
  window.beforeNote = g.exportSave();
  window.beforeStorage = JSON.stringify(localStorage);
  return g.room.id;
}"""
UNCHANGED = """() => __sos.game.validate(__sos.game.state)
  && __sos.game.exportSave() === beforeNote && beforeStorage === JSON.stringify(localStorage)"""
# The script supplies the sound cue, not the appearance. Its official extract
# was reviewed separately. Browser QA requires no access to the publisher.
REVIEW = dict(sourceId='AUDIO-SAMPLE', continuity='audio_dirk_maggs_optional', scene=3,
              url='https://m.media-amazon.com/images/G/02/AudibleUK/en_GB/cruk/email/merch/2019/May_AudibleNewcomersCompetition/ALIEN.pdf',
              sha256='3d252bbf72131b4b6e8ab5c934a7d0318467fb43a7baa8e2dc8f8dfd50441845',
              pdfPage=4, printedPage=3,
              fact='Dans l’appartement, un sifflement précède la perte de connaissance de Decker.',
              interpretation='L’étui médical fermé et son aspect sont imaginés pour la fiche facultative.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT in (out, *out.parents) or out.exists() and any(out.iterdir()):
        parser.error('Choose an empty output directory outside the repository.')
    out.mkdir(exist_ok=True, parents=True)
    web = ROOT / 'dist' if args.built else ROOT
    saves = json.loads(subprocess.check_output(['node', '-e', SAVES], cwd=ROOT, text=True))
    report = dict(asset=ASSET, sourceId='AUDIO-SAMPLE', sourceReview=REVIEW, scope=['s05'],
                  pngSha256=sha256((web / VISUAL / PNG).read_bytes()).hexdigest(),
                  errors=[], blocked=[], checks={}, views=[], captures={}, fallback={},
                  saveSources={m: {room: sha256(s.encode()).hexdigest() for room, s in states.items()}
                               for m, states in saves.items()})

    class Server(SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Server, directory=str(web / 'dlc'))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        url = f'http://127.0.0.1:{server.server_port}/sea-of-sorrows-visual/'

        def new_page():
            p = browser.new_page(has_touch=True, device_scale_factor=1, locale='fr-FR')
            p.on('pageerror', lambda e: report['errors'].append(str(e)))
            p.on('response', lambda r: report['errors'].append(r.url) if r.status >= 400 else None)
            return p

        def start(block=False):
            p = new_page()
            requests = []
            p.on('request', lambda r: requests.append(r.url) if r.url.endswith('/' + PNG) else None)
            if block:
                p.route('**/' + PNG, lambda route: route.abort())
            p.on('requestfailed', lambda r: (report['blocked'] if block and r.url.endswith('/' + PNG)
                 else report['errors']).append(r.url.rsplit('/', 1)[-1]))
            p.goto(url + '?qa', wait_until='domcontentloaded')
            p.evaluate("""() => {
              document.getElementById('difficulty').value = 'exploration';
              document.getElementById('newBtn').click();
              window.touchNotes = 0;
              document.addEventListener('pointerdown', e => {
                if (e.isTrusted && e.pointerType === 'touch' && e.target.closest('[data-audio="tranquillizer"] summary'))
                  touchNotes++;
              });
            }""")
            return p, requests

        def capture(p, name):
            report['captures'][name] = sha256(p.screenshot(path=out / name)).hexdigest()

        def map_notes(p, states, room, touch=False):
            assert p.evaluate(RESTORE, states[room]) == room
            button = p.locator('#mapBtn')
            button.tap() if touch else button.click()
            p.locator('#sos-exits').wait_for()
            assert p.evaluate(UNCHANGED)
            return p.locator('.sos-audio-note').evaluate_all('list => list.map(el=>el.dataset.audio)')

        for mode, states in saves.items():
            p, requests = start()
            seen = report['checks'][mode] = {}
            for room, expected in [('s01', ['crawler']), ('s04', []), ('s06', []),
                                   ('s07', ['hood']), ('s08', ['chair'])]:
                seen[room] = map_notes(p, states, room)
                assert seen[room] == expected, seen
            assert p.evaluate(RESTORE, states['s05']) == 's05'
            p.locator('#inventoryBtn').click()
            p.locator('#useKit').wait_for(state='attached')
            assert not p.locator(NOTE).count() and not requests and p.evaluate(UNCHANGED)
            for width, height in [(1366, 768), (390, 844), (320, 700), (844, 390)]:
                # Each viewport starts cold, without an already decoded image.
                if width != 1366:
                    p.close()
                    p, requests = start()
                p.set_viewport_size(dict(width=width, height=height))
                touch = width != 1366
                seen['s05'] = map_notes(p, states, 's05', touch)
                assert seen['s05'] == ['tranquillizer', 'hood']
                note = p.locator(NOTE)
                summary = note.locator('summary')
                assert not note.locator('article').count() and not requests
                for opened in [True, False, True]:
                    if touch:
                        summary.tap()
                    else:
                        summary.focus()
                        p.keyboard.press('Enter')
                    assert note.evaluate('el=>el.open') == opened
                    note.locator('article').wait_for(state='visible' if opened else 'hidden')
                    if opened:
                        note.locator('[data-state=ready] img').wait_for()
                    assert note.locator('article').count() == 1 and p.evaluate(UNCHANGED)
                note.evaluate("el=>el.scrollIntoView({block:'center'})")
                result = note.evaluate("""el=>{
                  const image=el.querySelector('img'), box=el.getBoundingClientRect();
                  const clip=document.getElementById('panelContent').getBoundingClientRect();
                  const text=el.querySelector('p').textContent;
                  return {source:image.getAttribute('src'), size:[image.naturalWidth,image.naturalHeight],
                    visible:image.offsetWidth>0 && image.offsetHeight>0,
                    fits:box.x>=0 && box.right<=innerWidth && el.scrollWidth<=el.clientWidth+1 &&
                      box.top>=clip.top-1 && box.bottom<=clip.bottom+1,
                    attributed:text.includes('Dirk Maggs') && text.includes('interprétation graphique')};
                }""")
                result.update(width=width, height=height, mode=mode, taps=p.evaluate('touchNotes'),
                              requests=len(requests))
                assert result['requests'] == 1 and result['source'] == PNG and result['taps'] == (3 if touch else 0), result
                assert result['fits'] and result['visible'] and result['attributed'], result
                report['views'].append(result)
                if mode == 'HYBRID':
                    capture(p, f'audio-{width}-{mode}.png')
                p.locator('#closePanel').tap() if touch else p.locator('#closePanel').click()
                assert p.evaluate(UNCHANGED) and not note.is_visible()
                print(mode, width, 'ok', flush=True)
            p.close()

        # Deliberately break the optional presentation layer in an isolated page.
        p, requests = start(block=True)
        for case, patch in [('missing', {}), ('wrongFile', {'src': 'sprites/decor/audio-hood.png'}),
                            ('unsafe', {'src': '../private.png'}), ('invalidSize', {'height': 0}),
                            ('scope', {'sceneScope': ['s05', 's06']}), ('continuity', {'continuity': 'novel'}),
                            ('world', {'mapNoteOnly': False}), ('wrongSize', {'width': 1})]:
            p.evaluate("""patch=>{
              const decor=SoSArtPack.assets.decor;
              window.originalNote ??= decor['audio-tranquillizer'];
              decor['audio-tranquillizer']={...originalNote,...patch};
            }""", patch)
            if case == 'wrongSize':
                p.unroute('**/' + PNG)
            count = len(requests)
            keys = map_notes(p, saves['HYBRID'], 's05')
            if case in ('scope', 'continuity', 'world'):
                assert keys == ['hood']
                state = 'absent'
            else:
                p.locator(NOTE + ' summary').tap()
                body = p.locator(NOTE + ' article')
                body.wait_for()
                assert 'Dirk Maggs' in body.inner_text() and 'interprétation graphique' in body.inner_text()
                if case in ('missing', 'wrongSize'):
                    body.locator('[data-state=unavailable]').wait_for(state='attached')
                    assert not body.locator('[data-sos-sprite]').is_visible()
                    state = 'unavailable'
                else:
                    assert not body.locator('img').count()
                    state = 'textOnly'
            assert len(requests) - count == int(case in ('missing', 'wrongSize')) and p.evaluate(UNCHANGED)
            report['fallback'][case] = state
        p.close()
        p = new_page()
        p.goto(url + 'galerie.html', wait_until='domcontentloaded')
        p.fill('#search', 'Étui médical')
        p.locator('[data-asset="' + ASSET + '"] .preview').click()
        p.evaluate("() => document.getElementById('detail-image').decode()")
        gallery = p.locator('#detail').evaluate("""d=>({
          title:d.querySelector('#detail-title').textContent,
          download:d.querySelector('#detail-download').download,
          size:['naturalWidth','naturalHeight'].map(n=>d.querySelector('#detail-image')[n])})""")
        assert gallery['download'] == 'decor-audio-tranquillizer.png' and 'audio' in gallery['title']
        report['gallery'] = gallery
        browser.close()
        server.shutdown()
    assert report['blocked'] == ['audio-tranquillizer.png'] and not report['errors'], report
    (out / 'audio.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()

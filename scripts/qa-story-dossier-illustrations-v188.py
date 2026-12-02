"""Declared Save imports, then the real Command dossier, native details and reload.

No console state mutation or synthetic clue acquisition occurs in the browser.
Fixtures represent an empty dossier and three already acquired pieces; they are
not evidence of completing those campaigns. Image failure is injected explicitly.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import traceback
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base', default=os.environ.get('ATF_BASE_URL', 'http://127.0.0.1:4173'))
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
repo = Path(__file__).resolve().parents[1]
output = args.output.resolve()
if output == repo or repo in output.parents:
    parser.error('Keep evidence outside the checkout.')
if output.exists() and any(output.iterdir()):
    parser.error('Use an empty output directory to preserve previous attempts.')
output.mkdir(parents=True, exist_ok=True)
ids = ['priority-1843', 'bishop-directive', 'depot-cradles']
paths = {f'/assets/story/qz17-v188/{piece}.png' for piece in ids}
report = {'ok': False, 'checks': [], 'captures': [], 'pageErrors': [], 'unexpectedResourceErrors': [],
          'expectedImageErrors': [], 'imageRequests': [], 'fixtures': [],
          'method': 'Import disclosed empty/acquired Save fixtures through the native picker; Command view, native details clicks, real language control, viewport change and profile reload. Browser evaluation reads evidence only.',
          'limits': ['Automated UI observations, not campaign completion or human/franchise 1:1 approval.',
                     'Three acquired pieces are a declared initial fixture, never rewards created by viewing artwork.',
                     'One image 404 is deliberately injected to inspect the text fallback.']}
source_paths = ['src/story-dossier-illustrations-v188.js', 'src/app.js', 'styles.css',
                *[path.lstrip('/') for path in sorted(paths)]]


def digests():
    return {path: hashlib.sha256((repo / path).read_bytes()).hexdigest() for path in source_paths}


def passed(name, **details):
    report['checks'].append({'name': name, 'ok': True, **details})
    print('PASS ' + name, flush=True)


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
    target.wait_for(state='visible')


def read_evidence(page):
    return page.evaluate("""async()=>{
      const s=globalThis.__ATF_V51__.saveSystem.data;
      const {storyDossierV188,finalChoiceOptionsV188}=await import('/src/story-dossier-v188.js');
      return {dossier:storyDossierV188(s,'fr'),options:finalChoiceOptionsV188(s),
        archive:s.archiveRelayArchivesV122,interlude:s.storyCampaignV188.interlude,
        flags:s.narrativeArchives.unlockedFlags,discovered:s.narrativeArchives.discovered,
        completed:s.galaxy.completedCampaignIds,resources:s.galaxy.resources,
        campaigns:s.statistics.campaigns};
    }""")


def fixture(held):
    code = """
import {createDefaultSave,migrateSave} from './src/save.js';
import {CINEMATIC_IDS_V188} from './src/story-cinematics-v188.js';
import {ARCHIVE_RELAY_DOCUMENT_IDS_V122} from './src/archive-relay-state-v122.js';
import {storyDossierV188} from './src/story-dossier-v188.js';
const held=process.argv[1]==='held',s=createDefaultSave();
s.needsPlayerCreationV84=false;s.player.name=held?'QA QZ17 Art Acquired':'QA QZ17 Art Empty';
s.scene='hub';s.settings.language='fr';s.settings.reducedMotion=true;
s.storyCampaignV188.cinematicsSeen=[...CINEMATIC_IDS_V188];
if(held){
 s.archiveRelayArchivesV122={schema:122,case:{id:'qz18-last-relay',operationId:'operation-1-special-archive-relay',
  verdict:'delayed-distress',documentIds:[...ARCHIVE_RELAY_DOCUMENT_IDS_V122],completedDay:1,completedHour:18}};
 s.storyCampaignV188.interlude={phase:'resolved',crisisId:'qa-art',outcome:'captured'};
 s.galaxy.completedCampaignIds.push('special-black-cocoon');
}
const migrated=migrateSave(s);
if(storyDossierV188(migrated).count!==(held?3:0))throw Error('Fixture dossier did not survive migration');
process.stdout.write(JSON.stringify(migrated));
"""
    raw = subprocess.run(['node', '--input-type=module', '-e', code, 'held' if held else 'empty'],
                         cwd=repo, capture_output=True, check=True).stdout
    name = 'acquired-fixture.json' if held else 'empty-fixture.json'
    (output / name).write_bytes(raw)
    report['fixtures'].append({'name': name, 'sha256': hashlib.sha256(raw).hexdigest(),
                               'declaration': 'Three already acquired dossier pieces plus all cinematic viewing flags to prevent incidental overlays.' if held else 'No dossier piece; cinematic viewing flags only, no archive verdict or completed depot.'})
    return raw


def import_fixture(page, raw, held):
    page.goto(args.base, wait_until='domcontentloaded')
    page.locator('#title-start').click(timeout=45000)
    page.locator('#title-options').click()
    page.locator('#save-import').set_input_files({'name': 'qz17-art-fixture.json', 'mimeType': 'application/json', 'buffer': raw})
    name = 'QA QZ17 Art Acquired' if held else 'QA QZ17 Art Empty'
    page.wait_for_function('name=>globalThis.__ATF_V51__?.saveSystem.data.player.name===name', arg=name)
    open_view(page, 'command')
    page.locator('#story-dossier-v188').wait_for(state='visible')


def capture(page, name, selector='#story-dossier-v188'):
    page.locator(selector).screenshot(path=str(output / name))
    report['captures'].append(name)


start = digests()
report['sourceSha256Before'] = start
empty, acquired = fixture(False), fixture(True)
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'), args=['--no-sandbox'])

        def new_page(label, failed=None):
            context = browser.new_context(viewport={'width': 1440, 'height': 1000}, service_workers='block')
            page = context.new_page()
            page.on('pageerror', lambda error: report['pageErrors'].append(str(error)))
            page.on('request', lambda request: report['imageRequests'].append({'scenario': label, 'path': urlparse(request.url).path}) if urlparse(request.url).path in paths else None)
            def response(response):
                path = urlparse(response.url).path
                if response.status >= 400 and path != '/favicon.ico':
                    error = {'scenario': label, 'path': path, 'status': response.status}
                    (report['expectedImageErrors'] if path == failed else report['unexpectedResourceErrors']).append(error)
            page.on('response', response)
            if failed:
                page.route('**' + failed, lambda route: route.fulfill(status=404, content_type='text/plain', body='Declared missing image'))
            return context, page

        context, page = new_page('empty')
        import_fixture(page, empty, False)
        page.wait_for_timeout(250)
        assert page.locator('#story-dossier-v188 li').count() == 8
        assert page.locator('#story-dossier-v188 details, #story-dossier-v188 img').count() == 0
        assert not report['imageRequests']
        assert read_evidence(page)['dossier']['count'] == 0
        passed('absent pieces retain eight text rows with no illustration element or request')
        capture(page, 'empty-dossier.png')
        context.close()

        context, page = new_page('acquired')
        import_fixture(page, acquired, True)
        evidence = read_evidence(page)
        assert evidence['dossier']['count'] == 3 and evidence['dossier']['total'] == 8
        assert page.locator('#story-dossier-v188 details').count() == 3
        assert page.locator('#story-dossier-v188 img').count() == 0
        assert not report['imageRequests']
        passed('acquired pieces expose three collapsed native details without preloading an image')
        for piece in ids:
            detail = page.locator(f'#story-dossier-v188 details[data-piece="{piece}"]')
            detail.locator('summary').click()
            image = detail.locator('img')
            image.wait_for(state='visible')
            image.evaluate('(img)=>img.decode()')
            metrics = image.evaluate('(img)=>({w:img.clientWidth,h:img.clientHeight,nw:img.naturalWidth,nh:img.naturalHeight,alt:img.alt})')
            assert metrics['nw'] == 1536 and metrics['nh'] == 1024 and abs(metrics['w'] / metrics['h'] - 1.5) < .02
            assert len(metrics['alt']) > 50 and detail.locator('figcaption').inner_text() == 'Reconstitution'
            assert read_evidence(page) == evidence
            passed('owned ' + piece + ' opens its complete translated reconstruction without modifying evidence', dimensions=metrics)
            capture(page, piece + '-desktop.png', f'#story-dossier-v188 details[data-piece="{piece}"]')
        assert len(report['imageRequests']) == 3
        page.set_viewport_size({'width': 390, 'height': 844})
        page.wait_for_timeout(120)
        for piece in ids:
            detail = page.locator(f'#story-dossier-v188 details[data-piece="{piece}"]')
            detail.scroll_into_view_if_needed()
            metrics = detail.locator('img').evaluate('(img)=>({w:img.clientWidth,h:img.clientHeight,right:img.getBoundingClientRect().right})')
            assert metrics['right'] <= 390.5 and abs(metrics['w'] / metrics['h'] - 1.5) < .02
            capture(page, piece + '-mobile.png', f'#story-dossier-v188 details[data-piece="{piece}"]')
        passed('all three complete images fit the native 390px Command view without cropping')
        open_view(page, 'settings')
        page.locator('#language-select-v185').select_option('en')
        open_view(page, 'command')
        first = page.locator('#story-dossier-v188 details[data-piece="priority-1843"]')
        first.locator('summary').click()
        first.locator('img').wait_for(state='visible')
        assert first.locator('figcaption').inner_text() == 'Reconstruction'
        assert 'Freight-routing' in first.locator('img').get_attribute('alt')
        assert read_evidence(page) == evidence
        passed('native language control translates alt and reconstruction caption without changing clues or outcomes')
        page.reload(wait_until='domcontentloaded')
        page.locator('#title-start').click(timeout=45000)
        page.locator('#title-continue').click()
        open_view(page, 'command')
        assert read_evidence(page) == evidence
        assert page.locator('#story-dossier-v188 details').count() == 3 and page.locator('#story-dossier-v188 img').count() == 0
        page.locator('#story-dossier-v188 details[data-piece="depot-cradles"] summary').click()
        page.locator('#story-dossier-v188 details[data-piece="depot-cradles"] img').wait_for(state='visible')
        passed('real profile reload preserves ownership and reopens only a selected acquired illustration')
        context.close()

        failed = '/assets/story/qz17-v188/bishop-directive.png'
        context, page = new_page('declared-image-404', failed)
        import_fixture(page, acquired, True)
        evidence = read_evidence(page)
        detail = page.locator('#story-dossier-v188 details[data-piece="bishop-directive"]')
        detail.locator('summary').click()
        detail.locator('.story-dossier-illustration-v188__unavailable').wait_for(state='visible')
        assert detail.locator('img, figure').count() == 0
        assert 'Directive de préservation de BISHOP-9' in detail.locator('..').inner_text()
        assert read_evidence(page) == evidence
        passed('declared image failure keeps acquired text and count with no broken image or empty figure')
        capture(page, 'image-failure-text.png', '#story-dossier-v188 details[data-piece="bishop-directive"]')
        context.close()
        browser.close()
    assert not report['pageErrors'] and not report['unexpectedResourceErrors']
    assert len(report['expectedImageErrors']) == 1
    report['sourceSha256After'] = digests()
    assert report['sourceSha256After'] == start
    passed('source and image bytes remain unchanged with no unexpected application errors')
    report['ok'] = True
except Exception as error:
    report['error'] = str(error)
    report['traceback'] = traceback.format_exc()
finally:
    (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'ok': report['ok'], 'checks': len(report['checks']), 'report': str(output / 'report.json')}))
if not report['ok']:
    raise SystemExit(1)

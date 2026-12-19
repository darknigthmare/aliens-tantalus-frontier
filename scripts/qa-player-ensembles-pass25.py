#!/usr/bin/env python3
"""Replay the archive comparison in an isolated Chromium page.

Use the four original files from the published PASS24 revision for the
baseline. Both runs share the same art, archive component fixtures and
viewport. Browser inputs are synthetic. No campaign save is opened.
"""
from argparse import ArgumentParser
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = '6bf49e217a431994c44e5ae1771ba79a31555b0c'
FILES = ['src/player-ensembles-pass20.js', 'src/player-appearance-preview-v126.js',
         'src/costume-ui-v119.js', 'crew-v85.css']
HTML = """<!doctype html><html lang="fr"><meta charset="utf-8">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/crew-v85.css">
<section class="costume-archives-v119"></section>
<script type="module">
import { CostumeArchivesUiV119 } from './src/costume-ui-v119.js';
import { FRANCHISE_COSTUMES_V119 } from './src/franchise-costumes-v119.js';
import { ensembleChoicesPass20 } from './src/player-ensembles-pass20.js';
const root = document.querySelector('section');
const save = {player:{},settings:{reducedMotion:location.search === '?still'}};
const ui = new CostumeArchivesUiV119({root,save});
const list = FRANCHISE_COSTUMES_V119.flatMap(({id,name})=>{
  const choices=ensembleChoicesPass20(id).map(({preset})=>({id:preset.id,name:preset.name}));
  return choices.length ? [{id,name,choices}] : [];
});
window.test = {ui,list,initial:JSON.stringify(save)};
</script></html>"""

# Measure the actual samples on A and B separately, not just the label or
# the slider. In PASS24 both canvases stayed on their previous frame until
# "change" (pointer release) even though the time display followed "input".
MEASURE = """async (dialog, item) => {
  const one = selector => dialog.querySelector(selector);
  const canvases = () => [...dialog.querySelectorAll('canvas')];
  const frame = () => new Promise(requestAnimationFrame);
  const change = (node,value) => {
    node.value = value;
    node.dispatchEvent(new Event('change', {bubbles:true}));
  };
  const slider = one('input[type=range]');
  async function waitFor(instant) {
    const deadline = performance.now()+30000;
    while (true) {
      const nodes=canvases();
      if (nodes.length===2 && nodes.every((canvas,i)=>
        canvas.dataset.preset === (i===0?item.presetId:item.peerId) &&
        canvas.dataset.appearanceAnimationV127 === 'walk' &&
        canvas.dataset.appearanceReadyV126 === 'true' &&
        Number(canvas.dataset.direction) === item.facing &&
        Number(canvas.dataset.instant) === instant)) return;
      if (performance.now()>deadline) throw Error('Missing comparison '+JSON.stringify(item));
      await frame();
    }
  }
  async function pixels() {
    return Promise.all(canvases().map(async canvas=>{
      const image=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height);
      const hash=await crypto.subtle.digest('SHA-256',image.data);
      return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
    }));
  }
  one('[data-choice=A]').value=item.presetId;
  one('[data-choice=B]').value=item.peerId;
  one('[data-facing]').value=String(item.facing);
  change(one('[data-pose]'),'walk');
  await waitFor(.3);
  const start=await pixels(), nodes=canvases();
  slider.value=.55;
  slider.dispatchEvent(new Event('input',{bubbles:true}));
  await frame(); await frame();
  const drag=await pixels();
  change(slider,.55);
  await waitFor(.55);
  const end=await pixels();
  const samePair=nodes.every((node,i)=>node===canvases()[i]);
  if (drag.length!==2 || start.some((h,i)=>h===end[i]))
    throw Error('No visible stride '+JSON.stringify(item));
  return {start,drag,end,samePair};
}"""


def mount(browser, root, original, width, height, reduced, errors):
    page = browser.new_page(viewport={'width': width, 'height': height},
                            service_workers='block', has_touch=width < 800)
    page.set_default_timeout(60000)
    page.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        url = urlsplit(route.request.url)
        if url.hostname != 'localhost':
            return route.abort()
        if url.path == '/wardrobe':
            return route.fulfill(status=200, content_type='text/html', body=HTML)
        name = unquote(url.path).lstrip('/')
        path = (root / name).resolve()
        if root not in path.parents or path.suffix not in ('.js', '.css', '.png', '.webp', '.woff2'):
            return route.abort()
        if name in original:
            mime = 'text/javascript' if name.endswith('.js') else 'text/css'
            return route.fulfill(status=200, content_type=mime, body=original[name])
        return route.fulfill(status=200, path=path)

    page.route('**/*', serve)
    page.goto('http://localhost/wardrobe' + ('?still' if reduced else ''))
    page.wait_for_function("()=>window.test?.list.length===4")
    page.locator('[data-costume-filter=availability]').select_option('ensemble')
    return page


def card_and_dialog(page, archive):
    card = page.locator('[data-archive-costume="' + archive + '"]')
    card.locator('[data-compare-pass20]').click()
    dialog = page.locator('dialog.ensemble-compare-pass20[open]')
    dialog.locator('canvas').first.wait_for()
    return card, dialog


def finish(page):
    assert page.evaluate('() => test.initial === JSON.stringify(test.ui.save)')
    page.evaluate('() => test.ui.destroy()')
    assert not page.locator('dialog').count()
    page.close()


def matrix(browser, root, original, errors):
    page = mount(browser, root, original, 1440, 1024, True, errors)
    result = []
    for kit in page.evaluate('() => test.list'):
        _, dialog = card_and_dialog(page, kit['id'])
        choices = kit['choices']
        for index, preset in enumerate(choices):
            peer = choices[(index + 1) % len(choices)]
            for facing in (1, -1):
                row = dict(archiveId=kit['id'], archiveName=kit['name'], presetId=preset['id'],
                           presetName=preset['name'], peerId=peer['id'], facing=facing)
                result.append((row, dialog.evaluate(MEASURE, row)))
        if not original:
            assert dialog.locator('[data-pair-play]').is_disabled()
        dialog.locator('[data-dismiss]').click()
        print('PASS24' if original else 'PASS25', kit['id'], 2 * len(choices), flush=True)
    finish(page)
    return result


def controls(browser, root, output, errors, width, height):
    page = mount(browser, root, {}, width, height, False, errors)
    kit = page.evaluate('() => test.list[1]')
    card, dialog = card_and_dialog(page, kit['id'])
    play = dialog.locator('[data-pair-play]')
    slider = dialog.locator('input[type=range]')
    dialog.locator('[data-pose]').select_option('run')
    dialog.locator('[data-choice=B]').select_option(kit['choices'][5]['id'])
    dialog.locator('[data-choice=B]').select_option(kit['choices'][4]['id'])
    dialog.locator('canvas[data-preset="' + kit['choices'][4]['id'] + '"]').wait_for()
    assert dialog.evaluate("""d=>d.scrollWidth<=d.clientWidth+1 &&
      [...d.querySelectorAll('button,input,select')].every(c=>c.getBoundingClientRect().height>=43)""")
    slider.press('ArrowRight')
    assert slider.input_value() == '0.25'
    tap = play.tap if width < 800 else play.click
    tap()
    page.wait_for_function("""()=> {
      const d=document.querySelector('dialog');
      const n=Number(d.querySelector('input').value);
      const pair=[...d.querySelectorAll('canvas')];
      return n>.35 && pair.length===2 && pair.every(c=>Number(c.dataset.instant)===n);
    }""")
    tap()
    assert play.get_attribute('aria-pressed') == 'false'
    instant = slider.input_value()
    assert dialog.evaluate("""async d=>{
      const a=d.querySelector('input').value;
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return [...d.querySelectorAll('canvas')].every(c=>c.dataset.instant===a);
    }""")
    slider.press('Home')
    assert slider.input_value() == '0'
    # On a short landscape screen scrolling the controls into view must
    # still leave both comparison frames visible from head to feet.
    assert dialog.evaluate("""d=>{
      const modal=d.getBoundingClientRect();
      return [...d.querySelectorAll('canvas,input,[data-pair-play]')].every(n=>{
        const box=n.getBoundingClientRect();
        return box.top>=modal.top && box.bottom<=modal.bottom;
      });
    }""")
    filename = 'tenues-' + str(width) + '.png'
    image = dialog.screenshot(path=output / filename)
    tap()
    slider.press('End')
    assert play.get_attribute('aria-pressed') == 'false'
    dialog.locator('[data-pick=B]').click()
    card.locator('canvas[data-ensemble-preset-pass13="' + kit['choices'][4]['id'] +
                 '"][data-ensemble-seconds-pass13="3"]').wait_for()
    _, dialog = card_and_dialog(page, kit['id'])
    tap()
    page.keyboard.press('Escape')
    dialog.wait_for(state='detached')
    _, dialog = card_and_dialog(page, kit['id'])
    tap()
    finish(page)
    print('play, pause, scrub, pick, escape, dispose', width, instant, flush=True)
    return dict(width=width, height=height, touch=width < 800, capture=filename,
                sha256=sha256(image).hexdigest(), selectedTime=3, paused=True, closed=True)


def main():
    parser = ArgumentParser()
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    output = args.output.resolve()
    if output.is_relative_to(ROOT):
        parser.error('Choose a directory outside the checkout.')
    output.mkdir(parents=True, exist_ok=True)
    root = (ROOT / os.environ.get('ATF_BUILD_OUTPUT', 'dist')).resolve() if args.built else ROOT
    old = {name: subprocess.check_output(['git', 'show', BASE + ':' + name], cwd=ROOT) for name in FILES}
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium)
        before = matrix(browser, root, old, errors)
        after = matrix(browser, root, {}, errors)
        rows = []
        for (item, first), (same, last) in zip(before, after, strict=True):
            assert item == same and first['start'] == last['start'] and first['end'] == last['end']
            assert not first['samePair'] and last['samePair']
            assert first['drag'] == first['start'] and last['drag'] == last['end']
            rows.append(dict(**item, before=first['drag'] == first['end'], after=last['drag'] == last['end'],
                             start=first['start'], end=first['end'], duringBefore=first['drag'], duringAfter=last['drag']))
        coverage = dict(before=sum(r['before'] for r in rows), after=sum(r['after'] for r in rows), total=len(rows))
        assert coverage == dict(before=0, after=50, total=50)
        views = [controls(browser, root, output, errors, w, h) for w, h in
                 [(1440, 1024), (390, 844), (320, 568), (844, 390)]]
        version = browser.version
        browser.close()
    assert not errors, errors
    report = dict(schema='player-ensembles-pass25', date='2026-12-15', base=BASE, chromium=version,
                  method='Composant des archives isolé dans Chromium avec une sauvegarde en mémoire. '
                  'Pendant la marche, les deux canevas à 0,55 s sont comparés avant et après le relâchement du curseur. '
                  'Les empreintes portent sur les pixels des deux canevas de 600 × 480, dans l’ordre A puis B.',
                  limits='Chaque variante est comparée à une voisine dans les deux sens avec les mouvements réduits. '
                  'Les essais de lecture et de pause utilisent la course avec les mouvements activés. '
                  'Les 27 modèles équipables sur 31 et les quatre dossiers historiques ouverts restent inchangés.',
                  approved1to1=0, coverage=coverage, rows=rows, views=views, errors=errors,
                  files={p: dict(before=sha256(old[p]).hexdigest(), after=sha256((root / p).read_bytes()).hexdigest()) for p in FILES})
    (output / 'PLAYER_ENSEMBLES_PASS25_20261215.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()

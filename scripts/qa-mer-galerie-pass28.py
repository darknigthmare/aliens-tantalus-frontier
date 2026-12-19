"""Verify the four egg poses and Decker's two civil actions on the live gallery."""
import argparse
import asyncio
import json
import os
import runpy
import subprocess
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.async_api import async_playwright, expect

# Use the same origin, reference and viewport measurements as the creature suite.
shared = runpy.run_path(str(Path(__file__).with_name('qa-mer-galerie-pass27.py')))
ROOT, WEB, VIEWS = (shared[k] for k in ('ROOT', 'WEB', 'VIEWS'))
checksum, monitor = (shared[k] for k in ('checksum', 'monitor'))
BASE = 'e276bc6abd28a598b2f005a534ed986200bf7e91'
FILES = (*shared['FILES'], 'src/brood-feedback.js')
SEQUENCES = {
    'egg/open': ['organic/egg', 'organic/egg-tense', 'organic/egg-opening', 'organic/egg-open'],
    'decker/run': ['characters/decker-run-' + key for key in ('a', 'pass-a', 'b', 'pass-b')],
    'decker/interact': ['characters/decker', 'characters/decker-interact-lift',
                        'characters/decker-interact-reach', 'characters/decker-interact-lift', 'characters/decker'],
}
CAPTURES = {(1366, 'egg/open', 2): 'ouverture-1366.png', (390, 'egg/open', 3): 'ouvert-390.png',
            (320, 'decker/run', 1): 'course-320.png', (844, 'decker/interact', 2): 'interaction-844.png'}


async def previous(browser, url, errors):
    files = {name: subprocess.check_output(['git', 'show', BASE + ':' + WEB + '/' + name], cwd=ROOT)
             for name in shared['FILES']}
    hashes = {name: checksum(blob) for name, blob in files.items()}
    old = ROOT / 'docs/mer-des-chagrins-20261126/VALIDATION_0_10_23.json'
    assert hashes == json.loads(old.read_text())['galleryCreatures']['files']
    page = await browser.new_page(viewport=dict(width=1366, height=768))
    monitor(page, errors)

    async def serve(route):
        key = route.request.url.removeprefix(url)
        await route.fulfill(body=files[key], content_type='text/html' if key.endswith('html') else 'text/javascript')

    for name in files:
        await page.route(url + name, serve)
    await page.goto(url + 'galerie.html')
    stats = await page.evaluate("""async ids => {
      const modal = document.querySelector('#detail');
      let cards = 0, playable = 0;
      for (const id of ids) {
        const opener = document.querySelector('[data-asset="'+id+'"] button');
        if (!opener) continue;
        cards++;
        opener.click();
        if (!document.querySelector('#player').hidden) playable++;
        const done = new Promise(resolve => modal.addEventListener('close', resolve, {once:true}));
        modal.close();
        await done;
      }
      return {cards, playable};
    }""", list(dict.fromkeys(sum(SEQUENCES.values(), []))))
    assert stats == dict(cards=2, playable=0)
    await page.close()
    return dict(commit=BASE, files=hashes, **stats)


# Observe the audio nodes the gallery actually starts and compare their decoded
# samples with the synthesizer. Keep the browser's original start and stop.
AUDIO = """() => {
  const proto = AudioBufferSourceNode.prototype, start = proto.start;
  window.cues = [];
  proto.start = function(...args) {
    const samples = this.buffer.getChannelData(0);
    const phase = ['closed','tense','opening','echo','open'].find(name => {
      const expected = SoSBroodFeedback.samples(name, this.buffer.sampleRate);
      return expected.length===samples.length && expected.every((v,i)=>v===samples[i]);
    });
    start.apply(this,args);
    cues.push({phase, time:args[0], caption:document.querySelector('#cue').textContent});
  };
}"""


async def run(browser, url, output, report, width, height):
    touch = width < 1000
    page = await browser.new_page(viewport=dict(width=width, height=height), has_touch=touch,
                                  reduced_motion='reduce' if touch else 'no-preference')
    monitor(page, report['errors'])
    await page.goto(url + 'galerie.html', wait_until='domcontentloaded')
    await page.evaluate(AUDIO)
    play, search, picker, listen = [page.locator('#' + key) for key in ('play', 'search', 'sequence', 'listen')]
    played, seen, errors = [], [], []

    async def press(button):
        if touch:
            await button.tap()
        else:
            await button.click()

    await press(page.locator('[data-category=series]'))
    # The new crossing drawings and picker entry have their own PASS29 suite.
    await expect(page.locator('.card:not([hidden]):not([data-asset^="characters/decker-cross-"])')).to_have_count(91)
    await search.fill('oeuf')
    await expect(page.locator('.card:not([hidden])')).to_have_count(4)
    for key, frames in SEQUENCES.items():
        egg = key == 'egg/open'
        if not egg:
            await search.fill(frames[0].split('/')[1])
        opener = page.locator('[data-asset="' + frames[0] + '"] button')
        await press(opener)
        if egg:
            await expect(listen).to_have_attribute('aria-pressed', 'false')
            assert not await page.evaluate('cues')
            await press(listen)
        else:
            await expect(listen).to_be_hidden()
            choices = await picker.evaluate('s=>[...s.options].map(o=>o.value)')
            assert [k for k in choices if k != 'decker/cross'] == ['decker/run','decker/interact']
        assert await picker.input_value() == key
        await press(page.locator('#compare'))
        if touch:
            await expect(play).to_be_disabled()
            await expect(play).to_have_text('Pas à pas')
        for i, drawing in enumerate(frames):
            if i and touch:
                await press(page.locator('#next'))
            elif i:
                await page.keyboard.press('ArrowRight')
            state = await page.evaluate(shared['MEASURE'], [drawing, 'organic/egg' if egg else 'characters/decker'])
            assert state['identity'] and state['fits'] and state['error'] < .25, (width, key, drawing, state)
            assert state['position'] == f'{i+1} / {len(frames)}'
            assert state['selected'] == [str(i == j).lower() for j in range(len(frames))]
            errors.append(state['error'])
            seen.append(drawing)
            capture = CAPTURES.get((width, key, i))
            if capture:
                report['captures'][capture] = checksum(await page.screenshot(path=output / capture))
        if egg:
            await press(listen)
            audio = await page.evaluate('cues')
            assert [node['phase'] for node in audio] == ['closed','tense','opening','echo','open']
            assert audio[2]['time'] == audio[3]['time']
            assert [node['caption'] for node in audio] == ['Pulsation sourde','La membrane se tend',
                    'L’œuf s’entrouvre','L’œuf s’entrouvre','Souffle humide']
        await press(page.locator('#states button').first)
        if touch:
            await page.emulate_media(reduced_motion='no-preference')
        await expect(play).to_be_enabled()
        await expect(play).to_have_text('Lire')
        cycle = key == 'decker/run'
        trail = frames + [frames[0]] if cycle else frames
        await page.evaluate(shared['WATCH'], len(trail))
        if touch:
            await press(play)
        else:
            await page.keyboard.press('k')
        await expect(play).to_have_text('Pause')
        await page.wait_for_function('n => trail.length === n', arg=len(trail), timeout=10000)
        assert await page.evaluate('trail') == ['sprites/' + image + '.png' for image in trail]
        if cycle:
            await picker.select_option('decker/interact')
            await expect(play).to_have_text('Lire')
            await expect(page.locator('#position')).to_have_text('1 / 5')
        else:
            await expect(play).to_have_text('Rejouer')
            await page.wait_for_timeout(850)
            await expect(page.locator('#position')).to_have_text(f'{len(frames)} / {len(frames)}')
            await expect(page.locator('#detail-image')).to_have_attribute('src', 'sprites/' + frames[-1] + '.png')
        assert await page.evaluate('cues') == audio
        await page.keyboard.press('Escape')
        await expect(opener).to_be_focused()
        if touch:
            await page.emulate_media(reduced_motion='reduce')
        played.append(key)
    await page.close()
    print(width, height, len(played), 'sequences', len(seen), 'steps', max(errors), flush=True)
    return dict(width=width, height=height, touch=touch, reduced=touch, played=played, frames=list(dict.fromkeys(seen)),
                steps=len(seen), maxRegistrationErrorPx=round(max(errors), 4),
                audioLayers=[row['phase'] for row in audio], simultaneousEcho=True, mutedByDefault=True)


async def check(args, url, web):
    data = dict(errors=[], captures={}, files={key: checksum((web / key).read_bytes()) for key in FILES},
                sequences=SEQUENCES)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=args.chromium)
        data['chromium'] = browser.version
        data['baseline'] = await previous(browser, url, data['errors'])
        data['views'] = await asyncio.gather(*(run(browser, url, args.output, data, w, h) for w, h in VIEWS))
        await browser.close()
    assert not data['errors'] and set(data['captures']) == set(CAPTURES.values()), data['errors']
    played = set.intersection(*(set(view['played']) for view in data['views']))
    data['coverage'] = dict(before=data['baseline']['playable'], after=len(played), total=len(SEQUENCES))
    data['frames'] = len(set.intersection(*(set(view['frames']) for view in data['views'])))
    (args.output / 'gallery-actions.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    args.output = args.output.resolve()
    if args.output.is_relative_to(ROOT):
        parser.error('Choose an output directory outside the checkout')
    args.output.mkdir(exist_ok=True, parents=True)
    web = (ROOT / os.getenv('ATF_BUILD_OUTPUT', 'dist') if args.built else ROOT) / WEB
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(shared['Handler'], directory=str(web))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        asyncio.run(check(args, f'http://127.0.0.1:{server.server_port}/', web))
        server.shutdown()

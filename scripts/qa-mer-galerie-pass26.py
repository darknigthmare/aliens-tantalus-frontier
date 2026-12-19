"""Verify real gallery playback against source or dist and compare the published UI."""
import argparse
import asyncio
import hashlib
import json
import os
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.async_api import async_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
WEB = 'dlc/sea-of-sorrows-visual'
BASE = '0d37f37fe72997dc2fb9bad21cce218146956715'
FILES = ('src/gallery.js', 'galerie.html', 'src/art-pack.js')
VIEWS = [(1366, 768), (390, 844), (320, 568), (844, 390)]
SERIES = [
    ['decor/excavator', 'decor/excavator-lower', 'decor/excavator-curl'],
    ['characters/decker-walk-' + key for key in ('a', 'pass-a', 'b', 'pass-b')],
    ['characters/decker-medical-' + key for key in ('seated', 'rising', 'gown')],
    *[['effects/' + key + suffix for suffix in ('-rise', '', '-fade')]
      for key in ('acid', 'flame', 'foam', 'impact', 'muzzle', 'spark')],
    *[['characters/' + key + suffix for suffix in ('', '-dialogue')]
      for key in ('rand', 'bronson', 'badejo', 'carlyle-physician', 'harriman', 'medic',
                  'rollins', 'adams', 'elway', 'cho', 'cherbourg')],
    *[['characters/' + key + '-archive-' + n for n in ('1', '2')]
      for key in ('silas', 'muller', 'dave', 'pritchett', 'manning')],
]
CAPTURES = {
    (1366, 'decor/excavator-curl'): 'excavator-1366.png',
    (390, 'characters/carlyle-physician-dialogue'): 'dialogue-390.png',
    (320, 'characters/decker-walk-pass-a'): 'walk-320.png',
    (844, 'effects/foam'): 'foam-844.png',
}


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def checksum(data):
    return hashlib.sha256(data).hexdigest()


def monitor(page, errors):
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)


async def baseline(browser, url, errors):
    # Serve the exact three PASS25 files over the unchanged historical PNGs.
    page = await browser.new_page(viewport=dict(width=1366, height=768))
    monitor(page, errors)
    files = {name: subprocess.check_output(['git', 'show', f'{BASE}:{WEB}/{name}'], cwd=ROOT)
             for name in FILES}
    hashes = {name: checksum(data) for name, data in files.items()}
    prior = ROOT / 'docs/mer-des-chagrins-20261126/VALIDATION_0_10_21.json'
    assert hashes == json.loads(prior.read_text())['gallery']['files']

    async def previous(route):
        path = route.request.url.removeprefix(url)
        await route.fulfill(body=files[path], content_type='text/html' if path.endswith('html') else 'text/javascript')

    for name in files:
        await page.route(url + name, previous)
    await page.goto(url + 'galerie.html')
    # Enumerate the available controls, including all six old manual selectors.
    counts = await page.evaluate("""async families => {
      const modal = document.querySelector('#detail');
      let manual = 0, playable = 0;
      for (const family of families) {
        const button = document.querySelector('[data-asset="' + family[0] + '"] button');
        button.click();
        const controls = [...modal.querySelectorAll('button')].filter(b => b.getClientRects().length);
        if (controls.some(b => /lire|lecture|pause/i.test(b.textContent))) playable++;
        if (modal.querySelectorAll('#states button').length === family.length) manual++;
        const done = new Promise(resolve => modal.addEventListener('close', resolve, {once:true}));
        modal.close();
        await done;
      }
      return {manual, playable};
    }""", SERIES)
    await page.close()
    return dict(commit=BASE, files=hashes, **counts)


# Observe the actual PNG shown after each interval. A completed loop includes
# the return to the starting image. No clock substitution or game fixtures.
WATCH = """length => {
  const img = document.querySelector('#detail-image');
  const read = () => img.getAttribute('src');
  window.loop = [read()];
  const observer = new MutationObserver(() => {
    window.loop.push(read());
    if (window.loop.length === length + 1) observer.disconnect();
  });
  observer.observe(img, {attributes:true, attributeFilter:['src']});
}"""


async def verify_frame(page, key, index, size):
    details = await page.evaluate("""async () => {
      const modal = document.querySelector('#detail'), img = document.querySelector('#detail-image');
      await img.decode();
      const link = document.querySelector('#detail-download');
      const bounds = [...modal.querySelectorAll('#states button, #player button, #close, #detail-image, #detail-download, #position')].map(b => b.getBoundingClientRect());
      return {src:img.getAttribute('src'), href:link.getAttribute('href'), name:link.download,
        title:img.alt === document.querySelector('#detail-title').textContent,
        size:document.querySelector('#detail-meta').textContent.includes(img.naturalWidth+' × '+img.naturalHeight),
        pressed:[...document.querySelectorAll('#states button')].map(b=>b.getAttribute('aria-pressed')),
        position:document.querySelector('#position').textContent,
        fits:bounds.every(b=>b.width>0 && b.left>=0 && b.right<=innerWidth && b.top>=0 && b.bottom<=innerHeight)
          && modal.scrollWidth <= modal.clientWidth + 1 && modal.scrollHeight <= modal.clientHeight + 1};
    }""")
    assert details == dict(src='sprites/' + key + '.png', href='sprites/' + key + '.png',
                           name=key.replace('/', '-') + '.png', title=True, size=True, fits=True,
                           pressed=['true' if i == index else 'false' for i in range(size)],
                           position=f'{index + 1} / {size}'), (page.viewport_size, key, details)


async def run(browser, url, output, report, width, height):
    touch = width < 1000
    page = await browser.new_page(viewport=dict(width=width, height=height), has_touch=touch,
                                  reduced_motion='reduce' if touch else 'no-preference')
    monitor(page, report['errors'])
    await page.goto(url + 'galerie.html', wait_until='domcontentloaded')
    modal, play, search = (page.locator(css) for css in ('#detail', '#play', '#search'))
    frames, played = [], []

    async def press(locator):
        await locator.tap() if touch else await locator.click()

    await press(page.locator('[data-category=series]'))
    visible = await page.locator('.card:not([hidden])').evaluate_all('cards=>cards.map(c=>c.dataset.asset)')
    # Later editions verify the creature and action selectors separately.
    original = [key for key in visible if key != 'characters/decker' and not key.startswith((
        'creatures/', 'corpses/', 'organic/egg', 'characters/decker-run-', 'characters/decker-interact-', 'characters/decker-cross-'))]
    assert sorted(original) == sorted(sum(SERIES, [])), (width, visible)
    for family in SERIES:
        first = family[0]
        await search.fill(first.split('/')[1])
        opener = page.locator('[data-asset="' + first + '"] button')
        await press(opener)
        await expect(play).to_be_visible()
        if touch:
            await expect(play).to_be_disabled()
            await expect(play).to_have_text('Pas à pas')
            await page.keyboard.press('k')
        await verify_frame(page, first, 0, len(family))
        for i, key in enumerate(family[1:], 1):
            await press(page.locator('#next')) if touch else await page.keyboard.press('ArrowRight')
            await verify_frame(page, key, i, len(family))
            capture = CAPTURES.get((width, key))
            if capture:
                report['captures'][capture] = checksum(await page.screenshot(path=output / capture))
        frames.extend(family)
        await page.keyboard.press('Home')
        await press(page.locator('#previous'))
        await verify_frame(page, family[-1], len(family) - 1, len(family))
        await page.keyboard.press('ArrowRight')
        if touch:
            await page.emulate_media(reduced_motion='no-preference')
        await expect(play).to_be_enabled()
        await expect(play).to_have_text('Lire')
        await page.evaluate(WATCH, len(family))
        await press(play) if touch else await page.keyboard.press('k')
        await expect(play).to_have_text('Pause')
        await page.wait_for_function('n=>window.loop.length>n', arg=len(family), timeout=10000)
        assert await page.evaluate('window.loop') == ['sprites/' + key + '.png' for key in family + [first]]
        played.append(first)
        if first == 'decor/excavator':
            await page.emulate_media(reduced_motion='reduce')
            await expect(play).to_be_disabled()
            await expect(play).to_have_text('Pas à pas')
            await page.emulate_media(reduced_motion='no-preference')
            await expect(play).to_be_enabled()
            await press(play)
            await page.keyboard.press('End')
            await verify_frame(page, family[-1], len(family) - 1, len(family))
        elif first != 'effects/foam-rise':
            await press(play)
        if first != 'effects/foam-rise':
            await expect(play).to_have_text('Lire')
        await press(page.locator('#close')) if touch else await page.keyboard.press('Escape')
        await expect(modal).to_be_hidden()
        await expect(opener).to_be_focused()
        assert await search.input_value() == first.split('/')[1]
        if touch:
            await page.emulate_media(reduced_motion='reduce')
    # Confirm an unrelated card cannot inherit the old controls or timer.
    await press(page.locator('[data-category=all]'))
    await search.fill('medical-cups')
    await press(page.locator('[data-asset="decor/medical-cups"] button'))
    await expect(page.locator('#states')).to_be_hidden()
    await expect(page.locator('#player')).to_be_hidden()
    await page.wait_for_timeout(800)
    await expect(page.locator('#detail-image')).to_have_attribute('src', 'sprites/decor/medical-cups.png')
    await page.close()
    print(width, height, len(played), 'series', len(frames), 'frames OK', flush=True)
    return dict(width=width, height=height, touch=touch, reduced=touch, played=played, frames=frames)


async def check(args, web, url):
    data = dict(errors=[], captures={}, files={name: checksum((web / name).read_bytes()) for name in FILES})
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=args.chromium)
        data['chromium'] = browser.version
        data['baseline'] = await baseline(browser, url, data['errors'])
        print('Baseline', data['baseline'], flush=True)
        data['views'] = await asyncio.gather(*(run(browser, url, args.output, data, w, h) for w, h in VIEWS))
        await browser.close()
    assert not data['errors'] and set(data['captures']) == set(CAPTURES.values()), data['errors']
    after = set.intersection(*(set(view['played']) for view in data['views']))
    data['frames'] = len(set.intersection(*(set(view['frames']) for view in data['views'])))
    data['coverage'] = dict(before=data['baseline']['playable'], after=len(after), total=len(SERIES))
    (args.output / 'gallery-player.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


def main():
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
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(web))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        asyncio.run(check(args, web, f'http://127.0.0.1:{server.server_port}/'))
        server.shutdown()


if __name__ == '__main__':
    main()

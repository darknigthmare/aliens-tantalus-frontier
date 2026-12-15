"""Exercise the creature selector, shared pivots and finite sequences in Chromium."""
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
BASE = 'f00403fbb2a1fa42fbca68bd60bc02da033062d9'
FILES = ('src/gallery.js', 'galerie.html', 'src/art-pack.js')
VIEWS = [(1366, 768), (390, 844), (320, 568), (844, 390)]
SEQUENCES = {}
for actor in ('adult', 'facehugger', 'queen'):
    first = 'creatures/' + actor
    ready = first + ('-step-1' if actor == 'queen' else '-ready')
    if actor != 'queen':
        SEQUENCES[actor + '/move'] = [first, first + '-step-1', first, first + '-step-2']
    prep = [first, ready, first + '-step-2'] if actor == 'queen' else [first, ready]
    SEQUENCES[actor + '/reach'] = prep + [first + '-reach'] + prep[::-1]
    SEQUENCES[actor + '/fold'] = [first, ready, first + '-fold', first]
    SEQUENCES[actor + '/fall'] = [first, first + '-fold', 'corpses/' + actor]
FRAMES = list(dict.fromkeys(sum(SEQUENCES.values(), [])))
CAPTURES = {(1366, 'adult/move', 3): 'appui-1366.png', (390, 'queen/reach', 3): 'preparation-390.png',
            (320, 'facehugger/fold', 2): 'repli-320.png', (844, 'adult/fall', 2): 'chute-844.png'}


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def checksum(data):
    return hashlib.sha256(data).hexdigest()


def monitor(page, errors):
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)


async def previous(browser, url, errors):
    files = {key: subprocess.check_output(['git', 'show', BASE + ':' + WEB + '/' + key], cwd=ROOT)
             for key in FILES}
    hashes = {name: checksum(data) for name, data in files.items()}
    prior = ROOT / 'docs/mer-des-chagrins-20261126/VALIDATION_0_10_22.json'
    assert hashes == json.loads(prior.read_text())['galleryPlayer']['files']
    page = await browser.new_page(viewport=dict(width=1366, height=768))
    monitor(page, errors)

    async def serve(route):
        key = route.request.url.removeprefix(url)
        await route.fulfill(body=files[key], content_type='text/html' if key.endswith('html') else 'text/javascript')

    for name in files:
        await page.route(url + name, serve)
    await page.goto(url + 'galerie.html')
    counts = await page.evaluate("""async () => {
      const modal = document.querySelector('#detail');
      const keys = new Set(), cards = document.querySelectorAll('[data-asset^="creatures/"],[data-asset^="corpses/"]');
      for (const card of cards) {
        card.querySelector('button').click();
        if (modal.querySelector('#player:not([hidden])')) keys.add(card.dataset.asset);
        const done = new Promise(resolve => modal.addEventListener('close', resolve, {once:true}));
        modal.close();
        await done;
      }
      return {cards:cards.length, playable:keys.size};
    }""")
    assert counts['cards'] == 9 and counts['playable'] == 0
    await page.close()
    return dict(commit=BASE, files=hashes, **counts)


# Measure rendered pixels independently of the CSS placement formula. In every
# sequence, the reference and selected drawing must project onto one origin.
MEASURE = """async ([key,base]) => {
  const el = id => document.getElementById(id), image = el('detail-image'), reference = el('reference');
  await Promise.all([image.decode(), reference.decode()]);
  const bounds = el('frame').getBoundingClientRect();
  function anchor(node, key) {
    const [group,name] = key.split('/'), asset = SoSArtPack.assets[group][name], r = node.getBoundingClientRect();
    const fx = r.width / node.naturalWidth, fy = r.height / node.naturalHeight;
    if (node.getAttribute('src') !== asset.src || !fx || !fy || asset.width !== node.naturalWidth ||
        asset.height !== node.naturalHeight || Math.abs(fx - fy) * asset.width > .2 ||
        r.left < bounds.left-.1 || r.top < bounds.top-.1 || r.right > bounds.right+.1 || r.bottom > bounds.bottom+.1)
      throw Error('Geometry: '+key);
    return [r.left + fx*asset.pivot[0], r.top + fy*asset.pivot[1], fy*asset.crop[3]/asset.worldHeight];
  }
  const [x,y,k] = anchor(image,key), [rx,ry,rk] = anchor(reference,base);
  const link = el('detail-download'), modal = el('detail');
  const elements = [...modal.querySelectorAll('button:not([hidden]),select:not([hidden]),img,a,#position,#cue:not([hidden])')].map(b=>b.getBoundingClientRect());
  return {error:Math.max(Math.abs(x-rx),Math.abs(y-ry),Math.abs(k-rk)*500),
    identity:image.alt === el('detail-title').textContent && link.getAttribute('href')===image.getAttribute('src')
      && link.download === key.replace('/','-')+'.png' &&
      el('detail-meta').textContent.includes(image.naturalWidth+' × '+image.naturalHeight),
    selected:[...el('states').children].map(b=>b.getAttribute('aria-pressed')),
    position:el('position').textContent,
    fits:elements.every(b=>b.width>0 && b.left>=0 && b.right<=innerWidth+.1 && b.top>=0 && b.bottom<=innerHeight+.1)
      && modal.scrollWidth <= modal.clientWidth + 1 && modal.scrollHeight <= modal.clientHeight + 1};
}"""

WATCH = """n => {
  const image = document.querySelector('#detail-image');
  const png = () => image.getAttribute('src');
  window.trail = [png()];
  const observe = new MutationObserver(() => {
    trail.push(png());
    if (trail.length === n) observe.disconnect();
  });
  observe.observe(image, {attributes:true,attributeFilter:['src']});
}"""


async def run(browser, url, output, data, width, height):
    touch = width < 1000
    page = await browser.new_page(viewport=dict(width=width, height=height), has_touch=touch,
                                  reduced_motion='reduce' if touch else 'no-preference')
    monitor(page, data['errors'])
    await page.goto(url + 'galerie.html', wait_until='domcontentloaded')
    play, search, picker = [page.locator(css) for css in ('#play', '#search', '#sequence')]
    played, seen, errors = [], [], []

    async def press(button):
        if touch:
            await button.tap()
        else:
            await button.click()

    await press(page.locator('[data-category=series]'))
    cards = await page.locator('.card:not([hidden])').evaluate_all('nodes=>nodes.map(c=>c.dataset.asset)')
    original = [k for k in cards if k != 'characters/decker' and not k.startswith((
        'organic/egg', 'characters/decker-run-', 'characters/decker-interact-', 'characters/decker-cross-'))]
    assert len(original) == 60 + len(FRAMES)
    assert sorted(k for k in cards if k.startswith(('creatures/', 'corpses/'))) == sorted(FRAMES)
    for kind in ('adult', 'facehugger', 'queen'):
        await search.fill(kind)
        opener = page.locator('[data-asset="creatures/' + kind + '"] button')
        await press(opener)
        choices = [key for key in SEQUENCES if key.startswith(kind + '/')]
        assert await picker.evaluate('s=>[...s.options].map(o=>o.value)') == choices
        await press(page.locator('#compare'))
        for key in choices:
            frames = SEQUENCES[key]
            await picker.select_option(key)
            await expect(page.locator('#reference')).to_be_visible()
            if touch:
                await expect(play).to_be_disabled()
                await expect(play).to_have_text('Pas à pas')
            await page.locator('#previous').focus()
            for i, drawing in enumerate(frames):
                if i and touch:
                    await press(page.locator('#next'))
                elif i:
                    await page.keyboard.press('ArrowRight')
                state = await page.evaluate(MEASURE, [drawing, frames[0]])
                assert state['identity'] and state['fits'] and state['error'] < .25, (width, key, drawing, state)
                assert state['position'] == f'{i+1} / {len(frames)}'
                assert state['selected'] == [str(i == j).lower() for j in range(len(frames))]
                errors.append(state['error'])
                seen.append(drawing)
                capture = CAPTURES.get((width, key, i))
                if capture:
                    data['captures'][capture] = checksum(await page.screenshot(path=output / capture))
            await press(page.locator('#states button').first)
            if touch:
                await page.emulate_media(reduced_motion='no-preference')
            await expect(play).to_be_enabled()
            await expect(play).to_have_text('Lire')
            move = key.endswith('/move')
            trail = frames + [frames[0]] if move else frames
            await page.evaluate(WATCH, len(trail))
            if touch:
                await press(play)
            else:
                await page.keyboard.press('k')
            await expect(play).to_have_text('Pause')
            await page.wait_for_function('n => trail.length === n', arg=len(trail), timeout=10000)
            assert await page.evaluate('trail') == ['sprites/' + image + '.png' for image in trail]
            if move:
                await press(play)
            else:
                await expect(play).to_have_text('Rejouer')
                await press(page.locator('#next'))
                if key.endswith('/fall'):
                    await page.wait_for_timeout(680)
                await expect(page.locator('#detail-image')).to_have_attribute('src', 'sprites/' + frames[-1] + '.png')
            if touch:
                await page.emulate_media(reduced_motion='reduce')
            played.append(key)
        await press(page.locator('#compare'))
        await expect(page.locator('#reference')).to_be_hidden()
        await page.keyboard.press('Escape')
        await expect(opener).to_be_focused()
    await search.fill('excavator')
    await press(page.locator('[data-asset="decor/excavator"] button'))
    await expect(page.locator('#motions')).to_be_hidden()
    await expect(page.locator('#reference')).to_be_hidden()
    assert await page.locator('#detail-image').get_attribute('style') is None
    await page.close()
    print(width, height, len(played), 'sequences', len(seen), 'steps', max(errors), flush=True)
    return dict(width=width, height=height, touch=touch, reduced=touch, played=played, frames=list(dict.fromkeys(seen)),
                steps=len(seen), maxRegistrationErrorPx=round(max(errors), 4))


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
    (args.output / 'gallery-creatures.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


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
        asyncio.run(check(args, f'http://127.0.0.1:{server.server_port}/', web))
        server.shutdown()


if __name__ == '__main__':
    main()

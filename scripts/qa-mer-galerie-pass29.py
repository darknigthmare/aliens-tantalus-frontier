"""Check the civil crossing, variable playback and real touch swipes."""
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
BASE = '6a34213d720a29b429d72488dee18e5fabbe63d1'
FILES = (*shared['FILES'], 'src/brood-feedback.js')
KEY = 'decker/cross'
REST = 'characters/decker'
ORDER = [REST, REST + '-cross-lift', REST + '-cross-stride', REST + '-cross-land', REST]
SEQUENCES = {KEY: ORDER}
CAPTURES = {(1366, 2): 'franchissement-1366.png', (390, 1): 'levee-390.png',
            (320, 3): 'reception-320.png', (844, 2): 'passage-844.png'}


async def previous(browser, url, errors):
    files = {name: subprocess.check_output(['git', 'show', BASE + ':' + WEB + '/' + name], cwd=ROOT)
             for name in FILES}
    hashes = {name: checksum(blob) for name, blob in files.items()}
    old = ROOT / 'docs/mer-des-chagrins-20261126/VALIDATION_0_10_24.json'
    assert hashes == json.loads(old.read_text())['galleryActions']['files']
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
        if (document.querySelector('#sequence option[value="decker/cross"]')) playable++;
        const done = new Promise(resolve => modal.addEventListener('close', resolve, {once:true}));
        modal.close();
        await done;
      }
      return {cards, playable, rateControl:!!document.querySelector('#rate')};
    }""", list(dict.fromkeys(ORDER)))
    assert stats == dict(cards=1, playable=0, rateControl=False)
    await page.close()
    return dict(commit=BASE, files=hashes, **stats)


async def swipe(page, cdp, direction):
    box = await page.locator('#frame').bounding_box()
    x = box['x'] + box['width'] / 2
    y = box['y'] + box['height'] / 2
    for event, offset in [('touchStart', 0), ('touchMove', 30), ('touchMove', 68), ('touchEnd', 0)]:
        points = [] if event == 'touchEnd' else [dict(x=x + direction * offset, y=y)]
        await cdp.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=points))


# Measure each step on the browser clock. Delayed callbacks can occur on a
# busy runner. Exact scheduled durations and partial-frame changes are also
# tested deterministically in the Node suite.
WATCH = """() => {
  const image = document.querySelector('#detail-image');
  const read = () => [performance.now(),image.getAttribute('src')];
  window.trail=[];
  document.querySelector('#play').addEventListener('click',()=>trail.push(read()),{once:true});
  const observe = new MutationObserver(()=>{
    trail.push(read());
    if (trail.length === 5) observe.disconnect();
  });
  observe.observe(image, {attributes:true,attributeFilter:['src']});
}"""


async def run(browser, url, output, report, width, height):
    touch = width < 1000
    page = await browser.new_page(viewport=dict(width=width, height=height), has_touch=touch,
                                  reduced_motion='reduce' if touch else 'no-preference')
    monitor(page, report['errors'])
    await page.goto(url + 'galerie.html', wait_until='domcontentloaded')
    play, search, picker, rate, pos = [page.locator('#' + key)
                                      for key in ('play', 'search', 'sequence', 'rate', 'position')]

    async def press(button):
        if touch:
            await button.tap()
        else:
            await button.click()

    await press(page.locator('[data-category=series]'))
    visible = page.locator('.card:not([hidden])')
    await expect(visible).to_have_count(94)
    await search.fill('franchissement')
    assert sorted(await visible.evaluate_all('nodes=>nodes.map(c=>c.dataset.asset)')) == sorted(ORDER[1:-1])
    opener = page.locator('[data-asset="characters/decker-cross-lift"] button')
    await press(opener)
    assert await picker.evaluate('s=>[...s.options].map(o=>o.value)') == ['decker/run','decker/interact',KEY]
    await expect(picker).to_have_value(KEY)
    await expect(pos).to_have_text('2 / 5')
    await expect(rate).to_have_text('1×')
    if touch:
        await expect(play).to_be_disabled()
        await expect(rate).to_be_disabled()
        await press(page.locator('#compare'))
        cdp = await page.context.new_cdp_session(page)
        await swipe(page, cdp, -1)
        await expect(pos).to_have_text('3 / 5')
        await swipe(page, cdp, 1)
        await expect(pos).to_have_text('2 / 5')
    else:
        await page.keyboard.press('c')
    await page.keyboard.press('Home')
    await expect(page.locator('#reference')).to_be_visible()
    errors, seen, rates = [], [], []
    for i, drawing in enumerate(ORDER):
        if i and touch:
            await press(page.locator('#next'))
        elif i:
            await page.keyboard.press('ArrowRight')
        state = await page.evaluate(shared['MEASURE'], [drawing, REST])
        assert state['identity'] and state['fits'] and state['error'] < .25, (width, drawing, state)
        assert state['position'] == f'{i+1} / {len(ORDER)}'
        assert state['selected'] == [str(i == j).lower() for j in range(len(ORDER))]
        errors.append(state['error'])
        seen.append(drawing)
        capture = CAPTURES.get((width, i))
        if capture:
            report['captures'][capture] = checksum(await page.screenshot(path=output / capture))
    await page.keyboard.press('ArrowRight')
    await expect(pos).to_have_text('5 / 5')
    if touch:
        await page.emulate_media(reduced_motion='no-preference')
    await expect(play).to_be_enabled()
    await expect(rate).to_be_enabled()
    assert await rate.evaluate('b=>b.offsetWidth>=44 && b.offsetHeight>=44')
    for value, caption in [(1,'1×'), (.5,'½×'), (.25,'¼×')]:
        await page.keyboard.press('Home')
        if value != 1:
            if touch:
                await press(rate)
            else:
                await page.keyboard.press('v')
        await expect(rate).to_have_text(caption)
        await expect(pos).to_have_text('1 / 5')
        await page.evaluate(WATCH)
        await press(play)
        await expect(play).to_have_text('Pause')
        await page.wait_for_function('()=>trail.length === 5', timeout=10000)
        await expect(play).to_have_text('Rejouer')
        trail = await page.evaluate('trail')
        assert [src for _,src in trail] == ['sprites/' + key + '.png' for key in ORDER]
        times = [t for t,_ in trail]
        assert all(b - a >= 150 / value - 25 for a,b in zip(times, times[1:])), (width, value, times)
        rates.append(value)
    await page.wait_for_timeout(700)
    await expect(pos).to_have_text('5 / 5')
    await press(play)
    await expect(play).to_have_text('Pause')
    await page.keyboard.press('v')
    await expect(rate).to_have_text('1×')
    await picker.select_option('decker/run')
    await expect(play).to_have_text('Lire')
    await expect(pos).to_have_text('1 / 4')
    await picker.select_option(KEY)
    await expect(pos).to_have_text('1 / 5')
    await expect(rate).to_be_enabled()
    await press(rate)
    await expect(rate).to_have_text('½×')
    await page.keyboard.press('Escape')
    await expect(opener).to_be_focused()
    await press(opener)
    await expect(rate).to_have_text('1×')
    await page.close()
    print(width, height, len(seen), 'steps', rates, max(errors), flush=True)
    return dict(width=width, height=height, touch=touch, reduced=touch, played=[KEY],
                frames=list(dict.fromkeys(seen)), steps=len(seen), maxRegistrationErrorPx=round(max(errors),4),
                rates=rates, swipe=touch, keyboard=True)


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
    (args.output / 'gallery-cross.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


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

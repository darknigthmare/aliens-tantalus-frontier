"""Exercise the state selector on actual gallery cards, from source or dist."""
import argparse
import hashlib
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def checksum(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(browser, url, output, report, width, height):
    touch = width < 1000
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch,
                            reduced_motion='reduce' if touch else 'no-preference')
    page.on('pageerror', lambda e: report['errors'].append(str(e)))
    page.on('response', lambda r: report['errors'].append(r.url) if r.status >= 400 else None)
    page.goto(url, wait_until='domcontentloaded')
    modal = page.locator('#detail')
    states = page.locator('#states')
    results = []
    captures = report['captures']

    def press(button):
        button.tap() if touch else button.click()

    def verify(identity):
        expected = 'sprites/' + identity + '.png'
        meta = page.evaluate("""async () => {
          const image = document.querySelector('#detail-image');
          await image.decode();
          const link = document.querySelector('#detail-download');
          const frame = document.querySelector('#detail');
          const visible = [...document.querySelectorAll('#states button, #close, #detail-download, #detail-image')];
          const bounds = visible.map(btn => btn.getBoundingClientRect());
          return { src:image.getAttribute('src'), title:image.alt,
            href:link.getAttribute('href'), download:link.download,
            fits:bounds.every(b => b.width > 0 && b.left >= 0 && b.right <= innerWidth &&
              b.top >= 0 && b.bottom <= innerHeight) && frame.scrollWidth <= frame.clientWidth + 1,
            sizes:document.querySelector('#detail-meta').textContent.includes(image.naturalWidth+' × '+image.naturalHeight),
            selected:[...document.querySelectorAll('#states button')].map(b=>b.getAttribute('aria-pressed')) };
        }""")
        assert meta['src'] == meta['href'] == expected and meta['sizes'] and meta['fits'], (identity, meta, width, height)
        assert meta['download'] == identity.replace('/', '-') + '.png'
        assert meta['title'] == page.locator('#detail-title').text_content()
        return meta['selected']

    families = [['effects/' + name + suffix for suffix in ('-rise', '', '-fade')]
                for name in ('acid', 'flame', 'foam', 'impact', 'muzzle', 'spark')]
    families.append(['equipment/armory-rack-stocked', 'equipment/armory-rack'])
    for family in families:
        page.locator('#search').fill(family[0].split('/')[1])
        opener = page.locator('[data-asset="' + family[0] + '"] button')
        press(opener)
        assert states.is_visible() and states.locator('button').count() == len(family)
        for i, key in enumerate(family):
            press(states.locator('button').nth(i))
            assert verify(key) == ['true' if j == i else 'false' for j in range(len(family))]
            results.append(key)
            if (width, key) in [(1366, 'equipment/armory-rack-stocked'), (390, 'effects/foam'),
                                 (390, 'equipment/armory-rack'), (320, 'effects/spark-fade')]:
                name = str(width) + '-' + key.split('/')[1] + '.png'
                page.screenshot(path=output / name)
                captures[name] = checksum(output / name)
        page.keyboard.press('ArrowRight')
        assert verify(family[0]) == ['true'] + ['false'] * (len(family)-1)
        page.keyboard.press('ArrowLeft')
        assert verify(family[-1])[-1] == 'true'
        page.keyboard.press('Escape')
        modal.wait_for(state='hidden')
        assert opener.evaluate('(el) => el === document.activeElement')
    # An unrelated card should keep the selected filter and lose the state controls.
    page.locator('#search').fill('audio-tranquillizer')
    press(page.locator('[data-asset="decor/audio-tranquillizer"] button'))
    assert states.is_hidden() and verify('decor/audio-tranquillizer') == []
    press(page.locator('#close'))
    assert modal.is_hidden() and page.locator('#search').input_value() == 'audio-tranquillizer'
    page.close()
    return dict(width=width, height=height, touch=touch, keys=results, families=len(families))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    out = args.output.resolve()
    if out == root or root in out.parents:
        parser.error('Choose an output outside the checkout')
    out.mkdir(exist_ok=True, parents=True)
    web = (root / 'dist' if args.built else root) / 'dlc/sea-of-sorrows-visual'
    data = dict(errors=[], captures={}, views=[], files={name: checksum(web / name)
                for name in ['src/gallery.js', 'galerie.html', 'src/art-pack.js']})
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(web))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/galerie.html'
        browser = pw.chromium.launch(executable_path=args.chromium)
        data['chromium'] = browser.version
        for w, h in [(1366, 768), (390, 844), (320, 568), (844, 390)]:
            data['views'].append(run(browser, url, out, data, w, h))
            print(w, h, 'OK', flush=True)
        browser.close()
        server.shutdown()
    assert not data['errors'], data['errors']
    (out / 'gallery.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()

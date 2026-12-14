#!/usr/bin/env python3
"""Compare the two rendering adapters on the same recorded events in Chromium."""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import runpy
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
REFERENCE = '305503edb82039d5a943f4e13918205e30092c62'
ADAPTER = '/sea-of-sorrows-visual/src/png-renderer.js'
RATES = [20, 24, 25, 30, 50, 60, 90, 120, 144]
# Share the passive event recorder, frozen page and canvas observer with PASS23.
qa = runpy.run_path(str(ROOT / 'scripts/qa-mer-effects-pass23-20261214.py'))
checksum = qa['checksum']


class Handler(qa['Handler']):
    baseline = None

    def do_GET(self):
        if self.baseline and self.path.split('?')[0] == ADAPTER:
            self.send_response(200)
            self.send_header('Content-Type', 'text/javascript')
            self.send_header('Content-Length', str(len(self.baseline)))
            self.end_headers()
            self.wfile.write(self.baseline)
            return
        super().do_GET()


def cycle(page, role, item, mode, fps, report, capture_to):
    info = page.evaluate('row => loadCase(row)', dict(id=role, **item))
    assert info == dict(room=item['room'], mode=mode)
    for _ in range(160):
        if page.evaluate("!Object.values(SoSPngRenderer.status().assets).includes('loading')"):
            break
        page.wait_for_timeout(50)
    else:
        raise TimeoutError('Room images failed to settle')
    phases = []
    for _ in range(fps):
        step = page.evaluate("dt => sample(['frame', 0, dt])", 1 / fps)
        assert step['paused'] and step['sameSave'] and step['error'] <= .002
        if not step['draws']:
            assert not step['reduced']
            return phases
        draw, = step['draws']
        assert draw['inside'] and 0 <= draw['alpha'] <= 1
        assert [d['id'] for d in step['reduced']] == [role]
        # At 50 fps, repeated subtraction can leave an invisible final
        # draw at machine epsilon. Count only non-zero alpha samples.
        if draw['alpha'] == 0:
            continue
        if phases and phases[-1]['id'] == draw['id']:
            phases[-1]['frames'] += 1
            continue
        phases.append(dict(id=draw['id'], frames=1))
        if capture_to and mode == 'HYBRID' and role != 'impact' and fps in [20, 24]:
            name = f"{mode}-{item['room']}-{draw['id']}-{fps}.png"
            report['captures'][name] = checksum(page.screenshot(path=capture_to / name))
    raise AssertionError('The event did not clear')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--built', action='store_true')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    out = args.output.resolve()
    if ROOT in (out, *out.parents) or out.exists() and any(out.iterdir()):
        parser.error('Choose an empty directory outside the repository.')
    out.mkdir(exist_ok=True, parents=True)
    web = (ROOT / 'dist' if args.built else ROOT) / 'dlc'
    old = subprocess.check_output(['git', 'show', REFERENCE + ':dlc' + ADAPTER], cwd=ROOT)
    current = (web / ADAPTER.lstrip('/')).read_bytes()
    report = dict(version='0.10.21', errors=[], rates=RATES, sources={}, cycles=[], captures={},
                  reference=REFERENCE, beforeSha256=checksum(old), afterSha256=checksum(current),
                  method='Mêmes événements et sauvegardes des deux parcours PASS23, relus dans Chromium. '
                         'Seul le rendu PNG est remplacé par sa version antérieure pour le témoin. '
                         'Pas de dessin constants sur horloge figée, sans mesure de performance matérielle. '
                         'Chaque image est répétée en pause, en mouvement réduit puis en mode normal. '
                         'Les opacités nulles à trois décimales sont exclues des décomptes. '
                         'Chaque séquence finit par une image sans effet.')
    scenarios = json.loads(subprocess.check_output(['node', '-e', qa['CASES']], cwd=ROOT))
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(web))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/sea-of-sorrows-visual/?qa'
        browser = pw.chromium.launch(executable_path=args.chromium)
        report['chromium'] = browser.version
        for source, adapter in [('before', old), ('after', current)]:
            Handler.baseline = old if source == 'before' else None
            page = qa['start'](browser, url, report)
            assert page.evaluate("async path => (await fetch(path)).text()", ADAPTER) == adapter.decode()
            index = 0
            for mode, cases in scenarios.items():
                for role in ['flame', 'impact', 'muzzle']:
                    item = cases[role]
                    key = f"{mode}-{item['room']}-{role}"
                    report['sources'][key] = dict(save=checksum(item['save'].encode()),
                        event=checksum(json.dumps(item['event'], separators=(',', ':')).encode()))
                    for fps in RATES:
                        if source == 'before':
                            report['cycles'].append(dict(mode=mode, effect=role, source=key, room=item['room'],
                                                         fps=fps, paused=True, sameSave=True, reduced=True))
                        row = report['cycles'][index]
                        index += 1
                        phases = cycle(page, role, item, mode, fps, report, out if source == 'after' else None)
                        row[source] = phases
                        expected = [role + '-rise', role, role + '-fade']
                        if source == 'before' and role != 'impact' and fps in [20, 24]:
                            del expected[0 if fps == 20 else 1]
                        assert [p['id'] for p in phases] == expected, row
                        if source == 'after' and (role == 'impact' or fps >= 25):
                            assert phases == row['before'], row
                    print(source, key, 'OK', flush=True)
            page.close()
        browser.close()
        server.shutdown()
    assert not report['errors'] and len(report['captures']) == 12
    assert (web / ADAPTER.lstrip('/')).read_bytes() == current
    (out / 'vfx.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()

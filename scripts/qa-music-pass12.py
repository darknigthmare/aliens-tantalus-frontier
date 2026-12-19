"""Check all PASS12 arrangements in a live AudioDirector and Chromium.

An isolated page uses the real unlock gesture, manifest, bank, hash checks,
media elements and music mixer. The scene IDs are sent directly to the
director. Campaign routing is covered by verify-music-pass12.mjs. Seek near
each end to test looping or natural release without waiting 72 minutes.
"""
import argparse
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

REPO = Path(__file__).resolve().parents[1]
PROOF = REPO / 'docs/development/MUSIC_PASS12_20261213.json'
SOURCES = ['src/audio.js', 'src/audio-assets-v77.js', 'src/audio-cues-v188.js',
           'src/music-score-pass12.js', 'assets/audio/manifest.json']
PAGE = b'''<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">
<button disabled>Play</button><script type="module">
import { AudioDirector } from '/src/audio.js';
const button = document.querySelector('button');
window.director = new AudioDirector();
button.onclick = () => director.unlock();
button.disabled = false;
</script>'''


class Server(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(REPO), **kwargs)

    def log_message(self, *args):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.send_header('Content-Length', str(len(PAGE)))
            self.end_headers()
            self.wfile.write(PAGE)
        elif path in self.server.paths:
            super().do_GET()
        else:
            self.send_error(404)

    def do_HEAD(self):
        self.send_error(405)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(browser, tracks, report):
    context = browser.new_context(service_workers='block')
    page = context.new_page()
    page.set_default_timeout(45000)
    errors = report['errors']
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('response', lambda response: errors.append(response.url) if response.status >= 400 else None)
    page.goto(report['origin'], wait_until='domcontentloaded')
    page.get_by_role('button').click()
    page.wait_for_function("""() => director.unlockStatus === 'running'
      && director.manifestStatus === 'ready'
      && !director.effectPending.size && !director.bank.pending.size""")
    for scene, expected in tracks.items():
        print(expected['id'], scene, flush=True)
        assert page.evaluate('id => director.setScene(id)', scene), scene
        page.wait_for_function("""id => {
          const live = [...director.musicVoices].filter(v => !v.stopping);
          return live.length === 1 && live[0].scene === id && !live[0].audio.paused
            && live[0].audio.volume > 0 && live[0].audio.currentTime > .12;
        }""", arg=scene)
        stats = page.evaluate("""async () => {
          const {audio} = [...director.musicVoices].find(v => !v.stopping);
          const data = await (await fetch(audio.currentSrc)).arrayBuffer();
          const hash = await crypto.subtle.digest('SHA-256', data);
          const sha256 = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
          const stats = {sha256, duration:audio.duration, loop:audio.loop,
            bytes:data.byteLength, position:audio.currentTime, cacheBytes:director.bank.bytes};
          audio.currentTime = audio.duration - .33;
          return stats;
        }""")
        assert stats['sha256'] == expected['sha256'] and stats['bytes'] == expected['bytes'], scene
        assert abs(stats['duration'] - expected['durationSeconds']) < .05, stats
        assert stats['loop'] == expected['loop'] and stats['cacheBytes'] <= 32 * 1024 * 1024, stats
        if expected['loop']:
            page.wait_for_function("""id => [...director.musicVoices].some(v => v.scene === id
              && !v.stopping && !v.audio.paused && !v.audio.seeking
              && v.audio.currentTime > .03 && v.audio.currentTime < 6)""", arg=scene)
            stats['boundary'] = 'wrapped'
        else:
            page.wait_for_function("""() => director.musicStatus === 'finished' && !director.musicVoices.size""")
            assert not page.evaluate('() => director.playScene()')
            stats['boundary'] = 'ended'
        report['tracks'][scene] = stats
    assert page.evaluate("""() => {
      director.dispose();
      return !director.musicVoices.size && !director.bank.bytes && !director.bank.failures.size;
    }""")
    context.close()
    assert not errors, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    out = args.output.resolve()
    if out == REPO or REPO in out.parents:
        raise SystemExit('Keep evidence outside the repository.')
    out.mkdir(exist_ok=True, parents=True)
    proof = json.loads(PROOF.read_text())
    manifest = json.loads((REPO / 'assets/audio/manifest.json').read_text())
    assert len(proof['tracks']) == 26
    report = {'status': 'failed', 'method': __doc__, 'tracks': {}, 'errors': [],
              'scripts': {p.name: digest(p) for p in [*(REPO / s for s in SOURCES), PROOF, Path(__file__)]}}
    with ThreadingHTTPServer(('127.0.0.1', 0), Server) as server:
        server.paths = {'/' + f for f in SOURCES} | {s['path'] for group in manifest['tracks'].values()
                                                   for slot in group.values() for s in slot['sources']}
        server.request_queue_size = 128
        report['origin'] = 'http://127.0.0.1:' + str(server.server_port) + '/'
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.environ.get('ATF_CHROMIUM_EXECUTABLE', '/usr/bin/chromium'))
                report['chromium'] = browser.version
                run(browser, proof['tracks'], report)
                browser.close()
            report['status'] = 'passed'
        finally:
            server.shutdown()
            (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n')


if __name__ == '__main__':
    main()

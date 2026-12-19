#!/usr/bin/env python3
"""Exercise the real observation bus with and without the survey adapter, then render its sounds."""
import argparse
from array import array
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import math
from pathlib import Path
import sys
from threading import Thread
import wave

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
VISUAL = 'dlc/sea-of-sorrows-visual/'
MODULE = VISUAL + 'src/site-feedback.js'
RATE = 48000


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# Both runs use the same game clock and the actual objective. Rendering and audio
# may inspect the campaign but must never alter the outcome of the operation.
RUN = """() => {
  const game = new SoSCore.Game(), bus = new SoSSoundscape.CueBus();
  game.state.objectiveIndex = SoSCore.objectiveOrder.indexOf('o07-02');
  game.enter('s21');
  Object.assign(game.p, {x:game.current.x, z:game.current.z});
  const cues = [];
  for (let i = 0; i < 60; i++) {
    game.state.stats.time += .05;
    game.advanceWork(.05);
    bus.update(game);
    for (const cue of bus.drain()) {
      if (cue.kind !== 'excavator' || !cue.phase) continue;
      if (!bus.captionsAt(game.state.stats.time).some(c => c.text === cue.text))
        throw Error('Missing caption ' + cue.phase);
      cues.push(cue);
    }
  }
  return {cues, done:game.state.flags.dig_seen, state:JSON.stringify(game.state),
          cleared:!bus.captionsAt(game.state.stats.time).some(c=>c.kind==='excavator')};
}"""

RENDER = """async ({phase,rate}) => {
  const pcm = SoSSoundscape.site.samples(phase, rate);
  const ctx = new OfflineAudioContext(1, pcm.length, rate);
  const source = ctx.createBufferSource();
  source.buffer = ctx.createBuffer(1, pcm.length, rate);
  source.buffer.copyToChannel(pcm, 0);
  source.connect(ctx.destination);
  source.start();
  const channel = (await ctx.startRendering()).getChannelData(0);
  return Array.from(channel, value=>Math.round(value*32767) + 0);
}"""

MIX = """async cue => {
  const mixer = new SoSSoundscape.Mixer({enabled:true, master:1, effects:1});
  mixer.unlock();
  mixer.set(true);
  const ctx = mixer.ctx;
  await ctx.resume();
  const audible = mixer.play(cue) && mixer.voices.size===1;
  mixer.set(false);
  const paused = !mixer.voices.size && !mixer.play(cue);
  mixer.set(true);
  await ctx.resume();
  const muted = ['master','effects','enabled'].every(key => {
    mixer.configure({master:1, effects:1, enabled:true, [key]:key==='enabled'?false:0});
    return !mixer.play(cue) && mixer.voices.size===0;
  });
  await mixer.dispose();
  return {audible,paused,muted};
}"""


def observe(out, browser):
    errors = []
    page = browser.new_page(reduced_motion='reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/src/site-feedback.js', lambda route: route.fulfill(body='', content_type='text/javascript'))
    page.goto(url)
    before = page.evaluate(RUN)
    page.unroute('**/src/site-feedback.js')
    page.add_script_tag(url=url + 'src/site-feedback.js')
    after = page.evaluate(RUN)
    assert before['done'] and after['done'] and before['state'] == after['state']
    assert not before['cues'] and after['cleared']
    assert [c['phase'] for c in after['cues']] == ['start', 'lower', 'curl', 'return']
    checks = page.evaluate(MIX, after['cues'][0])
    checks.update(sameState=True, completed=True, captionsCleared=True, reducedMotion=True)
    assert all(checks.values()) and not errors, (checks, errors)
    rows = []
    for cue in after['cues']:
        phase = cue['phase']
        samples = array('h', page.evaluate(RENDER, dict(phase=phase, rate=RATE)))
        peak = max(map(abs, samples)) / 32767
        rms = math.sqrt(sum(n*n for n in samples) / len(samples)) / 32767
        assert 0.005 < rms < peak < 0.2
        if sys.byteorder == 'big':
            samples.byteswap()
        payload = samples.tobytes()
        with wave.open(str(out / (phase + '.wav')), 'wb') as stream:
            stream.setparams((1, 2, RATE, len(samples), 'NONE', 'not compressed'))
            stream.writeframes(payload)
        rows.append(dict(phase=phase, caption=cue['text'], before=False, after=True,
                         sha256=sha256(payload).hexdigest(), samples=len(samples),
                         peak=round(peak, 6), rms=round(rms, 6)))
    page.close()
    return dict(coverage=dict(before=0, after=len(rows), total=4), cases=rows, checks=checks,
                chromium=browser.version, sampleRate=RATE, encoding='PCM_S16LE', errors=errors,
                moduleSha256=sha256((ROOT / MODULE).read_bytes()).hexdigest())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    handler = partial(QuietHandler, directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/' + VISUAL
        browser = pw.chromium.launch(executable_path=args.chromium, args=['--autoplay-policy=no-user-gesture-required'])
        data = observe(args.output, browser)
        browser.close()
        server.shutdown()
    (args.output / 'site-feedback.json').write_text(json.dumps(data, indent=2, ensure_ascii=False)+'\n', encoding='utf8')
    print(data['coverage'], data['checks'])

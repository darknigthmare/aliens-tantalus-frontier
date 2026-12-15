#!/usr/bin/env python3
"""Render the S32 layers in Chromium and check the real game with keyboard and touch input."""
from argparse import ArgumentParser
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
MODULE = VISUAL + 'src/brood-feedback.js'
RATE = 48000
PHASES = ['closed', 'tense', 'opening', 'open']


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


RENDER = """async ({phase,rate}) => {
  const pcm = SoSBroodFeedback.samples(phase, rate);
  const ctx = new OfflineAudioContext(1, pcm.length, rate);
  const source = ctx.createBufferSource();
  source.buffer = ctx.createBuffer(1, pcm.length, rate);
  source.buffer.copyToChannel(pcm, 0);
  source.connect(ctx.destination);
  source.start();
  const channel = (await ctx.startRendering()).getChannelData(0);
  return Array.from(channel, value => Math.round(value * 32767) + 0);
}"""


def render_audio(page, out, phase, caption):
    values = array('h', page.evaluate(RENDER, dict(phase=phase, rate=RATE)))
    peak = max(map(abs, values)) / 32767
    rms = math.sqrt(sum(n*n for n in values) / len(values)) / 32767
    assert .005 < rms < peak < .2
    if sys.byteorder == 'big':
        values.byteswap()
    payload = values.tobytes()
    path = out / (phase + '.wav')
    with wave.open(str(path), 'wb') as stream:
        stream.setparams((1, 2, RATE, len(values), 'NONE', 'not compressed'))
        stream.writeframes(payload)
    return dict(phase=phase, caption=caption, before=False, after=True, file=path.name,
                bus='ambience' if phase == 'echo' else 'effects',
                sha256=sha256(payload).hexdigest(), wavSha256=sha256(path.read_bytes()).hexdigest(),
                samples=len(values), peak=round(peak, 6), rms=round(rms, 6))


# The first pass skips only this observer. Native work, its persisted state and
# the flags must be identical bit for bit before and after loading it.
COMPARE = """() => {
  const game = new SoSCore.Game(), bus = new SoSSoundscape.CueBus();
  game.state.objectiveIndex = SoSCore.objectiveOrder.indexOf('o12-02');
  game.enter('s32');
  Object.assign(game.p, {x:game.current.x, z:game.current.z});
  const cues = [], generic = [];
  for (let i = 0; i < 50; i++) {
    game.state.stats.time += .05;
    game.advanceWork(.05);
    bus.update(game);
    for (const cue of bus.drain()) {
      if (cue.kind === 'work') generic.push(cue);
      if (cue.kind !== 'brood' || !cue.phase) continue;
      if (!bus.captionsAt(game.state.stats.time).some(c => c.text === cue.text))
        throw Error('Missing caption ' + cue.phase);
      cues.push(cue);
    }
  }
  return {cues, generic, done:game.state.flags.brood_seen, save:game.exportSave(),
          cleared:!bus.captionsAt(game.state.stats.time).some(c=>c.kind==='brood')};
}"""

# Start from a schema 8 fixture with the preceding objectives completed and
# the chamber cleared. Import through the real validator and retain enemy slots.
FIXTURE = """() => {
  const game = new SoSCore.Game(), state = game.state;
  state.presentation = __sos.game.state.presentation;
  state.objectiveIndex = SoSCore.objectiveOrder.indexOf('o12-02');
  state.completed = SoSCore.objectiveOrder.slice(0, state.objectiveIndex);
  state.flags = Object.fromEntries(state.completed.map(id=>[SoSCore.OBJECTIVES[id].flag, true]));
  game.enter('s32');
  Object.assign(game.p, {x:game.current.x, z:game.current.z});
  for (const e of game.rs.enemies) Object.assign(e, {hp:0, mode:'dead'});
  __sos.game.importSave(game.exportSave());
  __sos.handleEvents();
  __sos.updateHUD();
  return __sos.game.nearby().id;
}"""

# Observe the return value from the native mixer, never replace audio or game input.
LISTEN = """() => {
  const {audio, game} = __sos, play = audio.play.bind(audio);
  window.trace28 = {signals:[], captions:[], generic:0};
  audio.play = cue => {
    const audible = play(cue);
    if (cue.kind === 'work') trace28.generic++;
    if (cue.kind === 'brood' && cue.phase) trace28.signals.push({
      phase:cue.phase, heard:audible, label:cue.text, seconds:game.rs.work['o12-02']
    });
    return audible;
  };
  const el = document.getElementById('soundCaption');
  new MutationObserver(() => {
    if (el.textContent) trace28.captions.push(el.textContent);
  }).observe(el,{childList:true});
}"""

MIX = """async () => {
  const mixer = new SoSSoundscape.Mixer({enabled:true, master:1, effects:1, ambience:1});
  mixer.unlock();
  mixer.set(true);
  const ctx = mixer.ctx;
  await ctx.resume();
  const destinations = [];
  const connect = AudioBufferSourceNode.prototype.connect;
  AudioBufferSourceNode.prototype.connect = function(bus, ...args) {
    destinations.push(Object.keys(mixer.buses).find(name=>mixer.buses[name]===bus));
    return connect.call(this, bus, ...args);
  };
  try {
    const cue = {kind:'brood',phase:'opening'};
    const muted = [
      {enabled:false}, {master:0}, {ambience:0,effects:0}
    ].every(opts => {
      mixer.configure({master:1,effects:1,ambience:1,enabled:true,...opts});
      return !mixer.play(cue) && !mixer.voices.size;
    });
    const actual = [];
    for (const [effects,ambience] of [[1,1],[1,0],[0,1]]) {
      mixer.configure({master:1,enabled:true,effects,ambience});
      mixer.set(true);
      await ctx.resume();
      destinations.length=0;
      if (!mixer.play(cue) || mixer.voices.size!==1) throw Error('No S32 voice');
      actual.push(destinations.slice());
      mixer.play({kind:'brood',phase:null});
      if (mixer.voices.size || mixer.broodVoice) throw Error('Voice not stopped');
    }
    mixer.set(false);
    const paused = !mixer.play(cue) && !mixer.voices.size;
    return {muted,paused,buses:actual};
  } finally {
    AudioBufferSourceNode.prototype.connect = connect;
    await mixer.dispose();
  }
}"""


def wait_for_caption(page, phase):
    caption = page.evaluate('p => SoSBroodFeedback.captions[p]', phase)
    page.wait_for_function("text=>document.querySelector('#soundCaption').textContent===text", arg=caption)
    label = page.locator('#soundCaption')
    assert label.is_visible() and label.get_attribute('aria-hidden') == 'false'
    return caption


def capture(page, out, phase, touch):
    caption = wait_for_caption(page, phase)
    path = out / (('touch-' if touch else 'keyboard-') + phase + '.png')
    image = page.screenshot(path=path)
    return dict(file=path.name, sha256=sha256(image).hexdigest(), caption=caption)


def field(browser, url, out, errors, captions, touch=False):
    page = browser.new_page(viewport=dict(width=390, height=844) if touch else dict(width=1120, height=720),
                            has_touch=touch, is_mobile=touch, reduced_motion='reduce' if touch else 'no-preference')
    page.set_default_timeout(30000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url + '?qa')
    if touch:
        page.locator('#reduceMotion').check()
        page.locator('#presentation').select_option('CLASSIC')
    else:
        page.locator('#sound').check()
    page.locator('#newBtn').click()
    page.locator('#storyContinue').click()
    assert page.evaluate(FIXTURE) == 'o12-02'
    page.evaluate(LISTEN)
    page.wait_for_function("!__sos.isPaused() && !document.getElementById('roomArrival').classList.contains('show')")
    images = []
    if touch:
        assert page.evaluate('__sos.renderer.reduced && !__sos.getSettings().sound')
        client = page.context.new_cdp_session(page)
        box = page.locator('#touchInteract').bounding_box()
        point = dict(x=box['x'] + box['width']/2, y=box['y'] + box['height']/2)
        client.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[point]))
        images.append(capture(page, out, 'opening', True))
        page.wait_for_function('__sos.game.state.flags.brood_seen')
        client.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
    else:
        page.wait_for_function("__sos.audio.ctx?.state==='running'")
        page.keyboard.down('e')
        wait_for_caption(page, 'tense')
        page.keyboard.up('e')
        page.wait_for_function("!__sos.game.activeWork && !__sos.audio.broodVoice && !document.getElementById('soundCaption').textContent")
        stopped = page.evaluate("__sos.game.rs.work['o12-02']")
        assert .5 - 1e-7 <= stopped < 1.25, stopped
        page.keyboard.down('e')
        wait_for_caption(page, 'opening')
        page.keyboard.press('Escape')
        page.keyboard.up('e')
        page.wait_for_function("__sos.isPaused() && !__sos.audio.broodVoice && !document.getElementById('soundCaption').textContent")
        paused_at = page.evaluate("__sos.game.rs.work['o12-02']")
        assert 1.25 - 1e-7 <= paused_at < 2, paused_at
        page.locator('#saveNow').click()
        page.locator('#backMenu').click()
        page.locator('#continueBtn').click()
        page.wait_for_function("!__sos.isPaused() && __sos.audio.ctx.state==='running'")
        assert page.evaluate("__sos.game.rs.work['o12-02']") == paused_at
        assert page.evaluate('trace28.signals.length') == 3
        page.keyboard.down('e')
        wait_for_caption(page, 'open')
        page.wait_for_function('__sos.game.state.flags.brood_seen')
        page.keyboard.up('e')
    page.wait_for_function("!__sos.audio.broodVoice && !document.getElementById('soundCaption').textContent")
    result = page.evaluate("""() => ({...trace28, presentation:__sos.game.state.presentation,
      seconds:__sos.game.rs.work['o12-02'], operations:__sos.game.state.stats.operations,
      completed:__sos.game.state.flags.brood_seen, reducedMotion:__sos.renderer.reduced,
      captionsCleared:!document.getElementById('soundCaption').textContent,
      valid:__sos.game.validate(__sos.game.state)})""")
    assert result['valid'] and result['completed'] and result['seconds'] == 2.5 and result['operations'] == 1
    assert not result['generic'] and result['captionsCleared']
    assert [c['phase'] for c in result['signals']] == PHASES, result
    assert all(c['heard'] != touch for c in result['signals']), result
    assert all(c in result['captions'] for c in captions), result
    if not touch:
        result.update(stoppedAt=stopped, reloadedAt=paused_at)
        # A screenshot can take longer than an entire phase on a busy host.
        # Keep image encoding outside the keyboard timing measurements.
        page.locator('#storyContinue').click()
        for phase in PHASES:
            assert page.evaluate(FIXTURE) == 'o12-02'
            page.wait_for_function("!__sos.isPaused() && !document.getElementById('roomArrival').classList.contains('show')")
            page.keyboard.down('e')
            images.append(capture(page, out, phase, False))
            page.keyboard.up('e')
            if page.locator('#storyContinue').is_visible():
                page.locator('#storyContinue').click()
    result.update(input='touch' if touch else 'keyboard', captures=images)
    page.close()
    return result


def observe(browser, url, out):
    errors = []
    page = browser.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/src/brood-feedback.js', lambda route: route.fulfill(body='', content_type='text/javascript'))
    page.goto(url)
    before = page.evaluate(COMPARE)
    page.unroute('**/src/brood-feedback.js')
    page.reload()
    after = page.evaluate(COMPARE)
    assert before['done'] and after['done'] and before['save'] == after['save']
    assert before['generic'] and not before['cues'] and not after['generic'] and after['cleared']
    assert [cue['phase'] for cue in after['cues']] == PHASES
    mix = page.evaluate(MIX)
    assert mix['buses'] == [['effects', 'ambience'], ['effects'], ['ambience']] and mix['muted'] and mix['paused'], mix
    rows = [render_audio(page, out, cue['phase'], cue['text']) for cue in after['cues']]
    echo = render_audio(page, out, 'echo', 'Écho dans la cavité')
    page.close()
    runs = [field(browser, url, out, errors, [c['caption'] for c in rows], touch) for touch in [False, True]]
    assert not errors, errors
    checks = dict(sameState=True, muted=mix['muted'], paused=mix['paused'], audible=True,
                  reducedMotion=runs[1]['reducedMotion'], completed=True, captionsCleared=True,
                  cancelled=True, reloaded=True, noReplay=True, independentBuses=True)
    assert all(checks.values())
    return dict(coverage=dict(before=0, after=len(rows), total=4), cases=rows, echo=echo,
                checks=checks, chromium=browser.version, sampleRate=RATE, encoding='PCM_S16LE',
                errors=errors, moduleSha256=sha256((ROOT / MODULE).read_bytes()).hexdigest(),
                fixture='S32, sauvegarde de test validée en version 8, objectifs antérieurs acquis et salle dégagée. Comparaison du même repérage avec et sans le module. Observation des appels au mélangeur et des connexions Web Audio. Chaque capture clavier provient d’une nouvelle lecture de la même sauvegarde pour isoler le délai de compression.',
                runs=runs, buses=mix['buses'])


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    handler = partial(QuietHandler, directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/' + VISUAL
        browser = pw.chromium.launch(executable_path=args.chromium)
        data = observe(browser, url, args.output)
        browser.close()
        server.shutdown()
    (args.output / 'brood-feedback.json').write_text(json.dumps(data, indent=2, ensure_ascii=False)+'\n', encoding='utf8')
    print(data['coverage'], data['checks'])

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import '../dlc/sea-of-sorrows/src/data.js';
import '../dlc/sea-of-sorrows/src/core.js';
import '../dlc/sea-of-sorrows/src/soundscape.js';
import '../dlc/sea-of-sorrows/src/render.js';
import '../dlc/sea-of-sorrows-visual/src/art-pack.js';
import '../dlc/sea-of-sorrows-visual/src/png-renderer.js';
import '../dlc/sea-of-sorrows-visual/src/site-feedback.js';
import '../dlc/sea-of-sorrows-visual/src/brood-feedback.js';

const read = file => readFileSync(new URL('../' + file, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const visual = 'dlc/sea-of-sorrows-visual/';
const source = read(visual + 'src/brood-feedback.js');
const phases = ['closed', 'tense', 'opening', 'open'];
const times = [0, .5, 1.25, 2];
const { CueBus } = globalThis.SoSSoundscape;
const { samples, captions } = globalThis.SoSBroodFeedback;
const id = 'o12-02';

function chamber() {
  const game = new SoSCore.Game(), state = game.state;
  state.objectiveIndex = SoSCore.objectiveOrder.indexOf(id);
  state.completed = SoSCore.objectiveOrder.slice(0, state.objectiveIndex);
  state.flags = Object.fromEntries(state.completed.map(key => [SoSCore.OBJECTIVES[key].flag, true]));
  game.enter('s32');
  Object.assign(game.p, {x: game.current.x, z: game.current.z});
  assert.equal(game.nearby().id, id);
  assert.equal(game.operation(game.nearby()).duration, 2.5);
  assert.ok(game.validate(game.state));
  return game;
}

test('Le module est chargé avant le démarrage et fournit aussi cinq couches hors ligne', () => {
  const html = read(visual + 'index.html').toString();
  let previous = -1;
  for (const file of ['../sea-of-sorrows/src/soundscape.js', 'src/png-renderer.js',
    'src/site-feedback.js', 'src/brood-feedback.js', '../sea-of-sorrows/src/main.js']) {
    const at = html.indexOf('src="' + file + '"');
    assert.ok(at > previous && html.lastIndexOf('src="' + file + '"') === at, file);
    previous = at;
  }
  const sandbox = {};
  runInNewContext(source.toString(), sandbox);
  assert.equal(sandbox.SoSSoundscape, undefined);
  const api = sandbox.SoSBroodFeedback;
  runInNewContext(source.toString(), sandbox);
  assert.equal(sandbox.SoSBroodFeedback, api);
  assert.deepEqual(Object.keys(api.captions), phases);
  for (const key of [...phases, 'echo']) {
    const pcm = api.samples(key, 44100);
    assert.deepEqual(Array.from(pcm), Array.from(samples(key, 44100)));
    assert.ok(pcm.every(x => Number.isFinite(x) && Math.abs(x) < .2));
    assert.ok(pcm[0] === 0 && pcm.at(-1) === 0);
  }
  assert.throws(() => samples('__proto__'), RangeError);
  assert.throws(() => samples('open', Infinity), RangeError);
});

test('S32 · quatre seuils en 2,5 s, une légende et un seul départ sonore par étape', () => {
  for (const fps of [20, 30, 60, 144]) {
    const game = chamber(), bus = new CueBus(), observed = [];
    for (let frame = 0; frame < fps * 2.5; frame++) {
      game.state.stats.time += 1 / fps;
      game.advanceWork(1 / fps);
      const before = game.exportSave();
      bus.update(game);
      bus.update(game);
      assert.equal(game.exportSave(), before);
      const batch = bus.drain();
      assert.ok(!batch.some(c => c.kind === 'work'));
      for (const cue of batch.filter(c => c.kind === 'brood' && c.phase)) {
        const start = times[observed.length];
        assert.ok(cue.time + 1e-7 >= start && cue.time <= start + 1 / fps + 1e-7);
        assert.equal(cue.phase, SoSPngRenderer.broodPhase(game));
        assert.equal(cue.text, captions[cue.phase]);
        observed.push(cue.phase);
      }
      assert.deepEqual(bus.captionsAt(game.state.stats.time).filter(c => c.kind === 'brood').map(c => c.phase),
        game.activeWork ? [observed.at(-1)] : []);
    }
    assert.deepEqual(observed, phases);
    assert.equal(game.state.flags.brood_seen, true);
    assert.equal(game.state.stats.operations, 1);
    bus.update(game);
    assert.deepEqual(bus.drain(), []);
  }
});

test('Relâchement, pause, changement de salle et chargement conservent le seuil sans rejouer le son', () => {
  for (const [index, t] of times.entries()) {
    const game = chamber(), bus = new CueBus();
    game.advanceWork(t + .1);
    bus.update(game);
    assert.deepEqual(bus.drain().map(c => c.phase), [phases[index]]);
    game.activeWork = null;
    assert.deepEqual(bus.captionsAt(0), []); // menu, avant la première reprise du moteur
    bus.update(game);
    assert.deepEqual(bus.drain().map(c => c.phase), [null]);
    game.advanceWork(.01);
    bus.update(game);
    assert.deepEqual(bus.drain(), []);
    assert.equal(bus.captionsAt(0)[0].phase, phases[index]);
    const saved = game.exportSave();
    game.enter('s31');
    bus.update(game);
    assert.deepEqual(bus.drain().map(c => c.phase), [null]);
    assert.deepEqual(bus.captionsAt(0), []);
    const loaded = new SoSCore.Game(), fresh = new CueBus();
    loaded.importSave(saved);
    for (const event of loaded.drainEvents()) fresh.event(event, loaded);
    loaded.advanceWork(.02); // interaction dès la première image du chargement
    fresh.update(loaded);
    assert.deepEqual(fresh.drain(), []);
    assert.equal(fresh.captionsAt(0)[0].phase, phases[index]);
    loaded.advanceWork((times[index+1] ?? 2.5) - t - .13 + .001);
    fresh.update(loaded);
    assert.deepEqual(fresh.drain().map(c => c.phase), [phases[index+1] ?? null]);
  }
});

test('Les alertes restent prioritaires et les autres travaux gardent leurs sons', () => {
  const game = chamber(), bus = new CueBus();
  game.advanceWork(.1);
  bus.update(game);
  bus.push('low', 0);
  assert.deepEqual(bus.captionsAt(0).map(c => c.kind), ['low', 'brood']);
  bus.drain();
  game.activeWork = {id:'other', label:'Autre intervention'};
  bus.update(game);
  assert.deepEqual(bus.drain().map(c => [c.kind,c.text]), [['brood',''], ['work','Autre intervention']]);
  game.state.objectiveIndex = SoSCore.objectiveOrder.indexOf('o07-02');
  game.enter('s21');
  Object.assign(game.p, {x:game.current.x, z:game.current.z});
  game.advanceWork(.1);
  bus.update(game);
  assert.deepEqual(bus.drain().map(c => c.kind), ['excavator']);
});

function wavFile(pcm, rate) {
  const head = Buffer.alloc(44);
  head.write('RIFF',0);
  head.writeUInt32LE(pcm.length + 36,4);
  head.write('WAVEfmt ',8);
  head.writeUInt32LE(16,16);
  head.writeUInt16LE(1,20);
  head.writeUInt16LE(1,22);
  head.writeUInt32LE(rate,24);
  head.writeUInt32LE(rate * 2,28);
  head.writeUInt16LE(2,32);
  head.writeUInt16LE(16,34);
  head.write('data',36);
  head.writeUInt32LE(pcm.length,40);
  return Buffer.concat([head,pcm]);
}

test('Les quatre signaux et la réflexion ambiante correspondent aux WAV et aux parcours dans Chromium', () => {
  const {broodFeedback:r} = JSON.parse(read('docs/mer-des-chagrins-20261126/VALIDATION_0_10_24.json'));
  assert.equal(sha(source), r.moduleSha256);
  assert.deepEqual(r.coverage, {before:0, after:4, total:4});
  assert.equal(r.sampleRate, 48000);
  assert.equal(r.encoding, 'PCM_S16LE');
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.cases.map(c => c.phase), phases);
  assert.equal(r.echo.phase, 'echo');
  assert.deepEqual(r.buses, [['effects','ambience'], ['effects'], ['ambience']]);
  for (const key of ['sameState','muted','paused','audible','reducedMotion','completed','captionsCleared',
    'cancelled','reloaded','noReplay','independentBuses']) assert.equal(r.checks[key], true, key);
  const evidence = process.env.MER_BROOD_FEEDBACK_DIR;
  for (const c of [...r.cases, r.echo]) {
    const pcm = samples(c.phase, r.sampleRate);
    assert.equal(pcm.length, c.samples);
    assert.equal(c.file, c.phase + '.wav');
    assert.equal(c.bus, c.phase === 'echo' ? 'ambience' : 'effects');
    if (c.phase !== 'echo') assert.equal(c.caption, captions[c.phase]);
    const bytes = Buffer.alloc(2 * pcm.length);
    let peak = 0, squares = 0;
    for (const [i, value] of pcm.entries()) {
      const sample = Math.round(32767 * value);
      bytes.writeInt16LE(sample, 2*i);
      squares += sample * sample;
      peak = Math.max(peak, Math.abs(sample));
    }
    assert.equal(sha(bytes), c.sha256);
    assert.equal(sha(wavFile(bytes, r.sampleRate)), c.wavSha256);
    assert.ok(Math.abs(peak / 32767 - c.peak) < 1e-6 && c.peak < .2);
    assert.ok(Math.abs(Math.sqrt(squares / pcm.length) / 32767 - c.rms) < 1e-6 && c.rms > .005);
    if (evidence) assert.equal(sha(readFileSync(join(evidence, c.file))), c.wavSha256);
  }
  assert.deepEqual(r.runs.map(run => run.input), ['keyboard','touch']);
  for (const run of r.runs) {
    assert.equal(run.seconds, 2.5);
    assert.equal(run.operations, 1);
    assert.equal(run.generic, 0);
    assert.ok(run.valid && run.completed && run.captionsCleared);
    assert.deepEqual(run.signals.map(c => c.phase), phases);
    assert.equal(run.reducedMotion, run.input === 'touch');
    for (const [i,c] of run.signals.entries()) {
      assert.equal(c.heard, run.input === 'keyboard');
      assert.equal(c.label, captions[c.phase]);
      assert.ok(c.seconds >= times[i] - 1e-7 && c.seconds < times[i] + .051);
      assert.ok(run.captions.includes(c.label));
    }
    assert.equal(run.captures.length, run.input === 'touch' ? 1 : 4);
    for (const shot of run.captures) {
      assert.match(shot.file, /^(keyboard|touch)-(closed|tense|opening|open)\.png$/);
      assert.match(shot.sha256, /^[a-f0-9]{64}$/);
      if (evidence) assert.equal(sha(readFileSync(join(evidence, shot.file))), shot.sha256);
    }
  }
});

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { AudioDirector, cinematicReturnSceneV188 } from '../src/audio.js';
import { normalizeAudioManifestV77, resolveViewAudioSceneV77 } from '../src/audio-assets-v77.js';
import { CINEMATICS_V188 } from '../src/story-cinematics-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const manifest = () => normalizeAudioManifestV77(JSON.parse(read('assets/audio/manifest.json')));
const durations = { alert: 150, travel: 180, briefing: 120 };
const loop = { alert: 'mission', travel: 'menu', briefing: 'menu' };
const file = (scene, ext = 'webm') => '/assets/audio/music/' + scene + '.' + ext;

test('PASS11: three distinct loopable stereo scores and both retained PASS10 masters match the receipts', () => {
  const sources = manifest().tracks.music, proof = JSON.parse(read('docs/development/MUSIC_PASS11_20261212.json'));
  const previous = JSON.parse(read('docs/development/MUSIC_PASS10_20261212.json'));
  assert.equal(sha(read('scripts/compose-music-pass11.py')), proof.composerSha256);
  assert.equal(proof.instrumentsSha256, previous.composerSha256);
  assert.equal(sha(read(proof.instruments)), proof.instrumentsSha256);
  for (const scene of ['menu', 'hub']) {
    assert.equal(proof.retained[scene].masterSha256, previous.tracks[scene].masterSha256);
    assert.equal(proof.retained[scene].sha256, previous.tracks[scene].sha256);
    assert.equal(sha(read(proof.retained[scene].path)), previous.tracks[scene].sha256);
  }
  for (const [scene, seconds] of Object.entries(durations)) {
    const track = proof.tracks[scene], stream = read(track.path);
    assert.deepEqual(sources[scene].sources.find(s => s.path === file(scene)), {
      path: file(scene), mime: 'audio/webm', bytes: stream.length, sha256: sha(stream)
    });
    assert.equal(track.sha256, sha(stream));
    assert.equal(track.bytes, stream.length);
    assert.equal(track.durationSeconds, seconds);
    assert.equal(track.decodedFrames, seconds * 48000);
    assert.equal(track.loop, true);
    assert(track.seamStepPeak < .005 && track.masterSeamStepPeak < .005);
    assert(track.peakDBTP < -3 && track.integratedLUFS >= -28 && track.integratedLUFS <= -24);
    assert.equal(stream.readUInt32BE(0), 0x1a45dfa3);
    const header = stream.subarray(0, 512), opus = header.indexOf('OpusHead');
    assert(opus > 0 && header.includes('webm'));
    assert.equal(header[opus + 9], 2);
    assert.equal(header.readUInt32LE(opus + 12), 48000);
    assert(header.includes(Buffer.from('2ad7b1830f4240', 'hex')));
    const duration = header.indexOf(Buffer.from('448988', 'hex'));
    assert(duration > 0 && Math.abs(header.readDoubleBE(duration + 3) - seconds * 1000) <= 10);
  }
  assert.equal(new Set([...Object.values(proof.tracks), ...Object.values(proof.retained)].map(t => t.sha256)).size, 5);
  assert.deepEqual(proof.tracks.briefing.motifMidi, previous.tracks.menu.motifMidi.map(note => note - 12));
});

test('PASS11: live ship crisis wins over the briefing room, without leaking into other views', () => {
  const ship = { roomId: 'briefing' };
  const at = view => resolveViewAudioSceneV77(view, ship);
  assert.equal(at('hub'), 'briefing');
  ship.activeCrisis = { id: 'test-crisis', resolved: false };
  assert.equal(at('hub'), 'alert');
  assert.equal(resolveViewAudioSceneV77('hub', null), 'hub');
  assert.equal(CINEMATICS_V188['cin-40'].music, 'alert');
  for (const [view, expected] of Object.entries({ galaxy: 'travel', command: 'briefing', operations: 'briefing',
    play: 'mission', bioforge: 'mission', settings: 'menu', archives: 'archives' })) assert.equal(at(view), expected);
  ship.activeCrisis.resolved = true;
  assert.equal(at('hub'), 'briefing');
  assert.equal(cinematicReturnSceneV188({ viewBefore: 'hub', viewAfter: 'hub', sceneBefore: 'alert', viewScene: at('hub') }), 'briefing');
  ship.roomId = 'cryo';
  assert.equal(at('hub'), 'hub');
  const app = read('src/app.js').toString();
  assert.match(app, /resolveViewAudioSceneV77\(name, name === 'hub' \? shipMusicContextPass11\(\) : null\)/);
  assert.match(app, /hubEngine\.running && !cinematicReturnV188 && !cinematicPlayerV188\.active\)[^{]*\{[^}]*audio\.setMusicMoodV188\(mood\)/);
});

function setup(t, reason) {
  const loads = [];
  class Media {
    canPlayType(mime) { return reason === 'unsupported' && mime === 'audio/webm' ? '' : 'probably'; }
    async play() { if (reason === 'corrupt' && this.src === 'blob:audio/webm') throw new Error('Unsupported codec'); }
    pause() {}
    removeAttribute() {}
    load() {}
  }
  const bank = {
    async load(source) {
      loads.push(source.path);
      return reason === 'missing' && source.mime === 'audio/webm' ? null : { data: new ArrayBuffer(16), mime: source.mime };
    },
    dispose() {}
  };
  const director = new AudioDirector({ fetchImpl: null, AudioCtor: Media, bank,
    urlApi: { createObjectURL: blob => 'blob:' + blob.type, revokeObjectURL() {} } });
  director.context = { state: 'running' };
  director.manifest = manifest();
  director.manifestStatus = 'ready';
  t.after(() => director.dispose());
  return { director, loads, voice: () => [...director.musicVoices].find(owner => !owner.stopping) };
}

for (const scene of Object.keys(durations)) {
  test('PASS11: ' + scene + ' loops its own arrangement, including after mute', async t => {
    const { director, loads, voice } = setup(t);
    assert(await director.setScene(scene));
    assert.equal(voice().audio.loop, true);
    assert.equal(director.setMusicMoodV188(scene), false);
    assert.deepEqual(loads, [file(scene)]);
    director.setVolumes({ music: 0 });
    assert.equal(director.musicVoices.size, 0);
    director.setVolumes({ music: .6 });
    await setImmediate();
    assert.equal(voice().scene, scene);
    assert.equal(voice().audio.loop, true);
    assert.deepEqual(loads, [file(scene), file(scene)]);
  });

  for (const reason of ['missing', 'unsupported', 'corrupt', 'undeclared']) {
    test('PASS11: ' + scene + ' keeps its legacy loop when the WebM is ' + reason, async t => {
      const { director, loads, voice } = setup(t, reason);
      if (reason === 'undeclared') director.manifest.tracks.music[scene].sources = [];
      assert(await director.setScene(scene));
      assert.equal(voice().audio.loop, true);
      assert.equal(voice().scene, scene);
      assert.equal(voice().audio.src, 'blob:audio/ogg');
      const attempts = ['missing', 'corrupt'].includes(reason) ? [file(scene)] : [];
      assert.deepEqual(loads, [...attempts, file(loop[scene], 'ogg')]);
    });
  }
}

test('PASS11: a late missing alert cannot start the fallback over the map', async t => {
  const { director, voice, loads } = setup(t);
  const old = director.bank.load;
  let finish;
  director.bank.load = source => source.path === file('alert') ? new Promise(resolve => { finish = resolve; }) : old(source);
  const stale = director.setScene('alert');
  await setImmediate();
  assert(await director.setScene('travel'));
  finish(null);
  assert.equal(await stale, false);
  assert.equal(voice().scene, 'travel');
  assert.deepEqual(loads, [file('travel')]);
});

test('PASS11: a user Ogg takes priority over an optional score', async t => {
  const { director, loads } = setup(t);
  director.manifest.tracks.music.briefing.sources.unshift({ path: file('briefing', 'ogg'), mime: 'audio/ogg', sha256: 'a'.repeat(64), bytes: 16 });
  assert(await director.setScene('briefing'));
  assert.deepEqual(loads, [file('briefing', 'ogg')]);
});

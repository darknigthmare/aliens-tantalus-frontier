import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { AudioDirector } from '../src/audio.js';
import { normalizeAudioManifestV77 } from '../src/audio-assets-v77.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const manifest = () => normalizeAudioManifestV77(JSON.parse(read('assets/audio/manifest.json')));
const durations = { menu: 150, hub: 180 };

test('PASS10: both arrangements have distinct Opus stereo streams, pinned durations and matching source bytes', () => {
  const sources = manifest().tracks.music, proof = JSON.parse(read('docs/development/MUSIC_PASS10_20261212.json'));
  assert.equal(sha(read('scripts/compose-music-pass10.py')), proof.composerSha256);
  for (const [scene, seconds] of Object.entries(durations)) {
    const [short, score] = sources[scene].sources;
    const track = proof.tracks[scene], stream = read(track.path);
    assert.deepEqual(score, { path: '/' + track.path, mime: 'audio/webm', bytes: stream.length, sha256: sha(stream) });
    assert.equal(track.sha256, score.sha256);
    assert.equal(track.bytes, stream.length);
    assert.equal(short.sha256, sha(read(short.path.slice(1))));
    assert.equal(track.durationSeconds, seconds);
    assert.equal(track.decodedFrames, seconds * 48000);
    assert.equal(track.loop, scene === 'hub');
    assert(track.seamStepPeak < .005);
    assert(track.peakDBTP < -3 && track.integratedLUFS >= -28 && track.integratedLUFS <= -24);
    assert.equal(stream.readUInt32BE(0), 0x1a45dfa3);
    const header = stream.subarray(0, 512), opus = header.indexOf('OpusHead');
    assert(opus > 0 && header.includes('webm'));
    assert.equal(header[opus + 9], 2);
    assert.equal(header.readUInt32LE(opus + 12), 48000);
    // These FFmpeg builds use the standard one millisecond WebM timecode scale.
    assert(header.includes(Buffer.from('2ad7b1830f4240', 'hex')));
    const duration = header.indexOf(Buffer.from('448988', 'hex'));
    assert(duration > 0 && Math.abs(header.readDoubleBE(duration + 3) - seconds * 1000) <= 10);
  }
  assert.notEqual(proof.tracks.menu.sha256, proof.tracks.hub.sha256);
});

function setup(t, { badFile, unsupported, rejectPlay } = {}) {
  const loads = [], released = [];
  class Media {
    canPlayType(mime) { return mime === unsupported ? '' : 'probably'; }
    async play() { if (this.src === rejectPlay) throw new Error('Unsupported codec'); }
    pause() {}
    removeAttribute() {}
    load() {}
  }
  const bank = {
    async load(source) {
      loads.push(source.path);
      return source.path === badFile ? null : { data: new ArrayBuffer(16), mime: source.mime };
    },
    dispose() {}
  };
  const director = new AudioDirector({ fetchImpl: null, AudioCtor: Media, bank,
    urlApi: { createObjectURL: blob => 'blob:' + blob.type, revokeObjectURL: url => released.push(url) } });
  director.context = { state: 'running' };
  director.manifest = manifest();
  director.manifestStatus = 'ready';
  t.after(() => director.dispose());
  return { director, loads, released, voice: () => [...director.musicVoices].find(owner => !owner.stopping) };
}

test('PASS10: menu coda releases the URL and unlock cannot restart it, while a scene re-entry can', async t => {
  const { director, loads, released, voice } = setup(t);
  assert(await director.setScene('menu'));
  const end = voice().audio.onended;
  assert.equal(voice().audio.loop, false);
  end();
  assert.equal(director.musicStatus, 'finished');
  assert.equal(director.musicVoices.size, 0);
  assert.deepEqual(released, ['blob:audio/webm']);
  assert.equal(await director.playScene(), false);
  assert.equal(await director.setScene('menu'), false);
  assert.deepEqual(loads, ['/assets/audio/music/menu.webm']);
  assert(await director.setScene('hub'));
  assert.equal(voice().audio.loop, true);
  assert.equal(loads.at(-1), '/assets/audio/music/hub.webm');
  assert(await director.setScene('menu'));
  assert.equal(director.musicStatus, 'playing');
  end();
  assert.equal(voice().scene, 'menu');
});

test('PASS10: an outgoing coda never cancels the next scene, even after mute', async t => {
  const { director, voice } = setup(t);
  await director.setScene('menu');
  const end = voice().audio.onended;
  await director.setScene('hub');
  end();
  assert.equal(director.musicStatus, 'playing');
  assert.equal(voice().scene, 'hub');
  director.setVolumes({ music: 0 });
  assert.equal(director.musicVoices.size, 0);
  end();
  assert.equal(director.musicStatus, 'silent');
});

for (const scene of ['menu', 'hub']) {
  for (const reason of ['missing', 'unsupported', 'corrupt']) {
    test('PASS10: ' + scene + ' falls back to the original loop when the WebM is ' + reason, async t => {
      const file = '/assets/audio/music/' + scene;
      const { director, loads, voice } = setup(t, {
        badFile: reason === 'missing' ? file + '.webm' : null,
        unsupported: reason === 'unsupported' ? 'audio/webm' : null,
        rejectPlay: reason === 'corrupt' ? 'blob:audio/webm' : null
      });
      assert(await director.setScene(scene));
      assert.equal(voice().audio.loop, true);
      assert.equal(voice().audio.src, 'blob:audio/ogg');
      assert.deepEqual(loads, [...(reason === 'unsupported' ? [] : [file + '.webm']), file + '.ogg']);
    });
  }
}

test('PASS10: the legacy fallback scenes and user-supplied Ogg files keep their normal priority', async t => {
  const { director, loads, voice } = setup(t);
  // Recreate the PASS10 manifest before the PASS11 and PASS12 scores were delivered.
  for (const id of ['travel', 'briefing', 'alert', 'archives']) director.manifest.tracks.music[id].sources = [];
  for (const [scene, original] of Object.entries({ travel: 'menu', archives: 'menu', ending: 'menu', briefing: 'menu', calm: 'hub' })) {
    assert(await director.setScene(scene));
    assert.equal(voice().audio.loop, true);
    assert.equal(loads.at(-1), '/assets/audio/music/' + original + '.ogg');
  }
  director.manifest.tracks.music.hub.sources[0].sha256 = 'a'.repeat(64);
  assert(await director.setScene('hub'));
  assert.equal(loads.at(-1), '/assets/audio/music/hub.ogg');
  director.manifest.tracks.music.menu.sources[1].sha256 = 'a'.repeat(64);
  assert(await director.setScene('menu'));
  assert.equal(loads.at(-1), '/assets/audio/music/menu.ogg');
});

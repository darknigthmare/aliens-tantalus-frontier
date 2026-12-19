import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { AudioDirector, cinematicReturnSceneV188 } from '../src/audio.js';
import { normalizeAudioManifestV77, resolveViewAudioSceneV77 } from '../src/audio-assets-v77.js';
import { NEW_MUSIC_SLOTS_PASS12, missionScorePass12, eventScorePass12,
  cinematicScorePass12, singlePlayPass12 } from '../src/music-score-pass12.js';
import { CAMPAIGNS } from '../src/content.js';
import { CINEMATICS_V188 } from '../src/story-cinematics-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const proof = JSON.parse(read('docs/development/MUSIC_PASS12_20261213.json'));
const manifest = () => normalizeAudioManifestV77(JSON.parse(read('assets/audio/manifest.json')));
const all = Object.entries(proof.tracks);
const singles = [15, 16, 17, 18, 22, 24, 27, 30];
const path = (scene, ext = 'webm') => '/assets/audio/music/' + scene + '.' + ext;

test('PASS12: each of the 26 original arrangements matches the written score and stereo stream', () => {
  const bible = read('docs/narrative/CAMPAGNE_PRINCIPALE.md').toString();
  const sources = manifest().tracks.music;
  assert.equal(sha(read(proof.composer)), proof.composerSha256);
  assert.equal(sha(read(proof.instruments)), proof.instrumentsSha256);
  assert.equal(sha(read(proof.manifest)), proof.manifestSha256);
  assert.deepEqual(new Set(Object.keys(proof.tracks)), new Set(['mission', 'archives', ...NEW_MUSIC_SLOTS_PASS12]));
  assert.equal(all.length, 26);
  assert.equal(proof.bytes, all.reduce((n, [, t]) => n + t.bytes, 0));
  assert.equal(proof.durationSeconds, 4350);
  for (const [index, [scene, track]] of all.entries()) {
    const number = index + 6;
    assert.equal(track.id, 'M-' + String(number).padStart(2, '0'));
    const lines = bible.split('### ' + track.id + ' · ')[1].split('\n');
    const [, usage, duration, tempo] = lines[4].split('|').map(cell => cell.trim());
    assert.equal(track.title, lines[0].trim());
    assert.equal(track.usage, usage);
    assert.equal(track.durationSeconds, { '2 min': 120, '2 min 30': 150, '3 min': 180 }[duration]);
    assert.equal(track.bpm, tempo === 'Sans pulsation' ? null : parseInt(tempo, 10));
    assert.equal(track.loop, !singles.includes(number));
    assert.equal(track.adaptation, Boolean(track.gap));
    assert(track.placement.length > 8);
    assert.equal(track.path, path(scene).slice(1));
    const media = read(track.path), header = media.subarray(0, 512);
    assert.equal(sha(media), track.sha256);
    assert.equal(media.length, track.bytes);
    const source = sources[scene].sources.find(source => source.path === path(scene));
    assert.deepEqual(source, { path: path(scene), mime: 'audio/webm', bytes: media.length, sha256: sha(media) });
    assert.equal(singlePlayPass12(scene, source), !track.loop);
    assert.equal(header.readUInt32BE(0), 0x1a45dfa3);
    const opus = header.indexOf('OpusHead'), meta = header.indexOf(Buffer.from('448988', 'hex'));
    assert(opus > 0 && header.includes('webm') && meta > 0);
    assert.equal(header[opus + 9], 2);
    assert.equal(header.readUInt32LE(opus + 12), 48000);
    assert(header.includes(Buffer.from('2ad7b1830f4240', 'hex')));
    assert(Math.abs(header.readDoubleBE(meta + 3) - track.durationSeconds * 1000) < 10);
    assert.equal(track.decodedFrames, 48000 * track.durationSeconds);
    assert.equal(track.masterSeamStepPeak, 0);
    assert(track.seamStepPeak < .005 && track.seamStepPeak < track.ordinaryStepRMS, scene);
    assert(track.peakDBTP < -3 && track.integratedLUFS >= -28 && track.integratedLUFS <= -24);
  }
});

test('PASS12: the complete 31-cue programme retains all PASS10 and PASS11 recordings', () => {
  for (const pass of [10, 11]) {
    const old = JSON.parse(read('docs/development/MUSIC_PASS' + pass + '_20261212.json'));
    for (const [scene, track] of Object.entries(old.tracks)) {
      assert.equal(proof.retained[scene].sha256, sha(read(track.path)));
      assert.equal(proof.retained[scene].sha256, track.sha256);
      assert.equal(proof.retained[scene].masterSha256, track.masterSha256);
    }
  }
  const tracks = Object.values({ ...proof.retained, ...proof.tracks });
  assert.equal(new Set(tracks.map(t => t.sha256)).size, 31);
  assert.equal(new Set(tracks.map(t => t.masterSha256)).size, 31);
  assert.equal(proof.totalDurationSeconds, tracks.reduce((n, t) => n + t.durationSeconds, 0));
  assert.equal(proof.totalDurationSeconds, 5130);
});

function operation(campaignId) {
  const campaign = CAMPAIGNS.find(entry => entry.id === campaignId);
  assert(campaign, campaignId);
  return { campaignId, worldId: campaign.worldId };
}

test('PASS12: current operations route to the intended score while unassigned moods remain available', () => {
  for (const [id, scene] of Object.entries({
    'special-narrative-qz17': 'mission', 'special-black-cocoon': 'contact',
    'special-apc-convoy': 'convoy', 'act5-last-run': 'convoy', 'act5-port-walls': 'siege',
    'act5-depot-queen': 'depot', 'colony-c1': 'colony', 'station-s1': 'asphodel', 'station-s2': 'asphodel',
    'station-s3': 'asphodel', 'station-a-cassius': 'cassius', 'orig-asphodele-2': 'orbital',
    'queens-1-1-quai': 'deep', 'special-black-abyss-v131': 'deep', 'special-queen-mother-v131': 'queens',
    'special-broodstorm-v131': 'queens', 'queens-2-4-aire': 'queens', 'special-jeri-v131': 'synthetics',
    'pair-030-frontier': 'synthetics', 'special-eloise-v131': 'choir', 'special-pangaea-v131': 'builders',
    'pair-029-frontier': 'fever', 'pair-026-frontier': 'company', 'pair-032-frontier': 'company',
    'special-titan-v131': 'company', 'pair-002-mire': 'legacy', 'pair-003-mire': 'legacy', 'pair-009-mire': 'legacy',
    'special-alien3-fiorina-161': 'legacy', 'special-nostromo-v131': 'legacy', 'pair-025-frontier': 'reserve'
  })) assert.equal(missionScorePass12(operation(id)), scene, id);
  assert.equal(resolveViewAudioSceneV77('archives'), 'archives');
  assert.equal(missionScorePass12(operation('pair-004-frontier'), 'alert'), 'alert');
  assert.equal(missionScorePass12(null, 'calm'), 'calm');
  const app = read('src/app.js').toString();
  for (const scene of ['hearing', 'inquiry', 'colony', 'cassius'])
    assert(app.includes("audio.setMusicMoodV188('" + scene + "')"), scene);
  assert.match(app, /isAsphodeleV188\?\.\(\) \? 'orbital'/);
  assert.match(app, /missionScorePass12\(saveSystem\.data\.strategy\?\.currentOperation\)/);
});

test('PASS12: distinct event protocols hand off to a boss, then return without interrupting effects', () => {
  const phase = { type: 'tension-phase-v188', phase: 'peak' };
  assert.equal(eventScorePass12(operation('special-narrative-qz17'), phase), 'contact');
  assert.equal(eventScorePass12(operation('act5-port-walls'), phase), 'siege');
  const pangaea = operation('special-pangaea-v131'), titan = operation('special-titan-v131');
  assert.equal(eventScorePass12(pangaea, { type: 'ecosystem-radio-v131', id: 'phase-2' }), 'sleeper');
  assert.equal(eventScorePass12(pangaea, phase, 'sleeper'), null);
  assert.equal(eventScorePass12(pangaea, { type: 'ecosystem-radio-v131', id: 'boss-defeated' }), 'builders');
  assert.equal(eventScorePass12(titan, { type: 'mecha-boss-warning-v131' }), 'titan');
  assert.equal(eventScorePass12(titan, { type: 'mecha-boss-defeated-v131' }), 'company');
  const dive = operation('special-black-abyss-v131');
  assert.equal(eventScorePass12(dive, { type: 'checkpoint', checkpoint: 'legacy-abyss-vent' }), 'queens');
  assert.equal(eventScorePass12(dive, { type: 'checkpoint', checkpoint: 'legacy-abyss-boss' }), 'deep');
  assert.equal(eventScorePass12(dive, { type: 'checkpoint', checkpoint: 'legacy-abyss-core' }), null);
});

test('PASS12: three cinematic endings continue on the command table without leaking into another view', () => {
  for (const [branch, score] of Object.entries({ relay: 'relay', freight: 'freight', living: 'survivors' })) {
    const id = 'cin-90-' + branch;
    const music = cinematicScorePass12(id, CINEMATICS_V188[id].music);
    assert.equal(music, score);
    const back = (viewAfter, viewScene) => cinematicReturnSceneV188({
      viewBefore: 'command', viewAfter, viewScene, cinematicScore: music });
    assert.equal(back('command', 'ending'), score);
    assert.equal(back('operations', 'briefing'), score);
    assert.equal(back('archives', 'archives'), 'archives');
  }
  assert.equal(cinematicScorePass12('cin-60', 'mission'), 'convoy');
  assert.equal(cinematicScorePass12('cin-40', 'alert'), 'alert');
  assert.equal(cinematicScorePass12('cin-31', null), null);
});

function directorFor(t, rejectWebM = false) {
  const requests = [], released = [];
  class Media {
    canPlayType() { return 'probably'; }
    async play() {}
    pause() {}
    removeAttribute() {}
    load() {}
  }
  const director = new AudioDirector({ fetchImpl: null, AudioCtor: Media,
    urlApi: { createObjectURL: () => 'blob:' + requests.length, revokeObjectURL: url => released.push(url) },
    bank: {
      load: async source => {
        requests.push(source.path);
        return rejectWebM && source.mime === 'audio/webm' ? null : { data: new ArrayBuffer(4), mime: source.mime };
      },
      dispose() {}
    } });
  director.context = { state: 'running' };
  director.manifestStatus = 'ready';
  director.manifest = manifest();
  t.after(() => director.dispose());
  return { director, requests, released, voice: () => [...director.musicVoices].find(v => !v.stopping) };
}

test('PASS12: all 26 slots play directly and each coda releases its object URL only once', async t => {
  const { director, requests, voice, released } = directorFor(t);
  for (const [scene, track] of all) {
    assert(await director.setScene(scene));
    const owner = voice();
    assert.equal(requests.at(-1), path(scene));
    assert.equal(owner.audio.loop, track.loop);
    if (track.loop) continue;
    owner.audio.onended();
    assert.equal(director.musicStatus, 'finished');
    assert.equal(voice(), undefined);
    assert.equal(await director.playScene(), false);
    assert.equal(released.filter(url => url === owner.url).length, 1);
  }
  assert.equal(requests.length, 26);
});

test('PASS12: inaccessible tracks fall back to the right 24-second recording, always looped', async t => {
  const { director, requests, voice } = directorFor(t, true);
  for (const [scene] of all) {
    const fallback = ['inquiry', 'hearing', 'relay', 'freight', 'survivors', 'archives'].includes(scene)
      ? 'menu' : ['colony', 'orbital'].includes(scene) ? 'hub' : 'mission';
    assert(await director.setScene(scene));
    assert.deepEqual(requests.slice(-2), [path(scene), path(fallback, 'ogg')]);
    assert.equal(voice().audio.loop, true);
  }
});

test('PASS12: owner replacements and earlier music formats take precedence', async t => {
  const { director, requests, voice } = directorFor(t);
  const music = director.manifest.tracks.music;
  music.mission.sources[0].sha256 = 'f'.repeat(64);
  assert(await director.setScene('mission'));
  assert.deepEqual(requests, [path('mission', 'ogg')]);
  music.relay.sources.unshift({ path: path('relay', 'ogg'), mime: 'audio/ogg', sha256: 'a'.repeat(64), bytes: 16 });
  assert(await director.setScene('relay'));
  assert.equal(requests.at(-1), path('relay', 'ogg'));
  assert.equal(voice().audio.loop, true);
});

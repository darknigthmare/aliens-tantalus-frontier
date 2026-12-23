import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { AUDIO_CUES_V188, AUDIO_CUE_IDS_V188, renderAudioCueV188, cueForGameEventV188, casteCueV188,
  surfaceCueV188, shotCueV188, FOOTSTEP_STRIDE_V188 } from '../src/audio-cues-v188.js';
import { AUDIO_SLOTS_V77, AUDIO_MUSIC_FALLBACK_V184, normalizeAudioManifestV77 } from '../src/audio-assets-v77.js';
import { AudioDirector } from '../src/audio.js';
import { encodeWaveV132 } from './generate-audio-v132.mjs';
import { ENEMIES } from '../src/content.js';
import { getArsenalProfileV188 } from '../src/weapon-arsenal-v188.js';
import { AUDIO_MUSIC_SCORES_V188, renderMusicV188 } from '../src/audio-music-v188.js';
import { ambienceCueV188, hubAmbienceCueV188, withHubAmbienceV188 } from '../src/ambience-loops-v188.js';
import { fixture, tick } from './engine-host-v188.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

test('the 40 cues follow the bible §56.4 families and extend the V184 slots', () => {
  assert.equal(AUDIO_CUES_V188.length, 81); assert.equal(new Set(AUDIO_CUE_IDS_V188).size, 81);
  assert.equal(AUDIO_CUE_IDS_V188[40], 'container-knock', 'Act III extra cue (bible §5.3)');
  const families = {}; for (const cue of AUDIO_CUES_V188) families[cue.family] = (families[cue.family] || 0) + 1;
  assert.deepEqual(families, { tracker: 4, step: 6, panel: 6, door: 5, airlock: 2, lift: 2, alarm: 3, ambience: 11, vehicle: 6, cry: 15, weapon: 21 });
  assert.deepEqual(AUDIO_SLOTS_V77.sfx.slice(0, 10), ['shot', 'tracker', 'hit', 'ui', 'alarm', 'checkpoint', 'locked', 'kill', 'pickup', 'victory']);
  assert.deepEqual(AUDIO_SLOTS_V77.sfx.slice(10), AUDIO_CUE_IDS_V188);
  assert.deepEqual(AUDIO_SLOTS_V77.music, ['menu', 'hub', 'mission', 'travel', 'briefing', 'archives', 'alert', 'boss', 'ending', 'calm', 'queens', 'synth', 'builders', 'fever', 'bench', 'port', 'asphodele']);
  assert.deepEqual(AUDIO_MUSIC_FALLBACK_V184, { travel: 'menu', briefing: 'menu', archives: 'menu', alert: 'mission', boss: 'mission', ending: 'menu', calm: 'hub' });
});

test('rendering is deterministic, audible, bounded and the shipped WAV files are exactly the render', () => {
  const manifest = normalizeAudioManifestV77(JSON.parse(read('assets/audio/manifest.json')));
  for (const { id, family } of AUDIO_CUES_V188) {
    const a = renderAudioCueV188(id), b = renderAudioCueV188(id);
    assert.deepEqual(a.samples, b.samples, id);
    let peak = 0, energy = 0; for (const value of a.samples) { peak = Math.max(peak, Math.abs(value)); energy += value * value; }
    assert.ok(peak > .3 && peak <= .84, `${id} peak ${peak}`);
    assert.ok(Math.sqrt(energy / a.samples.length) > .01, `${id} is audible`);
    const bytes = read(`assets/audio/sfx/${id}.wav`);
    assert.equal(sha(bytes), sha(encodeWaveV132(a)), `${id} file matches its original render`);
    const source = manifest.tracks.sfx[id].sources[0];
    assert.equal(source.path, `/assets/audio/sfx/${id}.wav`); assert.equal(source.sha256, sha(bytes));
    if (family === 'ambience') {
      const { samples } = a; assert.ok(Math.abs(samples[0] - samples.at(-1)) < .9, `${id} loop seam`);
    }
  }
  assert.throws(() => renderAudioCueV188('unknown'), /Invalid audio cue/);
});

test('game events map to cues; castes, weapons and surfaces resolve conservatively', () => {
  assert.equal(cueForGameEventV188({ type: 'door', open: true }), 'door-open');
  assert.equal(cueForGameEventV188({ type: 'door', open: false }), 'door-close');
  assert.equal(cueForGameEventV188({ type: 'lift-arrived-v130' }), 'lift-arrive');
  assert.equal(cueForGameEventV188({ type: 'horde-warning-v132' }), 'alarm-general');
  assert.equal(cueForGameEventV188({ type: 'false-echo-v188' }), 'tracker-false-echo');
  assert.equal(cueForGameEventV188({ type: 'squad-fire' }), 'weapon-m41a-burst');
  assert.equal(cueForGameEventV188({ type: 'reload-started' }), 'weapon-reload');
  assert.equal(cueForGameEventV188({ type: 'kill' }), null);
  assert.equal(casteCueV188({ family: 'xenomorph-queen' }), 'cry-queen');
  assert.equal(casteCueV188({ name: 'Runner' }), 'cry-runner');
  assert.equal(casteCueV188({ name: 'Colonial security' }), null);
  assert.equal(shotCueV188({ weaponMode: 'secondary' }, {}), 'weapon-pistol');
  assert.equal(shotCueV188({ weaponMode: 'primary' }, { id: 'weapon-001-m41a-pulse-rifle' }), null);
  assert.equal(shotCueV188({ weaponMode: 'primary' }, { id: 'weapon-m56-smartgun' }), 'weapon-smartgun');
  assert.equal(surfaceCueV188({ template: 'ship-interior-vertical' }), 'step-metal');
  assert.equal(surfaceCueV188({ template: 'relay-catwalk' }), 'step-grating');
  assert.equal(surfaceCueV188({ hive: true }), 'step-resin');
  assert.equal(surfaceCueV188({ biome: 'colony street' }), 'step-concrete');
  assert.equal(surfaceCueV188({ biome: 'flooded' }), 'step-water');
});

test('lot B: every creature and synthetic has a voice, a variant keeps the voice of its caste, humans stay silent', () => {
  const silent = new Set(ENEMIES.filter(enemy => !casteCueV188(enemy)).map(enemy => enemy.name.replace(/^(Albino|Armored|Acid-Blooded|Cryo-Adapted|Vacuum-Adapted|Hive Guard|Apex|Juvenile|Elder|Neuro-Linked) /, '')));
  assert.deepEqual([...silent].sort(), ['ATARAX Controller', 'Colonial Raider', 'Seegson Security', 'UPP Vanguard', 'Weyland-Yutani Commando']);
  const named = name => casteCueV188(ENEMIES.find(enemy => enemy.name === name));
  assert.equal(named('Acid-Blooded Queen'), 'cry-queen'); assert.equal(named('Juvenile Warrior'), 'cry-warrior');
  assert.equal(named('Praetorian'), 'cry-praetorian'); assert.equal(named('Working Joe'), 'cry-synthetic');
});

test('lot B: each firing mechanism has its own shot', () => {
  const shot = id => getArsenalProfileV188(id).audio.shot;
  assert.deepEqual(['weapon-008-m39-submachine-gun', 'weapon-022-bolt-gun', 'weapon-023-compound-bow', 'weapon-011-m83-sadar', 'weapon-025-plasma-rifle',
    'weapon-034-sonic-harpoon', 'weapon-009-m42a-scope-rifle', 'weapon-150-l59-minigun', 'weapon-001-m41a-pulse-rifle'].map(shot),
  ['weapon-smg', 'weapon-bolt', 'weapon-bow', 'weapon-rocket', 'weapon-plasma', 'weapon-sonic', 'weapon-heavy-rifle', 'weapon-rotary', null]);
});

test('AudioDirector plays a known cue (file or synth) and changes mood without stopping effects', () => {
  const audio = new AudioDirector({ fetchImpl: null, AudioContextCtor: null, AudioCtor: null });
  assert.equal(audio.cue('not-a-cue'), false);
  let fallbacks = 0; audio.playEffect = (id, fallback) => { fallbacks += typeof fallback === 'function' ? 1 : 0; return id; };
  for (const id of AUDIO_CUE_IDS_V188) assert.equal(audio.cue(id), id);
  assert.equal(fallbacks, 81);
  let stoppedEffects = 0; audio.stopEffects = () => { stoppedEffects++; }; audio.stopMusic = () => {}; audio.playScene = async () => true;
  assert.equal(audio.setMusicMoodV188('alert'), true); assert.equal(audio.scene, 'alert');
  assert.equal(audio.setMusicMoodV188('alert'), false); assert.equal(audio.setMusicMoodV188('nope'), false);
  assert.equal(stoppedEffects, 0);
  audio.nextShotCueV188 = 'weapon-pistol'; assert.equal(audio.shot(), 'weapon-pistol'); assert.equal(audio.nextShotCueV188, null);
  assert.equal(audio.shot(), 'shot');
});

test('production engine: walking emits surface footsteps every stride, teleports do not', async () => {
  const { engine } = await fixture();
  const cues = []; engine.audio = { cue: id => cues.push(id), shot() {}, tracker() {}, hit() {}, alarm() {} };
  Object.assign(engine.player, { grounded: true, climbing: false, alive: true });
  for (let n = 0; n < 30; n++) { engine.player.x += 10; tick(engine, 1 / 60); engine.player.grounded = true; }
  const steps = cues.filter(id => id.startsWith('step-'));
  assert.ok(steps.length >= 3 && steps.length <= 5, `${steps.length} steps for 300 px at stride ${FOOTSTEP_STRIDE_V188}`);
  assert.ok(steps.every(id => id === 'step-metal'));
  const before = cues.length; engine.player.x += 1500; tick(engine, 1 / 60);
  assert.equal(cues.length, before, 'a teleport is not a step');
  engine.stop();
});

test('a mission has a continuous bed: weather outside, ventilation or relay inside, silence in vacuum', async () => {
  const rain = { rain: 1, weather: 'rain' };
  assert.equal(ambienceCueV188({ outdoor: true, profile: rain }), 'ambience-rain'); assert.equal(ambienceCueV188({ outdoor: true, profile: { rain: 0, weather: 'dust' } }), 'ambience-wind');
  assert.equal(ambienceCueV188({ outdoor: true, profile: { airless: true } }), null); assert.equal(ambienceCueV188({ profile: rain, templateId: 'colony-multiroute' }), 'ambience-rain-roof');
  assert.equal(ambienceCueV188({ templateId: 'ship-interior-vertical', profile: rain }), 'ambience-ventilation'); assert.equal(ambienceCueV188({ hive: true }), 'ambience-hive'); assert.equal(ambienceCueV188({ vehicle: true, outdoor: true, profile: rain }), 'ambience-m577');
  const { engine } = await fixture(), beds = [];
  engine.audio = { cue() {}, shot() {}, tracker() {}, hit() {}, alarm() {}, ambience: id => beds.push(id) };
  tick(engine, 1 / 60); assert.ok(AUDIO_CUE_IDS_V188.includes(beds[0])); const count = beds.length;
  tick(engine, 1 / 60); assert.equal(beds.length, count, 'asked twice a second, not every frame');
  engine.togglePause(); assert.equal(beds.at(-1), null, 'a pause is silent'); engine.togglePause(); tick(engine, 1 / 60); assert.ok(beds.at(-1));
  engine.stop(); assert.equal(beds.at(-1), null);
});

test('each hub room has its bed; pausing or leaving the hub silences it', () => {
  assert.deepEqual(['reactor', 'medical', 'asph-lab', 'asph-greenhouse', 'bridge', 'mess', 'asph-market'].map(hubAmbienceCueV188),
    ['ambience-reactor', 'ambience-medical', 'ambience-medical', 'ambience-greenhouse', 'ambience-relay-hum', 'ambience-ventilation', 'ambience-ventilation']);
  const beds = [], Hub = withHubAmbienceV188(class { running = true; room = 'reactor'; audio = { ambience: id => beds.push(id) }; update() {} currentRoom() { return { id: this.room }; } pause() { this.running = false; } stop() { this.running = false; } });
  const hub = new Hub(); hub.update(.016); hub.update(.016); assert.deepEqual(beds, ['ambience-reactor']);
  hub.pause(); assert.equal(beds.at(-1), null); hub.running = true; hub.room = 'mess'; hub.update(.016); assert.equal(beds.at(-1), 'ambience-ventilation');
  hub.stop(); assert.equal(beds.at(-1), null); const count = beds.length; hub.stop(); assert.equal(beds.length, count, 'a stopped hub leaves the mission bed alone');
});

test('AudioDirector loops one bed at a time and drops it with the effects', () => {
  const made = [], param = () => ({ value: 0, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime(v) { this.value = v; } });
  const audio = new AudioDirector({ fetchImpl: null, AudioContextCtor: null, AudioCtor: null });
  audio.context = { state: 'running', currentTime: 0, createGain: () => ({ gain: param(), connect() {}, disconnect() {} }),
    createBufferSource: () => { const node = { connect() {}, disconnect() {}, start() { node.started = true; }, stop() { node.stopped = true; } }; made.push(node); return node; } };
  audio.master = {}; for (const id of ['ambience-rain', 'ambience-wind']) audio.effectBuffers.set(id, { length: 1, numberOfChannels: 1 });
  assert.equal(audio.ambience('ambience-rain'), true); audio.ambience('ambience-rain'); assert.equal(made.length, 1); assert.equal(made[0].loop, true);
  audio.ambience('ambience-wind'); assert.equal(made.length, 2); assert.equal(made[0].stopped, true);
  audio.stopEffects(); assert.equal(made[1].stopped, true); assert.equal(audio.bedV188, null);
});

test('every music slot has its own loop; a boss no longer borrows the mission track', async () => {
  const manifest = JSON.parse(read('assets/audio/manifest.json')), hashes = new Set();
  for (const id of AUDIO_SLOTS_V77.music) { const [source] = manifest.tracks.music[id].sources; assert.ok(source?.bytes > 100000, id); hashes.add(source.sha256); }
  assert.equal(hashes.size, AUDIO_SLOTS_V77.music.length); assert.equal(AUDIO_MUSIC_SCORES_V188.length, 14);
  // Rendered low for speed: finite, inside its ceiling, stereo, and continuous across the loop point.
  const { samples, frames, channels } = renderMusicV188('alert', 8000); assert.equal(channels, 2); let peak = 0, step = 0;
  for (let i = 0; i < samples.length; i++) { assert.ok(Number.isFinite(samples[i])); peak = Math.max(peak, Math.abs(samples[i])); if (i > 1) step = Math.max(step, Math.abs(samples[i] - samples[i - 2])); }
  assert.ok(peak > .1 && peak <= .33); assert.ok(Math.abs(samples[(frames - 1) * 2] - samples[0]) <= step);
});

test('app routes cues and music moods from game events', () => {
  const app = read('src/app.js').toString();
  assert.match(app, /const cueV188 = enemyV188 \? casteCueV188\(enemyV188\) : cueForGameEventV188\(event\);/);
  assert.match(app, /audio\.setMusicMoodV188\(event\.phase === 'peak' \? 'alert'/);
  assert.match(app, /audio\.setMusicMoodV188\('boss'\)/);
});

test('a campaign and a harbour bring their own loop in place of the mission or hub track', async () => {
  const { missionThemeV188, hubThemeV188 } = await import('../src/audio-themes-v188.js'), { CAMPAIGNS } = await import('../src/content.js');
  const of = id => missionThemeV188(CAMPAIGNS.find(entry => entry.id === id));
  assert.equal(of('queens-1-1-quai'), 'queens'); assert.equal(of('fever-1-1-pluie'), 'fever'); assert.equal(of('builders-1-4-pilote'), 'builders'); assert.equal(of('synth-1-1-caravane'), 'synth'); assert.equal(of('bench-1-2-murs'), 'bench'); assert.equal(of('colony-c1'), 'port'); assert.equal(of('station-s1'), 'asphodele'); assert.equal(of('pair-001-frontier'), null);
  assert.equal(hubThemeV188({ port: true }), 'port'); assert.equal(hubThemeV188({}), null);
  const { AudioDirector } = await import('../src/audio.js'), audio = new AudioDirector({ fetchImpl: async () => ({ ok: false }) });
  assert.equal(audio.setThemeV188('mission', 'queens'), true); assert.equal(audio.setThemeV188('mission', 'queens'), false); assert.equal(audio.setThemeV188('mission', 'nope'), true); assert.equal(audio.themesV188.mission, null); audio.dispose?.();
});

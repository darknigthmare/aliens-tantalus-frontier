// V188 — painted plates of the Queens, annex, added-mission and trip cinematics (src/cinema-plates-v188.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CINEMATICS_V188, CINEMATIC_IDS_V188, cinematicDurationV188, drawCinematicFrameV188 } from '../src/story-cinematics-v188.js';
import { CINEMA_PLATE_ART_V188, CINEMA_PLATE_SCENES_V188, cinemaPlateSourcesV188, drawCinemaPlateV188 } from '../src/cinema-plates-v188.js';

const recorder = () => {
  const calls = [], gradient = { addColorStop() {} };
  const ctx = new Proxy({ filter: 'none', globalAlpha: 1 }, { get: (target, key) => key in target ? target[key] : key === 'measureText' ? text => ({ width: String(text).length * 9 }) : (...args) => { calls.push([key, ...args]); return /Gradient/.test(String(key)) ? gradient : undefined; } });
  return { ctx, calls };
};
const size = source => { const b = readFileSync(new URL('..' + source, import.meta.url)); return source.endsWith('.png') ? [b.readUInt32BE(16), b.readUInt32BE(20)] : [1672, 941]; };
const cache = {}, loaded = sources => Object.fromEntries(sources.map(source => { const [w, h] = cache[source] ||= size(source); return [source, { complete: true, naturalWidth: w, naturalHeight: h, source }]; }));
const PLATED = CINEMATIC_IDS_V188.filter(id => cinemaPlateSourcesV188(id, CINEMATICS_V188[id].shots).length);

test('every picture exists and every window read stays inside its file', () => {
  for (const [key, art] of Object.entries(CINEMA_PLATE_ART_V188)) {
    assert.ok(existsSync(new URL('..' + art.src, import.meta.url)), key); const [w, h] = size(art.src);
    if (art.rect) assert.ok(art.rect[0] >= 0 && art.rect[1] >= 0 && art.rect[0] + art.rect[2] <= w && art.rect[1] + art.rect[3] <= h, key);
    if (art.strip) assert.ok(art.strip[0] < art.strip[1] && art.strip[1] <= h, key);
  }
});
test('the plates serve only the families that had none: the opening, Act V, biological and station films keep their own', () => {
  assert.ok(PLATED.length >= 40); for (const id of PLATED) assert.match(id, /^cin-(cq|cs|cb|cf|ce|voyage|10-arriere|21|59|73|a)/);
  for (const id of ['cin-00', 'cin-11', 'cin-60', 'cin-72', 'cin-90-relay']) assert.deepEqual(cinemaPlateSourcesV188(id, CINEMATICS_V188[id].shots), []);
});
test('with its pictures every plated shot draws them, in both languages and with reduced motion; without them the former drawing answers', () => {
  const used = new Set();
  for (const id of PLATED) for (const current of CINEMATICS_V188[id].shots) {
    const images = loaded(cinemaPlateSourcesV188(id, [current]));
    for (const options of [{ lang: 'fr' }, { lang: 'en', reducedMotion: true }]) for (const progress of [0, .5, 1]) {
      const { ctx, calls } = recorder(), done = drawCinemaPlateV188(ctx, images, id, current, { local: progress * 8, progress, ...options });
      if (done) { used.add(current.scene); assert.ok(calls.some(([name]) => name === 'drawImage'), `${id} ${current.scene}`);
        for (const call of calls) if (['drawImage', 'fillRect'].includes(call[0])) assert.ok(call.slice(1).every(v => typeof v === 'object' || Number.isFinite(v)), `${id} ${current.scene} ${call[0]}`);
        assert.equal(calls.filter(([name]) => name === 'save').length, calls.filter(([name]) => name === 'restore').length, current.scene); }
    }
    assert.equal(drawCinemaPlateV188(recorder().ctx, {}, id, current, {}), false);
  }
  assert.deepEqual(CINEMA_PLATE_SCENES_V188.filter(scene => scene !== 'three-choirs' && !used.has(scene)), [], 'no plate without a film');
});
test('the Nexus of Zero Directive and the three Choirs of TR-0 do not share a picture', () => {
  const queens = CINEMATICS_V188['cin-cq-05'].shots[0], nexus = CINEMATICS_V188['cin-cs-05'].shots[0]; assert.equal(queens.scene, nexus.scene);
  assert.ok(cinemaPlateSourcesV188('cin-cq-05', [queens]).includes(CINEMA_PLATE_ART_V188.choirs.src)); assert.ok(!cinemaPlateSourcesV188('cin-cs-05', [nexus]).includes(CINEMA_PLATE_ART_V188.choirs.src));
});
test('whole frames draw at any time of a plated film, pictures there or not', () => {
  for (const id of PLATED) for (const images of [{}, loaded(cinemaPlateSourcesV188(id, CINEMATICS_V188[id].shots))]) for (let k = 0; k < 6; k++) assert.ok(drawCinematicFrameV188(recorder().ctx, id, cinematicDurationV188(id) * k / 6, { images, ImageCtor: null }), id);
});
test('« Pas de marquage » (CIN-59): the recovery transport carries no name', () => {
  assert.doesNotMatch(readFileSync(new URL('../src/added-mission-forms-v188.js', import.meta.url), 'utf8'), /fillText\('WEYLAND/);
});

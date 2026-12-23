// The people one talks to are drawn, in clothes that exist; the return scenes of the Queens are pictures, without a
// production label; and no plate draws a picture it did not ask for (cin-cq-04 did).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { TOWNSPEOPLE_V188, STATION_PEOPLE_V188, MISSION_PEOPLE_V188, RASK_V188, missionPersonOutfitV188, missionPeopleNowV188 } from '../src/mission-people-v188.js';
import { annexMissionSpecV188 } from '../src/annex-missions-v188.js';
import { worldMissionSpecV188 } from '../src/world-missions-v188.js';
import { CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { CINEMA_PLATE_ART_V188, cinemaPlateSourcesV188, drawCinemaPlateV188 } from '../src/cinema-plates-v188.js';
import { QUEENS_SCENE_SLOTS_V188, QueensSceneLoaderV188, queensScenePictureKeysV188 } from '../src/queens-scene-plates-v188.js';

const root = new URL('../', import.meta.url), at = fraction => 200 + fraction * 5000;
/** A canvas that refuses a missing picture, as a browser does. */
const strict = (words = []) => new Proxy({}, { get: (_, key) => key === 'drawImage' ? image => { if (!image) throw new TypeError('drawImage of a missing picture'); }
  : key === 'fillText' ? text => words.push(String(text)) : /^create.*Gradient$/.test(String(key)) ? () => ({ addColorStop() {} }) : key === 'measureText' ? () => ({ width: 10 }) : () => {}, set: () => true });
const picture = { complete: true, naturalWidth: 1536, naturalHeight: 1024 };

test('every person stands beside a real step, dressed from the wardrobe', () => {
  for (const [id, people] of Object.entries(MISSION_PEOPLE_V188)) {
    const spec = annexMissionSpecV188(id) || worldMissionSpecV188(id); assert.ok(spec, id);
    for (const person of people) {
      assert.ok(missionPersonOutfitV188(person), `${id}: ${person.outfit}`);
      const home = spec.phases.findIndex(phase => phase.steps.some(step => step.key === person.step)); assert.ok(home >= 0, `${id}: step ${person.step}`);
      if (person.until) assert.ok(spec.phases.some(phase => phase.id === person.until), `${id}: phase ${person.until}`);
      const step = spec.phases[home].steps.find(entry => entry.key === person.step), posts = step.options ? step.options.map(option => option.at) : [step.at];
      for (const post of posts) assert.ok(Math.abs(at(step.at) + person.dx - at(post)) > 24, `${id}: ${person.step} hidden by its post`);
      assert.ok(missionPeopleNowV188(spec, { phaseIndex: home, place: at }).some(entry => entry.person === person), `${id}: ${person.step} is there`);
    }
  }
  assert.ok(missionPersonOutfitV188(RASK_V188));
});

test('they face the marine, leave after their phase, and nobody is seen twice', () => {
  const viret = annexMissionSpecV188('builders-1-5-viret'), decide = viret.phases.findIndex(phase => phase.id === 'decide');
  assert.deepEqual(missionPeopleNowV188(viret, { phaseIndex: decide, place: at, playerX: 0 }).map(entry => entry.facing), [-1, -1, -1]);
  assert.equal(missionPeopleNowV188(viret, { phaseIndex: decide + 1, place: at }).length, 0);
  const mother = annexMissionSpecV188('fever-a-maternite');
  for (let phaseIndex = 0; phaseIndex < 2; phaseIndex++) assert.equal(missionPeopleNowV188(mother, { phaseIndex, place: at }).length, 1);
  const renner = annexMissionSpecV188('builders-1-3-ampoules');
  assert.equal(missionPeopleNowV188(renner, { phaseIndex: 1, done: [], place: at }).length, 1);
  assert.equal(missionPeopleNowV188(renner, { phaseIndex: 1, done: ['renner'], place: at }).length, 0, 'what was in him is out');
  assert.deepEqual(missionPeopleNowV188({ id: 'toString', phases: [] }), []);
});

test('a plate never draws a picture it did not load', () => {
  for (const [id, film] of Object.entries(CINEMATICS_V188)) {
    const sources = new Set(cinemaPlateSourcesV188(id, film.shots)); if (!sources.size) continue;
    const images = Object.fromEntries([...sources].map(src => [src, picture]));
    for (const shot of film.shots) for (const progress of [0, .5, 1]) assert.doesNotThrow(() => drawCinemaPlateV188(strict(), images, id, shot, { local: progress * 6, progress }), `${id} ${shot.scene}`);
  }
  for (const [key, art] of Object.entries(CINEMA_PLATE_ART_V188)) assert.ok(existsSync(new URL(`.${art.src}`, root)), `${key}: ${art.src}`);
});

test('the fourteen return scenes are painted, in both languages, without a production label', () => {
  assert.equal(QUEENS_SCENE_SLOTS_V188.length, 14);
  for (const slot of QUEENS_SCENE_SLOTS_V188) {
    const loader = new QueensSceneLoaderV188(), keys = queensScenePictureKeysV188(slot); assert.ok(keys.length, slot);
    for (const key of keys) { assert.ok(CINEMA_PLATE_ART_V188[key], `${slot}: ${key}`); loader.images[CINEMA_PLATE_ART_V188[key].src] = picture; }
    for (const language of ['fr', 'en']) { const words = []; assert.equal(loader.draw(strict(words), slot, 640, 280, { language }), true, slot); assert.doesNotMatch(words.join(' '), /PROVISOIRE|PLACEHOLDER|queens-/i); }
    assert.equal(new QueensSceneLoaderV188().draw(strict(), slot, 640, 280), true, `${slot}: a dark frame while loading`);
  }
  assert.doesNotMatch(readFileSync(new URL('src/queens-cinematics-v188.js', root), 'utf8'), /'PROVISOIRE|'PLACEHOLDER/);
});

test('on the station, each salvager and each technician has their own face and real work clothes', () => {
  assert.deepEqual([STATION_PEOPLE_V188.salvagers.length, STATION_PEOPLE_V188.technicians.length], [2, 3]);
  const people = [...STATION_PEOPLE_V188.salvagers, ...STATION_PEOPLE_V188.technicians];
  assert.equal(new Set(people.map(person => JSON.stringify(person.look))).size, people.length);
  for (const person of people) assert.ok(missionPersonOutfitV188(person), person.outfit);
});

test('townspeople have real clothes and distinct faces; level pictures exist and fall back without a browser', async () => {
  for (const [group, people] of Object.entries(TOWNSPEOPLE_V188)) { assert.equal(new Set(people.map(person => JSON.stringify(person.look))).size, people.length, group); for (const person of people) assert.ok(missionPersonOutfitV188(person), person.outfit); }
  const { LEVEL_PICTURES_V188, drawLevelPictureV188, drawResinPictureV188 } = await import('../src/level-slot-pictures-v188.js');
  for (const [src] of Object.values(LEVEL_PICTURES_V188)) assert.ok(existsSync(new URL(`..${src}`, import.meta.url)), src);
  assert.equal(drawLevelPictureV188({}, 'cocoon', 0, 0, 40, 90), false); assert.equal(drawResinPictureV188({}, 0, 0, 120, 90), false);
});

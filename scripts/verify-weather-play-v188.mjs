// V188 — weather acting on perception, and the optional WebGL2 sky (fallbacks; the shaders need a browser).
import test from 'node:test';
import assert from 'node:assert/strict';
import { atmosphereProfileV188 } from '../src/atmosphere-v188.js';
import { CLEAR_WEATHER_V188, WEATHER_PLAY_V188, outdoorZoneV188, weatherPlayFactorsV188, weatherPlayLineV188, withWeatherPlayV188 } from '../src/weather-play-v188.js';
import { GpuAtmosphereV188 } from '../src/gpu-atmosphere-v188.js';
import { WORLDS } from '../src/content.js';
import { migrateSave } from '../src/save.js';
import { GameEngine } from '../src/game-production-runtime.js';

const world = weather => WORLDS.find(entry => atmosphereProfileV188(entry).weather === weather);
test('every world stays between the documented floor and clear air; a storm never makes it clearer', () => {
  for (const entry of WORLDS) { const profile = atmosphereProfileV188(entry), calm = weatherPlayFactorsV188(profile), storm = weatherPlayFactorsV188(profile, { storm: true });
    for (const key of ['noise', 'sight']) { assert.ok(calm[key] >= WEATHER_PLAY_V188.least && calm[key] <= 1); assert.ok(storm[key] <= calm[key]); }
    if (profile.airless) assert.equal(calm, CLEAR_WEATHER_V188); }
  assert.ok(weatherPlayFactorsV188(atmosphereProfileV188(world('rain'))).noise < 1, 'rain covers noise'); assert.ok(weatherPlayFactorsV188(atmosphereProfileV188(world('haze'))).sight < 1, 'mist shortens sight');
});
test('the player is told, in both languages, and only when it matters', () => {
  assert.equal(weatherPlayLineV188(CLEAR_WEATHER_V188), null);
  assert.match(weatherPlayLineV188({ weather: 'storm', noise: .6, sight: .86 }), /^ORAGE · BRUIT −40 % · VUE −14 %$/); assert.match(weatherPlayLineV188({ weather: 'storm', noise: .6, sight: .86 }, true), /^STORM · NOISE −40% · SIGHT −14%$/);
});
const senses = Object.freeze({ perception: Object.freeze({ vision: 600, noise: 400, proximity: 100 }) });
class Base {
  start() { this.running = true; this.missionLevelRuntime = { templateId: 'colony-multiroute' }; this.missionLevelVisualState = { activeZoneId: 'colony-landing' }; this.stealthRuntime = { visibility: 60, noise: 80, detectionRadius: 547 }; this.world = world('storm'); }
  refreshStealth() { return { ...this.stealthRuntime }; }
  emitEnemyNoiseV130(actor, radius) { return radius; }
  updateEnemy(enemy) { this.seen = enemy.behaviorProfileV119.perception; if (this.fail) throw new Error('step'); }
  closestEnemy(member, range) { return range; }
}
const mission = (options = {}) => { const engine = new (withWeatherPlayV188(Base))(); engine.start(options); return engine; };
test('outdoors: noise carries less, creatures and squad see less far, and the profile comes back intact', () => {
  assert.ok(outdoorZoneV188('colony-multiroute', 'colony-landing')); const engine = mission(), air = engine.weatherPlayV188(), enemy = { behaviorProfileV119: senses };
  assert.ok(Math.abs(engine.emitEnemyNoiseV130({}, 1000) - 1000 * air.noise) < 1e-9); assert.ok(engine.closestEnemy({}, 620) < 620);
  assert.ok(Math.abs(engine.refreshStealth({}).detectionRadius - (95 + 60 * 4.2 * air.sight + 80 * 2.5 * air.noise)) < 1e-9);
  engine.updateEnemy(enemy, 1 / 60); assert.ok(engine.seen.vision < 600 && engine.seen.noise < 400); assert.equal(engine.seen.proximity, 100, 'contact is never masked'); assert.equal(enemy.behaviorProfileV119, senses);
  engine.fail = true; assert.throws(() => engine.updateEnemy(enemy, 1 / 60)); assert.equal(enemy.behaviorProfileV119, senses);
});
test('indoors, airless worlds, Forge maps and chases keep the base rules', () => {
  const inside = mission(); inside.missionLevelVisualState.activeZoneId = 'nowhere'; assert.equal(inside.weatherPlayV188(), CLEAR_WEATHER_V188);
  assert.equal(mission({ editorProject: {} }).weatherPlayV188(), CLEAR_WEATHER_V188);
  const chase = new (withWeatherPlayV188(class extends Base { isAct5RaceV188() { return true; } }))(); chase.start({}); assert.equal(chase.weatherPlayV188(), CLEAR_WEATHER_V188);
});
test('the campaign engine carries the rules once', () => assert.equal(GameEngine.weatherPlayV188, true));
test('WebGL is a choice: Canvas 2D by default, and every refusal falls back without an error', () => {
  assert.equal(migrateSave({}).settings.renderer, 'canvas'); assert.equal(migrateSave({ settings: { renderer: 'webgl' } }).settings.renderer, 'webgl'); assert.equal(migrateSave({ settings: { renderer: 'vulkan' } }).settings.renderer, 'canvas');
  const canvas = getContext => ({ createCanvas: () => ({ getContext, addEventListener() {} }) });
  assert.equal(GpuAtmosphereV188.create({ createCanvas: () => null }), null); assert.equal(GpuAtmosphereV188.create(canvas(() => null)), null); assert.equal(GpuAtmosphereV188.create(canvas(() => { throw new Error('refused'); })), null);
  assert.equal(GpuAtmosphereV188.create(canvas(() => ({ getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => 'ANGLE (Google, SwiftShader)' }))), null, 'emulated on the processor');
  const lost = new GpuAtmosphereV188({ addEventListener() {} }, { isContextLost: () => true }); lost.ready = true; assert.equal(lost.drawWeather({}, {}), false); assert.equal(lost.drawClouds({}, { light: [0, 1, 0] }, 0, 0, 0, 1, 1), false);
});

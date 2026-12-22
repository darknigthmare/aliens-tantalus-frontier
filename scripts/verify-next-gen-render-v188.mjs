// V188 — sky, weather, dynamic light, streamed pictures and render governor (presentation only).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CloudFieldV188 } from '../src/cloud-field-v188.js';
import { SKYLINES_V188, skylineForImageV188, skylineHeightV188 } from '../src/skyline-v188.js';
import { AtmosphereV188, WEATHER_V188, ATMOSPHERE_QUALITY_V188, atmosphereProfileV188 } from '../src/atmosphere-v188.js';
import { SceneLightV188, SCENE_LIGHT_V188 } from '../src/scene-light-v188.js';
import { MissionImageStoreV188, createMissionImageStoreV188, loadsOnDemandV188 } from '../src/mission-image-store-v188.js';
import { RENDER_GOVERNOR_V188, governRenderV188, streamedZonesV188, withNextGenRenderV188 } from '../src/next-gen-render-v188.js';
import { playThunderV188 } from '../src/thunder-v188.js';
import { insertionWorldProfileV188 } from '../src/insertion-cinematic-v188.js';
import { SETTINGS_CHOICES_V188, migrateSave } from '../src/save.js';
import { WORLDS } from '../src/content.js';

class FakeImage { constructor() { this.src = ''; this.complete = false; this.naturalWidth = 0; } }
const withImages = fn => { const before = globalThis.Image; globalThis.Image = FakeImage; try { return fn(); } finally { if (before) globalThis.Image = before; else delete globalThis.Image; } };
const worlds = () => WORLDS;

test('the mission weather is the one the insertion cinematic announced, for every world', () => {
  const list = worlds(); assert.ok(list.length > 20, `worlds found: ${list.length}`);
  for (const world of list) { const place = insertionWorldProfileV188(world), air = atmosphereProfileV188(world); assert.equal(air.timeOfDay, place.timeOfDay); if (WEATHER_V188[place.weather]) assert.equal(air.weather, place.weather, world.id); for (const v of [...air.horizon, ...air.zenith, ...air.sun]) assert.ok(Number.isFinite(v)); }
  const forced = atmosphereProfileV188(list[0], null, { weather: 'rain', timeOfDay: 'night', sky: ['#080e13', '#16211f'] });
  assert.equal(forced.weather, 'rain'); assert.equal(forced.timeOfDay, 'night'); assert.ok(forced.rain > 0);
});
test('weather advances without a canvas and lightning keeps its thunder for later', () => {
  const air = new AtmosphereV188({ world: worlds()[0], seed: 5 }); let claps = 0;
  for (let i = 0; i < 60 * 40; i++) { air.seen = true; air.update(1 / 60, { storm: true, reduced: false, speed: 1 }); claps += air.takeThunder().length; assert.ok(air.flash >= 0 && air.flash <= 1.5); }
  const snapshot = air.snapshot(); assert.ok(snapshot.outdoor > .9); if (WEATHER_V188[snapshot.weather].lightning) assert.ok(claps > 0, 'thunder is heard');
  for (let i = 0; i < 60 * 5; i++) air.update(1 / 60, { storm: false, reduced: false, speed: 1 });
  assert.ok(air.snapshot().outdoor < .05, 'no weather once no sky is drawn');
  for (const name of ['low', 'high', 'ultra']) { air.setQuality(name); assert.equal(air.quality, ATMOSPHERE_QUALITY_V188[name]); }
});
test('cloud field: finite, repeatable, and denser weather hides more sky', () => {
  const cover = coverage => { const field = new CloudFieldV188({ width: 48, height: 24, createCanvas: () => null }), profile = { ...atmosphereProfileV188(worlds()[0]), coverage }; for (let row = 0; row < 24; row++) field.marchRow(row, profile, 0); return field.pixels; };
  const thin = cover(.3), thick = cover(.95);
  const mean = data => { let sum = 0; for (let i = 3; i < data.length; i += 4) sum += data[i]; return sum / (data.length / 4); };
  assert.ok(mean(thick) > mean(thin)); assert.deepEqual([...cover(.95)], [...thick]);
});
test('skylines: shipped outdoor pictures only, ordered and inside the frame', () => {
  for (const [path, points] of Object.entries(SKYLINES_V188)) {
    assert.ok(existsSync(new URL(`..${path}`, import.meta.url)), path); assert.equal(points[0], 0); assert.equal(points.at(-2), 1000);
    for (let i = 0; i < points.length; i += 2) { assert.ok(i === 0 || points[i] >= points[i - 2]); assert.ok(points[i + 1] > 0 && points[i + 1] < 1000); }
    assert.equal(skylineForImageV188({ src: `http://localhost${path}?v=1` }), points); assert.ok(skylineHeightV188(points, .5) > 0);
  }
  assert.equal(skylineForImageV188({ src: '/assets/openai/metroidvania/zones/planet-exterior/planet-caves-far.png' }), null); assert.equal(skylineForImageV188(null), null);
});
const camera = { x: 0, y: 0 }, env = { ambient: [.5, .5, .5], sky: null, albedo: [.6, .6, .6], floor: .6, backdrop: null };
const lampAt = (x, y) => ({ x, y, radius: 420, color: [1, .8, .6], power: 1.2 });
test('light: walls stop it, bounces carry it round, the floor keeps the scene readable', () => {
  const open = new SceneLightV188({ createCanvas: () => null }), closed = new SceneLightV188({ createCanvas: () => null }), wall = [{ x: 480, y: 0, w: 32, h: 720, opacity: .95 }];
  const run = (light, solids, frames) => { for (let i = 0; i < frames; i++) light.compute({ camera, solids, sources: [lampAt(360, 360)], env }); };
  run(open, [], 1); run(closed, wall, 1); const at = light => { const i = (Math.floor(360 / SCENE_LIGHT_V188.cell) + SCENE_LIGHT_V188.margin) * SCENE_LIGHT_V188.cols + Math.floor(600 / SCENE_LIGHT_V188.cell) + SCENE_LIGHT_V188.margin; return light.direct[i * 3]; };
  assert.ok(at(open) > .02); assert.ok(at(closed) < at(open) * .2, 'shadow behind the wall');
  const total = light => light.indirect.reduce((a, b) => a + b, 0), first = total(open); run(open, [], 20); const later = total(open); run(open, [], 60);
  assert.ok(later > first, 'bounces accumulate'); assert.ok(total(open) < later * 3, 'and settle'); assert.ok(open.indirect.every(Number.isFinite));
  let darkest = 255; for (let i = 0; i < closed.shade.length; i += 4) darkest = Math.min(darkest, closed.shade[i], closed.shade[i + 1], closed.shade[i + 2]); assert.ok(darkest >= 255 * .6 - 2, `floor respected: ${darkest}`);
});
test('image store: nothing is requested before it is needed, and an entry can be released and asked again', () => withImages(() => {
  const store = createMissionImageStoreV188({ marine: '/assets/openai/marine.png', truck: '/assets/openai/vehicles/truck.png' }, path => Object.assign(new FakeImage(), { src: path }));
  assert.ok(store instanceof Map); assert.equal(store.size, 2); assert.deepEqual([...store.keys()], ['marine', 'truck']); assert.equal(loadsOnDemandV188('/assets/openai/marine.png'), false);
  assert.equal([...store.values()][1].src, '', 'listing does not load'); assert.equal(store.report().cold, 1);
  const truck = store.get('truck'); assert.ok(truck instanceof FakeImage); assert.equal(store.get('truck'), truck); assert.equal(truck.src, '/assets/openai/vehicles/truck.png');
  store.clockV188 = 30; assert.equal(store.releaseIdle(['truck', 'marine'], 14), 1); assert.equal(store.has('truck'), true); assert.notEqual(store.get('truck'), truck); assert.equal(store.get('truck').src, '/assets/openai/vehicles/truck.png');
  assert.equal(store.warm(['truck', 'none']), 0); const own = new FakeImage(); store.set('truck', own); assert.equal(store.release('truck'), false); assert.equal(store.get('truck'), own);
  assert.equal(new MissionImageStoreV188().get('none'), undefined);
}));
test('zones are streamed nearest first, the active one always', () => {
  const zones = [{ id: 'a', x: 0, w: 1000 }, { id: 'b', x: 1000, w: 1000 }, { id: 'c', x: 2000, w: 1000 }, { id: 'd', x: 6000, w: 1000 }];
  assert.deepEqual(streamedZonesV188(zones, 1200, 'b'), ['b', 'a', 'c']); assert.deepEqual(streamedZonesV188(zones, 100, 'd'), ['d', 'a', 'b']); assert.deepEqual(streamedZonesV188(null, 0, null), []);
});
test('governor: sustained slow frames lower the detail, steady ones bring it back later, a hidden tab changes nothing', () => {
  let state = { average: 0, level: 0 }; assert.equal(governRenderV188(state, 4000), state);
  for (let i = 0; i < 40; i++) state = governRenderV188(state, 40); assert.equal(state.level, 0, 'a short stall is ignored');
  for (let i = 0; i < 400; i++) state = governRenderV188(state, 40); assert.equal(state.level, RENDER_GOVERNOR_V188.levels - 1);
  const drops = state.drops; let frames = 0; while (state.level === RENDER_GOVERNOR_V188.levels - 1 && frames < 1e5) { state = governRenderV188(state, 10); frames++; }
  assert.ok(frames * .01 >= RENDER_GOVERNOR_V188.recover * drops * .9, 'no oscillation');
});
test('the layer only draws: the mission state is identical with and without it', () => {
  class Base { start() { this.running = true; this.player = { x: 10, y: 5, w: 20, h: 60, alive: true }; this.hazards = []; this.score = 0; } update(dt) { this.player.x += 60 * dt; this.score++; } }
  const run = Engine => { const e = new Engine(); e.start({ world: worlds()[0], seed: 1 }); for (let i = 0; i < 120; i++) e.update(1 / 60); return JSON.stringify([e.player, e.score, e.hazards]); };
  assert.equal(run(withNextGenRenderV188(Base)), run(Base)); const Wrapped = withNextGenRenderV188(Base); assert.equal(withNextGenRenderV188(Wrapped), Wrapped);
});
test('thunder obeys the sound settings', () => {
  assert.equal(playThunderV188(null), false); assert.equal(playThunderV188({ context: { state: 'running', createBufferSource() {} }, _enabled: true, volumes: { effects: 0, master: 1 } }), false);
});
test('Ultra is an accepted, translated option; unknown values fall back', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), words = readFileSync(new URL('../src/i18n-v185.js', import.meta.url), 'utf8');
  assert.match(html, /<option value="ultra" data-i18n="settings\.quality\.ultra">/); assert.equal(words.split("'settings.quality.ultra'").length, 3);
  assert.deepEqual([...SETTINGS_CHOICES_V188.quality], ['low', 'high', 'ultra']); const kept = value => { const save = migrateSave({}); save.settings.quality = value; return migrateSave(save).settings.quality; };
  assert.equal(kept('ultra'), 'ultra'); assert.equal(kept('cinema'), 'high');
});

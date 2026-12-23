// V188 — effects of the story's scenes (bible §38.11). Real production engine; injections are declared where they are used:
// positions of the marine, contacts removed, mission state set forward. The pictures themselves are read by eye, not here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fixture, tick } from './engine-host-v188.mjs';
import { annexRun, playStep } from './annex-play-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { buildEcosystemMissionV131, ECOSYSTEM_CAMPAIGNS_V131 } from '../src/ecosystem-missions-v131.js';
import { buildLegacyMissionV131 } from '../src/legacy-operations-v131.js';
import { LEGACY_CAMPAIGNS_V131 } from '../src/legacy-operation-state-v131.js';
import { COLONY_LEVEL_RULES_V188 } from '../src/colony-mission-levels-v188.js';
import { WORLD_MISSIONS_V188 } from '../src/world-missions-v188.js';
import { createAnnexCampaignsUiV188 } from '../src/annex-campaigns-ui-v188.js';
import { CINEMATICS_V188 } from '../src/story-cinematics-v188.js';
import { drawAnnexShotV188 } from '../src/annex-cinematics-v188.js';
import { helmetDropoutV188, drawHelmetDegradeV188 } from '../src/added-cinematics-v188.js';
import { drawWeldSparksV188 } from '../src/colony-level-art-v188.js';
import { holdSparksV188 } from '../src/body-effort-v188.js';
import { STAR_MAP_V188, STORY_CAMERAS_V188, STORY_COLLAPSES_V188, STORY_SCAN_SECONDS_V188, bodyScanLineV188, cameraAimV188, drawBodyScanV188, drawCollapseV188, drawDustV188, drawFloodlightV188,
  drawHivePulseV188, drawModelInterruptedV188, drawStarMapV188, floodlightAngleV188, hiveBeatRateV188, hiveFallAgeV188, starMapStateV188, storyShelfFallV188 } from '../src/story-vfx-v188.js';

function recorder() {
  const calls = [], ctx = new Proxy({ calls }, { get: (t, key) => key in t ? t[key] : /^create(Radial|Linear)Gradient$/.test(String(key)) ? () => ({ addColorStop() {} }) : (...args) => { calls.push([key, ...args]); }, set: (t, key, value) => { t[key] = value; calls.push(['set', key, value]); return true; } });
  return ctx;
}
const record = paint => { const ctx = recorder(); paint(ctx); const count = name => ctx.calls.filter(call => call[0] === name).length; assert.equal(count('save'), count('restore'), 'balanced canvas state'); return ctx.calls; };
const byId = id => CAMPAIGNS.find(entry => entry.id === id);
/** Everything a body can touch, or a player must reach. */
const solid = engine => JSON.stringify([engine.platforms, engine.walls, engine.ladders, engine.covers, engine.objective, engine.hazards, (engine.doors || []).map(door => [door.x, door.y, door.w, door.h, door.locked])].map(list => JSON.parse(JSON.stringify(list ?? null))));
async function level(id, extra = {}) {
  const campaign = byId(id), world = WORLDS.find(entry => entry.id === campaign.worldId) || WORLDS[0];
  return fixture({ campaign, seed: 7, options: { world, missionLevel: buildMissionLevelV52({ campaign, world, templateId: campaign.templateId, levelSeeds: LEVEL_SEEDS }), ...extra } });
}
async function special(campaign, build) {
  const world = WORLDS.find(entry => entry.id === campaign.worldId) || WORLDS[0], options = { campaign, world, levelSeeds: LEVEL_SEEDS, seed: 131, equipment: [], crew: [] };
  return fixture({ campaign, seed: 131, options: { world, missionLevel: build(options) } });
}
/** Most times a brightness series crosses its middle upwards within any one second. */
const flashes = (sample, seconds = 40, rate = 60) => { const ups = []; let before = sample(0); for (let i = 1; i < seconds * rate; i++) { const now = sample(i / rate); if (now > before + 1e-9 && before <= .5 && now > .5) ups.push(i / rate); before = now; } return Math.max(0, ...ups.map(at => ups.filter(other => other >= at && other < at + 1).length)); };

test('star map: signs follow the reading, blows put some out, the resumed map is the one that was read', async () => {
  const at = (elapsed, hits = 0, inside = true) => starMapStateV188({ id: STAR_MAP_V188.mission, spec: { phases: [{ steps: [{ key: 'map', seconds: 40 }] }] }, progress: { counts: {} }, runtime: { defence: { remaining: 40 - elapsed, hits, inside } } });
  assert.deepEqual([0, 10, 20, 30, 40].map(t => at(t).lit), [0, 3, 6, 9, 12]);
  assert.ok(at(40, 3).lit < 12 && at(40, 3).lost > 0); for (let hits = 0; hits < 8; hits++) assert.ok(at(36, hits + 1).lit <= at(36, hits).lit, 'a blow never lights a sign');
  assert.equal(at(10, 0, false).held, false); assert.equal(starMapStateV188({ id: 'builders-1-1', progress: {}, runtime: {} }), null);
  const run = await annexRun('builders-1-4-pilote'), { engine, m } = run;
  assert.equal(starMapStateV188(m), null, 'nothing is projected before the reading');
  for (let guard = 0; engine.annexOpenStepV188()?.key !== 'map' && guard < 20; guard++) playStep(run);
  run.place(run.at(.76)); run.clear(); tick(engine, 10); const mid = starMapStateV188(m); assert.ok(mid.lit >= 2 && mid.lit < 12 && !mid.done);
  m.runtime.defence.hits = 1; assert.equal(starMapStateV188(m).confidence, 79);
  const still = JSON.stringify([starMapStateV188(m), m.progress, engine.animationTime]); engine.draw(); engine.draw(); assert.equal(JSON.stringify([starMapStateV188(m), m.progress, engine.animationTime]), still, 'drawing advances nothing: the loop that stops in pause is the only clock');
  playStep(run); const after = starMapStateV188(m); assert.equal(after.done, true); assert.equal(after.confidence, m.progress.counts['read-map']); assert.equal(after.fourth, after.confidence >= 80);
  // A resumed mission only holds its progress: same picture.
  assert.deepEqual(starMapStateV188({ id: m.id, spec: m.spec, progress: JSON.parse(JSON.stringify(m.progress)), runtime: {} }), after);
  engine.draw(); assert.equal(run.stack.length, 0);
  const calls = record(ctx => drawStarMapV188(ctx, 500, 600, after, { time: 1 })); assert.ok(calls.length > 300);
  const reduced = time => JSON.stringify(record(ctx => drawStarMapV188(ctx, 500, 600, after, { time, reduced: true }))); assert.equal(reduced(1), reduced(7), 'reduced motion: the projection stands still');
});

test('hive-world: it beats slowly, faster with noise, stops for good with its core, and TR-0 dead does not beat', async () => {
  assert.equal(hiveBeatRateV188(0), .48); assert.ok(hiveBeatRateV188(9) <= 1.1 + 1e-9, 'never faster than about one a second');
  const { engine, stack } = await special(ECOSYSTEM_CAMPAIGNS_V131.find(entry => entry.specialOperationId === 'hive-world'), buildEcosystemMissionV131);
  tick(engine, 1); const calm = engine.storyFxV188.beat; assert.ok(calm > .4 && calm < .6, String(calm)); engine.ecosystemV131.pressure = 100; tick(engine, 1); assert.ok(engine.storyFxV188.beat - calm > 1);
  engine.paused = true; const held = engine.storyFxV188.beat; tick(engine, 1); assert.equal(engine.storyFxV188.beat, held); engine.paused = false; engine.draw(); assert.equal(stack.length, 0);
  Object.assign(engine.ecosystemV131, { bossDefeated: true, collapseRemaining: 60 }); tick(engine, .1); const before = solid(engine); engine.camera.x = 2600; const x = engine.player.x;
  assert.equal(engine.storyPulseV188(), null); assert.ok(engine.storyCollapsesV188().length > 0); engine.draw(); tick(engine, 1); engine.draw();
  assert.equal(solid(engine), before, 'no platform, wall, ladder or objective moves'); assert.ok(Math.abs(engine.player.x - x) < 1); assert.equal(engine.mission.state, 'active');
  assert.ok(hiveFallAgeV188(5080, 99) > 0 && hiveFallAgeV188(800, 50) < 0, 'from the far end towards the lock'); assert.ok(hiveFallAgeV188(790, 0) >= 0);
  const peau = await level('queens-3-1-peau'); assert.ok(peau.engine.storyPulseV188()); peau.engine.draw(); assert.equal(peau.stack.length, 0);
  const dead = await annexRun('orig-tr0-1'); assert.equal(dead.engine.storyPulseV188(), null);
  const pulse = (beat, reduced) => JSON.stringify(record(ctx => drawHivePulseV188(ctx, { x0: 0, x1: 900, groundAt: () => 500, beat, reduced }))); assert.notEqual(pulse(.1), pulse(.5)); assert.equal(pulse(.1, true), pulse(.5, true));
});

test('places that give way: once, behind the squad, without touching the lane; a resume shows the heap and no dust', async () => {
  for (const id of Object.keys(STORY_COLLAPSES_V188)) {
    const spec = WORLD_MISSIONS_V188.find(entry => entry.id === id), keys = spec.phases.flatMap(phase => phase.steps).map(step => step.key); assert.ok(spec, id);
    for (const spot of STORY_COLLAPSES_V188[id]) assert.ok(spot.step ? keys.includes(spot.step) : spot.pass > spot.at, `${id}: ${JSON.stringify(spot)}`);
  }
  const run = await annexRun('orig-tr0-1'), { engine, m } = run; run.place(run.at(.2)); tick(engine, .1); const before = solid(engine);
  assert.ok(m.storyFallsV188.every(start => start === null)); run.place(run.at(.35)); run.clear(); tick(engine, .2); const start = m.storyFallsV188[0];
  assert.ok(start > 0 && m.storyFallsV188[1] === null); run.place(run.at(.2)); tick(engine, .3); run.place(run.at(.36)); run.clear(); tick(engine, .3); assert.equal(m.storyFallsV188[0], start, 'only once');
  engine.draw(); assert.equal(run.stack.length, 0); assert.equal(solid(engine), before);
  for (let guard = 0; !m.finished && guard < 40; guard++) playStep(run); assert.equal(m.finished, true, 'the mission is still played to its end');
  engine.storyFxV188.falls = null; engine.storyFxV188.known = null; tick(engine, .05); assert.ok(m.storyFallsV188.every(value => value === null || value < -100), 'resumed: long fallen');
  assert.equal(record(ctx => drawDustV188(ctx, 0, 0, 1e4)).length, 0); assert.ok(record(ctx => drawDustV188(ctx, 0, 0, 1)).length > record(ctx => drawDustV188(ctx, 0, 0, 1, { reduced: true })).length);
  let down = 0; record(ctx => { down = drawCollapseV188(ctx, 0, 0, 1e4); }); assert.equal(down, 24); record(ctx => { down = drawCollapseV188(ctx, 0, 0, 1.2, { reduced: true }); }); assert.ok(down > 0);
  const shelves = { id: 'orig-palimpste-1', storyFallsV188: [null, 10, 11.3] }; assert.equal(storyShelfFallV188(shelves, 'shelf', .4, 50), 0); assert.equal(storyShelfFallV188(shelves, 'shelf', .64, 9), 0); assert.equal(storyShelfFallV188(shelves, 'shelf', .64, 12), 1); assert.equal(storyShelfFallV188(shelves, 'screens', .5, 12), 0);
  const sol = await level('queens-2-2-sol'); tick(sol.engine, .1); const lane = solid(sol.engine); sol.engine.queensLevelV188.progress.breaches.push({ x: 900 }); tick(sol.engine, .1); assert.ok(sol.engine.storyFxV188.breaches[0] > 0); sol.engine.draw(); assert.equal(solid(sol.engine), lane);
});

test('scanner and cameras: the line crosses the body both ways, cut cameras go dark, the third one follows', async () => {
  assert.equal(STORY_SCAN_SECONDS_V188, COLONY_LEVEL_RULES_V188.scanSeconds); assert.deepEqual([0, .25, .5, .75, 1].map(bodyScanLineV188), [1, .5, 0, .5, 1]);
  record(ctx => drawBodyScanV188(ctx, 0, 100, .4)); record(ctx => drawBodyScanV188(ctx, 0, 100, .4, { reduced: true }));
  assert.ok(cameraAimV188(0, 2, { follow: true, dx: 300 }) > 0 && cameraAimV188(0, 2, { follow: true, dx: -300 }) < 0); assert.equal(cameraAimV188(1, 0, { reduced: true }), cameraAimV188(8, 0, { reduced: true }));
  assert.equal(STORY_CAMERAS_V188['site-mire9'].filter(eye => eye.follow).length, 1);
  for (const id of Object.keys(STORY_CAMERAS_V188)) {
    const run = await annexRun(id), { engine, m } = run, keys = m.spec.phases.flatMap(phase => phase.steps).map(step => step.key), beams = () => { run.place(run.at(STORY_CAMERAS_V188[id][0].at)); engine.camera.x = engine.player.x - 500; let n = 0; const seen = run.ctx.ellipse; run.ctx.ellipse = (...args) => { if (args[3] === 6) n++; }; engine.drawForgeNpcsV158(run.ctx); run.ctx.ellipse = seen; return n; };
    for (const eye of STORY_CAMERAS_V188[id]) assert.ok(keys.includes(eye.off), `${id}: ${eye.off}`);
    const lit = beams(); assert.ok(lit > 0, id); m.progress.done.push(STORY_CAMERAS_V188[id][0].off); assert.equal(beams(), lit - 1, `${id}: a cut camera lights nothing`); assert.equal(run.stack.length, 0);
  }
  const c3 = await level('colony-c3'), colony = c3.engine.colonyLevelV188; colony.progress.civilians[0].state = 'scan'; colony.runtime.scanClock = 1; c3.engine.camera.x = colony.places.scanner - 600; c3.engine.draw(); assert.equal(c3.stack.length, 0);
});

test('floodlights: on the wall until dawn, on the MANTA with a pilot aboard; no torpedo is invented', async () => {
  for (let t = 0; t < 40; t += .5) for (const i of [0, 1]) { const a = floodlightAngleV188(t, i); assert.ok(a > .2 && a < .65); } assert.equal(floodlightAngleV188(1, 0, 15, true), floodlightAngleV188(9, 0, 15, true));
  record(ctx => drawFloodlightV188(ctx, 0, 0, .4, { floor: 200 }));
  const { engine, stack } = await level('act5-port-walls', { colonySiegeV188: { walls: 2, turrets: 1, belts: 3, flares: 3 } }), siege = engine.colonySiegeV188; assert.ok(siege);
  engine.camera.x = siege.places.wallX - 600; let beams = 0; const ctx = engine.ctx, clip = ctx.clip; ctx.clip = () => { beams++; };
  engine.drawForeground(ctx); assert.equal(beams, 2); beams = 0; engine.colonySiegePhaseIdV188 = () => 'dawn'; engine.drawForeground(ctx); assert.equal(beams, 0, 'off at dawn'); ctx.clip = clip; assert.equal(stack.length, 0);
  const sea = await special(LEGACY_CAMPAIGNS_V131.find(entry => entry.kind === 'abyss'), buildLegacyMissionV131), abyss = sea.engine; abyss.draw(); abyss.bullets.push({ x: 500, y: 400, w: 26, h: 7, vx: 900, vy: 0, life: 1, kind: 'apc-turret', damage: 0 });
  abyss.legacyMissionV131.aboard = true; const ammo = abyss.vehicle.turretAmmo; abyss.draw(); assert.equal(abyss.vehicle.turretAmmo, ammo); assert.equal(sea.stack.length, 0);
});

test('welding: a torch shows an arc, forced steel a few beads, a reading nothing', () => {
  const hold = mode => holdSparksV188({ player: { holdGestureV188: mode ? { mode } : null } }); assert.deepEqual(['cutting-torch', 'lever-pull', 'scanner-hold', 'control-use', null].map(hold), [1, .3, 0, 0, 0]);
  assert.equal(holdSparksV188({ player: {}, coopEnabled: true, coop: { holdGestureV188: { mode: 'cutting-torch' } } }), 1);
  const strokes = intensity => record(ctx => drawWeldSparksV188(ctx, 0, 0, 3.2, intensity)); assert.equal(strokes(0).length, 0); assert.ok(strokes(1).filter(c => c[0] === 'stroke').length > strokes(.3).filter(c => c[0] === 'stroke').length); assert.equal(strokes(.3).filter(c => c[0] === 'arc').length, 0);
  assert.equal(JSON.stringify(strokes(1)), JSON.stringify(strokes(1)), 'same instant, same picture');
});

test('nothing flashes three times a second: lost frames of the helmet, pulse, arc', () => {
  for (const strength of [.6, .8, 1]) assert.ok(flashes(t => helmetDropoutV188(t, strength) ? 1 : 0, 120) <= 2, `helmet ${strength}`);
  assert.ok([...Array(7200).keys()].some(i => helmetDropoutV188(i / 60, 1)), 'frames are still lost'); assert.equal(helmetDropoutV188(.1, .3), false);
  assert.ok(hiveBeatRateV188(1) < 3); assert.ok(5.1 / (Math.PI * 2) < 3);
  const still = local => JSON.stringify(record(ctx => drawHelmetDegradeV188(ctx, { strength: .8, local, reducedMotion: true }))); assert.equal(still(.2), still(3.7));
});

test('MODEL INTERRUPTED plays before the return of the archives that stop, every time, in both languages', async () => {
  assert.equal(CINEMATICS_V188['cin-mire-interrompu'].shots.length, 1);
  for (const [lang, notice] of [['fr', 'MODÈLE INTERROMPU'], ['en', 'MODEL INTERRUPTED']]) { const calls = record(ctx => assert.equal(drawAnnexShotV188(ctx, CINEMATICS_V188['cin-mire-interrompu'].shots[0], { local: 4, progress: .9, lang }), true)); assert.ok(calls.some(call => call[0] === 'fillText' && call[1] === notice)); }
  assert.equal(record(ctx => drawModelInterruptedV188(ctx, .1)).filter(call => call[0] === 'fillText').length, 0, 'the place first, the notice after');
  const archives = WORLD_MISSIONS_V188.filter(entry => /MODÈLE INTERROMPU/.test(entry.returned?.fr || '')), other = WORLD_MISSIONS_V188.find(entry => entry.returned && !/INTERROMPU/.test(entry.returned.fr)); assert.equal(archives.length, 6);
  const show = async (id, language) => { const order = [], data = { worldMissionsV188: { done: [id], unread: id } }, ui = createAnnexCampaignsUiV188({ save: () => data, language: () => language, commitCandidate: fn => fn(data) !== false, openDialog: () => { order.push('dialog'); return {}; }, playCinematic: (film, options) => { order.push(film, options?.once); return Promise.resolve(); } }); assert.equal(ui.show(), true); await new Promise(resolve => setTimeout(resolve)); return order; };
  for (const language of ['fr', 'en']) assert.deepEqual(await show(archives[0].id, language), ['cin-mire-interrompu', false, 'dialog']); assert.deepEqual(await show(other.id, 'fr'), ['dialog']);
});

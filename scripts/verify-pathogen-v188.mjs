// V188 — the Pathogen and the squad (src/pathogen-v188.js): a gauge for each Marine, treatment, transformation, black
// rain, black fluid, checkpoint and resume, in the production engine. Injections declared: positions, exposure values,
// contacts removed, the crew handed to `start`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { annexRun, playMission } from './annex-play-v188.mjs';
import { tick } from './engine-host-v188.mjs';
import { CREW } from '../src/content.js';
import { ANNEX_MISSIONS_V188, ANNEX_RULES_V188 } from '../src/annex-missions-v188.js';
import { WORLD_MISSIONS_V188 } from '../src/world-missions-v188.js';
import { PATHOGEN_RULES_V188 as R, pathogenFormV188, pathogenMissionV188 } from '../src/pathogen-v188.js';
import { createSquadActor } from '../src/game-v52-runtime.js';
import { mortalCrewIdsV188 } from '../src/run-options-v188.js';
import { sanitizeOperationResumeState, createDefaultSave } from '../src/save.js';
import { atmosphereProfileV188 } from '../src/atmosphere-v188.js';
import { BLACK_RAIN_SKY_V188, weatherPlayFactorsV188, weatherPlayLineV188 } from '../src/weather-play-v188.js';

const centre = actor => actor.x + actor.w / 2;
const RECRUIT = { id: 'recruit-01', name: 'Ada Lund', role: 'Marine', status: 'active', species: 'human', specialty: 'assault', health: 100, morale: 80, stress: 5, fatigue: 0 };
const NAMED = { ...CREW.find(member => member.id === 'crew-02-tamsin-velez'), status: 'active' };
async function squadRun(id = 'fever-1-3-reservoirs', { crew = [RECRUIT, NAMED], mortal = ['recruit-01'], ...extra } = {}) {
  const run = await annexRun(id, { mortalCrewIdsV188: mortal, ...extra }), { engine } = run;
  engine.squadActors = crew.map((member, index) => createSquadActor(member, index, engine.player)); // the shared host clears the squad
  run.squad = Object.fromEntries(engine.squadActors.map(actor => [actor.crewId, actor]));
  run.gather = x => { run.place(x); for (const [index, actor] of engine.squadActors.entries()) Object.assign(actor, { x: x - 60 - index * 50, y: run.m.places.groundAt(x) - actor.h, vx: 0, vy: 0, grounded: true }); };
  run.entry = actor => engine.pathogenEntryV188(actor);
  run.quiet = seconds => { for (let t = 0; t < seconds - 1e-6; t += .1) { engine.enemies = engine.enemies.filter(enemy => enemy.turnedCrewV188); tick(engine, .1, 30); } };
  run.gather(run.at(.12)); return run;
}

test('only where the Pathogen is: its forms, its urns or its rain, never an archive of a work, a cold place or a hive', () => {
  const yes = ANNEX_MISSIONS_V188.filter(pathogenMissionV188).map(entry => entry.id), world = WORLD_MISSIONS_V188.filter(pathogenMissionV188);
  for (const id of ['fever-1-1-pluie', 'fever-1-3-reservoirs', 'fever-1-4-cavite', 'builders-1-3-ampoules']) assert.ok(yes.includes(id) , id);
  assert.ok(yes.every(id => /^(fever|builders)-/.test(id)), yes.join()); assert.ok(world.length > 0);
  for (const spec of [...ANNEX_MISSIONS_V188, ...WORLD_MISSIONS_V188]) if (spec.env.persona || spec.env.cold || !spec.env.decon) assert.equal(pathogenMissionV188(spec), false, spec.id);
  for (const spec of ANNEX_MISSIONS_V188) for (const [at] of [...(spec.env.flows || []), ...(spec.env.pools || [])]) { assert.ok(at > 0 && at < 1); assert.ok(pathogenMissionV188(spec)); }
});

test('each Marine has a gauge: spores through the filter, then without; a synthetic is left alone; the skin is announced once', async () => {
  const run = await squadRun('fever-1-3-reservoirs', { crew: [RECRUIT, { ...RECRUIT, id: 'syn-01', name: 'Unit', species: 'synthetic' }] }), { engine, m } = run, ada = run.squad['recruit-01'], x = run.at(.27);
  for (let i = 0; i < 20; i++) { run.gather(x); run.quiet(.1); }
  const filtered = run.entry(ada).exposure; assert.ok(filtered > 0 && filtered < 20, `${filtered}`); assert.ok(run.entry(ada).filter < m.filterMax); assert.equal(m.progress.crew['syn-01'], undefined);
  const events = run.events.length; run.entry(ada).exposure = 39.9; run.entry(ada).filter = 0; for (let i = 0; i < 4; i++) { run.gather(x); run.quiet(.1); }
  assert.match(m.message.text, /Ada Lund tousse/); assert.equal(run.entry(ada).told, 1); assert.ok(run.events.length >= events);
  assert.ok(engine.annexHudLinesV188().some(line => /ADA LUND · EXPOSITION \d+ %/.test(line)));
});

test('a blow from a Pathogen form exposes the Marine it hits; an ordinary one does not', async () => {
  const run = await squadRun(), { engine } = run, ada = run.squad['recruit-01'];
  const enemy = engine.spawnAnnexEnemyV188({ near: centre(ada), scripted: true, enemyId: 'enemy-037-neomorph' });
  engine.damageSquadMember(ada, 4); assert.equal(run.entry(ada).exposure, ANNEX_RULES_V188.exposure.hit); assert.equal(pathogenFormV188(run.entry(ada)), 'liquid');
  enemy.alive = false; engine.damageSquadMember(ada, 4); assert.equal(run.entry(ada).exposure, ANNEX_RULES_V188.exposure.hit);
});

test('past the threshold the player has time and two ways to act: the post, or a dose', async () => {
  const run = await squadRun(), { engine, m } = run, ada = run.squad['recruit-01'];
  run.entry(ada).exposure = 100; run.quiet(.1);
  assert.ok(run.entry(ada).critical > 39); assert.match(m.message.text, /Ada Lund est au seuil/); assert.match(engine.annexHudLinesV188()[0], /ADA LUND · À TRAITER 40 s · POSTE [◄►] \d+ m/); assert.equal(engine.pathogenUrgentV188(), 1);
  // The post: the player is clean, it opens for the squad all the same.
  Object.assign(m.progress, { exposure: 0, filter: m.filterMax }); run.gather(run.at(.03)); run.quiet(.1);
  assert.equal(engine.selectInteractionTargetV188(engine.player)?.key, 'decon'); run.key(true); engine.interact(engine.player); run.quiet(3.3); run.key(false);
  assert.equal(run.entry(ada).critical, null); assert.ok(run.entry(ada).exposure < 1);
  // The dose, away from any post.
  m.treatments = 1; run.gather(run.at(.14)); run.entry(ada).exposure = 100; run.quiet(.1); ada.x = engine.player.x - 40;
  const choice = engine.selectInteractionTargetV188(engine.player); assert.match(choice.prompt, /INJECTER LE TRAITEMENT · Ada Lund/);
  run.key(true); engine.interact(engine.player); run.quiet(R.doseSeconds + .4); run.key(false);
  assert.equal(m.treatments, 0); assert.equal(run.entry(ada).critical, null); assert.ok(run.entry(ada).exposure <= 36); assert.ok(run.events.some(event => event.type === 'annex-treatment-used-v188' && event.crewId === 'recruit-01'));
});

test('a pause freezes the countdown', async () => {
  const run = await squadRun(), ada = run.squad['recruit-01']; run.entry(ada).exposure = 100; run.quiet(.2);
  const left = run.entry(ada).critical; run.engine.togglePause(); for (let at = 1; at < 60; at++) run.engine.loop(performance.now() + at * 33); assert.equal(run.engine.paused, true); assert.equal(run.entry(ada).critical, left);
});

for (const [form, share] of [['spores', { spores: 80, liquid: 20 }], ['liquid', { spores: 10, liquid: 90 }]]) test(`untreated, a mortal Marine is lost and becomes ${R.forms[form]} (${form})`, async () => {
  const run = await squadRun(), { engine, m } = run, ada = run.squad['recruit-01'];
  Object.assign(run.entry(ada), { exposure: 100, critical: R.convulse + .1, ...share }); run.quiet(.3);
  assert.ok(engine.pathogenHeldV188(ada)); const x = ada.x; run.quiet(1); assert.ok(Math.abs(ada.x - x) < 1, 'on the knees'); assert.ok(!ada.lost, 'still treatable');
  run.quiet(R.convulse); assert.equal(ada.lost, true); assert.equal(run.events.filter(event => event.type === 'squad-lost' && event.crewId === 'recruit-01').length, 1, 'the existing permanent-loss event, once');
  const creature = engine.enemies.find(enemy => enemy.turnedCrewV188 === 'recruit-01'); assert.equal(creature.annexV188.enemyId, R.forms[form]); assert.ok(creature.annexV188.tag === 'turned' && creature.alive);
  engine.draw(run.ctx); assert.equal(run.stack.length, 0);
  // Falling back does not undo it: the loss stays, the creature is still there, away from the arrival.
  const back = { ...structuredClone(m.snapshot), x: 300 }; assert.equal(back.progress.turned.length, 1); engine.restoreAnnexPhaseV188(back);
  const again = engine.enemies.filter(enemy => enemy.turnedCrewV188 === 'recruit-01'); assert.equal(again.length, 1); assert.ok(Math.abs(centre(again[0]) - 300) >= 600);
  again[0].alive = false; run.engine.updateAnnexExposureV188(.05); assert.equal(m.snapshot.progress.turned[0].dead, true); engine.restoreAnnexPhaseV188({ ...structuredClone(m.snapshot), x: 300 }); assert.equal(engine.enemies.some(enemy => enemy.turnedCrewV188), false, 'killed once, killed for good');
});

test('a story character is never taken: collapse, isolation, evacuation, no creature', async () => {
  const run = await squadRun(), { engine, m } = run, tamsin = run.squad['crew-02-tamsin-velez'];
  Object.assign(run.entry(tamsin), { exposure: 100, critical: .2 }); run.quiet(.4);
  assert.equal(tamsin.lost, true); assert.equal(engine.enemies.some(enemy => enemy.turnedCrewV188), false); assert.equal(m.progress.turned[0].form, 'isolated'); assert.match(m.message.text, /confinement/);
  assert.equal(run.events.filter(event => event.type === 'squad-lost').length, 1); engine.draw(run.ctx); assert.equal(run.stack.length, 0);
});

test('who is mortal follows the permanent-loss rule of the save; without the option nobody is taken', async () => {
  const save = createDefaultSave(1); save.crew.push({ ...save.crew[0], id: 'recruit-09', recruitV85: { schema: 1 } });
  assert.deepEqual(mortalCrewIdsV188(save), ['recruit-09']); save.settings.crewPermadeathV188 = false; assert.deepEqual(mortalCrewIdsV188(save), []);
  const run = await squadRun('fever-1-3-reservoirs', { mortal: null }); Object.assign(run.entry(run.squad['recruit-01']), { exposure: 100, critical: .1 }); run.quiet(.3);
  assert.equal(run.m.progress.turned[0].form, 'isolated');
});

test('checkpoint and resume keep each gauge, and never leave less than the floor to act', async () => {
  const run = await squadRun(), { engine, m } = run, ada = run.squad['recruit-01'];
  Object.assign(run.entry(ada), { exposure: 100, critical: 9, spores: 12 }); m.snapshot = { phase: m.phase, progress: structuredClone(m.progress) };
  const saved = sanitizeOperationResumeState(JSON.parse(JSON.stringify(engine.captureResumeState())), { operation: { campaignId: m.id } });
  const kept = saved.annexMissionV188?.progress.crew['recruit-01']; assert.equal(kept.exposure, 100); assert.equal(kept.critical, 9);
  engine.restoreAnnexPhaseV188(saved.annexMissionV188); assert.equal(m.progress.crew['recruit-01'].critical, R.resumeFloor); assert.equal(m.progress.crew['recruit-01'].spores, 12);
  const old = structuredClone(saved.annexMissionV188); delete old.progress.crew; engine.restoreAnnexPhaseV188(old); run.quiet(.1); assert.ok(run.entry(ada).exposure < 1, 'an older checkpoint has no gauge');
});

test('player two carries the gauge too and falls like player one', async () => {
  const run = await squadRun(), { engine } = run; engine.coopEnabled = true; Object.assign(engine.coop, { alive: true, downed: false, health: 100, armor: 0, species: 'human', x: engine.player.x + 60, y: engine.player.y });
  const entry = engine.pathogenEntryV188(engine.coop); Object.assign(entry, { exposure: 100, critical: .1 }); run.quiet(.2);
  assert.ok(!engine.coop.alive || engine.coop.downed || engine.coop.health <= 0); assert.equal(engine.enemies.some(enemy => enemy.turnedCrewV188), false);
});

test('black fluid underfoot exposes whatever the filter; a broken urn leaves a pool that spreads and stays', async () => {
  const run = await squadRun('builders-1-3-ampoules'), { engine, m } = run, x = run.at(m.spec.env.ampoules[0]);
  assert.deepEqual(engine.blackPoolsV188(), []); m.progress.broken.push(0); run.gather(run.at(.1)); run.quiet(.4);
  const young = engine.blackPoolsV188()[0]; assert.ok(young.grow > 0 && young.grow < .5); run.quiet(3); assert.equal(engine.blackPoolsV188()[0].grow, 1);
  m.clouds = []; m.progress.exposure = 0; run.place(x); const filter = m.progress.filter; tick(engine, .5); assert.ok(m.progress.exposure > 3); assert.equal(m.progress.filter, filter);
  Object.assign(engine.player, { y: engine.player.y - 60, grounded: false }); assert.equal(engine.inBlackPoolV188(engine.player), false, 'jumped over');
});

test('« La pluie noire »: its own sky, told in both languages; it soaks in the open, stops under a deck, and alone never kills', async () => {
  const profile = atmosphereProfileV188({}, null, BLACK_RAIN_SKY_V188); assert.equal(profile.weather, 'black-rain'); assert.equal(profile.black, true); assert.ok(weatherPlayFactorsV188(profile).noise < 1);
  assert.match(weatherPlayLineV188(weatherPlayFactorsV188(profile)), /^PLUIE NOIRE/); assert.match(weatherPlayLineV188(weatherPlayFactorsV188(profile), true), /^BLACK RAIN/);
  const run = await squadRun('fever-1-1-pluie'), { engine, m } = run; assert.equal(engine.weatherPlayProfileV188.weather, 'black-rain'); assert.equal(engine.atmosphereV188.profile.black, true);
  engine.platforms = engine.platforms.filter(deck => deck.y >= engine.player.y); assert.equal(engine.inBlackRainV188(engine.player), true);
  assert.ok(engine.pathogenTouchV188(engine.player, 0, 1) >= R.rainPerSecond); assert.equal(engine.pathogenTouchV188(engine.player, R.rainCap, 1), 0);
  engine.platforms = [...engine.platforms, { x: engine.player.x - 200, y: engine.player.y - 200, w: 500, h: 20 }]; assert.equal(engine.inBlackRainV188(engine.player), false);
  engine.platforms.pop(); engine.player.y += 300; assert.equal(engine.inBlackRainV188(engine.player), false, 'in a gallery'); assert.equal(m.id, 'fever-1-1-pluie');
  const other = await squadRun('fever-1-2-triage'); assert.notEqual(other.engine.weatherPlayProfileV188?.weather, 'black-rain');
});

for (const id of ['fever-1-1-pluie', 'fever-a-foreuse', 'builders-1-3-ampoules']) test(`${id} is still playable from arrival to extraction with a squad`, async () => {
  const run = await squadRun(id); run.option = 0; const result = playMission(run); assert.equal(result.finished, true);
});

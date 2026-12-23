// V188 (spec 014, T409b) — squad mates and the grenade launcher under their rifle, on the production engine.
// Declared injections: rebuilt squad, positions of mates and creatures, contacts frozen (updateEnemy), clocks moved forward.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGNS, WORLDS, ENEMIES, CREW, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { fixture, tick } from './engine-host-v188.mjs';
import { SQUAD_LAUNCHER_V188 as R, launcherArcV188 } from '../src/squad-launcher-v188.js';
import { squadRigWeaponV188 } from '../src/squad-motion-rig-v188.js';

const M41A = 'weapon-001-m41a-pulse-rifle', crew = CREW.slice(0, 4), centre = actor => actor.x + actor.w / 2;
async function stage() {
  const campaign = CAMPAIGNS.find(entry => entry.id === 'orig-clemence-1'), world = WORLDS.find(entry => entry.id === campaign.worldId), captions = [];
  const h = await fixture({ campaign, options: { world, crew, enemyCatalog: ENEMIES, missionLevel: buildMissionLevelV52({ campaign, world, templateId: campaign.templateId, levelSeeds: LEVEL_SEEDS }) } }), { engine } = h;
  engine.configureMissionSquad(); engine.insertionGraceV188 = null; engine.pushCaption = (channel, text) => captions.push(text); engine.updateEnemy = () => {}; engine.updateMissionDirector = () => {};
  const model = engine.squadActors.find(actor => squadRigWeaponV188(actor)?.weaponId === M41A); assert.ok(model, 'a mate holds the M41A');
  engine.squadActors = [model]; engine.annexMissionV188.progress.followers.length = 0; engine.annexMissionV188.progress.queue.length = 0;
  const x0 = 2200, floor = x => engine.annexMissionV188.places.groundAt(x), stand = (actor, x) => Object.assign(actor, { x: x - actor.w / 2, y: floor(x) - actor.h, vx: 0, vy: 0, grounded: true });
  assert.ok(engine.spawnAnnexEnemyV188({ near: 3000, scripted: true })); const template = engine.enemies.at(-1);
  let serial = 0; const creature = x => stand({ ...template, id: `qa-${++serial}`, name: 'QA', dormant: false, annexGraceV188: 0, rearEntryV130: null, planeV130: 'gameplay', x: 0, y: 0, w: 60, h: 70, alive: true, health: 90, maxHealth: 90, alert: true, revealed: 5, facing: -1, speed: 0, damage: 0 }, x);
  engine.walls = engine.walls.filter(wall => wall.x + wall.w < x0 - 200 || wall.x > x0 + 900 || wall.y >= floor(x0) - 4); engine.covers = []; engine.doors = [];
  const reset = () => { stand(engine.player, x0 - 260); stand(model, x0); engine.player.health = 100; engine.mission.elapsed = 100; model.fireClock = 0; engine.squadLauncherV188.readyAt = 0; engine.squadLauncherV188.own = {}; engine.squadLauncherV188.pending = null; };
  const pack = (d = 400) => { engine.enemies = [creature(x0 + d - 60), creature(x0 + d), creature(x0 + d + 60)]; };
  const combat = seconds => { for (let t = 0; t < seconds; t += 1 / 60) { engine.mission.elapsed += 1 / 60; model.fireClock = 0; engine.updateSquadCombat(model); engine.updateBullets(1 / 60); } };
  return { ...h, member: model, captions, x0, stand, creature, reset, pack, combat, floor };
}
test('arc: the low angle really brings the grenade to the target', () => {
  for (const [dx, dy] of [[300, 0], [520, 40], [-420, -60]]) { const a = launcherArcV188({ x: 0, y: 0 }, { x: dx, y: dy }, 470, 260), t = dx / (a.x * 470); assert.ok(Math.abs(a.y * 470 * t + 130 * t * t - dy) < 1e-6); }
  assert.equal(launcherArcV188({ x: 0, y: 0 }, { x: 5000, y: 0 }, 470, 260), null);
});
test('a mate calls, waits, then fires one grenade at a group; four in all, far apart; the operators’ counter is untouched', async () => {
  const s = await stage(), { engine, member } = s; s.reset(); s.pack(); assert.equal(engine.squadLauncherRoundsV188(member), 4);
  s.combat(.2); assert.equal(s.captions.length, 1); assert.match(s.captions[0], /^.+ : « Grenade ! Encore trois\. »$/); assert.equal(engine.secondaryProjectilesV188.length, 0, 'called, not fired yet');
  const health = engine.enemies.reduce((sum, enemy) => sum + enemy.health, 0); s.combat(.5); assert.equal(engine.secondaryProjectilesV188.length, 1); s.combat(1.6); assert.equal(engine.secondaryProjectilesV188.length, 0);
  assert.ok(engine.enemies.reduce((sum, enemy) => sum + Math.max(0, enemy.health), 0) < health); assert.equal(engine.squadLauncherRoundsV188(member), 3);
  for (let i = 0, last = engine.squadLauncherV188.shots; i < 160 * 4; i++) { s.pack(); s.combat(.25); engine.mission.elapsed += .001; if (engine.squadLauncherV188.shots !== last) { last = engine.squadLauncherV188.shots; assert.ok(engine.mission.elapsed >= 100 + (last - 1) * R.own, 'rare'); } }
  assert.equal(engine.squadLauncherV188.shots, 4); assert.equal(engine.squadLauncherRoundsV188(member), 0); assert.equal(s.captions.length, 4); assert.match(s.captions[3], /Plus une/);
  const saved = JSON.parse(JSON.stringify(engine.captureResumeState())); assert.deepEqual(saved.squadLauncherV188, { schema: 188, spent: { [member.crewId]: 4 } });
});
test('never at close quarters, on a lone small creature, in the discreet doctrine, nor near the operator, a mate, a civilian', async () => {
  const s = await stage(), { engine, member } = s, quiet = label => { s.combat(1.5); assert.equal(engine.squadLauncherV188.shots, 0, label); assert.equal(s.captions.length, 0, label); };
  s.reset(); s.pack(150); quiet('close quarters');
  s.reset(); engine.enemies = [s.creature(s.x0 + 400)]; quiet('one small creature');
  s.reset(); s.pack(); s.stand(engine.player, s.x0 + 300); quiet('operator in the blast');
  s.reset(); s.pack(); engine.annexMissionV188.progress.followers.push({ id: 'qa', step: 'patients', x: s.x0 + 460, row: 0, state: 'follow' }); quiet('civilian in the blast'); engine.annexMissionV188.progress.followers.length = 0;
  s.reset(); s.pack(); const mate = { ...member, crewId: 'qa-mate' }; engine.squadActors.push(mate); s.stand(mate, s.x0 + 330); quiet('mate in the blast'); engine.squadActors.pop();
  if (engine.squadDoctrineV132) { s.reset(); s.pack(); engine.squadDoctrineV132.doctrine = 'discreet'; quiet('discreet'); engine.squadDoctrineV132.doctrine = 'support'; }
  s.reset(); s.pack(); s.combat(.2); assert.equal(s.captions.length, 1); s.stand(engine.player, s.x0 + 360); s.combat(1); assert.equal(engine.squadLauncherV188.shots, 0, 'called, then someone stepped in'); assert.equal(engine.squadLauncherRoundsV188(member), 4, 'round kept');
});
test('someone who runs under a grenade in flight is spared', async () => {
  const s = await stage(), { engine } = s; s.reset(); s.pack(); s.combat(.8); assert.equal(engine.secondaryProjectilesV188.length, 1); s.stand(engine.player, s.x0 + 380); const before = engine.player.health; s.combat(1.5); assert.equal(engine.secondaryProjectilesV188.length, 0); assert.equal(engine.player.health, before);
});
test('a mate without an under-barrel launcher never does it; an older save restores a full tube', async () => {
  const s = await stage(), { engine, member } = s; member.archiveWeaponV188 = 'weapon-003-m4a3-service-pistol'; assert.equal(engine.squadLauncherModeV188(member), null); s.reset(); s.pack(); s.combat(1.5); assert.equal(engine.squadLauncherV188.shots, 0); delete member.archiveWeaponV188;
  engine.squadLauncherV188.spent[member.crewId] = 2; const saved = JSON.parse(JSON.stringify(engine.captureResumeState())); engine.squadLauncherV188.spent = {};
  if (engine.applyResumeState(saved).applied) assert.equal(engine.squadLauncherRoundsV188(member), 2); delete saved.squadLauncherV188; if (engine.applyResumeState(saved).applied) assert.equal(engine.squadLauncherRoundsV188(member), 4);
});

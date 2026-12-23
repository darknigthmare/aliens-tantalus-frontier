// V188 — campaign combat lot C: the added main mission « Le quai nord » (story-quai-nord, bible §5.9-§5.10),
// src/story-quai-nord-v188.js, on the real production engine (engine-host-v188.mjs) and the colony template.
// Fixtures: seed 7, the level built from LEVEL_SEEDS; constructed saves for the lock, the record and the roll call.
// Injections, declared where used: marine positions (`place`), held keys (`engine.keys`), a recent hit
// (`lastHitAt`), the mission clock (`mission.elapsed`, to measure the late cold room), direct kills (`defeatEnemy`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { STORY_QUAI_NORD_CAMPAIGN_V188, STORY_QUAI_NORD_ID_V188, STORY_QUAI_NORD_RULES_V188, storyQuaiNordSurvivorsAtV188, storyQuaiNordLockReasonV188, filterStoryQuaiNordCampaignsV188,
  applyStoryQuaiNordResultV188, storyQuaiNordSurvivorsV188 } from '../src/story-quai-nord-v188.js';
import { normalizeStoryCampaignV188 } from '../src/story-campaign-v188.js';
import { act5RollCallV188 } from '../src/story-act5-v188.js';
import { resolveMissionRegisterV188 } from '../src/mission-register-v188.js';
import { EN_CATALOG_V185, EN_PATTERNS_V185 } from '../src/i18n-en-catalog-v185.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const centre = actor => actor.x + actor.w / 2;
async function quay(extra = {}) {
  const campaign = STORY_QUAI_NORD_CAMPAIGN_V188, world = WORLDS.find(entry => entry.id === campaign.worldId);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, ...extra } });
  const engine = run.engine, places = engine.storyQuaiNordV188?.places;
  const place = x => Object.assign(engine.player, { x: x - engine.player.w / 2, y: places.floorY - engine.player.h, vx: 0, vy: 0, grounded: true, depthZ: 0, facing: 1 });
  const use = () => { const done = engine.interact(engine.player); tick(engine, .7); return done; };
  return { ...run, campaign, places, place, use, progress: () => engine.storyQuaiNordV188.progress };
}

test('north quay: the campaign entry, its register, its lock and its pure rules', () => {
  // Admitted after Fiorina by the reviewed link (owner decision LC-3, 2026-11-28; scripts/audit-campaigns-after-fiorina-v188.mjs):
  // listed in the operations once Act II is done, launched like any campaign, outcome recorded by finalizeOperation.
  assert.deepEqual(CAMPAIGNS.filter(entry => entry.id === STORY_QUAI_NORD_ID_V188), [STORY_QUAI_NORD_CAMPAIGN_V188]);
  assert.match(read('src/app.js'), /filterStoryQuaiNordCampaignsV188\(saveSystem\.data, filterAddedMissionsV188\(saveSystem\.data, list\)\)/);
  const campaign = STORY_QUAI_NORD_CAMPAIGN_V188; assert.equal(campaign.templateId, 'colony-multiroute'); assert.equal(campaign.worldId, 'world-05-lethe');
  assert.equal(campaign.registerV188, 'horror', 'bible §5.9: Horror');
  assert.equal(resolveMissionRegisterV188(campaign), 'horror');
  const save = createDefaultSave();
  assert.equal(storyQuaiNordLockReasonV188(save, STORY_QUAI_NORD_ID_V188), 'act2');
  assert.equal(filterStoryQuaiNordCampaignsV188(save, [campaign]).length, 0);
  save.galaxy.completedCampaignIds.push('special-archive-relay');
  assert.equal(storyQuaiNordLockReasonV188(save, STORY_QUAI_NORD_ID_V188), null, 'opens after Act II');
  assert.deepEqual([0, 300, 389, 390, 480, 660, 2000].map(storyQuaiNordSurvivorsAtV188), [4, 4, 4, 3, 2, 0, 0]);
  assert.equal(STORY_QUAI_NORD_RULES_V188.safeZonePx, 900); assert.equal(STORY_QUAI_NORD_RULES_V188.graceSeconds, 4);
});

test('north quay: chalk names, the noisy power restoration draws drones, the cold room, survivors to the dropship', async () => {
  const run = await quay(), { engine, places, place, use, events } = run, pr = run.progress;
  assert.equal(engine.storyQuaiNordPhaseIdV188(), 'search'); assert.equal(engine.enemies.length, 0); assert.equal(engine.vehicle.active, false);
  assert.equal(engine.missingExtractionRequirement(), 'PERSONNEL NON TROUVÉ');
  place(places.stretcher); assert.equal(engine.getInteractionPrompt(), 'E  EXAMINER LA CIVIÈRE'); use(); assert.equal(pr().stretcher, true);
  place(places.coldroom); assert.equal(engine.getInteractionPrompt(), 'E  LIRE LES NOMS À LA CRAIE'); use();
  assert.equal(engine.storyQuaiNordPhaseIdV188(), 'power'); assert.equal(engine.checkpoint.id, 'story-quai-nord-power');
  assert.equal(engine.getInteractionPrompt(), 'PORTE BLINDÉE · ÉNERGIE DU QUAI COUPÉE');
  // No noise, no drone before the generator turns.
  tick(engine, 10); assert.equal(engine.enemies.length, 0, 'silent quay: nothing is drawn');
  // The held restoration: noise rises, noise events are emitted, a hit pauses it.
  place(places.generator); assert.match(engine.getInteractionPrompt(), /RÉTABLIR L’ÉNERGIE DU QUAI/);
  engine.interact(engine.player); engine.keys.add('KeyE'); tick(engine, 3);
  assert.ok(pr().power > .3 && pr().power < .5); assert.ok(pr().noise > 30);
  assert.ok(events.some(event => event.type === 'enemy-noise-v130' && event.kind === 'generator'), 'the generator makes noise');
  const before = pr().power; engine.storyQuaiNordV188.lastHitAt = engine.mission.elapsed; tick(engine, .3);
  assert.equal(pr().power, before, 'a hit pauses it');
  engine.storyQuaiNordV188.lastHitAt = -Infinity;
  for (let i = 0; i < 80 && pr().power < 1; i++) { engine.player.health = 100; engine.storyQuaiNordV188.lastHitAt = -Infinity; tick(engine, .1); }
  engine.keys.delete('KeyE');
  assert.equal(engine.storyQuaiNordPhaseIdV188(), 'coldroom');
  const spawns = events.filter(event => event.type === 'story-quai-nord-spawn-v188');
  assert.ok(spawns.length >= 1, 'the noise drew drones');
  for (const spawn of spawns) assert.ok(Math.abs(spawn.x - places.generator) >= 900 - 50, `spawn ${spawn.x} beyond the safe zone`);
  const drone = engine.enemies.find(enemy => enemy.storyQuaiNordV188);
  assert.ok(drone.storyQuaiNordGraceV188 <= 4);
  // The cold room: survivors measured from when the power came back (injection: an early run, 4 survivors).
  for (const enemy of engine.enemies) engine.defeatEnemy(enemy, engine.player);
  engine.storyQuaiNordV188.progress.poweredAt = 120;
  place(places.coldroom); assert.equal(engine.getInteractionPrompt(), 'E  OUVRIR LA CHAMBRE FROIDE'); use();
  assert.equal(engine.storyQuaiNordPhaseIdV188(), 'extract'); assert.equal(pr().survivors.length, 4);
  assert.equal(engine.mission.objectives.power, true);
  // Resume at the phase: the survivors come back with it.
  const saved = engine.captureResumeState();
  assert.equal(saved.storyQuaiNordV188.phase, 3); assert.equal(saved.storyQuaiNordV188.progress.survivors.length, 4);
  // Lead them to the dropship; one is taken by a drone on the way (injection: a drone at the last survivor).
  let taken = false;
  for (let x = places.coldroom; x > places.dropship - 60; x -= 25) {
    place(x); engine.player.facing = -1;
    if (!taken && x < places.coldroom - 600) {
      for (const enemy of engine.enemies) engine.defeatEnemy(enemy, engine.player);
      const last = pr().survivors.filter(entry => entry.state === 'follow').at(-1);
      engine.storyQuaiNordV188.runtime.nextSpawnAt = Infinity;
      const source = engine.v52EnemyCatalog.find(entry => entry.biology === 'xenomorph');
      const enemy = engine.createEnemy(source, 9999, last.x, places.floorY, { boss: false, keyCarrier: false });
      Object.assign(enemy, { storyQuaiNordV188: { phase: 'extract' }, speed: 0 }); engine.enemies.push(enemy);
      tick(engine, .1); taken = true; engine.defeatEnemy(enemy, engine.player);
    }
    for (const enemy of engine.enemies) if (enemy.alive && !(enemy.storyQuaiNordGraceV188 > 0)) engine.defeatEnemy(enemy, engine.player);
    engine.player.health = 100; tick(engine, .35);
  }
  tick(engine, 3);
  assert.equal(pr().survivors.filter(entry => entry.state === 'lost').length, 1);
  assert.equal(pr().survivors.filter(entry => entry.state === 'aboard').length, 3);
  assert.equal(engine.missingExtractionRequirement(), '');
  const result = engine.storyQuaiNordResultV188();
  assert.equal(result.survivors, 3); assert.equal(result.replay, false);
  // The record: once, additive, read by the CIN-61 roll call; kept by the story normaliser and the migration.
  const save = createDefaultSave(); save.galaxy.completedCampaignIds.push('special-archive-relay');
  const base = act5RollCallV188(save);
  assert.deepEqual(applyStoryQuaiNordResultV188(save, { success: true, campaignId: STORY_QUAI_NORD_ID_V188, result }), { survivors: 3 });
  assert.equal(applyStoryQuaiNordResultV188(save, { success: true, campaignId: STORY_QUAI_NORD_ID_V188, result }), null, 'once');
  assert.equal(storyQuaiNordSurvivorsV188(save), 3); assert.equal(act5RollCallV188(save), base + 3);
  assert.deepEqual(normalizeStoryCampaignV188(save.storyCampaignV188).quaiNordV188, { survivors: 3 });
  assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(save))).storyCampaignV188.quaiNordV188, { survivors: 3 });
  assert.equal(normalizeStoryCampaignV188(createDefaultSave().storyCampaignV188).quaiNordV188, undefined, 'older saves: no field');
  assert.equal(applyStoryQuaiNordResultV188(createDefaultSave(), { success: true, campaignId: STORY_QUAI_NORD_ID_V188, result: { ...result, replay: true } }), null);
  // The resumed mission lands at the phase checkpoint with its survivors.
  const resumed = await quay({ resumeState: saved });
  assert.equal(resumed.engine.storyQuaiNordPhaseIdV188(), 'extract'); assert.equal(resumed.progress().survivors.length, 4);
  assert.ok(Math.abs(centre(resumed.engine.player) - (places.coldroom - 90)) < 2);
});

test('north quay: a late cold room holds fewer survivors (none past 11 min)', async () => {
  const run = await quay(), { engine, places, place, use } = run, pr = run.progress;
  place(places.coldroom); use();
  engine.storyQuaiNordV188.phase = 2; engine.storyQuaiNordV188.progress.poweredAt = 700; // injection: power restored at 11 min 40 s
  place(places.coldroom); use();
  assert.equal(pr().survivors.length, 0); assert.equal(engine.missingExtractionRequirement(), '');
});

test('north quay: wiring and catalogue', () => {
  const runtime = read('src/game-production-runtime.js'), app = read('src/app.js');
  assert.match(runtime, /withColonySiegeV188\((?:withZeroGravityV188\()?withAnnexMissionsV188\(withStoryQuaiNordV188\(withAddedMissionsV188\(withFieldEquipmentV188\(withMagazineRecoveryWorldV168\(/);
  assert.match(app, /filterUnlockedCampaignsV188\(saveSystem\.data, filterStoryQuaiNordCampaignsV188\(saveSystem\.data, filterAddedMissionsV188\(saveSystem\.data, list\)\)\)/);
  assert.match(app, /applyStoryQuaiNordResultV188\(candidate, \{ success: resolvedSuccess, campaignId: operation\.campaignId, result: engine\.storyQuaiNordResultV188\?\.\(\) \|\| null \}\)/);
  assert.match(read('sw.js'), /'\/src\/story-quai-nord-v188\.js'/); assert.match(read('sw.js'), /'\/src\/story-quai-nord-state-v188\.js'/);
  for (const text of ['QZ-18 · LE QUAI NORD', 'Chercher le personnel du message', 'E  LIRE LES NOMS À LA CRAIE', 'E (MAINTENIR)  RÉTABLIR L’ÉNERGIE DU QUAI · {0} %',
    'Chambre froide ouverte : {0} survivants. Les ramener au dropship.', 'Chambre froide ouverte : 1 survivant. Le ramener au dropship.', 'BRUIT {0} %', 'SURVIVANTS À BORD {0}/{1}'])
    assert.ok(EN_CATALOG_V185[text] || EN_PATTERNS_V185[text], `EN: ${text}`);
});

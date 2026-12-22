// V188 spec 017 — the missions outside the campaigns (bible §22-§26, §39): catalogue, conditions, one reward, return
// line, panel, and every mission played from arrival to extraction in the production engine. Injections declared: the
// ones of annex-play-v188.mjs (positions, contacts removed) and hand-written save states for the conditions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { annexRun, playStep, playMission } from './annex-play-v188.mjs';
import { CAMPAIGNS, WORLDS, ENEMIES, validateContent } from '../src/content.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { ANNEX_SETS_V188 } from '../src/annex-art-v188.js';
import { WORLD_MISSIONS_V188, WORLD_MISSION_CATALOG_V188, worldMissionSpecV188, worldMissionPairsV188 } from '../src/world-missions-v188.js';
import { groundHazardsV188 } from '../src/annex-missions-runtime-v188.js';
import { classifyMissionV188 } from '../src/mission-classes-v188.js';
import { MIRE_PROTOCOLS_V188, mireProtocolV188, chooseMireProtocolV188, mireProtocolDamageV188 } from '../src/mire-protocols-v188.js';
import { WORLD_MISSION_CONDITIONS_V188, WORLD_MISSION_VARIANTS_V188, worldMissionLockV188, filterWorldMissionsV188, worldMissionStartOptionsV188, applyWorldMissionResultV188, worldMissionReturnV188, readWorldMissionReturnV188, worldMissionSnapshotV188 } from '../src/world-missions-state-v188.js';

const [shard, shards] = (process.env.ATF_ANNEX_SHARD || '1/1').split('/').map(Number);
if (shard === 1) {
  test('the catalogue: appended last, bilingual, known worlds, creatures, sets and conditions', () => {
    assert.deepEqual(validateContent().failures, []);
    assert.deepEqual(CAMPAIGNS.slice(-WORLD_MISSION_CATALOG_V188.length), [...WORLD_MISSION_CATALOG_V188]);
    const enemies = new Set(ENEMIES.map(entry => entry.id)), worlds = new Set(WORLDS.map(entry => entry.id)), names = new Set();
    const walk = (value, path) => {
      if (typeof value !== 'object' || !value) return;
      if ('fr' in value && 'en' in value) { assert.equal(Boolean(value.fr), Boolean(value.en), path); assert.ok(!value.fr.includes('|') && !value.en.includes('|'), path); if (value.fr.length > 30) assert.notEqual(value.fr, value.en, path); }
      for (const [key, item] of Object.entries(value)) walk(item, `${path}.${key}`);
    };
    for (const mission of WORLD_MISSIONS_V188) {
      walk(mission, mission.id);
      assert.ok(worlds.has(mission.worldId), mission.id); assert.ok(WORLD_MISSION_CONDITIONS_V188.includes(mission.cond), mission.id);
      assert.ok(!names.has(mission.catalog.name), mission.catalog.name); names.add(mission.catalog.name);
      if (mission.after) assert.ok(worldMissionSpecV188(mission.after), mission.id);
      if (mission.alt) assert.ok(WORLD_MISSION_VARIANTS_V188.includes(mission.alt.when), mission.id);
      for (const spec of [mission, ...(mission.alt ? [worldMissionSpecV188(mission.id, 'alt')] : [])]) {
        assert.ok(ANNEX_SETS_V188[spec.art], `${mission.id}: ${spec.art}`); assert.ok(spec.brief.fr && spec.returned?.fr, mission.id);
        for (const id of [...spec.roster, ...spec.phases.flatMap(phase => phase.steps.map(step => step.enemyId).filter(Boolean))]) assert.ok(enemies.has(id), `${mission.id}: ${id}`);
        const steps = spec.phases.flatMap(phase => phase.steps), keys = steps.map(step => step.key); assert.equal(new Set(keys).size, keys.length, mission.id);
        assert.equal(spec.phases.at(-1).steps.length, 0, `${mission.id}: ends with the way back`);
        for (const [key, values] of Object.entries(spec.fx)) assert.deepEqual(Object.keys(values).sort(), steps.find(step => step.key === key).options.map(option => option.value).sort(), `${mission.id}: ${key}`);
      }
    }
    assert.ok(worldMissionPairsV188().every(([fr, en]) => fr && en));
  });
  test('conditions, orbit, one reward, the return line and the panel', () => {
    const save = createDefaultSave(), id = 'orig-cocyte-1', spec = worldMissionSpecV188(id);
    assert.equal(worldMissionLockV188(save, id).reason, 'condition'); assert.equal(worldMissionLockV188(save, 'station-s1'), null);
    assert.ok(!filterWorldMissionsV188(save, CAMPAIGNS).some(entry => entry.id === id));
    save.galaxy.completedCampaignIds.push('special-archive-relay'); save.galaxy.shipWorldIdV116 = 'world-01-acheron-lv-426';
    assert.equal(worldMissionLockV188(save, id).reason, 'orbit');
    save.galaxy.shipWorldIdV116 = spec.worldId; assert.equal(worldMissionLockV188(save, id), null);
    assert.ok(worldMissionSnapshotV188(save, 'en').here.some(entry => entry.id === id && entry.name === 'The Third Relay'));
    assert.deepEqual(worldMissionStartOptionsV188(save, id), { completed: [], variant: null, filters: false, treatments: 0, pressure: 0 });
    const research = save.galaxy.resources.research;
    assert.equal(applyWorldMissionResultV188(save, { success: false, campaignId: id, first: true }), null);
    assert.equal(applyWorldMissionResultV188(save, { success: true, campaignId: id, first: true }).id, id);
    save.galaxy.completedCampaignIds.push(id);
    assert.equal(save.galaxy.resources.research, research + spec.reward.research);
    assert.equal(applyWorldMissionResultV188(save, { success: true, campaignId: id, first: false }), null, 'a replay pays nothing more');
    assert.equal(worldMissionLockV188(save, id).reason, 'done'); assert.equal(worldMissionLockV188(save, 'orig-cocyte-2'), null, 'a local contract stays open');
    const kept = migrateSave(structuredClone(save)); assert.deepEqual(kept.worldMissionsV188, save.worldMissionsV188);
    assert.equal(worldMissionReturnV188(kept, 'fr').text, spec.returned.fr); assert.equal(readWorldMissionReturnV188(kept), true); assert.equal(worldMissionReturnV188(kept), null);
    assert.deepEqual(migrateSave({ ...structuredClone(save), worldMissionsV188: { records: { nope: { a: 'b' } }, unread: 'nope' } }).worldMissionsV188, { schema: 188, records: {}, unread: null, protocol: null });
  });
  test('what a choice already made closes, and what it changes', () => {
    const save = createDefaultSave(); save.galaxy.shipWorldIdV116 = 'world-05-lethe'; save.galaxy.completedCampaignIds.push('station-s4');
    save.stationV188 = { ...save.stationV188, cassius: 'rewrite' };
    assert.equal(worldMissionLockV188(save, 'orig-asphodele-3'), null); assert.equal(worldMissionLockV188(save, 'orig-asphodele-4'), null);
    applyWorldMissionResultV188(save, { success: true, campaignId: 'orig-asphodele-3', first: true, result: { campaignId: 'orig-asphodele-3', record: { backup: 'keep' } } });
    assert.equal(save.worldMissionsV188.records['orig-asphodele-3'].backup, 'keep');
    save.galaxy.completedCampaignIds.push('station-a-bishop'); assert.equal(worldMissionLockV188(save, 'orig-asphodele-4').reason, 'closed');
    save.stationV188.cassius = 'erase'; assert.equal(worldMissionLockV188(save, 'orig-asphodele-3').reason, 'closed');
  });
}
if (shard === 3) {
  test('MIRE archives: someone of the place, alone and unarmed; the way back needs no orbit; the class is theirs', async () => {
    const save = createDefaultSave(); assert.equal(worldMissionLockV188(save, 'mire-acheron-1').reason, 'condition');
    const archives = WORLD_MISSIONS_V188.filter(entry => entry.group === 'archive'); assert.equal(archives.length, 25);
    for (const entry of archives) { assert.ok(entry.env.persona && entry.env.unarmed && entry.env.model.length, entry.id); assert.equal(entry.reward, null); assert.ok(entry.year === undefined && entry.catalog.year < 2204); assert.equal(classifyMissionV188(entry.catalog, WORLDS).classId, 'annex-archive'); }
    for (const id of ['mire-nostromo-b-4', ...MIRE_PROTOCOLS_V188.map(entry => entry.mission)]) assert.ok(worldMissionSpecV188(id).returned.fr.startsWith('— MODÈLE INTERROMPU · DONNÉES INSUFFISANTES —'), id);
    const run = await annexRun('mire-acheron-1'); run.engine.update(1 / 60);
    assert.equal(run.engine.player.costumeId, 'franchise-nostromo-crew'); assert.equal(run.engine.squadActors.length, 0); assert.equal(run.engine.player.weaponMode, 'unarmed');
    run.place(run.at(.36)); assert.ok(run.engine.annexHudLinesV188().some(line => /MOD[EÈ]L.* 41 %/.test(line))); run.place(run.at(.7)); assert.ok(run.engine.annexHudLinesV188().some(line => / 93 %/.test(line)));
  });
  test('no breach to space on a planet: the seed hazard stays aboard ships and stations', () => {
    const row = [{ kind: 'vacuum' }, { kind: 'fire' }], kinds = (...args) => groundHazardsV188(row, ...args).map(hazard => hazard.kind).join();
    assert.equal(kinds('planet-exterior', ['jungle']), 'fire'); assert.equal(kinds('colony-multiroute', ['ocean']), 'fire');
    assert.equal(kinds('colony-multiroute', ['orbital', 'ruins']), 'vacuum,fire'); assert.equal(kinds('ship-interior-vertical', ['jungle']), 'vacuum,fire'); assert.equal(kinds('planet-exterior', ['jungle'], true), 'vacuum,fire');
  });
  test('MIRE protocols: owned with the archive, one at a time, applied by the engine', async () => {
    const save = createDefaultSave(); assert.equal(chooseMireProtocolV188(save, 'foundry'), false); assert.equal(mireProtocolV188(save), null);
    save.galaxy.completedCampaignIds.push('mire-fiorina-4', 'mire-sevastopol-4'); assert.equal(chooseMireProtocolV188(save, 'foundry'), true);
    assert.equal(mireProtocolV188(migrateSave(structuredClone(save))), 'foundry'); chooseMireProtocolV188(save, 'seegson'); assert.equal(mireProtocolV188(save), 'seegson'); chooseMireProtocolV188(save, ''); assert.equal(mireProtocolV188(save), null);
    assert.equal(mireProtocolDamageV188('foundry', 'fire'), .8); assert.equal(mireProtocolDamageV188('foundry', 'acid'), 1); assert.equal(mireProtocolDamageV188('refinery', 'steam'), .8); assert.equal(mireProtocolDamageV188(null, 'fire'), 1);
    const hit = async mireProtocolV188 => { const { engine } = await annexRun('site-bg386', { mireProtocolV188 }); Object.assign(engine.player, { armor: 0, health: 100, invulnerable: 0, invulnerability: 0 }); engine.damagePlayer(engine.player, 40, { bypassCover: true, source: 'steam' }); return 100 - engine.player.health; };
    const plain = await hit(null), eased = await hit('refinery'); assert.ok(plain > 0); assert.ok(Math.abs(eased - plain * .8) < .6, `${eased} / ${plain}`);
    const wait = async mireProtocolV188 => { const run = await annexRun('builders-l-capture', { mireProtocolV188 }); playStep(run); run.place(run.at(.5)); run.engine.update(1 / 60); return run.m.runtime.defence.remaining; };
    assert.ok(Math.abs(await wait(null) - await wait('cold-chain') - 15) < .2);
  });
}
if (shard === 2) {
  test('unarmed places, a hunter who only watches, and the chase that follows the wrong choice', async () => {
    const hearing = await annexRun('active-gateway-1'), before = hearing.engine.bullets.length; hearing.engine.update(1 / 60);
    assert.equal(hearing.engine.fire(hearing.engine.player), false); assert.equal(hearing.engine.bullets.length, before); assert.equal(hearing.engine.player.weaponMode, 'unarmed');
    const watched = await annexRun('lv742-2'); while (watched.m.phase < 1) playStep(watched);
    const hunter = watched.m.runtime.hunter; assert.equal(hunter.passive && hunter.cloak, true); assert.ok(!watched.engine.enemies.some(enemy => enemy === hunter), 'not a target');
    for (const [option, phase] of [[0, 'back'], [1, 'flee']]) {
      const run = await annexRun('avp-hunt-2'); run.option = option; while (run.m.phase < 2) playStep(run);
      assert.equal(run.m.spec.phases[run.m.phase].id, phase); assert.equal(Boolean(run.m.runtime.hunter), option === 1);
    }
  });
}
const runs = WORLD_MISSIONS_V188.flatMap(entry => [[entry.id, null], ...(entry.alt ? [[entry.id, 'alt']] : [])]);
for (const [index, [id, variant]] of runs.entries()) if (index % shards === shard - 1) test(`${id}${variant ? ' (other ending)' : ''} is playable from arrival to extraction`, async () => {
  const run = await annexRun(id, variant ? { annexCampaignsV188: { variant } } : {}); run.option = variant ? 1 : 0;
  const result = playMission(run); assert.equal(result.finished, true); assert.equal(result.campaignId, id);
});

test('Echo Basin: canyons and caves, thin air down to the lake, not a vacuum', () => {
  for (const id of ['world-27-echo-basin', 'world-59-echo-basin-basin']) {
    const world = WORLDS.find(entry => entry.id === id); assert.equal(world.atmosphere, 'thin'); assert.deepEqual([...world.biomes], ['badlands', 'caverns']);
  }
});

// V188 — « Rampant » (Crawler) as a caste of its own (owner decision LD-1 of 2026-11-29, answer B).
// Fixtures: the production GameEngine in Node (scripts/engine-host-v188.mjs) on the generated V52 templates, with the
// content catalogue; generic missions are the generated `pair-*` campaigns, Act I is `special-narrative-qz17`.
// Declared injections: the insertion grace is ended where a test needs the creatures to move; a horde director state
// is advanced by writing its clock (as verify-combat-squad-v188.mjs); a creature is killed by writing `alive`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CAMPAIGNS, ENEMIES, WORLDS, LEVEL_SEEDS, CONTENT_COUNTS, CONTENT_TARGETS, validateContent } from '../src/content.js';
import { ENEMY_CATALOG_ADDITIONS_V188 } from '../src/content-core-v50.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { selectEnemyEncounterCatalog } from '../src/game-production-base.js';
import { resolveEnemyBehaviorV119 } from '../src/enemy-behavior-registry-v119.js';
import { casteBehaviorIdV188 } from '../src/caste-behaviors-v188.js';
import { CRAWLER_ID_V188, CRAWLER_CASTE_V188, CRAWLER_CATALOG_ENTRY_V188, CRAWLER_ART_SLOT_V188, crawlerCampaignAdmittedV188 } from '../src/crawler-caste-v188.js';
import { CATALOG_RECORDS_V62 } from '../src/catalog-runtime-v62.js';
import { EN_CATALOG_V185 } from '../src/i18n-en-catalog-v185.js';
import { fixture, tick } from './engine-host-v188.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaign = id => CAMPAIGNS.find(entry => entry.id === id);
const GENERIC = CAMPAIGNS.find(entry => entry.id.startsWith('pair-002'));

async function mission(item, templateId, extra = {}) {
  const world = WORLDS.find(entry => entry.id === item.worldId) || WORLDS[0];
  const options = { world, campaign: item, seed: 7, levelSeeds: LEVEL_SEEDS, ...extra };
  options.missionLevel = buildMissionLevelV52({ ...options, templateId, levelSeeds: LEVEL_SEEDS });
  return fixture({ campaign: item, seed: 7, options, keepEnemies: true });
}

test('catalogue: one entry appended after the 571 historical ones; ids, order and the Lurker lines unchanged', () => {
  assert.equal(ENEMIES.length, 572); assert.equal(CONTENT_COUNTS.enemies, CONTENT_TARGETS.enemies); assert.equal(validateContent().ok, true);
  assert.equal(ENEMIES[571].id, CRAWLER_ID_V188); assert.equal(ENEMIES[570].id, 'enemy-571-predalien');
  assert.deepEqual(ENEMY_CATALOG_ADDITIONS_V188.map(entry => entry.id), [CRAWLER_ID_V188]);
  assert.equal(ENEMIES.filter(entry => entry.biologicalBase === 'Crawler').length, 1);
  for (const id of ['enemy-011-lurker', 'enemy-033-arcology-lurker']) assert.equal(ENEMIES.find(entry => entry.id === id).biologicalBase, id === 'enemy-011-lurker' ? 'Lurker' : 'Arcology Lurker');
  const entry = ENEMIES[571];
  assert.equal(entry.biology, 'xenomorph'); assert.equal(entry.caste, 'crawler'); assert.equal(entry.canonExact, false);
  assert.equal(entry.behaviorProfileV119.id, 'ambusher'); assert.equal(entry.behaviorProfileV119.specializedRuntime, null);
  assert.equal(resolveEnemyBehaviorV119(CRAWLER_CATALOG_ENTRY_V188).behaviorStatus, 'adapted');
  assert.equal(casteBehaviorIdV188({ behaviorProfileV119: entry.behaviorProfileV119, profileId: entry.id, id: `${entry.id}:0` }), 'crawler');
  // Every other entry keeps the registry verdict it had (the added identity only names « Crawler »).
  assert.equal(ENEMIES.filter(other => resolveEnemyBehaviorV119(other).biologicalBase === 'Crawler').length, 1);
});

test('scale, art slot and references: half the warrior (59 / 118 px), a named Canvas slot, documented / adapted / to define', () => {
  assert.equal(CRAWLER_CASTE_V188.scale.warriorHeight, 118); assert.equal(CRAWLER_CASTE_V188.scale.height, 59);
  assert.equal(CRAWLER_CASTE_V188.scale.height / CRAWLER_CASTE_V188.scale.warriorHeight, CRAWLER_CASTE_V188.scale.ratioToWarrior);
  assert.equal(CRAWLER_ART_SLOT_V188, 'enemy.crawler.body.v188'); assert.equal(CRAWLER_CASTE_V188.art.status, 'awaiting-final-art');
  const source = read('src/crawler-caste-v188.js');
  for (const word of ['documented:', 'adapted by the project [PROPOSÉ]', 'to define:', 'never a 1:1 claim']) assert.ok(source.includes(word), word);
  assert.deepEqual(CRAWLER_CATALOG_ENTRY_V188.referencesV188.map(entry => entry.work), ['Alien (1979)', 'Aliens (1986)', 'Aliens: Colonial Marines (2013)', 'Aliens: Fireteam Elite (2021)']);
  assert.doesNotMatch(source, /1:1 (fidelity|exact)|canon exact/i);
});

test('bestiary: the dossier shows the mission behaviour in French, with its English translation', () => {
  const record = CATALOG_RECORDS_V62.find(entry => entry.id === CRAWLER_ID_V188);
  assert.ok(record, 'catalogue record'); assert.equal(record.catalog, 'enemies');
  const behavior = record.combatBehaviorV89;
  assert.equal(behavior.id, 'crawler-caste-v188');
  for (const text of [behavior.label, behavior.summary, behavior.adaptationNote, CRAWLER_CATALOG_ENTRY_V188.continuity]) assert.ok(EN_CATALOG_V185[text], `EN: ${text}`);
  assert.equal(CRAWLER_CATALOG_ENTRY_V188.codexV188.en.name, 'Crawler'); assert.equal(CRAWLER_CATALOG_ENTRY_V188.codexV188.fr.name, 'Rampant');
});

test('the weighted encounter selection never picks it: every historical roster is unchanged', () => {
  for (const item of CAMPAIGNS.slice(0, 60)) {
    const world = WORLDS.find(entry => entry.id === item.worldId) || WORLDS[0];
    const context = { world, campaign: item, levelSeed: LEVEL_SEEDS[0] };
    const withCaste = selectEnemyEncounterCatalog(ENEMIES, context, 28).selected.map(entry => entry.id);
    const historical = selectEnemyEncounterCatalog(ENEMIES.slice(0, 571), context, 28).selected.map(entry => entry.id);
    assert.deepEqual(withCaste, historical, item.id);
  }
});

test('admission: one crawler added to the vent, cave and hive spawns of a generic mission, under a real ceiling; saved and resumed', async () => {
  assert.equal(crawlerCampaignAdmittedV188(GENERIC), true);
  for (const [templateId, spawnId] of [['ship-interior-vertical', 'ship-cargo-stalkers'], ['colony-multiroute', 'colony-plaza-wave'], ['planet-exterior', 'planet-cave-pack']]) {
    const { engine } = await mission(GENERIC, templateId);
    const crawlers = engine.enemies.filter(enemy => enemy.crawlerV188);
    assert.equal(crawlers.length, 1, templateId); assert.deepEqual(engine.crawlerAdmissionV188.spawns, [spawnId]);
    const [crawler] = crawlers;
    assert.equal(crawler.id, `${CRAWLER_ID_V188}:960`); assert.equal(crawler.levelSpawnId, spawnId);
    assert.equal(crawler.dormant, true, 'it waits for the event of its spawn'); assert.equal(crawler.casteV188?.mode, 'ceiling', 'under a real platform');
    assert.deepEqual([crawler.w, crawler.h], [60, 59]);
    // The other spawns of the level and the creatures of the selected encounter are those of the historical roster.
    assert.equal(engine.enemies.filter(enemy => enemy.id.startsWith(CRAWLER_ID_V188)).length, 1);
    engine.stop();
  }
  // Resume: a killed crawler stays dead; an older save without it gets the crawler in its fresh state.
  const { engine } = await mission(GENERIC, 'ship-interior-vertical');
  const crawler = engine.enemies.find(enemy => enemy.crawlerV188);
  engine.applyMissionLevelAction('spawn:ship-cargo-stalkers', null); assert.equal(crawler.alive, true);
  crawler.alive = false; crawler.deathClock = 0; // injection: killed
  const resume = engine.captureResumeState(); engine.stop();
  assert.ok(resume.enemies.some(entry => entry.id === crawler.id && entry.alive === false));
  const again = await mission(GENERIC, 'ship-interior-vertical', { resumeState: resume });
  assert.equal(again.engine.lastResumeResult?.applied, true, again.engine.lastResumeResult?.reason);
  assert.equal(again.engine.enemies.find(enemy => enemy.id === crawler.id).alive, false, 'the killed crawler stays dead');
  again.engine.stop();
  const older = structuredClone(resume); older.enemies = older.enemies.filter(entry => entry.id !== crawler.id);
  const legacy = await mission(GENERIC, 'ship-interior-vertical', { resumeState: older });
  assert.equal(legacy.engine.lastResumeResult?.applied, true, 'an older save still resumes');
  assert.ok(legacy.engine.enemies.find(enemy => enemy.id === crawler.id), 'with the crawler in its fresh state');
  legacy.engine.stop();
});

test('admission: never in a story chapter (Act I keeps its written encounters and its Lurkers as ambushers)', async () => {
  const qz17 = campaign('special-narrative-qz17');
  assert.equal(crawlerCampaignAdmittedV188(qz17), false);
  for (const id of ['colony-c1', 'station-s1', 'story-quai-nord', 'act5-port-walls']) if (campaign(id)) assert.equal(crawlerCampaignAdmittedV188(campaign(id)), false, id);
  const { engine } = await mission(qz17, 'ship-interior-vertical');
  assert.equal(engine.enemies.filter(enemy => enemy.crawlerV188).length, 0); assert.equal(engine.crawlerAdmissionV188.reason, 'not-a-generic-mission');
  const lurkers = engine.enemies.filter(enemy => /lurker/.test(enemy.id));
  for (const lurker of lurkers) { assert.equal(casteBehaviorIdV188(lurker), 'ambusher', lurker.id); assert.notEqual(lurker.casteV188?.mode, 'ceiling', lurker.id); }
  engine.stop();
});

test('horde: the crawler is every fifth creature of a wave, in a generic mission and in Act I; its body fits the rear entries', async () => {
  for (const item of [GENERIC, campaign('special-narrative-qz17')]) {
    const { engine, events } = await mission(item, 'ship-interior-vertical', { seed: 9 });
    const state = engine.hordeDirectorV132; assert.ok(state, item.id);
    assert.ok(engine.hordeProfilesV132.has(CRAWLER_ID_V188), `${item.id}: admitted profile`);
    assert.deepEqual(engine.hordeBodiesV132[CRAWLER_ID_V188], { w: 60, h: 59 });
    engine.squadActors = []; engine.player.invulnerable = 1e9; engine.insertionGraceV188 = null;
    Object.assign(engine.player, { x: 2300, y: 504 - engine.player.h, grounded: true }); // injection: on the habitation deck
    for (const enemy of engine.enemies) if (!enemy.hordeV132) { enemy.alive = false; enemy.dormant = true; } // injection
    tick(engine, 150);
    const delivered = events.filter(event => event.type === 'horde-delivery-v132').map(event => engine.enemies.find(enemy => enemy.id === event.enemyId));
    assert.ok(delivered.length >= 5, `${item.id}: a wave was delivered (${delivered.length})`);
    delivered.forEach((actor, index) => assert.equal(actor?.profileId === CRAWLER_ID_V188, (index + 1) % 5 === 0, `${item.id}: creature ${index + 1}`));
    const crawler = delivered[4]; assert.equal(crawler.crawlerV188, true); assert.equal(casteBehaviorIdV188(crawler), 'crawler');
    engine.stop();
  }
});

test('dev range: the « Rampant » is a target of the shooting range', () => {
  // The range module imports browser paths (/src/…): its target list is read as source.
  assert.match(read('devtools/dev-range-v188.js'), /CAMPAIGN_CASTE_TARGETS_V188 = Object\.freeze\(\[[^\]]*'enemy-572-crawler'\]/);
});

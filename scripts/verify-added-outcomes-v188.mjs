// V188 — owner decision MD-1 of 2026-11-29: every recorded outcome of the eleven missions added by bible
// §5.9-§5.10 and of « Le quai nord » has a visible later effect, announced where it applies
// (src/added-mission-outcomes-v188.js and its consumers).
// Fixtures: constructed saves (createDefaultSave, then `storyCampaignV188.addedMissionsV188` and `quaiNordV188`
// written as the debrief would, through applyAddedMissionResultV188 where the rule exists); the Act IV level
// (buildBlackCocoonLevelV121, seed 7) and S4 (buildMissionLevelV52, seed 7) on the production engine
// (engine-host-v188.mjs). Injections, declared where used: marine positions, held E, Black Cocoon flags set to
// reach the « two exits » phase, Vega's loyalty, Act V state written by startAct5CouncilV188/decideAct5V188.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fixture, tick } from './engine-host-v188.mjs';
import { CAMPAIGNS, WORLDS, LEVEL_SEEDS } from '../src/content.js';
import { buildMissionLevelV52 } from '../src/mission-levels-v52.js';
import { buildBlackCocoonLevelV121 } from '../src/black-cocoon-runtime-v121.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { applyAddedMissionResultV188 } from '../src/added-missions-v188.js';
import { ADDED_OUTCOME_VALUES_V188 as V, addedOutcomeLinesV188, addedOutcomePlanNoticeV188, addedDepotExitV188, addedCouncilIntelV188, addedCouncilLinesV188,
  addedGrueStockBonusV188, addedAirlockSecurityV188, addedMarketLeadV188, addedWrenDetailV188, addedIvarssonFrontV188, addedOutcomeRadioV188 } from '../src/added-mission-outcomes-v188.js';
import { echo8LockerNotesV188 } from '../src/hub-echo8-locker-v188.js';
import { asphodeleStationIndicesV188, asphodeleRiskReductionV188 } from '../src/asphodele-missions-v188.js';
import { asphodeleMarketViewV188 } from '../src/asphodele-economy-v188.js';
import { colonyPopulationV188 } from '../src/colony-reconstruction-v188.js';
import { normalizeStoryCampaignV188 } from '../src/story-campaign-v188.js';
import { startAct5CouncilV188, act5CouncilV188, decideAct5V188, applyAct5LaunchAdvantagesV188, act5BridgeSecondsV188 } from '../src/story-act5-v188.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const campaignOf = id => CAMPAIGNS.find(entry => entry.id === id);
const worldOf = campaign => WORLDS.find(world => world.id === campaign.worldId);
/** Records one first success as the debrief does (the result record of the mission's own rule). */
function record(save, campaignId, rec) {
  const applied = applyAddedMissionResultV188(save, { success: true, campaignId, result: { campaignId, record: rec } });
  assert.ok(applied, `${campaignId} recorded`); return applied;
}
const fresh = () => { const save = createDefaultSave(); save.storyCampaignV188 = normalizeStoryCampaignV188(save.storyCampaignV188); return save; };

test('outcomes: an old save has none, and a save with every record lists twelve, FR and EN, in story order', () => {
  const save = fresh();
  assert.deepEqual(addedOutcomeLinesV188(save), []);
  assert.equal(addedOutcomePlanNoticeV188(save, 'special-black-cocoon'), null);
  record(save, 'story-route-depot', { approach: 'drain' }); record(save, 'story-moyeu', { pressurePrimed: true });
  record(save, 'story-recuperation', { intel: ['count', 'gear', 'order'], spotted: false });
  record(save, 'colony-a-ecole', { classroom: true }); record(save, 'colony-a-pluie', { sealed: true }); record(save, 'colony-a-registre', { pageMissing: true });
  record(save, 'colony-a-ferme', { family: 3, seeds: true }); record(save, 'station-a-kessler', { effects: true }); record(save, 'station-a-ivarsson', { read: true });
  record(save, 'station-a-anneau', { stalls: 3 }); record(save, 'station-a-sas', { purged: true });
  save.storyCampaignV188.quaiNordV188 = { survivors: 3 };
  // Additive: the records survive the save migration and the normaliser.
  const migrated = migrateSave(JSON.parse(JSON.stringify(save)));
  for (const language of ['fr', 'en']) {
    const lines = addedOutcomeLinesV188(migrated, language);
    assert.deepEqual(lines.map(line => line.id), ['story-quai-nord', 'colony-a-ecole', 'colony-a-pluie', 'colony-a-registre', 'colony-a-ferme', 'story-route-depot',
      'station-a-sas', 'station-a-kessler', 'station-a-ivarsson', 'station-a-anneau', 'story-moyeu', 'story-recuperation']);
    for (const line of lines) assert.ok(line.text.length > 20 && !/\{\w+\}/.test(line.text), `${language}:${line.id}`);
  }
  assert.match(addedOutcomeLinesV188(migrated, 'fr').find(line => line.id === 'story-quai-nord').text, /3 survivant/);
  assert.match(addedOutcomeLinesV188(migrated, 'en').find(line => line.id === 'story-route-depot').text, /cooling-circuit exit/);
});

test('(a) depot road → Act IV: the scouted exit starts half done, in the live state and in the checkpoint, marked and announced', async () => {
  const campaign = campaignOf('special-black-cocoon'), world = worldOf(campaign);
  const missionLevel = buildBlackCocoonLevelV121({ campaign, world, levelSeeds: LEVEL_SEEDS });
  for (const [approach, key, other, total] of [['drain', 'valveProgress', 'liftProgress', 3], ['fence', 'liftProgress', 'valveProgress', 6]]) {
    const save = fresh(); record(save, 'story-route-depot', { approach });
    const exit = addedDepotExitV188(save);
    assert.equal(exit.progressKey, key); assert.equal(exit.preset, total * V.depotHeadStart);
    const { engine, events } = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: save } });
    const state = engine.blackCocoonV121;
    assert.equal(state[key], total / 2, `${approach}: ${key} half done`); assert.equal(state[other], 0);
    assert.equal(engine.blackCocoonCheckpointV121.specialOperation.blackCocoonV121[key], total / 2, 'the checkpoint keeps it');
    assert.ok(events.some(event => event.type === 'added-outcome-applied-v188' && event.outcome === 'depot-exit' && event.route === exit.route));
    // Injection: the Black Cocoon flags of the « two exits » phase (freed, bag, relay contact), as its own milestones write them.
    Object.assign(state, { freed: true, equipmentRecovered: true, relayContact: true, power: 'generator' }); state.journal.push('freed', 'equipment', 'contact');
    const prop = engine.blackCocoonPropsV121[exit.prop];
    Object.assign(engine.player, { x: prop.x - engine.player.w / 2, y: prop.groundY - engine.player.h, vx: 0, vy: 0, grounded: true });
    engine.enemies = [];
    engine.interact(engine.player); engine.keys.add('KeyE');
    tick(engine, total / 2 + .3); engine.keys.delete('KeyE');
    assert.equal(engine.blackCocoonV121.route, exit.route, `${approach}: the scouted exit opens after half its hold`);
    // A resume keeps the preset: the captured state carries it and validates.
    const resumed = engine.captureResumeState();
    assert.equal(resumed.specialOperation.blackCocoonV121.route, exit.route);
  }
  const plain = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: fresh() } });
  assert.equal(plain.engine.blackCocoonV121.valveProgress, 0); assert.equal(plain.engine.blackCocoonV121.liftProgress, 0);
  const save = fresh(); record(save, 'story-route-depot', { approach: 'fence' });
  assert.match(addedOutcomePlanNoticeV188(save, 'special-black-cocoon'), /échelle industrielle/);
  assert.match(addedOutcomeRadioV188(save, 'special-black-cocoon', 'en'), /^HARLOW/);
});

test('(b) the hub → S4: the junction valve is open from the start, HUD 2 valves left, and the snapshot keeps it', async () => {
  const campaign = campaignOf('station-s4'), world = worldOf(campaign);
  const missionLevel = buildMissionLevelV52({ campaign, world, levelSeeds: LEVEL_SEEDS });
  const save = fresh(); save.stationV188 = { introHeard: true, cassius: 'rewrite', scenesSeen: [] };
  record(save, 'story-moyeu', { pressurePrimed: true });
  const { engine, events } = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: save } });
  const level = engine.stationLevelV188;
  assert.equal(level.progress.valves.junction, 1); assert.equal(level.progress.valves.habitation, 0); assert.equal(level.snapshot.progress.valves.junction, 1);
  assert.ok(events.some(event => event.type === 'added-outcome-applied-v188' && event.outcome === 's4-primed'));
  // Injection: the nest phase is done; the pressure phase then needs the two other valves only.
  engine.enemies = []; const places = level.places;
  Object.assign(engine.player, { x: places.nest.x - engine.player.w / 2, y: places.decks.mid - engine.player.h, vx: 0, vy: 0, grounded: true });
  engine.interact(engine.player); engine.keys.add('KeyE'); tick(engine, 5.3); engine.keys.delete('KeyE');
  assert.equal(engine.stationPhaseIdV188(), 'pressure');
  assert.equal(level.snapshot.progress.valves.junction, 1, 'the pressure checkpoint keeps the primed valve');
  const opened = [];
  for (const valve of places.valves.filter(entry => entry.id !== 'junction')) {
    engine.enemies = []; level.lastHitAt = -Infinity;
    Object.assign(engine.player, { x: valve.x - engine.player.w / 2, y: valve.y - engine.player.h, vx: 0, vy: 0, grounded: true });
    engine.interact(engine.player); engine.keys.add('KeyE'); tick(engine, 3.3); engine.keys.delete('KeyE'); opened.push(valve.id);
  }
  assert.equal(engine.stationPhaseIdV188(), 'hold', 'two valves were enough');
  const plain = fresh(); plain.stationV188 = save.stationV188;
  const run = await fixture({ campaign, seed: 7, options: { world, missionLevel, narrativeArchiveSave: plain } });
  assert.equal(run.engine.stationLevelV188.progress.valves.junction, 0);
  assert.match(addedOutcomePlanNoticeV188(save, 'station-s4', 'en'), /one sector valve in three/);
});

test('(c) the landing → war council: lines, bridge +3 s, armour +20 at the final missions, Vega follows from 50', () => {
  const FOUR = ['special-archive-relay', 'special-apc-convoy', 'special-c12-horde', 'special-black-cocoon'];
  const threshold = intel => {
    const save = fresh(); save.galaxy.completedCampaignIds.push(...FOUR);
    const story = save.storyCampaignV188; story.debriefSeen.push('special-black-cocoon'); story.m577Manifest = { containers: 1, colonists: 4, resolved: true };
    story.interlude = { phase: 'resolved', crisisId: 'crisis-test', outcome: 'captured' };
    save.crew.find(member => member.id === 'crew-01-mara-vega').loyalty = 52; // injection: between the two thresholds
    save.crew.find(member => member.id === 'crew-16-cal-mercer').loyalty = 40; // injection: Cal offers no armour, so the intel is what raises it
    if (intel) record(save, 'story-recuperation', { intel, spotted: false });
    return save;
  };
  const none = threshold(null), all = threshold(['count', 'gear', 'order']);
  assert.deepEqual(addedCouncilIntelV188(none), { intel: [], spotted: false, bridgeSeconds: 0, armour: 0, vegaThreshold: 55 });
  assert.equal(startAct5CouncilV188(none), true); assert.equal(startAct5CouncilV188(all), true);
  const c0 = act5CouncilV188(none), c1 = act5CouncilV188(all, 'fr'), c1en = act5CouncilV188(all, 'en');
  assert.equal(c0.vegaFollows, false); assert.equal(c1.vegaFollows, true);
  assert.deepEqual(c1.extra.slice(-3), addedCouncilLinesV188(all, 'fr')); assert.match(c1en.extra.at(-1), /^THE LANDING · written order/);
  const d0 = decideAct5V188(none, 'cede'), d1 = decideAct5V188(all, 'cede');
  assert.equal(d0.decidedBy, 'vega'); assert.equal(d1.decidedBy, 'echo-9', 'the written order lowers the threshold');
  assert.equal(act5BridgeSecondsV188(all), act5BridgeSecondsV188(none) + 3);
  const before = all.player.armor = 30;
  const applied = applyAct5LaunchAdvantagesV188(all, 'act5-last-run');
  assert.ok(applied.includes('intel-gear')); assert.equal(all.player.armor, before + 20);
  all.player.armor = 95; applyAct5LaunchAdvantagesV188(all, 'act5-last-run'); assert.equal(all.player.armor, 100, 'never above 100');
});

test('(d)-(f) Kessler’s locker, Grue’s stock, station security', () => {
  const save = fresh();
  assert.ok(!echo8LockerNotesV188(save).some(note => note.id === 'kessler-belongings'));
  record(save, 'station-a-kessler', { effects: true });
  const note = echo8LockerNotesV188(save, 'en').find(entry => entry.id === 'kessler-belongings');
  assert.match(note.text, /Tamsin Velez/);
  assert.deepEqual([0, 1, 2, 3].map(stalls => { const s = fresh(); record(s, 'station-a-anneau', { stalls }); return addedGrueStockBonusV188(s); }), [0, 1, 1, 2]);
  record(save, 'station-a-anneau', { stalls: 3 });
  const base = asphodeleMarketViewV188(save, { workforce: 0 }).find(entry => entry.id === 'buy-alloy').stock;
  assert.equal(asphodeleMarketViewV188(save, { workforce: addedGrueStockBonusV188(save) }).find(entry => entry.id === 'buy-alloy').stock, base + 2);
  assert.match(addedMarketLeadV188(save, 'fr'), /3\/3/);
  const app = read('src/app.js');
  assert.match(app, /const workforce = \(\) => asphodeleStationIndicesV188\(saveSystem\.data\)\.workforce \+ addedGrueStockBonusV188\(saveSystem\.data\);/);
  assert.match(app, /hubEngine\.kesslerBelongingsV188 = addedKesslerBelongingsV188\(saveSystem\.data\);/);
  assert.equal(asphodeleStationIndicesV188(save).security, 0);
  record(save, 'station-a-sas', { purged: true });
  assert.equal(addedAirlockSecurityV188(save), 10); assert.equal(asphodeleStationIndicesV188(save).security, 10);
  assert.equal(asphodeleRiskReductionV188(save, 'station-a-hydro'), 1, 'existing rule: −1 risk per 10 security');
});

test('(g)-(l) colony and testimonies: briefings, the QZ17 file, the Asphodèle front, the population', () => {
  const save = fresh();
  const population = colonyPopulationV188(save);
  save.storyCampaignV188.quaiNordV188 = { survivors: 4 };
  assert.equal(colonyPopulationV188(save), population + 4, 'the north-quay survivors settle in Port-Méridien');
  assert.equal(addedOutcomePlanNoticeV188(save, 'colony-a-ferro'), null);
  record(save, 'colony-a-pluie', { sealed: true }); record(save, 'colony-a-registre', { pageMissing: true }); record(save, 'station-a-ivarsson', { read: true });
  assert.match(addedOutcomePlanNoticeV188(save, 'colony-a-ferro'), /piste des hôtes/);
  assert.match(addedOutcomePlanNoticeV188(save, 'colony-a-quai', 'en'), /torn from the shuttle register/);
  assert.equal(addedWrenDetailV188(save, 'fr'), 'une page arrachée au registre');
  assert.match(addedIvarssonFrontV188(save, 'en'), /Ivarsson’s office/);
  const app = read('src/app.js'), html = read('index.html');
  assert.match(html, /<section id="added-outcomes-v188" class="story-dossier-v188 added-outcomes-v188" aria-label="Suites des missions" hidden><\/section>/);
  assert.match(app, /renderAct5PanelV188\(\);\n  renderAddedOutcomesPanelV188\(\);/);
  assert.match(app, /data-added-outcome-v188="\$\{escapeHtml\(campaign\.id\)\}"/);
  assert.match(app, /piece\.id === 'wren-testimony' && piece\.held \? addedWrenDetailV188/);
});

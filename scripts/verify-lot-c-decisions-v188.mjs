// V188 — owner decisions of 2026-11-28 on lot C: LC-1 (no C5 launch bonus), LC-2 (night losses leave
// the roll call and Port-Méridien's population), LC-4 (Interlude hunt welds and routing saved), LC-5
// (catch pole, seismic surveyor, contamination scanner).
// Fixtures: constructed saves (createDefaultSave + startInterludeV188), the real HubGame prototype with the
// hunt layer (as verify-interlude-hunt-v188.mjs), a minimal Base for the field-tool layer and the real
// GameEngine for its composition. Injections, declared where used: marine position, held keys, creature
// positions and statures, a task object as the V124 commit receives it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { startInterludeV188, interludeCrisisDeckBoundV188 } from '../src/story-campaign-v188.js';
import { createHubCrisis } from '../src/world-crisis-core.js';
import { HubGame as HubV51, HUB_DECKS, HUB_WORLD } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { withHubInterludeHuntV188, normalizeInterludeHuntRecordV188 } from '../src/hub-interlude-hunt-v188.js';
import { applyColonyC5LaunchV188, COLONY_C5_LAUNCH_BONUS_RETIRED_V188 } from '../src/colony-missions-v188.js';
import { applyAct5LaunchAdvantagesV188, act5RollCallV188 } from '../src/story-act5-v188.js';
import { colonyNightLossesV188, colonyPopulationV188, colonyActiveLimitV188, colonySnapshotV188, colonyRescuedV188 } from '../src/colony-reconstruction-v188.js';
import { withFieldEquipmentV188, isSmallCreatureV188, isBurrowingV188, hasHeavyStepV188, FIELD_EQUIPMENT_RULES_V188 } from '../src/field-equipment-v188.js';
import { GameEngine } from '../src/game-production-runtime.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const STEP = 1 / 30;

function act5(save, { option = 'hold', advantages = ['turrets'], losses = null } = {}) {
  save.storyCampaignV188 = { ...save.storyCampaignV188, m577Manifest: { containers: 1, colonists: 4, resolved: true },
    act5: { schema: 188, phase: 'final', decision: { option, ending: 'living-without-proof', decidedBy: 'echo-9', dossierCount: 5, recoveryAttempt: false }, advantages, bridge: 'freight',
      ...(losses === null ? {} : { siegeV188: { mission: 'act5-port-walls', losses, breaches: 1, sentriesLost: 0, boarded: 0, recovery: null } }) } };
  return save;
}

test('LC-1: no launch bonus at C5; Sanaa’s +120 stays only outside the two siege missions', () => {
  assert.equal(COLONY_C5_LAUNCH_BONUS_RETIRED_V188, true);
  const save = act5(createDefaultSave());
  save.colonyV188 = { sites: { walls: { invested: 3, validated: 3 } } };
  save.player.ammo = { primary: 100 }; save.player.armor = 0;
  assert.deepEqual({ ...applyColonyC5LaunchV188(save, 'act5-port-walls') }, { level: 3, ammo: 0, armour: 0 });
  assert.deepEqual(applyAct5LaunchAdvantagesV188(save, 'act5-port-walls'), []);
  assert.deepEqual(applyAct5LaunchAdvantagesV188(save, 'act5-evacuation'), []);
  assert.equal(save.player.ammo.primary, 100); assert.equal(save.player.armor, 0);
  assert.deepEqual(applyAct5LaunchAdvantagesV188(save, 'act5-last-run'), ['turrets']);
  assert.equal(save.player.ammo.primary, 220);
});

test('LC-2: the night’s losses leave the roll call and Port-Méridien’s population, never below zero', () => {
  const none = act5(createDefaultSave());
  assert.equal(colonyNightLossesV188(none), 0);
  const base = colonyPopulationV188(none); assert.equal(base, colonyRescuedV188(none) + 0);
  const save = act5(createDefaultSave(), { losses: 2 });
  save.colonyMissionsV188 = { schema: 188, rewarded: [], scenesSeen: [], c4: null, grue: null, contracts: {}, population: 3 };
  assert.equal(colonyNightLossesV188(save), 2);
  assert.equal(colonyPopulationV188(save), colonyRescuedV188(save) + 3 - 2);
  assert.equal(colonyActiveLimitV188(save), 1 + Math.floor((colonyRescuedV188(save) + 1) / 2));
  const intact = act5(createDefaultSave(), { losses: 0 });
  assert.equal(act5RollCallV188(save), act5RollCallV188(intact) - 2, 'the roll call loses them too (unchanged rule)');
  const snapshot = colonySnapshotV188(save, 'fr');
  assert.equal(snapshot.nightLosses, 2); assert.equal(snapshot.population, colonyPopulationV188(save));
  const wiped = act5(createDefaultSave(), { losses: 40 });
  assert.equal(colonyPopulationV188(wiped), 0); assert.equal(colonyActiveLimitV188(wiped), 1);
  // Additive: survives migration, older saves have nothing.
  assert.equal(colonyNightLossesV188(migrateSave(JSON.parse(JSON.stringify(save)))), 2);
  assert.match(read('src/app.js'), /perdus pendant la nuit : \$\{snapshot\.nightLosses\}/);
});

// —— LC-4: the hub harness of verify-interlude-hunt-v188.mjs ——
const Hunt = withHubInterludeHuntV188(HubV51);
function interludeSave() {
  const save = createDefaultSave();
  save.storyCampaignV188 = { ...save.storyCampaignV188, m577Manifest: { containers: 1, colonists: 4, resolved: true } };
  save.galaxy.completedCampaignIds.push('special-apc-convoy', 'special-c12-horde');
  assert.ok(startInterludeV188(save, createHubCrisis));
  return save;
}
function hub(save) {
  const h = Object.create(Hunt.prototype), actions = [], persisted = [];
  Object.assign(h, { running: true, floorY: HUB_WORLD.floorY, enemies: [], projectiles: [], keys: new Set(), npcs: [], v51Doors: [], v51Platforms: [], v51Walls: [], v51Vents: [], v51Ladders: [], v51Terminals: [],
    obstacles: [], camera: { x: 0 }, animationTime: 0, jumpQueued: 0, roomChangePulse: 0, hangarHazardCooldown: 0, coyoteTime: 0, useGlobalFloor: true,
    editorPlaytest: false, reducedMotion: true, spawnPoint: { x: 400, y: HUB_WORLD.floorY - 92 }, state: { deck: 2, activeCrisis: save.hub.activeCrisis, visited: [] },
    player: { x: 400, y: HUB_WORLD.floorY - 92, w: 44, h: 92, vx: 0, vy: 0, grounded: true, facing: 1, alive: true, health: 100, maxHealth: 100, fireClock: 0, invulnerability: 0, shockClock: 0 },
    doorStates: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, 2).map(door => ({ ...door })),
    persist() { persisted.push(JSON.parse(JSON.stringify(this.state.activeCrisis))); }, emitStatus() {}, enterCurrentRoom() {}, applyHangarHazard() {}, updateEditorGameplay() {},
    onAction: action => actions.push(action), audio: null, crisisDeckBoundV188: candidate => interludeCrisisDeckBoundV188(save, candidate) });
  h.configureCrisis(save.hub.activeCrisis); h.updateCombat(STEP);
  const place = x => Object.assign(h.player, { x: x - h.player.w / 2, vx: 0 });
  const run = seconds => { for (let t = 0; t < seconds; t += STEP) h.update(STEP); };
  return { hub: h, actions, persisted, place, run };
}

test('LC-4: routing and welds are written into the saved crisis and found again on resume', () => {
  const save = interludeSave(), { hub: h, persisted, place, run } = hub(save);
  run(.2);
  place(h.interludeHuntPanelXV188()); h.interact(); h.interact(); h.interact(); // cut → lights → cameras → bulkheads
  assert.equal(h.interludeHuntV188.route, 'doors');
  assert.equal(save.hub.activeCrisis.interludeHuntV188.route, 'doors', 'the route is in the saved crisis');
  const door = h.doorStates.find(entry => !entry.lift && entry.fromRoomId === 'quarantine');
  for (const enemy of h.enemies) Object.assign(enemy, { x: HUB_WORLD.width - 80, health: 9999 }); // injection: the creatures are far from the weld
  place(door.x + 40); h.interact(); h.keys.add('KeyE'); run(3.4); h.keys.delete('KeyE');
  assert.equal(save.hub.activeCrisis.interludeHuntV188.welds[door.id].integrity, 100);
  assert.ok(persisted.some(entry => entry.interludeHuntV188?.welds?.[door.id]), 'a save was asked after the weld');
  // Resume: a new hub on the migrated save finds the route and the weld; the power cut is not re-announced.
  const resumed = migrateSave(JSON.parse(JSON.stringify(save)));
  for (const crisis of [resumed.hub.activeCrisis]) assert.ok(normalizeInterludeHuntRecordV188(crisis.interludeHuntV188, crisis.id));
  const again = hub(resumed); again.run(.2);
  assert.equal(again.hub.interludeHuntV188.route, 'doors');
  assert.equal(again.hub.interludeHuntV188.welds[door.id].integrity, 100);
  assert.ok(again.actions.some(action => action.action === 'interlude-hunt:resumed'));
  assert.equal(again.actions.some(action => action.action === 'interlude-hunt:power-cut'), false);
  // Invalid or foreign records are ignored.
  assert.equal(normalizeInterludeHuntRecordV188({ ...save.hub.activeCrisis.interludeHuntV188 }, 'another-crisis'), null);
  assert.equal(Object.keys(normalizeInterludeHuntRecordV188({ schema: 188, crisisId: 'c', route: 'x', welds: { a: { integrity: 50 }, b: { integrity: 60 }, c: { integrity: 70 } } }, 'c').welds).length, 2);
});

// —— LC-5 ——
class Base {
  constructor() { this.events = []; this.enemies = []; this.equipmentActions = new Map(); this.npcs = []; }
  commitFieldActionV124(actor, task) { if (task.kind === 'live-restraint') task.target.restrainedClock = 8; return true; }
  updateEnemy(enemy) { enemy.moved = true; enemy.vx = 3; }
  update() {}
  onEvent(event) { this.events.push(event); }
}
const Field = withFieldEquipmentV188(Base);
const tool = name => ({ id: name, name, action: 'x', remaining: 1, magnitude: 15 });

test('LC-5: catch pole holds a small creature; seismic sensors find burrowers and heavy steps; the scanner marks carriers', () => {
  assert.ok(isSmallCreatureV188({ caste: 'parasite', h: 40 })); assert.equal(isSmallCreatureV188({ caste: 'assault', h: 118 }), false);
  assert.ok(hasHeavyStepV188({ caste: 'siege', h: 120 })); assert.ok(isBurrowingV188({ ventTransit: true }));
  const engine = new Field(), actor = { x: 0, w: 44, alive: true };
  const pole = tool('Catch Pole'); engine.equipmentActions.set(pole.id, pole);
  const hugger = { id: 'hugger', caste: 'parasite', x: 60, w: 30, h: 30, alive: true }, warrior = { id: 'w', caste: 'assault', x: 60, w: 50, h: 118, alive: true };
  assert.equal(engine.commitFieldActionV124(actor, { equipmentId: pole.id, kind: 'live-restraint', target: hugger }), true);
  assert.equal(hugger.catchPoleHeldV188, FIELD_EQUIPMENT_RULES_V188.catchPole.holdSeconds);
  engine.updateEnemy(hugger, .5); assert.equal(hugger.moved, undefined, 'held in place'); assert.equal(hugger.vx, 0);
  engine.commitFieldActionV124(actor, { equipmentId: pole.id, kind: 'live-restraint', target: warrior });
  assert.equal(warrior.catchPoleHeldV188, undefined, 'a warrior keeps the generic restraint'); assert.equal(warrior.restrainedClock, 8);
  const seismic = tool('Seismic Surveyor'); engine.equipmentActions.set(seismic.id, seismic);
  engine.enemies = [{ id: 'vent', x: 1200, w: 40, h: 80, alive: true, ventTransit: true, revealed: 0 }, { id: 'crusher', caste: 'siege', x: -1400, w: 120, h: 130, alive: true, revealed: 0 },
    { id: 'drone', caste: 'stalker', x: 300, w: 40, h: 110, alive: true, revealed: 0 }, { id: 'far', ventTransit: true, x: 4000, w: 40, h: 80, alive: true, revealed: 0 }];
  engine.commitFieldActionV124(actor, { equipmentId: seismic.id, kind: 'deep-scan', target: actor });
  assert.deepEqual(engine.events.find(event => event.type === 'seismic-scan-v188'), { type: 'seismic-scan-v188', burrow: 1, heavy: 1 });
  assert.deepEqual(engine.enemies.map(enemy => enemy.revealed > 0), [true, true, false, false]);
  const scanner = tool('Pathogen Scanner'); engine.equipmentActions.set(scanner.id, scanner);
  engine.colonyLevelV188 = { campaignId: 'colony-c3', places: { floorY: 636 }, progress: { carrier: 1, civilians: [{ x: 200, state: 'wait' }, { x: 420, state: 'wait' }] } };
  engine.enemies.push({ id: 'neo', biology: 'pathogen', x: 500, w: 40, h: 90, alive: true, revealed: 0 });
  engine.commitFieldActionV124(actor, { equipmentId: scanner.id, kind: 'deep-scan', target: actor });
  assert.deepEqual(engine.events.find(event => event.type === 'contamination-scan-v188'), { type: 'contamination-scan-v188', carriers: 1, contaminated: 1 });
  assert.ok(engine.fieldMarkersV188().some(entry => entry.kind === 'carrier' && entry.target.civilianV188 === engine.colonyLevelV188.progress.civilians[1]));
  // Other tools and crew tools keep the V124 path untouched.
  const torch = tool('Cutting Torch'); engine.equipmentActions.set(torch.id, torch);
  const before = engine.events.length; engine.commitFieldActionV124(actor, { equipmentId: torch.id, kind: 'breach', target: {} });
  assert.equal(engine.events.length, before);
  assert.equal(GameEngine.fieldEquipmentV188, true, 'composed in the production engine');
});

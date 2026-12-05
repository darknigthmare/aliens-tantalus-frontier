// V188 — campaign combat lot C: the Interlude hunt aboard (src/hub-interlude-hunt-v188.js): power cut,
// power routing, cameras, bulkhead welding and persistent acid on deck 2 during the Interlude crisis.
// Fixtures: the real HubGame (hub-v51-runtime.js) prototype with the hunt layer, a default save whose
// Interlude has started (startInterludeV188 + createHubCrisis), the deck-2 bulkhead network of
// buildHubDoorNetworkV58. Injections, declared where used: the marine's position, held keys
// (`hub.keys`), creature positions, direct kills (`alive = false`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDefaultSave } from '../src/save.js';
import { startInterludeV188, interludeCrisisDeckBoundV188 } from '../src/story-campaign-v188.js';
import { createHubCrisis } from '../src/world-crisis-core.js';
import { HubGame as HubV51, HUB_DECKS, HUB_WORLD } from '../src/hub-v51-runtime.js';
import { buildHubDoorNetworkV58 } from '../src/topology-coherence-v58.js';
import { withHubInterludeHuntV188, INTERLUDE_HUNT_RULES_V188, INTERLUDE_HUNT_DECK_V188, nextInterludeRouteV188, stepInterludeWeldV188,
  interludeBlockingDoorsV188 } from '../src/hub-interlude-hunt-v188.js';
import { EN_CATALOG_V185, EN_PATTERNS_V185 } from '../src/i18n-en-catalog-v185.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const Hunt = withHubInterludeHuntV188(HubV51);
const STEP = 1 / 30;

function interludeSave() {
  const save = createDefaultSave();
  save.storyCampaignV188 = { ...save.storyCampaignV188, m577Manifest: { containers: 1, colonists: 4, resolved: true } };
  save.galaxy.completedCampaignIds.push('special-apc-convoy', 'special-c12-horde');
  assert.ok(startInterludeV188(save, createHubCrisis));
  return save;
}
/** A real hub on deck `deck` with the Interlude crisis configured (no canvas, no DOM). */
function hub(deck = 2, save = interludeSave()) {
  const h = Object.create(Hunt.prototype), actions = [];
  Object.assign(h, { running: true, floorY: HUB_WORLD.floorY, enemies: [], projectiles: [], keys: new Set(), npcs: [], v51Doors: [], v51Platforms: [], v51Walls: [], v51Vents: [], v51Ladders: [], v51Terminals: [],
    obstacles: [], camera: { x: 0 }, animationTime: 0, jumpQueued: 0, roomChangePulse: 0, hangarHazardCooldown: 0, coyoteTime: 0, useGlobalFloor: true,
    editorPlaytest: false, reducedMotion: true, spawnPoint: { x: 400, y: HUB_WORLD.floorY - 92 }, state: { deck, activeCrisis: save.hub.activeCrisis, visited: [] },
    player: { x: 400, y: HUB_WORLD.floorY - 92, w: 44, h: 92, vx: 0, vy: 0, grounded: true, facing: 1, alive: true, health: 100, maxHealth: 100, fireClock: 0, invulnerability: 0, shockClock: 0 },
    doorStates: buildHubDoorNetworkV58(HUB_DECKS, HUB_WORLD, deck).map(door => ({ ...door })),
    persist() {}, emitStatus() {}, enterCurrentRoom() {}, applyHangarHazard() {}, updateEditorGameplay() {}, onAction: action => actions.push(action), audio: null,
    crisisDeckBoundV188: candidate => interludeCrisisDeckBoundV188(save, candidate) });
  h.configureCrisis(save.hub.activeCrisis); h.updateCombat(STEP);
  const place = x => Object.assign(h.player, { x: x - h.player.w / 2, vx: 0 });
  const run = seconds => { for (let t = 0; t < seconds; t += STEP) h.update(STEP); };
  return { hub: h, actions, place, run, save };
}

test('hunt: pure rules and values', () => {
  assert.equal(INTERLUDE_HUNT_DECK_V188, 2, 'the Interlude crisis stays on deck 2 (owner decision 2026-11-23)');
  assert.deepEqual(['off', 'lights', 'cameras', 'doors'].map(nextInterludeRouteV188), ['lights', 'cameras', 'doors', 'lights']);
  assert.deepEqual(stepInterludeWeldV188(10, { clawing: 1, dt: 1 }), { integrity: 1, broken: false });
  assert.equal(stepInterludeWeldV188(5, { clawing: 1, dt: 1 }).broken, true);
  const doors = [{ id: 'a', progress: 0 }, { id: 'b', progress: 1 }, { id: 'c', progress: 0 }];
  assert.deepEqual(interludeBlockingDoorsV188(doors, { route: 'off', welds: { b: { integrity: 50 } } }).map(door => door.id), ['b']);
  assert.deepEqual(interludeBlockingDoorsV188(doors, { route: 'doors', welds: {} }).map(door => door.id), ['a', 'c'], 'powered bulkheads hold while closed');
  assert.equal(INTERLUDE_HUNT_RULES_V188.acid.seconds, 6); assert.equal(INTERLUDE_HUNT_RULES_V188.acid.damage, 5);
});

test('hunt: inactive outside deck 2 and for ordinary crises; the deck-bound crisis is unchanged', () => {
  const other = hub(0);
  assert.equal(other.hub.interludeHuntActiveV188(), false); assert.equal(other.hub.enemies.length, 0, 'no threat off deck 2');
  const ordinary = hub(2); ordinary.hub.crisisDeckBoundV188 = () => false;
  ordinary.hub.configureCrisis({ id: 'crisis-fire', kind: 'fire', count: 3, deck: 3, roomId: 'reactor', resolved: false });
  assert.equal(ordinary.hub.interludeHuntActiveV188(), false, 'ordinary crises keep their behaviour');
});

test('hunt: power cut, routing at the workshop junction, cameras per room, welded bulkheads hold and give way, acid', () => {
  const { hub: h, actions, place, run } = hub(2);
  assert.equal(h.interludeHuntActiveV188(), true); assert.ok(h.enemies.length >= 1);
  h.update(STEP);
  assert.equal(h.interludeHuntV188.route, 'off'); assert.ok(actions.some(action => action.action === 'interlude-hunt:power-cut'));
  // Routing.
  place(h.interludeHuntPanelXV188()); assert.match(h.statusPrompt(), /ROUTER L’ÉNERGIE · COUPÉ → LUMIÈRES/);
  h.interact(); assert.equal(h.interludeHuntV188.route, 'lights');
  h.interact(); assert.equal(h.interludeHuntV188.route, 'cameras');
  assert.match(h.interludeHuntLinesV188()[1], /^CAMÉRAS · QUARANTAINE \d/);
  h.interact(); assert.equal(h.interludeHuntV188.route, 'doors');
  // Welding the quarantine/armory bulkhead (held E, 3 s).
  const door = h.doorStates.find(entry => !entry.lift && entry.fromRoomId === 'quarantine');
  assert.ok(door, 'the quarantine bulkhead');
  place(door.x + 40); assert.match(h.statusPrompt(), /SOUDER LA CLOISON/);
  h.interact(); h.keys.add('KeyE'); run(1.5); assert.ok(h.interludeHuntV188.holding.progress > .4);
  run(1.7); h.keys.delete('KeyE');
  assert.ok(h.interludeHuntV188.welds[door.id]); assert.ok(actions.some(action => action.action === 'interlude-hunt:welded'));
  // The marine cannot walk through it.
  place(door.x + 120); h.keys.add('KeyA'); run(1.5); h.keys.delete('KeyA');
  assert.ok(h.player.x > door.x - 4, `stopped by the welded bulkhead (${Math.round(h.player.x)} vs ${Math.round(door.x)})`);
  // A creature on the quarantine side is held at the weld and claws it until it gives way.
  const creature = h.enemies.find(enemy => enemy.alive);
  for (const enemy of h.enemies) if (enemy !== creature) enemy.alive = false; // injection: the others are down
  h.interludeHuntV188.acid = [];
  Object.assign(creature, { x: door.x - 160, health: 9999 }); place(door.x + 90); run(2);
  assert.ok(creature.x + creature.w / 2 < door.x, 'held behind the weld');
  assert.ok(h.interludeHuntV188.welds[door.id].integrity < 100, 'the weld is clawed');
  run(12);
  assert.equal(h.interludeHuntV188.welds[door.id], undefined, 'the weld gave way'); assert.ok(actions.some(action => action.action === 'interlude-hunt:weld-broken'));
  // Persistent acid where it dies, burning the marine standing in it.
  Object.assign(creature, { health: 1 }); h.projectiles.push({ x: creature.x + 4, y: creature.y + 20, w: 18, h: 5, vx: 0, damage: 28, life: 1 });
  h.updateCombat(STEP); assert.equal(creature.alive, false);
  assert.equal(h.crisis.resolved, true); assert.equal(h.interludeHuntActiveV188(), false, 'the crisis is resolved with the last creature: the hunt ends');
});

test('hunt: acid pools burn while the hunt runs; unwelding; the cap of two welds', () => {
  const { hub: h, place, run } = hub(2);
  h.update(STEP);
  const [first, second] = h.enemies.filter(enemy => enemy.alive);
  assert.ok(first && !second, 'one creature (owner decision Q-IF-1, 2026-12-05)');
  // Injection: one heavy projectile on the creature; with a way out it takes a tenth (28), one wound: one acid pool.
  h.projectiles.push({ x: first.x + 4, y: first.y + 20, w: 18, h: 5, vx: 0, damage: 280, life: 1 });
  h.updateCombat(STEP); assert.equal(h.interludeHuntV188.acid.length, 1); assert.ok(first.alive);
  const pool = h.interludeHuntV188.acid[0];
  for (const enemy of h.enemies) if (enemy.alive) enemy.x = pool.x + 3000; // injection: the others far away
  place(pool.x); const health = h.player.health; h.player.invulnerability = 0; run(1.2);
  assert.ok(h.player.health < health, 'the acid burns');
  run(6); assert.equal(h.interludeHuntV188.acid.length, 0, 'it dries after 6 s');
  const bulkheads = h.doorStates.filter(entry => !entry.lift);
  for (const door of bulkheads.slice(0, 2)) { place(door.x + 40); h.interact(); h.keys.add('KeyE'); run(3.2); h.keys.delete('KeyE'); }
  assert.equal(Object.keys(h.interludeHuntV188.welds).length, 2);
  place(bulkheads[2].x + 40); assert.doesNotMatch(h.statusPrompt() || '', /SOUDER LA CLOISON/, 'two welds at most');
  place(bulkheads[0].x + 40); assert.match(h.statusPrompt(), /DESSOUDER/); h.interact(); h.keys.add('KeyE'); run(2.2); h.keys.delete('KeyE');
  assert.equal(Object.keys(h.interludeHuntV188.welds).length, 1);
});

test('hunt: wired in the hub chain; catalogue', () => {
  const app = read('src/app.js');
  assert.match(app, /withHubMotionTrackerV160\(withHubInterludeHuntV188\(withForgeDecorationV141\(/);
  assert.match(app, /withForgeShipRuntimeV141\(withHubPrologueRoomsV188\(withHubEcho8LockerV188\(NativeHubGame\)\)\)/);
  assert.match(read('sw.js'), /'\/src\/hub-interlude-hunt-v188\.js'/);
  for (const text of ['E — ROUTER L’ÉNERGIE · {0} → {1}', 'E (MAINTENIR) — SOUDER LA CLOISON', 'ÉNERGIE · {0} · CLOISONS SOUDÉES {1}/{2}', 'Cloison soudée.', 'LUMIÈRES', 'CAMÉRAS'])
    assert.ok(EN_CATALOG_V185[text] || EN_PATTERNS_V185[text], `EN: ${text}`);
});

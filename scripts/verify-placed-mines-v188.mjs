// Spec 014 T409 — placed mines and hand flares on the real engine (forge-native-host-v136.mjs).
// Declared injections: hostiles are put next to the mine by direct assignment (position, biology, health), the level is
// cleared of its other hostiles, the operator is put on the ground by the engine's own physics.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS, ENEMIES } from '../src/content.js';
import { PLACED_MINES_V188, PLACED_MINE_RULES_V188 as R, PLACED_MINE_PAIRS_V188 } from '../src/placed-mines-v188.js';
import { FLARE_RULES_V188 as F, FLARE_ITEM_ID_V188, FLARE_PAIRS_V188 } from '../src/flares-v188.js';
import { buildPlaceableDockModelV86, renderPlaceableDockMarkupV86 } from '../src/placeables-ui-v86.js';
import { createDefaultSave, recordOperationResumeState } from '../src/save.js';
import { missionV136 } from './forge-native-host-v136.mjs';

const STEP = 1 / 60, CLAYMORE = 'weapon-260-m20-claymore-mine', GEM = 'weapon-293-gem-80-mine', EMP = 'weapon-290-sevastopol-emp-mine';
const run = (engine, seconds) => { for (let i = 0; i < Math.round(seconds / STEP); i++) engine.update(STEP); };
function mission(id, extra = {}) {
  const fixture = missionV136({ weapon: WEAPONS.find(weapon => weapon.id === id), enemyCatalog: ENEMIES, ...extra }), { engine } = fixture;
  run(engine, .5);
  const stock = engine.enemies.find(enemy => enemy.alive);
  fixture.prototype = { ...stock }; engine.enemies = [];
  engine.covers = []; engine.player.facing = 1; engine.player.hazardClock = 0; engine.hazards = [];
  assert.equal(engine.player.grounded, true);
  fixture.foe = (x, over = {}) => {
    const p = engine.player, enemy = { ...fixture.prototype, id: `foe-${x}-${engine.enemies.length}`, alive: true, dormant: false, ventTransit: false, w: 44, h: 90, health: 400, maxHealth: 400, armor: 0,
      x, y: p.y + p.h - 90, vx: 0, vy: 0, speed: 0, damage: 0, biology: 'xenomorph', caste: 'drone', isBoss: false, mechanical: false, grounded: true, rearEntryV130: null, ...over };
    engine.enemies.push(enemy); return enemy;
  };
  return fixture;
}
const place = engine => { engine.player.fireClock = engine.player.meleeClock = engine.player.interactionClock = 0; return engine.fire(engine.player); };
const total = actor => actor.ammo + actor.ammoReserve;

test('each of the three mines is put down in front of the boots, spends one device and throws nothing', () => {
  for (const id of Object.keys(PLACED_MINES_V188)) {
    const { engine, messages } = mission(id), p = engine.player, before = total(p);
    assert.equal(before, R.maxCarried);
    assert.equal(place(engine), true, id);
    assert.equal(total(p), before - 1); assert.equal(engine.weaponProjectilesV130.length, 0);
    const [mine] = engine.getPlacedMinesStateV188().mines;
    assert.ok(mine.x > p.x + p.w / 2 && Math.abs(mine.y - (p.y + p.h)) < 2); assert.equal(mine.armed, false);
    assert.ok(messages.some(event => event.type === 'mine-placed-v188' && event.weaponId === id));
    assert.match(engine.weaponActionHudLabelV130(p), new RegExp(`^MINE ${before - 1}$`));
    run(engine, 5); assert.equal(engine.getPlacedMinesStateV188().mines[0].armed, true, 'no hostile: it waits');
    engine.drawWorld(engine.ctx); engine.drawForeground(engine.ctx);
  }
});

test('arming delay: a hostile standing on the mine does not set it off before it is armed', () => {
  const { engine, foe } = mission(CLAYMORE); place(engine);
  const enemy = foe(engine.minesV188[0].x + 30);
  run(engine, R.armSeconds - .2); assert.equal(engine.minesV188.length, 1); assert.equal(enemy.health, 400);
  run(engine, .5); assert.equal(engine.minesV188.length, 0); assert.ok(enemy.health < 400);
});

test('Claymore: the laser reads the front only and the cone spares what stands behind it', () => {
  const { engine, foe, messages } = mission(CLAYMORE), p = engine.player; place(engine);
  p.x -= 500; const mine = engine.minesV188[0]; run(engine, 1.5);
  const behind = foe(mine.x - 90); run(engine, .5);
  assert.equal(engine.minesV188.length, 1, 'behind the mine: no trigger');
  const front = foe(mine.x + 60), far = foe(mine.x + 330); run(engine, .1);
  assert.equal(engine.minesV188.length, 0); assert.ok(front.health < 400 && far.health < 400); assert.equal(behind.health, 400);
  assert.ok(front.health < far.health, 'the blast weakens with distance');
  assert.ok(messages.some(event => event.type === 'grenade-exploded-v130' && event.weaponId === CLAYMORE));
  assert.ok(!messages.some(event => event.type === 'mine-triggered-v188' && event.enemyId === behind.id));
});

test('GEM-80: 2.5 m trip laser, forward half-plane up to 6 m', () => {
  const { engine, foe } = mission(GEM), p = engine.player; place(engine); p.x -= 500;
  const mine = engine.minesV188[0]; run(engine, 1.5);
  foe(mine.x + 180); run(engine, .3); assert.equal(engine.minesV188.length, 1, 'beyond 2.5 m');
  const far = engine.enemies[0], near = foe(mine.x + 100), behind = foe(mine.x - 120), out = foe(mine.x + 320); run(engine, .1);
  assert.equal(engine.minesV188.length, 0); assert.ok(near.health < 400 && far.health < 400);
  assert.equal(behind.health, 400); assert.equal(out.health, 400);
});

test('a wall stops the laser and shields what stands behind it', () => {
  const { engine, foe } = mission(CLAYMORE); place(engine); engine.player.x -= 500;
  const mine = engine.minesV188[0]; engine.walls.push({ id: 'test-wall', x: mine.x + 60, y: mine.y - 200, w: 20, h: 200 });
  const hidden = foe(mine.x + 90); run(engine, 2);
  assert.equal(engine.minesV188.length, 1); assert.ok(engine.minesV188[0].beam < 62); assert.equal(hidden.health, 400);
});

test('the operator who has just placed it is spared, a second operator in the cone is not', () => {
  const { engine, foe } = mission(CLAYMORE, { coop: true }), p = engine.player; engine.coopEnabled = true;
  place(engine); const mine = engine.minesV188[0]; run(engine, R.armSeconds - .1);
  p.x = mine.x + 40; engine.coop.x = mine.x + 90; engine.coop.y = p.y; engine.coop.alive = true; engine.coop.downed = false; engine.coop.invulnerable = 0;
  for (const actor of [p, engine.coop]) { actor.health = 100; actor.armor = 0; actor.invulnerable = 0; actor.damageClock = 0; }
  const hits = []; const damagePlayer = engine.damagePlayer; engine.damagePlayer = function (actor, amount, options) { hits.push(actor); return damagePlayer.call(this, actor, amount, options); };
  foe(mine.x + 20); run(engine, .3);
  assert.equal(engine.minesV188.length, 0); assert.ok(!hits.includes(p)); assert.ok(hits.includes(engine.coop));
});

test('EMP mine: machines are held, humans dazed for less time, creatures untouched', () => {
  const { engine, foe, messages } = mission(EMP), p = engine.player; place(engine); p.x -= 700;
  const mine = engine.minesV188[0]; run(engine, 1.5);
  const synthetic = foe(mine.x + 150, { biology: 'synthetic', caste: 'synthetic', mechanical: true }), human = foe(mine.x - 160, { biology: 'human', caste: 'human' });
  run(engine, .1); assert.equal(engine.minesV188.length, 1);
  const alien = foe(mine.x + 50); run(engine, 1 / 60);
  assert.equal(engine.minesV188.length, 0);
  assert.ok(messages.some(event => event.type === 'mine-pulse-v188' && event.affected === 2));
  assert.equal(alien.empHoldV188 || 0, 0); assert.equal(alien.health, 400);
  assert.ok(synthetic.health < 400 && synthetic.health > 380); assert.equal(human.health, 400);
  synthetic.speed = human.speed = 160; const x = synthetic.x;
  run(engine, 2); assert.equal(synthetic.x, x); assert.ok(human.empHoldV188 > 0);
  run(engine, 1); assert.equal(human.empHoldV188, 0); assert.ok(synthetic.empHoldV188 > 2.5);
  engine.drawWorld(engine.ctx);
});

test('recoverable with E, the same device comes back, armed or not', () => {
  const { engine } = mission(GEM), p = engine.player, before = total(p); place(engine);
  run(engine, 1.6); p.interactionClock = p.fireClock = p.meleeClock = p.actionClock = 0;
  assert.equal(engine.getInteractionPrompt(p), 'E  RÉCUPÉRER LA MINE');
  assert.equal(engine.interact(p), true); assert.equal(total(p), before); assert.equal(engine.minesV188.length, 0);
  run(engine, .6); assert.match(engine.getInteractionPrompt(p), /F {2}POSER LA MINE$/);
});

test('six mines at most, never two on the same spot, none in the air', () => {
  const { engine, messages } = mission(CLAYMORE), p = engine.player; p.ammoReserve = 20;
  engine.walls = []; const floor = engine.platforms.filter(item => Math.abs(item.y - (p.y + p.h)) < 4).sort((a, b) => b.w - a.w)[0];
  p.x = floor.x + 60; assert.equal(place(engine), true); assert.equal(place(engine), false);
  for (let i = 1; i < 6; i++) { p.x += 60; assert.equal(place(engine), true, String(i)); }
  p.x += 60; const left = total(p); assert.equal(place(engine), false); assert.equal(total(p), left); assert.equal(engine.minesV188.length, 6);
  assert.deepEqual(messages.filter(event => event.type === 'locked').map(event => event.requirement), ['UNE MINE EST DÉJÀ POSÉE ICI', 'TROP DE MINES POSÉES']);
  engine.minesV188 = []; p.grounded = false; assert.equal(place(engine), false);
});

test('pause freezes the arming; resume keeps mines, state and flares; a tampered entry is refused', () => {
  const { engine } = mission(CLAYMORE); place(engine); run(engine, .5);
  const age = engine.minesV188[0].age; engine.paused = true; run(engine, 3); assert.equal(engine.minesV188[0].age, age); engine.paused = false;
  engine.player.meleeClock = engine.player.interactionClock = 0; assert.equal(engine.useEquipment(FLARE_ITEM_ID_V188, engine.player), true); run(engine, 1);
  const state = JSON.parse(JSON.stringify(engine.captureResumeState()));
  assert.equal(state.placedMinesV188.mines.length, 1); assert.equal(state.flaresV188.stock.player, F.carried - 1);
  const again = mission(CLAYMORE).engine; assert.equal(again.applyResumeState(state).applied, true);
  assert.equal(again.minesV188.length, 1); assert.equal(again.minesV188[0].owner, again.player); assert.ok(Math.abs(again.minesV188[0].age - engine.minesV188[0].age) < 1e-9);
  assert.equal(again.flaresActiveV188.length, 1); assert.equal(again.flareStockV188.player, F.carried - 1);
  const bad = structuredClone(state); bad.placedMinesV188.mines = [{ ...bad.placedMinesV188.mines[0], weaponId: 'weapon-001-m41a-pulse-rifle' }, { ...bad.placedMinesV188.mines[0], x: -40 }];
  bad.flaresV188.stock.player = 99; again.applyResumeState(bad); assert.equal(again.minesV188.length, 0); assert.equal(again.flareStockV188.player, F.carried);
  delete bad.placedMinesV188; delete bad.flaresV188; assert.equal(again.applyResumeState(bad).applied, true); assert.equal(again.minesV188.length, 0); // older save
});

test('flares: thrown, burn about twenty seconds, feed the scene light, land with a noise and end', () => {
  const { engine } = mission(CLAYMORE), p = engine.player, noises = [], emit = engine.emitEnemyNoiseV130;
  engine.emitEnemyNoiseV130 = function (source, radius, kind) { noises.push([radius, kind]); return emit.call(this, source, radius, kind); };
  assert.equal(engine.useEquipment(FLARE_ITEM_ID_V188, p), true); run(engine, 2);
  const [flare] = engine.getFlaresStateV188().burning; assert.ok(flare.resting && flare.x > p.x + 80, JSON.stringify(flare));
  assert.deepEqual(noises.filter(([, kind]) => kind === 'flare'), [[F.lure, 'flare']]);
  engine.camera.x = Math.max(0, flare.x - 600); engine.camera.y = Math.max(0, flare.y - 400);
  assert.ok(engine.lightSourcesV188().some(light => light.radius === F.radius && light.power > 1));
  run(engine, F.burnSeconds - 2.5); assert.equal(engine.flaresActiveV188.length, 1); run(engine, 1); assert.equal(engine.flaresActiveV188.length, 0);
  assert.equal(engine.lightSourcesV188().some(light => light.radius === F.radius), false);
});

test('flares: last button of the equipment bar in French and English, three per operator, one back per ammunition crate', () => {
  const { engine } = mission(CLAYMORE, { coop: true }), p = engine.player; engine.coopEnabled = true;
  const item = () => buildPlaceableDockModelV86(engine).items.at(-1); assert.equal(item().id, FLARE_ITEM_ID_V188); assert.equal(item().available, 3);
  assert.match(renderPlaceableDockMarkupV86({ ...buildPlaceableDockModelV86(engine), language: 'fr' }), /Fusée éclairante/); assert.match(renderPlaceableDockMarkupV86({ ...buildPlaceableDockModelV86(engine), language: 'en' }), /Hand flare/);
  for (let i = 0; i < 3; i++) { p.meleeClock = 0; assert.equal(engine.useEquipment(FLARE_ITEM_ID_V188, p), true); }
  p.meleeClock = 0; assert.equal(engine.useEquipment(FLARE_ITEM_ID_V188, p), false); assert.equal(item().disabled, true);
  assert.equal(engine.useEquipment(FLARE_ITEM_ID_V188, engine.coop), true); assert.equal(engine.flareStockV188.coop, 2);
  engine.collectSupply(p, { id: 's', type: 'ammo', amount: 10, x: p.x, y: p.y }); assert.equal(engine.flareStockV188.player, 1);
  for (const [fr, en] of [...PLACED_MINE_PAIRS_V188, ...FLARE_PAIRS_V188]) assert.ok(fr && en && fr !== en);
});

test('the mission save keeps mines and flares through the real sanitiser', () => {
  const { engine } = mission(GEM); place(engine); run(engine, .5);
  const save = createDefaultSave(1); save.strategy.currentOperation = { id: 'op', campaignId: 'none', resumeState: null };
  assert.equal(recordOperationResumeState(save, engine.captureResumeState()), true);
  const kept = save.strategy.currentOperation.resumeState; assert.equal(kept.placedMinesV188.mines[0].weaponId, GEM); assert.equal(kept.flaresV188.stock.player, 3);
});

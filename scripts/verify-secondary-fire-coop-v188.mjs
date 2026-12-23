// Spec 014 T409/T404 — secondary fire of the second operator, partial reload and manual pump of the underbarrel launcher,
// M-90 barrel spin and M59/B auto-targeting, on the real engine (forge-native-host-v136.mjs).
// Declared injections: co-op switched on through setCoop, hostiles placed by direct assignment, clocks cleared between presses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS, ENEMIES } from '../src/content.js';
import { missionV136 } from './forge-native-host-v136.mjs';
import { MissionGamepadInputV77 } from '../src/mission-input-v77.js';

const STEP = 1 / 60, M41A = 'weapon-001-m41a-pulse-rifle';
const run = (engine, seconds) => { for (let i = 0; i < Math.round(seconds / STEP); i++) engine.update(STEP); };
function mission(id, coop = false) {
  const fixture = missionV136({ weapon: WEAPONS.find(weapon => weapon.id === id), enemyCatalog: ENEMIES, coop }), { engine } = fixture;
  if (coop) { engine.setCoop(true); Object.assign(engine.coop, { weaponMode: 'rifle', magazineSize: engine.player.magazineSize, ammo: engine.player.ammo, ammoReserve: 60 }); } // as after the rifle pick-up
  run(engine, .4); fixture.model = { ...engine.enemies.find(enemy => enemy.alive) }; engine.enemies = []; engine.hazards = []; engine.covers = [];
  return fixture;
}
const tap = (engine, code, seconds = 1.2) => { engine.keys.add(code); run(engine, .05); engine.keys.delete(code); run(engine, seconds); };

test('second operator: own key, own feed, own counter; the first operator’s tube is untouched', () => {
  const { engine } = mission(M41A, true);
  tap(engine, 'Period');
  const first = engine.getSecondaryFireStateV188(engine.player), second = engine.getSecondaryFireStateV188(engine.coop);
  assert.equal(first.loaded, 4); assert.equal(second.loaded, 3); assert.equal(second.needsPump, false, 'pumped');
  assert.match(second.hud, /^\[\.\] LG 30 MM 3\/4 · PRÊT$/); assert.match(first.hud, /^\[N\] LG 30 MM 4\/4 · PRÊT$/);
  tap(engine, 'KeyN'); assert.equal(engine.getSecondaryFireStateV188(engine.player).loaded, 3); assert.equal(engine.getSecondaryFireStateV188(engine.coop).loaded, 3);
  engine.drawHud(engine.ctx);
  const state = JSON.parse(JSON.stringify(engine.captureResumeState())), again = mission(M41A, true).engine;
  assert.equal(again.applyResumeState(state).applied, true);
  assert.equal(again.getSecondaryFireStateV188(again.coop).loaded, 3); assert.equal(again.getSecondaryFireStateV188(again.player).loaded, 3);
  delete state.coop.secondaryFireV188; again.applyResumeState(state); assert.equal(again.getSecondaryFireStateV188(again.coop).loaded, 4, 'older save: full tube');
  engine.setCoop(false); assert.equal(engine.requestSecondaryFireV188(engine.coop), false);
});

test('second gamepad: the left-stick press holds the second operator’s key', () => {
  const { engine } = mission(M41A, true), input = new MissionGamepadInputV77(engine);
  const pad = (index, pressed = []) => ({ index, id: 'pad' + index, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, b) => ({ pressed: pressed.includes(b), value: pressed.includes(b) ? 1 : 0 })) });
  input.poll([pad(0), pad(1)]); input.poll([pad(0), pad(1)]); input.poll([pad(0), pad(1, [10])]);
  assert.equal(engine.keys.has('Period'), true); assert.equal(engine.keys.has('KeyN'), false);
  input.poll([pad(0), pad(1)]); assert.equal(engine.keys.has('Period'), false);
});

test('partial reload: R with a full rifle magazine tops up the tube, grenade by grenade, and firing interrupts it', () => {
  const { engine } = mission(M41A), p = engine.player;
  tap(engine, 'KeyN'); tap(engine, 'KeyN'); assert.equal(engine.getSecondaryFireStateV188().loaded, 2);
  assert.equal(engine.reload(p), true); assert.equal(p.reloading, false); assert.equal(engine.getSecondaryFireStateV188().reloading, true);
  run(engine, .8); assert.equal(engine.getSecondaryFireStateV188().loaded, 3);
  engine.fire(p); assert.equal(engine.getSecondaryFireStateV188().reloading, false); assert.equal(engine.getSecondaryFireStateV188().loaded, 3);
  run(engine, 1); p.fireClock = 0; assert.ok(p.ammo < p.magazineSize); engine.reload(p); assert.equal(engine.getSecondaryFireStateV188().reloading, false, 'the rifle comes first');
  run(engine, 4); assert.equal(p.ammo, p.magazineSize); assert.equal(engine.reload(p), true); run(engine, 2);
  assert.equal(engine.getSecondaryFireStateV188().loaded, 4); assert.equal(engine.getSecondaryFireStateV188().reserve, 2);
  assert.ok(!engine.reload(p), 'both full');
});

test('manual pump option: the launcher waits for the pump key; the automatic stroke stays the default', () => {
  const { engine } = mission(M41A); engine.pumpInputV188 = { manual: () => true, keyLabel: () => 'B', language: () => 'fr' };
  tap(engine, 'KeyN', 2); assert.equal(engine.getSecondaryFireStateV188().needsPump, true); assert.equal(engine.pumpDueV188(), true);
  assert.equal(engine.requestSecondaryFireV188(), false); engine.drawWorld(engine.ctx);
  assert.equal(engine.requestPumpV188(engine.player), true); run(engine, .1);
  assert.equal(engine.getSecondaryFireStateV188().needsPump, false); assert.equal(engine.pumpDueV188(), false); assert.equal(engine.requestPumpV188(engine.player), false);
  engine.pumpInputV188.manual = () => false; tap(engine, 'KeyN', 1); assert.equal(engine.getSecondaryFireStateV188().needsPump, false);
});

test('M-90: holding the secondary spins the barrels, the first round then leaves without the spin-up', () => {
  for (const spun of [false, true]) {
    const { engine } = mission('weapon-235-m-90-minigun'), p = engine.player, ammo = p.ammo;
    engine.keys.add('ShiftLeft');
    if (spun) { engine.keys.add('KeyN'); run(engine, .3); assert.equal(p.ammo, ammo, 'spinning spends nothing'); assert.match(engine.getSecondaryFireStateV188().hud, /ROTATION · ACTIVE$/); }
    p.fireClock = 0; engine.fire(p); assert.equal(p.ammo, spun ? ammo - 1 : ammo);
    engine.keys.delete('KeyN'); run(engine, 1.3); assert.match(engine.getSecondaryFireStateV188().hud, /PRÊT$/);
  }
});

test('M59/B: one press toggles auto-targeting; it follows a visible hostile near the line of the weapon, never through a wall', () => {
  const { engine, model } = mission('weapon-228-m59-b-smartgun'), p = engine.player; p.facing = 1; engine.walls = [];
  const enemy = { ...model, id: 'high', alive: true, dormant: false, ventTransit: false, rearEntryV130: null, x: p.x + 300, y: p.y - 130, w: 44, h: 90, vx: 0, health: 400, maxHealth: 400 }; engine.enemies = [enemy];
  engine.keys.add('KeyF');
  assert.equal(engine.resolvePlayerCombatAimV83(p).y, 0, 'free fire by default');
  assert.equal(engine.requestSecondaryFireV188(), true); assert.match(engine.getSecondaryFireStateV188().hud, /VISÉE AUTO · ACTIVE$/);
  const aim = engine.resolvePlayerCombatAimV83(p); assert.ok(aim.autoTargetV188 && aim.y < -.2 && aim.x > .8);
  engine.drawWorld(engine.ctx);
  enemy.y = p.y - 600; assert.equal(engine.resolvePlayerCombatAimV83(p).autoTargetV188, undefined, 'outside the cone');
  enemy.y = p.y - 130; engine.walls = [{ id: 'w', x: p.x + 150, y: p.y - 400, w: 20, h: 600 }]; assert.equal(engine.resolvePlayerCombatAimV83(p).autoTargetV188, undefined);
  engine.walls = [];
  const state = JSON.parse(JSON.stringify(engine.captureResumeState())); assert.equal(state.player.secondaryFireV188.auto, true);
  const again = mission('weapon-228-m59-b-smartgun').engine; again.applyResumeState(state); assert.equal(again.getSecondaryFireStateV188().auto, true);
  engine.keys.delete('KeyF'); assert.equal(engine.resolvePlayerCombatAimV83(p).autoTargetV188, undefined, 'idle: the gun is at rest');
  engine.requestSecondaryFireV188(); engine.keys.add('KeyF'); assert.equal(engine.resolvePlayerCombatAimV83(p).autoTargetV188, undefined);
});

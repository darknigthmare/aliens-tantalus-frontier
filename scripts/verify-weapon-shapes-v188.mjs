import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS } from '../src/content.js';
import { WEAPON_SHAPES_LEDGER_V188, WEAPON_SHAPE_BASES_V188, drawWeaponShapeV188, weaponShapeBoundsV188 } from '../src/weapon-shapes-v188.js';
import { drawProvisionalPlaqueV188 } from '../src/weapon-class-art-v188.js';
import { GameEngine } from '../src/game-v51-runtime.js';
import { playerCanonicalNameV188 } from '../src/catalog-ui-v62.js';

const recorder = () => { const calls = []; let depth = 0;
  const target = { calls, get depth() { return depth; }, save() { depth++; }, restore() { depth--; } };
  return new Proxy(target, { get: (o, key) => key in o ? o[key] : (...args) => { calls.push([key, ...args]); }, set: (o, key, value) => { calls.push([key, value]); return true; } }); };
const plain = WEAPONS.filter(weapon => weapon.placeholderCategoryV188);

test('every weapon without a plate has its own shape, and no two weapons share a drawing', () => {
  assert.equal(plain.length, 130);
  const seen = new Map();
  for (const weapon of plain) {
    const ctx = recorder(); assert.equal(drawWeaponShapeV188(ctx, weapon), true, weapon.id); assert.equal(ctx.depth, 0, weapon.id);
    const drawing = JSON.stringify(ctx.calls); assert.equal(seen.get(drawing), undefined, `${weapon.id} repeats ${seen.get(drawing)}`); seen.set(drawing, weapon.id);
    assert.ok(ctx.calls.flat().every(value => typeof value !== 'number' || Number.isFinite(value)), weapon.id);
  }
});
test('the ledger names a basis for each shape and lists no other weapon', () => {
  assert.deepEqual(WEAPON_SHAPES_LEDGER_V188.map(row => row.number), plain.map(weapon => Number(weapon.id.slice(7, 10))).sort((a, b) => a - b));
  for (const row of WEAPON_SHAPES_LEDGER_V188) { assert.ok(WEAPON_SHAPE_BASES_V188[row.basis], row.number); assert.ok(row.note.length > 4, row.number); }
});
test('the plaque frames each weapon inside its border; a weapon with a plate keeps the class path', () => {
  for (const weapon of plain) {
    const [x0, y0, x1, y1] = weaponShapeBoundsV188(weapon), ctx = recorder();
    assert.ok(x1 - x0 > 6 && y1 - y0 > 6, weapon.id);
    assert.equal(drawProvisionalPlaqueV188(ctx, weapon, 640, 320), true);
    const [, tx, ty] = ctx.calls.find(call => call[0] === 'translate'), [, fit] = ctx.calls.find(call => call[0] === 'scale');
    assert.ok(tx + x0 * fit > 12 && tx + x1 * fit < 628 && ty + y0 * fit > 12 && ty + y1 * fit < 308, weapon.id);
    assert.equal(ctx.depth, 0, weapon.id);
  }
  assert.equal(weaponShapeBoundsV188(WEAPONS[0]), null);
});
test('a boss plate stops at most 60 % of a hit; other creatures keep the flat rule', () => {
  const engine = Object.assign(Object.create(GameEngine.prototype), { spawnImpact() {}, defeatEnemy() {}, onEvent() {} });
  const foe = isBoss => ({ alive: true, isBoss, armor: 35, health: 1000, revealed: 0, x: 0, y: 0, w: 10, h: 10 });
  assert.equal(engine.applyEnemyDamage(foe(true), 10), 4);
  assert.equal(engine.applyEnemyDamage(foe(true), 50), 37.75);
  assert.equal(engine.applyEnemyDamage(foe(false), 10), 1);
});
test('the armoury never shows the player a bracketed production note', () => {
  for (const weapon of WEAPONS) assert.doesNotMatch(playerCanonicalNameV188(weapon.canonicalName), /[[\]]/, weapon.id);
  assert.equal(playerCanonicalNameV188('Call’s zip gun [À VÉRIFIER]'), 'Call’s zip gun');
});

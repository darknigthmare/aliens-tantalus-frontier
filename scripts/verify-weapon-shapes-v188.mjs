import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { WEAPONS } from '../src/content.js';
import { WEAPON_SHAPES_LEDGER_V188, WEAPON_SHAPE_BASES_V188, drawWeaponShapeV188, weaponShapeBoundsV188, weaponShapeHoldV188 } from '../src/weapon-shapes-v188.js';
import { heldWeaponShapePlacementV188, heldWeaponShapeImageV188 } from '../src/held-weapon-shapes-v188.js';
import { heldWeaponStandinV188 } from '../src/held-weapon-standins-v188.js';
import { resolveHeldWeaponProfileV125 } from '../src/held-weapon-profiles-v125.js';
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
test('the vehicle dossier keeps illustration status and limits for the developer', async () => {
  const source = await readFile(new URL('../src/catalog-ui-v62.js', import.meta.url), 'utf8');
  assert.match(source, /if \(this\.developerModeV110\) showroom\.append\(label\);/);
  assert.match(source, /if \(this\.developerModeV110 && !model\.canonExact && record\.visual\)/);
});
test('a held shape puts its grip under the hand and its bore on the line of fire, near the size of its relative', () => {
  let held = 0; const off = [];
  for (const weapon of plain) {
    const profile = resolveHeldWeaponProfileV125(heldWeaponStandinV188(weapon)), hold = weaponShapeHoldV188(weapon), place = heldWeaponShapePlacementV188(weapon.id, profile);
    if (hold === null) { assert.equal(place, null, weapon.id); continue; }
    held++; assert.ok([place.x, place.y, place.scale].every(Number.isFinite) && place.scale > 0, weapon.id);
    const [left, , right] = profile.alphaBounds, bounds = weaponShapeBoundsV188(weapon);
    assert.ok((bounds[2] - bounds[0]) * place.scale <= (right - left) * 1.21, weapon.id);
    if (hold === 'device') continue;
    const on = (x, y) => [place.x + (x * Math.cos(place.angle) - y * Math.sin(place.angle)) * place.scale * place.flip, place.y + (x * Math.sin(place.angle) + y * Math.cos(place.angle)) * place.scale];
    const grip = [profile.gripPivot.x * profile.sourceWidth, profile.gripPivot.y * profile.sourceHeight];
    // The plate's grip lies on the drawn grip, between its top and its butt.
    const best = Math.min(...Array.from({ length: 41 }, (_, i) => { const [x, y] = on(hold.grip[0], hold.grip[1] + (hold.grip[2] - hold.grip[1]) * i / 40); return Math.hypot(x - grip[0], y - grip[1]); }));
    assert.ok(best < profile.sourceWidth * .01, `${weapon.id} grip ${best}`);
    const muzzle = on(...hold.muzzle), gap = Math.hypot(muzzle[0] - profile.muzzlePivot.x * profile.sourceWidth, muzzle[1] - profile.muzzlePivot.y * profile.sourceHeight) / (right - left);
    if (gap > .25) off.push(`${weapon.id} ${gap.toFixed(2)}`);
  }
  assert.equal(held, 128); assert.deepEqual(off, []);
  assert.equal(heldWeaponShapeImageV188(plain[0].id, resolveHeldWeaponProfileV125(heldWeaponStandinV188(plain[0])), null), null, 'no canvas: the relative keeps its plate');
});

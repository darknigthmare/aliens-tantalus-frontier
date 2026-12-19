import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { CovenantEngine } = require('../modules/covenant/dlc/covenant/core.js');
const data = require('../modules/covenant/dlc/covenant/content.js');
const { workbook, passages } = require('../docs/development/COVENANT_SURFACE_PASS12_20261213.json');
const closedReturns = new Set(['THRESHOLD-landing-comms', 'THRESHOLD-burning-medlander', 'THRESHOLD-infirmary-lifter']);
const rooms = new Map(data.rooms.map(room => [room.id, room]));

test('CV017 · sheet Seuils matches all 67 native links in both directions', () => {
  const bytes = readFileSync(new URL('../' + workbook.path, import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), workbook.sha256);
  assert.equal(passages.length, 134);
  assert.equal(new Set(passages.map(p => p.id)).size, passages.length);
  assert.equal(new Set(passages.map(p => p.link)).size, 67);
  assert.equal(data.rooms.flatMap(room => room.exits).length, passages.length);
  for (const [index, p] of passages.entries()) {
    const exit = rooms.get(p.from).exits.find(e => 'THRESHOLD-' + e.id === p.id);
    assert.ok(exit, p.id);
    assert.equal(p.excelRow, index + 6);
    assert.equal(exit.closedAfter === p.from, closedReturns.has(p.id), p.id);
    const { type, support, material, contact } = exit.threshold;
    assert.deepEqual([exit.to, type, support, material, exit.x, exit.z],
      [p.to, p.type, p.support, p.material, p.x, p.z], p.id);
    assert.deepEqual(contact, { x: p.x, z: p.z }, p.id);
    assert.ok(passages.some(r => r.link === p.link && r.from === p.to && r.to === p.from), p.id);
  }
});

// Each side is approached independently. Story progression can close a return
// route. Satisfy the declared requirements for this direction only, then use
// actual movement, interaction and serialization without replacing any method.
function prepare(p) {
  const e = new CovenantEngine(data, { difficulty: 'explorer' });
  const exit = rooms.get(p.from).exits.find(x => x.to === p.to);
  const s = e.state;
  if (exit.requiresRoom) s.actions.push(...rooms.get(exit.requiresRoom).actions.filter(a => a.required).map(a => a.id));
  if (exit.requiresAction) s.actions.push(exit.requiresAction);
  if (exit.requiresEnding) s.complete = true;
  if (exit.doorId) {
    const { unlockAction } = e.doorDefs.get(exit.doorId);
    if (unlockAction) s.actions.push(unlockAction);
    Object.assign(s.doors[exit.doorId], { open: true, amount: 1 });
  }
  if (exit.hydraulicGate) {
    for (const r of data.archaeology.rings) s.archaeology.rings[r.id].index = r.target;
    Object.assign(s.archaeology, { activated: true, elapsed: data.archaeology.drainSeconds + data.archaeology.liftSeconds });
  }
  assert.ok(e.enter(p.from, ''), p.id);
  assert.equal(e.exitAvailable(exit), !closedReturns.has(p.id), p.id);
  return e;
}

for (const p of passages) {
  const closed = closedReturns.has(p.id);
  test((closed ? 'CV017 · story lock before and after resume · ' : 'CV017 · interact, arrive and resume · ') + p.id, () => {
    const e = prepare(p);
    const player = e.state.player;
    const sign = p.x < e.room.width / 2 ? 1 : -1;
    Object.assign(player, { x: p.x + sign * 40, z: p.z });
    assert.equal(e.collides(player.x, player.z), false, 'approach');
    const before = player.x;
    // Supplies can be closer than the door at the beginning of the approach.
    for (let i = 0; i < 30 && Math.abs(player.x - p.x) > 3; i++) {
      e.tick(1 / 60, sign > 0 ? { left: true } : { right: true });
    }
    assert.ok(sign * (before - player.x) > 0, 'step toward the threshold');
    assert.equal('THRESHOLD-' + e.nearest()?.id, p.id);
    assert.equal(e.interact(), !closed);
    const arrival = { x: player.x, z: player.z };
    const resumed = new CovenantEngine(data);
    resumed.import(JSON.parse(JSON.stringify(e.export())));
    for (const engine of [e, resumed]) {
      assert.equal(engine.room.id, closed ? p.from : p.to);
      if (closed) {
        assert.equal('THRESHOLD-' + engine.nearest()?.id, p.id);
        assert.equal(engine.exitAvailable(engine.nearest()), false);
        assert.equal(engine.interact(), false);
        assert.equal(engine.room.id, p.from);
      }
      const { x, y, z } = engine.state.player;
      assert.deepEqual({ x, z }, arrival);
      assert.equal(y, 0);
      assert.ok(engine.grounded() && !engine.collides(x, z));
      assert.equal(engine.checkpoint.room, engine.room.id);
    }
  });
}

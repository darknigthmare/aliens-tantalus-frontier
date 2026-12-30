import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_ARENA_V105 as ARENA } from '../src/xeno-trials-geometry-v105.js';
import { XENO_TRIALS_FLYERS_V251 as flyers, validXenoTrialsFlightV251, hasXenoTrialsFlightV251 } from '../src/xeno-trials-flight-v251.js';
import { getXenoTrialsAssistReadinessV232 } from '../src/xeno-trials-assists-v232.js';

const DT = 1 / 120;
function fixture(id, side, reserve = false) {
  const team = reserve ? [{ id: 'warrior' }, { id }] : [{ id }, { id: 'warrior' }];
  const other = [{ id: 'warrior' }, { id: 'runner' }];
  const match = createXenoTrialsMatchV96({ seed: 251, introSeconds: 0, roundSeconds: 180,
    holdRoundTransition: true, exhibitionV232: { mode: 'tag', assists: true, controls: 'local',
      playerTeam: side === 'player' ? team : other, opponentTeam: side === 'opponent' ? team : other } });
  const own = match.tagV232.teams[side], owner = own.members[0], bench = own.members[1];
  // Declared resource fixture only. Altitude, position and attacks stay native.
  owner.superMeterV148 = 100;
  const step = command => stepXenoTrialsMatchV96(match, DT,
    side === 'player' ? command : {}, side === 'opponent' ? command : {});
  return { match, own, owner, bench, step };
}
function complete(f, side) {
  const state = f.match.assistsV232.sides[side];
  for (let tick = 0; tick < 360 && state.deployment; tick++) {
    f.step({});
    for (const actor of [f.owner, f.bench]) if (hasXenoTrialsFlightV251(actor))
      assert.equal(validXenoTrialsFlightV251(actor, ARENA), true, `Complete wings stay contained at tick ${tick}.`);
  }
  assert.equal(state.deployment, null);
  assert.equal(state.stats.accepted, 1);
  assert.equal(state.stats.attacks, 1);
  assert.equal(state.stats.meterSpent, 25);
  assert.equal(state.lastReceipt.reason, 'complete');
  assert.equal(f.owner.superMeterV148, 75);
}

for (const id of flyers) for (const side of ['player', 'opponent']) {
  test(`${id} ${side}: a hovering owner calls the actual ground reserve`, () => {
    const f = fixture(id, side);
    assert.equal(getXenoTrialsAssistReadinessV232(f.match, side).ready, true);
    f.step({ assist: true });
    assert.equal(f.match.assistsV232.sides[side].deployment.memberInstanceId, f.bench.instanceIdV232);
    complete(f, side);
  });
  test(`${id} ${side}: a flying reserve enters, attacks and withdraws with complete wings inside the arena`, () => {
    const f = fixture(id, side, true);
    // Native walking reaches the edge; no boundary or wing pose is injected.
    for (let tick = 0; tick < 240; tick++) f.step(side === 'player' ? { left: true } : { right: true });
    f.step({});
    assert.equal(getXenoTrialsAssistReadinessV232(f.match, side).ready, true);
    f.step({ assist: true });
    const state = f.match.assistsV232.sides[side];
    assert.ok(state.deployment);
    assert.equal(validXenoTrialsFlightV251(f.bench, ARENA), true);
    const origin = state.deployment.origin;
    assert.ok(origin >= ARENA.left && origin <= ARENA.right);
    complete(f, side);
    assert.equal(validXenoTrialsFlightV251(f.bench, ARENA), true, 'The last exit tick remains confined after the reserve is retired.');
  });
}

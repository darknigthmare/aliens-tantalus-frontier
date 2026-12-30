import test from 'node:test';
import assert from 'node:assert/strict';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96 } from '../src/xeno-trials-engine-v96.js';
import { XENO_TRIALS_ARENA_V105 as ARENA, getXenoTrialsBodyBoundsV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsVisualEnvelopeV119 } from '../src/xeno-trials-scale-v110.js';
import { ENEMY_REFERENCE_VARIANTS_V251 as variants } from '../src/enemy-reference-variants-v251.js';
import { XENO_TRIALS_FLYERS_V251 as flyers, getXenoTrialsFlightLimitsV251, validXenoTrialsFlightV251 } from '../src/xeno-trials-flight-v251.js';
import { XENO_TRIALS_STAGE_LINKS_V239 as RULES, getXenoTrialsStageLinksViewV239,
  getXenoTrialsStageLinkSilhouetteV239 } from '../src/xeno-trials-stage-links-v239.js';

const DT = 1 / 120;
test('all 22 reference transit silhouettes use their measured alpha envelope at either facing', () => {
  for (const pose of variants) for (const facing of [-1, 1]) {
    const fighter = { id: `reference-v${pose.sourceSeries}-${pose.basename}`, x: 500,
      y: pose.locomotion === 'flying' ? 44 : 0, facing };
    const expected = getXenoTrialsVisualEnvelopeV119(fighter);
    assert.deepEqual(getXenoTrialsStageLinkSilhouetteV239(fighter), {
      ...expected, width: expected.right - expected.left
    });
  }
});

for (const id of flyers) for (const slot of [0, 1]) {
  test(`${id} slot${slot}: native walking and low hover cross both ways without clamping either body`, () => {
    const match = createXenoTrialsMatchV96({ playerId: slot ? 'runner' : id,
      opponentId: slot ? id : 'runner', seed: 251, stageId: 'containment-deck',
      introSeconds: 0, roundSeconds: 180, holdRoundTransition: true,
      exhibitionV232: { mode: 'duel', controls: 'local', stageLinksV239: true } });
    const flyer = match.fighters[slot], limits = getXenoTrialsFlightLimitsV251(flyer, ARENA);
    const centers = [1325, 1465], portal = RULES.portals['containment-deck'];
    const delta = portal.arrivalX - portal.x;
    assert.ok(centers[slot] >= limits.minimumX && centers[slot] <= limits.maximumX);
    assert.ok(centers[slot] + delta >= limits.minimumX && centers[slot] + delta <= limits.maximumX,
      'Choose a destination that also preserves complete wings after the common translation.');
    const step = (a = {}, b = {}) => stepXenoTrialsMatchV96(match, DT, a, b);
    const advance = ticks => { for (let tick = 0; tick < ticks; tick++) step(); };
    const walk = (index, center) => {
      let budget = 2400;
      while (Math.abs(getXenoTrialsBodyBoundsV105(match.fighters[index]).center - center) > 3) {
        assert.ok(budget-- > 0, 'Native movement reaches the physical bay.');
        const command = getXenoTrialsBodyBoundsV105(match.fighters[index]).center < center ? { right: true } : { left: true };
        step(index ? {} : command, index ? command : {});
      }
      step();
    };
    walk(1, centers[1]); walk(0, centers[0]);
    assert.equal(getXenoTrialsStageLinksViewV239(match).ready, true);
    // Native ascent remains ineligible; a low, stationary descent restores consent.
    for (let tick = 0; tick < 20; tick++) step(slot ? {} : { jump: true }, slot ? { jump: true } : {});
    step();
    assert.equal(getXenoTrialsStageLinksViewV239(match).reason, 'ground');
    step({ interact: true }, { interact: true }); assert.equal(match.stageLinksV239.transit, null);
    let descent = 240;
    while (flyer.y > limits.minimumAltitude) {
      assert.ok(descent-- > 0);
      step(slot ? {} : { guard: true }, slot ? { guard: true } : {});
    }
    step();
    assert.equal(getXenoTrialsStageLinksViewV239(match).ready, true);
    const originalX = match.fighters.map(actor => actor.x), altitude = flyer.y;
    const resources = match.fighters.map(({ hp, stamina, stats }) => JSON.stringify({ hp, stamina, stats }));
    const pass = expected => {
      step({ interact: true }, { interact: true }); assert.ok(match.stageLinksV239.transit);
      for (let tick = 0; tick < RULES.transitTicks; tick++) {
        step(); assert.equal(validXenoTrialsFlightV251(flyer, ARENA), true);
      }
      assert.equal(match.stageLinksV239.currentStageId, expected);
    };
    pass('tantalus-cargo');
    assert.deepEqual(match.fighters.map(actor => actor.x), originalX.map(x => x + delta));
    assert.equal(flyer.y, altitude);
    advance(RULES.cooldownTicks + 1);
    pass('containment-deck');
    assert.deepEqual(match.fighters.map(actor => actor.x), originalX);
    assert.equal(flyer.y, altitude);
    assert.deepEqual(match.fighters.map(({ hp, stamina, stats }) => JSON.stringify({ hp, stamina, stats })), resources);
    assert.equal(match.stageLinksV239.passes, 2);
  });
}

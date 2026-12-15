import test from 'node:test';
import assert from 'node:assert/strict';
import { getXenoTrialsArtV96 } from '../src/xeno-trials-data-v96.js';
import { prepareXenoTrialsMotionV264 as prepare } from '../src/xeno-trials-motion-v264.js';
import { getXenoTrialsStrikeCoverageV264 as coverage, getXenoTrialsStrikeDataV263 as data } from '../src/xeno-trials-strike-v264.js';
import { getXenoTrialsLegacyStrikeV263, getXenoTrialsGroundedPaintedActionsV223 } from '../src/xeno-trials-poses-v209.js';
import { getXenoTrialsPaintedEntriesV264 } from '../src/xeno-trials-painted-atlas-v264.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, XENO_TRIALS_STEP_V96 as STEP } from '../src/xeno-trials-engine-v96.js';
import { getXenoTrialsBodyGapV105 } from '../src/xeno-trials-geometry-v105.js';
import { getXenoTrialsSandboxConfigV208 } from '../src/xeno-trials-practice-v208.js';
import { createXenoTrialsLabPressureV256 as createPressure, XENO_TRIALS_LAB_PRESSURE_V256 as limits } from '../src/xeno-trials-lab-pressure-v256.js';
import { getXenoTrialsLabPressureHudV256 as hud, renderXenoTrialsLabPressureV256 as panel } from '../src/xeno-trials-lab-pressure-ui-v256.js';

function textures(fighter) {
  const art = getXenoTrialsArtV96(fighter.id, fighter.variant), textures = new Map();
  function add(path, naturalWidth, naturalHeight) {
    textures.set(path, { path, naturalWidth, naturalHeight, complete: true });
  }
  const [x, y] = art.sourceRectV209 ?? [0, 0];
  add(art.path, x + art.sourceWidth, y + art.sourceHeight);
  for (const f of getXenoTrialsPaintedEntriesV264(fighter, art)) add(f.path, f.sourceWidth, f.sourceHeight);
  const legacy = getXenoTrialsGroundedPaintedActionsV223(fighter, art);
  for (const kind of fighter.actions) {
    const row = legacy.find(f => f.action === kind);
    for (const f of (getXenoTrialsLegacyStrikeV263(fighter, art, kind) ?? []).filter(Boolean))
      add(f.path, f.textureWidth ?? row?.textureWidth ?? 1774, f.textureHeight ?? row?.textureHeight ?? 887);
  }
  return textures;
}

function canvas() {
  const calls = [], roots = [];
  let depth = 0;
  return { canvas: { width: 720, height: 312 }, calls, roots,
    save() { depth++; }, restore() { assert.ok(depth > 0); depth--; },
    clearRect() { assert.equal(depth, 0); }, fillRect() {},
    scale(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    translate(x, y) { if (depth === 1) roots.push([x,y]); },
    drawImage(image, ...args) {
      assert.equal(args.length, 8);
      assert.ok(args.every(Number.isFinite));
      assert.ok(args[0] + args[2] <= image.naturalWidth && args[1] + args[3] <= image.naturalHeight);
      calls.push(image.path);
    }
  };
}

for (const facing of [-1, 1]) test('inspect all 812 moves on one shared floor, facing ' + facing, () => {
  let checked = 0, painted = 0;
  for (const row of coverage()) {
    const fighter = Object.freeze({ id: row.id, variant: row.variant, facing, hp: 0, y: 40, stun: 3 });
    const images = textures(row);
    for (const { kind, times, cost } of data(row.id)) {
      const ctx = canvas();
      const key = row.id + ' ' + kind;
      const clip = prepare(fighter, kind, images);
      assert.equal(clip.illustrated, row.actions.includes(kind), key);
      assert.deepEqual(clip.times, times, key);
      assert.equal(clip.cost, cost);
      assert.equal(clip.duration, times.reduce((a, b) => a + b));
      const [startup, active] = times;
      for (const ms of [-1, clip.duration, NaN, Infinity]) assert.equal(clip.draw(ctx, ms), null);
      assert.equal(ctx.calls.length, 0);
      for (const [i, ms] of [0, startup - 1, startup, startup + active - 1, startup + active, clip.duration - 1].entries()) {
        const index = Math.floor(i / 2);
        assert.equal(clip.phaseAt(ms), index, key);
        const draw = clip.draw(ctx, ms);
        if (clip.illustrated) {
          const pose = draw.poseV240 ?? draw.poseV209;
          assert.equal(pose.phase, ['windup', 'contact', 'recovery'][index], key);
          assert.equal(ctx.calls[i], pose.path);
        } else assert.equal(draw.reference, true, key);
      }
      assert.equal(ctx.calls.length, 6);
      assert.equal(ctx.roots.length, 6);
      for (const point of ctx.roots) assert.deepEqual(point, ctx.roots[0]);
      checked++;
      if (clip.illustrated) painted++;
    }
  }
  assert.equal(checked, 812);
  assert.equal(painted, 320);
});

test('a missing phase cannot be advertised as a full illustrated motion', () => {
  const row = coverage().find(f => f.id === 'import-joe-battle');
  const images = textures(row);
  const ctx = canvas();
  const pose = prepare(row, 'light', images).draw(ctx, 0).poseV240;
  const image = images.get(pose.path);
  image.complete = false;
  const fallback = prepare(row, 'light', images);
  assert.equal(fallback.illustrated, false);
  assert.equal(fallback.draw(ctx, 0).reference, true);
  images.clear();
  assert.equal(prepare(row, 'light', images).draw(ctx, 0), null);
  assert.equal(prepare(row, 'super', images), null);
  assert.equal(prepare({ ...row, variant: 'foreign' }, 'light', images), null);
  assert.equal(prepare(null, 'light', images), null);
});

function attempt(mode, delay, follow = {}, beforeResponse) {
  const config = getXenoTrialsSandboxConfigV208({
    playerId: 'warrior', opponentId: 'warrior', behavior: 'idle', roundSeconds: 120, readySupers: true
  });
  const match = createXenoTrialsMatchV96({ ...config, introSeconds: 0 });
  const [player, dummy] = match.fighters;
  const pressure = createPressure(match), launched = [];
  assert.ok(pressure.configure(mode, delay));
  let opened = false;
  for (let i = 0; i < 600; i++) {
    let input = player.attack ? {} : follow;
    if (!opened) {
      opened = getXenoTrialsBodyGapV105(player, dummy) <= 4;
      input = opened ? { light: true } : { right: true };
    }
    const serial = match.serial;
    const counter = pressure.beforeStep();
    if (Object.keys(counter).length) beforeResponse?.(dummy);
    stepXenoTrialsMatchV96(match, STEP, input, counter);
    pressure.afterStep();
    for (const event of match.events) if (event.id > serial && event.type === 'attack' && event.side === 'opponent')
      launched.push(event.kind);
    const state = pressure.view();
    if (!state.history.length) continue;
    const row = state.history[0];
    assert.equal(row.mode, mode);
    assert.equal(row.delayTicks, delay);
    assert.deepEqual(launched, row.responseTick ? [mode] : []);
    if (row.responseTick) assert.equal(row.responseTick - row.openingTick, delay);
    assert.equal(state.rewardEligible, false);
    return row;
  }
  assert.fail('No verdict for ' + mode);
}

test('the three new counter options use real inputs, not an extra damage event', () => {
  assert.equal(attempt('heavy', 0).contactDamage, 28);
  assert.equal(attempt('heavy', 12, { guard: true }).outcome, 'counter-block');
  assert.equal(attempt('heavy', 12, { light: true }).outcome, 'interrupted');
  assert.equal(attempt('low', 12, { guard: true }).outcome, 'counter-hit');
  assert.equal(attempt('low', 12, { guard: true, crouch: true }).outcome, 'counter-block');
  assert.equal(attempt('anti-air', 0).outcome, 'whiff');
  assert.equal(attempt('anti-air', 12, { jump: true }).contactDamage, 23);
  assert.equal(attempt('heavy', 36, { light: true }).outcome, 'delayed');
  assert.equal(attempt('heavy', 0, {}, dummy => { dummy.stamina = 0; }).outcome, 'unavailable');
});

test('the lab identifies the chosen reply and never calls an attack a raised guard', () => {
  for (const lang of ['fr','en']) for (const mode of ['light','heavy','low','anti-air']) {
    assert.ok(limits.modes.includes(mode));
    assert.ok(panel(lang).includes('option value="' + mode + '"'));
    const view = hud({ enabled: true, mode, delayTicks: 6, history: [],
      current: { mode, hits: 1, damage: 14, responseTick: 11 } }, lang);
    assert.equal(view.cue, lang === 'en' ? 'Countering' : 'Riposte en cours');
  }
});

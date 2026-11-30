// Secondary motion of the modular marine (V188): numeric invariants.
// Fixture (declared): a synthetic operator driven through a scripted timeline with the game's own
// velocity integrator (integratePlayerVelocityV124) and a plain ballistic jump; every pose comes from the
// real resolvers (V125 body, V129 locomotion, V188 motion, V125 arms, held-weapon pose). No browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WEAPONS } from '../src/content-core-v50.js';
import { PLAYER_BODY_RIG_ASSETS_V125, resolvePlayerBodyRigV125, resolvePlayerArmPoseV125 } from '../src/player-body-rig-v125.js';
import { PLAYER_MODULAR_RIG_ASSETS_V126, drawPlayerModularRigV126, createPlayerNeutralPoseV126 } from '../src/player-modular-rig-v126.js';
import { normalizePlayerAppearanceV126 } from '../src/player-appearance-v126.js';
import { PLAYER_TRANSIT_RIG_ASSETS_V128 } from '../src/player-transit-rig-v128.js';
import { advancePlayerLocomotionStateV129, resolvePlayerLocomotionRigV129 } from '../src/player-locomotion-rig-v129.js';
import { getHeldWeaponPoseV125 } from '../src/held-weapon-renderer-v125.js';
import { resolveHeldWeaponProfileV125 } from '../src/held-weapon-profiles-v125.js';
import { integratePlayerVelocityV124 } from '../src/player-control-v124.js';
import { PLAYER_ARM_FLEXION_LIMITS_V160 } from '../src/player-arm-constraints-v160.js';
import { PLAYER_MOTION_V188, advancePlayerMotionStateV188, playerFootRollV188, rollPlayerFootV188,
  presentPlayerMotionBodyV188, playerMotionVisualV188 } from '../src/player-motion-v188.js';

const assets = [...PLAYER_BODY_RIG_ASSETS_V125, ...PLAYER_MODULAR_RIG_ASSETS_V126, ...PLAYER_TRANSIT_RIG_ASSETS_V128];
const images = new Map(assets.map(asset => [asset.imageKey, { complete: true, naturalWidth: asset.sourceWidth, naturalHeight: asset.sourceHeight }]));
const styles = [normalizePlayerAppearanceV126(), normalizePlayerAppearanceV126({ schema: 126,
  slots: { helmet: 'helmet-patrol-v126', mask: 'mask-rebreather-v126', torso: 'torso-utility-v126',
    arms: 'arms-utility-v126', legs: 'legs-utility-v126', back: 'back-radio-v126' } })];
const FLOOR = 292, DT = 1 / 60;
const portable = WEAPONS.filter(item => resolveHeldWeaponProfileV125(item)?.portable);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** steps: [seconds, { move: -1|0|1, speed, crouch, jump }] */
function simulate(steps, { fps = 60, surface = 'mission', motion = true, reducedMotion = false, facing = 1 } = {}) {
  const dt = 1 / fps, frames = [];
  let actor = { x: 100, y: FLOOR - 92, w: 42, h: 92, alive: true, grounded: true, facing, vx: 0, vy: 0,
    costumeId: 'costume-001', weaponRigMotionV125: { distance: 0, shotAt: -Infinity } };
  let loco = advancePlayerLocomotionStateV129(null, actor, 0, { surface });
  let state = motion ? advancePlayerMotionStateV188(null, actor, 0, { reducedMotion }) : null;
  let time = 0, n = 0;
  for (const [seconds, input] of steps) {
    const count = Math.round(seconds * fps);
    for (let i = 0; i < count; i++) {
      n += 1; time = n * dt;
      const target = (input.move || 0) * (input.speed ?? 245) * (input.crouch ? .43 : 1);
      const step = integratePlayerVelocityV124(actor.vx, target, 16, dt);
      let { y, vy, grounded } = actor;
      if (input.jump && grounded && i === 0) { vy = -520; grounded = false; }
      if (!grounded) { vy += 1500 * dt; y += vy * dt; if (y >= FLOOR - 92) { y = FLOOR - 92; grounded = true; } }
      const landedVy = grounded && !actor.grounded ? vy : null;
      if (grounded) vy = 0;
      actor = { ...actor, x: actor.x + step.distance, vx: Math.abs(step.velocity) < 1e-4 && !target ? 0 : step.velocity, y, vy: landedVy ?? vy, grounded,
        crouching: Boolean(input.crouch) && grounded, facing: input.move ? Math.sign(input.move) : actor.facing,
        weaponRigMotionV125: { distance: actor.weaponRigMotionV125.distance + (grounded ? Math.abs(step.distance) : 0), shotAt: -Infinity } };
      if (landedVy != null) actor = { ...actor, vy: 0, landedVyForTest: landedVy };
      loco = advancePlayerLocomotionStateV129(loco, actor, time, { surface });
      // The observation sees the real impact speed on the contact step, as the engine's actor does before its reset.
      if (motion) state = advancePlayerMotionStateV188(state, actor, time, { reducedMotion, locomotionState: loco });
      const base = resolvePlayerBodyRigV125({ actor, images, surface, timeSeconds: time });
      const rig = resolvePlayerLocomotionRigV129({ actor, bodyRig: base, images, appearance: styles[0], locomotionState: loco, motionState: state });
      frames.push({ time, actor, loco, state, base, rig });
    }
  }
  return frames;
}
const TIMELINE = [[.3, {}], [.9, { move: 1 }], [.5, {}], [.8, { move: 1 }], [.7, { move: -1 }], [.4, {}],
  [.5, { move: 1, speed: 110 }], [.4, { crouch: true }], [.5, { crouch: true, move: 1 }], [.4, {}],
  [.6, { move: 1, jump: true }], [.6, { move: 1 }], [.5, {}]];

test('without an observed state, and under reduced motion, the V129 body is drawn unchanged', () => {
  assert.equal(advancePlayerMotionStateV188(null, { x: 1, y: 2, facing: 1 }, 1, { reducedMotion: true }), null);
  const legacy = simulate(TIMELINE, { motion: false }), reduced = simulate(TIMELINE, { reducedMotion: true });
  for (let n = 0; n < legacy.length; n++) {
    assert.equal(reduced[n].state, null);
    assert.equal(JSON.stringify(reduced[n].rig), JSON.stringify(legacy[n].rig));
    assert.equal(legacy[n].rig.bodyRig.motionV188, undefined);
    assert.equal(presentPlayerMotionBodyV188(legacy[n].rig.bodyRig), legacy[n].rig.bodyRig);
  }
});

test('the weapon frame is untouched: matrix, shoulders, weight transfer, grip and muzzle of every portable weapon', () => {
  const legacy = simulate(TIMELINE, { motion: false }), moved = simulate(TIMELINE);
  let poses = 0;
  for (let n = 0; n < legacy.length; n++) {
    const a = legacy[n].rig.bodyRig, b = moved[n].rig.bodyRig;
    for (const key of ['matrix', 'shoulders', 'sprite', 'neutralGrip', 'pivot', 'weightTransferV160', 'pouch', 'torsoAxisV160'])
      assert.equal(JSON.stringify(b[key]), JSON.stringify(a[key]), `${key} at frame ${n}`);
    assert.equal(b.frame, a.frame); assert.equal(b.atlas, a.atlas);
    if (n % 7) continue;
    for (const descriptor of portable) for (const aim of [{ x: 1, y: 0 }, { x: 1, y: -.6 }, { x: 1, y: .5 }]) {
      const options = { actor: moved[n].actor, descriptor, aim: { x: aim.x * moved[n].actor.facing, y: aim.y }, timeSeconds: moved[n].time };
      const before = getHeldWeaponPoseV125({ ...options, bodyRig: a }), after = getHeldWeaponPoseV125({ ...options, bodyRig: b });
      assert.equal(JSON.stringify(after?.muzzle), JSON.stringify(before?.muzzle));
      assert.equal(JSON.stringify(after?.grip), JSON.stringify(before?.grip));
      assert.equal(JSON.stringify(after?.matrix), JSON.stringify(before?.matrix));
      if (before) poses++;
    }
  }
  assert.ok(poses > 200, `${poses} weapon poses compared`);
});

test('planted contacts do not slide at any speed and no boot goes through the deck', () => {
  const report = {};
  for (const speed of [60, 110, 180, 245, 300, 370]) for (const move of [1, -1]) for (const surface of ['mission', 'hub']) {
    const frames = simulate([[.2, {}], [2.2, { move, speed }]], { surface });
    let slide = 0, pivot = 0, planted = 0;
    for (let n = 45; n < frames.length; n++) {
      const now = frames[n].rig, old = frames[n - 1].rig;
      for (const side of ['near', 'far']) {
        const leg = now.legs[side], contact = now.contacts.feet[side], prior = old.contacts.feet[side];
        assert.ok(leg.heel.y <= FLOOR + 1e-6 && leg.toe.y <= FLOOR + 1e-6 && leg.sole.y <= FLOOR + 1e-6, `boot above the deck at ${speed}`);
        assert.equal(leg.reachClamped, false);
        if (!contact.planted || !prior.planted) continue;
        planted++;
        slide = Math.max(slide, distance(contact.point, prior.point));
        // The drawn boot turns about a fixed toe or heel while it stays planted.
        if (contact.pivotV188 && contact.pivotV188 === prior.pivotV188) pivot = Math.max(pivot,
          distance(leg[contact.pivotV188], old.legs[side][contact.pivotV188]));
      }
    }
    assert.ok(planted > 20, `planted samples at ${speed}`);
    assert.ok(slide < .01, `contact slide ${slide} at ${speed} px/s`);
    assert.ok(pivot < .01, `pivot slide ${pivot} at ${speed} px/s`);
    report[`${surface}:${move * speed}`] = { slide, pivot };
  }
  assert.ok(Object.keys(report).length === 24);
});

test('joint angles stay inside the declared human envelope', () => {
  const frames = simulate(TIMELINE);
  let maxKnee = 0, maxRoll = 0, minRoll = 0, maxPitch = 0;
  const R = PLAYER_MOTION_V188.footRoll;
  for (const { rig, actor } of frames) {
    const f = actor.facing;
    for (const side of ['near', 'far']) {
      const leg = rig.legs[side];
      const thigh = { x: leg.knee.x - leg.hip.x, y: leg.knee.y - leg.hip.y }, shin = { x: leg.ankle.x - leg.knee.x, y: leg.ankle.y - leg.knee.y };
      const flexion = Math.acos(Math.max(-1, Math.min(1, (thigh.x * shin.x + thigh.y * shin.y) / (Math.hypot(thigh.x, thigh.y) * Math.hypot(shin.x, shin.y))))) * 180 / Math.PI;
      maxKnee = Math.max(maxKnee, flexion);
      // The knee folds backwards only: the shin never rotates ahead of the thigh.
      assert.ok((thigh.x * shin.y - thigh.y * shin.x) * f >= -1e-6, 'knee direction');
      const roll = rig.contacts.feet[side]?.rollV188 || 0; maxRoll = Math.max(maxRoll, roll); minRoll = Math.min(minRoll, roll);
      // Boot length is rigid: rolling never stretches it.
      assert.ok(Math.abs(distance(leg.heel, leg.toe) - 33 * rig.bodyRig.scale) < 1e-6);
    }
    const drawn = presentPlayerMotionBodyV188(rig.bodyRig);
    if (drawn.presentedV188) maxPitch = Math.max(maxPitch, Math.abs(drawn.presentedV188.pitch));
  }
  assert.ok(maxKnee <= 150, `knee flexion ${maxKnee}`);
  assert.ok(maxRoll <= R.toeOffRun + 1e-9 && maxRoll > .2, `plantarflexion ${maxRoll}`);
  assert.ok(minRoll >= -R.heelStrikeWalk - 1e-9 && minRoll < -.05, `dorsiflexion ${minRoll}`);
  assert.ok(maxPitch <= PLAYER_MOTION_V188.pitch.maximum + 1e-9 && maxPitch > .02, `spine pitch ${maxPitch}`);
});

test('both hands stay on their unchanged weapon targets while the drawn shoulders move', () => {
  const frames = simulate(TIMELINE);
  let compared = 0, moved = 0, worst = 0, reduced = 0;
  for (let n = 0; n < frames.length; n += 3) {
    const { rig, actor, time } = frames[n];
    for (const descriptor of portable) for (const y of [-.7, 0, .6]) {
      const pose = getHeldWeaponPoseV125({ actor, descriptor, aim: { x: actor.facing, y }, bodyRig: rig.bodyRig, timeSeconds: time });
      if (!pose) continue;
      const base = resolvePlayerArmPoseV125(rig.bodyRig, pose);
      const drawn = presentPlayerMotionBodyV188(rig.bodyRig, { pose, armed: true });
      const arms = resolvePlayerArmPoseV125(drawn, pose);
      if (!base || base.near.reachClamped || base.far.reachClamped) { assert.equal(drawn, rig.bodyRig); continue; }
      compared++;
      for (const side of ['near', 'far']) {
        assert.equal(arms[side].reachClamped, false);
        worst = Math.max(worst, distance(arms[side].hand, arms[side].target));
        // A free off hand (pistols) hangs from its shoulder; every held contact is a fixed point.
        if (side === 'near' || pose.support || pose.serviceHand) worst = Math.max(worst, distance(arms[side].target, base[side].target));
        assert.ok(arms[side].flexionDegrees >= PLAYER_ARM_FLEXION_LIMITS_V160.minFlexionDegrees - 1e-6
          && arms[side].flexionDegrees <= PLAYER_ARM_FLEXION_LIMITS_V160.maxFlexionDegrees + 1e-6);
        assert.ok(Math.abs(distance(arms[side].shoulder, arms[side].elbow) - rig.bodyRig.armLengths[side].upper) < 1e-6);
      }
      if (drawn.presentedV188) { moved++; if (drawn.presentedV188.weight < 1) reduced++; }
    }
  }
  assert.ok(compared > 1000 && moved > 500, `${compared} compared, ${moved} moved, ${reduced} reduced`);
  assert.ok(worst < 1e-4, `hand to weapon error ${worst}`);
});

test('transitions are continuous: bounded per-frame change of every added channel', () => {
  const frames = simulate(TIMELINE);
  let pitchRate = 0, rollRate = 0, packRate = 0, breathRate = 0, offsetRate = 0, turns = 0;
  for (let n = 1; n < frames.length; n++) {
    const now = frames[n], old = frames[n - 1];
    pitchRate = Math.max(pitchRate, Math.abs(now.state.pitch - old.state.pitch));
    packRate = Math.max(packRate, Math.abs(now.state.pack - old.state.pack));
    const a = presentPlayerMotionBodyV188(now.rig.bodyRig), b = presentPlayerMotionBodyV188(old.rig.bodyRig);
    if (a.presentedV188 && b.presentedV188) {
      breathRate = Math.max(breathRate, Math.abs(a.presentedV188.breath - b.presentedV188.breath));
      if (now.actor.facing === old.actor.facing && now.base.frame === old.base.frame && now.base.atlas === old.base.atlas)
        offsetRate = Math.max(offsetRate, distance(a.presentedV188.shoulderOffset, b.presentedV188.shoulderOffset));
    }
    if (now.actor.facing !== old.actor.facing) {
      turns++;
      // The profile turn narrows the drawn shoulder line instead of mirroring it at full width.
      const width = body => Math.abs(body.shoulders.near.x - body.shoulders.far.x);
      assert.ok(width(a) < width(now.rig.bodyRig) * .75, 'turn starts narrowed');
      const later = frames[Math.min(frames.length - 1, n + 12)];
      if (later.actor.facing === now.actor.facing && later.base.frame === now.base.frame)
        assert.ok(width(presentPlayerMotionBodyV188(later.rig.bodyRig)) > width(a), 'turn widens again');
    }
    // Every transition included: stops, reversals, crouching, take-off and landing. A turn swaps the depth labels.
    const swapped = now.actor.facing !== old.actor.facing;
    for (const side of ['near', 'far']) rollRate = Math.max(rollRate,
      Math.abs(now.state.roll[side] - old.state.roll[swapped ? side === 'near' ? 'far' : 'near' : side]));
  }
  assert.ok(turns >= 2);
  assert.ok(pitchRate < .03, `spine ${pitchRate} rad/frame`);
  assert.ok(packRate < .035, `pack ${packRate} rad/frame`);
  assert.ok(breathRate < .003, `breath ${breathRate}/frame`);
  assert.ok(offsetRate < 1.2, `drawn shoulder offset ${offsetRate} px/frame`);
  assert.ok(rollRate <= PLAYER_MOTION_V188.footRoll.maximumRate / 60 + 1e-9, `ankle ${rollRate} rad/frame`);
});

test('left and right sides are half a cycle apart, and empty hands oppose the legs', () => {
  const frames = simulate([[.2, {}], [3, { move: 1 }]]).slice(60);
  const peaks = { near: [], far: [] };
  for (let n = 1; n < frames.length - 1; n++) for (const side of ['near', 'far']) {
    const value = k => frames[k].rig.contacts.feet[side].rollV188 || 0;
    if (value(n) > .3 && value(n) >= value(n - 1) && value(n) > value(n + 1)) peaks[side].push(frames[n].loco.cycles);
  }
  assert.ok(peaks.near.length >= 2 && peaks.far.length >= 2, JSON.stringify(peaks));
  const period = peaks.near[1] - peaks.near[0];
  assert.ok(Math.abs(period - 1) < .05, `one toe-off per cycle (${period})`);
  const offset = ((peaks.far[0] - peaks.near[0]) % 1 + 1) % 1;
  assert.ok(Math.abs(offset - .5) < .06, `bilateral offset ${offset}`);
  let opposed = 0, counted = 0, reach = 0;
  for (const { rig } of frames) {
    const drawn = presentPlayerMotionBodyV188(rig.bodyRig), hands = createPlayerNeutralPoseV126(drawn);
    const legs = rig.legs.near.ankle.x - rig.legs.far.ankle.x;
    const nearHand = hands.grip.x - drawn.shoulders.near.x - 8 * drawn.scale, farHand = hands.support.x - drawn.shoulders.far.x + 8 * drawn.scale;
    assert.ok(Math.abs(nearHand + farHand) < 1e-9, 'hands in antiphase');
    reach = Math.max(reach, Math.abs(nearHand));
    if (Math.abs(legs) > 6) { counted++; if (Math.sign(nearHand) === -Math.sign(legs)) opposed++; }
    const arms = resolvePlayerArmPoseV125(drawn, hands);
    assert.ok(!arms.near.reachClamped && !arms.far.reachClamped);
  }
  assert.equal(opposed, counted);
  assert.ok(reach > 4 && reach < 9, `empty hand travel ${reach} px`);
});

test('deterministic, pure and stable across frame rates; resets on teleports, scene changes and transit', () => {
  const first = simulate(TIMELINE), second = simulate(TIMELINE);
  assert.equal(JSON.stringify(first.map(frame => [frame.state, frame.rig.bodyRig.motionV188, frame.rig.legs])),
    JSON.stringify(second.map(frame => [frame.state, frame.rig.bodyRig.motionV188, frame.rig.legs])));
  const last = first.at(-1);
  assert.equal(advancePlayerMotionStateV188(last.state, last.actor, last.time), last.state, 'same clock, same state');
  assert.ok(Object.isFrozen(last.state) && Object.isFrozen(last.rig.bodyRig.motionV188));
  const slow = simulate([[.3, {}], [1, { move: 1 }]], { fps: 30 }).at(-1), fast = simulate([[.3, {}], [1, { move: 1 }]], { fps: 120 }).at(-1);
  assert.ok(Math.abs(slow.state.pitch - fast.state.pitch) < .01 && Math.abs(slow.state.exertion - fast.state.exertion) < .01);
  const moving = first.find(frame => Math.abs(frame.state.pitch) > .03);
  assert.equal(advancePlayerMotionStateV188(moving.state, { ...moving.actor, x: moving.actor.x + 400 }, moving.time + DT).reseeded, true);
  assert.equal(advancePlayerMotionStateV188(moving.state, moving.actor, moving.time + DT, { context: 'other-room' }).pitch, 0);
  assert.equal(advancePlayerMotionStateV188(moving.state, { ...moving.actor, climbing: true }, moving.time + DT).pitch, 0);
  assert.equal(advancePlayerMotionStateV188(moving.state, moving.actor, moving.time + 2).reseeded, true);
  assert.equal(advancePlayerMotionStateV188(null, { x: NaN, y: 0 }, 0), null);
  // Serializable state (Forge checkpoint graph, JSON): only finite numbers, booleans, strings and null.
  const finiteOnly = value => value === null || ['boolean', 'string'].includes(typeof value) || (typeof value === 'number' ? Number.isFinite(value)
    : typeof value === 'object' && Object.values(value).every(finiteOnly));
  for (const frame of first) assert.ok(finiteOnly(frame.state), `finite state at ${frame.time}`);
});

test('mirrored travel gives mirrored motion', () => {
  const right = simulate([[.2, {}], [1.2, { move: 1 }], [.4, {}]]), left = simulate([[.2, {}], [1.2, { move: -1 }], [.4, {}]], { facing: -1 });
  for (let n = 0; n < right.length; n++) {
    assert.ok(Math.abs(right[n].state.pitch + left[n].state.pitch) < 1e-9);
    const a = presentPlayerMotionBodyV188(right[n].rig.bodyRig).presentedV188, b = presentPlayerMotionBodyV188(left[n].rig.bodyRig).presentedV188;
    assert.ok(Math.abs(a.shoulderOffset.x + b.shoulderOffset.x) < 1e-6 && Math.abs(a.shoulderOffset.y - b.shoulderOffset.y) < 1e-6, `frame ${n}`);
    for (const side of ['near', 'far']) assert.ok(Math.abs((right[n].rig.contacts.feet[side].rollV188 || 0) - (left[n].rig.contacts.feet[side].rollV188 || 0)) < 1e-6);
  }
});

test('landing, braking and breathing move the spine in the expected direction and settle', () => {
  const frames = simulate([[.3, {}], [.8, { move: 1 }], [.8, {}], [.7, { jump: true }], [1.2, {}]]);
  const start = frames.slice(18, 40), stop = frames.slice(66, 90);
  assert.ok(Math.max(...start.map(f => f.state.pitch)) > .03, 'leans into acceleration');
  assert.ok(Math.min(...stop.map(f => f.state.pitch)) < -.02, 'leans back while braking');
  const landing = frames.findIndex((frame, n) => n > 0 && frame.actor.grounded && !frames[n - 1].actor.grounded);
  assert.ok(landing > 0);
  assert.ok(Math.max(...frames.slice(landing, landing + 14).map(f => f.state.pitch)) > .02, 'lands with a forward compression');
  assert.ok(Math.abs(frames.at(-1).state.pitch) < 1e-3 && Math.abs(frames.at(-1).state.pack) < 2e-3, 'settles');
  const idle = simulate([[5, {}]]);
  const breaths = idle.map(f => presentPlayerMotionBodyV188(f.rig.bodyRig).presentedV188.breath);
  assert.ok(Math.max(...breaths) > .012 && Math.min(...breaths) < -.012, 'idle breathing is present');
  assert.ok(idle.every(f => f.state.pitch === 0), 'idle spine is otherwise still');
});

test('airborne legs: a running jump splits into a stride, eased in from take-off, never below the hitbox', () => {
  const script = move => [[.3, {}], [.5, { move }], [.75, { move, jump: true }], [.3, { move }]];
  const thigh = (leg, f) => Math.atan2(f * (leg.knee.x - leg.hip.x), leg.knee.y - leg.hip.y) * 180 / Math.PI;
  const flexion = leg => { const a = { x: leg.knee.x - leg.hip.x, y: leg.knee.y - leg.hip.y }, b = { x: leg.ankle.x - leg.knee.x, y: leg.ankle.y - leg.knee.y };
    return Math.acos(Math.max(-1, Math.min(1, (a.x * b.x + a.y * b.y) / Math.hypot(a.x, a.y) / Math.hypot(b.x, b.y)))) * 180 / Math.PI; };
  const report = {};
  for (const move of [1, -1]) {
    const legacy = simulate(script(move), { motion: false, facing: move }), moved = simulate(script(move), { facing: move });
    let trail = Infinity, lead = -Infinity, air = 0, step = 0;
    for (let n = 0; n < moved.length; n++) {
      const { actor, rig } = moved[n], f = actor.facing, floor = actor.y + actor.h;
      // The service pouch and the weapon frame keep the V129 legs (also covered above, per weapon).
      assert.equal(JSON.stringify(rig.bodyRig.pouch), JSON.stringify(legacy[n].rig.bodyRig.pouch));
      if (actor.grounded) continue;
      air++;
      for (const side of ['near', 'far']) {
        const leg = rig.legs[side];
        assert.equal(leg.reachClamped, false);
        assert.ok(Math.max(leg.sole.y, leg.heel.y, leg.toe.y) <= floor - rig.bodyRig.scale + 1e-6, 'airborne boot above the hitbox bottom');
        assert.ok(flexion(leg) <= 150, `airborne knee ${flexion(leg)}`);
      }
      trail = Math.min(trail, thigh(rig.legs.far, f)); lead = Math.max(lead, thigh(rig.legs.near, f));
      const prior = moved[n - 1];
      if (!prior.actor.grounded && prior.base.frame === moved[n].base.frame) for (const side of ['near', 'far']) for (const joint of ['knee', 'ankle']) {
        // Relative to the hip: a joint never jumps inside one airborne torso frame.
        const now = rig.legs[side], old = prior.rig.legs[side];
        step = Math.max(step, Math.hypot(now[joint].x - now.hip.x - (old[joint].x - old.hip.x), now[joint].y - now.hip.y - (old[joint].y - old.hip.y)));
      }
      // Take-off frame: identical to V129, the split is eased in afterwards.
      if (prior.actor.grounded) assert.equal(JSON.stringify(rig.legs), JSON.stringify(legacy[n].rig.legs));
    }
    assert.ok(air > 30, `${air} airborne frames`);
    assert.ok(trail < -15, `trailing thigh behind the hip (${trail}°)`);
    assert.ok(lead > 60, `lead knee driven forward (${lead}°)`);
    // Upright jump torso (Q-M1, 2026-11-28): the hip is 20 px higher, the legs hang longer and
    // the same angular blend moves the joints a little farther (measured 4.18 px/frame).
    assert.ok(step < 4.5, `airborne joint step ${step} px/frame`);
    report[move] = { trail, lead, step };
  }
  // A standing jump keeps the V129 tuck exactly.
  const still = simulate([[.3, {}], [.75, { jump: true }]]), stillLegacy = simulate([[.3, {}], [.75, { jump: true }]], { motion: false });
  for (let n = 0; n < still.length; n++) if (!still[n].actor.grounded)
    assert.equal(JSON.stringify(still[n].rig.legs), JSON.stringify(stillLegacy[n].rig.legs));
  assert.ok(Math.abs(report[1].trail - report[-1].trail) < 1e-6, 'mirrored');
});

test('ankle roll helper: zero mid-stance, continuous at toe-off and heel strike, pivot fixed', () => {
  assert.equal(playerFootRollV188({ swinging: false, stance: .4 }), 0);
  const toeOff = playerFootRollV188({ swinging: false, stance: 1 }), release = playerFootRollV188({ swinging: true, swing: 0 });
  assert.ok(Math.abs(toeOff - release) < 1e-12 && toeOff > .3);
  const strike = playerFootRollV188({ swinging: true, swing: 1 }), contact = playerFootRollV188({ swinging: false, stance: 0 });
  assert.ok(Math.abs(strike - contact) < 1e-12 && strike < -.2);
  assert.equal(playerFootRollV188({ swinging: false, stance: 1, envelope: 0 }), 0);
  assert.equal(playerFootRollV188({ swinging: false, stance: 1, forward: 0 }), 0);
  const foot = { ankle: { x: 0, y: -5 }, sole: { x: 4, y: 0 }, heel: { x: -5, y: 0 }, toe: { x: 11, y: 0 } };
  for (const facing of [1, -1]) {
    const mirrored = Object.fromEntries(Object.entries(foot).map(([key, p]) => [key, { x: p.x * facing, y: p.y }]));
    const up = rollPlayerFootV188(mirrored, .4, facing), down = rollPlayerFootV188(mirrored, -.3, facing);
    assert.deepEqual(up.toe, mirrored.toe); assert.ok(up.heel.y < 0 && up.ankle.y < mirrored.ankle.y);
    assert.deepEqual(down.heel, mirrored.heel); assert.ok(down.toe.y < 0);
  }
  assert.equal(rollPlayerFootV188(foot, 0), foot);
});

test('every outfit draws the same complete layer set, with finite transforms, on mission and hub', () => {
  const host = () => { const calls = []; return { calls, ctx: { save() {}, restore() {}, transform(...m) { assert.ok(m.every(Number.isFinite)); calls.push(m); },
    drawImage() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, clip() {} } }; };
  for (const surface of ['mission', 'hub']) {
    const frames = simulate(TIMELINE, { surface });
    for (let n = 0; n < frames.length; n += 9) for (const appearance of styles) {
      const { rig } = frames[n], legacyBody = { ...rig.bodyRig, motionV188: undefined };
      const a = host(), b = host();
      const drawn = drawPlayerModularRigV126(a.ctx, { bodyRig: rig.bodyRig, appearance, images });
      const legacy = drawPlayerModularRigV126(b.ctx, { bodyRig: legacyBody, appearance, images });
      assert.equal(drawn.drawn, true, drawn.reason); assert.equal(legacy.drawn, true);
      assert.deepEqual(drawn.layers.map(layer => layer.id), legacy.layers.map(layer => layer.id));
      for (const layer of drawn.layers) if (layer.matrix) assert.ok(Math.abs(layer.matrix.a * layer.matrix.d - layer.matrix.b * layer.matrix.c) > 1e-9, layer.id);
      assert.equal(legacy.motionV188, null);
      const visual = playerMotionVisualV188(drawn);
      assert.ok(visual.arms.near.reachError < 1e-6 && visual.arms.far.reachError < 1e-6);
      // The torso stays sewn to the belt: its waist anchor does not move.
      const waist = drawn.anatomical.waist, m = presentPlayerMotionBodyV188(rig.bodyRig).matrix, o = rig.bodyRig.matrix;
      const at = k => ({ x: k.a * waist.x + k.c * waist.y + k.e, y: k.b * waist.x + k.d * waist.y + k.f });
      const belt = rig.bodyRig.motionV188.belt;
      assert.ok(distance(at(m), at(o)) <= distance(at(o), belt) * .14 + 1e-6, 'waist stays at the belt');
    }
  }
});

test('integration: both surfaces observe once per step, pass the state to the rig, and the module ships', () => {
  const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const runtime = read('src/player-appearance-runtime-v126.js'), hub = read('src/player-appearance-hub-v126.js');
  assert.match(runtime, /actor\.playerLocomotionStateV129 = this\.observePlayerLocomotionV129\(actor\);\s+actor\.playerMotionStateV188 = this\.observePlayerMotionV188\(actor\);\s+if \(!actor\.playerMotionStateV188\) actor\.playerMotionVisualV188 = null;/);
  assert.match(runtime, /motionState: actor\?\.playerMotionStateV188/);
  assert.match(runtime, /reducedMotion: Boolean\(this\.accessibilityRuntime\?\.reducedMotion \|\| this\.reducedMotion\)/);
  assert.match(hub, /advancePlayerMotionStateV188\(actor\.playerMotionStateV188, actor,\s+finite\(hub\.animationTime\), \{ context: hubAppearanceContext\(hub\), locomotionState: actor\.playerLocomotionStateV129,\s+reducedMotion: Boolean\(hub\.reducedMotion\) \}\)/);
  assert.match(hub, /motionState: hub\.player\?\.playerMotionStateV188/);
  assert.equal((runtime.match(/delete actor\.playerMotionStateV188/g) || []).length, 2, 'resume and reset drop the state');
  assert.match(read('sw.js'), /\/src\/player-motion-v188\.js/);
  assert.match(read('scripts/verify-public-release-v86.mjs'), /docs\/development\/PLAYER_MOTION_V188\.md/);
  assert.match(read('package.json'), /scripts\/verify-player-motion-v188\.mjs/);
  const source = read('src/player-motion-v188.js');
  assert.doesNotMatch(source, /Date\.now|performance\.now|Math\.random/);
  assert.doesNotMatch(source, /\.muzzle|actor\??\.(w|h)\b/, 'never reads a muzzle or the hitbox size');
});

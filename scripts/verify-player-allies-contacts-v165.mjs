import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { PLAYER_BODY_RIG_ASSETS_V125, resolvePlayerBodyRigV125 } from '../src/player-body-rig-v125.js';
import { PLAYER_MODULAR_RIG_ASSETS_V126 } from '../src/player-modular-rig-v126.js';
import { PLAYER_TRANSIT_RIG_ASSETS_V128 } from '../src/player-transit-rig-v128.js';
import { PLAYER_COLONIAL_RIG_ASSETS_V129, PLAYER_COLONIAL_LEG_DEFINITIONS_V129 } from '../src/player-colonial-art-v129.js';
import { PLAYER_LOCOMOTION_PRESENTATION_V129, advancePlayerLocomotionStateV129,
  resolvePlayerLocomotionRigV129 } from '../src/player-locomotion-rig-v129.js';
import { advanceHumanPatrolAnimationV133 } from '../src/human-patrol-animation-v133.js';
import { resolveNpcMissionAnimationV55, NPC_MISSION_IDENTITIES_V56 } from '../src/npc-mission-runtime-v55.js';
import { resolveNpcAnimation, resolveSpriteClip, SpriteAnimationController } from '../src/sprite-animation-runtime.js';
import { withV52MissionRuntime, getAnimationEntityKeyV57 } from '../src/game-v52-runtime.js';

const assets = [...PLAYER_BODY_RIG_ASSETS_V125, ...PLAYER_MODULAR_RIG_ASSETS_V126,
  ...PLAYER_TRANSIT_RIG_ASSETS_V128, ...PLAYER_COLONIAL_RIG_ASSETS_V129];
const images = new Map(assets.map(a => [a.imageKey,
  { complete: true, naturalWidth: a.sourceWidth, naturalHeight: a.sourceHeight }]));
const actor = patch => ({ x: 400, y: 532, w: 44, h: 92, alive: true, grounded: true,
  facing: 1, vx: 0, vy: 0, costumeId: 'costume-001', ...patch });
const close = (a, b, why = '') => assert.ok(Math.abs(a - b) < 1e-6, `${why}: ${a} != ${b}`);
const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const other = side => side === 'near' ? 'far' : 'near';
function rig(subject, state, surface = 'mission', motionState = null) {
  const body = resolvePlayerBodyRigV125({ actor: subject, images, surface,
    timeSeconds: state.time, reducedMotion: true });
  return resolvePlayerLocomotionRigV129({ actor: subject, bodyRig: body, images,
    locomotionState: state, legDefinitions: PLAYER_COLONIAL_LEG_DEFINITIONS_V129, motionState });
}
function walked(speed, facing, ticks, surface = 'mission') {
  let subject = actor({ vx: speed * facing, facing });
  let state = advancePlayerLocomotionStateV129(null, subject, 0, { surface });
  for (let tick = 1; tick <= ticks; tick++) {
    subject = { ...subject, x: subject.x + subject.vx / 120 };
    state = advancePlayerLocomotionStateV129(state, subject, tick / 120, { surface });
  }
  subject.playerLocomotionStateV129 = state;
  return { subject, state, rig: rig(subject, state, surface) };
}

test('the native stop observer measures the planted toe through a rolling boot and still rejects real contact drift', () => {
  let pair;
  for (let ticks = 31; ticks < 110 && !pair; ticks++) {
    const sample = walked(270, 1, ticks);
    // Declared two roll-angle inputs on the same native gait state. Actual
    // V188 geometry owns the toe pivot and moving opaque-sole midpoint.
    const a = rig(sample.subject, sample.state, 'mission', { schema: 188, facing: 1, roll: { near: .1, far: .1 } });
    const b = rig(sample.subject, sample.state, 'mission', { schema: 188, facing: 1, roll: { near: .4, far: .4 } });
    for (const side of ['near', 'far']) {
      const old = a.contacts.feet[side], next = b.contacts.feet[side];
      if (old.planted && next.planted && old.pivotV188 && next.pivotV188
        && length(a.legs[side].sole, b.legs[side].sole) > .5 && length(old.point, next.point) < .5)
        pair = { previous: a, current: b, side };
    }
  }
  assert.ok(pair, 'The fixture must exercise the actual V188 boot roll, not a stationary midpoint.');
  const values = JSON.parse(execFileSync('python3', ['-B', '-c', String.raw`
import ast,copy,json,math,sys
from pathlib import Path
tree=ast.parse(Path(sys.argv[1]).read_text())
node=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='supported_contact_drift')
scope={'math':math};exec(compile(ast.Module(body=[node],type_ignores=[]),'<actual stop oracle>','exec'),scope)
sample=json.loads(sys.argv[2]);before,after,side=sample['previous'],sample['current'],sample['side']
good=scope[node.name](before,after,side)
bad=copy.deepcopy(after);bad['contacts']['feet'][side]['point']['x']+=2
print(json.dumps([good,scope[node.name](before,bad,side)]))
`, new URL('./qa-player-allies-contacts-v165.py', import.meta.url).pathname, JSON.stringify(pair)], { encoding: 'utf8' }));
  assert.ok(values[0] < .5); assert.ok(values[1] > .5);
});

test('a frozen simulation clock rebases player corrections without spending or replaying a footstep', () => {
  for (const surface of ['mission', 'hub', 'bioforge']) for (const facing of [-1, 1])
    for (const speed of [80, 155, 270]) for (const ticks of [31, 63, 113]) for (const turn of [false, true]) {
      const before = walked(speed, facing, ticks, surface), dx = 3 * facing, dy = .5;
      const subject = { ...before.subject, x: before.subject.x + dx, y: before.subject.y + dy,
        facing: turn ? -facing : facing };
      const original = JSON.stringify(before.state);
      const state = advancePlayerLocomotionStateV129(before.state, subject, before.state.time, { surface });
      close(state.distance, before.state.distance, 'A coordinate correction is not travelled distance');
      close(state.cycles - before.state.cycles, turn ? .5 : 0, 'Only depth relabelling may change a held phase');
      assert.equal(state.moving, before.state.moving);
      assert.equal(state.settle, before.state.settle);
      assert.equal(state.entrance, before.state.entrance);
      subject.playerLocomotionStateV129 = state;
      const cleanTurn = { ...before.subject, facing: subject.facing };
      const turnState = advancePlayerLocomotionStateV129(before.state, cleanTurn, before.state.time, { surface });
      cleanTurn.playerLocomotionStateV129 = turnState;
      const expected = rig(cleanTurn, turnState, surface), corrected = rig(subject, state, surface);
      for (const side of ['near', 'far']) for (const key of ['hip', 'knee', 'ankle', 'sole']) {
        close(corrected.legs[side][key].x - expected.legs[side][key].x, dx, 'The same pose follows its corrected frame');
        close(corrected.legs[side][key].y - expected.legs[side][key].y, dy, 'No frozen-clock knee or pelvis motion');
      }
      assert.equal(advancePlayerLocomotionStateV129(state, subject, state.time, { surface }), state);
      const next = { ...subject, x: subject.x + subject.vx / 120 };
      const live = advancePlayerLocomotionStateV129(state, next, state.time + 1 / 120, { surface });
      close(live.distance - before.state.distance, Math.abs(subject.vx) / 120, 'The next tick spends only its own travel');
      assert.equal(JSON.stringify(before.state), original, 'Observation does not rewrite the previous body');
    }
});

test('a grounded profile turn exchanges depth legs and retains reached ankles without inventing travel', t => {
  let contacts = 0, maximumPelvisShift = 0;
  for (const surface of ['mission', 'hub', 'bioforge']) for (const facing of [-1, 1])
    for (const speed of [80, 155, 270]) for (const ticks of [31, 47, 63, 87, 113]) {
      const before = walked(speed, facing, ticks, surface);
      const subject = { ...before.subject, facing: -facing };
      const state = advancePlayerLocomotionStateV129(before.state, subject, before.state.time, { surface });
      const after = rig(subject, state, surface);
      close(state.distance, before.state.distance, 'Facing never grants displacement');
      close(state.cycles - before.state.cycles, .5, 'Depth labels exchange half a cycle');
      assert.equal(state.hasWalked, before.state.hasWalked);
      assert.equal(after.headingV165.contact, 'ankle-pivot-not-fixed-toe');
      assert.equal(after.headingV165.soleMidpointFixedDuringPivot, false);
      assert.equal(advancePlayerLocomotionStateV129(state, subject, state.time, { surface }), state);
      const shift = Math.abs(after.alignmentV142.hipAxis.y - before.rig.alignmentV142.hipAxis.y);
      maximumPelvisShift = Math.max(maximumPelvisShift, shift);
      assert.ok(shift < 3, `A turn cannot plunge the pelvis to hold a reflected toe: ${shift}`);
      for (const side of ['near', 'far']) {
        const leg = after.legs[side];
        close(length(leg.hip, leg.knee), 24, 'Femur remains rigid');
        close(length(leg.knee, leg.ankle), 23.5, 'Tibia remains rigid');
        assert.equal(leg.reachClamped, false); assert.equal(leg.clearanceAdjusted, false);
        assert.ok(leg.heel.y <= 624 + 1e-6 && leg.toe.y <= 624 + 1e-6);
        if (before.rig.contacts.feet[other(side)].planted && after.contacts.feet[side].planted) {
          close(leg.ankle.x, before.rig.legs[other(side)].ankle.x, 'Planted ankle x survives the pivot');
          close(leg.ankle.y, before.rig.legs[other(side)].ankle.y, 'Planted ankle y survives the pivot');
          assert.equal(after.contacts.feet[side].pivotingV165, true); contacts++;
        }
      }
    }
  assert.ok(contacts > 50); t.diagnostic(JSON.stringify({ plantedAnklePivots: contacts, maximumPelvisShift }));
});

test('the upper frame predicted before a turn observation matches its following rendered frame', () => {
  for (const facing of [-1, 1]) for (const speed of [80, 155, 270]) {
    const before = walked(speed, facing, 75), subject = { ...before.subject, facing: -facing };
    const pre = resolvePlayerBodyRigV125({ actor: subject, images, timeSeconds: before.state.time });
    subject.playerLocomotionStateV129 = advancePlayerLocomotionStateV129(before.state, subject, before.state.time);
    const post = resolvePlayerBodyRigV125({ actor: subject, images, timeSeconds: before.state.time });
    assert.deepEqual(post.matrix, pre.matrix); assert.deepEqual(post.shoulders, pre.shoulders);
  }
});

test('one observed stop can recover a free boot, preserves the other support and then becomes completely still', t => {
  let recoveries = 0, supportPairs = 0, maximumIdleSpread = 0;
  for (const facing of [-1, 1]) for (const speed of [80, 155, 270]) for (const ticks of [31, 47, 63, 87, 113]) {
    const before = walked(speed, facing, ticks);
    const subject = { ...before.subject, vx: 0 }; const original = JSON.stringify(subject);
    let state = before.state, previous = before.rig, adjusted = null;
    for (let frame = 1; frame <= 40; frame++) {
      state = advancePlayerLocomotionStateV129(state, subject, before.state.time + frame / 120);
      const current = rig(subject, state);
      if (state.stopRecoveryV165) { adjusted = state.stopRecoveryV165.side; recoveries++;
        assert.equal(current.contacts.feet[adjusted].planted, false);
        assert.ok(current.contacts.feet[adjusted].lift >= 0);
      }
      for (const side of ['near', 'far']) {
        const foot = current.contacts.feet[side], leg = current.legs[side];
        close(length(leg.hip, leg.knee), 24); close(length(leg.knee, leg.ankle), 23.5);
        assert.equal(leg.reachClamped, false); assert.equal(leg.clearanceAdjusted, false);
        assert.ok(leg.heel.y <= 624 + 1e-6 && leg.toe.y <= 624 + 1e-6);
        if (foot.planted && previous.contacts.feet[side].planted) {
          close(leg.sole.x, previous.legs[side].sole.x, 'A supported boot never skates');
          close(leg.sole.y, previous.legs[side].sole.y, 'A supported boot never sinks'); supportPairs++;
        }
      }
      close(state.distance, before.state.distance, 'Recovery cannot invent travelled distance');
      assert.equal(advancePlayerLocomotionStateV129(state, subject, state.time), state);
      previous = current;
    }
    assert.equal(state.stopRecoveryV165, null); assert.equal(previous.mode, 'idle');
    assert.ok(Object.values(previous.contacts.feet).every(f => f.planted));
    if (adjusted) assert.ok(Math.abs(state.stopOffsets[adjusted]) < 1e-6, 'The released boot returns beneath the physical body');
    const spread = Math.abs(previous.legs.near.ankle.x - previous.legs.far.ankle.x);
    maximumIdleSpread = Math.max(maximumIdleSpread, spread);
    assert.ok(spread < 30, 'A settled rest cannot retain the old full-stride split');
    const later = advancePlayerLocomotionStateV129(state, subject, state.time + 100);
    assert.deepEqual(rig(subject, later).legs, previous.legs, 'An idle clock cannot repeat the stop adjustment');
    assert.equal(JSON.stringify(subject), original);
  }
  assert.ok(recoveries > 100); assert.ok(supportPairs > 1000);
  t.diagnostic(JSON.stringify({ recoverySamples: recoveries, supportedConsecutivePairs: supportPairs, maximumIdleSpread,
    recoveryDuration: PLAYER_LOCOMOTION_PRESENTATION_V129.stopRecoveryDurationV165 }));
});

test('the recovered resting belt, shoulders and head keep the same physical support frame in both directions', () => {
  for (const facing of [-1, 1]) for (const speed of [80, 155, 270]) {
    const before = walked(speed, facing, 63), subject = { ...before.subject, vx: 0 };
    let state = advancePlayerLocomotionStateV129(before.state, subject, before.state.time + .01);
    state = advancePlayerLocomotionStateV129(state, subject, state.time + .25);
    const result = rig(subject, state), raw = result.bodyRig.baseBodyRigV160;
    const transfer = result.alignmentV160.weightTransfer;
    close(result.alignmentV142.belt.x, (result.legs.near.hip.x + result.legs.far.hip.x) / 2);
    assert.ok(result.alignmentV142.waistToHip >= 6 - 1e-6);
    close(result.presentationV133.standingHeight, 96.5);
    for (const side of ['near', 'far']) {
      close(result.bodyRig.shoulders[side].x - raw.shoulders[side].x, transfer.x);
      close(result.bodyRig.shoulders[side].y - raw.shoulders[side].y, transfer.y);
    }
    close(result.bodyRig.pivot.x, subject.x + subject.w / 2); close(result.bodyRig.pivot.y, 624);
  }
});

test('resuming travel during the one-foot adjustment retains real support and releases the recovery once', () => {
  let starts = 0, supportPairs = 0;
  for (const facing of [-1, 1]) for (const ticks of [31, 47, 63, 87]) for (const wait of [.04, .09]) {
    const before = walked(155, facing, ticks); let subject = { ...before.subject, vx: 0 };
    let state = advancePlayerLocomotionStateV129(before.state, subject, before.state.time + .01);
    if (!state.stopRecoveryV165) continue;
    state = advancePlayerLocomotionStateV129(state, subject, state.time + wait);
    let previous = rig(subject, state); const start = state.time, distance = state.distance;
    subject = { ...subject, vx: 155 * facing };
    for (let tick = 1; tick <= 60; tick++) {
      subject = { ...subject, x: subject.x + subject.vx / 120 };
      state = advancePlayerLocomotionStateV129(state, subject, start + tick / 120);
      const current = rig(subject, state); assert.equal(state.stopRecoveryV165, null);
      for (const side of ['near', 'far']) {
        const leg = current.legs[side];
        assert.equal(leg.reachClamped, false); assert.equal(leg.clearanceAdjusted, false);
        close(length(leg.hip, leg.knee), 24); close(length(leg.knee, leg.ankle), 23.5);
        if (current.contacts.feet[side].planted && previous.contacts.feet[side].planted) {
          close(leg.sole.x, previous.legs[side].sole.x); close(leg.sole.y, previous.legs[side].sole.y); supportPairs++;
        }
      }
      previous = current;
    }
    close(state.distance, distance + 155 / 2); starts++;
  }
  assert.ok(starts >= 8); assert.ok(supportPairs > 100);
});

test('movement intent without displacement cannot create patrol motion, cadence or markers', () => {
  const clip = resolveSpriteClip('npc.mara-vega.locomotion', 'walk');
  const subject = actor({ vx: 70 }); let state = advanceHumanPatrolAnimationV133(null, subject, clip, 0);
  for (let tick = 1; tick <= 120; tick++) state = advanceHumanPatrolAnimationV133(state, subject, clip, tick / 60);
  assert.equal(state.requestedMovingV165, true); assert.equal(state.moving, false);
  assert.equal(state.distance, 0); assert.equal(state.cycles, 0);
  assert.equal(state.stepsPerSecond, 0); assert.equal(state.suppressEvents, true);
});

test('different admitted walking clip cell counts preserve distance-owned phase and silence their transition sample', () => {
  const walk = { id: 'walk', loop: true, frames: [4, 5, 6, 7] };
  const run = { id: 'run', loop: true, frames: [0, 1, 2, 3, 4, 5, 6, 7] };
  const subject = actor({ vx: 70 }); let state = advanceHumanPatrolAnimationV133(null, subject, walk, 0, { context: 'explicit-test-clip-fixture' });
  for (let tick = 1; tick <= 90; tick++) { subject.x += 70 / 60;
    state = advanceHumanPatrolAnimationV133(state, subject, walk, tick / 60, { context: 'explicit-test-clip-fixture' }); }
  const previous = state; subject.x += 70 / 60;
  state = advanceHumanPatrolAnimationV133(previous, subject, run, 91 / 60, { context: 'explicit-test-clip-fixture' });
  close(state.distance, previous.distance + 70 / 60);
  assert.ok(state.cycles > previous.cycles); assert.equal(state.clipTransitionV165, true);
  assert.equal(state.suppressEvents, true); assert.equal(state.reseeded, false);
});

test('all sixteen moving alert allies select their own armed walk and retain real action priorities', () => {
  const identities = Object.values(NPC_MISSION_IDENTITIES_V56); assert.equal(identities.length, 16);
  for (const identity of identities) for (const alert of [{ combatReady: true }, { aiming: true }, { alert: true }, { alerted: true }, { alertClock: .5 }]) {
    const subject = { ...actor({ vx: 70 }), crewId: identity.crewId, ...alert };
    const selected = resolveNpcMissionAnimationV55(subject);
    assert.equal(selected.sheetId, identity.locomotionSheetId); assert.equal(selected.clipId, 'walk');
    const events = [], controller = new SpriteAnimationController({ onEvent: e => events.push(e) });
    controller.sample(identity.crewId, resolveNpcAnimation(subject), 0, { physicalActor: subject });
    const frames = new Set();
    for (let tick = 1; tick <= 120; tick++) { subject.x += 70 / 60;
      const sample = controller.sample(identity.crewId, resolveNpcAnimation(subject), tick / 60, { physicalActor: subject });
      frames.add(sample.frame); assert.ok(sample.humanPatrolV133?.moving); }
    assert.equal(frames.size, 4, identity.crewId + ' must really use all its authored walking cells');
    assert.ok(events.length > 0 && events.length < 12);
    for (const [patch, clip] of [[{ firing: true }, 'fire'], [{ supporting: true }, 'role-support'],
      [{ downed: true }, 'downed'], [{ crouching: true }, 'cover'], [{ grounded: false }, 'traversal'], [{ climbing: true }, 'climb']]) {
      assert.equal(resolveNpcMissionAnimationV55({ ...subject, ...patch }).clipId, clip);
    }
    assert.equal(resolveNpcMissionAnimationV55({ ...subject, vx: 0 }).clipId, 'ready');
  }
});

test('the real squad simulation and draw methods retain one room-owned walking phase', () => {
  const Runtime = withV52MissionRuntime(class {});
  const subject = { ...actor({ vx: 70 }), crewId: 'crew-02-tamsin-velez', combatReady: true,
    health: 100, maxHealth: 100 };
  const controller = new SpriteAnimationController(), frames = new Set(), seenContexts = new Set();
  const host = Object.assign(Object.create(Runtime.prototype), {
    player: actor({ operatorId: 'fixture-primary-player' }),
    coop: actor({ operatorId: 'fixture-secondary-player', coop: true }),
    coopEnabled: false, enemies: [], vehicle: { id: 'fixture-inactive-vehicle', active: false },
    activeSquadActors: () => [subject], animationTime: 0,
    missionLevelRuntime: { currentRoomId: 'explicit-room-test-fixture' },
    spriteAnimation: controller, squadTelemetry: { rendered: 0 },
    animationTelemetry: { samples: 0, activeClips: {}, approximatedEnemyVisuals: new Set(), fallbackFamilies: new Set() },
    drawSpriteSample(_ctx, sample) { frames.add(sample.frame); seenContexts.add(sample.humanPatrolV133?.context); return true; }
  });
  const ctx = { save() {}, restore() {}, fillRect() {} };
  host.updateSpriteAnimationEvents(); host.drawSquadActor(ctx, subject);
  const key = getAnimationEntityKeyV57('npc', subject, 'crew');
  for (let tick = 1; tick <= 120; tick++) {
    host.animationTime = tick / 60; subject.x += subject.vx / 60;
    host.updateSpriteAnimationEvents();
    const observed = controller.humanPatrolStatesV133.get(key);
    assert.ok(observed.moving); assert.ok(observed.distance > 0);
    host.drawSquadActor(ctx, subject);
    const drawn = controller.humanPatrolStatesV133.get(key);
    close(drawn.cycles, observed.cycles, 'A draw cannot reset the simulation-owned gait');
    close(drawn.distance, observed.distance); assert.equal(drawn.reseeded, false);
  }
  assert.equal(frames.size, 4); assert.equal(host.squadTelemetry.rendered, 121);
  assert.deepEqual([...seenContexts], ['explicit-room-test-fixture:npc.tamsin-velez.locomotion']);
});


test('the real exponential braking witness finishes below the existing stance bound without sliding its retained support', () => {
  // Projected native CI stop trace: simulation time, position, velocity and
  // heading only. No browser actor, render clock or state is changed by QA.
  const seed = {"schema":129,"context":"mission:1","surface":"mission","time":6.739000000000022,"x":1198.913269779661,"y":868,"facing":1,"direction":1,"grounded":true,"crouching":false,"gait":"walk","cycles":1.17434551145914,"phase":0.1743455114591399,"stride":139.82150532195985,"duty":0.28056445077719183,"footLift":16.39821307458549,"distance":1244.0515076277652,"entrance":6.279979038923329,"hasWalked":true,"moving":true,"stopOffsets":null,"stopRecoveryV165":null,"settle":0,"settleProgress":0,"source":"observed-ground-displacement","headingChangeV165":{"from":-1,"to":1,"at":6.689000000000021,"retainedTravel":1237.7715285888419,"retainedGroundHistory":true,"depthSidesSwapped":true,"contact":"ankle-pivot-not-fixed-toe"},"gaitTransition":{"feet":{"near":{"offset":-6.852228399915739,"lift":0,"angle":0,"travel":0,"swingTravel":0,"swingSpan":100.59256147446398},"far":{"offset":4.22458545952575,"lift":2.906268720191005,"angle":-0.00770633636049458,"travel":0,"swingTravel":0,"swingSpan":45.533500802635984}}}};
  const samples = [[6.739000000000022,1198.913269779661,868,160.59233537722156,1],[6.755700000000023,1201.767775202254,868,180.38424861573685,1],[6.789100000000023,1206.4349831676761,868,105.70892116898175,1],[6.805700000000023,1207.9760490173892,868,81.0518675735724,1],[6.822300000000023,1209.1576547304342,868,62.14617616485128,1],[6.839000000000023,1210.0684071279334,868,47.57413780486356,1],[6.855700000000024,1210.7656062596998,868,36.41895169659951,1],[6.872300000000024,1211.2965359307373,868,27.92407695999899,1],[6.889000000000023,1211.705763362073,868,21.376438058629294,1],[6.905700000000024,1212.0190351257331,868,16.364089840068186,1],[6.922400000000025,1212.2588509112643,868,12.52703727156842,1],[6.939000000000024,1212.4414749426498,868,9.605052769399851,1],[6.955700000000025,1212.5822370197025,868,7.352859536558988,1],[6.9723000000000255,1212.689429871585,868,5.637773906438579,1],[6.989000000000025,1212.7720514650396,868,4.315828411165685,1],[7.005700000000026,1212.8352999433087,868,3.303852758861484,1],[7.022400000000027,1212.8837179153675,868,2.529165205918932,1],[7.0390000000000255,1212.9205890714063,868,1.9392267092967517,1],[7.0557000000000265,1212.9490084446288,868,1.4845167377350552,1],[7.0724000000000276,1212.9707640418587,868,1.1364271820568732,1],[7.089000000000026,1212.9873313202074,868,0.8713507284767579,1],[7.105700000000027,1213.0001009677385,868,0.6670363679811695,1],[7.122400000000028,1213.0098763877056,868,0.510629648508268,1],[7.139000000000027,1213.0173205457243,868,0,1],[7.155600000000029,1213.0173205457243,868,0,1],[7.1723000000000265,1213.0173205457243,868,0,1],[7.189000000000028,1213.0173205457243,868,0,1],[7.205700000000029,1213.0173205457243,868,0,1],[7.22240000000003,1213.0173205457243,868,0,1],[7.239100000000031,1213.0173205457243,868,0,1],[7.255700000000029,1213.0173205457243,868,0,1],[7.27240000000003,1213.0173205457243,868,0,1],[7.289000000000029,1213.0173205457243,868,0,1]];
  let state = structuredClone(seed), previous = null, supportPairs = 0;
  for (const [time, x, y, vx, facing] of samples) {
    const subject = actor({ x, y, w: 42, vx, facing });
    state = advancePlayerLocomotionStateV129(state, subject, time, { context: seed.context, surface: seed.surface });
    const current = rig(subject, state);
    if (previous) for (const side of ['near', 'far']) {
      if (previous.contacts.feet[side].planted && current.contacts.feet[side].planted) {
        assert.ok(Math.abs(current.contacts.feet[side].point.x - previous.contacts.feet[side].point.x) < .5,
          'The retained contact stays within the native subpixel tolerance');
        supportPairs++;
      }
      assert.ok(current.legs[side].heel.y <= y + subject.h + 1e-6);
      assert.ok(current.legs[side].toe.y <= y + subject.h + 1e-6);
    }
    previous = current;
  }
  assert.ok(supportPairs > 30);
  assert.equal(state.moving, false); assert.equal(state.stopRecoveryV165, null);
  assert.equal(previous.mode, 'idle');
  assert.ok(Math.abs(previous.legs.near.ankle.x - previous.legs.far.ankle.x) < 30,
    'The same observed stop must retain a compact final stance');
});

// V188 — the modular bodies stay human (owner request, 2026-12-23): measured on the solved rigs, for every outfit.
// Shares of the drawn stature against ordinary adult proportions (upper arm .186, forearm and closed hand about .19,
// thigh and shin .245 each), a little wider for clothes. Fixtures: a still actor, images declared as loaded.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS } from '../src/content-core-v50.js';
import { getHeldWeaponPoseV125 } from '../src/held-weapon-renderer-v125.js';
import { resolveHeldWeaponProfileV125 } from '../src/held-weapon-profiles-v125.js';
import { resolvePlayerArmPoseV125, resolvePlayerBodyRigV125, PLAYER_BODY_RIG_ASSETS_V125 } from '../src/player-body-rig-v125.js';
import { createPlayerNeutralPoseV126 } from '../src/player-modular-rig-v126.js';
import { resolvePlayerLocomotionRigV129 } from '../src/player-locomotion-rig-v129.js';
import { buildPlayerArticulatedLowerLayersV128, PLAYER_LEG_PARTS_V128, PLAYER_TRANSIT_RIG_ASSETS_V128 } from '../src/player-transit-rig-v128.js';
import { PLAYER_COLONIAL_LEG_DEFINITIONS_V129, PLAYER_COLONIAL_RIG_ASSETS_V129 } from '../src/player-colonial-art-v129.js';
import { PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from '../src/player-costume-parts-v165.js';
import { straightLimbV188 } from '../src/player-limb-axes-v188.js';

const STATURE = 182; // rig units, boots to hair
const images = new Map([...PLAYER_BODY_RIG_ASSETS_V125, ...PLAYER_TRANSIT_RIG_ASSETS_V128, ...PLAYER_COLONIAL_RIG_ASSETS_V129]
  .map(asset => [asset.imageKey, { complete: true, naturalWidth: asset.sourceWidth, naturalHeight: asset.sourceHeight }]));
const legDefinitions = { ...PLAYER_COSTUME_LEG_DEFINITIONS_V165, ...PLAYER_COLONIAL_LEG_DEFINITIONS_V129 };
const actor = patch => ({ x: 500, y: 532, w: 42, h: 92, grounded: true, alive: true, facing: 1, vx: 0, vy: 0, costumeId: 'costume-001', ...patch });
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const transform = (m, p) => ({ x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f });
const bend = (a, b, c) => 180 - Math.acos(Math.max(-1, Math.min(1, ((a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y)) / distance(a, b) / distance(c, b)))) * 180 / Math.PI;
function body(patch = {}) {
  const subject = actor(patch), bodyRig = resolvePlayerBodyRigV125({ actor: subject, images, timeSeconds: 0, reducedMotion: true });
  return { subject, floor: subject.y + subject.h, rig: resolvePlayerLocomotionRigV129({ actor: subject, bodyRig, images, legDefinitions }) };
}

test('standing: adult arms and legs, almost straight knees, two feet that are not one behind the other, hands at mid-thigh', () => {
  for (const facing of [-1, 1]) {
    const { rig, floor } = body({ facing }), B = rig.bodyRig, unit = B.scale * STATURE;
    for (const side of ['near', 'far']) {
      const leg = rig.legs[side], arm = B.armLengths[side], share = (value, low, high, name) => assert.ok(value / unit >= low && value / unit <= high, `${name} ${(value / unit).toFixed(3)}`);
      share(arm.upper, .17, .2, 'upper arm'); share(arm.fore, .175, .205, 'forearm and hand');
      share(distance(leg.hip, leg.knee), .225, .26, 'thigh'); share(distance(leg.knee, leg.ankle), .22, .26, 'shin');
      share(floor - leg.hip.y, .5, .55, 'hip height'); assert.ok(bend(leg.hip, leg.knee, leg.ankle) < 24, 'no bent knee at rest');
      assert.ok((leg.toe.x - leg.heel.x) * facing > 0 && Math.abs(leg.toe.y - leg.heel.y) < 1e-6, 'flat boot, toe forward');
    }
    assert.ok((rig.legs.far.ankle.x - rig.legs.near.ankle.x) * facing > 6, 'one foot forward of the other');
    const pose = createPlayerNeutralPoseV126(B), arms = resolvePlayerArmPoseV125(B, pose);
    for (const side of ['near', 'far']) {
      const { hip, knee } = rig.legs[side], at = (arms[side].hand.y - hip.y) / (knee.y - hip.y);
      assert.ok(at > -.1 && at < .75, `${side} hand between the hip and the knee: ${at.toFixed(2)}`);
      assert.ok(bend(arms[side].shoulder, arms[side].elbow, arms[side].hand) < 45, 'relaxed elbow');
    }
  }
});

test('every outfit: limbs drawn along their own axis, boots flat on the ground', () => {
  const scale = .5, point = (x, y) => ({ x, y }), floor = 96;
  for (const facing of [-1, 1]) {
    const x = value => value * facing, leg = dx => ({ hip: point(x(dx), 48), knee: point(x(dx + 3), 70), ankle: point(x(dx), 91), sole: point(x(dx + 6), floor), heel: point(x(dx - 7), floor), toe: point(x(dx + 16), floor) });
    const legs = { near: leg(-3), far: leg(4) };
    const built = buildPlayerArticulatedLowerLayersV128({ waist: point(0, 42), hips: { near: legs.near.hip, far: legs.far.hip }, legs, scale, facing, legDefinitions, pelvisBelt: true });
    assert.ok(Object.keys(built).length >= Object.keys(legDefinitions).length);
    for (const [id, layers] of Object.entries(built)) {
      const definition = legDefinitions[id], parts = definition ? (facing < 0 && definition.partsLeft) || definition.parts : PLAYER_LEG_PARTS_V128[id];
      for (const side of ['near', 'far']) {
        const get = name => layers.find(layer => layer.id === `${side}-${name}`);
        for (const [name, art, from, to] of [['thigh', 'upper', 'hip', 'knee'], ['shin', 'lower', 'knee', 'ankle']]) {
          const layer = get(name), limb = straightLimbV188(parts[side][art], layer.asset);
          assert.notEqual(limb, parts[side][art], `${id}/${side}/${art}: axis measured on the picture`);
          assert.ok(distance(transform(layer.matrix, limb.proximal), legs[side][from]) < 1e-6 && distance(transform(layer.matrix, limb.distal), legs[side][to]) < 1e-6, `${id}/${side}/${name}`);
        }
        const boot = get('boot'), art = parts[side].boot, heel = transform(boot.matrix, art.heel), toe = transform(boot.matrix, art.toe);
        assert.ok(Math.abs(transform(boot.matrix, art.sole).y - floor) < 1e-6, `${id}/${side}: sole on the ground`);
        assert.ok((toe.x - heel.x) * facing > 0 && Math.abs(Math.atan2(toe.y - heel.y, Math.abs(toe.x - heel.x))) < .12, `${id}/${side}: boot neither turned nor tipped`);
      }
    }
  }
});

test('every held weapon: both hands reach it, the trigger hand is clear of the chest, the bow is held by its riser', () => {
  let checked = 0;
  for (const weapon of WEAPONS) {
    const profile = resolveHeldWeaponProfileV125(weapon.id); if (!profile?.portable) continue;
    for (const facing of [-1, 1]) {
      const { subject, rig } = body({ facing, combatAimV83: { x: facing, y: 0 } }), B = rig.bodyRig;
      const pose = getHeldWeaponPoseV125({ actor: subject, descriptor: weapon, bodyRig: B, timeSeconds: 0 }); if (!pose?.visible) continue;
      const arms = resolvePlayerArmPoseV125(B, pose), forward = (pose.grip.x - B.shoulders.near.x) * facing / B.scale;
      assert.ok(arms && !arms.near.reachClamped, `${weapon.name}: the near hand holds it`);
      assert.ok(forward > (profile.type === 'heavy' ? 15 : 18), `${weapon.name}: trigger hand ${forward.toFixed(1)} units ahead of the shoulder`);
      if (profile.type === 'bow') assert.ok((pose.support.x - pose.grip.x) * facing > 0, 'string hand behind, riser hand ahead');
      checked++;
    }
  }
  assert.ok(checked > 200, `${checked} poses`);
});

test('armour: the near sleeve comes out in front of the breastplate and its shoulder plate lies over it', async () => {
  const { shoulderPlateV188 } = await import('../src/player-colonial-art-v129.js');
  const near = { x: 100, y: 100 };
  for (const id of ['torso-uscm-v129', 'torso-hicks-v129', 'torso-hudson-v129', 'torso-hudson-calendar-v141', 'torso-marine-v126', 'torso-utility-v126'])
    for (const facing of [-1, 1]) for (const family of ['upright', 'forward', 'compact']) {
      const plate = shoulderPlateV188(id, facing, family, near);
      assert.ok(plate?.length >= 5, `${id}/${family}`); assert.ok(plate.every(p => p.y < 115 && Math.abs(p.x - 100) < 105), 'above the armhole');
    }
  assert.equal(shoulderPlateV188('torso-ripley-bomber-v165', 1, 'upright', near), null);
});

// V188 — two held-weapon grips added to the shared hand solver (owner decisions Q-M7 and Q-M8 of 2026-11-29).
//
// Both are presentation of the weapon pose resolved by getHeldWeaponPoseV125 (held-weapon-renderer-v125.js); the
// same pose owns the drawing, the hands and the accepted shot, so a round still leaves the drawn muzzle and the hands
// stay on their contacts (the existing arm-reach solver places the rigid weapon). Weapon statistics, ids and saves
// are unchanged. Every number is [PROPOSÉ].
//
// - Q-M8 « one hand »: a pistol (one-handed profile) is held at the end of the near arm, along the line of aim,
//   slightly under it; the off hand rests at the hip (the existing rest of the solver when a weapon has no support
//   point). Applies to the player and to every squad mate holding a pistol (BISHOP-9, Idris Kwan, Maksim Orlov).
// - Q-M7 « hip harness »: the M56 smartgun (its four finishes share its art) is carried at the hip on a harness: the
//   rear grip low at the hip, the support hand on the front handle, and an articulated support arm from the hip plate
//   to the weapon. The harness and its arm are Canvas primitives behind the named slot below (no image exists).
//   Fidelity: documented — Aliens (1986), the smartgunners (Vasquez, Drake) carry the M56 at the hip on a harness
//   with an articulated arm and a sight; adapted — a side-view simplification (strap, hip plate, two-segment arm),
//   proportions not certified; to define — the final art of the slot, the head-mounted sight.

export const M56_HARNESS_SLOT_V188 = 'weapon.m56-smartgun.harness.v188';

export const HELD_GRIP_STYLES_V188 = Object.freeze({
  schema: 188, status: 'PROPOSÉ',
  oneHand: Object.freeze({ reach: .86, drop: .02, fallbackReach: .3 }),
  hipHarness: Object.freeze({ forward: .09, down: .25, aimLift: .06, hipForward: -.02, hipDown: .31,
    // Source pixel of the M56 art (2172 × 724) under the receiver where the support arm meets the weapon.
    mountPixel: Object.freeze([820, 560]), slot: M56_HARNESS_SLOT_V188, status: 'awaiting-final-art' })
});

const point = (x, y) => ({ x, y });
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;

/** The grip style of a held profile: 'one-hand' (pistols), 'hip-harness' (M56 smartgun) or null (unchanged). */
export function heldGripStyleV188(profile) {
  if (!profile) return null;
  if (profile.type === 'pistol' && profile.handedness === 'one') return 'one-hand';
  if (profile.type === 'heavy' && profile.canonicalName === 'M56 Smartgun') return 'hip-harness';
  return null;
}

/** Q-M8: the grip at the end of the extended near arm, on the line of aim, a little under it. */
export function oneHandGripV188(geometry, vector) {
  const rules = HELD_GRIP_STYLES_V188.oneHand, lengths = geometry.nearLengths;
  const arm = lengths?.upper > 0 && lengths?.fore > 0 ? (lengths.upper + lengths.fore) * rules.reach : geometry.standingHeight * rules.fallbackReach;
  return point(geometry.shoulder.x + vector.x * arm, geometry.shoulder.y + vector.y * arm + geometry.standingHeight * rules.drop);
}

/** Q-M7: the rear grip low at the hip; the aim lifts or lowers it a little (the weapon turns about the grip). */
export function hipHarnessGripV188(geometry, vector) {
  const rules = HELD_GRIP_STYLES_V188.hipHarness, H = geometry.standingHeight;
  return point(geometry.shoulder.x + geometry.facing * H * rules.forward, geometry.shoulder.y + H * (rules.down + vector.y * rules.aimLift));
}

/** The body end of the harness (hip plate), attached to the body, not to the weapon. */
export function hipHarnessAnchorV188(geometry) {
  const rules = HELD_GRIP_STYLES_V188.hipHarness, H = geometry.standingHeight;
  return point(geometry.shoulder.x + geometry.facing * H * rules.hipForward, geometry.shoulder.y + H * rules.hipDown);
}

/** Canvas placeholder of slot `weapon.m56-smartgun.harness.v188`: chest strap, hip plate, articulated arm to the
 * weapon mount. Drawn under the weapon (the caller draws the weapon after it). Never throws. */
export function drawHipHarnessV188(ctx, pose) {
  const harness = pose?.harnessV188;
  if (!harness || !ctx?.save || typeof ctx.beginPath !== 'function') return false;
  const { hip, mount, strapFrom } = harness, H = finite(pose.standingHeight, 92), f = pose.facing < 0 ? -1 : 1;
  if (![hip, mount].every(value => Number.isFinite(value?.x) && Number.isFinite(value?.y))) return false;
  const dx = mount.x - hip.x, dy = mount.y - hip.y, length = Math.hypot(dx, dy) || 1;
  // Elbow of the support arm: below the hip-to-mount line, toward the back of the gunner.
  const elbow = point(hip.x + dx * .5 - f * Math.abs(dy / length) * length * .2, hip.y + dy * .5 + Math.abs(dx / length) * length * .32);
  ctx.save();
  try {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (strapFrom) { ctx.strokeStyle = '#33362d'; ctx.lineWidth = Math.max(2, H * .045);
      ctx.beginPath(); ctx.moveTo(strapFrom.x, strapFrom.y); ctx.lineTo(hip.x, hip.y); ctx.stroke(); }
    ctx.fillStyle = '#2b2d29'; ctx.strokeStyle = '#5d6158'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.rect(hip.x - H * .05, hip.y - H * .035, H * .1, H * .07); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#1f201d'; ctx.lineWidth = Math.max(2, H * .04);
    ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(mount.x, mount.y); ctx.stroke();
    ctx.strokeStyle = '#7b8076'; ctx.lineWidth = Math.max(1, H * .012);
    ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(mount.x, mount.y); ctx.stroke();
    ctx.fillStyle = '#6b6f66';
    for (const joint of [hip, elbow, mount]) { ctx.beginPath(); ctx.arc(joint.x, joint.y, Math.max(1.5, H * .022), 0, Math.PI * 2); ctx.fill(); }
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

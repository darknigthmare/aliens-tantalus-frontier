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
//   proportions not certified; to define — the final art of the slot.
// - Q-M9 (owner decision of 2026-11-29) « head-mounted sight »: the smartgunner's articulated eyepiece, worn whenever the
//   M56 is held (Sanaa Doyle's rig, the player in mission) or equipped (the player in the hub, where no weapon is held: the
//   eyepiece is swung up above the brow). A headband mount at the ear, a two-segment arm, the eyepiece in front of the
//   near eye, lowered while aiming. Canvas primitives behind the named slot `weapon.m56-smartgun.head-sight.v188` (no image
//   exists). Fidelity: documented — Aliens (1986), Vasquez and Drake wear a head-mounted targeting sight with an eyepiece
//   on an articulated arm, linked to the M56; adapted — a side-view simplification (mount, two segments, eyepiece, amber
//   lens), sizes [PROPOSÉ] from the head's own ear-to-nose span; to define — the final art of the slot, its cable to the
//   harness. Presentation only: aim, accuracy, statistics and saves are unchanged; the squad switch-off path draws nothing.

export const M56_HARNESS_SLOT_V188 = 'weapon.m56-smartgun.harness.v188';
export const M56_HEAD_SIGHT_SLOT_V188 = 'weapon.m56-smartgun.head-sight.v188';

export const HELD_GRIP_STYLES_V188 = Object.freeze({
  schema: 188, status: 'PROPOSÉ',
  oneHand: Object.freeze({ reach: .86, drop: .02, fallbackReach: .3 }),
  hipHarness: Object.freeze({ forward: .09, down: .25, aimLift: .06, hipForward: .045, hipDown: .19,
    // Source pixel of the M56 art (2172 × 724) under the receiver where the support arm meets the weapon.
    mountPixel: Object.freeze([880, 430]), slot: M56_HARNESS_SLOT_V188, status: 'awaiting-final-art' }),
  // Q-M9: points in the head frame (a: ear → nose, in ear-to-nose spans; b: down, same unit) [PROPOSÉ].
  headSight: Object.freeze({ slot: M56_HEAD_SIGHT_SLOT_V188, status: 'awaiting-final-art',
    mount: Object.freeze([-.05, -.42]), elbow: Object.freeze([.42, -.62]), eyepiece: Object.freeze([1.0, -.34]),
    raisedElbow: Object.freeze([.12, -1.18]), raisedEyepiece: Object.freeze([.62, -1.34]), lens: .12 })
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

/**
 * Where the trigger hand carries a weapon, from the near shoulder, in units of a body 252 high (owner request 2026-12-23:
 * weapons held naturally, clear of the chest). It follows the art of each weapon: its stock sits in the shoulder, its
 * barrel just under the shoulder line. A rocket tube rests on the shoulder; a rotary or stockless heavy weapon hangs at
 * the hip; a bow is held out at arm's length. Null keeps the former neutral hand.
 */
export function heldCarryV188(profile, scale, standingHeight) {
  if (!profile?.gripPivot || !(scale > 0) || !(standingHeight > 0)) return null;
  const unit = scale * 252 / standingHeight, [left, top, right] = profile.alphaBounds, grip = { x: profile.gripPivot.x * profile.sourceWidth, y: profile.gripPivot.y * profile.sourceHeight };
  const rear = (profile.sourceFacing < 0 ? right - grip.x : grip.x - left) * unit;
  const above = (grip.y - profile.muzzlePivot.y * profile.sourceHeight) * unit, height = (grip.y - top) * unit;
  const at = value => ({ ...value, unit: standingHeight / 252 }), clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  switch (profile.type) {
    case 'bow': return at({ forward: 47, down: 2 });
    case 'throwable': return at({ forward: 34, down: 26 });
    case 'melee': return profile.handedness === 'two' ? at({ forward: 26, down: 40 }) : at({ forward: 36, down: 34 });
    case 'tool': return at({ forward: 34, down: 30 });
    case 'pistol': return null;
    default:
  }
  if (profile.type === 'launcher' && height > 55) return at({ forward: 36, down: clamp(above - 10, 12, 30) });
  if (profile.type === 'heavy' && rear < 50) return at({ forward: 32, down: 36 });
  return at({ forward: clamp(rear + 5, 32, 48), down: clamp(above + 6, 16, 32) });
}

/** The carried hand turns about the shoulder with the line of aim; half as much downwards, or the elbow would be pushed
 * up behind the back. */
export function turnedGripV188(shoulder, carry, turn, facing) {
  const angle = Math.atan2(Math.sin(turn), Math.cos(turn)); turn = angle * facing > 0 ? angle * .5 : angle;
  const unit = carry.unit || 1, x = facing * carry.forward * unit, y = carry.down * unit, c = Math.cos(turn), s = Math.sin(turn);
  return point(shoulder.x + c * x - s * y, shoulder.y + s * x + c * y);
}

/** An axe, a jack or a staff is carried slanting upwards, a blade a little raised; nothing that shoots is tilted. */
export function heldRestTiltV188(profile) {
  if (profile?.type !== 'melee') return 0;
  return profile.sizeAxis === 'height' ? .95 : profile.handedness === 'two' ? .3 : .35;
}

/** Q-M8: the grip at the end of the extended near arm, on the line of aim, a little under it. */
export function oneHandGripV188(geometry, vector) {
  const rules = HELD_GRIP_STYLES_V188.oneHand, lengths = geometry.nearLengths;
  const arm = lengths?.upper > 0 && lengths?.fore > 0 ? (lengths.upper + lengths.fore) * rules.reach : geometry.standingHeight * rules.fallbackReach;
  // Aimed at the ground, the arm stays half as low as the line of fire: the hand is ahead of the knees, not on the boots.
  const f = geometry.facing < 0 ? -1 : 1, down = Math.max(0, Math.atan2(vector.y, vector.x * f)), turn = down > 0 ? down * .5 : 0;
  const x = turn ? f * Math.cos(turn) : vector.x, y = turn ? Math.sin(turn) : vector.y;
  return point(geometry.shoulder.x + x * arm, geometry.shoulder.y + y * arm + geometry.standingHeight * rules.drop);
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
  // The arm folds once, under the weapon and ahead of the hip: two sprung tubes, as thick as a wrist at most.
  const elbow = point(hip.x + dx * .62 + f * H * .03, Math.max(hip.y, mount.y) + H * .06 + Math.abs(dy / length) * H * .01);
  const metal = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient?.(x0, y0, x1, y1); if (!g?.addColorStop) return '#4b4f48';
    g.addColorStop(0, '#8b9085'); g.addColorStop(.35, '#565a52'); g.addColorStop(1, '#1d1f1b'); return g; };
  const tube = (a, b, w0, w1) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; let nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; if (ny > 0) { nx = -nx; ny = -ny; }
    ctx.fillStyle = metal(a.x + nx * w0, a.y + ny * w0, a.x - nx * w0, a.y - ny * w0); ctx.strokeStyle = '#12140f'; ctx.lineWidth = Math.max(.6, H * .006);
    ctx.beginPath(); ctx.moveTo(a.x + nx * w0, a.y + ny * w0); ctx.lineTo(b.x + nx * w1, b.y + ny * w1); ctx.lineTo(b.x - nx * w1, b.y - ny * w1); ctx.lineTo(a.x - nx * w0, a.y - ny * w0); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const pin = (at, r) => { ctx.fillStyle = metal(at.x, at.y - r, at.x, at.y + r); ctx.strokeStyle = '#12140f'; ctx.beginPath(); ctx.arc(at.x, at.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };
  ctx.save();
  try {
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    if (strapFrom) { // webbing over the chest: dark edge, olive cloth, its stitching
      const cx = (strapFrom.x + hip.x) / 2 + f * H * .035, cy = (strapFrom.y + hip.y) / 2;
      for (const [style, width] of [['#1a1d15', .034], ['#4a4f38', .025], ['#5f6549', .006]]) { ctx.strokeStyle = style; ctx.lineWidth = Math.max(.6, H * width);
        ctx.beginPath(); ctx.moveTo(strapFrom.x, strapFrom.y); ctx.quadraticCurveTo?.(cx, cy, hip.x, hip.y); ctx.stroke(); }
    }
    ctx.fillStyle = metal(hip.x, hip.y - H * .03, hip.x, hip.y + H * .03); ctx.strokeStyle = '#12140f'; ctx.lineWidth = Math.max(.6, H * .006);
    ctx.beginPath(); ctx.rect(hip.x - H * .032, hip.y - H * .026, H * .064, H * .052); ctx.fill(); ctx.stroke();
    tube(hip, elbow, H * .013, H * .010); tube(elbow, mount, H * .011, H * .008);
    pin(hip, H * .013); pin(elbow, H * .014); pin(mount, H * .010);
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

/** Q-M9: true for a held profile that carries the smartgun sight (the M56 on its harness). */
export const smartgunHeadSightProfileV188 = profile => heldGripStyleV188(profile) === 'hip-harness';

/** Q-M9: the sight's points from a head's ear and nose (world space) and its facing; null when the head is degenerate. */
export function smartgunHeadSightGeometryV188(head, { raised = false } = {}) {
  const ear = head?.ear, nose = head?.nose;
  if (![ear, nose].every(value => Number.isFinite(value?.x) && Number.isFinite(value?.y))) return null;
  const unit = Math.hypot(nose.x - ear.x, nose.y - ear.y);
  if (!(unit > 1e-6)) return null;
  const f = head.facing < 0 ? -1 : 1, u = { x: (nose.x - ear.x) / unit, y: (nose.y - ear.y) / unit }, v = { x: -u.y * f, y: u.x * f };
  const at = ([a, b]) => point(ear.x + (u.x * a + v.x * b) * unit, ear.y + (u.y * a + v.y * b) * unit);
  const rules = HELD_GRIP_STYLES_V188.headSight;
  return Object.freeze({ slot: rules.slot, status: rules.status, raised: Boolean(raised), facing: f, unit,
    mount: at(rules.mount), elbow: at(raised ? rules.raisedElbow : rules.elbow), eyepiece: at(raised ? rules.raisedEyepiece : rules.eyepiece),
    eye: at([.7, -.28]) });
}

/** Q-M9: ear and nose of the drawn bare head of a V126 modular render (`render.layers`), with the rig's head parts. */
export function smartgunHeadFromRenderV188(render, headParts) {
  const layer = (render?.layers || []).find(entry => entry?.id === 'bare-head' && entry.matrix);
  const part = layer && headParts?.[layer.part === 'bare-head-upright' ? 'upright' : 'forward'];
  if (!part?.ear || !part.nose) return null;
  const m = layer.matrix, map = p => point(m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f);
  return { ear: map(part.ear), nose: map(part.nose), facing: render.facing < 0 ? -1 : 1 };
}

/** Canvas placeholder of slot `weapon.m56-smartgun.head-sight.v188`: headband mount, articulated arm, eyepiece and lens.
 * Drawn over the head. Never throws; returns false when nothing could be drawn. */
export function drawSmartgunHeadSightV188(ctx, sight) {
  if (!sight || !ctx?.save || typeof ctx.beginPath !== 'function') return false;
  const { mount, elbow, eyepiece, unit, facing } = sight;
  if (![mount, elbow, eyepiece].every(value => Number.isFinite(value?.x) && Number.isFinite(value?.y))) return false;
  const lens = unit * HELD_GRIP_STYLES_V188.headSight.lens;
  ctx.save();
  try {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Headband mount over the ear.
    ctx.fillStyle = '#262823'; ctx.strokeStyle = '#5d6158'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(mount.x, mount.y, Math.max(1.2, unit * .15), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Two-segment arm, dark with a light edge (as the harness arm).
    ctx.strokeStyle = '#1f201d'; ctx.lineWidth = Math.max(1.6, unit * .09);
    ctx.beginPath(); ctx.moveTo(mount.x, mount.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(eyepiece.x, eyepiece.y); ctx.stroke();
    ctx.strokeStyle = '#7b8076'; ctx.lineWidth = Math.max(.6, unit * .04);
    ctx.beginPath(); ctx.moveTo(mount.x, mount.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(eyepiece.x, eyepiece.y); ctx.stroke();
    ctx.fillStyle = '#6b6f66'; ctx.beginPath(); ctx.arc(elbow.x, elbow.y, Math.max(1, unit * .09), 0, Math.PI * 2); ctx.fill();
    // Eyepiece housing and its amber lens, toward the face.
    ctx.fillStyle = '#2b2d29'; ctx.strokeStyle = '#5d6158';
    ctx.beginPath(); ctx.arc(eyepiece.x, eyepiece.y, Math.max(1.8, lens * 1.45), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sight.raised ? '#7a5a22' : '#f0a030';
    ctx.beginPath(); ctx.arc(eyepiece.x - facing * lens * .35, eyepiece.y, Math.max(1, lens), 0, Math.PI * 2); ctx.fill();
    return true;
  } catch { return false; } finally { ctx.restore(); }
}

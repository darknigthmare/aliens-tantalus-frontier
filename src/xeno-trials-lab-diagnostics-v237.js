import { getXenoTrialsFighterV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_ARENA_V105, getXenoTrialsBodyBoundsV105,
  getXenoTrialsBodyGapV105 } from './xeno-trials-geometry-v105.js';
import { getXenoTrialsHurtBoundsV207, getXenoTrialsStrikeBandV207 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsAttackV147, getXenoTrialsAttackStyleV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsActiveStrikeV210 } from './xeno-trials-super-kits-v210.js';
import { XENO_TRIALS_ATTACKS_V96 } from './xeno-trials-combat-contract-v186.js';
import { hasXenoTrialsGrappleV153 } from './xeno-trials-grapple-v153.js';
import { XENO_TRIALS_GROUND_GRAB_KIND_V212 } from './xeno-trials-grapple-v212.js';
import { XENO_TRIALS_RIPOSTE_KIND_V208 } from './xeno-trials-ripostes-v208.js';
import { XENO_TRIALS_AIR_HIT_V211 } from './xeno-trials-defense-v211.js';

/** Training presentation only. The runtime owns the sandbox admission/toggle.
 * A projected melee band is the native reach/gap predicate, not a pixel-perfect
 * silhouette or a promise of damage. Guard, parry and later movement still use
 * the engine. Paired grabs, cones and explosions are deliberately not replaced
 * with generic rectangles. No simulation object or attack spec is changed.
 */
export const XENO_TRIALS_LAB_DIAGNOSTICS_V237 = Object.freeze({ version: 237, stepHz: 120,
  readOnly: true, rewardEligible: false, canonExact: false,
  legend: Object.freeze([
    Object.freeze({ kind: 'body', label: 'Corps', color: '#8bd8ed', dash: Object.freeze([6, 3]) }),
    Object.freeze({ kind: 'hurt', label: 'Zone vulnérable', color: '#a9e994', dash: Object.freeze([]) }),
    Object.freeze({ kind: 'strike', label: 'Portée de contact', color: '#ffd78a', dash: Object.freeze([2, 2]) }),
    Object.freeze({ kind: 'projectile', label: 'Trajectoire et marge de contact', color: '#f5a5cc', dash: Object.freeze([1, 3]) })
  ]) });
const STEP = 1 / 120;
const copy = value => JSON.parse(JSON.stringify(value));
const finiteBody = actor => actor && getXenoTrialsFighterV96(actor.id)
  && [actor.x, actor.y, actor.vy, actor.hp, actor.facing].every(Number.isFinite);
const bounds = box => ({ left: box.left, right: box.right, bottom: box.bottom, top: box.top });
const instance = actor => actor.instanceIdV232 || actor.instanceIdV180 || actor.side;

// Use the same repeated binary addition as fighterStep. A .25-second startup
// reaches its actual threshold on tick31; ceil(.25*120) would mislabel tick30.
function nativeFrames(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > 60) return null;
  let age = 0, frames = 0;
  while (age < seconds) { age += STEP; frames++; }
  return frames;
}
function attackView(match, fighter, target) {
  const attack = fighter.attack;
  if (!attack) return null;
  const definition = getXenoTrialsFighterV96(fighter.id);
  const base = getXenoTrialsAttackV147(definition, attack.kind, XENO_TRIALS_ATTACKS_V96[attack.kind]);
  if (!base || ![attack.age, base.startup, base.active, base.recovery, base.reach].every(Number.isFinite))
    return { kind: attack.kind, supported: false, reason: 'unknown-native-spec', shape: null };
  const spec = getXenoTrialsActiveStrikeV210(base, attack.age);
  const style = getXenoTrialsAttackStyleV147(definition, attack.kind);
  const startupFrames = nativeFrames(base.startup), endActiveFrames = nativeFrames(base.startup + base.active);
  const totalFrames = nativeFrames(base.startup + base.active + base.recovery);
  let reason = null;
  if (attack.kind === XENO_TRIALS_GROUND_GRAB_KIND_V212
    || attack.kind === 'special' && hasXenoTrialsGrappleV153(definition)) reason = 'paired-grapple';
  else if (attack.kind === XENO_TRIALS_RIPOSTE_KIND_V208) reason = 'target-bound-riposte';
  else if (spec.projectileStyleV211 || ['special', 'super'].includes(attack.kind)
    && ['acid', 'pulse', 'ground-wave', 'acid-cluster', 'aimed-acid'].includes(style)) reason = 'projectile-emission';
  else if (spec.detonationV210 || ['special', 'super'].includes(attack.kind) && style === 'detonation') reason = 'radial-detonation';
  else if (['special', 'super'].includes(attack.kind) && style === 'flame') reason = 'flame-cone';
  const body = getXenoTrialsBodyBoundsV105(fighter), hurt = getXenoTrialsHurtBoundsV207(target);
  const band = getXenoTrialsStrikeBandV207(body, spec), facing = attack.facing < 0 ? -1 : 1;
  const reach = spec.reach * definition.reach;
  const edge = facing > 0 ? body.right + reach : body.left - reach;
  const shape = reason ? null : { left: Math.min(body.center, edge), right: Math.max(body.center, edge),
    bottom: band.bottom, top: band.top };
  const inFront = (hurt.center - body.center) * facing >= 0;
  const horizontalGap = getXenoTrialsBodyGapV105(fighter, target, facing);
  const verticalOverlap = band.bottom <= hurt.top && hurt.bottom <= band.top;
  const targetGate = !(attack.kind === 'anti-air' && target.y <= 0 || spec.groundedTargetV208 && target.y > 0
    || attack.kind === XENO_TRIALS_AIR_HIT_V211 && fighter.y === 0);
  const phase = attack.age < spec.startup ? 'startup' : attack.age < spec.startup + spec.active ? 'active' : 'recovery';
  return { id: attack.id, kind: attack.kind, age: attack.age, frame: Math.round(attack.age * 120), phase,
    startupFrames, activeFrames: endActiveFrames - startupFrames, recoveryFrames: totalFrames - endActiveFrames,
    totalFrames, supported: !reason, reason, facing, reach, band: { ...band }, shape,
    consumed: attack.hit === true, emitted: attack.emitted === true,
    contact: { targetId: target.id, targetInstanceId: instance(target), inFront, horizontalGap,
      withinReach: horizontalGap <= reach, verticalOverlap, targetGate,
      geometryMatches: !reason && inFront && horizontalGap <= reach && verticalOverlap && targetGate,
      windowOpen: phase === 'active', alreadyConsumed: attack.hit === true,
      // State at this observation, not a prediction of the next frame's motion.
      availableNow: !reason && match.phase === 'active' && !match.paused && target.hp > 0
        && phase === 'active' && !attack.hit && inFront && horizontalGap <= reach && verticalOverlap && targetGate } };
}

function projectileView(projectile, actors) {
  if (!projectile || ![projectile.x, projectile.y, projectile.life, projectile.direction].every(Number.isFinite)
    || projectile.life <= 0) return null;
  const radius = projectile.signatureIdV147 ? projectile.radiusV147 : 0;
  if (!Number.isFinite(radius) || radius < 0) return { id: projectile.id, supported: false, reason: 'unknown-native-radius' };
  const travel = Math.min(STEP, projectile.life), vx = projectile.vx ?? projectile.direction * 560, vy = projectile.vy || 0;
  if (![vx, vy].every(Number.isFinite)) return null;
  const marginX = projectile.signatureIdV147 ? radius : 9, marginY = projectile.signatureIdV147 ? radius : 0;
  const end = { x: projectile.x + vx * travel, y: projectile.y + vy * travel };
  const groundClipped = end.y < 0 && projectile.y >= 0;
  if (groundClipped) {
    const fraction = projectile.y / (projectile.y - end.y);
    end.x = projectile.x + (end.x - projectile.x) * fraction; end.y = 0;
  }
  return { id: projectile.id, owner: projectile.owner, supported: true,
    method: projectile.signatureIdV147 ? 'segment-expanded-hurt-aabb' : 'horizontal-sweep-current-y',
    position: { x: projectile.x, y: projectile.y },
    next: end, groundClipped, marginX, marginY,
    // Native radius expands an AABB on both axes. Drawing a circle as a
    // supposedly exact collision shape would misrepresent its corner contacts.
    targets: actors.filter(actor => actor.side !== projectile.owner && actor.hp > 0).map(actor => {
      const hurt = getXenoTrialsHurtBoundsV207(actor);
      return { instanceId: instance(actor), box: { left: hurt.left - marginX, right: hurt.right + marginX,
        bottom: hurt.bottom - marginY, top: hurt.top + marginY } };
    }), forecastIncludesTargetMotion: false };
}

export function getXenoTrialsLabDiagnosticsV237(match) {
  if (!match || match.version !== 96 || !Number.isSafeInteger(match.tick) || !Array.isArray(match.fighters)
    || match.fighters.length !== 2 || match.fighters.some(actor => !finiteBody(actor))
    || match.hordeV180 || match.operationV188 || match.tagV232) return null;
  const actors = match.fighters.map((actor, index) => ({ id: actor.id, variant: actor.variant,
    side: actor.side, instanceId: instance(actor), hp: actor.hp, alive: actor.hp > 0,
    body: bounds(getXenoTrialsBodyBoundsV105(actor)), hurt: bounds(getXenoTrialsHurtBoundsV207(actor)),
    crouched: actor.movesetV207?.low === true, airborne: actor.y > 0,
    attack: attackView(match, actor, match.fighters[1 - index]) }));
  return copy({ ...XENO_TRIALS_LAB_DIAGNOSTICS_V237, tick: match.tick, floor: XENO_TRIALS_ARENA_V105.floor,
    actors, projectiles: (match.projectiles || []).map(projectile => projectileView(projectile, match.fighters)).filter(Boolean),
    lastContacts: (match.events || []).filter(event => ['hit', 'block', 'guard-break', 'parry-v208'].includes(event.type)).slice(-4),
    limitations: ['authored-bounds-not-pixel-anatomy', 'contact-geometry-does-not-guarantee-damage',
      'paired-grabs-flame-cones-radial-detonations-and-residue-not-drawn', 'projectile-forecast-excludes-target-motion'] });
}

/** Caller applies the native camera transform. Preserve Canvas state; geometry
 * is already in native world units with height above the shared collision floor.
 * Returns drawn primitive count for presentation receipts, never gameplay data.
 */
export function drawXenoTrialsLabDiagnosticsV237(context, view, options = {}) {
  if (!context?.save || !context.restore || !context.strokeRect || view?.version !== 237) return 0;
  const floor = Number.isFinite(options.floor) ? options.floor : view.floor;
  if (!Number.isFinite(floor)) return 0;
  let drawn = 0;
  const rectangle = (box, color, dash = []) => {
    if (!box || !Object.values(box).every(Number.isFinite)) return;
    context.strokeStyle = color; context.setLineDash?.(dash);
    context.strokeRect(box.left, floor - box.top, box.right - box.left, box.top - box.bottom); drawn++;
  };
  context.save();
  try {
    context.globalAlpha = .92; context.lineWidth = 1.5;
    for (const actor of view.actors) {
      rectangle(actor.body, '#8bd8ed', [6, 3]); rectangle(actor.hurt, '#a9e994');
      if (actor.attack?.shape) rectangle(actor.attack.shape, actor.attack.phase === 'active' ? '#ffd78a' : '#d9bac0',
        actor.attack.consumed ? [1, 4] : actor.attack.phase === 'active' ? [2, 2] : [5, 4]);
    }
    for (const projectile of view.projectiles) {
      if (!projectile.supported) continue;
      for (const target of projectile.targets) rectangle(target.box, '#f5a5cc', [1, 3]);
      context.strokeStyle = '#f5a5cc'; context.setLineDash?.([]); context.beginPath();
      const { position, next } = projectile;
      context.moveTo(position.x - 3, floor - position.y); context.lineTo(position.x + 3, floor - position.y);
      context.moveTo(position.x, floor - position.y - 3); context.lineTo(position.x, floor - position.y + 3);
      context.moveTo(position.x, floor - position.y); context.lineTo(next.x, floor - next.y); context.stroke(); drawn++;
    }
  } finally { context.restore(); }
  return drawn;
}

import { resolveSpriteDrawableV134 } from './sprite-alpha-policy-v134.js';
import { getEnemyStaticPoseV96 as getEnemyUserCasteV87, getEnemyStaticPoseRangedBehaviorV96 as getEnemyStaticPoseRangedBehaviorV95, sanitizeEnemyStaticPoseStateV96 as sanitizeEnemyStaticPoseStateV95 } from './enemy-static-poses-v96.js';
import { requestEnemyImportAnimationV107, drawEnemyImportAnimationV107 } from './enemy-import-animation-v107.js';
import { resolveHumanPoseGeometryV133 } from './human-visual-contract-v133.js';
import { createEnemyDistanceGaitTrackerV141 } from './enemy-distance-gait-v141.js';
import { getXenoReferenceAnimationV252, requestXenoReferenceAnimationV252, createXenoReferenceMotionTrackerV252,
  sampleXenoReferenceFrameV252, drawXenoReferenceFrameV252, getXenoReferenceAnimationEnvelopeV252,
  requestXenoReferenceSheetV253 } from './xeno-reference-animation-v252.js';
import { getXenoReferenceActionsV253, getXenoLabFlightV253, sampleXenoLabActionV253, sampleXenoReferenceActionV253,
  drawXenoReferenceActionV253 } from './xeno-reference-actions-v253.js';

const observeEnemyGaitV141 = createEnemyDistanceGaitTrackerV141();
const observeReferenceMotionV252 = createXenoReferenceMotionTrackerV252();

const clampV95 = (value, low, high) => Math.max(low, Math.min(high, value));
const overlapV95 = (a, b) => a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const blockersV95 = engine => [...(engine.walls || []), ...(engine.platforms || []),
  ...(engine.covers || []).filter(cover => !cover.destroyed),
  ...(engine.closedDoorColliders?.() || (engine.doors || []).filter(door => Number(door.progress || 0) < .85))];

/** A gameplay guard for the admitted Defender only, never a family-name fallback.
 * Consume post-armor damage so armor bypass and the existing minimum hit survive.
 * Direction comes from projectile travel (or a legacy shooter's position), never
 * the impact point: impacts on the body do not establish the shot's origin. */
export function resolveDefenderGuardDamageV95(enemy, damage, source = {}) {
  if (!['pose-v95-user-xeno-defender', 'pose-v110-afe-synth-containment'].includes(enemy?.profileId) || !enemy.alive
    || enemy.dormant || enemy.ventTransit || enemy.attacking || enemy.pendingMelee
    || Number(enemy.attackAnimationClock) > 0 || Number(enemy.attackWindupClock) > 0
    || Number(enemy.staggerClock) > 0 || Math.abs(Number(enemy.vy) || 0) > 1) return damage;
  const definition = getEnemyUserCasteV87(enemy.profileId);
  const guard = definition?.defenderGuardV95 || definition?.containmentGuardV110;
  if (!guard || !Number.isFinite(damage) || damage <= 0) return damage;
  // Family is authoritative when supplied; plain lab bullets have no family.
  const ballistic = source.family ? ['ballistic', 'smart', 'smartgun', 'sentry', 'silent'].includes(source.family)
    : ['bullet', 'rifle', 'smartgun', 'apc-turret'].includes(source.kind);
  if (!ballistic || Number(source.splash) > 0 || source.kind === 'explosive-splash'
    || ['burn', 'blast', 'stun', 'ionized', 'corroded', 'frozen', 'contaminated'].includes(source.status)) return damage;
  let towardSourceX, towardSourceY;
  if (Number.isFinite(source.vx) && Number.isFinite(source.vy) && Math.hypot(source.vx, source.vy) > 0) {
    towardSourceX = -source.vx; towardSourceY = -source.vy;
  } else if (Number.isFinite(source.owner?.x) && Number.isFinite(source.owner?.y)) {
    towardSourceX = source.owner.x + (Number(source.owner.w) || 0) / 2 - enemy.x - enemy.w / 2;
    towardSourceY = source.owner.y + (Number(source.owner.h) || 0) / 2 - enemy.y - enemy.h / 2;
  } else return damage;
  const length = Math.hypot(towardSourceX, towardSourceY);
  if (!length || towardSourceX * (enemy.facing === -1 ? -1 : 1) / length < guard.minimumFrontDot) return damage;
  return Math.max(1, damage * guard.residualDamageMultiplier);
}

/** Native alpha bounds are right/bottom-exclusive and use the exact draw transform. */
export function getUserPoseVisibleBoundsV95(enemy, facing = enemy?.facing, tucked = Number.isFinite(enemy?.openWingCenterV253)) {
  const d = getEnemyUserCasteV87(enemy?.profileId, enemy?.visualStateV95);
  if (!d) return { x: enemy.x, y: enemy.y, w: enemy.w, h: enemy.h };
  const human = resolveHumanPoseGeometryV133({ actor: { ...enemy, facing }, definition: d });
  if (human) return { x: human.visible.x, y: human.visible.y, w: human.visible.width, h: human.visible.height };
  const [left, top, right, bottom] = d.alphaBounds || [0, 0, d.sourceWidth, d.sourceHeight];
  const scale = (facing === -1 ? -1 : 1) * (d.sourceFacing === -1 ? -1 : 1);
  const x1 = (left / d.sourceWidth - d.pivot.x) * d.renderWidth * scale;
  const x2 = (right / d.sourceWidth - d.pivot.x) * d.renderWidth * scale;
  const source = { x: enemy.x + enemy.w / 2 + Math.min(x1, x2),
    y: enemy.y + enemy.h * (d.groundContact === false ? .5 : 1) + (top / d.sourceHeight - d.pivot.y) * d.renderHeight,
    w: Math.abs(x2 - x1), h: (bottom - top) / d.sourceHeight * d.renderHeight };
  const motion = getXenoReferenceAnimationEnvelopeV252(d,{x:enemy.x + enemy.w / 2,
    y:enemy.y + enemy.h * (d.groundContact === false ? .5 : 1),facing});
  if (!motion) return source;
  const folded = tucked && getXenoLabFlightV253(d);
  const radius = ((folded || getXenoReferenceActionsV253(d))?.extent || 0) * d.targetOpaqueHeight;
  const center = enemy.x + enemy.w/2;
  const x = folded ? center-radius : Math.min(source.x,motion.left,center-radius);
  const wingRight = folded ? center+radius : Math.max(source.x+source.w,motion.right,center+radius);
  const y = Math.min(source.y,motion.top);
  return {x,y,w:wingRight-x,h:Math.max(source.y + source.h,motion.bottom) - y};
}

/** Water specimens and the reviewed reference flyers fit both facing directions. */
export function getUserPoseHabitatLimitsV95(enemy, volume) {
  if (!volume) return null;
  let left = 0, top = 0, right = enemy.w, bottom = enemy.h;
  const definition = getEnemyUserCasteV87(enemy?.profileId);
  if (definition?.locomotion === 'aquatic' || definition?.visualRevision === 251 && definition.locomotion === 'flying') {
    for (const facing of [-1, 1]) {
      const visible = getUserPoseVisibleBoundsV95({ ...enemy, x: 0, y: 0 }, facing,Boolean(volume.foldWings));
      left = Math.min(left, visible.x); top = Math.min(top, visible.y);
      right = Math.max(right, visible.x + visible.w); bottom = Math.max(bottom, visible.y + visible.h);
    }
  }
  const limits = { minX: volume.x - left, maxX: volume.x + volume.w - right,
    minY: volume.y - top, maxY: volume.y + volume.h - bottom };
  return limits.minX <= limits.maxX && limits.minY <= limits.maxY ? limits : null;
}

export function isUserPoseInsideHabitatV95(enemy, volume) {
  const limits = getUserPoseHabitatLimitsV95(enemy, volume);
  return Boolean(limits && enemy.x >= limits.minX && enemy.x <= limits.maxX
    && enemy.y >= limits.minY && enemy.y <= limits.maxY);
}

// Keep the full span in open air. At a wall, remember the closest safe
// wide-stance pivot for the few frames before the narrow poses have decoded.
// Derived again on spawn/restore. Neither the save nor the hit box changes.
function fitLabWingsV253(enemy,volume) {
  if (!volume.foldWings) return;
  const wide = getUserPoseHabitatLimitsV95(enemy,{...volume,foldWings:false});
  const x = wide && clampV95(enemy.x,wide.minX,wide.maxX);
  enemy.openWingCenterV253 = wide && x !== enemy.x ? x + enemy.w/2 : null;
}

/** Spawn/legacy-save repair only; normal movement still sweeps instead of teleporting. */
export function confineUserPoseToHabitatV95(enemy, volume) {
  const limits = getUserPoseHabitatLimitsV95(enemy, volume);
  if (!limits) return false;
  enemy.x = clampV95(enemy.x, limits.minX, limits.maxX);
  enemy.y = clampV95(enemy.y, limits.minY, limits.maxY);
  fitLabWingsV253(enemy,volume);
  return true;
}

/** Real volumes only: aquatic specimens never acquire an implicit dry-land habitat. */
export function getUserPoseHabitatV95(engine, enemy) {
  const definition = getEnemyUserCasteV87(enemy?.profileId);
  if (definition?.locomotion === 'aquatic') return [
    ...(engine.missionLevelRuntime?.aquaticHabitats || []), ...(engine.userPoseAquaticHabitatsV95 || [])
  ].find(volume => volume.kind === 'water' && volume.active === true && volume.id === enemy.habitatIdV95
    && getUserPoseHabitatLimitsV95(enemy, volume)) || null;
  if (definition?.locomotion !== 'flying') return null;
  const arena = engine.bioforgeLevelV80?.arenaBounds;
  const bounds = arena || { x: 0, y: 0, width: engine.missionLevelBounds?.width || engine.worldWidth || 4096,
    height: engine.missionLevelBounds?.height || engine.groundY || 720 };
  return { id: 'air-v95', active: true, kind: 'air', x: bounds.x || 0, y: bounds.y || 0,
    ...(arena && getXenoLabFlightV253(definition) ? {foldWings:true} : {}),
    w: bounds.w || bounds.width, h: bounds.h || bounds.height };
}

/** Swept, axis-separated 2D movement prevents wall tunnelling and floor snapping. */
export function moveUserPoseWithinHabitatV95(engine, enemy, volume, dx, dy) {
  const limits = getUserPoseHabitatLimitsV95(enemy,volume);
  if (!limits || enemy.x < limits.minX || enemy.x > limits.maxX || enemy.y < limits.minY || enemy.y > limits.maxY) return false;
  const blocks = blockersV95(engine);
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
  for (let index = 0; index < steps; index++) {
    for (const [axis, amount] of [['x', dx / steps], ['y', dy / steps]]) {
      const next = { ...enemy, [axis]: enemy[axis] + amount };
      if (next.x >= limits.minX && next.x <= limits.maxX && next.y >= limits.minY && next.y <= limits.maxY
        && !blocks.some(block => overlapV95(next, block))) enemy[axis] = next[axis];
    }
  }
  fitLabWingsV253(enemy,volume);
  return true;
}

// Follow the openings in the lab's row of catwalks. Aim for the nearest
// clear column to the marine. A flyer already below a lip has to climb
// back over the deck before switching columns. The swept solver still
// owns every step, including the last fraction of a pixel at the edge.
function labFlightAimV253(engine,enemy,volume,target,reach,desiredY) {
  const {minX,maxX,minY,maxY} = getUserPoseHabitatLimitsV95(enemy,volume);
  const y = clampV95(desiredY,minY,maxY);
  const desiredX = clampV95(target.x+(target.w-enemy.w)/2,minX,maxX);
  const decks = (engine.platforms || []).filter(p => p.oneWay && p.x < volume.x+volume.w && p.x+p.w > volume.x);
  const approach = Math.abs(target.x+target.w/2-enemy.x-enemy.w/2) > reach ? desiredX : enemy.x;
  if (!decks.length || decks.every(p => y+enemy.h <= p.y)) return {x:approach,y};
  const clear = x => x >= minX && x <= maxX && !decks.some(p => x < p.x+p.w && x+enemy.w > p.x);
  const openings = [desiredX,minX,maxX,...decks.flatMap(p => [p.x-enemy.w-.25,p.x+p.w+.25])].filter(clear);
  const x = clear(approach) ? approach : openings.sort((a,b) => Math.abs(a-desiredX) - Math.abs(b-desiredX))[0] ?? approach;
  const crossing = decks.filter(p => p.x < Math.max(enemy.x,x)+enemy.w && p.x+p.w > Math.min(enemy.x,x));
  return {x,y:Math.min(y,...crossing.map(p => p.y-enemy.h-.25))};
}

/** Parent identity persists; choosing a fixed visual state is not a transformation. */
export function setUserCasteVisualStateV95(enemy, stateId) {
  const definition = getEnemyUserCasteV87(enemy?.profileId, stateId);
  if (!definition) return false;
  enemy.visualStateV95 = sanitizeEnemyStaticPoseStateV95(enemy.profileId, stateId);
  enemy.visualImageKey = definition.imageKey;
  return true;
}

export function isUserCasteImageReadyV87(image, definition) {
  return Boolean(image?.complete && definition
    && Number(image.naturalWidth || image.width) === definition.sourceWidth
    && Number(image.naturalHeight || image.height) === definition.sourceHeight);
}

/** Exact identity only: reviewed walk atlas when ready, otherwise the original PNG. */
export function drawUserCastePoseV87(ctx, enemy, image, options = {}) {
  const definition = getEnemyUserCasteV87(enemy?.profileId, enemy?.visualStateV95);
  if (!definition || (enemy.alive && !isUserCasteImageReadyV87(image,definition))) return false;
  const folded = Number.isFinite(enemy.openWingCenterV253) && getXenoLabFlightV253(definition);
  const x = folded ? enemy.openWingCenterV253 : enemy.x + enemy.w / 2;
  if (folded && (enemy.alive || Number.isFinite(options.collapseV253))) {
    requestXenoReferenceSheetV253(options.imageStore,folded);
    const reduced = options.reducedMotion;
    const phase = !reduced && options.movementEnabled !== false && Number.isFinite(options.timeSeconds)
      ? Math.floor(Math.max(0,options.timeSeconds) * getXenoReferenceAnimationV252(definition).fps) % 4 : 0;
    const pose = enemy.alive ? sampleXenoLabActionV253(enemy,reduced) || {index:12+phase}
      : sampleXenoReferenceActionV253(enemy,{cue:{state:'ko',progress:options.collapseV253},reducedMotion:reduced});
    if (drawXenoReferenceActionV253(ctx,definition,options.imageStore,pose,{ folded:true,
      x:enemy.x+enemy.w/2, y:enemy.y+enemy.h/2, floor:enemy.groundY, facing:enemy.facing })) return true;
  }
  if (!enemy.alive && Number.isFinite(options.collapseV253)) {
    const cue = { state:'ko',progress:options.collapseV253 };
    const pose = sampleXenoReferenceActionV253(enemy,{cue,reducedMotion:options.reducedMotion});
    return Boolean(drawXenoReferenceActionV253(ctx,definition,options.imageStore,pose,{ x,
      y:enemy.y + enemy.h * (definition.groundContact === false ? .5 : 1),floor:enemy.groundY,facing:enemy.facing }));
  }
  if (!enemy.alive) return false;
  const human = resolveHumanPoseGeometryV133({ actor: enemy, definition });
  enemy.humanVisualV133 = human;
  const reference = getXenoReferenceAnimationV252(definition);
  if (reference) {
    requestXenoReferenceAnimationV252(options.imageStore,definition);
    requestXenoReferenceSheetV253(options.imageStore,getXenoReferenceActionsV253(definition));
    const action = !enemy.dormant && !enemy.ventTransit && sampleXenoLabActionV253(enemy,options.reducedMotion);
    if (drawXenoReferenceActionV253(ctx,definition,options.imageStore,action,{ x,
      y:enemy.y + enemy.h * (definition.groundContact === false ? .5 : 1),facing:enemy.facing })) return true;
    const enabled = options.movementEnabled !== false && !enemy.dormant && !enemy.ventTransit
      && !['staggerClock','hurtClock','v52HurtClock'].some(key => Number(enemy[key]) > 0);
    const motion = observeReferenceMotionV252(enemy,options.timeSeconds,{ context:definition.id,enabled,
      stature:definition.targetOpaqueHeight,stride:reference.stride });
    const frame = sampleXenoReferenceFrameV252(reference,enemy,options.timeSeconds,
      { enabled,reducedMotion:options.reducedMotion,motion,attacking:enemy.attacking || enemy.pendingMelee });
    if (drawXenoReferenceFrameV252(ctx,definition,options.imageStore,frame,{ x,
      y:enemy.y + enemy.h * (definition.groundContact === false ? .5 : 1),facing:enemy.facing })) return true;
  }
  requestEnemyImportAnimationV107(options.imageStore, definition);
  const distanceGait = human ? observeEnemyGaitV141(enemy, options.timeSeconds, {
    context: definition.id, movementEnabled: options.movementEnabled, reducedMotion: options.reducedMotion
  }) : null;
  // A first draw may use the walk atlas's neutral cell before any displacement
  // has been observed. Only the distance state can advance its actual frame.
  const moving = distanceGait ? distanceGait.enabled && Math.abs(Number(enemy.vx) || 0) > 1 : options.movementEnabled !== false && Math.abs(Number(enemy.vx) || 0) > 1 && Math.abs(Number(enemy.vy) || 0) <= 1
    && enemy.grounded !== false && !enemy.dormant && !enemy.ventTransit && !enemy.attacking && !enemy.pendingMelee
    && !['attackAnimationClock', 'attackWindupClock', 'staggerClock', 'hurtClock', 'v52HurtClock'].some(key => Number(enemy[key]) > 0);
  if (drawEnemyImportAnimationV107(ctx, definition, options.imageStore, {
    action: moving ? 'move' : 'idle', timeSeconds: options.timeSeconds, reducedMotion: options.reducedMotion,
    distanceGaitV141: distanceGait,
    ...(human ? { height: human.renderHeight } : {}),
    x: enemy.x + enemy.w / 2, y: enemy.y + enemy.h * (definition.groundContact === false ? .5 : 1), facing: enemy.facing
  })) return true;
  const { renderWidth: w, renderHeight: h, pivot } = human || definition;
  ctx.save();
  // Explicit non-contact art uses its measured body-centre pivot. Historical
  // foot/keel pivots keep their unchanged lower-body anchor.
  ctx.translate(x, enemy.y + enemy.h * (definition.groundContact === false ? .5 : 1));
  // Preserve each PNG's native orientation; its full canvas and pivot stay intact.
  ctx.scale((enemy.facing === -1 ? -1 : 1) * (definition.sourceFacing === -1 ? -1 : 1), 1);
  ctx.drawImage(resolveSpriteDrawableV134(image), -pivot.x * w, -pivot.y * h, w, h);
  ctx.restore();
  return true;
}

/** Shared lab/campaign actor data. Special behaviours are supplied by explicit
 * runtime contracts, never inferred from the actor's biological family. */
export function createUserCasteActorV87(entry, groundY) {
  const d = getEnemyUserCasteV87(entry?.profileId, entry?.visualStateV95);
  if (!d) return null;
  return {
    id: entry.id, profileId: d.id, name: [123, 251].includes(d.visualRevision) ? d.name : d.name + ' — ' + d.work, biology: d.biology,
    ...(d.visualRevision === 251 ? { mechanical: d.mechanical, lineage: d.lineage } : {}),
    visualMode: d.visualMode, animationStatus: d.animationStatus, visualImageKey: d.imageKey,
    ...(d.id.startsWith('pose-v95-') || [103, 105, 106, 110, 111, 112, 113, 116, 118, 123, 251].includes(d.visualRevision) ? { locomotionV95: d.locomotion || 'ground' } : {}),
    ...([103, 105, 106, 110, 111, 112, 113, 116, 118, 123, 251].includes(d.visualRevision) ? { acid: d.visualRevision === 123 ? d.acid : 0, caste: d.caste } : {}),
    ...(sanitizeEnemyStaticPoseStateV95(d.id, entry?.visualStateV95)
      ? { visualStateV95: sanitizeEnemyStaticPoseStateV95(d.id, entry.visualStateV95) } : {}),
    visualSheetId: null, visualArchetype: d.name, visualIdentityStatus: d.identityStatus,
    visualApproximation: false, visualFallbackReason: null, spriteKey: 'user-caste-static',
    rangedBehavior: getEnemyStaticPoseRangedBehaviorV95(d),
    behavior: getEnemyStaticPoseRangedBehaviorV95(d),
    x: 0, y: groundY - d.bodyHeight, groundY, spawnX: 0,
    w: d.bodyWidth, h: d.bodyHeight, vx: 0, vy: 0, facing: -1,
    health: d.health, maxHealth: d.health, armor: d.armor, damage: d.damage,
    speed: d.combatRole === 'idle' ? 0 : 55 + d.speed * 35,
    alive: true, alert: false, attacking: false, animationPhase: 0,
    attackClock: .85, rangedClock: 1.2, staggerClock: 0, hurtClock: 0, v52HurtClock: 0,
    attackWindupClock: 0, attackAnimationClock: 0, pendingMelee: false, pendingMeleeTargetId: null,
    pounceClock: 0, jammedClock: 0, revealed: 0, deathClock: 0,
    isBoss: false, isRoyal: false, keyCarrier: false, reward: 0, dropsDisabledV80: true,
    bioforgeCostV87: d.cost
  };
}

/** Physical movement/damage stays independent of optional presentation-only atlases. */
export function updateUserCasteActorV87(engine, enemy, delta) {
  const d = getEnemyUserCasteV87(enemy?.profileId);
  if (!d || !enemy.alive) return false;
  if (enemy.dormant || enemy.ventTransit) { enemy.vx = 0; enemy.vy = 0; enemy.attacking = false; return true; }
  const dt = Math.max(0, Math.min(.1, Number(delta) || 0));
  const winding = d.visualRevision === 251 && enemy.attackWindupClock > 0;
  if (d.visualRevision === 251) {
    enemy.attackWindupClock = 0;
    enemy.attackAnimationClock = Math.max(0,(enemy.attackAnimationClock || 0) - dt);
  }
  for (const key of ['attackClock', 'rangedClock', 'staggerClock', 'hurtClock'])
    enemy[key] = Math.max(0, (Number(enemy[key]) || 0) - dt);
  enemy.attacking = false;
  enemy.vx = 0;
  const volumetric = ['flying', 'aquatic'].includes(d.locomotion);
  if (volumetric) enemy.vy = 0;
  const volume = volumetric ? getUserPoseHabitatV95(engine, enemy) : null;
  if (volumetric && !isUserPoseInsideHabitatV95(enemy, volume)) {
    enemy.habitatBlockedV95 = true; enemy.vy = 0; return true;
  }
  if (volumetric) enemy.habitatBlockedV95 = false;
  const target = [engine.player, engine.coopEnabled ? engine.coop : null].filter(actor => actor?.alive && !actor.downed && !actor.ventTransit)
    .filter(actor => d.locomotion !== 'aquatic' || overlapV95(volume, actor))
    .sort((a, b) => Math.abs(a.x - enemy.x) - Math.abs(b.x - enemy.x))[0];
  if (d.combatRole === 'idle' || !target?.alive || enemy.staggerClock > 0) return true;
  const distance = target.x + target.w / 2 - enemy.x - enemy.w / 2;
  const vertical = Math.abs(target.y + target.h - enemy.y - enemy.h);
  enemy.facing = Math.sign(distance) || enemy.facing;
  enemy.alert = Math.abs(distance) < 900;
  if (!enemy.alert || (!volumetric && vertical > 40)) return true;
  const reach = (enemy.w + target.w) / 2 + 16;
  const stop = d.combatRole === 'ranged' ? Math.max(reach, 225) : reach;
  if (volumetric) {
    const before = { x: enemy.x, y: enemy.y };
    const desiredY = clampV95(target.y + target.h / 2 - enemy.h / 2, volume.y, volume.y + volume.h - enemy.h);
    const aim = volume.foldWings && labFlightAimV253(engine,enemy,volume,target,reach,desiredY);
    const dx = aim ? clampV95(aim.x-enemy.x,-enemy.speed*dt,enemy.speed*dt)
      : Math.abs(distance) > stop ? enemy.facing * Math.min(enemy.speed * dt, Math.abs(distance) - stop) : 0;
    moveUserPoseWithinHabitatV95(engine, enemy, volume, dx, clampV95((aim ? aim.y : desiredY) - enemy.y, -enemy.speed * .7 * dt, enemy.speed * .7 * dt));
    enemy.vx = dt ? (enemy.x - before.x) / dt : 0;
    enemy.vy = dt ? (enemy.y - before.y) / dt : 0;
  } else if (Math.abs(distance) > stop || (d.visualRevision === 251 && engine.bioforgeLevelV80
      && Math.abs(distance) > reach - 16 && engine.enemyMeleePathClearV64?.(enemy,target) === false)) {
    // At arm's length a tall specimen's eyes can still be in the lip of
    // a catwalk. Use only its remaining body gap and recheck visibility.
    const previousX = enemy.x;
    const step = Math.abs(distance) > stop ? enemy.speed * dt : Math.min(enemy.speed * dt,Math.abs(distance) - (reach - 16));
    enemy.x += enemy.facing * step;
    engine.resolveEnemyHorizontal?.(enemy, previousX);
    enemy.vx = dt ? (enemy.x - previousX) / dt : 0;
  }
  const pathClear = engine.enemyMeleePathClearV64?.(enemy, target) !== false;
  const gap = Math.abs(target.x + target.w / 2 - enemy.x - enemy.w / 2);
  const verticalReach = !volumetric || Math.abs(target.y + target.h / 2 - enemy.y - enemy.h / 2) <= (target.h + enemy.h) / 2 + 12;
  if (d.combatRole === 'ranged' && gap > reach && gap < 500 && enemy.rangedClock === 0 && pathClear && verticalReach) {
    const count = engine.hostileProjectiles.length;
    engine.spawnEnemyProjectile(enemy, target);
    for (const shot of engine.hostileProjectiles.slice(count)) shot.damage = enemy.damage;
    enemy.rangedClock = 1.55;
    enemy.attacking = true;
  } else if (gap <= reach && d.visualRevision === 251 && enemy.attackClock <= .22 && pathClear && verticalReach
    && (!winding || enemy.attackClock > 0)) {
    // Let the target escape or interrupt a fresh lunge. Re-check distance,
    // obstruction and stagger before the single existing damage event.
    if (!winding) enemy.attackClock = .22;
    enemy.attackWindupClock = enemy.attackClock;
  } else if (gap <= reach && enemy.attackClock === 0 && pathClear && verticalReach) {
    engine.damagePlayer(target, enemy.damage, { source: enemy.name });
    if (d.visualRevision === 251) enemy.attackAnimationClock = .28;
    enemy.attackClock = .9;
    enemy.attacking = true;
  }
  return true;
}

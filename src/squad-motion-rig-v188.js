import { limitTarget } from './player-action-rig-v127.js';
import { resolvePlayerBodyRigV125 } from './player-body-rig-v125.js';
import { advancePlayerLocomotionStateV129, resolvePlayerLocomotionRigV129 } from './player-locomotion-rig-v129.js';
import { advancePlayerMotionStateV188 } from './player-motion-v188.js';
import { advancePlayerPostureStateV188 } from './player-posture-v188.js';
import { drawPlayerModularRigV126 } from './player-modular-rig-v126.js';
import { normalizePlayerAppearanceV126 } from './player-appearance-v126.js';
import { resolveHeldWeaponProfileV125 } from './held-weapon-profiles-v125.js';
import { getHeldWeaponPoseV125, drawHeldWeaponV125 } from './held-weapon-renderer-v125.js';
import { weaponImageReadyV125 } from './weapon-image-cache-v125.js';
import { hasCrewUniformV85 } from './crew-runtime-v85.js';
import { getAnimationEntityKeyV57, resolveIdentitySafeNpcAnimationV57 } from './game-v52-runtime.js';
import { drawEcho9MarkingV110 } from './echo9-personnel-v110.js';
import { playerAppearanceGroundSupportV129, PLAYER_APPEARANCE_IMAGE_LIMIT_V129 } from './player-appearance-runtime-v126.js';
import { PLAYER_COLONIAL_LEG_DEFINITIONS_V129 } from './player-colonial-art-v129.js';
import { PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from './player-costume-parts-v165.js';
import { firstProjectileObstacleV83 } from './projectile-collision-v83.js';
import { squadCrewLikenessV188, squadCrewIdentityPainterV188, personaHeadV188 } from './squad-crew-likeness-v188.js';
import { crewPaintedPainterV188, crewPaintedSlotsV188 } from './crew-painted-v188.js';
import { drawSmartgunHeadSightV188, smartgunHeadSightGeometryV188 } from './held-grip-styles-v188.js';
import { ARCHIVE_MARINES_V188 } from './archive-persona-looks-v188.js';
import { getCostumeOutfitV165 } from './player-costume-outfits-v165.js';

/** Squad mates on the player's modular rig (V188, owner decision Q-M4 of
 * 2026-11-28), behind a switch the owner can turn off.
 *
 * Presentation only. AI, collision box (40 × 90), health, weapons, projectile
 * origin, crew identity and save data are untouched. The atlas sample of the
 * old path is still taken every draw and its hit-box bookkeeping
 * (spriteHitbox, spritePivot, humanVisualV133) is still written exactly as
 * before; only its pixels are replaced by the articulated body: V125 torso
 * frames, V129 legs on fixed contacts, V188 secondary motion and posture
 * transitions, the same held-weapon pose as the player.
 *
 * Eligible: squad mates whose identity art IS the Echo9 standard uniform
 * (recruits V85, or a squad actor on the player's Echo9 atlas) and, since the
 * owner decision Q-M5 of 2026-11-28, the sixteen named crew: same rig and
 * motion, with a head, torso, arms and legs in their own likeness painted
 * behind named slots (squad-crew-likeness-v188.js).
 *
 * Shots (owner decision Q-M6): with the rig drawn, a squad round leaves from
 * the drawn muzzle and passes through the point the AI aimed at, at the
 * target's range; when the way from the old AI origin or from the drawn
 * shoulder to that muzzle is obstructed, or with the switch off, the old AI
 * origin and direction are kept unchanged.
 *
 * Switch OFF (Options, or the dev panel): the old path runs unchanged and no
 * V188 field is written on the squad actors.
 */
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const LEG_DEFINITIONS = Object.freeze({ ...PLAYER_COLONIAL_LEG_DEFINITIONS_V129, ...PLAYER_COSTUME_LEG_DEFINITIONS_V165 });
// The standard uniform the Echo9 atlas shows (default V126 pieces).
const SQUAD_APPEARANCE = normalizePlayerAppearanceV126();
const ATLAS_RIFLE = 'weapon-001-m41a-pulse-rifle';
// Draw nothing: the atlas sample keeps its bookkeeping without its pixels.
const SILENT_CONTEXT = new Proxy({}, { get: (target, key) => key in target ? target[key] : () => undefined, set: () => true });

export const SQUAD_MOTION_RIG_V188 = Object.freeze({ schema: 188, settingKey: 'squadRigV188', defaultEnabled: true,
  surface: 'mission', walkThreshold: 12, crouchThreshold: 8,
  // [PROPOSÉ] presentation hysteresis of the drawn facing (AI facing unchanged).
  facingHold: Object.freeze({ seconds: .2, speed: 60 }),
  // [PROPOSÉ] presentation only: the speed that shapes the drawn stride rises
  // toward the AI speed with the player's own ground response (16 per second),
  // never below the speed actually travelled. An AI that sets full speed while
  // its mate is still held on its slot no longer opens a full stride in one frame.
  startResponse: 16 });

/** The named likeness drawn on the rig, or null (Echo9 uniform, or unknown). */
export function squadRigLikenessV188(member) {
  return member?.squadMember && !hasCrewUniformV85(member) ? squadCrewLikenessV188(member) : null;
}

/** True when this squad actor's identity is the Echo9 standard uniform or a named likeness. */
export function squadRigEligibleIdentityV188(member) {
  return Boolean(member?.squadMember && (hasCrewUniformV85(member) || squadRigLikenessV188(member)));
}

const NAMED_APPEARANCE = new Map();
/** A named marine of a faithful archive (Aliens, 1986): own armour and head, or null. */
const archiveMarineV188 = member => (member?.archiveUniformV188 && Object.hasOwn(ARCHIVE_MARINES_V188, member.crewId) ? ARCHIVE_MARINES_V188[member.crewId] : null);
/** Cosmetic V126 selection: the Echo9 standard, or for a named mate no
 * helmet or mask (the likeness paints head, torso, arms and legs) and the
 * pack its atlas carries. */
export function squadRigAppearanceV188(member) {
  const marine = archiveMarineV188(member);
  if (marine) {
    if (!NAMED_APPEARANCE.has(member.crewId)) NAMED_APPEARANCE.set(member.crewId, normalizePlayerAppearanceV126({ schema: 126, slots: { ...getCostumeOutfitV165(marine.costume)?.slots, ...marine.slots } }));
    return NAMED_APPEARANCE.get(member.crewId);
  }
  const look = squadRigLikenessV188(member);
  if (!look) return SQUAD_APPEARANCE;
  if (!NAMED_APPEARANCE.has(look.crewId)) NAMED_APPEARANCE.set(look.crewId, normalizePlayerAppearanceV126({ schema: 126,
    slots: crewPaintedSlotsV188(look.slug) || { ...SQUAD_APPEARANCE.slots, helmet: null, mask: null, back: look.back || null } }));
  return NAMED_APPEARANCE.get(look.crewId);
}

/** The weapon the old atlas shows or the crew loadout issues; null when unarmed.
 * A named mate holds the weapon of its mission atlas (presentation only). */
export function squadRigWeaponV188(member) {
  if (member?.archiveWeaponV188) return resolveHeldWeaponProfileV125(member.archiveWeaponV188);
  const state = member?.crewV85;
  if (state?.personalEquipment) return state.weaponRuntime ? resolveHeldWeaponProfileV125(state.weaponRuntime) : null;
  return resolveHeldWeaponProfileV125(squadRigLikenessV188(member)?.weapon || ATLAS_RIFLE);
}

export function withSquadMotionRigV188(Base) {
  return class SquadMotionRigV188 extends Base {
    /** Additive Options setting (default ON), overridden OFF by the dev panel. */
    squadMotionRigEnabledV188() {
      if (this.squadRigDevOffV188) return false;
      const setting = this.squadMotionSettingV188?.enabled?.();
      return setting === undefined ? SQUAD_MOTION_RIG_V188.defaultEnabled : setting !== false;
    }

    squadRigReducedMotionV188() {
      return Boolean(this.accessibilityRuntime?.reducedMotion || this.reducedMotion);
    }

    squadRigActiveV188(member) {
      return Boolean(this.squadMotionRigEnabledV188() && squadRigEligibleIdentityV188(member) && member.alive !== false
        && !member.downed && !member.inVehicle && !member.vehicleAccessPhase && !member.climbing && !member.ventTransit
        && !this.bioforgeLevelV80 && [member.x, member.y, member.w, member.h].every(Number.isFinite));
    }

    squadRigContextV188() {
      return `squad:${this.missionLevelRuntime?.currentRoomId || this.activeRoomId || this.room || ''}`;
    }

    squadRigTargetV188(member) {
      const range = finite(member.profile?.range, 0) || 520;
      return this.closestEnemy?.(member, range) || null;
    }

    /** A read-only presentation operator built from the squad actor. */
    squadRigActorV188(member) {
      const target = this.squadRigTargetV188(member);
      // The drawn facing (observed per step) ignores a formation dither of a few frames.
      const facing = finite(member.squadRigMotionV188?.facing, finite(member.facing, 1)) < 0 ? -1 : 1;
      let aim = { x: facing, y: 0, facing };
      if (target) {
        const pivot = { x: member.x + member.w / 2, y: member.y + 36 };
        const angle = Math.atan2(target.y + target.h / 2 - pivot.y, target.x + target.w / 2 - pivot.x);
        const x = Math.cos(angle), y = Math.sin(angle);
        // The drawn rifle never points behind the marine's own facing.
        aim = Math.sign(x) === facing || Math.abs(x) < 1e-6 ? { x, y, facing } : { x: facing * Math.abs(x), y, facing };
      }
      const motion = member.squadRigMotionV188 || { distance: 0, shotAt: -Infinity };
      // Stride speed: observed per step (startResponse); a mate moved since then strides at least at walking pace.
      const aiSpeed = Math.abs(finite(member.vx)), walk = (member.crouching ? SQUAD_MOTION_RIG_V188.crouchThreshold : SQUAD_MOTION_RIG_V188.walkThreshold) + 4;
      const gaitSpeed = !Number.isFinite(motion.gaitSpeed) ? aiSpeed
        : Math.min(aiSpeed, Math.max(motion.gaitSpeed, Number.isFinite(motion.x) && member.x !== motion.x ? walk : 0));
      return { x: member.x, y: member.y, w: member.w, h: member.h, vx: Math.sign(finite(member.vx)) * gaitSpeed, vy: finite(member.vy), facing,
        grounded: member.grounded !== false, crouching: Boolean(member.crouching), alive: true, downed: false,
        climbing: false, inVehicle: false, ventTransit: false, vehicleAccessPhase: null,
        weaponRigMotionV125: { schema: 125, weaponId: motion.weaponId ?? null, distance: motion.distance,
          shotAt: motion.shotAt, time: motion.time ?? 0, x: member.x, y: member.y },
        aimingV124: Boolean(target), combatAimV83: aim, v52FireClock: finite(member.v52FireClock),
        reloading: Boolean(member.reloading), tacticalReload: member.tacticalReload || null,
        appearanceV126: squadRigAppearanceV188(member), spriteId: 'player.echo9-marine.locomotion', operatorId: member.crewId };
    }

    /** One observation per simulation step (travelled distance, accepted
     * shots, gait, secondary motion, posture), like the player's. */
    observeSquadRigV188(member) {
      if (!this.squadRigActiveV188(member)) return;
      const now = finite(this.animationTime), weapon = squadRigWeaponV188(member);
      let motion = member.squadRigMotionV188;
      const aiSpeed = Math.abs(finite(member.vx)), stepTime = motion ? now - motion.time : 0;
      const stepSpeed = motion && stepTime > 0 ? Math.abs(member.x - motion.x) / stepTime : null;
      const gaitSpeed = !motion || !Number.isFinite(motion.gaitSpeed) ? aiSpeed : stepSpeed === null ? Math.min(aiSpeed, motion.gaitSpeed)
        : Math.min(aiSpeed, Math.max(stepSpeed, stepSpeed < 1e-6 ? 0
          : motion.gaitSpeed + (aiSpeed - motion.gaitSpeed) * Math.min(1, SQUAD_MOTION_RIG_V188.startResponse * stepTime)));
      if (!motion || now < motion.time || Math.hypot(member.x - motion.x, member.y - motion.y) > 160
        || motion.weaponId !== (weapon?.weaponId || null)) {
        motion = { distance: 0, shotAt: -Infinity, shots: finite(member.shots), time: now, x: member.x, y: member.y,
          weaponId: weapon?.weaponId || null };
      } else {
        const travelled = Math.abs(member.x - motion.x), speed = Math.abs(finite(member.vx));
        motion = { ...motion, distance: motion.distance + (now > motion.time && member.grounded !== false
          && speed > (member.crouching ? SQUAD_MOTION_RIG_V188.crouchThreshold : SQUAD_MOTION_RIG_V188.walkThreshold) ? travelled : 0),
        shotAt: finite(member.shots) !== motion.shots ? now : motion.shotAt, shots: finite(member.shots), time: now, x: member.x, y: member.y };
      }
      // Presentation facing: the AI may flip a waiting marine every frame while
      // it settles on its formation slot. Turn the drawn body when the marine
      // engages, travels at walking pace, or keeps the new facing for a while.
      const wanted = finite(member.facing, 1) < 0 ? -1 : 1, H = SQUAD_MOTION_RIG_V188.facingHold;
      const since = motion.wantedFacing === wanted && Number.isFinite(motion.wantedSince) ? motion.wantedSince : now;
      const turn = !Number.isFinite(motion.facing) || motion.facing === wanted || Boolean(this.squadRigTargetV188(member))
        || Math.abs(finite(member.vx)) >= H.speed || now - since >= H.seconds;
      motion = { ...motion, facing: turn ? wanted : motion.facing, wantedFacing: wanted, wantedSince: since, gaitSpeed };
      member.squadRigMotionV188 = motion;
      const actor = this.squadRigActorV188(member), context = this.squadRigContextV188(), reducedMotion = this.squadRigReducedMotionV188();
      member.squadRigLocomotionV188 = advancePlayerLocomotionStateV129(member.squadRigLocomotionV188, actor, now,
        { context, surface: SQUAD_MOTION_RIG_V188.surface });
      member.squadRigSecondaryV188 = advancePlayerMotionStateV188(member.squadRigSecondaryV188, actor, now,
        { context, locomotionState: member.squadRigLocomotionV188, reducedMotion });
      const body = reducedMotion ? null : this.resolveSquadRigBodyV188(member, actor)?.bodyRig;
      member.squadRigPostureV188 = reducedMotion ? null : advancePlayerPostureStateV188(member.squadRigPostureV188, actor, now,
        { context, bodyRig: body?.baseBodyRigV160 || body, legs: body?.locomotionV129?.legs || null });
    }

    advanceSceneWeaponEffectsV124(delta) {
      const result = super.advanceSceneWeaponEffectsV124(delta);
      if (this.running && !this.paused && !this.enemyAtlasLoadingPausedV65 && !this.userCasteLoadingV88)
        for (const member of this.activeSquadActors?.() || []) this.observeSquadRigV188(member);
      return result;
    }

    resolveSquadRigBodyV188(member, actor = this.squadRigActorV188(member)) {
      const base = resolvePlayerBodyRigV125({ actor, surface: SQUAD_MOTION_RIG_V188.surface, images: this.images,
        timeSeconds: finite(this.animationTime), reducedMotion: this.squadRigReducedMotionV188() });
      if (!base.eligible) return null;
      return resolvePlayerLocomotionRigV129({ actor, bodyRig: base, appearance: squadRigAppearanceV188(member), images: this.images,
        locomotionState: member.squadRigLocomotionV188, motionState: member.squadRigSecondaryV188,
        postureState: member.squadRigPostureV188, legDefinitions: LEG_DEFINITIONS,
        groundSupport: playerAppearanceGroundSupportV129(actor, [...(this.platforms || []), ...(this.walls || []),
          ...(this.covers || []), ...(this.closedDoorColliders?.() || [])].filter(surface => !surface.destroyed)) });
    }

    /** Images the squad rig needs, appended after the operators' own within the
     * shared cache limit. Anything not resident keeps the atlas path. */
    collectPlayerWeaponAssetsV125() {
      const assets = super.collectPlayerWeaponAssetsV125();
      if (!this.squadMotionRigEnabledV188()) return assets;
      const keys = new Set(assets.map(asset => asset.imageKey)), extra = [];
      for (const member of this.activeSquadActors?.() || []) {
        if (!this.squadRigActiveV188(member)) continue;
        const rig = this.resolveSquadRigBodyV188(member);
        const weapon = squadRigWeaponV188(member);
        for (const asset of [...(rig?.bodyRig?.requiredAssets || []), ...(rig?.requiredAssets || []), ...(weapon ? [weapon] : [])]) {
          if (asset?.imageKey && !keys.has(asset.imageKey) && keys.size < PLAYER_APPEARANCE_IMAGE_LIMIT_V129) { keys.add(asset.imageKey); extra.push(asset); }
        }
      }
      return [...assets, ...extra];
    }

    /** The articulated squad mate, or null to keep the atlas. */
    resolveSquadRigDrawV188(member) {
      if (!this.squadRigActiveV188(member)) return null;
      const actor = this.squadRigActorV188(member), rig = this.resolveSquadRigBodyV188(member, actor), bodyRig = rig?.bodyRig;
      if (!rig?.eligible || !rig.ready || !bodyRig?.ready) return null;
      const hands = member.squadRigHandsV188; // both hands on something else than the weapon (stretcher): set while drawing only
      if (hands) {
        const at = (side, target) => limitTarget(target, bodyRig.shoulders[side], bodyRig.armLengths[side]), near = at('near', hands.near), far = at('far', hands.far);
        return { actor, bodyRig, pose: null, image: null, handPose: { schema: 127, action: 'carry-litter', grip: near, support: far, serviceHand: far, handKinds: { near: 'grip', far: 'grip' } } };
      }
      const profile = squadRigWeaponV188(member);
      if (!profile) return { actor, bodyRig, pose: null, image: null };
      const image = this.images?.get?.(profile.imageKey) || null;
      if (!weaponImageReadyV125(image, profile)) return null;
      const pose = getHeldWeaponPoseV125({ actor, descriptor: profile, aim: actor.combatAimV83, bodyRig,
        surface: SQUAD_MOTION_RIG_V188.surface, timeSeconds: finite(this.animationTime), reducedMotion: this.squadRigReducedMotionV188() });
      return pose ? { actor, bodyRig, pose, image } : null;
    }

    /** Q-M6: move a committed squad round to the drawn muzzle. Observes the
     * shot first (as the next drawn frame will), then resolves the same pose
     * the draw resolves. Returns the decision; never throws. */
    relocateSquadShotV188(member, bullet) {
      if (!this.squadRigActiveV188(member) || !bullet || bullet.owner !== member || bullet.squadRigShotV188) return null;
      if (![bullet.x, bullet.y, bullet.vx, bullet.vy].every(Number.isFinite)) return null;
      this.observeSquadRigV188(member);
      const rig = this.resolveSquadRigDrawV188(member), muzzle = rig?.pose?.muzzle, shoulder = rig?.bodyRig?.shoulders?.near;
      const decision = { origin: 'ai', from: { x: bullet.x, y: bullet.y }, muzzle: muzzle ? { x: muzzle.x, y: muzzle.y } : null };
      bullet.squadRigShotV188 = decision;
      if (!muzzle || !Number.isFinite(muzzle.x) || !Number.isFinite(muzzle.y) || !shoulder) return decision;
      const world = { walls: [...(this.walls || []), ...(this.covers || [])].filter(entry => !entry?.destroyed),
        doors: this.closedDoorColliders?.() || this.doors || [], platforms: [...new Set([...(this.platforms || []), ...(this.lifts || [])])],
        bounds: this.missionLevelBounds || { width: 6200, height: 1080 } };
      // Never let the drawn muzzle carry a round across a wall, door or cover
      // the AI origin was on the other side of.
      for (const start of [decision.from, shoulder]) {
        if (firstProjectileObstacleV83({ x: start.x, y: start.y, w: 0, h: 0 }, { x: muzzle.x - start.x, y: muzzle.y - start.y }, world)) {
          decision.reason = 'obstructed'; return decision;
        }
      }
      const speed = Math.hypot(bullet.vx, bullet.vy), dir = { x: bullet.vx / speed, y: bullet.vy / speed };
      const pivot = { x: finite(bullet.pivotX, bullet.x), y: finite(bullet.pivotY, bullet.y) };
      // The AI aimed its ray at the target: keep the point of that ray at the
      // target's range, so the same round meets the same point.
      const target = this.squadRigTargetV188(member);
      let aimed = dir;
      if (target) {
        const reach = (target.x + target.w / 2 - pivot.x) * dir.x + (target.y + target.h / 2 - pivot.y) * dir.y;
        const point = { x: pivot.x + dir.x * reach, y: pivot.y + dir.y * reach };
        const dx = point.x - muzzle.x, dy = point.y - muzzle.y, length = Math.hypot(dx, dy);
        if (length > 1e-6 && (dx * dir.x + dy * dir.y) / length > .9) aimed = { x: dx / length, y: dy / length };
      }
      Object.assign(bullet, { x: muzzle.x, y: muzzle.y, vx: aimed.x * speed, vy: aimed.y * speed,
        angleRadians: Math.atan2(aimed.y, aimed.x), pivotX: shoulder.x, pivotY: shoulder.y,
        barrelLength: Math.hypot(muzzle.x - shoulder.x, muzzle.y - shoulder.y) });
      decision.origin = 'drawn-muzzle';
      return decision;
    }

    emitCommittedWeaponShotV124(actor, bullet, ...rest) {
      if (!rest[1]?.auxiliary && actor?.squadMember && this.squadMotionRigEnabledV188()) this.relocateSquadShotV188(actor, bullet);
      return super.emitCommittedWeaponShotV124(actor, bullet, ...rest);
    }

    drawSquadActor(ctx, member) {
      const rig = this.resolveSquadRigDrawV188(member);
      if (!rig) {
        if (member) member.squadRigVisualV188 = null;
        return super.drawSquadActor(ctx, member);
      }
      // Same atlas sample and the same hit-box bookkeeping as the old path, without its pixels.
      const request = resolveIdentitySafeNpcAnimationV57(member);
      const sample = this.spriteAnimation?.sample(getAnimationEntityKeyV57('npc', member, 'crew'), request, this.animationTime, {
        emit: false, reducedMotion: Boolean(this.accessibilityRuntime?.reducedMotion), physicalActor: member,
        physicalContext: String(this.missionLevelRuntime?.currentRoomId || this.activeRoomId || this.room || '') });
      const atlasReady = this.drawSpriteSample(SILENT_CONTEXT, sample, member);
      ctx.save();
      // Q-M9: a mate holding the M56 on its harness (Sanaa Doyle) wears the smartgun sight.
      const sight = rig.pose?.gripStyleV188 === 'hip-harness' ? (g, geometry) => drawSmartgunHeadSightV188(g, smartgunHeadSightGeometryV188({ ear: geometry.ear, nose: geometry.nose, facing: geometry.facing })) : null;
      const painter = personaHeadV188(archiveMarineV188(member)?.look) || crewPaintedPainterV188(squadRigLikenessV188(member), sight) || squadCrewIdentityPainterV188(squadRigLikenessV188(member), { headSight: rig.pose?.gripStyleV188 === 'hip-harness' });
      const render = drawPlayerModularRigV126(ctx, { bodyRig: rig.bodyRig, appearance: squadRigAppearanceV188(member), images: this.images,
        ...(painter ? { identityV188: painter } : {}),
        ...(rig.handPose ? { handPose: rig.handPose } : {}),
        ...(rig.pose ? { weaponPose: rig.pose, drawWeapon: () => drawHeldWeaponV125(ctx, rig.image, rig.pose) } : {}) });
      if (render.drawn) drawEcho9MarkingV110(ctx, member);
      ctx.restore();
      if (!render.drawn) {
        member.squadRigVisualV188 = null;
        // The atlas sample was already taken this draw: draw its pixels directly.
        ctx.save();
        const drawn = atlasReady && this.drawSpriteSample(ctx, sample, member);
        if (drawn) drawEcho9MarkingV110(ctx, member);
        ctx.restore();
        if (!drawn) { ctx.fillStyle = member.species === 'synthetic' ? '#c4d5d2' : '#7fa88a'; ctx.fillRect(member.x, member.y, member.w, member.h); }
      } else {
        member.squadRigVisualV188 = { schema: 188, frame: `${rig.bodyRig.atlas}:${rig.bodyRig.frame}`, facing: rig.actor.facing,
          shoulders: { near: { ...rig.bodyRig.shoulders.near }, far: { ...rig.bodyRig.shoulders.far } },
          muzzle: rig.pose ? { x: rig.pose.muzzle.x, y: rig.pose.muzzle.y } : null,
          legs: rig.bodyRig.locomotionV129?.legs || null, contacts: rig.bodyRig.locomotionV129?.contacts || null,
          reachError: Math.max(finite(render.arms?.near?.reachError), finite(render.arms?.far?.reachError)),
          posture: rig.bodyRig.postureV188 || null, head: render.headV188 || null, time: finite(this.animationTime),
          likeness: painter?.slots ? { crewId: painter.crewId, slots: { ...painter.slots } } : null,
          ...(painter?.headSightV188 ? { headSightV188: painter.headSightV188 } : {}) };
      }
      // Health bar and telemetry, exactly as the old path draws them.
      ctx.fillStyle = 'rgba(2,8,6,.82)'; ctx.fillRect(member.x - 2, member.y - 17, member.w + 4, 5);
      ctx.fillStyle = member.health < member.maxHealth * 0.35 ? '#d06d62' : '#79c995';
      ctx.fillRect(member.x - 2, member.y - 17, (member.w + 4) * (member.health / member.maxHealth), 5);
      this.squadTelemetry.rendered += 1;
    }
  };
}

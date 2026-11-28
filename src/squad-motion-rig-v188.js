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
 * (recruits V85, or a squad actor on the player's Echo9 atlas). Named crew
 * keep their own atlases: their faces, caps and fatigues exist only there and
 * the modular pieces cannot reproduce them (owner question Q-M5).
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
  facingHold: Object.freeze({ seconds: .2, speed: 60 }) });

/** True when this squad actor's identity is the Echo9 standard uniform. */
export function squadRigEligibleIdentityV188(member) {
  return Boolean(member?.squadMember && hasCrewUniformV85(member));
}

/** The weapon the old atlas shows or the crew loadout issues; null when unarmed. */
export function squadRigWeaponV188(member) {
  const state = member?.crewV85;
  if (state?.personalEquipment) return state.weaponRuntime ? resolveHeldWeaponProfileV125(state.weaponRuntime) : null;
  return resolveHeldWeaponProfileV125(ATLAS_RIFLE);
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
      return { x: member.x, y: member.y, w: member.w, h: member.h, vx: finite(member.vx), vy: finite(member.vy), facing,
        grounded: member.grounded !== false, crouching: Boolean(member.crouching), alive: true, downed: false,
        climbing: false, inVehicle: false, ventTransit: false, vehicleAccessPhase: null,
        weaponRigMotionV125: { schema: 125, weaponId: motion.weaponId ?? null, distance: motion.distance,
          shotAt: motion.shotAt, time: motion.time ?? 0, x: member.x, y: member.y },
        aimingV124: Boolean(target), combatAimV83: aim, v52FireClock: finite(member.v52FireClock),
        reloading: Boolean(member.reloading), tacticalReload: member.tacticalReload || null,
        appearanceV126: SQUAD_APPEARANCE, spriteId: 'player.echo9-marine.locomotion', operatorId: member.crewId };
    }

    /** One observation per simulation step (travelled distance, accepted
     * shots, gait, secondary motion, posture), like the player's. */
    observeSquadRigV188(member) {
      if (!this.squadRigActiveV188(member)) return;
      const now = finite(this.animationTime), weapon = squadRigWeaponV188(member);
      let motion = member.squadRigMotionV188;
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
      motion = { ...motion, facing: turn ? wanted : motion.facing, wantedFacing: wanted, wantedSince: since };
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
      return resolvePlayerLocomotionRigV129({ actor, bodyRig: base, appearance: SQUAD_APPEARANCE, images: this.images,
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
      const profile = squadRigWeaponV188(member);
      if (!profile) return { actor, bodyRig, pose: null, image: null };
      const image = this.images?.get?.(profile.imageKey) || null;
      if (!weaponImageReadyV125(image, profile)) return null;
      const pose = getHeldWeaponPoseV125({ actor, descriptor: profile, aim: actor.combatAimV83, bodyRig,
        surface: SQUAD_MOTION_RIG_V188.surface, timeSeconds: finite(this.animationTime), reducedMotion: this.squadRigReducedMotionV188() });
      return pose ? { actor, bodyRig, pose, image } : null;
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
      const render = drawPlayerModularRigV126(ctx, { bodyRig: rig.bodyRig, appearance: SQUAD_APPEARANCE, images: this.images,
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
          posture: rig.bodyRig.postureV188 || null, time: finite(this.animationTime) };
      }
      // Health bar and telemetry, exactly as the old path draws them.
      ctx.fillStyle = 'rgba(2,8,6,.82)'; ctx.fillRect(member.x - 2, member.y - 17, member.w + 4, 5);
      ctx.fillStyle = member.health < member.maxHealth * 0.35 ? '#d06d62' : '#79c995';
      ctx.fillRect(member.x - 2, member.y - 17, (member.w + 4) * (member.health / member.maxHealth), 5);
      this.squadTelemetry.rendered += 1;
    }
  };
}

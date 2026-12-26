import { withSheetRepairV188 } from './sheet-repair-v188.js';
import { withMissionDepthRoomsV188 } from './mission-depth-v188.js';
import { withFranchiseFidelityV188 } from './franchise-fidelity-v188.js';
import { withGameplayGapsV188 } from './gameplay-gaps-v188.js';
import { withMissionLayerMatteV188 } from './mission-layer-matte-v188.js';
import { withInsertionSafeZoneV188 } from './insertion-safe-zone-v188.js';
import { withMissionDropshipHandoverV188 } from './mission-dropship-handover-v188.js';
import { withQz17LevelDressingV188 } from './qz17-level-dressing-v188.js';
import { withAsphodeleMissionDressingV188 } from './asphodele-mission-dressing-v188.js';
import { withColonyMissionLevelsV188 } from './colony-mission-levels-v188.js';
import { withStationMissionLevelsV188 } from './station-mission-levels-v188.js';
import { withQueensMissionLevelsV188 } from './queens-mission-levels-v188.js';
import {
  GameEngine as ProductionCoreEngine,
  buildEnemyEncounterEligibility as buildCoreEnemyEncounterEligibility
} from './game-production-core.js';
import { withV52MissionRuntime } from './game-v52-runtime.js';
import { withV52LevelRuntime } from './game-v52-level-runtime.js';
import { withCargoBrutalRuntimeV67 } from './cargo-brutal-runtime-v67.js';
import { withNarrativeCollectablesRuntimeV68 } from './narrative-collectables-runtime-v68.js';
import { withAlphaBravoCoopRuntimeV69 } from './alpha-bravo-coop-runtime-v69.js';
import { withAlienSurvivalRuntimeV70 } from './alien-survival-runtime-v70.js';
import { captureGameplaySupportV72, restoreGameplaySupportV72 } from './gameplay-support-v72.js';
import { captureTacticalReloadV77, restoreTacticalReloadV77, cancelTacticalReloadV77 } from './tactical-reload-v77.js';
import { drawTacticalReloadHudV77 } from './tactical-reload-hud-v77.js';
import { canInitializeDetachableFeedV193 } from './weapon-feed-admission-v193.js';
import { createLegacyWeaponFeedV167, captureWeaponFeedV167, restoreWeaponFeedV167,
  spendAcceptedRoundV167, weaponFeedLoadedRoundsV167, weaponFeedReserveRoundsV167 } from './weapon-magazine-inventory-v167.js';
import { createWeaponMasteryV167, awardAcceptedWeaponDamageV167,
  captureWeaponMasteryV167, restoreWeaponMasteryV167 } from './weapon-mastery-v167.js';
import { withPlaceablesRuntimeV86 } from './placeables-runtime-v86.js';
import { withUserCasteCampaignV88 } from './enemy-user-campaign-runtime-v88.js';
import { withBlackCocoonRuntimeV121 } from './black-cocoon-runtime-v121.js';
import { withBlackCocoonPresentationV158 } from './black-cocoon-presentation-v158.js';
import { withApcConvoyRuntimeV121 } from './apc-convoy-runtime-v121.js';
import { withC12HordeRuntimeV121 } from './c12-horde-runtime-v121.js';
import { withArchiveRelayRuntimeV122 } from './archive-relay-runtime-v122.js';
import { withPlayerFieldActionsV124 } from './player-field-actions-v124.js';
import { withWeaponEffectsV124 } from './weapon-effects-runtime-v124.js';
import { withPlayerWeaponRigV125 } from './player-weapon-runtime-v125.js';
import { withPlayerAppearanceV126 } from './player-appearance-runtime-v126.js';
import { withSquadMotionRigV188 } from './squad-motion-rig-v188.js';
import { withDirectionalAimV130 } from './directional-aim-v130.js';
import { withVerticalWorldV130 } from './vertical-world-v130.js';
import { withDestructibleSceneryV130 } from './destructible-scenery-v130.js';
import { withEnemyTacticsV130 } from './enemy-tactics-v130.js';
import { withWeaponActionsV130 } from './weapon-actions-v130.js';
import { withWeaponActionsV131 } from './weapon-actions-v131.js';
import { withApcCourseV131 } from './apc-course-v131.js';
import { withHiveMissionsV131 } from './hive-missions-v131.js';
import { withMechaMissionsV131 } from './mecha-missions-v131.js';
import { withEcosystemMissionsV131 } from './ecosystem-missions-v131.js';
import { withLegacyMissionsV131 } from './legacy-operations-v131.js';
import { withSquadDoctrineV132 } from './squad-doctrine-v132.js';
import { withHordeDirectorV132 } from './horde-director-v132.js';
import { withNarrativeEvidenceV132 } from './narrative-evidence-v132.js';
import { withPlaceablesExtensionV132 } from './placeables-extension-v132.js';
import { isolateForgeMissionOptionsV136 } from './editor-spatial-v136.js';
import { withForgeMissionRuntimeV141 } from './forge-mission-runtime-v141.js';
import { withForgeDecorationV141 } from './forge-decoration-v141.js';
import { withMotionTrackerV160 } from './motion-tracker-v160.js';
import { withMagazineRecoveryWorldV168 } from './weapon-magazine-recovery-runtime-v168.js';
import { withArsenalFeedsV188 } from './weapon-arsenal-runtime-v188.js';
import { withSecondaryFireV188 } from './weapon-secondary-fire-v188.js';
import { withSquadLauncherV188 } from './squad-launcher-v188.js';
import { captureMagazineFeedV168, restoreEquippedMagazineFeedV177 } from './weapon-magazine-world-v168.js';
import { withArchiveRelayPresentationV160 } from './archive-relay-presentation-v160.js';
import { normalizeAlien3ProductionOptionsV114 } from './alien3-production-v114.js';
import { withAlien3ProductionV115 } from './alien3-production-v115.js';
import { withTensionDirectorV188 } from './tension-director-v188.js';
import { withMissionObjectivePanelV188 } from './mission-objective-panel-v188.js';
import { withFootstepCuesV188 } from './audio-cues-v188.js';
import { withCombatFeelV188 } from './combat-feel-v188.js';
import { withVfxV188 } from './vfx-v188.js';
import { withRunOptionsRuntimeV188 } from './run-options-runtime-v188.js';
import { withCampaignRewardsV188 } from './campaign-rewards-runtime-v188.js';
import { withCasteBehaviorsV188 } from './caste-behaviors-v188.js';
import { withLineageLooksV188 } from './lineage-looks-v188.js';
import { withCreatureScaleV188 } from './creature-scale-v188.js';
import { beginQueenMotherGuardStepV188, finishQueenMotherGuardStepV188 } from './queen-mother-guard-art-v188.js';
import { withArbiterCampaignRuntimeV190 } from './xeno-arbiter-runtime-v190.js';
import { withAct5ConvoyRaceV188 } from './act5-convoy-race-runtime-v188.js';
import { withColonySiegeV188 } from './colony-siege-v188.js';
import { withStoryQuaiNordV188 } from './story-quai-nord-v188.js';
import { withFieldEquipmentV188 } from './field-equipment-v188.js';
import { withAmbienceLoopsV188 } from './ambience-loops-v188.js';
import { withPlaceVfxV188 } from './place-vfx-v188.js';
import { withStoryVfxV188 } from './story-vfx-v188.js';
import { withWeatherPlayV188 } from './weather-play-v188.js';
import { withWaterV188 } from './water-v188.js';
import { withLevelArchitectureV188 } from './level-architecture-v188.js';
import { withPlacedMinesV188 } from './placed-mines-v188.js';
import { withFlaresV188 } from './flares-v188.js';
import { withNextGenRenderV188 } from './next-gen-render-v188.js';
import { withAddedMissionsV188 } from './added-missions-runtime-v188.js';
import { withAnnexMissionsV188 } from './annex-missions-runtime-v188.js';
import { withPathogenV188 } from './pathogen-v188.js';
import { withZeroGravityV188 } from './zero-gravity-v188.js';
import { withBodyEffortV188 } from './body-effort-v188.js';

export * from './game-production-core.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const V52ProductionEngine = withV52MissionRuntime(withV52LevelRuntime(ProductionCoreEngine));
const V67ProductionEngine = withCargoBrutalRuntimeV67(V52ProductionEngine);
const V68ProductionEngine = withNarrativeCollectablesRuntimeV68(V67ProductionEngine);
const V69ProductionEngine = withAlphaBravoCoopRuntimeV69(V68ProductionEngine);
const V70ProductionEngine = withAlienSurvivalRuntimeV70(V69ProductionEngine);
const V86ProductionEngine = withPlaceablesRuntimeV86(V70ProductionEngine);
const V88ProductionEngine = withUserCasteCampaignV88(V86ProductionEngine);
const V121ProductionEngine = withC12HordeRuntimeV121(withApcConvoyRuntimeV121(withBlackCocoonRuntimeV121(V88ProductionEngine)));
const V122ProductionEngine = withArchiveRelayRuntimeV122(V121ProductionEngine);
const V124ProductionEngine = withWeaponEffectsV124(withPlayerFieldActionsV124(V122ProductionEngine));
const V125ProductionEngine = withPlayerWeaponRigV125(V124ProductionEngine);
// V188 (owner decision Q-M4): Echo9 squad mates on the same modular rig, behind an Options switch.
const V126ProductionEngine = withSquadMotionRigV188(withPlayerAppearanceV126(V125ProductionEngine));
const V130ProductionEngine = withDirectionalAimV130(withWeaponActionsV130(withEnemyTacticsV130(
  withDestructibleSceneryV130(withVerticalWorldV130(V126ProductionEngine)))));
const V131ProductionEngine = withLegacyMissionsV131(withEcosystemMissionsV131(withMechaMissionsV131(
  withHiveMissionsV131(withApcCourseV131(withWeaponActionsV131(V130ProductionEngine))))));
const V132ProductionEngine = withNarrativeEvidenceV132(withHordeDirectorV132(
  withSquadDoctrineV132(withPlaceablesExtensionV132(V131ProductionEngine))));
// V188 Act V convoy race (act5-convoy-race-runtime-v188.js) owns the two race missions' scene; it
// wraps the whole V158 chain (so it overrides the Act III convoy and the generic missions for its
// own campaign ids only) and sits under every V188 layer, whose order is unchanged.
const V158ProductionEngine = withAct5ConvoyRaceV188(withBlackCocoonPresentationV158(V132ProductionEngine));

export function buildEnemyEncounterEligibility(enemy = {}, context = {}) {
  const result = buildCoreEnemyEncounterEligibility(enemy, context);
  const adapted = /vacuum-adapted|cryo-adapted/i.test(String(enemy.modifier || ''));
  if (result.eligible || !adapted || !result.modifierMatch) return result;
  return Object.freeze({
    ...result,
    eligible: true,
    reasons: Object.freeze(result.reasons.filter((reason) => reason !== 'world-mismatch' && reason !== 'habitat-mismatch').concat('adaptation-override'))
  });
}

// The insertion safe zone sits right under the caste behaviours: their dash and
// lunge scale the step it holds, and every outer damage path reaches it. The
// order of the existing layers is unchanged.
// The creature scale (V188, creature-scale-v188.js) sits under the combat feel: every layer
// above it (caste behaviours and their ceiling flip, QZ-17 dressing, depth holds, acid blood)
// sees the rescaled bodies, and the flip of the body box maps the scaled sprite onto itself.
// The arsenal feed bridge (V188, spec 014, weapon-arsenal-runtime-v188.js) sits just inside the
// magazine recovery world: outside every weapon action layer (V124–V131) whose shots it
// accounts, inside the footstep cues and VFX layers whose shot cue and emitters it uses.
// The Xeno Arbiter campaign runtime (V190) sits just outside the magazine
// recovery world, as on the Xeno Trials line; the V188 layers wrap it.
// The dedicated colony levels C1-C4 (V188, colony-mission-levels-v188.js) sit just inside the
// footstep cues, above the objective panel: their spawns, held interactions and phases run under
// the combat feel, the creature scale, the caste behaviours, the depth holds (the C1 corridor) and
// the handover, which all see the authored encounter. The adjacencies the other suites pin are kept.
// The dedicated Asphodèle station levels S1-S4 (V188, station-mission-levels-v188.js, spec 009) sit
// just inside the objective panel, above the tension director, under the same outer layers.
// The dedicated levels of « La Saison des Reines », arcs 2 and 3 (V188, queens-mission-levels-v188.js, spec 011)
// sit just inside the tension director, whose random false echoes they replace in 2.1, above the Arbiter
// runtime and the motion tracker, whose model they extend; the adjacencies the other suites pin are kept.
// The siege of C5 « La nuit des murs » and the Act V evacuation (V188 campaign combat lot C,
// colony-siege-v188.js) sit just inside the Arbiter runtime, above the magazine recovery world: under
// every V188 presentation layer (handover, depth, castes, insertion safe zone, combat feel, tension
// director), whose order and pinned adjacencies are unchanged. The added main mission « Le quai nord »
// (story-quai-nord-v188.js, same lot) sits just inside it, on the same terms.
// The sky, weather, dynamic light and picture streaming (V188, next-gen-render-v188.js) sit just inside the
// VFX: above every level runtime whose backdrop, decks and foreground they complete, under the layers whose
// adjacencies the other suites pin. Presentation only.
// The in-level dropship handover (V188) wraps every mission layer: while it
// withholds control nothing below it runs, so mission time (and with it the
// insertion grace) only starts when control is given, and it can hold the
// mission-complete event of any mode until the boarding is over.
// The missions of the annex campaigns 2-5 (V188, annex-missions-runtime-v188.js, spec 016) sit just outside the
// north quay and the added missions, on the same terms: each layer only wakes for its own campaigns.
// The placed mines and the hand flares (V188, spec 014 T409) sit just inside the VFX, above every level runtime:
// the flares light what the night vignettes of those levels darken; nothing below depends on either.
export class GameEngine extends withLineageLooksV188(withSheetRepairV188(withMissionDropshipHandoverV188(withMissionDepthRoomsV188(withQz17LevelDressingV188(withCasteBehaviorsV188(withInsertionSafeZoneV188(withCampaignRewardsV188(withRunOptionsRuntimeV188(withAsphodeleMissionDressingV188(withWaterV188(withLevelArchitectureV188(withNextGenRenderV188(withStoryVfxV188(withPlaceVfxV188(withAmbienceLoopsV188(withBodyEffortV188(withWeatherPlayV188(withVfxV188(withPlacedMinesV188(withFlaresV188(withFranchiseFidelityV188(withGameplayGapsV188(withCombatFeelV188(withCreatureScaleV188(withFootstepCuesV188(withColonyMissionLevelsV188(withMissionObjectivePanelV188(withStationMissionLevelsV188(withTensionDirectorV188(withQueensMissionLevelsV188(withArbiterCampaignRuntimeV190(withColonySiegeV188(withPathogenV188(withSquadLauncherV188(withZeroGravityV188(withAnnexMissionsV188(withStoryQuaiNordV188(withAddedMissionsV188(withFieldEquipmentV188(withMagazineRecoveryWorldV168(withSecondaryFireV188(withArsenalFeedsV188(withMotionTrackerV160(withArchiveRelayPresentationV160(withAlien3ProductionV115(withForgeDecorationV141(withForgeMissionRuntimeV141(withMissionLayerMatteV188(V158ProductionEngine))))))))))))))))))))))))))))))))))))))))))))))))) {
  updateEnemy(actor, delta) {
    // Observe final accepted displacement after every existing wrapper,
    // including insertion grace and depth holds. Their order is unchanged.
    const step = beginQueenMotherGuardStepV188(this, actor, delta);
    const result = super.updateEnemy(actor, delta);
    if (step) finishQueenMotherGuardStepV188(this, actor, step);
    return result;
  }

  start(options = {}) {
    options = isolateForgeMissionOptionsV136(normalizeAlien3ProductionOptionsV114(options));
    this.expectedMissionSignatureV130 = options.missionLevel?.signature || null;
    this.weaponMasteryV167 ||= createWeaponMasteryV167();
    this.experimentalPhysicalMagazinesV167 = options.experimentalPhysicalMagazinesV167 === true;
    const snapshot = super.start(options);
    // An opt-in pilot only; legacy gameplay and older saves keep numeric ammo.
    if (this.experimentalPhysicalMagazinesV167) this.initializeWeaponFeedsV167();
    this.canvas.focus?.({ preventScroll: true });
    return snapshot;
  }

  initializeWeaponFeedsV167() {
    for (const role of ['player', 'coop']) {
      const actor = this[role];
      if (!actor || role === 'coop' && !this.coopEnabled || actor.weaponFeedV167) continue;
      const descriptor = this.reloadWeaponV77?.(actor);
      const policy = canInitializeDetachableFeedV193(descriptor, actor);
      if (!policy.detachable) continue;
      actor.weaponFeedV167 = createLegacyWeaponFeedV167({ weaponId: policy.weaponId,
        ownerId: role, ammoTypeId: policy.ammoType, magazineSize: actor.magazineSize,
        ammo: actor.ammo, reserve: actor.ammoReserve, feed: policy.feed });
    }
  }

  captureResumeState() {
    const state = super.captureResumeState();
    if (state.mission && this.mission?.rewards) state.mission.rewards = structuredClone(this.mission.rewards);
    for (const role of ['player', 'coop']) if (state[role]) {
      state[role].tacticalReloadV77 = captureTacticalReloadV77(this[role]);
      state[role].weaponFeedV167 = captureMagazineFeedV168(this[role]?.weaponFeedV167);
    }
    return { ...state, weaponMasteryV167: captureWeaponMasteryV167(this.weaponMasteryV167),
      gameplaySupportV72: captureGameplaySupportV72(this) };
  }

  applyResumeState(rawState) {
    const signature = this.expectedMissionSignatureV130 || this.missionLevelRuntime?.signature;
    if (signature && rawState?.missionLevel?.signature && rawState.missionLevel.signature !== signature) {
      return { applied: false, reason: 'level-signature-mismatch', missionLevelRestored: false };
    }
    rawState = this.migrateVerticalResumeV130?.(rawState) || rawState;
    const result = super.applyResumeState(rawState);
    if (!result?.applied) return result;
    const supportRestoredV72 = restoreGameplaySupportV72(this, rawState?.gameplaySupportV72);
    this.weaponMasteryV167 = restoreWeaponMasteryV167(rawState?.weaponMasteryV167);
    const tacticalReloadRestoredV77 = {};
    const weaponFeedRestoredV167 = {};
    for (const role of ['player', 'coop']) {
      const actor = this[role];
      if (!actor) {
        weaponFeedRestoredV167[role] = false;
        tacticalReloadRestoredV77[role] = false;
        continue;
      }
      const descriptor = this.reloadWeaponV77(actor);
      const weaponId = descriptor && typeof descriptor === 'object' ? descriptor.id : null;
      actor.weaponFeedV167 = restoreEquippedMagazineFeedV177(rawState?.[role]?.weaponFeedV167, {
        ownerId: role, weaponId, magazineSize: actor.magazineSize,
        loaded: actor.ammo, reserve: actor.ammoReserve,
        enabled: this.experimentalPhysicalMagazinesV167
          && canInitializeDetachableFeedV193(descriptor, actor).detachable });
      weaponFeedRestoredV167[role] = Boolean(actor.weaponFeedV167);
      tacticalReloadRestoredV77[role] = this.restoreArsenalTacticalReloadV188?.(actor, rawState?.[role]) ?? restoreTacticalReloadV77(actor, rawState?.[role]?.tacticalReloadV77, this.reloadWeaponV77(actor));
      if (this[role]?.reloading) this[role].actionClock = this[role].reloadClock;
    }
    const placeablesRestoredV86 = this.restorePlaceablesAfterSupportV86(rawState);
    return { ...result, supportRestoredV72, tacticalReloadRestoredV77,
      weaponFeedRestoredV167, placeablesRestoredV86 };
  }

  canPerformGameplayAction(actor = this.player, { allowVent = false, allowSquadTask = false } = {}) {
    return Boolean(this.running && !this.paused && !this.forgeNarrativeOpenV156 && !this.enemyAtlasLoadingPausedV65 && !this.userCasteLoadingV88
      && this.mission?.state === 'active' && actor?.alive && !actor.downed && (allowVent || !actor.ventTransit)
      && !(actor.hazardKind === 'electrical' && actor.hazardClock > 0)
      && (actor !== this.coop || this.coopEnabled) && !this.isPlaceableBusyV86(actor) && !this.isFieldActionBusyV124(actor)
      && (allowSquadTask || !this.isSquadActionLockedV132?.(actor))
      && !this.dropshipHandoverBlocksV188?.()); // V188: no action while the dropship handover withholds control
  }

  // Guard the outermost runtime so keyboard, touch/UI and internal dispatch share the same contract.
  interact(actor = this.player) {
    return this.canPerformGameplayAction(actor, { allowVent: true, allowSquadTask: true }) ? super.interact(actor) : false;
  }

  fire(actor = this.player) {
    if (this.isAlien3ProductionV114?.()) {
      return this.canPerformGameplayAction(actor) && !actor.climbing && !(actor.toolUseClock > 0)
        && !(actor.interactionClock > 0) ? this.fireAlien3ProductionV114(actor) : false;
    }
    if (!this.canPerformGameplayAction(actor) || actor.climbing || actor.toolUseClock > 0
      || actor.interactionClock > 0 || this.playerWeaponFireBlockedV160?.(actor)) return false;
    const beforeShots = Number(actor?.shots) || 0;
    const fired = super.fire(actor);
    const feed = actor?.weaponFeedV167;
    if (feed && Number(actor.shots) > beforeShots) {
      // V131 burst shots may already have committed their own feed receipts.
      for (let serial = beforeShots + 1; serial <= Number(actor.shots); serial++) {
        const receipt = String(serial);
        if (!feed.receipts.includes('shot:' + receipt) && !spendAcceptedRoundV167(feed, receipt)) {
          actor.weaponFeedV167 = null;
          break;
        }
      }
      if (actor.weaponFeedV167 && (weaponFeedLoadedRoundsV167(feed) !== actor.ammo
        || weaponFeedReserveRoundsV167(feed) !== actor.ammoReserve)) actor.weaponFeedV167 = null;
    }
    return fired;
  }

  melee(actor = this.player) {
    if (this.isAlien3ProductionV114?.()) return false;
    if (this.isMechaMissionV131?.() && actor?.inVehicle
      || this.isHiveMissionV131?.() && actor === this.player && this.hiveV131?.possession) {
      return this.canPerformGameplayAction(actor) ? super.melee(actor) : false;
    }
    if (!this.canPerformGameplayAction(actor) || actor.climbing || actor.inVehicle || actor.reloading || actor.fireClock > 0
      || actor.toolUseClock > 0 || actor.interactionClock > 0) return false;
    if (this.neuro?.active && actor === this.player) return this.meleeAttack?.(actor) || false;
    // The outer guard must not replace an admitted knife, axe or stun baton
    // with a generic rifle bash. The weapon contract owns reach and effects.
    if (['melee', 'stun'].includes(this.weaponActionProfileV130?.(actor)?.kind)) return super.melee(actor);
    const accepted = this.performContextualMelee(actor);
    if (accepted) this.refreshStealth?.(actor);
    return accepted;
  }

  applyEnemyDamage(enemy, amount, source = {}) {
    const applied = super.applyEnemyDamage(enemy, amount, source);
    const actor = source?.owner;
    const ownerId = actor === this.player ? 'player' : actor === this.coop && this.coopEnabled ? 'coop'
      : actor?.squadMember && actor.crewId ? 'squad:' + actor.crewId : null;
    if (Number.isFinite(applied) && applied > 0 && ownerId && typeof source?.id === 'string'
      && typeof source?.weaponId === 'string' && typeof enemy?.id === 'string') {
      const earned = awardAcceptedWeaponDamageV167(this.weaponMasteryV167,
        { ownerId, weaponId: source.weaponId, receiptId: source.id,
          targetId: enemy.id, appliedDamage: applied });
      if (earned?.levelUp) this.onEvent?.({ type: 'weapon-mastery-level-v167',
        ownerId, weaponId: earned.weaponId, level: earned.level });
    }
    return applied;
  }

  enemyMeleePathClearV64(attacker, target) {
    // Dormant room occupants are retained for return journeys, not contacts.
    // Keep the existing depth, walls and closed-door checks in the base.
    if (attacker?.dormant || target?.dormant) return false;
    return super.enemyMeleePathClearV64(attacker, target);
  }

  reload(actor = this.player) {
    if (this.isAlien3ProductionV114?.()) return false;
    return this.canPerformGameplayAction(actor) && !actor.climbing && !(actor.meleeClock > 0)
      && !(actor.toolUseClock > 0) && !(actor.interactionClock > 0) ? super.reload(actor) : false;
  }

  useMedkit(actor = this.player) {
    if (this.isAlien3ProductionV114?.()) return false;
    return this.canPerformGameplayAction(actor) ? super.useMedkit(actor) : false;
  }

  activateTracker(actor = this.player) {
    if (this.isAlien3ProductionV114?.()) return false;
    return this.canPerformGameplayAction(actor) ? super.activateTracker(actor) : false;
  }

  toggleVehicle(actor = this.player) {
    if (this.isAlien3ProductionV114?.()) return false;
    if (this.forgeNarrativeOpenV156) return false;
    if (!this.paused && this.running) this.cancelPlaceableV86(actor, 'vehicle');
    if (!this.paused && this.running) this.cancelFieldActionV124(actor, 'vehicle');
    const changed = this.canPerformGameplayAction(actor) ? super.toggleVehicle(actor) : false;
    if (changed) cancelTacticalReloadV77(actor, 'vehicle');
    return changed;
  }

  drawHud(ctx) {
    super.drawHud(ctx);
    drawTacticalReloadHudV77(this, ctx);
  }

  useEquipment(equipmentId, actor = this.player) {
    if (this.isAlien3ProductionV114?.()) return false;
    return this.canPerformGameplayAction(actor) ? super.useEquipment(equipmentId, actor) : false;
  }

  activateNeuroCountermeasure(actor = this.player) {
    if (this.isAlien3ProductionV114?.()) return false;
    return this.canPerformGameplayAction(actor) ? super.activateNeuroCountermeasure(actor) : false;
  }

  applyCostumeRuntime() {
    if (!this.costumeRuntime?.active || !this.player) return;
    if (this.costumeRuntime.cosmeticOnly) { this.player.costumeId = this.costumeRuntime.id; return; }
    this.player.maxArmor = 100 + this.costumeRuntime.armor;
    this.player.armor = clamp(this.player.armor + this.costumeRuntime.armor, 0, this.player.maxArmor);
    this.player.costumeId = this.costumeRuntime.id;
    this.player.costumeMobility = this.costumeRuntime.mobility;
    this.player.stealthRating = this.costumeRuntime.stealth;
    this.player.factionMarking = this.costumeRuntime.faction;
  }
}

import { getXenoTrialsPaintedAssetsV250 as getXenoTrialsPaintedAssetsV240, getXenoTrialsPaintedEntriesV250 as getXenoTrialsPaintedEntriesV240, getXenoTrialsPaintedNativePoseV250 as getXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV250 as getXenoTrialsPaintedEnvelopeV240, getXenoTrialsPaintedFighterEnvelopeV250 as getXenoTrialsPaintedFighterEnvelopeV240, drawXenoTrialsPaintedFrameV250 as drawXenoTrialsPaintedFrameV240 } from './xeno-trials-painted-atlas-v250.js';
import { getXenoTrialsCurrentStageV239, getXenoTrialsStageLinksViewV239, XENO_TRIALS_STAGE_LINKS_V239 } from './xeno-trials-stage-links-v239.js';
import { XENO_TRIALS_TRANSIT_ART_V239, drawXenoTrialsTransitArtV239 } from './xeno-trials-transit-art-v239.js';
import { createXenoTrialsInputBufferV239 } from './xeno-trials-input-buffer-v239.js';
import { getXenoTrialsCoopViewV235 as getXenoTrialsCoopViewV234 } from './xeno-trials-coop-v235.js';
import { getXenoTrialsCoopActorsV234 } from './xeno-trials-coop-v234.js';
import { resumeXenoTrialsCoopCheckpointV236 } from './xeno-trials-coop-checkpoint-v236.js';
import { getXenoTrialsDuoViewV236 } from './xeno-trials-duo-v236.js';
import { createXenoTrialsReplayTakeoverV237 } from './xeno-trials-replay-takeover-v237.js';
import { getXenoTrialsLabDiagnosticsV237, drawXenoTrialsLabDiagnosticsV237 } from './xeno-trials-lab-diagnostics-v237.js';
import { createXenoTrialsLabSequencesV238 } from './xeno-trials-lab-sequences-v238.js';
import { createXenoTrialsTeamFinisherV238, confirmXenoTrialsTeamFinisherV238, advanceXenoTrialsTeamFinisherV238,
  pauseXenoTrialsTeamFinisherV238, skipXenoTrialsTeamFinisherV238, getXenoTrialsTeamFinisherStateV238,
  getXenoTrialsTeamFinisherViewV238, drawXenoTrialsTeamFinisherLinksV238 } from './xeno-trials-team-finisher-v238.js';
import { getXenoTrialsPlayerKeysV234, validateXenoTrialsBindingsV234 } from './xeno-trials-bindings-v234.js';
import { validateXenoTrialsPadBindingsV235 } from './xeno-trials-pad-bindings-v235.js';
import { createXenoTrialsAdvancedTrainingObserverV247 as createXenoTrialsAdvancedTrainingObserverV234 } from './xeno-trials-projectile-defense-training-v247.js';
import { getXenoTrialsClashViewV233 } from './xeno-trials-clash-v233.js';
import { DEFAULT_XENO_ACCESS_V253, normalizeXenoAccessV253, xenoTouchMapV253, xenoTouchCellV253 } from './xeno-trials-access-v253.js';
import { drawXenoTrialsClashV233 } from './xeno-trials-exhibition-presentation-v233.js';
import { createXenoTrialsLocalInputV232 } from './xeno-trials-local-input-v232.js';
import { getXenoTrialsTagViewV232 } from './xeno-trials-tag-v232.js';
import { getXenoTrialsAssistViewV232, getXenoTrialsAssistActorsV232 } from './xeno-trials-assists-v232.js';
import { createXenoTrialsReplayRecorderV232, createCheckedXenoTrialsReplayPlayerV253 } from './xeno-trials-replay-v232.js';
import { createXenoTrialsPracticeV207 } from './xeno-trials-practice-v207.js';
import { canXenoTrialsGuardRetreatV213, getXenoTrialsEvadeSpecV213, getXenoTrialsLowScaleV207,
  getXenoTrialsStrikeBandV207, XENO_TRIALS_LOW_RETREAT_V213 } from './xeno-trials-moveset-v207.js';
import { getXenoTrialsGroundRecoveryHintV218, getXenoTrialsGroundRecoveryV211 } from './xeno-trials-defense-v211.js';
import { hasXenoTrialsGuardedWalkV218 } from './xeno-trials-movement-v210.js';
import { createXenoTrialsOutroV155, advanceXenoTrialsOutroV155, skipXenoTrialsOutroV155,
 getXenoTrialsSequenceCueV155, sampleXenoTrialsSequenceV155, skipXenoTrialsIntroV155,
 createXenoTrialsTerminalV156, createXenoTrialsTauntV156, advanceXenoTrialsTauntV156, getXenoTrialsSequenceCueV156, createXenoTrialsExitV157, getXenoTrialsExitViewV157, createXenoTrialsLandingV157, getXenoTrialsLandingViewV157, createXenoTrialsSurvivalExitV225 } from './xeno-trials-sequences-v155.js';
import { getXenoTrialsRigV154, getXenoTrialsRuntimeArticulatedRig, getXenoTrialsRuntimeDefenseRig,
  getXenoTrialsRigCueV154, sampleXenoTrialsRigV154, drawXenoTrialsRigV154, sampleXenoTrialsExitPoseV157 } from './xeno-trials-rig-v154.js';
import { createXenoTrialsPilotOutroV197, createXenoTrialsPilotReturnV212, getXenoTrialsPilotSequenceV197 } from './xeno-trials-pilot-sequences-v197.js';
import { canDrawXenoTrialsPresentationV211, getXenoTrialsPresentationPoseV211, getXenoTrialsPresentationRigV211 } from './xeno-trials-presentation-v211.js';
import { getXenoTrialsPresentationPlateV230 } from './xeno-trials-presentation-art-v230.js';
import { createXenoTrialsVictoryClockV230, drawXenoTrialsPresentationMarksV230, drawXenoTrialsPresentationPlateV230,
  getXenoTrialsPresentationPlateLayoutV230, getXenoTrialsPresentationViewV230, XENO_TRIALS_PAINTED_INTRO_V230 } from './xeno-trials-presentation-v230.js';
import { getXenoTrialsGrappleViewV153, drawXenoTrialsGrappleV153 } from './xeno-trials-grapple-v153.js';
import { getXenoTrialsGroundBreakViewV213 } from './xeno-trials-grapple-v213.js';
import { getXenoTrialsGroundGripPoseV213 } from './xeno-trials-grapple-art-v213.js';
import { getXenoTrialsGroundGrabV212, XENO_TRIALS_GROUND_GRAB_KIND_V212 } from './xeno-trials-grapple-v212.js';
import { drawXenoTrialsAcidV152 } from './xeno-trials-acid-pools-v152.js';
import { getXenoTrialsSuperV148, getXenoTrialsSuperReadinessV148 } from './xeno-trials-supers-v148.js';
import { getXenoTrialsAttackV147, getXenoTrialsAttackStyleV147, getXenoTrialsSignatureV147 } from './xeno-trials-signatures-v147.js';
import { getXenoTrialsActiveStrikeV210 } from './xeno-trials-super-kits-v210.js';
import { getXenoTrialsStageMotionV147, drawXenoTrialsStageMotionV147, getXenoTrialsStageCueV149 } from './xeno-trials-stage-motion-v147.js';
import { getXenoTrialsFighterV96, getXenoTrialsArtV96, XENO_TRIALS_STAGES_V96 } from './xeno-trials-data-v96.js';
import { hasXenoTrialsFlightV251 } from './xeno-trials-flight-v251.js';
import { getXenoTrialsAirAttackPhaseV252 } from './xeno-trials-air-combat-v252.js';
import { getXenoTrialsThreatV253 } from './xeno-trials-reference-tactics-v253.js';
import { createXenoTrialsStreamV253 } from './xeno-trials-stream-v253.js';
import { getXenoReferenceActionsV253, getXenoReferenceActionPathsV253, hasXenoReferenceActionsV253,
  sampleXenoReferenceActionV253, drawXenoReferenceActionV253 } from './xeno-reference-actions-v253.js';
import { getXenoReferenceAnimationV252, getXenoReferenceAnimationPathsV252, createXenoReferenceMotionTrackerV252,
  sampleXenoReferenceFrameV252, drawXenoReferenceFrameV252, isXenoReferenceAnimationReadyV252 } from './xeno-reference-animation-v252.js';
import { createXenoTrialsMatchV96, stepXenoTrialsMatchV96, setXenoTrialsPausedV96,
  getXenoTrialsSnapshotV96, nextXenoTrialsRoundV96, releaseXenoTrialsControlsV150, restoreXenoTrialsHordeMatchV180, XENO_TRIALS_ARENA_V96, XENO_TRIALS_ATTACKS_V96, XENO_TRIALS_STEP_V96 } from './xeno-trials-engine-v96.js';
import { createXenoPresentationV97, getXenoPresentationViewV97, advanceXenoPresentationV97 } from './xeno-trials-presentation-v97.js';
import { getXenoTrialsRenderMetricsV105, getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { requestEnemyImportAnimationV107, drawEnemyImportAnimationV107,
  createEnemyImportMotionTrackerV107 } from './enemy-import-animation-v107.js';
import { requestEnemyImportAttackV109, drawEnemyImportAttackV109 } from './enemy-import-attacks-v109.js';
import { getXenoTrialsDisplayScaleV110, getXenoTrialsRenderMetricsV110, createXenoTrialsCameraV119 } from './xeno-trials-scale-v110.js';
import { drawXenoTrialsArenaLayersV119, drawXenoTrialsArenaOverlayV119 } from './xeno-trials-arena-layers-v119.js';
import { drawSynthConeV110 } from './synth-combat-v110.js';
import { getXenoTrialsCaptureAssetsV163, getXenoTrialsCaptureViewV163, getXenoTrialsCaptureReceiptV163,
 drawXenoTrialsCaptureTargetV163, sampleXenoTrialsPreparationV163, drawXenoTrialsFloorLockTargetV207,
 sampleXenoTrialsFloorLockV207 } from './xeno-trials-capture-v163.js';
import { createXenoTrialsFinisherV207, activateXenoTrialsFinisherV207, pauseXenoTrialsFinisherV207,
 advanceXenoTrialsFinisherV207, skipXenoTrialsFinisherV207, getXenoTrialsFinisherStateV207,
 getXenoTrialsFinisherViewV207, openXenoTrialsLandedContactV223 } from './xeno-trials-finishers-v207.js';
import { drawXenoTrialsFinisherFixturesV208, getXenoTrialsFinisherCopyV208 } from './xeno-trials-finishers-v208.js';
import { drawXenoTrialsFinisherFixturesV209 } from './xeno-trials-finishers-v209.js';
import { drawXenoTrialsFinisherFixturesV210 } from './xeno-trials-finishers-v210.js';
import { drawXenoTrialsNeutralFinisherV211 } from './xeno-trials-finishers-v211.js';
import { drawXenoTrialsIsolationApproachV212 } from './xeno-trials-finishers-v212.js';
import { drawXenoTrialsContactStepV213 } from './xeno-trials-finishers-v213.js';
import { getXenoTrialsHordeProtocolV180 } from './xeno-trials-horde-v180.js';
import { drawXenoTrialsReinforcementV201 } from './xeno-trials-reinforcements-v201.js';
import { getXenoTrialsStageAssetsV180, getXenoTrialsStageDepthViewV180 } from './xeno-trials-stage-depth-v180.js';
import { getXenoTrialsStageSceneV190, getXenoTrialsStageAssetsV190 } from './xeno-trials-stage-scenes-v190.js';
import { drawXenoTrialsStageRearV190, drawXenoTrialsStageFrontV190 } from './xeno-trials-stage-scenes-render-v190.js';
import { getXenoTrialsFranchiseStageSceneV192, getXenoTrialsFranchiseStageAssetsV192 } from './xeno-trials-franchise-stage-scenes-v192.js';
import { drawXenoTrialsFranchiseStageRearV192, drawXenoTrialsFranchiseStageFrontV192 } from './xeno-trials-franchise-stage-render-v192.js';
import { createXenoTrialsStageEventsV211, drawXenoTrialsStageEventsV211 } from './xeno-trials-stage-events-v211.js';
import { createXenoTrialsSwarmMotionV180, drawXenoTrialsSwarmSpriteV180 } from './xeno-trials-swarm-sprites-v180.js';
import { createXenoTrialsGamepadV186 } from './xeno-trials-gamepad-v186.js';
import { getXenoTrialsParryViewV208 } from './xeno-trials-defense-v208.js';
import { drawXenoTrialsPoseV209, getXenoTrialsPoseAssetsV209 } from './xeno-trials-poses-v209.js';
import { getXenoTrialsResearchPoseV210 } from './xeno-trials-research-v210.js';
import { getXenoTrialsAlternateSignatureV208 } from './xeno-trials-signature-kit-v208.js';
import { XENO_TRIALS_RIPOSTE_KIND_V208, getXenoTrialsRiposteV208, getXenoTrialsRiposteReadinessV208 } from './xeno-trials-ripostes-v208.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { createXenoTrialsHordeCheckpointV186 } from './xeno-trials-horde-checkpoint-v186.js';
import { createXenoTrialsDuelCheckpointV197 } from './xeno-trials-duel-checkpoint-v197.js';
import { createXenoTrialsReactionObserverV186, drawXenoTrialsReactionV186 } from './xeno-trials-reactions-v186.js';
import { getXenoTrialsHordeBossViewV186 } from './xeno-trials-horde-bosses-v186.js';
import { drawXenoTrialsOperationV188, getXenoTrialsOperationHudV188 } from './xeno-trials-operation-presentation-v188.js';
import { drawXenoTrialsStageHazardsV188 } from './xeno-trials-stage-hazards-render-v188.js';
import { createXenoTrialsAudioV189 } from './xeno-trials-audio-v189.js';
import { getXenoTrialsSpriteAtlasV189, drawXenoTrialsSpriteAtlasV189, requestXenoTrialsSpriteAtlasV189, getXenoTrialsSpriteEnvelopeV189 } from './xeno-trials-sprite-atlas-v189.js';
import { drawXenoTrialsArrivalV221, drawXenoTrialsSpatialOutroV220, drawXenoTrialsWinnerLandingV224,
  getXenoTrialsArrivalViewV221 } from './xeno-trials-spatial-outro-v220.js';
import { getXenoTrialsRuntimeSpriteAtlas, getXenoTrialsSpriteAtlasV197, drawXenoTrialsSpriteAtlasV191,
  requestXenoTrialsSpriteAtlasV191, getXenoTrialsSpriteEnvelopeV191, drawXenoTrialsRuntimeActionAtlas,
  requestXenoTrialsRuntimeActionAtlas, getXenoTrialsActionEnvelope } from './xeno-trials-sprite-atlas-v191.js';
import { drawXenoTrialsSpriteAtlasV188, requestXenoTrialsSpriteAtlasV188, getXenoTrialsSpriteEnvelopeV188 } from './xeno-trials-sprite-atlas-v188.js';
import { getXenoTrialsStageHazardViewV188 } from './xeno-trials-stage-hazards-v188.js';
import { createXenoTrialsOptionalImagesV205, drawXenoTrialsProjectileV205, drawXenoTrialsHazardImageV205,
  drawXenoTrialsAcidPoolImagesV205, drawXenoTrialsAcidSplashV205, drawXenoTrialsAcidDropV205,
  drawXenoTrialsDetonationV205, drawXenoTrialsFlameConeV205 } from './xeno-trials-visual-assets-v205.js';

const KEY_ACTION = Object.freeze({ ArrowLeft: 'left', KeyQ: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyZ: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'guard', KeyS: 'guard',
  KeyC: 'crouch', ShiftLeft: 'evade', ShiftRight: 'evade', KeyU: 'antiAir',
  KeyV: 'parry', KeyH: 'signature2', KeyO: 'signature3',
  KeyJ: 'light', KeyK: 'heavy', KeyL: 'special', KeyI: 'super', KeyE: 'interact' });
const ACTIONS = new Set([...Object.values(KEY_ACTION), 'tag', 'assist']);
export const XENO_TRIALS_TOUCH_ZONES_V217 = Object.freeze([
  'left', 'right', 'light', 'heavy',
  'jump', 'guard', 'special', 'special',
  'crouch', 'evade', 'antiAir', 'super',
  'parry', 'signature2', 'signature3', 'interact',
]);
const CHECKPOINT_MILESTONES = new Set(['round-end', 'round-start', 'wave-clear', 'wave-start', 'operation-objective', 'operation-delivery']);
const CHECKPOINT_RETRY_DELAY = .5;
const CHECKPOINT_RETRY_ATTEMPTS = 2;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const countCompleted = flags => flags.reduce((count, done) => count + Number(done), 0);

/** Historical API now returns physical world-space metrics, never camera zoom. */
export function getXenoTrialsRenderMetricsV96(id, variant = null) {
  return getXenoTrialsRenderMetricsV105(id, variant);
}

/** Match HUD dimensions are CSS pixels; camera fitting uses the native canvas viewport. */
export function measureXenoTrialsHudTopInsetV252(canvas, logicalHeight = 560) {
  const rect = canvas?.getBoundingClientRect?.();
  const hud = canvas?.parentElement?.querySelector?.('[data-xt="combat-hud"]');
  const bounds = !hud?.hidden && hud?.getBoundingClientRect?.();
  if (!(rect?.width > 0 && rect?.height > 0 && bounds?.width > 0 && bounds?.height > 0)
    || bounds.right <= rect.left || bounds.left >= rect.right || bounds.bottom <= rect.top || bounds.top >= rect.bottom) return 0;
  return clamp((bounds.bottom - rect.top) / rect.height * logicalHeight,0,logicalHeight);
}

/** Local Canvas controller. Owns only listeners/RAF/images, never progression or saves.
 * start() waits for the two dedicated images and the optional selected backdrop.
 * Fighter asset failure pauses; backdrop failure keeps the procedural arena.
 * It never substitutes a different creature. stop() is idempotent and terminal. */
export function createXenoTrialsRuntimeV96(options = {}) {
  const canvas = options.canvas;
  if (!canvas || typeof canvas.getContext !== 'function') throw new Error('Xeno Trials requires a canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Xeno Trials requires a 2D context');
  const host = options.window || globalThis.window;
  const doc = options.document || canvas.ownerDocument || globalThis.document;
  const requestFrame = options.requestAnimationFrame || host?.requestAnimationFrame?.bind(host);
  const cancelFrame = options.cancelAnimationFrame || host?.cancelAnimationFrame?.bind(host);
  if (!requestFrame || !cancelFrame) throw new Error('Xeno Trials requires animation-frame scheduling');
  if ((options.replayV232 || options.config?.exhibitionV232 || options.config?.coopV234) && (options.practiceV207 || options.practiceSandboxV208 || options.resumeSnapshot || options.resumeDuelSnapshot))
    throw new Error('Cette exhibition ne peut pas reprendre une autre évaluation.');
  if (options.takeoverV237 && (options.replayV232 || options.practiceV207 || options.practiceSandboxV208
    || options.resumeSnapshot || options.resumeDuelSnapshot || options.coopCheckpointV236 || options.advancedTrainingV234
    || options.takeoverV237.ownerId !== options.takeoverOwnerV237)) throw new Error('Reprise de laboratoire incompatible.');
  const takeoverV237 = options.takeoverV237 ? createXenoTrialsReplayTakeoverV237(options.takeoverV237.replay,
    options.takeoverV237.position, options.takeoverProfileV237,
    { ownerId: options.takeoverOwnerV237, behavior: options.takeoverV237.behavior }) : null;
  if (options.takeoverV237 && (!takeoverV237 || JSON.stringify(takeoverV237.match.config)
    !== JSON.stringify(createXenoTrialsMatchV96(options.config).config))) throw new Error('Point de relecture non admissible au laboratoire.');
  const hordeCheckpoint = options.resumeSnapshot && createXenoTrialsHordeCheckpointV186(options.resumeSnapshot, options.config);
  const duelCheckpoint = options.resumeDuelSnapshot && createXenoTrialsDuelCheckpointV197(options.resumeDuelSnapshot, options.config);
  if (options.resumeSnapshot && (!hordeCheckpoint || options.resumeDuelSnapshot) || options.resumeDuelSnapshot && !duelCheckpoint)
    throw new Error('Point de reprise incompatible avec cette évaluation.');
  if (options.coopCheckpointV236 && (options.replayV232 || options.resumeSnapshot || options.resumeDuelSnapshot
    || options.practiceV207 || options.advancedTrainingV234 || !options.config?.coopV234))
    throw new Error('Liaison coopérative incompatible avec cette session.');
  const coopRestoredV236 = options.coopCheckpointV236
    ? resumeXenoTrialsCoopCheckpointV236(options.coopCheckpointV236, options.coopOwnerV236, options.coopProfileV236) : null;
  if (options.coopCheckpointV236 && (!coopRestoredV236 || JSON.stringify(coopRestoredV236.match.config)
    !== JSON.stringify(createXenoTrialsMatchV96(options.config).config))) throw new Error('Liaison coopérative non vérifiable.');
  const restored = takeoverV237?.match || coopRestoredV236?.match || duelCheckpoint?.snapshot || (hordeCheckpoint && restoreXenoTrialsHordeMatchV180(hordeCheckpoint.snapshot));
  if (hordeCheckpoint && !restored) throw new Error('Point de reprise invalide.');
  const replayPlayerV232 = options.replayV232 ? createCheckedXenoTrialsReplayPlayerV253(options.replayV232) : null;
  if (options.replayV232 && !replayPlayerV232) throw new Error('Archive MIRE incompatible.');
  let replaySceneDirtyV232 = false;
  const match = replayPlayerV232?.getState() || restored || createXenoTrialsMatchV96({ ...options.config, introSeconds: 0, holdRoundTransition: true });
  if (takeoverV237) setXenoTrialsPausedV96(match, true);
  function refreshReplayMatchV232() {
    const state = replayPlayerV232.getState();
    // Observers keep this container; removed transient fields must not survive a seek.
    for (const key of Object.keys(match)) if (!Object.hasOwn(state, key)) delete match[key];
    Object.assign(match, state); replaySceneDirtyV232 = true;
  }
  const coopV234 = match.config.coopV234 || null;
  if (options.advancedTrainingV234 && (replayPlayerV232 || coopV234 || options.practiceV207 || restored))
    throw new Error('Atelier incompatible avec cette session.');
  const advancedTrainingV234 = options.advancedTrainingV234
    ? createXenoTrialsAdvancedTrainingObserverV234(options.advancedTrainingV234, match, { coach: options.advancedCoachV234 !== false, isCurrentOwner: () => options.canUseModelTrainingV240?.() !== false }) : null;
  if (options.advancedTrainingV234 && !advancedTrainingV234) throw new Error('Atelier indisponible.');
  let bindingsOverrideV234;
  const readBindingsV234 = () => bindingsOverrideV234 !== undefined ? bindingsOverrideV234
    : typeof options.getBindingsV234 === 'function' ? options.getBindingsV234() : options.bindingsV234 ?? null;
  let padBindingsOverrideV235;
  const readPadBindingsV235 = () => padBindingsOverrideV235 !== undefined ? padBindingsOverrideV235
    : typeof options.getPadBindingsV235 === 'function' ? options.getPadBindingsV235() : options.padBindingsV235 ?? null;
  // A verified fork retains its original configuration as provenance. Its live
  // adapter is a laboratory with one human and a configured practice opponent.
  const exhibitionV232 = takeoverV237 ? null : match.config.exhibitionV232 || null;
  const replayRecorderV232 = coopRestoredV236?.recorder || ((exhibitionV232 || coopV234) && !advancedTrainingV234 && !replayPlayerV232 && !restored
    && (coopV234 || options.recordReplayV232 !== false) ? createXenoTrialsReplayRecorderV232(match) : null);
  let replayReceiptV232 = null, replayEmittedV232 = false, localInputV232 = null;
  let coopCheckpointStatusV236 = { saved: Boolean(coopRestoredV236), tick: coopRestoredV236?.match.tick ?? null,
    reason: coopRestoredV236 ? 'restored' : null }, savedCoopReplayIdV236 = options.coopCheckpointV236?.replay.id || null;
  function canSaveCoopV236() {
    return Boolean(coopV234 && !replayPlayerV232 && loaded && !assetFailure && !stopped && match.paused
      && !match.result && match.phase !== 'match-over' && replayRecorderV232?.getState().active
      && replayRecorderV232.getState().steps > 0 && typeof options.onCoopCheckpointV236 === 'function');
  }
  function saveCoopCheckpointV236(reason = 'manual') {
    if (!canSaveCoopV236()) return false;
    const record = replayRecorderV232.capture(match);
    if (!record) return false;
    if (record.id === savedCoopReplayIdV236) return true;
    let saved = false;
    try { saved = options.onCoopCheckpointV236(record) === true; } catch { saved = false; }
    coopCheckpointStatusV236 = { saved, tick: match.tick, reason };
    if (saved) savedCoopReplayIdV236 = record.id;
    return saved;
  }
  const teamFightersV232 = () => match.tagV232
    ? ['player', 'opponent'].flatMap(side => match.tagV232.teams[side].members) : match.fighters;
  function releaseControlsV232(side, held = {}) {
    if (replayPlayerV232) return false;
    const changed = releaseXenoTrialsControlsV150(match, side, held);
    if (changed) replayRecorderV232?.recordRelease(match, side, held);
    return changed;
  }
  function setPausedV232(paused) {
    const changed = setXenoTrialsPausedV96(match, paused);
    if (changed) replayRecorderV232?.recordPause(match, paused);
    return changed;
  }
  function nextRoundV232() {
    const changed = nextXenoTrialsRoundV96(match);
    if (changed) replayRecorderV232?.recordRoundTransition(match);
    return changed;
  }
  function finishReplayV232() {
    if (replayEmittedV232 || !replayRecorderV232) return;
    replayEmittedV232 = true;
    replayReceiptV232 = replayRecorderV232.finish(match);
    if (replayReceiptV232 && options.recordReplayV232 !== false) options.onReplayV232?.(replayReceiptV232);
  }
  const keyActionV232 = code => localInputV232?.ownsOpponentKey(code) ? null
    : getXenoTrialsPlayerKeysV234(readBindingsV234(), { side: 'player',
      mode: coopV234 || exhibitionV232?.controls === 'local' ? 'local' : 'solo', team: exhibitionV232?.mode === 'tag' })[code];
  const practiceIdV237 = takeoverV237 ? 'sandbox' : options.practiceV207;
  const practiceV207 = createXenoTrialsPracticeV207(practiceIdV237, match, takeoverV237?.sandboxSettings || options.practiceSandboxV208, options.practiceRecordingV209);
  if (takeoverV237 && !practiceV207) throw new Error('Laboratoire de reprise indisponible.');
  const hordeProtocol = getXenoTrialsHordeProtocolV180(match.config.hordeV180?.protocolId);
  // A session-local laboratory clock. It cannot change objective workshops,
  // paid evaluations, checkpoints, exhibitions or archive playback.
  const labV236 = practiceIdV237 === 'sandbox' && practiceV207?.view().sandbox === true
    && !advancedTrainingV234 && (!restored || takeoverV237) && !replayPlayerV232 && !exhibitionV232 && !coopV234
    && !hordeProtocol && !match.config.operationV188 && !match.operationV188
    ? { speed: 1, frameSteps: 0, diagnostics: false } : null;
  const swarmMotion = createXenoTrialsSwarmMotionV180();
  const observesDrawnReaction = fighter => {
    const art = getXenoTrialsArtV96(fighter?.id, fighter?.variant);
    if (hasXenoReferenceActionsV253(art,images)) return true;
    const atlas = getXenoTrialsRuntimeSpriteAtlas(fighter, art) || getXenoTrialsSpriteAtlasV189(fighter, art);
    return atlas?.kind === 'combat' && images.has(atlas.texture.path);
  };
  const reactions = createXenoTrialsReactionObserverV186({
    canObserve: fighter => observesDrawnReaction(fighter) || Boolean(getXenoTrialsRuntimeDefenseRig(
      getXenoTrialsFighterV96(fighter?.id), getXenoTrialsArtV96(fighter?.id, fighter?.variant)))
      || getXenoTrialsPaintedEntriesV240(fighter, getXenoTrialsArtV96(fighter?.id, fighter?.variant))
        .some(frame => frame.kind === 'break' && images.has(frame.path)),
    canObserveDefeated: observesDrawnReaction
  });
  const gamepad = createXenoTrialsGamepadV186({ getPadBindingsV235: readPadBindingsV235 });
  const sound = createXenoTrialsAudioV189({ audioDirector: options.audioDirector,
    AudioContextCtor: options.AudioContextCtor || host?.AudioContext || host?.webkitAudioContext,
    getSettings: options.getAudioSettings, initialSnapshot: match });
  sound.setEnabled(options.audioEnabled !== false);
  const readGamepads = options.getGamepads || host?.navigator?.getGamepads?.bind(host.navigator);
  let gamepadInput = {}, gamepadView = null, gamepadRaf = null, lastCheckpointTick = match.tick;
  let checkpointStatus = { saved: Boolean(restored), tick: restored?.tick || null, reason: restored ? 'restored' : null }, checkpointing = false;
  let checkpointRetry = null;
  let finisherV207 = null, finisherViewV207 = null;
  let teamFinisherV238 = null, teamFinisherDrawV238 = null;
  let finisherFixturesV208 = [], neutralFinisherV211 = null;
  const displayScale = getXenoTrialsDisplayScaleV110(teamFightersV232());
  const introPlateV230 = fighter => !restored && !practiceV207 && !hordeProtocol && !match.operationV188
    ? getXenoTrialsPresentationPlateV230('intro', fighter.id, fighter.variant) : null;
  const victoryPlateV231 = fighter => !practiceV207 && !hordeProtocol && !match.operationV188
    ? getXenoTrialsPresentationPlateV230('victory', fighter.id, fighter.variant) : null;
  const camera = createXenoTrialsCameraV119(match.fighters, { width: 1000, height: 560 }, {
    topInset: options.htmlHud === true && match.operationV188 ? () => measureXenoTrialsHudTopInsetV252(canvas) : undefined,
    envelope: fighter => {
      const floorLock = finisherViewV207?.lock;
      if (floorLock?.layout && fighter === floorLock.target) {
        const { left, right, top } = floorLock.layout.bounds;
        return { left, right, top: XENO_TRIALS_ARENA_V96.floor - top };
      }
      const art = getXenoTrialsArtV96(fighter.id, fighter.variant);
      const metrics = getXenoTrialsRenderMetricsV110(fighter.id, fighter.variant, displayScale);
      // Reserve either facing before the wind-up. This camera-only envelope
      // cannot widen the physics body or constrain flight in old recordings.
      const actions = getXenoReferenceActionsV253(art);
      if (actions) {
        const radius = actions.extent * metrics.visibleHeight;
        return { left:fighter.x - radius, right:fighter.x + radius,
          top:fighter.y + metrics.visibleHeight, bottom:fighter.hp <= 0 ? 0 : fighter.y };
      }
      const paintedEnvelopeV240 = getXenoTrialsPaintedFighterEnvelopeV240(fighter, art, metrics.visibleHeight);
      const previous = getXenoTrialsSpriteEnvelopeV191(fighter, art, metrics, true)
        || getXenoTrialsSpriteEnvelopeV188(fighter, art, metrics);
      const kind = fighter.attack?.kind;
      const spec = kind && getXenoTrialsAttackV147(getXenoTrialsFighterV96(fighter.id), kind, XENO_TRIALS_ATTACKS_V96[kind]);
      const entry = match.tick === 0 && getXenoTrialsPresentationPlateLayoutV230(introPlateV230(fighter), fighter, metrics, 'intro');
      const envelope = getXenoTrialsActionEnvelope(fighter, art, metrics, spec, previous);
      // Reserve the final pose envelope as well, so a broader celebratory
      // stance cannot leave the already fitted camera after the verdict.
      const victory = getXenoTrialsPresentationPlateLayoutV230(victoryPlateV231(fighter), fighter, metrics, 'victory');
      return [entry, victory, paintedEnvelopeV240].filter(Boolean).reduce((current, pose) => ({
        left: Math.min(fighter.x + pose.left, current?.left ?? Infinity),
        right: Math.max(fighter.x + pose.right, current?.right ?? -Infinity),
        top: Math.max(pose.top + fighter.y, current?.top ?? 0),
        // Camera envelopes use heights above the arena floor; painted bounds
        // describe the small antialiased extension below the anatomical root.
        bottom: Math.min(fighter.y - (pose.bottom ?? 0), current?.bottom ?? fighter.y),
      }), envelope);
    } });
  let cameraView = camera.getState(), frameDelta = 0;
  let presentation = (replayPlayerV232 || restored || practiceV207 && !practiceV207.showIntroV210) ? { phase: 'active', elapsedMs: 0, round: match.round } : createXenoPresentationV97(), outroV155 = null, terminalV156 = null, tauntV156 = null, exitV157 = null, landingV157 = null;
  const finisherPendingV207 = () => ['landing', 'offered', 'playing'].includes(finisherV207?.phase);
  const teamFinisherPendingV238 = () => ['offered', 'playing'].includes(teamFinisherV238?.phase);
  const outroPlaying = () => teamFinisherPendingV238() || finisherPendingV207() || outroV155?.phase === 'playing' || terminalV156?.phase === 'playing' || exitV157?.phase === 'playing' || landingV157?.phase === 'playing';
  const isPaused = () => replayPlayerV232 ? replayPlayerV232.getView().paused : match.paused || teamFinisherV238?.paused === true || finisherV207?.paused === true || outroV155?.paused === true || terminalV156?.paused === true || exitV157?.paused === true || landingV157?.paused === true;
  const presentationView = () => getXenoPresentationViewV97(presentation);
  let accessV253 = normalizeXenoAccessV253(options.accessV253) || DEFAULT_XENO_ACCESS_V253;
  let touchMapV253 = xenoTouchMapV253(match.config,XENO_TRIALS_TOUCH_ZONES_V217,accessV253);
  const reduceMotion = () => accessV253.calm || options.reducedMotion === true || host?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true
    || doc?.documentElement?.classList?.contains?.('reduced-motion') === true;
  const rigDrawsV154 = new Map();
  let captureViewV163 = null;
  let groundGripPoseV213 = null;
  let stageSceneRearV190 = null, stageSceneFrontV190 = null;
  let stageSceneRearV192 = null, stageSceneFrontV192 = null;
  let stageEventsV211 = null;
  let reinforcementV201 = null;
  let operationSceneV202 = null;
  let operationSceneV203 = null;
  let operationSceneV204 = null;
  const snapshot = () => ({ ...getXenoTrialsSnapshotV96(match),
    currentStageIdV239: getXenoTrialsCurrentStageV239(match), stageLinksViewV239: getXenoTrialsStageLinksViewV239(match),
    transitDrawV239: transitDrawV239 ? { ...transitDrawV239 } : null, presentation: presentationView(),
    ...(match.clashV233 ? { clashViewV233: getXenoTrialsClashViewV233(match) } : {}),
    ...(match.duoV236 ? { duoViewV236: getXenoTrialsDuoViewV236(match) } : {}),
    ...(exhibitionV232 ? { exhibitionViewV232: { format: exhibitionV232.mode, controls: exhibitionV232.controls,
      tag: getXenoTrialsTagViewV232(match), assists: getXenoTrialsAssistViewV232(match),
      local: localInputV232?.view() || null } } : {}),
    ...(replayPlayerV232 ? { replayV232: replayPlayerV232.getView(), paused: replayPlayerV232.getView().paused } : {}),
    ...(practiceV207 ? { practiceV207: practiceV207.view() } : {}),
    ...(labV236 ? { labV236: { speed: labV236.speed, frameSteps: labV236.frameSteps,
      diagnostics: labV236.diagnostics,
      paused: isPaused(), canSetSpeed: canEditLabV236(), canStepFrame: canEditLabV236()
        && !outroPlaying() && tauntV156?.phase !== 'playing', rewardEligible: false } } : {}),
    ...(labV236?.diagnostics ? { labDiagnosticsV237: getXenoTrialsLabDiagnosticsV237(match) } : {}),
    ...(labSequencesV238 ? { labSequencesV238: { ...labSequencesV238.view(),
      storageIssue: options.getLabSequenceIssueV238?.() || null } } : {}),
    ...(takeoverV237 ? { takeoverV237: { ...takeoverV237.provenance, rewardEligible: false } } : {}),
    ...(coopV234 ? { coopViewV234: getXenoTrialsCoopViewV234(match), localInputV234: localInputV232?.view() || null } : {}),
    ...(coopV234 && !replayPlayerV232 ? { coopCheckpointV236: { ...coopCheckpointStatusV236,
      canSave: canSaveCoopV236(), resumed: Boolean(coopRestoredV236), rewardEligible: false } } : {}),
    ...(advancedTrainingV234 ? { advancedTrainingV234: advancedTrainingV234.view() } : {}),
    audioV189: sound.getState(),
    ...(streamV253 ? { referenceStreamV253:{ ...streamV253.view(), initializing:!loaded, retryable:canRetryReinforcementV253() } } : {}),
    stageSceneV190: { rear: stageSceneRearV190, front: stageSceneFrontV190 },
    stageSceneV192: { rear: stageSceneRearV192, front: stageSceneFrontV192 },
    ...(stageEventsV211 ? { stageEventsV211 } : {}),
    ...(reinforcementV201 ? { reinforcementV201 } : {}),
    operationViewV188: getXenoTrialsOperationHudV188(match), stageHazardViewV188: getXenoTrialsStageHazardViewV188(match),
    ...(operationSceneV202 ? { operationSceneV202 } : {}),
    ...(operationSceneV203 ? { operationSceneV203 } : {}),
    ...(operationSceneV204 ? { operationSceneV204 } : {}),
    resumedV186: Boolean(hordeCheckpoint), checkpointV186: { ...checkpointStatus },
    ...(duelCheckpoint ? { resumedV197: true } : {}),
    gamepadV186: gamepadView ? { connected: gamepadView.connected, index: gamepadView.index, needsNeutral: gamepadView.needsNeutral,
      ...(gamepadView.disconnected ? {disconnected:true} : {}) } : null,
    bossV186: hordeProtocol ? getXenoTrialsHordeBossViewV186(hordeProtocol, match.hordeV180, match.fighters) : null,
    threatV253:getXenoTrialsThreatV253(match),
    defeatedViewsV186: hordeProtocol ? defeatedBodiesV186().map(ghost => ({ id: ghost.fighter.id,
      instanceId: ghost.fighter.instanceIdV180, cue: { ...ghost.cue }, opacity: ghost.opacity })) : [],
    paused: isPaused(), canSkipSequenceV212: canSkipSequence(), outroV155: outroV155 ? JSON.parse(JSON.stringify(outroV155)) : null,
    terminalV156: terminalV156 ? JSON.parse(JSON.stringify(terminalV156)) : null,
    tauntV156: tauntV156 ? JSON.parse(JSON.stringify(tauntV156)) : null,
    exitV157: exitV157 ? JSON.parse(JSON.stringify(exitV157)) : null,
    landingV157: landingV157 ? JSON.parse(JSON.stringify(landingV157)) : null,
    finisherV207: getXenoTrialsFinisherStateV207(finisherV207),
    ...(teamFinisherV238 ? { teamFinisherV238: getXenoTrialsTeamFinisherStateV238(teamFinisherV238),
      teamFinisherDrawV238: teamFinisherDrawV238 ? JSON.parse(JSON.stringify(teamFinisherDrawV238)) : null } : {}),
    ...(neutralFinisherV211 ? { neutralFinisherV211 } : {}),
    finisherFixturesV208: finisherFixturesV208.map(fixture => ({ ...fixture })),
    canActivateFinisherV207: canActivateFinisher(),
    landingViewsV157: match.fighters.map(f=>getXenoTrialsLandingViewV157(match,f,landingV157,reduceMotion())).filter(Boolean),
    exitViewsV157: match.fighters.map(f=>getXenoTrialsExitViewV157(match,f,exitV157,reduceMotion())).filter(Boolean),
    canTauntV156: !hordeProtocol && acceptsControls() && tauntV156?.phase !== 'playing' && Boolean(createXenoTrialsTauntV156(match,presentationView(),controls(),reduceMotion(),images)),
    rigViewsV154: JSON.parse(JSON.stringify([...rigDrawsV154].map(([side,view])=>({side,...view})))),
    captureViewsV163: JSON.parse(JSON.stringify([...rigDrawsV154].filter(([,view])=>view.captureV163).map(([side,view])=>({side,...view.captureV163})))),
    ...(groundGripPoseV213?.actors.every(({ fighter }) => rigDrawsV154.get(fighter.side)?.groundGripV213) ? {
      groundGripV213: { grappleId: groundGripPoseV213.grappleId, contact: groundGripPoseV213.contact,
        gap: groundGripPoseV213.contactGap, canonExact: false },
    } : {}),
    grappleViewV153: hordeProtocol ? null : getXenoTrialsGrappleViewV153(match),
    cameraV119: { zoom: cameraView.zoom, center: cameraView.center, pixelsPerMeter: cameraView.pixelsPerMeter },
    supersV148: match.fighters.map(fighter => ({ side: fighter.side, ...getXenoTrialsSuperReadinessV148({ ...match, presentation: presentationView() }, fighter, getXenoTrialsFighterV96(fighter.id)) })),
    stageAnimationV147: getXenoTrialsStageMotionV147(stage.id, match.tick, reduceMotion()),
    stageDepthV180: (() => {
      const view = getXenoTrialsStageDepthViewV180(stage.id, cameraView, match.tick, { reducedMotion: reduceMotion(), phase: match.phase, phaseTime: match.phaseTime });
      return view ? { ...view, layers: view.layers.map(layer => ({ ...layer, loaded: images.has(layer.path) })) } : null;
    })(),
    stageCueV149: getXenoTrialsStageCueV149(stage.id, { ...match, presentation: presentationView() }, reduceMotion()),
    combatSignaturesV147: match.fighters.map(fighter => {
      const signature = getXenoTrialsSignatureV147(getXenoTrialsFighterV96(fighter.id));
      return { side: fighter.side, id: signature?.id || null, canonExact: false, animation: signature?.animation || null };
    }),
    stageVisual: !stage.backdrop ? 'procedural' : images.has(stage.backdrop) ? 'backdrop-ready' : loaded ? 'procedural-fallback' : 'loading' });
  const inputBufferV239 = createXenoTrialsInputBufferV239();
  const images = new Map(), buttonKeys = new Map(), heldKeys = new Set(), blockedKeys = new Set(), heldPointers = new Map(), pendingLoads = new Set(), virtual = {}, listeners = [];
  const observedMovement = createEnemyImportMotionTrackerV107();
  const streamV253 = createXenoTrialsStreamV253(hordeProtocol,images,loadImage);
  const observedReferenceMotionV252 = createXenoReferenceMotionTrackerV252();
  let running = false, stopped = false, loaded = false, loading = null, raf = null, previousTime = null, exited = false;
  const optionalImageV205 = createXenoTrialsOptionalImagesV205(images, path => loadImage(path), () => !stopped,
    () => { if (!stopped && loaded) { render(); notify(true); } });
  const pointerOwners = new Map(), touchCellsV253 = new Map();
  const windowAvailable = () => doc?.hidden !== true && doc?.hasFocus?.() !== false;
  const acceptsControls = () => running && loaded && !stopped && !assetFailure && !match.paused
    && match.phase === 'active' && (!advancedTrainingV234 || advancedTrainingV234.view().state === 'active') && windowAvailable() && !presentationView().blocksSimulation;
  let emittedResult = false, notifyElapsed = 0, lastStatus = '', assetFailure = false;
  const canRetryReinforcementV253 = () => assetFailure && streamV253?.missing().length > 0;
  const labSequencesV238 = labV236 && typeof options.labOwnerV238 === 'string'
    ? createXenoTrialsLabSequencesV238({ ownerId: options.labOwnerV238,
      getOwnerId: options.getLabOwnerV238 || (() => options.labOwnerV238),
      canAct: () => loaded && !stopped && !assetFailure && windowAvailable()
        && options.canUseLabSequencesV238?.() !== false,
      bank: options.labBankV238, legacyRecording: options.practiceRecordingV209,
      seed: (match.config.seed >>> 0) || 238,
      onCommitBank: typeof options.onLabSequenceBankV238 === 'function' ? options.onLabSequenceBankV238 : () => false }) : null;
  let lastGroundBreakState = null, lastGroundRecoveryHint = '', lastPlayerSuperReady = false;
  let lastPlayerParryCue = '', lastThreatCueV253 = '';
  const originalSize = { width: canvas.width, height: canvas.height };
  let stage = XENO_TRIALS_STAGES_V96.find(s => s.id === getXenoTrialsCurrentStageV239(match));
  let cameraPassesV239 = match.stageLinksV239?.passes ?? 0, cameraRoundV239 = match.round;
  let transitDrawV239 = null;
  let observeStageV211 = createXenoTrialsStageEventsV211(stage.id, match, XENO_TRIALS_ARENA_V96);
  canvas.width = XENO_TRIALS_ARENA_V96.width; canvas.height = XENO_TRIALS_ARENA_V96.height;
  canvas.setAttribute?.('data-xeno-display-scale-v110', String(displayScale));
  canvas.tabIndex = 0; canvas.setAttribute?.('aria-label', hasXenoTrialsFlightV251(match.fighters[0])
    ? 'Xeno Trials : duel aérien. Gauche et droite pour se déplacer, Haut ou Espace pour monter, Bas ou S pour descendre, J K L pour attaquer, P pour la pause.'
    : 'Xeno Trials : duel 2D. Flèches pour se déplacer, J K L pour attaquer, I pour le super chargé, S pour la garde, T pour un défi de présentation, P pour la pause.');

  if ((coopV234 || exhibitionV232 && (exhibitionV232.controls === 'local' || exhibitionV232.mode === 'tag')) && !replayPlayerV232) localInputV232 = createXenoTrialsLocalInputV232({
    window: host, document: doc, canvas, readGamepads, acceptsControls,
    getBindingsV234: readBindingsV234,
    getPadBindingsV235: readPadBindingsV235,
    teamEnabledV235: exhibitionV232?.mode === 'tag', allowInteractV235: Boolean(match.stageLinksV239), inputBufferV239,
    opponentEnabled: Boolean(coopV234 || exhibitionV232?.controls === 'local'),
    opponentGamepadIndex: coopV234 || exhibitionV232?.controls === 'local' ? 1 : null,
    isPaused, isFocused: windowAvailable, requestAnimationFrame: requestFrame, cancelAnimationFrame: cancelFrame,
    onPauseToggle: () => isPaused() ? resume() : pause(), onDisconnect: pause,
    onRelease: (side, input) => releaseControlsV232(side, side === 'player' ? controls() : input),
  });

  function listen(target, type, handler, settings) {
    if (!target?.addEventListener) return;
    target.addEventListener(type, handler, settings); listeners.push(() => target.removeEventListener(type, handler, settings));
  }
  function clearInputs() {
    inputBufferV239.suspend('runtime-clear');
    labSequencesV238?.suspend();
    heldKeys.clear(); buttonKeys.clear(); heldPointers.clear(); for (const key of ACTIONS) virtual[key] = false;
    gamepadInput = {}; gamepad.reset();
    localInputV232?.release('runtime-clear');
    releaseControlsV232('player', controls());
    const captures = [...pointerOwners]; pointerOwners.clear(); touchCellsV253.clear();
    for (const [id, button] of captures) { try { button.releasePointerCapture?.(id); } catch {} }
  }
  function controls(buffered = false) {
    const result = { ...virtual };
    const local = localInputV232?.getPlayerInput({ keyboard: !buffered });
    if (local) for (const action of ACTIONS) if (local[action]) result[action] = true;
    for (const action of ACTIONS) if (gamepadInput[action]) result[action] = true;
    if (!buffered) for (const key of heldKeys) if (keyActionV232(key)) result[keyActionV232(key)] = true;
    if (!buffered) for (const action of heldPointers.values()) result[action] = true;
    if (!buffered) for (const action of buttonKeys.values()) result[action] = true;
    return result;
  }
  function checkpointNow(reason = 'periodic') {
    const saveablePhase = match.phase === 'active' || !hordeProtocol && match.phase === 'round-over';
    // Later round countdowns present an already committed combat transition.
    const waitingForFirstFight = presentationView().blocksSimulation && (hordeProtocol || match.round === 1);
    if (coopV234 || advancedTrainingV234 || exhibitionV232 || replayPlayerV232 || practiceV207 || checkpointing || !loaded || assetFailure || stopped || match.result || !saveablePhase
      || waitingForFirstFight || typeof options.onCheckpoint !== 'function') return false;
    const retry = reason === 'periodic' && checkpointRetry?.delay <= 0 ? checkpointRetry : null;
    if (retry) reason = 'milestone-retry';
    if (reason === 'periodic' && match.tick - lastCheckpointTick < 5 / XENO_TRIALS_STEP_V96) return false;
    lastCheckpointTick = match.tick;
    let saved = false;
    checkpointing = true;
    try { saved = options.onCheckpoint(getXenoTrialsSnapshotV96(match), reason) !== false; } catch {}
    finally { checkpointing = false; }
    checkpointStatus = { saved, tick: match.tick, reason };
    if (saved || stopped) checkpointRetry = null;
    else if (retry) checkpointRetry = retry.remaining > 1 ? { remaining: retry.remaining - 1, delay: CHECKPOINT_RETRY_DELAY } : null;
    else if (CHECKPOINT_MILESTONES.has(reason)) checkpointRetry = { remaining: CHECKPOINT_RETRY_ATTEMPTS, delay: CHECKPOINT_RETRY_DELAY };
    return saved;
  }
  function prepareRoundPresentation() {
    presentation = createXenoPresentationV97(match.round);
    tauntV156 = null;
    for (const key of heldKeys) blockedKeys.add(key);
    clearInputs();
  }
  function defeatedBodiesV186() {
    const bodies = reactions.getDefeated(match);
    // A terminal result parks RAF. Its last image retains the supported KO
    // pose rather than freezing the first standing frame of the collapse.
    return match.result ? bodies.map(ghost => ({ ...ghost, cue: { ...ghost.cue,
      progress:referenceCollapseV253(ghost.fighter) } })) : bodies;
  }
  function referenceCollapseV253(fighter) {
    if (!hasXenoReferenceActionsV253(getXenoTrialsArtV96(fighter.id,fighter.variant),images)) return 1;
    if (match.phase === 'round-over') return clamp((1.8-match.phaseTime)/.45,0,1);
    return outroV155?.phase === 'playing' ? clamp(outroV155.elapsedMs / 450,0,1) : 1;
  }
  function referenceOutroV253() {
    const participants = [...match.fighters,...reactions.getDefeated(match).map(body => body.fighter)]
      .filter(f => f.hp <= 0 && hasXenoReferenceActionsV253(getXenoTrialsArtV96(f.id,f.variant),images))
      .map(f => ({ side:f.side,fighterId:f.id,kind:'reference-collapse-v253' }));
    if (!participants.length || reduceMotion()) return null;
    return {matchId:match.config.matchId,terminalTick:match.tick,winner:match.result.winner,participants,
      phase:'playing',elapsedMs:0,durationMs:450,paused:false,skipped:false,reducedMotion:false};
  }
  function pollGamepad(lostIndex = null) {
    if (replayPlayerV232) return;
    if (localInputV232) { localInputV232.poll(); return; }
    if (typeof readGamepads !== 'function' || stopped || !loaded) return;
    let pads = [];
    try { pads = readGamepads() || []; } catch {}
    if (lostIndex !== null) pads = Array.from(pads).filter(pad => pad?.index !== lostIndex);
    const previous = gamepadView;
    gamepadView = gamepad.sample(pads, { active: acceptsControls(), paused: isPaused(), focused: windowAvailable(),
      allowMoves: true, allowAdvanced: true, allowInteract: Boolean(match.operationV188) });
    gamepadInput = gamepadView.input;
    if (gamepadView.disconnected) { clearInputs(); pause(); }
    else if (gamepadView.pauseToggle) isPaused() ? resume() : pause();
    else if (isPaused() && (previous?.connected !== gamepadView.connected || previous?.needsNeutral !== gamepadView.needsNeutral)) notify(true);
  }
  function pollPausedGamepad() {
    gamepadRaf = null;
    if (stopped || !running || !isPaused() || !windowAvailable()) return;
    pollGamepad();
    if (!stopped && running && isPaused() && gamepadView?.connected && gamepadRaf === null)
      gamepadRaf = requestFrame(pollPausedGamepad);
  }
  function armPausedGamepad() {
    if (!stopped && running && isPaused() && gamepadView?.connected && gamepadRaf === null)
      gamepadRaf = requestFrame(pollPausedGamepad);
  }
  function statusText() {
    if (replayPlayerV232) return replayPlayerV232.getView().issue ? 'Archive interrompue : contrôle de cohérence refusé.'
      : replayPlayerV232.getView().ended ? 'Lecture terminée · Archive vérifiée.' : 'ARCHIVE MIRE · LECTURE';
    const operation = getXenoTrialsOperationHudV188(match);
    if (canRetryReinforcementV253()) return currentLanguageV185() === 'en'
      ? 'Reinforcement unavailable. Press P to retry.' : 'Renfort indisponible. Appuyez sur P pour réessayer.';
    if (assetFailure) return 'Combat suspendu : visuel dédié indisponible. Rechargez pour réessayer.';
    if (streamV253?.waiting()) return currentLanguageV185() === 'en'
      ? 'Loading reinforcements · Timer paused' : 'Chargement des renforts · Chronomètre suspendu';
    if (operation && !presentationView().blocksSimulation) return `${match.paused ? 'PAUSE' : operation.phase} · ${operation.instruction} · ${operation.progress.label}`;
    if (isPaused()) return 'Simulation en pause. Reprendre avec P ou le bouton Reprendre.';
    if (practiceV207) {
      const { state, objectives, index, title, sandbox } = practiceV207.view();
      if (sandbox) return state === 'finished' ? 'Banc libre terminé.' : 'Banc libre en cours.';
      return state === 'complete' ? `${title} · Atelier validé.` : state === 'retry' ? `${title} · Rejouez pour valider l’exercice.` : objectives[index];
    }
    if (hordeProtocol && !presentationView().blocksSimulation) {
      if (match.result) return match.result.winner === 'player' ? 'Secteur sécurisé. Toutes les vagues neutralisées.' : 'Confinement perdu. Évaluation interrompue.';
      const horde = match.hordeV180;
      return `${horde.phase === 'intermission' ? 'Renforts en approche' : 'Contacts actifs'} · Vague ${horde.wave}/${horde.waveCount} · ${horde.alive} contacts actifs · ${horde.totalKills}/${horde.totalEnemies} neutralisés · ${Math.ceil(match.fighters[0].hp)} PV.`;
    }
    if (finisherV207?.phase === 'playing') return getXenoTrialsFinisherCopyV208(finisherV207.kind).playing;
    if (canActivateFinisher()) return getXenoTrialsFinisherCopyV208(finisherV207.kind).offered;
    if (landingV157?.phase === 'playing') return 'Fin de simulation : retour des appuis au sol.';
    if (exitV157?.phase === 'playing' && exitV157.survivalV225) return 'Temps de survie validé. Désengagement des spécimens.';
    if (exitV157?.phase === 'playing') return 'Fin de simulation : sortie des spécimens.';
    if (terminalV156?.phase === 'playing') return terminalV156.kind==='draw' ? 'Égalité : récupération des spécimens.' : 'Fin de présentation : retour à la vigilance.';
    if (presentationView().fighterSlot !== null) return `Présentation : ${getXenoTrialsFighterV96(match.fighters[presentationView().fighterSlot].id).label}`;
    if (presentationView().countdown) return `Manche ${match.round} : ${presentationView().countdown}`;
    if (match.phase === 'intro') return `Manche ${match.round} : préparez-vous.`;
    if (match.phase === 'round-over') return `Manche ${match.round} : ${match.roundWinner === 'draw' ? 'égalité' : match.roundWinner === 'player' ? 'victoire' : 'défaite'}. Manche suivante en préparation.`;
    if (match.phase === 'match-over') return match.result.winner === 'player' ? 'Simulation terminée : victoire.' : match.result.winner === 'opponent' ? 'Simulation terminée : défaite.' : 'Simulation terminée : égalité.';
    return `Manche ${match.round}, ${Math.ceil(match.timeRemaining)} secondes. Santé ${Math.ceil(match.fighters[0].hp)} contre ${Math.ceil(match.fighters[1].hp)}.`;
  }
  function notify(force = false) {
    const player = match.fighters[0], presentationBlocks = presentationView().blocksSimulation;
    sound.observeState(match, { active: loaded && running && !stopped && !isPaused() && !presentationBlocks, focused: windowAvailable() });
    const groundBreakState = getXenoTrialsGroundBreakViewV213(match)?.state ?? null;
    const groundRecoveryHint = getXenoTrialsGroundRecoveryHintV218(match, player);
    const definition = getXenoTrialsFighterV96(player.id);
    const playerSuperReady = !presentationBlocks && getXenoTrialsSuperReadinessV148(match, player, definition).ready;
    const parry = getXenoTrialsParryViewV208(match, player);
    const playerParryCue = parry.openingTicks > 0
      ? (getXenoTrialsRiposteReadinessV208(match, player, definition).ready ? 'riposte' : 'opening')
      : parry.active ? 'parry' : '';
    // Announce a new attack or a switch of side on the first frame. Only
    // throttle ordinary timer/health updates, never a counter opportunity.
    const threat = getXenoTrialsThreatV253(match);
    const threatCue = threat ? [threat.id,threat.stage,threat.kind,threat.where,threat.state].join('/') : '';
    if (stopped || !force && lastThreatCueV253 === threatCue
      && groundBreakState === lastGroundBreakState && groundRecoveryHint === lastGroundRecoveryHint
      && playerSuperReady === lastPlayerSuperReady && playerParryCue === lastPlayerParryCue && notifyElapsed < .12) return;
    lastThreatCueV253 = threatCue;
    lastGroundBreakState = groundBreakState;
    lastGroundRecoveryHint = groundRecoveryHint;
    lastPlayerSuperReady = playerSuperReady;
    lastPlayerParryCue = playerParryCue;
    notifyElapsed = 0;
    const status = statusText();
    if (options.statusElement && status !== lastStatus) options.statusElement.textContent = status;
    lastStatus = status;
    options.onState?.(snapshot());
    if (!replayPlayerV232 && !advancedTrainingV234 && !practiceV207 && !stopped && match.result && !emittedResult) { emittedResult = true; finishReplayV232(); options.onResult?.({ ...match.result, wins: { ...match.result.wins }, playerStats: { ...match.result.playerStats }, opponentStats: { ...match.result.opponentStats },
      ...(match.result.hordeV180 ? { hordeV180: JSON.parse(JSON.stringify(match.result.hordeV180)) } : {}),
      ...(match.result.operationV188 ? { operationV188: JSON.parse(JSON.stringify(match.result.operationV188)) } : {}),
      ...(match.result.stageHazardsV188 ? { stageHazardsV188: JSON.parse(JSON.stringify(match.result.stageHazardsV188)) } : {}) }); }
  }
  function text(content, x, y, size = 16, color = '#d7e9ed', align = 'left', maxWidth = null) {
    const weight = size >= 22 ? 'bold ' : '';
    context.font = `${weight}${size}px monospace`;
    if (maxWidth) {
      const measured = context.measureText(content)?.width;
      if (Number.isFinite(measured) && measured > maxWidth) {
        context.font = `${weight}${Math.max(12, Math.floor(size * maxWidth / measured))}px monospace`;
        let shortened = content;
        while (shortened.length > 1 && context.measureText(shortened + '…').width > maxWidth) shortened = shortened.slice(0, -1);
        if (shortened !== content) content = shortened + '…';
      }
    }
    context.fillStyle = color; context.textAlign = align; context.fillText(content, x, y);
  }
  function bar(x, y, width, ratio, color, reverse = false) {
    context.fillStyle = '#090f14'; context.fillRect(x, y, width, 15);
    context.fillStyle = color; const filled = width * clamp(ratio, 0, 1); context.fillRect(reverse ? x + width - filled : x, y, filled, 15);
    context.strokeStyle = '#53606a'; context.strokeRect(x, y, width, 15);
  }
  function drawArena() {
    if (!getXenoTrialsFranchiseStageSceneV192(stage.id) && !getXenoTrialsStageSceneV190(stage.id)?.replacesArena) {
      drawXenoTrialsArenaLayersV119(context, stage, images, cameraView, match.tick,
        { reducedMotion: reduceMotion(), phase: match.phase, phaseTime: match.phaseTime, roundWinner: match.roundWinner });
      drawXenoTrialsStageMotionV147(context, stage, cameraView, match.tick, reduceMotion(), { ...match, presentation: presentationView() });
    }
    stageSceneRearV190 = drawXenoTrialsStageRearV190(context, stage, images, cameraView, match.tick,
      { reducedMotion: reduceMotion(), phase: match.phase, phaseTime: match.phaseTime });
    stageSceneRearV192 = drawXenoTrialsFranchiseStageRearV192(context, stage, images, cameraView, match.tick,
      { reducedMotion: reduceMotion(), phase: match.phase, phaseTime: match.phaseTime });
    stageEventsV211 = observeStageV211({ presentation: presentationView(), paused: isPaused() && !replaySceneDirtyV232, reducedMotion: reduceMotion() });
    replaySceneDirtyV232 = false;
    drawXenoTrialsStageEventsV211(context, stage, cameraView, stageEventsV211);
    reinforcementV201 = loaded && !assetFailure && !presentationView().blocksSimulation
      ? drawXenoTrialsReinforcementV201(context, match, cameraView, reduceMotion()) : null;
  }
  function drawFighter(fighter, preparedReaction = null) {
    const exitView=getXenoTrialsExitViewV157(match,fighter,exitV157,reduceMotion());
    const landingView=getXenoTrialsLandingViewV157(match,fighter,landingV157,reduceMotion());
    const presentationState = presentationView();
    const reducedMotion = reduceMotion();
    const authoredPresentation = !practiceV207 && !exitView && !landingView
      && getXenoTrialsPresentationViewV230(match, fighter, { presentation: presentationState, outro: outroV155 }, reducedMotion);
    const entry = authoredPresentation?.kind === 'intro' ? introPlateV230(fighter) : null;
    const victory = authoredPresentation?.kind === 'win-final' ? victoryPlateV231(fighter) : null;
    const victoryImage = victory && images.get(victory.path);
    const entryImage = entry && images.get(entry.path);
    const canShowEntry = entryImage && entryImage.complete !== false && entryImage.naturalWidth === entry.sourceWidth
      && entryImage.naturalHeight === entry.sourceHeight;
    const arrivalClock = canShowEntry ? { ...presentationState,
      durationMs: presentationState.durationMs * XENO_TRIALS_PAINTED_INTRO_V230.walkDuration } : presentationState;
    const arrivalView = !practiceV207 && getXenoTrialsArrivalViewV221(match, fighter, arrivalClock, images, reducedMotion);
    if(exitView&&!exitView.visible)return;
    const drawX=exitView?.x??arrivalView?.x??fighter.x,drawFacing=exitView?.direction??fighter.facing;
    const definition = getXenoTrialsFighterV96(fighter.id), art = getXenoTrialsArtV96(fighter.id, fighter.variant);
    const image = images.get(art.path), ground = exitView?.ground ?? landingView?.ground ?? 450 - fighter.y;
    if (!image && streamV253) return; // The central message distinguishes a pending download from a failed one.
    const body = getXenoTrialsBodyBoundsV105(fighter);
    const moveset = fighter.movesetV207;
    const lowPose = moveset?.low && !exitView && !landingView && !captureViewV163;
    const lowScale = lowPose ? getXenoTrialsLowScaleV207(body) : 1;
    const captive = captureViewV163?.target === fighter ? captureViewV163 : null;
    // The floor drawing follows the visible prone body. Its physical hitbox
    // stays unchanged; leaving the shadow at that hitbox stranded it beside
    // the body whenever the paired hands required a visual root offset.
    const shadowBlend = captive?.previous ? captive.mix : 1;
    const plateWidth = captive && ((captive.layout.bounds.right - captive.layout.bounds.left) * shadowBlend
      + (captive.previous ? captive.previous.bounds.right - captive.previous.bounds.left : 0) * (1 - shadowBlend));
    context.fillStyle = '#0008'; context.beginPath(); context.ellipse(captive?.layout.rootX ?? body.center+drawX-fighter.x,
      454, captive ? Math.max(12, plateWidth * .46) : body.width * .68, 11, 0, 0, Math.PI * 2); context.fill();
    if (!image) { text('Visuel indisponible', fighter.x, ground - 90, 12, '#f0b6ac', 'center'); return; }
    const grip = groundGripPoseV213?.actors.find(actor => actor.fighter === fighter);
    if (grip) {
      context.save();
      if (fighter.hitFlash > 0 && !reducedMotion) context.globalAlpha *= .65;
      const drawn = drawXenoTrialsRigV154(context, grip.rig, grip.image, grip.pose, grip.metrics, drawX, ground, drawFacing);
      context.restore();
      if (drawn) {
        rigDrawsV154.set(fighter.side, { ...drawn, groundGripV213: { grappleId: groundGripPoseV213.grappleId, key: grip.contactKey } });
        return;
      }
    }
    const metrics = getXenoTrialsRenderMetricsV110(fighter.id, fighter.variant, displayScale);
    const { width, height, pivotX, bottom, sourceFacing } = metrics;
    const drawKey = fighter.assistV232?.instanceId || fighter.instanceIdV180 || fighter.side;
    function recordPresentation(mode, platePath = null) {
      const painted = platePath && [entry, victory].find(plate => plate?.path === platePath && plate.sourceRect);
      const bounds = painted && getXenoTrialsPaintedEnvelopeV240(painted, metrics.visibleHeight, fighter.facing);
      if (authoredPresentation) rigDrawsV154.set(drawKey, { ...rigDrawsV154.get(drawKey),
        ...(bounds ? { poseV240: { fighterId: fighter.id, variant: fighter.variant, kind: painted.kind, path: painted.path,
          sourceRect: [...painted.sourceRect], support: [fighter.x, ground], bounds: { left: fighter.x + bounds.left, right: fighter.x + bounds.right,
            top: ground - bounds.top, bottom: ground + bounds.bottom }, canonExact: false } } : {}),
        presentationV230: { ...authoredPresentation, mode, ...(platePath ? { platePath } : {}) } });
    }
    drawXenoTrialsPresentationMarksV230(context, authoredPresentation, drawX, ground, body.width, drawFacing);
    if (victory && drawXenoTrialsPresentationPlateV230(context, victoryImage,
      getXenoTrialsPresentationPlateLayoutV230(victory, fighter, metrics, 'victory'), fighter.x, ground)) {
      recordPresentation('painted-victory', victory.path);
      return;
    }
    if (canShowEntry && authoredPresentation.progress >= XENO_TRIALS_PAINTED_INTRO_V230.stanceStarts
      && drawXenoTrialsPresentationPlateV230(context, entryImage,
        getXenoTrialsPresentationPlateLayoutV230(entry, fighter, metrics, 'intro'), fighter.x, ground)) {
      if (arrivalView) rigDrawsV154.set(drawKey, { arrivalV221: arrivalView });
      recordPresentation('painted-intro', entry.path);
      return;
    }
    if (arrivalView && !arrivalView.waiting) {
      const drawn = drawXenoTrialsArrivalV221(context, fighter, art, images, arrivalView, metrics);
      if (drawn) {
        rigDrawsV154.set(drawKey, drawn);
        recordPresentation('native-arrival');
        return;
      }
    }
    if (exitView?.atlasPathV220) {
      const drawn = drawXenoTrialsSpatialOutroV220(context, match, fighter, images, exitView, metrics);
      if (drawn) {
        rigDrawsV154.set(fighter.side, drawn);
        return;
      }
    }
    if (landingView?.airAtlasPathV224) {
      const drawn = drawXenoTrialsWinnerLandingV224(context, match, fighter, images, landingView, metrics);
      if (drawn) {
        rigDrawsV154.set(fighter.side, drawn);
        return;
      }
    }
    if (landingView?.atlasPathV219) {
      const visual = { ...fighter, y: 0 };
      const options = { tick: match.tick, cue: { state: 'ko', progress: landingView.settled ? 1 : 0 },
        x: drawX, y: ground, facing: drawFacing, reducedMotion: reduceMotion(), metrics };
      const runtimeAtlas = getXenoTrialsRuntimeSpriteAtlas(visual, art);
      const drawn = runtimeAtlas?.texture.path === landingView.atlasPathV219
        ? drawXenoTrialsSpriteAtlasV191(context, visual, art, images, { ...options, includeV197: true })
        : drawXenoTrialsSpriteAtlasV188(context, visual, art, images, options)
          || drawXenoTrialsSpriteAtlasV189(context, visual, art, images, options);
      if (drawn) {
        rigDrawsV154.set(fighter.side, { ...drawn, landingV219: landingView });
        return;
      }
    }
    const timeSeconds = match.tick * XENO_TRIALS_STEP_V96;
    const swarmView = swarmMotion(fighter, timeSeconds);
    const displaced = observedMovement(fighter, timeSeconds);
    const evade = moveset?.evade, evadeSpec = getXenoTrialsEvadeSpecV213(evade);
    const guardedRetreat = displaced && match.phase === 'active' && canXenoTrialsGuardRetreatV213(fighter, definition, fighter.previousInput ?? {});
    const defensiveWalk = guardedRetreat || displaced && evadeSpec === XENO_TRIALS_LOW_RETREAT_V213 && evade.ticks <= evadeSpec.travelTicks;
    const drawnGuardedWalk = guardedRetreat && hasXenoTrialsGuardedWalkV218(definition);
    const moving = displaced && !moveset?.evade && (Boolean(fighter.previousInput?.left) !== Boolean(fighter.previousInput?.right))
      && fighter.hp > 0 && !fighter.attack && !fighter.guard && fighter.stun <= 0
      && fighter.hitFlash <= 0 && fighter.y === 0 && match.phase === 'active';
    // The engine owns the attack clock and locked facing. Art cannot restart an
    // attack, extend its active window or change collision/damage/save data.
    const canShowAttack = fighter.hp > 0 && fighter.y === 0 && fighter.stun <= 0
      && fighter.hitFlash <= 0 && !fighter.guard && match.phase === 'active';
    const reference = getXenoReferenceAnimationV252(art);
    let referenceFrameV252 = null;
    if (reference && !exitView && !landingView && !captive && !lowPose) {
      const enabled = match.phase === 'active' && !presentationState.blocksSimulation && fighter.hp > 0
        && fighter.stun <= 0 && fighter.hitFlash <= 0;
      const motion = observedReferenceMotionV252(fighter,timeSeconds,{ context:art.profileId,enabled,
        stature:metrics.visibleHeight,stride:reference.stride });
      referenceFrameV252 = sampleXenoReferenceFrameV252(reference,fighter,timeSeconds,{ enabled,reducedMotion,motion,
        attacking:Boolean(fighter.attack),airAttack:getXenoTrialsAirAttackPhaseV252(fighter) });
    }
    const historicalRig = getXenoTrialsRigV154(definition, art);
    const sequenceCue = historicalRig && (getXenoTrialsSequenceCueV156(historicalRig, match, fighter, presentationState, terminalV156, tauntV156)
      || getXenoTrialsSequenceCueV155(historicalRig, match, fighter, presentationState, outroV155));
    const pilotPose = !exitView && !captureViewV163 && !sequenceCue
      && getXenoTrialsPilotSequenceV197(historicalRig, match, fighter, presentationState, outroV155, reducedMotion, terminalV156);
    const presentationCue = presentationState.blocksSimulation || match.phase === 'round-over'
      || match.phase === 'match-over' || tauntV156?.phase === 'playing';
    const presentationRig = presentationCue && !hordeProtocol && !pilotPose && !sequenceCue && !exitView && !captureViewV163
      && getXenoTrialsPresentationRigV211(definition, art);
    const presentationPose = canDrawXenoTrialsPresentationV211(presentationRig, image) && getXenoTrialsPresentationPoseV211(presentationRig, match, fighter,
      { presentation: presentationState, outro: outroV155, terminal: terminalV156, taunt: tauntV156 }, reducedMotion);
    const authoredRig = !pilotPose && !presentationPose && !sequenceCue && !exitView && !captureViewV163
      && getXenoTrialsRuntimeArticulatedRig(definition, art);
    const authoredCue = authoredRig && getXenoTrialsRigCueV154(authoredRig, match, fighter, presentationState);
    const rig = presentationPose ? presentationRig : authoredCue ? authoredRig : historicalRig;
    const cue = sequenceCue || authoredCue || (rig && getXenoTrialsRigCueV154(rig, match, fighter, presentationState));
    let pose = exitView ? sampleXenoTrialsExitPoseV157(rig, exitView, { width, height, pivotX, bottom }, reducedMotion)
      : pilotPose || presentationPose || (cue && (sequenceCue ? sampleXenoTrialsSequenceV155(rig, cue, reducedMotion) : sampleXenoTrialsRigV154(rig, cue, reducedMotion)));
    if (!exitView && !sequenceCue && !pilotPose && !presentationPose && !authoredCue) pose = sampleXenoTrialsPreparationV163(rig, pose, cue, reducedMotion);
    if(captureViewV163?.attacker===fighter&&(captureViewV163.record.phase==='capture'||captureViewV163.captorRecovery)&&!exitView&&!sequenceCue)pose=captureViewV163.captorPose;
    // Grounded stance fallback shares the authored art and leaves the pivot planted.
    if (lowPose) {
      context.save(); context.translate(0, ground * (1 - lowScale)); context.scale(1, lowScale);
    }
    context.save();
    if(fighter.hitFlash>0 && !reducedMotion) context.globalAlpha*=.65;
    // Native plates have no authored back-facing turn. A short, stationary
    // cross-dissolve changes facing before the first measured step.
    if(exitView&&exitView.fromFacing!==drawFacing&&exitView.turn<1){
      context.globalAlpha=1-exitView.turn;
      const flip=exitView.fromFacing===sourceFacing?1:-1;
      context.save();context.translate(drawX,ground);context.scale(flip,1);
      context.drawImage(image,-width*pivotX,-height*bottom,width,height);context.restore();
      context.globalAlpha=exitView.turn;
    }
    const atlasDrawn=captureViewV163?.target===fighter&&!exitView&&!sequenceCue
      &&drawXenoTrialsCaptureTargetV163(context,images.get(captureViewV163.atlas.path),captureViewV163);
    const spritesBlocked = Boolean(atlasDrawn || exitView || sequenceCue || pilotPose || presentationPose || captureViewV163
      || presentationState.blocksSimulation || authoredCue && authoredCue.clip !== 'recovery');
    const spec = fighter.attack && getXenoTrialsAttackV147(definition, fighter.attack.kind, XENO_TRIALS_ATTACKS_V96[fighter.attack.kind]);
    const newPose = !spritesBlocked && drawXenoTrialsPoseV209(context, fighter, art, images,
      { x: drawX, ground, groundedHeight: height, spec, reducedMotion });
    let referenceDrawV252 = false;
    if (!spritesBlocked && !newPose && referenceFrameV252) {
      const placement = { x:drawX,y:ground,height,floor:450,anchor:'opaque-bottom',facing:fighter.attack?.facing ?? drawFacing };
      const cue = preparedReaction || (fighter.hp <= 0 && match.phase !== 'active'
        ? { state:'ko',progress:referenceCollapseV253(fighter) } : reactions(match,fighter,{ spec }));
      const action = sampleXenoReferenceActionV253(fighter,{ spec,cue,reducedMotion });
      referenceDrawV252 = drawXenoReferenceActionV253(context,art,images,action,placement)
        || drawXenoReferenceFrameV252(context,art,images,referenceFrameV252,placement);
    }
    const ordinarySpritesBlocked = spritesBlocked || Boolean(newPose) || Boolean(referenceDrawV252);
    const reactionBlocked = ordinarySpritesBlocked || Boolean(authoredCue);
    const paintedBreakV240 = fighter.guardBrokenV147 && fighter.stun > 0
      && getXenoTrialsPaintedNativePoseV240(fighter, art, { cue: { state: 'guard-break' }, phase: match.phase, reducedMotion });
    const observedReaction = preparedReaction || (hordeProtocol && match.result && fighter.hp <= 0 ? { state: 'ko', progress: 1 } : null) || reactions(match, fighter, {
      blocked: reactionBlocked && !paintedBreakV240, spec });
    const defenseRig = !reactionBlocked && fighter.hp > 0 && match.phase === 'active'
      ? getXenoTrialsRuntimeDefenseRig(definition, art) : null;
    const actionTakesPriority = defenseRig && fighter.attack && !fighter.guard && fighter.stun <= 0 && fighter.hitFlash <= 0;
    const groundRecovery = !ordinarySpritesBlocked && getXenoTrialsGroundRecoveryV211(match, fighter);
    const reactionCue = groundRecovery || (actionTakesPriority ? null : observedReaction);
    const meshCue = groundRecovery ? { ...groundRecovery, state: groundRecovery.state === 'rise-v211' ? 'recover' : 'guard-break' } : reactionCue;
    const paintedFrameV240 = !referenceDrawV252 && !atlasDrawn && !exitView && !sequenceCue && !pilotPose && !presentationPose && !captureViewV163
      && !presentationState.blocksSimulation && getXenoTrialsPaintedNativePoseV240(fighter, art, {
        spec, cue: fighter.guardBrokenV147 && groundRecovery?.state === 'fall-v211'
          ? { state: 'guard-break', progress: groundRecovery.progress } : reactionCue, phase: match.phase, reducedMotion });
    let paintedDrawV240 = null;
    if (paintedFrameV240) {
      context.save();
      // The atlas already contains its crouched proportions. Undo the legacy
      // low-pose scale locally instead of shrinking the painted body twice.
      if (lowPose) { context.scale(1, 1 / lowScale); context.translate(0, -ground * (1 - lowScale)); }
      paintedDrawV240 = drawXenoTrialsPaintedFrameV240(context, images.get(paintedFrameV240.path), paintedFrameV240,
        { x: drawX, ground, visibleHeight: metrics.visibleHeight, facing: fighter.attack?.facing ?? drawFacing });
      context.restore();
    }
    if (paintedDrawV240) {
      context.restore(); if (lowPose) context.restore();
      rigDrawsV154.set(drawKey, paintedDrawV240); return;
    }
    const spriteOptions = { tick: match.tick, cue: reactionCue, moving: moving || defensiveWalk, guardedRetreat,
      reverseStep: defensiveWalk, distance: swarmView?.distance || 0,
      timeSeconds, spec, metrics: { width, height, pivotX, bottom, sourceFacing },
      x: drawX, y: ground, facing: drawFacing, reducedMotion };
    // A dual-admitted pilot can finish the visual fall on his drawn ground
    // key. The mesh remains the fallback until the optional texture loads.
    const settledOnAtlas = pilotPose?.contactV197?.phase === 'settled' && outroV155?.phase === 'complete'
      && getXenoTrialsSpriteAtlasV197(fighter, art);
    const drawnModernAtlas = (!ordinarySpritesBlocked && match.phase === 'active'
      && drawXenoTrialsRuntimeActionAtlas(context, fighter, art, images, spriteOptions))
      || ((!ordinarySpritesBlocked && (!defensiveWalk || drawnGuardedWalk) || settledOnAtlas) && drawXenoTrialsSpriteAtlasV191(context,
        settledOnAtlas ? { ...fighter, y: 0 } : fighter, art, images, {
          ...spriteOptions, includeV197: true,
          ...(settledOnAtlas ? { cue: { state: 'ko', progress: 1 }, y: XENO_TRIALS_ARENA_V96.floor } : {})
        }));
    const drawnAtlas = drawnModernAtlas || (!ordinarySpritesBlocked && (
      drawXenoTrialsSpriteAtlasV189(context, fighter, art, images, spriteOptions)
      || drawXenoTrialsSpriteAtlasV188(context, fighter, art, images, spriteOptions)));
    const defensePose = !drawnAtlas && defenseRig && fighter.y === 0 && meshCue && sampleXenoTrialsRigV154(defenseRig,
      { clip: meshCue.state, progress: meshCue.progress, elapsed: 0, gain: meshCue.gain }, reducedMotion);
    const reactionDrawn = (defensePose && drawXenoTrialsRigV154(context, defenseRig, image, defensePose,
      spriteOptions.metrics, drawX, ground, drawFacing)) || (!drawnAtlas && !reactionBlocked
        && drawXenoTrialsReactionV186(context, fighter, art, image,
          { cue: meshCue, metrics: spriteOptions.metrics, x: drawX, y: ground, facing: drawFacing, reducedMotion }));
    const swarmDrawn = !referenceDrawV252 && !newPose && !drawnAtlas && !reactionDrawn && !atlasDrawn && !exitView && !sequenceCue && !pilotPose && !presentationPose && !authoredCue && !captureViewV163
      && drawXenoTrialsSwarmSpriteV180(context, fighter, art, image, { ...swarmView,
        metrics: { width, height, pivotX, bottom, sourceFacing },
        spec,
        x: drawX, y: ground, facing: drawFacing, reducedMotion,
        blocked: presentationView().blocksSimulation || match.phase !== 'active' });
    const rigDrawn=referenceDrawV252||atlasDrawn||newPose||drawnAtlas||reactionDrawn||swarmDrawn||pose && drawXenoTrialsRigV154(context,rig,image,pose,{width,height,pivotX,bottom},drawX,ground,drawFacing);
    context.restore();
    if(rigDrawn) rigDrawsV154.set(fighter.assistV232?.instanceId || fighter.instanceIdV180 || fighter.side,{...rigDrawn,
      ...(fighter.instanceIdV232 ? { side: fighter.side, memberInstanceId: fighter.instanceIdV232, assistInstanceId: fighter.assistV232?.instanceId || null } : {}),
      ...(arrivalView ? { arrivalV221: arrivalView } : {}),
      ...(captureViewV163?.attacker===fighter&&(captureViewV163.record.phase==='capture'||captureViewV163.captorRecovery)?{captureV163:getXenoTrialsCaptureReceiptV163(captureViewV163,'captor')}:{}),
      ...(!drawnModernAtlas&&pose?.preparationV163?{preparationV163:{...pose.preparationV163}}:{}),
      ...(exitView?{exitV157:{...exitView,stepped:rigDrawn?.clip==='spatial-exit-v157',pose:pose?.exitPoseV157||null}}:{}),
      ...(pose?.sequenceIdV155 ? {sequenceIdV155:pose.sequenceIdV155,beatV155:pose.beatV155,animation:pose.animation,...(pose.sequenceIdV156?{sequenceIdV156:pose.sequenceIdV156}:{})} : {}),
      ...(presentationPose ? { sequenceIdV211: presentationPose.sequenceIdV211, beatV211: presentationPose.beatV211,
        ...(presentationPose.presentationDownV211 && { settledV211: presentationPose.settledV211 }) } : {}),
      ...(!drawnModernAtlas && pilotPose?.sequenceIdV197 ? { sequenceIdV197: pilotPose.sequenceIdV197, beatV197: pilotPose.beatV197,
        terminalModeV197: pilotPose.terminalModeV197, contactV197: pilotPose.contactV197 } : {}),
      ...(pilotPose?.sequenceIdV212 ? { sequenceIdV212: pilotPose.sequenceIdV212, beatV212: pilotPose.beatV212 } : {}) });
    const attackDrawn = !rigDrawn && canShowAttack && drawEnemyImportAttackV109(context, art, images, {
      attack: fighter.attack, spec: getXenoTrialsAttackV147(definition, fighter.attack?.kind, XENO_TRIALS_ATTACKS_V96[fighter.attack?.kind]), reducedMotion,
      height, x: fighter.x, y: ground, facing: fighter.attack?.facing,
      maxHorizontalExtent: null
    });
    const animated = rigDrawn || attackDrawn || !authoredPresentation && drawEnemyImportAnimationV107(context, art, images, {
      action: moving ? 'move' : 'idle', timeSeconds, height, x: drawX, y: ground, facing: drawFacing,
      maxHorizontalExtent: null,
      reducedMotion
    });
    if (!animated) {
      const flip = drawFacing === sourceFacing ? 1 : -1;
      context.save(); context.translate(drawX, ground); context.scale(flip, 1);
      if(exitView&&exitView.fromFacing!==drawFacing&&exitView.turn<1)context.globalAlpha=exitView.turn;
      if (fighter.hitFlash > 0 && !reducedMotion) context.globalAlpha = .65;
      const modelMotion = !authoredPresentation && getXenoTrialsResearchPoseV210(fighter, art, { spec, moving, tick: match.tick, reducedMotion });
      if (authoredPresentation?.stanceLean) context.transform(1, 0, authoredPresentation.stanceLean * drawFacing * flip, 1, 0, 0);
      else if (modelMotion) context.transform(1, 0, modelMotion.lean, modelMotion.height, 0, 0);
      const destination = [-width * pivotX, -height * bottom, width, height];
      if (art.sourceRectV209) context.drawImage(image, ...art.sourceRectV209, ...destination);
      else context.drawImage(image, ...destination);
      context.restore();
    }
    recordPresentation(animated ? 'native-animation' : 'native-plate');
    if (lowPose) context.restore();
    if(exitView)return;
    if (evade && !reducedMotion && evade.ticks <= evadeSpec.travelTicks) {
      const wake = 24 * (1 - evade.ticks / evadeSpec.travelTicks), rear = drawX - evade.direction * body.width * .3;
      context.save(); context.strokeStyle = '#a4cfcd70'; context.lineWidth = 2;
      context.beginPath(); context.moveTo(rear, ground - 3); context.lineTo(rear - evade.direction * wake, ground - 3); context.stroke(); context.restore();
    }
    if (fighter.guard) {
      context.strokeStyle = '#71e2f0'; context.lineWidth = 4;
      const face = fighter.facing > 0 ? body.right : body.left;
      context.beginPath(); context.arc(face, ground - body.height * lowScale * .55, body.height * lowScale * .48,
        fighter.facing > 0 ? -Math.PI / 2 : Math.PI / 2, fighter.facing > 0 ? Math.PI / 2 : Math.PI * 1.5); context.stroke();
    }
    if (fighter.attack && !spec?.detonationV210 && !spec?.projectileStyleV211 && !(['special', 'super'].includes(fighter.attack.kind)
      && ['flame', 'detonation', 'acid', 'pulse', 'ground-wave', 'acid-cluster', 'aimed-acid'].includes(getXenoTrialsAttackStyleV147(definition, fighter.attack.kind)))) {
      const attack = fighter.attack;
      const baseSpec = getXenoTrialsAttackV147(definition, attack.kind, XENO_TRIALS_ATTACKS_V96[attack.kind]);
      const spec = getXenoTrialsActiveStrikeV210(baseSpec, attack.age), windowStart = spec.startup;
      if (attack.age >= windowStart && attack.age < windowStart + spec.active && (!spec.descendingReachV211 || fighter.y > 0)) {
        context.strokeStyle = ['special', 'super'].includes(attack.kind) ? '#bbf280' : '#f9d5a2'; context.lineWidth = attack.kind === 'light' ? 2 : 4;
        const face = attack.facing > 0 ? body.right : body.left, reach = spec.reach * definition.reach;
        const band = getXenoTrialsStrikeBandV207(body, spec), height = band.top - band.bottom;
        const bandGround = ground - (band.bottom - body.bottom), rises = spec.contactBandV207 === 'anti-air';
        context.beginPath(); context.moveTo(face, bandGround - height * (rises ? .15 : .85));
        context.quadraticCurveTo(face + attack.facing * reach, bandGround - height * .55,
          face + attack.facing * reach * .5, bandGround - height * (rises ? .85 : .15)); context.stroke();
      }
    }
    if (fighter.guardBrokenV147 && fighter.stun > 0) text('GARDE BRISÉE', fighter.x, ground - height * bottom - 12, 12, '#ffb86b', 'center');
    if (hordeProtocol && fighter.side === 'opponent' && fighter.hp > 0) {
      const x = body.center + drawX - fighter.x, y = ground - body.height - 10;
      context.fillStyle = '#061019'; context.fillRect(x - 21, y, 42, 4);
      context.fillStyle = '#dfb776'; context.fillRect(x - 21, y, 42 * clamp(fighter.hp / fighter.maxHpV180, 0, 1), 4);
    }
  }
  function drawFinisherFighter(fighter) {
    const { lock, mix, gain, contact, walkV213, contactX } = finisherViewV207;
    if (mix < 1) {
      context.save(); context.globalAlpha *= 1 - mix;
      drawFighter(fighter);
      context.restore();
    }
    if (mix <= 0) return;
    context.save(); context.globalAlpha *= mix;
    const target = fighter === lock.target;
    const body = getXenoTrialsBodyBoundsV105(fighter);
    const { left, right } = lock.layout.bounds;
    const x = target ? fighter.x : contactX ?? fighter.x;
    const walking = !target && walkV213;
    if (!walking) {
      context.fillStyle = '#0008'; context.beginPath();
      context.ellipse(target ? x : body.center + x - fighter.x, 454, target ? (right - left) * .46 : body.width * .68, 11, 0, 0, Math.PI * 2);
      context.fill();
    }
    const drawn = target ? drawXenoTrialsFloorLockTargetV207(context, images.get(lock.atlas.path), lock, 1)
      : walking ? drawXenoTrialsContactStepV213(context, fighter, finisherViewV207, images)
      : drawXenoTrialsRigV154(context, lock.rig, images.get(lock.rig.path), sampleXenoTrialsFloorLockV207(lock, gain),
        lock.attackerMetrics, x, XENO_TRIALS_ARENA_V96.floor, fighter.facing);
    if (!drawn) drawFighter(fighter);
    context.restore();
    if (drawn) rigDrawsV154.set(fighter.side, { ...drawn, finisherV207: {
      id: finisherV207.id, role: target ? 'target' : 'attacker', mix, contact,
      anchor: lock.targetAnchor, gap: contact ? lock.contactGap : null, x,
      contactKey: lock.contactKey, ...(lock.supportKeys ? { supportKeys: lock.supportKeys } : {}),
      ...(lock.fixture ? { fixtureId: lock.fixture.id } : {}) } });
  }
  function drawTeamActorV238(actor) {
    const fighter = actor.fighter, definition = getXenoTrialsFighterV96(fighter.id);
    const art = getXenoTrialsArtV96(fighter.id, fighter.variant), image = images.get(art.path);
    if (!image || image.complete === false) return null;
    const metrics = getXenoTrialsRenderMetricsV110(fighter.id, fighter.variant, displayScale);
    const rig = getXenoTrialsRuntimeArticulatedRig(definition, art) || getXenoTrialsRigV154(definition, art);
    const pose = rig && sampleXenoTrialsRigV154(rig, actor.cue, reduceMotion());
    const ground = XENO_TRIALS_ARENA_V96.floor - fighter.y;
    const drawn = pose && drawXenoTrialsRigV154(context, rig, image, pose, metrics, fighter.x, ground, fighter.facing);
    if (!drawn) {
      context.save(); context.translate(fighter.x, ground); context.scale(fighter.facing * metrics.sourceFacing, 1);
      context.drawImage(image, -metrics.width * metrics.pivotX, -metrics.height * metrics.bottom, metrics.width, metrics.height);
      context.restore();
    }
    const receipt = { ...(drawn || {}), role: actor.role, id: fighter.id, variant: fighter.variant,
      memberInstanceId: fighter.instanceIdV232, x: fighter.x, y: fighter.y, ground, facing: fighter.facing,
      artPath: art.path, mode: drawn ? 'native-intro-rig' : 'native-neutral-source',
      teamFinisherV238: { id: teamFinisherV238.id, role: actor.role, newPaintedChoreography: false } };
    rigDrawsV154.set(`team:${fighter.instanceIdV232}`, receipt); return receipt;
  }
  function render() {
    if (stopped) return;
    const currentStageId = getXenoTrialsCurrentStageV239(match);
    const passes = match.stageLinksV239?.passes ?? 0;
    if (match.stageLinksV239 && (passes !== cameraPassesV239 || match.round !== cameraRoundV239)) {
      const portal = XENO_TRIALS_STAGE_LINKS_V239.portals[stage.id];
      if (passes === cameraPassesV239 + 1 && match.round === cameraRoundV239
        && portal?.targetStageId === currentStageId) camera.rebase(portal.arrivalX - portal.x);
      else camera.reset();
      cameraPassesV239 = passes; cameraRoundV239 = match.round;
    }
    if (stage.id !== currentStageId) {
      stage = XENO_TRIALS_STAGES_V96.find(entry => entry.id === currentStageId);
      observeStageV211 = createXenoTrialsStageEventsV211(stage.id, match, XENO_TRIALS_ARENA_V96);
      stageEventsV211 = null;
    }
    reactions.refresh(match);
    if (loaded && !assetFailure && streamV253) streamV253.update(match,reactions.getDefeated(match));
    rigDrawsV154.clear();
    finisherViewV207 = getXenoTrialsFinisherViewV207(finisherV207);
    const teamViewV238 = getXenoTrialsTeamFinisherViewV238(teamFinisherV238);
    const reserveV238 = teamViewV238?.actors.find(actor => actor.role === 'reserve')?.fighter;
    teamFinisherDrawV238 = null;
    captureViewV163=(!hordeProtocol&&!exitV157&&!outroPlaying()&&!presentationView().blocksSimulation)?getXenoTrialsCaptureViewV163(match,images,reduceMotion()):null;
    groundGripPoseV213 = hordeProtocol || presentationView().blocksSimulation ? null
      : getXenoTrialsGroundGripPoseV213(match, images, displayScale, reduceMotion());
    if(!exitV157)cameraView = camera.update([...match.fighters.filter(f => !f.eliminatedV234), ...getXenoTrialsAssistActorsV232(match),
      ...(hordeProtocol ? reactions.getDefeated(match).map(body => body.fighter).filter(f => getXenoReferenceActionsV253(getXenoTrialsArtV96(f.id,f.variant))) : []),
      ...(reserveV238 ? [reserveV238] : [])], frameDelta); frameDelta = 0;
    canvas.setAttribute?.('data-xeno-camera-zoom-v119', String(cameraView.zoom));
    drawArena();
    context.save(); context.translate(cameraView.translateX, cameraView.translateY); context.scale(cameraView.zoom, cameraView.zoom);
    const stageLink = getXenoTrialsStageLinksViewV239(match);
    transitDrawV239 = null;
    if (stageLink) {
      const state = stageLink.transit ? 'transit' : stageLink.cooldownTicks > 0 ? 'cooldown'
        : Object.values(stageLink.approvals).some(Boolean) ? 'armed' : stageLink.ready ? 'ready' : 'closed';
      transitDrawV239 = drawXenoTrialsTransitArtV239(context, {
        image: images.get(XENO_TRIALS_TRANSIT_ART_V239.path), x: stageLink.portal.x,
        groundY: XENO_TRIALS_ARENA_V96.floor, state, label: stageLink.portal.label,
        timeMs: match.tick * XENO_TRIALS_STEP_V96 * 1000, reducedMotion: reduceMotion() });
      // Optional painted hardware may fail to load. The visible threshold and
      // frame remain at the same native portal; no invisible passage is needed.
      if (!transitDrawV239) {
        const x = stageLink.portal.x, y = XENO_TRIALS_ARENA_V96.floor;
        context.strokeStyle = stageLink.ready ? '#83d9b4' : '#dfb15b'; context.lineWidth = 12;
        context.strokeRect(x - 310, y - 420, 620, 420);
        text(stageLink.portal.label, x, y - 440, 16, '#dfb15b', 'center', 560);
      }
    }
    finisherFixturesV208 = hordeProtocol ? [] : [
      ...drawXenoTrialsFinisherFixturesV208(context, stage.id, finisherViewV207),
      ...drawXenoTrialsFinisherFixturesV209(context, stage.id, finisherViewV207),
      ...drawXenoTrialsFinisherFixturesV210(context, stage.id, finisherViewV207)
    ];
    neutralFinisherV211 = !hordeProtocol && !match.operationV188
      ? drawXenoTrialsNeutralFinisherV211(context, stage.id, teamViewV238?.neutralView || finisherViewV207, reduceMotion()) : null;
    const operationRear = drawXenoTrialsOperationV188(context, match, XENO_TRIALS_ARENA_V96, { plane: 'rear', reducedMotion: reduceMotion() });
    operationSceneV202 = operationRear?.beacons ? operationRear : null;
    operationSceneV203 = operationRear?.extraction ?? null;
    operationSceneV204 = operationRear?.purge ?? null;
    drawXenoTrialsStageHazardsV188(context, match, XENO_TRIALS_ARENA_V96, { plane: 'rear', reducedMotion: reduceMotion() });
    drawXenoTrialsHazardImageV205(context, getXenoTrialsStageHazardViewV188(match), optionalImageV205, XENO_TRIALS_ARENA_V96.floor);
    drawXenoTrialsAcidV152(context, match, XENO_TRIALS_ARENA_V96, reduceMotion(),
      (ctx, drop, floor) => drawXenoTrialsAcidDropV205(ctx, drop, optionalImageV205, floor));
    drawXenoTrialsAcidPoolImagesV205(context, match, optionalImageV205, XENO_TRIALS_ARENA_V96.floor);
    if (hordeProtocol && !presentationView().blocksSimulation) for (const ghost of defeatedBodiesV186()) {
      context.save(); context.globalAlpha *= ghost.opacity; drawFighter(ghost.fighter, ghost.cue); context.restore();
    }
    const pairedAttacker = finisherViewV207?.lock.attacker ?? captureViewV163?.attacker ?? groundGripPoseV213?.attacker;
    for (const fighter of [...match.fighters.filter(f => !f.eliminatedV234), ...getXenoTrialsAssistActorsV232(match)].sort((a, b) => pairedAttacker
      ? Number(a === pairedAttacker) - Number(b === pairedAttacker) : a.y - b.y)) {
      if (teamViewV238?.actors.some(actor => actor.fighter.instanceIdV232 === fighter.instanceIdV232)) continue;
      if (finisherViewV207 && !finisherViewV207.lock.neutral) drawFinisherFighter(fighter);
      else if (finisherViewV207?.lock.approachV212 && fighter === pairedAttacker) {
        const metrics = getXenoTrialsRenderMetricsV110(fighter.id, fighter.variant, displayScale);
        const approach = drawXenoTrialsIsolationApproachV212(context, fighter, finisherViewV207, metrics, images);
        if (approach) rigDrawsV154.set(fighter.side, approach);
        else drawFighter(fighter);
      } else drawFighter(fighter);
    }
    if (teamViewV238) {
      const actors = [...teamViewV238.actors].reverse().map(actor => drawTeamActorV238(actor)).filter(Boolean);
      const links = drawXenoTrialsTeamFinisherLinksV238(context, teamViewV238,
        { floor: XENO_TRIALS_ARENA_V96.floor, reducedMotion: reduceMotion() });
      teamFinisherDrawV238 = { actors, links, fixture: neutralFinisherV211,
        participantMotion: 'stationary-native-terminal-pivots' };
    }
    const gripContactDrawn = groundGripPoseV213?.contact
      && groundGripPoseV213.actors.every(({ fighter }) => rigDrawsV154.get(fighter.side)?.groundGripV213);
    if (!hordeProtocol) drawXenoTrialsGrappleV153(context, match, getXenoTrialsBodyBoundsV105, XENO_TRIALS_ARENA_V96.floor,
      {showLegacyContactLine:!gripContactDrawn && !Boolean(captureViewV163&&rigDrawsV154.get(captureViewV163.target.side)?.captureV163)});
    // Feedback uses physical hitbox coordinates, not the independently scaled portrait.
    for (const fighter of match.fighters) {
      const definition = getXenoTrialsFighterV96(fighter.id), attack = fighter.attack;
      const movement = fighter.movementV210;
      if (movement) {
        const y = XENO_TRIALS_ARENA_V96.floor + 7;
        context.strokeStyle = movement.kind === 'ground-turn' ? '#e4d397' : '#d5f4e8';
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(fighter.x - movement.direction * 5, y - 4);
        context.lineTo(fighter.x + movement.direction * 5, y);
        context.lineTo(fighter.x - movement.direction * 5, y + 4);
        context.stroke();
      }
      const parry = getXenoTrialsParryViewV208(match, fighter);
      if (parry.active || parry.openingTicks > 0) {
        const body = getXenoTrialsBodyBoundsV105(fighter);
        const edge = fighter.facing > 0 ? body.right : body.left;
        const y = XENO_TRIALS_ARENA_V96.floor - body.bottom - body.height * .52;
        const extent = Math.min(28, body.height * .21);
        context.strokeStyle = parry.active ? '#d5f4e8' : '#f6d888';
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(edge, y - extent);
        context.quadraticCurveTo(edge + fighter.facing * extent, y, edge, y + extent);
        context.stroke();
      }
      if (!attack) continue;
      const establishedSpecial = ['special', 'super'].includes(attack.kind);
      const signature = attack.kind === 'special' ? getXenoTrialsSignatureV147(definition) : attack.kind === 'super' ? getXenoTrialsSuperV148(definition)
        : attack.kind === XENO_TRIALS_RIPOSTE_KIND_V208 ? getXenoTrialsRiposteV208(definition)
        : attack.kind === XENO_TRIALS_GROUND_GRAB_KIND_V212 ? getXenoTrialsGroundGrabV212(definition)
        : getXenoTrialsAlternateSignatureV208(definition, attack.kind);
      if (signature && !signature.spec.detonationV210 && attack.age < signature.spec.startup) {
        const body = getXenoTrialsBodyBoundsV105(fighter);
        context.strokeStyle = '#e4d397'; context.lineWidth = 2;
        context.beginPath(); context.moveTo(body.left, 450 - body.top - 8);
        context.lineTo(body.left + body.width * Math.min(1, attack.age / signature.spec.startup), 450 - body.top - 8); context.stroke();
        const name = currentLanguageV185() === 'en' ? signature.labelEn ?? signature.label : signature.label;
        text(name.toUpperCase(), fighter.x, 450 - body.top - 18, 12, '#e4d397', 'center');
      }
      if (!establishedSpecial && !signature?.spec.detonationV210) continue;
      const style = getXenoTrialsAttackStyleV147(definition, attack.kind);
      if (!['flame', 'detonation'].includes(style)) continue;
      const body = getXenoTrialsBodyBoundsV105(fighter), spec = getXenoTrialsAttackV147(definition, attack.kind, XENO_TRIALS_ATTACKS_V96.special);
      if (style === 'flame' && attack.age >= spec.startup && attack.age < spec.startup + spec.active) {
        if (!drawXenoTrialsFlameConeV205(context, fighter, body, spec, optionalImageV205, XENO_TRIALS_ARENA_V96.floor))
          drawSynthConeV110(context, attack.facing > 0 ? body.right : body.left, 450 - fighter.y - body.height * .55, attack.facing, spec.reach);
      }
      if (style === 'detonation' && !attack.hit) {
        context.strokeStyle = '#ffb364'; context.lineWidth = 3;
        context.strokeRect(body.left - 5, 450 - body.top - 5, body.width + 10, body.height + 10);
        const english = currentLanguageV185() === 'en';
        const nativeName = definition.family === 'synthetic'
          ? english ? 'OVERLOAD' : 'SURCHARGE'
          : english ? 'DETONATION' : 'DÉTONATION';
        const name = signature?.spec.detonationV210 ? english ? signature.labelEn : signature.label : nativeName;
        text(name.toUpperCase(), fighter.x, 450 - body.top - 13, 12, '#ffca83', 'center');
      }
    }
    for (const effect of match.synthEffectsV110 || []) {
      if (drawXenoTrialsAcidSplashV205(context, effect, optionalImageV205, XENO_TRIALS_ARENA_V96.floor)) continue;
      drawXenoTrialsDetonationV205(context, effect, optionalImageV205, XENO_TRIALS_ARENA_V96.floor);
      context.fillStyle = effect.kind === 'acid-death-v151' ? '#c1f07833' : '#ffc56c55';
      context.strokeStyle = effect.kind === 'acid-death-v151' ? '#c1f078' : '#ffecc5'; context.lineWidth = 3; context.beginPath();
      context.arc(effect.x, 450 - effect.y, effect.radius * Math.max(effect.kind === 'acid-death-v151' ? .65 : 0, 1 - effect.life / .4), 0, Math.PI * 2); context.fill(); context.stroke();
    }
    for (const projectile of match.projectiles) {
      if (drawXenoTrialsProjectileV205(context, projectile, optionalImageV205, XENO_TRIALS_ARENA_V96.floor)) continue;
      if (projectile.style === 'ground-wave') {
        context.strokeStyle = '#e4d397'; context.lineWidth = 3;
        context.beginPath(); context.moveTo(projectile.x - 7, 450);
        context.lineTo(projectile.x, 450 - projectile.radiusV147 * 2); context.lineTo(projectile.x + 7, 450); context.stroke();
        continue;
      }
      context.fillStyle = projectile.style === 'acid' ? '#c1f078' : '#a7dafa';
      context.beginPath(); context.ellipse(projectile.x, 450 - projectile.y, projectile.signatureIdV147 ? 7 : 13, 7, 0, 0, Math.PI * 2); context.fill();
    }
    drawXenoTrialsOperationV188(context, match, XENO_TRIALS_ARENA_V96, { plane: 'front' });
    drawXenoTrialsStageHazardsV188(context, match, XENO_TRIALS_ARENA_V96, { plane: 'front', reducedMotion: reduceMotion() });
    if (labV236?.diagnostics) drawXenoTrialsLabDiagnosticsV237(context, getXenoTrialsLabDiagnosticsV237(match), { floor: XENO_TRIALS_ARENA_V96.floor });
    context.restore();
    if (!getXenoTrialsFranchiseStageSceneV192(stage.id) && !getXenoTrialsStageSceneV190(stage.id)?.replacesArena) drawXenoTrialsArenaOverlayV119(context, stage, cameraView, reduceMotion() ? 0 : match.tick,
      { images, reducedMotion: reduceMotion(), phase: match.phase, phaseTime: match.phaseTime, roundWinner: match.roundWinner });
    stageSceneFrontV190 = drawXenoTrialsStageFrontV190(context, stage, images, cameraView, match.tick,
      { reducedMotion: reduceMotion(), phase: match.phase, phaseTime: match.phaseTime });
    stageSceneFrontV192 = drawXenoTrialsFranchiseStageFrontV192(context, stage, images, cameraView, match.tick,
      { reducedMotion: reduceMotion(), phase: match.phase, phaseTime: match.phaseTime });
    if (hordeProtocol && options.htmlHud !== true) {
      const player = match.fighters[0], def = getXenoTrialsFighterV96(player.id), horde = match.hordeV180;
      text(`OPÉRATEUR / ${def.label}`, 30, 31, 17); bar(30, 44, 350, player.hp / def.hp, '#6bd4c5');
      text(`PV ${Math.ceil(player.hp)} · VAGUE ${horde.wave}/${horde.waveCount}`, 30, 95, 14);
      text(`CONTACTS ${horde.alive} · NEUTRALISÉS ${horde.totalKills}/${horde.totalEnemies}`, 970, 31, 15, '#edba74', 'right');
      text(`${Math.ceil(match.timeRemaining)} s`, 970, 61, 24, '#eee3bd', 'right');
      if (reinforcementV201 && !isPaused()) text(reinforcementV201.label, 500, 130, 15, '#f5c078', 'center', 580);
      const boss = getXenoTrialsHordeBossViewV186(hordeProtocol, horde, match.fighters);
      if (boss && ['active', 'incoming'].includes(boss.phase)) {
        const definition = getXenoTrialsFighterV96(boss.fighterId);
        text(`CONTACT MAJEUR / ${definition.label} · ${Math.ceil(boss.hp)} PV`, 970, 106, 14, '#ffb875', 'right');
        bar(585, 119, 385, boss.hp / boss.maxHp, '#ce7857');
      }
    }
    if (!hordeProtocol && options.htmlHud !== true) match.fighters.forEach((fighter, i) => {
      const def = getXenoTrialsFighterV96(fighter.id), x = i === 0 ? 30 : 585;
      text(`${i === 0 ? 'VOUS' : 'ADVERSAIRE'} / ${def.label}`, i === 0 ? 30 : 970, 31, 17, '#e4e9eb', i === 0 ? 'left' : 'right', 385);
      bar(x, 44, 385, fighter.hp / def.hp, i === 0 ? '#6bd4c5' : '#ed858e', i === 1);
      bar(x, 65, 385, fighter.stamina / def.stamina, '#ddbf69', i === 1);
      text(`PV ${Math.ceil(fighter.hp)} / ${def.hp}  •  END ${Math.floor(fighter.stamina)}`, i === 0 ? 30 : 970, 99, 12, '#bfc9d0', i === 0 ? 'left' : 'right');
      const superState = getXenoTrialsSuperReadinessV148(match, fighter, def);
      if (superState.supported) text(`SUPER ${Math.floor(superState.meter)} / 100${superState.ready ? ' · I' : ''}`, i === 0 ? 30 : 970, 115, 11, '#ddbf69', i === 0 ? 'left' : 'right');
      const wins = match.wins[fighter.side];
      for (let n = 0; n < match.config.roundsToWin; n++) { context.fillStyle = n < wins ? '#fae5a3' : '#424c58'; context.fillRect(i === 0 ? 426 + n * 15 : 559 - n * 15, 44, 10, 10); }
    });
    if (!hordeProtocol && options.htmlHud !== true) {
      text(`${Math.ceil(match.timeRemaining)}`, 500, 61, 32, '#eee3bd', 'center');
      text(`MANCHE ${match.round}`, 500, 96, 12, '#b4c4d2', 'center');
    }
    if (stageLink) {
      const line = match.phase === 'match-over' ? 'ÉVALUATION TERMINÉE' : isPaused() ? 'LIAISON SUSPENDUE'
        : match.phase !== 'active' ? 'LIAISON EN ATTENTE'
        : stageLink.transit ? 'TRANSIT AUTORISÉ' : stageLink.cooldownTicks > 0 ? 'PRESSURISATION'
        : stageLink.ready ? `BAIE DISPONIBLE · OPÉRATEURS ${Number(stageLink.approvals.player) + Number(stageLink.approvals.opponent)} / 2`
          : 'REJOINDRE LA BAIE DE TRANSIT';
      // Sector telemetry belongs to the game screen. Command bindings stay in
      // the pause menu, alongside the other fighting-game controls.
      text(`${stage.label} · ${line}`, 500, 144, 12, '#b5d9d5', 'center', 760);
    }
    const intro = presentationView();
    // A short round can finish before the fight signal fades. Terminal and
    // intermission frames must never freeze that announcement over the result.
    const showPresentation = loaded && !match.paused && match.phase === 'active';
    if (showPresentation && intro.fighterSlot !== null) {
      const fighter = match.fighters[intro.fighterSlot], def = getXenoTrialsFighterV96(fighter.id);
      // Keep the introduction below the support plane: tall specimens must
      // remain visible at their native scale throughout their presentation.
      context.fillStyle = '#061019df'; context.fillRect(200, 472, 600, 72);
      text(`${intro.fighterSlot === 0 ? 'VOTRE SPÉCIMEN' : coopV234 ? 'PARTENAIRE' : 'ADVERSAIRE'} / ${def.label.toUpperCase()}`, 500, 500, 24, stage.accent, 'center', 570);
      const family = def.mechanical === true ? 'AUTOMATON'
        : { synthetic: 'SYNTHÉTIQUE', pathogen: 'PATHOGÈNE', xenomorph: 'XÉNOMORPHE', engineer: 'INGÉNIEUR', human: 'HUMAIN', hybrid: 'HYBRIDE' }[def.family];
      const role = { balanced: 'POLYVALENT', agile: 'MOBILE', tank: 'DÉFENSIF', ranged: 'DISTANCE' }[def.role];
      text(`${def.hp} PV  •  ${family}  •  ${role}`, 500, 528, 15, '#d4e1e7', 'center', 570);
    } else if (showPresentation && ['countdown', 'fight'].includes(intro.phase)) {
      text(intro.countdown ? String(intro.countdown) : 'COMBAT', 500, 235, 54, '#efe8cb', 'center');
    }
    drawXenoTrialsClashV233(context, getXenoTrialsClashViewV233(match), { language: currentLanguageV185() });
    const resultHeading = match.result?.winner === 'player' ? 'VICTOIRE' : match.result?.winner === 'opponent' ? 'DÉFAITE' : 'ÉGALITÉ';
    if (match.result && outroPlaying() && !isPaused()) {
      context.fillStyle = '#061019df'; context.fillRect(360, 481, 280, 41);
      text(resultHeading, 500, 508, 22, '#efe8cb', 'center');
    }
    // The accessible HTML pause dialog owns its text; standalone canvas
    // integrations retain the original pause instructions.
    if (!assetFailure && !isPaused() && streamV253?.waiting()) {
      context.fillStyle = '#061019e8'; context.fillRect(150,216,700,106);
      const english = currentLanguageV185() === 'en';
      text(english ? 'LOADING REINFORCEMENTS' : 'CHARGEMENT DES RENFORTS',500,255,25,'#efe8cb','center');
      text(english ? 'Timer paused' : 'Chronomètre suspendu',500,290,15,'#b6cbd2','center');
    } else if (canRetryReinforcementV253()) {
      if (!options.htmlHud) {
        const english = currentLanguageV185() === 'en';
        context.fillStyle = '#061019e8'; context.fillRect(150,216,700,106);
        text(english ? 'REINFORCEMENT UNAVAILABLE' : 'RENFORT INDISPONIBLE',500,255,25,'#efe8cb','center');
        text(english ? 'Press P to retry' : 'Appuyez sur P pour réessayer',500,290,15,'#b6cbd2','center');
      }
    } else if (!loaded || assetFailure || (isPaused() ? options.htmlHud !== true : match.phase !== 'active' && !outroPlaying())) {
      context.fillStyle = '#061019b8'; context.fillRect(150, 216, 700, 106);
      const heading = !loaded ? 'CHARGEMENT DES SPÉCIMENS' : assetFailure ? 'VISUEL INDISPONIBLE' : isPaused() ? 'SIMULATION EN PAUSE' : match.phase === 'intro' ? `MANCHE ${match.round}` : match.phase === 'round-over' ? match.roundWinner === 'draw' ? 'ÉGALITÉ' : match.roundWinner === 'player' ? 'MANCHE REMPORTÉE' : 'MANCHE PERDUE' : resultHeading;
      text(heading, 500, 255, 25, '#efe8cb', 'center');
      if (!options.htmlHud || assetFailure || match.phase === 'match-over') {
        text(assetFailure ? 'Rechargez le module pour réessayer.' : isPaused() ? 'P / Échap ou bouton Reprendre' : match.phase === 'match-over' ? 'Résultat transmis au terminal.'
          : hasXenoTrialsFlightV251(match.fighters[0]) ? 'Haut : monter • Bas : descendre • Neutre : altitude stable'
          : 'J frappe • K lourd • L spécial • I super • S garde', 500, 290, 15, '#b6cbd2', 'center');
      }
    }
  }
  function pause() {
    if (replayPlayerV232) {
      if (stopped || replayPlayerV232.getView().paused) return false;
      replayPlayerV232.pause(); previousTime = null;
      if (raf !== null) cancelFrame(raf); raf = null; sound.pause(); notify(true); render(); return true;
    }
    if (stopped || isPaused() || practiceV207 && !practiceV207.active
      || advancedTrainingV234 && advancedTrainingV234.view().state !== 'active'
      || match.phase === 'match-over' && !outroPlaying()) return false;
    for (const key of heldKeys) blockedKeys.add(key);
    clearInputs();
    teamFinisherV238 = pauseXenoTrialsTeamFinisherV238(teamFinisherV238, true);
    if (match.phase === 'match-over') { if(outroV155)outroV155 = {...outroV155,paused:true}; if(terminalV156)terminalV156={...terminalV156,paused:true}; if(exitV157)exitV157={...exitV157,paused:true}; if(landingV157)landingV157={...landingV157,paused:true}; finisherV207=pauseXenoTrialsFinisherV207(finisherV207,true); }
    else setPausedV232(true);
    previousTime = null; frameDelta = 0;
    if (raf !== null) cancelFrame(raf); raf = null;
    sound.pause();
    checkpointNow('pause'); saveCoopCheckpointV236('pause'); armPausedGamepad();
    notify(true); render(); return true;
  }
  function canEditLabV236() {
    return Boolean(labV236 && running && loaded && !stopped && !assetFailure && windowAvailable()
      && match.paused && match.phase === 'active' && practiceV207.active && !presentationView().blocksSimulation);
  }
  function setLabSpeedV236(speed) {
    if (![.25, .5, 1].includes(speed) || !canEditLabV236()) return false;
    labV236.speed = speed;
    previousTime = null; frameDelta = 0;
    render(); notify(true); return true;
  }
  function stepLabFrameV236() {
    if (!canEditLabV236() || outroPlaying() || tauntV156?.phase === 'playing') return false;
    const before = match.tick, input = {};
    // The pause entry already released physical controls. Do not pause again
    // after every frame: native pause gates would erase an evolving parry or
    // movement state. No observer/callback sees the temporary unpaused state.
    match.paused = false; match.accumulator = 0;
    try {
      const sequenceInput = labSequencesV238?.beforeStep(match, input);
      stepXenoTrialsMatchV96(match, XENO_TRIALS_STEP_V96, input,
        sequenceInput === undefined ? practiceV207.opponentInput(input) : sequenceInput);
      labSequencesV238?.afterStep(match, input);
      practiceV207.observe(input, match.tick !== before);
    } finally { match.paused = true; match.accumulator = 0; previousTime = null; }
    if (match.tick === before) return false;
    labV236.frameSteps++;
    if (!practiceV207.active) { running = false; clearInputs(); }
    frameDelta = XENO_TRIALS_STEP_V96;
    notifyElapsed += XENO_TRIALS_STEP_V96;
    render(); notify(true); return true;
  }
  function resume() {
    if (replayPlayerV232) {
      if (stopped || !loaded || !windowAvailable() || !replayPlayerV232.play()) return false;
      running = true; previousTime = null; canvas.focus?.({preventScroll:true});
      if (raf === null) raf = requestFrame(frame); notify(true); return true;
    }
    if (stopped || !isPaused() || !loaded || !windowAvailable()
      || advancedTrainingV234 && advancedTrainingV234.view().state !== 'active'
      || match.phase === 'match-over' && !outroPlaying()) return false;
    if (assetFailure) {
      if (!streamV253?.retryMissing()) return false;
      assetFailure = false;
    }
    clearInputs();
    if (gamepadRaf !== null) cancelFrame(gamepadRaf); gamepadRaf = null;
    teamFinisherV238 = pauseXenoTrialsTeamFinisherV238(teamFinisherV238, false);
    if (match.phase === 'match-over') { if(outroV155)outroV155 = {...outroV155,paused:false}; if(terminalV156)terminalV156={...terminalV156,paused:false}; if(exitV157)exitV157={...exitV157,paused:false}; if(landingV157)landingV157={...landingV157,paused:false}; finisherV207=pauseXenoTrialsFinisherV207(finisherV207,false); }
    else setPausedV232(false);
    if (practiceV207) releaseControlsV232('opponent', {});
    sound.resume(match);
    previousTime = null; canvas.focus?.({preventScroll:true}); notify(true);
    if (!stopped && running && raf === null) raf = requestFrame(frame);
    return !stopped;
  }
  function canSkipSequence() {
    if (stopped || !loaded || assetFailure || isPaused() || !windowAvailable()) return false;
    return Boolean(outroPlaying() || practiceV207?.canCloseOutroV211()
      || match.phase === 'active' && ['intro-player', 'intro-opponent'].includes(presentation.phase));
  }
  function skipSequence() {
    if (!canSkipSequence()) return false;
    if (teamFinisherPendingV238() && teamFinisherV238.phase === 'offered') {
      teamFinisherV238 = skipXenoTrialsTeamFinisherV238(teamFinisherV238);
      clearInputs(); previousTime = null; render(); notify(true); return true;
    }
    let changed = false;
    if (outroPlaying() || practiceV207?.canCloseOutroV211()) {
      finisherV207 = skipXenoTrialsFinisherV207(finisherV207);
      teamFinisherV238 = skipXenoTrialsTeamFinisherV238(teamFinisherV238);
      outroV155 = skipXenoTrialsOutroV155(outroV155); terminalV156=skipXenoTrialsOutroV155(terminalV156); exitV157=skipXenoTrialsOutroV155(exitV157); landingV157=skipXenoTrialsOutroV155(landingV157); running = false; changed = true;
      if (raf !== null) cancelFrame(raf); raf = null;
      if (!practiceV207?.terminalFinishedV221(finisherV207, { explicitSkip: true, reducedMotion: reduceMotion() }))
        practiceV207?.closedOutroV211();
    } else if (match.phase === 'active') {
      const next = skipXenoTrialsIntroV155(presentation);
      changed = next !== presentation; presentation = next;
      if (changed) practiceV207?.skippedIntroV210();
    }
    if (!changed) return false;
    for (const key of heldKeys) blockedKeys.add(key);
    clearInputs(); previousTime = null; frameDelta = 0;
    canvas.focus?.({ preventScroll: true });
    render(); notify(true); return true;
  }
  function canActivateFinisher() {
    return !teamFinisherPendingV238() && (emittedResult || practiceV207?.allowsFinisherV221() === true) && running && !stopped && !assetFailure && !isPaused() && !reduceMotion() && windowAvailable()
      && finisherV207?.phase === 'offered' && options.canActivateFinisher?.() !== false;
  }
  function confirmTeamFinishV238(side) {
    if (!emittedResult || !running || !loaded || stopped || assetFailure || isPaused() || !windowAvailable()
      || reduceMotion() || options.canActivateFinisher?.() === false || teamFinisherV238?.phase !== 'offered') return false;
    const next = confirmXenoTrialsTeamFinisherV238(teamFinisherV238, side);
    if (next === teamFinisherV238) return false;
    teamFinisherV238 = next; previousTime = null; render(); notify(true); return true;
  }
  function closeTeamPresentationV238() {
    finisherV207 = skipXenoTrialsFinisherV207(finisherV207);
    outroV155 = skipXenoTrialsOutroV155(outroV155); terminalV156 = skipXenoTrialsOutroV155(terminalV156);
    exitV157 = skipXenoTrialsOutroV155(exitV157); landingV157 = skipXenoTrialsOutroV155(landingV157);
  }
  function activateFinisher(id) {
    if (!canActivateFinisher()) return false;
    const next = activateXenoTrialsFinisherV207(finisherV207, id);
    if (next === finisherV207) return false;
    finisherV207 = next;
    previousTime = null;
    canvas.focus?.({ preventScroll: true });
    render(); notify(true);
    return true;
  }
  function taunt() {
    if (hordeProtocol || !acceptsControls() || tauntV156?.phase === 'playing') return false;
    const next=createXenoTrialsTauntV156(match,presentationView(),controls(),reduceMotion(),images);
    if(!next)return false;
    tauntV156=next; render(); notify(true); return !stopped;
  }
  function keydown(event) {
    if (replayPlayerV232 && !['KeyP', 'Escape'].includes(event.code)) return;
    const rejectPressV239 = () => {
      const action = keyActionV232(event.code);
      if (action && !localInputV232?.ownsKey(event.code)) inputBufferV239.press('player', `key:${event.code}`, action,
        { accepted: false, repeat: event.repeat === true });
    };
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) { rejectPressV239(); return; }
    const tag = String(event.target?.tagName || '').toLowerCase();
    if (['input', 'select', 'textarea'].includes(tag) || event.target?.isContentEditable
      || event.target?.closest?.('input, select, textarea, [contenteditable]:not([contenteditable="false"])')) { rejectPressV239(); return; }
    if (teamFinisherV238?.phase === 'offered' && ['KeyF', 'NumpadEnter'].includes(event.code)) {
      event.preventDefault?.(); if (!event.repeat) confirmTeamFinishV238(event.code === 'KeyF' ? 'player' : 'opponent'); return;
    }
    if (localInputV232?.ownsOpponentKey(event.code)) return;
    if (!event.repeat && (keyActionV232(event.code) || ['KeyP', 'Escape', 'KeyT'].includes(event.code))) void sound.unlock(event);
    if (['KeyP', 'Escape'].includes(event.code)) {
      event.preventDefault?.(); if (!event.repeat) isPaused() ? resume() : pause(); return;
    }
    if (event.code === 'KeyF' && canActivateFinisher()) {
      event.preventDefault?.(); if (!event.repeat) activateFinisher(); return;
    }
    // Native menu buttons keep Space/Enter activation. Combat control buttons
    // have their own root handler; bubbling must never add a second jump/input.
    if (['button', 'a', 'summary'].includes(tag)
      || event.target?.closest?.('button, a[href], summary, [role="button"], [role="link"]')) { rejectPressV239(); return; }
    if (event.code === 'KeyT') { event.preventDefault?.(); if(!event.repeat)taunt(); return; }
    if (keyActionV232(event.code)) {
      inputBufferV239.press('player', `key:${event.code}`, keyActionV232(event.code),
        { accepted: acceptsControls() && !blockedKeys.has(event.code), repeat: event.repeat === true });
      event.preventDefault?.();
      // Repeats originating in a menu or during an unavailable phase cannot
      // manufacture a fresh combat press after focus/countdown returns.
      if (!acceptsControls() || event.repeat && !heldKeys.has(event.code)) blockedKeys.add(event.code);
      else if (!blockedKeys.has(event.code)) heldKeys.add(event.code);
    }
  }
  function registerInputs() {
    listen(host, 'keydown', keydown);
    listen(host, 'keyup', event => { inputBufferV239.release(null, `key:${event.code}`); inputBufferV239.release('player', `button:${event.code}`); heldKeys.delete(event.code); blockedKeys.delete(event.code); buttonKeys.delete(event.code); if (replayPlayerV232 || localInputV232?.ownsOpponentKey(event.code)) return; releaseControlsV232('player', controls()); });
    // A pause can release pointer capture and clear its former owner. The real
    // contact may subsequently end outside that element; retain its quarantine
    // until this physical release, then admit the next contact with the same ID.
    for (const type of ['pointerup', 'pointercancel']) listen(host, type, event => {
      inputBufferV239.release('player', `pointer:${event.pointerId}`);
      const released = heldPointers.delete(event.pointerId);
      pointerOwners.delete(event.pointerId); touchCellsV253.delete(event.pointerId);
      if (released) releaseControlsV232('player', controls());
    });
    listen(host, 'blur', pause);
    listen(host, 'focus', () => { if (isPaused()) { pollGamepad(); armPausedGamepad(); } });
    listen(host, 'pagehide', () => { if (!pause()) checkpointNow('pagehide'); });
    listen(host, 'gamepadconnected', () => { pollGamepad(); armPausedGamepad(); });
    listen(host, 'gamepaddisconnected', event => {
      if (!localInputV232 && gamepadView?.connected && gamepadView.index === event.gamepad?.index)
        pollGamepad(event.gamepad.index);
    });
    listen(doc, 'visibilitychange', () => { if (doc.hidden) pause(); });
    listen(doc, 'focusin', event => {
      const target = event.target, control = target?.closest?.('[data-xeno-action]') || target?.closest?.('[data-xt-touch-action]');
      const returning = target?.closest?.('[data-xt="return"]');
      const fullscreen = target?.closest?.('[data-xt="tablet-fullscreen"]');
      const finishing = finisherV207?.phase === 'offered'
        && target?.closest?.('[data-xt="finisher"], [data-xt="finisher-alternative"]');
      const teamFinishing = teamFinisherV238?.phase === 'offered'
        && target?.closest?.('[data-xt="team-finish-j1"], [data-xt="team-finish-j2"]');
      if (returning || fullscreen) {
        // Tablet controls stay activatable while held combat inputs are released.
        for (const key of heldKeys) blockedKeys.add(key);
        clearInputs();
      }
      // Accessible combat buttons and native round transitions own their
      // explicit activation. Their focus must not insert a competing pause.
      if (target === canvas || returning || fullscreen || finishing || teamFinishing || control && options.controlsRoot?.contains(control)
        || target?.closest?.('[data-xt="pause"], [data-xt="resume-overlay"], [data-xt="skip-sequence"], [data-xt="taunt"], [data-xt="next"], [data-xt="practice-record"], [data-xt="practice-telemetry-toggle"]')) return;
      pause();
    });
    listen(canvas, 'pointerdown', event => { void sound.unlock(event); canvas.focus?.({ preventScroll: true }); });
    if (options.touchZonesV217) {
      const aimTouch = event => {
        const cell = xenoTouchCellV253(canvas.getBoundingClientRect(),event.clientX,event.clientY,touchCellsV253.get(event.pointerId));
        if (cell === null) {
          inputBufferV239.release('player', `pointer:${event.pointerId}`);
          touchCellsV253.delete(event.pointerId);
          if (heldPointers.delete(event.pointerId)) releaseControlsV232('player',controls());
          return;
        }
        touchCellsV253.set(event.pointerId,cell);
        const action = touchMapV253[cell];
        if (heldPointers.get(event.pointerId) !== action) {
          inputBufferV239.release('player', `pointer:${event.pointerId}`);
          inputBufferV239.press('player', `pointer:${event.pointerId}`, action, { accepted: acceptsControls() });
        }
        heldPointers.set(event.pointerId, action);
      };
      listen(canvas, 'pointerdown', event => {
        if (accessV253.layout !== 'zones' || event.pointerType !== 'touch' || !acceptsControls()) return;
        event.preventDefault();
        aimTouch(event);
        pointerOwners.set(event.pointerId, canvas);
        try { canvas.setPointerCapture(event.pointerId); } catch {}
      });
      listen(canvas, 'pointermove', event => {
        if (pointerOwners.get(event.pointerId) === canvas) aimTouch(event);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(canvas, type, event => {
        if (pointerOwners.get(event.pointerId) !== canvas) return;
        inputBufferV239.release('player', `pointer:${event.pointerId}`);
        heldPointers.delete(event.pointerId);
        pointerOwners.delete(event.pointerId); touchCellsV253.delete(event.pointerId);
        releaseControlsV232('player', controls());
      });
    }
    const root = options.controlsRoot;
    listen(root, 'keydown', event => {
      if (!['Space', 'Enter'].includes(event.code) || event.ctrlKey || event.metaKey || event.altKey) return;
      const button = event.target?.closest?.('[data-xeno-action]') || event.target?.closest?.('[data-xt-touch-action]');
      const action = button?.getAttribute('data-xeno-action') || button?.getAttribute('data-xt-touch-action');
      if (!ACTIONS.has(action) || !root.contains(button)) return;
      event.preventDefault?.(); event.stopPropagation?.();
      inputBufferV239.press('player', `button:${event.code}`, action,
        { accepted: acceptsControls(), repeat: event.repeat === true });
      if (!event.repeat && acceptsControls()) { void sound.unlock(event); buttonKeys.set(event.code, action); }
    });
    listen(root, 'keyup', event => {
      if (!['Space', 'Enter'].includes(event.code)) return;
      // Keyup may target a different button after keyboard focus moves.
      inputBufferV239.release('player', `button:${event.code}`);
      const released = buttonKeys.delete(event.code);
      releaseControlsV232('player', controls());
      if (released) { event.preventDefault?.(); event.stopPropagation?.(); }
    });
    listen(root, 'focusout', () => { inputBufferV239.suspend('button-focus'); buttonKeys.clear(); releaseControlsV232('player', controls()); });
    listen(root, 'pointerdown', event => {
      // Secondary mouse/pen buttons retain their native meaning; multi-touch
      // contacts use button 0 and must not be rejected by isPrimary.
      if (event.button !== undefined && event.button !== 0) return;
      const button = event.target?.closest?.('[data-xeno-action]') || event.target?.closest?.('[data-xt-touch-action]');
      const action = button?.getAttribute('data-xeno-action') || button?.getAttribute('data-xt-touch-action');
      if (!ACTIONS.has(action) || !root.contains(button) || !acceptsControls()) return;
      void sound.unlock(event);
      inputBufferV239.press('player', `pointer:${event.pointerId}`, action);
      event.preventDefault?.(); heldPointers.set(event.pointerId, action); pointerOwners.set(event.pointerId, button);
      try { button.setPointerCapture?.(event.pointerId); } catch {}
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(root, type, event => {
      inputBufferV239.release('player', `pointer:${event.pointerId}`);
      heldPointers.delete(event.pointerId); pointerOwners.delete(event.pointerId);
      releaseControlsV232('player', controls());
    });
  }
  function frame(timestamp) {
    raf = null;
    if (stopped || !running || isPaused()) return;
    pollGamepad();
    if (stopped || !running || isPaused()) return;
    if (replayPlayerV232) {
      if (!windowAvailable()) { pause(); return; }
      const seconds = previousTime === null ? 0 : clamp((timestamp - previousTime) / 1000, 0, .25);
      previousTime = timestamp;
      replayPlayerV232.advanceTime(seconds);
      refreshReplayMatchV232(); frameDelta = seconds; notifyElapsed += seconds;
      render(); notify(true);
      if (!stopped && running && !isPaused()) raf = requestFrame(frame);
      return;
    }
    // Also cover a missed browser blur event without accumulating elapsed debt.
    if (!windowAvailable()) { pause(); return; }
    if (stopped) return;
    if (streamV253 && !match.result) {
      const missing = streamV253.missing();
      if (missing.length) {
        pause(); assetFailure = true; options.onAssetError?.(missing);
        if (!stopped) { render(); notify(true); }
        return;
      }
      if (streamV253.waiting()) {
        previousTime = null; frameDelta = 0; clearInputs();
        render(); notify(false);
        if (!stopped && running && !isPaused()) raf = requestFrame(frame);
        return;
      }
    }
    const wallDt = previousTime === null ? 0 : clamp((timestamp - previousTime) / 1000, 0, .25);
    const dt = labV236 && labV236.speed !== 1 ? wallDt * labV236.speed : wallDt;
    frameDelta = dt;
    previousTime = timestamp;
    if (checkpointRetry) checkpointRetry.delay -= dt;
    if (match.phase === 'match-over' && (teamFinisherPendingV238() || outroV155 || terminalV156 || exitV157 || landingV157 || finisherPendingV207())) {
      // A separate finite presentation clock. The completed engine/result are
      // immutable; the result callback was already delivered before this frame.
      frameDelta = 0;
      if (reduceMotion()) {
        teamFinisherV238 = skipXenoTrialsTeamFinisherV238(teamFinisherV238);
        finisherV207 = skipXenoTrialsFinisherV207(finisherV207);
        if(outroV155)outroV155 = {...skipXenoTrialsOutroV155(outroV155),reducedMotion:true};
        if(terminalV156)terminalV156 = {...skipXenoTrialsOutroV155(terminalV156),reducedMotion:true};
        if(exitV157)exitV157={...skipXenoTrialsOutroV155(exitV157),reducedMotion:true};
        if(landingV157)landingV157={...skipXenoTrialsOutroV155(landingV157),reducedMotion:true};
      } else if (teamFinisherPendingV238()) {
        teamFinisherV238 = advanceXenoTrialsTeamFinisherV238(teamFinisherV238, dt * 1000);
        if (teamFinisherV238.phase === 'complete') closeTeamPresentationV238();
      } else if (finisherV207?.phase === 'playing') {
        finisherV207 = advanceXenoTrialsFinisherV207(finisherV207, dt * 1000);
        if (finisherV207.phase === 'complete') {
          outroV155 = skipXenoTrialsOutroV155(outroV155);
          terminalV156 = skipXenoTrialsOutroV155(terminalV156);
        }
      } else {
        finisherV207 = advanceXenoTrialsFinisherV207(finisherV207, dt * 1000);
        // Landing has its own result-owned render clock and runs alongside the
        // grounded clips. A completed landing can admit the spatial exit.
        if (landingV157?.phase === 'playing') {
          landingV157 = advanceXenoTrialsOutroV155(landingV157, dt * 1000);
          finisherV207 = openXenoTrialsLandedContactV223(finisherV207, match, landingV157);
        }
        if (exitV157?.phase === 'playing') exitV157 = advanceXenoTrialsOutroV155(exitV157, dt * 1000);
        else {
          if (terminalV156?.phase === 'playing') terminalV156 = advanceXenoTrialsOutroV155(terminalV156, dt * 1000);
          else if (outroV155?.phase === 'playing') {
            outroV155 = advanceXenoTrialsOutroV155(outroV155, dt * 1000);
            if (outroV155.phase === 'complete') {
              const terminal = createXenoTrialsTerminalV156(match, 'outro', false, outroV155, images);
              terminalV156 = createXenoTrialsPilotReturnV212(match, terminal, outroV155, images);
            }
          }
          if (!exitV157 && !finisherPendingV207()) {
            const landed = landingV157?.phase === 'complete' && !terminalV156 && (!outroV155
              || outroV155.phase === 'complete' && landingV157.participants.some(entry => entry.airAtlasPathV224));
            if (terminalV156?.phase === 'complete' || landed)
              exitV157 = createXenoTrialsExitV157(match, terminalV156, cameraView, false, landingV157, practiceV207 ? undefined : images);
          }
        }
      }
      const practicedTerminal = practiceV207?.terminalFinishedV221(finisherV207);
      notifyElapsed += dt; render(); notify(practicedTerminal || !outroPlaying());
      if (!outroPlaying()) { running = false; clearInputs(); }
    } else {
      const wasBlocking = presentationView().blocksSimulation, beforeRound = match.round, beforePhase = match.phase;
      const beforeHordePhase = match.hordeV180?.phase;
      const operation = match.operationV188;
      const completedBefore = operation ? countCompleted(operation.completed) : 0;
      const deliveredBefore = operation ? countCompleted(operation.delivered) : 0;
      const tutorialIntro = practiceV207?.showIntroV210 && presentationView().fighterSlot !== null;
      presentation = advanceXenoPresentationV97(presentation, dt * (tutorialIntro ? 400 : 1000), match.paused || doc?.hidden || !loaded);
      if (wasBlocking && !presentationView().blocksSimulation) clearInputs();
      if (!wasBlocking) {
        // Event edges are consumed at the native clock, including when one RAF
        // contains several simulation ticks. Pads and virtual held state are
        // merged independently and never receive manufactured release edges.
        for (let interval = dt; interval > 1e-10; interval -= XENO_TRIALS_STEP_V96) {
          if (advancedTrainingV234 && advancedTrainingV234.view().state !== 'active'
            || practiceV207 && !practiceV207.active) break;
          const tick = match.tick, active = match.phase === 'active';
          const spawnSerial = streamV253 && match.hordeV180.serial;
          let opponent = coopV234 || exhibitionV232?.controls === 'local'
            ? localInputV232.getOpponentInput({ keyboard: false }) : null;
          const retained = inputBufferV239.beforeStep(match, controls(true), opponent);
          const playerInput = retained.playerInput;
          opponent = retained.opponentInput;
          if (advancedTrainingV234) {
            const teacher = match.fighters.find(fighter => fighter.side === 'opponent');
            const teacherRelease = options.advancedCoachV234 !== false
              && Object.values(teacher?.rearmControls || {}).some(Boolean);
            const taught = teacherRelease ? {} : advancedTrainingV234.opponentInput(playerInput);
            if (taught !== undefined) opponent = taught;
          } else if (practiceV207) {
            const sequence = labSequencesV238?.beforeStep(match, playerInput);
            opponent = sequence === undefined ? practiceV207.opponentInput(playerInput) : sequence;
          }
          const step = Math.min(interval, XENO_TRIALS_STEP_V96);
          const recorded = !practiceV207 && !advancedTrainingV234
            && replayRecorderV232?.beforeStep(match, step, playerInput, opponent);
          stepXenoTrialsMatchV96(match, step, playerInput, opponent);
          inputBufferV239.afterStep(match);
          if (recorded) replayRecorderV232.afterStep(match);
          if (advancedTrainingV234) advancedTrainingV234.observe(playerInput, active && match.tick !== tick);
          if (practiceV207) {
            labSequencesV238?.afterStep(match, playerInput);
            practiceV207.observe(playerInput, active && match.tick !== tick);
          }
          // Stop at the spawn tick even when a slow frame has steps left.
          // Render updates the stream once the fallen body has been recorded.
          if (streamV253 && match.hordeV180.serial !== spawnSerial
            && match.fighters.some(f => !images.has(getXenoTrialsArtV96(f.id,f.variant).path))) break;
        }
        if (advancedTrainingV234 && advancedTrainingV234.view().state !== 'active'
          || practiceV207 && !practiceV207.active) {
          running = false; clearInputs(); render(); notify(true); return;
        }
      }
      tauntV156=advanceXenoTrialsTauntV156(tauntV156,match,dt*1000,controls(),reduceMotion());
      if (!match.paused && match.phase === 'round-over' && match.phaseTime <= 0) nextRoundV232();
      const roundStarted = match.round !== beforeRound;
      if (roundStarted) prepareRoundPresentation();
      if (match.phase === 'match-over' && !hordeProtocol) {
        const reducedMotion = reduceMotion();
        if (options.teamFinisherV238 === true && !replayPlayerV232 && !restored && !practiceV207 && !advancedTrainingV234
          && !takeoverV237 && !coopV234 && options.canActivateFinisher?.() !== false)
          teamFinisherV238 = createXenoTrialsTeamFinisherV238(match, { reducedMotion });
        if (!practiceV207) exitV157 = createXenoTrialsSurvivalExitV225(match, cameraView, reducedMotion, images);
        if (!exitV157) {
          outroV155 = createXenoTrialsPilotOutroV197(match, createXenoTrialsOutroV155(match, reducedMotion, images), reducedMotion);
          if (!practiceV207) outroV155 = createXenoTrialsVictoryClockV230(match, outroV155, images, reducedMotion);
          terminalV156 = createXenoTrialsTerminalV156(match, 'draw', reducedMotion, null, images);
          landingV157 = createXenoTrialsLandingV157(match, reducedMotion, images, !practiceV207);
          if (!practiceV207 || practiceV207.allowsFinisherV221())
            finisherV207 = createXenoTrialsFinisherV207(match, images, reducedMotion, true, landingV157);
        }
        tauntV156 = null; frameDelta = 0; clearInputs();
      }
      if (match.phase === 'match-over' && !outroV155 && !exitV157 && !terminalV156 && !replayPlayerV232)
        outroV155 = referenceOutroV253();
      const roundEnded = beforePhase === 'active' && match.phase === 'round-over';
      const hordeChanged = match.hordeV180?.phase !== beforeHordePhase;
      if (hordeChanged) checkpointNow(beforeHordePhase === 'intermission' ? 'wave-start' : 'wave-clear');
      else if (operation && countCompleted(operation.delivered) > deliveredBefore) checkpointNow('operation-delivery');
      else if (operation && countCompleted(operation.completed) > completedBefore) checkpointNow('operation-objective');
      else checkpointNow(roundStarted ? 'round-start' : roundEnded ? 'round-end' : 'periodic');
      if (stopped) return;
      notifyElapsed += dt; render(); notify(match.phase === 'match-over' && !emittedResult || practiceV207?.hasCueChangeV213());
      if (match.phase === 'match-over' && !outroPlaying()) { running = false; clearInputs(); }
    }
    if (!stopped && running && !isPaused() && raf === null) raf = requestFrame(frame);
  }

  function loadImage(path) {
    if (options.loadImage) return options.loadImage(path);
    return new Promise((resolve, reject) => {
      const ImageCtor = host?.Image || globalThis.Image;
      if (!ImageCtor) { reject(new Error('Image loader unavailable')); return; }
      const image = new ImageCtor();
      let settled = false;
      const cleanup = () => { clearTimeout(timer); image.onload = null; image.onerror = null; pendingLoads.delete(cancel); };
      const fail = message => { if (settled) return; settled = true; cleanup(); reject(new Error(message)); };
      const cancel = () => fail(`Chargement annulé: ${path}`);
      const timeout = Number.isFinite(options.imageTimeoutMs) ? clamp(options.imageTimeoutMs, 10, 30000) : 15000;
      const timer = setTimeout(() => fail(`Délai de chargement dépassé: ${path}`), timeout);
      pendingLoads.add(cancel);
      image.onload = () => {
        if (settled) return;
        if (!(image.naturalWidth > 0 && image.naturalHeight > 0)) { fail(`Image vide: ${path}`); return; }
        settled = true; cleanup(); resolve(image);
      };
      image.onerror = () => fail(`Visuel indisponible: ${path}`);
      image.src = path;
    });
  }
  async function start() {
    if (stopped) return false;
    if (loading) return loading;
    loading = (async () => {
      render(); notify(true);
      if (stopped) return false;
      const preloadFighters = streamV253 ? match.fighters : hordeProtocol
        ? [...(coopV234 ? match.fighters.slice(0, 2) : [match.fighters[0]]), ...hordeProtocol.opponentIds.map(id => ({ id }))] : teamFightersV232();
      const bodies = new Map(preloadFighters.map(f => {
        const art = getXenoTrialsArtV96(f.id, f.variant);
        return [art.path,art];
      }));
      const paths = [...bodies.keys()];
      const preloadStagesV239 = match.stageLinksV239 ? XENO_TRIALS_STAGE_LINKS_V239.stageIds
        .map(id => XENO_TRIALS_STAGES_V96.find(entry => entry.id === id)) : [stage];
      const allPaths = [...new Set([...paths,
        ...preloadStagesV239.flatMap(entry => [...(entry.backdrop ? [entry.backdrop] : []),
          ...getXenoTrialsStageAssetsV180(entry.id), ...getXenoTrialsStageAssetsV190(entry.id),
          ...getXenoTrialsFranchiseStageAssetsV192(entry.id)]),
        ...(match.stageLinksV239 ? [XENO_TRIALS_TRANSIT_ART_V239.path] : []),
        ...preloadFighters.flatMap(fighter => [introPlateV230(fighter)?.path, victoryPlateV231(fighter)?.path]).filter(Boolean),
        ...preloadFighters.flatMap(fighter => getXenoTrialsPoseAssetsV209(fighter, getXenoTrialsArtV96(fighter.id, fighter.variant))),
        ...preloadFighters.flatMap(fighter => getXenoTrialsPaintedAssetsV240(fighter, getXenoTrialsArtV96(fighter.id, fighter.variant))),
        ...preloadFighters.flatMap(fighter => getXenoReferenceAnimationPathsV252(getXenoTrialsArtV96(fighter.id,fighter.variant))),
        ...preloadFighters.flatMap(fighter => getXenoReferenceActionPathsV253(getXenoTrialsArtV96(fighter.id,fighter.variant))),
        ...(hordeProtocol ? [] : getXenoTrialsCaptureAssetsV163(teamFightersV232()))])];
      const results = await Promise.allSettled(allPaths.map(async path => {
        const image = await loadImage(path);
        // Apply the same validation to native and injected loaders. A resolved
        // promise with no decodable fighter is not a successful admission.
        if (!(image?.naturalWidth > 0 && image?.naturalHeight > 0)) throw new Error(`Visuel vide: ${path}`);
        const body = bodies.get(path);
        if (getXenoReferenceAnimationV252(body) && !isXenoReferenceAnimationReadyV252(image,body))
          throw new Error(`Visuel de référence invalide: ${path}`);
        if (!stopped) images.set(path, image);
      }));
      if (stopped) return false;
      // Missing scenery is cosmetic; missing fighter art still suspends the duel.
      for (const fighter of preloadFighters) {
        const art = getXenoTrialsArtV96(fighter.id, fighter.variant);
        requestEnemyImportAnimationV107(images, art, loadImage, () => !stopped);
        requestEnemyImportAttackV109(images, art, loadImage, () => !stopped);
      }
      await Promise.allSettled(preloadFighters.map(fighter => requestXenoTrialsSpriteAtlasV188(images, fighter,
        getXenoTrialsArtV96(fighter.id, fighter.variant), loadImage, () => !stopped)));
      await Promise.allSettled(preloadFighters.map(fighter => requestXenoTrialsSpriteAtlasV189(images, fighter,
        getXenoTrialsArtV96(fighter.id, fighter.variant), loadImage, () => !stopped)));
      await Promise.allSettled(preloadFighters.flatMap(fighter => {
        const art = getXenoTrialsArtV96(fighter.id, fighter.variant);
        return [requestXenoTrialsSpriteAtlasV191(images, fighter, art, loadImage, () => !stopped, true),
          requestXenoTrialsRuntimeActionAtlas(images, fighter, art, loadImage, () => !stopped)];
      }));
      if (stopped) return false;
      loaded = true; assetFailure = results.slice(0, paths.length).some(r => r.status === 'rejected');
      if (assetFailure) { setPausedV232(true); options.onAssetError?.(paths.filter((path, i) => results[i].status === 'rejected')); }
      if (stopped) return false;
      registerInputs(); running = true; previousTime = null;
      if (!windowAvailable() && !replayPlayerV232) setPausedV232(true);
      if (replayPlayerV232 && windowAvailable()) replayPlayerV232.play();
      if (windowAvailable() && !match.paused) canvas.focus?.({ preventScroll: true });
      notify(true);
      if (stopped) return false;
      render(); if (!isPaused()) raf = requestFrame(frame); else { pollGamepad(); armPausedGamepad(); } return !assetFailure;
    })();
    return loading;
  }
  function stop() {
    if (stopped) return;
    if (coopV234 && !replayPlayerV232 && !match.result) {
      if (!isPaused()) pause();
      saveCoopCheckpointV236('stop');
    }
    checkpointNow('stop'); finishReplayV232(); advancedTrainingV234?.stop?.(); localInputV232?.stop(); labSequencesV238?.stop(); sound.stop();
    stopped = true; running = false; outroV155 = null; terminalV156=null; tauntV156=null; exitV157=null; landingV157=null;
    finisherV207 = null; finisherViewV207 = null; finisherFixturesV208 = []; neutralFinisherV211 = null;
    teamFinisherV238 = null; teamFinisherDrawV238 = null;
    clearInputs(); inputBufferV239.stop(); if (raf !== null) cancelFrame(raf); raf = null;
    if (gamepadRaf !== null) cancelFrame(gamepadRaf); gamepadRaf = null; reactions.clear();
    for (const cancel of [...pendingLoads]) cancel();
    streamV253?.stop();
    for (const remove of listeners.splice(0)) remove(); images.clear(); rigDrawsV154.clear(); captureViewV163=null; groundGripPoseV213=null;
    canvas.width = originalSize.width; canvas.height = originalSize.height;
  }
  return Object.freeze({ start, pause, resume, stop, skipSequence, taunt, activateFinisher, confirmTeamFinishV238,
    labSequenceActionV238(action, value = {}) {
      if (!labSequencesV238 || !value || typeof value !== 'object' || Array.isArray(value)) return false;
      const terminalSave = ['commit', 'discard'].includes(action) && match.phase === 'match-over';
      if (!terminalSave && !canEditLabV236()) return false;
      const actions = { record: () => labSequencesV238.startCapture(value.slot), stop: () => labSequencesV238.stopCapture(),
        commit: () => labSequencesV238.commitCapture(), import: () => labSequencesV238.importLegacy(value.slot),
        play: () => labSequencesV238.startPlayback(value), 'stop-play': () => labSequencesV238.stopPlayback(),
        clear: () => labSequencesV238.clearSlot(value.slot), discard: () => labSequencesV238.reset() };
      if (!Object.hasOwn(actions, action)) return false;
      const applied = actions[action](); if (!stopped) { render(); notify(true); } return applied;
    },
    setLabDiagnosticsV237(enabled) {
      if (typeof enabled !== 'boolean' || !canEditLabV236()) return false;
      labV236.diagnostics = enabled; render(); notify(true); return true;
    },
    getReplayPositionV237() { return !stopped && replayPlayerV232 ? replayPlayerV232.getView().position : null; },
    saveCoopCheckpointV236() { const saved = saveCoopCheckpointV236(); if (!stopped) notify(true); return saved; },
    getLabSpeedV236() { return labV236?.speed ?? null; }, setLabSpeedV236, stepLabFrameV236,
    unlockAudio(event) { return !stopped ? sound.unlock(event) : Promise.resolve(false); },
    setAudioEnabled(value) { if (!stopped) { sound.setEnabled(value); notify(true); } },
    exit() { if (exited || stopped) return; exited = true; stop(); options.onExit?.(); },
    setInput(action, pressed) {
      if (replayPlayerV232 || !ACTIONS.has(action)) return;
      if (pressed !== true) { virtual[action] = false; releaseControlsV232('player', controls()); }
      else if (acceptsControls()) virtual[action] = true;
    },
    getAdvancedTrainingCompletionV234() { return !stopped ? advancedTrainingV234?.completion() || null : null; },
    setAccessV253(value) {
      const profile = normalizeXenoAccessV253(value);
      if (!profile || stopped || !isPaused()) return false;
      clearInputs(); accessV253 = profile;
      touchMapV253 = xenoTouchMapV253(match.config,XENO_TRIALS_TOUCH_ZONES_V217,accessV253);
      return true;
    },
    setPadBindingsV235(profile) {
      if (stopped || profile !== null && !validateXenoTrialsPadBindingsV235(profile).valid) return false;
      clearInputs(); padBindingsOverrideV235 = profile; localInputV232?.release('pad-bindings-change');
      return true;
    },
    setBindingsV234(profile) {
      if (stopped || profile !== null && !validateXenoTrialsBindingsV234(profile, { mode: 'local' }).valid) return false;
      for (const code of heldKeys) blockedKeys.add(code);
      clearInputs(); bindingsOverrideV234 = profile; localInputV232?.release('bindings-change'); return true;
    },
    getState() { return snapshot(); },
    // Frontend queues have their own read-only diagnostic port. Rejected menu
    // events may change admission without changing the combat snapshot.
    getInputStateV239() { return inputBufferV239.view(); },
    setPracticeRecordingV209(active) {
      if (stopped || !acceptsControls() || !practiceV207?.recordingV209) return false;
      return active ? practiceV207.recordingV209.start() : practiceV207.recordingV209.stop();
    },
    getPracticeRecordingV209() { return stopped ? null : practiceV207?.recordingV209?.pending() || null; },
    acknowledgePracticeRecordingV209() { if (!stopped) practiceV207?.recordingV209?.acknowledge(); },
    getReplayV232() { return replayReceiptV232; },
    seekReplayV232(position) {
      if (stopped || !replayPlayerV232 || !replayPlayerV232.seek(position)) return false;
      refreshReplayMatchV232(); previousTime = null; frameDelta = 0;
      if (match.stageLinksV239) camera.reset();
      if (raf !== null) cancelFrame(raf); raf = null;
      reactions.clear(); rigDrawsV154.clear(); render(); notify(true); return true;
    },
    saveCheckpoint() { return checkpointNow('manual'); },
    nextRound() {
      if (replayPlayerV232 || stopped || match.paused) return false;
      const changed = nextRoundV232();
      if (changed) {
        prepareRoundPresentation();
        checkpointNow('round-start');
        if (!stopped) { notify(true); render(); }
      }
      return changed;
    }
  });
}

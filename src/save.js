import { emptyPoolsPass19, normalizePoolsPass19 } from './nacre-pools-pass19.js';
import { emptyWatchPass18, normalizeWatchPass18 } from './nacre-lighthouse-pass18.js';
import { emptyWrecksPass17, normalizeWrecksPass17 } from './nacre-wrecks-pass17.js';
import { emptyDepthsPass16, normalizeDepthsPass16 } from './nacre-depths-pass16.js';
import { emptyFrontsPass15, normalizeFrontsPass15 } from './fronts-pass15.js';
import { emptyFrontsPass14, normalizeFrontsPass14 } from './fronts-pass14.js';
import { emptyFrontsPass13, normalizeFrontsPass13 } from './fronts-pass13.js';
import { normalizeSeenWorldIdsV188 } from './insertion-cinematic-v188.js';
import { createColonyV188, normalizeColonyV188 } from './colony-reconstruction-v188.js';
import { createColonyMissionsV188, normalizeColonyMissionsV188 } from './colony-missions-v188.js';
import { createTravelMessagesV188, normalizeTravelMessagesV188, COCYTE_WORLD_ID_V188 } from './travel-messages-v188.js';
// V188 spec 015: the interstellar voyage (confirmed jump, transit, ship log, arrival summary); additive field.
import { createVoyageV188, normalizeVoyageV188 } from './voyage-v188.js';
import { createStationV188, normalizeStationV188 } from './station-asphodele-v188.js';
import { createSideCampaignsV188, normalizeSideCampaignsV188 } from './side-campaign-queens-v188.js';
import { createCrewQuestsV188, normalizeCrewQuestsV188 } from './crew-quests-v188.js';
import { createAsphodeleHubV188, normalizeAsphodeleHubV188 } from './asphodele-hub-v188.js';
import { asphodeleRiskReductionV188 } from './asphodele-missions-v188.js';
import { cheyenneFuelSavingV188 } from './asphodele-economy-v188.js';
import { normalizeHubDepthV188 } from './hub-depth-rooms-v188.js';
import { createReactiveLinesV188, normalizeReactiveLinesV188 } from './reactive-lines-v188.js';
import { normalizeColorblindV188, normalizeTextScaleV188, normalizeKeyBindingsV188, defaultKeyBindingsV188 } from './accessibility-v188.js';
import { spareCrewMemberV188, normalizeOriginV188, normalizeCustomDifficultyV188, DEFAULT_CUSTOM_DIFFICULTY_V188,
  crewConvalescingV188, crewConvalescenceDayV188, releaseConvalescentCrewV188, restoreStoryCrewCombatDeathsV188,
  normalizeStoryCrewRestoredV188, GRAVE_WOUND_CONVALESCENCE_DAYS_V188 } from './run-options-v188.js';
import { createStoryCampaignV188, normalizeStoryCampaignV188 } from './story-campaign-v188.js';
import { COSTUMES, CREW, RELEASE, VEHICLES, WORLDS, CAMPAIGNS, WEAPONS, EQUIPMENT } from './content.js';
import { WEAPON_FINISH_PRICE_BONUS_V188 } from './content-core-v50.js';
import { createArbiterCampaignProgressV190, normalizeArbiterCampaignProgressV190, getArbiterMissionV190,
  arbiterCampaignAccessV190, validateArbiterCompletionV190, recordArbiterCampaignReturnV190 } from './xeno-arbiter-campaign-v190.js';
import { normalizeCrewConversationMemoryV135 } from './crew-conversation-memory-v135.js';
import { normalizePlayerWardrobeV135 } from './player-wardrobe-v135.js';
import { applyCostumeOutfitV165 } from './player-costume-outfits-v165.js';
import { ARCHIVE_RELAY_CAMPAIGN_V122, validateArchiveRelayStateV122,
  ARCHIVE_RELAY_DOCUMENT_IDS_V122, createArchiveRelayArchiveV122, normalizeArchiveRelayArchiveV122 } from './archive-relay-state-v122.js';
import { canEquipCostumeV119, sanitizeCostumeSelectionV119 } from './franchise-costumes-v119.js';
import { normalizeInfestationChainV62 } from './infestation-chain-v62.js';
import {
  migrateNpcDialogueHubStateV62,
  normalizeDialogueMemoryV62,
  normalizeNpcRoutineStateV62
} from './npc-dialogue-v62.js';
import { restoreMissionInsertionV62, serializeMissionInsertionV62 } from './mission-insertion-v62.js';
import { normalizeHubVentStateV62 } from './hub-v62-runtime.js';
import { normalizeNpcCirculationV158 } from './npc-circulation-v158.js';
import { normalizeNpcAnnexCirculationV159 } from './npc-annex-circulation-v159.js';
import { normalizeNpcServiceRoutesV161 } from './npc-service-routes-v161.js';
import { normalizeNpcMedicalRouteV162 } from './npc-medical-route-v162.js';
import { normalizeNpcAnnexServiceRoutesV163 } from './npc-annex-service-routes-v163.js';
import { normalizeNpcAnnexLeasesV163 } from './npc-annex-leases-v163.js';
import { normalizeNpcAnnexWorkpostRoutesV165 } from './npc-annex-workpost-routes-v165.js';
import { normalizeNpcCalLogisticsRouteV165 } from './npc-cal-logistics-route-v165.js';
import { normalizeNpcInterdeckRoutesV165 } from './npc-interdeck-routes-v165.js';
import { normalizeNpcInterdeckPassageV165 } from './npc-interdeck-passage-v165.js';
import { normalizeNpcStationRelaysV166, normalizeNpcSharedLiftOwnersV166 } from './npc-station-relays-v166.js';
import { normalizeNpcServiceTrafficV163 } from './npc-service-traffic-v163.js';
import { normalizeHubLiftTransitV163 } from './hub-lift-transit-v163.js';
import { createConvoyReturnHistoryV162, normalizeConvoyReturnHistoryV162,
  preserveConvoyReturnHistoryV162 } from './campaign-convoy-history-v162.js';
import { createLetheContinuityV163, normalizeLetheContinuityV163,
  preserveLetheContinuityV163 } from './campaign-lethe-continuity-v163.js';
import {
  NARRATIVE_COLLECTABLES_V68,
  NARRATIVE_OPERATION_V68,
  createNarrativeArchivesV68,
  normalizeNarrativeArchivesV68
} from './narrative-collectables-v68.js';
import {
  ALIEN_SURVIVAL_CAMPAIGN_ID_V70,
  ALIEN_SURVIVAL_OPERATION_ID_V70,
  ALIEN_SURVIVAL_REQUIRED_MECHANICS_V70,
  ALIEN_SURVIVAL_SCHEMA_V70,
  buildAlienSurvivalResolutionPayloadV70,
  createAlienSurvivalStateV70,
  sanitizeAlienSurvivalStateV70,
  validateAlienSurvivalCompletionV70
} from './alien-survival-systems-v70.js';
import {
  HUB_COMMERCIAL_SCHEMA_V71,
} from './tantalus-hub-expansion-v71.js';
import {
  HUB_ANNEX_BY_ID_V137 as HUB_ANNEX_BY_ID_V71,
  createHubCommercialStateV137 as createHubCommercialStateV71,
  sanitizeHubCommercialStateV137 as sanitizeHubCommercialStateV71
} from './hub-annex-registry-v137.js';
import {
  createHubAnnexOperationsV71,
  sanitizeHubAnnexOperationsV71,
  getHubAnnexDeploymentSupportV71,
  consumeHubAnnexDeploymentSupportV71
} from './hub-annex-services-v71.js';
import { getVehicleDeploymentGateV60, resolveReadyVehicleIdV60 } from './vehicle-deployment-gates-v60.js';
import { SAVE_PROFILE_IDS_V78, SAVE_SELECTED_PROFILE_KEY_V78, SaveProfileErrorV78, assertSaveProfileIdV78, inspectSaveSlotV78, parseImportedSaveV78 } from './save-profile-v78.js';
import { sanitizeTitleScenePresentationV79 } from './title-scene-catalog-v79.js';
import { createBioforgeV80, sanitizeBioforgeV80 } from './bioforge-session-v80.js';
import { sanitizeEnemyDiscoveryV88 } from './enemy-discovery-v88.js';
import { sanitizeUserCasteCampaignV88 } from './enemy-user-campaign-v88.js';
import { normalizePlayerFacingV81 } from './player-visual-contract-v81.js';
import { createPlayerOnboardingV84, normalizePlayerOnboardingV84, validatePlayerIdentityV84 } from './player-onboarding-v84.js';
import { createPlayerOpeningV88, normalizePlayerOpeningV88, advancePlayerOpeningV88, getOpeningDeploymentSupportV88 } from './player-opening-v88.js';
import { createOpeningExerciseV89, normalizeOpeningExerciseV89 } from './opening-exercise-v89.js';
import { createPortMeridienV90, normalizePortMeridienV90 } from './port-meridien-v90.js';
import { createRecruitmentV85, sanitizeRecruitmentV85, sanitizeRecruitProfileV85, generateNextRecruitmentPoolV85, resolveCrewDefinitionV85 } from './crew-recruitment-v85.js';
import { sanitizeEcho9AppearanceV110 } from './echo9-personnel-v110.js';
import { createPremiumPersonnelV119, sanitizePremiumPersonnelV119, syncPremiumPersonnelV119 } from './premium-personnel-v119.js';
import { migrateShipAnimalStateV87 } from './ship-animal-state-v87.js';
import { createShipPortStateV87, migrateShipPortStateV87 } from './ship-port-state-v87.js';
import { normalizeUserEquipmentV95, resolveUserEquipmentLoadoutV95 } from './user-equipment-v95.js';
import { normalizePlayerAppearanceV126 } from './player-appearance-v126.js';
import { createXenoTrialsProgressV96, normalizeXenoTrialsProgressV96 } from './xeno-trials-progress-v96.js';
import { sanitizeJumpStateV116, isJumpChargingV116 } from './galaxy-jump-v115.js';
import { BLACK_COCOON_CAMPAIGN_V121, validateBlackCocoonStateV121 } from './black-cocoon-state-v121.js';
import { APC_CONVOY_CAMPAIGN_V121, validateApcConvoyStateV121 } from './apc-convoy-state-v121.js';
import { C12_HORDE_CAMPAIGN_V121, validateC12HordeStateV121 } from './c12-horde-state-v121.js';
import { createNarrativeEvidenceV132, normalizeNarrativeEvidenceV132 } from './narrative-evidence-v132.js';
import { normalizeHubTrainingV132, validateHubLoaderReceiptV132, createHubLoaderReceiptV132 } from './hub-training-v132.js';
import { validateApcCourseV131 } from './apc-course-v131.js';
import { isSoloSpecialOperationV131 } from './special-operations-v131.js';
import { operationCampaignV131, validateOperationCompletionV131 } from './operation-receipts-v131.js';

export const SAVE_SCHEMA = 52;
export const SAVE_PREFIX = 'atf-v47-profile-';
export const LEGACY_KEYS = [
  'ALIENS_INFESTATION_BLACKOUT_SAVE',
  'BLACKOUT_REFORGED_SAVE',
  'ALIENS_TANTALUS_FRONTIER_SAVE',
  'atf-save-v41',
  'atf-save-v43',
  'atf-save-v45'
];

export const MAX_SQUAD_SIZE = 4;

export function getHubTrainingOperatorIdV132(save) {
  return `${save.profile}:${save.createdAt}:${save.onboardingV84?.identity?.id || save.player?.operatorId || 'primary'}`.slice(0, 100);
}

export function normalizeHubLoaderQualificationV132(raw, operatorId) {
  const proof = validateHubLoaderReceiptV132(raw?.receipt);
  return proof.valid && proof.receipt.operatorId === operatorId && raw.serial === proof.receipt.serial
    ? { schema: 132, serial: proof.receipt.serial, receipt: structuredClone(proof.receipt) }
    : { schema: 132, serial: 0, receipt: null };
}

export function recordHubLoaderQualificationV132(save, receipt) {
  const book = normalizeHubTrainingV132(save?.hub?.hubTrainingV132);
  const operatorId = getHubTrainingOperatorIdV132(save);
  const previous = normalizeHubLoaderQualificationV132(save?.hub?.loaderQualificationV132, operatorId);
  if (previous.receipt?.id === receipt?.id) return { applied: false, reason: 'already-qualified' };
  if (!book.pendingReceipt || receipt?.operatorId !== operatorId || receipt?.serial <= previous.serial)
    return { applied: false, reason: 'qualification-not-issued' };
  const proof = validateHubLoaderReceiptV132(receipt, book.pendingReceipt);
  const actual = createHubLoaderReceiptV132(book.course);
  if (!proof.valid || !actual || JSON.stringify(actual) !== JSON.stringify(proof.receipt))
    return { applied: false, reason: 'qualification-proof-invalid' };
  save.hub.loaderQualificationV132 = { schema: 132, serial: receipt.serial, receipt: structuredClone(proof.receipt) };
  return { applied: true, receipt: structuredClone(proof.receipt) };
}

// V85 project balancing, not values imposed by the source conversation. Aptitude
// and equipment budgets are independent; issued objects never unlock procurement.
export const RECRUITMENT_RULES_V85 = Object.freeze({
  recruitCost: Object.freeze({ credits: 600 }), trainingCost: Object.freeze({ credits: 80, supplies: 1 }),
  trainingHours: 4, trainingGain: 2, refreshHours: 24, maxRecruits: 64, refreshCost: Object.freeze({})
});
const CREW_APTITUDES_V85 = Object.freeze(['tir', 'physique', 'mobilite', 'sangFroid', 'technique', 'secourisme', 'perception', 'cohesion']);

export const COMMAND_ACTIONS = Object.freeze([
  {
    id: 'frontier-recon', name: 'Reconnaissance longue port\u00e9e', hours: 3, risk: 12,
    cost: { power: 4, credits: 160 },
    description: 'Cartographier une nouvelle route et produire des donn\u00e9es de recherche.'
  },
  {
    id: 'salvage-run', name: 'R\u00e9cup\u00e9ration industrielle', hours: 5, risk: 24,
    cost: { fuel: 4, supplies: 3 },
    description: 'D\u00e9tacher une navette pour r\u00e9cup\u00e9rer cr\u00e9dits et alliages dans une \u00e9pave.'
  },
  {
    id: 'research-cycle', name: 'Cycle laboratoire MIRE', hours: 6, risk: 8,
    cost: { power: 5, credits: 220 },
    description: 'Convertir les archives et pr\u00e9l\u00e8vements en points de recherche exploitables.'
  },
  {
    id: 'colony-relief', name: 'Soutien \u00e0 la colonie active', hours: 4, risk: 18,
    cost: { fuel: 3, medical: 2, supplies: 4 },
    description: 'Stabiliser le monde s\u00e9lectionn\u00e9 et contenir localement son infestation.'
  },
  {
    id: 'crew-rotation', name: 'Rotation et r\u00e9cup\u00e9ration Echo-9', hours: 8, risk: 4,
    cost: { medical: 2, supplies: 5 },
    description: 'Soigner les blessures l\u00e9g\u00e8res et r\u00e9duire stress et fatigue de toute l\u2019\u00e9quipe.'
  }
]);

export const RESEARCH_PROJECTS = Object.freeze([
  {
    id: 'motion-analysis', name: 'Analyse pr\u00e9dictive des mouvements', hours: 8,
    cost: { credits: 520, research: 14 },
    description: 'Le tracker et les capteurs r\u00e9duisent le risque de chaque op\u00e9ration de 8 points.'
  },
  {
    id: 'trauma-protocol', name: 'Protocole trauma de campagne', hours: 10,
    cost: { credits: 640, research: 18, medical: 2 },
    description: 'Les soins gagnent en efficacit\u00e9 et les pertes en mission sont moins s\u00e9v\u00e8res.'
  },
  {
    id: 'xeno-containment', name: 'Confinement x\u00e9nobiologique', hours: 12,
    cost: { credits: 780, research: 22, pathogen: 2 },
    description: 'Une victoire r\u00e9duit davantage l\u2019infestation et am\u00e9liore la quarantaine.'
  },
  {
    id: 'vehicle-doctrine', name: 'Doctrine v\u00e9hicules combin\u00e9s', hours: 12,
    cost: { credits: 860, research: 20, alloy: 10 },
    description: 'Un v\u00e9hicule affect\u00e9 r\u00e9duit le risque et le co\u00fbt en carburant des op\u00e9rations.'
  },
  {
    id: 'ship-logistics', name: 'Logistique du Tantalus', hours: 14,
    cost: { credits: 950, research: 26, alloy: 14 },
    description: 'Les acquisitions d\u2019armes, d\u2019\u00e9quipements et de v\u00e9hicules co\u00fbtent 15% moins cher.'
  }
]);

const DEFAULT_WEAPONS = ['weapon-001-m41a-pulse-rifle', 'weapon-003-m4a3-service-pistol'];
/** Review 2026-12-05: a new player timeline equips the M41A (last entry = equipped weapon). */
export const NEW_TIMELINE_WEAPON_ORDER_V188 = Object.freeze(['weapon-003-m4a3-service-pistol', 'weapon-001-m41a-pulse-rifle']);
const DEFAULT_EQUIPMENT = ['equipment-001-motion-tracker', 'equipment-006-medkit'];
const DEFAULT_VEHICLES = ['vehicle-001-m577-armored-personnel-carrier'];
const CARGO_BRUTAL_CAMPAIGN_ID_V67 = 'special-cargo-brutal';
const CARGO_BRUTAL_STRATEGIC_BONUS_V67 = Object.freeze({ credits: 300, alloy: 45 });
export const QZ17_STRATEGIC_RESEARCH_BONUS_V68 = Object.freeze({
  research: NARRATIVE_COLLECTABLES_V68.reduce((total, entry) => total + Math.max(0, Number(entry.rewards?.intel) || 0), 0)
});
export const ALPHA_BRAVO_DOCTRINE_V69 = Object.freeze({
  schema: 69,
  campaignId: 'special-alpha-bravo-doctrine',
  specialOperationId: 'alpha-bravo-coop',
  minimumCrew: 4,
  minimumScore: 60,
  tasks: Object.freeze([
    Object.freeze({ id: 'alpha-relay', fireteamId: 'alpha' }),
    Object.freeze({ id: 'bravo-perimeter', fireteamId: 'bravo' }),
    Object.freeze({ id: 'joint-certification', fireteamId: 'joint' })
  ])
});
export const ALPHA_BRAVO_STRATEGIC_BONUS_V69 = Object.freeze({ research: 8, morale: 6 });
const ALPHA_BRAVO_MAX_RUNS_V69 = 64;
const ALPHA_BRAVO_OPERATION_ID_PATTERN_V69 = /^operation-\d+-special-alpha-bravo-doctrine$/;
export const ALIEN_SURVIVAL_STRATEGIC_BONUS_V70 = Object.freeze({ research: 10, morale: 8, alloy: 12 });
const ALIEN_SURVIVAL_MAX_RUNS_V70 = 64;
const ALIEN_SURVIVAL_DEPLOYMENT_ID_PATTERN_V70 = /^operation-\d+-special-alien-survival-systems$/;

export function createAlphaBravoDoctrineV69() {
  return {
    schema: ALPHA_BRAVO_DOCTRINE_V69.schema,
    runs: [],
    summary: { completedRuns: 0, victories: 0, failures: 0, bestScore: 0, averageScore: 0, lastOperationId: null }
  };
}

export function createAlienSurvivalSystemsV70() {
  return {
    schema: ALIEN_SURVIVAL_SCHEMA_V70,
    runs: [],
    summary: { completedRuns: 0, victories: 0, failures: 0, bestCountdownRemaining: 0, lastOperationId: null }
  };
}

function createStrategyState() {
  return {
    serial: 0,
    selectedCrewIds: CREW.slice(0, MAX_SQUAD_SIZE).map((member) => member.id),
    inventory: {
      weaponIds: [...DEFAULT_WEAPONS],
      equipmentIds: [...DEFAULT_EQUIPMENT],
      vehicleIds: [...DEFAULT_VEHICLES]
    },
    selectedVehicleId: DEFAULT_VEHICLES[0],
    selectedNeuroProfileId: null,
    selectedApexDossierId: null,
    plannedCampaignId: null,
    unlockedResearchIds: [],
    currentOperation: null,
    lastOperation: null,
    specialOperationResolutionSerialV121: 0,
    insertionReadReceipts: [],
    // V188 additive: worlds whose full insertion / extraction cinematic was already shown.
    insertionSeenWorldIdsV188: [],
    extractionSeenWorldIdsV188: [],
    log: []
  };
}

export function createDefaultSave(profile = 1) {
  return {
    schema: SAVE_SCHEMA,
    release: RELEASE.version,
    profile,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    clock: { day: 1, hour: 6 },
    crewConversationMemoryV135: { schema: 135, entries: [] },
    recruitmentV85: { ...createRecruitmentV85(Math.imul(Number(profile) || 1, 2654435761) >>> 0), lastOfferHour: 6 },
    scene: 'title',
    worldId: WORLDS[0].id,
    campaignId: null,
    levelSeedId: 'level-001',
    difficulty: 'standard',
    onboardingV84: null,
    openingV88: null,
    openingExerciseV89: null,
    portMeridienV90: null,
    needsPlayerCreationV84: true,
    presentation: { titleScene: sanitizeTitleScenePresentationV79() },
    player: {
      wardrobeV135: normalizePlayerWardrobeV135(),
      name: 'Mara Vega',
      classId: 'commander',
      health: 100,
      armor: 50,
      stress: 0,
      weaponIds: ['weapon-001-m41a-pulse-rifle', 'weapon-003-m4a3-service-pistol'],
      equipmentIds: ['equipment-001-motion-tracker', 'equipment-006-medkit'],
      costumeId: 'costume-001',
      originV188: 'origin-20',
      userEquipmentV95: normalizeUserEquipmentV95(),
      appearanceV126: normalizePlayerAppearanceV126(),
      coopAppearanceV126: normalizePlayerAppearanceV126(),
      ammo: { primary: 420, secondary: 96, grenades: 4 }
    },
    crew: CREW.map((member) => ({
      id: member.id,
      status: member.status,
      health: member.health,
      stress: member.stress,
      fatigue: member.fatigue,
      loyalty: member.loyalty,
      missions: member.missions,
      kills: member.kills,
      injuries: []
    })),
    hub: {
      deck: 0,
      positionX: 180,
      depthV188: null,
      positionY: null,
      facing: 1,
      roomId: 'bridge',
      visited: ['bridge'],
      systems: { hull: 100, power: 92, oxygen: 100, security: 76, quarantine: 64, morale: 72, supplies: 78, research: 0 },
      services: {},
      moduleIds: ['module-001', 'module-002', 'module-003'],
      activeCrisis: null,
      infestationChain: null,
      ventTransitV62: null,
      npcInteractions: {},
      dialogueMemory: normalizeDialogueMemoryV62(),
      npcRoutineState: normalizeNpcRoutineStateV62(),
      npcCirculationV158: normalizeNpcCirculationV158(),
      npcAnnexCirculationV159: normalizeNpcAnnexCirculationV159(),
      npcServiceRoutesV161: normalizeNpcServiceRoutesV161(),
      npcMedicalRouteV162: normalizeNpcMedicalRouteV162(),
      npcAnnexRoutesV163: normalizeNpcAnnexServiceRoutesV163(),
      npcAnnexLeasesV163: normalizeNpcAnnexLeasesV163(),
      npcAnnexWorkpostRoutesV165: normalizeNpcAnnexWorkpostRoutesV165(),
      npcCalLogisticsRouteV165: normalizeNpcCalLogisticsRouteV165(),
      npcInterdeckRoutesV165: normalizeNpcInterdeckRoutesV165(),
      npcStationRelaysV166: normalizeNpcStationRelaysV166(),
      npcInterdeckPassageV165: normalizeNpcInterdeckPassageV165(),
      npcServiceTrafficV163: normalizeNpcServiceTrafficV163(),
      hubLiftTransitV163: normalizeHubLiftTransitV163(),
      commercialV71: createHubCommercialStateV71(),
      annexOperationsV71: createHubAnnexOperationsV71(),
      pendingModuleActionV71: null,
      hubTrainingV132: normalizeHubTrainingV132(),
      loaderQualificationV132: { schema: 132, serial: 0, receipt: null }
    },
    galaxy: {
      unlockedWorldIds: WORLDS.slice(0, 8).map((world) => world.id),
      completedCampaignIds: [],
      worldState: Object.fromEntries(WORLDS.map((world) => [world.id, {
        stability: world.stability,
        infestation: world.infestation,
        colonyLevel: 0,
        faction: world.faction,
        quarantine: 0,
        population: 500 + (world.danger * 713) % 28000
      }])),
      alerts: [],
      diplomacyWindows: {},
      jumpV116: null,
      // Owner decision 2026-11-28 (V-1): a new game starts in orbit above Cocyte, where the story opens.
      // Additive: an older save keeps its own orbit (migrateSave reads it, or its worldId).
      shipWorldIdV116: WORLDS.some(world => world.id === COCYTE_WORLD_ID_V188) ? COCYTE_WORLD_ID_V188 : WORLDS[0].id,
      resources: { credits: 3200, alloy: 80, fuel: 64, medical: 22, research: 0, pathogen: 0 }
    },
    strategy: createStrategyState(),
    narrativeArchives: createNarrativeArchivesV68(),
    narrativeEvidenceV132: createNarrativeEvidenceV132(),
    archiveRelayArchivesV122: createArchiveRelayArchiveV122(),
    convoyReturnHistoryV162: createConvoyReturnHistoryV162(),
    letheContinuityV163: createLetheContinuityV163(),
    storyCampaignV188: createStoryCampaignV188(),
    reactiveLinesV188: createReactiveLinesV188(),
    colonyV188: createColonyV188(),
    colonyMissionsV188: createColonyMissionsV188(),
    travelMessagesV188: createTravelMessagesV188(),
    voyageV188: createVoyageV188(),
    stationV188: createStationV188(),
    sideCampaignsV188: createSideCampaignsV188(),
    frontsPass13: emptyFrontsPass13(),
    frontsPass14: emptyFrontsPass14(),
    frontsPass15: emptyFrontsPass15(),
    nacreDepthsPass16: emptyDepthsPass16(),
    nacreWrecksPass17: emptyWrecksPass17(),
    nacreWatchPass18: emptyWatchPass18(),
    nacrePoolsPass19: emptyPoolsPass19(),
    crewQuestsV188: createCrewQuestsV188(),
    asphodeleHubV188: createAsphodeleHubV188(),
    alphaBravoDoctrine: createAlphaBravoDoctrineV69(),
    alienSurvivalSystems: createAlienSurvivalSystemsV70(),
    bioforgeV80: createBioforgeV80(),
    xenoTrialsV96: createXenoTrialsProgressV96(),
    xenoArbiterV190: createArbiterCampaignProgressV190(),
    premiumPersonnelV119: createPremiumPersonnelV119(),
    enemyDiscoveryV88: sanitizeEnemyDiscoveryV88(),
    shipAnimalsV1: migrateShipAnimalStateV87(),
    shipPortV1: createShipPortStateV87(),
    editor: { projects: [], activeProjectId: null },
    memorial: [],
    // V188 owner decision 2026-11-29 (R1): story characters restored from an older combat death (none in a new game).
    storyCrewRestoredV188: { schema: 1, entries: [], noticeRead: true },
    settings: {
      language: 'fr',
      difficulty: 'standard',
      quality: 'high',
      screenShake: 0.7,
      contrast: 'standard',
      subtitles: true,
      reducedMotion: false,
      aimAssist: 'standard',
      music: 0.45,
      effects: 0.7,
      coop: false,
      crewPermadeathV188: true,
      colorblindV188: 'off',
      textScaleV188: 1,
      keyBindingsV188: defaultKeyBindingsV188(),
      customDifficultyV188: { ...DEFAULT_CUSTOM_DIFFICULTY_V188 },
      insertionAlwaysFullV188: false,
      voyageAlwaysFullV188: false,
      pumpManualV188: false,
      squadRigV188: true
    },
    statistics: { playSeconds: 0, kills: 0, shots: 0, hits: 0, deaths: 0, rescues: 0, rooms: 0, campaigns: 0, strategicActions: 0, research: 0, procurements: 0, retreats: 0 }
  };
}

// V188: the values the settings screen can write (index.html selects).
export const SETTINGS_CHOICES_V188 = Object.freeze({
  language: Object.freeze(['fr', 'en']),
  difficulty: Object.freeze(['story', 'standard', 'nightmare', 'custom']),
  quality: Object.freeze(['low', 'high']),
  contrast: Object.freeze(['standard', 'high'])
});
const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const CREW_STATUSES = new Set(['active', 'injured', 'recovering', 'missing', 'captured', 'deceased']);

export function sanitizePendingModuleActionV71(candidate) {
  if (!isRecord(candidate)
    || Number(candidate.schema) !== HUB_COMMERCIAL_SCHEMA_V71
    || !['install', 'repair'].includes(candidate.type)
    || typeof candidate.moduleId !== 'string'
    || !/^module-\d{3}$/.test(candidate.moduleId)
    || !Number.isFinite(Number(candidate.queuedAt))
    || Number(candidate.queuedAt) < 0) return null;
  return {
    schema: HUB_COMMERCIAL_SCHEMA_V71,
    type: candidate.type,
    moduleId: candidate.moduleId,
    queuedAt: Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(candidate.queuedAt)))
  };
}

const isHubServiceCooldownKeyV71 = (key) => (
  /^service:[a-z-]{1,32}$/.test(key)
  || (key.startsWith('annex:') && Boolean(HUB_ANNEX_BY_ID_V71[key.slice('annex:'.length)]))
);
const numberBetween = (value, fallback, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
};
const stringList = (value, fallback = []) => Array.isArray(value)
  ? [...new Set(value.filter((entry) => typeof entry === 'string' && entry.length <= 120))]
  : [...fallback];
const mergeNumbers = (base, candidate, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  const source = isRecord(candidate) ? candidate : {};
  return Object.fromEntries(Object.entries(base).map(([key, fallback]) => [key, numberBetween(source[key], fallback, min, max)]));
};

const sanitizeAlphaBravoTasksV69 = (candidate) => {
  const entries = Array.isArray(candidate) ? candidate.filter(isRecord).slice(0, 16) : [];
  return ALPHA_BRAVO_DOCTRINE_V69.tasks.map((expected) => {
    const source = entries.find((entry) => entry.id === expected.id && entry.fireteamId === expected.fireteamId);
    return { ...expected, complete: Boolean(source?.complete) };
  });
};

const sanitizeAlphaBravoInjuriesV69 = (candidate) => Array.isArray(candidate)
  ? candidate.flatMap((entry) => {
    const type = typeof entry === 'string' ? entry : isRecord(entry) && typeof entry.type === 'string' ? entry.type : '';
    const normalized = type.trim().slice(0, 60);
    return normalized ? [normalized] : [];
  }).slice(0, 16)
  : [];

const sanitizeAlphaBravoCrewResultsV69 = (candidate, allowedCrewIds = null) => {
  const allowed = allowedCrewIds instanceof Set ? allowedCrewIds : new Set(CREW.map((member) => member.id));
  const byId = new Map();
  for (const entry of Array.isArray(candidate) ? candidate.filter(isRecord).slice(0, 32) : []) {
    const crewId = typeof entry.crewId === 'string' ? entry.crewId.trim().slice(0, 120) : '';
    if (!crewId || !allowed.has(crewId) || byId.has(crewId)) continue;
    byId.set(crewId, {
      crewId,
      health: Math.round(numberBetween(entry.health, 100, 0, 100) * 100) / 100,
      stress: Math.round(numberBetween(entry.stress, 0, 0, 100) * 100) / 100,
      injuries: sanitizeAlphaBravoInjuriesV69(entry.injuries)
    });
  }
  return [...byId.values()].slice(0, ALPHA_BRAVO_DOCTRINE_V69.minimumCrew);
};

const sanitizeAlphaBravoRunV69 = (candidate) => {
  if (!isRecord(candidate)) return null;
  const operationId = typeof candidate.operationId === 'string' ? candidate.operationId.trim().slice(0, 180) : '';
  if (!operationId) return null;
  const rawTasks = Array.isArray(candidate.tasks) ? candidate.tasks : [];
  const rawTaskRecords = rawTasks.filter(isRecord);
  const taskKeys = new Set(rawTaskRecords.map((task) => `${task.id}:${task.fireteamId}`));
  const taskStructureExact = rawTasks.length === ALPHA_BRAVO_DOCTRINE_V69.tasks.length
    && rawTaskRecords.length === ALPHA_BRAVO_DOCTRINE_V69.tasks.length
    && taskKeys.size === ALPHA_BRAVO_DOCTRINE_V69.tasks.length
    && rawTaskRecords.every((task) => typeof task.complete === 'boolean')
    && ALPHA_BRAVO_DOCTRINE_V69.tasks.every((expected) => rawTaskRecords.some((task) => (
      task.id === expected.id && task.fireteamId === expected.fireteamId
    )));
  const tasks = sanitizeAlphaBravoTasksV69(rawTaskRecords);
  const rawCrewResults = Array.isArray(candidate.crewResults) ? candidate.crewResults : [];
  const crewResults = sanitizeAlphaBravoCrewResultsV69(rawCrewResults);
  const crewStructureExact = rawCrewResults.length === ALPHA_BRAVO_DOCTRINE_V69.minimumCrew
    && rawCrewResults.every(isRecord)
    && rawCrewResults.every((entry) => (
      typeof entry.crewId === 'string'
      && typeof entry.health === 'number' && Number.isFinite(entry.health)
      && typeof entry.stress === 'number' && Number.isFinite(entry.stress)
      && Array.isArray(entry.injuries)
      && entry.injuries.every((injury) => typeof injury === 'string')
    ))
    && crewResults.length === ALPHA_BRAVO_DOCTRINE_V69.minimumCrew;
  const score = Math.round(numberBetween(candidate.score, 0, 0, 100) * 100) / 100;
  const scoreValid = typeof candidate.score === 'number' && Number.isFinite(candidate.score);
  const tasksComplete = tasks.every((task) => task.complete);
  const identityValid = Number(candidate.schema) === ALPHA_BRAVO_DOCTRINE_V69.schema
    && candidate.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId
    && ALPHA_BRAVO_OPERATION_ID_PATTERN_V69.test(operationId);
  const certificateCoherent = typeof candidate.certified === 'boolean' && candidate.certified === tasksComplete;
  const terminalValid = identityValid && taskStructureExact && crewStructureExact && scoreValid
    && certificateCoherent && typeof candidate.success === 'boolean';
  if (!terminalValid) return null;
  const certified = candidate.certified;
  const success = Boolean(candidate.success) && certified && score >= ALPHA_BRAVO_DOCTRINE_V69.minimumScore;
  return {
    schema: ALPHA_BRAVO_DOCTRINE_V69.schema,
    operationId,
    campaignId: ALPHA_BRAVO_DOCTRINE_V69.campaignId,
    score,
    tasks,
    crewResults,
    terminal: true,
    certified,
    success,
    bonusApplied: success && Boolean(candidate.bonusApplied),
    reason: typeof candidate.reason === 'string' ? candidate.reason.slice(0, 60) : success ? 'objective' : 'failure',
    completedDay: Math.floor(numberBetween(candidate.completedDay, 1, 1, 100000)),
    completedHour: Math.round(numberBetween(candidate.completedHour, 0, 0, 24) * 100) / 100
  };
};

export function normalizeAlphaBravoDoctrineV69(candidate) {
  const runsByOperation = new Map();
  for (const entry of Array.isArray(candidate?.runs) ? candidate.runs.slice(-256) : []) {
    const run = sanitizeAlphaBravoRunV69(entry);
    if (!run) continue;
    if (runsByOperation.has(run.operationId)) runsByOperation.delete(run.operationId);
    runsByOperation.set(run.operationId, run);
  }
  const runs = [...runsByOperation.values()].slice(-ALPHA_BRAVO_MAX_RUNS_V69);
  const victories = runs.filter((run) => run.success).length;
  const scoreTotal = runs.reduce((total, run) => total + run.score, 0);
  return {
    schema: ALPHA_BRAVO_DOCTRINE_V69.schema,
    runs,
    summary: {
      completedRuns: runs.length,
      victories,
      failures: runs.length - victories,
      bestScore: runs.reduce((best, run) => Math.max(best, run.score), 0),
      averageScore: runs.length ? Math.round(scoreTotal / runs.length * 100) / 100 : 0,
      lastOperationId: runs.at(-1)?.operationId || null
    }
  };
}

export function getAlphaBravoDoctrineSnapshotV69(save) {
  const normalized = normalizeAlphaBravoDoctrineV69(save?.alphaBravoDoctrine);
  if (isRecord(save)) save.alphaBravoDoctrine = normalized;
  return structuredClone(normalized);
}

const ALIEN_SURVIVAL_PAYLOAD_KEYS_V70 = Object.freeze([
  'schema', 'operationId', 'campaignId', 'deploymentOperationId', 'complete', 'phase', 'mechanics',
  'countdownRemaining', 'stableRoomIds', 'weldedDoorIds', 'cctvFeedIds', 'acidPools'
]);
const ALIEN_SURVIVAL_PHASES_V70 = new Set([
  'restore-power', 'security-scan', 'contain-breach', 'authorize-destruct', 'escape', 'extracted', 'failed'
]);

const hasExactKeysV70 = (candidate, expected) => isRecord(candidate)
  && Object.keys(candidate).sort().join('|') === [...expected].sort().join('|');

const boundedIdentifiersV70 = (candidate, maximum) => {
  if (!Array.isArray(candidate) || candidate.length > maximum || candidate.some((entry) => typeof entry !== 'string' || !/^[a-z0-9][a-z0-9:-]{0,95}$/.test(entry))) return null;
  if (new Set(candidate).size !== candidate.length) return null;
  return [...candidate];
};

function canonicalAlienSurvivalPayloadV70(candidate) {
  if (!hasExactKeysV70(candidate, ALIEN_SURVIVAL_PAYLOAD_KEYS_V70)
    || candidate.schema !== ALIEN_SURVIVAL_SCHEMA_V70
    || candidate.operationId !== ALIEN_SURVIVAL_OPERATION_ID_V70
    || candidate.campaignId !== ALIEN_SURVIVAL_CAMPAIGN_ID_V70
    || !ALIEN_SURVIVAL_DEPLOYMENT_ID_PATTERN_V70.test(candidate.deploymentOperationId)
    || typeof candidate.complete !== 'boolean'
    || !ALIEN_SURVIVAL_PHASES_V70.has(candidate.phase)
    || !Number.isFinite(candidate.countdownRemaining)
    || candidate.countdownRemaining < 0
    || candidate.countdownRemaining > 120) return null;
  if (!Array.isArray(candidate.mechanics)
    || candidate.mechanics.length !== ALIEN_SURVIVAL_REQUIRED_MECHANICS_V70.length
    || candidate.mechanics.some((entry) => !hasExactKeysV70(entry, ['id', 'complete']) || typeof entry.complete !== 'boolean')) return null;
  const mechanicById = new Map(candidate.mechanics.map((entry) => [entry.id, entry]));
  if (mechanicById.size !== ALIEN_SURVIVAL_REQUIRED_MECHANICS_V70.length
    || ALIEN_SURVIVAL_REQUIRED_MECHANICS_V70.some((id) => !mechanicById.has(id))) return null;
  const stableRoomIds = boundedIdentifiersV70(candidate.stableRoomIds, 32);
  const weldedDoorIds = boundedIdentifiersV70(candidate.weldedDoorIds, 64);
  const cctvFeedIds = boundedIdentifiersV70(candidate.cctvFeedIds, 32);
  if (!stableRoomIds || !weldedDoorIds || !cctvFeedIds
    || !hasExactKeysV70(candidate.acidPools, ['total', 'active', 'maximumPersistenceSeconds'])) return null;
  const acidPools = candidate.acidPools;
  if (!Number.isInteger(acidPools.total) || acidPools.total < 0 || acidPools.total > 48
    || !Number.isInteger(acidPools.active) || acidPools.active < 0 || acidPools.active > acidPools.total
    || !Number.isFinite(acidPools.maximumPersistenceSeconds)
    || acidPools.maximumPersistenceSeconds < 0 || acidPools.maximumPersistenceSeconds > 86400) return null;
  const mechanics = ALIEN_SURVIVAL_REQUIRED_MECHANICS_V70.map((id) => ({ id, complete: mechanicById.get(id).complete }));
  if (candidate.complete && !mechanics.every((entry) => entry.complete)) return null;
  return {
    schema: ALIEN_SURVIVAL_SCHEMA_V70,
    operationId: ALIEN_SURVIVAL_OPERATION_ID_V70,
    campaignId: ALIEN_SURVIVAL_CAMPAIGN_ID_V70,
    deploymentOperationId: candidate.deploymentOperationId,
    complete: candidate.complete,
    phase: candidate.phase,
    mechanics,
    countdownRemaining: candidate.countdownRemaining,
    stableRoomIds,
    weldedDoorIds,
    cctvFeedIds,
    acidPools: {
      total: acidPools.total,
      active: acidPools.active,
      maximumPersistenceSeconds: acidPools.maximumPersistenceSeconds
    }
  };
}

function isAlienSurvivalOperationV70(operation) {
  return Boolean(isRecord(operation)
    && operation.campaignId === ALIEN_SURVIVAL_CAMPAIGN_ID_V70
    && operation.specialOperationId === ALIEN_SURVIVAL_OPERATION_ID_V70
    && typeof operation.id === 'string'
    && ALIEN_SURVIVAL_DEPLOYMENT_ID_PATTERN_V70.test(operation.id));
}

function sanitizeAlienSurvivalCheckpointV70(candidate, operation) {
  if (!isAlienSurvivalOperationV70(operation)
    || !isRecord(candidate)
    || candidate.schema !== ALIEN_SURVIVAL_SCHEMA_V70
    || candidate.operationId !== ALIEN_SURVIVAL_OPERATION_ID_V70
    || candidate.campaignId !== ALIEN_SURVIVAL_CAMPAIGN_ID_V70
    || candidate.deploymentOperationId !== operation.id) return null;
  const state = sanitizeAlienSurvivalStateV70(candidate, {
    deploymentOperationId: operation.id,
    difficulty: operation.difficulty
  });
  return state.schema === ALIEN_SURVIVAL_SCHEMA_V70
    && state.operationId === ALIEN_SURVIVAL_OPERATION_ID_V70
    && state.campaignId === ALIEN_SURVIVAL_CAMPAIGN_ID_V70
    && state.deploymentOperationId === operation.id
    ? state
    : null;
}

function alienSurvivalCheckpointFromOperationV70(operation) {
  const specialOperation = operation?.resumeState?.specialOperation;
  if (!isRecord(specialOperation) || specialOperation.operationId !== ALIEN_SURVIVAL_OPERATION_ID_V70) return null;
  return sanitizeAlienSurvivalCheckpointV70(specialOperation.alienSurvivalV70, operation);
}

function sanitizeAlienSurvivalRunV70(candidate) {
  if (!isRecord(candidate)
    || candidate.schema !== ALIEN_SURVIVAL_SCHEMA_V70
    || candidate.operationId !== ALIEN_SURVIVAL_OPERATION_ID_V70
    || candidate.campaignId !== ALIEN_SURVIVAL_CAMPAIGN_ID_V70
    || !ALIEN_SURVIVAL_DEPLOYMENT_ID_PATTERN_V70.test(candidate.deploymentOperationId)
    || typeof candidate.success !== 'boolean'
    || typeof candidate.bonusApplied !== 'boolean') return null;
  const payload = canonicalAlienSurvivalPayloadV70(candidate.payload);
  if (!payload || payload.deploymentOperationId !== candidate.deploymentOperationId) return null;
  const success = candidate.success && payload.complete;
  return {
    schema: ALIEN_SURVIVAL_SCHEMA_V70,
    operationId: ALIEN_SURVIVAL_OPERATION_ID_V70,
    campaignId: ALIEN_SURVIVAL_CAMPAIGN_ID_V70,
    deploymentOperationId: candidate.deploymentOperationId,
    success,
    bonusApplied: success && candidate.bonusApplied,
    reason: typeof candidate.reason === 'string' ? candidate.reason.slice(0, 60) : success ? 'objective' : 'failure',
    payload,
    completedDay: Math.floor(numberBetween(candidate.completedDay, 1, 1, 100000)),
    completedHour: Math.round(numberBetween(candidate.completedHour, 0, 0, 24) * 100) / 100
  };
}

export function normalizeAlienSurvivalSystemsV70(candidate) {
  const runsByDeployment = new Map();
  for (const entry of Array.isArray(candidate?.runs) ? candidate.runs.slice(-256) : []) {
    const run = sanitizeAlienSurvivalRunV70(entry);
    if (!run) continue;
    if (runsByDeployment.has(run.deploymentOperationId)) runsByDeployment.delete(run.deploymentOperationId);
    runsByDeployment.set(run.deploymentOperationId, run);
  }
  const runs = [...runsByDeployment.values()].slice(-ALIEN_SURVIVAL_MAX_RUNS_V70);
  return {
    schema: ALIEN_SURVIVAL_SCHEMA_V70,
    runs,
    summary: {
      completedRuns: runs.length,
      victories: runs.filter((run) => run.success).length,
      failures: runs.filter((run) => !run.success).length,
      bestCountdownRemaining: runs.reduce((best, run) => Math.max(best, run.payload.countdownRemaining), 0),
      lastOperationId: runs.at(-1)?.deploymentOperationId || null
    }
  };
}

export function getAlienSurvivalSystemsSnapshotV70(save) {
  const normalized = normalizeAlienSurvivalSystemsV70(save?.alienSurvivalSystems);
  if (isRecord(save)) save.alienSurvivalSystems = normalized;
  return structuredClone(normalized);
}

export function validateAlienSurvivalResolutionPayloadV70(operation, rewards) {
  const checkpoint = alienSurvivalCheckpointFromOperationV70(operation);
  const expectedPayload = checkpoint
    ? buildAlienSurvivalResolutionPayloadV70(checkpoint, { deploymentOperationId: operation.id })
    : null;
  const payload = canonicalAlienSurvivalPayloadV70(rewards?.alienSurvivalSystems);
  const exact = Boolean(payload && expectedPayload && JSON.stringify(payload) === JSON.stringify(expectedPayload));
  const completion = checkpoint
    ? validateAlienSurvivalCompletionV70(checkpoint, { deploymentOperationId: operation.id })
    : { complete: false, valid: false };
  return {
    structuralValid: Boolean(isAlienSurvivalOperationV70(operation) && exact),
    qualified: Boolean(isAlienSurvivalOperationV70(operation) && exact && payload.complete && completion.complete),
    payload,
    expectedPayload,
    checkpoint,
    completion
  };
}

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const rarityFactor = (rarity) => ({ common: 1, uncommon: 1.22, rare: 1.58, epic: 2, legendary: 2.6 }[rarity] || 1.15);

const sanitizeMissionInsertionStateV62 = (candidate) => {
  if (!isRecord(candidate)) return null;
  try {
    return serializeMissionInsertionV62(restoreMissionInsertionV62(candidate));
  } catch {
    return null;
  }
};

const sanitizeMissionInsertionReadReceiptsV62 = (candidate) => Array.isArray(candidate)
  ? candidate.filter(isRecord).flatMap((entry) => {
    const key = typeof entry.key === 'string' ? entry.key.slice(0, 320) : '';
    const operationId = typeof entry.operationId === 'string' ? entry.operationId.slice(0, 180) : '';
    const campaignId = typeof entry.campaignId === 'string' ? entry.campaignId.slice(0, 120) : '';
    const worldId = typeof entry.worldId === 'string' ? entry.worldId.slice(0, 120) : '';
    if (!key || !operationId || !campaignId || !worldId) return [];
    return [{
      schema: 62,
      key,
      operationId,
      campaignId,
      worldId,
      completedAt: Math.max(0, Number(entry.completedAt) || 0)
    }];
  }).filter((entry, index, entries) => entries.findIndex((candidateEntry) => candidateEntry.key === entry.key) === index).slice(-128)
  : [];

function ensureStrategy(save) {
  if (!isRecord(save.strategy)) save.strategy = createStrategyState();
  return save.strategy;
}

const SPECIAL_OPERATION_REWARDS_V121 = Object.freeze([
  { campaign: BLACK_COCOON_CAMPAIGN_V121, stateKey: 'blackCocoonV121', validate: validateBlackCocoonStateV121, credits: 550, maximumKills: 32 },
  { campaign: APC_CONVOY_CAMPAIGN_V121, stateKey: 'apcConvoyV121', validate: validateApcConvoyStateV121, credits: 850, maximumKills: 64 },
  { campaign: C12_HORDE_CAMPAIGN_V121, stateKey: 'c12HordeV121', validate: validateC12HordeStateV121, credits: 650, maximumKills: 72 },
  { campaign: ARCHIVE_RELAY_CAMPAIGN_V122, stateKey: 'archiveRelayV122', validate: validateArchiveRelayStateV122, credits: 500, research: 12, maximumKills: 0 }
]);
const specialOperationRewardDefinitionV121 = campaignId => SPECIAL_OPERATION_REWARDS_V121.find(entry => entry.campaign.id === campaignId);
const resolutionSerialV121 = value => Number.isSafeInteger(value) && value >= 0 && value <= 999999999 ? value : 0;

// The persisted terminal checkpoint is the sole payout authority. Event payloads
// are assertions to compare, not another source of credits or strategic bonuses.
function validateSpecialOperationRewardV121(operation, suppliedRewards) {
  const definition = specialOperationRewardDefinitionV121(operation.campaignId);
  if (!definition) return null;
  const serial = operationSerialV85(operation.id);
  const raw = operation.resumeState, identity = raw?.identity, special = raw?.specialOperation;
  const checked = definition.validate(special?.[definition.stateKey]);
  const state = checked.state, mission = raw?.mission, player = raw?.player;
  const integer = (value, maximum) => Number.isInteger(value) && value >= 0 && value <= maximum;
  if (!serial || resolutionSerialV121(serial) !== serial || operation.id !== `operation-${serial}-${definition.campaign.id}`
    || operation.specialOperationId !== definition.campaign.specialOperationId
    || raw?.schema !== 1 || identity?.campaignId !== operation.campaignId || identity?.worldId !== operation.worldId
    || (operation.levelSeedId && identity.levelSeedId !== operation.levelSeedId)
    || (operation.missionLevelSignature && raw.missionLevel?.signature !== operation.missionLevelSignature)
    || special?.operationId !== definition.campaign.specialOperationId || special.deploymentOperationIdV121 !== operation.id || !checked.valid
    || state?.phase !== 'complete' || !state.complete || !state.rewardClaimed || !isRecord(state.rewards)
    || mission?.state !== 'complete' || player?.alive !== true || player?.downed !== false
    || !integer(player?.kills, definition.stateKey === 'apcConvoyV121' && raw?.apcCourseV131 ? 1e7 : definition.maximumKills) || !integer(mission?.retries, 9999)
    || !integer(mission?.casualties, 9999) || !Number.isFinite(mission?.elapsed) || mission.elapsed < 0 || mission.elapsed > 604800
    || !integer(raw.inventory?.salvage, 999999) || !integer(raw.inventory?.intel, 999999)) {
    return { valid: false, reason: 'special-operation-terminal-invalid' };
  }
  let credits = definition.credits;
  if (definition.stateKey === 'blackCocoonV121') credits += player.kills * 12 + (state.power === 'battery' ? 80 : 0);
  if (definition.stateKey === 'c12HordeV121') credits += state.cargoTaken ? 100 : 0;
  if (definition.stateKey === 'archiveRelayV122' && (raw.inventory.salvage !== 0 || raw.inventory.intel !== 12
    || special.archiveRelayExitProgressV122 !== 2 || state.verdict !== 'delayed-distress')) {
    return { valid: false, reason: 'archive-relay-reward-invalid' };
  }
  if (definition.stateKey === 'apcConvoyV121') {
    const vehicle = raw.vehicle;
    if (vehicle?.id !== 'vehicle-001-m577-armored-personnel-carrier' || vehicle.active !== true
      || vehicle.destroyed !== false || !Number.isFinite(vehicle.hull) || vehicle.hull <= 0 || vehicle.hull > 340
      || state.rewards.hullRemaining !== Math.round(vehicle.hull)) return { valid: false, reason: 'special-operation-vehicle-invalid' };
    credits = Math.min(10000, credits + player.kills * 10 + Math.floor(vehicle.hull / 340 * 250));
    if (raw.apcCourseV131 && (!validateApcCourseV131(raw.apcCourseV131, state, raw.enemies).valid
      || raw.apcCourseV131.kills !== player.kills)) return { valid: false, reason: 'apc-course-result-invalid' };
  }
  const nativeRewards = {
    ...state.rewards, credits, salvage: raw.inventory.salvage, intel: raw.inventory.intel,
    retries: mission.retries, elapsedSeconds: Math.round(mission.elapsed), noCasualty: mission.casualties === 0
  };
  if (Object.entries(nativeRewards).some(([key, value]) => state.rewards[key] !== value || special[definition.stateKey].rewards[key] !== value)
    || (suppliedRewards != null && (!isRecord(suppliedRewards)
      || Object.entries(nativeRewards).some(([key, value]) => suppliedRewards[key] !== value)))) {
    return { valid: false, reason: 'special-operation-reward-mismatch' };
  }
  return { valid: true, serial, kills: player.kills, rewards: nativeRewards,
    ...(definition.stateKey === 'apcConvoyV121' && raw.apcCourseV131 ? { course: {
      mode: raw.apcCourseV131.mode, score: Math.floor(raw.apcCourseV131.score), laps: raw.apcCourseV131.lap,
      distance: Math.round(raw.apcCourseV131.totalDistance), kills: raw.apcCourseV131.kills
    } } : {}),
    strategicReward: { credits, alloy: nativeRewards.salvage, research: nativeRewards.intel } };
}

export function advanceStrategicClock(save, hours) {
  const next = Math.max(0, (save.clock.day - 1) * 24 + save.clock.hour + Math.max(0, Number(hours) || 0));
  save.clock.day = Math.floor(next / 24) + 1;
  save.clock.hour = Math.round((next % 24) * 100) / 100;
  // V188 (bible §55.5): a grave wound ends its convalescence when its day comes.
  releaseConvalescentCrewV188(save);
  return save.clock;
}

export function getStrategicValue(save, key) {
  if (Object.hasOwn(save.galaxy.resources, key)) return save.galaxy.resources[key];
  if (Object.hasOwn(save.hub.systems, key)) return save.hub.systems[key];
  return 0;
}

function changeStrategicValue(save, key, delta) {
  const target = Object.hasOwn(save.galaxy.resources, key) ? save.galaxy.resources
    : Object.hasOwn(save.hub.systems, key) ? save.hub.systems : null;
  if (!target) throw new Error('Ressource stratégique inconnue : ' + key);
  const maximum = target === save.hub.systems ? 100 : 999999999;
  target[key] = Math.round(clamp(target[key] + delta, 0, maximum) * 100) / 100;
  return target[key];
}

function resolveSpecialOperationBonusV67(operation, rewards) {
  if (operation?.campaignId !== CARGO_BRUTAL_CAMPAIGN_ID_V67 || rewards?.cargoBrutal !== true || !isRecord(rewards.strategicBonus)) return {};
  const credits = Number(rewards.strategicBonus.credits);
  const alloy = Number(rewards.strategicBonus.alloy ?? rewards.strategicBonus.salvage);
  if (credits !== CARGO_BRUTAL_STRATEGIC_BONUS_V67.credits || alloy !== CARGO_BRUTAL_STRATEGIC_BONUS_V67.alloy) return {};
  return { ...CARGO_BRUTAL_STRATEGIC_BONUS_V67 };
}

function resolveNarrativeResearchBonusV68(operation, rewards) {
  if (operation?.campaignId !== NARRATIVE_OPERATION_V68.campaignId) return {};
  const intel = Math.floor(Number(rewards?.intel));
  if (!Number.isFinite(intel) || intel <= 0) return {};
  return { research: Math.min(intel, QZ17_STRATEGIC_RESEARCH_BONUS_V68.research) };
}

function validateAlphaBravoCertificationV69(operation, rewards) {
  const payload = isRecord(rewards?.alphaBravoDoctrine) ? rewards.alphaBravoDoctrine : null;
  const rawTaskInput = Array.isArray(payload?.tasks) ? payload.tasks : [];
  const rawTasks = rawTaskInput.filter(isRecord);
  const taskKeys = new Set(rawTasks.map((task) => `${task.id}:${task.fireteamId}`));
  const taskStructureExact = rawTaskInput.length === ALPHA_BRAVO_DOCTRINE_V69.tasks.length
    && rawTasks.length === ALPHA_BRAVO_DOCTRINE_V69.tasks.length
    && taskKeys.size === ALPHA_BRAVO_DOCTRINE_V69.tasks.length
    && rawTasks.every((task) => typeof task.complete === 'boolean')
    && ALPHA_BRAVO_DOCTRINE_V69.tasks.every((expected) => rawTasks.some((task) => (
      task.id === expected.id && task.fireteamId === expected.fireteamId
    )));
  const tasks = sanitizeAlphaBravoTasksV69(rawTasks);
  const tasksComplete = tasks.every((task) => task.complete);
  const allowedCrewIds = new Set(stringList(operation?.crewIds).slice(0, MAX_SQUAD_SIZE));
  const rawCrewResults = Array.isArray(payload?.crewResults) ? payload.crewResults : [];
  const crewResults = sanitizeAlphaBravoCrewResultsV69(rawCrewResults, allowedCrewIds);
  const crewExact = allowedCrewIds.size === ALPHA_BRAVO_DOCTRINE_V69.minimumCrew
    && rawCrewResults.length === ALPHA_BRAVO_DOCTRINE_V69.minimumCrew
    && rawCrewResults.every(isRecord)
    && rawCrewResults.every((entry) => (
      typeof entry.crewId === 'string'
      && typeof entry.health === 'number' && Number.isFinite(entry.health)
      && typeof entry.stress === 'number' && Number.isFinite(entry.stress)
      && Array.isArray(entry.injuries)
      && entry.injuries.every((injury) => typeof injury === 'string')
    ))
    && crewResults.length === ALPHA_BRAVO_DOCTRINE_V69.minimumCrew
    && crewResults.every((entry) => allowedCrewIds.has(entry.crewId));
  const score = Math.round(numberBetween(payload?.score, 0, 0, 100) * 100) / 100;
  const scoreValid = typeof payload?.score === 'number' && Number.isFinite(payload.score);
  const structuralValid = operation?.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId
    && operation?.specialOperationId === ALPHA_BRAVO_DOCTRINE_V69.specialOperationId
    && typeof operation?.id === 'string'
    && ALPHA_BRAVO_OPERATION_ID_PATTERN_V69.test(operation.id)
    && Number(payload?.schema) === ALPHA_BRAVO_DOCTRINE_V69.schema
    && payload?.operationId === operation?.id
    && payload?.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId
    && taskStructureExact
    && crewExact
    && scoreValid;
  const certified = structuralValid && payload?.certified === true && tasksComplete;
  return {
    structuralValid,
    certified,
    qualified: certified && score >= ALPHA_BRAVO_DOCTRINE_V69.minimumScore,
    score,
    tasks,
    crewResults
  };
}

function resolveSpecialOperationBonusV70(operation, rewards, alphaBravoCertification, alienSurvivalValidation) {
  const cargoBonus = resolveSpecialOperationBonusV67(operation, rewards);
  if (Object.keys(cargoBonus).length) return cargoBonus;
  const narrativeBonus = resolveNarrativeResearchBonusV68(operation, rewards);
  if (Object.keys(narrativeBonus).length) return narrativeBonus;
  if (operation?.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId && alphaBravoCertification?.qualified) {
    return { ...ALPHA_BRAVO_STRATEGIC_BONUS_V69 };
  }
  if (operation?.campaignId === ALIEN_SURVIVAL_CAMPAIGN_ID_V70 && alienSurvivalValidation?.qualified) {
    return { ...ALIEN_SURVIVAL_STRATEGIC_BONUS_V70 };
  }
  return {};
}

function describeSpecialOperationBonusV70(operation, bonus) {
  if (!Object.keys(bonus).length) return '';
  if (operation?.campaignId === CARGO_BRUTAL_CAMPAIGN_ID_V67) {
    return ` Bonus Cargo Brutal : +${bonus.credits} crédits, +${bonus.alloy} alliage.`;
  }
  if (operation?.campaignId === NARRATIVE_OPERATION_V68.campaignId) {
    return ` Bonus QZ-17 : +${bonus.research} recherche issue des archives.`;
  }
  if (operation?.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId) {
    return ` Bonus Doctrine Alpha / Bravo : +${bonus.research} recherche, +${bonus.morale} morale.`;
  }
  if (operation?.campaignId === ALIEN_SURVIVAL_CAMPAIGN_ID_V70) {
    return ` Bonus Survie Alien : +${bonus.research} recherche, +${bonus.morale} morale, +${bonus.alloy} alliage.`;
  }
  return '';
}

function applyAlphaBravoCrewResultsV69(save, operation, certification) {
  if (!certification?.structuralValid) return;
  for (const entry of certification.crewResults) {
    const member = save.crew.find((candidate) => candidate.id === entry.crewId && operation.crewIds.includes(candidate.id));
    if (!member) continue;
    member.health = entry.health;
    member.stress = entry.stress;
    const newInjuries = entry.injuries.map((type) => ({
      type,
      day: save.clock.day,
      severity: Math.max(1, Math.round(100 - entry.health)),
      operationId: operation.id
    }));
    member.injuries = [...member.injuries, ...newInjuries].slice(-64);
    if (entry.health <= 0 && spareCrewMemberV188(save, member, { operationId: operation.id })) { /* V188: permadeath off */ }
    else if (entry.health <= 0) {
      member.status = 'deceased';
      if (!save.memorial.some((record) => record.crewId === member.id
        && record.campaignId === operation.campaignId
        && (!record.operationId || record.operationId === operation.id))) {
        save.memorial.push({ crewId: member.id, day: save.clock.day, campaignId: operation.campaignId, operationId: operation.id, reason: 'alpha-bravo-casualty' });
      }
    } else if (entry.injuries.length || entry.health < 70) member.status = 'injured';
  }
}

function appendAlphaBravoDoctrineRunV69(save, operation, certification, { success, reason, bonusApplied }) {
  const current = normalizeAlphaBravoDoctrineV69(save.alphaBravoDoctrine);
  current.runs.push({
    schema: ALPHA_BRAVO_DOCTRINE_V69.schema,
    operationId: operation.id,
    campaignId: ALPHA_BRAVO_DOCTRINE_V69.campaignId,
    score: certification.score,
    tasks: certification.tasks,
    crewResults: certification.crewResults,
    certified: certification.certified,
    success: Boolean(success),
    bonusApplied: Boolean(bonusApplied),
    reason,
    completedDay: save.clock.day,
    completedHour: save.clock.hour
  });
  save.alphaBravoDoctrine = normalizeAlphaBravoDoctrineV69(current);
  return save.alphaBravoDoctrine.runs.find((run) => run.operationId === operation.id) || null;
}

function appendAlienSurvivalRunV70(save, operation, validation, { success, reason, bonusApplied }) {
  const current = normalizeAlienSurvivalSystemsV70(save.alienSurvivalSystems);
  const existing = current.runs.find((run) => run.deploymentOperationId === operation.id);
  if (existing) {
    save.alienSurvivalSystems = current;
    return existing;
  }
  const fallbackState = createAlienSurvivalStateV70({
    deploymentOperationId: operation.id,
    difficulty: operation.difficulty
  });
  const payload = canonicalAlienSurvivalPayloadV70(validation?.expectedPayload)
    || buildAlienSurvivalResolutionPayloadV70(fallbackState, { deploymentOperationId: operation.id });
  current.runs.push({
    schema: ALIEN_SURVIVAL_SCHEMA_V70,
    operationId: ALIEN_SURVIVAL_OPERATION_ID_V70,
    campaignId: ALIEN_SURVIVAL_CAMPAIGN_ID_V70,
    deploymentOperationId: operation.id,
    success: Boolean(success),
    bonusApplied: Boolean(bonusApplied),
    reason,
    payload,
    completedDay: save.clock.day,
    completedHour: save.clock.hour
  });
  save.alienSurvivalSystems = normalizeAlienSurvivalSystemsV70(current);
  return save.alienSurvivalSystems.runs.find((run) => run.deploymentOperationId === operation.id) || null;
}

export function canAfford(save, cost = {}) {
  return Object.entries(cost).every(([key, value]) => getStrategicValue(save, key) >= value);
}

export function missingStrategicCosts(save, cost = {}) {
  return Object.entries(cost)
    .filter(([key, value]) => getStrategicValue(save, key) < value)
    .map(([key, value]) => ({ key, required: value, available: getStrategicValue(save, key) }));
}

export const STRATEGIC_COST_LABELS_FR_V188 = Object.freeze({
  credits: 'CR', alloy: 'ALLIAGE', fuel: 'CARBURANT', medical: 'MÉDICAL', research: 'R&D',
  pathogen: 'PATHOGÈNE', power: 'ÉNERGIE', supplies: 'RAVIT.'
});
export const STRATEGIC_COST_LABELS_EN_V188 = Object.freeze({
  credits: 'CR', alloy: 'ALLOY', fuel: 'FUEL', medical: 'MEDICAL', research: 'R&D',
  pathogen: 'PATHOGEN', power: 'POWER', supplies: 'SUPPLY'
});
/** Player-facing refusal for a STRATEGIC_COST_MISSING error, in FR or EN. */
export function strategicCostRefusalV188(error, language = 'fr') {
  if (!Array.isArray(error?.missingCosts)) return error?.message ?? '';
  const en = language === 'en', labels = en ? STRATEGIC_COST_LABELS_EN_V188 : STRATEGIC_COST_LABELS_FR_V188;
  const list = error.missingCosts.map(({ key, required, available }) => `${available}/${required} ${labels[key] || String(key).toUpperCase()}`).join(' · ');
  return (en ? 'Insufficient resources: ' : 'Ressources insuffisantes : ') + list;
}

function payStrategicCost(save, cost = {}) {
  if (!canAfford(save, cost)) {
    // V188: named resources, never raw save keys; the structured list lets the
    // interface show the refusal in the chosen language.
    const missingCosts = missingStrategicCosts(save, cost);
    const missing = missingCosts.map(({ key, required, available }) => available + '/' + required + ' ' + (STRATEGIC_COST_LABELS_FR_V188[key] || key.toUpperCase())).join(' · ');
    throw Object.assign(new Error('Ressources insuffisantes : ' + missing), { code: 'STRATEGIC_COST_MISSING', missingCosts });
  }
  for (const [key, value] of Object.entries(cost)) changeStrategicValue(save, key, -value);
}

function deterministicRoll(save, key) {
  const strategy = ensureStrategy(save);
  const input = key + ':' + strategy.serial + ':' + save.clock.day + ':' + save.clock.hour + ':' + save.profile;
  let hash = 2166136261;
  for (const character of input) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 100 + 1;
}

function addStrategyLog(save, entry) {
  const strategy = ensureStrategy(save);
  strategy.log.unshift({ id: 'strategy-' + Date.now() + '-' + strategy.serial, day: save.clock.day, hour: save.clock.hour, ...entry });
  strategy.log = strategy.log.slice(0, 40);
}

function hasResearch(save, id) {
  return ensureStrategy(save).unlockedResearchIds.includes(id);
}

export function executeStrategicAction(save, actionId) {
  const action = COMMAND_ACTIONS.find((entry) => entry.id === actionId);
  if (!action) throw new Error('Action stratégique inconnue.');
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation) throw new Error('Une opération est déjà en cours.');
  payStrategicCost(save, action.cost);
  strategy.serial += 1;
  const roll = deterministicRoll(save, action.id);
  const incident = roll <= action.risk;
  let result = '';
  if (action.id === 'frontier-recon') {
    const nextWorld = WORLDS.find((world) => !world.hiddenUntilV188 && !save.galaxy.unlockedWorldIds.includes(world.id));
    const research = incident ? 4 : 9;
    changeStrategicValue(save, 'research', research);
    save.hub.systems.research = clamp(save.hub.systems.research + (incident ? 3 : 7));
    if (nextWorld && !incident) {
      save.galaxy.unlockedWorldIds.push(nextWorld.id);
      result = nextWorld.name + ' ajouté au réseau ; 9 points de recherche acquis.';
    } else if (nextWorld) {
      save.hub.systems.security = clamp(save.hub.systems.security - 3);
      result = 'Interférences hostiles : route non stabilisée, 4 points de recherche récupérés.';
    } else result = 'Réseau complet ; ' + research + ' points de recherche consolidés.';
  }
  if (action.id === 'salvage-run') {
    const credits = incident ? 180 : 620;
    const alloy = incident ? 6 : 22;
    const fuel = incident ? 1 : 5;
    changeStrategicValue(save, 'credits', credits);
    changeStrategicValue(save, 'alloy', alloy);
    changeStrategicValue(save, 'fuel', fuel);
    if (incident) save.hub.systems.hull = clamp(save.hub.systems.hull - 4);
    result = incident
      ? 'Collision pendant l’extraction : +' + credits + ' crédits, +' + alloy + ' alliage, +' + fuel + ' carburant, coque -4%.'
      : 'Épave sécurisée : +' + credits + ' crédits, +' + alloy + ' alliage et +' + fuel + ' carburant.';
  }
  if (action.id === 'research-cycle') {
    const research = incident ? 6 : 13;
    changeStrategicValue(save, 'research', research);
    save.hub.systems.research = clamp(save.hub.systems.research + (incident ? 4 : 9));
    if (incident) save.hub.systems.quarantine = clamp(save.hub.systems.quarantine - 2);
    result = incident ? 'Échantillon instable : +' + research + ' recherche, quarantaine -2%.'
      : 'Cycle MIRE validé : +' + research + ' recherche et laboratoire +9%.';
  }
  if (action.id === 'colony-relief') {
    const worldState = save.galaxy.worldState[save.worldId] || save.galaxy.worldState[WORLDS[0].id];
    worldState.stability = clamp(worldState.stability + (incident ? 2 : 9));
    worldState.infestation = clamp(worldState.infestation - (incident ? 1 : 5));
    worldState.quarantine = clamp(worldState.quarantine + (incident ? 2 : 8));
    if (incident) for (const member of save.crew.filter((entry) => strategy.selectedCrewIds.includes(entry.id))) member.stress = clamp(member.stress + 4);
    result = incident ? 'Convoi attaqué : stabilité +2, infestation -1.' : 'Soutien livré : stabilité +9, infestation -5, quarantaine +8.';
  }
  if (action.id === 'crew-rotation') {
    const healing = hasResearch(save, 'trauma-protocol') ? 28 : 20;
    for (const member of save.crew.filter((entry) => !['deceased', 'missing', 'captured'].includes(entry.status))) {
      member.health = clamp(member.health + healing);
      member.stress = clamp(member.stress - 24);
      member.fatigue = clamp(member.fatigue - 30);
      if (['injured', 'recovering'].includes(member.status) && member.health >= 70 && !crewConvalescingV188(member, save.clock.day)) member.status = 'active';
    }
    save.hub.systems.morale = clamp(save.hub.systems.morale + (incident ? 3 : 7));
    result = 'Rotation terminée : santé +' + healing + ', stress -24, fatigue -30.';
  }
  advanceStrategicClock(save, action.hours);
  save.statistics.strategicActions += 1;
  addStrategyLog(save, { type: 'command', title: action.name, risk: action.risk, incident, result });
  return { ok: true, action, incident, roll, result };
}

export function completeResearchProject(save, projectId) {
  const project = RESEARCH_PROJECTS.find((entry) => entry.id === projectId);
  if (!project) throw new Error('Projet de recherche inconnu.');
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation) throw new Error('Recherche indisponible pendant une opération.');
  if (strategy.unlockedResearchIds.includes(project.id)) throw new Error('Projet déjà terminé.');
  payStrategicCost(save, project.cost);
  strategy.serial += 1;
  strategy.unlockedResearchIds.push(project.id);
  advanceStrategicClock(save, project.hours);
  save.statistics.research += 1;
  save.hub.systems.research = clamp(save.hub.systems.research + 12);
  if (project.id === 'xeno-containment') save.hub.systems.quarantine = clamp(save.hub.systems.quarantine + 10);
  if (project.id === 'ship-logistics') save.hub.systems.supplies = clamp(save.hub.systems.supplies + 8);
  const result = project.name + ' terminé et appliqué aux opérations stratégiques.';
  addStrategyLog(save, { type: 'research', title: project.name, risk: 0, incident: false, result });
  return { ok: true, project, result };
}

export function getProcurementQuote(save, kind, item) {
  if (!item?.id) throw new Error('Entrée de catalogue invalide.');
  const discount = hasResearch(save, 'ship-logistics') ? 0.85 : 1;
  const factor = rarityFactor(item.rarity);
  if (kind === 'weapon') {
    // LD-5 (2026-11-29): a derived finish costs its base model's price + 10 / 20 / 30 % (WEAPON_FINISH_PRICE_BONUS_V188).
    const base = item.finishV188 && WEAPONS.find((weapon) => weapon.id === item.finishV188.baseId);
    const bonus = base ? WEAPON_FINISH_PRICE_BONUS_V188[item.mark] : undefined;
    if (base && Number.isFinite(bonus)) return { credits: Math.ceil(((140 + base.damage * 8 + base.magazine * 2 + base.penetration * 3)
      * rarityFactor(base.rarity) * (1 + bonus) * discount) / 10) * 10 };
    return { credits: Math.ceil(((140 + item.damage * 8 + item.magazine * 2 + item.penetration * 3) * factor * discount) / 10) * 10 };
  }
  if (kind === 'equipment') return { credits: Math.ceil(((100 + item.charges * 80 + item.mass * 30) * factor * discount) / 10) * 10 };
  if (kind === 'vehicle') return {
    credits: Math.ceil(((900 + item.hull * 10 + item.speed * 5 + item.seats.length * 100) * discount) / 10) * 10,
    alloy: Math.max(4, Math.ceil(((item.hull + item.armor) / 20) * discount))
  };
  throw new Error('Type d’acquisition inconnu.');
}

export function procureCatalogItem(save, kind, item) {
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation) throw new Error('Acquisition indisponible pendant une opération.');
  const inventoryKey = kind + 'Ids';
  if (!Array.isArray(strategy.inventory[inventoryKey])) throw new Error('Inventaire inconnu.');
  if (strategy.inventory[inventoryKey].includes(item.id)) throw new Error('Matériel déjà acquis.');
  const quote = getProcurementQuote(save, kind, item);
  payStrategicCost(save, quote);
  strategy.inventory[inventoryKey].push(item.id);
  strategy.serial += 1;
  advanceStrategicClock(save, kind === 'vehicle' ? 2 : 0.5);
  save.statistics.procurements += 1;
  addStrategyLog(save, { type: 'procurement', title: item.name, risk: 0, incident: false, result: item.name + ' ajouté à l’inventaire.' });
  return { ok: true, item, quote };
}

export function equipCatalogItem(save, kind, itemId) {
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation) throw new Error('Dotation verrouillée pendant une opération.');
  const inventoryKey = kind + 'Ids';
  if (!strategy.inventory[inventoryKey]?.includes(itemId)) throw new Error('Matériel non acquis.');
  const loadoutKey = kind === 'weapon' ? 'weaponIds' : kind === 'equipment' ? 'equipmentIds' : null;
  if (!loadoutKey) throw new Error('Type de dotation inconnu.');
  const current = save.player[loadoutKey].filter((id) => strategy.inventory[inventoryKey].includes(id) && id !== itemId);
  save.player[loadoutKey] = [...current.slice(-1), itemId];
  addStrategyLog(save, { type: 'loadout', title: 'Dotation modifiee', risk: 0, incident: false, result: itemId + ' affecte a Mara Vega.' });
  return [...save.player[loadoutKey]];
}

export function selectStrategicVehicle(save, vehicleId) {
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation) throw new Error('Véhicule verrouillé pendant une opération.');
  if (!strategy.inventory.vehicleIds.includes(vehicleId)) throw new Error('Véhicule non acquis.');
  const vehicle = VEHICLES.find((entry) => entry.id === vehicleId);
  if (!vehicle) throw new Error('Véhicule inconnu.');
  const gate = getVehicleDeploymentGateV60(vehicle);
  if (!gate.ready) throw new Error(`Châssis indisponible : ${gate.reason}`);
  strategy.selectedVehicleId = vehicleId;
  addStrategyLog(save, { type: 'loadout', title: 'Véhicule affecté', risk: 0, incident: false, result: (vehicle.name || 'Véhicule') + ' préparé pour la prochaine opération.' });
  return vehicleId;
}

export function assignCrewMember(save, crewId) {
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation) throw new Error('Escouade verrouillée pendant une opération.');
  const member = save.crew.find((entry) => entry.id === crewId);
  if (!member) throw new Error('Membre Echo-9 inconnu.');
  if (strategy.selectedCrewIds.includes(crewId)) {
    if (strategy.selectedCrewIds.length <= 1) throw new Error('Escouade minimale : un membre. Affectez d’abord un membre disponible, puis retirez celui-ci.');
    strategy.selectedCrewIds = strategy.selectedCrewIds.filter((id) => id !== crewId);
    return { assigned: false, crewId };
  }
  if (member.status !== 'active') throw new Error('Membre inapte au déploiement.');
  if (strategy.selectedCrewIds.length >= MAX_SQUAD_SIZE) throw new Error('Escouade limitée à ' + MAX_SQUAD_SIZE + ' membres.');
  strategy.selectedCrewIds.push(crewId);
  return { assigned: true, crewId };
}

const recruitmentClockV85 = (save) => (save.clock.day - 1) * 24 + save.clock.hour;
function requireRecruitmentAccessV85(save) {
  if (!isRecord(save) || !Array.isArray(save.crew) || !isRecord(save.clock)) throw new Error('Dossier de recrutement indisponible.');
  if (save.strategy?.currentOperation) throw new Error('Recrutement, formation et dotation verrouillés pendant une opération.');
  if (save.needsPlayerCreationV84 || save.onboardingV84 && save.onboardingV84.phase !== 'complete') throw new Error('Terminez l’accueil du Tantalus avant de gérer les recrues.');
}

function sanitizeTrainingV85(raw, profile = null) {
  return Object.fromEntries(CREW_APTITUDES_V85.map((id) => [id,
    Math.floor(numberBetween(isRecord(raw) ? raw[id] : 0, 0, 0, 100 - (profile?.aptitudes[id] ?? 50)))
  ]));
}

const operationSerialV85 = (id) => typeof id === 'string' && /^operation-\d+-/.test(id)
  ? Number(id.match(/^operation-(\d+)-/)[1]) : 0;
function sanitizeCrewProgressV85(member, raw, profile = null) {
  const hasProgress = profile || ['trainingV85', 'serviceHistoryV85', 'relationsV85', 'lastServiceOperationSerialV85'].some((key) => Object.hasOwn(raw, key));
  if (!hasProgress) return member;
  member.trainingV85 = sanitizeTrainingV85(raw.trainingV85, profile);
  const seen = new Set();
  member.serviceHistoryV85 = (Array.isArray(raw.serviceHistoryV85) ? raw.serviceHistoryV85 : []).slice(-128)
    .filter((entry) => isRecord(entry) && entry.schema === 85 && entry.type === 'mission'
      && typeof entry.operationId === 'string' && entry.operationId.length <= 180 && operationSerialV85(entry.operationId) > 0
      && ['success', 'failure', 'retreat'].includes(entry.outcome) && !seen.has(entry.operationId) && seen.add(entry.operationId))
    .map((entry) => ({ schema: 85, type: 'mission', operationId: entry.operationId,
      campaignId: typeof entry.campaignId === 'string' ? entry.campaignId.slice(0, 120) : '',
      worldId: typeof entry.worldId === 'string' ? entry.worldId.slice(0, 120) : '', outcome: entry.outcome,
      day: Math.floor(numberBetween(entry.day, 1, 1, 100000)), hour: numberBetween(entry.hour, 0, 0, 24)
    })).slice(-64);
  const relationsSeen = new Set();
  member.relationsV85 = (Array.isArray(raw.relationsV85) ? raw.relationsV85 : []).slice(0, 128)
    .filter((entry) => isRecord(entry) && typeof entry.crewId === 'string' && entry.crewId.length <= 120
      && entry.crewId !== member.id && !relationsSeen.has(entry.crewId) && relationsSeen.add(entry.crewId))
    .map((entry) => ({ crewId: entry.crewId, sharedMissions: Math.floor(numberBetween(entry.sharedMissions, 0, 0, 9999)) }))
    .filter((entry) => entry.sharedMissions > 0).slice(-64);
  member.lastServiceOperationSerialV85 = Math.max(Math.floor(numberBetween(raw.lastServiceOperationSerialV85, 0, 0, 999999999)),
    ...member.serviceHistoryV85.map((entry) => operationSerialV85(entry.operationId)));
  return member;
}

function issuedRecruitGearV85(members) {
  const issued = new Map();
  for (const member of members) {
    const profile = sanitizeRecruitProfileV85(member.recruitV85);
    if (!profile || profile.id !== member.id) continue;
    for (const gear of profile.gear) if (!issued.has(gear.instanceId)) issued.set(gear.instanceId, gear);
  }
  return issued;
}

function recruitmentForCrewV85(raw, crew) {
  const state = sanitizeRecruitmentV85(raw);
  const engaged = new Set(crew.map((member) => member.id));
  for (const member of crew) {
    const profile = sanitizeRecruitProfileV85(member.recruitV85);
    const parts = profile?.id.match(/^recruit-v85-([0-9a-f]{8})-(\d{6})$/);
    if (profile?.id === member.id && parts && parseInt(parts[1], 16) === state.seed) state.serial = Math.max(state.serial, Number(parts[2]));
  }
  state.candidates = state.candidates.filter((profile) => !engaged.has(profile.id));
  return state;
}

function sanitizeCurrentGearV85(raw, issued, seen = new Set()) {
  return (Array.isArray(raw) ? raw : []).slice(0, 32).flatMap((entry) => {
    const canonical = isRecord(entry) ? issued.get(entry.instanceId) : null;
    if (!canonical || canonical.catalogId !== entry.catalogId || canonical.kind !== entry.kind || seen.has(canonical.instanceId)) return [];
    seen.add(canonical.instanceId);
    return [structuredClone(canonical)];
  });
}

function sanitizeCrewRecordV85(raw, fallback, profile = null) {
  const member = {
    ...fallback, ...raw, id: fallback.id,
    status: CREW_STATUSES.has(raw.status) ? raw.status : fallback.status,
    health: numberBetween(raw.health, fallback.health, 0, 100), stress: numberBetween(raw.stress, fallback.stress, 0, 100),
    fatigue: numberBetween(raw.fatigue, fallback.fatigue, 0, 100), loyalty: numberBetween(raw.loyalty, fallback.loyalty, 0, 100),
    missions: Math.floor(numberBetween(raw.missions, fallback.missions, 0, 999999)),
    kills: Math.floor(numberBetween(raw.kills, fallback.kills, 0, 999999)),
    injuries: Array.isArray(raw.injuries) ? raw.injuries.filter(isRecord).slice(0, 64) : fallback.injuries
  };
  delete member.aptitudesV85; // Derived, never trust an imported effective-stat override.
  const appearanceV110 = sanitizeEcho9AppearanceV110(raw.appearanceV110);
  if (appearanceV110) member.appearanceV110 = appearanceV110;
  else delete member.appearanceV110;
  if (profile) Object.assign(member, { recruitV85: profile, name: profile.name, callsign: profile.callsign });
  else delete member.recruitV85;
  return sanitizeCrewProgressV85(member, raw, profile);
}

function recruitFallbackV85(id) {
  return { id, status: 'active', health: 100, stress: 0, fatigue: 0, loyalty: 50, missions: 0, kills: 0, injuries: [] };
}

function sanitizeCrewManifestV85(raw, crewIds, liveCrew) {
  const seenIds = new Set();
  const snapshots = (Array.isArray(raw) ? raw : []).slice(0, MAX_SQUAD_SIZE).flatMap((entry) => {
    if (!isRecord(entry) || !crewIds.includes(entry.id) || seenIds.has(entry.id)) return [];
    const legacy = CREW.find((member) => member.id === entry.id);
    const profile = legacy ? null : sanitizeRecruitProfileV85(entry.recruitV85);
    if (!legacy && (!profile || profile.id !== entry.id)) return [];
    seenIds.add(entry.id);
    return [sanitizeCrewRecordV85(entry, recruitFallbackV85(entry.id), profile)];
  });
  const issued = issuedRecruitGearV85([...snapshots, ...liveCrew]);
  const seenGear = new Set();
  return snapshots.map((member) => {
    if (Object.hasOwn(member, 'gearV85') || member.recruitV85) member.gearV85 = sanitizeCurrentGearV85(
      Object.hasOwn(member, 'gearV85') ? member.gearV85 : member.recruitV85.gear, issued, seenGear);
    return resolveCrewDefinitionV85(member, CREW);
  }).filter(Boolean);
}

// These actions operate on a caller-owned candidate. The application publishes it
// only after SaveSystem.commit succeeds; every refusal below precedes mutation.
export function recruitCandidateV85(save, candidateId) {
  requireRecruitmentAccessV85(save);
  const recruitment = recruitmentForCrewV85(save.recruitmentV85, save.crew);
  const profile = recruitment.candidates.find((entry) => entry.id === candidateId);
  if (!profile) throw new Error('Candidat absent de la sélection actuelle.');
  if (save.crew.some((member) => member.id === profile.id)) throw new Error('Cette recrue est déjà affectée.');
  if (save.crew.filter((member) => member.recruitV85).length >= RECRUITMENT_RULES_V85.maxRecruits) throw new Error('Capacité atteinte : 64 recrues au maximum.');
  const existingInstances = new Set(save.crew.flatMap((member) => member.gearV85 || []).map((gear) => gear.instanceId));
  if (profile.gear.some((gear) => existingInstances.has(gear.instanceId))) throw new Error('Dotation déjà attribuée : aucun doublon autorisé.');
  const member = {
    id: profile.id, name: profile.name, callsign: profile.callsign, status: 'active', health: 100,
    stress: 0, fatigue: 0, loyalty: 50, missions: 0, kills: 0, injuries: [],
    recruitV85: structuredClone(profile), trainingV85: sanitizeTrainingV85(null, profile),
    gearV85: structuredClone(profile.gear), serviceHistoryV85: [], relationsV85: [], lastServiceOperationSerialV85: 0
  };
  payStrategicCost(save, RECRUITMENT_RULES_V85.recruitCost);
  save.crew.push(member);
  save.recruitmentV85 = { ...recruitment, candidates: recruitment.candidates.filter((entry) => entry.id !== profile.id) };
  ensureStrategy(save).serial += 1;
  return { ok: true, member, quote: { ...RECRUITMENT_RULES_V85.recruitCost }, hours: 0 };
}

export function refreshRecruitmentV85(save) {
  requireRecruitmentAccessV85(save);
  const current = recruitmentForCrewV85(save.recruitmentV85, save.crew);
  const now = recruitmentClockV85(save);
  if (!Number.isFinite(now) || now - current.lastOfferHour < RECRUITMENT_RULES_V85.refreshHours) throw new Error('La prochaine relève sera disponible après 24 heures de jeu.');
  const next = generateNextRecruitmentPoolV85(current, now);
  if (next.serial === current.serial) throw new Error('La prochaine relève ne peut pas être générée.');
  const recruited = new Set(save.crew.map((member) => member.id));
  next.candidates = next.candidates.filter((profile) => !recruited.has(profile.id));
  save.recruitmentV85 = next;
  return { ok: true, recruitment: next, nextOfferHour: next.lastOfferHour + RECRUITMENT_RULES_V85.refreshHours, quote: {}, hours: 0 };
}

export function trainCrewAptitudeV85(save, crewId, aptitudeId) {
  requireRecruitmentAccessV85(save);
  if (!CREW_APTITUDES_V85.includes(aptitudeId)) throw new Error('Aptitude inconnue.');
  const member = save.crew.find((entry) => entry.id === crewId);
  if (!member || !['active', 'recovering'].includes(member.status)) throw new Error('Marine indisponible pour la formation.');
  const profile = member.recruitV85 ? sanitizeRecruitProfileV85(member.recruitV85) : null;
  if (member.recruitV85 && !profile) throw new Error('Dossier individuel invalide.');
  const training = sanitizeTrainingV85(member.trainingV85, profile);
  const baseline = profile?.aptitudes[aptitudeId] ?? 50;
  const current = baseline + training[aptitudeId];
  if (current >= 100) throw new Error('Aptitude déjà au niveau maximal.');
  training[aptitudeId] += Math.min(RECRUITMENT_RULES_V85.trainingGain, 100 - current);
  payStrategicCost(save, RECRUITMENT_RULES_V85.trainingCost);
  member.trainingV85 = training;
  advanceStrategicClock(save, RECRUITMENT_RULES_V85.trainingHours);
  ensureStrategy(save).serial += 1;
  return { ok: true, crewId, aptitudeId, quote: { ...RECRUITMENT_RULES_V85.trainingCost },
    hours: RECRUITMENT_RULES_V85.trainingHours, value: baseline + training[aptitudeId] };
}

export function transferCrewGearV85(save, fromCrewId, toCrewId, instanceId) {
  requireRecruitmentAccessV85(save);
  if (fromCrewId === toCrewId) throw new Error('Choisissez deux Marines distincts.');
  const from = save.crew.find((entry) => entry.id === fromCrewId);
  const to = save.crew.find((entry) => entry.id === toCrewId);
  if (!from || !to || ['deceased', 'missing', 'captured'].some((status) => from.status === status || to.status === status)) throw new Error('Marine indisponible pour le transfert.');
  const occurrences = save.crew.flatMap((member) => (member.gearV85 || []).map((gear) => ({ member, gear }))).filter(({ gear }) => gear.instanceId === instanceId);
  const canonical = issuedRecruitGearV85(save.crew).get(instanceId);
  if (occurrences.length !== 1 || occurrences[0].member !== from || !canonical
    || canonical.catalogId !== occurrences[0].gear.catalogId || canonical.kind !== occurrences[0].gear.kind) throw new Error('Objet individuel absent ou dupliqué.');
  if ((to.gearV85 || []).length >= 32) throw new Error('Dotation individuelle pleine.');
  from.gearV85 = from.gearV85.filter((gear) => gear.instanceId !== instanceId);
  to.gearV85 = [...(to.gearV85 || []), structuredClone(canonical)];
  return { ok: true, instanceId, fromCrewId, toCrewId, quote: {}, hours: 0 };
}

function recordCrewMissionV85(save, operation, success, reason) {
  const serial = operationSerialV85(operation.id);
  if (!serial) return;
  const participants = save.crew.filter((member) => operation.crewIds.includes(member.id));
  const newlyRecorded = new Set();
  for (const member of participants) {
    if (serial <= (member.lastServiceOperationSerialV85 || 0) || member.serviceHistoryV85?.some((event) => event.operationId === operation.id)) continue;
    member.serviceHistoryV85 = [...(member.serviceHistoryV85 || []), {
      schema: 85, type: 'mission', operationId: operation.id, campaignId: operation.campaignId, worldId: operation.worldId,
      outcome: success ? 'success' : reason === 'retreat' ? 'retreat' : 'failure', day: save.clock.day, hour: save.clock.hour
    }].slice(-64);
    member.lastServiceOperationSerialV85 = serial;
    newlyRecorded.add(member.id);
  }
  for (const member of participants.filter((entry) => newlyRecorded.has(entry.id))) {
    const relations = new Map((member.relationsV85 || []).map((entry) => [entry.crewId, { ...entry }]));
    for (const peer of participants.filter((entry) => entry.id !== member.id && newlyRecorded.has(entry.id))) {
      const relation = relations.get(peer.id) || { crewId: peer.id, sharedMissions: 0 };
      relation.sharedMissions = Math.min(9999, relation.sharedMissions + 1);
      relations.set(peer.id, relation);
    }
    member.relationsV85 = [...relations.values()].slice(-64);
  }
}

export function treatCrewMember(save, crewId) {
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation) throw new Error('Soins indisponibles pendant une opération.');
  const member = save.crew.find((entry) => entry.id === crewId);
  if (!member || member.status === 'deceased') throw new Error('Membre non traitable.');
  payStrategicCost(save, { medical: 1 });
  const healing = hasResearch(save, 'trauma-protocol') ? 42 : 30;
  member.health = clamp(member.health + healing);
  member.stress = clamp(member.stress - 12);
  member.fatigue = clamp(member.fatigue - 15);
  const convalescentV188 = crewConvalescingV188(member, save.clock.day);
  if (['injured', 'recovering'].includes(member.status) && member.health >= 70 && !convalescentV188) member.status = 'active';
  strategy.serial += 1;
  advanceStrategicClock(save, 1);
  addStrategyLog(save, { type: 'medical', title: 'Traitement individuel', risk: 0, incident: false, result: crewId + ' stabilisé : santé +' + healing + '.'
    + (convalescentV188 && member.status === 'injured' ? ' Blessure grave : convalescence jusqu’au jour ' + crewConvalescenceDayV188(member) + '.' : '') });
  return member;
}

export function applyCostume(save, costumeId) {
  if (ensureStrategy(save).currentOperation) throw new Error('Combinaison verrouillee pendant une operation.');
  if (!canEquipCostumeV119(costumeId, COSTUMES)) throw new Error('Combinaison invalide ou atlas joueur dédié absent.');
  applyCostumeOutfitV165(save, costumeId);
  save.player.costumeId = costumeId;
  addStrategyLog(save, { type: 'loadout', title: 'Combinaison appliquee', risk: 0, incident: false, result: costumeId + ' devient la tenue active.' });
  return costumeId;
}

export function getOperationBrief(save, campaign, world) {
  const strategy = ensureStrategy(save);
  const arbiterMission = getArbiterMissionV190(campaign.id);
  const solo = isSoloSpecialOperationV131(campaign.id) || Boolean(arbiterMission);
  const arbiterAccess = !arbiterMission || arbiterCampaignAccessV190(save.xenoArbiterV190, campaign.id).available;
  const deployableVehicleId = solo ? null
    : resolveReadyVehicleIdV60(strategy.selectedVehicleId, strategy.inventory.vehicleIds, VEHICLES);
  const availableCrew = save.crew.filter((member) => strategy.selectedCrewIds.includes(member.id) && member.status === 'active');
  // Solo operations freeze one operator; absent members keep their health,
  // fatigue, resources and service history in the Tantalus.
  const selectedCrew = solo ? availableCrew.slice(0, 1) : availableCrew;
  const state = save.galaxy.worldState[world.id] || world;
  const averageStress = selectedCrew.reduce((sum, member) => sum + member.stress, 0) / Math.max(1, selectedCrew.length);
  const averageFatigue = selectedCrew.reduce((sum, member) => sum + member.fatigue, 0) / Math.max(1, selectedCrew.length);
  let risk = 10 + world.danger * 4 + state.infestation * 0.28 + averageStress * 0.16 + averageFatigue * 0.12 - Math.max(0, campaign.routes - 1) * 1.5;
  if (hasResearch(save, 'motion-analysis')) risk -= 8;
  if (deployableVehicleId && hasResearch(save, 'vehicle-doctrine')) risk -= 7;
  const annexSupportV71 = getHubAnnexDeploymentSupportV71(save, deployableVehicleId);
  risk -= annexSupportV71.riskReduction;
  // V188 spec 007 follow-up [PROPOSÉ]: station security (vent and night contracts) lowers the risk of station operations.
  risk -= asphodeleRiskReductionV188(save, campaign.id);
  risk = Math.round(clamp(risk, 5, 95));
  let fuel = 2 + Math.ceil(world.danger / 3);
  if (deployableVehicleId && hasResearch(save, 'vehicle-doctrine')) fuel = Math.max(1, fuel - 1);
  fuel = Math.max(1, fuel - annexSupportV71.powerLoaderFuelReduction);
  const openingSupportV88 = getOpeningDeploymentSupportV88(save.openingV88);
  if (openingSupportV88.energy) fuel = Math.max(1, fuel - 2);
  // V188 spec 007 follow-up [PROPOSÉ]: the Cheyenne overhauled in the Asphodèle repair hangar saves fuel (never below 1).
  fuel = Math.max(1, fuel - cheyenneFuelSavingV188(save));
  const cost = { fuel, supplies: 3 + Math.ceil(world.danger / 2) };
  if (world.atmosphere !== 'breathable') cost.medical = 1;
  const specialRewardV121 = specialOperationRewardDefinitionV121(campaign.id);
  const reward = specialRewardV121 ? { credits: specialRewardV121.credits, research: specialRewardV121.research || 0, alloy: 0 }
    : { credits: 420 + world.danger * 85 + Math.max(0, campaign.routes - 1) * 35, research: 4 + Math.ceil(world.danger / 2), alloy: 4 + Math.ceil(world.danger / 2) };
  const minimumCrew = Math.max(1, Math.min(MAX_SQUAD_SIZE, Math.floor(Number(campaign.minimumCrew) || 1)));
  const crewReady = selectedCrew.length >= minimumCrew;
  return {
    risk,
    hours: Math.round((0.75 + world.danger * 0.2) * 100) / 100,
    cost,
    reward,
    crewIds: selectedCrew.map((member) => member.id),
    minimumCrew,
    crewReady,
    ready: save.galaxy.unlockedWorldIds.includes(world.id) && crewReady && canAfford(save, cost) && arbiterAccess,
    arbiterAccessV190: arbiterAccess,
    worldUnlocked: save.galaxy.unlockedWorldIds.includes(world.id),
    annexSupportV71,
    openingSupportV88
  };
}

export function beginOperation(save, campaign, world) {
  if (getArbiterMissionV190(campaign.id) && !arbiterCampaignAccessV190(save.xenoArbiterV190, campaign.id).available)
    throw new Error('Le retour précédent de l’enquête ARBITER doit être archivé avant ce départ.');
  if (isJumpChargingV116(save)) throw new Error('Préparation hyperspatiale active : départ en opération suspendu.');
  if (save.portMeridienV90 && save.openingV88?.phase === 'ready' && normalizePortMeridienV90(save.portMeridienV90)?.phase !== 'complete') throw new Error('Terminez le débarquement au quai des vivants avant la première opération.');
  if (save.onboardingV84 && save.onboardingV84.phase !== 'complete') throw new Error('Terminez le réveil et le briefing dans le Tantalus avant un déploiement.');
  const openingV88 = normalizePlayerOpeningV88(save.openingV88);
  if (openingV88 && !['ready', 'deployed', 'complete'].includes(openingV88.phase)) throw new Error('Terminez votre prise de poste et chargez le fret de secours au hangar avant le départ.');
  const strategy = ensureStrategy(save);
  if (strategy.currentOperation?.campaignId === campaign.id) {
    const operation = strategy.currentOperation;
    if (campaign.minimumCrew != null) {
      const minimumCrew = Math.max(1, Math.min(MAX_SQUAD_SIZE, Math.floor(Number(campaign.minimumCrew) || 1)));
      const operationCrewIds = new Set(stringList(operation.crewIds));
      const activeCrewCount = save.crew.filter((member) => operationCrewIds.has(member.id) && member.status === 'active').length;
      if (activeCrewCount < minimumCrew) throw new Error(`Escouade incomplète : ${minimumCrew} opérateurs actifs requis.`);
    }
    operation.vehicleId = campaign.id === ARCHIVE_RELAY_CAMPAIGN_V122.id || getArbiterMissionV190(campaign.id) ? null
      : resolveReadyVehicleIdV60(operation.vehicleId, strategy.inventory.vehicleIds, VEHICLES);
    operation.costumeId ??= save.player.costumeId || null;
    // Legacy active operations retain their original standard dotation. A new
    // selection never retroactively replaces a frozen deployment manifest.
    operation.userEquipmentV95 = normalizeUserEquipmentV95(operation.userEquipmentV95);
    operation.playerAppearanceV126 = normalizePlayerAppearanceV126(operation.playerAppearanceV126);
    operation.coopAppearanceV126 = normalizePlayerAppearanceV126(operation.coopAppearanceV126);
    if (campaign.id === ARCHIVE_RELAY_CAMPAIGN_V122.id || getArbiterMissionV190(campaign.id)) {
      operation.neuroProfileId = null; operation.apexDossierId = null;
    } else {
      operation.neuroProfileId ??= strategy.selectedNeuroProfileId || null;
      operation.apexDossierId ??= strategy.selectedApexDossierId || null;
    }
    operation.difficulty ??= save.settings?.difficulty || save.difficulty || 'standard';
    operation.resumeState ??= null;
    operation.insertionState ??= null;
    if (campaign.specialOperationId) operation.specialOperationId ??= campaign.specialOperationId;
    return { ok: true, resumed: true, operation };
  }
  if (strategy.currentOperation) throw new Error('Une autre opération est déjà en cours.');
  preserveConvoyReturnHistoryV162(save);
  preserveLetheContinuityV163(save);
  strategy.selectedVehicleId = resolveReadyVehicleIdV60(strategy.selectedVehicleId, strategy.inventory.vehicleIds, VEHICLES);
  const brief = getOperationBrief(save, campaign, world);
  if (!brief.worldUnlocked) throw new Error('Route verrouillée : effectuez une reconnaissance.');
  if (!brief.crewIds.length) throw new Error('Aucun membre actif dans l’escouade.');
  if (!brief.crewReady) throw new Error(`Escouade incomplète : ${brief.minimumCrew} opérateurs actifs requis.`);
  payStrategicCost(save, brief.cost);
  strategy.serial += 1;
  advanceStrategicClock(save, brief.hours);
  for (const member of save.crew.filter((entry) => brief.crewIds.includes(entry.id))) {
    member.fatigue = clamp(member.fatigue + 10 + world.danger);
    member.stress = clamp(member.stress + Math.ceil(brief.risk / 10));
    member.missions += 1;
  }
  strategy.currentOperation = {
    id: 'operation-' + strategy.serial + '-' + campaign.id,
    campaignId: campaign.id,
    worldId: world.id,
    startedDay: save.clock.day,
    startedHour: save.clock.hour,
    risk: brief.risk,
    cost: structuredClone(brief.cost),
    reward: structuredClone(brief.reward),
    crewIds: [...brief.crewIds],
    crewManifestV85: brief.crewIds.map((id) => resolveCrewDefinitionV85(save.crew.find((member) => member.id === id), CREW)).filter(Boolean).map((member) => structuredClone(member)),
    playerIdentityV84: save.onboardingV84?.identity ? structuredClone(save.onboardingV84.identity) : null,
    weaponIds: [...save.player.weaponIds],
    equipmentIds: [...save.player.equipmentIds],
    vehicleId: campaign.id === ARCHIVE_RELAY_CAMPAIGN_V122.id || getArbiterMissionV190(campaign.id) ? null : strategy.selectedVehicleId,
    costumeId: save.player.costumeId || null,
    userEquipmentV95: normalizeUserEquipmentV95(save.player.userEquipmentV95),
    playerAppearanceV126: normalizePlayerAppearanceV126(save.player.appearanceV126),
    coopAppearanceV126: normalizePlayerAppearanceV126(save.player.coopAppearanceV126),
    neuroProfileId: campaign.id === ARCHIVE_RELAY_CAMPAIGN_V122.id || getArbiterMissionV190(campaign.id) ? null : strategy.selectedNeuroProfileId || null,
    apexDossierId: campaign.id === ARCHIVE_RELAY_CAMPAIGN_V122.id || getArbiterMissionV190(campaign.id) ? null : strategy.selectedApexDossierId || null,
    difficulty: save.settings?.difficulty || save.difficulty || 'standard',
    resumeState: null,
    insertionState: null,
    ...(campaign.specialOperationId ? { specialOperationId: campaign.specialOperationId } : {}),
    flags: {
      ...(brief.openingSupportV88.medical ? { 'v88-opening-medical': true } : {}),
      ...(brief.openingSupportV88.energy ? { 'v88-opening-energy': true } : {}),
      ...(brief.annexSupportV71.provingGround ? { 'v71-proving-ground-support': true } : {}),
      ...(brief.annexSupportV71.durandal ? { 'v71-durandal-ew-support': true } : {})
    }
  };
  if (openingV88?.phase === 'ready') {
    save.openingV88 = advancePlayerOpeningV88(openingV88, 'deploy', { onboardingComplete: true, operationId: strategy.currentOperation.id }).state;
  }
  consumeHubAnnexDeploymentSupportV71(save);
  strategy.plannedCampaignId = campaign.id;
  addStrategyLog(save, { type: 'operation', title: campaign.name, risk: brief.risk, incident: false, result: 'Déploiement lancé vers ' + world.name + '.' });
  return { ok: true, resumed: false, brief, operation: strategy.currentOperation };
}



const sanitizeResumeNumber = (value, fallback = 0, min = 0, max = 999999) => numberBetween(value, fallback, min, max);
const sanitizeResumeEntity = (candidate, fields) => {
  if (!isRecord(candidate)) return null;
  return Object.fromEntries(fields.flatMap(([key, fallback, min, max]) => {
    if (typeof fallback === 'boolean') return [[key, Boolean(candidate[key])]];
    if (typeof fallback === 'string') return [[key, typeof candidate[key] === 'string' ? candidate[key].slice(0, 120) : fallback]];
    return [[key, sanitizeResumeNumber(candidate[key], fallback, min, max)]];
  }));
};

const sanitizeNativeResumeValue = (value, depth = 0) => {
  if (depth > 8 || value === undefined || typeof value === 'function') return null;
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.slice(0, 180);
  if (typeof value === 'number') return Number.isFinite(value)
    ? Math.max(-Number.MAX_SAFE_INTEGER, Math.min(Number.MAX_SAFE_INTEGER, value))
    : 0;
  if (Array.isArray(value)) return value.slice(0, 256).map((entry) => sanitizeNativeResumeValue(entry, depth + 1));
  if (!isRecord(value)) return null;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => /^[a-zA-Z0-9_-]{1,80}$/.test(key))
    .slice(0, 256)
    .map(([key, entry]) => [key, sanitizeNativeResumeValue(entry, depth + 1)]));
};

const sanitizeNativeOperationResumeState = (candidate, { operation = null } = {}) => {
  const sanitized = sanitizeNativeResumeValue(candidate);
  if (!isRecord(sanitized) || Number(sanitized.schema) !== 1 || !isRecord(sanitized.identity)) return null;
  sanitized.schema = 1;
  for (const role of ['player', 'coop']) {
    if (isRecord(sanitized[role]) && isRecord(candidate[role]) && Object.hasOwn(candidate[role], 'appearanceV126'))
      sanitized[role].appearanceV126 = normalizePlayerAppearanceV126(candidate[role].appearanceV126);
  }
  if (Object.hasOwn(candidate, 'userCasteCampaignV88')) sanitized.userCasteCampaignV88 = sanitizeUserCasteCampaignV88(candidate.userCasteCampaignV88);
  const requestedSpecialOperation = isRecord(candidate.specialOperation) ? candidate.specialOperation : null;
  const requestsAlienSurvival = Boolean(requestedSpecialOperation
    && (requestedSpecialOperation.operationId === ALIEN_SURVIVAL_OPERATION_ID_V70
      || Object.hasOwn(requestedSpecialOperation, 'alienSurvivalV70')));
  if (requestsAlienSurvival) {
    const alienSurvivalV70 = sanitizeAlienSurvivalCheckpointV70(requestedSpecialOperation.alienSurvivalV70, operation);
    if (!alienSurvivalV70) return null;
    sanitized.specialOperation = {
      ...(isRecord(sanitized.specialOperation) ? sanitized.specialOperation : {}),
      operationId: ALIEN_SURVIVAL_OPERATION_ID_V70,
      alienSurvivalV70
    };
  }
  if (specialOperationRewardDefinitionV121(operation?.campaignId) && requestedSpecialOperation) {
    if (requestedSpecialOperation.operationId !== operation.specialOperationId
      || (requestedSpecialOperation.deploymentOperationIdV121 && requestedSpecialOperation.deploymentOperationIdV121 !== operation.id)) return null;
    sanitized.specialOperation.deploymentOperationIdV121 = operation.id;
  }
  if (operationCampaignV131(operation?.campaignId)) {
    if (candidate.operationReceiptV131?.deploymentId && candidate.operationReceiptV131.deploymentId!==operation.id) return null;
    sanitized.operationReceiptV131={deploymentId:operation.id,campaignId:operation.campaignId};
  }
  return sanitized;
};

export function sanitizeOperationResumeState(candidate, options = {}) {
  if (!isRecord(candidate)) return null;
  if (Number(candidate.schema) === 1) return sanitizeNativeOperationResumeState(candidate, options);
  const checkpoint = sanitizeResumeEntity(candidate.checkpoint, [
    ['id', 'checkpoint', 0, 0], ['x', 0, 0, 6200], ['y', 0, 0, 1080]
  ]);
  const player = sanitizeResumeEntity(candidate.player, [
    ['x', 160, 0, 6200], ['y', 838, 0, 1080], ['health', 100, 0, 300], ['armor', 50, 0, 300],
    ['ammo', 0, 0, 9999], ['ammoReserve', 0, 0, 99999], ['weapon', 'rifle', 0, 0],
    ['alive', true, 0, 0], ['downed', false, 0, 0], ['kills', 0, 0, 999999]
  ]);
  if (player && Object.hasOwn(candidate.player, 'appearanceV126'))
    player.appearanceV126 = normalizePlayerAppearanceV126(candidate.player.appearanceV126);
  const mission = sanitizeResumeEntity(candidate.mission, [
    ['elapsed', 0, 0, 999999], ['retries', 0, 0, 9999], ['casualties', 0, 0, 9999], ['phase', 'restore-power', 0, 0]
  ]);
  const objectives = isRecord(candidate.objectives)
    ? Object.fromEntries(Object.entries(candidate.objectives).slice(0, 32).map(([key, value]) => [key.slice(0, 80), Boolean(value)]))
    : {};
  const inventory = isRecord(candidate.inventory)
    ? Object.fromEntries(Object.entries(candidate.inventory).slice(0, 32).map(([key, value]) => [
      key.slice(0, 80),
      typeof value === 'boolean' ? value : sanitizeResumeNumber(value, 0, 0, 999999)
    ]))
    : {};
  const sanitizeRuntimeList = (value, limit, map) => Array.isArray(value) ? value.filter(isRecord).slice(0, limit).map(map) : [];
  const doors = sanitizeRuntimeList(candidate.doors, 64, (entry, index) => ({
    id: typeof entry.id === 'string' ? entry.id.slice(0, 120) : 'door-' + index,
    open: Boolean(entry.open),
    progress: sanitizeResumeNumber(entry.progress, entry.open ? 1 : 0, 0, 1)
  }));
  const vents = sanitizeRuntimeList(candidate.vents, 64, (entry, index) => ({
    id: typeof entry.id === 'string' ? entry.id.slice(0, 120) : 'vent-' + index,
    open: Boolean(entry.open),
    // V188 additive field: absent in older saves (their open portals keep counting).
    ...(typeof entry.playerTraversedV188 === 'boolean' ? { playerTraversedV188: entry.playerTraversedV188 } : {})
  }));
  const equipment = sanitizeRuntimeList(candidate.equipment, 32, (entry, index) => ({
    id: typeof entry.id === 'string' ? entry.id.slice(0, 120) : 'equipment-' + index,
    remaining: sanitizeResumeNumber(entry.remaining, 0, 0, 999),
    uses: sanitizeResumeNumber(entry.uses, 0, 0, 999)
  }));
  const supplies = sanitizeRuntimeList(candidate.pickups?.supplies, 64, (entry, index) => ({
    id: typeof entry.id === 'string' ? entry.id.slice(0, 120) : 'supply-' + index,
    used: Boolean(entry.used)
  }));
  return {
    checkpoint,
    player,
    mission,
    objectives,
    inventory,
    doors,
    vents,
    equipment,
    pickups: {
      weaponTaken: Boolean(candidate.pickups?.weaponTaken),
      toolTaken: Boolean(candidate.pickups?.toolTaken),
      archiveRecovered: Boolean(candidate.pickups?.archiveRecovered),
      powerActive: Boolean(candidate.pickups?.powerActive),
      supplies
    }
  };
}

export function recordOperationResumeState(save, candidate) {
  const operation = ensureStrategy(save).currentOperation;
  if (!operation) return false;
  const preservedAlienSurvivalV70 = Number(candidate?.schema) === 1
    && !Object.hasOwn(candidate, 'specialOperation')
    ? alienSurvivalCheckpointFromOperationV70(operation)
    : null;
  const candidateWithPreservedSpecialOperation = preservedAlienSurvivalV70
    ? {
        ...candidate,
        specialOperation: {
          operationId: ALIEN_SURVIVAL_OPERATION_ID_V70,
          alienSurvivalV70: preservedAlienSurvivalV70
        }
      }
    : candidate;
  const resumeState = sanitizeOperationResumeState(candidateWithPreservedSpecialOperation, { operation });
  if (!resumeState) return false;
  operation.resumeState = resumeState;
  return true;
}

export function recordAlienSurvivalStateV70(save, candidate) {
  const operation = ensureStrategy(save).currentOperation;
  const alienSurvivalV70 = sanitizeAlienSurvivalCheckpointV70(candidate, operation);
  if (!alienSurvivalV70) return false;
  const previousResume = isRecord(operation.resumeState) && Number(operation.resumeState.schema) === 1
    ? structuredClone(operation.resumeState)
    : { schema: 1, identity: {} };
  const resumeState = sanitizeOperationResumeState({
    ...previousResume,
    schema: 1,
    identity: {
      ...(isRecord(previousResume.identity) ? previousResume.identity : {}),
      campaignId: operation.campaignId,
      operationId: operation.id
    },
    specialOperation: {
      ...(isRecord(previousResume.specialOperation) ? previousResume.specialOperation : {}),
      operationId: ALIEN_SURVIVAL_OPERATION_ID_V70,
      alienSurvivalV70
    }
  }, { operation });
  if (!resumeState) return false;
  operation.resumeState = resumeState;
  return true;
}

export function getAlienSurvivalOperationStateV70(save) {
  const operation = ensureStrategy(save).currentOperation;
  const state = alienSurvivalCheckpointFromOperationV70(operation);
  return state ? structuredClone(state) : null;
}

export function resolveOperationDeployment(save, {
  crewCatalog = CREW,
  weaponCatalog = [],
  equipmentCatalog = [],
  vehicleCatalog = [],
  costumeCatalog = [],
  neuroProfileCatalog = [],
  apexDossierCatalog = []
} = {}) {
  const operation = ensureStrategy(save).currentOperation;
  if (!operation) return null;
  const crewIds = stringList(operation.crewIds);
  const weaponIds = stringList(operation.weaponIds);
  const equipmentIds = stringList(operation.equipmentIds);
  const requestedVehicleId = typeof operation.vehicleId === 'string' ? operation.vehicleId : null;
  const vehicleId = operation.campaignId === ARCHIVE_RELAY_CAMPAIGN_V122.id ? null
    : resolveReadyVehicleIdV60(requestedVehicleId, ensureStrategy(save).inventory.vehicleIds, vehicleCatalog);
  const costumeId = sanitizeCostumeSelectionV119(operation.costumeId, COSTUMES);
  const neuroProfileId = typeof operation.neuroProfileId === 'string' ? operation.neuroProfileId : null;
  const apexDossierId = typeof operation.apexDossierId === 'string' ? operation.apexDossierId : null;
  const crew = crewIds.map((id) => Array.isArray(operation.crewManifestV85)
    ? operation.crewManifestV85.find((entry) => entry.id === id)
    : resolveCrewDefinitionV85(save.crew.find((entry) => entry.id === id), crewCatalog))
    .filter((entry) => entry?.id).map((entry) => structuredClone(entry));
  const weapons = weaponIds.map((id) => weaponCatalog.find((entry) => entry.id === id)).filter(Boolean);
  const equipment = equipmentIds.map((id) => equipmentCatalog.find((entry) => entry.id === id)).filter(Boolean);
  const vehicle = vehicleId ? vehicleCatalog.find((entry) => entry.id === vehicleId) || null : null;
  const costume = costumeId ? costumeCatalog.find((entry) => entry.id === costumeId) || null : null;
  const userEquipmentV95 = resolveUserEquipmentLoadoutV95(operation.userEquipmentV95);
  const neuroProfile = neuroProfileId ? neuroProfileCatalog.find((entry) => entry.id === neuroProfileId) || null : null;
  const apexDossier = apexDossierId ? apexDossierCatalog.find((entry) => entry.id === apexDossierId) || null : null;
  return {
    operation,
    crewIds,
    weaponIds,
    equipmentIds,
    vehicleId,
    costumeId,
    neuroProfileId,
    apexDossierId,
    difficulty: typeof operation.difficulty === 'string' ? operation.difficulty : 'standard',
    resumeState: operation.resumeState ? structuredClone(operation.resumeState) : null,
    crew,
    weapons,
    weapon: userEquipmentV95.weapon || weapons.at(-1) || null,
    userEquipmentV95: userEquipmentV95.state,
    playerAppearanceV126: normalizePlayerAppearanceV126(operation.playerAppearanceV126),
    coopAppearanceV126: normalizePlayerAppearanceV126(operation.coopAppearanceV126),
    equipment,
    vehicle,
    costume,
    neuroProfile,
    apexDossier,
    missing: {
      crewIds: crewIds.filter((id) => !crew.some((entry) => entry.id === id)),
      weaponIds: weaponIds.filter((id) => !weapons.some((entry) => entry.id === id)),
      equipmentIds: equipmentIds.filter((id) => !equipment.some((entry) => entry.id === id)),
      vehicleId: requestedVehicleId && requestedVehicleId !== vehicleId ? requestedVehicleId : vehicleId && !vehicle ? vehicleId : null,
      costumeId: costumeId && !costume ? costumeId : null,
      neuroProfileId: neuroProfileId && !neuroProfile ? neuroProfileId : null,
      apexDossierId: apexDossierId && !apexDossier ? apexDossierId : null
    }
  };
}

export function recordOperationFlag(save, flag, value = true) {
  const operation = ensureStrategy(save).currentOperation;
  if (!operation) return false;
  operation.flags[flag] = value;
  return true;
}

export function getAlphaBravoStrategicRecoveryV69(save) {
  const operation = ensureStrategy(save).currentOperation;
  if (!operation) return { canAbandon: false, reason: 'no-operation' };
  const operationCrewIds = stringList(operation.crewIds).slice(0, MAX_SQUAD_SIZE);
  const identityValid = operation.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId
    && operation.specialOperationId === ALPHA_BRAVO_DOCTRINE_V69.specialOperationId
    && ALPHA_BRAVO_OPERATION_ID_PATTERN_V69.test(operation.id)
    && operationCrewIds.length === ALPHA_BRAVO_DOCTRINE_V69.minimumCrew;
  if (!identityValid) return { canAbandon: false, reason: 'unsupported-operation', operationId: operation.id || null };
  const operationCrew = new Set(operationCrewIds);
  const activeCrewIds = save.crew
    .filter((member) => operationCrew.has(member.id) && member.status === 'active')
    .map((member) => member.id);
  const activeCrew = new Set(activeCrewIds);
  const unavailableCrewIds = operationCrewIds.filter((crewId) => !activeCrew.has(crewId));
  const canAbandon = activeCrewIds.length < ALPHA_BRAVO_DOCTRINE_V69.minimumCrew;
  return {
    canAbandon,
    reason: canAbandon ? 'crew-below-minimum' : 'operation-resumable',
    operationId: operation.id,
    minimumCrew: ALPHA_BRAVO_DOCTRINE_V69.minimumCrew,
    activeCrewCount: activeCrewIds.length,
    activeCrewIds,
    unavailableCrewIds
  };
}

export function abandonBlockedAlphaBravoOperationV69(save) {
  const recovery = getAlphaBravoStrategicRecoveryV69(save);
  if (!recovery.canAbandon) return { ok: false, reason: recovery.reason, recovery };
  const strategy = ensureStrategy(save);
  const operation = strategy.currentOperation;
  save.alphaBravoDoctrine = normalizeAlphaBravoDoctrineV69(save.alphaBravoDoctrine);
  let alphaBravoDoctrineRun = save.alphaBravoDoctrine.runs.find((run) => run.operationId === operation.id) || null;
  if (!alphaBravoDoctrineRun) {
    const crewResults = stringList(operation.crewIds).slice(0, ALPHA_BRAVO_DOCTRINE_V69.minimumCrew).map((crewId) => {
      const member = save.crew.find((candidate) => candidate.id === crewId);
      return {
        crewId,
        health: numberBetween(member?.health, 0, 0, 100),
        stress: numberBetween(member?.stress, 100, 0, 100),
        injuries: sanitizeAlphaBravoInjuriesV69(member?.injuries)
      };
    });
    alphaBravoDoctrineRun = appendAlphaBravoDoctrineRunV69(save, operation, {
      score: 0,
      tasks: ALPHA_BRAVO_DOCTRINE_V69.tasks.map((task) => ({ ...task, complete: false })),
      crewResults,
      certified: false
    }, { success: false, reason: 'strategic-abandonment', bonusApplied: false });
  }
  const result = 'Abandon stratégique : opération irrécupérable archivée, pertes conservées, aucune récompense.';
  strategy.lastOperation = {
    ...structuredClone(operation),
    success: false,
    reason: 'strategic-abandonment',
    result,
    specialOperationBonus: {},
    ...(alphaBravoDoctrineRun ? { alphaBravoDoctrineRun: structuredClone(alphaBravoDoctrineRun) } : {}),
    completedDay: save.clock.day,
    completedHour: save.clock.hour
  };
  strategy.currentOperation = null;
  save.statistics.retreats = Math.max(0, Number(save.statistics.retreats) || 0) + 1;
  addStrategyLog(save, { type: 'operation-result', title: operation.campaignId, risk: operation.risk, incident: true, result });
  return { ok: true, success: false, result, operation: strategy.lastOperation, recovery };
}

export function resolveOperation(save, { success, kills = 0, reason = success ? 'objective' : 'failure', rewards = null } = {}) {
  const strategy = ensureStrategy(save);
  const operation = strategy.currentOperation;
  if (!operation) return { ok: false, reason: 'no-operation' };
  const arbiterMission = getArbiterMissionV190(operation.campaignId);
  let arbiterReturn = null;
  const arbiterStateV190 = operation.resumeState?.arbiterMissionV190?.state;
  if (arbiterMission && success) {
    const checked = validateArbiterCompletionV190({ campaignId: operation.campaignId, operationId: operation.id,
      success: true, arbiterV190: arbiterStateV190, resumeState: operation.resumeState, rewards });
    if (!checked.valid) return { ok: false, reason: checked.reason };
    arbiterReturn = recordArbiterCampaignReturnV190(save.xenoArbiterV190, {
      campaignId: operation.campaignId, operationId: operation.id, success: true,
      arbiterV190: arbiterStateV190, resumeState: operation.resumeState, rewards });
    if (!arbiterReturn.applied && arbiterReturn.reason !== 'already-recorded')
      return { ok: false, reason: arbiterReturn.reason };
  }
  const specialDefinitionV121 = specialOperationRewardDefinitionV121(operation.campaignId);
  const chapterV131 = operationCampaignV131(operation.campaignId);
  const completionV131 = chapterV131 && success ? validateOperationCompletionV131(operation,rewards) : null;
  if (completionV131 && !completionV131.valid) return {ok:false,reason:completionV131.reason};
  if (chapterV131 && operationSerialV85(operation.id)<=resolutionSerialV121(strategy.specialOperationResolutionSerialV131))
    return {ok:false,reason:'operation-already-resolved'};
  const isSpecialOperationV121 = Boolean(specialDefinitionV121);
  const serialV121 = operationSerialV85(operation.id);
  if (isSpecialOperationV121 && (!serialV121 || resolutionSerialV121(serialV121) !== serialV121)) {
    return { ok: false, reason: 'special-operation-deployment-invalid' };
  }
  if (isSpecialOperationV121) {
    const state = save.galaxy?.worldState?.[operation.worldId], resources = save.galaxy?.resources;
    if (operation.worldId !== specialDefinitionV121.campaign.worldId || !WORLDS.some(world => world.id === operation.worldId)
      || !isRecord(state) || ['stability', 'infestation', 'quarantine', 'colonyLevel'].some(key =>
        !Number.isFinite(state[key]) || state[key] < 0 || state[key] > 100)
      || !isRecord(resources) || ['credits', 'alloy', 'research', 'pathogen'].some(key =>
        !Number.isFinite(resources[key]) || resources[key] < 0 || resources[key] > 999999999)) {
      return { ok: false, reason: 'special-operation-world-invalid' };
    }
  }
  if (isSpecialOperationV121 && serialV121 <= resolutionSerialV121(strategy.specialOperationResolutionSerialV121)) {
    return { ok: false, reason: 'operation-already-resolved' };
  }
  const specialRewardV121 = isSpecialOperationV121 && success ? validateSpecialOperationRewardV121(operation, rewards) : null;
  if (specialRewardV121 && !specialRewardV121.valid) return { ok: false, reason: specialRewardV121.reason };
  const isAlphaBravo = operation.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId;
  const isAlienSurvival = operation.campaignId === ALIEN_SURVIVAL_CAMPAIGN_ID_V70;
  if (isAlphaBravo) {
    save.alphaBravoDoctrine = normalizeAlphaBravoDoctrineV69(save.alphaBravoDoctrine);
    if (save.alphaBravoDoctrine.runs.some((run) => run.operationId === operation.id)) {
      strategy.currentOperation = null;
      return { ok: false, reason: 'operation-already-resolved' };
    }
  }
  if (isAlienSurvival) {
    save.alienSurvivalSystems = normalizeAlienSurvivalSystemsV70(save.alienSurvivalSystems);
    if (save.alienSurvivalSystems.runs.some((run) => run.deploymentOperationId === operation.id)) {
      strategy.currentOperation = null;
      return { ok: false, reason: 'operation-already-resolved' };
    }
  }
  const worldState = save.galaxy.worldState[operation.worldId];
  const containment = hasResearch(save, 'xeno-containment');
  const alphaBravoCertification = validateAlphaBravoCertificationV69(operation, rewards);
  const alienSurvivalValidation = validateAlienSurvivalResolutionPayloadV70(operation, rewards);
  const persistAlphaBravoCrewResults = isAlphaBravo && alphaBravoCertification.structuralValid;
  const resolvedSuccess = Boolean(success)
    && (!isAlphaBravo || alphaBravoCertification.qualified)
    && (!isAlienSurvival || alienSurvivalValidation.qualified);
  const resolvedReason = isAlphaBravo && Boolean(success) && !alphaBravoCertification.qualified
    ? 'doctrine-certification'
    : isAlienSurvival && Boolean(success) && !alienSurvivalValidation.qualified
      ? 'survival-validation'
    : reason;
  const specialOperationBonus = resolvedSuccess
    ? resolveSpecialOperationBonusV70(operation, rewards, alphaBravoCertification, alienSurvivalValidation)
    : {};
  let result = '';
  let paidStrategicRewardV121 = null;
  if (resolvedSuccess) {
    const strategicReward = specialRewardV121?.strategicReward || completionV131?.strategicReward || operation.reward;
    const previousResourcesV121 = specialRewardV121
      ? Object.fromEntries(Object.keys(strategicReward).map(key => [key, save.galaxy.resources[key]])) : null;
    for (const [key, value] of Object.entries(strategicReward)) changeStrategicValue(save, key, value);
    if (previousResourcesV121) paidStrategicRewardV121 = Object.fromEntries(Object.keys(strategicReward)
      .map(key => [key, Math.round((save.galaxy.resources[key] - previousResourcesV121[key]) * 100) / 100]));
    for (const [key, value] of Object.entries(specialOperationBonus)) changeStrategicValue(save, key, value);
    const documentationOnlyV122 = operation.campaignId === ARCHIVE_RELAY_CAMPAIGN_V122.id || Boolean(arbiterMission);
    // A recovered text dossier is not a biological specimen or an extermination.
    if (!documentationOnlyV122) changeStrategicValue(save, 'pathogen', Math.max(1, Math.ceil((specialRewardV121?.kills ?? kills) / 5)));
    // V188 origin-16 Échantillons [PROPOSÉ]: one contamination-free sample per successful mission.
    if (!documentationOnlyV122 && save.player?.originV188 === 'origin-16') changeStrategicValue(save, 'pathogen', 1);
    worldState.stability = clamp(worldState.stability + 8);
    worldState.infestation = clamp(worldState.infestation - (documentationOnlyV122 ? 0 : containment ? 11 : 7));
    worldState.quarantine = clamp(worldState.quarantine + (containment ? 8 : 4));
    if (worldState.stability >= 70 && worldState.infestation <= 35) worldState.colonyLevel = Math.min(100, worldState.colonyLevel + 1);
    if (!save.galaxy.completedCampaignIds.includes(operation.campaignId)) save.galaxy.completedCampaignIds.push(operation.campaignId);
    if (arbiterReturn) save.xenoArbiterV190 = arbiterReturn.state;
    const crew = save.crew.filter((member) => operation.crewIds.includes(member.id));
    crew.forEach((member) => {
      // Mission totals do not identify an individual shooter. Do not invent a
      // per-Marine kill count by distributing the player's total among the squad.
      member.stress = clamp(member.stress + Math.ceil(operation.risk / 12));
    });
    save.statistics.campaigns += 1;
    const bonusLabel = describeSpecialOperationBonusV70(operation, specialOperationBonus);
    const cappedRewardV121 = paidStrategicRewardV121 && Object.keys(strategicReward).some(key => paidStrategicRewardV121[key] < strategicReward[key]);
    const nativeRewardLabel = specialRewardV121 ? ` Bilan vérifié : +${paidStrategicRewardV121.credits} crédits, +${paidStrategicRewardV121.alloy} alliage, +${paidStrategicRewardV121.research} recherche.`
      + (cappedRewardV121 ? ' Plafond de stockage atteint ; bilan natif conservé.' : '') : '';
    result = 'Objectif accompli : stabilité +8, infestation -' + (documentationOnlyV122 ? 0 : containment ? 11 : 7) + ', récompenses transférées.' + bonusLabel + nativeRewardLabel;
    if (documentationOnlyV122) save.archiveRelayArchivesV122 = {
      schema: 122, case: { id: 'qz18-last-relay', operationId: operation.id, verdict: 'delayed-distress',
        documentIds: [...ARCHIVE_RELAY_DOCUMENT_IDS_V122], completedDay: save.clock.day, completedHour: save.clock.hour }
    };
  } else {
    worldState.stability = clamp(worldState.stability - (resolvedReason === 'retreat' ? 2 : 6));
    worldState.infestation = clamp(worldState.infestation + (resolvedReason === 'retreat' ? 2 : 7));
    if (!persistAlphaBravoCrewResults) {
      const lead = save.crew.find((member) => operation.crewIds.includes(member.id) && member.status !== 'deceased');
      if (lead) {
        const damage = hasResearch(save, 'trauma-protocol') ? 24 : 38;
        lead.health = clamp(lead.health - damage);
        lead.stress = clamp(lead.stress + 18);
        lead.injuries.push({ type: resolvedReason === 'retreat' ? 'combat-stress' : 'mission-trauma', day: save.clock.day, severity: damage });
        if (lead.health <= 0 && spareCrewMemberV188(save, lead, { operationId: operation.id })) { /* V188: permadeath off */ }
        else if (lead.health <= 0) {
          lead.status = 'deceased';
          save.memorial.push({ crewId: lead.id, day: save.clock.day, campaignId: operation.campaignId, reason: resolvedReason });
        } else lead.status = 'injured';
      }
      for (const member of save.crew.filter((entry) => operation.crewIds.includes(entry.id) && entry !== lead)) member.stress = clamp(member.stress + 9);
    }
    if (resolvedReason === 'retreat') save.statistics.retreats += 1;
    result = resolvedReason === 'retreat' ? 'Retraite : stabilité -2, infestation +2.'
      : resolvedReason === 'doctrine-certification'
        ? 'Échec Doctrine Alpha / Bravo : certificat, tâches ou score de cohésion invalides.'
        : resolvedReason === 'survival-validation'
          ? 'Échec Systèmes de survie : état persisté ou preuves de mission invalides.'
        : 'Échec : stabilité -6, infestation +7 et un opérateur blessé.';
  }
  if (isAlphaBravo) applyAlphaBravoCrewResultsV69(save, operation, alphaBravoCertification);
  const alphaBravoDoctrineRun = isAlphaBravo
    ? appendAlphaBravoDoctrineRunV69(save, operation, alphaBravoCertification, {
      success: resolvedSuccess,
      reason: resolvedReason,
      bonusApplied: Object.keys(specialOperationBonus).length > 0
    })
    : null;
  const alienSurvivalRun = isAlienSurvival
    ? appendAlienSurvivalRunV70(save, operation, alienSurvivalValidation, {
      success: resolvedSuccess,
      reason: resolvedReason,
      bonusApplied: Object.keys(specialOperationBonus).length > 0
    })
    : null;
  strategy.lastOperation = {
    ...structuredClone(operation),
    ...(specialRewardV121 ? { reward: structuredClone(paidStrategicRewardV121),
      missionRewardsV121: structuredClone(specialRewardV121.rewards),
      expectedStrategicRewardV121: structuredClone(specialRewardV121.strategicReward),
      strategicRewardV121: structuredClone(paidStrategicRewardV121) } : {}),
    ...(specialRewardV121?.course ? { apcCourseResultV131: structuredClone(specialRewardV121.course) } : {}),
    ...(completionV131 ? { operationResultV131: structuredClone(completionV131.receipt) } : {}),
    success: resolvedSuccess,
    reason: resolvedReason,
    result,
    specialOperationBonus: structuredClone(specialOperationBonus),
    ...(alphaBravoDoctrineRun ? { alphaBravoDoctrineRun: structuredClone(alphaBravoDoctrineRun) } : {}),
    ...(alienSurvivalRun ? { alienSurvivalRun: structuredClone(alienSurvivalRun) } : {}),
    ...(arbiterMission && resolvedSuccess ? { arbiterV190: structuredClone(arbiterStateV190) } : {}),
    completedDay: save.clock.day,
    completedHour: save.clock.hour
  };
  // A monotonic receipt survives bounded logs, imports and later operations.
  // Failures are receipts too: a defeated run cannot later be replayed as a win.
  if (isSpecialOperationV121) strategy.specialOperationResolutionSerialV121 = serialV121;
  if (chapterV131) strategy.specialOperationResolutionSerialV131 = operationSerialV85(operation.id);
  recordCrewMissionV85(save, operation, resolvedSuccess, resolvedReason);
  if (resolvedSuccess) syncPremiumPersonnelV119(save);
  if (save.openingV88?.phase === 'deployed') {
    const opening = advancePlayerOpeningV88(save.openingV88, 'resolve', { onboardingComplete: true, operationId: operation.id, success: resolvedSuccess });
    if (opening.ok) save.openingV88 = opening.state;
  }
  strategy.currentOperation = null;
  addStrategyLog(save, { type: 'operation-result', title: operation.campaignId, risk: operation.risk, incident: !resolvedSuccess, result });
  preserveConvoyReturnHistoryV162(save);
  preserveLetheContinuityV163(save);
  return { ok: true, success: resolvedSuccess, result, specialOperationBonus, operation: strategy.lastOperation,
    ...(specialRewardV121 ? { strategicRewardV121: structuredClone(paidStrategicRewardV121),
      expectedStrategicRewardV121: structuredClone(specialRewardV121.strategicReward) } : {}) };
}

export function getStrategySnapshot(save) {
  const strategy = ensureStrategy(save);
  const alphaBravoDoctrine = getAlphaBravoDoctrineSnapshotV69(save);
  const alienSurvivalSystems = getAlienSurvivalSystemsSnapshotV70(save);
  return structuredClone({
    clock: save.clock,
    resources: save.galaxy.resources,
    systems: save.hub.systems,
    selectedCrewIds: strategy.selectedCrewIds,
    inventory: strategy.inventory,
    selectedVehicleId: strategy.selectedVehicleId,
    plannedCampaignId: strategy.plannedCampaignId,
    unlockedResearchIds: strategy.unlockedResearchIds,
    currentOperation: strategy.currentOperation,
    lastOperation: strategy.lastOperation,
    specialOperationResolutionSerialV121: resolutionSerialV121(strategy.specialOperationResolutionSerialV121),
    alphaBravoDoctrine,
    alienSurvivalSystems,
    log: strategy.log
  });
}

export function migrateSave(input, profile = 1) {
  const base = createDefaultSave(profile);
  if (!isRecord(input)) return base;
  const migrated = structuredClone(base);
  const source = structuredClone(input);
  migrated.onboardingV84 = normalizePlayerOnboardingV84(source.onboardingV84);
  migrated.openingV88 = migrated.onboardingV84 ? normalizePlayerOpeningV88(source.openingV88) : null;
  migrated.openingExerciseV89 = migrated.openingV88 ? normalizeOpeningExerciseV89(source.openingExerciseV89) : null;
  migrated.portMeridienV90 = migrated.openingV88 ? normalizePortMeridienV90(source.portMeridienV90) : null;
  // Eligible V88/V89 crews which have not deployed can discover the new arrival.
  // Explicit null remains an opt-out; active and completed operations are never rewound.
  if (source.portMeridienV90 === undefined && migrated.openingV88 && !['deployed', 'complete'].includes(migrated.openingV88.phase)) migrated.portMeridienV90 = createPortMeridienV90();
  migrated.needsPlayerCreationV84 = source.needsPlayerCreationV84 === true && !migrated.onboardingV84;

  const player = isRecord(source.player) ? source.player : {};
  Object.assign(migrated.player, player);
  migrated.player.costumeId = sanitizeCostumeSelectionV119(player.costumeId, COSTUMES) || base.player.costumeId;
  for (const key of ['visualSheetId', 'spriteKey', 'visualForm', 'neuroVisualContract']) delete migrated.player[key];
  migrated.player.name = typeof player.name === 'string' ? player.name.slice(0, 80) : base.player.name;
  if (migrated.onboardingV84) {
    migrated.player.name = migrated.onboardingV84.identity.name;
    migrated.player.callsign = migrated.onboardingV84.identity.callsign;
    migrated.player.operatorId = migrated.onboardingV84.identity.id;
  }
  for (const key of ['health', 'armor', 'stress']) migrated.player[key] = numberBetween(player[key], base.player[key], 0, 100);
  migrated.player.weaponIds = stringList(player.weaponIds, base.player.weaponIds);
  migrated.player.equipmentIds = stringList(player.equipmentIds, base.player.equipmentIds);
  migrated.player.userEquipmentV95 = normalizeUserEquipmentV95(player.userEquipmentV95);
  migrated.player.appearanceV126 = normalizePlayerAppearanceV126(player.appearanceV126);
  migrated.player.coopAppearanceV126 = normalizePlayerAppearanceV126(player.coopAppearanceV126);
  migrated.player.ammo = mergeNumbers(base.player.ammo, player.ammo, 0, 999999);

  const hub = isRecord(source.hub) ? source.hub : {};
  Object.assign(migrated.hub, hub);
  migrated.hub.deck = Math.floor(numberBetween(hub.deck, base.hub.deck, 0, 3));
  const sourceSchema = Number(source.schema);
  const legacyHubPosition = numberBetween(hub.positionX, base.hub.positionX, 40, 5030);
  const v50HubPosition = sourceSchema === 48 ? legacyHubPosition * 2
    : sourceSchema === 49 ? legacyHubPosition * (4 / 3) : legacyHubPosition;
  migrated.hub.positionX = numberBetween(v50HubPosition, base.hub.positionX, 40, 5030);
  migrated.hub.positionY = Number.isFinite(hub.positionY) && hub.positionY >= 0 && hub.positionY <= 532 ? hub.positionY : null;
  migrated.hub.facing = normalizePlayerFacingV81(hub.facing);
  migrated.hub.depthV188 = normalizeHubDepthV188(hub.depthV188); // V188: depth inside a 2.5D room, additive
  migrated.hub.roomId = typeof hub.roomId === 'string' && /^[a-z0-9-]{1,40}$/.test(hub.roomId) ? hub.roomId : base.hub.roomId;
  migrated.hub.systems = mergeNumbers(base.hub.systems, hub.systems, 0, 100);
  migrated.hub.services = Object.fromEntries(Object.entries(isRecord(hub.services) ? hub.services : {})
    .filter(([key, value]) => isHubServiceCooldownKeyV71(key) && Number.isFinite(Number(value)))
    .map(([key, value]) => [key, Math.max(0, Math.floor(Number(value)))]));
  migrated.hub.visited = stringList(hub.visited, base.hub.visited).filter((id) => /^[a-z0-9-]{1,40}$/.test(id));
  migrated.hub.moduleIds = stringList(hub.moduleIds, base.hub.moduleIds);
  migrated.hub.infestationChain = normalizeInfestationChainV62(hub.infestationChain);
  migrated.hub.ventTransitV62 = normalizeHubVentStateV62(hub.ventTransitV62);
  const dialogueHub = migrateNpcDialogueHubStateV62(migrated.hub);
  migrated.hub.dialogueMemory = dialogueHub.dialogueMemory;
  migrated.hub.npcRoutineState = dialogueHub.npcRoutineState;
  migrated.hub.npcCirculationV158 = normalizeNpcCirculationV158(hub.npcCirculationV158);
  migrated.hub.npcAnnexCirculationV159 = normalizeNpcAnnexCirculationV159(hub.npcAnnexCirculationV159);
  migrated.hub.npcServiceRoutesV161 = normalizeNpcServiceRoutesV161(hub.npcServiceRoutesV161);
  migrated.hub.npcMedicalRouteV162 = normalizeNpcMedicalRouteV162(hub.npcMedicalRouteV162);
  migrated.hub.npcAnnexRoutesV163 = normalizeNpcAnnexServiceRoutesV163(hub.npcAnnexRoutesV163);
  migrated.hub.npcAnnexLeasesV163 = normalizeNpcAnnexLeasesV163(hub.npcAnnexLeasesV163);
  migrated.hub.npcAnnexWorkpostRoutesV165 = normalizeNpcAnnexWorkpostRoutesV165(hub.npcAnnexWorkpostRoutesV165);
  migrated.hub.npcCalLogisticsRouteV165 = normalizeNpcCalLogisticsRouteV165(hub.npcCalLogisticsRouteV165);
  migrated.hub.npcInterdeckRoutesV165 = normalizeNpcInterdeckRoutesV165(hub.npcInterdeckRoutesV165);
  Object.assign(migrated.hub, normalizeNpcSharedLiftOwnersV166(hub));
  migrated.hub.npcInterdeckPassageV165 = normalizeNpcInterdeckPassageV165(hub.npcInterdeckPassageV165);
  migrated.hub.npcServiceTrafficV163 = normalizeNpcServiceTrafficV163(hub.npcServiceTrafficV163);
  migrated.hub.hubLiftTransitV163 = normalizeHubLiftTransitV163(hub.hubLiftTransitV163);
  const commercialV71 = hub.hubCommercialV71 ?? hub.commercialV71 ?? hub.hubExpansionV71;
  migrated.hub.commercialV71 = sanitizeHubCommercialStateV71(commercialV71);
  migrated.hub.annexOperationsV71 = sanitizeHubAnnexOperationsV71(hub.annexOperationsV71);
  migrated.hub.pendingModuleActionV71 = sanitizePendingModuleActionV71(hub.pendingModuleActionV71);
  migrated.hub.hubTrainingV132 = normalizeHubTrainingV132(hub.hubTrainingV132);
  delete migrated.hub.hubCommercialV71;
  delete migrated.hub.hubExpansionV71;

  const galaxy = isRecord(source.galaxy) ? source.galaxy : {};
  Object.assign(migrated.galaxy, galaxy);
  migrated.galaxy.jumpV116 = sanitizeJumpStateV116(galaxy.jumpV116, WORLDS);
  migrated.galaxy.resources = mergeNumbers(base.galaxy.resources, galaxy.resources, 0, 999999999);
  migrated.galaxy.unlockedWorldIds = stringList(galaxy.unlockedWorldIds, base.galaxy.unlockedWorldIds);
  migrated.galaxy.completedCampaignIds = stringList(galaxy.completedCampaignIds, base.galaxy.completedCampaignIds);
  const worldState = isRecord(galaxy.worldState) ? galaxy.worldState : {};
  migrated.galaxy.worldState = Object.fromEntries(Object.entries(base.galaxy.worldState).map(([id, fallback]) => {
    const candidate = isRecord(worldState[id]) ? worldState[id] : {};
    return [id, {
      ...fallback,
      stability: numberBetween(candidate.stability, fallback.stability, 0, 100),
      infestation: numberBetween(candidate.infestation, fallback.infestation, 0, 100),
      colonyLevel: Math.floor(numberBetween(candidate.colonyLevel, fallback.colonyLevel, 0, 100)),
      faction: typeof candidate.faction === 'string' ? candidate.faction.slice(0, 80) : fallback.faction,
      quarantine: numberBetween(candidate.quarantine, fallback.quarantine, 0, 100),
      population: Math.floor(numberBetween(candidate.population, fallback.population, 0, 999999999))
    }];
  }));
  migrated.galaxy.alerts = Array.isArray(galaxy.alerts) ? galaxy.alerts.filter(isRecord).slice(0, 256) : base.galaxy.alerts;
  migrated.galaxy.diplomacyWindows = Object.fromEntries(Object.entries(isRecord(galaxy.diplomacyWindows) ? galaxy.diplomacyWindows : {})
    .filter(([worldId, absoluteHour]) => Object.hasOwn(base.galaxy.worldState, worldId) && Number.isFinite(Number(absoluteHour)))
    .map(([worldId, absoluteHour]) => [worldId, Math.max(0, Number(absoluteHour))]));

  const clock = isRecord(source.clock) ? source.clock : {};
  const day = Math.floor(numberBetween(clock.day, base.clock.day, 1, 100000));
  const hour = numberBetween(clock.hour, base.clock.hour, 0, 2400000);
  const absoluteHours = (day - 1) * 24 + hour;
  migrated.clock = { day: Math.floor(absoluteHours / 24) + 1, hour: Math.round((absoluteHours % 24) * 100) / 100 };

  for (const key of ['scene', 'worldId', 'levelSeedId', 'difficulty']) {
    if (typeof source[key] === 'string') migrated[key] = source[key].slice(0, 120);
  }
  migrated.galaxy.shipWorldIdV116 = WORLDS.some(world => world.id === galaxy.shipWorldIdV116) ? galaxy.shipWorldIdV116
    : WORLDS.some(world => world.id === migrated.worldId) ? migrated.worldId : base.worldId;
  if (typeof source.campaignId === 'string' || source.campaignId === null) migrated.campaignId = source.campaignId;
  migrated.presentation = {
    titleScene: sanitizeTitleScenePresentationV79(source.presentation?.titleScene)
  };

  const importedCrew = Array.isArray(source.crew) ? source.crew.filter(isRecord).slice(0, 256) : [];
  migrated.crew = base.crew.map((fallback, index) => {
    // Positional migration is only for genuinely ID-less old formats. A known
    // Marine/recruit moved in the array must never overwrite another identity.
    const positional = importedCrew[index];
    const candidate = importedCrew.find((member) => member.id === fallback.id)
      || (positional && (typeof positional.id !== 'string' || !positional.id) ? positional : {});
    return sanitizeCrewRecordV85(candidate, fallback);
  });
  const seenCrewIdsV85 = new Set(migrated.crew.map((member) => member.id));
  let recruitCountV85 = 0;
  for (const candidate of importedCrew) {
    if (seenCrewIdsV85.has(candidate.id) || recruitCountV85 >= RECRUITMENT_RULES_V85.maxRecruits) continue;
    const profile = sanitizeRecruitProfileV85(candidate.recruitV85);
    if (!profile || profile.id !== candidate.id) continue;
    seenCrewIdsV85.add(candidate.id);
    recruitCountV85 += 1;
    migrated.crew.push(sanitizeCrewRecordV85(candidate, recruitFallbackV85(profile.id), profile));
  }
  const issuedV85 = issuedRecruitGearV85(migrated.crew);
  const seenGearV85 = new Set();
  for (const member of migrated.crew) {
    if (Object.hasOwn(member, 'gearV85') || member.recruitV85) member.gearV85 = sanitizeCurrentGearV85(
      Object.hasOwn(member, 'gearV85') ? member.gearV85 : member.recruitV85.gear, issuedV85, seenGearV85);
    if (member.relationsV85) member.relationsV85 = member.relationsV85.filter((entry) => seenCrewIdsV85.has(entry.crewId));
  }
  migrated.recruitmentV85 = Object.hasOwn(source, 'recruitmentV85')
    ? recruitmentForCrewV85(source.recruitmentV85, migrated.crew)
    : { ...base.recruitmentV85, lastOfferHour: recruitmentClockV85(migrated) };
  migrated.recruitmentV85.candidates = migrated.recruitmentV85.candidates.filter((profile) => !seenCrewIdsV85.has(profile.id));
  migrated.crewConversationMemoryV135 = normalizeCrewConversationMemoryV135(source.crewConversationMemoryV135, {
    crew: migrated.crew, catalog: CREW, campaignCatalog: CAMPAIGNS, equipmentCatalog: [...WEAPONS, ...EQUIPMENT], clock: migrated.clock
  });

  const strategy = isRecord(source.strategy) ? source.strategy : {};
  const inventory = isRecord(strategy.inventory) ? strategy.inventory : {};
  const knownCrewIds = new Set(migrated.crew.map((member) => member.id));
  const selectedCrewIds = stringList(strategy.selectedCrewIds, base.strategy.selectedCrewIds).filter((id) => knownCrewIds.has(id)).slice(0, MAX_SQUAD_SIZE);
  const weaponIds = [...new Set([...base.strategy.inventory.weaponIds, ...migrated.player.weaponIds, ...stringList(inventory.weaponIds)])];
  const equipmentIds = [...new Set([...base.strategy.inventory.equipmentIds, ...migrated.player.equipmentIds, ...stringList(inventory.equipmentIds)])];
  const vehicleIds = [...new Set([...base.strategy.inventory.vehicleIds, ...stringList(inventory.vehicleIds)])];
  const sanitizeValues = (candidate) => isRecord(candidate)
    ? Object.fromEntries(Object.entries(candidate).slice(0, 24).map(([key, value]) => [key.slice(0, 60), numberBetween(value, 0, 0, 999999999)]))
    : {};
  const sanitizeOperation = (candidate) => {
    if (!isRecord(candidate) || typeof candidate.campaignId !== 'string' || typeof candidate.worldId !== 'string') return null;
    const operation = {
      id: typeof candidate.id === 'string' ? candidate.id.slice(0, 180) : 'migrated-operation',
      campaignId: candidate.campaignId.slice(0, 120),
      worldId: candidate.worldId.slice(0, 120),
      ...(typeof candidate.levelSeedId === 'string' ? { levelSeedId: candidate.levelSeedId.slice(0, 160) } : {}),
      ...(typeof candidate.missionTemplateId === 'string' ? { missionTemplateId: candidate.missionTemplateId.slice(0, 160) } : {}),
      ...(typeof candidate.missionLevelSignature === 'string' ? { missionLevelSignature: candidate.missionLevelSignature.slice(0, 180) } : {}),
      startedDay: Math.floor(numberBetween(candidate.startedDay, migrated.clock.day, 1, 100000)),
      startedHour: numberBetween(candidate.startedHour, migrated.clock.hour, 0, 24),
      risk: numberBetween(candidate.risk, 50, 0, 100),
      cost: sanitizeValues(candidate.cost),
      reward: sanitizeValues(candidate.reward),
      crewIds: stringList(candidate.crewIds).filter((id) => knownCrewIds.has(id)).slice(0, MAX_SQUAD_SIZE),
      playerIdentityV84: candidate.playerIdentityV84?.schema === 84 ? validatePlayerIdentityV84(candidate.playerIdentityV84).identity : null,
      weaponIds: stringList(candidate.weaponIds).slice(0, 8),
      equipmentIds: stringList(candidate.equipmentIds).slice(0, 8),
      vehicleId: candidate.campaignId === ARCHIVE_RELAY_CAMPAIGN_V122.id ? null : resolveReadyVehicleIdV60(
        typeof candidate.vehicleId === 'string' ? candidate.vehicleId.slice(0, 120) : null,
        vehicleIds,
        VEHICLES
      ),
      costumeId: sanitizeCostumeSelectionV119(candidate.costumeId, COSTUMES),
      userEquipmentV95: normalizeUserEquipmentV95(candidate.userEquipmentV95),
      playerAppearanceV126: normalizePlayerAppearanceV126(candidate.playerAppearanceV126),
      coopAppearanceV126: normalizePlayerAppearanceV126(candidate.coopAppearanceV126),
      neuroProfileId: candidate.campaignId === ARCHIVE_RELAY_CAMPAIGN_V122.id ? null : typeof candidate.neuroProfileId === 'string' ? candidate.neuroProfileId.slice(0, 120) : null,
      apexDossierId: candidate.campaignId === ARCHIVE_RELAY_CAMPAIGN_V122.id ? null : typeof candidate.apexDossierId === 'string' ? candidate.apexDossierId.slice(0, 120) : null,
      ...(typeof candidate.specialOperationId === 'string' && candidate.specialOperationId.trim()
        ? { specialOperationId: candidate.specialOperationId.trim().slice(0, 120) }
        : {}),
      ...(typeof candidate.issuedVehicleId === 'string' && candidate.issuedVehicleId.trim()
        ? { issuedVehicleId: candidate.issuedVehicleId.trim().slice(0, 120) }
        : {}),
      difficulty: ['story', 'standard', 'nightmare', 'custom'].includes(candidate.difficulty) ? candidate.difficulty : 'standard',
      resumeState: null,
      insertionState: sanitizeMissionInsertionStateV62(candidate.insertionState),
      flags: isRecord(candidate.flags) ? Object.fromEntries(Object.entries(candidate.flags).slice(0, 32).map(([key, value]) => [key.slice(0, 60), Boolean(value)])) : {}
    };
    if (Array.isArray(candidate.crewManifestV85)) operation.crewManifestV85 = sanitizeCrewManifestV85(candidate.crewManifestV85, operation.crewIds, migrated.crew);
    operation.resumeState = sanitizeOperationResumeState(candidate.resumeState, { operation });
    return operation;
  };
  const resolvedSpecialSerialV121 = Math.max(resolutionSerialV121(strategy.specialOperationResolutionSerialV121),
    specialOperationRewardDefinitionV121(strategy.lastOperation?.campaignId) ? resolutionSerialV121(operationSerialV85(strategy.lastOperation.id)) : 0);
  migrated.strategy = {
    serial: Math.max(Math.floor(numberBetween(strategy.serial, base.strategy.serial, 0, 999999999)),
      resolvedSpecialSerialV121,
      ...migrated.crew.map((member) => member.lastServiceOperationSerialV85 || 0)),
    specialOperationResolutionSerialV121: resolvedSpecialSerialV121,
    specialOperationResolutionSerialV131: resolutionSerialV121(strategy.specialOperationResolutionSerialV131),
    selectedCrewIds: selectedCrewIds.length ? selectedCrewIds : [...base.strategy.selectedCrewIds],
    inventory: { weaponIds, equipmentIds, vehicleIds },
    selectedVehicleId: resolveReadyVehicleIdV60(strategy.selectedVehicleId, vehicleIds, VEHICLES),
    selectedNeuroProfileId: typeof strategy.selectedNeuroProfileId === 'string' ? strategy.selectedNeuroProfileId.slice(0, 120) : null,
    selectedApexDossierId: typeof strategy.selectedApexDossierId === 'string' ? strategy.selectedApexDossierId.slice(0, 120) : null,
    plannedCampaignId: typeof strategy.plannedCampaignId === 'string' ? strategy.plannedCampaignId.slice(0, 120) : null,
    unlockedResearchIds: stringList(strategy.unlockedResearchIds).filter((id) => RESEARCH_PROJECTS.some((project) => project.id === id)),
    currentOperation: sanitizeOperation(strategy.currentOperation),
    insertionReadReceipts: sanitizeMissionInsertionReadReceiptsV62(strategy.insertionReadReceipts),
    insertionSeenWorldIdsV188: normalizeSeenWorldIdsV188(strategy.insertionSeenWorldIdsV188),
    extractionSeenWorldIdsV188: normalizeSeenWorldIdsV188(strategy.extractionSeenWorldIdsV188),
    lastOperation: isRecord(strategy.lastOperation) ? {
      ...sanitizeOperation(strategy.lastOperation),
      success: Boolean(strategy.lastOperation.success),
      reason: typeof strategy.lastOperation.reason === 'string' ? strategy.lastOperation.reason.slice(0, 60) : 'migrated',
      result: typeof strategy.lastOperation.result === 'string' ? strategy.lastOperation.result.slice(0, 500) : '',
      specialOperationBonus: sanitizeValues(strategy.lastOperation.specialOperationBonus),
      ...(operationCampaignV131(strategy.lastOperation.campaignId) && isRecord(strategy.lastOperation.operationResultV131)
        ? {operationResultV131:sanitizeNativeResumeValue(strategy.lastOperation.operationResultV131)} : {}),
      ...(strategy.lastOperation.campaignId === APC_CONVOY_CAMPAIGN_V121.id && isRecord(strategy.lastOperation.apcCourseResultV131)
        ? { apcCourseResultV131: { mode: strategy.lastOperation.apcCourseResultV131.mode === 'endless' ? 'endless' : 'finite',
          score: Math.floor(numberBetween(strategy.lastOperation.apcCourseResultV131.score, 0, 0, 1e10)),
          laps: Math.floor(numberBetween(strategy.lastOperation.apcCourseResultV131.laps, 1, 1, 100000)),
          distance: Math.floor(numberBetween(strategy.lastOperation.apcCourseResultV131.distance, 0, 0, 3.2e8)),
          kills: Math.floor(numberBetween(strategy.lastOperation.apcCourseResultV131.kills, 0, 0, 1e7)) } } : {}),
      ...(specialOperationRewardDefinitionV121(strategy.lastOperation.campaignId) && isRecord(strategy.lastOperation.strategicRewardV121)
        ? { strategicRewardV121: sanitizeValues(strategy.lastOperation.strategicRewardV121),
          missionRewardsV121: sanitizeNativeResumeValue(strategy.lastOperation.missionRewardsV121),
          ...(isRecord(strategy.lastOperation.expectedStrategicRewardV121)
            ? { expectedStrategicRewardV121: sanitizeValues(strategy.lastOperation.expectedStrategicRewardV121) } : {}) } : {})
    } : null,
    log: Array.isArray(strategy.log) ? strategy.log.filter(isRecord).slice(0, 40).map((entry, index) => ({
      id: typeof entry.id === 'string' ? entry.id.slice(0, 180) : 'migrated-log-' + index,
      day: Math.floor(numberBetween(entry.day, migrated.clock.day, 1, 100000)),
      hour: numberBetween(entry.hour, migrated.clock.hour, 0, 24),
      type: typeof entry.type === 'string' ? entry.type.slice(0, 40) : 'legacy',
      title: typeof entry.title === 'string' ? entry.title.slice(0, 180) : 'Archive',
      risk: numberBetween(entry.risk, 0, 0, 100),
      incident: Boolean(entry.incident),
      result: typeof entry.result === 'string' ? entry.result.slice(0, 500) : ''
    })) : []
  };

  migrated.narrativeArchives = normalizeNarrativeArchivesV68(source.narrativeArchives);
  migrated.convoyReturnHistoryV162 = normalizeConvoyReturnHistoryV162(source.convoyReturnHistoryV162,
    { resolvedSerial: migrated.strategy.specialOperationResolutionSerialV121 });
  preserveConvoyReturnHistoryV162(migrated);
  migrated.narrativeEvidenceV132 = normalizeNarrativeEvidenceV132(source.narrativeEvidenceV132, {
    narrativeArchives: migrated.narrativeArchives, archiveRelayArchivesV122: source.archiveRelayArchivesV122
  });
  migrated.archiveRelayArchivesV122 = normalizeArchiveRelayArchiveV122(source.archiveRelayArchivesV122);
  migrated.letheContinuityV163 = normalizeLetheContinuityV163(source.letheContinuityV163,
    { resolvedSerial: migrated.strategy.specialOperationResolutionSerialV121 });
  preserveLetheContinuityV163(migrated);
  migrated.alphaBravoDoctrine = normalizeAlphaBravoDoctrineV69(source.alphaBravoDoctrine);
  migrated.alienSurvivalSystems = normalizeAlienSurvivalSystemsV70(source.alienSurvivalSystems);
  migrated.bioforgeV80 = sanitizeBioforgeV80(source.bioforgeV80);
  migrated.xenoTrialsV96 = normalizeXenoTrialsProgressV96(source.xenoTrialsV96);
  migrated.xenoArbiterV190 = normalizeArbiterCampaignProgressV190(source.xenoArbiterV190);
  const arbiterReturnOperationV190 = migrated.strategy.lastOperation;
  if (arbiterReturnOperationV190?.success && getArbiterMissionV190(arbiterReturnOperationV190.campaignId)) {
    const state = arbiterReturnOperationV190.resumeState?.arbiterMissionV190?.state;
    const checked = validateArbiterCompletionV190({ campaignId: arbiterReturnOperationV190.campaignId,
      operationId: arbiterReturnOperationV190.id, success: true, arbiterV190: state,
      resumeState: arbiterReturnOperationV190.resumeState, rewards: arbiterReturnOperationV190.resumeState?.mission?.rewards });
    if (checked.valid) arbiterReturnOperationV190.arbiterV190 = structuredClone(checked.state);
  }
  migrated.premiumPersonnelV119 = sanitizePremiumPersonnelV119(source.premiumPersonnelV119, migrated);
  migrated.enemyDiscoveryV88 = sanitizeEnemyDiscoveryV88(source.enemyDiscoveryV88);
  migrated.shipAnimalsV1 = migrateShipAnimalStateV87(source.shipAnimalsV1);
  migrated.shipPortV1 = migrateShipPortStateV87(source.shipPortV1);
  if (migrated.strategy.lastOperation?.campaignId === ALPHA_BRAVO_DOCTRINE_V69.campaignId) {
    const matchingRun = migrated.alphaBravoDoctrine.runs.find((run) => run.operationId === migrated.strategy.lastOperation.id);
    if (matchingRun) migrated.strategy.lastOperation.alphaBravoDoctrineRun = structuredClone(matchingRun);
  }
  if (migrated.strategy.lastOperation?.campaignId === ALIEN_SURVIVAL_CAMPAIGN_ID_V70) {
    const matchingRun = migrated.alienSurvivalSystems.runs.find((run) => run.deploymentOperationId === migrated.strategy.lastOperation.id);
    if (matchingRun) migrated.strategy.lastOperation.alienSurvivalRun = structuredClone(matchingRun);
  }

  const editor = isRecord(source.editor) ? source.editor : {};
  migrated.editor = { ...base.editor, ...editor, projects: Array.isArray(editor.projects) ? editor.projects.filter(isRecord).slice(0, 128) : base.editor.projects };
  // V188 additive field: an older save simply has no debrief read yet.
  migrated.storyCampaignV188 = normalizeStoryCampaignV188(source.storyCampaignV188);
  migrated.reactiveLinesV188 = normalizeReactiveLinesV188(source.reactiveLinesV188);
  migrated.colonyV188 = normalizeColonyV188(source.colonyV188);
  // V188 colony and crew lot: additive; an older save has played no colony mission and received no late message.
  migrated.colonyMissionsV188 = normalizeColonyMissionsV188(source.colonyMissionsV188);
  migrated.travelMessagesV188 = normalizeTravelMessagesV188(source.travelMessagesV188);
  // V188 spec 015: additive; an older save has confirmed no jump and keeps an empty ship log.
  migrated.voyageV188 = normalizeVoyageV188(source.voyageV188);
  // V188 content gaps (spec 005): additive; an older save has not heard the station intro nor taken a quest.
  migrated.stationV188 = normalizeStationV188(source.stationV188);
  // V188 spec 011: additive; an older save has received no side-campaign call.
  migrated.sideCampaignsV188 = normalizeSideCampaignsV188(source.sideCampaignsV188);
  migrated.crewQuestsV188 = normalizeCrewQuestsV188(source.crewQuestsV188);
  // V188 spec 007: additive; an older save is aboard the Tantalus, with no contract done.
  migrated.asphodeleHubV188 = normalizeAsphodeleHubV188(source.asphodeleHubV188);
  migrated.memorial = Array.isArray(source.memorial) ? source.memorial.filter(isRecord).slice(0, 512) : base.memorial;
  // V188 owner decision 2026-11-29 (playthrough R1), additive: a story character an older version let die in
  // combat comes back gravely wounded; the record keeps who and why until the notice has been read once.
  const restoredStoryCrewV188 = restoreStoryCrewCombatDeathsV188(migrated);
  const storyCrewRestoredV188 = normalizeStoryCrewRestoredV188(source.storyCrewRestoredV188);
  migrated.storyCrewRestoredV188 = restoredStoryCrewV188.length ? { schema: 1, noticeRead: false, entries: [
    ...storyCrewRestoredV188.entries.filter((entry) => !restoredStoryCrewV188.some((item) => item.crewId === entry.crewId)),
    ...restoredStoryCrewV188].slice(-16) } : storyCrewRestoredV188;
  if (restoredStoryCrewV188.length) addStrategyLog(migrated, { type: 'medical', title: 'Registre Echo-9 corrigé', risk: 0, incident: false,
    result: restoredStoryCrewV188.map((entry) => entry.crewId).join(', ') + ' : blessure grave, convalescence ' + GRAVE_WOUND_CONVALESCENCE_DAYS_V188 + ' jours.' });
  const settings = isRecord(source.settings) ? source.settings : {};
  migrated.settings = { ...base.settings, ...settings };
  for (const key of ['subtitles', 'reducedMotion', 'coop']) migrated.settings[key] = typeof settings[key] === 'boolean' ? settings[key] : base.settings[key];
  migrated.settings.screenShake = numberBetween(settings.screenShake, base.settings.screenShake, 0, 1);
  // V188: closed choices and volumes are checked; an unknown value falls back to its default.
  for (const [key, allowed] of Object.entries(SETTINGS_CHOICES_V188)) migrated.settings[key] = allowed.includes(settings[key]) ? settings[key] : base.settings[key];
  for (const key of ['music', 'effects']) migrated.settings[key] = typeof settings[key] === 'number' && Number.isFinite(settings[key])
    ? Math.max(0, Math.min(1, settings[key])) : base.settings[key];
  // V188 additive run options: older saves keep permadeath and standard values.
  migrated.settings.crewPermadeathV188 = settings.crewPermadeathV188 !== false;
  // V188 additive option: the full insertion cinematic every time (default: first visit only).
  migrated.settings.insertionAlwaysFullV188 = settings.insertionAlwaysFullV188 === true;
  // V188 spec 015 additive option: the full jump sequence every time (default: first jump only).
  migrated.settings.voyageAlwaysFullV188 = settings.voyageAlwaysFullV188 === true;
  // V188 additive option (owner decision 2026-11-23): manual pump for pump shotguns; automatic by default.
  migrated.settings.pumpManualV188 = settings.pumpManualV188 === true;
  // V188 additive option (owner decision 2026-11-28, Q-M4): squad mates on the articulated rig; on unless turned off.
  migrated.settings.squadRigV188 = settings.squadRigV188 !== false;
  migrated.settings.colorblindV188 = normalizeColorblindV188(settings.colorblindV188);
  migrated.settings.textScaleV188 = normalizeTextScaleV188(settings.textScaleV188);
  migrated.settings.keyBindingsV188 = normalizeKeyBindingsV188(settings.keyBindingsV188);
  migrated.settings.customDifficultyV188 = { ...normalizeCustomDifficultyV188(settings.customDifficultyV188) };
  migrated.player.originV188 = normalizeOriginV188(player.originV188);
  const aimAssist = settings.aimAssist;
  migrated.settings.aimAssist = ['off', 'standard', 'high'].includes(aimAssist)
    ? aimAssist
    : Number.isFinite(Number(aimAssist))
      ? Number(aimAssist) <= 0 ? 'off' : Number(aimAssist) >= 0.6 ? 'high' : 'standard'
      : base.settings.aimAssist;
  const statistics = isRecord(source.statistics) ? source.statistics : {};
  migrated.statistics = mergeNumbers(base.statistics, statistics, 0, 999999999);

  migrated.schema = SAVE_SCHEMA;
  migrated.release = RELEASE.version;
  migrated.profile = Math.max(1, Math.min(3, Math.floor(Number(profile) || 1)));
  migrated.createdAt = numberBetween(source.createdAt, base.createdAt, 0);
  migrated.hub.loaderQualificationV132 = normalizeHubLoaderQualificationV132(hub.loaderQualificationV132, getHubTrainingOperatorIdV132(migrated));
  migrated.player.wardrobeV135 = normalizePlayerWardrobeV135(source.player?.wardrobeV135);
  migrated.hub.hubTrainingV132.serial = Math.max(migrated.hub.hubTrainingV132.serial, migrated.hub.loaderQualificationV132.serial);
  // Rebuild the two journals only after the dossier and witness records are normalised.
  // The hospital recovery determines whether Szabo can testify at Gateway.
  migrated.frontsPass14 = normalizeFrontsPass14(migrated, source.frontsPass14);
  // Receipts unlock four optional exhibits at Gateway, never a past council decision.
  migrated.frontsPass15 = normalizeFrontsPass15(migrated, source.frontsPass15);
  migrated.nacreDepthsPass16 = normalizeDepthsPass16(migrated, source.nacreDepthsPass16);
  migrated.nacreWrecksPass17 = normalizeWrecksPass17(migrated, source.nacreWrecksPass17);
  migrated.nacreWatchPass18 = normalizeWatchPass18(source.nacreWatchPass18);
  migrated.nacrePoolsPass19 = normalizePoolsPass19(source.nacrePoolsPass19);
  migrated.frontsPass13 = normalizeFrontsPass13(migrated, source.frontsPass13);
  migrated.updatedAt = Date.now();
  const previousVersion = typeof source.release === 'string' ? source.release : typeof source.version === 'string' ? source.version : null;
  migrated.migratedFrom = previousVersion || `schema-${Number.isFinite(Number(source.schema)) ? source.schema : 'legacy'}`;
  return migrated;
}

// V188: localStorage (atf-language-v185) stays the source of truth for the language.
// The profile field only mirrors the player's last choice so an exported save carries it.
export function syncSaveLanguageV188(saveSystem, language) {
  const settings = saveSystem?.data?.settings;
  if (!SETTINGS_CHOICES_V188.language.includes(language) || !settings || saveSystem.recoveryNeeded || settings.language === language) return false;
  saveSystem.commit({ settings: { ...settings, language } });
  return true;
}

export class SaveSystem {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
    this.profile = 1;
    this.data = createDefaultSave(this.profile);
    this.protectedProfilesV78 = new Set();
    this.recoveryNeeded = null;
    this.selectionPersistenceV78 = null;
    this.observedRawV144 = new Map();
  }

  key(profile = this.profile) { return `${SAVE_PREFIX}${assertSaveProfileIdV78(profile)}`; }

  loadLastProfileV78() {
    let profile = 1;
    try { profile = assertSaveProfileIdV78(this.storage?.getItem(SAVE_SELECTED_PROFILE_KEY_V78)); } catch { /* An invalid marker never chooses an arbitrary slot. */ }
    return this.load(profile);
  }

  rememberProfileV78(profile) {
    try {
      if (typeof this.storage?.setItem !== 'function') throw new Error('Stockage indisponible.');
      this.storage.setItem(SAVE_SELECTED_PROFILE_KEY_V78, String(profile));
      this.selectionPersistenceV78 = { profile, persisted: true, code: null };
    } catch {
      // The slot transaction already succeeded. A marker failure must not
      // pretend that its save was rolled back or erase the previous marker.
      this.selectionPersistenceV78 = { profile, persisted: false, code: 'SAVE_SELECTION_WRITE_FAILED' };
    }
  }

  exportRawProfileV78(profile = this.recoveryNeeded?.profile ?? this.profile) {
    const target = assertSaveProfileIdV78(profile);
    let raw;
    try { raw = this.storage?.getItem(this.key(target)); } catch (cause) {
      throw new SaveProfileErrorV78('SAVE_READ_FAILED', 'Lecture du fichier original impossible.', { profile: target, cause });
    }
    if (typeof raw !== 'string') throw new SaveProfileErrorV78('SAVE_SLOT_EMPTY', 'Aucun fichier original dans cet emplacement.', { profile: target });
    return raw;
  }

  readSlotV78(profile) {
    try {
      if (typeof this.storage?.getItem !== 'function') throw new Error('Stockage indisponible.');
      const raw = this.storage.getItem(this.key(profile));
      return { ...inspectSaveSlotV78(raw), raw };
    } catch (cause) {
      throw new SaveProfileErrorV78('SAVE_READ_FAILED', 'Lecture du profil impossible. La partie active est conservée.', { profile, cause });
    }
  }

  listProfiles() {
    return SAVE_PROFILE_IDS_V78.map((profile) => {
      let slot;
      try { slot = this.readSlotV78(profile); } catch {
        return { profile, empty: false, status: 'unavailable', release: 'Stockage inaccessible — partie conservée' };
      }
      if (slot.status === 'corrupt') return { profile, empty: false, status: 'corrupt', corrupt: true, release: 'Sauvegarde illisible — non remplacée', reason: slot.reason };
      const data = slot.data;
      return data ? {
        profile,
        empty: false,
        status: 'ready',
        updatedAt: data.updatedAt,
        release: data.release,
        worldId: data.worldId,
        campaigns: data.statistics?.campaigns || 0,
        playSeconds: data.statistics?.playSeconds || 0
      } : { profile, empty: true, status: 'empty' };
    });
  }

  discoverLegacy() {
    for (const key of LEGACY_KEYS) {
      const slot = inspectSaveSlotV78(this.storage?.getItem(key));
      if (slot.status === 'ready') return { key, data: slot.data };
    }
    return null;
  }

  load(profile = 1) {
    const target = assertSaveProfileIdV78(profile);
    let slot;
    try { slot = this.readSlotV78(target); } catch (error) {
      this.protectedProfilesV78.add(target);
      this.recoveryNeeded = { profile: target, status: 'unavailable', code: error.code, reason: 'storage-read-failed' };
      throw error;
    }
    if (slot.status === 'corrupt') {
      this.protectedProfilesV78.add(target);
      this.recoveryNeeded = { profile: target, status: 'corrupt', code: 'SAVE_CORRUPT', reason: slot.reason };
      throw new SaveProfileErrorV78('SAVE_CORRUPT', 'Sauvegarde illisible. Les données originales sont conservées ; importez une sauvegarde valide ou confirmez une nouvelle partie.', { profile: target });
    }
    // A shared legacy save belongs to the primary slot; empty secondary slots
    // must not silently clone another timeline. Explicit import remains available.
    let legacy;
    try { legacy = slot.status === 'empty' && target === 1 ? this.discoverLegacy() : null; } catch (cause) {
      this.protectedProfilesV78.add(target);
      this.recoveryNeeded = { profile: target, status: 'unavailable', code: 'SAVE_READ_FAILED', reason: 'legacy-read-failed' };
      throw new SaveProfileErrorV78('SAVE_READ_FAILED', 'Lecture de la sauvegarde historique impossible. Aucune partie n’a été remplacée.', { profile: target, cause });
    }
    const candidate = migrateSave(slot.data || legacy?.data, target);
    if (legacy) candidate.migratedFromKey = legacy.key;
    this.profile = target;
    this.data = candidate;
    this.observedRawV144.set(target, slot.raw);
    this.protectedProfilesV78.delete(target);
    this.recoveryNeeded = null;
    this.rememberProfileV78(target);
    return this.data;
  }

  newGame(profile = 1) {
    const target = assertSaveProfileIdV78(profile);
    return this.writeCandidateV78(createDefaultSave(target), target, { replace: true });
  }

  newPlayerTimelineV84(identity, profile = this.profile) {
    const target = assertSaveProfileIdV78(profile);
    const checked = validatePlayerIdentityV84(identity);
    if (!checked.ok) throw new Error(Object.values(checked.errors).join(' '));
    const candidate = createDefaultSave(target);
    candidate.onboardingV84 = createPlayerOnboardingV84(checked.identity);
    candidate.openingV88 = createPlayerOpeningV88();
    candidate.openingExerciseV89 = createOpeningExerciseV89();
    candidate.portMeridienV90 = createPortMeridienV90();
    candidate.needsPlayerCreationV84 = false;
    Object.assign(candidate.player, { name: checked.identity.name, callsign: checked.identity.callsign, operatorId: checked.identity.id, classId: 'marine' });
    // Review 2026-12-05: the equipped weapon is the last of the loadout (operation brief, mission start,
    // hub sight). A new Echo-9 leaves cryosleep with the M41A it qualifies on in hand, the M4A3 as sidearm.
    candidate.player.weaponIds = [...NEW_TIMELINE_WEAPON_ORDER_V188];
    Object.assign(candidate.hub, { deck: 0, roomId: 'cryo-bay', positionX: 4560, facing: -1, visited: ['cryo-bay'] });
    candidate.scene = 'hub';
    return this.writeCandidateV78(candidate, target, { replace: true });
  }

  commit(patch = null) {
    const candidate = patch && typeof patch === 'object' ? migrateSave({ ...this.data, ...patch }, this.profile) : this.data;
    return this.writeCandidateV78(candidate, this.profile);
  }

  // Optimistic stale-session guard, not a distributed lock. localStorage has
  // no atomic compare-and-set across simultaneous processes. Compare actual
  // bytes, not clocks: equal timestamps and deleted slots must still conflict.
  checkExternalChangeV144(profile = this.profile) {
    const target = assertSaveProfileIdV78(profile);
    if (this.recoveryNeeded) return this.recoveryNeeded.status === 'conflict';
    let raw;
    try {
      if (typeof this.storage?.getItem !== 'function') throw new Error('Stockage indisponible.');
      raw = this.storage.getItem(this.key(target));
    } catch (cause) {
      throw new SaveProfileErrorV78('SAVE_READ_FAILED', 'État du profil invérifiable. Aucune sauvegarde n’a été remplacée.', { profile: target, cause });
    }
    const expected = this.observedRawV144.get(target) ?? null;
    if (raw === expected) return false;
    this.protectedProfilesV78.add(target);
    this.recoveryNeeded = { profile: target, status: 'conflict', code: 'SAVE_CONFLICT',
      reason: raw === null ? 'external-deletion' : 'external-change' };
    // Defer UI work until the current transaction has returned/thrown. No
    // payload leaves SaveSystem and consumers recheck the current recovery.
    queueMicrotask(() => {
      try {
        if (this.recoveryNeeded?.status === 'conflict' && typeof globalThis.CustomEvent === 'function')
          globalThis.dispatchEvent?.(new CustomEvent('atf:save-conflict-v144', { detail: { profile: target } }));
      } catch { /* A notification never authorizes an overwrite. */ }
    });
    return true;
  }

  writeCandidateV78(candidate, profile, { replace = false } = {}) {
    const target = assertSaveProfileIdV78(profile);
    if (!replace && this.recoveryNeeded) {
      throw new SaveProfileErrorV78('SAVE_RECOVERY_REQUIRED', 'Récupération requise : les sauvegardes automatiques sont bloquées pour préserver les données originales.', { profile: this.recoveryNeeded.profile });
    }
    if (!replace && this.protectedProfilesV78.has(target)) {
      throw new SaveProfileErrorV78('SAVE_PROTECTED', 'Profil protégé : aucune sauvegarde automatique ne peut remplacer les données illisibles.', { profile: target });
    }
    const updatedAt = Date.now();
    let serialized;
    try { serialized = JSON.stringify({ ...candidate, profile: target, updatedAt }); }
    catch (cause) { throw new SaveProfileErrorV78('SAVE_WRITE_FAILED', 'Sauvegarde non sérialisable. Le profil précédent est conservé.', { profile: target, cause }); }
    // Validate the actual bytes after migration too. A successful write must
    // never produce a payload that this same version rejects on its next load.
    const checked = inspectSaveSlotV78(serialized);
    if (checked.status !== 'ready') throw new SaveProfileErrorV78('SAVE_WRITE_INVALID',
      'Sauvegarde incompatible ou trop volumineuse. Le profil précédent est conservé ; exportez la session pour récupération.', { profile: target });
    if (!replace && this.checkExternalChangeV144(target)) throw new SaveProfileErrorV78('SAVE_CONFLICT',
      'Ce profil a changé dans une autre session. Exportez cette session ou chargez le profil actuel avant de continuer.', { profile: target });
    try {
      if (typeof this.storage?.setItem !== 'function') throw new Error('Stockage indisponible.');
      this.storage.setItem(this.key(target), serialized);
    } catch (cause) {
      throw new SaveProfileErrorV78('SAVE_WRITE_FAILED', 'Sauvegarde impossible. La partie active et le profil précédent sont conservés.', { profile: target, cause });
    }
    this.observedRawV144.set(target, serialized);
    // Publish the in-memory switch only after storage accepted the whole save.
    // Ordinary commits retain the active root object because live mission
    // systems (notably the narrative archive ledger) hold that reference.
    // Explicit profile replacement/import still receives a fresh root.
    let published = candidate;
    if (!replace && this.profile === target && isRecord(this.data) && this.data !== candidate) {
      for (const key of Object.keys(this.data)) if (!Object.hasOwn(candidate, key)) delete this.data[key];
      Object.assign(this.data, candidate);
      published = this.data;
    }
    published.profile = target;
    published.updatedAt = updatedAt;
    this.profile = target;
    this.data = published;
    this.protectedProfilesV78.delete(target);
    this.recoveryNeeded = null;
    if (this.selectionPersistenceV78?.profile !== target || !this.selectionPersistenceV78?.persisted) this.rememberProfileV78(target);
    try {
      if (typeof globalThis.CustomEvent === 'function') globalThis.dispatchEvent?.(new CustomEvent('atf:saved', { detail: { profile: target, updatedAt } }));
    } catch { /* A notification consumer cannot roll back a successful write. */ }
    return this.data;
  }

  delete(profile = this.profile) {
    const target = assertSaveProfileIdV78(profile);
    if (typeof this.storage?.removeItem !== 'function') throw new SaveProfileErrorV78('SAVE_WRITE_FAILED', 'Suppression impossible : stockage indisponible.', { profile: target });
    try { this.storage.removeItem(this.key(target)); }
    catch (cause) { throw new SaveProfileErrorV78('SAVE_WRITE_FAILED', 'Suppression impossible. Le profil précédent est conservé.', { profile: target, cause }); }
    this.observedRawV144.set(target, null);
    this.protectedProfilesV78.delete(target);
    if (this.recoveryNeeded?.profile === target) this.recoveryNeeded = null;
    if (target === this.profile) this.data = createDefaultSave(target);
  }

  export() {
    return JSON.stringify(this.data, null, 2);
  }

  import(text, profile = this.profile) {
    const target = assertSaveProfileIdV78(profile);
    const parsed = parseImportedSaveV78(text);
    return this.writeCandidateV78(migrateSave(parsed, target), target, { replace: true });
  }

  importInactiveProfileV119(text, profile, expectedRaw) {
    const target = assertSaveProfileIdV78(profile);
    if (target === this.profile) throw new Error('Utilisez le remplacement de la timeline active.');
    const parsed = parseImportedSaveV78(text);
    const candidate = migrateSave(parsed, target);
    if (this.storage.getItem(this.key(target)) !== expectedRaw) throw new Error('L’emplacement a changé pendant le transfert.');
    const serialized = JSON.stringify(candidate);
    if (inspectSaveSlotV78(serialized).status !== 'ready') throw new SaveProfileErrorV78('SAVE_WRITE_INVALID',
      'Sauvegarde migrée incompatible ou trop volumineuse. L’emplacement précédent est conservé.', { profile: target });
    this.storage.setItem(this.key(target), serialized);
    // Deliberately leaves active data, profile and last-selected marker intact.
    return candidate;
  }
}

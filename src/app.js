import { launchHorsDesOmbresV010, HORS_DES_OMBRES_EVENT_V010 } from './hors-des-ombres-launch-v010.js';
import { pressingMarkV188, applyPressingContractResultV188 } from './contract-drift-v188.js';
import { sharedGpuAtmosphereV188 } from './gpu-atmosphere-v188.js';
import { framedExpeditionEntryV188 } from './dlc-voice-v188.js';
import { colonySnapshotV188, investColonySiteV188, applyColonyOperationResultV188, COLONY_TIERS_V188, colonyRescuedV188,
  colonySupplySourcesTextV188, colonySuppliesLineV188 } from './colony-reconstruction-v188.js';
import { filterUnlockedCampaignsV188, stationLockReasonV188, stationLockTextV188, stationSnapshotV188, cassiusChoicePendingV188, chooseCassiusV188, CASSIUS_CHOICES_V188, CASSIUS_DIALOG_V188, stationReturnSceneDueV188, markStationSceneSeenV188, STATION_SCENES_V188 } from './station-asphodele-v188.js';
import { startCrewDebateV188, concludeCrewDebateV188, bioforgeCarePolicyV188, bioforgeNarrativeAccessV188, crewQuestActionsV188, acceptCrewQuestV188, crewQuestHeldV188, crewQuestWatchHoursV188, crewQuestStepV188, answerCrewQuestStepV188, turnInCrewQuestV188, applyCrewQuestOperationResultV188, crewQuestsSnapshotV188, getCrewQuestV188, davidMemoryRestoredV188, crewQuestEpilogueLineV188, crewQuestNotesV188, crewQuestDoneV188 } from './crew-quests-v188.js';
import { jumpRouteTextV188, applyJumpTravelTimeV188, jumpArrivalTextV188, infestationJumpGuidanceV188, jumpDaysBetweenV188, TRAVEL_INFESTATION_RATE_V188 } from './galaxy-travel-v188.js';
// V188 spec 015: interstellar voyage (star chart, navigation table, pod, mid-route wakes, watch report, orbit view, title backdrop).
import { createVoyageUiV188 } from './voyage-ui-v188.js';
import { voyageInTransitV188, voyagePendingV188, ageingLineV188, selectedLandingSiteV188 } from './voyage-v188.js';
import { landingSiteRuntimeV188 } from './landing-sites-v188.js';
import { resolveHeldWeaponProfileV125 } from './held-weapon-profiles-v125.js';
import { smartgunHeadSightProfileV188 } from './held-grip-styles-v188.js';
import { withHubVoyageV188 } from './hub-voyage-v188.js';
import { deliverTravelMessagesV188, travelMessagesListV188, travelArrivalNoticeV188, TRAVEL_MESSAGES_TEXT_V188, pushCampaignTravelMessageV188 } from './travel-messages-v188.js';
// V188 spec 011: « La Saison des Reines », first side campaign (call, travel, the three arcs, choices, debriefs, the seized egg's crisis).
import { filterQueensCampaignsV188, queensLockReasonV188, queensLockTextV188, applyQueensOperationResultV188, queensCallDueV188, receiveQueensCallV188,
  queensCallPendingV188, acceptQueensCallV188, queensCallTextV188, QUEENS_CALL_DIALOG_V188, QUEENS_CALL_CINEMATIC_V188, recordQueensArrivalV188,
  queensReturnSceneDueV188, markQueensSceneSeenV188, queensSceneV188, QUEENS_SCENE_CINEMATICS_V188, queensPendingChoiceV188, chooseQueensV188,
  queensDebriefDueV188, queensDebriefV188, queensSnapshotV188, queensEncounterCatalogV188, queensCampaignNameV188, QUEENS_NACRE_WORLD_ID_V188,
  QUEENS_ARCS_V188, syncQueensRoutesV188, queensWorldHiddenV188, queensEggCrisisDueV188, startQueensEggCrisisV188, resolveQueensEggCrisisV188,
  reconcileQueensEggCrisisV188, queensCampaignUpkeepDueV188, QUEENS_EGG_CRISIS_NOTICE_V188 } from './side-campaign-queens-v188.js';
import { QueensSceneLoaderV188 } from './queens-scene-plates-v188.js';
// V188 spec 016: the four other side campaigns (synthetics, Builders, Black Fever, test bench) share one state engine and one UI.
import { filterAnnexCampaignsV188, annexLockV188, applyAnnexOperationResultV188, annexStartOptionsV188, recordAnnexArrivalsV188, syncAnnexCrisesV188, resolveAnnexCrisisV188 } from './annex-campaigns-v188.js';
// V188 spec 017: the missions outside the campaigns (after a campaign, franchise worlds, sites) use the same layer.
import { mireProtocolV188 } from './mire-protocols-v188.js';
import { campaignRewardsV188, campaignRewardsSnapshotV188, wearHadalSuitV188, applyShipLifeResultV188, collapsedWorldV188, crewTimeLineV188, crewTimeRecordV188 } from './ship-life-v188.js';
import { advanceColonyLifeV188, colonyCallLineV188, answerColonyEventV188, colonyLifeSnapshotV188, COLONY_CONVOY_TEXT_V188, welcomeColonyConvoyV188, originFileSnapshotV188, chooseOriginFileV188 } from './colony-life-v188.js';
import { newGamePlusCarryV188, applyNewGamePlusV188 } from './new-game-plus-v188.js';
import { worldMissionPairsV188 } from './world-missions-v188.js';
import { filterWorldMissionsV188, mireArchivesOpenV188, worldMissionLockV188, worldMissionStartOptionsV188, applyWorldMissionResultV188 } from './world-missions-state-v188.js';
import { createAnnexCampaignsUiV188 } from './annex-campaigns-ui-v188.js';
import { annexMissionPairsV188 } from './annex-missions-v188.js';
import { ANNEX_WORLD_PAIRS_V188 } from './annex-worlds-v188.js';
import { filterColonyCampaignsV188, colonyLockReasonV188, colonyLockTextV188, applyColonyMissionResultV188, applyColonyC5LaunchV188, colonyMissionsSnapshotV188,
  colonyReturnSceneDueV188, markColonySceneSeenV188, COLONY_SCENES_V188, colonyC4DecisionPendingV188, colonyGrueDecisionPendingV188, colonyC4OptionsV188,
  chooseColonyC4V188, chooseColonyGrueV188, COLONY_DECISION_TEXT_V188, COLONY_GRUE_CHOICES_V188, colonyCampaignNameV188 } from './colony-missions-v188.js';
import { applyColonyLevelResultV188, COLONY_STREET_NO_APC_IDS_V188, colonyPreparationCrewV188 } from './colony-mission-levels-v188.js';
import { colonySiegeSetupV188 } from './colony-siege-v188.js';
import { filterStoryQuaiNordCampaignsV188, storyQuaiNordLockReasonV188, storyQuaiNordLockTextV188, applyStoryQuaiNordResultV188 } from './story-quai-nord-v188.js';
// V188 campaign combat lot C: welding, power routing, cameras and acid in the Interlude hunt (deck 2).
import { withHubInterludeHuntV188 } from './hub-interlude-hunt-v188.js';
import { openContentSceneDialogV188 } from './content-gap-ui-v188.js';
import { HUB_CRISIS_CLEARED_TOAST_V188, velezM41aReminderDueV188, markVelezM41aReminderV188, velezM41aReminderTextV188, destroyedSiteV188 } from './story-coherence-decisions-v188.js';
import { openCassiusTerminalV188 } from './cassius-terminal-v188.js';
import { playerCatalogPairsV188 } from './player-catalog-text-v188.js';
import { PLAYER_BRIEF_PAIRS_V188, playerBriefV188 } from './player-briefs-v188.js';
import { withHubAmbienceV188 } from './ambience-loops-v188.js';
import { withHubAsphodeleV188 } from './hub-asphodele-v188.js';
import { asphodeleSaveViewV188, asphodeleShuttleStatusV188, boardAsphodeleV188, returnToTantalusV188, leaveAsphodeleForOperationV188, normalizeAsphodeleHubV188,
  asphodeleLockTextV188, asphodeleTextV188, bringRelayOnlineV188, relayRoomOpenV188, asphodeleRelayReadyV188, gruePactPendingV188, chooseGruePactV188, kesslerTagPendingV188,
  kesslerTagInLockerV188, depositKesslerTagV188, memorialTextV188, asphodeleHubSummaryV188, stationCinematicDueV188, doorLockV188 } from './asphodele-hub-v188.js';
import { ASPHODELE_SIDE_MISSIONS_V188, ASPHODELE_CONTRACTS_V188, ASPHODELE_SIDE_NAMES_EN_V188, ASPHODELE_CONTRACT_NAMES_EN_V188, asphodeleMissionLockReasonV188,
  asphodeleMissionLockTextV188, applyAsphodeleOperationResultV188, contractCountV188, RELAY_DRIFT_KEY_V188, ASPHODELE_NIGHT_MISSIONS_V188, ASPHODELE_NIGHT_NAMES_EN_V188,
  asphodeleStationIndicesV188, asphodeleContractEffectTextV188 } from './asphodele-missions-v188.js';
import { asphodeleMarketViewV188, tradeAsphodeleMarketV188, upgradeCheyenneV188, nextCheyenneUpgradeV188, cheyenneFuelSavingV188, settleQuartersV188, medbayPatientV188,
  asphodeleServiceTextV188, asphodeleRefusalTextV188 } from './asphodele-economy-v188.js';
import { autoTranslateV185 } from './i18n-auto-v185.js';
import { filterAct5CampaignsV188, act5LockReasonV188, act5LockTextV188, applyAct5LaunchAdvantagesV188, applyAct5OperationResultV188, applyAct5SiegeResultV188, act5TableActionV188,
  startAct5CouncilV188, act5CouncilV188, decideAct5V188, advanceAct5ToEndingV188, act5EndingSummaryV188, finishAct5EndingV188, finishAct5EpilogueV188,
  finishAct5CreditsV188, act5StateV188, act5BridgeDueV188, act5BridgeSecondsV188, chooseAct5BridgeV188, ACT5_BRIDGE_TEXT_V188, ACT5_STANDOFF_TEXT_V188,
  act5CrewEpilogueLineV188, act5CrewStatusV188, markAct5EpilogueTalkV188, act5LockerLabelV188, act5CinematicContextV188, deriveStoryWithAct5V188, act5SnapshotV188,
  act5LateColonistsSavedV188, act5ConvoySetupV188, recordAct5TrailerDropV188, markAct5BridgeCrossedV188, recordAct5QueenKilledV188,
  ACT5_AUDIENCE_ID_V188, startAct5AudienceV188, act5AudienceDueV188 } from './story-act5-v188.js';
import { confrontationViewV188, playConfrontationMoveV188 } from './confrontation-v188.js';
// Spec 009 × spec 010: the CASSIUS hearing of S2.
import { confrontationStateV188, confrontationOutcomeV188, startConfrontationV188, CASSIUS_INTERROGATION_V188 } from './confrontation-v188.js';
import { STATION_CASSIUS_HEARING_ID_V188, applyStationLevelResultV188 } from './station-mission-levels-v188.js';
import { openConfrontationDialogV188 } from './confrontation-ui-v188.js';
import { isAct5RaceCampaignV188, act5RaceCueV188 } from './act5-convoy-race-v188.js';
import { Act5AssetLoaderV188, watchAct5PictureV188 } from './act5-slots-v188.js';
import { storyDossierV188 } from './story-dossier-v188.js';
import { appendStoryDossierIllustrationV188 } from './story-dossier-illustrations-v188.js';
import { withHubGuestsV188, hubGuestsAboardV188, hubGuestLineV188 } from './hub-guests-v188.js';
import { withHubEcho8LockerV188, echo8LockerNotesV188 } from './hub-echo8-locker-v188.js';
import { withHubPrologueRoomsV188 } from './hub-prologue-rooms-v188.js';
import { detectReactiveTriggersV188, selectReactiveLinesV188 } from './reactive-lines-v188.js';
import { applyAccessibilityV188, installKeyRemapV188, mountKeyBindingsUiV188, normalizeKeyBindingsV188, soundCaptionV188 } from './accessibility-v188.js';
import { mortalCrewIdsV188, spareCrewMemberV188, squadAvailabilityV188, squadUnavailableMessageV188, storyCrewRestoredNoticeV188, acknowledgeStoryCrewRestoredV188, normalizeStoryCrewRestoredV188, normalizeCrewPermadeathV188, normalizeCustomDifficultyV188, normalizeOriginV188, CUSTOM_DIFFICULTY_BOUNDS_V188 } from './run-options-v188.js';
import { missionLoadoutVerdictV188 } from './mission-register-v188.js';
import { cueForGameEventV188, casteCueV188 } from './audio-cues-v188.js';
import { deriveStoryCampaignV188, storyChapterDoneV188, markStoryDebriefSeenV188, markStoryCinematicSeenV188, STORY_RELAY_CAMPAIGN_ID_V188, storyEndingReachedV188, resolveM577ManifestV188, normalizeStoryCampaignV188, startInterludeV188, interludeCrisisDeckBoundV188, interludeCrisisClearedV188, resolveInterludeV188, rescueJunParkV188, interludeChoicePendingV188, interludeDueV188, markStoryBeatSeenV188, reconcileInterludeCrisisV188 } from './story-campaign-v188.js';
import { InGameStagingV188, STAGED_BEATS_V188 } from './ingame-staging-v188.js';
import { openStoryChoiceDialogV188 } from './story-choice-ui-v188.js';
import { CinematicPlayerV188, CINEMATICS_V188 } from './story-cinematics-v188.js';
import { addedMissionStartCinematicV188, addedEventCinematicV188, addedQz17ApproachCinematicV188, act4Cin50PlanV188 } from './added-cinematics-v188.js';
import { openDepotRevealV188, markDepotExhibitExaminedV188 } from './act4-depot-exhibits-v188.js';
import { InsertionCinematicPlayerV188, buildInsertionHandoverV188, buildInsertionSequenceV188, insertionWorldProfileV188, insertionSeenWorldIdsV188,
  selectInsertionLengthV188, markInsertionWorldSeenV188, createExtractionFlowV188, extractionFlowOnEventV188 } from './insertion-cinematic-v188.js';
import { colorblindPaletteActiveV188 } from './colorblind-palette-v188.js';
import { openM577ManifestDialogV188 } from './m577-manifest-ui-v188.js';
import {
  RELEASE, CONTENT_COUNTS, WORLDS, CAMPAIGNS, WEAPONS, EQUIPMENT, ENEMIES, VEHICLES,
  CREW, COSTUMES, LEVEL_SEEDS, SHIP_MODULES, APEX_DOSSIERS, NEURO_XENO_PROFILES,
  validateContent
} from './content.js';
import {
  SaveSystem, COMMAND_ACTIONS, RESEARCH_PROJECTS, MAX_SQUAD_SIZE, canAfford,
  executeStrategicAction, completeResearchProject, getProcurementQuote, procureCatalogItem, strategicCostRefusalV188, missingStrategicCosts,
  equipCatalogItem, selectStrategicVehicle, assignCrewMember, treatCrewMember, applyCostume,
  getOperationBrief, beginOperation, resolveOperationDeployment, recordOperationFlag, recordOperationResumeState, resolveOperation,
  getAlphaBravoStrategicRecoveryV69, abandonBlockedAlphaBravoOperationV69,
  RECRUITMENT_RULES_V85, recruitCandidateV85, refreshRecruitmentV85, trainCrewAptitudeV85, transferCrewGearV85, advanceStrategicClock
} from './save.js';
import { Echo9UiV110 } from './echo9-ui-v110.js';
import { setDialogueSpeakerPortraitV168 } from './npc-dialogue-portraits-v168.js';
import { selectPremiumDossierV119 } from './premium-personnel-v119.js';
import { getAllCostumesV119, getCostumeV119 } from './franchise-costumes-v119.js';
import { CostumeArchivesUiV119 } from './costume-ui-v119.js';
import { getJumpReadinessV115, confirmJumpV115, cancelJumpV116, getJumpProgressV116, isJumpChargingV116, getShipWorldIdV116, rebaseJumpClockV188 } from './galaxy-jump-v115.js';
import { setEcho9MarkingV110 } from './echo9-personnel-v110.js';
import { isLocalDeveloperEnvironmentV119, isDeveloperShortcutV110, resolvePlayerViewV110, getCommandMissionsV110, commandMetricsV110, playerEquipmentNameV188 } from './player-surfaces-v110.js';
import { getShipAnimalHabitatsV87, getShipAnimalRoomInteractionV87, installShipAnimalHabitatV87 } from './ship-animal-habitat-v87.js';
import { isShipAnimalEnclosureAtlasReadyV87 } from './ship-animal-enclosure-art-v87.js';
import { isShipAnimalTerrariumAtlasReadyV87 } from './ship-animal-terrarium-art-v87.js';
import { ShipCompanionControllerV87 } from './ship-companion-controller-v87.js';
import { RefugeControllerV87 } from './refuge-controller-v87.js';
import { projectRefugeHubSaveV87 } from './refuge-save-v87.js';
import { validateShipPortDepartureV87 } from './ship-port-state-v87.js';
import { PlaceablesDockV86 } from './placeables-ui-v86.js';
import { resolveCrewDefinitionV85 } from './crew-recruitment-v85.js';
import { squadActionLabelV188, biomeLabelV188, missionFailureLabelV188, checkpointLabelV188, missionLevelLogLineV188, alienSurvivalLogLineV188,
  objectiveActionLabelV188, insertionPhaseLabelV188 } from './mission-log-labels-v188.js';
import { paidRewardsV188, paidRewardsLineV188, strategyLogTitleV188, rebindDeploymentOperationV188,
  applyMissionFuelReturnV188, missionFuelLineV188, missionFuelSourcesTextV188 } from './mission-debrief-v188.js';
import { commitCrewTransactionV85 } from './crew-transactions-v85.js';
import { rememberCrewConversationTopicV135 } from './crew-conversation-memory-v135.js';
import { createFieldMediaRepositoryV135 } from './field-media-v135.js';
import { mountFieldMediaUiV135 } from './field-media-ui-v135.js';
import { savePlayerWardrobeOutfitV135, equipPlayerWardrobeOutfitV135, deletePlayerWardrobeOutfitV135,
  copyPlayerAppearanceV135, equipPlayerWardrobePartsV140 } from './player-wardrobe-v135.js';
import {
  ensureAdvancedState, getShipModuleEffects, getModuleQuote, installShipModule, repairShipModule,
  selectNeuroProfile, clearNeuroProfile, selectApexDossier, getSelectedAdvancedLoadout,
  performDiplomacy
} from './advanced-systems.js';
import {
  HUB_ANNEX_SYSTEM_EFFECTS_V71,
  applyHubAnnexBusinessV71,
  applyProvingGroundQualificationV81
} from './hub-annex-services-v71.js';
import { advanceGalaxy, resolveHubCrisisEvent } from './world-crisis.js';
import { withHubDepthRoomsV188 } from './hub-depth-runtime-v188.js';
import { portPlanViewV188, portBuildingCardV188 } from './port-plan-v188.js';
import { portPortraitLoaderV188 } from './port-portraits-v188.js';
import { portInteriorLookCardV188 } from './port-interiors-v188.js';
import { withPortVisitV188 } from './hub-port-visit-v188.js';
import { portVisitStatusV188, portVisitTextV188, portResidentCardV188, portBoardV188 } from './port-life-v188.js';
import { TitleVfxV188 } from './title-vfx-v188.js';
import { playIntroV188 } from './intro-sequence-v188.js';
import { createHubCrisis as createForcedHubCrisisV188 } from './world-crisis-core.js';
import { applyCampaignConsequence, campaignResearchBonusV188 } from './campaign-consequences.js';
import { hasCampaignStoryV160, preserveCampaignStoryReturnV160, recordCampaignStoryReviewV160 } from './campaign-story-v160.js';
import { mountCampaignDebriefV160 } from './campaign-story-ui-v160.js';
import { hasCampaignStoryV161, recordCampaignStoryReviewV161 } from './campaign-convoy-story-v161.js';
import { mountCampaignDebriefV161 } from './campaign-convoy-story-ui-v161.js';
import { preserveConvoyReturnHistoryV162 } from './campaign-convoy-history-v162.js';
import { mountConvoyReturnHistoryV162 } from './campaign-convoy-history-ui-v162.js';
import { hasCampaignStoryV163 } from './campaign-lethe-story-v163.js';
import { getArbiterMissionV190, arbiterCampaignAccessV190 } from './xeno-arbiter-campaign-v190.js';
import { buildArbiterMissionV190 } from './xeno-arbiter-runtime-v190.js';
import { mountArbiterDossierV190 } from './xeno-arbiter-ui-v190.js';
import { resolveCampaignArtV190 } from './campaign-art-v190.js';
import { preserveLetheContinuityV163, recordLetheContinuityReviewV163 } from './campaign-lethe-continuity-v163.js';
import { mountLetheContinuityV163 } from './campaign-lethe-continuity-ui-v163.js';
import { withHubMotionTrackerV160 } from './motion-tracker-v160.js';
import { GameEngine } from './game-production-runtime.js';
import { bindTacticalReloadButtonV77 } from './mission-input-v77.js';
import { resolveViewAudioSceneV77 } from './audio-assets-v77.js';
import { buildMissionLevelV52 } from './mission-levels-v52.js';
import { missionDeploymentLogV188, JERI_SOLO_BRIEFING_V188 } from './mission-deployment-log-v188.js';
import { BLACK_COCOON_CAMPAIGN_V121, buildBlackCocoonLevelV121 } from './black-cocoon-runtime-v121.js';
import { APC_CONVOY_CAMPAIGN_V121, buildApcConvoyLevelV121 } from './apc-convoy-runtime-v121.js';
import { C12_HORDE_CAMPAIGN_V121, buildC12HordeLevelV121 } from './c12-horde-runtime-v121.js';
import { ARCHIVE_RELAY_CAMPAIGN_V122, buildArchiveRelayLevelV122 } from './archive-relay-runtime-v122.js';
import { ArchiveRelayReaderV122, renderArchiveRelayArchiveV122 } from './archive-relay-ui-v122.js';
import { withCrewSheetHolesV188 } from './crew-sheet-holes-v188.js';
import { HubGame as HubGameV88, HUB_DECKS, HUB_NPC_ROSTER } from './hub-opening-v88.js';
import { withHubTrainingV132, validateHubLoaderReceiptV132 } from './hub-training-v132.js';
import { bindHubControlV133 } from './hub-control-bindings-v133.js';
import { withHubAuthoredCompositionV133 } from './hub-authored-composition-v133.js';
import { withHubRoomParallaxV134 } from './hub-room-parallax-v134.js';
import { withHubRoomDressingV134 } from './hub-room-dressing-v134.js';
import { withHubArmoryStorefrontV169 } from './hub-armory-scene-v169.js';
import { withHubNpcLifeV136 } from './npc-life-v136.js';
import { withHubSeatedCrewV188 } from './hub-seated-crew-v188.js';
import { withHubNpcCirculationV158 } from './npc-circulation-v158.js';
import { withHubNpcAnnexCirculationV159 } from './npc-annex-circulation-v159.js';
import { withHubNpcServiceRoutesV161 } from './npc-service-routes-v161.js';
import { withHubNpcMedicalRouteV162 } from './npc-medical-route-v162.js';
import { withHubNpcAnnexServiceRoutesV163 } from './npc-annex-service-routes-v163.js';
import { withHubNpcAnnexLeasesV163 } from './npc-annex-leases-v163.js';
import { withHubNpcAnnexWorkpostRoutesV165 } from './npc-annex-workpost-routes-v165.js';
import { withHubNpcCalLogisticsRouteV165 } from './npc-cal-logistics-route-v165.js';
import { withHubNpcInterdeckRoutesV165 } from './npc-interdeck-routes-v165.js';
import { withHubNpcInterdeckPassageV165 } from './npc-interdeck-passage-v165.js';
import { withHubNpcStationRelaysV166 } from './npc-station-relays-v166.js';
import { withHubLiftTransitV163 } from './hub-lift-transit-v163.js';
import { withHubSpatialDesignV136 } from './hub-spatial-design-v136.js';
import { withHubRoomLifeV136 } from './hub-room-life-v136.js';
import { getHubShipStationReadoutV137 } from './hub-ship-layout-v137.js';
import { withHubCirculationV137 } from './hub-circulation-v137.js';
import { withHubRoomIdentityV137 } from './hub-room-identity-v137.js';
import { withHubDestinationSignsV138 } from './hub-destination-signage-runtime-v138.js';
import { getHubTrainingOperatorIdV132, recordHubLoaderQualificationV132, syncSaveLanguageV188 } from './save.js';
import { PlayerCreatorUiV84 } from './player-creator-ui-v84.js';
import { captionReadingMillisecondsV84 } from './combat-captions-v84.js';
import { advancePlayerOnboardingV84, ONBOARDING_DIALOGUES_V84, getPlayerOnboardingObjectiveV84 } from './player-onboarding-v84.js';
import { advancePlayerOpeningV88, getPlayerOpeningObjectiveV88, OPENING_SIGNAL_V88, applyOpeningMissionSuppliesV88 } from './player-opening-v88.js';
import { advanceOpeningExerciseV89, getOpeningExerciseObjectiveV89 } from './opening-exercise-v89.js';
import { advancePortMeridienV90, normalizePortMeridienV90, getPortMeridienObjectiveV90 } from './port-meridien-v90.js';
import { LevelEditor, TILE_TYPES } from './editor.js';
import { admittedForgeJourneyV141 } from './forge-journey-admission-v141.js';
import { withForgeShipRuntimeV141 } from './forge-ship-runtime-v141.js';
import { withForgeDecorationV141 } from './forge-decoration-v141.js';
import { buildForgeMissionSandboxV140 } from './forge-sandbox-v140.js';
import { ForgePlaytestCheckpointStoreV157, prepareForgePlaytestCheckpointV157,
  applyForgePlaytestCheckpointV157 } from './forge-playtest-checkpoint-v157.js';
import { mountForgePlaytestCheckpointUIV157 } from './forge-playtest-checkpoint-ui-v157.js';
import { mountForgeCampaignUIV161 } from './forge-campaign-ui-v161.js';
import { AudioDirector, cinematicReturnSceneV188 } from './audio.js';
import { resolveWeaponVisualProfileV63 } from './weapon-visual-runtime-v63.js';
import { hasProvisionalPlaqueV188 } from './weapon-provisional-plaque-v188.js';
import { getVehicleDeploymentGateV60, VEHICLE_DEPLOYMENT_ATLAS_REQUIRED_V122 } from './vehicle-deployment-gates-v60.js';
import { TitleScreenController } from './title-screen-v61.js';
import { expeditionById } from './dlc-menu.js';
import { TitleSceneControllerV79 } from './title-scene-v79.js';
import { getTitleSceneShipOptionsV87, sanitizeTitleScenePresentationV79 } from './title-scene-catalog-v79.js';
import { getExcelWeaponBridgeV63 } from './excel-content-bridge-v63.js';
import { renderWeaponFidelityDossiersV170 } from './weapon-fidelity-ledger-v170.js';
import { armoryListsWeaponV188, armorySellsWeaponV188, YAUTJA_ARMORY_LOCK_V188 } from './armory-yautja-gate-v188.js';
import { renderArmoryResupplyV174, purchaseArmoryResupplyV174 } from './armory-resupply-v174.js';
import { ForgeSaveSystemV62 } from './forge-save-v62.js';
import { CatalogWorkbenchV62 } from './catalog-ui-v62.js';
import { CATALOG_COUNTS_V62, CATALOG_RECORDS_V62 } from './catalog-runtime-v62.js';
import { resolveWeaponReferenceCoverageV122 as resolveWeaponReferenceCoverageV121, weaponCoverageReportV122 as weaponCoverageReportV121 } from './weapon-reference-coverage-v122.js';
import { getEnemyDiscoveryV88, recordEnemyDiscoveryV88 } from './enemy-discovery-v88.js';
import { beginNpcConversationV62, applyNpcDialogueChoiceV62 } from './npc-dialogue-v62.js';
import { HubDialogueUiV76 } from './hub-dialogue-ui-v76.js';
import { createMissionInsertionV62, restoreMissionInsertionV62 } from './mission-insertion-v62.js';
import { MissionInsertionUiV62, MISSION_INSERTION_PHASE_LABELS_V62, resolveMissionInsertionMediaV62 } from './mission-insertion-ui-v62.js';
import { campaignObjectiveLabelV188 } from './mission-objective-panel-v188.js';
import { resolveCampaignArtV179 } from './campaign-art-v179.js';
import {
  SPECIAL_OPERATIONS_V131 as SPECIAL_OPERATIONS_V67, SPECIAL_OPERATION_COUNTS_V131 as SPECIAL_OPERATION_COUNTS_V67,
  getSpecialOperationByCampaignIdV131 as getSpecialOperationByCampaignIdV67, NEW_SPECIAL_CAMPAIGNS_V131, isSoloSpecialOperationV131
} from './special-operations-v131.js';
import { HIVE_CAMPAIGNS_V131, buildHiveMissionV131 } from './hive-missions-v131.js';
import { MECHA_CAMPAIGNS_V131, buildMechaMissionV131 } from './mecha-missions-v131.js';
import { ECOSYSTEM_CAMPAIGNS_V131, buildEcosystemMissionV131 } from './ecosystem-missions-v131.js';
import { LEGACY_CAMPAIGNS_V131, buildLegacyMissionV131 } from './legacy-operations-v131.js';
import { FIORINA_CUTS_V114, isFiorinaCampaignV114, buildFiorinaMissionV114,
  fiorinaArchiveWorldV114, fiorinaCutForOperationV114, fiorinaPersistenceDueV114 } from './fiorina-campaign-v114.js';
import { HiveCommandDockV131 } from './hive-command-ui-v131.js';
import { SquadCommandDockV132 } from './squad-command-ui-v132.js';
import { getNarrativeEvidenceModelV132, markNarrativeEvidenceReadV132,
  recordNarrativeEvidenceDecisionV132, markNarrativeMediaPlayedV132 } from './narrative-evidence-v132.js';
import { getNarrativeInvestigationV68, NARRATIVE_COLLECTABLES_V68 } from './narrative-collectables-v68.js';
import { QZ17_ROUTE_CONSEQUENCES_V68 } from './narrative-collectables-runtime-v68.js';
import { MissionArchiveOverlayV68, NarrativeArchivesUiV68, createOpenArchivesEventV68 } from './narrative-archives-ui-v68.js';
import { AlphaBravoCommandDockV69 } from './alpha-bravo-ui-v69.js';
import { AlienSurvivalDockV70 } from './alien-survival-ui-v70.js';
import { BioforgeRuntimeV80 } from './bioforge-runtime-v80.js';
import { BioforgeUiV80, buildBioforgeUiModelV80 } from './bioforge-ui-v80.js';
import { XenoTrialsUiV96 } from './xeno-trials-ui-v96.js';
import { CloudUiV119 } from './cloud-ui-v119.js';
import { validateCloudPayloadV119 } from './cloud-save-v119.js';
import { equipUserEquipmentV95, unequipUserEquipmentV95, userEquipmentPanelHtmlV95 } from './user-equipment-v95.js';
import {
  equipPlayerAppearanceV126, equipPlayerAppearancePresetV129,
  resetPlayerAppearanceV126, normalizePlayerAppearanceV126
} from './player-appearance-v126.js';
import { playerAppearancePanelHtmlV126 } from './player-appearance-ui-v126.js';
import { createPlayerAppearancePreviewV126, normalizePlayerAppearancePreviewAnimationV128 } from './player-appearance-preview-v126.js';
import { resolvePlayerAppearancePreviewWeaponV127 } from './player-appearance-loadout-v127.js';
import { createUserReferenceEffectsGalleryV95 } from './user-reference-effects-v95.js';
import { createUserReferenceLibraryV100 } from './user-reference-library-v100.js';
import { createUserSpecimenBenchV106 } from './user-specimen-bench-v106.js';
import { COSTUME_LOCKER_PAIRS_V188, COSTUME_LOCKER_TEXT_V188, costumeCombinationNameV188, costumeTermV188, costumeTermsHtmlV188 } from './costume-locker-v188.js';
import { SECONDARY_FIRE_PAIRS_V188 } from './weapon-secondary-fire-v188.js';
import { PLACED_MINE_PAIRS_V188 } from './placed-mines-v188.js';
import { FLARE_PAIRS_V188 } from './flares-v188.js';
import { HIVE_CHAPTER_PAIRS_V188 } from './hive-people-v188.js';
import { installAutoTranslationV185, registerCatalogPairsV188 } from './i18n-auto-v185.js';
import { WORK_OUTFIT_PAIRS_V188 } from './player-work-outfits-v188.js';
import { WEAPON_LOT_D_PAIRS_V188 } from './weapon-catalog-lot-d-v188.js';
import { filterAddedMissionsV188, addedMissionLockReasonV188, addedMissionLockTextV188, applyAddedMissionResultV188, ADDED_MISSION_IDS_V188 } from './added-missions-v188.js';
import { bindAnnexMissionNamesV188, annexMissionNameV188, annexSettingNoteV188, ANNEX_NOSTROMO_SISTER_SHIP_V188 } from './annex-mission-names-v188.js';
import { addedKesslerBelongingsV188, addedGrueStockBonusV188, addedMarketLeadV188, addedOutcomeLinesV188, addedOutcomePlanNoticeV188, addedWrenDetailV188, addedIvarssonFrontV188 } from './added-mission-outcomes-v188.js';
import { classifyMissionV188, missionClassLabelV188, campaignMatchesFilterV188, MISSION_CLASS_FILTERS_V188, mireArchiveIsolatedV188, applyMireArchiveRewardV188, mireArchiveRewardTextV188, mireArchivePlanNoticeV188 } from './mission-classes-v188.js';
import { GALAXY_PHONE_QUERY_V188, snapWorldsToPhoneGridV188, worldShortCodeV188 } from './galaxy-map-mobile-v188.js';
import { tV185, tFromFrenchV185, tKeepFrenchV185, translateHubPromptV185, initLanguageV185, setLanguageV185, currentLanguageV185, STRINGS_V185, LANGUAGE_EVENT_V185 } from './i18n-v185.js';

const byId = (id) => document.getElementById(id);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const clone = (value) => structuredClone(value);
const clamp = (value, minimum = 0, maximum = 100) => Math.max(minimum, Math.min(maximum, Number(value) || 0));
const number = (value) => new Intl.NumberFormat(currentLanguageV185() === 'en' ? 'en-GB' : 'fr-FR').format(Math.round(Number(value) || 0));
const absoluteHours = (clock) => (Math.max(1, Number(clock?.day) || 1) - 1) * 24 + (Number(clock?.hour) || 0);
const title = (value = '') => String(value).replace(/(^|[- ])\w/g, (letter) => letter.toUpperCase());
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const ALPHA_BRAVO_PERSISTENT_EVENTS_V69 = new Set([
  'fireteam-selected', 'fireteam-task-reserved', 'fireteam-order', 'fireteam-ping',
  'fireteam-injury', 'fireteam-cohesion', 'fireteam-task-progress', 'fireteam-task-complete',
  'fireteam-joint-hold', 'fireteam-certified'
]);
const isAlphaBravoRuntimeEventV69 = (event) => typeof event?.type === 'string'
  && (event.type.startsWith('fireteam-') || (event.type === 'special-operation-started'
    && event.operationId === 'alpha-bravo-coop'));
const alphaBravoEventLabelV69 = (event) => {
  const detail = event.message || event.action || event.order || event.taskId || event.teamId || event.type;
  return `DOCTRINE A/B · ${String(detail || 'MISE À JOUR TACTIQUE').toUpperCase()}`;
};
const ALIEN_SURVIVAL_PERSISTENT_EVENTS_V70 = new Set([
  'alien-survival-started', 'alien-survival-welding-kit', 'alien-survival-power-routed',
  'alien-survival-cctv-opened', 'alien-survival-cctv-feed-visited', 'alien-survival-cctv-closed',
  'alien-survival-weld-started', 'alien-survival-weld-cancelled', 'alien-survival-door-welded',
  'alien-survival-pressure-equalized', 'alien-survival-airlock-cycled',
  'alien-survival-acid-created', 'alien-survival-acid-persisted', 'alien-survival-weld-corroded',
  'alien-survival-self-destruct-authorized', 'alien-survival-self-destruct-armed',
  'alien-survival-self-destruct-tick', 'alien-survival-self-destruct-expired'
]);
const isAlienSurvivalRuntimeEventV70 = (event) => typeof event?.type === 'string'
  && event.type.startsWith('alien-survival-');
// V188: player words only (mission-log-labels-v188.js); ids stay in the flags.
const alienSurvivalEventLabelV70 = (event) => alienSurvivalLogLineV188(event);
const persistentStorageV78 = (() => {
  try { if (globalThis.localStorage) return globalThis.localStorage; } catch { /* Present a recovery screen, never claim volatile memory is a saved profile. */ }
  const unavailable = () => { throw new Error('Stockage local inaccessible.'); };
  return { getItem: unavailable, setItem: unavailable, removeItem: unavailable };
})();

let sessionRecoveryExportV144 = null;
const saveSystem = new SaveSystem(persistentStorageV78);
try { saveSystem.loadLastProfileV78(); } catch { /* SaveSystem protects the original bytes; the title exposes recovery. */ }
ensureAdvancedState(saveSystem.data);
const forgeSaveSystem = new ForgeSaveSystemV62(persistentStorageV78);
forgeSaveSystem.load();
const forgeCheckpointStoreV157 = new ForgePlaytestCheckpointStoreV157(persistentStorageV78);
const audio = new AudioDirector();
let editor = null;
let activeView = 'command';
let worldSheetOpenV188 = false; // V188 phone bottom sheet of the galaxy map
const hubControlBindingsV133 = [];
let standaloneContext = null;
let leavingForEarthV12 = false;
let audioSceneBeforeEarthV12 = null;
// A rejected terminal balance never becomes a false victory or a paid retreat.
let pendingResolutionV121 = null;
let forgePlaytest = null;
let forgeCampaignUIV161 = null;
let activeWorld = WORLDS.find((world) => world.id === saveSystem.data.worldId) || WORLDS[0];
let deferredInstall = null;
let sessionStart = Date.now();
let lastHubStatus = null;
let activeHubStation = null;
let pendingHubInteraction = null;
let pendingNpcConversationV62 = null;
let armoryCatalogV62 = null;
let appearanceOwnerV126 = 'player';
let appearancePreviewV126 = null;
let appearancePreviewEpochV126 = 0;
let appearancePreviewFacingV126 = 1;
let appearancePreviewAnimationV127 = 'idle';
let enemyCatalogV62 = null;
let vehicleCatalogV62 = null;
let missionInsertionUiV62 = null;
let pendingMissionLaunchV62 = null;
// V188 insertion / extraction cinematics (specs/003): the context of the running
// campaign mission and the extraction hand-back state for the engine's boarding event.
let insertionMissionV188 = null;
let extractionFlowV188 = createExtractionFlowV188();
let pendingFiorinaCutV114 = 'theatrical';
let profileEpochV78 = 0;
let profileImportRequestV78 = 0;
let missionOwnerV78 = null;
let narrativeArchivesUiV68 = null;
let missionNarrativeArchivesUiV68 = null;
let missionArchiveOverlayV68 = null;
let archiveRelayReaderV122 = null;
let alphaBravoCommandDockV69 = null;
let alienSurvivalDockV70 = null;
let hiveCommandDockV131 = null;
let squadCommandDockV132 = null;
let bioforgeUiV80 = null;
let xenoTrialsUiV96 = null;
let xenoTrialsOwnerV96 = null;
let creatorOwnerV84 = null;
let hubOwnerV84 = null;
let bioforgeOwnerV84 = null;
let pendingOnboardingDialogV84 = null;
let pendingOpeningDialogV88 = null;
let crewUiV85 = null;
let placeablesDockV86 = null;
let lastMissionSaveFailureToastV86 = -Infinity;
let developerModeV110 = false;
let cloudUiV119 = null;

function applyCloudProfileV119(slot, payload, { owner, expectedRaw }) {
  const checked = validateCloudPayloadV119(payload);
  if (!ownsTimelineV84(owner) || saveSystem.storage.getItem(saveSystem.key(slot)) !== expectedRaw)
    throw new Error('Le profil a changé : aucune sauvegarde distante appliquée.');
  if (slot !== saveSystem.profile) {
    saveSystem.importInactiveProfileV119(JSON.stringify(checked), slot, expectedRaw);
    renderProfiles(); return;
  }
  // Validation precedes runtime invalidation; no delayed combat, dialogue,
  // insertion or editor callback may write into the new cloud timeline.
  discardProfileRuntimeV78();
  saveSystem.import(JSON.stringify(checked), slot);
  sessionStart = Date.now(); ensureAdvancedState(saveSystem.data);
  activeWorld = WORLDS.find(world => world.id === saveSystem.data.worldId) || WORLDS[0];
  applyRuntimeSettings(); renderAll(); showView('settings');
}

const engine = new GameEngine(byId('game-canvas'), { audio, onEvent: handleGameEvent });
// V188 spec 015: the last entry (withHubVoyageV188) adds the navigation table, the hypersleep pod and the mid-route wake contact.
const NativeHubGame = [
  withHubTrainingV132, withHubAuthoredCompositionV133, withHubRoomParallaxV134,
  withHubSpatialDesignV136, withHubRoomDressingV134, withHubRoomLifeV136,
  withHubNpcLifeV136, withHubSeatedCrewV188, withHubNpcCirculationV158, withHubNpcAnnexCirculationV159, withHubNpcServiceRoutesV161, withHubNpcMedicalRouteV162, withHubNpcAnnexServiceRoutesV163, withHubNpcAnnexLeasesV163, withHubNpcAnnexWorkpostRoutesV165, withHubNpcCalLogisticsRouteV165,
  withHubCirculationV137, withHubRoomIdentityV137,
  withHubDestinationSignsV138, withHubNpcInterdeckRoutesV165, withHubNpcInterdeckPassageV165, withHubNpcStationRelaysV166, withHubLiftTransitV163,
  withHubVoyageV188
].reduce((Game, decorate) => decorate(Game), HubGameV88);
const HubGame = withHubArmoryStorefrontV169(withHubDepthRoomsV188(withHubMotionTrackerV160(withHubInterludeHuntV188(withForgeDecorationV141(withHubGuestsV188(withForgeShipRuntimeV141(withHubPrologueRoomsV188(withHubEcho8LockerV188(NativeHubGame)))))))));
// V188 spec 007: the Asphodèle second hub owns the location while the marine is aboard the station (outermost, like a ground location).
const StationHubGameV188 = withCrewSheetHolesV188(withHubAmbienceV188(withHubAsphodeleV188(withPortVisitV188(HubGame))));
const hubEngine = new StationHubGameV188(byId('hub-canvas'), {
  audio,
  onAction: handleHubAction,
  onPersist: persistHub,
  onTrainingEventV132: handleHubTrainingEventV132,
  onStatus: renderHubStatus
});
// V188 owner decision 2026-11-23 (P-4): the Interlude quarantine crisis stays on deck 2, as its objective says.
// Owner decision 2026-11-29 (playthrough 2026-11-28 R5): every other crisis spawns on the deck and room it recorded.
hubEngine.crisisDeckBoundV188 = crisis => interludeCrisisDeckBoundV188(saveSystem.data, crisis) || hubCrisisRecordedDeckV188(crisis);
function hubCrisisRecordedDeckV188(crisis) {
  return Boolean(crisis && typeof crisis === 'object' && Number.isInteger(crisis.deck)
    && HUB_DECKS[crisis.deck]?.rooms.some((room) => room.id === crisis.roomId)) ? 'recorded' : false;
}
const bioforgeRuntimeV80 = new BioforgeRuntimeV80(byId('bioforge-canvas-v80'), {
  audio,
  onEvent: handleBioforgeEventV80,
  onPersist: persistBioforgeV80
});
const shipCompanionControllerV87 = new ShipCompanionControllerV87({ hub: hubEngine, saveSystem, toast,
  isActive: () => ownsTimelineV84(hubOwnerV84) && activeView === 'hub' && !creatorOwnerV84
    && !standaloneContext && !hubEngine.annexStateReadOnlyV87 });
const refugeControllerV87 = new RefugeControllerV87({ hub: hubEngine, saveSystem, toast,
  isActive: () => ownsTimelineV84(hubOwnerV84) && activeView === 'hub' && !creatorOwnerV84
    && !standaloneContext && !hubEngine.annexStateReadOnlyV87 });
const hubDialogueUiV76 = new HubDialogueUiV76({
  layer: byId('hub-dialogue-layer'),
  dialog: byId('hub-dialogue'),
  background: byId('app'),
  documentRef: document,
  onRequestClose: () => closeHubDialogue()
});

const VIEW_META = Object.freeze({
  command: ['COMMAND // STRATEGIE', 'Centre de commandement'],
  galaxy: ['NAV // FRONTIER MAP', 'Carte galactique'],
  operations: ['OPS // PLANIFICATION', 'Opérations'],
  archives: ['ARGOS // ARCHIVES', 'Archives de mission'],
  hub: ['SHIP // USS TANTALUS', 'USS Tantalus'],
  armory: ['LOGISTICS // ARMORY', 'Armurerie'],
  bestiary: ['SCIENCE // XENOBIOLOGY', 'Xénobiologie'],
  vehicles: ['LOGISTICS // MOTOR POOL', 'Véhicules'],
  crew: ['PERSONNEL // ECHO-9', 'Echo-9'],
  editor: ['FORGE // WORLD AUTHORING', 'Frontier Forge'],
  settings: ['SYSTEM // CONFIGURATION', 'Système'],
  bioforge: ['BIOFORGE // CONFINEMENT 80', 'Niveau expérimental isolé'],
  xenotrials: ['WY // XENO TRIALS', 'Xeno Trials'],
  play: ['OPS // LIVE', 'Opération en cours']
});

const HUB_STATION_DIALOGUES_V61 = Object.freeze({
  briefing: Object.freeze({
    view: 'operations',
    speaker: 'LT. MARA VEGA',
    portrait: '/assets/openai/ui/dialogue/mara-vega-operations-v61.png',
    text: 'La table tactique est synchronisée avec ARGOS. Choisissez une zone d’insertion, verrouillez Echo-9 et confirmez le manifeste avant l’embarquement.'
  }),
  'dropship-hangar': Object.freeze({
    view: 'operations',
    speaker: 'LT. MARA VEGA',
    portrait: '/assets/openai/ui/dialogue/mara-vega-operations-v61.png',
    text: 'L’UD-4L est alimenté et l’équipe attend dans la voie d’embarquement. Ouvrez le manifeste opérationnel avant de donner l’ordre de départ.'
  }),
  armory: Object.freeze({
    view: 'armory',
    speaker: 'S. DOYLE // ARMURIÈRE',
    portrait: '/assets/openai/ui/dialogue/sanaa-doyle-armory-v61.png',
    text: 'Les armes sont contrôlées par famille et par plaque visuelle. Les références encore ambiguës ou sans silhouette exacte restent verrouillées, sans substitut invisible.'
  })
});

const COST_LABELS = Object.freeze({
  credits: 'CR', alloy: 'ALLIAGE', fuel: 'CARBURANT', medical: 'MÉDICAL', research: 'R&D',
  pathogen: 'PATHOGÈNE', power: 'ÉNERGIE', supplies: 'RAVIT.'
});

function toast(message) {
  const item = document.createElement('div');
  item.className = 'toast';
  // V185: known French messages are shown in the chosen language.
  item.textContent = String(tFromFrenchV185(message));
  byId('toast-region').append(item);
  setTimeout(() => item.remove(), 3600);
}

// V188: in English the labels are written directly; a joined "4 CARBURANT · 6 RAVIT." line
// cannot be matched by the automatic catalog.
const COST_LABELS_EN_V188 = Object.freeze({
  credits: 'CR', alloy: 'ALLOY', fuel: 'FUEL', medical: 'MEDICAL', research: 'R&D',
  pathogen: 'PATHOGEN', power: 'POWER', supplies: 'SUPPLY'
});
function formatCost(cost = {}) {
  const labels = globalThis.document?.documentElement?.lang === 'en' ? COST_LABELS_EN_V188 : COST_LABELS;
  return Object.entries(cost).map(([key, value]) => `${number(value)} ${labels[key] || key.toUpperCase()}`).join(' · ') || 'AUCUN COÛT';
}

function meter(label, value, invert = false) {
  const shown = clamp(value);
  const width = invert ? 100 - shown : shown;
  return `<div class="bar-row"><div class="bar-label"><span>${escapeHtml(label)}</span><b>${Math.round(shown)}%</b></div><div class="bar"><i style="width:${width}%"></i></div></div>`;
}

function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

function strategyLog(titleText, result, type = 'system', risk = 0, incident = false) {
  saveSystem.data.strategy.log.unshift({
    id: `ui-${Date.now()}-${saveSystem.data.strategy.log.length}`,
    day: saveSystem.data.clock.day,
    hour: saveSystem.data.clock.hour,
    title: titleText,
    result,
    type,
    risk,
    incident
  });
  saveSystem.data.strategy.log = saveSystem.data.strategy.log.slice(0, 40);
}

function refreshActiveHubNpcRoutinesV62() {
  if (!hubEngine?.state || !hubEngine?.player) return null;
  const resolutions = hubEngine.setNpcRoutineContextV62(getHubRoutineContextV62(), { persist: false, rebuild: true });
  saveSystem.data.hub.npcRoutineState = clone(hubEngine.npcRoutineStateV62);
  return resolutions;
}

function simulateElapsed(previousHours, { generateCrisis = true, minimumCrisisScore, infestationRateV188 } = {}) {
  const elapsed = Math.max(0, absoluteHours(saveSystem.data.clock) - previousHours);
  if (!elapsed) return null;
  const previousCrisis = saveSystem.data.hub.activeCrisis?.id || null;
  const simulation = advanceGalaxy(saveSystem.data, {
    hours: elapsed,
    advanceClock: false,
    generateCrisis,
    minimumCrisisScore,
    infestationRateV188
  });
  if (simulation.crisis && simulation.crisis.id !== previousCrisis) {
    strategyLog('ALERTE TANTALUS', `Incident ${simulation.crisis.kind} sur le pont ${simulation.crisis.deck + 1}. Neutralisation physique requise.`, 'crisis', 100, true);
  }
  refreshActiveHubNpcRoutinesV62();
  return simulation;
}

function commit(message = '') {
  ensureAdvancedState(saveSystem.data);
  saveSystem.commit();
  renderAll();
  if (message) toast(message);
}

function assertOperationMutable() {
  if (isJumpChargingV116(saveSystem.data)) throw new Error('Préparation hyperspatiale active : annulez le transit avant de modifier les opérations.');
  if (voyageInTransitV188(saveSystem.data)) throw new Error(document.documentElement.lang === 'en' ? 'The Tantalus is under way: no operation before arrival.' : 'Le Tantalus est en route : aucune opération avant l’arrivée.');
  if (saveSystem.data.strategy.currentOperation) throw new Error('Configuration verrouillée pendant une opération active.');
}

function runTimedMutation(mutation, successMessage, { duringTransitV116 = false, travelV188 = false } = {}) {
  const previous = clone(saveSystem.data);
  const before = absoluteHours(saveSystem.data.clock);
  let result;
  try {
    if (!duringTransitV116 && isJumpChargingV116(saveSystem.data)) throw new Error('Préparation hyperspatiale active : annulez le transit avant cette action.');
    result = mutation();
    // Playthrough 2026-11-28 R8: the days of a trip let the infestation grow at TRAVEL_INFESTATION_RATE_V188.
    simulateElapsed(before, travelV188 ? { infestationRateV188: TRAVEL_INFESTATION_RATE_V188 } : {});
    ensureAdvancedState(saveSystem.data);
    saveSystem.commit();
  } catch (error) {
    saveSystem.data = previous;
    try { toast(strategicCostRefusalV188(error, document.documentElement.lang)); renderAll(); } catch { /* L'action reste refusée même si l'interface échoue. */ }
    return null;
  }
  // Le stockage est confirmé : une erreur visuelle ne doit jamais rejouer la transaction.
  try {
    renderAll();
    toast(successMessage || result?.result || 'Action confirmée.');
  } catch (error) {
    console.error('Action enregistrée ; actualisation visuelle incomplète.', error);
  }
  return result;
}

let keyBindingsUiV188 = null;
function applyRuntimeSettings() {
  const settings = saveSystem.data.settings;
  document.documentElement.classList.toggle('reduced-motion', Boolean(settings.reducedMotion));
  document.documentElement.dataset.quality = settings.quality || 'high';
  document.documentElement.dataset.renderer = settings.renderer || 'canvas';
  document.documentElement.dataset.contrast = settings.contrast || 'standard';
  document.documentElement.dataset.subtitles = settings.subtitles ? 'on' : 'off';
  syncPumpTouchButtonV188();
  hubEngine.setReducedMotion(Boolean(settings.reducedMotion));
  engine.setCoop(Boolean(settings.coop));
  audio.setVolumes({ effects: settings.effects ?? 0.7, music: settings.music ?? 0.45 });
  applyAccessibilityV188(settings);
}

const BIOFORGE_EVENT_MESSAGES_V80 = Object.freeze({
  'bioforge-runtime-prepared': 'NIVEAU LOCAL PRÊT · AUCUNE SESSION CRÉÉE · SANS RÉCOMPENSE CAMPAGNE',
  'bioforge-runtime-ready': 'SESSION ARMÉE · REJOIGNEZ LE DOUBLE SAS',
  'bioforge-airlock-step': 'INTERVERROU PHYSIQUE VALIDÉ · POURSUIVEZ VERS L’IMPRIMANTE',
  'bioforge-physical-transfer-completed': 'ARÈNE SCELLÉE · IMPRESSION AUTORISÉE',
  'bioforge-sealing-started': 'SCELLEMENT INTÉGRAL EN COURS',
  'bioforge-printer-ready': 'IMPRIMANTE BIOLOGIQUE SOUS CONTRÔLE',
  'bioforge-specimen-printed': 'NOUVEAU SPÉCIMEN IMPRIMÉ DANS L’ARÈNE',
  'bioforge-combat-started': 'COMBAT ACTIF · SORTIES VERROUILLÉES',
  'bioforge-session-result': 'SESSION TERMINÉE · PURGE OBLIGATOIRE',
  'bioforge-purge-started': 'PURGE ATOMIQUE EN COURS',
  'bioforge-return-ready': 'PURGE CONFIRMÉE · RETOUR AU HUB AUTORISÉ',
  'bioforge-invalid-resume-purged': 'REPRISE INVALIDE · PURGE DE SÉCURITÉ EXÉCUTÉE',
  'bioforge-asset-error': 'ASSET BIOFORGE INDISPONIBLE · SESSION BLOQUÉE',
  'bioforge-printer-waiting': 'IMPRESSION EN ATTENTE · CAPACITÉ ACTIVE OU ÉCLOSION EN COURS',
  'bioforge-printer-blocked': 'IMPRESSION EN ATTENTE · EMPLACEMENT SÛR OCCUPÉ',
  'bioforge-persistence-failed': 'SAUVEGARDE REFUSÉE · SIMULATION ARRÊTÉE · AUCUN SUCCÈS CONFIRMÉ',
  'bioforge-reinforcements-appended': 'RENFORTS AJOUTÉS À LA FILE · CAPACITÉ ACTIVE INCHANGÉE',
  'bioforge-reinforcements-replayed': 'RENFORTS DÉJÀ ENREGISTRÉS · AUCUN DOUBLON AJOUTÉ',
  'bioforge-pending-cancelled': 'ATTENTE ANNULÉE · SPÉCIMENS VIVANTS CONSERVÉS',
  // V188 containment lab (spec 013).
  'bioforge-ambulatory-started': 'DÉPLACEMENT DANS LE LABORATOIRE · AUCUNE SESSION MODIFIÉE',
  'bioforge-exit-decon-started': 'DÉCONTAMINATION DE SORTIE EN COURS',
  'bioforge-exit-decon-interrupted': 'DÉCONTAMINATION INTERROMPUE · RESTEZ DANS LA CABINE',
  'bioforge-exit-decon-complete': 'DÉCONTAMINATION TERMINÉE · PORTE DU TANTALUS OUVERTE',
  'bioforge-egress-complete': 'RETOUR AU TANTALUS PAR LE SAS DE SORTIE'
});

function renderBioforgeUiV87({ state = saveSystem.data.bioforgeV80, resetDraft = false } = {}) {
  if (!bioforgeUiV80) return null;
  const owner = currentOwnerV84();
  const stamp = JSON.stringify([owner.profile, owner.epoch, owner.timeline]);
  const ownerChanged = bioforgeUiV80.ownerStampV87 !== stamp;
  bioforgeUiV80.ownerStampV87 = stamp;
  return bioforgeUiV80.render(state, {
    resetDraft: resetDraft || ownerChanged,
    population: ownsTimelineV84(bioforgeOwnerV84) ? bioforgeRuntimeV80.getBioforgePopulationV87?.() : undefined
  });
}

function bioforgeCommandReceiptV87(result) {
  const reason = bioforgeRuntimeV80.bioforgeLastErrorV80 === 'persistence-failed' ? 'persistence-failed'
    : result === false ? 'action-refused' : result?.reason;
  if (result === false || result?.applied === false || result?.started === false || result?.completed === false
    || reason === 'persistence-failed') {
    const messages = {
      'stale-bioforge-owner': 'Le profil ou la partie a changé. Rouvrez BIOFORGE avant de continuer.',
      'persistence-failed': 'BIOFORGE non sauvegardé : simulation arrêtée. Les données précédemment enregistrées sont conservées.',
      'composition-exceeds-total': 'Le total de cette session ne peut pas dépasser 48, y compris les entrées annulées.',
      'duplicate-line-id': 'Cette ligne existe déjà. Rechargez le dossier avant de préparer un nouveau renfort.',
      'reinforcement-request-conflict': 'Cette demande a déjà été enregistrée avec une autre composition.',
      'invalid-request-id': 'La demande de renfort est invalide. Rouvrez le dossier.',
      'unsupported-profile': 'Ce profil ne fait pas partie des onze organismes terrestres validés.',
      'invalid-line-quantity': 'Chaque ligne doit contenir un nombre entier de 1 à 48 spécimens.',
      'invalid-max-concurrent': 'Le maximum simultané doit être un entier de 1 à 12.',
      'no-pending-specimen': 'Aucun spécimen en attente ne correspond à cette demande.',
      'unknown-line-id': 'Cette ligne ne fait plus partie de la session actuelle.',
      'combat-inactive': 'Les renforts et annulations sont disponibles pendant l’impression ou le combat.',
      'purge-required': 'La session reste verrouillée jusqu’à une purge de récupération valide.',
      'active-count-capacity': 'Impression en attente : le maximum de corps vivants est atteint.',
      'active-cost-capacity': 'Impression en attente : le budget actif de 12 est atteint.',
      'no-safe-spawn-position': 'Impression en attente : aucune position sûre n’est libre dans l’arène.'
    };
    return { ...(result && typeof result === 'object' ? result : {}), applied: false,
      reason: reason || 'action-refused', message: messages[reason] || 'BIOFORGE : action refusée. La session reste dans son état vérifié.' };
  }
  return result;
}

function persistBioforgeV80(state) {
  if (!ownsTimelineV84(bioforgeOwnerV84)) return false;
  try {
    saveSystem.commit({ bioforgeV80: clone(state) });
  } catch (error) {
    toast(`BIOFORGE non sauvegardé : ${error.message}`);
    return false;
  }
  // Rendering failure cannot turn a successful storage commit into a false write failure.
  try { renderBioforgeUiV87(); }
  catch (error) { toast(`BIOFORGE enregistré ; affichage incomplet : ${error.message}`); }
  return true;
}

function handleBioforgeEventV80(event) {
  if (!ownsTimelineV84(bioforgeOwnerV84)) return;
  const message = BIOFORGE_EVENT_MESSAGES_V80[event?.type];
  const status = byId('bioforge-status-v80');
  if (message && status) status.textContent = message;
  if (event?.type === 'bioforge-asset-error') toast(`BIOFORGE · image indisponible : ${event.assetId || 'asset inconnu'}.`);
  if (event?.type === 'bioforge-exit-locked') toast('BIOFORGE · sortie verrouillée tant que la purge n’est pas complète.');
  // V188 containment lab: read-only reports, the control console and the physical exit.
  if (event?.type === 'bioforge-ambulatory-started' && bioforgeUiV80) {
    bioforgeUiV80.labWalkV188 = true;
    bioforgeUiV80.terminalExpandedV87 = false;
    bioforgeUiV80.syncTerminalV87?.();
  }
  if (event?.type === 'bioforge-lab-report' && status && typeof event.text === 'string') status.textContent = event.text;
  if (event?.type === 'bioforge-terminal-requested' && bioforgeUiV80) {
    bioforgeUiV80.terminalExpandedV87 = true;
    bioforgeUiV80.syncTerminalV87?.();
    byId('bioforge-profile-v80')?.scrollIntoView?.({ block: 'nearest' });
  }
  if (event?.type === 'bioforge-egress-complete') setTimeout(() => returnBioforgeToHubV80(), 0);
}

function bioforgePlayerPresentationOptionsV126() {
  return {
    costumeId: saveSystem.data.player.costumeId,
    playerAppearanceV126: normalizePlayerAppearanceV126(saveSystem.data.player.appearanceV126),
    coopAppearanceV126: normalizePlayerAppearanceV126(saveSystem.data.player.coopAppearanceV126)
  };
}

function prepareBioforgeViewV80() {
  bioforgeOwnerV84 = currentOwnerV84();
  const state = saveSystem.data.bioforgeV80;
  const presentation = bioforgePlayerPresentationOptionsV126();
  try {
    if (state?.recovery?.purgeRequired) {
      bioforgeRuntimeV80.prepare(state, presentation);
      bioforgeRuntimeV80.purgeBioforgeV80(state.recovery.reason || 'recovery-required');
    } else if (state?.activeSession && state.activeSession.phase !== 'return') {
      bioforgeRuntimeV80.start({ resumeState: state, ...presentation });
    } else {
      bioforgeRuntimeV80.prepare(state, presentation);
    }
  } catch (error) {
    bioforgeRuntimeV80.prepare(state, presentation);
    toast(error.message);
  }
  // V188: the lab can be walked (no session, or the exit after a purge) while this view is shown.
  bioforgeRuntimeV80.armBioforgeAmbulatoryV188?.(true);
  // V188 quest `ship-bioforge`: the protocol decided by the debate is shown in the laboratory (text only).
  bioforgeRuntimeV80.setBioforgeCarePolicyV188?.(bioforgeCarePolicyV188(saveSystem.data));
  if (bioforgeUiV80) bioforgeUiV80.labWalkV188 = false;
  renderBioforgeUiV87({ state: bioforgeRuntimeV80.bioforgeRootV80, resetDraft: true });
}

function startBioforgeFromTerminalV80(configuration) {
  if (!ownsTimelineV84(bioforgeOwnerV84) || activeView !== 'bioforge' || creatorOwnerV84)
    return bioforgeCommandReceiptV87({ applied: false, reason: 'stale-bioforge-owner' });
  const result = bioforgeCommandReceiptV87(bioforgeRuntimeV80.start({
    ...bioforgePlayerPresentationOptionsV126(),
    configuration,
    resumeState: saveSystem.data.bioforgeV80,
    seed: 80000 + Number(saveSystem.data.bioforgeV80?.serial || 0) + 1
  }));
  if (result?.applied !== false) {
    if (bioforgeUiV80) bioforgeUiV80.labWalkV188 = false;
    renderBioforgeUiV87({ state: bioforgeRuntimeV80.bioforgeRootV80 });
    byId('bioforge-canvas-v80').focus({ preventScroll: true });
  }
  return result;
}

function purgeBioforgeFromTerminalV80() {
  if (!ownsTimelineV84(bioforgeOwnerV84) || activeView !== 'bioforge' || creatorOwnerV84)
    return bioforgeCommandReceiptV87({ applied: false, reason: 'stale-bioforge-owner' });
  const result = bioforgeCommandReceiptV87(bioforgeRuntimeV80.purgeBioforgeV80('operator-emergency-purge'));
  if (result?.applied !== false) renderBioforgeUiV87({ state: bioforgeRuntimeV80.bioforgeRootV80 });
  return result;
}

function reinforceBioforgeFromTerminalV87(configuration, { requestId } = {}) {
  if (!ownsTimelineV84(bioforgeOwnerV84) || activeView !== 'bioforge' || creatorOwnerV84)
    return bioforgeCommandReceiptV87({ applied: false, reason: 'stale-bioforge-owner' });
  const result = bioforgeCommandReceiptV87(bioforgeRuntimeV80.reinforceBioforgeV87(configuration, { requestId }));
  if (result?.applied !== false) renderBioforgeUiV87({ state: bioforgeRuntimeV80.bioforgeRootV80 });
  return result;
}

function cancelBioforgeFromTerminalV87({ lineId } = {}) {
  if (!ownsTimelineV84(bioforgeOwnerV84) || activeView !== 'bioforge' || creatorOwnerV84)
    return bioforgeCommandReceiptV87({ applied: false, reason: 'stale-bioforge-owner' });
  const result = bioforgeCommandReceiptV87(bioforgeRuntimeV80.cancelBioforgeQueueV87({ lineId }));
  if (result?.applied !== false) renderBioforgeUiV87({ state: bioforgeRuntimeV80.bioforgeRootV80 });
  return result;
}

function returnBioforgeToHubV80() {
  if (!ownsTimelineV84(bioforgeOwnerV84) || activeView !== 'bioforge' || creatorOwnerV84) return false;
  const model = buildBioforgeUiModelV80(bioforgeRuntimeV80.bioforgeRootV80 || saveSystem.data.bioforgeV80,
    { population: bioforgeRuntimeV80.getBioforgePopulationV87?.() });
  if (!model.canReturn) {
    toast('BIOFORGE · purge obligatoire avant tout retour au Tantalus.');
    return false;
  }
  bioforgeRuntimeV80.stop({ purge: false });
  showView('hub');
  return true;
}

function setupBioforgeUiV80() {
  bioforgeUiV80 = new BioforgeUiV80({
    root: byId('bioforge-ui-v80'),
    onStart: startBioforgeFromTerminalV80,
    onPurge: purgeBioforgeFromTerminalV80,
    onReturn: returnBioforgeToHubV80,
    onReinforce: reinforceBioforgeFromTerminalV87,
    onCancelPending: cancelBioforgeFromTerminalV87,
    onError: (error) => toast(error.message)
  });
  bioforgeRuntimeV80.prepare(saveSystem.data.bioforgeV80);
  renderBioforgeUiV87({ resetDraft: true });
}

function currentEditorProject(kind = null) {
  const snapshot = editor?.serialize?.();
  if (snapshot && (!kind || snapshot.kind === kind) && snapshot.validation?.ok) return snapshot;
  const activeId = forgeSaveSystem.data.activeProjectId;
  const project = forgeSaveSystem.data.projects.find((entry) => entry.id === activeId)
    || forgeSaveSystem.data.projects.find((entry) => !kind || entry.kind === kind);
  if (!project || (kind && project.kind !== kind) || !project.validation?.ok) return null;
  return clone(project);
}

function closeHubDialogue({ resume = true, restoreFocus = true } = {}) {
  pendingOnboardingDialogV84 = null;
  pendingOpeningDialogV88 = null;
  const wasOpen = hubDialogueUiV76.close({ restoreFocus });
  pendingHubInteraction = null;
  pendingNpcConversationV62 = null;
  byId('hub-dialogue-choices').replaceChildren();
  byId('hub-dialogue-continue').hidden = false;
  byId('hub-dialogue-continue').textContent = tFromFrenchV185('OUVRIR LA STATION');
  if (resume && activeView === 'hub' && !activeHubStation) hubEngine.resume();
  return wasOpen;
}

function closeHubStation({ resume = true } = {}) {
  if (!activeHubStation) return;
  const station = document.querySelector(`.view[data-panel="${activeHubStation}"]`);
  station?.classList.remove('active', 'station-overlay');
  activeHubStation = null;
  document.documentElement.classList.remove('station-mode');
  delete document.documentElement.dataset.hubStation;
  if (resume && activeView === 'hub') hubEngine.resume();
}

function openHubStation(view) {
  if (view === 'operations' && !developerModeV110) { showView('command'); return true; }
  const station = document.querySelector(`.view[data-panel="${view}"]`);
  if (!station || !['operations', 'armory', 'crew'].includes(view)) return false;
  closeHubStation({ resume: false });
  hubEngine.pause();
  activeHubStation = view;
  station.classList.add('active', 'station-overlay');
  document.documentElement.classList.add('station-mode');
  document.documentElement.dataset.hubStation = view;
  station.querySelector('[data-close-hub-station]')?.focus({ preventScroll: true });
  return true;
}

function openHubDialogue(interaction) {
  // Parent room contacts historically carry id; annex/opening contacts carry
  // roomId. Both refer to the same physical room and station dialogue.
  const roomId = interaction?.roomId || interaction?.id;
  const contract = HUB_STATION_DIALOGUES_V61[roomId];
  if (!contract) return false;
  pendingHubInteraction = { interaction: { ...interaction, roomId }, contract };
  hubEngine.pause();
  byId('hub-dialogue-speaker').textContent = contract.speaker;
  byId('hub-dialogue-text').textContent = contract.text;
  setDialogueSpeakerPortraitV168(byId('hub-dialogue-image'), {
    name: contract.speaker, paintedSource: contract.portrait
  });
  byId('hub-dialogue-choices').replaceChildren();
  byId('hub-dialogue-continue').hidden = false;
  byId('hub-dialogue-continue').textContent = tFromFrenchV185('OUVRIR LA STATION');
  hubDialogueUiV76.open({ initialFocus: byId('hub-dialogue-continue') });
  return true;
}

function openNpcDialogueV62(interaction) {
  const conversation = beginNpcConversationV62(interaction?.crewId, {
    save: saveSystem.data,
    hub: saveSystem.data.hub,
    clock: saveSystem.data.clock,
    crew: saveSystem.data.crew,
    operation: saveSystem.data.strategy.currentOperation,
    interaction
  });
  if (!conversation) return false;
  pendingNpcConversationV62 = conversation;
  pendingHubInteraction = { interaction, conversation, npc: true, owner: currentOwnerV84() };
  hubEngine.pause();
  byId('hub-dialogue-speaker').textContent = `${conversation.identity.name} · ${conversation.identity.role}`;
  byId('hub-dialogue-text').textContent = conversation.lines.map((line) => line.text).join(' ');
  setDialogueSpeakerPortraitV168(byId('hub-dialogue-image'), {
    crewId: conversation.crewId, name: conversation.identity.name
  });
  const choices = byId('hub-dialogue-choices');
  choices.innerHTML = conversation.choices.map((choice) => `<button class="hub-dialogue-choice" type="button" data-npc-dialogue-choice="${escapeHtml(choice.id)}" ${choice.available ? '' : `disabled title="${escapeHtml(choice.blockedReason)}"`}>${escapeHtml(choice.label)}</button>`).join('');
  // V188 crew quests (bible §8.1, Q9): appended by a listener so this function keeps its own scope (native QA evaluates it alone).
  choices.dispatchEvent(new CustomEvent('npc-dialogue-choices-v188', { detail: { crewId: conversation.crewId } }));
  byId('hub-dialogue-continue').hidden = true;
  hubDialogueUiV76.open({
    initialFocus: choices.querySelector('button:not(:disabled)') || byId('hub-dialogue-cancel')
  });
  return true;
}

function chooseNpcDialogueV62(choiceId) {
  if (!pendingNpcConversationV62) return false;
  if (!ownsTimelineV84(pendingHubInteraction?.owner) || !ownsTimelineV84(hubOwnerV84)
    || activeView !== 'hub' || standaloneContext || saveSystem.recoveryNeeded) {
    throw new Error('Le profil a changé. Rouvrez cet échange depuis le Tantalus.');
  }
  const result = applyNpcDialogueChoiceV62(saveSystem.data.hub, pendingNpcConversationV62, choiceId);
  if (!result.applied) {
    toast(result.blockedReason || 'Cette réponse n’est plus disponible.');
    return false;
  }
  // Store the complete candidate before publishing memory, rapport or response.
  // A failed write leaves both the live save and the actor context untouched.
  saveSystem.commit({ hub: { ...clone(saveSystem.data.hub),
    dialogueMemory: clone(result.persistence.dialogueMemory), npcRoutineState: clone(result.persistence.npcRoutineState) } });
  hubEngine.npcRoutineStateV62 = clone(saveSystem.data.hub.npcRoutineState);
  hubEngine.setNpcRoutineContextV62(getHubRoutineContextV62(), { persist: false, rebuild: true });
  byId('hub-dialogue-text').textContent = result.response;
  byId('hub-dialogue-choices').replaceChildren();
  byId('hub-dialogue-continue').hidden = false;
  byId('hub-dialogue-continue').textContent = tFromFrenchV185('TERMINER L’ÉCHANGE');
  byId('hub-dialogue-continue').focus({ preventScroll: true });
  return true;
}

function setupXenoTrialsUiV96() {
  xenoTrialsUiV96 = new XenoTrialsUiV96({
    root: byId('xeno-trials-v96'), audioDirector: audio,
    getCampaignProgress: () => saveSystem.data.xenoArbiterV190,
    onOpenArbiterDossier: () => {
      showView('command');
      const dossier = byId('operation-plan').querySelector('[data-arbiter-dossier]');
      if (dossier) { dossier.open = true; dossier.querySelector('summary')?.focus({ preventScroll: true }); dossier.scrollIntoView?.({ block: 'nearest' }); }
    },
    getProgress: () => saveSystem.data.xenoTrialsV96,
    getOwnerIdV233: () => `${saveSystem.profile}:${saveSystem.data.createdAt}`,
    ensureTournamentOwnerV233: () => {
      if (saveSystem.readSlotV78(saveSystem.profile).status === 'empty') saveSystem.commit();
      return true;
    },
    canCommit: () => ownsTimelineV84(xenoTrialsOwnerV96) && activeView === 'xenotrials' && !creatorOwnerV84,
    onCommit: state => { saveSystem.commit({ xenoTrialsV96: state }); renderClock(); },
    onReturn: () => showView('hub')
  });
}

// Once the story ending is reached, the briefing table plays the ending theme (also after a cinematic).
function viewAudioSceneV188(name) {
  return ['operations', 'command'].includes(name) && storyEndingReachedV188(saveSystem.data) ? 'ending' : resolveViewAudioSceneV77(name);
}
function showView(name) {
  name = resolvePlayerViewV110(name, developerModeV110);
  if (!VIEW_META[name]) return;
  hubControlBindingsV133.forEach(binding => binding.clear());
  if (name !== 'galaxy') closeWorldSheetV188({ restoreFocus: false });
  if (name !== 'settings') titleSceneV79.clearPlacementPreservationV87();
  if (name !== 'settings') titleScreen.clearMenuReturnV89();
  refugeControllerV87.close();
  shipCompanionControllerV87.close();
  if (saveSystem.data.onboardingV84 && saveSystem.data.onboardingV84.phase !== 'complete' && !['hub', 'settings'].includes(name) && !standaloneContext) {
    name = 'hub';
    toast('Terminez l’accueil et rejoignez le briefing à pied sur le pont Commandement.');
  }
  if (saveSystem.recoveryNeeded && !['settings', 'editor'].includes(name)) name = 'settings';
  if (name !== 'crew' && typeof crewUiV85 !== 'undefined') crewUiV85?.close();
  if (activeView === 'hub' && name === 'hub' && standaloneContext !== 'forge-playtest') Object.assign(saveSystem.data.hub, captureHubPoseV84());
  if (name !== 'play' && missionArchiveOverlayV68?.openState) missionArchiveOverlayV68.close({ resume: false, restoreFocus: false });
  if (name !== 'play' && archiveRelayReaderV122?.openState) archiveRelayReaderV122.close({ resume: false, restoreFocus: false });
  if (name !== 'play') hiveCommandDockV131?.close({ restoreFocus: false });
  if (name !== 'play') squadCommandDockV132?.close({ restoreFocus: false });
  closeHubDialogue({ resume: false, restoreFocus: false });
  closeHubStation({ resume: false });
  if (activeView === 'play' && name !== 'play') engine.stop();
  if (name !== 'armory') disposePlayerAppearancePreviewV126();
  if (activeView === 'hub' && name !== 'hub') hubEngine.stop();
  if (activeView === 'bioforge' && name !== 'bioforge') {
    bioforgeRuntimeV80.stop({ reason: 'view-change' });
  }
  if (activeView === 'xenotrials' && name !== 'xenotrials' && typeof xenoTrialsUiV96 !== 'undefined') xenoTrialsUiV96?.close();
  activeView = name;
  // V188: the QZ-18 debrief counts as read only when the player opens the briefing table.
  if (['operations', 'command'].includes(name)) queueMicrotask(markStoryDebriefOnViewV188);
  // P-1 (bible §56.11): out of hypersleep, staged over the live cryo bay before control is given.
  if (name === 'hub') queueMicrotask(() => { if (activeView === 'hub' && saveSystem.data.onboardingV84?.phase === 'wake') void playStagedBeatV188('beat-wake'); });
  // A pending interlude decision (reload during the choice) is asked again aboard.
  if (name === 'hub') queueMicrotask(() => { if (activeView === 'hub' && normalizeStoryCampaignV188(saveSystem.data.storyCampaignV188).interlude?.phase === 'choice'
    && !document.querySelector('.story-choice-v188')) chooseInterludeOutcomeV188(); });
  audio.setScene(viewAudioSceneV188(name));
  all('.view').forEach((view) => view.classList.toggle('active', view.dataset.panel === name));
  all('.nav-button').forEach((button) => button.classList.toggle('active', button.dataset.view === name));
  document.documentElement.classList.toggle('hub-mode', name === 'hub');
  document.documentElement.classList.toggle('mission-mode', name === 'play');
  document.documentElement.classList.toggle('bioforge-mode', name === 'bioforge');
  byId('breadcrumb').textContent = VIEW_META[name][0];
  byId('view-title').textContent = tV185(`view.${name}`, VIEW_META[name][1]);
  document.querySelector('.rail').classList.remove('open');
  // V188: the hidden aria-live #hub-prompt must not keep announcing a hub (lift) prompt once the level is gone.
  if (name !== 'hub' && byId('hub-prompt')) { byId('hub-prompt').textContent = ''; lastHubStatus = lastHubStatus ? { ...lastHubStatus, prompt: '' } : lastHubStatus; }
  if (name === 'hub') {
    hubEngine.setReducedMotion(saveSystem.data.settings.reducedMotion);
    hubOwnerV84 = currentOwnerV84();
    hubEngine.playerCostumeIdV119 = saveSystem.data.player.costumeId;
    hubEngine.playerAppearanceV126 = normalizePlayerAppearanceV126(saveSystem.data.player.appearanceV126);
    // Q-M9 (2026-11-29): the smartgun sight is worn aboard when the equipped weapon is the M56 (any finish).
    hubEngine.playerSmartgunSightV188 = hubSmartgunSightV188(saveSystem.data.player.weaponIds);
    if (!(standaloneContext === 'forge-playtest' && forgePlaytest?.kind === 'ship' && hubEngine.forgeSessionV141)) {
      // Interlude alert: the saved crisis must be the deck-2 quarantine one before the hub spawns it.
      if (!standaloneContext && ownsTimelineV84(hubOwnerV84)) {
        try { const candidate = clone(saveSystem.data); if (reconcileInterludeCrisisV188(candidate, createForcedHubCrisisV188)) saveSystem.commit(candidate); }
        catch (error) { console.warn('[interlude] reconcile', error); }
      }
      hubEngine.kesslerTagInLockerV188 = kesslerTagInLockerV188(saveSystem.data);
      hubEngine.guestsAboardV188 = standaloneContext ? [] : hubGuestsAboardV188(saveSystem.data);
      hubEngine.kesslerBelongingsV188 = addedKesslerBelongingsV188(saveSystem.data); // MD-1 (d)
      // V188 spec 015: a confirmed jump or a mid-route wake is recalled when the player enters the ship.
      if (!standaloneContext && ownsTimelineV84(hubOwnerV84)) { voyageUiV188.reconcile(); voyageUiV188.syncHub(); const voyageObjectiveV188 = voyageUiV188.hubObjective(); if (voyageObjectiveV188 && activeView !== 'hub') toast(voyageObjectiveV188); }
      hubEngine.start(saveSystem.data.hub, { routineContextV62: getHubRoutineContextV62(), onboardingV84: saveSystem.data.onboardingV84, openingV88: saveSystem.data.openingV88, openingExerciseV89: saveSystem.data.openingExerciseV89, portMeridienV90: saveSystem.data.portMeridienV90,
        trainingOperatorIdV132: getHubTrainingOperatorIdV132(saveSystem.data), asphodeleSaveViewV188: standaloneContext ? null : asphodeleSaveViewV188(saveSystem.data), portVisitV188: standaloneContext ? null : portVisitOptionsV188() });
    }
    if (hubEngine.isPortMeridienV90()) { byId('breadcrumb').textContent = 'PALISADE // PORT-MÉRIDIEN'; byId('view-title').textContent = hubEngine.isPortVisitV188?.() ? portVisitTextV188('room', asphodeleLangV188()) : 'Le quai des vivants'; }
    if (hubEngine.isAsphodeleV188?.()) { const langV188 = document.documentElement.lang === 'en' ? 'en' : 'fr'; byId('breadcrumb').textContent = asphodeleTextV188('breadcrumb', langV188); byId('view-title').textContent = langV188 === 'en' ? 'Asphodèle station' : 'Station Asphodèle'; }
  }
  if (name === 'bioforge') prepareBioforgeViewV80();
  if (name === 'armory') renderPlayerAppearanceV126();
  if (name === 'xenotrials') { xenoTrialsOwnerV96 = currentOwnerV84(); xenoTrialsUiV96?.open(); }
  if (name === 'hub' || name === 'play' || name === 'bioforge') {
    const focusTarget = name === 'hub'
      ? byId('hub-canvas')
      : name === 'play'
        ? byId('game-canvas')
        : buildBioforgeUiModelV80(saveSystem.data.bioforgeV80).active
          ? byId('bioforge-canvas-v80')
          : byId('bioforge-profile-v80');
    focusTarget.focus({ preventScroll: true });
  } else {
    const heading = document.querySelector(`.view[data-panel="${name}"] .section-intro h2`) || byId('view-title');
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  globalThis.scrollTo?.({ top: 0, behavior: saveSystem.data.settings.reducedMotion ? 'auto' : 'smooth' });
  fieldMediaUiV135?.refresh();
}

function getHubRoutineContextV62(source = saveSystem.data) {
  return {
    save: source,
    crew: source.crew,
    clock: source.clock,
    operation: source.strategy?.currentOperation || null,
    crisis: source.hub?.activeCrisis || null,
    infestation: source.hub?.infestationChain || null
  };
}

const titleSceneV79 = new TitleSceneControllerV79({
  root: byId('title-scene-v79'),
  fallback: byId('title-background-fallback-v61')
});

const titleScreen = new TitleScreenController({
  root: byId('title-screen'),
  app: byId('app'),
  scene: titleSceneV79,
  getSave: () => saveSystem.data,
  getRecoveryStatus: () => saveSystem.recoveryNeeded,
  onUnlock: () => { audio.unlock(); audio.ui(); },
  onContinue: (view) => {
    try {
      if (saveSystem.data.needsPlayerCreationV84) return openPlayerCreatorV84(saveSystem.profile);
      showView(view);
    } catch (error) {
      titleScreen.show(); titleScreen.openMenu();
      titleScreen.liveStatus.textContent = error.message || 'La reprise est indisponible. Votre sauvegarde est conservée.';
    }
  },
  onNewTimeline: () => {
    openPlayerCreatorV84(saveSystem.recoveryNeeded?.profile || saveSystem.profile);
    return false;
  },
  onForge: () => openForgeContext(),
  // Owner decision 2026-12-06 (DLC menu, RM-7): AVP, Isolation and Blackout open from the title's DLC menu,
  // through the same protected launcher as the other expeditions; each keeps its own saves.
  onDlcExpedition: (id) => launchTitleDlcV188(expeditionById(id), id === 'alien-isolation' ? 'Alien: Isolation' : 'AVP',
    id === 'alien-isolation' ? titleScreen.isolationButton : titleScreen.avpButton),
  onBlackout: () => launchTitleDlcV188(BLACKOUT_EXPEDITION_V188, 'Alien: Blackout', titleScreen.blackoutButton),
  onAliens1986: () => {
    try {
      launchDlcExpedition({ href: '/dlc/aliens-1986/' });
    } catch {
      titleScreen.liveStatus.textContent = currentLanguageV185() === 'en'
        ? 'Aliens (1986) could not be opened. Please try again.'
        : 'Aliens (1986) ne peut pas être ouvert. Réessayez.';
      titleScreen.scheduleFocus(titleScreen.aliens1986Button, titleScreen.state);
      return false;
    }
  },
  onRiverOfPain: () => {
    // Same host shutdown as the other independent expeditions; a refused
    // navigation leaves the title menu and the native campaign untouched.
    try {
      launchDlcExpedition({ href: '/dlc/fleuve-de-la-douleur/' });
    } catch {
      titleScreen.liveStatus.textContent = currentLanguageV185() === 'en'
        ? 'River of Pain could not be opened. Please try again.'
        : 'Fleuve de la Douleur ne peut pas être ouvert. Réessayez.';
      titleScreen.scheduleFocus(titleScreen.riverOfPainButton, titleScreen.state);
      return false;
    }
  },
  onAlienEarth: () => {
    // Opening Earth from the title does not commit a native campaign or Forge session.
    if (leavingForEarthV12) return false;
    leavingForEarthV12 = true;
    audioSceneBeforeEarthV12 = audio.scene;
    try {
      hubEngine.stop(false); engine.stop();
      bioforgeRuntimeV80.stopBioforgeEngineOnlyV80();
      audio.setScene(null); audio.stopEffects(); audio.stopMusic(0);
      globalThis.location.assign('/dlc/alien-earth/v12/index.html');
      return true;
    } catch (error) {
      leavingForEarthV12 = false;
      audio.setScene(audioSceneBeforeEarthV12); audioSceneBeforeEarthV12 = null;
      titleScreen.liveStatus.textContent = 'La campagne Earth est indisponible. Le profil Tantalus est conservé.';
      return false;
    }
  },
  onHorsDesOmbres: () => openHorsDesOmbresV010(),
  onCovenant: () => launchTitleDlcV188({ id: 'covenant', href: '/dlc/covenant/?from=tantalus' }, 'Alien: Covenant', titleScreen.covenantButton),
  onOptions: () => {
    titleSceneV79.preservePlacementOnNextShowV87();
    showView('settings');
  }
});
// RM-5-b-2 / RM-7-b (2026-12-06): the expeditions page (La Mer des Chagrins) opens in the host frame too; the link keeps
// its address for a plain open in a new tab.
titleScreen.expeditionsLink?.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  launchTitleDlcV188({ id: 'mer-des-chagrins', href: '/dlc/' }, currentLanguageV185() === 'en' ? 'Alien: Sea of Sorrows' : 'Alien : La Mer des Chagrins', titleScreen.expeditionsLink);
});
globalThis.addEventListener(HORS_DES_OMBRES_EVENT_V010, event => {
  event.preventDefault();
  openHorsDesOmbresV010();
});
// Title VFX (V188): runs only while the title screen is shown.
const titleVfxV188 = new TitleVfxV188({ screen: byId('title-screen'), scene: byId('title-scene-v79'), canvas: byId('title-vfx-v188'),
  getQuality: () => saveSystem.data?.settings?.quality || 'high' });

// V188 spec 015: the voyage interface. It owns no storage: every change goes through the application's transactions.
const voyageUiV188 = createVoyageUiV188({
  worlds: WORLDS, byId, escapeHtml, toast, openDialog: openContentSceneDialogV188,
  language: () => document.documentElement.lang, save: () => saveSystem.data,
  reducedMotion: () => Boolean(saveSystem.data?.settings?.reducedMotion), alwaysFull: () => saveSystem.data?.settings?.voyageAlwaysFullV188 === true,
  activeWorld: () => activeWorld, setActiveWorld: world => { activeWorld = world; renderGalaxy(); },
  visibleWorld: world => Boolean(world) && !queensWorldHiddenV188(saveSystem.data, world),
  canAct: () => !standaloneContext && !creatorOwnerV84 && !saveSystem.recoveryNeeded && ownsTimelineV84(hubOwnerV84 || currentOwnerV84()),
  runTimedMutation: (mutation, message) => runTimedMutation(mutation, message, { travelV188: true }), commitCandidate: mutate => commitCandidateV188(mutate),
  captureHubPose: () => captureHubPoseV84(), refreshHub: () => { if (activeView === 'hub') showView('hub'); },
  playCinematic: (id, context) => { audio.cue('travel-jump'); return playStoryCinematicV188(id, { once: false, record: false, context }); },
  showView: name => showView(name), hubEngine,
  arrivalExtras: settlement => settleJumpArrivalExtrasV188(settlement),
  // The « deck alert » wake is the hub's own crisis system: one hostile synthetic unit, wherever the hub routes it.
  startWakeCrisis: candidate => { const crisis = createForcedHubCrisisV188(candidate, { kind: 'synthetic', force: true }); if (crisis && candidate.hub?.activeCrisis?.id === crisis.id) candidate.hub.activeCrisis.count = 1; if (crisis) audio.cue('alarm-quarantine'); return crisis; },
  plannedCampaign: worldId => { const campaign = CAMPAIGNS.find(entry => entry.id === saveSystem.data.strategy?.plannedCampaignId); return campaign?.worldId === worldId ? campaign : null; }
});
function currentOwnerV84() { return { profile: saveSystem.profile, epoch: profileEpochV78, timeline: saveSystem.data.createdAt }; }
function ownsTimelineV84(owner) { return owner && owner.profile === saveSystem.profile && owner.epoch === profileEpochV78 && owner.timeline === saveSystem.data.createdAt; }
function captureHubPoseV84() {
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || !hubEngine.player || standaloneContext) return {};
  if (hubEngine.isPortMeridienV90?.()) return {}; // Ground coordinates must never overwrite the ship return pose.
  if (hubEngine.isPortVisitV188?.()) return {}; // spec 020: a visit to the port neither.
  if (hubEngine.isAsphodeleV188?.()) return {}; // V188 spec 007: nor do the station's coordinates.
  const annex = hubEngine.currentAnnexV71();
  if (annex) return projectRefugeHubSaveV87({
    deck: hubEngine.state.deck, roomId: hubEngine.hubCommercialStateV71.returnContext?.roomId || annex.parentRoomId,
    positionX: Math.round(hubEngine.hubCommercialStateV71.returnContext?.x ?? saveSystem.data.hub.positionX),
    positionY: Math.round(hubEngine.annexReturnPoseV71?.y ?? hubEngine.restoreReturnPoseV71(annex).y),
    facing: hubEngine.hubCommercialStateV71.returnContext?.facing ?? hubEngine.player.facing,
    visited: [...new Set(hubEngine.state.visited)],
    commercialV71: { ...clone(hubEngine.hubCommercialStateV71), annexPositionX: Math.round(hubEngine.player.x),
      annexPositionY: Math.round(hubEngine.player.y), annexClimbing: Boolean(hubEngine.player.climbing) }
  });
  return { deck: hubEngine.state.deck, roomId: hubEngine.currentRoom().id,
    positionX: Math.round(hubEngine.player.x), positionY: Math.round(hubEngine.player.y), facing: hubEngine.player.facing,
    visited: [...new Set(hubEngine.state.visited)] };
}
const playerCreatorUiV84 = new PlayerCreatorUiV84({
  onSubmit: (identity, choices = {}) => {
    const owner = creatorOwnerV84;
    if (!ownsTimelineV84(owner)) throw new Error('Le profil a changé. Annulez puis rouvrez le dossier.');
    if (saveSystem.storage.getItem(saveSystem.key(owner.target)) !== owner.original) throw new Error('Ce profil a changé dans un autre onglet. Annulez pour le recharger sans l’écraser.');
    saveSystem.newPlayerTimelineV84(identity, owner.target);
    // V188 new-game choices (§55.5, §55.6): origin and optional crew permadeath.
    const candidate = clone(saveSystem.data);
    candidate.player.originV188 = normalizeOriginV188(choices.originV188);
    candidate.settings.crewPermadeathV188 = choices.crewPermadeathV188 !== false;
    applyNewGamePlusV188(candidate, newGamePlusCarryPendingV188);
    saveSystem.commit(candidate);
  },
  onComplete: () => {
    creatorOwnerV84 = null;
    discardProfileRuntimeV78();
    sessionStart = Date.now();
    ensureAdvancedState(saveSystem.data);
    activeWorld = WORLDS.find(world => world.id === saveSystem.data.worldId) || WORLDS[0];
    applyRuntimeSettings(); renderAll(); showView('hub');
  },
  onCancel: () => { creatorOwnerV84 = null; titleScreen.show(); titleScreen.openMenu(); }
});
// Interlude (bible §5.4): CIN-40, then a forced xenomorph crisis in the deck-2 quarantine room.
function startInterludeFlowV188() {
  try {
    const candidate = clone(saveSystem.data), crisis = startInterludeV188(candidate, createForcedHubCrisisV188);
    if (!crisis) return;
    saveSystem.commit(candidate);
    if (crisis.replacedCrisisIdV188) {
      const en = document.documentElement.lang === 'en';
      strategyLog('QUARANTAINE', en ? 'Ordinary incident called off without penalty: the deck 2 quarantine takes priority.' : 'Incident ordinaire suspendu sans pénalité : la quarantaine du pont 2 est prioritaire.', 'crisis', 100, false);
    }
    renderAll();
    void playStoryCinematicV188('cin-40').then(() => toast(deriveStoryCampaignV188(saveSystem.data).objective || ''));
  } catch (error) { toast(error.message); }
}
// Both conditions met (creature neutralised, Jun Park rescued): the choice; otherwise the remaining objective.
function continueInterludeV188() {
  if (interludeChoicePendingV188(saveSystem.data)) chooseInterludeOutcomeV188();
  else toast(deriveStoryCampaignV188(saveSystem.data).objective || '');
}
function chooseInterludeOutcomeV188() {
  const en = document.documentElement.lang === 'en';
  openStoryChoiceDialogV188({ title: en ? 'Quarantine' : 'Quarantaine',
    intro: en ? 'The creature is cornered and down, still alive. Inez and BISHOP-9 ask to study it.' : 'La créature est acculée, à terre, encore vivante. Inez et BISHOP-9 demandent à l’étudier.',
    options: [{ id: 'destroyed', label: en ? 'DESTROY IT' : 'LA DÉTRUIRE' }, { id: 'captured', label: en ? 'CAPTURE IT' : 'LA CAPTURER' }],
    onChoose: (outcome) => {
      try { const candidate = clone(saveSystem.data); if (resolveInterludeV188(candidate, outcome)) { saveSystem.commit(candidate); renderAll(); void playStoryCinematicV188('cin-41'); } }
      catch (error) { toast(error.message); }
    } });
}
let interludeResumePendingV188 = false;
function markStoryDebriefOnViewV188() {
  if (!['operations', 'command'].includes(activeView) || saveSystem.data.strategy.currentOperation) return;
  const doneV188 = saveSystem.data.galaxy.completedCampaignIds, seenV188 = saveSystem.data.storyCampaignV188?.debriefSeen || [];
  // Act III (bible §5.3): CIN-31 and the manifest consequence, once C-12 is completed.
  const manifestV188 = normalizeStoryCampaignV188(saveSystem.data.storyCampaignV188).m577Manifest;
  if (doneV188.includes('special-c12-horde') && manifestV188 && !manifestV188.resolved) {
    try {
      const candidate = clone(saveSystem.data), c12 = CAMPAIGNS.find(entry => entry.id === 'special-c12-horde');
      if (resolveM577ManifestV188(candidate, c12?.worldId)) {
        saveSystem.commit(candidate); interludeResumePendingV188 = true;
        void playStoryCinematicV188('cin-31', { context: { m577: manifestV188 } }).then(startInterludeFlowV188)
          .finally(() => { interludeResumePendingV188 = false; });
      }
    } catch (error) { toast(error.message); }
    return;
  }
  // The manifest is resolved but the interlude never started (tab closed during CIN-31): resume both.
  if (interludeDueV188(saveSystem.data)) {
    if (!interludeResumePendingV188) {
      interludeResumePendingV188 = true;
      void playStoryCinematicV188('cin-31', { context: { m577: manifestV188 } })
        .then(startInterludeFlowV188).finally(() => { interludeResumePendingV188 = false; });
    }
    return;
  }
  // Act IV (bible §5.5): CIN-51 biological check, once, after the black cocoon.
  if (doneV188.includes('special-black-cocoon') && !seenV188.includes('special-black-cocoon')) {
    try { const candidate = clone(saveSystem.data); if (markStoryDebriefSeenV188(candidate, 'special-black-cocoon')) { saveSystem.commit(candidate); void playStoryCinematicV188('cin-51'); } }
    catch (error) { toast(error.message); }
    return;
  }
  // Act I return with Inez (bible §5.1), once, after QZ-17 is completed.
  const qz17V188 = 'special-narrative-qz17';
  if (saveSystem.data.galaxy.completedCampaignIds.includes(qz17V188)
    && !(saveSystem.data.storyCampaignV188?.debriefSeen || []).includes(qz17V188)) {
    try { const candidate = clone(saveSystem.data); if (markStoryDebriefSeenV188(candidate, qz17V188)) { saveSystem.commit(candidate); void playStoryCinematicV188('cin-qz17-retour'); } }
    catch (error) { toast(error.message); }
    return;
  }
  // V188 spec 005: the CASSIUS decision after S2, then the station return scenes, once each.
  if (stationReturnOnViewV188()) return;
  // V188 spec 006: Act V at the briefing table (council, quay, ending, credits).
  if (act5OnViewV188()) return;
  // V188 colony lot: Port-Méridien return scenes and decisions (C4, « Le prix de Grue »), once each.
  if (colonyReturnOnViewV188()) return;
  // V188 spec 011: « La Saison des Reines » — the call after Act V, then its return scenes, the Rask choice and the debrief.
  if (queensOnViewV188()) return;
  // V188 spec 016: the four other side campaigns, one call at a time.
  if (annexUiV188.onView()) return;
  if (deriveStoryCampaignV188(saveSystem.data).step !== 'debrief') return;
  try {
    const candidate = clone(saveSystem.data);
    if (markStoryDebriefSeenV188(candidate, STORY_RELAY_CAMPAIGN_ID_V188)) {
      // The finished QZ-18 plan no longer hides the recommended next chapter (★) on the briefing table.
      if (candidate.strategy.plannedCampaignId === STORY_RELAY_CAMPAIGN_ID_V188) candidate.strategy.plannedCampaignId = null;
      saveSystem.commit(candidate); renderHubStatus?.(); renderCampaigns();
      void playStoryCinematicV188('cin-20').then(() => playStoryCinematicV188('cin-20-rook'));
    }
  } catch (error) { toast(error.message); }
}
// V188 prologue cinematics (bible §4, §10): skippable, replayable, never rewarded.
const cinematicPlayerV188 = new CinematicPlayerV188();
// In-game staging (V188): bars, grade and subtitles over the live level; the world keeps running, input is held.
const inGameStagingV188 = new InGameStagingV188();
function playStagedBeatV188(id) {
  const seen = normalizeStoryCampaignV188(saveSystem.data.storyCampaignV188).beatsSeen;
  const host = document.querySelector('[data-panel="hub"] .hub-level-shell');
  if (!STAGED_BEATS_V188[id] || seen.includes(id) || activeView !== 'hub' || !host || inGameStagingV188.playing) return Promise.resolve('already-seen');
  return inGameStagingV188.play(id, { host, language: document.documentElement.lang,
    reducedMotion: Boolean(saveSystem.data.settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    onHold: () => { hubEngine.keys?.clear?.(); if (hubEngine.player) hubEngine.player.vx = 0; } }).then(result => {
    try { const candidate = clone(saveSystem.data); if (markStoryBeatSeenV188(candidate, id)) saveSystem.commit(candidate); } catch (error) { toast(error.message); }
    return result;
  });
}
// What the outermost cinematic paused and the mood it interrupted: a cinematic that replaces
// another one (CinematicPlayerV188 resolves the first as 'replaced') inherits this return.
let cinematicReturnV188 = null;
// V188: a cinematic due while the in-level landing still holds the squad follows it (pausing then would skip the
// landing instead of pausing the mission); it plays on `insertion-handover-complete-v188`.
let deferredCinematicV188 = null;
/** Records the Act IV replay of CIN-50 (an additive seen marker; markStoryCinematicSeenV188 accepts any cin- id). */
function markAct4Cin50ReplayV188(marker) {
  if (creatorOwnerV84) return;
  try { const candidate = clone(saveSystem.data); if (markStoryCinematicSeenV188(candidate, marker)) saveSystem.commit(candidate); } catch (error) { toast(error.message); }
}
function playStoryCinematicV188(id, { once = true, record = true, context = {} } = {}) {
  const seen = saveSystem.data?.storyCampaignV188?.cinematicsSeen || [];
  if (!CINEMATICS_V188[id] || once && seen.includes(id)) return Promise.resolve('already-seen');
  if (activeView === 'play' && engine.running && engine.dropshipHandoverBlocksV188?.()) {
    deferredCinematicV188?.resolve('replaced');
    return new Promise(resolve => { deferredCinematicV188 = { id, options: { once, record, context }, resolve }; });
  }
  // Act V plates draw their counts and labels from the save (also when replayed from Settings).
  if (/^cin-(6\d|9\d)/.test(id) && !context.act5) context = { ...context, act5: act5CinematicContextV188(saveSystem.data, document.documentElement.lang) };
  const resumeHub = activeView === 'hub' && hubEngine.running;
  if (resumeHub) hubEngine.pause();
  // In mission, the cinematic uses the engine's own pause so no damage or timer advances.
  const resumeMission = activeView === 'play' && engine.running && !engine.paused;
  if (resumeMission) engine.togglePause();
  // The live mood (mission tension, alert, boss) is restored once the cinematic ends.
  const outer = cinematicPlayerV188.active && cinematicReturnV188;
  const restore = cinematicReturnV188 = outer
    ? { ...outer, resumeHub: outer.resumeHub || resumeHub, resumeMission: outer.resumeMission || resumeMission }
    : { viewBefore: activeView, sceneBefore: audio.scene, resumeHub, resumeMission };
  const music = CINEMATICS_V188[id].music;
  if (music) audio.setMusicMoodV188(music); else audio.stopMusic?.(0.6);
  return cinematicPlayerV188.play(id, { language: document.documentElement.lang, context, onCue: cue => audio.cue(cue),
    reducedMotion: Boolean(saveSystem.data?.settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) }).then(result => {
    if (record && !creatorOwnerV84) {
      // V188 full run: dossier pieces can depend on a seen cinematic (CIN-20-ROOK), so the Command dossier is redrawn.
      try { const candidate = clone(saveSystem.data); if (markStoryCinematicSeenV188(candidate, id)) { saveSystem.commit(candidate); try { renderCommandMissionsV110(); } catch { /* the panel redraws with the next view */ } } } catch (error) { toast(error.message); }
    }
    if (result === 'replaced') return result;
    if (cinematicReturnV188 === restore) cinematicReturnV188 = null;
    if (restore.resumeHub && activeView === 'hub') hubEngine.resume();
    if (restore.resumeMission && activeView === 'play' && engine.running && engine.paused) engine.togglePause();
    audio.restoreMoodV188(cinematicReturnSceneV188({ viewBefore: restore.viewBefore, viewAfter: activeView,
      sceneBefore: restore.sceneBefore, viewScene: viewAudioSceneV188(activeView) }));
    return result;
  });
}
let newGamePlusCarryPendingV188 = null;
// V188 new game + (bible §55.8): a new profile, in an empty slot; the finished save is only read.
function openNewGamePlusV188() {
  const en = document.documentElement.lang === 'en', carry = newGamePlusCarryV188(saveSystem.data, { archivesOpen: mireArchivesOpenV188(saveSystem.data) });
  if (!carry || saveSystem.data.strategy.currentOperation) return false;
  const slot = saveSystem.listProfiles().find(entry => entry.empty);
  if (!slot) { toast(en ? 'New game + needs an empty profile. None is free: your three games are untouched.' : 'La nouvelle partie + demande un profil vide. Aucun n’est libre : vos trois parties restent intactes.'); return false; }
  openContentSceneDialogV188({ language: en ? 'en' : 'fr', title: en ? 'NEW GAME +' : 'NOUVELLE PARTIE +',
    text: en ? `A new game starts in profile ${slot.profile}. It keeps your origin${carry.archives ? ', your appearance and the MIRE archives already open' : ' and your appearance'}. Story, colony, file, crew and arsenal start again. Profile ${carry.from} is not modified.`
      : `Une nouvelle partie commence dans le profil ${slot.profile}. Elle garde votre origine${carry.archives ? ', votre apparence et les archives MIRE déjà ouvertes' : ' et votre apparence'}. Histoire, colonie, dossier, équipage et arsenal repartent de zéro. Le profil ${carry.from} n’est pas modifié.`,
    options: [{ id: 'start', label: en ? 'START' : 'COMMENCER' }, { id: 'later', label: en ? 'LATER' : 'PLUS TARD' }],
    onChoose: id => { if (id === 'start') queueMicrotask(() => { saveSystem.commit(); openPlayerCreatorV84(slot.profile, carry); }); return null; } });
  return true;
}
function newGamePlusButtonV188() {
  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'button compact', textContent: document.documentElement.lang === 'en' ? 'NEW GAME +' : 'NOUVELLE PARTIE +', onclick: () => openNewGamePlusV188() });
  button.dataset.newGamePlusV188 = 'true'; return button;
}
function openPlayerCreatorV84(profile, carry = null) {
  refugeControllerV87.close();
  if (creatorOwnerV84) return false;
  newGamePlusCarryPendingV188 = carry;
  creatorOwnerV84 = { ...currentOwnerV84(), target: profile, original: saveSystem.storage.getItem(saveSystem.key(profile)) };
  hubEngine.stop(false); engine.stop(); bioforgeRuntimeV80.stop({ reason: 'player-creation' });
  if (typeof xenoTrialsUiV96 !== 'undefined') xenoTrialsUiV96?.close();
  titleScreen.hide();
  // CIN-00 opens every new game; skipping it goes straight to the creator.
  playStoryCinematicV188('cin-00', { once: false, record: false }).then(() => { if (creatorOwnerV84) playerCreatorUiV84.open(profile, carry); });
  return false;
}
function commitOnboardingEventV84(event, owner = hubOwnerV84) {
  if (!ownsTimelineV84(owner)) throw new Error('Cette relève n’appartient plus au profil actif.');
  const result = advancePlayerOnboardingV84(saveSystem.data.onboardingV84, event);
  if (!result.ok) throw new Error('Cette étape a déjà été traitée ou n’est pas encore disponible.');
  const candidate = clone(saveSystem.data);
  candidate.onboardingV84 = result.state;
  Object.assign(candidate.hub, captureHubPoseV84());
  saveSystem.commit(candidate);
  hubEngine.setOnboardingV84(saveSystem.data.onboardingV84);
  renderHubStatus();
  // P-1 / CIN-01: DAVID-8R's line about Echo-8, then the sealed locker.
  if ((typeof event === 'string' ? event : event?.type) === 'wake-confirmed') void playStoryCinematicV188('cin-01');
  return result.state;
}
function openOnboardingDialogueV84(interaction) {
  const state = saveSystem.data.onboardingV84;
  const contact = hubEngine.onboardingContactV84();
  if (!contact || contact.crewId !== interaction.crewId || contact.phase !== state?.phase) return false;
  const contract = ONBOARDING_DIALOGUES_V84[state.phase];
  hubEngine.pause();
  pendingOnboardingDialogV84 = { owner: currentOwnerV84(), phase: state.phase, node: state.dialogueNode };
  byId('hub-dialogue-speaker').textContent = `${tFromFrenchV185(contract.speaker.name)} · ${tFromFrenchV185(contract.speaker.role)}`;
  byId('hub-dialogue-text').textContent = tFromFrenchV185(contract.lines[state.dialogueNode]);
  setDialogueSpeakerPortraitV168(byId('hub-dialogue-image'), {
    crewId: contact.crewId, name: contract.speaker.name
  });
  byId('hub-dialogue-choices').replaceChildren();
  byId('hub-dialogue-continue').hidden = false;
  byId('hub-dialogue-continue').textContent = tFromFrenchV185(state.dialogueNode === contract.lines.length - 1 ? 'CONSIGNES REÇUES' : 'ÉCOUTER LA SUITE');
  hubDialogueUiV76.open({ initialFocus: byId('hub-dialogue-continue') });
  return true;
}
function advanceOnboardingDialogueV84() {
  const pending = pendingOnboardingDialogV84;
  if (!pending) return false;
  try {
    const state = saveSystem.data.onboardingV84;
    if (state?.phase !== pending.phase || state.dialogueNode !== pending.node) throw new Error('Échange périmé. Reparlez au personnel.');
    const complete = state.dialogueNode === ONBOARDING_DIALOGUES_V84[state.phase].lines.length - 1;
    commitOnboardingEventV84({ type: `${state.phase}-${complete ? 'complete' : 'next'}`, dialogueNode: state.dialogueNode }, pending.owner);
    if (complete) { closeHubDialogue(); renderAll(); }
    else openOnboardingDialogueV84({ crewId: ONBOARDING_DIALOGUES_V84[state.phase].speaker.crewId });
  } catch (error) { toast(error.message); }
  return true;
}

function commitOpeningEventV88(event, owner = hubOwnerV84) {
  if (!ownsTimelineV84(owner) || activeView !== 'hub') throw new Error('Cette prise de poste n’appartient plus au profil actif.');
  const contact = hubEngine.openingContactV88();
  const result = advancePlayerOpeningV88(saveSystem.data.openingV88, event, {
    onboardingComplete: saveSystem.data.onboardingV84?.phase === 'complete',
    physicalContact: Boolean(contact), roomId: contact?.roomId,
    weaponIds: saveSystem.data.player.weaponIds,
    relaySeconds: hubEngine.openingRepairV88?.complete ? hubEngine.openingRepairV88.elapsed : 0
  });
  if (!result.ok) throw new Error(result.reason === 'm41a-required' ? 'Équipez le M41A dans l’armurerie avant le contrôle.' : 'Étape indisponible : rejoignez le poste indiqué.');
  const candidate = clone(saveSystem.data);
  candidate.openingV88 = result.state;
  Object.assign(candidate.hub, captureHubPoseV84());
  saveSystem.commit(candidate);
  hubEngine.setOpeningV88(saveSystem.data.openingV88);
  renderHubStatus();
  return result.state;
}

function handleOpeningExerciseV89(interaction, owner = hubOwnerV84) {
  if (interaction.action === 'opening-exercise:cancelled') { toast('Liaison interrompue. Revenez à la console et restez immobile.'); return true; }
  try {
    if (!ownsTimelineV84(owner) || activeView !== 'hub' || !hubEngine.running || standaloneContext
      || !hubEngine.player?.alive || hubEngine.annexTransitionV71
      || interaction.sessionId !== hubEngine.provingGroundStateV81?.sessionId) throw new Error('Exercice périmé : revenez dans votre session active.');
    const event = interaction.action.replace('opening-exercise:', '');
    const result = advanceOpeningExerciseV89(saveSystem.data.openingExerciseV89, event, {
      onboardingComplete: saveSystem.data.onboardingV84?.phase === 'complete',
      openingPhase: saveSystem.data.openingV88?.phase,
      inProvingGround: hubEngine.isProvingGroundActiveV81(), session: hubEngine.provingGroundStateV81,
      consoleContact: hubEngine.exerciseContactV89() === 'repair',
      firingPadContact: hubEngine.exerciseContactV89() === 'resume',
      repairSeconds: hubEngine.exerciseRepairV89?.complete ? hubEngine.exerciseRepairV89.elapsed : 0
    });
    if (!result.ok) throw new Error('Rejoignez le poste indiqué pour poursuivre l’exercice.');
    const candidate = clone(saveSystem.data);
    candidate.openingExerciseV89 = result.state;
    Object.assign(candidate.hub, captureHubPoseV84(), { provingGroundV81: clone(hubEngine.provingGroundStateV81) });
    saveSystem.commit(candidate);
    hubEngine.setOpeningExerciseV89(saveSystem.data.openingExerciseV89);
    renderHubStatus();
    // P-2: the restored priority link releases days of Port-Méridien messages; Vega cuts the exercise.
    if (event === 'interrupt') void playStagedBeatV188('beat-exercise-interrupt');
    if (event === 'repair') void playStoryCinematicV188('cin-p2');
    if (event !== 'restart') toast(event === 'interrupt' ? 'EXERCICE INTERROMPU · Signal prioritaire. Cibles et chrono suspendus : rejoignez la console.'
      : event === 'repair' ? 'Liaison prioritaire rétablie. Rejoignez le pas de tir pour terminer la qualification.' : 'Qualification reprise : terminez les cibles restantes.');
    return true;
  } catch (error) { toast(`Exercice non enregistré : ${error.message}`); return false; }
}

function openOpeningDialogueV88() {
  const state = saveSystem.data.openingV88;
  if (!hubEngine.openingContactV88() || !['signal', 'manifest'].includes(state?.phase)) return false;
  hubEngine.pause();
  const owner = currentOwnerV84();
  pendingOpeningDialogV88 = { owner, phase: state.phase, node: state.signalNode };
  byId('hub-dialogue-speaker').textContent = tFromFrenchV185(state.phase === 'signal' ? 'DAVID-8R · RELAIS DU TANTALUS' : 'MANIFESTE · FRET DE SECOURS');
  byId('hub-dialogue-text').textContent = tFromFrenchV185(state.phase === 'signal' ? OPENING_SIGNAL_V88[state.signalNode] : 'Une seule place est disponible dans la soute de première sortie. Le lot choisi est scellé ici, puis consommé au départ : il ne sera pas renouvelé en rechargeant la partie.');
  setDialogueSpeakerPortraitV168(byId('hub-dialogue-image'), state.phase === 'signal'
    ? { crewId: 'crew-10-david-8r', name: 'DAVID-8R' }
    : { name: 'Manifeste de fret' });
  const choices = byId('hub-dialogue-choices');
  choices.replaceChildren();
  byId('hub-dialogue-continue').hidden = state.phase === 'manifest';
  byId('hub-dialogue-continue').textContent = tFromFrenchV185(state.signalNode === OPENING_SIGNAL_V88.length - 1 ? 'REJOINDRE LE HANGAR' : 'ÉCOUTER LA SUITE');
  if (state.phase === 'manifest') for (const [freight, label] of [['medical', 'MÉDICAMENTS · +2 TROUSSES'], ['energy', 'ÉNERGIE · −2 CARBURANT']]) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'hub-dialogue-choice'; button.dataset.openingFreightV88 = freight; button.textContent = tFromFrenchV185(label);
    button.onclick = () => {
      try { commitOpeningEventV88({ type: 'freight', freight }, owner); closeHubDialogue(); renderAll(); toast('Fret scellé. Rejoignez la salle de briefing pour votre première sortie.'); }
      catch (error) { toast(error.message); }
    };
    choices.append(button);
  }
  hubDialogueUiV76.open({ initialFocus: state.phase === 'manifest' ? choices.firstElementChild : byId('hub-dialogue-continue') });
  return true;
}

function advanceOpeningDialogueV88() {
  const pending = pendingOpeningDialogV88;
  if (!pending || pending.phase !== 'signal') return false;
  try {
    if (saveSystem.data.openingV88?.phase !== pending.phase) throw new Error('Le relais a déjà été traité.');
    const state = commitOpeningEventV88({ type: 'signal-next', node: pending.node }, pending.owner);
    if (state.phase === 'signal') openOpeningDialogueV88();
    else { closeHubDialogue(); renderAll(); }
  } catch (error) { toast(error.message); }
  return true;
}

function handleOpeningActionV88(interaction) {
  if (interaction.action === 'opening:repair-cancelled') { toast('Réparation interrompue. Revenez au relais et restez immobile.'); return true; }
  if (!ownsTimelineV84(hubOwnerV84) || !hubEngine.running || hubEngine.openingContactV88()?.action !== interaction.action) return false;
  try {
    if (['opening:signal', 'opening:manifest'].includes(interaction.action)) return openOpeningDialogueV88();
    if (interaction.action === 'opening:ready') {
      // CIN-02 then CIN-03 (the descent) play once before the first boarding (bible §4, §56.11).
      if (saveSystem.data.portMeridienV90?.phase === 'pending') {
        const seenV188 = saveSystem.data.storyCampaignV188?.cinematicsSeen || [];
        if (!seenV188.includes('cin-02')) {
          void playStoryCinematicV188('cin-02').then(() => playStoryCinematicV188('cin-03')).then(() => boardPortMeridienV90()); return true;
        }
        if (!seenV188.includes('cin-03')) { void playStoryCinematicV188('cin-03').then(() => boardPortMeridienV90()); return true; }
        return boardPortMeridienV90();
      }
      return openHubDialogue({ ...interaction, action: 'navigate:operations' });
    }
    commitOpeningEventV88(interaction.phase);
    toast(getPlayerOpeningObjectiveV88(saveSystem.data.openingV88, saveSystem.data.onboardingV84)?.text || 'Prise de poste consignée.');
    return true;
  } catch (error) { hubEngine.openingRepairV88 = null; toast(error.message); return false; }
}

function boardPortMeridienV90() {
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || !hubEngine.running || standaloneContext) return false;
  const portPhase = saveSystem.data.shipPortV1?.phase;
  if ((portPhase && !['undocked', 'departed'].includes(portPhase))
    || !validateShipPortDepartureV87(saveSystem.data, { physical: { roomId: 'briefing' } }).ok) {
    toast('Départ suspendu : larguez le relais civil et terminez les transferts animaliers au hangar.');
    return false;
  }
  const current = saveSystem.data.portMeridienV90;
  const result = advancePortMeridienV90(current, 'board', {
    revision: current?.revision, openingPhase: saveSystem.data.openingV88?.phase,
    onboardingComplete: saveSystem.data.onboardingV84?.phase === 'complete',
    briefingContact: hubEngine.openingContactV88()?.phase === 'ready', freight: saveSystem.data.openingV88?.freight
  });
  if (!result.ok) return false;
  try {
    const candidate = clone(saveSystem.data);
    candidate.portMeridienV90 = result.state;
    Object.assign(candidate.hub, captureHubPoseV84());
    saveSystem.commit(candidate);
    hubEngine.stop(false); showView('hub');
    toast('Port-Méridien · le quai est encore habité. Le fret est à la rampe.');
    void playStagedBeatV188('beat-port-arrival').then(() => playStoryCinematicV188('cin-p3-wren')); return true;
  } catch (error) { toast(`Débarquement non enregistré : ${error.message}`); return false; }
}

function handlePortMeridienV90(interaction, owner = hubOwnerV84) {
  if (!ownsTimelineV84(owner) || activeView !== 'hub' || standaloneContext || creatorOwnerV84
    || !hubEngine.isPortMeridienV90() || !hubEngine.player?.alive) return false;
  const current = normalizePortMeridienV90(saveSystem.data.portMeridienV90);
  const runtime = hubEngine.capturePortMeridienV90();
  if (!current || !runtime || current.phase !== runtime.phase || current.revision !== runtime.revision
    || interaction.revision !== current.revision) return false;
  const action = interaction.action.slice(5);
  if (action === 'complete') {
    if (!hubEngine.running || !hubEngine.portContactV90()) return false;
    // colony-intro-doyenne (bible §6.2): Asha introduces Adèle Sarrazin, guided visit of the port, once.
    void playStoryCinematicV188('cin-doyenne').then(() => showView('operations')); return true;
  }
  if (action !== 'checkpoint' && !hubEngine.running) return false;
  const result = action === 'checkpoint' ? { ok: true, state: runtime } : advancePortMeridienV90(current, action, {
    revision: interaction.revision, openingPhase: saveSystem.data.openingV88?.phase,
    onboardingComplete: saveSystem.data.onboardingV84?.phase === 'complete', actor: hubEngine.player,
    taskSeconds: hubEngine.portTaskV90?.complete ? hubEngine.portTaskV90.elapsed : 0,
    civiliansX: runtime.civiliansX
  });
  if (!result.ok) return false;
  try {
    // One transaction owns position, task phase, group progress and the unique receipt. No repeatable reward.
    saveSystem.commit({ portMeridienV90: result.state });
    if (action !== 'checkpoint') hubEngine.setPortMeridienV90(saveSystem.data.portMeridienV90);
    if (action === 'report') { toast('Constat transmis : trois habitants secourus, balise automatique contradictoire.'); void playStagedBeatV188('beat-port-report'); }
    if (action === 'triage') void playStoryCinematicV188('cin-p3-ferro');
    return true;
  } catch (error) {
    toast(`Quai non enregistré : ${error.message} · E pour réessayer.`);
    return false;
  }
}

function openForgeContext() {
  forgeCampaignUIV161?.detach();
  refugeControllerV87.close();
  missionOwnerV78 = null;
  hubEngine.stop(false);
  engine.stop();
  bioforgeRuntimeV80.stop({ reason: 'forge-open' });
  if (typeof xenoTrialsUiV96 !== 'undefined') xenoTrialsUiV96?.close();
  forgePlaytest = null;
  if (!titleScreen.root.hidden) titleScreen.hide();
  standaloneContext = 'forge';
  document.documentElement.classList.add('forge-mode');
  showView('editor');
  byId('breadcrumb').textContent = 'DEVELOPER // FRONTIER FORGE';
  byId('view-title').textContent = 'Frontier Forge';
  byId('return-title').textContent = 'FERMER FRONTIER FORGE';
}

globalThis.addEventListener('pageshow', (event) => {
  // Browser Back can restore a frozen host whose audio was disposed at unload.
  if (event.persisted && standaloneContext === 'dlc') globalThis.location.reload();
});

function launchDlcExpedition(entry) {
  const previousContext = standaloneContext;
  standaloneContext = 'dlc';
  try {
    hubEngine.stop(false);
    engine.stop();
    bioforgeRuntimeV80.stop({ purge: false, reason: 'dlc-launch' });
    if (typeof xenoTrialsUiV96 !== 'undefined') xenoTrialsUiV96?.close();
    audio.setScene(null); audio.stopEffects(); audio.stopMusic(0);
    globalThis.location.assign(entry.href);
  } catch (error) {
    standaloneContext = previousContext;
    audio.setScene('menu');
    throw error;
  }
}

// Alien: Blackout (RM-7): the reviewed standalone page, framed by a return bar; its save stays its own.
const BLACKOUT_EXPEDITION_V188 = Object.freeze({ id: 'alien-blackout', href: '/dlc/alien-blackout/expedition.html' });

function launchTitleDlcV188(entry, label, button) {
  if (!entry) return false;
  // Owner decisions 2026-12-06 (RM-5-b-2, RM-7-b): a pinned expedition page opens in the host frame, which says it in
  // the universe's voice and in the game's language (src/dlc-voice-v188.js); its bytes and its save are unchanged.
  entry = framedExpeditionEntryV188(entry);
  try {
    launchDlcExpedition(entry);
    return true;
  } catch {
    titleScreen.liveStatus.textContent = currentLanguageV185() === 'en'
      ? `${label} could not be opened. Please try again.`
      : `${label} ne peut pas être ouvert. Réessayez.`;
    titleScreen.scheduleFocus(button, titleScreen.state);
    return false;
  }
}

function showTitleScreen() {
  disposePlayerAppearancePreviewV126();
  refugeControllerV87.close();
  closeHubDialogue({ resume: false, restoreFocus: false });
  closeHubStation({ resume: false });
  if (missionArchiveOverlayV68?.openState) missionArchiveOverlayV68.close({ resume: false, restoreFocus: false });
  if (archiveRelayReaderV122?.openState) archiveRelayReaderV122.close({ resume: false, restoreFocus: false });
  hubEngine.stop(false);
  engine.stop();
  bioforgeRuntimeV80.stop({ reason: 'title-return' });
  if (typeof xenoTrialsUiV96 !== 'undefined') xenoTrialsUiV96?.close();
  destroyMissionInsertionUiV62();
  forgePlaytest = null;
  standaloneContext = null;
  document.documentElement.classList.remove('hub-mode', 'mission-mode', 'bioforge-mode', 'forge-mode');
  byId('return-title').textContent = tV185('top.menu', 'MENU PRINCIPAL');
  byId('retreat-mission').textContent = 'BATTRE EN RETRAITE';
  titleScreen.show();
  voyageUiV188.renderTitleOrbit(); // V188 spec 015: the orbited world behind the title, from the last save
  audio.setScene('menu');
}

function renderClock() {
  const { day, hour } = saveSystem.data.clock;
  const hours = Math.floor(hour);
  const minutes = Math.floor((hour % 1) * 60);
  // Day prefix follows the language (title screen: "J01" / "D01").
  byId('clock').textContent = `${currentLanguageV185() === 'en' ? 'D' : 'J'}${String(day).padStart(2, '0')} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  // IF-12 (owner decision 2026-12-05): no version number on the player screen (it stays in build-info and the dev tools).
  byId('save-state').textContent = `Profil ${saveSystem.profile} · ${number(saveSystem.data.statistics.campaigns)} opérations · ${cloudUiV119?.sync ? (cloudUiV119.sync.state(saveSystem.profile) === 'local' ? 'LOCAL' : cloudUiV119.sync.state(saveSystem.profile) === 'synced' ? 'SYNC OK' : cloudUiV119.sync.state(saveSystem.profile) === 'offline' ? 'HORS LIGNE' : cloudUiV119.sync.state(saveSystem.profile) === 'conflict' ? 'CONFLIT' : 'CLOUD À VÉRIFIER') : 'LOCAL'}`;
}

function renderCommand() {
  const resources = saveSystem.data.galaxy.resources;
  const systems = saveSystem.data.hub.systems;
  byId('release-counts').innerHTML = commandMetricsV110(saveSystem.data)
    .map(([label, value]) => `<div class="metric"><b>${escapeHtml(value)}</b><span>${label}</span></div>`).join('');
  byId('strategy-resources').innerHTML = [
    ['CR', resources.credits], ['ALLIAGE', resources.alloy], ['CARBURANT', resources.fuel], ['MÉD', resources.medical],
    ['R&D', resources.research], ['PATHOGÈNE', resources.pathogen], ['RAVIT.', systems.supplies], ['ÉNERGIE', systems.power]
  ].map(([label, value]) => `<span><b>${number(value)}</b>${label}</span>`).join('');
  // V188 owner decision 2026-11-23 (P-1): the Command table says where supplies are earned.
  let supplySourcesV188 = byId('supply-sources-v188');
  if (!supplySourcesV188) {
    supplySourcesV188 = Object.assign(document.createElement('p'), { id: 'supply-sources-v188', className: 'hint' });
    byId('strategy-resources').after(supplySourcesV188);
  }
  supplySourcesV188.textContent = colonySupplySourcesTextV188(document.documentElement.lang);
  // V188 owner decision 2026-11-23, round 4 (P-6): and where fuel is earned.
  let fuelSourcesV188 = byId('fuel-sources-v188');
  if (!fuelSourcesV188) {
    fuelSourcesV188 = Object.assign(document.createElement('p'), { id: 'fuel-sources-v188', className: 'hint' });
    supplySourcesV188.after(fuelSourcesV188);
  }
  fuelSourcesV188.textContent = missionFuelSourcesTextV188(document.documentElement.lang);
  byId('squad-summary').innerHTML = `${meter('MORAL', systems.morale)}${meter('QUARANTAINE', systems.quarantine)}${meter('COQUE', systems.hull)}<p class="detail-copy">${saveSystem.data.strategy.selectedCrewIds.length}/${MAX_SQUAD_SIZE} affectés · ${saveSystem.data.memorial.length} au mémorial</p>${squadSummaryNoteV188()}`;
  const crisis = saveSystem.data.hub.activeCrisis;
  byId('crisis-summary').innerHTML = crisis && !crisis.resolved
    ? `<span class="chip danger">INCIDENT ${escapeHtml(crisis.kind).toUpperCase()}</span><h3>Pont ${crisis.deck + 1} · ${escapeHtml(crisis.roomId)}</h3><p>${crisis.count} menaces doivent être combattues dans le niveau du Tantalus.</p><button class="button primary" data-open-hub>INTERVENIR À PIED</button>`
    : '<span class="chip success">AUCUNE CRISE ACTIVE</span><p>La simulation continue à chaque action, trajet et récupération.</p>';
  // V188 (bible §13.2): messages received late during and after a jump, newest first, before the strategic alerts.
  const langV188 = document.documentElement.lang === 'en' ? 'en' : 'fr';
  const lateV188 = travelMessagesListV188(saveSystem.data, langV188, id => WORLDS.find(world => world.id === id)?.name || id, 4)
    .map(message => `<article class="alert-item travel-message-v188" data-travel-message-v188="${escapeHtml(message.kind)}"><span>${escapeHtml(message.label)}</span><div><strong>${escapeHtml(message.from)}</strong><p>${escapeHtml(message.body)}${message.kind === 'colony' && ageingLineV188(saveSystem.data, 'colony', langV188) ? ` ${escapeHtml(ageingLineV188(saveSystem.data, 'colony', langV188))}` : ''}</p></div></article>`).join('');
  byId('frontier-alerts').innerHTML = lateV188 + (saveSystem.data.galaxy.alerts || []).slice(0, 6).map((alert) => `<article class="alert-item"><span>${escapeHtml(alert.severity || 'info')}</span><div><strong>${escapeHtml(alert.type || 'signal')}</strong><p>${escapeHtml(alert.message || '')}</p></div></article>`).join('') || '<p class="detail-copy">Aucune alerte stratégique.</p>';
  renderCommandMissionsV110();
}

const COLONY_REASONS_V188 = {
  fr: { locked: 'Ouvre après l’Acte II.', 'operation-active': 'Pas pendant une mission.', 'awaiting-validation': 'Attend une opération réussie sur Cocyte.', 'awaiting-local': 'Attend une mission locale réussie à Port-Méridien.',
    'population-limit': 'Trop de chantiers actifs pour la population ramenée.', resources: 'Ressources insuffisantes.', complete: 'Terminé.' },
  en: { locked: 'Opens after Act II.', 'operation-active': 'Not during a mission.', 'awaiting-validation': 'Awaits a successful operation on Cocyte.', 'awaiting-local': 'Awaits a successful local mission at Port-Méridien.',
    'population-limit': 'Too many active sites for the people brought back.', resources: 'Not enough resources.', complete: 'Complete.' }
};
// V188 (bible §6.3): Port-Méridien reconstruction table at the briefing table.
function renderColonyReconstructionV188() {
  const host = byId('colony-reconstruction-v188'); if (!host) return;
  renderOriginFileV188();
  const en = document.documentElement.lang === 'en', lang = en ? 'en' : 'fr', snapshot = colonySnapshotV188(saveSystem.data, lang);
  const title = document.createElement('h4');
  title.textContent = `${en ? 'PORT-MÉRIDIEN RECONSTRUCTION' : 'RECONSTRUCTION DE PORT-MÉRIDIEN'} · ${COLONY_TIERS_V188.find(tier => tier.id === (colonyLifeSnapshotV188(saveSystem.data, lang).free ? 'free' : snapshot.tier)).label[lang].toUpperCase()}`;
  const missionsV188 = colonyMissionsPanelPartsV188(lang);
  if (!snapshot.open) { const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = COLONY_REASONS_V188[lang].locked; host.replaceChildren(title, hint, ...missionsV188); return; }
  const info = document.createElement('p'); info.className = 'hint';
  // V188 owner decision LC-2 (2026-11-28): the night's losses are said and taken from the population.
  const lossesV188 = snapshot.nightLosses ? (en ? ` · lost during the night: ${snapshot.nightLosses} · population ${snapshot.population}` : ` · perdus pendant la nuit : ${snapshot.nightLosses} · population ${snapshot.population}`) : '';
  info.textContent = (en ? `Active sites ${snapshot.active}/${snapshot.activeLimit} · people brought back: ${snapshot.rescued}` : `Chantiers actifs ${snapshot.active}/${snapshot.activeLimit} · personnes ramenées : ${snapshot.rescued}`) + lossesV188;
  const list = document.createElement('ul');
  for (const entry of snapshot.sites) {
    const item = document.createElement('li'), label = document.createElement('span');
    label.textContent = `${entry.criterion} · ${'■'.repeat(entry.validated)}${'▣'.repeat(entry.invested - entry.validated)}${'□'.repeat(3 - entry.invested)} ${entry.current || ''}`;
    item.append(label);
    if (entry.next || entry.pending) {
      // Player-facing resource names, never the save keys (credits, alloy…).
      const cost = entry.next ? formatCost(entry.next.cost) : '';
      // A pending site names the level already paid for, not the following one.
      const button = Object.assign(document.createElement('button'), { type: 'button', className: 'button compact',
        textContent: entry.pending ? `${en ? 'AWAITING' : 'EN ATTENTE'} · ${entry.pendingLabel}`
          : `${en ? 'BUILD' : 'LANCER'} · ${entry.next.label} (${cost} · ${entry.next.hours} h)` });
      button.disabled = entry.pending;
      if (entry.pending) button.title = COLONY_REASONS_V188[lang][colonyMissionsSnapshotV188(saveSystem.data, lang).localValidation ? 'awaiting-local' : 'awaiting-validation'];
      button.onclick = () => {
        try {
          const candidate = clone(saveSystem.data), result = investColonySiteV188(candidate, entry.id);
          if (!result.ok) { audio.cue('panel-refused'); toast(COLONY_REASONS_V188[lang][result.reason] || result.reason); return; }
          audio.cue('panel-site');
          const localV188 = colonyMissionsSnapshotV188(candidate, lang).localValidation;
          saveSystem.commit(candidate); renderAll(); toast(localV188 ? (en ? 'Site work started; a local mission at Port-Méridien will validate it.' : 'Chantier lancé ; une mission locale réussie à Port-Méridien le validera.')
            : (en ? 'Site work started; an operation on Cocyte will validate it.' : 'Chantier lancé ; une opération réussie sur Cocyte le validera.'));
        } catch (error) { toast(error.message); }
      };
      item.append(button);
    }
    list.append(item);
  }
  host.replaceChildren(title, info, list, ...colonyLifePartsV188(lang), ...missionsV188);
}
// Spec 019 (bible §43.3, §6.3): the port's call and its answers, what the earlier ones became, the first free convoy.
function colonyLifePartsV188(lang) {
  const life = colonyLifeSnapshotV188(saveSystem.data, lang), parts = [];
  if (!life.pending && !life.past.length && !life.convoyDue && !life.convoyDone) return parts;
  const add = (tag, text, className = 'hint') => { const node = Object.assign(document.createElement(tag), { textContent: text }); if (className) node.className = className; parts.push(node); return node; };
  const say = (title, text) => openContentSceneDialogV188({ language: lang, title, text, options: [{ id: 'close', label: COLONY_CONVOY_TEXT_V188.close[lang] }], onChoose: () => null });
  const button = (label, onClick) => { const node = add('button', label, 'button compact'); node.type = 'button'; node.style.whiteSpace = 'normal'; node.onclick = onClick; return node; };
  add('h5', life.title, '');
  if (life.pending) {
    add('p', life.pending.title, 'eyebrow'); add('p', life.pending.text, 'detail-copy').dataset.colonyEventV188 = life.pending.id;
    for (const option of life.pending.options) {
      const node = button(option.label, () => { const result = commitCandidateV188(candidate => answerColonyEventV188(candidate, option.id) || false); if (result) say(life.pending.title, result.said[lang]); });
      node.dataset.colonyAnswerV188 = option.id; node.disabled = option.blocked;
    }
  }
  if (life.convoyDue) button(COLONY_CONVOY_TEXT_V188.button[lang], () => { if (commitCandidateV188(welcomeColonyConvoyV188)) say(COLONY_CONVOY_TEXT_V188.title[lang], COLONY_CONVOY_TEXT_V188.body[lang]); }).dataset.colonyConvoyV188 = 'true';
  if (life.convoyDone) add('p', `■ ${COLONY_CONVOY_TEXT_V188.title[lang]}`);
  for (const line of life.past) add('p', line).dataset.colonyPastV188 = 'true';
  return parts;
}
// Spec 019 (bible §2.4.3): the redacted file of origin 20, under the colony table.
function renderOriginFileV188() {
  const table = byId('colony-reconstruction-v188'); if (!table) return;
  let host = byId('origin-file-v188');
  if (!host) { host = Object.assign(document.createElement('div'), { id: 'origin-file-v188' }); table.after(host); }
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr', file = originFileSnapshotV188(saveSystem.data, lang);
  if (!file) { host.replaceChildren(); return; }
  const list = document.createElement('ul');
  for (const row of file.rows) { const item = Object.assign(document.createElement('li'), { textContent: `${row.done ? '■' : '□'} ${row.text}` }); item.dataset.held = String(row.done); list.append(item); }
  const parts = [Object.assign(document.createElement('h4'), { textContent: file.title }), list];
  if (file.chosen || file.prompt) parts.push(Object.assign(document.createElement('p'), { className: 'detail-copy', textContent: file.chosen || file.prompt }));
  for (const option of file.options) {
    const node = Object.assign(document.createElement('button'), { type: 'button', className: 'button compact', textContent: option.label });
    node.dataset.originFileV188 = option.id; node.onclick = () => commitCandidateV188(candidate => chooseOriginFileV188(candidate, option.id)); parts.push(node);
  }
  host.replaceChildren(...parts);
}
// V188 colony lot (bible §6.2): the colony missions, their effects and the decisions, on the same table.
function colonyMissionsPanelPartsV188(lang) {
  const en = lang === 'en', snapshot = colonyMissionsSnapshotV188(saveSystem.data, lang), parts = [];
  const heading = (text) => { const node = document.createElement('h5'); node.textContent = text; parts.push(node); };
  const siteName = id => colonySnapshotV188(saveSystem.data, lang).sites.find(entry => entry.id === id)?.criterion || id;
  const list = (rows, extra = () => '') => {
    const node = document.createElement('ul');
    for (const row of rows) {
      const item = document.createElement('li'); item.dataset.held = String(row.done); item.dataset.colonyMissionV188 = row.id;
      item.textContent = `${row.done ? '■' : row.lock ? '□' : '▣'} ${row.name}${row.site ? ` · ${siteName(row.site)}` : ''}${extra(row)}${row.lockText ? ` — ${row.lockText}` : ''}`;
      node.append(item);
    }
    parts.push(node);
  };
  heading(en ? 'PORT-MÉRIDIEN MISSIONS' : 'MISSIONS DE PORT-MÉRIDIEN');
  list(snapshot.main, row => row.id === 'colony-c4' && snapshot.c4 ? ` · ${COLONY_DECISION_TEXT_V188.c4.options[snapshot.c4][lang]}` : '');
  heading(en ? 'SIDE MISSIONS' : 'ANNEXES');
  list(snapshot.sides, row => (row.giver ? ` · ${row.giver}` : '') + (row.id === 'colony-a-crucible' && snapshot.grue ? ` · ${COLONY_DECISION_TEXT_V188.grue.options[snapshot.grue][lang]}` : ''));
  heading(en ? 'LOCAL CONTRACTS (REPEATABLE)' : 'CONTRATS LOCAUX (REJOUABLES)');
  list(snapshot.contracts.map(row => ({ ...row, done: row.count > 0 })), row => ` · ×${row.count}${pressingMarkV188(saveSystem.data, row.id, lang)}`);
  const hint = document.createElement('p'); hint.className = 'hint'; hint.dataset.colonyEffectsV188 = 'true';
  const walls = snapshot.wallsBonus;
  hint.textContent = `${snapshot.localValidation ? (en ? 'Site levels are validated by local missions.' : 'Les niveaux des chantiers sont validés par les missions locales.') : (en ? 'Until C1, any successful operation on Cocyte validates a level.' : 'Jusqu’à C1, toute opération réussie sur Cocyte valide un niveau.')}`
    + ` ${en ? 'Volunteers from quests and missions' : 'Volontaires des quêtes et missions'} : +${snapshot.population}.`
    + ` C5 : ${walls.level ? `${en ? 'walls level' : 'murs niveau'} ${walls.level}${walls.ammo ? `, +${walls.ammo} ${en ? 'ammunition' : 'munitions'}` : ''}${walls.armour ? `, ${en ? 'armour' : 'blindage'} ${walls.armour}` : ''}` : (en ? 'no rebuilt wall' : 'aucun mur reconstruit')}.`
    + (snapshot.wren ? ` ${en ? 'Wren’s testimony is in the QZ17 file.' : 'Le témoignage de Wren est au dossier QZ17.'}` : '');
  parts.push(hint);
  return parts;
}
// V188 spec 005 (bible §7.2): Asphodèle station front at the briefing table.
function renderStationFrontV188() {
  const host = byId('station-front-v188'); if (!host) return;
  const en = document.documentElement.lang === 'en', snapshot = stationSnapshotV188(saveSystem.data, en ? 'en' : 'fr');
  const title = document.createElement('h4');
  title.textContent = `${en ? 'ASPHODÈLE STATION' : 'STATION ASPHODÈLE'} · ${snapshot.retaken ? (en ? 'RETAKEN' : 'REPRISE') : snapshot.open ? (en ? 'SILENT' : 'SILENCIEUSE') : (en ? 'OUT OF REACH' : 'HORS D’ATTEINTE')}`;
  if (!snapshot.open) { const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = stationLockTextV188('act-two', en ? 'en' : 'fr'); host.replaceChildren(title, hint); return; }
  const list = document.createElement('ul');
  const intro = document.createElement('li'); intro.dataset.held = String(snapshot.introHeard);
  intro.textContent = `${snapshot.introHeard ? '■' : '□'} ${en ? 'Six hours of silence (with Rook)' : 'Six heures de silence (avec Rook)'}`; list.append(intro);
  for (const step of snapshot.steps) {
    const item = document.createElement('li'); item.dataset.held = String(step.done);
    item.textContent = `${step.done ? '■' : step.id === snapshot.nextId ? '▣' : '□'} ${step.name}`; list.append(item);
  }
  const parts = [title, list];
  if (snapshot.cassiusLabel) { const line = document.createElement('p'); line.className = 'hint'; line.textContent = `CASSIUS · ${snapshot.cassiusLabel}`; parts.push(line); }
  const hubLineV188 = asphodeleHubSummaryV188(saveSystem.data, en ? 'en' : 'fr');
  if (hubLineV188) { const line = document.createElement('p'); line.className = 'hint'; line.dataset.asphodeleHubV188 = 'true'; line.textContent = hubLineV188; parts.push(line); }
  if (snapshot.hint) { const line = document.createElement('p'); line.className = 'hint'; line.textContent = snapshot.hint; parts.push(line); }
  const ivarssonV188 = addedIvarssonFrontV188(saveSystem.data, en ? 'en' : 'fr'); // MD-1 (k)
  if (ivarssonV188) { const line = document.createElement('p'); line.className = 'hint'; line.dataset.addedOutcomeV188 = 'station-a-ivarsson'; line.textContent = ivarssonV188; parts.push(line); }
  host.replaceChildren(...parts);
}
/** Owner decision MD-1 (2026-11-29): the Command panel « Suites des missions » lists each recorded outcome of the added missions and where it applies. */
function renderAddedOutcomesPanelV188() {
  const host = byId('added-outcomes-v188'); if (!host) return;
  const en = document.documentElement.lang === 'en', lines = addedOutcomeLinesV188(saveSystem.data, en ? 'en' : 'fr');
  host.hidden = !lines.length;
  const title = document.createElement('h4'); title.textContent = en ? 'MISSION AFTERMATH' : 'SUITES DES MISSIONS';
  const list = document.createElement('ul');
  for (const line of lines) { const item = document.createElement('li'); item.dataset.held = 'true'; item.dataset.addedOutcomeV188 = line.id; item.textContent = `■ ${line.text}`; list.append(item); }
  host.replaceChildren(title, list);
}
// V188 spec 011 (bible §14): « La Saison des Reines » at the briefing table.
// V188 spec 015: the days of the same jump follow the distance from the current orbit.
const queensJumpDaysV188 = (worldId = QUEENS_NACRE_WORLD_ID_V188) => jumpDaysBetweenV188(getShipWorldIdV116(saveSystem.data), worldId);
function queensJumpFuelV188(worldId = QUEENS_NACRE_WORLD_ID_V188) {
  const world = WORLDS.find(entry => entry.id === worldId);
  return world ? getJumpReadinessV115(saveSystem.data, world, WORLDS).fuel : null;
}
function renderQueensPanelV188() {
  const host = byId('side-campaign-queens-v188'); if (!host) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  const snapshot = queensSnapshotV188(saveSystem.data, lang, { fuel: queensJumpFuelV188(), days: queensJumpDaysV188(),
    fuelByWorld: Object.fromEntries(QUEENS_ARCS_V188.map(arc => [arc.worldId, queensJumpFuelV188(arc.worldId)])),
    daysByWorld: Object.fromEntries(QUEENS_ARCS_V188.map(arc => [arc.worldId, queensJumpDaysV188(arc.worldId)])),
    bestiaryUnlocked: crewQuestDoneV188(saveSystem.data, 'ship-q-harlow') });
  const title = document.createElement('h4'); title.textContent = `${snapshot.heading} · ${snapshot.statusLabel.toUpperCase()}`;
  const parts = [title], hint = text => { const line = document.createElement('p'); line.className = 'hint'; line.textContent = text; parts.push(line); return line; };
  host.dataset.queensStatusV188 = snapshot.status;
  host.dataset.queensArcV188 = String(snapshot.currentArc);
  if (snapshot.status === 'locked') { hint(snapshot.hint); host.replaceChildren(...parts); return; }
  if (snapshot.callPending) {
    hint(lang === 'en' ? 'A call from Nacre-7 is waiting for an answer.' : 'Un appel de Nacre-7 attend une réponse.');
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'button compact', textContent: lang === 'en' ? 'READ THE CALL' : 'LIRE L’APPEL' });
    button.dataset.queensCallV188 = 'open'; button.addEventListener('click', () => openQueensCallDialogV188()); parts.push(button);
    host.replaceChildren(...parts); return;
  }
  // One block per arc that has opened: a finished arc keeps its title only, the current one shows its steps.
  for (const view of snapshot.arcs.filter(entry => entry.open)) {
    const arc = document.createElement('p'); arc.className = 'eyebrow'; arc.dataset.queensArcTitleV188 = String(view.arc);
    arc.textContent = view.complete && view.arc !== snapshot.currentArc ? `■ ${view.title} — ${snapshot.doneLabel}` : view.title; parts.push(arc);
    if (view.arc !== snapshot.currentArc) continue;
    const list = document.createElement('ul');
    for (const step of view.steps) {
      const item = document.createElement('li'); item.dataset.held = String(step.done); item.dataset.queensStepV188 = step.id;
      item.textContent = `${step.done ? '■' : step.id === view.nextId ? '▣' : '□'} ${step.label} · ${step.name}`; list.append(item);
    }
    parts.push(list);
    const sides = document.createElement('ul');
    for (const step of view.sides) {
      const item = document.createElement('li'); item.dataset.held = String(step.done);
      item.textContent = `${step.done ? '■' : '□'} ${snapshot.sideLabel} · ${step.name}`; sides.append(item);
    }
    parts.push(sides);
    if (view.contracts.some(entry => entry.count)) hint(`${snapshot.contractsLabel} : ${view.contracts.filter(entry => entry.count).map(entry => `${entry.name} ×${entry.count}`).join(', ')}`);
    if (view.orbit) hint(view.orbit).dataset.queensOrbitV188 = 'true';
    if (view.blockedHint) hint(view.blockedHint);
  }
  for (const note of snapshot.notes) hint(note).dataset.queensNoteV188 = 'true';
  for (const later of snapshot.later) hint(later);
  if (snapshot.bestiary.length) {
    const heading = document.createElement('p'); heading.className = 'eyebrow'; heading.textContent = snapshot.bestiaryLabel; parts.push(heading);
    const list = document.createElement('ul'); list.dataset.queensBestiaryV188 = 'true';
    for (const entry of snapshot.bestiary) { const item = document.createElement('li'); item.textContent = `${entry.name} — ${entry.text}`; list.append(item); }
    parts.push(list);
  }
  // §14.10: what the finished campaign leaves for the others.
  const rewards = campaignRewardsSnapshotV188(saveSystem.data, lang);
  if (rewards) {
    const heading = document.createElement('p'); heading.className = 'eyebrow'; heading.textContent = rewards.title; parts.push(heading);
    for (const line of rewards.lines) hint(line).dataset.campaignRewardV188 = 'true';
    const label = document.createElement('label'), suit = Object.assign(document.createElement('input'), { type: 'checkbox', checked: rewards.worn, disabled: Boolean(saveSystem.data.strategy.currentOperation) });
    suit.dataset.hadalSuitV188 = 'true'; suit.onchange = () => { if (!commitCandidateV188(candidate => wearHadalSuitV188(candidate, suit.checked))) suit.checked = rewards.worn; };
    label.append(suit, ` ${rewards.wearLabel}`); Object.assign(label.style, { display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px' }); Object.assign(suit.style, { flex: 'none', minWidth: '0', width: '20px', height: '20px', margin: '0' }); parts.push(label);
  }
  host.replaceChildren(...parts);
}
const SCREEN_PAIRS_V188 = [['E : MONTER', 'E: CLIMB'], ['E : DESCENDRE', 'E: GO DOWN'], ['E : PARLER À INEZ HARLOW', 'E: TALK TO INEZ HARLOW'], ['E : PARLER À BISHOP-9', 'E: TALK TO BISHOP-9'],
  ['INEZ HARLOW : « D’ici, on en apprend plus en dix secondes qu’en dix rapports. »', 'INEZ HARLOW: “You learn more from here in ten seconds than from ten reports.”'],
  ['INEZ HARLOW : « Il n’a jamais regardé la porte. Il regardait la vitre. Nous. »', 'INEZ HARLOW: “It never looked at the door. It was looking at the glass. At us.”'],
  ['BISHOP-9 : « Vitrage intact, pression stable. Vous pouvez approcher sans risque. »', 'BISHOP-9: “Glass intact, pressure stable. You may come closer safely.”'],
  ['BISHOP-9 : « Cellule stérile. Je préfère le vérifier deux fois. »', 'BISHOP-9: “Cell sterile. I prefer to check twice.”'],
  ['PURGE CONFIRMÉE · D : SAS DE SORTIE · E À L’ÉCHELLE : GALERIE', 'PURGE CONFIRMED · D: EXIT AIRLOCK · E AT THE LADDER: GALLERY'],
  ['APPARENCE', 'APPEARANCE'], ['ALERTE DE PONT · CONFINEMENT', 'DECK ALERT · CONTAINMENT'], ...[1, 2, 3, 4, 5].map(n => [`ALERTE · PONT ${n}`, `ALERT · DECK ${n}`]), ...Array.from({ length: 12 }, (_, i) => [`COÛT ACTIF UNITAIRE ${i + 1}/12`, `UNIT ACTIVE COST ${i + 1}/12`]), ...Array.from({ length: 12 }, (_, i) => [`MAX SIMULTANÉ ${i + 1}/12`, `MAX SIMULTANEOUS ${i + 1}/12`]), ['BUDGET ACTIF 12', 'ACTIVE BUDGET 12'], ['ACCESSIBLE À BORD', 'ON BOARD'], ['Le vaisseau et ses annexes : infirmerie, armurerie, serre, quartiers, ateliers et hangar.', 'The ship and her annexes: infirmary, armoury, greenhouse, quarters, workshops and hangar.'], ['Laboratoire de simulation à bord : choisissez une créature et son nombre, imprimez, combattez, purgez.', 'Shipboard simulation laboratory: pick a creature and its number, print, fight, purge.'], ['ARGOS // INITIALISATION', 'ARGOS // INITIALISING'], ['INDISPONIBLE', 'UNAVAILABLE'], ['JOUABLES', 'PLAYABLE'], ['Opération indisponible.', 'Operation unavailable.'], ['OPÉRATIONS', 'OPERATIONS'], ['USS TANTALUS // DOSSIERS SPÉCIAUX', 'USS TANTALUS // SPECIAL FILES'], ['Opérations spéciales', 'Special operations'], ['Missions hors campagne et services de bord. Une seule opération peut être engagée à la fois.', 'Missions outside the campaign and shipboard services. Only one operation can be under way at a time.'], ['SAUVEGARDE // ACCESSIBILITÉ', 'SAVE // ACCESSIBILITY']];
registerCatalogPairsV188([...SCREEN_PAIRS_V188, ...PLAYER_BRIEF_PAIRS_V188, ...WORK_OUTFIT_PAIRS_V188, ...HIVE_CHAPTER_PAIRS_V188, ...SECONDARY_FIRE_PAIRS_V188, ...PLACED_MINE_PAIRS_V188, ...FLARE_PAIRS_V188, ...COSTUME_LOCKER_PAIRS_V188, ...WEAPON_LOT_D_PAIRS_V188, ...ANNEX_WORLD_PAIRS_V188, ...annexMissionPairsV188(), ...worldMissionPairsV188()]);
const annexUiV188 = createAnnexCampaignsUiV188({ save: () => saveSystem.data, language: () => document.documentElement.lang, commitCandidate: mutate => commitCandidateV188(mutate),
  openDialog: openContentSceneDialogV188, playCinematic: (id, options) => playStoryCinematicV188(id, options), pushMessage: pushCampaignTravelMessageV188, createCrisis: createForcedHubCrisisV188,
  fuelTo: worldId => queensJumpFuelV188(worldId), daysTo: worldId => queensJumpDaysV188(worldId), toast, renderAll: () => renderAll(), afterClose: () => markStoryDebriefOnViewV188(),
  briefingVisible: () => ['operations', 'command'].includes(activeView), busy: () => Boolean(document.querySelector('.content-scene-v188') || cinematicPlayerV188.active) });
const queensSceneLoaderV188 = new QueensSceneLoaderV188();
let queensSceneOpenV188 = false;
function openQueensCallDialogV188() {
  if (queensSceneOpenV188 || document.querySelector('.content-scene-v188') || !queensCallPendingV188(saveSystem.data)) return false;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  queensSceneOpenV188 = true;
  const scene = openContentSceneDialogV188({ language: lang, loader: queensSceneLoaderV188, slot: QUEENS_CALL_DIALOG_V188.slot, title: QUEENS_CALL_DIALOG_V188.title[lang],
    text: queensCallTextV188(saveSystem.data, lang, { fuel: queensJumpFuelV188(), days: queensJumpDaysV188() }),
    options: [{ id: 'accept', label: QUEENS_CALL_DIALOG_V188.options.accept[lang] }, { id: 'later', label: QUEENS_CALL_DIALOG_V188.options.later[lang] }],
    onChoose: (choice) => {
      if (choice !== 'accept') return null;
      return commitCandidateV188(candidate => acceptQueensCallV188(candidate) ? true : false)
        ? { text: QUEENS_CALL_DIALOG_V188.accepted[lang], options: [{ id: 'close', label: lang === 'en' ? 'CLOSE' : 'FERMER' }] } : null;
    },
    onClose: () => { queensSceneOpenV188 = false; renderAll(); } });
  const paragraph = scene?.dialog?.querySelector('p'); if (paragraph) paragraph.style.whiteSpace = 'pre-line';
  return true;
}
/** Briefing table: true when the campaign took the view (call, cinematic, return scene, choice or debrief). */
function queensOnViewV188() {
  if (queensSceneOpenV188 || document.querySelector('.content-scene-v188') || cinematicPlayerV188.active) return true;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  // The call (§13.3 step 1): recorded once, filed in the alert journal with its delay, then CQ-01 and the briefing.
  if (queensCallDueV188(saveSystem.data)) {
    const received = commitCandidateV188(candidate => {
      const message = receiveQueensCallV188(candidate, { relayRoomReady: asphodeleRelayReadyV188(candidate) });
      if (!message) return false;
      pushCampaignTravelMessageV188(candidate, message); return true;
    });
    if (!received) return false;
    queensSceneOpenV188 = true;
    void playStoryCinematicV188(QUEENS_CALL_CINEMATIC_V188).then(() => { queensSceneOpenV188 = false; if (['operations', 'command'].includes(activeView)) openQueensCallDialogV188(); });
    return true;
  }
  // Routes of the arcs already open (a save made before Arc 2 and Arc 3 existed), and the seized egg's
  // crisis: started here when the jump could not start it, kept coherent with the hub after a reload.
  if (queensCampaignUpkeepDueV188(saveSystem.data)) commitCandidateV188(candidate => {
    const routes = syncQueensRoutesV188(candidate);
    const crisis = queensEggCrisisDueV188(candidate) ? Boolean(startQueensEggCrisisV188(candidate, createForcedHubCrisisV188))
      : Boolean(reconcileQueensEggCrisisV188(candidate, createForcedHubCrisisV188));
    return routes || crisis;
  });
  const sceneId = queensReturnSceneDueV188(saveSystem.data);
  if (sceneId) {
    if (!commitCandidateV188(candidate => markQueensSceneSeenV188(candidate, sceneId))) return true;
    const scene = queensSceneV188(saveSystem.data, sceneId, lang), cinematic = QUEENS_SCENE_CINEMATICS_V188[sceneId];
    queensSceneOpenV188 = true;
    // RM-1: a scene with pages (the seized egg's cycle) turns them with NEXT, then closes on the last one.
    const pages = Array.isArray(scene.pages) && scene.pages.length > 1 ? scene.pages : null;
    let pageIndexV188 = 0;
    const pageOptionsV188 = () => [pages && pageIndexV188 < pages.length - 1 ? { id: 'next', label: lang === 'en' ? 'NEXT' : 'SUITE' } : { id: 'continue', label: lang === 'en' ? 'CONTINUE' : 'CONTINUER' }];
    const open = () => openContentSceneDialogV188({ language: lang, loader: queensSceneLoaderV188, slot: scene.slot, title: scene.title, text: scene.text,
      options: pageOptionsV188(), onChoose: (choice) => {
        if (choice !== 'next' || !pages) return null;
        pageIndexV188 = Math.min(pages.length - 1, pageIndexV188 + 1);
        const page = pages[pageIndexV188];
        return { title: page.title, text: page.text, slot: page.slot, options: pageOptionsV188() };
      },
      onClose: () => { queensSceneOpenV188 = false; renderAll(); queueMicrotask(markStoryDebriefOnViewV188); } });
    if (cinematic) void playStoryCinematicV188(cinematic).then(open); else open();
    return true;
  }
  // §14.8: the royal egg of Rask (after 1.5), the live Praetorian (after « Un spécimen pour Inez »).
  const pendingChoice = queensPendingChoiceV188(saveSystem.data);
  if (pendingChoice) {
    const dialog = pendingChoice.dialog;
    queensSceneOpenV188 = true;
    openContentSceneDialogV188({ language: lang, loader: queensSceneLoaderV188, slot: dialog.slot, title: dialog.title[lang],
      text: dialog.text[lang], options: pendingChoice.options.map(id => ({ id, label: dialog.options[id][lang] })),
      onChoose: (choice) => {
        if (choice === 'continue') return null;
        return commitCandidateV188(candidate => chooseQueensV188(candidate, pendingChoice.id, choice) ? true : false)
          ? { text: dialog.results[choice][lang], options: [{ id: 'continue', label: lang === 'en' ? 'CONTINUE' : 'CONTINUER' }] } : null;
      },
      onClose: () => { queensSceneOpenV188 = false; renderAll(); queueMicrotask(markStoryDebriefOnViewV188); } });
    return true;
  }
  // Debriefs: Arc 1, Arc 2, then the campaign's single ending nuanced by the choices.
  const debriefId = queensDebriefDueV188(saveSystem.data);
  if (debriefId) {
    if (!commitCandidateV188(candidate => markQueensSceneSeenV188(candidate, debriefId))) return true;
    const debrief = queensDebriefV188(saveSystem.data, debriefId, lang);
    queensSceneOpenV188 = true;
    const scene = openContentSceneDialogV188({ language: lang, loader: queensSceneLoaderV188, slot: debrief.slot, title: debrief.title, text: debrief.text,
      options: [{ id: 'continue', label: lang === 'en' ? 'CONTINUE' : 'CONTINUER' }], onChoose: () => null,
      onClose: () => { queensSceneOpenV188 = false; renderAll(); queueMicrotask(markStoryDebriefOnViewV188); } });
    const paragraph = scene?.dialog?.querySelector('p'); if (paragraph) paragraph.style.whiteSpace = 'pre-line';
    return true;
  }
  return false;
}
// V188 crew quests (bible §8.1, Q9): where to find each giver and how far the quest is.
function renderCrewQuestsPanelV188() {
  const host = byId('crew-quests-v188'); if (!host) return;
  const en = document.documentElement.lang === 'en', quests = crewQuestsSnapshotV188(saveSystem.data, en ? 'en' : 'fr');
  const title = document.createElement('h4'); title.textContent = en ? 'CREW QUESTS' : 'QUÊTES DE L’ÉQUIPAGE';
  const list = document.createElement('ul');
  const labels = en ? { done: 'done', active: 'in progress', offered: 'on offer', locked: 'later' } : { done: 'terminée', active: 'en cours', offered: 'proposée', locked: 'plus tard' };
  for (const quest of quests) {
    const item = document.createElement('li'); item.dataset.held = String(quest.status === 'done'); item.dataset.questStatusV188 = quest.status;
    item.textContent = `${quest.status === 'done' ? '■' : quest.status === 'active' ? '▣' : '□'} ${quest.giver} · ${quest.title} — ${labels[quest.status]}${quest.progress ? ` (${quest.progress})` : ''}${quest.status === 'offered' || quest.status === 'active' ? ` · ${quest.where}` : quest.status === 'locked' ? ` · ${quest.after}` : ''}`;
    list.append(item);
  }
  const parts = [title, list];
  for (const text of crewQuestNotesV188(saveSystem.data, en ? 'en' : 'fr')) { const note = document.createElement('p'); note.className = 'hint'; note.textContent = text; parts.push(note); }
  if (davidMemoryRestoredV188(saveSystem.data)) { const note = document.createElement('p'); note.className = 'hint'; note.textContent = en ? 'QZ17 file annex: DAVID-8R served at relay post QZ-9 (outside the count).' : 'Annexe au dossier QZ17 : DAVID-8R a servi au poste de relais QZ-9 (hors décompte).'; parts.push(note); }
  host.replaceChildren(...parts);
}
// Commits a candidate save; returns false (with a toast) when the write is refused.
/** A mission name in the chosen language (catalogue entry), before any prefix such as « ★ » is added. */
// V188 owner decision MC-1 (2026-11-29): the 206 former original archives read their annex name (display layer, ids and catalogue untouched).
bindAnnexMissionNamesV188(CAMPAIGNS, WORLDS);
const annexNameV188 = campaign => annexMissionNameV188(campaign, document.documentElement.lang);
/** Q-M9: the equipped weapon (last of the loadout, as the operation brief reads it) is an M56 on its harness. */
function hubSmartgunSightV188(weaponIds) {
  const weapon = WEAPONS.find((entry) => entry.id === (Array.isArray(weaponIds) ? weaponIds.at(-1) : null));
  try { return Boolean(weapon && smartgunHeadSightProfileV188(resolveHeldWeaponProfileV125(weapon))); } catch { return false; }
}
function missionNameV188(campaign) {
  const annex = annexNameV188(campaign); if (annex) return annex;
  const name = campaign?.name || '';
  return document.documentElement.lang === 'en' ? autoTranslateV185(name) : name;
}
function commitCandidateV188(mutate) {
  try { const candidate = clone(saveSystem.data); const result = mutate(candidate); if (result === false) return false; saveSystem.commit(candidate); renderAll(); return result ?? true; }
  catch (error) { toast(error.message); return false; }
}
let stationSceneOpenV188 = false;
// Spec 009 × spec 010: in S2, after the reactor restart, the level asks for the CASSIUS hearing. It opens over
// the paused mission; each exchange is committed at once (a retry resumes at the next directive). On close, the
// level learns the outcome (or that the hearing was suspended); the existing decision follows at Command.
function openStationCassiusHearingV188() {
  const id = STATION_CASSIUS_HEARING_ID_V188;
  if (document.querySelector('[data-confrontation-v188]')) return true;
  const concluded = confrontationOutcomeV188(saveSystem.data, id);
  if (concluded) { engine.resolveStationCassiusHearingV188?.(concluded); return true; }
  if (!confrontationStateV188(saveSystem.data, id) && !commitCandidateV188(candidate => startConfrontationV188(candidate, id))) { engine.resolveStationCassiusHearingV188?.(null); return true; }
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  const resume = activeView === 'play' && engine.running && !engine.paused;
  if (resume) engine.togglePause();
  const close = () => {
    if (resume && activeView === 'play' && engine.running && engine.paused) engine.togglePause();
    engine.resolveStationCassiusHearingV188?.(confrontationOutcomeV188(saveSystem.data, id));
  };
  const dialog = openConfrontationDialogV188({ language: lang,
    reducedMotion: Boolean(saveSystem.data.settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    getView: () => confrontationViewV188(saveSystem.data, id, lang),
    onMove: pieceId => { let move = null; commitCandidateV188(candidate => { move = playConfrontationMoveV188(candidate, id, pieceId); return move ? true : false; }); return move; },
    onClose: close });
  if (!dialog) close();
  return true;
}
function stationReturnOnViewV188() {
  if (stationSceneOpenV188 || document.querySelector('.content-scene-v188')) return true;
  if (playStationCinematicDueV188()) return true; // V188 spec 007: CIN-70 to CIN-72 come before the scene or the decision
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  if (cassiusChoicePendingV188(saveSystem.data)) {
    stationSceneOpenV188 = true;
    // Spec 010 wired in S2 (spec 009): the hearing's outcome only adds CASSIUS's last answer to the decision text.
    const hearing = confrontationOutcomeV188(saveSystem.data, STATION_CASSIUS_HEARING_ID_V188);
    const decisionText = hearing ? `${CASSIUS_DIALOG_V188.text[lang]}\n${CASSIUS_INTERROGATION_V188.endings[hearing][lang]}` : CASSIUS_DIALOG_V188.text[lang];
    openContentSceneDialogV188({ language: lang, slot: CASSIUS_DIALOG_V188.slot, title: CASSIUS_DIALOG_V188.title[lang], text: decisionText,
      options: CASSIUS_CHOICES_V188.map(id => ({ id, label: CASSIUS_DIALOG_V188.options[id][lang] })),
      onChoose: (choice) => {
        if (choice === 'continue') return null;
        const effect = commitCandidateV188(candidate => chooseCassiusV188(candidate, choice) ? true : false);
        return effect ? { text: CASSIUS_DIALOG_V188.results[choice][lang], options: [{ id: 'continue', label: lang === 'en' ? 'CONTINUE' : 'CONTINUER' }] } : null;
      },
      onClose: () => { stationSceneOpenV188 = false; queueMicrotask(markStoryDebriefOnViewV188); } });
    return true;
  }
  const sceneId = stationReturnSceneDueV188(saveSystem.data);
  if (!sceneId) return false;
  if (!commitCandidateV188(candidate => markStationSceneSeenV188(candidate, sceneId))) return true;
  const scene = STATION_SCENES_V188[sceneId];
  stationSceneOpenV188 = true;
  openContentSceneDialogV188({ language: lang, slot: scene.slot, title: scene.title[lang], text: scene.text[lang],
    options: [{ id: 'continue', label: lang === 'en' ? 'CONTINUE' : 'CONTINUER' }], onChoose: () => null,
    onClose: () => { stationSceneOpenV188 = false; } });
  return true;
}
// V188 colony lot (bible §6.2): the colony decisions come first (they cannot be dismissed), then each return scene once.
let colonySceneOpenV188 = false;
function colonyReturnOnViewV188() {
  if (colonySceneOpenV188 || stationSceneOpenV188 || document.querySelector('.content-scene-v188')) return colonySceneOpenV188;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  const next = { id: 'continue', label: lang === 'en' ? 'CONTINUE' : 'CONTINUER' };
  const decision = colonyC4DecisionPendingV188(saveSystem.data) ? 'c4' : colonyGrueDecisionPendingV188(saveSystem.data) ? 'grue' : null;
  // The return scene of the decision's mission is read first; the decision follows in the same dialog.
  const sceneId = colonyReturnSceneDueV188(saveSystem.data);
  if (!decision && !sceneId) return false;
  const decisionView = () => {
    const text = COLONY_DECISION_TEXT_V188[decision];
    const options = (decision === 'c4' ? colonyC4OptionsV188(saveSystem.data) : COLONY_GRUE_CHOICES_V188).map(id => ({ id, label: text.options[id][lang] }));
    return { title: text.title[lang], text: text.text[lang], options };
  };
  let scene = sceneId ? COLONY_SCENES_V188[sceneId] : null;
  if (sceneId && !commitCandidateV188(candidate => markColonySceneSeenV188(candidate, sceneId))) return true;
  const first = scene ? { title: scene.title[lang], text: scene.text[lang], options: [next] } : decisionView();
  colonySceneOpenV188 = true;
  openContentSceneDialogV188({ language: lang, slot: scene?.slot || (decision === 'c4' ? 'colony-cult' : 'colony-quay-warehouse'), ...first,
    onChoose: (id) => {
      if (id === 'continue') return decision && (decision === 'c4' ? colonyC4DecisionPendingV188(saveSystem.data) : colonyGrueDecisionPendingV188(saveSystem.data)) ? decisionView() : null;
      if (id === 'close') return null;
      const effect = commitCandidateV188(candidate => (decision === 'c4' ? chooseColonyC4V188(candidate, id) : chooseColonyGrueV188(candidate, id)) ? true : false);
      return effect ? { text: COLONY_DECISION_TEXT_V188[decision].results[id][lang], options: [{ id: 'close', label: lang === 'en' ? 'CLOSE' : 'FERMER' }] } : null;
    },
    onClose: () => { colonySceneOpenV188 = false; renderAll(); queueMicrotask(markStoryDebriefOnViewV188); } });
  return true;
}
// —— V188 spec 007: the Asphodèle second hub (bible §7.3, §42) ——
const stationCinematicsPlayedV188 = new Set();
function playStationCinematicDueV188() {
  const id = stationCinematicDueV188(saveSystem.data);
  if (!id || stationCinematicsPlayedV188.has(id) || stationSceneOpenV188) return false;
  stationCinematicsPlayedV188.add(id); stationSceneOpenV188 = true;
  void playStoryCinematicV188(id).then(() => { stationSceneOpenV188 = false; if (activeView === 'command') stationReturnOnViewV188(); });
  return true;
}
const asphodeleLangV188 = () => document.documentElement.lang === 'en' ? 'en' : 'fr';
const SHUTTLE_STATUS_TEXT_V188 = Object.freeze({ away: 'shuttleAway', jumping: 'shuttleJumping', operation: 'shuttleOperation' });
function appendAsphodeleShuttleChoiceV188() {
  const status = asphodeleShuttleStatusV188(saveSystem.data); if (status === 'hub-closed') return;
  const lang = asphodeleLangV188();
  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-dialogue-choice asphodele-shuttle-v188', textContent: asphodeleTextV188('shuttle', lang) });
  button.dataset.asphodeleShuttleV188 = status;
  if (status !== 'ready') { button.disabled = true; button.title = asphodeleTextV188(SHUTTLE_STATUS_TEXT_V188[status], lang); }
  byId('hub-dialogue-choices').append(button);
}
// —— V188 spec 020: a visit to Port-Méridien by the ship's clock (bible §43.3). Runtime only: a reload wakes aboard. ——
let portVisitOwnerV188 = null;
function portVisitOptionsV188() {
  if (!portVisitOwnerV188) return null;
  if (!ownsTimelineV84(portVisitOwnerV188) || portVisitStatusV188(saveSystem.data) !== 'ready') { portVisitOwnerV188 = null; return null; }
  return { hour: saveSystem.data.clock.hour, plan: portPlanViewV188(saveSystem.data) };
}
function appendPortVisitChoiceV188() {
  const status = portVisitStatusV188(saveSystem.data); if (status === 'hub-closed') return;
  const lang = asphodeleLangV188();
  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-dialogue-choice asphodele-shuttle-v188', textContent: portVisitTextV188('shuttle', lang) });
  button.dataset.portVisitV188 = status;
  if (status !== 'ready') { button.disabled = true; button.title = portVisitTextV188(status, lang); }
  byId('hub-dialogue-choices').append(button);
}
function travelToPortV188() {
  const lang = asphodeleLangV188();
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || standaloneContext || creatorOwnerV84 || saveSystem.recoveryNeeded
    || hubEngine.isPortMeridienV90?.() || hubEngine.isAsphodeleV188?.() || hubEngine.currentRoom?.()?.id !== 'dropship-hangar') return false;
  const status = portVisitStatusV188(saveSystem.data);
  if (status !== 'ready') { toast(portVisitTextV188(status, lang)); return false; }
  if (!commitCandidateV188(candidate => { Object.assign(candidate.hub, captureHubPoseV84()); return true; })) return false; // the hangar pose the dropship returns to
  closeHubDialogue({ resume: false, restoreFocus: false });
  portVisitOwnerV188 = currentOwnerV84();
  hubEngine.stop(false); showView('hub');
  toast(portVisitTextV188('arrived', lang)); return true;
}
function handlePortVisitV188(interaction) {
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || standaloneContext || !hubEngine.isPortVisitV188?.()) return false;
  const lang = asphodeleLangV188(), [, action, id] = interaction.action.split(':');
  if (action === 'return') {
    portVisitOwnerV188 = null; hubEngine.stop(false); showView('hub');
    toast(portVisitTextV188('returned', lang)); return true;
  }
  const card = action === 'talk' ? portResidentCardV188(saveSystem.data, id, hubEngine.portVisitV188.hour, lang) : action === 'board' ? portBoardV188(saveSystem.data, lang) : action === 'building' ? portBuildingCardV188(saveSystem.data, id, lang) : action === 'look' ? portInteriorLookCardV188(saveSystem.data, id, lang) : null;
  if (!card) return false;
  const portraitV188 = action === 'talk' ? portPortraitLoaderV188(id, hubEngine.portLightV188(), (ctx, actor, x, feetY) => hubEngine.drawPortFigureV188(ctx, actor, x, feetY)) : null;
  hubEngine.pause();
  openContentSceneDialogV188({ language: lang, ...(portraitV188 ? { slot: `port-${id}`, loader: portraitV188 } : {}), title: card.title, text: card.text, options: [{ id: 'close', label: portVisitTextV188('close', lang) }],
    onChoose: () => null, onClose: () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } });
  return true;
}
function travelToAsphodeleV188() {
  const lang = asphodeleLangV188();
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || standaloneContext || creatorOwnerV84 || saveSystem.recoveryNeeded
    || hubEngine.isPortMeridienV90?.() || hubEngine.isAsphodeleV188?.() || hubEngine.currentRoom?.()?.id !== 'dropship-hangar') return false;
  const status = asphodeleShuttleStatusV188(saveSystem.data);
  if (status !== 'ready') { toast(asphodeleTextV188(SHUTTLE_STATUS_TEXT_V188[status] || 'shuttleAway', lang)); return false; }
  try {
    const candidate = clone(saveSystem.data);
    Object.assign(candidate.hub, captureHubPoseV84()); // the hangar pose the shuttle returns to
    if (!boardAsphodeleV188(candidate)) return false;
    saveSystem.commit(candidate);
  } catch (error) { toast(error.message); return false; }
  closeHubDialogue({ resume: false, restoreFocus: false });
  hubEngine.stop(false); showView('hub');
  toast(asphodeleTextV188('arrived', lang)); return true;
}
function returnFromAsphodeleV188() {
  if (!hubEngine.isAsphodeleV188?.() || !hubEngine.running) return false;
  if (!commitCandidateV188(candidate => returnToTantalusV188(candidate))) return false;
  hubEngine.stop(false); showView('hub');
  toast(asphodeleTextV188('returned', asphodeleLangV188())); return true;
}
function refreshAsphodeleViewV188() { hubEngine.setAsphodeleViewV188?.(asphodeleSaveViewV188(saveSystem.data)); }
function openAsphodeleDialogV188({ title, text, slot = null, options = null, onChoose = null }) {
  const lang = asphodeleLangV188();
  hubEngine.pause();
  openContentSceneDialogV188({ language: lang, slot, title, text, options: options || [{ id: 'close', label: asphodeleTextV188('close', lang) }],
    onChoose: onChoose || (() => null), onClose: () => { refreshAsphodeleViewV188(); if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } });
  return true;
}
function openAsphodeleBoardV188() {
  const lang = asphodeleLangV188(), en = lang === 'en', done = saveSystem.data.galaxy.completedCampaignIds;
  const nameOf = entry => en ? (ASPHODELE_SIDE_NAMES_EN_V188[entry.id] || ASPHODELE_CONTRACT_NAMES_EN_V188[entry.id]) : entry.name;
  // Spec 007 follow-up: the station indices moved by the contracts are read on the board.
  const relay = `${asphodeleTextV188('relayCount', lang, { n: Math.min(3, contractCountV188(saveSystem.data, RELAY_DRIFT_KEY_V188)) })} · ${asphodeleServiceTextV188('stationStatus', lang, asphodeleStationIndicesV188(saveSystem.data))}`;
  const close = { id: 'close', label: asphodeleTextV188('close', lang) };
  // Two short lists (station missions, then contracts) keep every button on screen.
  const listView = entries => {
    const rows = entries.map(entry => ({ entry, lock: asphodeleMissionLockReasonV188(saveSystem.data, entry.id), done: done.includes(entry.id) }));
    const lines = rows.filter(row => row.lock).map(row => `${nameOf(row.entry)} : ${asphodeleMissionLockTextV188(row.lock, lang)}`);
    const doneLines = rows.filter(row => row.done && !row.entry.replayableV188).map(row => `${nameOf(row.entry)} : ${asphodeleTextV188('boardDone', lang)}`);
    const options = rows.filter(row => !row.lock && !(row.done && !row.entry.replayableV188))
      .map(row => ({ id: row.entry.id, label: nameOf(row.entry).replace(/^(ASPHODÈLE|CONTRAT|CONTRACT) · /, '') + pressingMarkV188(saveSystem.data, row.entry.id, lang) }));
    return { text: [relay, ...doneLines, ...lines].join(' · '), options: [...options, { id: 'back', label: en ? 'BACK' : 'RETOUR' }] };
  };
  const home = { text: relay, options: [{ id: 'side', label: en ? 'STATION MISSIONS' : 'MISSIONS DE LA STATION' }, { id: 'contracts', label: en ? 'LOCAL CONTRACTS' : 'CONTRATS LOCAUX' }, close] };
  return openAsphodeleDialogV188({ title: asphodeleTextV188('boardTitle', lang), ...home,
    onChoose: (id) => {
      if (id === 'close') return null;
      if (id === 'back') return home;
      if (id === 'side') return listView(ASPHODELE_SIDE_MISSIONS_V188);
      if (id === 'contracts') return listView(ASPHODELE_CONTRACTS_V188);
      if (!commitCandidateV188(candidate => { if (asphodeleMissionLockReasonV188(candidate, id)) return false; candidate.strategy.plannedCampaignId = id; return true; })) return null;
      return { text: asphodeleTextV188('boardPlanned', lang), options: [{ id: 'close', label: asphodeleTextV188('close', lang) }] };
    } });
}
function handleAsphodeleActionV188(interaction) {
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || standaloneContext || creatorOwnerV84 || !hubEngine.isAsphodeleV188?.()) return false;
  const lang = asphodeleLangV188(), en = lang === 'en', action = interaction.action.slice('asphodele:'.length);
  if (action === 'checkpoint') {
    const runtime = hubEngine.captureAsphodeleV188(); if (!runtime) return false;
    try {
      const saved = normalizeAsphodeleHubV188(saveSystem.data.asphodeleHubV188);
      saveSystem.commit({ asphodeleHubV188: { ...saved, location: 'station', roomId: runtime.roomId, x: runtime.x, z: runtime.z, facing: runtime.facing,
        visited: [...new Set([...saved.visited, ...runtime.visited, runtime.roomId])] } });
      return true;
    } catch (error) { console.warn('[asphodele] checkpoint', error); return false; }
  }
  if (action === 'return') return returnFromAsphodeleV188();
  if (action === 'locked') { toast(asphodeleLockTextV188(interaction.reason, lang)); return true; }
  if (action === 'board') return openAsphodeleBoardV188();
  if (action === 'cassius') {
    hubEngine.pause();
    openCassiusTerminalV188({ save: saveSystem.data, language: lang, audio, onClose: () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } }); return true;
  }
  if (action === 'relay') {
    const title = en ? 'Relay room' : 'Salle des relais';
    if (relayRoomOpenV188(saveSystem.data) && !asphodeleRelayReadyV188(saveSystem.data)) {
      if (!commitCandidateV188(candidate => bringRelayOnlineV188(candidate))) return false;
      return openAsphodeleDialogV188({ title, text: asphodeleTextV188('relayOnline', lang) });
    }
    return openAsphodeleDialogV188({ title, text: asphodeleTextV188(asphodeleRelayReadyV188(saveSystem.data) ? 'relayAlready' : 'relayClosed', lang) });
  }
  if (action === 'memorial') return openAsphodeleDialogV188({ title: asphodeleTextV188('memorialTitle', lang), text: memorialTextV188(saveSystem.data, lang) });
  if (['market', 'quarters', 'medbay', 'scanner', 'barricade', 'night', 'repair'].includes(action)) return openAsphodeleServiceV188(action);
  if (['archives', 'greenhouse', 'plan'].includes(action)) return openAsphodeleDialogV188({ title: 'Asphodèle', text: asphodeleTextV188(action, lang), slot: action === 'plan' ? 'asphodele-exterior' : null });
  if (action === 'grue') {
    const hub = normalizeAsphodeleHubV188(saveSystem.data.asphodeleHubV188);
    if (gruePactPendingV188(saveSystem.data)) return openAsphodeleDialogV188({ title: 'GRUE', text: asphodeleTextV188('grueAsk', lang),
      options: [{ id: 'accept', label: asphodeleTextV188('grueAccept', lang) }, { id: 'expel', label: asphodeleTextV188('grueExpel', lang) }],
      onChoose: (choice) => {
        if (choice === 'close') return null;
        if (!commitCandidateV188(candidate => chooseGruePactV188(candidate, choice))) return null;
        return { text: asphodeleTextV188(choice === 'accept' ? 'grueAccepted' : 'grueExpelled', lang), options: [{ id: 'close', label: asphodeleTextV188('close', lang) }] };
      } });
    return openAsphodeleDialogV188({ title: 'GRUE', text: asphodeleTextV188(hub.grue === 'accept' ? 'grueAfter' : 'grueNone', lang) });
  }
  return false;
}
// —— Spec 007 follow-up: services of the reopened modules and the Crucible market (Q30 A) ——
const asphodeleMissingTextV188 = (missingCosts, lang) => strategicCostRefusalV188({ missingCosts }, lang);
function asphodeleRoomOpenV188(roomId) { return doorLockV188(saveSystem.data, roomId, null) === null; }
function openAsphodeleServiceV188(action) {
  const lang = asphodeleLangV188(), en = lang === 'en', S = (key, values) => asphodeleServiceTextV188(key, lang, values);
  const close = { id: 'close', label: asphodeleTextV188('close', lang) };
  const done = text => ({ text, options: [close] });
  if (action === 'market') {
    // MD-1 (e): the stalls held on the night of the ring add to Grue's purchase stock (same rule as the synthetics' workforce).
    const workforce = () => asphodeleStationIndicesV188(saveSystem.data).workforce + addedGrueStockBonusV188(saveSystem.data);
    const view = (lead = null) => {
      const offers = asphodeleMarketViewV188(saveSystem.data, { workforce: workforce() });
      return { text: [lead || S('marketIntro', { day: saveSystem.data.clock.day }), addedMarketLeadV188(saveSystem.data, lang), asphodeleTextV188('market', lang)].filter(Boolean).join(' '),
        options: [...offers.map(entry => ({ id: entry.id, label: `${entry.label[lang]} · ${formatCost(entry.cost)} → ${formatCost(entry.gain)} · ${entry.remaining}/${entry.stock}` })), close] };
    };
    return openAsphodeleDialogV188({ title: S('marketTitle'), ...view(), onChoose: (id) => {
      if (id === 'close') return null;
      let result = null;
      commitCandidateV188(candidate => { result = tradeAsphodeleMarketV188(candidate, id, { open: asphodeleRoomOpenV188('asph-market'), workforce: workforce() }); return result.ok ? true : false; });
      if (!result?.ok) return view(asphodeleRefusalTextV188(result, lang, asphodeleMissingTextV188));
      const entry = asphodeleMarketViewV188(saveSystem.data, { workforce: workforce() }).find(item => item.id === id);
      return view(S('marketDone', { give: formatCost(entry.cost), get: formatCost(entry.gain), n: entry.remaining }));
    } });
  }
  if (action === 'quarters') {
    const crew = saveSystem.data.crew.filter(member => member.status !== 'deceased').length, rescued = colonyRescuedV188(saveSystem.data);
    const settled = normalizeAsphodeleHubV188(saveSystem.data.asphodeleHubV188).quartersSettled;
    return openAsphodeleDialogV188({ title: S('quartersTitle'), text: `${S('quartersText', { crew, rescued })}${settled ? ' ' + S('quartersAlready') : ''}`,
      options: settled ? [close] : [{ id: 'settle', label: S('quartersSettle') }, close], onChoose: (id) => {
        if (id !== 'settle') return null;
        let result = null;
        commitCandidateV188(candidate => { result = settleQuartersV188(candidate, { open: asphodeleRoomOpenV188('asph-quarters') }); return result.ok; });
        return done(result?.ok ? S('quartersSettled', { n: result.morale }) : asphodeleRefusalTextV188(result, lang));
      } });
  }
  if (action === 'medbay') {
    const patient = medbayPatientV188(saveSystem.data);
    if (!patient) return openAsphodeleDialogV188({ title: S('medbayTitle'), text: S('medbayNone') });
    const name = resolveCrewDefinitionV85(patient, CREW)?.name || patient.id;
    return openAsphodeleDialogV188({ title: S('medbayTitle'), text: S('medbayText', { name, health: Math.round(patient.health) }),
      options: [{ id: 'treat', label: S('medbayTreat') }, close], onChoose: (id) => {
        if (id !== 'treat') return null;
        let refusal = null;
        const ok = commitCandidateV188(candidate => { try { treatCrewMember(candidate, patient.id); return true; }
          catch (error) { refusal = error?.code === 'STRATEGIC_COST_MISSING' ? strategicCostRefusalV188(error, lang) : S('operationActive'); return false; } });
        const healed = saveSystem.data.crew.find(member => member.id === patient.id);
        return done(ok ? S('medbayDone', { name, health: Math.round(healed?.health ?? patient.health) }) : refusal || S('operationActive'));
      } });
  }
  if (action === 'scanner') return openAsphodeleDialogV188({ title: S('medbayTitle'), text: S('scanner', asphodeleStationIndicesV188(saveSystem.data)) });
  if (action === 'barricade') return openAsphodeleDialogV188({ title: en ? 'Echo-8' : 'Echo-8', text: S('barricade') });
  if (action === 'night') {
    const indices = asphodeleStationIndicesV188(saveSystem.data), mission = ASPHODELE_NIGHT_MISSIONS_V188[0];
    const lock = asphodeleMissionLockReasonV188(saveSystem.data, mission.id);
    const name = en ? ASPHODELE_NIGHT_NAMES_EN_V188[mission.id] : mission.name;
    return openAsphodeleDialogV188({ title: S('nightTitle'), text: `${S('nightText', { n: indices.nights, security: indices.security })} ${name}${lock ? ' : ' + asphodeleMissionLockTextV188(lock, lang) : ''}`,
      options: lock ? [close] : [{ id: 'plan', label: S('nightPlan') }, close], onChoose: (id) => {
        if (id !== 'plan') return null;
        if (!commitCandidateV188(candidate => { if (asphodeleMissionLockReasonV188(candidate, mission.id)) return false; candidate.strategy.plannedCampaignId = mission.id; return true; })) return null;
        return done(asphodeleTextV188('boardPlanned', lang));
      } });
  }
  if (action === 'repair') {
    const next = nextCheyenneUpgradeV188(saveSystem.data), saving = cheyenneFuelSavingV188(saveSystem.data);
    if (!next) return openAsphodeleDialogV188({ title: S('repairTitle'), text: S('repairComplete', { saving }) });
    return openAsphodeleDialogV188({ title: S('repairTitle'), text: S('repairText', { label: next.label[lang], cost: formatCost(next.cost), saving }),
      options: [{ id: 'buy', label: S('repairBuy') }, close], onChoose: (id) => {
        if (id !== 'buy') return null;
        let result = null;
        commitCandidateV188(candidate => { result = upgradeCheyenneV188(candidate, { open: asphodeleRoomOpenV188('asph-repair') }); return result.ok; });
        return done(result?.ok ? S('repairDone', { level: result.level, saving: cheyenneFuelSavingV188(saveSystem.data) }) : asphodeleRefusalTextV188(result, lang, asphodeleMissingTextV188));
      } });
  }
  return false;
}
function openKesslerTagDialogV188(notes) {
  const lang = asphodeleLangV188();
  hubEngine.pause();
  openContentSceneDialogV188({ language: lang, slot: 'echo8-recording', title: 'ECHO-8', text: notes.map(note => note.text).join(' '),
    options: [{ id: 'deposit', label: asphodeleTextV188('tagDeposit', lang) }, { id: 'close', label: asphodeleTextV188('close', lang) }],
    onChoose: (id) => {
      if (id !== 'deposit') return null;
      if (!commitCandidateV188(candidate => depositKesslerTagV188(candidate))) return null;
      hubEngine.kesslerTagInLockerV188 = true;
      return { text: asphodeleTextV188('tagDeposited', lang), options: [{ id: 'close', label: asphodeleTextV188('close', lang) }] };
    },
    onClose: () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } });
  return true;
}
// —— V188 spec 006 (bible §5.6-§5.8): Act V « Non viable » ——
// Hoisted helpers: the briefing table and the mission lists read them during the first render.
function unlockedCampaignsV188(list) { return filterWorldMissionsV188(saveSystem.data, filterAnnexCampaignsV188(saveSystem.data, filterQueensCampaignsV188(saveSystem.data, filterColonyCampaignsV188(saveSystem.data, filterAct5CampaignsV188(saveSystem.data, filterUnlockedCampaignsV188(saveSystem.data, filterStoryQuaiNordCampaignsV188(saveSystem.data, filterAddedMissionsV188(saveSystem.data, list)))))))); }
function storyStateV188() { return deriveStoryWithAct5V188(saveSystem.data, { language: document.documentElement.lang === 'en' ? 'en' : 'fr' }); }
function act5LangV188() { return document.documentElement.lang === 'en' ? 'en' : 'fr'; }
let act5LoaderInstanceV188 = null;
function act5LoaderV188() { return act5LoaderInstanceV188 ||= new Act5AssetLoaderV188(); }
// One Act V flow at a time (dialog or cinematic chain); a view switch never starts a second one.
let act5FlowOpenV188 = false;
function act5SceneV188({ slot, title, text, options, onChoose = () => null, onClose = null }) {
  const scene = openContentSceneDialogV188({ language: act5LangV188(), loader: act5LoaderV188(), slot, title, text, options, onChoose, onClose });
  if (scene?.dialog) { scene.dialog.dataset.act5SceneV188 = slot; const paragraph = scene.dialog.querySelector('p'); if (paragraph) paragraph.style.whiteSpace = 'pre-line'; }
  return scene;
}
/** Briefing table: council, quay, ending and credits; true when Act V took the view. */
function act5OnViewV188() {
  if (act5FlowOpenV188 || document.querySelector('[data-act5-scene-v188]')) return true;
  // An extraction or story cinematic still on screen: the table waits for the next visit.
  if (document.querySelector('.cinematic-v188')) return true;
  const action = act5TableActionV188(saveSystem.data);
  if (!action) return false;
  if (action === 'start-council') { if (commitCandidateV188(candidate => startAct5CouncilV188(candidate))) openAct5CouncilV188(); return true; }
  if (action === 'council') { openAct5CouncilV188(); return true; }
  if (action === 'ending') { void playAct5EndingV188(); return true; }
  if (action === 'credits') { void playAct5CreditsV188(); return true; }
  if (action === 'audience') { openAct5AudienceV188(); return true; }
  let outcome = null;
  if (!commitCandidateV188(candidate => { outcome = advanceAct5ToEndingV188(candidate); return outcome ? true : false; })) return true;
  if (!outcome.standoff) { void playAct5EndingV188(); return true; }
  const lang = act5LangV188(), decision = act5StateV188(saveSystem.data).decision;
  const text = [ACT5_STANDOFF_TEXT_V188[outcome.standoff][lang], decision?.option === 'hold' && decision.recoveryAttempt ? ACT5_STANDOFF_TEXT_V188.recovery[lang] : null].filter(Boolean).join('\n');
  act5FlowOpenV188 = true;
  act5SceneV188({ slot: 'quay-standoff', title: ACT5_STANDOFF_TEXT_V188.title[lang], text, options: [{ id: 'continue', label: lang === 'en' ? 'CONTINUE' : 'CONTINUER' }],
    onClose: () => { act5FlowOpenV188 = false; void playAct5EndingV188(); } });
  return true;
}
// Spec 010: « Tenir la colonie » — the quay is a no-shooting hearing with Halloran. Each exchange is
// committed at once (a reload resumes at the next clause); its outcome feeds act5.standoff, then the
// table moves on to the quay scene and the ending as before.
function openAct5AudienceV188() {
  if (document.querySelector('[data-confrontation-v188]')) return;
  if (!commitCandidateV188(candidate => startAct5AudienceV188(candidate))) return;
  const lang = act5LangV188();
  act5FlowOpenV188 = true;
  const dialog = openConfrontationDialogV188({ language: lang,
    reducedMotion: Boolean(saveSystem.data.settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    getView: () => confrontationViewV188(saveSystem.data, ACT5_AUDIENCE_ID_V188, lang),
    onMove: pieceId => { let move = null; commitCandidateV188(candidate => { move = playConfrontationMoveV188(candidate, ACT5_AUDIENCE_ID_V188, pieceId); return move ? true : false; }); return move; },
    onClose: () => { act5FlowOpenV188 = false; queueMicrotask(() => act5OnViewV188()); } });
  if (!dialog) act5FlowOpenV188 = false;
}
function openAct5CouncilV188() {
  if (document.querySelector('[data-act5-scene-v188]')) return;
  const lang = act5LangV188(), en = lang === 'en', council = act5CouncilV188(saveSystem.data, lang);
  const next = { id: 'continue', label: en ? 'CONTINUE' : 'CONTINUER' };
  let page = 0;
  act5FlowOpenV188 = true;
  act5SceneV188({ slot: 'halloran-order', title: council.title, text: council.situation, options: [next],
    onChoose: (id) => {
      if (id === 'continue' && page === 0) { page = 1; return { slot: 'war-council-table', text: [...council.advisors.map(entry => entry.text), ...council.extra].join('\n'), options: [next] }; }
      if (id === 'continue' && page === 1) {
        audio.cue('panel-dossier'); page = 2; const live = act5CouncilV188(saveSystem.data, lang);
        const header = `${en ? 'QZ17 FILE' : 'DOSSIER QZ17'} · ${live.dossier.count}/${live.dossier.total} · ${live.dossier.signerEstablished ? (en ? 'badge signer established' : 'signataire du badge établi') : (en ? 'badge signer not established' : 'signataire du badge non établi')}`;
        // Owner decision Q-IF-5 (2026-12-05): the council describes each line and its consequences; it does not name the ending before the choice.
        const lines = live.options.map(option => `${option.label} — ${option.description}${option.notes.length ? ` ${option.notes.join(' ')}` : ''}`);
        return { slot: 'war-council-table', text: [header, live.recommend, ...lines, live.transmitClosed].filter(Boolean).join('\n'),
          options: live.options.map(option => ({ id: `option:${option.id}`, label: `${en ? 'RECOMMEND' : 'RECOMMANDER'} · ${option.label.toUpperCase()}` })) };
      }
      if (id.startsWith('option:')) {
        let decision = null;
        if (!commitCandidateV188(candidate => { decision = decideAct5V188(candidate, id.slice(7), lang); return decision ? true : false; })) return null;
        page = 3; return { slot: 'war-council-table', text: decision.text, options: [{ id: 'close', label: en ? 'TO THE CONVOY' : 'VERS LE CONVOI' }] };
      }
      return null;
    },
    onClose: () => {
      act5FlowOpenV188 = false;
      if (act5StateV188(saveSystem.data).phase === 'final') void playStoryCinematicV188('cin-60').then(() => toast(storyStateV188().objective || ''));
    } });
}
function playAct5EndingV188() {
  if (act5FlowOpenV188) return Promise.resolve('busy');
  const summary = act5EndingSummaryV188(saveSystem.data, act5LangV188());
  if (!summary) return Promise.resolve('none');
  act5FlowOpenV188 = true;
  return playStoryCinematicV188('cin-61', { once: false }).then(() => playStoryCinematicV188(summary.cinematic, { once: false }))
    .then(() => { if (commitCandidateV188(candidate => finishAct5EndingV188(candidate))) toast(storyStateV188().objective || ''); })
    .finally(() => { act5FlowOpenV188 = false; });
}
function playAct5CreditsV188() {
  if (act5FlowOpenV188) return Promise.resolve('busy');
  act5FlowOpenV188 = true;
  return playStoryCinematicV188('cin-99-credits', { once: false }).then(() => {
    if (commitCandidateV188(candidate => finishAct5CreditsV188(candidate))) toast(act5LangV188() === 'en'
      ? 'Campaign complete. Free play continues on this save: missions, colony and station stay open.'
      : 'Campagne terminée. La partie continue sur cette sauvegarde : missions, colonie et station restent ouvertes.');
  }).finally(() => { act5FlowOpenV188 = false; });
}
/** The ECHO-8 locker in the epilogue (§5.8): its label, then CIN-92 and the credits. True when handled. */
function act5LockerOnReadV188() {
  const phase = act5StateV188(saveSystem.data).phase, lang = act5LangV188();
  if (phase === 'epilogue') {
    if (act5FlowOpenV188 || !commitCandidateV188(candidate => finishAct5EpilogueV188(candidate))) return true;
    toast(`ECHO-8 · ${act5LockerLabelV188(saveSystem.data, lang)}`);
    act5FlowOpenV188 = true;
    void playStoryCinematicV188('cin-92', { once: false }).finally(() => { act5FlowOpenV188 = false; void playAct5CreditsV188(); });
    return true;
  }
  if (phase === 'credits') { void playAct5CreditsV188(); return true; }
  if (phase === 'complete') { toast(`ECHO-8 · ${act5LockerLabelV188(saveSystem.data, lang)}`); return true; }
  return false;
}
// V188 colony and crew lot: a finished quest may add its own epilogue line (ECHO-A, §8.1).
const crewEpilogueLineV188 = (crewId, lang) => act5CrewEpilogueLineV188(saveSystem.data, crewId, lang) || crewQuestEpilogueLineV188(saveSystem.data, crewId, lang, act5StateV188(saveSystem.data).phase);
function openAct5EpilogueLineV188(crewId) {
  const lang = act5LangV188(), text = crewEpilogueLineV188(crewId, lang);
  if (!text) return false;
  closeHubDialogue({ resume: false, restoreFocus: false }); hubEngine.pause();
  const name = resolveCrewDefinitionV85(saveSystem.data.crew.find(member => member.id === crewId) || { id: crewId }, CREW)?.name || crewId;
  commitCandidateV188(candidate => markAct5EpilogueTalkV188(candidate, crewId));
  act5SceneV188({ slot: 'tantalus-epilogue', title: `${name} · ${lang === 'en' ? 'Epilogue' : 'Épilogue'}`, text,
    options: [{ id: 'close', label: lang === 'en' ? 'CLOSE' : 'FERMER' }], onClose: () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } });
  return true;
}
// The bridge (§5.6 step 5, Q2 A): a timed choice over the running mission, no pause. The clock
// stops while the player pauses the game; leaving the mission closes it without choosing.
let act5BridgeOverlayV188 = null;
function maybeOpenAct5BridgeV188() {
  const campaignId = saveSystem.data.strategy.currentOperation?.campaignId;
  if (act5BridgeOverlayV188 || activeView !== 'play' || engine.isAct5RaceV188?.() || !act5BridgeDueV188(saveSystem.data, campaignId)) return false;
  const lang = act5LangV188(), total = act5BridgeSecondsV188(saveSystem.data), text = ACT5_BRIDGE_TEXT_V188;
  const overlay = document.createElement('div'); overlay.className = 'act5-bridge-v188'; overlay.setAttribute('role', 'alertdialog'); overlay.setAttribute('aria-live', 'assertive');
  Object.assign(overlay.style, { position: 'fixed', left: '50%', top: '12%', transform: 'translateX(-50%)', zIndex: '60', width: 'min(92vw, 560px)',
    background: 'rgba(5,10,8,.94)', border: '1px solid #7dff9a', borderRadius: '4px', padding: '12px 16px', color: '#e6efe6', font: '14px monospace' });
  const canvas = Object.assign(document.createElement('canvas'), { width: 640, height: 280 }); Object.assign(canvas.style, { width: '100%', height: 'auto', display: 'block' });
  const ctx = canvas.getContext?.('2d');
  const releasePicture = watchAct5PictureV188(act5LoaderV188(), ctx, 'bridge-collapse', 640, 280, { language: lang });
  const heading = Object.assign(document.createElement('h3'), { textContent: text.title[lang] }); heading.style.margin = '8px 0 4px';
  const paragraph = Object.assign(document.createElement('p'), { textContent: text.text[lang] }); paragraph.style.margin = '0 0 8px';
  const clock = Object.assign(document.createElement('p'), { className: 'act5-bridge-clock-v188', textContent: `${total} s` }); clock.style.cssText = 'margin:0 0 8px;color:#e9d07a;font-weight:700';
  const footer = document.createElement('footer'); footer.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
  let elapsed = 0, last = performance.now(), timer = null;
  const close = () => { releasePicture(); clearInterval(timer); overlay.remove(); act5BridgeOverlayV188 = null; };
  const finish = (choice, timedOut = false) => {
    close();
    if (!chooseAct5BridgeV188(saveSystem.data, choice, { timedOut })) return;
    try { saveSystem.commit(); } catch (error) { toast(error.message); return; }
    const state = act5StateV188(saveSystem.data), parts = [timedOut ? text.results.timeout[lang] : text.results[state.bridge][lang]];
    if (state.bridge === 'colonists' && act5LateColonistsSavedV188(saveSystem.data) > 0) parts.push(text.results.route[lang]);
    const message = parts.join(' ');
    engine.pushCaption?.('mission', message); const log = byId('mission-log'); if (log) log.textContent = `RADIO · ${message}`;
  };
  for (const id of ['freight', 'colonists']) {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'button', textContent: text.options[id][lang] });
    button.dataset.act5BridgeV188 = id; button.addEventListener('click', () => finish(id)); footer.append(button);
  }
  overlay.append(canvas, heading, paragraph, clock, footer); document.body.append(overlay); act5BridgeOverlayV188 = overlay;
  timer = setInterval(() => {
    const now = performance.now(), step = (now - last) / 1000; last = now;
    if (activeView !== 'play') return close();
    if (!engine.paused) elapsed += step;
    const left = Math.max(0, total - elapsed); clock.textContent = `${Math.ceil(left)} s`;
    if (left <= 0) finish(null, true);
  }, 200);
  return true;
}
// V188 Act V convoy race: a trailer left behind and the race milestones are written to the save
// when they happen (like the bridge choice they replace), additively under storyCampaignV188.act5.
function recordAct5RaceEventV188(event) {
  if (event.replay || saveSystem.data.strategy.currentOperation?.campaignId !== event.campaignId) return false;
  let changed = false;
  if (event.type === 'act5-trailer-dropped-v188') changed = recordAct5TrailerDropV188(saveSystem.data, { trailer: event.trailer, campaignId: event.campaignId, cause: event.cause, metres: event.metres });
  else if (event.id === 'bridge-crossed') changed = markAct5BridgeCrossedV188(saveSystem.data);
  else if (event.id === 'queen-killed') changed = recordAct5QueenKilledV188(saveSystem.data);
  if (!changed) return false;
  try { saveSystem.commit(); } catch (error) { toast(error.message); return false; }
  if (event.type === 'act5-trailer-dropped-v188') {
    const lang = act5LangV188(), state = act5StateV188(saveSystem.data), text = ACT5_BRIDGE_TEXT_V188;
    const parts = [];
    if (event.campaignId === 'act5-last-run' && ['bridge', 'timeout', 'collapse'].includes(event.cause) && state.convoyV188?.drops?.[0]?.trailer === event.trailer) {
      parts.push(event.cause === 'timeout' ? text.results.timeout[lang] : text.results[state.bridge][lang]);
      if (state.bridge === 'colonists' && act5LateColonistsSavedV188(saveSystem.data) > 0) parts.push(text.results.route[lang]);
    }
    if (parts.length) { const message = parts.join(' '); engine.pushCaption?.('mission', message); const log = byId('mission-log'); if (log) log.textContent = `RADIO · ${message}`; }
  }
  return true;
}
function renderAct5PanelV188() {
  const host = byId('act5-panel-v188'); if (!host) return;
  const lang = act5LangV188(), en = lang === 'en', snapshot = act5SnapshotV188(saveSystem.data, lang);
  const phases = en ? { council: 'WAR COUNCIL', final: 'FINAL MISSIONS', ending: 'ENDING', epilogue: 'EPILOGUE', credits: 'CREDITS', complete: 'COMPLETE' }
    : { council: 'CONSEIL DE GUERRE', final: 'MISSIONS FINALES', ending: 'FIN', epilogue: 'ÉPILOGUE', credits: 'GÉNÉRIQUE', complete: 'TERMINÉ' };
  const title = document.createElement('h4');
  title.textContent = `${en ? 'ACT V · NON-VIABLE' : 'ACTE V · NON VIABLE'} · ${snapshot.phase ? phases[snapshot.phase] : snapshot.open ? (en ? 'DUE' : 'À OUVRIR') : (en ? 'AFTER ACT IV' : 'APRÈS L’ACTE IV')}`;
  const parts = [title], hint = value => { const line = document.createElement('p'); line.className = 'hint'; line.textContent = value; parts.push(line); };
  hint(`${en ? '« Transmit »' : '« Transmettre »'} : ${snapshot.transmitOpen ? (en ? 'open (Asphodèle retaken, relay room ready, 5+ pieces)' : 'ouvert (Asphodèle reprise, salle des relais prête, 5 pièces ou plus)') : (en ? 'closed' : 'fermé')}`);
  if (snapshot.decision) {
    hint(`${en ? 'Line' : 'Ligne'} : ${snapshot.decision.label} → ${snapshot.decision.endingTitle} (${snapshot.decision.decidedBy === 'echo-9' ? (en ? 'Vega follows Echo-9' : 'Vega suit Echo-9') : (en ? 'Vega decided' : 'Vega a décidé')})`);
    const list = document.createElement('ul');
    for (const step of snapshot.steps) { const item = document.createElement('li'); item.dataset.held = String(step.done); item.textContent = `${step.done ? '■' : '□'} ${step.name}`; list.append(item); }
    parts.push(list);
  }
  const button = (label, onclick) => { const entry = Object.assign(document.createElement('button'), { type: 'button', className: 'button compact', textContent: label, onclick }); entry.dataset.act5PanelV188 = 'true'; parts.push(entry); };
  if (['council', 'ending', 'credits'].includes(snapshot.phase) || (!snapshot.phase && snapshot.open)) button(en ? 'OPEN' : 'OUVRIR', () => { if (!saveSystem.data.strategy.currentOperation) act5OnViewV188(); });
  if (act5AudienceDueV188(saveSystem.data)) { hint(en ? 'The quay: a hearing with Halloran, without shooting. Answer each clause with a piece of the QZ17 file.' : 'Le quai : audience avec Halloran, sans tir. Répondez à chaque clause par une pièce du dossier QZ17.');
    button(en ? 'QUAY HEARING' : 'AUDIENCE AU QUAI', () => { if (!saveSystem.data.strategy.currentOperation) act5OnViewV188(); }); }
  if (snapshot.phase === 'epilogue') { hint(en ? 'Epilogue: talk to the crew, then read the ECHO-8 locker in the cryo bay.' : 'Épilogue : parlez à l’équipage, puis lisez le casier ECHO-8 en baie cryo.');
    button(en ? 'THE TANTALUS LEAVES' : 'LE TANTALUS REPART', () => act5LockerOnReadV188()); }
  if (snapshot.complete) { hint(en ? 'Campaign complete: free play continues.' : 'Campagne terminée : la partie continue.'); parts.push(newGamePlusButtonV188()); }
  host.replaceChildren(...parts);
}
// Quest `ship-bioforge` (owner decision 2026-11-23): a debate quest is played as a no-shooting debate of spec 010.
// Offer → debate (each exchange committed at once; leaving and coming back resumes at the next argument) → the
// outcome becomes the quest answer, its effects are applied once, and `onSettled` runs (the Bioforge door opens).
function openCrewDebateV188(questId, { onSettled = null } = {}) {
  const quest = getCrewQuestV188(questId); if (!quest || quest.kind !== 'debate') return false;
  if (document.querySelector('[data-confrontation-v188]') || document.querySelector('.content-scene-v188')) return true;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr', en = lang === 'en';
  const status = crewQuestsSnapshotV188(saveSystem.data, lang).find(entry => entry.id === questId)?.status;
  if (status !== 'offered' && status !== 'active') return false;
  closeHubDialogue({ resume: false, restoreFocus: false }); hubEngine.pause();
  let settled = false;
  const finish = () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); if (settled) onSettled?.(); };
  const title = `${quest.giver} · ${quest.title[lang]}`;
  const debate = () => {
    if (!commitCandidateV188(candidate => startCrewDebateV188(candidate, questId))) { finish(); return; }
    const dialog = openConfrontationDialogV188({ language: lang,
      reducedMotion: Boolean(saveSystem.data.settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
      getView: () => confrontationViewV188(saveSystem.data, quest.confrontationId, lang),
      onMove: pieceId => { let move = null; commitCandidateV188(candidate => { move = playConfrontationMoveV188(candidate, quest.confrontationId, pieceId); return move ? true : false; }); return move; },
      onClose: () => {
        let outcome = null;
        commitCandidateV188(candidate => { outcome = concludeCrewDebateV188(candidate, questId, lang); return outcome.ok; });
        if (!outcome?.ok) { finish(); return; }
        settled = true;
        if (!openContentSceneDialogV188({ language: lang, slot: quest.slot, title, text: outcome.completion,
          options: [{ id: 'close', label: en ? 'CLOSE' : 'FERMER' }], onChoose: () => null, onClose: finish })) finish();
      } });
    if (!dialog) finish();
  };
  if (status === 'active') { debate(); return true; }
  let accepted = false;
  if (!openContentSceneDialogV188({ language: lang, slot: quest.slot, title, text: quest.offer[lang],
    options: [{ id: 'accept', label: en ? 'HEAR THEM OUT' : 'LES ÉCOUTER' }, { id: 'leave', label: en ? 'LATER' : 'PLUS TARD' }],
    onChoose: (id) => { accepted = id === 'accept'; return null; },
    onClose: () => { if (accepted) debate(); else finish(); } })) finish();
  return true;
}
function openCrewTimeV188(crewId) {
  const en = document.documentElement.lang === 'en', lang = en ? 'en' : 'fr', text = crewTimeLineV188(saveSystem.data, crewId, lang);
  if (!text) return false;
  closeHubDialogue({ resume: false, restoreFocus: false }); hubEngine.pause();
  const name = resolveCrewDefinitionV85(saveSystem.data.crew.find(member => member.id === crewId) || { id: crewId }, CREW)?.name || crewId;
  openContentSceneDialogV188({ language: lang, title: `${name} · ${en ? 'The time we slept' : 'Le temps qui passe'}`, text: `${text}\n${crewTimeRecordV188(saveSystem.data, crewId, lang) || ''}`,
    options: [{ id: 'close', label: en ? 'CLOSE' : 'FERMER' }], onChoose: () => null, onClose: () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } });
  return true;
}
function openCrewStatusV188(crewId) {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr', entry = act5CrewStatusV188(saveSystem.data, crewId, lang);
  if (!entry) return false;
  closeHubDialogue({ resume: false, restoreFocus: false }); hubEngine.pause();
  const name = resolveCrewDefinitionV85(saveSystem.data.crew.find(member => member.id === crewId) || { id: crewId }, CREW)?.name || crewId;
  openContentSceneDialogV188({ language: lang, title: `${name} · ${entry.status}`, text: entry.line,
    options: [{ id: 'close', label: lang === 'en' ? 'CLOSE' : 'FERMER' }], onChoose: () => null, onClose: () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } });
  return true;
}
// Opened from the hub conversation; the hub stays paused until the quest dialog closes.
function openCrewQuestV188(questId) {
  const quest = getCrewQuestV188(questId); if (!quest) return false;
  if (quest.kind === 'debate') return openCrewDebateV188(questId);
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr', en = lang === 'en';
  closeHubDialogue({ resume: false, restoreFocus: false }); hubEngine.pause();
  const action = crewQuestActionsV188(saveSystem.data, quest.crewId, lang).find(entry => entry.id === questId);
  const resumeHub = () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); };
  if (!action) { resumeHub(); return false; }
  const stepView = (feedback = null) => {
    const current = crewQuestStepV188(saveSystem.data, questId, lang);
    return current ? { text: `${current.index + 1}/${current.total} · ${current.prompt}`, options: current.options, feedback } : null;
  };
  const leave = { id: 'leave', label: en ? 'LATER' : 'PLUS TARD' };
  // The proof or the moment is missing; a listening quest also offers to stay on watch until its hour.
  const heldView = (before = '') => {
    const held = crewQuestHeldV188(saveSystem.data, questId, lang); if (!held) return null;
    return { text: `${before}${before ? ' ' : ''}${held.text}`, options: [...(held.watch ? [{ id: 'watch', label: en ? 'STAND WATCH UNTIL THE RELIEF' : 'VEILLER JUSQU’À LA RELÈVE' }] : []), leave] };
  };
  let first;
  // V188 colony and crew lot: each collection or gated quest carries its own texts; DAVID-8R keeps the spec 005 wording.
  const progressV188 = action.label.match(/\((\d+\/\d+)\)/)?.[1] || '';
  if (action.action === 'accept') first = { text: quest.offer[lang], options: [{ id: 'accept', label: en ? 'ACCEPT' : 'ACCEPTER' }, leave] };
  else if (action.action === 'turn-in') first = { text: quest.turnInText?.[lang] || (en ? 'The three relay components are here.' : 'Les trois composants de relais sont là.'), options: [{ id: 'turn-in', label: quest.turnInLabel?.[lang] || (en ? 'HAND THEM OVER' : 'LES REMETTRE') }, leave] };
  else if (action.action === 'wait' && crewQuestHeldV188(saveSystem.data, questId, lang)) first = heldView();
  else if (action.action === 'wait') first = { text: quest.progressText ? quest.progressText[lang].replace('{n}', progressV188) : en ? `Components brought back: ${progressV188}. A successful operation on Cocyte brings one back.` : `Composants ramenés : ${progressV188}. Une opération réussie sur Cocyte en ramène un.`, options: [leave] };
  else first = stepView();
  if (!first) { resumeHub(); return false; }
  openContentSceneDialogV188({ language: lang, slot: quest.slot, title: `${quest.giver} · ${quest.title[lang]}`, ...first,
    onChoose: (id) => {
      if (id === 'leave' || id === 'close') return null;
      if (id === 'accept') {
        if (!commitCandidateV188(candidate => acceptCrewQuestV188(candidate, questId))) return null;
        const held = heldView(); if (held) return held;
        return quest.kind === 'analysis' ? stepView() : { text: quest.acceptText?.[lang] || (en ? 'Quest accepted. Bring back three relay components from operations on Cocyte.' : 'Quête acceptée. Ramenez trois composants de relais d’opérations sur Cocyte.'), options: [{ id: 'close', label: en ? 'CLOSE' : 'FERMER' }] };
      }
      if (id === 'watch') {
        if (!commitCandidateV188(candidate => { const hours = crewQuestWatchHoursV188(candidate, questId); if (!hours) return false; advanceStrategicClock(candidate, hours); return true; })) return null;
        return stepView() || heldView();
      }
      if (id === 'turn-in') {
        let outcome = null;
        if (!commitCandidateV188(candidate => { outcome = turnInCrewQuestV188(candidate, questId, lang); return outcome.ok; })) return null;
        return { text: outcome.completion, options: [{ id: 'close', label: en ? 'CLOSE' : 'FERMER' }] };
      }
      let outcome = null;
      const committed = commitCandidateV188(candidate => { outcome = answerCrewQuestStepV188(candidate, questId, id, lang); return outcome.ok && outcome.correct ? true : false; });
      if (!outcome?.ok) return null;
      if (!outcome.correct) return stepView(outcome.explain);
      if (!committed) return null;
      if (outcome.done) return { text: `${outcome.explain} ${outcome.completion}`, options: [{ id: 'close', label: en ? 'CLOSE' : 'FERMER' }] };
      return stepView(outcome.explain) || heldView(outcome.explain);
    },
    onClose: () => { resumeHub(); if (questId === 'ship-rook') playStationCinematicDueV188(); } });
  return true;
}
function renderCommandMissionsV110() {
  const destination = byId('command-world-v110'), select = byId('command-mission-v110');
  const active = saveSystem.data.strategy.currentOperation;
  const eligible = getCommandMissionsV110(saveSystem.data, unlockedCampaignsV188(CAMPAIGNS));
  const selected = CAMPAIGNS.find(c => c.id === (active?.campaignId || saveSystem.data.strategy.plannedCampaignId
    || storyStateV188().recommendedCampaignId));
  const worldIds = new Set(eligible.map(c => c.worldId));
  const preferredWorld = active?.worldId || destination.value;
  const worldId = worldIds.has(preferredWorld) ? preferredWorld : '';
  destination.innerHTML = '<option value="">Toutes les routes ouvertes</option>' + WORLDS.filter(w => worldIds.has(w.id))
    .map(w => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)}</option>`).join('');
  destination.value = worldId; destination.disabled = Boolean(active);
  // V188 (bible §53.1): the story recommendation comes first and is preselected.
  const recommendedV188 = storyStateV188().recommendedCampaignId;
  const missions = getCommandMissionsV110(saveSystem.data, unlockedCampaignsV188(CAMPAIGNS), worldId)
    .sort((a, b) => (b.id === recommendedV188) - (a.id === recommendedV188));
  // V188 spec 007 follow-up: the name is translated before the « ★ » prefix, which the catalogue lookup would not match.
  select.innerHTML = missions.map(c => `<option value="${escapeHtml(c.id)}">${c.id === recommendedV188 ? '★ ' : ''}${escapeHtml(missionNameV188(c))}</option>`).join('');
  // Selecting a destination is a filter, never an implicit campaign/save mutation.
  select.value = missions.some(c => c.id === selected?.id) ? selected.id : '';
  select.disabled = Boolean(active) || !missions.length;
  // V188 (bible §5.7): the QZ17 dossier, read from recorded state only.
  const dossierHostV188 = byId('story-dossier-v188');
  if (dossierHostV188) {
    const en = document.documentElement.lang === 'en', dossier = storyDossierV188(saveSystem.data, en ? 'en' : 'fr');
    const title = document.createElement('h4'); title.textContent = `${en ? 'QZ17 FILE' : 'DOSSIER QZ17'} · ${dossier.count}/${dossier.total}`;
    const list = document.createElement('ul');
    for (const piece of dossier.pieces) {
      const item = document.createElement('li'); item.dataset.held = String(piece.held);
      const detailV188 = piece.id === 'wren-testimony' && piece.held ? addedWrenDetailV188(saveSystem.data, en ? 'en' : 'fr') : ''; // MD-1 (i)
      item.textContent = `${piece.held ? '■' : '□'} ${piece.label}${detailV188 ? ` · ${detailV188}` : ''}${piece.unavailable ? (en ? ' (not playable yet)' : ' (pas encore jouable)') : ''}`;
      appendStoryDossierIllustrationV188(item, saveSystem.data, piece.id, en ? 'en' : 'fr');
      list.append(item);
    }
    const signer = document.createElement('p'); signer.className = 'hint';
    signer.textContent = dossier.signerEstablished ? (en ? 'Badge signer: established.' : 'Signataire du badge : établi.') : (en ? 'Badge signer: not established (6 pieces needed).' : 'Signataire du badge : non établi (6 pièces nécessaires).');
    dossierHostV188.replaceChildren(title, list, signer);
  }
  renderColonyReconstructionV188();
  renderStationFrontV188();
  renderQueensPanelV188();
  annexUiV188.render(byId('side-campaigns-annex-v188'));
  renderCrewQuestsPanelV188();
  renderAct5PanelV188();
  renderAddedOutcomesPanelV188();
  byId('command-mission-status-v110').textContent = active ? 'MISSION ACTIVE · manifeste verrouillé'
    : `${missions.length} ordres reçus. Sélectionnez une affectation pour consulter son manifeste.`;
  // V188 owner decision 2026-11-23 (P-3): the Lethe notebook lists its four chapters and starts at QZ-18.
  // While the story recommends Act I, its advice line names Act I first (the notebook itself is unchanged).
  if (!active && recommendedV188 === 'special-narrative-qz17' && !saveSystem.data.galaxy.completedCampaignIds.includes(STORY_RELAY_CAMPAIGN_ID_V188)) {
    const adviceV188 = byId('operation-plan')?.querySelector?.('.lethe-continuity-v163__recommendation');
    if (adviceV188) adviceV188.textContent = document.documentElement.lang === 'en'
      ? 'Recommended next step: Act I (QZ-17), then Act II (QZ-18). The other operations stay available.'
      : 'Prochaine étape conseillée : Acte I (QZ-17), puis Acte II (QZ-18). Les autres opérations restent accessibles.';
  }
}

function renderStrategy() {
  const locked = Boolean(saveSystem.data.strategy.currentOperation);
  byId('strategy-actions').innerHTML = COMMAND_ACTIONS.map((action) => `<article class="strategy-card"><div><span class="eyebrow">${action.hours}H · RISQUE ${action.risk}%</span><h4>${escapeHtml(action.name)}</h4><p>${escapeHtml(action.description)}</p></div><footer><span>${formatCost(action.cost)}</span><button class="button compact" data-strategy-action="${action.id}" ${!locked && canAfford(saveSystem.data, action.cost) ? '' : 'disabled'}>EXÉCUTER</button></footer></article>`).join('');
  byId('research-projects').innerHTML = RESEARCH_PROJECTS.map((project) => {
    const complete = saveSystem.data.strategy.unlockedResearchIds.includes(project.id);
    return `<article class="strategy-card ${complete ? 'completed' : ''}"><div><span class="eyebrow">R&D · ${project.hours}H</span><h4>${escapeHtml(project.name)}</h4><p>${escapeHtml(project.description)}</p></div><footer><span>${complete ? 'ACTIF' : formatCost(project.cost)}</span><button class="button compact" data-research-id="${project.id}" ${!locked && !complete && canAfford(saveSystem.data, project.cost) ? '' : 'disabled'}>${complete ? 'TERMINÉ' : 'RECHERCHER'}</button></footer></article>`;
  }).join('');
  // V188: an operation result is logged under its campaign id; the journal shows the campaign name.
  byId('strategy-log').innerHTML = saveSystem.data.strategy.log.slice(0, 10).map((entry) => `<article class="strategy-log-entry ${entry.incident ? 'danger' : ''}"><span>${currentLanguageV185() === 'en' ? 'D' : 'J'}${entry.day} · ${entry.risk || 0}%</span><strong>${annexNameV188(entry?.title) ? escapeHtml(annexNameV188(entry.title)) : escapeHtml(strategyLogTextV188(strategyLogTitleV188(entry, CAMPAIGNS)))}</strong><p>${escapeHtml(strategyLogTextV188(entry.result))}</p></article>`).join('') || '<p class="detail-copy">Le journal attend votre première décision.</p>';
}

function renderModules() {
  const summary = getShipModuleEffects(saveSystem.data);
  const pending = saveSystem.data.hub.pendingModuleActionV71;
  const hasPending = Boolean(pending);
  byId('module-summary').innerHTML = `<span><b>${summary.powerLoad}/${summary.powerCapacity}</b>CHARGE</span><span><b>${summary.sparePower}</b>MARGE</span><span><b>${summary.operational}</b>ACTIFS</span>`;
  const term = byId('module-search').value.trim().toLowerCase();
  const modules = SHIP_MODULES.filter((module) => JSON.stringify(module).toLowerCase().includes(term));
  byId('module-list').innerHTML = modules.map((module) => {
    const installed = saveSystem.data.hub.moduleIds.includes(module.id);
    const integrity = Math.round(saveSystem.data.hub.moduleIntegrity?.[module.id] ?? 100);
    const quote = getModuleQuote(module);
    const available = !saveSystem.data.strategy.currentOperation && summary.sparePower >= module.power && canAfford(saveSystem.data, quote);
    const queued = pending?.moduleId === module.id && pending?.type === (installed ? 'repair' : 'install');
    const action = queued
      ? `<button class="button compact danger" data-module-cancel="${module.id}">ANNULER ORDRE</button>`
      : installed
        ? `<button class="button compact" data-module-repair="${module.id}" ${integrity >= 100 || hasPending ? 'disabled' : ''}>PLANIFIER RÉPARATION</button>`
        : `<button class="button compact" data-module-install="${module.id}" ${available && !hasPending ? '' : 'disabled'}>PLANIFIER INSTALLATION</button>`;
    return `<article class="catalog-card"><span class="eyebrow">${escapeHtml(module.category)} · ${module.power} MW</span><h3>${escapeHtml(module.name)}</h3><p>${escapeHtml((module.effects || []).join(' · '))}</p><div class="mini-tags"><span>NIV ${module.level}</span><span>${installed ? `${integrity}% INTÉGRITÉ` : formatCost(quote)}</span></div><footer><span>${module.id}</span>${action}</footer></article>`;
  }).join('');
}

function renderWorldDetail(world) {
  const state = saveSystem.data.galaxy.worldState[world.id];
  const unlocked = saveSystem.data.galaxy.unlockedWorldIds.includes(world.id);
  const currentHour = absoluteHours(saveSystem.data.clock);
  const diplomacyWindow = Number(saveSystem.data.galaxy.diplomacyWindows?.[world.id]) || 0;
  const remainingHours = Math.max(0, diplomacyWindow - currentHour);
  const diplomacyReason = !unlocked
    ? 'Route verrouillée'
    : saveSystem.data.strategy.currentOperation
      ? 'Opération active : diplomatie suspendue'
      : remainingHours > 0
        ? `Relève diplomatique disponible dans ${Math.ceil(remainingHours)} h`
        : '';
  const diplomacyDisabled = diplomacyReason ? 'disabled' : '';
  const diplomacyTitle = diplomacyReason ? ` title="${escapeHtml(diplomacyReason)}"` : '';
  const diplomacyStatus = remainingHours > 0
    ? `<p class="detail-copy">Relève diplomatique : ${Math.ceil(remainingHours)} h restantes.</p>`
    : '';
  // V188 R-10 (2026-12-05): a destroyed site (Hadley's Hope, 2179) shows no live population.
  const destroyedV188 = destroyedSiteV188(world.id) || collapsedWorldV188(saveSystem.data, world.id), langV188 = document.documentElement.lang === 'en' ? 'en' : 'fr';
  // V188: the close control only shows when the detail is a phone bottom sheet.
  byId('world-detail').innerHTML = `<button type="button" class="button compact world-sheet-close-v188" data-world-sheet-close-v188 aria-label="Fermer le détail du monde">FERMER</button><p class="eyebrow">${escapeHtml(world.sector)} · DANGER ${world.danger}</p><h3 id="world-detail-title-v188" tabindex="-1">${escapeHtml(world.name)}</h3><p>${escapeHtml(world.description)}</p>${destroyedV188 ? `<p class="detail-copy">${escapeHtml(destroyedV188.note[langV188])}</p>` : ''}<div class="mini-tags">${world.biomes.map((biome) => `<span>${escapeHtml(biomeLabelV188(biome))}</span>`).join('')}</div>${voyageUiV188.detailHtml(world)}<div class="data-list"><span>INFESTATION</span><b>${Math.round(state.infestation)}%</b><span>STABILITÉ</span><b>${Math.round(state.stability)}%</b><span>QUARANTAINE</span><b>${Math.round(state.quarantine)}%</b><span>POPULATION</span><b>${destroyedV188 ? escapeHtml(destroyedV188.population[langV188]) : number(state.population)}</b></div>${diplomacyStatus}<div class="button-row"><button class="button compact" data-diplomacy="aid" data-world-id="${world.id}" ${diplomacyDisabled}${diplomacyTitle}>AIDE</button><button class="button compact" data-diplomacy="quarantine" data-world-id="${world.id}" ${diplomacyDisabled}${diplomacyTitle}>QUARANTAINE</button><button class="button compact" data-diplomacy="trade" data-world-id="${world.id}" ${diplomacyDisabled}${diplomacyTitle}>COMMERCE</button></div><button class="button primary wide" data-world-operations="${world.id}" ${unlocked ? '' : 'disabled'}>${unlocked ? 'PLANIFIER SUR CE MONDE' : 'ROUTE VERROUILLÉE'}</button>`;
  voyageUiV188.drawSystem(world);
}

function renderGalaxy() {
  const term = byId('world-search').value.trim().toLowerCase();
  // V188 spec 011: a hidden world (TR-0) is not on the map, nor found by the search, until its campaign reveals it.
  const worlds = WORLDS.filter((world) => !queensWorldHiddenV188(saveSystem.data, world) && JSON.stringify(world).toLowerCase().includes(term));
  const worldCountLabelV188 = document.querySelector('[data-world-count-v188]'), knownWorldsV188 = WORLDS.filter((world) => !queensWorldHiddenV188(saveSystem.data, world)).length;
  if (worldCountLabelV188 && !worldCountLabelV188.textContent.startsWith(`${knownWorldsV188} `)) worldCountLabelV188.textContent = `${knownWorldsV188} MONDES // COLONIES SIMULÉES`;
  // V188: desktop keeps the spiral (left/top); a phone reads --cell-col/--cell-row
  // and the short code. The full name stays in the button for screen readers.
  // V188 spec 015: the positions come from the star chart (light-years); the phone grid keeps the chart's geography.
  const phoneGrid = snapWorldsToPhoneGridV188(worlds.map(world => ({ id: world.id, ...voyageUiV188.chartPercent(world) })));
  const map = byId('star-map');
  map.style.setProperty('--cell-columns', phoneGrid.columns);
  map.style.setProperty('--cell-rows', phoneGrid.rows);
  // RM-6 (owner decision 2026-12-05): one label per place. The variants of a place (« — Basin », « — Foundry »…) orbit
  // the same star; only one of them carries the base name (the Tantalus's orbit, then the selection, then an open
  // route, then the first), which also clears the pile-up around Zeta II Reticuli. The full name stays on the button.
  const chartLabelOwnerV188 = new Map();
  const shipWorldV188 = getShipWorldIdV116(saveSystem.data);
  const labelRankV188 = world => world.id === shipWorldV188 ? 0 : world.id === activeWorld.id ? 1 : saveSystem.data.galaxy.unlockedWorldIds.includes(world.id) ? 2 : 3;
  for (const world of worlds) {
    const base = chartPlaceNameV188(world.name), held = chartLabelOwnerV188.get(base);
    if (!held || labelRankV188(world) < labelRankV188(held)) chartLabelOwnerV188.set(base, world);
  }
  map.innerHTML = worlds.map((world) => {
    const point = voyageUiV188.nodePlacement(world);
    const labelledV188 = chartLabelOwnerV188.get(chartPlaceNameV188(world.name)) === world;
    const cell = phoneGrid.cells.get(world.id) || { col: 0, row: 0 };
    const unlocked = saveSystem.data.galaxy.unlockedWorldIds.includes(world.id);
    const inOrbit = world.id === getShipWorldIdV116(saveSystem.data);
    return `<button class="world-node ${world.id === activeWorld.id ? 'active' : ''} ${unlocked ? '' : 'locked'} ${inOrbit ? 'in-orbit' : ''}" data-world-id="${world.id}" aria-controls="world-detail" aria-current="${inOrbit ? 'location' : 'false'}" aria-label="${escapeHtml(world.name)}${inOrbit ? ' · TANTALUS' : ''}" title="${inOrbit ? 'Tantalus en orbite' : 'Sélectionner une destination'}" style="left:${point.left}%;top:${point.top}%;--cell-col:${cell.col};--cell-row:${cell.row}"><span class="world-node-code-v188" aria-hidden="true">${escapeHtml(worldShortCodeV188(world.name))}</span><span class="world-node-name-v188" data-world-full-name-v188="${escapeHtml(world.name)}"${labelledV188 ? '' : ' hidden'}>${escapeHtml(chartPlaceNameV188(world.name))}${inOrbit ? ' · TANTALUS' : ''}</span></button>`;
  }).join('');
  voyageUiV188.decorateMap(map);
  renderWorldDetail(activeWorld);
  syncWorldSheetV188();
  renderGalaxyJumpV116();
  voyageUiV188.syncHub();
}

// V188 phone bottom sheet for the world detail. Desktop never opens it.
const isGalaxyPhoneV188 = () => Boolean(globalThis.matchMedia?.(GALAXY_PHONE_QUERY_V188).matches);
function syncWorldSheetV188() {
  const layout = document.querySelector('.galaxy-layout');
  const detail = byId('world-detail');
  if (!layout || !detail) return;
  const open = worldSheetOpenV188 && isGalaxyPhoneV188();
  layout.classList.toggle('world-sheet-open-v188', open);
  if (open) {
    detail.setAttribute('role', 'dialog');
    detail.setAttribute('aria-modal', 'false');
    detail.setAttribute('aria-labelledby', 'world-detail-title-v188');
  } else ['role', 'aria-modal', 'aria-labelledby'].forEach(name => detail.removeAttribute(name));
  for (const node of all('.world-node')) node.setAttribute('aria-expanded', String(open && node.dataset.worldId === activeWorld.id));
}
function openWorldSheetV188() {
  audio.cue('panel-chart');
  if (!isGalaxyPhoneV188()) return;
  worldSheetOpenV188 = true;
  syncWorldSheetV188();
  byId('world-detail-title-v188')?.focus({ preventScroll: true });
}
function closeWorldSheetV188({ restoreFocus = true } = {}) {
  if (!worldSheetOpenV188) return;
  worldSheetOpenV188 = false;
  syncWorldSheetV188();
  if (restoreFocus) document.querySelector(`.world-node[data-world-id="${activeWorld.id}"]`)?.focus({ preventScroll: true });
}

let galaxyJumpTimerV116 = null;
let failedJumpOwnerV116 = null;
function renderGalaxyJumpV116() {
  const jump = getJumpReadinessV115(saveSystem.data, activeWorld, WORLDS);
  const state = getJumpProgressV116(saveSystem.data, WORLDS);
  const underway = state && ['charging', 'blocked'].includes(state.phase);
  const destination = underway && WORLDS.find(world => world.id === state.destinationId);
  const failed = failedJumpOwnerV116 && ownsTimelineV84(failedJumpOwnerV116);
  const preparation = underway ? `<p>DESTINATION · ${escapeHtml(destination?.name || '')}</p><p role="status" aria-live="polite" data-jump-countdown-v116>${state.phase === 'blocked' ? `Transit suspendu · ${escapeHtml(state.reason)} · carburant conservé` : failed ? 'Enregistrement refusé · arrivée non confirmée · réessayez ou annulez' : `Stabilisation du champ · T−${Math.ceil(state.remainingMs / 1000)} s`}</p><progress data-jump-progress-v116 max="1" value="${state.progress}" aria-label="Préparation hyperspatiale" style="width:100%;height:14px"></progress><div class="button-row"><button class="button compact" data-cancel-jump-v116>ANNULER SANS DÉBIT</button>${failed ? '<button class="button compact" data-retry-jump-v116>RÉESSAYER L’ARRIVÉE</button>' : ''}</div>` : '';
  // V188 spec 015: the navigation panel (distance, days, fuel, tank, why a jump is refused and what to do, navigator,
  // ship log) is built by the voyage interface. A jump started by the former 8-second preparation (a save made
  // before this lot) keeps its own block here and settles as before.
  // V188 owner decision 2026-11-23 (P-2): the block stays; the panel says why and where to resolve it.
  const infestationGuidanceV188 = underway && !jump.ready ? infestationJumpGuidanceV188(saveSystem.data, document.documentElement.lang) : null;
  const jumpLegacyV188 = underway ? { fuel: getJumpReadinessV115(saveSystem.data, destination, WORLDS, { settling: true }).fuel, days: jumpDaysBetweenV188(state.originWorldId, state.destinationId) } : null;
  const legacyV188 = underway ? `${preparation}<p>${state.phase === 'charging' ? escapeHtml(jumpRouteTextV188(jumpLegacyV188, document.documentElement.lang)) : ''}</p>${infestationGuidanceV188 ? `<div class="hint" role="note" data-jump-infestation-guidance-v188><p>${escapeHtml(infestationGuidanceV188.why)}</p><p>${escapeHtml(infestationGuidanceV188.how)}</p></div>` : ''}` : '';
  const content = voyageUiV188.jumpPanelHtml(activeWorld, legacyV188);
  const panel = byId('galaxy-jump-panel-v116');
  if (panel) panel.outerHTML = content;
  else byId('world-detail').insertAdjacentHTML('beforeend', content);
}

// One scheduler reads the current profile, never an old captured save. The
// durable deadline survives reloads; the transactional wrapper rolls back a
// failed storage write and manual retry prevents a repeated error/toast loop.
// RM-6 (owner decision 2026-12-05): the chart labels a place by its base name (« Fiorina 161 », not
// « Fiorina 161 — Basin »); the detail panel keeps the full record name.
function chartPlaceNameV188(name) { return String(name || '').split(/\s+—\s+/)[0]; }

function tickGalaxyJumpV116() {
  if (standaloneContext || saveSystem.recoveryNeeded || creatorOwnerV84 || saveSystem.data.needsPlayerCreationV84) return;
  // RM-6 (owner decision 2026-12-05): a charge stored ahead of this clock restarts its 8 s here instead of counting
  // down for years; the route is kept and no fuel moves (it is charged on arrival only).
  if (rebaseJumpClockV188(saveSystem.data, WORLDS)) {
    try { saveSystem.commit(); } catch (error) { console.error('Recalage du compte à rebours non enregistré.', error); }
  }
  const state = getJumpProgressV116(saveSystem.data, WORLDS);
  if (state?.phase !== 'charging') return;
  if (failedJumpOwnerV116 && ownsTimelineV84(failedJumpOwnerV116)) return;
  if (!state.remainingMs) {
    const owner = currentOwnerV84();
    const destination = WORLDS.find(world => world.id === state.destinationId);
    // V188 (bible §13.2, Q21): the jump also spends its days in hypersleep; simulateElapsed lets the worlds evolve.
    const result = runTimedMutation(() => {
      const settlement = confirmJumpV115(saveSystem.data, destination, WORLDS);
      if (applyJumpTravelTimeV188(saveSystem.data, settlement)) settlement.result = `${settlement.result} ${jumpArrivalTextV188(document.documentElement.lang, saveSystem.data.galaxy.jumpV116?.travelDaysV188)}`;
      settleJumpArrivalExtrasV188(settlement);
      return settlement;
    }, undefined, { duringTransitV116: true, travelV188: true });
    if (!result && ownsTimelineV84(owner)) { failedJumpOwnerV116 = owner; renderGalaxyJumpV116(); }
    return;
  }
  if (activeView === 'galaxy') {
    const counter = document.querySelector('[data-jump-countdown-v116]');
    const progress = document.querySelector('[data-jump-progress-v116]');
    const label = `Stabilisation du champ · T−${Math.ceil(state.remainingMs / 1000)} s`;
    if (counter && counter.textContent !== label) counter.textContent = label;
    if (progress) progress.value = state.progress;
  }
}

// What every arrival settles after the jump rules, inside the same transaction (the former countdown and the pod
// of spec 015 share it). Returns the number of late messages delivered.
function settleJumpArrivalExtrasV188(settlement) {
  // V188 colony and crew lot (bible §13.2): the messages that followed the Tantalus arrive late, once per jump.
  const lateV188 = deliverTravelMessagesV188(saveSystem.data, settlement, { relayRoomReady: asphodeleRelayReadyV188(saveSystem.data) });
  if (lateV188.length) settlement.result = `${settlement.result} ${travelArrivalNoticeV188(lateV188.length, document.documentElement.lang)}`;
  // V188 spec 011: the first arrival in the orbit of an open arc (Nacre-7, Echo Basin, TR-0), in the same transaction.
  const queensArrivalV188 = recordQueensArrivalV188(saveSystem.data, settlement);
  if (queensArrivalV188) pushCampaignTravelMessageV188(saveSystem.data, queensArrivalV188);
  // V188 spec 016: the same record for campaigns 2-5.
  for (const message of recordAnnexArrivalsV188(saveSystem.data, settlement)) pushCampaignTravelMessageV188(saveSystem.data, message);
  // The seized royal egg hatches when the crew wakes above TR-0: the hub's own quarantine crisis (same transaction).
  if (queensEggCrisisDueV188(saveSystem.data) && startQueensEggCrisisV188(saveSystem.data, createForcedHubCrisisV188))
    settlement.result = `${settlement.result} ${QUEENS_EGG_CRISIS_NOTICE_V188[document.documentElement.lang === 'en' ? 'en' : 'fr']}`;
  const annexCrisisV188 = syncAnnexCrisesV188(saveSystem.data, createForcedHubCrisisV188);
  if (annexCrisisV188) settlement.result = `${settlement.result} ${annexCrisisV188.notice[document.documentElement.lang === 'en' ? 'en' : 'fr']}`;
  return lateV188.length;
}

function startGalaxyJumpSchedulerV116() {
  clearInterval(galaxyJumpTimerV116);
  galaxyJumpTimerV116 = setInterval(tickGalaxyJumpV116, 250);
}

function planArbiterMissionV190(campaignId) {
  const campaign = CAMPAIGNS.find(entry => entry.id === campaignId);
  if (!campaign || !getArbiterMissionV190(campaignId) || !saveSystem.data.galaxy.unlockedWorldIds.includes(campaign.worldId)
    || !arbiterCampaignAccessV190(saveSystem.data.xenoArbiterV190, campaignId).available
    || saveSystem.data.strategy.currentOperation && saveSystem.data.strategy.currentOperation.campaignId !== campaignId) return false;
  try {
    const candidate = clone(saveSystem.data); candidate.strategy.plannedCampaignId = campaignId;
    saveSystem.commit(candidate); renderCampaigns(); renderCommandMissionsV110();
    byId('operation-launch')?.focus({ preventScroll: true }); return true;
  } catch (error) { toast(error.message); return false; }
}

// V188 owner decision A: the filter keeps its values; `MIRE` now names the faithful archives and an annex group is added.
function relabelCampaignFiltersV188() {
  const select = byId('campaign-mode');
  if (!select) return;
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
  for (const entry of MISSION_CLASS_FILTERS_V188) {
    let option = [...select.options].find(item => item.value === entry.value);
    if (!option) { option = document.createElement('option'); option.value = entry.value; select.insertBefore(option, select.options[2] || null); }
    if (option.textContent !== entry.label[lang]) option.textContent = entry.label[lang];
  }
}

function renderCampaigns() {
  const mode = byId('campaign-mode').value;
  const term = byId('campaign-search').value.trim().toLowerCase();
  // V188 spec 005: a locked station mission is not offered.
  // V188 owner decision A (2026-11-28): `MIRE` lists the faithful archives, `class:annex` the annexes; other modes unchanged.
  relabelCampaignFiltersV188();
  const campaigns = unlockedCampaignsV188(CAMPAIGNS).filter((campaign) => campaignMatchesFilterV188(campaign, mode, WORLDS) && JSON.stringify(campaign).toLowerCase().includes(term));
  byId('campaign-list').innerHTML = campaigns.map((campaign, index) => {
    const world = WORLDS.find((entry) => entry.id === campaign.worldId);
    const unlocked = saveSystem.data.galaxy.unlockedWorldIds.includes(campaign.worldId)
      && (!getArbiterMissionV190(campaign.id) || arbiterCampaignAccessV190(saveSystem.data.xenoArbiterV190, campaign.id).available);
    const planned = saveSystem.data.strategy.plannedCampaignId === campaign.id;
    const completed = saveSystem.data.galaxy.completedCampaignIds.includes(campaign.id);
    const classV188 = classifyMissionV188(campaign, WORLDS).classId;
    const eyebrowV188 = classV188 === 'campaign' ? campaign.mode : missionClassLabelV188(classV188, document.documentElement.lang);
    return `<article class="catalog-card ${planned ? 'selected' : ''}" data-index="${index + 1}" data-mission-class-v188="${classV188}"><span class="eyebrow">${escapeHtml(eyebrowV188)} · ${escapeHtml(campaign.source)}</span><h3>${escapeHtml(annexNameV188(campaign) || campaign.name)}</h3><p>${escapeHtml(annexSettingNoteV188(campaign, WORLDS, document.documentElement.lang) || campaign.summary)}</p><div class="mini-tags"><span>${escapeHtml(annexSettingNoteV188(campaign, WORLDS) ? ANNEX_NOSTROMO_SISTER_SHIP_V188.place : campaign.archiveWorld?.name || world?.name || 'Frontier')}</span><span>${escapeHtml(campaignObjectiveLabelV188(campaign.objective))}</span><span>${campaign.routes} routes</span><span>${completed ? 'ACCOMPLIE' : unlocked ? 'OUVERTE' : 'VERROUILLÉE'}</span></div><footer><span>${escapeHtml(campaign.canon)}</span><button class="button compact" data-plan-campaign="${campaign.id}" ${unlocked ? '' : 'disabled'}>${planned ? 'PLANIFIÉE' : 'PLANIFIER'}</button></footer></article>`;
  }).join('');
  renderSpecialOperationsV67(term);
  renderOperationPlan();
}

// V188: the summaries of these two cards were a work order; the player reads what the place is.
const SPECIAL_OPERATION_SUMMARY_V188 = Object.freeze([[/dix annexes physiques/u, 'Le vaisseau et ses annexes : infirmerie, armurerie, serre, quartiers, ateliers et hangar.'],
  [/^Zone physique isolée/u, 'Laboratoire de simulation à bord : choisissez une créature et son nombre, imprimez, combattez, purgez.']]);
function specialOperationStatusV67(operation) {
  if (operation.playable && operation.accessSurface === 'hub') {
    return { label: operation.implementationStatus === 'effective' ? 'ACTIF DANS LE HUB' : 'ACCESSIBLE À BORD', action: 'OUVRIR LE HUB', tone: operation.implementationStatus };
  }
  if (operation.implementationStatus === 'effective') return { label: 'JOUABLE', action: 'PLANIFIER', tone: 'effective' };
  if (operation.implementationStatus === 'partial' && operation.playable) return { label: 'JOUABLE', action: 'PLANIFIER', tone: 'partial' };
  if (operation.implementationStatus === 'partial') return { label: 'INDISPONIBLE', action: 'INDISPONIBLE', tone: 'partial' };
  return { label: 'INDISPONIBLE', action: 'INDISPONIBLE', tone: 'missing' };
}

function renderSpecialOperationsV67(term = '') {
  const list = byId('special-operation-list');
  const summary = byId('special-operation-summary');
  if (!list || !summary) return;
  const activeCampaignId = saveSystem.data.strategy.currentOperation?.campaignId || null;
  const operations = SPECIAL_OPERATIONS_V67
    .filter((operation) => !term || JSON.stringify(operation).toLowerCase().includes(term))
    .slice()
    .sort((left, right) => left.productionOrder - right.productionOrder);
  summary.innerHTML = `<span><b>${SPECIAL_OPERATION_COUNTS_V67.total}</b>OPÉRATIONS</span><span><b>${SPECIAL_OPERATION_COUNTS_V67.playable}</b>JOUABLES</span>`;
  list.innerHTML = operations.map((operation) => {
    const status = specialOperationStatusV67(operation);
    const campaign = operation.campaignId ? CAMPAIGNS.find((entry) => entry.id === operation.campaignId) : null;
    const world = campaign ? WORLDS.find((entry) => entry.id === campaign.worldId) : null;
    const worldUnlocked = world ? saveSystem.data.galaxy.unlockedWorldIds.includes(world.id) : false;
    const planned = Boolean(campaign) && saveSystem.data.strategy.plannedCampaignId === campaign.id;
    const active = Boolean(campaign) && activeCampaignId === campaign.id;
    const blockedByOperation = Boolean(activeCampaignId) && !active;
    const hubSurface = operation.accessSurface === 'hub';
    const canPlan = operation.playable && (hubSurface || worldUnlocked) && !blockedByOperation;
    const action = active ? 'OPÉRATION ACTIVE' : planned ? 'PLANIFIÉE' : status.action;
    const unavailableReason = blockedByOperation ? 'Une autre opération est active.'
      : operation.playable && !hubSurface && !worldUnlocked ? 'Route verrouillée.'
        : operation.playable ? '' : 'Opération indisponible.';
    const actionAttribute = campaign ? `data-plan-campaign="${campaign.id}"` : hubSurface ? 'data-open-hub' : '';
    return `<article class="special-operation-card ${status.tone} ${planned || active ? 'selected' : ''}" data-special-operation="${operation.id}"><header><span class="special-operation-order">DOSSIER ${String(operation.productionOrder).padStart(2, '0')}</span><span class="special-operation-status ${status.tone}">${status.label}</span></header><p class="eyebrow">${escapeHtml(operation.kind === 'system' ? 'SYSTÈME' : 'MISSION')} · ${escapeHtml('REGISTRE TANTALUS')}</p><h3>${escapeHtml(operation.promisedTitle)}</h3><p>${escapeHtml(SPECIAL_OPERATION_SUMMARY_V188.find(([pattern]) => pattern.test(operation.promiseSummary))?.[1] || operation.promiseSummary)}</p><footer><span>${campaign ? escapeHtml(campaign.archiveWorld?.name || world?.name || 'Frontier') : hubSurface ? 'USS TANTALUS' : 'REGISTRE DES OPÉRATIONS'}</span><button class="button compact" ${actionAttribute} ${canPlan ? '' : 'disabled'} title="${escapeHtml(unavailableReason)}">${action}</button></footer></article>`;
  }).join('') || '<p class="special-operation-empty">Aucune opération ne correspond à cette recherche.</p>';
}

function neuroName(profile) {
  return ENEMIES.find((enemy) => enemy.id === profile?.enemyId)?.name || profile?.enemyId || 'Marine standard';
}

function renderAdvanced() {
  const selected = getSelectedAdvancedLoadout(saveSystem.data);
  const profiles = NEURO_XENO_PROFILES.filter((profile) => profile.playerClassCompatible);
  const locked = Boolean(saveSystem.data.strategy.currentOperation);
  const neuroSelect = byId('neuro-profile-select');
  const apexSelect = byId('apex-dossier-select');
  neuroSelect.innerHTML = '<option value="">Marine standard</option>' + profiles.map((profile) => `<option value="${profile.id}" ${selected.neuroProfile?.id === profile.id ? 'selected' : ''}>${escapeHtml(neuroName(profile))} · ${escapeHtml(profile.harness)}</option>`).join('');
  apexSelect.innerHTML = '<option value="">Aucune cible Apex</option>' + APEX_DOSSIERS.map((dossier) => `<option value="${dossier.id}" ${selected.apexDossier?.id === dossier.id ? 'selected' : ''}>${escapeHtml(dossier.name)} · ${number(dossier.reward)} CR</option>`).join('');
  neuroSelect.disabled = locked;
  apexSelect.disabled = locked;
  byId('advanced-loadout-status').innerHTML = `<span>NEURO <b>${escapeHtml(selected.neuroProfile?.id ? neuroName(selected.neuroProfile) : 'MARINE STANDARD')}</b></span><span>APEX <b>${escapeHtml(selected.apexDossier?.name || 'AUCUNE')}</b></span>${locked ? '<span>MANIFESTE VERROUILLÉ PAR OPÉRATION ACTIVE</span>' : ''}`;
}

function renderOperationPlan() {
  // Preserve a genuine existing QZ-18 return, including older saves, before
  // any subsequent plan can replace strategy.lastOperation. No reward/read.
  try {
    const candidate = clone(saveSystem.data);
    const storyChanged = preserveCampaignStoryReturnV160(candidate).changed;
    const convoyChanged = preserveConvoyReturnHistoryV162(candidate).changed;
    const letheChanged = preserveLetheContinuityV163(candidate).changed;
    if (storyChanged || convoyChanged || letheChanged) saveSystem.commit(candidate);
  } catch (error) { toast(error.message); }
  // V188: the first-hour slice routes the briefing to its story chapter; spec 006: during Act V, its next final mission.
  // Playthrough 2026-11-28: the generic fallback is displayed but never stored as the plan.
  const { campaign, persist: planPersistV188 } = resolveOperationPlanV188();
  if (!campaign) return;
  if (planPersistV188) saveSystem.data.strategy.plannedCampaignId = campaign.id;
  const operationWorldId = saveSystem.data.strategy.currentOperation?.worldId;
  const world = WORLDS.find((entry) => entry.id === (operationWorldId || campaign.worldId)) || WORLDS[0];
  const brief = getOperationBrief(saveSystem.data, campaign, world);
  // V188 owner decision 2026-11-22 (round 2): in C3 Noor Okafor stays listed, marked unavailable (at the infirmary) with the reason.
  const preparationCrewV188 = colonyPreparationCrewV188(campaign.id, brief.crewIds);
  const crewNames = preparationCrewV188.deployed.map((id) => resolveCrewDefinitionV85(saveSystem.data.crew.find(member => member.id === id) || { id }, CREW)?.name || id);
  const unavailableCrewRowsV188 = preparationCrewV188.unavailable.map((entry) => `<span>INDISPONIBLE</span><b class="crew-unavailable-v188" data-crew-unavailable-v188="${escapeHtml(entry.id)}">${escapeHtml(entry.status.fr)}</b><span>MOTIF</span><b class="crew-unavailable-reason-v188">${escapeHtml(entry.reason.fr)}</b>`).join('');
  const weapon = WEAPONS.find((entry) => entry.id === saveSystem.data.player.weaponIds.at(-1));
  const equipment = saveSystem.data.player.equipmentIds.map((id) => playerEquipmentNameV188(EQUIPMENT.find((entry) => entry.id === id)?.name || id, currentLanguageV185()));
  const specialOperation = getSpecialOperationByCampaignIdV67(campaign.id);
  const arbiterMissionV190 = getArbiterMissionV190(campaign.id);
  const soloOperationV121 = isSoloSpecialOperationV131(campaign.id) || Boolean(arbiterMissionV190);
  // The Act V convoy race (act5-convoy-race-v188.js) issues the M577 too; literal ids keep this renderer self-contained.
  const convoyOperationV121 = campaign.id === APC_CONVOY_CAMPAIGN_V121.id || /^act5-(last-run|depot-queen)$/.test(campaign.id);
  const issuedVehicle = convoyOperationV121 ? VEHICLES.find(entry => entry.id === 'vehicle-001-m577-armored-personnel-carrier') : specialOperation?.issuedVehicleId
    ? VEHICLES.find((entry) => entry.id === specialOperation.issuedVehicleId)
    : null;
  const vehicle = issuedVehicle || (soloOperationV121 ? null : VEHICLES.find((entry) => entry.id === saveSystem.data.strategy.selectedVehicleId));
  const operation = saveSystem.data.strategy.currentOperation;
  const recovery = getAlphaBravoStrategicRecoveryV69(saveSystem.data);
  const unavailableCrew = (recovery.unavailableCrewIds || []).map((id) => resolveCrewDefinitionV85(saveSystem.data.crew.find(member => member.id === id) || { id }, CREW)?.name || id);
  const recoveryNotice = recovery.canAbandon
    ? `<div class="special-operation-notice"><span>REPRISE BLOQUÉE</span><b>ESCOUADE SOUS LE SEUIL DOCTRINAL</b><p>${recovery.activeCrewCount}/${recovery.minimumCrew} opérateurs actifs · indisponibles : ${escapeHtml(unavailableCrew.join(', ') || 'inconnus')}. Archivez cette sortie pour conserver les pertes sans appliquer de récompense.</p></div>`
    : '';
  const launchDisabled = recovery.canAbandon || (!brief.ready && !operation);
  // V188 full run (2026-11-22): a launch refused for resources names what is missing, under the button.
  const launchMissingV188 = !recovery.canAbandon && !operation && !brief.ready ? missingStrategicCosts(saveSystem.data, brief.cost) : [];
  const launchRefusalV188 = launchMissingV188.length ? `<p class="hint" role="status" data-launch-refusal-v188>${escapeHtml(strategicCostRefusalV188({ missingCosts: launchMissingV188 }, document.documentElement.lang))}${launchMissingV188.some(entry => entry.key === 'supplies') ? ` ${escapeHtml(colonySupplySourcesTextV188(document.documentElement.lang))}` : ''}${launchMissingV188.some(entry => entry.key === 'fuel') ? ` ${escapeHtml(missionFuelSourcesTextV188(document.documentElement.lang))}` : ''}</p>` : '';
  const fiorinaV114 = isFiorinaCampaignV114(campaign);
  const launchLabel = recovery.canAbandon ? 'REPRISE IMPOSSIBLE' : operation ? 'REPRENDRE L’OPÉRATION' : fiorinaV114 ? 'OUVRIR L’ARCHIVE' : 'DÉPLOYER ECHO-9';
  const recoveryAction = recovery.canAbandon
    ? '<button id="operation-abandon-v69" class="button danger-outline wide">ARCHIVER L’OPÉRATION PERDUE</button>'
    : '';
  const specialNoticeCopy = fiorinaV114
    ? 'Reconstitution MIRE en solo : Ripley, outils de la prison, fusées de diversion et Runner unique. Les armes militaires de votre profil restent à bord.'
    : specialOperation?.id === 'cargo-brutal'
    ? `Insertion à pied · ${escapeHtml(issuedVehicle?.name || 'matériel lourd')} fourni dans la zone de mission, sans modifier l’inventaire.`
    : specialOperation?.id === 'narrative-collectables'
      ? 'Enquête QZ-17 · quatre preuves physiques à récupérer · confronter les sources pour ouvrir une vraie route.'
      : specialOperation?.id === 'alpha-bravo-coop'
        ? 'Quatre opérateurs · deux binômes physiques · ordres, pings, tâches réservées, stress et cohésion dynamiques.'
        : specialOperation?.id === 'jeri-false-son'
          ? escapeHtml(JERI_SOLO_BRIEFING_V188)
        : specialOperation?.id === 'alien-survival-systems'
          ? 'Six systèmes physiques · énergie limitée, CCTV active, pression par salle, soudure temporisée, acide persistant et double autorisation d’autodestruction.'
          : escapeHtml(playerBriefV188(campaign, developerModeV110));
  const soloNoticeV121 = soloOperationV121
    ? `<div class="special-operation-notice"><span>INSERTION SOLO</span><b>${convoyOperationV121 ? 'M577 FOURNI · CONVOI À UN OPÉRATEUR' : 'INSERTION À PIED · AUCUN VÉHICULE'}</b><p>${arbiterMissionV190 ? 'ARBITER : relevez les preuves locales dans l’ordre, puis confirmez l’extraction au sas. Tout module AB-40 retrouvé doit rester sous scellés.' : campaign.id === BLACK_COCOON_CAMPAIGN_V121.id ? 'Captivité, récupération du matériel, sortie du complexe puis confinement à bord.' : convoyOperationV121 ? 'Conduite et tourelle du M577 imposé. La sélection générale de véhicule ne remplace pas le convoi.' : campaign.id === ARCHIVE_RELAY_CAMPAIGN_V122.id ? 'Enquête originale du Tantalus : PDA, relais électrique, six documents départementaux et confrontation. Aucune identité personnelle ne peut être déduite du badge seul.' : 'Survivre au sas C-12, tenir la défense puis rejoindre l’extraction.'} Aucun binôme physique déployé. Les bonus dépendent du bilan réel.</p></div>`
    : '';
  // V188 owner decision A: a faithful MIRE archive says what it brings back to the campaign (once).
  const mireNoticeV188 = mireArchivePlanNoticeV188(saveSystem.data, campaign.id, document.documentElement?.lang);
  const specialNotice = (specialOperation
    ? `<div class="special-operation-notice"><span>ORDRE PRIORITAIRE</span><b>${escapeHtml(specialOperation.promisedTitle)}</b><p>${specialNoticeCopy}</p></div>`
    : soloNoticeV121) + (mireNoticeV188 ? `<div class="special-operation-notice" data-mire-archive-v188><span>${escapeHtml(missionClassLabelV188('mire-faithful', document.documentElement?.lang))}</span><p>${escapeHtml(mireNoticeV188)}</p></div>` : '')
    // MD-1 (2026-11-29): an earlier added mission changes this one; the plan says how.
    + ((outcome) => outcome ? `<div class="special-operation-notice" data-added-outcome-v188="${escapeHtml(campaign.id)}"><span>${document.documentElement?.lang === 'en' ? 'AFTERMATH' : 'SUITE'}</span><p>${escapeHtml(outcome)}</p></div>` : '')(addedOutcomePlanNoticeV188(saveSystem.data, campaign.id, document.documentElement?.lang));
  // V188 mission loadout rule (bible §6.2, `colony-a-abri`): said in the plan, never a hidden swap.
  const loadoutVerdictV188 = missionLoadoutVerdictV188(campaign, weapon);
  const loadoutNoticeV188 = loadoutVerdictV188.rule
    ? `<div class="special-operation-notice" data-loadout-rule-v188="${loadoutVerdictV188.allowed ? 'allowed' : 'replaced'}"><span>RÈGLE DE MISSION</span><b>PAS D’ARME LOURDE EN ZONE CIVILE</b><p>${loadoutVerdictV188.allowed
      ? 'Arme autorisée pour cette mission.' : `${escapeHtml(weapon?.name || 'Arme lourde')} reste à bord · fusil M41A de dotation pour cette mission.`}</p></div>`
    : '';
  const fiorinaCutV114 = operation ? fiorinaCutForOperationV114(operation) : pendingFiorinaCutV114;
  const fiorinaSelectorV114 = fiorinaV114
    ? `<label class="field" for="fiorina-cut-v114">VERSION DE L’ARCHIVE<select id="fiorina-cut-v114" ${operation ? 'disabled' : ''}>${FIORINA_CUTS_V114.map(cut => `<option value="${cut.id}" ${cut.id === fiorinaCutV114 ? 'selected' : ''}>${escapeHtml(cut.label)} · ${escapeHtml(cut.detail)}</option>`).join('')}</select></label>`
    : '';
  byId('operation-plan').innerHTML = `<span class="eyebrow">PLAN OPÉRATIONNEL · ${escapeHtml(campaign.mode)}</span><h3>${escapeHtml(annexNameV188(campaign) || campaign.name)}</h3><p>${escapeHtml(campaignObjectiveLabelV188(campaign.objective))} · ${escapeHtml(annexSettingNoteV188(campaign, WORLDS) ? ANNEX_NOSTROMO_SISTER_SHIP_V188.place : campaign.archiveWorld?.name || world.name)}</p>${specialNotice}${loadoutNoticeV188}${fiorinaSelectorV114}${recoveryNotice}<div class="operation-risk"><b>${brief.risk}%</b><span>RISQUE</span></div><div class="data-list"><span>TRANSIT</span><b>${brief.hours} h</b><span>COÛT</span><b>${formatCost(brief.cost)}</b><span>RÉCOMPENSE</span><b>${formatCost(brief.reward)}</b>${researchBonusRowV188(campaign)}<span>ESCOUADE</span><b>${fiorinaV114 ? 'RIPLEY · ARCHIVE SOLO' : campaign.id === 'special-nostromo-v131' ? 'ÉQUIPAGE DU NOSTROMO · SOLO' : soloOperationV121 ? 'UN OPÉRATEUR · SOLO' : escapeHtml(crewNames.join(', ') || 'AUCUNE')}</b>${soloOperationV121 ? '' : unavailableCrewRowsV188}<span>ARME</span><b>${fiorinaV114 ? 'FUSÉES DE DIVERSION' : campaign.id === 'special-nostromo-v131' ? 'LANCE-FLAMMES DU NOSTROMO · AUCUNE ARME À FEU' : escapeHtml(weapon?.name || 'AUCUNE')}</b><span>ÉQUIPEMENT</span><b>${fiorinaV114 ? 'OUTILS RÉCUPÉRÉS SUR PLACE' : campaign.id === 'special-nostromo-v131' ? 'DÉTECTEUR DE MOUVEMENT' : escapeHtml(equipment.join(', ') || 'AUCUN')}</b><span>VÉHICULE</span><b>${escapeHtml(vehicle?.name || 'AUCUN')}${issuedVehicle ? ' · FOURNI SUR ZONE' : ''}</b></div><div class="button-row"><button id="operation-launch" class="button primary wide" ${launchDisabled ? 'disabled' : ''}>${launchLabel}</button>${recoveryAction}</div>${launchRefusalV188}`;
  byId('operation-launch').onclick = () => launchCampaign(campaign);
  if (fiorinaV114 && !operation) byId('fiorina-cut-v114').onchange = event => {
    pendingFiorinaCutV114 = event.target.value === 'assembly' ? 'assembly' : 'theatrical';
  };
  mountArbiterDossierV190(byId('operation-plan'), { progress: saveSystem.data.xenoArbiterV190,
    selectedCampaignId: campaign.id, activeOperation: operation,
    worldAvailable: saveSystem.data.galaxy.unlockedWorldIds.includes('world-05-lethe'),
    onPlan: planArbiterMissionV190, onOpenTrials: () => showView('xenotrials') });
  const abandonButton = byId('operation-abandon-v69');
  if (abandonButton) abandonButton.onclick = abandonBlockedOperationV69;
  mountCampaignDebriefV160(byId('operation-plan'), {
    save: saveSystem.data,
    campaignId: campaign.id,
    onReview: (operationId, topicId) => {
      try {
        const candidate = clone(saveSystem.data);
        const result = recordCampaignStoryReviewV160(candidate, operationId, topicId);
        if (!result.ok) return;
        if (result.changed) saveSystem.commit(candidate);
        renderOperationPlan();
        byId('operation-plan').querySelector(`[data-campaign-story-topic="${topicId}"]`)?.focus({ preventScroll: true });
      } catch (error) { toast(error.message); }
    }
  });
  mountCampaignDebriefV161(byId('operation-plan'), {
    save: saveSystem.data,
    campaignId: campaign.id,
    onReview: (operationId, topicId) => {
      try {
        const candidate = clone(saveSystem.data);
        const result = recordCampaignStoryReviewV161(candidate, operationId, topicId);
        if (!result.ok) return;
        const preserved = preserveConvoyReturnHistoryV162(candidate);
        if (result.changed || preserved.changed) saveSystem.commit(candidate);
        renderOperationPlan();
        byId('operation-plan').querySelector(`[data-convoy-story-topic="${topicId}"]`)?.focus({ preventScroll: true });
      } catch (error) { toast(error.message); }
    }
  });
  mountConvoyReturnHistoryV162(byId('operation-plan'), { save: saveSystem.data });
  mountLetheContinuityV163(byId('operation-plan'), {
    save: saveSystem.data,
    onPlan: campaignId => {
      if (saveSystem.data.strategy.currentOperation) return false;
      const selected = CAMPAIGNS.find(entry => entry.id === campaignId);
      if (!selected || !saveSystem.data.galaxy.unlockedWorldIds.includes(selected.worldId)) return false;
      try {
        const candidate = clone(saveSystem.data);
        candidate.strategy.plannedCampaignId = selected.id;
        saveSystem.commit(candidate);
        renderOperationPlan();
        byId('operation-launch')?.focus({ preventScroll: true });
        return true;
      } catch (error) { toast(error.message); return false; }
    },
    onReview: (chapterId, operationId, topicId) => {
      try {
        const candidate = clone(saveSystem.data);
        const result = recordLetheContinuityReviewV163(candidate, chapterId, operationId, topicId);
        if (!result.ok) return false;
        if (result.changed) saveSystem.commit(candidate);
        return true;
      } catch (error) { toast(error.message); return false; }
    }
  });
  // This render may have selected the first unlocked fallback campaign. Keep
  // the player selector synchronized with that exact displayed manifesto.
  renderCommandMissionsV110();
}

/** The campaign the operation plan shows, and whether it may be kept as the planned one: the operation under
 * way, the player's plan, the story recommendations (first-hour slice, Act V), then a generic fallback (the first
 * campaign of an unlocked world). Playthrough 2026-11-28: the fallback is only displayed. Stored during the
 * prologue, it outranked the Act I recommendation, and the Command hero button launched it instead of QZ-17.
 * Shared by the operation plan and launchCampaign(). */
function resolveOperationPlanV188({ continueStory = false } = {}) {
  const data = saveSystem.data, find = id => (typeof id === 'string' && id ? CAMPAIGNS.find(entry => entry.id === id) : null) || null;
  // « CONTINUER / DÉPLOYER » (continueStory): a plan left on a finished main-line chapter gives way to the next story
  // step (playthrough 2026-11-28: QZ-17 done, the button relaunched QZ-17 while the objective asked for QZ-18). The plan
  // view keeps that chapter and its return; its own launch button still replays it.
  const planned = continueStory && storyChapterDoneV188(data, data.strategy.plannedCampaignId) ? null : data.strategy.plannedCampaignId;
  const chosen = find(data.strategy.currentOperation?.campaignId) || find(planned)
    || find(storyStateV188().recommendedCampaignId) || find(deriveStoryCampaignV188(data).recommendedCampaignId);
  if (chosen) return { campaign: chosen, persist: true };
  return { campaign: CAMPAIGNS.find(entry => data.galaxy.unlockedWorldIds.includes(entry.worldId)) || null, persist: false };
}
function procurementActionsV62(record) {
  const kind = record.catalog === 'weapons' ? 'weapon'
    : record.catalog === 'equipment' ? 'equipment'
      : record.catalog === 'vehicles' ? 'vehicle'
        : null;
  if (!kind) return [];
  const source = kind === 'weapon' ? WEAPONS : kind === 'equipment' ? EQUIPMENT : VEHICLES;
  const item = source.find((entry) => entry.id === record.id);
  if (!item) return [];
  const inventoryKey = `${kind}Ids`;
  const owned = saveSystem.data.strategy.inventory[inventoryKey]?.includes(item.id);
  const loadoutLocked = Boolean(saveSystem.data.strategy.currentOperation);
  // V188 (owner decision, 23 Nov. 2026): a weapon admitted with a provisional drawn plaque (194–235) is purchasable now;
  // the rule stands for every other weapon without a native plaque.
  if (kind === 'weapon' && !resolveWeaponVisualProfileV63(item) && !hasProvisionalPlaqueV188(item)) {
    const bridge = getExcelWeaponBridgeV63(item.id);
    const sourceLabel = bridge?.excelIds?.length ? ` · Excel ${bridge.excelIds.join(', ')}` : '';
    return [{
      id: 'visual-required',
      label: 'PLAQUETTE DÉDIÉE REQUISE',
      disabled: true,
      title: `Plaquette d’animation dédiée requise${sourceLabel}`
    }];
  }
  const vehicleGate = kind === 'vehicle' ? getVehicleDeploymentGateV60(item) : null;
  if (vehicleGate && !vehicleGate.ready) {
    // Inspection-only vehicles remain purchasable, never selectable for combat.
    // Historical canon blocks continue to prevent procurement as before.
    if (owned || vehicleGate.status !== VEHICLE_DEPLOYMENT_ATLAS_REQUIRED_V122) return [{
      id: 'visual-required',
      label: vehicleGate.status === VEHICLE_DEPLOYMENT_ATLAS_REQUIRED_V122
        ? 'PILOTAGE BLOQUÉ · ATLAS REQUIS' : 'CANON BLOQUÉ · PLAQUE EXACTE REQUISE',
      disabled: true,
      title: vehicleGate.reason,
      className: 'is-blocked',
      variant: 'danger',
      dataset: { deploymentStatus: vehicleGate.status }
    }];
  }
  // RM-4 (owner decision 2026-12-05): the Yautja weapons leave the main armoury; an owned one stays equippable.
  if (!owned && kind === 'weapon' && !armorySellsWeaponV188(item)) return [{ id: 'yautja-locked', label: YAUTJA_ARMORY_LOCK_V188.label, disabled: true,
    title: YAUTJA_ARMORY_LOCK_V188.title, className: 'is-blocked', variant: 'danger', dataset: {} }];
  if (!owned) {
    const quote = getProcurementQuote(saveSystem.data, kind, item);
    return [{
      id: 'procure',
      label: loadoutLocked ? 'OPÉRATION ACTIVE' : `ACQUÉRIR · ${formatCost(quote)}`,
      disabled: loadoutLocked || !canAfford(saveSystem.data, quote),
      title: loadoutLocked ? 'Opération active : manifeste verrouillé' : '',
      dataset: { procureKind: kind, procureId: item.id }
    }];
  }
  const equipped = kind === 'vehicle'
    ? saveSystem.data.strategy.selectedVehicleId === item.id
    : saveSystem.data.player[inventoryKey]?.includes(item.id);
  return [{
    id: kind === 'vehicle' ? 'select-vehicle' : 'equip',
    label: equipped ? 'AFFECTÉ' : loadoutLocked ? 'OPÉRATION ACTIVE' : kind === 'vehicle' ? 'AFFECTER' : 'ÉQUIPER',
    disabled: equipped || loadoutLocked,
    title: loadoutLocked ? 'Opération active : manifeste verrouillé' : '',
    dataset: kind === 'vehicle'
      ? { selectVehicle: item.id }
      : { equipId: item.id, equipKind: kind }
  }];
}

function setupCatalogsV62() {
  armoryCatalogV62 = new CatalogWorkbenchV62({
    root: byId('armory-catalog-v62'),
    tree: byId('armory-catalog-tree'),
    list: byId('armory-list'),
    detail: byId('armory-catalog-detail'),
    search: byId('armory-search'),
    catalogs: ['weapons'],
    getActions: procurementActionsV62,
    limit: 250
  });
  enemyCatalogV62 = new CatalogWorkbenchV62({
    root: byId('enemy-catalog-v62'),
    tree: byId('enemy-catalog-tree'),
    list: byId('enemy-list'),
    detail: byId('enemy-catalog-detail'),
    search: byId('enemy-search'),
    catalogs: ['enemies'],
    predicate: (record) => {
      const biology = byId('biology-filter').value;
      return biology === 'all' || record.taxonomy.family === biology;
    },
    limit: CATALOG_COUNTS_V62.enemies,
    getDiscoveryV88: id => getEnemyDiscoveryV88(saveSystem.data.enemyDiscoveryV88, id)
  });
  vehicleCatalogV62 = new CatalogWorkbenchV62({
    root: byId('vehicle-catalog-v62'),
    tree: byId('vehicle-catalog-tree'),
    list: byId('vehicle-list'),
    detail: byId('vehicle-catalog-detail'),
    search: byId('vehicle-search'),
    catalogs: ['vehicles'],
    getActions: procurementActionsV62,
    limit: 300
  });
}

function disposePlayerAppearancePreviewV126() {
  appearancePreviewEpochV126 += 1;
  const preview = appearancePreviewV126;
  appearancePreviewV126 = null;
  preview?.dispose();
}

function renderPlayerAppearanceV126() {
  disposePlayerAppearancePreviewV126();
  let panel = byId('player-appearance-v126');
  if (!panel) {
    panel = document.createElement('section');
    panel.id = 'player-appearance-v126';
    panel.className = 'panel';
    panel.setAttribute('aria-label', 'Tenue de terrain de J1 et J2');
    byId('armory-catalog-v62').insertAdjacentElement('afterend', panel);
    panel.addEventListener('change', event => {
      const select = event.target.closest('[data-appearance-animation-v127]');
      if (!select || !panel.contains(select)) return;
      const weaponDescriptor = resolvePlayerAppearancePreviewWeaponV127(saveSystem.data, appearanceOwnerV126);
      appearancePreviewAnimationV127 = normalizePlayerAppearancePreviewAnimationV128(select.value, weaponDescriptor);
      appearancePreviewAnimationV127 = appearancePreviewV126?.setAnimation(appearancePreviewAnimationV127) || appearancePreviewAnimationV127;
      select.value = appearancePreviewAnimationV127;
    });
    panel.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || button.disabled || !panel.contains(button)) return;
      if (button.dataset.wardrobeActionV135) {
        const owner = button.dataset.wardrobeOwnerV135, action = button.dataset.wardrobeActionV135;
        if (!['player', 'coop'].includes(owner) || standaloneContext || saveSystem.recoveryNeeded || activeView !== 'armory') return;
        const timeline = currentOwnerV84(), candidate = { ...saveSystem.data, player: clone(saveSystem.data.player) };
        const slot = Number(button.dataset.wardrobeSlotV135);
        try {
          if (action === 'copy') copyPlayerAppearanceV135(candidate, { fromOwner: button.dataset.wardrobeFromV135, toOwner: owner });
          else if (action === 'save') savePlayerWardrobeOutfitV135(candidate, { owner, slot,
            name: panel.querySelector(`[data-wardrobe-name-v135="${slot}"]`)?.value || '' });
          else if (action === 'equip') equipPlayerWardrobeOutfitV135(candidate, { owner, slot });
          else if (action === 'equip-parts') equipPlayerWardrobePartsV140(candidate, { owner, slot,
            parts: [...panel.querySelectorAll(`[data-wardrobe-parts-v140="${slot}"]:checked`)].map(input => input.value) });
          else if (action === 'delete') deletePlayerWardrobeOutfitV135(candidate, { owner, slot });
          else throw new Error('Action de vestiaire inconnue.');
          if (!ownsTimelineV84(timeline)) throw new Error('Le profil a changé. Rouvrez le vestiaire.');
          saveSystem.commit({ player: candidate.player });
        } catch (error) {
          const status = panel.querySelector('[data-wardrobe-status-v135]');
          if (status) status.textContent = error.message;
          toast(error.message); return;
        }
        renderPlayerAppearanceV126();
        const controls = [...panel.querySelectorAll('[data-wardrobe-action-v135]')];
        const focusTarget = controls.find(control => !control.disabled && control.dataset.wardrobeActionV135 === action
          && control.dataset.wardrobeOwnerV135 === owner && (action === 'copy' || Number(control.dataset.wardrobeSlotV135) === slot))
          || controls.find(control => !control.disabled && control.dataset.wardrobeActionV135 === 'save' && Number(control.dataset.wardrobeSlotV135) === slot);
        if (action === 'equip-parts') {
          const details = panel.querySelector(`[data-wardrobe-detail-v140="${slot}"]`);
          if (details) details.open = true;
        }
        focusTarget?.focus({ preventScroll: true });
        const message = action === 'delete' ? 'Casier de tenue libéré.' : action === 'save' ? 'Tenue enregistrée dans votre casier.'
          : action === 'equip-parts' ? 'Pièces cochées préparées.' : 'Tenue préparée.';
        panel.querySelector('[data-wardrobe-status-v135]').textContent = message;
        toast(message);
        return;
      }
      if (button.hasAttribute('data-appearance-facing-v126')) {
        appearancePreviewFacingV126 = Number(button.dataset.appearanceFacingV126) < 0 ? -1 : 1;
        appearancePreviewV126?.setFacing(appearancePreviewFacingV126);
        for (const option of panel.querySelectorAll('[data-appearance-facing-v126]')) {
          const selected = Number(option.dataset.appearanceFacingV126) === appearancePreviewFacingV126;
          option.setAttribute('aria-pressed', String(selected));
          option.classList.toggle('ghost', !selected);
        }
        return;
      }
      const owner = button.dataset.appearanceOwnerV126 || button.dataset.appearanceResetV126;
      if (!['player', 'coop'].includes(owner)) return;
      if (!button.hasAttribute('data-appearance-item-v126') && !button.hasAttribute('data-appearance-reset-v126')
        && !button.hasAttribute('data-appearance-preset-v129')) {
        appearanceOwnerV126 = owner;
        renderPlayerAppearanceV126();
        panel.querySelector(`button[data-appearance-owner-v126="${owner}"]:not([data-appearance-slot-v126]):not([data-appearance-preset-v129])`)?.focus({ preventScroll: true });
        return;
      }
      // SaveSystem publishes only after storage succeeds. Prepare a separate
      // player record so a failed write cannot leave an unsaved choice active.
      const candidate = { ...saveSystem.data, player: clone(saveSystem.data.player) };
      try {
        if (button.hasAttribute('data-appearance-reset-v126')) resetPlayerAppearanceV126(candidate, owner);
        else if (button.hasAttribute('data-appearance-preset-v129')) equipPlayerAppearancePresetV129(candidate,
          { owner, presetId: button.dataset.appearancePresetV129 });
        else equipPlayerAppearanceV126(candidate, { owner, slot: button.dataset.appearanceSlotV126,
          itemId: button.dataset.appearanceItemV126 || null });
        saveSystem.commit({ player: candidate.player });
      } catch (error) { toast(error.message); return; }
      const slot = button.dataset.appearanceSlotV126;
      const itemId = button.dataset.appearanceItemV126;
      const presetId = button.dataset.appearancePresetV129;
      renderPlayerAppearanceV126();
      panel.querySelector(presetId
        ? `button[data-appearance-owner-v126="${owner}"][data-appearance-preset-v129="${presetId}"]`
        : slot
          ? `button[data-appearance-owner-v126="${owner}"][data-appearance-slot-v126="${slot}"][data-appearance-item-v126="${itemId}"]`
          : `button[data-appearance-reset-v126="${owner}"]`)?.focus({ preventScroll: true });
    });
  }
  const weaponDescriptor = resolvePlayerAppearancePreviewWeaponV127(saveSystem.data, appearanceOwnerV126);
  appearancePreviewAnimationV127 = normalizePlayerAppearancePreviewAnimationV128(appearancePreviewAnimationV127, weaponDescriptor);
  panel.innerHTML = playerAppearancePanelHtmlV126(saveSystem.data, { owner: appearanceOwnerV126,
    facing: appearancePreviewFacingV126, animation: appearancePreviewAnimationV127, weaponDescriptor });
  if (activeView === 'armory' && !byId('app').hidden) {
    const canvas = byId('player-appearance-preview-v126');
    const status = panel.querySelector('[data-appearance-preview-status-v126]');
    const epoch = appearancePreviewEpochV126;
    status.textContent = 'Chargement de l’aperçu de la tenue…';
    appearancePreviewV126 = createPlayerAppearancePreviewV126(canvas, {
      appearance: normalizePlayerAppearanceV126(saveSystem.data.player[appearanceOwnerV126 === 'coop' ? 'coopAppearanceV126' : 'appearanceV126']),
      reducedMotion: saveSystem.data.settings.reducedMotion === true,
      animation: appearancePreviewAnimationV127, facing: appearancePreviewFacingV126, weaponDescriptor,
      onStatus: result => {
        if (epoch !== appearancePreviewEpochV126 || activeView !== 'armory' || byId('player-appearance-preview-v126') !== canvas) return;
        status.textContent = result?.message || (result?.ready ? 'Aperçu de la tenue préparée.' : 'Aperçu temporairement indisponible.');
      }
    });
  }
}

function renderArmory() {
  if (!armoryCatalogV62) return;
  const catalog = byId('armory-kind').value === 'equipment' ? 'equipment' : 'weapons';
  const coverage = weaponCoverageReportV121(), filter = byId('armory-model-filter-v121');
  byId('armory-count-v121').textContent = `${coverage.geometricFamilies} MODÈLES D’ARMES // ${coverage.finishVariants} FINITIONS // ${CATALOG_COUNTS_V62.equipment} ÉQUIPEMENTS`;
  filter.hidden = catalog !== 'weapons';
  armoryCatalogV62.setPredicate(record => {
    // RM-4 (2026-12-05): a Yautja weapon is listed only when already owned (save compatibility).
    if (catalog === 'weapons' && !armoryListsWeaponV188(WEAPONS.find(entry => entry.id === record.id), saveSystem.data)) return false;
    if (catalog !== 'weapons' || filter.value === 'all') return true;
    const reference = resolveWeaponReferenceCoverageV121(record.id);
    if (filter.value === 'models') return reference && !reference.isFinishVariant;
    if (filter.value === 'finishes') return reference?.isFinishVariant === true;
    return reference?.dedicatedNativePlate === true && !reference.isFinishVariant;
  });
  if (armoryCatalogV62.getSnapshot().catalogs[0] !== catalog) armoryCatalogV62.setCatalogs([catalog]);
  else armoryCatalogV62.refresh();
  let userPanel = byId('user-equipment-v95');
  if (!userPanel) {
    userPanel = document.createElement('section');
    userPanel.id = 'user-equipment-v95';
    userPanel.className = 'panel';
    userPanel.setAttribute('aria-label', 'Dotation des références utilisateur');
    byId('armory-catalog-v62').insertAdjacentElement('afterend', userPanel);
    userPanel.addEventListener('click', event => {
      const button = event.target.closest('[data-user-equipment-v95]');
      if (!button || button.disabled) return;
      try {
        if (button.dataset.unequipV95) unequipUserEquipmentV95(saveSystem.data, button.dataset.unequipV95);
        else equipUserEquipmentV95(saveSystem.data, button.dataset.userEquipmentV95);
        saveSystem.commit();
        renderAll();
        toast('Dotation de référence enregistrée pour la prochaine opération.');
      } catch (error) { toast(error.message); }
    });
  }
  userPanel.innerHTML = userEquipmentPanelHtmlV95(saveSystem.data);
  userPanel.hidden = !userPanel.innerHTML;
  // Historical armory procurement remains the only purchase route.
  // Archive dossiers are read-only and never act as catalog weapons.
  let resupplyMount = byId('armory-resupply-mount-v174');
  if (!resupplyMount) {
    resupplyMount = document.createElement('div');
    resupplyMount.id = 'armory-resupply-mount-v174';
    userPanel.insertAdjacentElement('afterend', resupplyMount);
  }
  resupplyMount.innerHTML = renderArmoryResupplyV174(saveSystem.data);
  let sourcePanel = byId('armory-fidelity-mount-v170');
  if (!sourcePanel) {
    const mount = document.createElement('div');
    mount.id = 'armory-fidelity-mount-v170';
    byId('armory-catalog-v62').insertAdjacentElement('afterend', mount);
    sourcePanel = mount;
  }
  // RM-5 (2026-12-05): the weapon fidelity ledger (sources, plaque status) is developer evidence, not an armoury panel.
  const wasOpen = sourcePanel.querySelector('details')?.open === true;
  sourcePanel.innerHTML = developerModeV110 ? renderWeaponFidelityDossiersV170() : '';
  sourcePanel.hidden = !developerModeV110;
  if (wasOpen && developerModeV110) sourcePanel.querySelector('details').open = true;
  renderPlayerAppearanceV126();
}

function renderEnemies() {
  if (!enemyCatalogV62) return;
  enemyCatalogV62.developerModeV110 = developerModeV110;
  for (const id of ['user-specimen-bench-v106', 'user-reference-library-v100', 'user-reference-effects-v95']) {
    if (!developerModeV110) byId(id)?.remove();
  }
  if (developerModeV110 && !byId('user-specimen-bench-v106')) byId('enemy-catalog-v62').insertAdjacentElement('afterend', createUserSpecimenBenchV106(document));
  if (developerModeV110 && !byId('user-reference-library-v100')) {
    const references = createUserReferenceLibraryV100(document, { onOpenEnemy: id => {
      byId('biology-filter').value = 'all';
      enemyCatalogV62.setPredicate(() => true);
      enemyCatalogV62.setQuery('');
      if (enemyCatalogV62.selectEntry(id, { focus: true })) byId('enemy-catalog-detail').scrollIntoView({ block: 'start', behavior: 'instant' });
    } });
    byId('enemy-catalog-v62').insertAdjacentElement('beforebegin', references);
  }
  if (developerModeV110 && !byId('user-reference-effects-v95')) {
    const effects = createUserReferenceEffectsGalleryV95(document);
    if (effects) byId('enemy-catalog-v62').insertAdjacentElement('afterend', effects);
  }
  const archived = CATALOG_RECORDS_V62.filter(record => record.catalog === 'enemies' && record.catalogPolicyV105?.archived).length;
  byId('enemy-count-v88').textContent = `${CATALOG_COUNTS_V62.enemies} DOSSIERS // ${CATALOG_COUNTS_V62.enemies - archived} COURANTS · ${archived} ARCHIVES HISTORIQUES`;
  enemyCatalogV62.setPredicate((record) => {
    const biology = byId('biology-filter').value;
    return biology === 'all' || record.taxonomy.family === biology;
  });
}

function renderVehicles() {
  const chassis = VEHICLES.filter(entry => !entry.name.includes('—')).length;
  byId('vehicle-count-v121').textContent = `${chassis} CHÂSSIS // ${VEHICLES.length} CONFIGURATIONS // RÔLES PAR SIÈGE`;
  vehicleCatalogV62?.refresh();
}

function ensureCostumeFilterOptions(id, field) {
  const select = byId(id);
  if (!select || select.options.length > 1) return;
  const values = [...new Set(COSTUMES.map((costume) => costume[field]))].sort((a, b) => a.localeCompare(b, 'fr'));
  for (const value of values) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = costumeTermV188(value);
    select.append(option);
  }
}

function runCrewActionV85(action, args, owner) {
  if (standaloneContext || activeView !== 'crew') throw new Error('Ouvrez Echo-9 depuis votre campagne pour gérer le personnel.');
  const actions = { recruit: recruitCandidateV85, refresh: refreshRecruitmentV85, train: trainCrewAptitudeV85,
    conversation: (save, crewId, topicId) => rememberCrewConversationTopicV135(save, crewId, topicId, {
      catalog: CREW, campaignCatalog: CAMPAIGNS, equipmentCatalog: [...WEAPONS, ...EQUIPMENT]
    }),
    transfer: transferCrewGearV85, assign: assignCrewMember, treat: treatCrewMember, marking: setEcho9MarkingV110,
    // Owner decision 2026-11-29 (R1): the one-time notice of story characters restored from an older save.
    'story-crew-notice': (save) => acknowledgeStoryCrewRestoredV188(save),
    'archive-select': (save, id) => { const result = selectPremiumDossierV119(save, id); if (!result.ok) throw new Error('Reconstitution MIRE réussie nécessaire.'); return result; } };
  const result = commitCrewTransactionV85({ saveSystem, owner, ownsOwner: ownsTimelineV84,
    action: actions[action], args, prepare: ensureAdvancedState,
    advanceTime: (candidate, hours) => advanceGalaxy(candidate, { hours, advanceClock: false }) });
  try { refreshActiveHubNpcRoutinesV62(); renderAll(); toast('Dossier Echo-9 enregistré.'); }
  catch (error) { console.error('Dossier enregistré ; actualisation visuelle incomplète.', error); }
  return result;
}

function renderCrew() {
  const loadoutLocked = Boolean(saveSystem.data.strategy.currentOperation);
  const operationLockTitle = loadoutLocked ? ' title="Opération active : manifeste verrouillé"' : '';
  byId('crew-readiness').textContent = `${saveSystem.data.strategy.selectedCrewIds.length}/${MAX_SQUAD_SIZE} AFFECTÉS`;
  if (!crewUiV85) crewUiV85 = new Echo9UiV110({ root: byId('crew-list'), catalog: CREW,
    itemCatalog: [...WEAPONS, ...EQUIPMENT], rules: RECRUITMENT_RULES_V85,
    getOwner: currentOwnerV84, onAction: runCrewActionV85 });
  crewUiV85.update(saveSystem.data);
  ensureCostumeFilterOptions('costume-part-filter', 'part');
  ensureCostumeFilterOptions('costume-body-filter', 'body');
  ensureCostumeFilterOptions('costume-palette-filter', 'palette');
  ensureCostumeFilterOptions('costume-wear-filter', 'wear');
  const filters = {
    part: byId('costume-part-filter').value,
    body: byId('costume-body-filter').value,
    palette: byId('costume-palette-filter').value,
    wear: byId('costume-wear-filter').value
  };
  const activeCostume = getCostumeV119(saveSystem.data.player.costumeId, COSTUMES) || COSTUMES[0];
  byId('costume-preview-name').innerHTML = costumeTermsHtmlV188(costumeCombinationNameV188(activeCostume));
  byId('costume-preview-meta').innerHTML = costumeTermsHtmlV188(activeCostume.collection === 'franchise' ? activeCostume.sourceWork
    : [activeCostume.body, activeCostume.palette, activeCostume.wear].map(costumeTermV188).join(' · '));
  const term = byId('costume-search').value.trim().toLowerCase();
  const costumes = COSTUMES.filter((costume) => (
    (!filters.part || costume.part === filters.part)
    && (!filters.body || costume.body === filters.body)
    && (!filters.palette || costume.palette === filters.palette)
    && (!filters.wear || costume.wear === filters.wear)
    && `${JSON.stringify(costume)} ${costumeCombinationNameV188(costume)} ${costumeTermV188(costume.wear)}`.toLowerCase().includes(term)
  ));
  byId('costume-list').innerHTML = costumes.map((costume) => {
    const selected = saveSystem.data.player.costumeId === costume.id;
    return `<article class="catalog-card ${selected ? 'selected' : ''}"><span class="eyebrow">${costumeTermsHtmlV188([costume.body, costume.wear].map(costumeTermV188).join(' · '))}</span><h3>${costumeTermsHtmlV188(costumeCombinationNameV188(costume))}</h3><footer>${developerModeV110 ? `<span>${costume.id}</span>` : ''}<button class="button compact" data-costume-id="${costume.id}" ${selected || loadoutLocked ? 'disabled' : ''}${operationLockTitle}>${selected ? COSTUME_LOCKER_TEXT_V188.worn : loadoutLocked ? 'OPÉRATION ACTIVE' : 'APPLIQUER'}</button></footer></article>`;
  }).join('') || '<article class="panel"><p>Aucune combinaison ne correspond à ces filtres.</p></article>';
}

// V185: first-hour objectives are written in French by their own modules, with
// values inside. The French text is kept as is; English is chosen by phase and
// its values are read back from the French text.
function translateObjectiveV185(kind, objective) {
  const text = objective?.text;
  if (typeof text !== 'string') return text;
  const freight = medical => tV185(medical ? 'freight.medical' : 'freight.energy', '');
  const freightLower = medical => tV185(medical ? 'freight.medical.lower' : 'freight.energy.lower', '');
  if (kind === 'exercise') {
    const phase = objective.phase === 'console' || objective.phase === 'return' ? objective.phase : 'arm';
    return tKeepFrenchV185(`exercise.${phase}`, text);
  }
  if (kind === 'opening' && objective.phase === 'ready') return tKeepFrenchV185('opening.ready', text, { freight: freight(text.includes('Fret médical')) });
  if (kind === 'port') {
    const seconds = (/\((\d+) s/.exec(text) || [])[1] || '';
    if (objective.phase === 'unload') return tKeepFrenchV185('port.unload', text, { freight: freightLower(text.includes('lot médical')) });
    if (objective.phase === 'triage') return tKeepFrenchV185('port.triage', text, { seconds, note: tV185(text.includes('Votre lot médical') ? 'port.triage.medical' : 'port.triage.energy', '') });
    if (objective.phase === 'power') return tKeepFrenchV185('port.power', text, { seconds });
    if (objective.phase === 'escort' && text.startsWith('CIVILS · Revenez')) return tKeepFrenchV185('port.gather', text);
  }
  return tKeepFrenchV185(`${kind}.${objective.phase}`, text);
}

function renderHubStatus(status = lastHubStatus) {
  lastHubStatus = status || lastHubStatus;
  const deck = status?.deck ?? saveSystem.data.hub.deck;
  const room = status?.roomName || HUB_DECKS[deck]?.rooms.find((entry) => entry.id === saveSystem.data.hub.roomId)?.name || saveSystem.data.hub.roomId;
  byId('hub-deck-label').textContent = tFromFrenchV185(status?.deckName || HUB_DECKS[deck]?.name || `PONT ${deck + 1}`);
  byId('hub-room-label').textContent = tFromFrenchV185(room);
  if (standaloneContext === 'forge-playtest' && forgePlaytest?.kind === 'ship') {
    const session = hubEngine.forgeSessionV141;
    const required = session ? session.project.rooms.filter(entry => session.reachableRoomIds.includes(entry.id))
      .reduce((sum, entry) => sum + entry.cells.filter(cell => cell.type === 'objective'
        && !['background', 'foreground'].includes(cell.layer)).length, 0) : 0;
    byId('hub-deck-label').textContent = 'PARCOURS FRONTIER FORGE';
    byId('hub-onboarding-objective-v84').textContent = session?.complete ? 'PARCOURS TERMINÉ · Retour Frontier Forge pour modifier le projet.'
      : `OBJECTIFS ${session?.completedObjectives.length || 0}/${required} · A/D marcher · W/S grimper · E utiliser`;
    byId('hub-onboarding-objective-v84').hidden = false;
  } else {
    const objectiveV84 = getPlayerOnboardingObjectiveV84(saveSystem.data.onboardingV84);
    const openingObjectiveV88 = getPlayerOpeningObjectiveV88(saveSystem.data.openingV88, saveSystem.data.onboardingV84);
    byId('hub-onboarding-objective-v84').textContent = objectiveV84 && !objectiveV84.completed ? `${saveSystem.data.player.name} · ${translateObjectiveV185('onboarding', objectiveV84)} ${objectiveV84.phase === 'wake' ? tV185('hub.hint.wake', 'E / UTILISER : reprendre le contrôle.') : tV185('hub.hint.walk', 'A/D : marcher · ESPACE : franchir · E / UTILISER : interagir.')}` : '';
    if (openingObjectiveV88) byId('hub-onboarding-objective-v84').textContent = `${translateObjectiveV185('opening', openingObjectiveV88)} · ${tV185('hub.hint.opening', 'A/D marcher · W/S ascenseur · E utiliser')}`;
    const exerciseObjectiveV89 = getOpeningExerciseObjectiveV89(saveSystem.data.openingExerciseV89, saveSystem.data.openingV88, saveSystem.data.onboardingV84);
    if (exerciseObjectiveV89) byId('hub-onboarding-objective-v84').textContent = translateObjectiveV185('exercise', exerciseObjectiveV89);
    const portObjectiveV90 = getPortMeridienObjectiveV90(saveSystem.data.portMeridienV90, saveSystem.data.openingV88, saveSystem.data.onboardingV84);
    if (portObjectiveV90) byId('hub-onboarding-objective-v84').textContent = translateObjectiveV185('port', portObjectiveV90);
    const storyV188 = storyStateV188();
    if (!portObjectiveV90 && !exerciseObjectiveV89 && !(objectiveV84 && !objectiveV84.completed) && storyV188.objective) {
      byId('hub-onboarding-objective-v84').textContent = storyV188.objective;
    }
    // Playthrough 2026-11-28 R6: a confirmed jump (or a wake en route) comes first in the objective panel.
    const voyageObjectiveV188 = hubVoyageObjectiveV188({ story: storyV188.objective,
      blocked: Boolean(portObjectiveV90 || exerciseObjectiveV89 || (objectiveV84 && !objectiveV84.completed)) });
    if (voyageObjectiveV188) byId('hub-onboarding-objective-v84').textContent = voyageObjectiveV188;
    // V188 spec 007 follow-up: the Tantalus objective (« COCYTE · Salle de briefing… ») is not shown aboard the station or on the quay.
    byId('hub-onboarding-objective-v84').hidden = Boolean(hubEngine.isPortMeridienV90?.() || hubEngine.isAsphodeleV188?.());
  }
  byId('exit-hub').textContent = standaloneContext === 'forge-playtest' ? tV185('hub.exitForge', 'RETOUR FRONTIER FORGE')
    : hubEngine.isPortMeridienV90?.() ? tV185('hub.exitPort', 'SUSPENDRE · TABLEAU DE BORD') : tV185('hub.exit', 'QUITTER VERS COMMANDEMENT');
  const provingGroundActiveV81 = Boolean(
    status?.provingGroundActiveV81
    || status?.activeAnnexId === 'proving-ground'
    || status?.roomId === 'proving-ground'
  );
  const provingPhaseV81 = String(status?.provingGroundPhaseV81 || 'idle').toUpperCase();
  const provingScoreV81 = Math.max(0, Number(status?.provingGroundScoreV81) || 0);
  const forgeShipSessionV141 = standaloneContext === 'forge-playtest' && forgePlaytest?.kind === 'ship' ? hubEngine.forgeSessionV141 : null;
  const provingAmmoV81 = `${Math.max(0, Number(status?.provingGroundMagazineV81) || 0)}/${Math.max(0, Number(status?.provingGroundReserveV81) || 0)}`;
  byId('hub-prompt').textContent = translateHubPromptV185(status?.prompt || 'A/D marcher · W/S grimper · C ramper · F tirer · E utiliser');
  byId('hub-system-readout').innerHTML = `<span>${tV185('hub.readout.health', 'SANTÉ')} <b>${Math.round(status?.health ?? saveSystem.data.hub.playerHealth ?? 100)}%</b></span><span>${tV185('hub.readout.threats', 'MENACES')} <b>${status?.threats ?? saveSystem.data.hub.activeCrisis?.count ?? 0}${heldThreatsReadoutV188()}</b></span><span>${tV185('hub.readout.route', 'ROUTE')} <b>${status?.route?.source || 'TANTALUS'}</b></span><span>${provingGroundActiveV81 ? tV185('hub.readout.qualif', 'QUALIF M41A') : tV185('hub.readout.level', 'NIVEAU')} <b>${provingGroundActiveV81 ? `${escapeHtml(provingPhaseV81)} · ${provingScoreV81} · ${provingAmmoV81}` : forgeShipSessionV141 ? tV185('hub.readout.rooms', `${forgeShipSessionV141.reachableRoomIds.length} SALLES`, { count: forgeShipSessionV141.reachableRoomIds.length }) : tV185('hub.readout.zones', `${status?.route?.nodeCount || 26} ZONES`, { count: status?.route?.nodeCount || 26 })}</b></span>`;
  const hubView = document.querySelector('.view[data-panel="hub"]');
  if (hubView) hubView.dataset.provingGroundActiveV81 = String(provingGroundActiveV81);
  all('[data-proving-ground-control-v81]').forEach((button) => {
    button.hidden = !provingGroundActiveV81;
    button.disabled = !provingGroundActiveV81;
  });
  renderHubTrainingControlsV132();
}

/** R6 (2026-11-29): the voyage step that waits for the player, before the story objective ('' when none). */
function hubVoyageObjectiveV188({ story = '', blocked = false } = {}) {
  if (blocked || standaloneContext) return '';
  const voyage = voyageUiV188.hubObjective();
  if (!voyage) return '';
  return voyageInTransitV188(saveSystem.data) || !story ? voyage : `${voyage} · ${story}`;
}

/** V188 2026-11-23 (P-4): threats of a deck-bound crisis waiting on another deck are named with their deck. */
function heldThreatsReadoutV188() {
  const held = hubEngine.crisisHeldThreatsV188?.();
  // R5 (2026-11-29): named by the deck itself (« PONT HABITAT »), the name the hub's deck label shows.
  const name = HUB_DECKS[held?.deck]?.name;
  return held ? ` · ${held.count} ${name ? `· ${tFromFrenchV185(name)}` : `${document.documentElement.lang === 'en' ? 'ON DECK' : 'AU PONT'} ${held.deck}`}` : '';
}

/** The touch pump button exists only while the manual pump option is on. */
function syncPumpTouchButtonV188() {
  const button = byId('mission-pump-v188');
  if (button) button.hidden = saveSystem.data?.settings?.pumpManualV188 !== true;
}

function renderHubTrainingControlsV132() {
  const root = byId('hub-training-controls-v132');
  const model = activeView === 'hub' ? hubEngine.getHubTrainingCommandsV132?.() : null;
  root.hidden = !model?.context;
  // V188 2026-11-23 (R4): outside a console, no stale command button stays in the document.
  if (!model?.context) { if (root.innerHTML) root.innerHTML = ''; return; }
  const rooms = HUB_DECKS.flatMap(deck => deck.rooms);
  const html = model.commands.map(command => {
    const door = command.id === 'door-toggle' ? model.doors.find(door => door.id === command.value) : null;
    const roomName = id => rooms.find(room => room.id === id)?.name || id;
    const label = door ? `${door.locked ? 'Ouvrir' : 'Verrouiller'} ${roomName(door.from)} ↔ ${roomName(door.to)}` : command.label;
    return `<button class="button compact" type="button" data-hub-training-command-v132="${escapeHtml(command.id)}" data-hub-training-value-v132="${escapeHtml(command.value || '')}"${command.enabled === false ? ' disabled' : ''}>${escapeHtml(label)}</button>`;
  }).join('');
  if (root.innerHTML !== html) root.innerHTML = html;
}

function renderEditorStatus() {
  if (!editor) return;
  const snapshot = editor.getSnapshot();
  const validation = snapshot.validation;
  const nativeAudit = editor.controlV136?.getReport();
  const ready = nativeAudit ? nativeAudit.ok : validation.ok;
  const errors = nativeAudit ? nativeAudit.errors : validation.errors;
  byId('editor-mode').value = snapshot.kind;
  byId('editor-validation').innerHTML = ready
    ? `<span class="chip success">PARCOURS PRÊT</span><p>${snapshot.tiles.length} blocs dans cette salle · ${nativeAudit?.reachableRoomIds?.length || 1} salle(s) accessible(s) · ${forgeSaveSystem.data.projects.length} projet(s) Forge.</p>`
    : `<span class="chip danger">PLAN À CORRIGER</span><p>${errors.map(escapeHtml).join(' ')}</p>`;
  if ((forgeSaveSystem.lastWriteV130 || forgeSaveSystem.lastPersistenceV135)?.persisted === false) {
    byId('editor-validation').insertAdjacentHTML('beforeend', '<p role="status">Stockage local indisponible : modifications conservées en mémoire uniquement. Exportez le plan avant de fermer cette page.</p>');
  }
  byId('editor-undo').disabled = !snapshot.canUndo;
  byId('editor-redo').disabled = !snapshot.canRedo;
  byId('editor-play').disabled = !ready;
}

function renderProfiles() {
  const recovery = saveSystem.recoveryNeeded;
  byId('save-recovery-notice').hidden = !recovery;
  if (!recovery) sessionRecoveryExportV144 = null;
  const recoveryLabel = recovery?.status === 'conflict' ? 'profil modifié ou supprimé dans une autre session'
    : recovery?.reason === 'future-schema' ? 'sauvegarde créée par une version plus récente'
      : recovery?.status === 'corrupt' ? 'fichier illisible' : 'stockage inaccessible';
  byId('save-recovery-message').textContent = recovery ? `Profil ${recovery.profile} : ${recoveryLabel}. Les sauvegardes automatiques sont suspendues. Chargez explicitement un profil ou exportez les données avant de choisir.` : '';
  byId('save-session-export-v144').hidden = !sessionRecoveryExportV144;
  byId('profile-list').innerHTML = saveSystem.listProfiles().map((profile) => `<article class="profile-row"><div><strong>PROFIL ${profile.profile}${profile.profile === saveSystem.profile && !recovery ? ' · ACTIF' : ''}</strong><span>${profile.empty ? 'Emplacement vide' : escapeHtml(profile.release || 'Sauvegarde locale')}</span></div><div class="button-row"><button class="button compact" data-profile="${profile.profile}">${profile.empty ? 'CRÉER' : profile.status === 'ready' ? 'CHARGER' : 'RÉESSAYER'}</button>${profile.status === 'corrupt' ? `<button class="button compact" data-export-profile="${profile.profile}">EXPORTER LE FICHIER BRUT</button>` : ''}</div></article>`).join('');
  all('.view[data-panel="settings"] [id^="setting-"]').forEach((control) => { control.disabled = Boolean(recovery); });
  byId('quick-save').disabled = Boolean(recovery);
  byId('save-export').textContent = recovery ? 'EXPORTER LE FICHIER ORIGINAL' : tV185('settings.export', 'EXPORTER LA SAUVEGARDE');
  byId('setting-difficulty').value = saveSystem.data.settings.difficulty;
  if (byId('setting-colorblind-v188')) byId('setting-colorblind-v188').value = saveSystem.data.settings.colorblindV188 || 'off';
  if (byId('setting-text-scale-v188')) byId('setting-text-scale-v188').value = String(saveSystem.data.settings.textScaleV188 || 1);
  keyBindingsUiV188?.render();
  const replayV188 = byId('setting-cinematics-v188');
  if (replayV188) {
    const seen = new Set(['cin-00', ...(saveSystem.data.storyCampaignV188?.cinematicsSeen || [])]);
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    replayV188.replaceChildren(...Object.values(CINEMATICS_V188).filter(entry => seen.has(entry.id)).map(entry => Object.assign(document.createElement('button'), {
      type: 'button', className: 'button wide', textContent: `${entry.id.toUpperCase()} · ${entry.title[lang]}`,
      onclick: () => void playStoryCinematicV188(entry.id, { once: false, record: false }) })));
  }
  if (byId('setting-permadeath-v188')) {
    byId('setting-permadeath-v188').checked = saveSystem.data.settings.crewPermadeathV188 !== false;
    byId('setting-permadeath-v188').disabled = saveSystem.data.settings.crewPermadeathV188 === false;
  }
  for (const key of Object.keys(CUSTOM_DIFFICULTY_BOUNDS_V188)) {
    const element = byId(`setting-custom-${key}-v188`);
    if (element) element.value = saveSystem.data.settings.customDifficultyV188?.[key] ?? 1;
  }
  if (byId('setting-custom-noFalseAlarms-v188')) byId('setting-custom-noFalseAlarms-v188').checked = saveSystem.data.settings.customDifficultyV188?.noFalseAlarms === true;
  if (byId('setting-custom-v188')) byId('setting-custom-v188').hidden = saveSystem.data.settings.difficulty !== 'custom';
  byId('setting-coop').checked = saveSystem.data.settings.coop;
  byId('setting-motion').checked = saveSystem.data.settings.reducedMotion;
  byId('setting-subtitles').checked = saveSystem.data.settings.subtitles;
  if (byId('setting-insertion-full-v188')) byId('setting-insertion-full-v188').checked = saveSystem.data.settings.insertionAlwaysFullV188 === true;
  if (byId('setting-voyage-full-v188')) byId('setting-voyage-full-v188').checked = saveSystem.data.settings.voyageAlwaysFullV188 === true;
  if (byId('setting-pump-manual-v188')) byId('setting-pump-manual-v188').checked = saveSystem.data.settings.pumpManualV188 === true;
  if (byId('setting-squad-rig-v188')) byId('setting-squad-rig-v188').checked = saveSystem.data.settings.squadRigV188 !== false;
  syncPumpTouchButtonV188();
  byId('setting-quality').value = saveSystem.data.settings.quality || 'high';
  byId('setting-renderer').value = saveSystem.data.settings.renderer || 'canvas';
  // Not in the EN catalogue: its entry count is pinned by the published Xeno Trials reviews.
  byId('setting-renderer').parentElement.firstChild.textContent = currentLanguageV185() === 'en' ? 'SKY RENDERING' : 'RENDU DU CIEL';
  byId('setting-contrast').value = saveSystem.data.settings.contrast || 'standard';
  byId('setting-aim-assist').value = saveSystem.data.settings.aimAssist || 'standard';
  byId('setting-screen-shake').value = saveSystem.data.settings.screenShake ?? 0.7;
  byId('setting-effects').value = saveSystem.data.settings.effects ?? 0.7;
  byId('setting-music').value = saveSystem.data.settings.music ?? 0.45;
  const titlePresentation = sanitizeTitleScenePresentationV79(saveSystem.data.presentation?.titleScene);
  const shipOptions = getTitleSceneShipOptionsV87();
  const shipSelect = byId('setting-title-ship-v87');
  const shipName = byId('setting-title-ship-name-v87');
  shipSelect.replaceChildren(...[{ shipId: '', label: 'Selon l’ambiance de la planète' }, ...shipOptions].map((option) => {
    const element = document.createElement('option');
    element.value = option.shipId;
    element.textContent = option.label;
    return element;
  }));
  shipSelect.value = titlePresentation.shipId || '';
  shipName.value = titlePresentation.shipName || 'TANTALUS';
  shipName.disabled = Boolean(recovery) || Boolean(titlePresentation.shipId && !shipOptions.find((option) => option.shipId === titlePresentation.shipId)?.canRename);
}

function renderMissionEquipment() {
  placeablesDockV86?.render();
  byId('mission-squad-command-v132').hidden = !engine.isHiveMissionV131?.() && !engine.getSquadCommandModelV132?.();
}

let costumeArchivesUiV119 = null;
let fieldMediaUiV135 = null;
function fieldMediaOwnerV135() {
  return { ...currentOwnerV84(), createdAt: saveSystem.data.createdAt, identityId: getHubTrainingOperatorIdV132(saveSystem.data) };
}
function canCaptureFieldMediaV135() {
  if (standaloneContext || creatorOwnerV84 || saveSystem.recoveryNeeded) return false;
  if (activeView === 'hub') return ownsTimelineV84(hubOwnerV84) && hubEngine.running;
  return activeView === 'play' && ownsTimelineV84(missionOwnerV78) && engine.running
    && !engine.enemyAtlasLoadingPausedV65 && !engine.userCasteLoadingV88;
}
async function captureFieldFrameV135() {
  if (!canCaptureFieldMediaV135()) throw new Error('Rejoignez le Tantalus ou une mission en cours pour photographier le terrain.');
  const owner = fieldMediaOwnerV135(), hub = activeView === 'hub';
  const canvas = byId(hub ? 'hub-canvas' : 'game-canvas');
  if (!canvas?.width || !canvas?.height || !canvas.getClientRects().length) throw new Error('L’image du terrain n’est pas disponible.');
  const frame = { width: canvas.width, height: canvas.height, scene: hub ? 'hub' : 'mission',
    location: hub ? byId('hub-room-label').textContent : engine.level?.name || engine.campaign?.name || 'Terrain de mission',
    worldId: saveSystem.data.worldId, capturedAt: Date.now() };
  // toBlob snapshots the displayed canvas now; asynchronous encoding never
  // redraws the scene or advances actors to manufacture an observation.
  const blob = await new Promise((resolve, reject) => {
    try { canvas.toBlob(value => value ? resolve(value) : reject(new Error('La photographie n’a pas pu être encodée.')), 'image/png'); }
    catch (error) { reject(error); }
  });
  if (!ownsTimelineV84(owner) || !canCaptureFieldMediaV135()) throw new Error('Le profil ou le terrain a changé pendant la capture.');
  return { ...frame, blob };
}
function setupFieldMediaV135() {
  if (fieldMediaUiV135) return fieldMediaUiV135;
  const repository = createFieldMediaRepositoryV135({ isOwnerCurrent: owner => ownsTimelineV84(owner)
    && !standaloneContext && !saveSystem.recoveryNeeded });
  fieldMediaUiV135 = mountFieldMediaUiV135(byId('field-media-archives-v135'), {
    repository, getOwner: fieldMediaOwnerV135, captureFrame: captureFieldFrameV135, canCapture: canCaptureFieldMediaV135,
    onBusyChange: busy => all('[data-field-media-capture-v135]').forEach(button => { button.disabled = busy; })
  });
  all('[data-field-media-capture-v135]').forEach(button => {
    button.addEventListener('click', async () => {
      if (button.disabled) return;
      button.disabled = true;
      try {
        const result = await fieldMediaUiV135.capture();
        if (result !== false) toast('Photographie conservée dans les Archives de ce profil.');
        else if (fieldMediaUiV135.status.error) toast(fieldMediaUiV135.status.message);
      } catch (error) { toast(error.message); }
      finally { button.disabled = false; }
    });
  });
  return fieldMediaUiV135;
}
function renderAll() {
  renderClock();
  renderCommand();
  renderStrategy();
  renderModules();
  renderGalaxy();
  renderCampaigns();
  renderAdvanced();
  renderArmory();
  renderEnemies();
  renderVehicles();
  renderCrew();
  if (!costumeArchivesUiV119) costumeArchivesUiV119 = new CostumeArchivesUiV119({ root: byId('costume-archives-v119'), COSTUMES, developer: () => developerModeV110,
    onOpenAppearance: presetId => {
      appearanceOwnerV126 = 'player';
      showView('armory');
      if (activeView !== 'armory') return;
      const panel = byId('player-appearance-v126');
      const button = panel?.querySelector(`[data-appearance-preset-v129="${presetId}"]`);
      if (button && !button.disabled) button.focus({ preventScroll: true });
      else {
        const heading = panel?.querySelector('.appearance-presets-heading-v129 h4');
        heading?.setAttribute('tabindex', '-1');
        heading?.focus({ preventScroll: true });
      }
      panel?.scrollIntoView({ block: 'start', behavior: saveSystem.data.settings.reducedMotion ? 'auto' : 'smooth' });
    }
  });
  costumeArchivesUiV119.update(saveSystem.data, { operationLocked: Boolean(saveSystem.data.strategy.currentOperation) });
  renderHubStatus();
  renderEditorStatus();
  renderProfiles();
  renderBioforgeUiV87();
  narrativeArchivesUiV68?.render();
  missionNarrativeArchivesUiV68?.render();
  fieldMediaUiV135?.refresh();
  renderArchiveRelayArchivesV122();
}

function archiveResultMessageV68(result, action) {
  if (action === 'read') {
    if (result?.applied) return 'Lecture enregistrée dans le journal permanent.';
    if (result?.reason === 'already-read') return 'Ce dossier était déjà marqué comme lu.';
    return 'Ce dossier ne peut pas encore être lu.';
  }
  if (result?.applied) return `Décision enregistrée · route ${result.routeUnlockFlag || 'QZ-17'} débloquée.`;
  if (result?.reason === 'already-applied') return 'Cette décision est déjà enregistrée.';
  if (result?.reason === 'decision-locked') return 'La décision opposée est déjà irréversiblement enregistrée.';
  return 'Les preuves nécessaires ne sont pas encore toutes récupérées.';
}

function commitNarrativeMutationV132(mutation) {
  const before = { narrativeArchives: clone(saveSystem.data.narrativeArchives),
    narrativeEvidenceV132: clone(saveSystem.data.narrativeEvidenceV132) };
  try {
    const result = mutation();
    if (result.applied) saveSystem.commit();
    return result;
  } catch (error) { Object.assign(saveSystem.data, before); throw error; }
}

function narrativeArchivesUiOptionsV68(root, { focusFallback = null } = {}) {
  return {
    root,
    focusFallback,
    getState: () => getNarrativeEvidenceModelV132(saveSystem.data),
    onMarkRead: (collectableId) => {
      const result = commitNarrativeMutationV132(() => markNarrativeEvidenceReadV132(saveSystem.data, collectableId));
      return { ...result, message: archiveResultMessageV68(result, 'read') };
    },
    onDecision: (optionId) => {
      const result = commitNarrativeMutationV132(() => recordNarrativeEvidenceDecisionV132(saveSystem.data, optionId));
      if (result.applied) {
        engine.setNarrativeArchivesV68?.(saveSystem.data.narrativeArchives);
      }
      return { ...result, message: result.message || archiveResultMessageV68(result, 'decision') };
    },
    onMediaPlayed: mediaId => commitNarrativeMutationV132(() => markNarrativeMediaPlayedV132(saveSystem.data, mediaId))
  };
}

function setupNarrativeArchivesUiV68() {
  if (narrativeArchivesUiV68) return narrativeArchivesUiV68;
  narrativeArchivesUiV68 = new NarrativeArchivesUiV68(narrativeArchivesUiOptionsV68(byId('narrative-archives-v68')));
  return narrativeArchivesUiV68;
}

function setupMissionArchiveOverlayV68() {
  if (missionArchiveOverlayV68) return missionArchiveOverlayV68;
  missionNarrativeArchivesUiV68 = new NarrativeArchivesUiV68(narrativeArchivesUiOptionsV68(byId('mission-narrative-archives-v68'), {
    focusFallback: byId('close-mission-archives-v68')
  }));
  missionArchiveOverlayV68 = new MissionArchiveOverlayV68({
    root: byId('mission-archives-overlay-v68'),
    reader: missionNarrativeArchivesUiV68,
    engine,
    canvas: byId('game-canvas'),
    closeButton: byId('close-mission-archives-v68')
  });
  return missionArchiveOverlayV68;
}

function setupArchiveRelayReaderV122() {
  archiveRelayReaderV122 ||= new ArchiveRelayReaderV122({ engine, canvas: byId('game-canvas') });
  return archiveRelayReaderV122;
}

function renderArchiveRelayArchivesV122() {
  const library = byId('narrative-archives-v68');
  if (!library?.parentElement) return false;
  let root = byId('archive-relay-archives-v122');
  if (!root) {
    root = document.createElement('section');
    root.id = 'archive-relay-archives-v122';
    root.className = 'panel';
    root.setAttribute('aria-label', 'QZ-18 · Dossier permanent du dernier relais');
    library.parentElement.append(root);
  }
  return renderArchiveRelayArchiveV122(root, saveSystem.data);
}

function openArchiveRelayReaderV122(event) {
  if (event?.operationId !== ARCHIVE_RELAY_CAMPAIGN_V122.specialOperationId || activeView !== 'play'
    || !engine.isArchiveRelayV122?.() || !engine.canArchiveRelayReadV122?.()) return false;
  const operation = saveSystem.data.strategy.currentOperation;
  const ownsCampaign = !standaloneContext && !saveSystem.recoveryNeeded && ownsTimelineV84(missionOwnerV78)
    && missionOwnerV78.operationId === operation?.id && operation.campaignId === ARCHIVE_RELAY_CAMPAIGN_V122.id;
  const ownsSandbox = standaloneContext === 'forge-playtest' && forgePlaytest?.kind === 'mission'
    && forgePlaytest.campaignId === ARCHIVE_RELAY_CAMPAIGN_V122.id;
  if (!ownsCampaign && !ownsSandbox) return false;
  // Synchronous: pausing must happen before the current input/update frame advances.
  return setupArchiveRelayReaderV122().open(event.terminal);
}

function buildCampaignMissionLevelV122(options) {
  const id = options.campaign?.id;
  if (isFiorinaCampaignV114(id)) return buildFiorinaMissionV114(options);
  if (getArbiterMissionV190(id)) return buildArbiterMissionV190(options);
  if (HIVE_CAMPAIGNS_V131.some(c=>c.id===id)) return buildHiveMissionV131(options);
  if (MECHA_CAMPAIGNS_V131.some(c=>c.id===id)) return buildMechaMissionV131(options);
  if (ECOSYSTEM_CAMPAIGNS_V131.some(c=>c.id===id)) return buildEcosystemMissionV131(options);
  if (LEGACY_CAMPAIGNS_V131.some(c=>c.id===id)) return buildLegacyMissionV131(options);
  const builder = id === ARCHIVE_RELAY_CAMPAIGN_V122.id ? buildArchiveRelayLevelV122
    : id === BLACK_COCOON_CAMPAIGN_V121.id ? buildBlackCocoonLevelV121
      : id === APC_CONVOY_CAMPAIGN_V121.id ? buildApcConvoyLevelV121
        : id === C12_HORDE_CAMPAIGN_V121.id ? buildC12HordeLevelV121 : buildMissionLevelV52;
  return builder(options);
}

function setupAlphaBravoCommandDockV69() {
  if (alphaBravoCommandDockV69) return alphaBravoCommandDockV69;
  alphaBravoCommandDockV69 = new AlphaBravoCommandDockV69({
    root: byId('alpha-bravo-command-dock-v69'),
    targetLayer: byId('alpha-bravo-targeting-v69'),
    canvas: byId('game-canvas'),
    engine
  });
  return alphaBravoCommandDockV69;
}

function setupAlienSurvivalDockV70() {
  if (alienSurvivalDockV70) return alienSurvivalDockV70;
  alienSurvivalDockV70 = new AlienSurvivalDockV70({
    root: byId('alien-survival-dock-v70'),
    engine
  });
  alienSurvivalDockV70.startAutoRefresh({ frequencyHz: 8 });
  return alienSurvivalDockV70;
}

function openHiveCommandDockV131(event) {
  if (activeView !== 'play' || !engine.isHiveMissionV131?.() || !engine.hiveCanActV131?.()
    || event?.operationId !== engine.hiveV131?.operationId) return false;
  const operation = saveSystem.data.strategy.currentOperation;
  const owned = !standaloneContext && !saveSystem.recoveryNeeded && ownsTimelineV84(missionOwnerV78)
    && missionOwnerV78.operationId === operation?.id && operation.campaignId === engine.campaign?.id;
  const sandbox = standaloneContext === 'forge-playtest' && forgePlaytest?.campaignId === engine.campaign?.id;
  if (!owned && !sandbox) return false;
  hiveCommandDockV131 ||= new HiveCommandDockV131({ root: byId('mission-runtime-v62'), engine });
  return hiveCommandDockV131.open();
}

function openSquadCommandDockV132() {
  if (activeView !== 'play' || !engine.getSquadCommandModelV132?.()) return false;
  const operation = saveSystem.data.strategy.currentOperation;
  const owned = !standaloneContext && !saveSystem.recoveryNeeded && ownsTimelineV84(missionOwnerV78)
    && missionOwnerV78.operationId === operation?.id && operation.campaignId === engine.campaign?.id;
  const sandbox = standaloneContext === 'forge-playtest' && forgePlaytest?.campaignId === engine.campaign?.id;
  if (!owned && !sandbox) return false;
  squadCommandDockV132 ||= new SquadCommandDockV132({ root: byId('mission-runtime-v62'), engine });
  return squadCommandDockV132.open();
}

function openNarrativeArchivesV68(entryId = '', { markRead = false } = {}) {
  squadCommandDockV132?.close({ restoreFocus: false });
  showView('archives');
  setupNarrativeArchivesUiV68().open(entryId, { markRead });
}

function openMissionNarrativeArchivesV68(entryId = '') {
  return setupMissionArchiveOverlayV68().open(entryId);
}

function captureMissionResumeState({ forRecovery = false } = {}) {
  const operation = saveSystem.data.strategy.currentOperation;
  if (!operation || !engine.mission || standaloneContext || saveSystem.recoveryNeeded && !forRecovery
    || missionOwnerV78?.epoch !== profileEpochV78 || missionOwnerV78?.profile !== saveSystem.profile
    || missionOwnerV78?.operationId !== operation.id) return null;
  const nativeState = engine.captureResumeState?.();
  if (nativeState?.schema === 1 && nativeState.identity) return nativeState;
  const snapshot = engine.getSnapshot?.() || {};
  return {
    checkpoint: engine.checkpoint ? { ...engine.checkpoint } : null,
    player: engine.player ? {
      x: engine.player.x, y: engine.player.y, health: engine.player.health, armor: engine.player.armor,
      ammo: engine.player.ammo, ammoReserve: engine.player.ammoReserve, weapon: engine.player.weaponMode,
      alive: engine.player.alive, downed: engine.player.downed, kills: engine.player.kills
    } : null,
    mission: {
      elapsed: engine.mission.elapsed, retries: engine.mission.retries, casualties: engine.mission.casualties,
      phase: engine.mission.phase
    },
    objectives: { ...engine.mission.objectives },
    inventory: { ...engine.inventory },
    doors: engine.doors.map((door) => ({ id: door.id, open: door.open, progress: door.progress })),
    vents: engine.vents.map((vent) => ({ id: vent.id, open: vent.open, playerTraversedV188: vent.playerTraversedV188 === true })),
    equipment: (snapshot.equipmentRuntime || []).map((item) => ({ id: item.id, remaining: item.remaining, uses: item.uses })),
    pickups: {
      weaponTaken: Boolean(engine.weaponPickup?.taken),
      toolTaken: Boolean(engine.toolPickup?.taken),
      archiveRecovered: Boolean(engine.archiveTerminal?.recovered),
      powerActive: Boolean(engine.powerNode?.active),
      supplies: engine.supplies.map((supply) => ({ id: supply.id, used: supply.used }))
    }
  };
}

function persistMissionResumeState() {
  const state = captureMissionResumeState();
  return state ? recordOperationResumeState(saveSystem.data, state) : false;
}

function commitCurrentRuntimeV78({ includeSessionTime = false } = {}) {
  if (creatorOwnerV84) return saveSystem.data;
  const candidate = clone(saveSystem.data);
  Object.assign(candidate.hub, captureHubPoseV84());
  const state = captureMissionResumeState();
  if (state) recordOperationResumeState(candidate, state);
  if (includeSessionTime) candidate.statistics.playSeconds += Math.floor((Date.now() - sessionStart) / 1000);
  return saveSystem.commit(candidate);
}

function handleQuickSaveV86() {
  if (standaloneContext) { toast('La campagne est verrouillée dans Frontier Forge.'); return false; }
  if (creatorOwnerV84) { toast('Terminez ou annulez la création du personnage avant de sauvegarder.'); return false; }
  try {
    // A visible mission must belong to this profile before claiming it was saved.
    // Recovery errors still come from SaveSystem, with their original explanation.
    if (!saveSystem.recoveryNeeded && engine.running && engine.mission && !captureMissionResumeState()) {
      throw new Error('Mission non enregistrée : cette session ne correspond plus au profil actif.');
    }
    // V188: the mission register decides between free save and terminals (§55.3).
    if (!saveSystem.recoveryNeeded && engine.running && engine.mission?.state === 'active' && engine.missionSavePolicyV188) {
      const policy = engine.missionSavePolicyV188();
      if (!policy.allowed) {
        if (policy.mode === 'terminal') {
          const terminal = engine.beginTerminalSaveV188();
          toast(terminal.allowed ? 'Terminal : sauvegarde en cours, restez à couvert 3 secondes.' : terminal.message);
        } else toast(policy.message);
        return false;
      }
    }
    commitCurrentRuntimeV78({ includeSessionTime: true });
    sessionStart = Date.now(); renderClock(); toast('Sauvegarde locale confirmée.');
    return true;
  } catch (error) { toast(error.message); return false; }
}

function openHorsDesOmbresV010() {
  // RM-7-c: the Marion opens in the host frame, whose title gains a direct return to the Tantalus.
  const opened = launchHorsDesOmbresV010({ save: handleQuickSaveV86, navigate: path => globalThis.location.assign(framedExpeditionEntryV188({ id: 'hors-des-ombres', href: path }).href) });
  if (!opened) titleScreen.liveStatus.textContent = 'Le départ est suspendu : vérifiez la sauvegarde du Tantalus avant de réessayer.';
  return opened;
}

function applyMissionResumeState(state) {
  if (!state || !engine.mission || Number(state.schema) === 1) return false;
  if (state.checkpoint) engine.checkpoint = { ...engine.checkpoint, ...state.checkpoint };
  if (state.player) Object.assign(engine.player, state.player);
  if (state.mission) Object.assign(engine.mission, state.mission);
  if (state.objectives) Object.assign(engine.mission.objectives, state.objectives);
  if (state.inventory) Object.assign(engine.inventory, state.inventory);
  for (const saved of state.doors || []) {
    const door = engine.doors.find((entry) => entry.id === saved.id);
    if (door) Object.assign(door, { open: saved.open, progress: saved.progress });
  }
  for (const saved of state.vents || []) {
    const vent = engine.vents.find((entry) => entry.id === saved.id);
    if (vent) { vent.open = saved.open; vent.playerTraversedV188 = typeof saved.playerTraversedV188 === 'boolean' ? saved.playerTraversedV188 : Boolean(saved.open); }
  }
  for (const saved of state.equipment || []) {
    const equipment = engine.equipmentActions?.get(saved.id);
    if (equipment) Object.assign(equipment, { remaining: saved.remaining, uses: saved.uses });
  }
  if (engine.weaponPickup) engine.weaponPickup.taken = Boolean(state.pickups?.weaponTaken);
  if (engine.toolPickup) engine.toolPickup.taken = Boolean(state.pickups?.toolTaken);
  if (engine.archiveTerminal) engine.archiveTerminal.recovered = Boolean(state.pickups?.archiveRecovered);
  if (engine.powerNode) engine.powerNode.active = Boolean(state.pickups?.powerActive);
  for (const saved of state.pickups?.supplies || []) {
    const supply = engine.supplies.find((entry) => entry.id === saved.id);
    if (supply) supply.used = saved.used;
  }
  return true;
}

const MISSION_INSERTION_MEDIA_V62 = Object.freeze({
  briefing: Object.freeze({
    id: 'tantalus-command-briefing-room-v61',
    path: '/assets/openai/hub/rooms/command-briefing.png',
    alt: 'Salle de briefing physique du Tantalus avant le départ',
    provenance: 'OpenAI project bitmap'
  }),
  preparation: Object.freeze({
    id: 'tantalus-engineering-hangar-v61',
    path: '/assets/openai/hub/rooms/engineering-hangar.png',
    alt: 'Hangar physique du Tantalus pendant la préparation',
    provenance: 'OpenAI project bitmap'
  }),
  'dropship:approach': Object.freeze({
    id: 'tantalus-mission-approach-dropship-v62',
    path: '/assets/openai/mission/insertion/tantalus-dropship-approach-v62.png',
    alt: 'Dropship en approche latérale d’une colonie frontière sous la pluie',
    provenance: 'OpenAI project bitmap'
  }),
  'apc:approach': Object.freeze({
    id: 'tantalus-mission-approach-apc-v62',
    path: '/assets/openai/mission/insertion/tantalus-apc-approach-v62.png',
    alt: 'APC en approche terrestre latérale vers une colonie frontière',
    provenance: 'OpenAI project bitmap'
  }),
  'foot:approach': Object.freeze({
    id: 'tantalus-mission-approach-foot-v62',
    path: '/assets/openai/mission/insertion/tantalus-foot-approach-v62.png',
    alt: 'Escouade de quatre opérateurs en marche d’approche latérale',
    provenance: 'OpenAI project bitmap'
  }),
  deployment: Object.freeze({
    id: 'tantalus-mission-deployment-v62',
    path: '/assets/openai/metroidvania/tantalus-mission-mid.png',
    alt: 'Couche intermédiaire de la zone au point de déploiement',
    provenance: 'OpenAI project bitmap'
  }),
  'player-control': Object.freeze({
    id: 'tantalus-mission-control-transfer-v62',
    path: '/assets/openai/metroidvania/tantalus-mission-foreground.png',
    alt: 'Premier plan jouable au transfert de contrôle tactique',
    provenance: 'OpenAI project bitmap'
  })
});

function destroyMissionInsertionUiV62() {
  missionInsertionUiV62?.destroy();
  missionInsertionUiV62 = null;
  const root = byId('mission-insertion-v62');
  root.hidden = true;
  root.replaceChildren();
  byId('mission-runtime-v62').hidden = false;
}

// A replacement save invalidates delayed insertion callbacks and the old
// native mission, even when two profiles contain the same operation ID.
function discardProfileRuntimeV78() {
  // Revoke all callbacks BEFORE any close/stop hook can attempt persistence.
  profileEpochV78 += 1;
  missionOwnerV78 = null;
  hubOwnerV84 = null;
  bioforgeOwnerV84 = null;
  xenoTrialsOwnerV96 = null;
  hubControlBindingsV133.forEach(binding => binding.clear());
  squadCommandDockV132?.close({ restoreFocus: false });
  if (missionArchiveOverlayV68?.openState) missionArchiveOverlayV68.close({ resume: false, restoreFocus: false });
  if (archiveRelayReaderV122?.openState) archiveRelayReaderV122.close({ resume: false, restoreFocus: false });
  refugeControllerV87.close();
  shipCompanionControllerV87.close();
  if (typeof crewUiV85 !== 'undefined') crewUiV85?.close();
  hubOwnerV84 = null;
  bioforgeOwnerV84 = null;
  if (typeof xenoTrialsUiV96 !== 'undefined') xenoTrialsUiV96?.close();
  if (typeof xenoTrialsOwnerV96 !== 'undefined') xenoTrialsOwnerV96 = null;
  pendingOnboardingDialogV84 = null;
  creatorOwnerV84 = null;
  if (playerCreatorUiV84.dialog.open) playerCreatorUiV84.dialog.close();
  closeHubDialogue({ resume: false, restoreFocus: false });
  closeHubStation({ resume: false });
  pendingMissionLaunchV62 = null;
  hubEngine.stop(false);
  engine.stop();
  bioforgeRuntimeV80.stop({ purge: false, reason: 'profile-change' });
  destroyMissionInsertionUiV62();
}

// V188: what the insertion cinematic plays for this launch, or null. A mid-mission
// resume goes straight back into the level, as before (no landing is replayed).
function insertionCinematicPlanV188(context) {
  if (!context?.world || context.operationLoadout?.resumeState || standaloneContext || isFiorinaCampaignV114(context.campaign)) return null;
  const story = normalizeStoryCampaignV188(saveSystem.data.storyCampaignV188);
  // QZ-17 opens on its own approach cinematic (CIN-10): the insertion stays short before it.
  // V188: the aft-quay arrival opens on its CIN-10 variant, « Le quai nord » on CIN-21 (added-cinematics-v188.js).
  const approachCinematicV188 = context.campaign?.id === 'special-narrative-qz17' ? addedQz17ApproachCinematicV188(selectedLandingSiteV188(saveSystem.data, context.campaign))
    : context.campaign?.id === 'story-quai-nord' ? 'cin-21' : null;
  const storyApproach = Boolean(approachCinematicV188) && !(story.cinematicsSeen || []).includes(approachCinematicV188);
  const { short } = selectInsertionLengthV188({ worldId: context.world.id, seenWorldIds: insertionSeenWorldIdsV188(saveSystem.data, 'insertion'),
    alwaysFull: saveSystem.data.settings.insertionAlwaysFullV188 === true });
  // Owner decision 2026-11-22: the colony streets of C1, C3, C4 are reached on foot (no M577 under the belly).
  const vehicle = getSpecialOperationByCampaignIdV67(context.campaign?.id)?.id === 'cargo-brutal' || COLONY_STREET_NO_APC_IDS_V188.includes(context.campaign?.id) ? null : context.vehicle;
  const handover = buildInsertionHandoverV188({ world: context.world, campaign: context.campaign, templateId: context.missionLevel?.templateId,
    vehicle, short: short || storyApproach });
  return { handover, world: context.world, campaign: context.campaign };
}
const insertionPlayerV188 = new InsertionCinematicPlayerV188();
function insertionCinematicOptionsV188() {
  const settings = saveSystem.data.settings || {};
  return { language: document.documentElement.lang === 'en' ? 'en' : 'fr',
    reducedMotion: Boolean(settings.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    colorblind: colorblindPaletteActiveV188(document), shake: Number.isFinite(settings.screenShake) ? settings.screenShake : .7,
    onCue: (id) => audio.insertionCueV188?.(id) };
}
/** Plays one direction of the cinematic and records the world as seen for it. */
function playInsertionCinematicV188({ world, campaign, handover, direction = 'insertion', placeType = null }) {
  const base = insertionWorldProfileV188(world, { campaign });
  const profile = placeType && placeType !== base.placeType ? { ...base, placeType } : base;
  const sequence = buildInsertionSequenceV188({ direction, profile, mode: handover.mode, short: handover.short });
  return insertionPlayerV188.play(sequence, insertionCinematicOptionsV188()).then((result) => {
    if (result !== 'unavailable' && result !== 'replaced' && !creatorOwnerV84) {
      try { if (markInsertionWorldSeenV188(saveSystem.data, world.id, direction)) saveSystem.commit(); } catch (error) { toast(error.message); }
    }
    if (globalThis.__ATF_INSERTION_V188__) globalThis.__ATF_INSERTION_V188__.last = { direction, result, stats: insertionPlayerV188.lastStats, handover: { ...handover } };
    return result;
  });
}
function startMissionRuntimeV62(context) {
  const plan = insertionCinematicPlanV188(context);
  if (!plan) return startMissionRuntimeNowV62(context, null);
  destroyMissionInsertionUiV62();
  pendingMissionLaunchV62 = context;
  const epoch = profileEpochV78, operationId = saveSystem.data.strategy.currentOperation?.id;
  void playInsertionCinematicV188(plan).then(() => {
    // A profile change or a resolved operation meanwhile cancels the launch.
    if (epoch !== profileEpochV78 || saveSystem.data.strategy.currentOperation?.id !== operationId || pendingMissionLaunchV62 !== context) return;
    startMissionRuntimeNowV62(context, plan.handover);
  });
}
function startMissionRuntimeNowV62(context, insertionHandoverV188 = null) {
  if (deferredCinematicV188) { deferredCinematicV188.resolve('cancelled'); deferredCinematicV188 = null; }
  destroyMissionInsertionUiV62();
  pendingMissionLaunchV62 = null;
  insertionMissionV188 = isFiorinaCampaignV114(context.campaign) ? null : { world: context.world, campaign: context.campaign, handover: insertionHandoverV188
    || buildInsertionHandoverV188({ world: context.world, campaign: context.campaign, templateId: context.missionLevel?.templateId, vehicle: context.vehicle }) };
  extractionFlowV188 = createExtractionFlowV188();
  const {
    campaign, world, worldState, levelSeed, missionLevel,
    weapon, equipment, crew, vehicle, costume, deployment, operationLoadout
  } = context;
  const missionControlsV114 = byId('retreat-mission').closest('.game-toolbar')?.querySelector('.controls');
  if (missionControlsV114) {
    missionControlsV114.dataset.standardControlsV114 ||= missionControlsV114.textContent;
    missionControlsV114.textContent = isFiorinaCampaignV114(campaign)
      ? 'A/D · W/S · ESPACE · F : FUSÉE · E : INTERAGIR · C : CODEX · M : PLAN · P : PAUSE'
      : missionControlsV114.dataset.standardControlsV114;
  }
  if (campaign.mode === 'MIRE') audio.cue('panel-mire');
  engine.setCoop(isFiorinaCampaignV114(campaign) ? false : saveSystem.data.settings.coop);
  missionOwnerV78 = { epoch: profileEpochV78, profile: saveSystem.profile, timeline: saveSystem.data.createdAt, operationId: saveSystem.data.strategy.currentOperation?.id };
  const landingSiteV188 = landingSiteRuntimeV188(campaign, missionLevel, selectedLandingSiteV188(saveSystem.data, campaign));
  engine.start({
    userCasteCampaignV88: !getSpecialOperationByCampaignIdV67(campaign.id)
      && !getArbiterMissionV190(campaign.id)
      && ![BLACK_COCOON_CAMPAIGN_V121.id, APC_CONVOY_CAMPAIGN_V121.id, C12_HORDE_CAMPAIGN_V121.id, ARCHIVE_RELAY_CAMPAIGN_V122.id].includes(campaign.id)
      && !isAct5RaceCampaignV188(campaign.id),
    operationId: deployment.operation.id,
    alien3CutV114: isFiorinaCampaignV114(campaign) ? fiorinaCutForOperationV114(deployment.operation) : undefined,
    // V188 Act V convoy race: towed trailers from the M577 manifest and the decisions already recorded.
    act5RaceV188: act5ConvoySetupV188(saveSystem.data, campaign.id),
    // V188 campaign combat lot C: the walls level, Sanaa's turrets and the recovery attempt of the night of the walls.
    colonySiegeV188: colonySiegeSetupV188(saveSystem.data, campaign.id),
    storyQuaiNordV188: { completed: [...(saveSystem.data.galaxy?.completedCampaignIds || [])].filter(id => id === 'story-quai-nord') },
    // V188: the other missions of bible §5.9-§5.10 (a replay records nothing).
    addedMissionsV188: { completed: [...(saveSystem.data.galaxy?.completedCampaignIds || [])].filter(id => ADDED_MISSION_IDS_V188.includes(id)) },
    // V188 spec 016: improved filters, early-exposure treatments left, extra pressure at the test bench.
    annexCampaignsV188: annexStartOptionsV188(saveSystem.data, campaign.id) || worldMissionStartOptionsV188(saveSystem.data, campaign.id),
    mortalCrewIdsV188: mortalCrewIdsV188(saveSystem.data),
    mireProtocolV188: mireProtocolV188(saveSystem.data),
    arbiterProgressV190: saveSystem.data.xenoArbiterV190,
    seed: levelSeed.seed,
    world: { ...world, ...worldState },
    campaign,
    // V188 spec 011 (game-ai: admissibility first): the campaign's own missions field the reef lineage only.
    enemyCatalog: queensEncounterCatalogV188(campaign.id, ENEMIES),
    weapon,
    equipment,
    crew,
    vehicle,
    costume,
    levelSeed,
    userEquipmentV95: operationLoadout.userEquipmentV95,
    playerAppearanceV126: operationLoadout.playerAppearanceV126,
    coopAppearanceV126: operationLoadout.coopAppearanceV126,
    missionLevel,
    apexDossier: operationLoadout.apexDossier,
    neuroProfile: operationLoadout.neuroProfile,
    difficulty: operationLoadout.difficulty,
    customDifficultyV188: saveSystem.data.settings.customDifficultyV188,
    originV188: saveSystem.data.player.originV188,
    campaignRewardsV188: campaignRewardsV188(saveSystem.data),
    accessibility: {
      reducedMotion: Boolean(saveSystem.data.settings.reducedMotion),
      subtitles: Boolean(saveSystem.data.settings.subtitles),
      aimAssist: saveSystem.data.settings.aimAssist,
      screenShake: saveSystem.data.settings.screenShake
    },
    editorProject: null,
    // V188 contract with the engine: the in-level landing (dropship settles, ramp, marines or M577).
    insertionHandoverV188,
    // Spec 015 (V-7): the landing site chosen from the orbit view (null: the template's own insertion).
    landingSiteV188,
    strategicBriefing: deployment.operation,
    playerIdentityV84: deployment.operation.playerIdentityV84 || null,
    resumeState: operationLoadout.resumeState,
    narrativeArchiveSave: saveSystem.data,
    onNarrativeArchivesChange: () => {
      saveSystem.commit();
      narrativeArchivesUiV68?.render();
    }
  });
  let resumedMissionV88 = engine.lastResumeResult?.applied === true;
  if (operationLoadout.resumeState && !resumedMissionV88) resumedMissionV88 = applyMissionResumeState(operationLoadout.resumeState) === true;
  if (!isFiorinaCampaignV114(campaign) && applyOpeningMissionSuppliesV88(engine, deployment.operation, resumedMissionV88)) {
    try { commitCurrentRuntimeV78(); }
    catch (error) { toast(`Fret chargé, sauvegarde en attente : ${error.message}`); }
  }
  // Restore the saved actors first, then honor the current explicit local-coop
  // setting. The transfer hook preserves their personal equipment and charges.
  engine.setCoop(!isFiorinaCampaignV114(campaign) && Boolean(saveSystem.data.settings.coop));
  setupAlphaBravoCommandDockV69().refresh();
  const activeAlliesV85 = engine.activeSquadActors?.();
  if (Array.isArray(activeAlliesV85) && !engine.isArchiveRelayV122?.() && !isFiorinaCampaignV114(campaign)) byId('mission-log').textContent = missionDeploymentLogV188(engine, activeAlliesV85.length);
  setupAlienSurvivalDockV70().refresh();
  renderMissionEquipment();
  byId('game-canvas').focus({ preventScroll: true });
  // V188: « Le quai nord » opens on CIN-21, « Le moyeu » on CIN-73, the eight side missions on their CIN-A intro
  // (first launch, never on a mid-mission resume; after the landing like every mission cinematic).
  const startCinematicV188 = addedMissionStartCinematicV188(campaign.id, { seen: saveSystem.data.storyCampaignV188?.cinematicsSeen, resumed: resumedMissionV88 });
  if (startCinematicV188) void playStoryCinematicV188(startCinematicV188);
}

function handleMissionInsertionHooksV62(hooks) {
  const operation = saveSystem.data.strategy.currentOperation;
  if (!operation) return;
  for (const hook of hooks) {
    const phase = String(hook.phase || hook.approach || 'active').slice(0, 40);
    recordOperationFlag(saveSystem.data, `insertion-${hook.channel}-${phase}`);
    if (hook.channel === 'audio') audio.ui();
    if (hook.channel === 'camera') byId('mission-insertion-v62').dataset.cameraHook = String(hook.event || phase);
    if (hook.channel === 'objective') byId('mission-log').textContent = `INSERTION · ${insertionPhaseLabelV188(phase, MISSION_INSERTION_PHASE_LABELS_V62).toUpperCase()} · ${campaignObjectiveLabel(operation.campaignId)}`;
  }
  saveSystem.commit();
}

function campaignObjectiveLabel(campaignId) {
  return campaignObjectiveLabelV188(CAMPAIGNS.find((entry) => entry.id === campaignId)?.objective || 'secure the frontier');
}

function startMissionInsertionV62(context) {
  const operation = saveSystem.data.strategy.currentOperation;
  const authoredStory = hasCampaignStoryV160(context.campaign?.id) || hasCampaignStoryV161(context.campaign?.id)
    || hasCampaignStoryV163(context.campaign?.id) || Boolean(getArbiterMissionV190(context.campaign?.id));
  // Preserve mid-mission saves from before this authored opening existed.
  // An insertion paused before deployment still has its own durable phase.
  const legacyStoryResume = authoredStory && context.deployment?.resumed
    && operation?.resumeState && !operation.insertionState;
  if (isSoloSpecialOperationV131(context.campaign?.id) && (!authoredStory || legacyStoryResume)) {
    startMissionRuntimeV62(context);
    return;
  }
  if (!operation) {
    startMissionRuntimeV62(context);
    return;
  }
  let state = null;
  if (operation.insertionState) {
    try {
      state = restoreMissionInsertionV62(operation.insertionState);
      if (state.operationId !== operation.id) state = null;
    } catch {
      state = null;
    }
  }
  state ||= createMissionInsertionV62({
    operation,
    campaign: context.campaign,
    world: context.world,
    mission: context.missionLevel,
    vehicle: getSpecialOperationByCampaignIdV67(context.campaign?.id)?.id === 'cargo-brutal' ? null : context.vehicle,
    crew: context.crew,
    readReceipts: saveSystem.data.strategy.insertionReadReceipts,
    now: Date.now()
  });
  operation.insertionState = clone(state);
  saveSystem.commit();
  if (state.status === 'completed') {
    startMissionRuntimeV62(context);
    return;
  }
  pendingMissionLaunchV62 = context;
  missionInsertionUiV62?.destroy();
  const root = byId('mission-insertion-v62');
  root.hidden = false;
  byId('mission-runtime-v62').hidden = true;
  missionInsertionUiV62 = new MissionInsertionUiV62({
    root,
    state,
    mediaRegistry: MISSION_INSERTION_MEDIA_V62,
    resolveMedia: ({ state, phase }) => resolveCampaignArtV190({ state, phase }) || resolveCampaignArtV179({ state, phase })
      || resolveMissionInsertionMediaV62({ state, phase, mediaRegistry: MISSION_INSERTION_MEDIA_V62 }),
    returnContext: 'command',
    reducedMotion: Boolean(saveSystem.data.settings.reducedMotion),
    onPersist: (serialized, metadata) => {
      const current = saveSystem.data.strategy.currentOperation;
      if (!current || current.id !== operation.id) return;
      current.insertionState = clone(serialized);
      saveSystem.commit();
      if (metadata.reason === 'pause') queueMicrotask(() => showView('command'));
    },
    onHooks: handleMissionInsertionHooksV62,
    onComplete: ({ state: completedState, readReceipt }) => {
      const current = saveSystem.data.strategy.currentOperation;
      if (!current || current.id !== operation.id) return;
      current.insertionState = clone(completedState);
      if (readReceipt) {
        const receipts = saveSystem.data.strategy.insertionReadReceipts;
        const withoutDuplicate = receipts.filter((entry) => entry.key !== readReceipt.key);
        saveSystem.data.strategy.insertionReadReceipts = [...withoutDuplicate, clone(readReceipt)].slice(-128);
      }
      saveSystem.commit();
      startMissionRuntimeV62(pendingMissionLaunchV62 || context);
    }
  });
  missionInsertionUiV62.focusPrimary();
}

function launchCampaign(campaign = null, options = {}) {
  // V188 spec 015: between the pod and the arrival the ship is between two stars.
  if (voyageInTransitV188(saveSystem.data)) {
    toast(document.documentElement.lang === 'en' ? 'The Tantalus is under way: no operation before arrival. Settle the wake, then return to your pod.' : 'Le Tantalus est en route : aucune opération avant l’arrivée. Réglez le réveil, puis retournez à votre caisson.'); return false;
  }
  if (isJumpChargingV116(saveSystem.data)) {
    toast('Départ en opération suspendu pendant la préparation hyperspatiale. Annulez le transit ou attendez l’arrivée.'); return false;
  }
  if (saveSystem.data.portMeridienV90 && saveSystem.data.openingV88?.phase === 'ready' && saveSystem.data.portMeridienV90.phase !== 'complete') {
    toast(getPortMeridienObjectiveV90(saveSystem.data.portMeridienV90, saveSystem.data.openingV88, saveSystem.data.onboardingV84)?.text || 'Terminez le débarquement.');
    showView('hub'); return false;
  }
  const opening = saveSystem.data.openingV88;
  if (opening && !['ready', 'deployed', 'complete'].includes(opening.phase)) {
    toast(getPlayerOpeningObjectiveV88(opening, saveSystem.data.onboardingV84)?.text || 'Terminez votre prise de poste dans le Tantalus.'); return false;
  }
  const portPhase = saveSystem.data.shipPortV1?.phase;
  if (portPhase && !['undocked', 'departed'].includes(portPhase)) {
    toast('Larguez le relais civil au pupitre du hangar avant le départ en opération.'); return false;
  }
  const manifest = validateShipPortDepartureV87(saveSystem.data, { physical: { roomId: 'dropship-hangar' } });
  if (!manifest.ok) {
    toast('Départ suspendu : terminez les transferts et vérifiez le manifeste animalier.'); return false;
  }
  const activeOperation = saveSystem.data.strategy.currentOperation;
  const resumedCampaign = activeOperation
    ? CAMPAIGNS.find((entry) => entry.id === activeOperation.campaignId)
    : null;
  // Playthrough 2026-11-28: same choice as the operation plan (planned, then the story recommendation, then the fallback).
  campaign = resumedCampaign || campaign || resolveOperationPlanV188({ continueStory: true }).campaign;
  if (!campaign) return false;
  // V188 spec 005: the station missions follow their order (intro, S1 → S4, CASSIUS after S2).
  const stationLockV188 = activeOperation ? null : stationLockReasonV188(saveSystem.data, campaign.id);
  if (stationLockV188) { toast(stationLockTextV188(stationLockV188, document.documentElement.lang)); return false; }
  // V188 spec 006: Act V missions follow the line decided at the war council.
  const act5LockV188 = activeOperation ? null : act5LockReasonV188(saveSystem.data, campaign.id);
  if (act5LockV188) { toast(act5LockTextV188(act5LockV188, document.documentElement.lang)); return false; }
  // V188 colony lot: Port-Méridien missions follow the acts, C1 → C4 and the colony tiers (bible §6.2, §6.3).
  const colonyLockV188 = activeOperation ? null : colonyLockReasonV188(saveSystem.data, campaign.id);
  if (colonyLockV188) { toast(colonyLockTextV188(colonyLockV188, document.documentElement.lang)); return false; }
  // V188 spec 011: « La Saison des Reines » follows its call, the Tantalus orbit of Nacre-7 and the arc order.
  const queensLockV188 = activeOperation ? null : queensLockReasonV188(saveSystem.data, campaign.id);
  if (queensLockV188) { toast(queensLockTextV188(queensLockV188, document.documentElement.lang)); return false; }
  // V188 spec 016: the missions of campaigns 2-5 follow their call, their orbit and their arc.
  const annexLockedV188 = activeOperation ? null : annexLockV188(saveSystem.data, campaign.id) || worldMissionLockV188(saveSystem.data, campaign.id);
  if (annexLockedV188) { toast(annexLockedV188.text[document.documentElement.lang === 'en' ? 'en' : 'fr']); return false; }
  // V188 campaign combat lot C: « Le quai nord » opens after Act II (bible §5.10).
  const quaiNordLockV188 = activeOperation ? null : storyQuaiNordLockReasonV188(saveSystem.data, campaign.id);
  if (quaiNordLockV188) { toast(storyQuaiNordLockTextV188(quaiNordLockV188, document.documentElement.lang)); return false; }
  // V188: the other missions of bible §5.9-§5.10 open after their placement in the campaign.
  const addedLockV188 = activeOperation ? null : addedMissionLockReasonV188(saveSystem.data, campaign.id);
  if (addedLockV188) { toast(addedMissionLockTextV188(campaign.id, document.documentElement.lang)); return false; }
  // Act III moral choice (bible §5.3): the M577 manifest is signed before the convoy leaves.
  if (!activeOperation && campaign.id === 'special-apc-convoy' && !normalizeStoryCampaignV188(saveSystem.data.storyCampaignV188).m577Manifest) {
    openM577ManifestDialogV188({ language: document.documentElement.lang, onConfirm: (manifest) => {
      try { const candidate = clone(saveSystem.data); candidate.storyCampaignV188 = { ...normalizeStoryCampaignV188(candidate.storyCampaignV188), m577Manifest: manifest };
        saveSystem.commit(candidate); launchCampaign(campaign); } catch (error) { toast(error.message); }
    } });
    return false;
  }
  // V188 Q-R4 (owner decision of 2026-12-05): no migration; once, at the first departure with the M4A3 in hand
  // and the M41A in the loadout, Velez points to the armory. The line is stored as heard before it shows.
  // An archive (MIRE legacy operation) plays its own cast and gear: no reminder there.
  if (!activeOperation && !options.velezHeardV188 && !LEGACY_CAMPAIGNS_V131.some(entry => entry.id === campaign?.id) && velezM41aReminderDueV188(saveSystem.data)
    && commitCandidateV188(candidate => markVelezM41aReminderV188(candidate))) {
    const line = velezM41aReminderTextV188(document.documentElement.lang);
    openContentSceneDialogV188({ language: document.documentElement.lang, title: line.title, text: line.text,
      options: [{ id: 'armory', label: line.armory }, { id: 'depart', label: line.depart }],
      onChoose: (choice) => { queueMicrotask(() => { if (choice === 'armory') showView('armory'); else launchCampaign(campaign, { velezHeardV188: true }); }); return null; } });
    return false;
  }
  const worldId = activeOperation?.worldId || campaign.worldId;
  const world = WORLDS.find((entry) => entry.id === worldId) || WORLDS[0];
  const worldState = saveSystem.data.galaxy.worldState[world.id];
  const fiorinaV114 = isFiorinaCampaignV114(campaign);
  const missionWorld = fiorinaV114 ? fiorinaArchiveWorldV114(world) : world;
  const before = absoluteHours(saveSystem.data.clock);
  if (!activeOperation && !squadAvailabilityNowV188().ready.length) {
    toast(squadUnavailableMessageV188(squadAvailabilityNowV188(), document.documentElement.lang === 'en' ? 'en' : 'fr'));
    renderOperationPlan(); return false;
  }
  let deployment;
  try {
    deployment = beginOperation(saveSystem.data, campaign, world);
    // V188 spec 007 [PROPOSÉ]: operations leave from the Tantalus drop bay; the UD-4L leaves the station first.
    leaveAsphodeleForOperationV188(saveSystem.data);
  } catch (error) {
    toast(error.message);
    renderOperationPlan();
    return false;
  }
  simulateElapsed(before);
  // V188: advanceGalaxy rebuilds the save root in place, so the operation
  // returned by beginOperation is detached once deployment time elapses. Bind
  // the live record: the level seed, template and signature written below are
  // what resume and the V131 completion receipt read back.
  deployment = rebindDeploymentOperationV188(deployment, saveSystem.data);
  const operationLoadout = resolveOperationDeployment(saveSystem.data, {
    crewCatalog: CREW,
    weaponCatalog: WEAPONS,
    equipmentCatalog: EQUIPMENT,
    vehicleCatalog: VEHICLES,
    costumeCatalog: getAllCostumesV119(COSTUMES),
    neuroProfileCatalog: NEURO_XENO_PROFILES,
    apexDossierCatalog: APEX_DOSSIERS
  });
  const crew = fiorinaV114 ? [] : operationLoadout.crew;
  const weapon = operationLoadout.weapon || WEAPONS[0];
  const equipment = fiorinaV114 ? [] : operationLoadout.equipment;
  const specialOperation = getSpecialOperationByCampaignIdV67(campaign.id);
  const vehicle = fiorinaV114 || getArbiterMissionV190(campaign.id) || [BLACK_COCOON_CAMPAIGN_V121.id, C12_HORDE_CAMPAIGN_V121.id, ARCHIVE_RELAY_CAMPAIGN_V122.id, ...NEW_SPECIAL_CAMPAIGNS_V131.map(c=>c.id)].includes(campaign.id) ? null
    : campaign.id === APC_CONVOY_CAMPAIGN_V121.id || isAct5RaceCampaignV188(campaign.id) ? VEHICLES.find(entry => entry.id === 'vehicle-001-m577-armored-personnel-carrier')
    : specialOperation?.issuedVehicleId
    ? VEHICLES.find((entry) => entry.id === specialOperation.issuedVehicleId) || operationLoadout.vehicle
    : operationLoadout.vehicle;
  const costume = fiorinaV114 ? null : operationLoadout.costume;
  const missionLevel = buildCampaignMissionLevelV122({
    campaign,
    world: { ...missionWorld, ...worldState },
    levelSeeds: LEVEL_SEEDS,
    templateId: deployment.resumed ? deployment.operation.missionTemplateId : null,
    variant: 0
  });
  const levelSeed = missionLevel.levelSeed;
  if (fiorinaV114 && !deployment.resumed) {
    recordOperationFlag(saveSystem.data, 'alien3-assembly-cut', pendingFiorinaCutV114 === 'assembly');
  }
  Object.assign(deployment.operation, {
    levelSeedId: levelSeed.id,
    missionTemplateId: missionLevel.templateId,
    missionLevelSignature: missionLevel.signature,
    specialOperationId: campaign.id === BLACK_COCOON_CAMPAIGN_V121.id ? 'black-cocoon'
      : campaign.id === APC_CONVOY_CAMPAIGN_V121.id ? 'apc-convoy'
      : campaign.id === C12_HORDE_CAMPAIGN_V121.id ? 'c12-horde'
      : campaign.id === ARCHIVE_RELAY_CAMPAIGN_V122.id ? 'archive-relay' : specialOperation?.id || null,
    issuedVehicleId: campaign.id === APC_CONVOY_CAMPAIGN_V121.id ? vehicle.id : specialOperation?.issuedVehicleId || null
  });
  Object.assign(saveSystem.data, { scene: 'mission', worldId: world.id, campaignId: campaign.id, levelSeedId: levelSeed.id });
  // V188 spec 006: the war council's advantages, once per launch of a final mission (not on a resume).
  const act5AdvantagesV188 = deployment.resumed ? [] : applyAct5LaunchAdvantagesV188(saveSystem.data, campaign.id);
  // V188 colony lot: C5 « La nuit des murs » (act5-port-walls) — the walls' level sets the defence, once per launch.
  const colonyC5V188 = deployment.resumed ? null : applyColonyC5LaunchV188(saveSystem.data, campaign.id);
  saveSystem.commit();
  if (act5AdvantagesV188.length) {
    const en = document.documentElement.lang === 'en', labels = { turrets: en ? 'Sanaa’s turret belts (+120 ammunition)' : 'bandes des tourelles de Sanaa (+120 munitions)', armour: en ? 'Cal’s plates (armour 100)' : 'plaques de Cal (blindage 100)', 'intel-gear': en ? 'gear identified at the landing (+20 armour)' : 'matériel identifié à l’atterrissage (+20 blindage)' };
    toast(`${en ? 'War council' : 'Conseil de guerre'} : ${act5AdvantagesV188.map(id => labels[id]).join(', ')}.`);
  }
  if (colonyC5V188) {
    const en = document.documentElement.lang === 'en';
    // Owner decision LC-1 (2026-11-28): no launch bonus; the walls level is told and acts through the siege sentries.
    toast(colonyC5V188.level ? `${en ? 'C5 · Night of the walls: walls level' : 'C5 · La nuit des murs : murs niveau'} ${colonyC5V188.level} · ${en ? 'sentries and wall integrity on the wall' : 'sentinelles et intégrité du mur'}${colonyC5V188.ammo ? ` · +${colonyC5V188.ammo} ${en ? 'ammunition' : 'munitions'}` : ''}${colonyC5V188.armour ? ` · ${en ? 'armour' : 'blindage'} ${colonyC5V188.armour}` : ''}.`
      : (en ? 'C5 · Night of the walls: no rebuilt wall, the port holds with what it has.' : 'C5 · La nuit des murs : aucun mur reconstruit, le port tient avec ce qu’il a.'));
  }
  byId('mission-title').textContent = annexNameV188(campaign) || campaign.name;
  pendingResolutionV121 = null;
  byId('retreat-mission').textContent = 'BATTRE EN RETRAITE';
  delete byId('mission-log').dataset.radioUntilV121;
  byId('mission-log').textContent = `ARGOS · ${campaignObjectiveLabelV188(campaign.objective).toUpperCase()} · ${missionWorld.name} · ${missionLevel.templateLabel.toUpperCase()} · RISQUE ${deployment.operation.risk}%`;
  showView('play');
  startMissionInsertionV62({
    campaign, world: missionWorld, worldState, levelSeed, missionLevel,
    weapon, equipment, crew, vehicle, costume, deployment, operationLoadout
  });
  return true;
}

// Command log: entries written by older saves carry campaign, vehicle or crew
// ids (operation results, loadout, medical). The stored text is kept; only the
// display swaps a known id for its name.
// V188 Q38: the consequence research a success adds on top of the brief reward is announced in the plan.
const RESEARCH_BONUS_LABELS_V188 = Object.freeze({ fr: Object.freeze({ objective: 'objectif', mire: 'MIRE', 'mire-archive': 'archive MIRE' }),
  en: Object.freeze({ objective: 'objective', mire: 'MIRE', 'mire-archive': 'MIRE archive' }) });
function researchBonusRowV188(campaign) {
  const bonus = campaignResearchBonusV188(campaign, { completedCampaignIds: saveSystem.data.galaxy?.completedCampaignIds || [] });
  if (!bonus.total) return '';
  const labels = RESEARCH_BONUS_LABELS_V188[currentLanguageV185() === 'en' ? 'en' : 'fr'];
  const parts = bonus.parts.map(part => `${labels[part.id] || part.id} +${part.amount}`).join(', ');
  return `<span>BONUS R&amp;D</span><b>+${bonus.total} R&amp;D si succès (${escapeHtml(parts)})</b>`;
}
function strategyLogTextV188(text) {
  return String(text ?? '').replace(/[a-z0-9]+(?:-[a-z0-9]+)+/gu, (token) => CAMPAIGNS.find((entry) => entry.id === token)?.name
    || VEHICLES.find((entry) => entry.id === token)?.name
    || (CREW.some((entry) => entry.id === token) || saveSystem.data.crew.some((member) => member.id === token) ? crewDisplayNameV188(token) : token));
}

// Mission log: a crew id (crew-04-noor-okafor) is shown by the member's name.
// Playthrough 2026-11-28 R1: the Command summary and the hero button say who can leave, who convalesces
// and that Echo-9 can field a replacement, instead of a bare « Aucun membre actif ».
function squadAvailabilityNowV188() { return squadAvailabilityV188(saveSystem.data, (member) => crewDisplayNameV188(member.id)); }
function squadSummaryNoteV188() {
  const availability = squadAvailabilityNowV188(), en = document.documentElement.lang === 'en';
  const counts = `<p class="detail-copy" data-squad-availability-v188>${en
    ? `${availability.ready.length} ready · ${availability.convalescent.length} convalescent · ${availability.reserve.length} available at Echo-9`
    : `${availability.ready.length} prêts · ${availability.convalescent.length} en convalescence · ${availability.reserve.length} disponibles à Echo-9`}</p>`;
  const restored = normalizeStoryCrewRestoredV188(saveSystem.data.storyCrewRestoredV188);
  const notice = restored.noticeRead ? '' : `<p class="detail-copy" role="status" data-story-crew-restored-v188>${escapeHtml(
    storyCrewRestoredNoticeV188(restored, en ? 'en' : 'fr', crewDisplayNameV188))}</p>`;
  return availability.ready.length ? counts + notice
    : `${counts}${notice}<p class="detail-copy warning" role="status" data-squad-unavailable-v188>${escapeHtml(squadUnavailableMessageV188(availability, en ? 'en' : 'fr'))}</p>`;
}

function crewDisplayNameV188(id) {
  if (!id) return 'allié';
  return resolveCrewDefinitionV85(saveSystem.data.crew.find((member) => member.id === id) || { id }, CREW)?.name
    || CREW.find((entry) => entry.id === id)?.name || 'allié';
}

function finalizeOperation(success, event = {}, reason = success ? 'objective' : 'retreat') {
  const operation = saveSystem.data.strategy.currentOperation;
  if (!operation) return null;
  const campaign = CAMPAIGNS.find((entry) => entry.id === operation.campaignId);
  const world = WORLDS.find((entry) => entry.id === operation.worldId || entry.id === campaign?.worldId);
  // Resolve off the live timeline. Failed storage cannot consume the active
  // operation or pay its rewards in memory before the durable write succeeds.
  const candidate = clone(saveSystem.data);
  const resourcesBeforeV188 = clone(candidate.galaxy.resources);
  const suppliesBeforeV188 = Number(candidate.hub?.systems?.supplies) || 0;
  const outcome = resolveOperation(candidate, {
    success,
    kills: event.kills || 0,
    reason,
    rewards: event.rewards || null
  });
  const resolvedSuccess = outcome?.ok ? outcome.success !== false : false;
  if (!outcome?.ok) return outcome;
  // V188 owner decision A (2026-11-28): a faithful MIRE archive brings back only its reward, once; no world consequence.
  const mireIsolatedV188 = mireArchiveIsolatedV188(operation.campaignId);
  if (campaign && world && !mireIsolatedV188) applyCampaignConsequence(candidate, campaign, world, { success: resolvedSuccess });
  const mireRewardV188 = applyMireArchiveRewardV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId });
  // V188 colony lot (bible §6.2): a colony mission pays its colony reward once; a contract validates its own site.
  const colonyMissionV188 = applyColonyMissionResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId });
  const pressingPaidV188 = applyPressingContractResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId }, document.documentElement.lang);
  // V188 dedicated colony levels: converts killed in C4 cost Port-Méridien stability [PROPOSÉ]; the C4 decision is unchanged.
  applyColonyLevelResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, result: engine.colonyLevelResultV188?.() || null });
  // V188 station levels (owner decision 2026-11-23, S9-2): the first successful S1 records how Grue's salvagers were passed; S4 reads it.
  applyStationLevelResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, result: engine.stationLevelResultV188?.() || null });
  // V188 reconstruction (bible §6.3): an operation on Cocyte validates or damages a site.
  const colonyChangeV188 = mireIsolatedV188 ? null : applyColonyOperationResultV188(candidate, { success: resolvedSuccess, worldId: operation.worldId || campaign?.worldId });
  // V188 crew quests (bible §8.1): DAVID-8R's relay components come back from successful operations on Cocyte.
  const questChangeV188 = mireIsolatedV188 ? [] : applyCrewQuestOperationResultV188(candidate, { success: resolvedSuccess, worldId: operation.worldId || campaign?.worldId, objective: campaign?.objective || null, campaignId: operation.campaignId });
  // V188 spec 007: a successful station contract adds one to its counter (« Relais en dérive » ×3 opens the relay room).
  const asphodeleContractV188 = applyAsphodeleOperationResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, operationId: operation.id });
  // V188 spec 006: the bridge default if the choice never showed.
  // V188 campaign combat lot C: what the night of the walls or the evacuation left (losses, recovery attempt), once.
  applyAct5SiegeResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, result: engine.colonySiegeResultV188?.() || null });
  applyStoryQuaiNordResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, result: engine.storyQuaiNordResultV188?.() || null });
  const addedMissionV188 = applyAddedMissionResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, result: engine.addedMissionResultV188?.() || null, language: document.documentElement.lang });
  const act5ChangeV188 = applyAct5OperationResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId });
  // V188 spec 011: a mission of « La Saison des Reines » completed while the campaign is accepted advances its arc.
  const queensChangeV188 = applyQueensOperationResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId });
  // V188 spec 016: same rule for campaigns 2-5; Éloïse's nexus hands over the conclusion the player chose there.
  const annexChangeV188 = applyAnnexOperationResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, result: engine.annexMissionResultV188?.() || null, hiveEnding: engine.hiveV131?.ending || null });
  applyWorldMissionResultV188(candidate, { success: resolvedSuccess, campaignId: operation.campaignId, first: !(saveSystem.data.galaxy.completedCampaignIds || []).includes(operation.campaignId), result: engine.annexMissionResultV188?.() || null });
  applyShipLifeResultV188(candidate, { success: resolvedSuccess });
  outcome.colonyCallV188 = advanceColonyLifeV188(candidate)?.id || null; // spec 019: a call from the port
  // V188 owner decision 2026-11-23, round 4 (P-6): a successful mission brings fuel back (capped return).
  outcome.fuelPaidV188 = applyMissionFuelReturnV188(candidate, { success: resolvedSuccess });
  // V188 debrief: the amounts the hub actually receives (before the transit clock runs).
  outcome.paidV188 = paidRewardsV188(resourcesBeforeV188, candidate.galaxy.resources);
  // V188 owner decision 2026-11-23 (P-1): supplies sent back by the colony (mission, validated site level).
  outcome.suppliesPaidV188 = Math.max(0, Math.round(((Number(candidate.hub?.systems?.supplies) || 0) - suppliesBeforeV188) * 100) / 100);
  // V188 reactive lines (bible §53.6): failure, colonist loss, injured return.
  const reactiveLinesV188 = selectReactiveLinesV188(candidate,
    detectReactiveTriggersV188(saveSystem.data, candidate, operation, { success: resolvedSuccess }), {
      operation, language: document.documentElement.lang,
      isSynthetic: (member) => (resolveCrewDefinitionV85(member, CREW)?.species || CREW.find((entry) => entry.id === member.id)?.species) === 'synthetic'
    });
  advanceGalaxy(candidate, { hours: resolvedSuccess ? 4 : 8, generateCrisis: true });
  candidate.scene = 'hub';
  // V188: a refused write (quota, private mode) leaves the operation active and
  // reports it; callers show the refusal instead of throwing from a click.
  try { saveSystem.commit(candidate); }
  catch { return { ok: false, reason: 'save-write-failed' }; }
  renderAll();
  const colonySiteV188 = id => colonySnapshotV188(candidate, document.documentElement.lang).sites.find(entry => entry.id === id)?.criterion || id;
  if (colonyChangeV188?.validated) toast(document.documentElement.lang === 'en' ? `Port-Méridien: site level validated (${colonySiteV188(colonyChangeV188.validated)} ${colonyChangeV188.level}).` : `Port-Méridien : niveau de chantier validé (${colonySiteV188(colonyChangeV188.validated)} ${colonyChangeV188.level}).`);
  if (colonyMissionV188?.site) toast(document.documentElement.lang === 'en' ? `Port-Méridien: ${colonySiteV188(colonyMissionV188.site.site)} level ${colonyMissionV188.site.level} validated by ${colonyCampaignNameV188(operation.campaignId, 'en')}.` : `Port-Méridien : ${colonySiteV188(colonyMissionV188.site.site)} niveau ${colonyMissionV188.site.level} validé par ${colonyCampaignNameV188(operation.campaignId, 'fr')}.`);
  if (colonyMissionV188?.population) toast(document.documentElement.lang === 'en' ? `Port-Méridien: +${colonyMissionV188.population} people for the sites.` : `Port-Méridien : +${colonyMissionV188.population} personnes pour les chantiers.`);
  if (colonyChangeV188?.damaged) toast(document.documentElement.lang === 'en' ? `Port-Méridien: a site lost one functioning level (${colonySiteV188(colonyChangeV188.damaged)}).` : `Port-Méridien : un chantier perd un niveau de fonctionnement (${colonySiteV188(colonyChangeV188.damaged)}).`);
  if (mireRewardV188) toast(mireArchiveRewardTextV188(mireRewardV188, document.documentElement.lang));
  if (pressingPaidV188) toast(pressingPaidV188);
  if (addedMissionV188?.text) toast(addedMissionV188.text);
  if (asphodeleContractV188) toast(asphodeleContractEffectTextV188(candidate, asphodeleContractV188, document.documentElement.lang === 'en' ? 'en' : 'fr'));
  if (queensChangeV188?.kind === 'contract') toast(document.documentElement.lang === 'en' ? `${world?.name || 'Nacre-7'}: local contract done (${queensCampaignNameV188(operation.campaignId, 'en')} ×${queensChangeV188.count}).` : `${world?.name || 'Nacre-7'} : contrat local accompli (${queensCampaignNameV188(operation.campaignId, 'fr')} ×${queensChangeV188.count}).`);
  if (annexChangeV188?.kind === 'contract') toast(`${missionNameV188(campaign)} ×${annexChangeV188.count}`);
  if (act5ChangeV188?.kind === 'bridge-default') toast(ACT5_BRIDGE_TEXT_V188.results.timeout[document.documentElement.lang === 'en' ? 'en' : 'fr']);
  for (const change of questChangeV188 || []) {
    const questToastV188 = getCrewQuestV188(change.id)?.toastText?.[document.documentElement.lang === 'en' ? 'en' : 'fr'];
    toast(questToastV188 ? questToastV188.replace('{n}', change.components).replace('{needed}', change.needed) : document.documentElement.lang === 'en'
      ? `DAVID-8R: relay component recovered (${change.components}/${change.needed}).` : `DAVID-8R : composant de relais récupéré (${change.components}/${change.needed}).`);
  }
  for (const line of reactiveLinesV188) {
    const name = resolveCrewDefinitionV85(saveSystem.data.crew.find((member) => member.id === line.crewId) || { id: line.crewId }, CREW)?.name || line.crewId;
    toast(`${name} : « ${line.text} »`);
  }
  return outcome;
}

// Textual comms only: no voice asset is implied. Keep mission instructions
// readable over routine combat/checkpoint captions, but never over fatal alerts.
function writeMissionRadioV121(event, log) {
  if (!['black-cocoon-radio', 'apc-convoy-radio', 'c12-horde-radio', 'archive-relay-radio', 'act5-race-radio-v188',
    'hive-radio-v131', 'ecosystem-radio-v131', 'legacy-operation-radio', 'arbiter-radio-v190'].includes(event?.type)) return false;
  const text = String(event.text || '').trim();
  if (!text) return false;
  log.dataset.radioUntilV121 = String(Date.now() + Math.max(6000, captionReadingMillisecondsV84(text)));
  log.textContent = `RADIO · ${text}`;
  return true;
}

function handleForgePlaytestEvent(event) {
  const log = byId('mission-log');
  if (!event?.type) return;
  if (event.type === 'squad-command-open-v132') return openSquadCommandDockV132();
  if (event.type === 'hive-control-open-v131') return openHiveCommandDockV131(event);
  if (event.type === 'archive-relay-open') return openArchiveRelayReaderV122(event);
  if (writeMissionRadioV121(event, log)) return;
  if (isAlphaBravoRuntimeEventV69(event)) {
    alphaBravoCommandDockV69?.refresh();
    log.textContent = alphaBravoEventLabelV69(event);
  }
  if (isAlienSurvivalRuntimeEventV70(event)) {
    alienSurvivalDockV70?.refresh();
    log.textContent = alienSurvivalEventLabelV70(event);
  }
  const labels = {
    'mission-level-ready': 'NIVEAU FORGE COMPILÉ',
    'mission-level-event': 'ÉVÉNEMENT FORGE',
    'mission-zone': 'ZONE FORGE',
    'squad-ready': 'ESCOUADE PLAYTEST DÉPLOYÉE',
    'objective-action': 'OBJECTIF PLAYTEST',
    'mission-complete': 'PLAYTEST TERMINÉ — CAMPAGNE INCHANGÉE',
    'mission-failed': 'PLAYTEST ÉCHOUÉ — CAMPAGNE INCHANGÉE',
    'player-down': 'JOUEUR À TERRE — CAMPAGNE INCHANGÉE'
  };
  const label = labels[event.type];
  if (label) log.textContent = `${label}${event.eventId ? ` · ${event.eventId}` : ''}`;
  if (event.type === 'mission-complete') {
    const advanced = forgeCampaignUIV161?.completeNative(engine);
    if (advanced !== null) toast(advanced ? 'Étape Forge enregistrée. Consultez « Campagne Forge locale » pour la suite.'
      : 'Playtest validé dans le bac à sable Forge. Profil de campagne inchangé.');
  }
}

// V188: the engine closes the in-level boarding, then the ascent cinematic plays over
// the mission (paused) before the debrief; without that event nothing changes.
function playExtractionCinematicV188(boarding) {
  const mission = insertionMissionV188;
  if (!mission?.world || insertionPlayerV188.active) return Promise.resolve('unavailable');
  extractionFlowV188.played = true;
  const resume = activeView === 'play' && engine.running && !engine.paused;
  if (resume) engine.togglePause();
  // The paused level stays under the overlay; hiding its canvas spares the compositor.
  const canvas = byId('game-canvas'); if (canvas) canvas.style.visibility = 'hidden';
  // The paused engine keeps drawing every frame under the overlay: its render-suspend
  // hook (mission-dropship-handover-v188) frees that frame budget; older engines get an
  // instance-level no-op, removed afterwards.
  const suspendHook = typeof engine.setRenderSuspendedV188 === 'function';
  const shadowDraw = !suspendHook && !Object.hasOwn(engine, 'draw') && typeof engine.draw === 'function';
  if (suspendHook) engine.setRenderSuspendedV188(true);
  else if (shadowDraw) engine.draw = () => {};
  const { short } = selectInsertionLengthV188({ worldId: mission.world.id, seenWorldIds: insertionSeenWorldIdsV188(saveSystem.data, 'extraction'),
    alwaysFull: saveSystem.data.settings.insertionAlwaysFullV188 === true });
  return playInsertionCinematicV188({ world: mission.world, campaign: mission.campaign, direction: 'extraction', placeType: boarding.placeType,
    handover: { ...mission.handover, mode: boarding.mode, short } }).then((result) => {
    if (suspendHook) engine.setRenderSuspendedV188(false);
    else if (shadowDraw) delete engine.draw;
    if (canvas) canvas.style.visibility = '';
    if (resume && activeView === 'play' && engine.running && engine.paused) engine.togglePause();
    return result;
  });
}
// V188 gameplay gaps: in a depth hold W/S step forward/back instead of aiming up/down.
// The page's control help (toolbar line and aim paragraph) follows the hold, FR or EN.
const DEPTH_CONTROLS_TOOLBAR_FR_V188 = 'A/D · W/S : PROFONDEUR · ESPACE · MAJ + A/D : VISER · F : TIRER · E : INTERAGIR (CONTRE LA PAROI) · C : COMMANDES · P : PAUSE';
const DEPTH_CONTROLS_HELP_FR_V188 = 'Cale en profondeur : W/S ou ↑/↓ avancent et reculent dans la profondeur (J2 : I/K) et ne visent plus. MAJ gauche + A/D vise à l’horizontale, la souris vise librement ; F tire dans votre couloir. Portes, échelles et objets s’atteignent contre la paroi.';
const depthControlsSavedV188 = new Map();
function showDepthControlsHintV188(active) {
  const targets = [document.querySelector('.game-toolbar .controls'), byId('mission-aim-help-v83')].filter(Boolean);
  for (const [index, element] of targets.entries()) {
    if (active) {
      if (!depthControlsSavedV188.has(element)) depthControlsSavedV188.set(element, element.innerHTML);
      element.textContent = tFromFrenchV185(index === 0 ? DEPTH_CONTROLS_TOOLBAR_FR_V188 : DEPTH_CONTROLS_HELP_FR_V188);
      element.dataset.depthControlsV188 = 'true';
    } else if (depthControlsSavedV188.has(element)) {
      element.innerHTML = depthControlsSavedV188.get(element); depthControlsSavedV188.delete(element);
      delete element.dataset.depthControlsV188;
    }
  }
}
function handleGameEvent(event) {
  if (!standaloneContext) {
    const extraction = extractionFlowOnEventV188(extractionFlowV188, event);
    if (extraction.action === 'play-extraction') { void playExtractionCinematicV188(extraction.boarding); return true; }
  }
  // V188: a story cinematic held during the in-level landing plays once the squad is down.
  if (event?.type === 'insertion-handover-complete-v188' && deferredCinematicV188) {
    const deferred = deferredCinematicV188; deferredCinematicV188 = null;
    queueMicrotask(() => void playStoryCinematicV188(deferred.id, deferred.options).then(deferred.resolve));
  }
  // V188: the in-level landing and boarding events carry no state of their own (rewards
  // stay with mission-complete): they are not persisted.
  if (/^insertion-handover-(started|complete)-v188$/.test(event?.type || '') || event?.type === 'extraction-boarding-complete-v188'
    || ['dropship-covering-hit-v188', 'depth-projectile-blocked-v188', 'acid-blood-splash-v188', 'smartgun-track-v188'].includes(event?.type)) return true; // presentation hooks (gameplay gaps V188)
  if (event?.type === 'enemy-discovered-v88' || event?.type === 'enemy-defeated-v88') {
    if (event.scope !== 'campaign' || standaloneContext || !ownsTimelineV84(missionOwnerV78) || missionOwnerV78.operationId !== saveSystem.data.strategy.currentOperation?.id
      || event.operationId !== missionOwnerV78.operationId) return null;
    const candidate = { enemyDiscoveryV88: clone(saveSystem.data.enemyDiscoveryV88) };
    if (recordEnemyDiscoveryV88(candidate, event)) {
      try { saveSystem.commit({ enemyDiscoveryV88: candidate.enemyDiscoveryV88 }); }
      catch {
        if (!missionOwnerV78.discoveryWriteNoticeV88) {
          missionOwnerV78.discoveryWriteNoticeV88 = true;
          toast('Découverte non sauvegardée : vérifiez le stockage du profil. Nouvelle tentative automatique en mission.');
        }
        return false;
      }
    }
    return true;
  }
  if (standaloneContext === 'forge-playtest') {
    handleForgePlaytestEvent(event);
    return;
  }
  const log = byId('mission-log');
  if (!event?.type) return;
  if (event.type === 'squad-command-open-v132') return openSquadCommandDockV132();
  if (event.type === 'hive-control-open-v131') return openHiveCommandDockV131(event);
  if (event.type === 'archive-relay-open') return openArchiveRelayReaderV122(event);
  if (event.type === 'station-cassius-hearing-v188') return openStationCassiusHearingV188();
  if (writeMissionRadioV121(event, log)) return;
  const protectedRadioV121 = Number(log.dataset.radioUntilV121 || 0) > Date.now()
    ? log.textContent : null;
  if (isAlphaBravoRuntimeEventV69(event)) {
    alphaBravoCommandDockV69?.refresh();
    if (event.type === 'fireteam-task-complete' && event.taskId) recordOperationFlag(saveSystem.data, `alpha-bravo-task-${event.taskId}`);
    if (event.type === 'fireteam-certified') recordOperationFlag(saveSystem.data, 'alpha-bravo-cohesion-certified');
    log.textContent = alphaBravoEventLabelV69(event);
  }
  if (isAlienSurvivalRuntimeEventV70(event)) {
    alienSurvivalDockV70?.refresh();
    recordOperationFlag(saveSystem.data, event.type);
    log.textContent = alienSurvivalEventLabelV70(event);
  }
  if (event.type === 'depth-section-controls-v188') return showDepthControlsHintV188(Boolean(event.active));
  if (event.type === 'archive-reader-open') {
    persistMissionResumeState();
    saveSystem.commit();
    document.dispatchEvent(createOpenArchivesEventV68(event.collectableId));
    return;
  }
  if (event.type === 'caption') {
    if (protectedRadioV121) return;
    if (saveSystem.data.settings.subtitles) {
      log.dataset.captionUntil = String(Date.now() + captionReadingMillisecondsV84(event.text || event.channel));
      log.textContent = `SOUS-TITRE · ${event.text || event.channel || ''}`;
    }
    return;
  }
  if (event.type === 'mission-zone') {
    log.textContent = `ZONE · ${String(event.name || event.zoneId || '').toUpperCase()} · ${biomeLabelV188(event.biome).toUpperCase()}`;
  }
  // Level content is named for the player; the ids stay in the operation flags.
  if (event.type === 'mission-level-event') recordOperationFlag(saveSystem.data, `level-event-${event.eventId}`);
  if (event.type === 'mission-timer-started') recordOperationFlag(saveSystem.data, `timer-${event.timerId}-started`);
  if (event.type === 'mission-timer-complete') recordOperationFlag(saveSystem.data, `timer-${event.timerId}-complete`);
  const levelLogLineV188 = missionLevelLogLineV188(event, { collectables: NARRATIVE_COLLECTABLES_V68, routes: QZ17_ROUTE_CONSEQUENCES_V68 });
  if (levelLogLineV188) log.textContent = levelLogLineV188;
  if (event.type === 'squad-ready') {
    // RM-5 (2026-12-05): the mission log speaks as the squad's net, not as the engine (no « IA », no sprite sheets).
    log.textContent = missionDeploymentLogV188(engine, event.members?.length || 0);
  }
  if (event.type === 'squad-action') {
    if (Number(log.dataset.captionUntil || 0) > Date.now()) return;
    log.textContent = `ESCOUADE · ${squadActionLabelV188(event.action).toUpperCase()} · ${event.crewId ? crewDisplayNameV188(event.crewId) : 'allié'}`;
  }
  if (event.type === 'squad-down') {
    recordOperationFlag(saveSystem.data, `squad-down-${event.crewId}`);
    log.textContent = `ALLIÉ À TERRE · ${crewDisplayNameV188(event.crewId)} · ${event.revivable ? 'réanimation possible' : 'aucun médecin disponible'}`;
  }
  if (event.type === 'squad-revived') {
    recordOperationFlag(saveSystem.data, `squad-revived-${event.targetId}`);
    log.textContent = `RÉANIMATION · ${crewDisplayNameV188(event.crewId)} a stabilisé ${crewDisplayNameV188(event.targetId)}`;
  }
  if (event.type === 'squad-lost') {
    const casualtyOperation = saveSystem.data.strategy.currentOperation;
    const lost = saveSystem.data.crew.find((member) => member.id === event.crewId);
    const sparedV188 = Boolean(lost && lost.status !== 'deceased'
      && spareCrewMemberV188(saveSystem.data, lost, { operationId: casualtyOperation?.id || null }));
    if (lost && lost.status !== 'deceased' && !sparedV188) {
      lost.health = 0;
      lost.status = 'deceased';
      lost.injuries = Array.isArray(lost.injuries) ? lost.injuries : [];
      lost.injuries.push({ type: 'mission-casualty', day: saveSystem.data.clock.day, severity: 100, operationId: casualtyOperation?.id || null });
      if (!saveSystem.data.memorial.some((entry) => entry.crewId === lost.id && entry.campaignId === casualtyOperation?.campaignId && entry.operationId === casualtyOperation?.id)) {
        saveSystem.data.memorial.push({
          crewId: lost.id,
          day: saveSystem.data.clock.day,
          campaignId: casualtyOperation?.campaignId,
          operationId: casualtyOperation?.id || null,
          reason: 'squad-lost'
        });
      }
      saveSystem.data.statistics.deaths += 1;
    }
    recordOperationFlag(saveSystem.data, `squad-lost-${event.crewId}`);
    log.textContent = sparedV188 ? `BLESSÉ GRAVE · ${event.name || crewDisplayNameV188(event.crewId)} évacué · convalescence`
      : `PERTE CONFIRMÉE · ${event.name || crewDisplayNameV188(event.crewId)} rejoint le mémorial`;
  }
  if (event.type === 'shot') saveSystem.data.statistics.shots += 1;
  if (event.type === 'kill') {
    audio.kill();
    saveSystem.data.statistics.kills += 1;
    log.textContent = `MENACE NEUTRALISÉE · ${escapeHtml(event.enemy?.name || 'CONTACT')} · ${saveSystem.data.statistics.kills} éliminations`;
  }
  if (event.type === 'vehicle') log.textContent = event.occupied ? 'POSTE DE CONDUITE OCCUPÉ · rôles et armement actifs.' : 'PROGRESSION À PIED.';
  if (event.type === 'locked') { audio.locked(); log.textContent = `ACCÈS REFUSÉ · ${event.requirement}`; }
  // V188 priority cues and in-mission music moods (bible §53.2, §55.7).
  const enemyV188 = event.type === 'spotted' ? engine.enemies?.find?.((entry) => entry.id === event.enemyId) : null;
  const cueV188 = enemyV188 ? casteCueV188(enemyV188) : cueForGameEventV188(event);
  // V188 Act V convoy race: its events map onto the same existing cue set.
  const raceCueV188 = cueV188 ? null : act5RaceCueV188(event);
  if (raceCueV188) audio.cue(raceCueV188);
  if (cueV188) {
    audio.cue(cueV188);
    const captionV188 = saveSystem.data.settings.subtitles ? soundCaptionV188(cueV188, document.documentElement.lang) : null;
    if (captionV188) engine.pushCaption?.('sound', captionV188);
  }
  if (event.type === 'tension-phase-v188') audio.setMusicMoodV188(event.phase === 'peak' ? 'alert'
    : event.phase === 'relax' || event.register === 'horror' ? 'calm' : 'mission');
  if (enemyV188?.isBoss || event.type === 'mecha-boss-warning-v131') audio.setMusicMoodV188('boss');
  if (event.type === 'boss-defeated' || event.type === 'mecha-boss-defeated-v131') audio.setMusicMoodV188('mission');
  // Act I cinematics (bible §5.1): approach at insertion, the opened cradle on the maintenance route.
  // V-7d-b: entered by the aft quay (landing site `sas-arriere`), QZ-17 opens on the variant of CIN-10.
  if (event.type === 'special-operation-started' && event.campaignId === 'special-narrative-qz17' && engine.landingSiteV188?.siteId === 'sas-arriere') void playStoryCinematicV188(addedQz17ApproachCinematicV188('sas-arriere'));
  else if (event.type === 'special-operation-started' && event.campaignId === 'special-narrative-qz17') void playStoryCinematicV188('cin-10');
  if (event.type === 'narrative-route-unlocked' && event.choiceId === 'follow-maintenance-trace') void playStoryCinematicV188('cin-11');
  // Act IV opens on the full CIN-50 (owner decision 2026-12-05, CIN-B option C: no short reprise). Seen at the depot
  // grille, it is replayed in full once and the marker `cin-50-acte4` recorded (it still waits for the landing).
  if (event.type === 'special-operation-started' && event.campaignId === 'special-black-cocoon') {
    const plan = act4Cin50PlanV188({ seen: saveSystem.data.storyCampaignV188?.cinematicsSeen });
    if (plan) void playStoryCinematicV188(plan.id, { once: !plan.replay }).then(result => { if (plan.marker && result !== 'replaced') markAct4Cin50ReplayV188(plan.marker); });
  }
  // Q-IF-3 (2026-12-05): the depot exhibits; the dossier piece needs the three examined (record opened at Act IV start).
  if ((event.type === 'special-operation-started' && event.campaignId === 'special-black-cocoon') || event.type === 'depot-exhibit-examined-v188') {
    try {
      const candidate = clone(saveSystem.data);
      const changed = event.type === 'depot-exhibit-examined-v188' ? markDepotExhibitExaminedV188(candidate, event.id) : openDepotRevealV188(candidate);
      if (changed) { saveSystem.commit(candidate); try { renderCommandMissionsV110(); } catch { /* the panel redraws with the next view */ } }
    } catch (error) { toast(error.message); }
  }
  // V188 added cinematics: CIN-59 on the ridge, CIN-50 at the depot grille.
  const addedCinematicV188 = addedEventCinematicV188(event, { seen: saveSystem.data.storyCampaignV188?.cinematicsSeen });
  if (addedCinematicV188) void playStoryCinematicV188(addedCinematicV188);
  // Act III: a sealed container aboard knocks from inside during the C-12 defence; Inez notes the time.
  if (event.type === 'c12-horde-radio' && event.id === 'swarm-breach'
    && (normalizeStoryCampaignV188(saveSystem.data.storyCampaignV188).m577Manifest?.containers || 0) > 0) {
    audio.cue('container-knock');
    engine.pushCaption?.('mission', document.documentElement.lang === 'en' ? 'Inez: “Note the time.”' : 'Inez : « Notez l’heure. »');
  }
  if (event.type === 'terminal-save-v188') {
    try { commitCurrentRuntimeV78({ includeSessionTime: true }); sessionStart = Date.now(); renderClock(); toast('Terminal : sauvegarde confirmée.'); }
    catch (error) { toast(error.message); }
  }
  // V188 spec 006: the bridge of « Dernier départ » gives way at the first checkpoint (the dedicated race plays it instead).
  if (event.type === 'checkpoint') queueMicrotask(maybeOpenAct5BridgeV188);
  if (event.type === 'act5-trailer-dropped-v188' || event.type === 'act5-race-milestone-v188') recordAct5RaceEventV188(event);
  if (event.type === 'checkpoint') { audio.checkpoint(); recordOperationFlag(saveSystem.data, `checkpoint-${event.checkpoint}`); log.textContent = `CHECKPOINT ${checkpointLabelV188(event.checkpoint).toUpperCase()} SÉCURISÉ.`; }
  if (event.type === 'power-restored' || event.type === 'shortcut' || event.type === 'archive-recovered') recordOperationFlag(saveSystem.data, event.type);
  if (event.type === 'supply') {
    audio.pickup();
    saveSystem.data.player.ammo.primary += Number(event.amount) || 60;
    recordOperationFlag(saveSystem.data, 'supply');
  }
  if (event.type === 'resource' && Object.hasOwn(saveSystem.data.galaxy.resources, event.resource)) saveSystem.data.galaxy.resources[event.resource] += Number(event.amount) || 0;
  if (event.type === 'player-down') {
    saveSystem.data.statistics.deaths += 1;
    recordOperationFlag(saveSystem.data, 'marine-down');
    log.textContent = event.revivable ? 'MARINE À TERRE · réanimation coop possible.' : 'ESCOUADE À TERRE · Entrée pour le checkpoint ou retraite.';
    audio.alarm();
  }
  if (event.type === 'mission-failed' || event.type === 'objective-failed' || event.type === 'neuro-failure') {
    recordOperationFlag(saveSystem.data, `failure-${event.reason || event.failureMode || 'unknown'}`);
    log.textContent = `OPÉRATION COMPROMISE · ${missionFailureLabelV188(event.reason || event.failureMode)} · reprenez au checkpoint ou battez en retraite.`;
  }
  if (event.type === 'mission-restarted') log.textContent = `REPRISE CHECKPOINT ${checkpointLabelV188(event.checkpoint).toUpperCase()} · pénalité de récupération appliquée.`;
  if (event.type === 'equipment-used') { log.textContent = `ÉQUIPEMENT · ${event.name || event.action || 'support terrain'}`; renderMissionEquipment(); }
  if (event.type?.startsWith('placeable-')) {
    if (event.message || event.reason) log.textContent = `MATÉRIEL · ${event.message || event.reason}`;
    renderMissionEquipment();
  }
  if (event.type === 'alien3-phase' && isFiorinaCampaignV114(engine.campaign)) log.textContent = `${event.title || 'FIORINA 161'} · ${event.objective || engine.objectiveProgressText?.() || ''}`;
  if (event.type === 'objective-action') log.textContent = `OBJECTIF · ${(isFiorinaCampaignV114(engine.campaign) ? engine.objectiveProgressText?.() || campaignObjectiveLabel(engine.campaign.id) : objectiveActionLabelV188(event.action)).toUpperCase()}`;
  if (event.type === 'mission-complete') {
    // Repeated terminal events after durable resolution cannot even rewrite the
    // profile timestamp, let alone manufacture a second result or payment.
    if (!saveSystem.data.strategy.currentOperation) return false;
    audio.victory();
    // The V70 resolution validator compares the terminal payload with the
    // native checkpoint. Persist the exact extracted state before clearing the
    // active operation so forged or stale rewards remain fail-closed.
    let outcome;
    try {
      persistMissionResumeState();
      saveSystem.commit();
      outcome = finalizeOperation(true, event);
    } catch {
      outcome = { ok: false, reason: 'save-write-failed' };
    }
    if (!outcome?.ok) {
      pendingResolutionV121 = { event, operationId: saveSystem.data.strategy.currentOperation?.id };
      byId('retreat-mission').textContent = 'RÉESSAYER LE BILAN';
      log.textContent = `BILAN NON VALIDÉ · ${outcome?.reason || 'résolution indisponible'} · opération conservée ; aucune victoire confirmée.`;
      toast('Bilan non validé. Réessayez son enregistrement ou rechargez le checkpoint conservé.');
      return;
    }
    pendingResolutionV121 = null;
    byId('retreat-mission').textContent = 'RETOUR À BORD';
    // V188: the extraction screen and the log name what was paid, not the native mission tally.
    if (outcome.success && engine.mission) engine.mission.paidRewardsV188 = clone(outcome.paidV188);
    log.textContent = outcome.success ? `${outcome.result} ${paidRewardsLineV188(outcome.paidV188)}${colonySuppliesLineV188(outcome.suppliesPaidV188, document.documentElement.lang)}${colonyCallLineV188(outcome.colonyCallV188, document.documentElement.lang)}${missionFuelLineV188(outcome.fuelPaidV188, document.documentElement.lang)}` : outcome.result;
    toast(outcome?.success
      ? 'Victoire persistée : monde, équipage, économie et continuité mis à jour.'
      : outcome?.result || 'Résolution enregistrée : les conditions de victoire ne sont pas remplies.');
    return;
  }
  if (protectedRadioV121 && !['player-down', 'mission-failed', 'objective-failed', 'neuro-failure',
    'squad-down', 'squad-lost', 'mission-restarted', 'mission-complete'].includes(event.type)) {
    log.textContent = protectedRadioV121;
  } else if (protectedRadioV121) delete log.dataset.radioUntilV121;
  const persistentEvents = new Set([
    'checkpoint', 'power-restored', 'shortcut', 'archive-recovered', 'supply', 'resource',
    'player-down', 'mission-failed', 'objective-failed', 'neuro-failure', 'mission-restarted',
    'equipment-used', 'placeable-deployed', 'placeable-recovered', 'placeable-destroyed', 'placeable-spent', 'objective-action', 'mission-zone', 'mission-level-event',
    'squad-action', 'squad-down', 'squad-revived', 'squad-lost',
    'mission-timer-started', 'mission-timer-complete',
    'narrative-collectable-discovered', 'narrative-route-unlocked', 'narrative-evidence-updated-v132',
    'squad-command-v132', 'squad-resource-transferred-v132', 'squad-task-reserved-v132',
    'squad-task-cancelled-v132', 'squad-carry-started-v132', 'squad-carry-dropped-v132',
    'horde-warning-v132', 'horde-delivery-v132',
    'placeable-manipulated', 'placeable-task-started', 'placeable-task-cancelled'
  ]);
  const survivalPersistenceDue = ALIEN_SURVIVAL_PERSISTENT_EVENTS_V70.has(event.type)
    && (event.type !== 'alien-survival-self-destruct-tick'
      || Math.max(0, Math.ceil(Number(event.remainingSeconds ?? event.remaining) || 0)) % 5 === 0);
  const fiorinaPersistenceV114 = fiorinaPersistenceDueV114(event, engine.campaign?.id);
  if ((persistentEvents.has(event.type) || ALPHA_BRAVO_PERSISTENT_EVENTS_V69.has(event.type) || survivalPersistenceDue || fiorinaPersistenceV114) && saveSystem.data.strategy.currentOperation) {
    try {
      const state = captureMissionResumeState();
      if (!state) return false;
      // Publish the new checkpoint only after the whole profile was written.
      // Gameplay stays live on quota failure; the previous resume and bytes do not change.
      const candidate = clone(saveSystem.data);
      if (!recordOperationResumeState(candidate, state)) return false;
      saveSystem.commit(candidate);
      lastMissionSaveFailureToastV86 = -Infinity;
      return true;
    } catch {
      log.textContent = 'PROGRESSION NON ENREGISTRÉE · sauvegarde indisponible ; la partie continue en mémoire.';
      const now = Date.now();
      if (now - lastMissionSaveFailureToastV86 >= 10000) {
        lastMissionSaveFailureToastV86 = now;
        toast('Progression non enregistrée. La sauvegarde précédente est conservée ; libérez du stockage puis réessayez de sauvegarder.');
      }
      return false;
    }
  }
}

function handleHubTrainingEventV132(event) {
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || creatorOwnerV84 || standaloneContext
    || hubEngine.annexStateReadOnlyV87 || saveSystem.recoveryNeeded) return false;
  try {
    if (event.action === 'hub:loader-training-issued-v132') {
      const book = hubEngine.hubTrainingSnapshotV132();
      delete book.commands;
      const proof = validateHubLoaderReceiptV132(event.receipt, book.pendingReceipt);
      if (!book.pendingReceipt || !proof.valid || event.receipt.operatorId !== getHubTrainingOperatorIdV132(saveSystem.data)) return false;
      persistHub({ hubTrainingV132: book });
      return true;
    }
    if (event.action === 'hub:loader-training-qualified-v132') {
      const previous = clone(saveSystem.data.hub.loaderQualificationV132);
      const result = recordHubLoaderQualificationV132(saveSystem.data, event.receipt);
      if (!result.applied) return result.reason === 'already-qualified';
      try { saveSystem.commit(); }
      catch (error) { saveSystem.data.hub.loaderQualificationV132 = previous; throw error; }
      toast('Qualification P-5000 humain enregistrée : trois charges placées, véhicule garé et opérateur débarqué.');
      return true;
    }
    if (event.action === 'hub:mire-replay-v132') {
      if (!hubEngine.hubTrainingContactV132('mire-archives') || saveSystem.data.strategy.currentOperation) return false;
      const campaign = CAMPAIGNS.find(campaign => campaign.id === event.campaignId);
      return Boolean(campaign && launchCampaign(campaign));
    }
    renderHubTrainingControlsV132();
    return true;
  } catch (error) { toast(error.message); return false; }
}

function persistHub(patch) {
  if (hubEngine.restoringHubPoseV88) return;
  if (hubEngine.isPortMeridienV90?.()) return;
  if (hubEngine.isAsphodeleV188?.()) return; // V188 spec 007: the station pose lives in asphodeleHubV188
  if (standaloneContext === 'forge-playtest' && forgePlaytest) {
    forgePlaytest.hubState = { ...(forgePlaytest.hubState || {}), ...clone(patch) };
    return;
  }
  if (!ownsTimelineV84(hubOwnerV84) || creatorOwnerV84) return;
  // Annex runtimes already project their return pose and persist annexPositionY separately.
  const annex = hubEngine.currentAnnexV71();
  const parentY = annex ? hubEngine.annexReturnPoseV71?.y ?? hubEngine.restoreReturnPoseV71(annex).y : hubEngine.player?.y;
  const height = Number.isFinite(parentY) ? { positionY: Math.round(parentY) } : {};
  // V188 2026-11-23 (R5): a profile changed in another session is reported in the interface, not as a page error.
  try { saveSystem.commit({ hub: { ...clone(saveSystem.data.hub), ...patch, ...height } }); hubSaveConflictAtV188 = 0; }
  catch (error) {
    if (error?.code !== 'SAVE_CONFLICT') throw error;
    const now = Date.now();
    if (now - hubSaveConflictAtV188 > 15000) { hubSaveConflictAtV188 = now; toast(error.message); }
  }
}
let hubSaveConflictAtV188 = 0;

function applyHubService(action) {
  const windowId = Math.floor(absoluteHours(saveSystem.data.clock) / 6);
  if (saveSystem.data.hub.services[action] === windowId) throw new Error('Service déjà utilisé pendant cette relève.');
  const systems = saveSystem.data.hub.systems;
  if (action === 'service:rest') {
    if (systems.supplies < 2) throw new Error('Ravitaillement insuffisant.');
    systems.supplies -= 2;
    saveSystem.data.crew.forEach((member) => { member.stress = clamp(member.stress - 10); member.fatigue = clamp(member.fatigue - 16); });
  } else if (action === 'service:medical') {
    if (saveSystem.data.galaxy.resources.medical < 1) throw new Error('Réserves médicales insuffisantes.');
    saveSystem.data.galaxy.resources.medical -= 1;
    saveSystem.data.crew.filter((member) => member.status !== 'deceased').forEach((member) => { member.health = clamp(member.health + 14); });
    saveSystem.data.hub.playerHealth = clamp((saveSystem.data.hub.playerHealth ?? 100) + 35);
  } else if (action === 'service:quarantine') {
    if (systems.supplies < 3) throw new Error('Ravitaillement insuffisant.');
    systems.supplies -= 3; systems.quarantine = clamp(systems.quarantine + 12); systems.security = clamp(systems.security + 4);
  } else if (action === 'service:power') {
    if (saveSystem.data.galaxy.resources.fuel < 2) throw new Error('Carburant insuffisant.');
    saveSystem.data.galaxy.resources.fuel -= 2; systems.power = clamp(systems.power + 14); systems.hull = clamp(systems.hull + 2);
  } else if (action === 'service:oxygen') {
    if (systems.supplies < 2) throw new Error('Ravitaillement insuffisant.');
    systems.supplies -= 2; systems.oxygen = clamp(systems.oxygen + 18);
  } else return false;
  saveSystem.data.hub.services[action] = windowId;
  const before = absoluteHours(saveSystem.data.clock);
  saveSystem.data.clock.hour += 1;
  if (saveSystem.data.clock.hour >= 24) {
    saveSystem.data.clock.day += Math.floor(saveSystem.data.clock.hour / 24);
    saveSystem.data.clock.hour %= 24;
  }
  simulateElapsed(before);
  return true;
}

function queuePhysicalModuleActionV71(type, moduleId) {
  assertOperationMutable();
  if (saveSystem.data.hub.pendingModuleActionV71) {
    throw new Error('Un ordre logistique est déjà en attente. Annulez-le avant d’en planifier un autre.');
  }
  const module = SHIP_MODULES.find((entry) => entry.id === moduleId);
  if (!module) throw new Error('Module inconnu.');
  const installed = saveSystem.data.hub.moduleIds.includes(module.id);
  if (type === 'install') {
    if (installed) throw new Error('Module déjà installé.');
    const summary = getShipModuleEffects(saveSystem.data);
    if (summary.sparePower < module.power) throw new Error('Puissance disponible insuffisante.');
    if (!canAfford(saveSystem.data, getModuleQuote(module))) throw new Error('Ressources insuffisantes.');
  } else if (type === 'repair') {
    if (!installed) throw new Error('Module non installé.');
    if ((saveSystem.data.hub.moduleIntegrity?.[module.id] ?? 100) >= 100) throw new Error('Module déjà à pleine intégrité.');
  } else {
    throw new Error('Ordre logistique invalide.');
  }
  saveSystem.data.hub.pendingModuleActionV71 = {
    schema: 71,
    type,
    moduleId: module.id,
    queuedAt: Date.now()
  };
  commit(`Ordre enregistré · rejoignez la Soute / Logistique pour ${type === 'install' ? 'installer' : 'réparer'} ${module.name}.`);
}

function cancelPhysicalModuleActionV71(moduleId) {
  assertOperationMutable();
  const pending = saveSystem.data.hub.pendingModuleActionV71;
  if (!pending || pending.moduleId !== moduleId) throw new Error('Cet ordre logistique n’est plus en attente.');
  const module = SHIP_MODULES.find((entry) => entry.id === pending.moduleId);
  saveSystem.data.hub.pendingModuleActionV71 = null;
  commit(`Ordre logistique annulé · ${module?.name || pending.moduleId}.`);
  return true;
}

function assertAnnexServiceAvailableV71(save, annexId) {
  const effects = HUB_ANNEX_SYSTEM_EFFECTS_V71[annexId];
  if (!effects) throw new Error('Station d’annexe inconnue.');
  const key = `annex:${annexId}`;
  const windowId = Math.floor(absoluteHours(save.clock) / 6);
  if (save.hub.services[key] === windowId) throw new Error('Station déjà utilisée pendant cette relève.');
  for (const [system, amount] of Object.entries(effects)) {
    if (amount < 0 && (Number(save.hub.systems[system]) || 0) < -amount) {
      throw new Error(`Réserve ${system} insuffisante : ${-amount} requis.`);
    }
  }
  return { effects, key, windowId };
}

function completeAnnexServiceV71(save, ticket) {
  for (const [system, amount] of Object.entries(ticket.effects)) {
    save.hub.systems[system] = clamp((save.hub.systems[system] ?? 0) + amount);
  }
  save.hub.services[ticket.key] = ticket.windowId;
  save.clock.hour += 1;
  if (save.clock.hour >= 24) {
    save.clock.day += Math.floor(save.clock.hour / 24);
    save.clock.hour %= 24;
  }
}

function runAnnexStationTransactionV71(annexId, stationMutation = null) {
  const working = clone(saveSystem.data);
  const ticket = assertAnnexServiceAvailableV71(working, annexId);
  const stationResult = stationMutation?.(working) || null;
  completeAnnexServiceV71(working, ticket);
  const business = applyHubAnnexBusinessV71(working, annexId);
  working.strategy.log.unshift({
    id: `annex-v71-${annexId}-${Date.now()}`,
    day: working.clock.day,
    hour: working.clock.hour,
    title: `ANNEXE · ${annexId.toUpperCase()}`,
    result: business.message,
    type: 'hub-annex',
    risk: 0,
    incident: false
  });
  working.strategy.log = working.strategy.log.slice(0, 40);
  saveSystem.data = working;
  return {
    result: [stationResult?.result, business.message].filter(Boolean).join(' · '),
    business,
    stationResult
  };
}

function exposeAnnexStationResultV71(result) {
  if (!result) return false;
  const status = byId('hub-status');
  if (status && result.business?.message) status.textContent = result.business.message;
  return true;
}

function resolveAnnexStationV71(interaction) {
  const annexId = interaction?.annexId;
  if (!annexId || !interaction.effect) {
    toast('La station physique n’a pas confirmé son action.');
    return false;
  }
  const pending = saveSystem.data.hub.pendingModuleActionV71;
  if (annexId === 'bioforge') {
    // V188 quest `ship-bioforge` « Ce qu'on garde en vie » (owner decision 2026-11-23): Inez Harlow and BISHOP-9 settle
    // their debate at the airlock before the first visit (no ship time is spent at the door). Once it is settled the
    // station is resolved again and the Bioforge opens. A save that already used the Bioforge keeps its access.
    if (!bioforgeNarrativeAccessV188(saveSystem.data).open) {
      const status = byId('hub-status');
      if (status) status.textContent = 'BIOFORGE · Inez Harlow et BISHOP-9 débattent devant le sas.';
      if (!openCrewDebateV188('ship-bioforge', { onSettled: () => { if (activeView === 'hub' && bioforgeNarrativeAccessV188(saveSystem.data).open) resolveAnnexStationV71(interaction); } }))
        toast('BIOFORGE · accès fermé tant que le débat n’est pas tranché.');
      return true;
    }
    const key = 'annex:bioforge';
    const windowId = Math.floor(absoluteHours(saveSystem.data.clock) / 6);
    if (saveSystem.data.hub.services[key] !== windowId) {
      const result = runTimedMutation(() => runAnnexStationTransactionV71(annexId));
      if (!result) return false;
      exposeAnnexStationResultV71(result);
    } else {
      const status = byId('hub-status');
      if (status) status.textContent = 'BIOFORGE · confinement déjà vérifié pour cette relève · accès maintenu.';
    }
    showView('bioforge');
    return true;
  }
  if (annexId === 'logistics' && pending) {
    const module = SHIP_MODULES.find((entry) => entry.id === pending.moduleId);
    const actionLabel = pending.type === 'install' ? 'installé et alimenté' : 'réparé';
    const result = runTimedMutation(() => runAnnexStationTransactionV71(annexId, (working) => {
      const result = pending.type === 'install'
        ? installShipModule(working, pending.moduleId)
        : repairShipModule(working, pending.moduleId);
      working.hub.pendingModuleActionV71 = null;
      return result;
    }), `${module?.name || pending.moduleId} ${actionLabel} depuis la station logistique.`);
    return exposeAnnexStationResultV71(result);
  }
  const result = runTimedMutation(() => runAnnexStationTransactionV71(annexId));
  return exposeAnnexStationResultV71(result);
}

function resolveProvingGroundQualificationV81(interaction) {
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub') return false;
  const candidate = clone(saveSystem.data);
  const result = applyProvingGroundQualificationV81(candidate, interaction?.receipt);
  if (!result.applied && !result.duplicate) {
    if (!result.duplicate) toast('Qualification M41A refusée : reçu runtime invalide.');
    return false;
  }
  if (candidate.openingV88?.phase === 'qualification') {
    const advanced = advancePlayerOpeningV88(candidate.openingV88, 'qualified', {
      onboardingComplete: candidate.onboardingV84?.phase === 'complete',
      qualificationId: interaction.receipt.id || interaction.receipt.idempotencyKey,
      qualificationReceiptIds: candidate.hub.annexOperationsV71.provingGround.qualificationReceiptIdsV81
    });
    if (advanced.ok) candidate.openingV88 = advanced.state;
  }
  if (result.applied) candidate.strategy.log.unshift({
    id: `qualification-${interaction.receipt.id || interaction.receipt.idempotencyKey}`,
    day: candidate.clock.day, hour: candidate.clock.hour, type: 'hub-annex', risk: 0, incident: false,
    title: 'PROVING GROUND · QUALIFICATION M41A',
    result: `Qualification physique validée · score ${Math.max(0, Number(interaction.receipt?.score) || 0)} · soutien armé pour la prochaine opération.`
  });
  try { saveSystem.commit(candidate); }
  catch (error) { toast(`Qualification non enregistrée : ${error.message}`); return false; }
  hubEngine.setOpeningV88(saveSystem.data.openingV88);
  renderAll();
  toast('Qualification M41A validée · soutien tactique armé.');
  return true;
}

function handleShipAnimalRoomActionV87(interaction) {
  if (!ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || creatorOwnerV84 || standaloneContext || hubEngine.annexStateReadOnlyV87) return false;
  const verified = getShipAnimalRoomInteractionV87(hubEngine, saveSystem.data);
  if (!verified || verified.action !== interaction.action || verified.habitatId !== interaction.habitatId) return false;
  if (interaction.action === 'ship-animal:care') {
    const habitats = getShipAnimalHabitatsV87(saveSystem.data);
    const fitted = habitats.filter(entry => entry.installed).length;
    const owned = Object.keys(saveSystem.data.shipAnimalsV1?.animals || {}).length;
    toast(`Accueil : ${fitted}/${habitats.length} logements ; ${owned} compagnon(s) acquis. Pour rencontrer les animaux : pupitre d’amarrage civil au sol du hangar, puis comptoir portuaire. Déposez les caisses dans leur logement avec E.`);
    return true;
  }
  const player = hubEngine.player;
  const images = hubEngine.getAnnexAssetGroupV71('animal-care');
  const habitat = getShipAnimalHabitatsV87(saveSystem.data).find(entry => entry.id === interaction.habitatId);
  const enclosed = habitat?.navigationDomain === 'enclosure-volume';
  const artReady = ['far', 'prop', 'door'].every(role => {
    const image = images?.get(role); return image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0;
  }) && (!enclosed || isShipAnimalEnclosureAtlasReadyV87(hubEngine.ensureAnnexAssetsV71('frontier-civil-counter')?.get('enclosure')))
    && (habitat?.navigationDomain !== 'terrarium-volume' || isShipAnimalTerrariumAtlasReadyV87(hubEngine.ensureAnnexAssetsV71('frontier-civil-counter')?.get('terrarium')));
  const prepared = installShipAnimalHabitatV87(saveSystem.data, interaction.habitatId, {
    roomId: hubEngine.currentAnnexV71()?.id, playerX: player.x + player.w / 2,
    feetY: player.y + player.h, artReady
  });
  if (!prepared.ok) { toast('Installation impossible : vérifiez la position, les équipements et le chargement des images.'); return false; }
  try {
    const commercialV71 = { ...clone(hubEngine.hubCommercialStateV71),
      annexPositionX: Math.round(player.x), annexPositionY: Math.round(player.y), annexClimbing: false };
    saveSystem.commit({ shipAnimalsV1: prepared.save.shipAnimalsV1,
      hub: { ...clone(saveSystem.data.hub), commercialV71 } });
    hubEngine.npcRoutineContextV62.save.shipAnimalsV1 = clone(saveSystem.data.shipAnimalsV1);
    hubEngine.statusKey = ''; hubEngine.emitStatus(); hubEngine.draw();
    toast(prepared.changed ? `${prepared.habitat.label} équipé. Aucun animal créé ni crédit débité.` : 'Ce logement est déjà équipé.');
    return true;
  } catch (error) { toast(`Installation non enregistrée : ${error.message}`); return false; }
}

function handleHubAction(interaction) {
  if (!interaction?.action) return;
  // V188 ship-cryo: the sealed ECHO-8 locker shows what the campaign has established.
  if (interaction.action === 'story:echo8-locker') {
    // V188 spec 006: in the epilogue the locker carries its last label and closes the campaign.
    if (act5LockerOnReadV188()) return true;
    const notes = echo8LockerNotesV188(saveSystem.data, document.documentElement.lang);
    // V188 spec 007 (bible §7.4): once S3 brought Kessler's tag back, it can be placed in the locker.
    if (kesslerTagPendingV188(saveSystem.data) && !standaloneContext && !creatorOwnerV84 && ownsTimelineV84(hubOwnerV84)) return openKesslerTagDialogV188(notes);
    toast(notes.map(note => note.text).join(' · '));
    return true;
  }
  if (interaction.action.startsWith('guest:')) {
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr', line = hubGuestLineV188(interaction.action.slice(6), saveSystem.data.clock?.day, lang); if (!line) return;
    hubEngine.pause(); if (!openContentSceneDialogV188({ language: lang, title: line.title, text: line.text, options: [{ id: 'close', label: lang === 'en' ? 'CLOSE' : 'FERMER' }], onChoose: () => null, onClose: () => { if (activeView === 'hub' && !activeHubStation) hubEngine.resume(); } })) hubEngine.resume();
    return;
  }
  // V188 spec 015: navigation table, hypersleep pod, mid-route wake contact.
  if (interaction.action.startsWith('voyage:')) return voyageUiV188.handleHubAction(interaction);
  if (interaction.action.startsWith('asphodele:')) return handleAsphodeleActionV188(interaction);
  if (interaction.action.startsWith('port-visit:')) return handlePortVisitV188(interaction);
  if (interaction.action === 'navigate:operations' && (interaction.roomId || interaction.id) === 'dropship-hangar' && !standaloneContext
    && (!saveSystem.data.onboardingV84 || saveSystem.data.onboardingV84.phase === 'complete') && openHubDialogue(interaction)) { appendPortVisitChoiceV188(); appendAsphodeleShuttleChoiceV188(); return; }
  if (interaction.action.startsWith('port:')) return handlePortMeridienV90(interaction);
  if (standaloneContext === 'forge-playtest') {
    const advanced = interaction.action === 'editor:project-complete' && forgeCampaignUIV161?.completeNative(hubEngine);
    const status = byId('hub-status');
    if (status) status.textContent = advanced === null ? 'FIN D’ÉTAPE NON ENREGISTRÉE · ouvrez « Campagne Forge locale » puis réessayez'
      : advanced ? 'ÉTAPE FORGE ENREGISTRÉE · suite dans « Campagne Forge locale » · profil inchangé'
      : `PLAYTEST FORGE · ${interaction.action} · PROFIL DE CAMPAGNE INCHANGÉ`;
    return;
  }
  if (interaction.action === 'hub:onboarding-wake') {
    try { commitOnboardingEventV84('wake-confirmed'); toast('Relève rétablie. DAVID-8R vous attend à gauche de la capsule.'); }
    catch (error) { toast(error.message); }
    return;
  }
  if (interaction.action === 'hub:onboarding-dialogue') {
    try { return openOnboardingDialogueV84(interaction); }
    catch (error) { toast(error.message); return false; }
  }
  if (saveSystem.data.onboardingV84 && saveSystem.data.onboardingV84.phase !== 'complete') {
    toast(getPlayerOnboardingObjectiveV84(saveSystem.data.onboardingV84).text);
    return;
  }
  if (interaction.action.startsWith('opening:')) return handleOpeningActionV88(interaction);
  if (interaction.action.startsWith('opening-exercise:')) return handleOpeningExerciseV89(interaction);
  if (interaction.action === 'armory:open-shop-v169') {
    // Re-read the actual physical contact; an arbitrary scripted event cannot
    // buy goods or open a remote seller without a traversed native location.
    const contact = hubEngine.armoryShopContactV169?.()
      || hubEngine.portArmoryShopContactV169?.();
    if (standaloneContext || saveSystem.recoveryNeeded || activeView !== 'hub'
      || !ownsTimelineV84(hubOwnerV84) || !contact
      || interaction.variant !== contact.variant || interaction.roomId !== contact.roomId
      || interaction.contactId !== contact.contactId || interaction.source !== contact.source) return false;
    return openHubStation('armory');
  }
  if (interaction.type === 'hub:npc-interaction' && openNpcDialogueV62(interaction)) return;
  if (interaction.action.startsWith('refuge:')) return refugeControllerV87.handle(interaction);
  if (interaction.action.startsWith('ship-port:') || ['ship-animal:pickup', 'ship-animal:receive', 'ship-animal:pet', 'ship-animal:observe'].includes(interaction.action))
    return shipCompanionControllerV87.handle(interaction);
  if (interaction.action.startsWith('ship-animal:')) return handleShipAnimalRoomActionV87(interaction);
  if (interaction.action === 'hub:proving-ground-qualified') {
    return resolveProvingGroundQualificationV81(interaction);
  }
  if (interaction.action === 'hub:proving-ground-armed' || interaction.action === 'hub:proving-ground-started') {
    if (interaction.action.endsWith('armed') && saveSystem.data.openingExerciseV89 && saveSystem.data.openingExerciseV89.phase !== 'complete')
      handleOpeningExerciseV89({ action: 'opening-exercise:restart', sessionId: interaction.sessionId });
    const status = byId('hub-status');
    if (status) status.textContent = interaction.action.endsWith('started')
      ? 'PROVING GROUND · qualification M41A en cours · 9 cibles · recharge obligatoire.'
      : 'PROVING GROUND · ligne de tir armée · placez-vous au repère et confirmez.';
    return true;
  }
  if (interaction.type === 'hub:annex-transition') {
    const status = byId('hub-status');
    if (status) status.textContent = `${interaction.action.includes('complete') ? 'SAS STABILISÉ' : 'SAS EN MOUVEMENT'} · ${interaction.annexId.toUpperCase()}`;
    return;
  }
  if (interaction.type === 'hub:annex-station') {
    if (interaction.action === 'service:ship-inspection-v137' && interaction.effect?.kind === 'ship-inspection') {
      const readout = getHubShipStationReadoutV137(interaction.annexId);
      if (!readout || readout.inspectionId !== interaction.stationId) return false;
      const status = byId('hub-status');
      if (status) status.textContent = `${readout.title.toUpperCase()} · ${readout.message}`;
      toast(readout.message);
      return true;
    }
    return resolveAnnexStationV71(interaction);
  }
  if (interaction.action === 'hub:vent-node' && rescueJunParkV188(saveSystem.data, interaction.nodeId)) {
    const en = document.documentElement.lang === 'en';
    strategyLog('QUARANTAINE', en ? 'Jun Park found in the life-support duct.' : 'Jun Park retrouvé dans le conduit du support-vie.', 'crisis', 100, false);
    saveSystem.commit(); renderAll();
    // [PROPOSÉ] Jun Park's line (bible §56.9).
    toast(en ? 'JUN PARK · “I thought it was in the duct with me.” Jun crawls back towards medical.' : 'JUN PARK · « J’ai cru qu’elle était dans le conduit avec moi. » Jun rampe vers l’infirmerie.');
    continueInterludeV188();
  }
  if (interaction.action.startsWith('hub:vent-')) {
    const status = byId('hub-status');
    if (status) status.textContent = interaction.action === 'hub:vent-contact'
      ? `CONDUIT · ${interaction.tracker?.nodeId || interaction.tracker?.edgeId || 'CONTACT'} · ${interaction.audio?.cue || 'ÉCHO MÉTALLIQUE'}`
      : `CONDUIT · ${interaction.action.replace('hub:vent-', '').toUpperCase()}`;
    return;
  }
  if (interaction.action.startsWith('crisis:')) {
    const result = resolveHubCrisisEvent(saveSystem.data, interaction);
    if (result.handled) {
      strategyLog('CRISE DU TANTALUS', result.message || `${interaction.kind} · ${result.outcome}`, 'crisis', 100, result.outcome !== 'resolved');
      saveSystem.commit();
      renderAll();
      toast(result.outcome === 'resolved' ? HUB_CRISIS_CLEARED_TOAST_V188[document.documentElement.lang === 'en' ? 'en' : 'fr'] : 'Extraction médicale : dégâts persistants appliqués.');
      if (result.outcome === 'resolved' && interludeCrisisClearedV188(saveSystem.data, interaction.crisisId)) { saveSystem.commit(); continueInterludeV188(); }
      // V188 spec 015: a mid-route « deck alert » ends with the hub's own outcome; the trip may then resume at the pod.
      voyageUiV188.onCrisisEnded(result.crisis?.id || interaction.crisisId);
      // V188 spec 011: the seized royal egg's crisis ends with the hub's own outcome (creature neutralised, or team extracted).
      if (resolveAnnexCrisisV188(saveSystem.data, result.crisis?.id || interaction.crisisId, result.outcome)) { saveSystem.commit(); renderAll();
        toast(document.documentElement.lang === 'en' ? 'Alert over aboard. Report to the briefing table.' : 'Alerte terminée à bord. Rendez-vous à la table de briefing.'); }
      if (resolveQueensEggCrisisV188(saveSystem.data, result.crisis?.id || interaction.crisisId, result.outcome)) {
        saveSystem.commit(); renderAll();
        toast(document.documentElement.lang === 'en' ? 'Quarantine deck secured. Report to the briefing table.' : 'Pont de quarantaine sécurisé. Rendez-vous à la table de briefing.');
      }
    }
    return;
  }
  if (interaction.action.startsWith('editor:')) {
    strategyLog('PLAYTEST FORGE', interaction.action, 'forge');
    saveSystem.commit();
    toast('Événement du plan Forge validé.');
    return;
  }
  if (interaction.action.startsWith('navigate:')) {
    if (!openHubDialogue(interaction)) {
      const view = interaction.action.split(':')[1];
      if (!openHubStation(view)) showView(view);
    }
    return;
  }
  const serviceBeforeV133 = clone(saveSystem.data);
  let servicedV133 = false;
  try {
    servicedV133 = applyHubService(interaction.action);
    if (servicedV133) saveSystem.commit();
  } catch (error) {
    saveSystem.data = serviceBeforeV133;
    toast(error.message); return;
  }
  if (servicedV133) {
    // Native interact() checkpoints its actor after this callback. Apply a
    // committed treatment to that same actor before it persists, so its old
    // health cannot overwrite the successfully saved medical service.
    if (interaction.action === 'service:medical' && hubEngine.player)
      hubEngine.player.health = Math.min(hubEngine.player.maxHealth || 100, saveSystem.data.hub.playerHealth);
    renderAll();
    toast('Service physique exécuté et temps stratégique avancé.');
  }
}

function retreatMission() {
  if (standaloneContext === 'forge-playtest') {
    returnToForgeContext();
    return;
  }
  if (pendingResolutionV121?.operationId === saveSystem.data.strategy.currentOperation?.id && pendingResolutionV121?.event) {
    handleGameEvent(pendingResolutionV121.event);
    return;
  }
  if (!saveSystem.data.strategy.currentOperation) { engine.stop(); showView('hub'); return; }
  destroyMissionInsertionUiV62();
  const currentOperation = saveSystem.data.strategy.currentOperation;
  const alphaBravoDoctrine = currentOperation?.specialOperationId === 'alpha-bravo-coop'
    && engine.isAlphaBravoMissionV69?.()
    && typeof engine.buildAlphaBravoResolutionPayloadV69 === 'function'
    ? engine.buildAlphaBravoResolutionPayloadV69()
    : null;
  const outcome = finalizeOperation(false, {
    rewards: alphaBravoDoctrine ? { alphaBravoDoctrine } : null
  }, 'retreat');
  if (!outcome?.ok) { toast(`Retraite non enregistrée : ${outcome?.reason || 'résolution indisponible'}.`); return; }
  engine.stop();
  alphaBravoCommandDockV69?.refresh({ active: false });
  alienSurvivalDockV70?.refresh({ active: false });
  toast(outcome?.result || 'Retraite enregistrée.');
  showView('hub');
}

function abandonBlockedOperationV69() {
  const outcome = abandonBlockedAlphaBravoOperationV69(saveSystem.data);
  if (!outcome.ok) {
    toast('Abandon stratégique indisponible : l’opération peut encore être reprise.');
    renderOperationPlan();
    return false;
  }
  destroyMissionInsertionUiV62();
  engine.stop();
  alphaBravoCommandDockV69?.refresh({ active: false });
  alienSurvivalDockV70?.refresh({ active: false });
  saveSystem.data.scene = 'hub';
  saveSystem.commit();
  renderAll();
  showView('operations');
  toast(outcome.result);
  return true;
}

function returnToForgeContext() {
  forgeCampaignUIV161?.detach();
  engine.stop();
  hubEngine.stop(false);
  forgePlaytest = null;
  standaloneContext = 'forge';
  document.documentElement.classList.add('forge-mode');
  showView('editor');
  byId('breadcrumb').textContent = 'DEVELOPER // FRONTIER FORGE';
  byId('view-title').textContent = 'Frontier Forge';
  byId('return-title').textContent = 'FERMER FRONTIER FORGE';
  byId('retreat-mission').textContent = 'TERMINER LE PLAYTEST';
}

function revealForgePlaytestV157(project) {
  showView(project.kind === 'ship' ? 'hub' : 'play');
  byId('return-title').textContent = 'RETOUR FRONTIER FORGE';
  if (project.kind === 'mission') {
    const size = project.size || project.rooms.find(room => room.id === project.activeRoomId)?.size || project.rooms[0].size;
    byId('retreat-mission').textContent = 'TERMINER LE PLAYTEST';
    byId('mission-title').textContent = `PLAYTEST FORGE · ${size[0]} × ${size[1]}`;
    byId('mission-log').textContent = 'BAC À SABLE FORGE · progression, journal et sauvegarde campagne verrouillés.';
    setupAlphaBravoCommandDockV69().refresh();
    setupAlienSurvivalDockV70().refresh();
    renderMissionEquipment();
  }
  byId(project.kind === 'ship' ? 'hub-canvas' : 'game-canvas').focus({ preventScroll: true });
}

function launchForgeMissionPlaytest(project, { reveal = true } = {}) {
  forgeCampaignUIV161?.detach();
  const source = saveSystem.data;
  const campaign = CAMPAIGNS.find((entry) => entry.id === source.strategy.plannedCampaignId)
    || CAMPAIGNS.find((entry) => source.galaxy.unlockedWorldIds.includes(entry.worldId)) || CAMPAIGNS[0];
  if (!campaign) throw new Error('Aucune campagne de référence disponible pour le playtest.');
  const world = WORLDS.find((entry) => entry.id === campaign.worldId) || WORLDS[0];
  const { sandbox, deployment } = buildForgeMissionSandboxV140(source, { campaign, world });
  const worldState = sandbox.galaxy.worldState[world.id];
  const operationLoadout = resolveOperationDeployment(sandbox, {
    crewCatalog: CREW,
    weaponCatalog: WEAPONS,
    equipmentCatalog: EQUIPMENT,
    vehicleCatalog: VEHICLES,
    costumeCatalog: getAllCostumesV119(COSTUMES),
    neuroProfileCatalog: NEURO_XENO_PROFILES,
    apexDossierCatalog: APEX_DOSSIERS
  });
  const missionLevel = buildCampaignMissionLevelV122({ campaign, world: { ...world, ...worldState }, levelSeeds: LEVEL_SEEDS, variant: 0 });
  Object.assign(deployment.operation, {
    levelSeedId: missionLevel.levelSeed.id,
    missionTemplateId: missionLevel.templateId,
    missionLevelSignature: missionLevel.signature,
    context: 'forge-playtest',
    specialOperationId: campaign.specialOperationId || null
  });
  forgePlaytest = { kind: 'mission', project: clone(project), sandbox, campaignId: 'forge-authored-v136' };
  standaloneContext = 'forge-playtest';
  engine.setCoop(Boolean(sandbox.settings.coop));
  engine.start({
    seed: missionLevel.levelSeed.seed,
    world: { ...world, ...worldState },
    campaign,
    enemyCatalog: ENEMIES,
    weapon: operationLoadout.weapon || WEAPONS[0],
    equipment: operationLoadout.equipment,
    crew: operationLoadout.crew,
    vehicle: [BLACK_COCOON_CAMPAIGN_V121.id, C12_HORDE_CAMPAIGN_V121.id, ARCHIVE_RELAY_CAMPAIGN_V122.id].includes(campaign.id) ? null : operationLoadout.vehicle,
    costume: operationLoadout.costume,
    userEquipmentV95: operationLoadout.userEquipmentV95,
    playerAppearanceV126: operationLoadout.playerAppearanceV126,
    coopAppearanceV126: operationLoadout.coopAppearanceV126,
    levelSeed: missionLevel.levelSeed,
    missionLevel,
    apexDossier: operationLoadout.apexDossier,
    neuroProfile: operationLoadout.neuroProfile,
    difficulty: operationLoadout.difficulty,
    customDifficultyV188: saveSystem.data.settings.customDifficultyV188,
    originV188: saveSystem.data.player.originV188,
    accessibility: clone(sandbox.settings),
    editorProject: project,
    forgeJourneyV141: true,
    strategicBriefing: deployment.operation,
    resumeState: null
  });
  if (reveal) revealForgePlaytestV157(project);
}

function launchForgeShipPlaytestV157(project, { reveal = true } = {}) {
  forgeCampaignUIV161?.detach();
  const sandbox = clone(saveSystem.data);
  forgePlaytest = { kind: 'ship', project: clone(project), sandbox, hubState: clone(sandbox.hub) };
  standaloneContext = 'forge-playtest';
  hubEngine.stop(false);
  hubEngine.playerCostumeIdV119 = sandbox.player.costumeId;
  hubEngine.playerAppearanceV126 = normalizePlayerAppearanceV126(sandbox.player.appearanceV126);
  hubEngine.playerSmartgunSightV188 = hubSmartgunSightV188(sandbox.player.weaponIds);
  hubEngine.start(forgePlaytest.hubState, {
    editorProject: project, forgeJourneyV141: true,
    routineContextV62: getHubRoutineContextV62(sandbox)
  });
  if (reveal) revealForgePlaytestV157(project);
}

function activeForgeCheckpointEngineV157() {
  if (standaloneContext !== 'forge-playtest' || !forgePlaytest) return null;
  return forgePlaytest.kind === 'ship' ? hubEngine : engine;
}

async function resumeForgePlaytestV157({ project, raw }) {
  const active = activeForgeCheckpointEngineV157();
  if (active) {
    const prepared = await prepareForgePlaytestCheckpointV157(active, raw, project);
    if (activeForgeCheckpointEngineV157() !== active) throw new Error('Le playtest a changé pendant la reprise.');
    const result = applyForgePlaytestCheckpointV157(active, prepared);
    forgeCampaignUIV161?.detach();
    byId(project.kind === 'ship' ? 'hub-canvas' : 'game-canvas').focus({ preventScroll: true });
    return result;
  }
  if (standaloneContext !== 'forge' || activeView !== 'editor') throw new Error('Ouvrez le plan correspondant dans Frontier Forge.');
  // The editor owns no running game. Start its sandbox on the hidden canvas,
  // admit and apply the checkpoint, then reveal it. Failure keeps the authored
  // document and campaign save untouched and returns to the same editor.
  let attempt = null;
  try {
    if (project.kind === 'ship') launchForgeShipPlaytestV157(project, { reveal: false });
    else launchForgeMissionPlaytest(project, { reveal: false });
    attempt = forgePlaytest;
    const target = activeForgeCheckpointEngineV157();
    const prepared = await prepareForgePlaytestCheckpointV157(target, raw, project);
    if (activeForgeCheckpointEngineV157() !== target) throw new Error('Le playtest a changé pendant la reprise.');
    const result = applyForgePlaytestCheckpointV157(target, prepared);
    revealForgePlaytestV157(project);
    return result;
  } catch (error) {
    // A navigation/profile change while hashes are being checked owns the new
    // screen. A stale continuation must not stop it or reopen the old editor.
    if (attempt === null || standaloneContext === 'forge-playtest' && forgePlaytest === attempt) returnToForgeContext();
    throw error;
  }
}

function playtestEditor() {
  let project;
  try {
    const authored = editor.serialize();
    project = { ...authored, ...admittedForgeJourneyV141(authored) };
  } catch (error) { toast(error.message); return; }
  forgeSaveSystem.upsert({ ...project, id: forgeSaveSystem.data.activeProjectId || `local-forge-${project.kind}`,
    name: project.name || `Frontier Forge ${title(project.kind)}` });
  try {
    if (project.kind === 'ship') launchForgeShipPlaytestV157(project);
    else launchForgeMissionPlaytest(project);
  } catch (error) { toast(error.message); returnToForgeContext(); }
}

function setupEditor() {
  editor = new LevelEditor(byId('editor-canvas'), (project) => {
    const active = forgeSaveSystem.data.projects.find((entry) => entry.id === forgeSaveSystem.data.activeProjectId);
    const id = active?.id || `local-forge-${project.kind}`;
    const record = { ...project, id, name: project.name || active?.name || `Frontier Forge ${title(project.kind)}`, updatedAt: Date.now() };
    forgeSaveSystem.upsert(record);
    renderEditorStatus();
  }, { onDocumentChange: renderEditorStatus });
  byId('editor-tools').innerHTML = TILE_TYPES.map((tool, index) => `<button class="tool-button ${index ? '' : 'active'}" data-editor-tool="${tool}">${title(tool)}</button>`).join('');
  const saved = forgeSaveSystem.data.projects.find((entry) => entry.id === forgeSaveSystem.data.activeProjectId);
  if (saved) editor.loadInitialProject(saved);
  byId('editor-play').textContent = 'TESTER LE PARCOURS';
  renderEditorStatus();
  forgeCampaignUIV161 = mountForgeCampaignUIV161({
    document, storage: forgeSaveSystem.storage,
    roots: ['editor', 'play', 'hub'].map(view => document.querySelector(`[data-panel="${view}"]`)),
    getProjects: () => forgeSaveSystem.data.projects,
    saveCurrentProject: () => editor.workspaceV133?.requireSaved(),
    getEngine: activeForgeCheckpointEngineV157,
    launch: project => {
      engine.stop(); hubEngine.stop(false);
      // A campaign launches its frozen document, leaving the editor's current
      // project and the profile untouched. Native admission is checked again.
      if (project.kind === 'ship') launchForgeShipPlaytestV157(project);
      else launchForgeMissionPlaytest(project);
      return activeForgeCheckpointEngineV157();
    },
    isVisible: () => ['forge', 'forge-playtest'].includes(standaloneContext),
    onMessage: (message, failed) => { if (failed) toast(message); }
  });
  mountForgePlaytestCheckpointUIV157({
    document, store: forgeCheckpointStoreV157,
    roots: ['editor', 'play', 'hub'].map(view => document.querySelector(`[data-panel="${view}"]`)),
    getProject: () => activeForgeCheckpointEngineV157() ? forgePlaytest.project : editor.serialize(),
    getEngine: activeForgeCheckpointEngineV157,
    resumePlaytest: resumeForgePlaytestV157,
    isVisible: () => ['forge', 'forge-playtest'].includes(standaloneContext),
    onMessage: (message, failed) => { if (failed) toast(message); }
  });
}

function bindHoldControl(button, target, code) {
  const activate = (event) => { event.preventDefault(); audio.unlock(); target.setHeldGameplayKeyV77(code, true, 'touch-' + code); };
  const release = (event) => { event.preventDefault(); target.setHeldGameplayKeyV77(code, false, 'touch-' + code); };
  button.addEventListener('pointerdown', activate);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((name) => button.addEventListener(name, release));
}

function setupRuntimeControls() {
  const canActivateHubTracker = () => activeView === 'hub' && hubEngine.running && !creatorOwnerV84
    && (ownsTimelineV84(hubOwnerV84) || standaloneContext === 'forge-playtest') && !hubEngine.isVentActiveV62?.();
  const activateHubTracker = async () => {
    if (!canActivateHubTracker()) return false;
    const owner = hubOwnerV84, actor = hubEngine.player, generation = hubEngine.loopToken;
    const tracker = hubEngine.motionTrackerStateV160, context = tracker?.context, pulse = tracker?.activationSerial;
    const ready = audio.unlock();
    if (audio.enabled && audio.volumes.master > 0 && audio.volumes.effects > 0 && audio.context?.state === 'suspended') {
      // Both detector inputs resume inside the user gesture and wait for a
      // playable cue, without carrying the request into a different scene.
      await ready;
      if (!canActivateHubTracker() || hubOwnerV84 !== owner || hubEngine.player !== actor || hubEngine.loopToken !== generation
        || hubEngine.motionTrackerStateV160 !== tracker || tracker?.context !== context || tracker?.activationSerial !== pulse) return false;
    }
    return hubEngine.activateTracker();
  };
  all('[data-hub-control]').forEach((button) => {
    hubControlBindingsV133.push(bindHubControlV133(button, {
      canActivate: () => activeView === 'hub' && hubEngine.running && !creatorOwnerV84
        && (ownsTimelineV84(hubOwnerV84) || standaloneContext === 'forge-playtest'),
      activate: control => {
        if (control === 'depth' && !hubEngine.isVentActiveV62?.()) return activateHubTracker();
        audio.unlock();
        hubEngine.setControl(control, true);
        // The canvas keydown handler calls useLift on W/S. Touch and focused
        // buttons need the same command, while still holding the ladder key.
        if (!hubEngine.hubTrainingV132?.active && ['up', 'down'].includes(control))
          hubEngine.useLift(control === 'up' ? -1 : 1);
      },
      release: control => hubEngine.setControl(control, false)
    }));
  });
  all('[data-mission-key]').forEach((button) => bindHoldControl(button, engine, button.dataset.missionKey));
  byId('hub-training-controls-v132').onclick = event => {
    const button = event.target.closest('[data-hub-training-command-v132]');
    if (!button || button.disabled || !ownsTimelineV84(hubOwnerV84) || activeView !== 'hub' || standaloneContext) return;
    audio.unlock();
    try {
      hubEngine.executeHubTrainingCommandV132(button.dataset.hubTrainingCommandV132, button.dataset.hubTrainingValueV132 || null);
      renderHubTrainingControlsV132();
      hubEngine.canvas.focus({ preventScroll: true });
    } catch (error) { toast(error.message); }
  };
  all('[data-bioforge-key]').forEach((button) => bindHoldControl(button, bioforgeRuntimeV80, button.dataset.bioforgeKey));
  byId('mission-interact').onclick = () => engine.interact(engine.player);
  bindHoldControl(byId('mission-interact'), engine, 'KeyE');
  byId('mission-tracker').onclick = () => engine.activateTracker(engine.player);
  globalThis.addEventListener('keydown', event => {
    if (event.code !== 'KeyQ' || event.repeat || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey
      || event.isComposing || !canActivateHubTracker()
      || event.target?.closest?.('input,select,textarea,[contenteditable],button')) return;
    event.preventDefault();
    return activateHubTracker();
  });
  byId('mission-vehicle').onclick = () => engine.toggleVehicle(engine.player);
  bindTacticalReloadButtonV77(byId('mission-reload'), engine, audio);
  // V188 owner decision 2026-11-23: manual pump option — the engine reads the setting live; touch button and key label.
  engine.pumpInputV188 = {
    manual: () => saveSystem.data?.settings?.pumpManualV188 === true,
    language: () => document.documentElement.lang,
    keyLabel: () => String(normalizeKeyBindingsV188(saveSystem.data?.settings?.keyBindingsV188).pump || '').replace(/^(Key|Digit)/, '') || '—'
  };
  // V188 owner decision 2026-11-28 (Q-M4): squad mates on the articulated rig; the engine reads the setting live.
  engine.squadMotionSettingV188 = { enabled: () => saveSystem.data?.settings?.squadRigV188 !== false };
  if (byId('mission-pump-v188')) byId('mission-pump-v188').onclick = () => engine.requestPumpV188?.(engine.player);
  // V188 lot C: secondary fire — key label for the HUD counter; the touch button exists only while the held weapon has a secondary.
  engine.secondaryInputV188 = {
    language: () => document.documentElement.lang,
    keyLabel: () => String(normalizeKeyBindingsV188(saveSystem.data?.settings?.keyBindingsV188).secondaryFire || '').replace(/^(Key|Digit)/, '') || '—',
    onAvailability: (available) => { const button = byId('mission-secondary-v188'); if (button) button.hidden = !available; }
  };
  syncPumpTouchButtonV188();
  // Experimental physical feed only: Shift+R performs an honest speed reload.
  // Capture before the ordinary canvas R handler so one edge cannot start two reloads.
  globalThis.addEventListener('keydown', event => {
    if (event.code !== 'KeyR' || !event.shiftKey || event.repeat || event.defaultPrevented
      || event.ctrlKey || event.metaKey || event.altKey || event.isComposing
      || activeView !== 'play' || !engine.running || engine.paused || standaloneContext
      || event.target?.closest?.('input,select,textarea,[contenteditable],button,a[href],[role="dialog"]')
      || engine.canRouteGameplayKey?.(event) === false) return;
    if (engine.speedReloadWeaponV168?.(engine.player)) {
      event.preventDefault();
      event.stopImmediatePropagation?.();
      audio.unlock?.();
    }
  }, true);
  byId('mission-medkit').onclick = () => engine.useMedkit(engine.player);
  byId('mission-melee-v124').onclick = () => engine.melee(engine.player);
  byId('mission-neuro-counter').onclick = () => engine.activateNeuroCountermeasure(engine.player);
  byId('mission-squad-command-v132').onclick = () => {
    audio.unlock();
    if (engine.isHiveMissionV131?.()) engine.openHiveCommandV131?.();
    else engine.openSquadCommandV132?.();
  };
  globalThis.addEventListener('keydown', event => {
    if (event.code !== 'KeyC' || event.repeat || event.ctrlKey || event.metaKey || event.altKey
      || event.isComposing || activeView !== 'play' || event.target?.closest?.('input,select,textarea,[contenteditable],button')) return;
    if (engine.getSquadCommandModelV132?.() && engine.openSquadCommandV132()) event.preventDefault();
  });
  byId('bioforge-interact-v80').onclick = () => bioforgeRuntimeV80.interact(bioforgeRuntimeV80.player);
  byId('bioforge-reload-v80').onclick = () => bioforgeRuntimeV80.reload(bioforgeRuntimeV80.player);
  byId('bioforge-medkit-v80').onclick = () => bioforgeRuntimeV80.useMedkit(bioforgeRuntimeV80.player);
  placeablesDockV86 ||= new PlaceablesDockV86(byId('mission-equipment-controls'), engine, { onError: toast, onActivate: () => audio.unlock(), onSave: handleQuickSaveV86 });
  placeablesDockV86.render();
}

function bindDelegatedActions() {
  document.addEventListener('click', (event) => {
    const target = event.target.closest('button,[data-view]');
    if (!target) return;
    if (target.dataset.commandView) showView(target.dataset.commandView);
    if (target.dataset.openHub !== undefined) showView('hub');
    if (target.dataset.strategyAction) runTimedMutation(() => executeStrategicAction(saveSystem.data, target.dataset.strategyAction));
    if (target.dataset.researchId) runTimedMutation(() => completeResearchProject(saveSystem.data, target.dataset.researchId));
    if (target.dataset.moduleInstall) {
      try { queuePhysicalModuleActionV71('install', target.dataset.moduleInstall); } catch (error) { toast(error.message); renderModules(); }
    }
    if (target.dataset.moduleRepair) {
      try { queuePhysicalModuleActionV71('repair', target.dataset.moduleRepair); } catch (error) { toast(error.message); renderModules(); }
    }
    if (target.dataset.moduleCancel) {
      try { cancelPhysicalModuleActionV71(target.dataset.moduleCancel); } catch (error) { toast(error.message); renderModules(); }
    }
    if (target.dataset.planCampaign) {
      if (getArbiterMissionV190(target.dataset.planCampaign)) { planArbiterMissionV190(target.dataset.planCampaign); return; }
      saveSystem.data.strategy.plannedCampaignId = target.dataset.planCampaign;
      saveSystem.commit(); renderCampaigns(); renderCommandMissionsV110(); toast('Campagne ajoutée au plan opérationnel.');
    }
    if (target.dataset.armoryResupplyV174 && target.closest('#armory-resupply-mount-v174')) {
      if (!saveSystem.recoveryNeeded && !standaloneContext && !creatorOwnerV84
        && (activeView === 'armory' || activeHubStation === 'armory'))
        runTimedMutation(() => purchaseArmoryResupplyV174(saveSystem.data, target.dataset.armoryResupplyV174),
          'Lot de munitions reçu et sauvegardé.');
    }
    if (target.dataset.procureId) {
      const kind = target.dataset.procureKind;
      const source = kind === 'weapon' ? WEAPONS : kind === 'equipment' ? EQUIPMENT : VEHICLES;
      const procured = source.find((item) => item.id === target.dataset.procureId);
      if (kind === 'weapon' && !armorySellsWeaponV188(procured)) toast(YAUTJA_ARMORY_LOCK_V188.title); // RM-4
      else runTimedMutation(() => procureCatalogItem(saveSystem.data, kind, procured), 'Matériel acquis et persisté.');
    }
    if (target.dataset.equipId) runTimedMutation(() => equipCatalogItem(saveSystem.data, target.dataset.equipKind, target.dataset.equipId), 'Dotation active modifiée.');
    if (target.dataset.selectVehicle) runTimedMutation(() => selectStrategicVehicle(saveSystem.data, target.dataset.selectVehicle), 'Véhicule affecté à l’opération.');
    if (target.dataset.crewAssign) runTimedMutation(() => assignCrewMember(saveSystem.data, target.dataset.crewAssign), 'Affectation Echo-9 actualisée.');
    if (target.dataset.crewTreat) runTimedMutation(() => treatCrewMember(saveSystem.data, target.dataset.crewTreat), 'Soin individuel terminé.');
    if (target.dataset.costumeId) runTimedMutation(() => applyCostume(saveSystem.data, target.dataset.costumeId), 'Combinaison équipée.');
    if (target.dataset.diplomacy) {
      const world = WORLDS.find((entry) => entry.id === target.dataset.worldId);
      runTimedMutation(() => performDiplomacy(saveSystem.data, world, target.dataset.diplomacy), 'Conséquence diplomatique appliquée.');
    }
    if (target.dataset.worldId && target.classList.contains('world-node')) {
      activeWorld = WORLDS.find((world) => world.id === target.dataset.worldId) || activeWorld;
      renderGalaxy();
      openWorldSheetV188();
    }
    if (target.hasAttribute('data-world-sheet-close-v188')) closeWorldSheetV188();
    // V188 spec 015: confirming a jump no longer starts a countdown; the player walks to the pod (voyage-ui-v188.js).
    if (voyageUiV188.handleClick(target)) return;
    if (target.hasAttribute('data-cancel-jump-v116')) {
      failedJumpOwnerV116 = null;
      const owner = currentOwnerV84();
      const result = runTimedMutation(() => cancelJumpV116(saveSystem.data, WORLDS), undefined, { duringTransitV116: true });
      if (!result && ownsTimelineV84(owner) && isJumpChargingV116(saveSystem.data)) {
        failedJumpOwnerV116 = owner; renderGalaxyJumpV116();
      }
    }
    if (target.hasAttribute('data-retry-jump-v116')) { failedJumpOwnerV116 = null; tickGalaxyJumpV116(); }
    if (target.dataset.worldOperations) {
      byId('campaign-search').value = activeWorld.name;
      byId('command-world-v110').value = target.dataset.worldOperations;
      renderCommandMissionsV110();
      renderCampaigns(); showView('operations');
    }
    if (target.dataset.profile) {
      const profile = Number(target.dataset.profile);
      try {
        const slot = saveSystem.listProfiles().find((entry) => entry.profile === profile);
        if (slot?.empty) { openPlayerCreatorV84(profile); return; }
        saveSystem.load(profile);
        discardProfileRuntimeV78(); sessionStart = Date.now();
        ensureAdvancedState(saveSystem.data); activeWorld = WORLDS.find((world) => world.id === saveSystem.data.worldId) || WORLDS[0];
        applyRuntimeSettings(); renderAll();
        toast(saveSystem.selectionPersistenceV78?.persisted === false ? `Profil ${profile} actif. Sa sélection n’a pas pu être mémorisée pour le prochain lancement.` : `Profil ${profile} actif.`);
      } catch (error) { renderProfiles(); toast(error.message); }
    }
    if (target.dataset.exportProfile) {
      try { download(`tantalus-profil-${Number(target.dataset.exportProfile)}-original.txt`, saveSystem.exportRawProfileV78(Number(target.dataset.exportProfile))); }
      catch (error) { toast(error.message); }
    }
    if (target.dataset.editorTool) {
      editor.setTool(target.dataset.editorTool);
      all('[data-editor-tool]').forEach((button) => button.classList.toggle('active', button === target));
    }
  });
}

function bind() {
  byId('command-world-v110').onchange = renderCommandMissionsV110;
  byId('command-mission-v110').onchange = event => {
    if (saveSystem.data.strategy.currentOperation) return;
    const campaign = getCommandMissionsV110(saveSystem.data, unlockedCampaignsV188(CAMPAIGNS)).find(c => c.id === event.target.value);
    if (!campaign) return;
    const previous = saveSystem.data.strategy.plannedCampaignId;
    try { saveSystem.data.strategy.plannedCampaignId = campaign.id; saveSystem.commit(); renderCampaigns(); renderCommandMissionsV110(); }
    catch (error) { saveSystem.data.strategy.plannedCampaignId = previous; renderCommandMissionsV110(); toast(error.message); }
  };
  globalThis.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !worldSheetOpenV188 || activeView !== 'galaxy') return;
    event.preventDefault();
    closeWorldSheetV188();
  });
  globalThis.matchMedia?.(GALAXY_PHONE_QUERY_V188).addEventListener?.('change', () => { if (!isGalaxyPhoneV188()) worldSheetOpenV188 = false; syncWorldSheetV188(); });
  globalThis.addEventListener('keydown', event => {
    if (!isLocalDeveloperEnvironmentV119(globalThis.location?.hostname) || !isDeveloperShortcutV110(event) || byId('app').hidden || standaloneContext) return;
    event.preventDefault();
    developerModeV110 = !developerModeV110;
    all('[data-developer-only-v110]').forEach(element => { element.hidden = !developerModeV110; });
    renderEnemies();
    showView(developerModeV110 ? 'operations' : 'command');
  });
  byId('nav').onclick = (event) => {
    const target = event.target.closest('[data-view]');
    if (!target) return;
    audio.unlock(); audio.ui(); showView(target.dataset.view);
  };
  byId('menu-toggle').onclick = () => document.querySelector('.rail').classList.toggle('open');
  byId('quick-save').onclick = handleQuickSaveV86;
  byId('mission-save-v160').onclick = handleQuickSaveV86;
  byId('return-title').onclick = () => {
    if (standaloneContext === 'forge-playtest') {
      returnToForgeContext();
      return;
    }
    if (standaloneContext === 'forge') {
      showTitleScreen();
      return;
    }
    try {
      if (!saveSystem.recoveryNeeded) commitCurrentRuntimeV78();
      showTitleScreen();
    } catch (error) { toast(error.message); }
  };
  byId('hub-dialogue-cancel').onclick = () => closeHubDialogue();
  byId('hub-dialogue-continue').onclick = () => {
    if (pendingOpeningDialogV88) { advanceOpeningDialogueV88(); return; }
    if (pendingOnboardingDialogV84) { advanceOnboardingDialogueV84(); return; }
    if (pendingNpcConversationV62) {
      closeHubDialogue();
      return;
    }
    const view = pendingHubInteraction?.contract?.view;
    closeHubDialogue({ resume: false, restoreFocus: false });
    if (!openHubStation(view)) hubEngine.resume();
  };
  byId('hub-dialogue-choices').addEventListener('npc-dialogue-choices-v188', (event) => {
    for (const quest of crewQuestActionsV188(saveSystem.data, event.detail?.crewId, document.documentElement.lang)) {
      const button = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-dialogue-choice crew-quest-choice-v188', textContent: quest.label });
      button.dataset.crewQuestV188 = quest.id; event.currentTarget.append(button);
    }
    // V188 spec 018 (bible §13.6): from thirty days of hypersleep on, the crew speaks of the time it slept through.
    if (crewTimeLineV188(saveSystem.data, event.detail?.crewId)) {
      const button = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-dialogue-choice crew-quest-choice-v188',
        textContent: document.documentElement.lang === 'en' ? 'THE TIME WE SLEPT' : 'LE TEMPS QUI PASSE' });
      button.dataset.crewTimeV188 = event.detail.crewId; event.currentTarget.append(button);
    }
    // Spec 020: Vega relieved or Inez resigned, still aboard once the campaign is over.
    if (act5CrewStatusV188(saveSystem.data, event.detail?.crewId)) {
      const button = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-dialogue-choice crew-quest-choice-v188',
        textContent: document.documentElement.lang === 'en' ? 'YOUR PLACE ABOARD' : 'VOTRE PLACE À BORD' });
      button.dataset.crewStatusV188 = event.detail.crewId; event.currentTarget.append(button);
    }
    // V188 spec 006: each crew member's last line in the epilogue.
    if (crewEpilogueLineV188(event.detail?.crewId, document.documentElement.lang === 'en' ? 'en' : 'fr')) {
      const button = Object.assign(document.createElement('button'), { type: 'button', className: 'hub-dialogue-choice crew-quest-choice-v188',
        textContent: document.documentElement.lang === 'en' ? 'EPILOGUE · Last word' : 'ÉPILOGUE · Dernier mot' });
      button.dataset.act5EpilogueV188 = event.detail.crewId; event.currentTarget.append(button);
    }
  });
  byId('hub-dialogue-choices').onclick = (event) => {
    if (event.target.closest('[data-asphodele-shuttle-v188]')) { travelToAsphodeleV188(); return; }
    if (event.target.closest('[data-port-visit-v188]')) { travelToPortV188(); return; }
    const questIdV188 = event.target.closest('[data-crew-quest-v188]')?.dataset.crewQuestV188;
    if (questIdV188) { openCrewQuestV188(questIdV188); return; }
    const timeCrewV188 = event.target.closest('[data-crew-time-v188]')?.dataset.crewTimeV188;
    if (timeCrewV188) { openCrewTimeV188(timeCrewV188); return; }
    const statusCrewV188 = event.target.closest('[data-crew-status-v188]')?.dataset.crewStatusV188;
    if (statusCrewV188) { openCrewStatusV188(statusCrewV188); return; }
    const epilogueCrewV188 = event.target.closest('[data-act5-epilogue-v188]')?.dataset.act5EpilogueV188;
    if (epilogueCrewV188) { openAct5EpilogueLineV188(epilogueCrewV188); return; }
    const choiceId = event.target.closest('[data-npc-dialogue-choice]')?.dataset.npcDialogueChoice;
    if (choiceId) {
      try { chooseNpcDialogueV62(choiceId); }
      catch (error) { toast(error.message); }
    }
  };
  all('[data-close-hub-station]').forEach((button) => {
    button.onclick = () => closeHubStation();
  });
  globalThis.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' && event.code !== 'Escape') return;
    if (refugeControllerV87.ui.isOpen) {
      event.preventDefault(); refugeControllerV87.ui.close();
    } else if (refugeControllerV87.cancelContemplation()) {
      event.preventDefault();
    } else if (missionArchiveOverlayV68?.openState) {
      event.preventDefault();
      missionArchiveOverlayV68.close();
    } else if (archiveRelayReaderV122?.openState) {
      event.preventDefault();
      archiveRelayReaderV122.close();
    } else if (hubDialogueUiV76.openState) {
      event.preventDefault();
      event.stopPropagation?.();
      closeHubDialogue();
    } else if (activeHubStation) {
      event.preventDefault();
      closeHubStation();
    } else if (activeView === 'bioforge') {
      event.preventDefault();
      returnBioforgeToHubV80();
    } else if (standaloneContext === 'forge-playtest') {
      event.preventDefault();
      returnToForgeContext();
    } else if (standaloneContext === 'forge') {
      event.preventDefault();
      showTitleScreen();
    }
  });
  byId('continue-operation').onclick = () => launchCampaign();
  byId('open-archives-command').onclick = () => openNarrativeArchivesV68();
  document.addEventListener('atf:open-archives', (event) => {
    const entryId = event.detail?.entryId || '';
    if (activeView === 'play' && engine.running) openMissionNarrativeArchivesV68(entryId);
    else openNarrativeArchivesV68(entryId, { markRead: Boolean(entryId) });
  });
  byId('new-timeline').onclick = () => {
    try {
      if (!saveSystem.recoveryNeeded) commitCurrentRuntimeV78();
      showTitleScreen(); titleScreen.openMenu();
      titleScreen.scheduleFocus(titleScreen.newButton, 'menu');
      titleScreen.requestNewTimeline();
    } catch (error) { toast(error.message); }
  };
  ['world-search', 'campaign-search', 'costume-search', 'module-search'].forEach((id) => byId(id).addEventListener('input', () => ({
    'world-search': renderGalaxy, 'campaign-search': renderCampaigns, 'costume-search': renderCrew, 'module-search': renderModules
  })[id]()));
  byId('campaign-mode').onchange = renderCampaigns;
  byId('armory-kind').onchange = renderArmory;
  byId('armory-model-filter-v121').onchange = renderArmory;
  ['costume-part-filter', 'costume-body-filter', 'costume-palette-filter', 'costume-wear-filter'].forEach((id) => {
    byId(id).onchange = renderCrew;
  });
  byId('biology-filter').onchange = renderEnemies;
  byId('neuro-profile-select').onchange = (event) => runTimedMutation(() => {
    assertOperationMutable();
    return event.target.value ? selectNeuroProfile(saveSystem.data, event.target.value) : clearNeuroProfile(saveSystem.data);
  }, 'Classe Neuro-Xeno actualisée.');
  byId('apex-dossier-select').onchange = (event) => runTimedMutation(() => {
    assertOperationMutable();
    if (event.target.value) return selectApexDossier(saveSystem.data, event.target.value);
    saveSystem.data.strategy.selectedApexDossierId = null;
    return null;
  }, 'Cible Apex actualisée.');
  byId('exit-hub').onclick = () => {
    if (standaloneContext === 'forge-playtest') { returnToForgeContext(); return; }
    hubEngine.stop(); saveSystem.commit(); showView('command');
  };
  byId('retreat-mission').onclick = retreatMission;
  byId('editor-mode').onchange = (event) => { editor.setShipMode(event.target.value === 'ship'); renderEditorStatus(); };
  byId('editor-clear').onclick = () => editor.clear();
  byId('editor-undo').onclick = () => editor.undo();
  byId('editor-redo').onclick = () => editor.redo();
  byId('editor-validate').onclick = () => {
    renderEditorStatus();
    const audit = editor.controlV136?.getReport() || editor.validate();
    toast(audit.ok ? 'Parcours prêt à tester.' : audit.errors.join(' '));
  };
  byId('editor-play').onclick = playtestEditor;
  byId('editor-export').onclick = () => download(`atf-v62-forge-${editor.serialize().kind}-${Date.now()}.json`, JSON.stringify(editor.serialize(), null, 2));
  byId('editor-import').onchange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try { editor.load(JSON.parse(await file.text())); renderEditorStatus(); toast('Plan importé.'); }
    catch (error) { toast(error.message); }
    finally { event.target.value = ''; }
  };
  const settingBindings = {
    'setting-difficulty': ['difficulty', (element) => element.value],
    'setting-quality': ['quality', (element) => element.value],
    'setting-renderer': ['renderer', (element) => element.value],
    'setting-contrast': ['contrast', (element) => element.value],
    'setting-aim-assist': ['aimAssist', (element) => element.value],
    'setting-screen-shake': ['screenShake', (element) => Number(element.value)],
    'setting-coop': ['coop', (element) => element.checked],
    'setting-motion': ['reducedMotion', (element) => element.checked],
    'setting-subtitles': ['subtitles', (element) => element.checked],
    'setting-effects': ['effects', (element) => Number(element.value)],
    'setting-music': ['music', (element) => Number(element.value)],
    'setting-permadeath-v188': ['crewPermadeathV188', (element) => normalizeCrewPermadeathV188(saveSystem.data.settings.crewPermadeathV188, element.checked)],
    'setting-colorblind-v188': ['colorblindV188', (element) => element.value],
    'setting-insertion-full-v188': ['insertionAlwaysFullV188', (element) => element.checked],
    'setting-voyage-full-v188': ['voyageAlwaysFullV188', (element) => element.checked],
    'setting-pump-manual-v188': ['pumpManualV188', (element) => element.checked],
    'setting-squad-rig-v188': ['squadRigV188', (element) => element.checked],
    'setting-text-scale-v188': ['textScaleV188', (element) => Number(element.value)]
  };
  // V188 complete J1 key remapping (§53.8): capture-phase translation layer.
  installKeyRemapV188(globalThis, () => saveSystem.data?.settings?.keyBindingsV188);
  keyBindingsUiV188 = mountKeyBindingsUiV188(byId('setting-key-bindings-v188'), {
    getBindings: () => saveSystem.data.settings.keyBindingsV188, language: () => document.documentElement.lang,
    onChange: (bindings) => {
      try { saveSystem.commit({ settings: { ...saveSystem.data.settings, keyBindingsV188: normalizeKeyBindingsV188(bindings) } }); }
      catch (error) { toast(error.message); }
    }
  });
  for (const key of Object.keys(CUSTOM_DIFFICULTY_BOUNDS_V188)) {
    const element = byId(`setting-custom-${key}-v188`); if (!element) continue;
    element.onchange = () => {
      try {
        const customDifficultyV188 = normalizeCustomDifficultyV188({ ...saveSystem.data.settings.customDifficultyV188, [key]: Number(element.value) });
        saveSystem.commit({ settings: { ...saveSystem.data.settings, customDifficultyV188: { ...customDifficultyV188 } } }); renderProfiles();
      } catch (error) { renderProfiles(); toast(error.message); }
    };
  }
  // V188 (Q72 default): the custom difficulty can switch the motion-tracker false echoes off.
  if (byId('setting-custom-noFalseAlarms-v188')) byId('setting-custom-noFalseAlarms-v188').onchange = event => {
    try {
      const customDifficultyV188 = normalizeCustomDifficultyV188({ ...saveSystem.data.settings.customDifficultyV188, noFalseAlarms: event.target.checked === true });
      saveSystem.commit({ settings: { ...saveSystem.data.settings, customDifficultyV188: { ...customDifficultyV188 } } }); renderProfiles();
    } catch (error) { renderProfiles(); toast(error.message); }
  };
  for (const [id, [key, read]] of Object.entries(settingBindings)) byId(id).onchange = (event) => {
    try {
      saveSystem.commit({ settings: { ...saveSystem.data.settings, [key]: read(event.target) } }); applyRuntimeSettings();
      if (key === 'renderer' && event.target.value === 'webgl' && !sharedGpuAtmosphereV188()) toast(document.documentElement.lang === 'en' ? 'WebGL is not available here: the Canvas 2D sky stays in use.' : 'WebGL n’est pas disponible ici : le ciel reste dessiné en Canvas 2D.');
      if (byId('setting-custom-v188')) byId('setting-custom-v188').hidden = saveSystem.data.settings.difficulty !== 'custom';
      if (byId('setting-permadeath-v188')) Object.assign(byId('setting-permadeath-v188'), {
        checked: saveSystem.data.settings.crewPermadeathV188 !== false, disabled: saveSystem.data.settings.crewPermadeathV188 === false });
    }
    catch (error) { renderProfiles(); toast(error.message); }
  };
  // V188: volume sliders are heard while dragging; the value is saved on release (change).
  for (const [id, key] of [['setting-effects', 'effects'], ['setting-music', 'music']]) byId(id).oninput = (event) => {
    if (!saveSystem.recoveryNeeded) audio.setVolumes({ [key]: Number(event.target.value) });
  };
  const updateTitleShipV87 = () => {
    try {
      if (saveSystem.recoveryNeeded) throw new Error('Récupérez le profil avant de modifier la présentation.');
      const previous = saveSystem.data.presentation?.titleScene || {};
      const candidate = {
        ...previous,
        shipId: byId('setting-title-ship-v87').value || undefined,
        shipName: byId('setting-title-ship-name-v87').value.trim() || 'TANTALUS'
      };
      const presentation = sanitizeTitleScenePresentationV79(candidate);
      if (!presentation.shipName) throw new Error('Nom de coque invalide : utilisez au plus 24 caractères alphanumériques, espaces ou tirets.');
      saveSystem.commit({ presentation: { ...saveSystem.data.presentation, titleScene: presentation } });
      renderProfiles();
      byId('setting-title-ship-status-v87').textContent = 'Présentation sauvegardée pour ce profil. Aucun vaisseau de campagne modifié.';
    } catch (error) { renderProfiles(); toast(error.message); }
  };
  byId('setting-title-ship-v87').onchange = updateTitleShipV87;
  byId('setting-title-ship-name-v87').onchange = updateTitleShipV87;
  byId('setting-title-preview-v87').onclick = () => showTitleScreen();
  byId('save-export').onclick = () => {
    try {
      const recovery = saveSystem.recoveryNeeded;
      download(`aliens-tantalus-frontier-profile-${recovery?.profile || saveSystem.profile}${recovery ? '-original.txt' : '.json'}`, recovery ? saveSystem.exportRawProfileV78() : saveSystem.export());
    } catch (error) { toast(error.message); }
  };
  byId('save-session-export-v144').onclick = () => {
    if (sessionRecoveryExportV144) download(`tantalus-profil-${saveSystem.profile}-session-recuperee.json`, sessionRecoveryExportV144);
  };
  // Storage events arrive only in other documents. The focus check also catches
  // an event missed while suspended. Never auto-load or auto-merge a timeline.
  const protectExternalSessionV144 = () => {
    if (saveSystem.recoveryNeeded?.status !== 'conflict' || sessionRecoveryExportV144) return;
    const candidate = clone(saveSystem.data);
    if (!standaloneContext && !creatorOwnerV84) {
      const state = captureMissionResumeState({ forRecovery: true });
      if (state) recordOperationResumeState(candidate, state);
      Object.assign(candidate.hub, captureHubPoseV84());
    }
    sessionRecoveryExportV144 = JSON.stringify(candidate, null, 2);
    discardProfileRuntimeV78();
    standaloneContext = null; forgePlaytest = null;
    titleScreen.hide(); renderProfiles(); showView('settings');
    toast('Profil modifié ailleurs. Cette session est arrêtée sans remplacer la sauvegarde actuelle.');
  };
  const checkExternalSessionV144 = event => {
    if (event?.type === 'storage' && (event.storageArea && event.storageArea !== persistentStorageV78
      || event.key !== null && event.key !== saveSystem.key())) return;
    try { if (saveSystem.checkExternalChangeV144()) protectExternalSessionV144(); }
    catch (error) { toast(error.message); }
  };
  globalThis.addEventListener('storage', checkExternalSessionV144);
  globalThis.addEventListener('focus', checkExternalSessionV144);
  globalThis.addEventListener('atf:save-conflict-v144', protectExternalSessionV144);
  byId('save-import').onchange = async (event) => {
    const file = event.target.files?.[0]; if (!file) return;
    const targetProfile = saveSystem.recoveryNeeded?.profile || saveSystem.profile;
    const importEpoch = profileEpochV78;
    const importRequest = ++profileImportRequestV78;
    try {
      if (file.size > 16 * 1024 * 1024) throw new Error('Fichier trop volumineux (16 Mio maximum). La partie active est conservée.');
      const text = await file.text();
      if (importRequest !== profileImportRequestV78) return;
      if (importEpoch !== profileEpochV78 || targetProfile !== (saveSystem.recoveryNeeded?.profile || saveSystem.profile)) throw new Error('La partie a changé pendant la lecture. Sélectionnez à nouveau le fichier.');
      saveSystem.import(text, targetProfile);
      discardProfileRuntimeV78(); sessionStart = Date.now();
      ensureAdvancedState(saveSystem.data); activeWorld = WORLDS.find((world) => world.id === saveSystem.data.worldId) || WORLDS[0];
      applyRuntimeSettings(); renderAll(); toast('Sauvegarde importée et migrée.');
    } catch (error) { renderProfiles(); toast(error.message); }
    finally { event.target.value = ''; }
  };
  globalThis.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); deferredInstall = event; byId('install-app').hidden = false; });
  byId('install-app').onclick = async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; byId('install-app').hidden = true; };
  globalThis.addEventListener('beforeunload', () => {
    if (leavingForEarthV12) return;
    disposePlayerAppearancePreviewV126();
    // The expedition owns separate notebooks. Opening it must not rewrite the
    // native campaign or its selection, even through the unload autosave.
    if (standaloneContext === 'dlc') { audio.dispose(); return; }
    if (creatorOwnerV84 || saveSystem.data.needsPlayerCreationV84) return;
    hubDialogueUiV76.destroy({ restoreFocus: false });
    // Capture the live mission before stop releases projectiles, recoverable
    // weapons and thermal state. An unload must preserve the last real frame.
    let commitOnUnloadV162 = !standaloneContext && !saveSystem.recoveryNeeded;
    if (commitOnUnloadV162) {
      try { persistMissionResumeState(); }
      catch { commitOnUnloadV162 = false; }
    }
    audio.dispose();
    hubEngine.stop(!saveSystem.recoveryNeeded);
    engine.stop();
    // A reload suspends the laboratory; only an explicit purge may destroy its population.
    bioforgeRuntimeV80.stop({ purge: false, reason: 'page-unload' });
    if (typeof xenoTrialsUiV96 !== 'undefined') xenoTrialsUiV96?.close();
    if (!commitOnUnloadV162 || saveSystem.recoveryNeeded) return;
    saveSystem.data.statistics.playSeconds += Math.floor((Date.now() - sessionStart) / 1000);
    try { saveSystem.commit(); } catch { /* No successful-save claim during unload; original storage stays intact. */ }
  });
  bindDelegatedActions();
}

// V185: the language preference is read before any screen is shown. Switching
// language retranslates marked markup, the current view title when it is the
// standard one, and the settings panel.
// A label is retranslated only while it still shows its standard text in one
// of the two languages; contextual labels (Forge, debrief) are left alone.
function retranslateStandardLabelV185(element, key, french) {
  if (!element) return;
  const known = [french, ...Object.values(STRINGS_V185).map(strings => strings[key]).filter(Boolean)];
  if (known.includes(element.textContent)) element.textContent = tV185(key, french);
}

function setupLanguageV185() {
  initLanguageV185();
  // V185: displayed French text that is in the English catalog is replaced on screen.
  installAutoTranslationV185();
  retranslateStandardLabelV185(byId('return-title'), 'top.menu', 'MENU PRINCIPAL');
  const select = byId('language-select-v185');
  if (select) {
    select.value = currentLanguageV185();
    select.addEventListener('change', () => {
      const language = setLanguageV185(select.value);
      try { syncSaveLanguageV188(saveSystem, language); } catch (error) { toast(error.message); }
    });
  }
  // The English weapon sheets come from the reviewed catalogue, cleaned like the French ones; loaded only in English.
  const weaponSheetsEnglishV188 = () => { if (currentLanguageV185() === 'en') void Promise.all([import('./i18n-en-catalog-v185.js'), import('./weapons-v188.js'), import('./weapon-catalog-lot-d-v188.js')])
    .then(([{ EN_CATALOG_V185: catalog }, { WEAPONS: weapons }, { WEAPON_LOT_D_PAIRS_V188: lotD }]) => { const own = new Map(lotD); registerCatalogPairsV188(playerCatalogPairsV188(weapons, fr => own.get(fr) || catalog[fr])); }).catch(() => {}); };
  weaponSheetsEnglishV188();
  document.addEventListener(LANGUAGE_EVENT_V185, weaponSheetsEnglishV188);
  document.addEventListener(LANGUAGE_EVENT_V185, () => {
    if (select) select.value = currentLanguageV185();
    if (VIEW_META[activeView]) retranslateStandardLabelV185(byId('view-title'), `view.${activeView}`, VIEW_META[activeView][1]);
    retranslateStandardLabelV185(byId('return-title'), 'top.menu', 'MENU PRINCIPAL');
    renderProfiles();
    try { renderClock(); } catch { /* the clock appears with the first render */ }
    // V188 bilingual blocks (QZ17 dossier, Port-Méridien table) are written in the
    // chosen language at render time: the auto-translation layer cannot switch them.
    try { renderCommand(); renderStrategy(); renderOperationPlan(); } catch { /* not booted yet */ }
    // V188: archive stamps (J/D day) are written in the chosen language at render
    // time; render() keeps the selection, filters, focus and media replay.
    try { narrativeArchivesUiV68?.render(); missionNarrativeArchivesUiV68?.render(); } catch { /* not booted yet */ }
    if (lastHubStatus) renderHubStatus(lastHubStatus);
  });
}

async function boot() {
  setupLanguageV185();
  const validation = validateContent();
  if (!validation.ok) throw new Error(`Contrat de contenu invalide : ${validation.failures.join(', ')}`);
  setupEditor();
  setupBioforgeUiV80();
  setupXenoTrialsUiV96();
  setupRuntimeControls();
  setupCatalogsV62();
  setupNarrativeArchivesUiV68();
  setupFieldMediaV135();
  setupMissionArchiveOverlayV68();
  setupAlphaBravoCommandDockV69();
  setupAlienSurvivalDockV70();
  bind();
  cloudUiV119 = new CloudUiV119(byId('cloud-profiles-v119'), {
    saveSystem, applyRemote: applyCloudProfileV119, getOwner: currentOwnerV84, ownsOwner: ownsTimelineV84,
    onStatus: () => renderClock(),
    onExternalLocalChange: key => {
      if (key !== saveSystem.key() || saveSystem.recoveryNeeded) return;
      discardProfileRuntimeV78();
      saveSystem.recoveryNeeded = { profile: saveSystem.profile, status: 'unavailable', code: 'SAVE_EXTERNAL_CHANGE' };
      showView('settings'); renderProfiles();
      toast('Ce profil a changé dans un autre onglet. Rechargez-le avant de poursuivre.');
    }
  });
  applyRuntimeSettings();
  renderAll();
  startGalaxyJumpSchedulerV116();
  globalThis.addEventListener('pagehide', event => {
    clearInterval(galaxyJumpTimerV116); galaxyJumpTimerV116 = null;
    if (leavingForEarthV12 && !event.persisted) audio.dispose();
  });
  globalThis.addEventListener('pageshow', event => {
    if (event.persisted) {
      const returningFromEarthV12 = leavingForEarthV12;
      leavingForEarthV12 = false;
      if (returningFromEarthV12) {
        audio.setScene(audioSceneBeforeEarthV12); audioSceneBeforeEarthV12 = null;
        void audio.unlock().catch(() => {});
      }
      startGalaxyJumpSchedulerV116();
    }
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  void audio.prepare();
  globalThis.__ATF_AUDIO_V77__ = audio;
  globalThis.__ATF_GAME__ = engine;
  // V188 QA hook: the insertion player and the last sequence's frame-time summary.
  globalThis.__ATF_INSERTION_V188__ = { player: insertionPlayerV188, last: null, get mission() { return insertionMissionV188 ? clone(insertionMissionV188.handover) : null; } };
  globalThis.__ATF_HUB__ = hubEngine;
  // V188 spec 012 QA hook: replays a story cinematic by id (CIN-xx, CQ-xx) without recording it as seen.
  globalThis.__ATF_STORY_V188__ = { playCinematic: (id) => playStoryCinematicV188(String(id), { once: false, record: false }) };
  globalThis.__ATF_TITLE_VFX_V188__ = titleVfxV188;
  // V188 spec 015 QA hook: the same pod action as E at the pod (the sequence can be skipped), and the dialogs.
  globalThis.__ATF_VOYAGE_V188__ = { ui: voyageUiV188, sleep: (options = {}) => voyageUiV188.podAction(options), pending: () => voyagePendingV188(saveSystem.data) };
  globalThis.__ATF_XENO_TRIALS_V96__ = {
    archiveWalk: () => xenoTrialsUiV96?.archiveWalkRuntimeV237?.getState() || null,
    open: () => showView('xenotrials'),
    snapshot: () => ({ progress: clone(saveSystem.data.xenoTrialsV96), match: xenoTrialsUiV96?.runtime?.getState() || null })
  };
  globalThis.__ATF_BIOFORGE_V80__ = {
    runtime: bioforgeRuntimeV80,
    ui: bioforgeUiV80,
    open: () => showView('bioforge'),
    purge: purgeBioforgeFromTerminalV80,
    snapshot: () => ({
      state: clone(saveSystem.data.bioforgeV80),
      runtime: bioforgeRuntimeV80.getBioforgeSnapshotV80()
    })
  };
  globalThis.__ATF_V51__ = {
    saveSystem, engine, hubEngine, bioforgeRuntimeV80, get editor() { return editor; },
    renderAll, showView, launchCampaign, retreatMission,
    simulateGalaxy: (hours = 6) => { const result = advanceGalaxy(saveSystem.data, { hours }); commit(); return result; },
    snapshot: () => ({ save: clone(saveSystem.data), mission: engine.getSnapshot?.(), hub: hubEngine.getSnapshot?.(), bioforge: bioforgeRuntimeV80.getBioforgeSnapshotV80(), editor: editor.getSnapshot() })
  };
  globalThis.__ATF_V61__ = {
    titleScreen,
    showTitleScreen,
    openForge: openForgeContext,
    get standaloneContext() { return standaloneContext; },
    snapshot: () => titleScreen.getSnapshot()
  };
  globalThis.__ATF_V62__ = {
    forgeSaveSystem,
    openForge: openForgeContext,
    returnToForge: returnToForgeContext,
    get playtest() { return forgePlaytest ? clone(forgePlaytest) : null; },
    snapshot: () => ({
      campaign: clone(saveSystem.data),
      forge: clone(forgeSaveSystem.data),
      context: standaloneContext
    })
  };
  globalThis.__ATF_V68__ = {
    openArchives: (entryId = '') => document.dispatchEvent(createOpenArchivesEventV68(entryId)),
    get investigation() { return getNarrativeInvestigationV68(saveSystem.data); }
  };
  // Opening credit (V188): the title is prepared underneath, its images decoded, then revealed by a fade.
  void playIntroV188({ overlay: byId('intro-v188'), titleRoot: titleScreen.root,
    reducedMotion: Boolean(saveSystem.data.settings?.reducedMotion || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    prepareTitle: () => { byId('boot').remove(); showTitleScreen(); } });
}

boot().catch((error) => {
  console.error(error);
  byId('intro-v188')?.remove();
  byId('boot').innerHTML = `<div class="boot-mark">ERR</div><p>${escapeHtml(error.message)}</p>`;
});

export { saveSystem, forgeSaveSystem, engine, hubEngine, bioforgeRuntimeV80, titleScreen, launchCampaign, retreatMission, abandonBlockedOperationV69, renderAll, showView, showTitleScreen, openForgeContext, openNarrativeArchivesV68, openMissionNarrativeArchivesV68 };

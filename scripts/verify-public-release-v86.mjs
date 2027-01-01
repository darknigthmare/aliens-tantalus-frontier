import { publicReferenceActionAdmissionV253, verifyReferenceActionAdmissionsV253 } from './public-xeno-reference-actions-v253.mjs';
import { publicReferenceProductionPathAdmissionV252, verifyReferenceProductionAdmissionsV252 } from './public-xeno-reference-production-v252.mjs';
import { publicXenoReferencePathAdmissionV251, verifyXenoReferenceAdmissionsV251 } from './public-xeno-reference-admissions-v251.mjs';
import { verifyCommonLauncherBundle } from './build-common-launcher.mjs';
import { publicEarthDlcPathAdmissionV12, earthRecoveryFileV11, verifyEarthDlcV12 } from './public-alien-earth-dlc-admissions.mjs';
import { riverOfPainPathAdmission, verifyRiverOfPainRuntime } from './river-of-pain-distribution.mjs';
import { expeditionVoicePathAdmission20261206, verifyExpeditionVoice20261206 } from './public-expedition-voice-20261206.mjs';
import { expeditionEnglishPathAdmission20261206, verifyExpeditionEnglish20261206 } from './public-expedition-english-20261206.mjs';
import { siteIconPathAdmission20261206, verifySiteIcon20261206 } from './public-site-icon-20261206.mjs';
import { assistantSkillsPathAdmission20261222, verifyAssistantSkills20261222 } from './public-assistant-skills-20261222.mjs';
import { publicAlienBlackoutPathAdmission20261206, verifyAlienBlackoutRecovery20261206 } from './public-alien-blackout-admissions-20261206.mjs';
import { MER_CATALOG_20261206 } from './mer-des-chagrins-catalog-20261206.mjs';
import { publicChatgptArchivePathAdmission20261202, verifyChatgptArchive20261202 } from './public-chatgpt-archive-admissions-20261202.mjs';
import { publicCovenantPathAdmissionV011 } from './public-covenant-admissions-v011.mjs';
import { verifyCovenantBundleV011, verifyCovenantAssetsV011, covenantSourceMetadataPathV011,
  reviewedCovenantSourceMetadataV011 } from './build-covenant-v011.mjs';
import { publicAlienIsolationDlcPathAdmission, alienIsolationRecoveryFile, verifyAlienIsolationDlcAdmissions } from './public-alien-isolation-dlc-admissions.mjs';
import { DLC_ARCHIVE_FILES_20261126 } from './dlc-source-archive-admission-20261126.mjs';
import { HISTORICAL_ARCHIVE_FILES_20261126 } from './historical-archive-admissions-20261126.mjs';
// Recovered DLC archives (PR #73) keep exact historical bytes, including public
// reference URLs; their pinned inventory admits only those bytes, never a build.
const recoveredDlcArchivePin20261126 = path => (Object.hasOwn(DLC_ARCHIVE_FILES_20261126, path) && DLC_ARCHIVE_FILES_20261126[path])
  || (Object.hasOwn(HISTORICAL_ARCHIVE_FILES_20261126, path) && HISTORICAL_ARCHIVE_FILES_20261126[path]) || null;
import { avpPathAdmission, verifyAvpAdmission } from './dlc-admission-avp-2004.mjs';
import { horsDesOmbresPathAdmissionV010, verifyHorsDesOmbresV010 } from './hors-des-ombres-admission-v010.mjs';
import { DEV_TOOLS_FILES_V188, isDevToolsPublicPathV188 } from './build-dev-tools-v188.mjs';
import { publicAliens1986DlcPathAdmission, aliens1986RecoveryFile, verifyAliens1986DlcAdmissions } from './public-aliens1986-dlc-admissions.mjs';
import { publicFiorinaSpritePathAdmissionV115, verifyFiorinaSpriteAdmissionsV115 } from './public-fiorina-sprite-admissions-v115.mjs';
import { publicXenoProductionPathAdmissionV206, verifyXenoProductionAdmissionsV206 } from './public-xeno-production-admissions-v206.mjs';
import { publicXenoVisualPathAdmissionV205, verifyXenoVisualAdmissionsV205 } from './public-xeno-visual-admissions-v205.mjs';
import { publicXenoPriorityPathAdmissionV204, verifyXenoPriorityAdmissionsV204 } from './public-xeno-priority-admissions-v204.mjs';
import { publicXenoPriorityPathAdmissionV203, verifyXenoPriorityAdmissionsV203 } from './public-xeno-priority-admissions-v203.mjs';
import { publicXenoPriorityPathAdmissionV202, verifyXenoPriorityAdmissionsV202 } from './public-xeno-priority-admissions-v202.mjs';
import { publicXenoPriorityPathAdmissionV201, verifyXenoPriorityAdmissionsV201 } from './public-xeno-priority-admissions-v201.mjs';
import { publicXenoSuperPathAdmissionV200, verifyXenoSuperAdmissionsV200 } from './public-xeno-super-admissions-v200.mjs';
import { publicXenoActionPathAdmissionV199, verifyXenoActionAdmissionsV199 } from './public-xeno-action-admissions-v199.mjs';
import { publicXenoPriorityStagePathAdmissionV198, verifyXenoPriorityStageAdmissionsV198 } from './public-xeno-priority-stage-admissions-v198.mjs';
import { publicXenoSpritePathAdmissionV197, verifyXenoSpriteAdmissionsV197 } from './public-xeno-sprite-admissions-v197.mjs';
import { publicXenoReferencedStagePathAdmissionV196, verifyXenoReferencedStageAdmissionsV196 } from './public-xeno-referenced-stage-admissions-v196.mjs';
import { publicXenoIconicStagePathAdmissionV194, verifyXenoIconicStageAdmissionsV194 } from './public-xeno-iconic-stage-admissions-v194.mjs';
import { publicXenoOriginalArenaPathAdmissionV193, verifyXenoOriginalArenaAdmissionsV193 } from './public-xeno-original-arena-admissions-v193.mjs';
import { publicXenoFranchiseStagePathAdmissionV192, verifyXenoFranchiseStageAdmissionsV192 } from './public-xeno-franchise-stage-admissions-v192.mjs';
import { publicXenoSpritePathAdmissionV191, verifyXenoSpriteAdmissionsV191 } from './public-xeno-sprite-admissions-v191.mjs';
import { publicArbiterPathAdmissionV190, verifyArbiterImageAdmissionsV190 } from './public-xeno-arbiter-admissions-v190.mjs';
import { publicReleasePathAdmissionV163, verifyPublicAdmissionsV163 } from './public-release-admissions-v163.mjs';
import { projectRecoveryPathAdmission20261116, verifyProjectRecoveryArchive20261116 } from './project-recovery-admission-20261116.mjs';
import { merDesChagrinsPathAdmission20261125, isMerDesChagrinsSourceOnly20261125, verifyMerDesChagrinsImport20261125 } from './mer-des-chagrins-admission-20261125.mjs';
import { verifyMerRecoveryArchive20261126 } from './mer-des-chagrins-recovery-admission-20261126.mjs';
import { verifyMerVisual20261126 } from './mer-des-chagrins-visual-admission-20261126.mjs';
import assert from 'node:assert/strict';
import { publicChatgptArchiveAdmission20261202, chatgptArchiveFile20261202, reviewedChatgptArchive20261202 } from './public-chatgpt-archive-20261202.mjs';
import { readdir, readFile, lstat } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validateContent, RELEASE } from '../src/content.js';
import { APP_RELEASE_V143 } from '../src/release-info-v143.js';
import { AUDIO_FORMATS_V77, AUDIO_SLOTS_V77 } from '../src/audio-assets-v77.js';
import { publicReleasePathAdmissionV119, verifyPublicAdmissionsV119 } from './public-release-admissions-v119.mjs';
import { publicReleasePathAdmissionV120, verifyPublicAdmissionsV120 } from './public-release-admissions-v120.mjs';
import { publicReleasePathAdmissionV121, verifyPublicAdmissionsV121 } from './public-release-admissions-v121.mjs';
import { publicReleasePathAdmissionV122, verifyPublicAdmissionsV122 } from './public-release-admissions-v122.mjs';
import { publicReleasePathAdmissionV123, verifyPublicAdmissionsV123 } from './public-release-admissions-v123.mjs';
import { publicCostumePathAdmissionV165, verifyPublicCostumeAdmissionsV165 } from './public-costume-admissions-v165.mjs';
import { publicCostumePathAdmissionV180, verifyPublicCostumeAdmissionsV180 } from './public-costume-admissions-v180.mjs';
import { publicCostumePathAdmissionV181, verifyPublicCostumeAdmissionsV181 } from './public-costume-admissions-v181.mjs';
import { publicCostumePathAdmissionV182, verifyPublicCostumeAdmissionsV182 } from './public-costume-admissions-v182.mjs';
import { publicCostumePathAdmissionV183, verifyPublicCostumeAdmissionsV183 } from './public-costume-admissions-v183.mjs';
import { publicCostumePathAdmissionV184, verifyPublicCostumeAdmissionsV184 } from './public-costume-admissions-v184.mjs';
import { publicCostumePathAdmissionV185, verifyPublicCostumeAdmissionsV185 } from './public-costume-admissions-v185.mjs';
import { publicCostumePathAdmissionV186, verifyPublicCostumeAdmissionsV186 } from './public-costume-admissions-v186.mjs';
import { publicVoyageArtPathAdmissionV190, verifyPublicVoyageArtV190 } from './public-voyage-art-v190.mjs';
import { publicVoyageCanopyPathAdmissionV191, verifyPublicVoyageCanopyV191 } from './public-voyage-canopy-v191.mjs';
import { publicVoyageNavigationPathAdmissionV192, verifyPublicVoyageNavigationV192 } from './public-voyage-navigation-v192.mjs';
import { publicConfrontationArtPathAdmissionV192, verifyPublicConfrontationArtV192 } from './public-confrontation-art-v192.mjs';
import { publicStoryDossierArtPathAdmissionV188, verifyPublicStoryDossierArtV188 } from './public-story-dossier-art-v188.mjs';
import { publicStoryDossierArtPathAdmissionV189, verifyPublicStoryDossierArtV189 } from './public-story-dossier-art-v189.mjs';
import { publicXenoSpritePathAdmissionV189, verifyXenoSpriteAdmissionsV189 } from './public-xeno-sprite-admissions-v189.mjs';
import { publicXenoSpritePathAdmissionV188, verifyXenoSpriteAdmissionsV188 } from './public-xeno-sprite-admissions-v188.mjs';
import { publicCampaignArtPathAdmissionV180, verifyCampaignArtAdmissionsV180 } from './public-campaign-art-admissions-v180.mjs';

const ROOT_FILES = new Set([
  'xeno-arbiter-v190.css',
  'campaign-lethe-continuity-v163.css',
  'campaign-convoy-history-v162.css',
  'command-v110.css', 'echo9-v110.css', 'player-appearance-v126.css',
  '.gitattributes', '.gitignore', '.vercelignore', 'LICENSE_NOTICE.md',
  'index.html', 'game-launcher.css', 'manifest.webmanifest', 'package.json', 'package-lock.json', 'sw.js', 'vercel.json',
  'alien-survival-v70.css', 'bioforge-v80.css', 'catalog-v62.css', 'crew-v85.css', 'hub-level.css',
  'hub-stations-v61.css', 'mission-insertion-v62.css', 'placeables-v86.css', 'player-onboarding-v84.css',
  'runtime-level.css', 'sprite-gallery.css', 'styles-v50.css', 'styles.css', 'title-scene-v79.css', 'title-screen-v61.css',
  'xeno-trials-v96.css', 'xeno-trials-fullscreen-v119.css', 'user-reference-library-v100.css', 'specimen-bench-v106.css',
  // Owner decision 2026-12-06 (XT-250-a): the standalone Xeno Trials page and its stylesheet ship in both builds.
  'xeno-trials.html', 'xeno-trials-standalone.css'
]);
const SCRIPT_FILES = new Set([
  'verify-bibles-continuation-pass3-20261202.mjs',
  'public-costume-admissions-v183.mjs',
  'verify-costume-parts-v183.mjs',
  'qa-costume-parts-v183.py',
  'verify-bibles-continuation-pass4-20261203.mjs',
  'public-costume-admissions-v184.mjs',
  'public-costume-admissions-v185.mjs',
  'verify-costume-parts-v185.mjs',
  'qa-costume-parts-v185.py',
  'public-costume-admissions-v186.mjs',
  'verify-costume-parts-v186.mjs',
  'qa-costume-parts-v186.py',
  'verify-costume-parts-v184.mjs',
  'qa-costume-parts-v184.py',
  'verify-bibles-continuation-pass5-20261203.mjs',
  'verify-bibles-continuation-pass6-20261203.mjs',
  'verify-bibles-continuation-pass7-20261203.mjs',
  'public-voyage-navigation-v192.mjs',
  'verify-voyage-navigation-v192.mjs',
  'public-confrontation-art-v192.mjs',
  'verify-confrontation-art-v192.mjs',
  'qa-confrontation-art-v192.mjs',
  'verify-reload-ci-coverage-pass5.py',
  'verify-reload-ci-parallel-pass5.mjs',
  'ci-workflow-fixtures-pass5.mjs',
  'audit-launcher-source-fixtures-20261230.mjs',
  'public-voyage-art-v190.mjs',
  'verify-voyage-art-v190.mjs',
  'qa-voyage-art-v190.py',
  'public-voyage-canopy-v191.mjs',
  'verify-voyage-canopy-v191.mjs',
  'qa-voyage-canopy-v191.py',
  'public-costume-admissions-v182.mjs',
  'verify-costume-parts-v182.mjs',
  'qa-costume-parts-v182.py',
  'public-story-dossier-art-v189.mjs',
  'verify-story-dossier-illustrations-v189.mjs',
  'qa-story-dossier-illustrations-v189.py',
  'public-story-dossier-art-v188.mjs',
  'verify-story-dossier-illustrations-v188.mjs',
  'qa-story-dossier-illustrations-v188.py',
  'public-costume-admissions-v181.mjs',
  'verify-costume-parts-v181.mjs',
  'qa-costume-parts-v181.py',
  'verify-bibles-continuation-pass2-20261202.mjs',
  'verify-bibles-continuation-20261202.mjs',
  'public-costume-admissions-v180.mjs',
  'verify-costume-parts-v180.mjs',
  'qa-costume-parts-v180.py',
  'public-xeno-sprite-admissions-v189.mjs',
  'audit-xeno-animation-audio-v189.mjs',
  'verify-xeno-animation-audio-audit-v189.mjs',
  'verify-xeno-trials-sprite-atlas-v189.mjs',
  'verify-xeno-trials-audio-v189.mjs',
  'verify-xeno-trials-animation-coverage-v189.mjs',
  'verify-xeno-trials-animation-audio-i18n-v189.mjs',
  'verify-xeno-trials-runtime-animation-audio-v189.mjs',
  'verify-xeno-trials-animation-ui-v189.mjs',
  'qa-xeno-trials-animation-audio-v189.py',

  'public-xeno-sprite-admissions-v188.mjs',
  'audit-xeno-stage-operations-v188.mjs',
  'verify-xeno-stage-operations-audit-v188.mjs',
  'verify-xeno-trials-operations-v188.mjs',
  'verify-xeno-trials-stage-hazards-v188.mjs',
  'verify-xeno-trials-runtime-operations-v188.mjs',
  'verify-xeno-trials-sprite-atlas-v188.mjs',
  'verify-xeno-trials-operation-presentation-v188.mjs',
  'verify-xeno-trials-operation-i18n-v188.mjs',
  'verify-xeno-trials-operations-engine-v188.mjs',
  'qa-xeno-trials-operations-v188.py',

  'qa-xeno-trials-completion-v186.py',
  'audit-xeno-trials-completion-v186.mjs',
  'verify-xeno-trials-completion-audit-v186.mjs',
  'verify-xeno-trials-horde-checkpoint-v186.mjs',
  'verify-xeno-trials-horde-bosses-v186.mjs',
  'verify-xeno-trials-gamepad-v186.mjs',
  'verify-xeno-trials-reactions-v186.mjs',
  'verify-xeno-trials-ui-v186.mjs',
  'verify-xeno-trials-i18n-v186.mjs',
  'verify-xeno-trials-runtime-completion-v186.mjs',
  'public-campaign-art-admissions-v180.mjs',
  'audit-succession-v180.mjs',
  'verify-campaign-art-v180.mjs',
  'verify-xeno-trials-horde-v180.mjs',
  'verify-xeno-trials-horde-runtime-v180.mjs',
  'verify-xeno-trials-horde-ui-v180.mjs',
  'verify-xeno-trials-stage-depth-v180.mjs',
  'verify-xeno-trials-swarm-sprites-v180.mjs',
  'verify-xeno-trials-curriculum-v179.mjs',
  'verify-xeno-trials-roster-v179.mjs',
  'verify-xeno-trials-boss-stages-v179.mjs',
  'verify-xeno-trials-events-v179.mjs',
  'verify-xeno-trials-tickets-v179.mjs',
  'verify-campaign-art-v179.mjs',
  'verify-capture-observation-v177.mjs',
  'verify-hub-armory-layering-v177.mjs',
  'verify-tantalus-enrichment-v177.mjs',
  'verify-weapon-conservation-v177.mjs',
  'verify-weapon-feed-admission-v193.mjs',
  'verify-npc-lift-queue-v177.mjs',
  'qa-tantalus-enrichment-v177.py',
  'verify-tantalus-batch100-v168.mjs',
  'verify-dialogue-portraits-v168.mjs',
  'verify-hub-backgrounds-v168.mjs',
  'qa-tantalus-batch100-v168.py',
  'verify-player-arm-phase-v167.mjs',
  'verify-allied-patrol-phase-v167.mjs',
  'verify-ship-placement-v167.mjs',
  'verify-range-crew-interaction-v167.mjs',
  'qa-npc-station-relays-v166.py',
  'verify-npc-station-relays-v166.mjs',
  'verify-npc-relay-locked-bulkheads-v166.mjs',
  'qa-npc-interdeck-native-v165.py',
  'qa-npc-cal-logistics-route-v165.py',
  'qa-npc-interdeck-routes-v165.py',
  'verify-npc-cal-logistics-route-v165.mjs',
  'verify-npc-interdeck-passage-v165.mjs',
  'verify-npc-interdeck-routes-v165.mjs',
  'verify-npc-jun-climb-rig-v165.mjs',
  'verify-parallel-completion-v165.mjs',
  'verify-npc-cal-climb-rig-v165.mjs',
  'verify-hub-interaction-input-v165.mjs',
  'qa-hub-service-details-v165.py',
  'qa-native-rig-catalog-v165.py',
  'qa-npc-annex-workpost-routes-v165.py',
  'qa-player-allies-contacts-v165.py',
  'verify-hub-service-details-v165.mjs',
  'verify-native-rig-catalog-v165.mjs',
  'verify-npc-annex-workpost-routes-v165.mjs',
  'verify-player-allies-contacts-v165.mjs',
  'public-costume-admissions-v165.mjs',
  'verify-costume-atlases-v165.mjs',
  'qa-costume-atlases-v165.py',
  'qa-npc-matte-apertures-v164.py', 'verify-npc-matte-apertures-v164.mjs',
  'verify-hub-console-support-v142.mjs','verify-hub-elevator-interior-v142.mjs',
  'verify-hub-vent-scene-v142.mjs','verify-hub-room-composition-v142.mjs',
  'verify-player-body-alignment-v142.mjs','verify-hub-door-passage-v142.mjs',
  'verify-hub-door-npc-clearance-v142.mjs',
'audit-weapon-png-v120.mjs', 'public-release-admissions-v123.mjs', 'public-release-admissions-v122.mjs', 'public-release-admissions-v121.mjs', 'audio-scan-v77.mjs', 'build-asset-filter.mjs', 'build-output-guard.mjs',
  'build.mjs', 'dev.mjs', 'verify-public-release-v86.mjs', 'public-release-admissions-v119.mjs', 'public-release-admissions-v120.mjs',
  'verify-player-runtime-v124.mjs', 'verify-player-presentation-v124.mjs', 'verify-player-field-actions-v124.mjs', 'qa-player-browser-v124.mjs',
  'verify-player-body-rig-v125.mjs', 'verify-player-weapon-rig-v125.mjs', 'verify-held-weapon-v125.mjs', 'verify-weapon-image-cache-v125.mjs',
  'verify-player-appearance-v126.mjs', 'verify-player-appearance-runtime-v126.mjs', 'verify-player-modular-rig-v126.mjs',
  'verify-player-action-rig-v127.mjs', 'verify-player-appearance-preview-v127.mjs',
  'verify-player-transit-rig-v128.mjs', 'verify-player-appearance-preview-v128.mjs', 'verify-player-incapacitation-v128.mjs',
  'verify-player-locomotion-rig-v129.mjs', 'verify-player-colonial-art-v129.mjs', 'verify-player-appearance-preview-v129.mjs',
  'verify-enemy-tactics-v130.mjs', 'verify-destructible-scenery-v130.mjs', 'verify-vertical-world-v130.mjs', 'verify-weapon-actions-v130.mjs', 'qa-frontier-browser-v130.mjs',
  'verify-weapon-actions-v131.mjs', 'verify-apc-course-v131.mjs', 'verify-hive-missions-v131.mjs',
  'verify-mecha-missions-v131.mjs', 'verify-ecosystem-missions-v131.mjs', 'verify-legacy-operations-v131.mjs',
  'verify-operations-integration-v131.mjs', 'qa-operations-browser-v131.mjs', 'verify-hive-command-ui-v131.mjs',
  'verify-operation-receipts-v131.mjs',
  'generate-audio-v132.mjs', 'verify-audio-score-v132.mjs', 'qa-audio-browser-v132.mjs',
  'verify-squad-doctrine-v132.mjs', 'verify-placeables-extension-v132.mjs',
  'verify-horde-director-v132.mjs', 'verify-narrative-evidence-v132.mjs',
  'verify-hub-training-v132.mjs', 'verify-bioforge-admissions-v132.mjs',
  'qa-squad-browser-v132.mjs', 'qa-hub-browser-v132.mjs',
  'qa-placeables-browser-v132.mjs',
  'qa-narrative-browser-v132.mjs',
  'qa-horde-browser-v132.mjs',
  'verify-hub-control-bindings-v133.mjs', 'verify-hub-navigation-v133.mjs',
  'qa-hub-navigation-v133.mjs', 'qa-controls-browser-v133.mjs', 'qa-human-locomotion-v133.mjs',
  'verify-human-visual-contract-v133.mjs',
  'verify-human-patrol-animation-v133.mjs',
  'verify-human-gait-v133.mjs', 'qa-human-visual-browser-v133.mjs',
  'verify-hub-authored-composition-v133.mjs', 'qa-hub-interactions-browser-v133.mjs',
  'verify-hub-bulkhead-depth-v134.mjs', 'verify-hub-room-parallax-v134.mjs',
  'verify-hub-room-dressing-v134.mjs', 'verify-sprite-alpha-policy-v134.mjs', 'verify-hub-environment-atlas-v134.mjs',
  'qa-hub-presentation-v134.mjs', 'qa-hub-room-parallax-v134.mjs',
  'verify-jeri-surface-motion-v135.mjs', 'qa-jeri-surface-browser-v135.mjs',
  'verify-crew-conversation-memory-v135.mjs', 'verify-field-media-v135.mjs',
  'verify-npc-dialogue-causality-v135.mjs', 'qa-continuation-browser-v135.mjs',
  'verify-editor-authoring-v135.mjs', 'verify-player-wardrobe-v135.mjs', 'qa-authoring-browser-v135.mjs',
  'verify-hub-spatial-design-v136.mjs', 'verify-hub-room-life-v136.mjs', 'verify-hub-prop-atlas-v136.mjs',
  'verify-human-motion-v136.mjs', 'verify-npc-life-v136.mjs', 'verify-editor-spatial-v136.mjs',
  'qa-tantalus-design-v136.mjs', 'qa-npc-life-v136.mjs', 'qa-editor-spatial-browser-v136.mjs',
  'verify-hub-ship-layout-v137.mjs', 'verify-hub-circulation-v137.mjs',
  'verify-hub-room-furnishing-v137.mjs', 'verify-hub-room-identity-v137.mjs', 'qa-tantalus-ship-v137.mjs',
  'verify-hub-service-routes-v138.mjs', 'verify-hub-crawl-hint-v138.mjs',
  'verify-hub-interior-wall-atlas-v138.mjs', 'verify-hub-compartment-shell-v138.mjs',
  'verify-hub-destination-signage-v138.mjs', 'verify-hub-annex-fixtures-v138.mjs',
  'verify-hub-critical-furnishing-v138.mjs', 'qa-tantalus-level-v138.mjs',
  'verify-human-natural-gait-v139.mjs',
  'verify-hub-dropship-hangar-v139.mjs',
  'verify-hub-whole-room-projection-v139.mjs', 'verify-hub-workstation-details-v139.mjs',
  'verify-hub-annex-runtime-geometry-v139.mjs',
  'verify-player-climb-contacts-v139.mjs', 'verify-hub-support-planes-v139.mjs',
  'verify-hub-native-prop-placement-v139.mjs', 'verify-hub-annex-storage-v139.mjs',
  'verify-hub-support-contact-v139.mjs', 'verify-hub-furniture-atlases-v139.mjs', 'qa-tantalus-perspective-v139.mjs',
  'verify-weapon-presentation-profiles-v124.mjs', 'verify-weapon-effects-v124.mjs', 'verify-weapon-runtime-v124.mjs']);
for (const file of ['build-release-v143.mjs', 'test-release-v143.mjs', 'verify-audit-v143.mjs',
  'verify-save-lifecycle-v143.mjs', 'verify-release-artifact-v143.mjs',
  'qa-service-worker-v143.py', 'qa-save-profiles-v144.py', 'verify-xeno-trials-v145.mjs', 'qa-xeno-trials-v145.py']) SCRIPT_FILES.add(file);
SCRIPT_FILES.add('audit-succession-v179.mjs');
SCRIPT_FILES.add('verify-xeno-trials-signatures-v147.mjs');
SCRIPT_FILES.add('verify-xeno-trials-supers-v148.mjs');
SCRIPT_FILES.add('qa-xeno-trials-signatures-v147.py');
SCRIPT_FILES.add('verify-xeno-trials-castes-v151.mjs');
SCRIPT_FILES.add('verify-xeno-trials-acid-v152.mjs');
SCRIPT_FILES.add('verify-xeno-trials-grapple-v153.mjs');
SCRIPT_FILES.add('verify-xeno-trials-rig-v154.mjs');
SCRIPT_FILES.add('verify-xeno-trials-sequences-v155.mjs');
SCRIPT_FILES.add('qa-xeno-trials-sequences-v155.py');
SCRIPT_FILES.add('qa-xeno-trials-rig-v154.py');
SCRIPT_FILES.add('qa-xeno-trials-grapple-v153.py');
SCRIPT_FILES.add('verify-xeno-trials-plan-v146.mjs');
SCRIPT_FILES.add('verify-xeno-trials-workbook-v146.py');
SCRIPT_FILES.add('verify-xeno-trials-feedback-v149.mjs');
SCRIPT_FILES.add('verify-xeno-trials-controls-v150.mjs');
SCRIPT_FILES.add('verify-player-qa-observation-v150.mjs');
SCRIPT_FILES.add('qa-xeno-trials-controls-v150.py');
for (const file of [
  'verify-forge-narrative-v156.mjs',
  'verify-hub-annex-population-v156.mjs',
  'verify-xeno-trials-presentations-v156.mjs',
  'verify-xeno-trials-restraint-pose-v156.mjs',
  'verify-audit-continuation-v156.mjs',
  'verify-audit-workbook-v156.py',
  'qa-xeno-trials-presentations-v156.py',
  'qa-forge-narrative-v156.py',
  'qa-xeno-trials-restraint-v156.py',
  'qa-hub-annex-population-v156.mjs',
]) SCRIPT_FILES.add(file);
for (const file of [
  "audit-succession-v157.mjs",
  "verify-audit-continuation-v157.mjs",
  "verify-audit-workbook-v157.py",
  "generate-audit-continuation-v157.py",
  "verify-forge-conditions-v157.mjs",
  "qa-forge-conditions-v157.py",
  "verify-forge-playtest-checkpoint-v157.mjs",
  "qa-forge-playtest-checkpoint-v157.py",
  "verify-hub-annex-service-v157.mjs",
  "qa-hub-annex-service-v157.mjs"
]) SCRIPT_FILES.add(file);
for (const file of [
  'audit-succession-v159.mjs',
  'generate-audit-continuation-v159.py',
  'verify-audit-continuation-v159.mjs',
  'verify-audit-workbook-v159.py',
  'audit-succession-v158.mjs',
  'generate-audit-continuation-v158.py',
  'verify-audit-continuation-v158.mjs',
  'verify-audit-workbook-v158.py',
  'verify-black-cocoon-presentation-v158.mjs',
  'verify-npc-circulation-v158.mjs',
  'verify-forge-npcs-v158.mjs',
  'verify-xeno-trials-capture-reception-v158.mjs',
  'qa-black-cocoon-browser-v158.mjs',
  'qa-npc-circulation-v158.py',
  'verify-npc-annex-circulation-v159.mjs',
  'qa-npc-annex-circulation-v159.py',
  'qa-forge-npcs-v158.py',
  'qa-xeno-trials-capture-reception-v158.py',
]) SCRIPT_FILES.add(file);
for (const file of [
  'audit-succession-v163.mjs',
  'generate-audit-continuation-v163.py',
  'public-release-admissions-v163.mjs',
  'qa-campaign-lethe-v163.py',
  'qa-hub-lift-transit-v163.py',
  'qa-native-rig-catalog-v163.py',
  'qa-npc-annex-leases-v163.py',
  'qa-npc-annex-service-routes-v163.py',
  'qa-reload-branches-v163.py',
  'qa-title-compositions-v163.py',
  'qa-trials-continuity-v163.py',
  'qa-xeno-trials-capture-v163.py',
  'verify-audit-continuation-v163.mjs',
  'verify-audit-workbook-v163.py',
  'verify-campaign-lethe-v163.mjs',
  'verify-capture-admission-v163.mjs',
  'verify-hub-lift-transit-v163.mjs',
  'verify-native-rig-catalog-v163.mjs',
  'verify-native-rig-terminal-v163.mjs',
  'verify-native-rig-weapon-rigidity-v163.mjs',
  'verify-npc-annex-leases-v163.mjs',
  'verify-npc-annex-service-routes-v163.mjs',
  'verify-reload-presentation-v163.mjs',
  'verify-trials-navigation-v163.mjs',
  'verify-xeno-trials-capture-v163.mjs',
]) SCRIPT_FILES.add(file);
SCRIPT_FILES.add('verify-weapon-arsenal-v167.mjs');
SCRIPT_FILES.add('verify-weapon-magazine-world-v168.mjs');
SCRIPT_FILES.add('verify-weapon-attachments-v168.mjs');
SCRIPT_FILES.add('verify-weapon-fidelity-v170.mjs');
SCRIPT_FILES.add('verify-weapon-research-v171.mjs');
SCRIPT_FILES.add('verify-weapon-special-feeds-v171.mjs');
// Exact V174 dual-feed source-only QA, not a public asset.
SCRIPT_FILES.add('verify-weapon-underbarrel-v174.mjs');
SCRIPT_FILES.add('verify-armory-art-installer-v171.mjs');
SCRIPT_FILES.add('verify-armory-resupply-v174.mjs');
SCRIPT_FILES.add('install-armory-art-v171.mjs');
// Source-only V175 manual costume import; no artwork is whitelisted by this declaration.
SCRIPT_FILES.add('install-costume-art-v175.mjs');
SCRIPT_FILES.add('verify-costume-art-installer-v175.mjs');
// Exact specialist-feed QA script: source-only audit without wildcard admission.
SCRIPT_FILES.add('verify-weapon-special-feeds-v171.mjs');
// Source-tree verifier for the three V169 armory storefront variants; exact path only.
SCRIPT_FILES.add('verify-hub-armory-v169.mjs');
SCRIPT_FILES.add('verify-i18n-v185.mjs');
// Exact V179 tooling stays source-only, independently of older script policy.
const V179_SOURCE_ONLY_SCRIPTS = new Set(["scripts/sync-alien-base-v1.mjs", "scripts/export-alien-base-tantalus-v1.mjs", "scripts/alien-base-pr7-proposal-v1.mjs", "scripts/verify-alien-base-bridge-v1.mjs", "scripts/verify-alien-base-import-contract-v179.mjs", "scripts/verify-alien-base-pr7-proposal-v1.mjs", "scripts/verify-hub-door-bay-v178.mjs"]);
const XENO_ARBITER_SOURCE_ONLY_V191 = new Set([
  'scripts/audit-xeno-franchise-stages-v192.mjs',
  'scripts/public-xeno-franchise-stage-admissions-v192.mjs',
  'scripts/qa-xeno-trials-franchise-stages-v192.py',
  'scripts/verify-xeno-franchise-stages-audit-v192.mjs',
  'scripts/verify-xeno-trials-franchise-stages-v192.mjs',
  'scripts/verify-xeno-trials-franchise-stage-render-v192.mjs',
  'scripts/verify-xeno-trials-franchise-stage-ui-v192.mjs',
  'scripts/audit-xeno-arbiter-protocols-v191.mjs',
  'scripts/verify-xeno-arbiter-protocols-audit-v191.mjs',
  'scripts/public-xeno-sprite-admissions-v191.mjs',
  'scripts/qa-xeno-arbiter-protocols-v191.py',
  'scripts/verify-xeno-arbiter-integration-v191.mjs',
  'scripts/verify-xeno-arbiter-protocols-v191.mjs',
  'scripts/verify-xeno-trials-sprite-atlas-v191.mjs',
  'scripts/verify-xeno-trials-animation-coverage-v191.mjs',
  'scripts/verify-xeno-trials-runtime-animation-v191.mjs',
  'scripts/verify-xeno-arbiter-protocols-i18n-v191.mjs',
]);
const XENO_ARBITER_SOURCE_ONLY_V190 = new Set([
  'scripts/public-xeno-arbiter-admissions-v190.mjs',
  'scripts/audit-xeno-arbiter-campaign-v190.mjs',
  'scripts/verify-xeno-arbiter-campaign-audit-v190.mjs',
  'scripts/verify-xeno-arbiter-campaign-v190.mjs',
  'scripts/verify-xeno-arbiter-scenery-v190.mjs',
  'scripts/xeno-arbiter-test-helpers-v190.mjs',
  'scripts/verify-xeno-arbiter-save-ui-v190.mjs',
  'scripts/verify-xeno-trials-stage-scenes-v190.mjs',
  'scripts/verify-xeno-arbiter-campaign-art-v190.mjs',
  'scripts/verify-xeno-arbiter-i18n-v190.mjs',
  'scripts/qa-xeno-arbiter-stages-v190.py',
]);
const XENO_ANIMATION_SOURCE_ONLY_V189 = new Set([
  'scripts/public-xeno-sprite-admissions-v189.mjs',
  'scripts/audit-xeno-animation-audio-v189.mjs',
  'scripts/verify-xeno-animation-audio-audit-v189.mjs',
  'scripts/verify-xeno-trials-sprite-atlas-v189.mjs',
  'scripts/verify-xeno-trials-audio-v189.mjs',
  'scripts/verify-xeno-trials-animation-coverage-v189.mjs',
  'scripts/verify-xeno-trials-animation-audio-i18n-v189.mjs',
  'scripts/verify-xeno-trials-runtime-animation-audio-v189.mjs',
  'scripts/verify-xeno-trials-animation-ui-v189.mjs',
  'scripts/qa-xeno-trials-animation-audio-v189.py',
]);
const XENO_OPERATIONS_SOURCE_ONLY_V188 = new Set([
  'scripts/public-xeno-sprite-admissions-v188.mjs',
  'scripts/audit-xeno-stage-operations-v188.mjs',
  'scripts/verify-xeno-stage-operations-audit-v188.mjs',
  'scripts/verify-xeno-trials-operations-v188.mjs',
  'scripts/verify-xeno-trials-stage-hazards-v188.mjs',
  'scripts/verify-xeno-trials-runtime-operations-v188.mjs',
  'scripts/verify-xeno-trials-sprite-atlas-v188.mjs',
  'scripts/verify-xeno-trials-operation-presentation-v188.mjs',
  'scripts/verify-xeno-trials-operation-i18n-v188.mjs',
  'scripts/verify-xeno-trials-operations-engine-v188.mjs',
  'scripts/qa-xeno-trials-operations-v188.py',
]);
const XENO_COMPLETION_SOURCE_ONLY_V186 = new Set([
  'scripts/qa-xeno-trials-completion-v186.py',
  'scripts/audit-xeno-trials-completion-v186.mjs',
  'scripts/verify-xeno-trials-completion-audit-v186.mjs',
  'scripts/verify-xeno-trials-horde-checkpoint-v186.mjs',
  'scripts/verify-xeno-trials-horde-bosses-v186.mjs',
  'scripts/verify-xeno-trials-gamepad-v186.mjs',
  'scripts/verify-xeno-trials-reactions-v186.mjs',
  'scripts/verify-xeno-trials-ui-v186.mjs',
  'scripts/verify-xeno-trials-i18n-v186.mjs',
  'scripts/verify-xeno-trials-runtime-completion-v186.mjs'
]);
const ROOT_IGNORES = new Set(['.git', 'dist', 'node_modules', '.vercel']);
for (const file of [
  'audit-succession-v162.mjs', 'generate-audit-continuation-v162.py',
  'verify-audit-continuation-v162.mjs', 'verify-audit-workbook-v162.py',
  'verify-audio-lifecycle-v162.mjs', 'qa-audio-native-v162.py',
  'qa-harpoon-native-v162.py',
  'verify-harpoon-unload-v162.mjs',
  'verify-npc-medical-route-v162.mjs', 'qa-npc-medical-route-v162.py',
  'verify-campaign-convoy-history-v162.mjs', 'qa-campaign-convoy-history-v162.py',
]) SCRIPT_FILES.add(file);
for (const file of [
  'audit-succession-v161.mjs', 'generate-audit-continuation-v161.py',
  'verify-audit-continuation-v161.mjs', 'verify-audit-workbook-v161.py',
  'verify-forge-campaign-v161.mjs', 'qa-forge-campaign-v161.py',
  'verify-campaign-convoy-story-v161.mjs', 'qa-campaign-convoy-v161.py',
  'verify-npc-service-routes-v161.mjs', 'qa-npc-service-routes-v161.py',
  'audit-succession-v160.mjs', 'generate-audit-continuation-v160.py',
  'verify-audit-continuation-v160.mjs', 'verify-audit-workbook-v160.py',
  'verify-motion-tracker-v160.mjs', 'verify-campaign-story-v160.mjs',
  'verify-archive-relay-presentation-v160.mjs',
  'verify-player-human-coherence-v160.mjs',
  'qa-player-anatomy-v160.py', 'qa-motion-tracker-v160.py', 'qa-campaign-story-v160.py',
]) SCRIPT_FILES.add(file);
// Development tools recovered from the published Forge branch stay in Git.
// They are never admitted in a built distribution, nor copied by the builder.
const FORGE_TOOLING_V140 = new Set([
  // Obscura 2026-11-15: exact developer paths; never included in the built distribution.
  '.agents',
  '.agents/skills',
  '.agents/skills/fidelity-followers', '.agents/skills/fidelity-followers/SKILL.md',
  '.agents/skills/obscura',
  '.agents/skills/obscura/SKILL.md',
  '.agents/skills/obscura/LICENSE',
  '.claude',
  '.claude/skills',
  '.claude/skills/obscura',
  '.claude/skills/obscura/SKILL.md',
  '.claude/skills/obscura/LICENSE',
  '.ai-tools/obscura',
  '.ai-tools/obscura/README.md',
  '.ai-tools/obscura/source.json',

  // Exact PR integration and optional developer tooling stay source-only.
  'scripts/audit-pr-integration-v182.mjs',
  'scripts/qa-hub-door-bays-v182.py',
  'docs/development/PR_INTEGRATION_20261104.md',
  'docs/forge/xeno-trials/door-bay-continuation-v182.json',
  'CLAUDE.md', '.ai-tools', '.ai-tools/README.md', '.ai-tools/sources.json',
  '.ai-tools/setup.py', '.ai-tools/.gitignore', '.ai-tools/tests', '.ai-tools/tests/test_setup.py',
  "docs/development/ALIEN_BASE_REFERENCE_REVIEW_20261102.md",
  "docs/development/ALIEN_BASE_SOURCE_SNAPSHOTS_20261102.json",
  "docs/development/Alien_Base_Current_Mapping_Gaps_20261102.csv",
  "docs/development/Alien_Base_Import_Status.csv",
  "docs/development/ALIEN_BASE_PR7_PROPOSAL_V1.md",
  "docs/development/data/ALIEN_BASE_PR7_PROVENANCE_V1.json",
  "docs/development/data/ALIEN_BASE_PR7_REGISTRY_V1.json",
  "docs/development/ALIEN_BASE_SYNC.md",
  "docs/forge/xeno-trials/tantalus-door-bay-v179.json",
  "docs/forge/xeno-trials/V179-REFERENCE-AND-WORKSHOP-CONTINUATION.md",
  ".github/workflows/alien-base-bridge.yml",
  "docs/development/data",

  // Project gamedev guidance is source-only, never public distribution content.
  'AGENTS.md',
  'docs/development',
  'docs/development/GAMEDEV_GUIDANCE.md',
  'docs/development/SPRITE_PACK_V170.md',
  'docs/development/CLOTURE_EXCEL_20261101.xlsx',
  'docs/development/EXCEL_CLOSURE_20261101.json',
  'docs/development/EXCEL_CLOSURE_20261101.md',
  // V183 original-names succession receipts: source-only audit, never shipped.
  'scripts/audit-original-names-v183.mjs',
  // V184 audio-slot succession receipts: source-only audit, never shipped.
  'scripts/audit-audio-slots-v184.mjs',
  // V185 French/English succession receipts: source-only audit, never shipped.
  'scripts/audit-i18n-v185.mjs',
  // V186 FR/EN maintenance and regression QA stay source-only, exact paths.
  'scripts/audit-i18n-maintenance-v186.mjs',
  'scripts/verify-i18n-audit-v186.mjs',
  'scripts/verify-i18n-auto-dynamic-v185.mjs',
  'scripts/i18n-catalog-maintenance-v186.mjs',
  'scripts/verify-i18n-maintenance-v186.mjs',
  'scripts/qa-i18n-dynamic-v186.py',
  'docs/development/I18N_MAINTENANCE_V186.md',
  // V187 bounded native-QA resource profiles, source-only exact paths.
  'scripts/audit-native-qa-resources-v187.mjs',
  'scripts/verify-native-qa-resources-v187.mjs',
  'docs/development/NATIVE_QA_RESOURCES_V187.md',
  // V188 P0/P1 priority audit (bible §56), source-only exact paths.
  'scripts/audit-tantalus-priorities-v188.mjs',
  'scripts/verify-tantalus-priorities-v188.mjs',
  'scripts/verify-tension-director-v188.mjs',
  'scripts/verify-story-slice-v188.mjs',
  'scripts/engine-host-v188.mjs',
  'scripts/generate-audio-v188.mjs',
  'scripts/generate-music-v188.mjs',
  'scripts/verify-audio-cues-v188.mjs',
  'scripts/verify-combat-feel-v188.mjs',
  'scripts/verify-run-options-v188.mjs',
  'scripts/verify-accessibility-v188.mjs',
  'scripts/verify-reactive-lines-v188.mjs',
  'scripts/verify-caste-behaviors-v188.mjs',
  'scripts/verify-combat-register-v188.mjs',
  'scripts/verify-combat-castes-v188.mjs',
  'scripts/verify-combat-squad-v188.mjs',
  'scripts/verify-combat-rules-v188.mjs',
  'scripts/verify-colony-siege-v188.mjs',
  'scripts/verify-interlude-hunt-v188.mjs',
  'scripts/verify-story-quai-nord-v188.mjs',
  // V188 owner decisions of 2026-11-28 (mission classes, audit link, missions of bible §5.9-§5.10): source-only exact paths.
  'docs/development/MISSION_CLASSES_V188.md',
  'scripts/verify-mission-classes-v188.mjs',
  'scripts/audit-campaigns-after-fiorina-v188.mjs',
  'scripts/verify-campaigns-after-fiorina-v188.mjs',
  'scripts/verify-lot-c-decisions-v188.mjs',
  'scripts/verify-added-missions-v188.mjs',
  'scripts/verify-added-outcomes-v188.mjs',
  'scripts/verify-review-reines-mire-20261205-v188.mjs',
  'scripts/verify-review-decisions-a-20261205-v188.mjs',
  'scripts/verify-annex-names-v188.mjs',
  'scripts/verify-second-entries-v188.mjs',
  'scripts/qa-aftermath-entries-v188.mjs',
  'scripts/qa-owner-decisions-20261128-v188.mjs',
  'scripts/qa-campaign-sieges-v188.mjs',
  'scripts/verify-origin-abilities-v188.mjs',
  'scripts/verify-story-cinematics-v188.mjs',
  'scripts/verify-story-dossier-v188.mjs',
  'scripts/verify-colony-reconstruction-v188.mjs',
  'scripts/verify-intro-v188.mjs',
  'scripts/verify-title-vfx-v188.mjs',
  'scripts/verify-ingame-staging-v188.mjs',
  'scripts/verify-hub-depth-rooms-v188.mjs',
  // Spec Kit pointer to the active feature (source-only, never built).
  '.specify/feature.json',
  // Spec Kit feature folders (source-only design documents).
  'specs',
  'specs/001-salles-hybrides-2d-25d',
  'specs/001-salles-hybrides-2d-25d/contracts',
  'specs/001-salles-hybrides-2d-25d/checklists',
  'specs/002-cales-qz17-profondeur-combat',
  'specs/002-cales-qz17-profondeur-combat/checklists',
  'specs/002-cales-qz17-profondeur-combat/spec.md',
  'specs/002-cales-qz17-profondeur-combat/checklists/requirements.md',
  'specs/002-cales-qz17-profondeur-combat/plan.md',
  'specs/002-cales-qz17-profondeur-combat/research.md',
  'specs/002-cales-qz17-profondeur-combat/tasks.md',
  // V188 insertion / extraction cinematics (spec 003), source-only exact paths.
  'specs/003-insertion-extraction-cinematiques',
  'specs/003-insertion-extraction-cinematiques/checklists',
  'specs/003-insertion-extraction-cinematiques/spec.md',
  'specs/003-insertion-extraction-cinematiques/checklists/requirements.md',
  'specs/003-insertion-extraction-cinematiques/plan.md',
  'specs/003-insertion-extraction-cinematiques/tasks.md',
  // V188 more mission holds in depth (spec 004), source-only exact paths.
  'specs/004-cales-profondeur-suite',
  'specs/004-cales-profondeur-suite/checklists',
  'specs/004-cales-profondeur-suite/spec.md',
  'specs/004-cales-profondeur-suite/checklists/requirements.md',
  'specs/004-cales-profondeur-suite/plan.md',
  'specs/004-cales-profondeur-suite/research.md',
  'specs/004-cales-profondeur-suite/tasks.md',
  'scripts/verify-depth-holds-v188.mjs',
  // V188 content gaps (spec 005), source-only exact paths.
  'specs/005-front-asphodele-quetes',
  'specs/005-front-asphodele-quetes/checklists',
  'specs/005-front-asphodele-quetes/spec.md',
  'specs/005-front-asphodele-quetes/checklists/requirements.md',
  'specs/005-front-asphodele-quetes/plan.md',
  'specs/005-front-asphodele-quetes/research.md',
  'specs/005-front-asphodele-quetes/tasks.md',
  'scripts/verify-content-gaps-v188.mjs',
  // V188 Asphodèle second hub (spec 007), source-only exact paths.
  'specs/007-hub-asphodele',
  'specs/007-hub-asphodele/checklists',
  'specs/007-hub-asphodele/spec.md',
  'specs/007-hub-asphodele/checklists/requirements.md',
  'specs/007-hub-asphodele/plan.md',
  'specs/007-hub-asphodele/research.md',
  'specs/007-hub-asphodele/tasks.md',
  'scripts/verify-asphodele-hub-v188.mjs',
  'scripts/qa-asphodele-hub-v188.mjs',
  // V188 Asphodèle follow-up (spec 007): second suite and browser QA, source-only exact paths.
  'scripts/verify-asphodele-hub-2-v188.mjs',
  'scripts/qa-asphodele-hub-2-v188.mjs',
  // V188 Act V, endings and epilogue (spec 006), source-only exact paths.
  'specs/006-acte-v-fins',
  'specs/006-acte-v-fins/checklists',
  'specs/006-acte-v-fins/spec.md',
  'specs/006-acte-v-fins/checklists/requirements.md',
  'specs/006-acte-v-fins/plan.md',
  'specs/006-acte-v-fins/research.md',
  'specs/006-acte-v-fins/tasks.md',
  'scripts/verify-act5-endings-v188.mjs',
  'scripts/verify-act5-convoy-race-v188.mjs',
  'scripts/qa-act5-convoy-race-v188.mjs',
  // V188 no-shooting hearing (spec 010): suite, browser QA and spec, source-only exact paths.
  'scripts/verify-confrontation-v188.mjs',
  'scripts/qa-confrontation-v188.mjs',
  'specs/010-face-a-face',
  'specs/010-face-a-face/spec.md',
  'specs/010-face-a-face/plan.md',
  'specs/010-face-a-face/tasks.md',
  'scripts/verify-colony-crew-v188.mjs',
  // V188 dedicated colony levels C1-C4: suite and spec, source-only exact paths.
  'scripts/verify-colony-levels-v188.mjs',
  'scripts/qa-colony-levels-v188.mjs',
  'scripts/qa-combat-campaign-v188.mjs',
  // V188 the M577 to scale everywhere (owner decisions 2026-11-22, round 2): suite and browser pass, source-only exact paths.
  'scripts/verify-m577-everywhere-v188.mjs',
  'scripts/qa-apc-levels-v188.mjs',
  'specs/008-niveaux-colonie',
  'specs/008-niveaux-colonie/spec.md',
  'specs/008-niveaux-colonie/plan.md',
  'specs/008-niveaux-colonie/tasks.md',
  // V188 dedicated Asphodèle station levels S1-S4: suite, browser QA and spec, source-only exact paths.
  'scripts/verify-station-levels-v188.mjs',
  'scripts/qa-station-levels-v188.mjs',
  'scripts/verify-queens-levels-v188.mjs',
  'scripts/qa-queens-levels-v188.mjs',
  'specs/009-niveaux-station',
  'specs/009-niveaux-station/spec.md',
  'specs/009-niveaux-station/plan.md',
  'specs/009-niveaux-station/tasks.md',
  // V188 first side campaign « La Saison des Reines » (spec 011): suite, browser QA and spec, source-only exact paths.
  'scripts/verify-side-campaign-queens-v188.mjs',
  'scripts/qa-side-campaign-queens-v188.mjs',
  'scripts/qa-side-campaign-queens-arcs-v188.mjs',
  'specs/011-saison-des-reines',
  'specs/011-saison-des-reines/spec.md',
  'specs/011-saison-des-reines/plan.md',
  'specs/011-saison-des-reines/tasks.md',
  // V188 Bioforge containment-lab redesign (spec 013): audit, suite, browser QA and spec, source-only exact paths.
  'docs/development/BIOFORGE_AUDIT_V188.md',
  'scripts/verify-bioforge-lab-v188.mjs',
  'scripts/qa-bioforge-lab-v188.mjs',
  'specs/013-bioforge',
  'specs/013-bioforge/spec.md',
  'specs/013-bioforge/plan.md',
  'specs/013-bioforge/tasks.md',
  // V188 secondary motion of the modular marine: note, contact sheets, suite and browser capture, source-only exact paths.
  'docs/development/PLAYER_MOTION_V188.md',
  'docs/development/PLAYER_MOTION_V188_MISSION.jpg',
  'docs/development/PLAYER_MOTION_V188_HUB.jpg',
  'scripts/verify-player-motion-v188.mjs',
  'scripts/qa-player-motion-v188.mjs',
  'scripts/verify-player-posture-v188.mjs',
  'scripts/verify-squad-motion-rig-v188.mjs',
  'scripts/qa-posture-squad-v188.mjs',
  'scripts/qa-squad-likeness-v188.mjs',
  // V188 owner decisions of 2026-11-29 (« Rampant » caste, Act I horde, finish prices, M56 harness, one-handed pistol).
  'scripts/verify-crawler-caste-v188.mjs',
  'scripts/verify-owner-decisions-20261129-v188.mjs',
  'scripts/qa-owner-decisions-20261129-v188.mjs',
  'scripts/verify-owner-decisions-20261129b-v188.mjs',
  'scripts/qa-owner-decisions-20261129b-v188.mjs',
  // V188 developer tools (spec 012): hidden scene launcher and shooting range. Source admission of
  // the exact paths; since the owner decision of 2026-11-23 the devtools/ files are also shipped,
  // under one hidden directory (see DEV_TOOLS_FILES_V188 below). Scripts, specs and docs stay source-only.
  'devtools',
  'devtools/dev-catalog-v188.js',
  'devtools/dev-fixtures-v188.js',
  'devtools/dev-launcher-v188.js',
  'devtools/dev-range-metrics-v188.js',
  'devtools/dev-range-v188.js',
  'devtools/dev-session-v188.js',
  'devtools/dev-storage-v188.js',
  'devtools/dev-v188.css',
  'devtools/index.html',
  'scripts/dev-tools-server-v188.mjs',
  'scripts/build-dev-tools-v188.mjs',
  'scripts/qa-dev-tools-built-v188.mjs',
  'scripts/verify-dev-tools-v188.mjs',
  'scripts/qa-dev-tools-v188.mjs',
  // V188 shooting-range measurement pass and tuning report (2026-11-23), source-only exact paths.
  'scripts/qa-range-measure-v188.mjs',
  'docs/development/STAND_DE_TIR_REGLAGES_V188.md',
  'docs/development/stand-de-tir-reglages-v188.json',
  'specs/012-outils-dev',
  'specs/012-outils-dev/spec.md',
  'specs/012-outils-dev/plan.md',
  'specs/012-outils-dev/tasks.md',
  'scripts/qa-colony-crew-v188.mjs',
  // V188 arsenal completion (spec 014): suite, browser QA, inventory and spec, source-only exact paths.
  'scripts/verify-weapon-arsenal-v188.mjs',
  'scripts/qa-arsenal-v188.mjs',
  'scripts/verify-weapon-franchise-v188.mjs',
  'scripts/qa-arsenal-franchise-v188.mjs',
  'scripts/verify-weapon-franchise-lot-c-v188.mjs',
  'scripts/qa-arsenal-lot-c-v188.mjs',
  'docs/development/ARSENAL_COMPLETION_V188.md',
  'specs/014-arsenal',
  'specs/014-arsenal/spec.md',
  'specs/014-arsenal/plan.md',
  'specs/014-arsenal/tasks.md',
  // V188 interstellar voyage (spec 015): suite, browser QA and spec, source-only exact paths.
  'scripts/verify-voyage-v188.mjs',
  'scripts/qa-voyage-v188.mjs',
  // V188 added-mission cinematics (CIN-21, CIN-59, CIN-73, CIN-50, CIN-10 aft quay): suite and browser QA, source-only exact paths.
  'scripts/verify-added-cinematics-v188.mjs',
  'scripts/qa-added-cinematics-v188.mjs',
  // Owner decisions of 2026-11-28 on the voyage (start at Cocyte, landing sites, stowaway, phone chart).
  'scripts/verify-landing-sites-v188.mjs',
  'scripts/verify-voyage-decisions-v188.mjs',
  // Coherence review of 2026-12-05 (prologue to Act II): regression suite, source-only exact path.
  'scripts/verify-coherence-prologue-review-v188.mjs',
  // Owner decisions of 2026-12-05, review B (levels, cinematics, player screens): regression suite, source-only exact path.
  'scripts/verify-review-decisions-b-20261205-v188.mjs',
  'scripts/verify-review-decisions-c-20261206-v188.mjs',
  // Review C (2026-12-06): additive successor of the published Mer catalogue pin (dlc/index.html), source-only.
  'scripts/mer-des-chagrins-catalog-20261206.mjs',
  // Review D (2026-12-06): regression suite and the standalone Xeno Trials tooling (XT-250-a), source-only exact paths.
  'scripts/verify-review-decisions-d-20261206-v188.mjs',
  'scripts/build-xeno-trials-v207.mjs',
  'scripts/xeno-trials-offline-worker-v223.mjs',
  'scripts/verify-xeno-trials-standalone.mjs',
  'scripts/verify-xeno-trials-artifact-v207.mjs',
  'scripts/verify-xeno-trials-offline-v223.mjs',
  '.github/workflows/xeno-trials-standalone-v207.yml',
  'scripts/qa-voyage-decisions-v188.mjs',
  // V188 annex campaigns 2-5 (spec 016): shared mission player, suites and spec, source-only exact paths.
  'scripts/annex-play-v188.mjs',
  'scripts/verify-annex-missions-v188.mjs',
  'scripts/verify-weapons-v188.mjs',
  'scripts/verify-franchise-figures-v188.mjs',
  'scripts/verify-weapon-shapes-v188.mjs',
  'scripts/verify-costume-locker-v188.mjs',
  'scripts/verify-live-capture-v188.mjs',
  'scripts/verify-moving-walls-v188.mjs',
  'scripts/verify-annex-campaigns-v188.mjs',
  'scripts/verify-faithful-archives-v188.mjs',
  'scripts/verify-world-missions-v188.mjs',
  'scripts/verify-ship-life-v188.mjs',
  'scripts/verify-colony-life-v188.mjs',
  'scripts/verify-port-life-v188.mjs',
  'specs/016-campagnes-annexes',
  'specs/016-campagnes-annexes/spec.md',
  'specs/016-campagnes-annexes/plan.md',
  'specs/016-campagnes-annexes/tasks.md',
  'specs/017-missions-hors-campagne',
  'specs/017-missions-hors-campagne/spec.md',
  'specs/017-missions-hors-campagne/plan.md',
  'specs/017-missions-hors-campagne/tasks.md',
  'specs/018-vie-a-bord',
  'specs/018-vie-a-bord/spec.md',
  'specs/018-vie-a-bord/plan.md',
  'specs/018-vie-a-bord/tasks.md',
  'specs/019-vie-du-port',
  'specs/019-vie-du-port/spec.md',
  'specs/019-vie-du-port/plan.md',
  'specs/019-vie-du-port/tasks.md',
  'specs/020-jour-nuit-port',
  'specs/020-jour-nuit-port/spec.md',
  'specs/020-jour-nuit-port/plan.md',
  'specs/020-jour-nuit-port/tasks.md',
  'specs/021-archives-fideles',
  'specs/021-archives-fideles/spec.md',
  'specs/021-archives-fideles/plan.md',
  'specs/021-archives-fideles/tasks.md',
  'specs/022-chiffres-des-armes',
  'specs/022-chiffres-des-armes/spec.md',
  'specs/022-chiffres-des-armes/plan.md',
  'specs/022-chiffres-des-armes/tasks.md',
  'specs/023-chiffres-de-l-univers',
  'specs/023-chiffres-de-l-univers/spec.md',
  'specs/023-chiffres-de-l-univers/plan.md',
  'specs/023-chiffres-de-l-univers/tasks.md',
  'specs/025-vestiaire',
  'specs/026-plan-port-meridien',
  'specs/026-plan-port-meridien/spec.md',
  'specs/026-plan-port-meridien/tasks.md',
  'specs/025-vestiaire/spec.md',
  'specs/025-vestiaire/plan.md',
  'specs/025-vestiaire/tasks.md',
  'specs/024-formes-des-armes',
  'specs/024-formes-des-armes/spec.md',
  'specs/024-formes-des-armes/plan.md',
  'specs/024-formes-des-armes/tasks.md',
  'specs/015-voyage-interstellaire',
  'specs/015-voyage-interstellaire/spec.md',
  'specs/015-voyage-interstellaire/plan.md',
  'specs/015-voyage-interstellaire/tasks.md',
  'docs/development/INSERTION_ART_SLOTS_V188.md',
  'docs/development/INSERTION_ART_PROVENANCE_20261116.json',
  'docs/development/INSERTION_ART_QA_20261116.md',
  'docs/development/INSERTION_ART_ATMOSPHERE_20261116.png',
  'docs/development/INSERTION_ART_AIRLESS_20261116.png',
  'docs/development/INSERTION_ART_SPACE_20261116.png',
  'docs/development/INSERTION_ART_INTERIORS_20261116.png',
  'docs/development/INSERTION_ART_RENDER_RECEIPT_20261116.json',
  'docs/development/DEPTH_HOLD_ART_PROVENANCE_20261116.json',
  'docs/development/DEPTH_HOLD_ART_QA_20261116.md',
  'docs/development/DEPTH_HOLD_ART_OVERVIEW_20261116.png',
  'docs/development/DEPTH_HOLD_ART_RENDER_RECEIPT_20261116.json',
  'docs/development/COLONY_ART_PROVENANCE_20261116.json',
  'docs/development/COLONY_ART_QA_20261116.md',
  'docs/development/COLONY_ART_OVERVIEW_20261116.png',
  'docs/development/COLONY_PORTRAITS_OVERVIEW_20261116.png',
  'docs/development/COLONY_ART_RENDER_RECEIPT_20261116.json',
  'docs/development/ASPHODELE_ART_PROVENANCE_20261116.json',
  'docs/development/ASPHODELE_ART_QA_20261116.md',
  'docs/development/ASPHODELE_ART_OVERVIEW_20261116.png',
  'docs/development/ASPHODELE_ART_RENDER_RECEIPT_20261116.json',
  'docs/development/ASPHODELE_ART_PRIMITIVE_REFERENCE_20261116.png',
  'docs/development/ASPHODELE_MISSION_ART_PROVENANCE_20261116.json',
  'docs/development/ASPHODELE_MISSION_ART_QA_20261116.md',
  'docs/development/ASPHODELE_MISSION_ART_OVERVIEW_20261116.png',
  'docs/development/ASPHODELE_MISSION_ART_RENDER_RECEIPT_20261116.json',
  'docs/development/ASPHODELE_MISSION_ART_PRIMITIVE_REFERENCE_20261116.png',
  'docs/development/ASPHODELE_HUB_WALL_ART_PROVENANCE_20261117.json',
  'docs/development/ASPHODELE_HUB_WALL_ART_QA_20261117.md',
  'docs/development/ASPHODELE_HUB_WALL_ART_OVERVIEW_20261117.png',
  'docs/development/ASPHODELE_HUB_WALL_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/ASPHODELE_HUB_DETAIL_ART_PROVENANCE_20261117.json',
  'docs/development/ASPHODELE_HUB_DETAIL_ART_QA_20261117.md',
  'docs/development/ASPHODELE_HUB_DETAIL_ART_OVERVIEW_20261117.png',
  'docs/development/ASPHODELE_HUB_DETAIL_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/ASPHODELE_CINEMATIC_ART_PROVENANCE_20261117.json',
  'docs/development/ASPHODELE_CINEMATIC_ART_QA_20261117.md',
  'docs/development/ASPHODELE_CINEMATIC_ART_OVERVIEW_20261117.png',
  'docs/development/ASPHODELE_CINEMATIC_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/ACT5_ART_PROVENANCE_20261117.json',
  'docs/development/ACT5_ART_QA_20261117.md',
  'docs/development/ACT5_ART_OVERVIEW_20261117.png',
  'docs/development/ACT5_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/BIOLOGICAL_ART_PROVENANCE_20261117.json',
  'docs/development/BIOLOGICAL_ART_QA_20261117.md',
  'docs/development/BIOLOGICAL_ART_OVERVIEW_20261117.png',
  'docs/development/BIOLOGICAL_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/PROLOGUE_ART_PROVENANCE_20261117.json',
  'docs/development/PROLOGUE_ART_QA_20261117.md',
  'docs/development/PROLOGUE_ART_OVERVIEW_20261117.png',
  'docs/development/PROLOGUE_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/PORT_QUAY_ART_PROVENANCE_20261117.json',
  'docs/development/PORT_QUAY_ART_QA_20261117.md',
  'docs/development/PORT_QUAY_ART_OVERVIEW_20261117.png',
  'docs/development/PORT_QUAY_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/CARGO_ABYSS_ART_PROVENANCE_20261117.json',
  'docs/development/CARGO_ABYSS_ART_QA_20261117.md',
  'docs/development/CARGO_ABYSS_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/CARGO_ABYSS_ART_OVERVIEW_20261117.png',
  'docs/development/HADAL_ART_PROVENANCE_20261117.json',
  'docs/development/HADAL_ART_QA_20261117.md',
  'docs/development/HADAL_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/HADAL_ART_OVERVIEW_20261117.png',
  'docs/development/BROODSTORM_QUEEN_ART_PROVENANCE_20261117.json',
  'docs/development/BROODSTORM_QUEEN_ART_QA_20261117.md',
  'docs/development/BROODSTORM_QUEEN_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/BROODSTORM_QUEEN_ART_OVERVIEW_20261117.png',
  'docs/development/QUEEN_MOTHER_ART_PROVENANCE_20261117.json',
  'docs/development/QUEEN_MOTHER_ART_QA_20261117.md',
  'docs/development/QUEEN_MOTHER_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/QUEEN_MOTHER_ART_OVERVIEW_20261117.png',
  'docs/development/QUEEN_MOTHER_GUARD_ART_PROVENANCE_20261117.json',
  'docs/development/QUEEN_MOTHER_GUARD_ART_QA_20261117.md',
  'docs/development/QUEEN_MOTHER_GUARD_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/QUEEN_MOTHER_GUARD_ART_OVERVIEW_20261117.png',
  'docs/development/QUEEN_MOTHER_CHOIR_ART_PROVENANCE_20261117.json',
  'docs/development/QUEEN_MOTHER_CHOIR_ART_QA_20261117.md',
  'docs/development/QUEEN_MOTHER_CHOIR_ART_RENDER_RECEIPT_20261117.json',
  'docs/development/QUEEN_MOTHER_CHOIR_ART_OVERVIEW_20261117.png',
  'scripts/verify-colony-portraits-v188.mjs',
  'scripts/verify-insertion-cinematic-v188.mjs',
  'scripts/verify-mission-depth-v188.mjs',
  'scripts/verify-cinematic-coherence-v188.mjs',
  'scripts/verify-placeholder-portraits-v188.mjs',
  'scripts/verify-qz17-coherence-v188.mjs',
  'scripts/verify-quay-coherence-v188.mjs',
  'scripts/verify-cargo-matriarch-art-v188.mjs',
  'scripts/verify-manta-art-v188.mjs',
  'scripts/verify-hadal-player-art-v188.mjs',
  'scripts/verify-broodstorm-queen-art-v188.mjs',
  'scripts/verify-queen-mother-art-v188.mjs',
  'scripts/verify-queen-mother-guard-art-v188.mjs',
  'scripts/verify-queen-mother-choir-art-v188.mjs',
  'scripts/verify-prologue-rooms-v188.mjs',
  'scripts/verify-bugfix-campaign-v188.mjs',
  'scripts/verify-bugfix-first-hour-v188.mjs',
  'scripts/verify-bugfix-story-missions-v188.mjs',
  'scripts/verify-bugfix-hub-ui-v188.mjs',
  'scripts/verify-bugfix-interaction-v188.mjs',
  'scripts/verify-bugfix-mobile-ui-v188.mjs',
  'scripts/verify-bugfix-hub-story-v188.mjs',
  'scripts/verify-bugfix-i18n-v188.mjs',
  'scripts/verify-bugfix-systems-v188.mjs',
  'scripts/verify-bugfix-i18n-ui-v188.mjs',
  'scripts/verify-bugfix-missions-generic-v188.mjs',
  'scripts/verify-bugfix-interaction-modes-v188.mjs',
  'scripts/verify-bugfix-audio-settings-v188.mjs',
  'scripts/verify-bugfix-insertion-v188.mjs',
  'scripts/verify-dropship-handover-v188.mjs',
  'scripts/verify-bugfix-texts-v188.mjs',
  'scripts/verify-bugfix-playthrough-v188.mjs',
  'scripts/verify-bugfix-decisions-v188.mjs',
  'scripts/verify-bugfix-playthrough-modes-v188.mjs',
  // V188 full main-campaign browser run of 2026-11-22 (regressions + run log), source-only exact paths.
  'scripts/verify-bugfix-full-run-v188.mjs',
  'scripts/verify-owner-decisions-20261123-v188.mjs',
  'docs/development/PLAYTHROUGH_V188_20261122.md',
  // V188 browser playthrough of 2026-11-28 (regressions + run log), source-only exact paths.
  'scripts/verify-bugfix-playthrough-20261128-v188.mjs',
  'docs/development/PLAYTHROUGH_V188_20261128.md',
  // V188 owner decisions of 2026-11-29 on that playthrough (R1-R8 regressions), source-only exact path.
  'scripts/verify-bugfix-owner-20261129-v188.mjs',
  // V188 mission VFX pass (slots + sourcing table), source-only exact paths.
  'scripts/verify-vfx-v188.mjs',
  'docs/development/VFX_V188.md',
  // V188 next-gen render (sky, weather, light, streaming) and the audit tail-link generator, source-only exact paths.
  'scripts/verify-next-gen-render-v188.mjs',
  'scripts/verify-weather-play-v188.mjs',
  'scripts/verify-place-vfx-v188.mjs',
  'scripts/verify-pathogen-v188.mjs',
  'scripts/verify-decipher-v188.mjs',
  'scripts/verify-zero-gravity-v188.mjs', 'scripts/verify-body-posture-v188.mjs', 'scripts/verify-work-outfits-v188.mjs', 'scripts/verify-mission-people-v188.mjs', 'scripts/verify-diver-swim-v188.mjs', 'scripts/verify-crew-sheet-holes-v188.mjs', 'scripts/verify-story-people-v188.mjs',
  'scripts/verify-body-effort-v188.mjs',
  'scripts/verify-port-plan-v188.mjs',
  'scripts/verify-sheet-repair-v188.mjs',
  'scripts/verify-cinema-plates-v188.mjs', 'scripts/verify-place-walls-v188.mjs', 'scripts/verify-crew-painted-v188.mjs',
  'scripts/verify-escort-behaviour-v188.mjs', 'scripts/verify-squad-launcher-v188.mjs', 'scripts/verify-crew-gestures-v188.mjs',
  'scripts/verify-story-vfx-v188.mjs',
  'scripts/verify-port-interiors-v188.mjs',
  'specs/026-plan-port-meridien/spec.md', 'specs/026-plan-port-meridien/tasks.md',
  'scripts/verify-placed-mines-v188.mjs',
  'scripts/verify-secondary-fire-coop-v188.mjs',
  'scripts/verify-player-catalog-text-v188.mjs',
  'scripts/verify-cassius-terminal-v188.mjs',
  'scripts/verify-level-water-models-v188.mjs',
  'docs/development/RENDU_NEXT_GEN_V188.md',
  'scripts/regen-audit-tail-link.mjs',
  'scripts/verify-gameplay-gaps-v188.mjs',
  // V188 graphics audit fixes (items 12–17), source-only exact paths.
  'scripts/verify-visual-fixes-v188.mjs',
  'docs/development/VISUAL_FIXES_V188.md',
  // V188 creature scale (owner decision 2026-11-16), source-only exact path.
  'scripts/verify-creature-scale-v188.mjs',
  'specs/001-salles-hybrides-2d-25d/spec.md',
  'specs/001-salles-hybrides-2d-25d/plan.md',
  'specs/001-salles-hybrides-2d-25d/research.md',
  'specs/001-salles-hybrides-2d-25d/data-model.md',
  'specs/001-salles-hybrides-2d-25d/quickstart.md',
  'specs/001-salles-hybrides-2d-25d/tasks.md',
  'specs/001-salles-hybrides-2d-25d/contracts/hub-depth-room.md',
  'specs/001-salles-hybrides-2d-25d/checklists/requirements.md',
  'docs/development/PRIORITIES_P0_P1_V188.md',
  // V188 owner decision questionnaire, source-only exact path.
  'docs/development/QUESTIONS_PROPRIETAIRE_V188.md',
  'docs/development/REVUE_COHERENCE_REINES-MIRE-ANNEXES_20261205.md',
  // Coherence review of 2026-12-05, segment prologue to Act II; source-only exact path.
  'docs/development/REVUE_COHERENCE_PROLOGUE-ACTE2_20261205.md',
  // V188 content audit (bible against code), source-only exact path.
  'docs/development/AUDIT_CONTENU_V188.md',
  // Coherence review of the INTERLUDE-FIN segment (2026-12-05), source-only exact path.
  'docs/development/REVUE_COHERENCE_INTERLUDE-FIN_20261205.md',
  // Source-only narrative design bible; never shipped in a built distribution.
  'docs/narrative',
  'docs/narrative/CAMPAGNE_PRINCIPALE.md',
  // DLC bible consolidation: exact source-only documents, never shipped.
  'docs/narrative/dlc',
  'docs/narrative/dlc/RECUPERATION_20261126.json',
  'docs/narrative/dlc/RECUPERATION_20261126.md',
  'docs/narrative/DLC_DISCUSSIONS_20261126.json',
  'docs/narrative/DLC_INDEX_20261126.md',
  'docs/narrative/dlc/40th-anniversary.md',
  'docs/narrative/dlc/alien-1979-nostromo.md',
  'docs/narrative/dlc/alien-blackout.md',
  'docs/narrative/dlc/alien-covenant.md',
  'docs/narrative/dlc/alien-earth.md',
  'docs/narrative/dlc/alien-isolation.md',
  'docs/narrative/dlc/alien-resurrection.md',
  'docs/narrative/dlc/alien-romulus.md',
  'docs/narrative/dlc/alien3-fiorina.md',
  'docs/narrative/dlc/alien5-projet-lazare.md',
  'docs/narrative/dlc/aliens-1986.md',
  'docs/narrative/dlc/avp-2004.md',
  'docs/narrative/dlc/avp-requiem.md',
  'docs/narrative/dlc/colonial-marines.md',
  'docs/narrative/dlc/out-of-the-shadows.md',
  'docs/narrative/dlc/prometheus.md',
  'docs/narrative/dlc/river-of-pain.md',
  'docs/narrative/dlc/sea-of-sorrows.md',
  // Narrow, source-only admission for the arsenal specification; not shipped.
  'docs/arsenal',
  'docs/arsenal/README.md',
  'docs/arsenal/progress-v177.json',
  'docs/arsenal/ARSENAL_SUIVI_V177.xlsx',
  'docs/arsenal/ALIENS_TANTALUS_ARSENAL_EXHAUSTIF_SYSTEME_V1.xlsx',
  'docs/arsenal/weapon_system_contract_v1.json',
  'docs/arsenal/data',
  'docs/arsenal/data/tantalus_arsenal_master_v1.csv',
  'docs/arsenal/data/tantalus_arsenal_qa_v1.csv',
  'docs/arsenal/data/tantalus_weapon_evidence_backlog_v170.csv',
  'docs/forge/xeno-trials/V168-DIALOGUE-AND-TANTALUS-BATCH100.md',
  'docs/forge/xeno-trials/batch100-v168.json',
  'docs/forge/xeno-trials/batch100-v177.json',
  'docs/forge/xeno-trials/batch40-v179.json',
  'docs/forge/xeno-trials/campaign-art-v180.json',
  'docs/forge/xeno-trials/V180-SIMULTANEOUS-HORDE.md',
  'docs/forge/xeno-trials/batch40-v180.json',
  'docs/forge/xeno-trials/i18n-trials-review-v186.json',
  'docs/forge/xeno-trials/i18n-operations-review-v188.json',
  'docs/forge/xeno-trials/sprite-production-v188.json',
  'docs/forge/xeno-trials/V188-STAGE-OPERATIONS.md',
  'docs/forge/xeno-trials/operations-completion-v188.json',
  'docs/forge/xeno-trials/V192-FRANCHISE-STAGES-50.md',
  'docs/forge/xeno-trials/franchise-stage-completion-v192.json',
  'docs/forge/xeno-trials/franchise-stage-sources-v192.json',
  'docs/forge/xeno-trials/franchise-stage-art-production-v192.json',
  'docs/forge/xeno-trials/i18n-franchise-stages-review-v192.json',
  'docs/forge/xeno-trials/V192-FRANCHISE-STAGES-50.md',
  'docs/forge/xeno-trials/V191-ARBITER-PROTOCOLS-ANIMATION.md',
  'docs/forge/xeno-trials/arbiter-protocols-completion-v191.json',
  'docs/forge/xeno-trials/sprite-combat-production-v191.json',
  'docs/forge/xeno-trials/sprite-special-production-v191.json',
  'docs/forge/xeno-trials/animation-coverage-v191.json',
  'docs/forge/xeno-trials/i18n-arbiter-protocols-review-v191.json',
  'docs/forge/xeno-trials/V190-ARBITER-CAMPAIGN.md',
  'docs/forge/xeno-trials/arbiter-campaign-completion-v190.json',
  'docs/forge/xeno-trials/stage-art-production-v190.json',
  'docs/forge/xeno-trials/campaign-art-production-v190.json',
  'docs/forge/xeno-trials/i18n-arbiter-review-v190.json',
  'docs/forge/xeno-trials/V189-ANIMATION-AUDIO.md',
  'docs/forge/xeno-trials/animation-audio-completion-v189.json',
  'docs/forge/xeno-trials/i18n-animation-audio-review-v189.json',
  'docs/forge/xeno-trials/animation-coverage-v189.json',
  'docs/forge/xeno-trials/sprite-production-v189.json',
  'docs/forge/xeno-trials/sprite-motion-production-v189.json',
  'docs/forge/xeno-trials/V186-XENO-COMPLETION.md',
  'docs/forge/xeno-trials/completion-v186.json',
  'docs/forge/xeno-trials/V179-XENO-TRIALS-BATCH40.md',
  'docs/forge/xeno-trials/V167-HUMAN-MOVEMENT-AND-DOOR-SIGNS.md',
  'docs/forge/xeno-trials/V166-STATION-RELAYS.md',
  'docs/forge/xeno-trials/V165-PARALLEL-COMPLETION.md',
  'docs/forge/xeno-trials/V164-NPC-MATTE.md',
  'docs/forge/xeno-trials/V163-EXCEL-COMPLETION.md',
  'docs/forge/xeno-trials/progress-v163.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V163.xlsx',
  '.github/workflows/non-forge-regression-v163.yml',
  'docs/forge/xeno-trials/V162-NON-FORGE-CONTINUATION.md',
  'docs/forge/xeno-trials/progress-v162.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V162.xlsx',
  'docs/forge/xeno-trials/V161-REMAINING-WORKSTREAMS.md',
  'docs/forge/xeno-trials/progress-v161.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V161.xlsx',
  'docs/forge/xeno-trials/V160-PLAYER-TRACKER-CAMPAIGN.md',
  'docs/forge/xeno-trials/progress-v160.json',
  'docs/forge/xeno-trials/references-v160.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V160.xlsx',
  'docs/forge/xeno-trials/V159-CIRCULATION.md',
  'docs/forge/xeno-trials/progress-v159.json',
  'docs/forge/xeno-trials/references-v159.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V159.xlsx',
  'docs/forge/xeno-trials/V158-CONTINUATION.md',
  'docs/forge/xeno-trials/progress-v158.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V158.xlsx',
  'docs/forge/xeno-trials/V157-CONTINUATION.md',
  'docs/forge/xeno-trials/progress-v157.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V157.xlsx',
  '.github', '.github/workflows', '.github/workflows/forge-regression.yml',
  '.github/workflows/trials-source-review-v154.yml',
  '.github/workflows/non-forge-regression-v162.yml',
  'docs/forge/xeno-trials/V156-CONTINUATION.md',
  'docs/forge/xeno-trials/progress-v156.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V156.xlsx',
  'docs/forge/xeno-trials/V155-SEQUENCES.md',
  'docs/forge/xeno-trials/progress-v155.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V155.xlsx',
  'docs/forge/xeno-trials/V154-NATIVE-RIGS.md',
  'docs/forge/xeno-trials/progress-v154.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V154.xlsx',
  '.github/workflows/full-release-v143.yml', 'docs/forge/V143-AUDIT-FIXES.md', 'docs/forge/V145-XENO-TRIALS.md',
  'docs/forge/xeno-trials/V149-FEEDBACK.md',
  'docs/forge/xeno-trials/progress-v149.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V149.xlsx',
  'docs/forge/xeno-trials',
  'docs/forge/xeno-trials/V153-PROWLER-RESTRAINT.md',
  'docs/forge/xeno-trials/progress-v153.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V153.xlsx',
  'docs/forge/xeno-trials/V152-ACID-POOLS.md',
  'docs/forge/xeno-trials/progress-v152.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V152.xlsx',
  'docs/forge/xeno-trials/V151-FIRETEAM-CASTES.md',
  'docs/forge/xeno-trials/progress-v151.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V151.xlsx',
  'docs/forge/xeno-trials/README.md',
  'docs/forge/xeno-trials/V147-SIGNATURES.md',
  'docs/forge/xeno-trials/V148-SUPERS.md',
  'docs/forge/xeno-trials/progress-v148.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V148.xlsx',
  'docs/forge/xeno-trials/progress-v147.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V147.xlsx',
  'docs/forge/xeno-trials/manifest-v146.json',
  'docs/forge/xeno-trials/xeno-trials-plan-v146.json',
  'docs/forge/xeno-trials/ALIENS_TANTALUS_XENO_TRIALS_PLAN_V146.xlsx',
  'docs/forge/xeno-trials/V150-CONTROLS.md',
  'docs/forge/xeno-trials/progress-v150.json',
  'docs/forge/xeno-trials/XENO_TRIALS_SUIVI_V150.xlsx',
  'docs', 'docs/forge', 'docs/forge/QA-V130.md', 'docs/forge/README-V130.md',
  'docs/forge/V133-AUTHORING.md', 'docs/forge/V134-NAVIGATION.md',
  'docs/forge/V135-CONSTRUCTION.md', 'docs/forge/V136-CONTROLE-ET-VERSIONS.md',
  'scripts/fixtures', 'scripts/fixtures/forge-v130.html'
]);
const FORGE_STYLES_V140 = new Set([
  'src/forge-editor-v130.css', 'src/forge-workbench-v133.css',
  'src/forge-navigator-v134.css', 'src/forge-construction-v135.css', 'src/forge-control-v136.css'
]);
for (const file of [
  'forge-native-host-v136.mjs', 'editor-native-host-v140.mjs', 'forge-offline-harness-v130.py',
  'verify-forge-v130.mjs', 'verify-forge-v133.mjs', 'verify-forge-v134.mjs',
  'verify-forge-v135.mjs', 'verify-forge-v136.mjs', 'verify-forge-native-v136.mjs',
  'verify-forge-browser-v130.py', 'verify-forge-browser-v133.py', 'verify-forge-browser-v134.py',
  'verify-forge-browser-v135.py', 'verify-forge-browser-v136.py',
  'verify-forge-shell-v134.py', 'verify-forge-shell-v135.py', 'verify-forge-shell-v136.py',
  'verify-editor-modules-v140.mjs', 'verify-editor-ship-bounds-v140.mjs',
  'verify-enemy-patrol-v140.mjs', 'verify-npc-spacing-v140.mjs',
  'verify-player-wardrobe-parts-v140.mjs', 'verify-forge-native-v140.mjs',
  'verify-forge-release-v140.mjs', 'verify-forge-sandbox-v140.mjs',
  'qa-enemy-patrol-browser-v140.mjs', 'qa-wardrobe-parts-browser-v140.mjs',
  'verify-forge-journey-v141.mjs', 'verify-forge-admission-v141.mjs',
  'verify-forge-mission-v141.mjs', 'verify-forge-ship-v141.mjs', 'verify-forge-decoration-v141.mjs',
  'verify-enemy-distance-gait-v141.mjs', 'verify-hub-annex-npc-life-v141.mjs',
  'verify-player-colonial-art-v141.mjs', 'verify-forge-browser-journey-v141.py'
]) SCRIPT_FILES.add(file);
// Exact original-image paths from the V100 public reference registry. Naming
// a random JPG after a pack or recovery entry does not admit it to production.
const USER_REFERENCE_JPG_PATHS_V100 = new Set([
  'assets/user/pack-v100/alien-king-from-alien-extemrination.jpg',
  'assets/user/pack-v100/engineer-armorsuit.jpg',
  'assets/user/pack-v100/engineer-battlesuit.jpg',
  'assets/user/pack-v100/engineer-behemotsuit.jpg',
  'assets/user/pack-v100/engineer-blackgoo-jar.jpg',
  'assets/user/pack-v100/engineer-ceremonialsuit.jpg',
  'assets/user/pack-v100/engineer-mala-kak.jpg',
  'assets/user/pack-v100/engineer-original-space-jokey-variant.jpg',
  'assets/user/pack-v100/engineer-respirator.jpg',
  'assets/user/pack-v100/engineer-spacejokey.jpg',
  'assets/user/pack-v100/engineer-suit-open.jpg',
  'assets/user/pack-v100/engineer-wararmor.jpg',
  'assets/user/pack-v100/engineer-woman.jpg',
  'assets/user/pack-v100/enginner-blackgoo-vial.jpg',
  'assets/user/pack-v100/green-alien-king.jpg',
  'assets/user/pack-v100/synth-eloise.jpg',
  'assets/user/pack-v100/synth-jerri-1.jpg',
  'assets/user/pack-v100/synth-jerri-2.jpg',
  'assets/user/pack-v100/synth-workingjoe-battle.jpg',
  'assets/user/pack-v100/synth-workingjoe-classic.jpg',
  'assets/user/pack-v100/synth-workingjoe-hazmat.jpg',
  'assets/user/pack-v100/synth-workingjoe-tactical.jpg',
  'assets/user/pack-v100/wy-apesuit.jpg',
  'assets/user/pack-v100/wy-covenant-david.jpg',
  'assets/user/pack-v100/wy-prometheus-suit.jpg',
  'assets/user/pack-v100/xeno-6-chestbuster.jpg',
  'assets/user/pack-v100/xeno-6-praetorian.jpg',
  'assets/user/pack-v100/xeno-6-queen.jpg',
  'assets/user/pack-v100/xeno-6-warrior.jpg',
  'assets/user/pack-v100/xeno-albinos-drone-seven.jpg',
  'assets/user/pack-v100/xeno-bambibuster.jpg',
  'assets/user/pack-v100/xeno-blueluminescent-chestburster.jpg',
  'assets/user/pack-v100/xeno-blueluminescent-drone.jpg',
  'assets/user/pack-v100/xeno-blueluminescent-egg.jpg',
  'assets/user/pack-v100/xeno-blueluminescent-facehugger.jpg',
  'assets/user/pack-v100/xeno-blueluminescent-praetorian.jpg',
  'assets/user/pack-v100/xeno-blueluminescent-queen.jpg',
  'assets/user/pack-v100/xeno-chestbusterpredalien-movie.jpg',
  'assets/user/pack-v100/xeno-chestbusterqueen-grown.jpg',
  'assets/user/pack-v100/xeno-cocoon-front.jpg',
  'assets/user/pack-v100/xeno-cocoon-side.jpg',
  'assets/user/pack-v100/xeno-cocoon.jpg',
  'assets/user/pack-v100/xeno-eggmorphing.jpg',
  'assets/user/pack-v100/xeno-gorillaxeno.jpg',
  'assets/user/pack-v100/xeno-insect-queen.jpg',
  'assets/user/pack-v100/xeno-insect-warrior.jpg',
  'assets/user/pack-v100/xeno-king-xeno.jpg',
  'assets/user/pack-v100/xeno-kingrogue.jpg',
  'assets/user/pack-v100/xeno-mutated-chestburster.jpg',
  'assets/user/pack-v100/xeno-mutated-egg.jpg',
  'assets/user/pack-v100/xeno-mutated-facehugger-sideview.jpg',
  'assets/user/pack-v100/xeno-mutated-facehugger.jpg',
  'assets/user/pack-v100/xeno-offspring-adult.jpg',
  'assets/user/pack-v100/xeno-offspring-egg.jpg',
  'assets/user/pack-v100/xeno-offspring-eggsack.jpg',
  'assets/user/pack-v100/xeno-originaldesign.jpg',
  'assets/user/pack-v100/xeno-ovomorph-breedingegg.jpg',
  'assets/user/pack-v100/xeno-ovomorph-hyperfertile-eggs.jpg',
  'assets/user/pack-v100/xeno-ovomorph-praetomorph.jpg',
  'assets/user/pack-v100/xeno-ovomorph-praetorian-eggs.jpg',
  'assets/user/pack-v100/xeno-ovomorph-red.jpg',
  'assets/user/pack-v100/xeno-palatine-littlemandible.jpg',
  'assets/user/pack-v100/xeno-palatine-mandible.jpg',
  'assets/user/pack-v100/xeno-palatine-tusk-2.jpg',
  'assets/user/pack-v100/xeno-palatine-tusk.jpg',
  'assets/user/pack-v100/xeno-praetorian-king.jpg',
  'assets/user/pack-v100/xeno-praetorian-rogue.jpg',
  'assets/user/pack-v100/xeno-protomorph-chestburster.jpg',
  'assets/user/pack-v100/xeno-queenmother-ovomorph.jpg',
  'assets/user/pack-v100/xeno-red-drone.jpg',
  'assets/user/pack-v100/xeno-red-queenchestbuster-1.jpg',
  'assets/user/pack-v100/xeno-rotenline-larvae.jpg',
  'assets/user/pack-v100/xeno-royal-facehugger-alternate-to-repair.jpg',
  'assets/user/pack-v100/xeno-sewer-drone.jpg',
  'assets/user/pack-v100/xeno-sewer-praetorian.jpg',
  'assets/user/pack-v100/xeno-sewer-queen.jpg',
  'assets/user/pack-v100/xeno-sewer-warrior.jpg',
  'assets/user/pack-v100/xeno-spacejockey.jpg',
  'assets/user/pack-v100/xeno-spacejokeygiant.jpg',
  'assets/user/pack-v100/xeno-titan-drone-legs.jpg',
  'assets/user/pack-v100/xeno-titan-drone-no-legs.jpg',
  'assets/user/pack-v100/xeno-titan-queen-legs.jpg',
  'assets/user/pack-v100/xeno-titan-queen-nolegs.jpg',
  'assets/user/pack-v100/xeno-toadpole.jpg',
  'assets/user/pack-v100/xeno-xenoearth-drone.jpg',
  'assets/user/pack-v100/xeno-xenoearth-juvenile.jpg',
  'assets/user/pack-v100/xeno-xenoearth-ovomorph.jpg',
  'assets/user/pack-v100/xeno-xenoearth-warrior.jpg',
  'assets/user/recovery-v100/bipede-biomecanique-brun-10.jpg',
  'assets/user/recovery-v100/neomorph-neomorph.jpg',
  'assets/user/recovery-v100/reference-composite-09.jpg',
  'assets/user/recovery-v100/xeno-abobimantion.jpg',
  'assets/user/recovery-v100/xeno-big-xeno-2.jpg',
  'assets/user/recovery-v100/xeno-bruiser-mecha.jpg',
  'assets/user/recovery-v100/xeno-carrier-empty.jpg',
  'assets/user/recovery-v100/xeno-drone-variante.jpg',
  'assets/user/recovery-v100/xeno-experiment-3headed.jpg',
  'assets/user/recovery-v100/xeno-experiment-xeno3head.jpg',
  'assets/user/recovery-v100/xeno-necromorph.jpg',
  'assets/user/recovery-v100/xeno-praetorian-1.jpg',
  'assets/user/recovery-v100/xeno-prowler.jpg',
  'assets/user/recovery-v100/xeno-serpentin-46.jpg',
  'assets/user/recovery-v100/xeno-snake.jpg',
  'assets/user/recovery-v100/xeno-soldier-brown.jpg',
  'assets/user/recovery-v100/xeno-spitter.jpg'
]);
const PRIVATE_SEGMENT = /^(?:docs?|tests?|captures?|screenshots?|exports?|references?|reference-masters|raw|frames|previews|metadata|node_modules|dist|\.git|\.vercel|\.env.*|\.qa.*|\.tmp.*)$/i;
const PRIVATE_FILENAME = /(?:^|[-_.])(?:audit|report|reports|prompt|prompts|receipt|receipts|capture|captures|screenshot|screenshots|export|exports|qa)(?:[-_.]|$)/i;
const AUDIO_FILES = new Set(Object.entries(AUDIO_SLOTS_V77).flatMap(([kind, ids]) => ids.flatMap(id =>
  AUDIO_FORMATS_V77.map(format => `assets/audio/${kind}/${id}.${format.extension}`))));
const PRIVATE_TEXT = [
  /chatgpt\.com(?:[/?#]|$)/i,
  /g-p-[a-f0-9]{16,}/i,
  /(?<![a-z.])[a-z]:[\\/]+[^\s'"<>]+/i,
  /(?:\/Users\/|\/home\/)[a-z0-9._-]+\//i,
  /\.codex[\\/]|codex[-]remote[-]attachments/i,
  /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i,
  /\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,})\b/,
  /(?:^|[\s,{])["']?(?:chatId|chatTitle|sourceProjectId|sourceConversation|promptDocument|promptPath|generationPrompt|privatePrompt)["']?\s*:/m,
  /['"]V\d+_(?:BATCH_\d+|[A-Z_]*IMAGEGEN)/
];

// V188 AI development tooling (Spec Kit, Claude Code Game Studios) stays
// source-only: exact adopted paths from .ai-tools/adopted-v188.json and their
// parent directories, never admitted in a built distribution.
const AI_TOOLS_ADOPTED_V188 = (() => {
  const manifest = JSON.parse(readFileSync(new URL('../.ai-tools/adopted-v188.json', import.meta.url), 'utf8'));
  const paths = new Set(['.ai-tools/adopted-v188.json']);
  for (const tool of manifest.tools) for (const { path } of tool.files) {
    const segments = path.split('/');
    for (let index = 1; index <= segments.length; index++) paths.add(segments.slice(0, index).join('/'));
  }
  for (const root of ['docs', '.ai-tools']) paths.delete(root);
  return Object.freeze(paths);
})();
const AI_TOOLS_FILE_SHA256_V188 = new Map(JSON.parse(readFileSync(new URL('../.ai-tools/adopted-v188.json', import.meta.url), 'utf8'))
  .tools.flatMap(tool => tool.files.map(({ path, sha256 }) => [path, sha256])));
export const AI_TOOLS_SOURCE_ONLY_PATHS_V188 = AI_TOOLS_ADOPTED_V188;
// Merge of the Xeno Trials line into the Tantalus line: the exact catalogue delta
// record used by the Xeno Trials i18n tests stays source-only.
const TANTALUS_XENO_MERGE_SOURCE_ONLY_V188 = new Set(['scripts/i18n-tantalus-xeno-merge-v188.mjs']);

// Xeno Trials V207-V250 content port: exact source-only tests, fixture and
// design notes. Runtime modules (src/) and images (assets/) follow the shared
// public rules; no V250 audit, receipt or admission module is imported.
// Exact public images of the Xeno Trials V207-V250 port. Every file below the
// listed roots must be one of these paths; no other file or folder is admitted.
export const XENO_TRIALS_PORT_ASSET_ROOTS_V250 = Object.freeze([
  'assets/openai/xeno-trials-menu-v222',
  'assets/openai/xeno-trials-v209',
  'assets/openai/xeno-trials-v210',
  'assets/openai/xeno-trials-v216',
  'assets/openai/xeno-trials-v230',
  'assets/openai/xeno-trials-v231',
  'assets/openai/xeno-trials-v232',
  'assets/openai/xeno-trials-v233',
  'assets/openai/xeno-trials-v239',
  'assets/openai/xeno-trials-v240',
  'assets/openai/xeno-trials-v241',
  'assets/openai/xeno-trials-v242',
  'assets/openai/xeno-trials-v243',
  'assets/openai/xeno-trials-v244',
  'assets/openai/xeno-trials-v245',
  'assets/openai/xeno-trials-v246',
  'assets/openai/xeno-trials-v247',
  'assets/openai/xeno-trials-v248',
  'assets/openai/xeno-trials-v249',
  'assets/openai/xeno-trials-v250'
]);
export const XENO_TRIALS_PORT_PUBLIC_ASSETS_V250 = new Set([
  'assets/openai/xeno-trials-menu-v222/fighter.webp',
  'assets/openai/xeno-trials-menu-v222/stage.webp',
  'assets/openai/xeno-trials-v209/characters/arachnoid-heavy-impact.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-heavy-recovery.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-heavy-windup.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-light-impact.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-light-recovery.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-light-windup.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-special-active-grounded.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-special-recovery.png',
  'assets/openai/xeno-trials-v209/characters/arachnoid-special-windup.png',
  'assets/openai/xeno-trials-v209/characters/armored-joe-heavy-atlas-v228.png',
  'assets/openai/xeno-trials-v209/characters/armored-joe-light-atlas-v228.png',
  'assets/openai/xeno-trials-v209/characters/boiler-heavy-contact-v229.png',
  'assets/openai/xeno-trials-v209/characters/boiler-heavy-recovery-v229.png',
  'assets/openai/xeno-trials-v209/characters/boiler-heavy-windup-v229.png',
  'assets/openai/xeno-trials-v209/characters/boiler-light-contact-v229.png',
  'assets/openai/xeno-trials-v209/characters/boiler-light-recovery-v229.png',
  'assets/openai/xeno-trials-v209/characters/boiler-light-windup-v229.png',
  'assets/openai/xeno-trials-v209/characters/combat-synth-heavy-atlas-v229.png',
  'assets/openai/xeno-trials-v209/characters/combat-synth-light-atlas-v229.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-heavy-impact-four-spines.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-heavy-recovery-four-spines.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-heavy-windup-four-spines.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-light-contact.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-light-recovery.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-light-windup.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-special-active-four-spines.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-special-recovery.png',
  'assets/openai/xeno-trials-v209/characters/gorilla-special-windup.png',
  'assets/openai/xeno-trials-v209/characters/grid-heavy-impact.png',
  'assets/openai/xeno-trials-v209/characters/grid-heavy-recovery.png',
  'assets/openai/xeno-trials-v209/characters/grid-heavy-windup-v226.png',
  'assets/openai/xeno-trials-v209/characters/grid-light-contact.png',
  'assets/openai/xeno-trials-v209/characters/grid-light-windup.png',
  'assets/openai/xeno-trials-v209/characters/grid-special-contact.png',
  'assets/openai/xeno-trials-v209/characters/grid-special-recovery.png',
  'assets/openai/xeno-trials-v209/characters/grid-special-windup.png',
  'assets/openai/xeno-trials-v209/characters/mantis-heavy-atlas-v228.png',
  'assets/openai/xeno-trials-v209/characters/mantis-light-contact-v228.png',
  'assets/openai/xeno-trials-v209/characters/mantis-light-recovery-v228.png',
  'assets/openai/xeno-trials-v209/characters/mantis-light-windup-v228.png',
  'assets/openai/xeno-trials-v209/characters/panther-heavy-contact.png',
  'assets/openai/xeno-trials-v209/characters/panther-heavy-recovery.png',
  'assets/openai/xeno-trials-v209/characters/panther-heavy-windup.png',
  'assets/openai/xeno-trials-v209/characters/panther-light-contact.png',
  'assets/openai/xeno-trials-v209/characters/panther-light-recovery.png',
  'assets/openai/xeno-trials-v209/characters/panther-light-windup.png',
  'assets/openai/xeno-trials-v209/characters/panther-special-active.png',
  'assets/openai/xeno-trials-v209/characters/panther-special-recovery.png',
  'assets/openai/xeno-trials-v209/characters/panther-special-windup.png',
  'assets/openai/xeno-trials-v209/characters/predalien-heavy-contact-v229.png',
  'assets/openai/xeno-trials-v209/characters/predalien-heavy-recovery-v229.png',
  'assets/openai/xeno-trials-v209/characters/predalien-heavy-windup-v229.png',
  'assets/openai/xeno-trials-v209/characters/predalien-light-contact-v229.png',
  'assets/openai/xeno-trials-v209/characters/predalien-light-recovery-v229.png',
  'assets/openai/xeno-trials-v209/characters/predalien-light-windup-v229.png',
  'assets/openai/xeno-trials-v209/characters/queen-light-contact-v227.png',
  'assets/openai/xeno-trials-v209/characters/queen-light-recovery-v227.png',
  'assets/openai/xeno-trials-v209/characters/queen-light-windup-v227.png',
  'assets/openai/xeno-trials-v209/characters/razor-claws-heavy-atlas-v229.png',
  'assets/openai/xeno-trials-v209/characters/razor-claws-light-atlas-v229.png',
  'assets/openai/xeno-trials-v209/characters/rhino-heavy-contact-v228.png',
  'assets/openai/xeno-trials-v209/characters/rhino-heavy-recovery-v228.png',
  'assets/openai/xeno-trials-v209/characters/rhino-heavy-windup-v228.png',
  'assets/openai/xeno-trials-v209/characters/rhino-light-contact-v228.png',
  'assets/openai/xeno-trials-v209/characters/rhino-light-recovery-v228.png',
  'assets/openai/xeno-trials-v209/characters/rhino-light-windup-v228.png',
  'assets/openai/xeno-trials-v209/characters/royal-guard-heavy-atlas-v229.png',
  'assets/openai/xeno-trials-v209/characters/royal-guard-light-atlas-v229.png',
  'assets/openai/xeno-trials-v209/characters/runner-heavy-contact-v227.png',
  'assets/openai/xeno-trials-v209/characters/runner-heavy-recovery-v227.png',
  'assets/openai/xeno-trials-v209/characters/runner-heavy-windup-v227.png',
  'assets/openai/xeno-trials-v209/characters/synth-heavy-heavy-atlas-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-heavy-light-contact-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-heavy-light-recovery-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-heavy-light-windup-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-sniper-heavy-contact-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-sniper-heavy-recovery-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-sniper-heavy-windup-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-sniper-light-contact-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-sniper-light-recovery-v228.png',
  'assets/openai/xeno-trials-v209/characters/synth-sniper-light-windup-v228.png',
  'assets/openai/xeno-trials-v209/characters/warrior-heavy-contact-v227.png',
  'assets/openai/xeno-trials-v209/characters/warrior-heavy-recovery-v227.png',
  'assets/openai/xeno-trials-v209/characters/warrior-heavy-windup-v227.png',
  'assets/openai/xeno-trials-v209/characters/xenoborg-heavy-atlas-v229.png',
  'assets/openai/xeno-trials-v209/characters/xenoborg-light-atlas-v229.png',
  'assets/openai/xeno-trials-v210/research/guard-plates.png',
  'assets/openai/xeno-trials-v210/research/specimen-plates.png',
  'assets/openai/xeno-trials-v216/tablet-chassis.png',
  'assets/openai/xeno-trials-v230/warrior-intro.png',
  'assets/openai/xeno-trials-v230/warrior-select.png',
  'assets/openai/xeno-trials-v231/predalien-avpr-intro.png',
  'assets/openai/xeno-trials-v231/predalien-avpr-neutral.png',
  'assets/openai/xeno-trials-v231/predalien-avpr-select.png',
  'assets/openai/xeno-trials-v231/predalien-avpr-victory.png',
  'assets/openai/xeno-trials-v231/striker-neutral.png',
  'assets/openai/xeno-trials-v232/characters/big-chap-heavy-atlas-v232.png',
  'assets/openai/xeno-trials-v232/characters/big-chap-light-atlas-v232.png',
  'assets/openai/xeno-trials-v232/characters/deacon-heavy-atlas-v232.png',
  'assets/openai/xeno-trials-v232/characters/deacon-light-atlas-v232.png',
  'assets/openai/xeno-trials-v233/characters/neomorph-heavy-atlas-v233.png',
  'assets/openai/xeno-trials-v233/characters/neomorph-light-atlas-v233.png',
  'assets/openai/xeno-trials-v239/architecture/mire-transit-frame.png',
  'assets/openai/xeno-trials-v240/research/neomorph-presentation-atlas-v240.png',
  'assets/openai/xeno-trials-v240/research/prowler-presentation-atlas-v240.png',
  'assets/openai/xeno-trials-v240/research/spitter-presentation-atlas-v240.png',
  'assets/openai/xeno-trials-v240/synth/combat-synth-actions.png',
  'assets/openai/xeno-trials-v240/synth/synth-guard-actions.png',
  'assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png',
  'assets/openai/xeno-trials-v240/xeno/praetorian-avp-light-intro-atlas.png',
  'assets/openai/xeno-trials-v240/xeno/runner-light-select-atlas.png',
  'assets/openai/xeno-trials-v240/xeno/warrior-light-victory-atlas.png',
  'assets/openai/xeno-trials-v241/research/blight-combat-atlas-v241.png',
  'assets/openai/xeno-trials-v241/research/neomorph-combat-atlas-v241.png',
  'assets/openai/xeno-trials-v241/research/prowler-combat-atlas-v241.png',
  'assets/openai/xeno-trials-v241/research/spitter-combat-atlas-v241.png',
  'assets/openai/xeno-trials-v241/synth/combat-synth-presentation-guard.png',
  'assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png',
  'assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png',
  'assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png',
  'assets/openai/xeno-trials-v241/xeno/ravager-presentations-low-atlas-v241.png',
  'assets/openai/xeno-trials-v241/xeno/razor-claws-presentations-guard-atlas-v241.png',
  'assets/openai/xeno-trials-v241/xeno/royal-guard-presentations-guard-atlas-v241.png',
  'assets/openai/xeno-trials-v241/xeno/runner-low-anti-air-atlas-v241.png',
  'assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png',
  'assets/openai/xeno-trials-v242/humanoid/engineer-biosuit-light-select-atlas-v242.png',
  'assets/openai/xeno-trials-v242/humanoid/guardian-presentations-guard-atlas-v242.png',
  'assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png',
  'assets/openai/xeno-trials-v242/research/blight-light-atlas-v242.png',
  'assets/openai/xeno-trials-v242/research/gorilla-low-atlas-v242.png',
  'assets/openai/xeno-trials-v242/research/rhino-low-atlas-v242.png',
  'assets/openai/xeno-trials-v242/research/stalker-light-atlas-v242.png',
  'assets/openai/xeno-trials-v242/synth/synth-containment-presentation-guard.png',
  'assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png',
  'assets/openai/xeno-trials-v242/synth/synth-incinerator-presentation-guard.png',
  'assets/openai/xeno-trials-v242/synth/working-joe-standard-presentation-guard.png',
  'assets/openai/xeno-trials-v242/xeno/boiler-presentations-guard-atlas-v242.png',
  'assets/openai/xeno-trials-v242/xeno/burster-low-select-atlas-v242.png',
  'assets/openai/xeno-trials-v242/xeno/chrysalis-low-select-atlas-v242.png',
  'assets/openai/xeno-trials-v242/xeno/smasher-low-select-atlas-v242.png',
  'assets/openai/xeno-trials-v243/humanoid/engineer-biosuit-presentations-guard-low-atlas-v243.png',
  'assets/openai/xeno-trials-v243/retries/big-chap-presentations-guard-v243.png',
  'assets/openai/xeno-trials-v243/retries/crusher-acm-presentations-low-v243.png',
  'assets/openai/xeno-trials-v243/retries/predalien-avpr-passive-v243.png',
  'assets/openai/xeno-trials-v243/retries/scorched-presentations-guard-v243.png',
  'assets/openai/xeno-trials-v243/retries/specimen-six-line-presentations-guard-v243.png',
  'assets/openai/xeno-trials-v243/synth/synth-containment-light-low.png',
  'assets/openai/xeno-trials-v243/synth/synth-incinerator-light-low.png',
  'assets/openai/xeno-trials-v243/synth/working-joe-standard-light-low.png',
  'assets/openai/xeno-trials-v243/xeno/burster-anti-air-intro-atlas-v243.png',
  'assets/openai/xeno-trials-v243/xeno/chrysalis-anti-air-intro-atlas-v243.png',
  'assets/openai/xeno-trials-v243/xeno/rhino-presentations-guard-anti-air-atlas-v243.png',
  'assets/openai/xeno-trials-v243/xeno/smasher-anti-air-intro-atlas-v243.png',
  'assets/openai/xeno-trials-v244/humanoid/engineer-biosuit-heavy-low-windup-atlas-v244.png',
  'assets/openai/xeno-trials-v244/retries/grid-presentations-guard-v244.png',
  'assets/openai/xeno-trials-v244/synth/synth-containment-anti-air-low-windup.png',
  'assets/openai/xeno-trials-v244/synth/synth-incinerator-heavy-low-recovery.png',
  'assets/openai/xeno-trials-v244/synth/working-joe-standard-heavy-low-recovery.png',
  'assets/openai/xeno-trials-v244/xeno/boiler-anti-air-low-atlas-v244.png',
  'assets/openai/xeno-trials-v244/xeno/rhino-anti-air-passive-atlas-v244.png',
  'assets/openai/xeno-trials-v244/xeno/six-lineage-anti-air-low-atlas-v244.png',
  'assets/openai/xeno-trials-v244/xeno/stalker-heavy-intro-atlas-v244.png',
  'assets/openai/xeno-trials-v245/humanoid/engineer-biosuit-anti-air-low-recovery-atlas-v245.png',
  'assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png',
  'assets/openai/xeno-trials-v245/retries/gorilla-presentations-guard-v245.png',
  'assets/openai/xeno-trials-v245/retries/predalien-avpr-heavy-low-atlas-v245.png',
  'assets/openai/xeno-trials-v245/retries/scorched-anti-air-low-atlas-v245.png',
  'assets/openai/xeno-trials-v245/synth/synth-containment-heavy-low-recovery.png',
  'assets/openai/xeno-trials-v245/synth/synth-incinerator-anti-air-low-windup.png',
  'assets/openai/xeno-trials-v245/synth/working-joe-standard-anti-air-low-windup.png',
  'assets/openai/xeno-trials-v245/xeno/boiler-low-passive-atlas-v245.png',
  'assets/openai/xeno-trials-v245/xeno/razor-claws-anti-air-low-atlas-v245.png',
  'assets/openai/xeno-trials-v245/xeno/royal-guard-anti-air-low-atlas-v245.png',
  'assets/openai/xeno-trials-v245/xeno/six-heavy-low-windup-atlas-v245.png',
  'assets/openai/xeno-trials-v245/xeno/stalker-anti-air-victory-atlas-v245.png',
  'assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png',
  'assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png',
  'assets/openai/xeno-trials-v246/retries/grid-anti-air-light-recovery-atlas-v246.png',
  'assets/openai/xeno-trials-v246/retries/queen-presentations-low-atlas-v246.png',
  'assets/openai/xeno-trials-v246/synth/combat-synth-low-aa-bookends.png',
  'assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png',
  'assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png',
  'assets/openai/xeno-trials-v246/xeno/neomorph-anti-air-passive-atlas-v246.png',
  'assets/openai/xeno-trials-v246/xeno/razor-claws-low-passive-atlas-v246.png',
  'assets/openai/xeno-trials-v246/xeno/royal-guard-low-passive-atlas-v246.png',
  'assets/openai/xeno-trials-v246/xeno/six-light-low-recovery-atlas-v246.png',
  'assets/openai/xeno-trials-v246/xeno/stalker-low-guard-atlas-v246.png',
  'assets/openai/xeno-trials-v247/humanoid/guardian-low-recovery-anti-air-atlas-v247.png',
  'assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png',
  'assets/openai/xeno-trials-v247/retries/deacon-presentations-guard-atlas-v247.png',
  'assets/openai/xeno-trials-v247/retries/gorilla-anti-air-contact-v247.png',
  'assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png',
  'assets/openai/xeno-trials-v247/synth/synth-guard-low-aa-bookends-v247.png',
  'assets/openai/xeno-trials-v247/synth/synth-trooper-low-aa-bookends-v247.png',
  'assets/openai/xeno-trials-v247/xeno/blight-anti-air-passive-atlas-v247.png',
  'assets/openai/xeno-trials-v247/xeno/drive-acm-crusher-heavy-guard-atlas-v247.png',
  'assets/openai/xeno-trials-v247/xeno/ravager-low-passive-atlas-v247.png',
  'assets/openai/xeno-trials-v247/xeno/runner-anti-air-passive-atlas-v247.png',
  'assets/openai/xeno-trials-v247/xeno/scorched-light-low-atlas-v247.png',
  'assets/openai/xeno-trials-v248/humanoid/darwin-era-cultist-light-low-contact-atlas-v248.png',
  'assets/openai/xeno-trials-v248/humanoid/wy-commando-heavy-aa-contact-atlas-v248.png',
  'assets/openai/xeno-trials-v248/retries/crusher-acm-low-triplet-v248.png',
  'assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png',
  'assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png',
  'assets/openai/xeno-trials-v248/synth/synth-enforcer-light-evade-atlas-v248.png',
  'assets/openai/xeno-trials-v248/synth/synth-heavy-aa-passive-atlas-v248.png',
  'assets/openai/xeno-trials-v248/xeno/big-chap-low-evade-atlas-v248.png',
  'assets/openai/xeno-trials-v248/xeno/blight-heavy-low-contact-atlas-v248.png',
  'assets/openai/xeno-trials-v248/xeno/drive-acm-boiler-heavy-evade-atlas-v248.png',
  'assets/openai/xeno-trials-v248/xeno/drive-afe-prowler-heavy-evade-atlas-v248.png',
  'assets/openai/xeno-trials-v248/xeno/gorilla-anti-air-passive-atlas-v248.png',
  'assets/openai/xeno-trials-v249/humanoid/darwin-cultist-low-passive-atlas-v249.png',
  'assets/openai/xeno-trials-v249/humanoid/wy-ape-suit-light-guard-atlas-v249.png',
  'assets/openai/xeno-trials-v249/retries/grid-low-evade-atlas-v249.png',
  'assets/openai/xeno-trials-v249/retries/predalien-avpr-low-light-aa-atlas-v249.png',
  'assets/openai/xeno-trials-v249/retries/scorched-low-heavy-evade-atlas-v249.png',
  'assets/openai/xeno-trials-v249/synth/synth-detonator-anti-air-passive-atlas-v249.png',
  'assets/openai/xeno-trials-v249/synth/synth-sniper-low-guard-atlas-v249.png',
  'assets/openai/xeno-trials-v249/synth/working-joe-classic-heavy-guard-atlas-v249.png',
  'assets/openai/xeno-trials-v249/xeno/crusher-acm-anti-air-evade-atlas-v249.png',
  'assets/openai/xeno-trials-v249/xeno/drive-acm-boiler-low-guard-atlas-v249.png',
  'assets/openai/xeno-trials-v249/xeno/drive-afe-prowler-low-guard-atlas-v249.png',
  'assets/openai/xeno-trials-v249/xeno/queen-low-evade-atlas-v249.png',
  'assets/openai/xeno-trials-v250/humanoid/drive-engineer-chair-suit-low-evade-atlas-v250.png',
  'assets/openai/xeno-trials-v250/humanoid/engineer-armorsuit-heavy-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/humanoid/engineer-battlesuit-heavy-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/humanoid/engineer-respirator-low-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/retries/big-chap-anti-air-low-atlas-v250.png',
  'assets/openai/xeno-trials-v250/retries/deacon-low-evade-atlas-v250.png',
  'assets/openai/xeno-trials-v250/synth/combat-synthetic-avp2-heavy-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/synth/david-pack270926-light-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/synth/hazard-joe-low-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/synth/synth-warden-anti-air-low-atlas-v250.png',
  'assets/openai/xeno-trials-v250/xeno/drive-acm-crusher-low-evade-atlas-v250.png',
  'assets/openai/xeno-trials-v250/xeno/mantis-low-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/xeno/panther-low-guard-atlas-v250.png',
  'assets/openai/xeno-trials-v250/xeno/xenoborg-anti-air-guard-atlas-v250.png'
]);
const XENO_TRIALS_PORT_ASSET_DIRECTORIES_V250 = new Set([...XENO_TRIALS_PORT_PUBLIC_ASSETS_V250]
  .map(path => path.split('/').slice(0, -1).join('/')).flatMap(path => {
    const parts = path.split('/');
    return parts.slice(2).map((_, index) => parts.slice(0, index + 3).join('/'));
  }));
/** null outside the port roots; otherwise exact file or folder admission. */
export function xenoTrialsPortAssetAdmissionV250(path, { directory = false } = {}) {
  if (typeof path !== 'string' || !XENO_TRIALS_PORT_ASSET_ROOTS_V250.some(root => path === root || path.startsWith(root + '/'))) return null;
  return directory ? XENO_TRIALS_PORT_ASSET_DIRECTORIES_V250.has(path) : XENO_TRIALS_PORT_PUBLIC_ASSETS_V250.has(path);
}
/** Every admitted port image exists as a regular file. */
export async function verifyXenoTrialsPortAssetsV250(root = process.cwd()) {
  for (const path of XENO_TRIALS_PORT_PUBLIC_ASSETS_V250) {
    const entry = await lstat(join(resolve(root), path));
    assert.equal(entry.isFile() && !entry.isSymbolicLink(), true, 'Missing Xeno Trials port image: ' + path);
  }
  return XENO_TRIALS_PORT_PUBLIC_ASSETS_V250.size;
}
const XENO_TRIALS_PORT_SOURCE_ONLY_V250 = new Set([
  'docs/forge/xeno-trials/V207-STANDALONE-GAMEPLAY.md',
  'docs/forge/xeno-trials/V208-GAMEPLAY.md',
  'docs/forge/xeno-trials/V209-GAMEPLAY.md',
  'docs/forge/xeno-trials/V210-GAMEPLAY.md',
  'docs/forge/xeno-trials/V211-GAMEPLAY.md',
  'docs/forge/xeno-trials/V212-GAMEPLAY.md',
  'docs/forge/xeno-trials/V213-GAMEPLAY.md',
  'docs/forge/xeno-trials/V218-GAMEPLAY.md',
  'docs/forge/xeno-trials/V219-GAMEPLAY.md',
  'docs/forge/xeno-trials/V220-GAMEPLAY.md',
  'docs/forge/xeno-trials/V221-GAMEPLAY.md',
  'docs/forge/xeno-trials/V222-GAMEPLAY.md',
  'docs/forge/xeno-trials/V223-GAMEPLAY.md',
  'docs/forge/xeno-trials/V224-GAMEPLAY.md',
  'docs/forge/xeno-trials/V225-GAMEPLAY.md',
  'docs/forge/xeno-trials/V226-GAMEPLAY.md',
  'docs/forge/xeno-trials/V227-ROSTER-AND-SPRITES.md',
  'docs/forge/xeno-trials/V228-SPRITE-PHASES.md',
  'docs/forge/xeno-trials/V229-SPRITE-PHASES.md',
  'docs/forge/xeno-trials/V230-ROSTER-PRESENTATIONS.md',
  'docs/forge/xeno-trials/V231-CHARACTER-KITS-AND-ROUTES.md',
  'docs/forge/xeno-trials/V232-TEAMS-REPLAYS-AND-ROUTES.md',
  'docs/forge/xeno-trials/V233-GAMEPLAY-CONTINUATION.md',
  'docs/forge/xeno-trials/V234-GAMEPLAY.md',
  'docs/forge/xeno-trials/V234-PRIORITIES.md',
  'docs/forge/xeno-trials/V235-GAMEPLAY.md',
  'docs/forge/xeno-trials/V235-PRIORITIES.md',
  'docs/forge/xeno-trials/V236-GAMEPLAY.md',
  'docs/forge/xeno-trials/V236-PRIORITIES.md',
  'docs/forge/xeno-trials/V237-GAMEPLAY.md',
  'docs/forge/xeno-trials/V237-PRIORITIES.md',
  'docs/forge/xeno-trials/V238-GAMEPLAY.md',
  'docs/forge/xeno-trials/V238-PRIORITIES.md',
  'docs/forge/xeno-trials/V239-GAMEPLAY.md',
  'docs/forge/xeno-trials/V239-PRIORITIES.md',
  'docs/forge/xeno-trials/V240-GAMEPLAY.md',
  'docs/forge/xeno-trials/V240-PRIORITIES.md',
  'docs/forge/xeno-trials/V241-GAMEPLAY.md',
  'docs/forge/xeno-trials/V241-PRIORITIES.md',
  'docs/forge/xeno-trials/V242-GAMEPLAY.md',
  'docs/forge/xeno-trials/V242-PRIORITIES.md',
  'docs/forge/xeno-trials/V243-GAMEPLAY.md',
  'docs/forge/xeno-trials/V243-PRIORITIES.md',
  'docs/forge/xeno-trials/V244-GAMEPLAY.md',
  'docs/forge/xeno-trials/V244-PRIORITIES.md',
  'docs/forge/xeno-trials/V245-GAMEPLAY.md',
  'docs/forge/xeno-trials/V245-PRIORITIES.md',
  'docs/forge/xeno-trials/V246-GAMEPLAY.md',
  'docs/forge/xeno-trials/V246-PRIORITIES.md',
  'docs/forge/xeno-trials/V247-GAMEPLAY.md',
  'docs/forge/xeno-trials/V247-PRIORITIES.md',
  'docs/forge/xeno-trials/V248-GAMEPLAY.md',
  'docs/forge/xeno-trials/V248-PRIORITIES.md',
  'docs/forge/xeno-trials/V249-GAMEPLAY.md',
  'docs/forge/xeno-trials/V249-PRIORITIES.md',
  'docs/forge/xeno-trials/V250-GAMEPLAY.md',
  'docs/forge/xeno-trials/V250-PRIORITIES.md',
  'docs/forge/xeno-trials/backlog-v234.json',
  'docs/forge/xeno-trials/backlog-v235.json',
  'docs/forge/xeno-trials/backlog-v236.json',
  'docs/forge/xeno-trials/backlog-v237.json',
  'docs/forge/xeno-trials/backlog-v238.json',
  'docs/forge/xeno-trials/backlog-v239.json',
  'docs/forge/xeno-trials/backlog-v240.json',
  'docs/forge/xeno-trials/backlog-v241.json',
  'docs/forge/xeno-trials/backlog-v242.json',
  'docs/forge/xeno-trials/backlog-v243.json',
  'docs/forge/xeno-trials/backlog-v244.json',
  'docs/forge/xeno-trials/backlog-v245.json',
  'docs/forge/xeno-trials/backlog-v246.json',
  'docs/forge/xeno-trials/backlog-v247.json',
  'docs/forge/xeno-trials/backlog-v248.json',
  'docs/forge/xeno-trials/backlog-v249.json',
  'docs/forge/xeno-trials/backlog-v250.json',
  'docs/forge/xeno-trials/character-art-v231.json',
  'docs/forge/xeno-trials/combat-art-v232.json',
  'docs/forge/xeno-trials/combat-art-v233.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v230.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v231.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v232.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v233.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v234.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v235.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v236.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v237.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v238.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v239.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v240.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v241.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v242.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v243.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v244.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v245.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v246.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v247.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v248.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v249.json',
  'docs/forge/xeno-trials/combat-guide-coverage-v250.json',
  'docs/forge/xeno-trials/presentation-art-v230.json',
  'docs/forge/xeno-trials/recruit-checkpoints-v230.json',
  'docs/forge/xeno-trials/sprite-production-v226.json',
  'docs/forge/xeno-trials/sprite-production-v227.json',
  'docs/forge/xeno-trials/sprite-production-v228.json',
  'docs/forge/xeno-trials/sprite-production-v229.json',
  'docs/forge/xeno-trials/striker-active-checkpoints-v230.json',
  'scripts/fixtures/xeno-trials-character-route-v231.json',
  'scripts/generate-xeno-trials-menu-media-v222.mjs',
  // Additive successor of the published V156-V159 audit continuation suites (reviewed 189-fighter roster view).
  'scripts/verify-audit-continuation-roster-v250.mjs',
  'scripts/verify-xeno-trials-advanced-training-v234.mjs',
  'scripts/verify-xeno-trials-advanced-training-v235.mjs',
  'scripts/verify-xeno-trials-ai-v209.mjs',
  'scripts/verify-xeno-trials-ai-v213.mjs',
  'scripts/verify-xeno-trials-ai-v248.mjs',
  'scripts/verify-xeno-trials-ai-v249.mjs',
  'scripts/verify-xeno-trials-ai-v250.mjs',
  'scripts/verify-xeno-trials-archive-map-v234.mjs',
  'scripts/verify-xeno-trials-archive-transfer-v225.mjs',
  'scripts/verify-xeno-trials-archive-v238.mjs',
  'scripts/verify-xeno-trials-archive-walk-v237.mjs',
  'scripts/verify-xeno-trials-assist-counterplay-v239.mjs',
  'scripts/verify-xeno-trials-assist-profiles-v233.mjs',
  'scripts/verify-xeno-trials-assist-punish-runtime-v246.mjs',
  'scripts/verify-xeno-trials-assist-punish-training-v246.mjs',
  'scripts/verify-xeno-trials-assists-v232.mjs',
  'scripts/verify-xeno-trials-beacon-battery-v219.mjs',
  'scripts/verify-xeno-trials-bindings-v234.mjs',
  'scripts/verify-xeno-trials-cargo-interlock-v213.mjs',
  'scripts/verify-xeno-trials-character-route-ui-v231.mjs',
  'scripts/verify-xeno-trials-character-routes-v231.mjs',
  'scripts/verify-xeno-trials-character-routes-v232.mjs',
  'scripts/verify-xeno-trials-character-routes-v233.mjs',
  'scripts/verify-xeno-trials-character-routes-v234.mjs',
  'scripts/verify-xeno-trials-character-routes-v235.mjs',
  'scripts/verify-xeno-trials-character-routes-v236.mjs',
  'scripts/verify-xeno-trials-character-routes-v238.mjs',
  'scripts/verify-xeno-trials-character-routes-v244.mjs',
  'scripts/verify-xeno-trials-character-routes-v245.mjs',
  'scripts/verify-xeno-trials-clash-v233.mjs',
  'scripts/verify-xeno-trials-clash-v237.mjs',
  'scripts/verify-xeno-trials-combat-art-v232.mjs',
  'scripts/verify-xeno-trials-combat-art-v233.mjs',
  'scripts/verify-xeno-trials-contact-v218.mjs',
  'scripts/verify-xeno-trials-coop-bosses-v235.mjs',
  'scripts/verify-xeno-trials-coop-checkpoint-v236.mjs',
  'scripts/verify-xeno-trials-coop-integration-v234.mjs',
  'scripts/verify-xeno-trials-coop-v234.mjs',
  'scripts/verify-xeno-trials-decompression-v224.mjs',
  'scripts/verify-xeno-trials-defense-v208.mjs',
  'scripts/verify-xeno-trials-defense-v211.mjs',
  'scripts/verify-xeno-trials-defense-v213.mjs',
  'scripts/verify-xeno-trials-deflector-calibration-v226.mjs',
  'scripts/verify-xeno-trials-duo-v236.mjs',
  'scripts/verify-xeno-trials-exhibition-integration-v232.mjs',
  'scripts/verify-xeno-trials-exhibition-ui-v232.mjs',
  'scripts/verify-xeno-trials-exhibition-ui-v233.mjs',
  'scripts/verify-xeno-trials-finishers-v207.mjs',
  'scripts/verify-xeno-trials-finishers-v208.mjs',
  'scripts/verify-xeno-trials-finishers-v209.mjs',
  'scripts/verify-xeno-trials-finishers-v210.mjs',
  'scripts/verify-xeno-trials-finishers-v211.mjs',
  'scripts/verify-xeno-trials-finishers-v212.mjs',
  'scripts/verify-xeno-trials-finishers-v213.mjs',
  'scripts/verify-xeno-trials-finishers-v219.mjs',
  'scripts/verify-xeno-trials-finishers-v221.mjs',
  'scripts/verify-xeno-trials-finishers-v222.mjs',
  'scripts/verify-xeno-trials-finishers-v223.mjs',
  'scripts/verify-xeno-trials-gantry-convoy-v222.mjs',
  'scripts/verify-xeno-trials-grapple-v212.mjs',
  'scripts/verify-xeno-trials-grapple-v213.mjs',
  'scripts/verify-xeno-trials-grapple-v220.mjs',
  'scripts/verify-xeno-trials-grounding-v223.mjs',
  'scripts/verify-xeno-trials-hangar-bypass-v221.mjs',
  'scripts/verify-xeno-trials-horde-minigames-v213.mjs',
  'scripts/verify-xeno-trials-inactive-menu-v249.mjs',
  'scripts/verify-xeno-trials-input-v239.mjs',
  'scripts/verify-xeno-trials-investigations-v235.mjs',
  'scripts/verify-xeno-trials-investigations-v236.mjs',
  'scripts/verify-xeno-trials-lab-diagnostics-v237.mjs',
  'scripts/verify-xeno-trials-lab-v238.mjs',
  'scripts/verify-xeno-trials-landing-v219.mjs',
  'scripts/verify-xeno-trials-local-input-v232.mjs',
  'scripts/verify-xeno-trials-low-defense-training-v243.mjs',
  'scripts/verify-xeno-trials-menu-media-v222.mjs',
  'scripts/verify-xeno-trials-model-training-v240.mjs',
  'scripts/verify-xeno-trials-movement-v210.mjs',
  'scripts/verify-xeno-trials-movement-v212.mjs',
  'scripts/verify-xeno-trials-moveset-v207.mjs',
  'scripts/verify-xeno-trials-pad-bindings-v235.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v240.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v241.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v242.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v243.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v244.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v245.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v246.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v247.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v248.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v249.mjs',
  'scripts/verify-xeno-trials-painted-atlas-v250.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v242.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v243.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v244.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v245.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v246.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v247.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v248.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v249.mjs',
  'scripts/verify-xeno-trials-painted-humanoid-v250.mjs',
  'scripts/verify-xeno-trials-painted-research-v240.mjs',
  'scripts/verify-xeno-trials-painted-research-v241.mjs',
  'scripts/verify-xeno-trials-painted-research-v242.mjs',
  'scripts/verify-xeno-trials-painted-retries-v243.mjs',
  'scripts/verify-xeno-trials-painted-retries-v244.mjs',
  'scripts/verify-xeno-trials-painted-retries-v245.mjs',
  'scripts/verify-xeno-trials-painted-retries-v246.mjs',
  'scripts/verify-xeno-trials-painted-retries-v247.mjs',
  'scripts/verify-xeno-trials-painted-retries-v248.mjs',
  'scripts/verify-xeno-trials-painted-retries-v249.mjs',
  'scripts/verify-xeno-trials-painted-retries-v250.mjs',
  'scripts/verify-xeno-trials-painted-synth-v240.mjs',
  'scripts/verify-xeno-trials-painted-synth-v241.mjs',
  'scripts/verify-xeno-trials-painted-synth-v242.mjs',
  'scripts/verify-xeno-trials-painted-synth-v243.mjs',
  'scripts/verify-xeno-trials-painted-synth-v244.mjs',
  'scripts/verify-xeno-trials-painted-synth-v245.mjs',
  'scripts/verify-xeno-trials-painted-synth-v246.mjs',
  'scripts/verify-xeno-trials-painted-synth-v247.mjs',
  'scripts/verify-xeno-trials-painted-synth-v248.mjs',
  'scripts/verify-xeno-trials-painted-synth-v249.mjs',
  'scripts/verify-xeno-trials-painted-synth-v250.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v240.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v241.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v242.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v243.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v244.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v245.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v246.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v247.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v248.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v249.mjs',
  'scripts/verify-xeno-trials-painted-xeno-v250.mjs',
  'scripts/verify-xeno-trials-poses-v209.mjs',
  'scripts/verify-xeno-trials-practice-v207.mjs',
  'scripts/verify-xeno-trials-practice-v208.mjs',
  'scripts/verify-xeno-trials-practice-v209.mjs',
  'scripts/verify-xeno-trials-practice-v210.mjs',
  'scripts/verify-xeno-trials-practice-v211.mjs',
  'scripts/verify-xeno-trials-practice-v212.mjs',
  'scripts/verify-xeno-trials-practice-v213.mjs',
  'scripts/verify-xeno-trials-practice-v217.mjs',
  'scripts/verify-xeno-trials-practice-v218.mjs',
  'scripts/verify-xeno-trials-practice-v219.mjs',
  'scripts/verify-xeno-trials-practice-v220.mjs',
  'scripts/verify-xeno-trials-practice-v221.mjs',
  'scripts/verify-xeno-trials-practice-v222.mjs',
  'scripts/verify-xeno-trials-practice-v223.mjs',
  'scripts/verify-xeno-trials-practice-v224.mjs',
  'scripts/verify-xeno-trials-practice-v225.mjs',
  'scripts/verify-xeno-trials-practice-v226.mjs',
  'scripts/verify-xeno-trials-presentation-art-v230.mjs',
  'scripts/verify-xeno-trials-presentation-v211.mjs',
  'scripts/verify-xeno-trials-presentation-v212.mjs',
  'scripts/verify-xeno-trials-presentation-v230.mjs',
  'scripts/verify-xeno-trials-projectile-defense-runtime-v247.mjs',
  'scripts/verify-xeno-trials-projectile-defense-training-v247.mjs',
  'scripts/verify-xeno-trials-recruit-compatibility-v231.mjs',
  'scripts/verify-xeno-trials-recruit-kits-v231.mjs',
  'scripts/verify-xeno-trials-recruits-v230.mjs',
  'scripts/verify-xeno-trials-relations-v237.mjs',
  'scripts/verify-xeno-trials-relay-pressure-v218.mjs',
  'scripts/verify-xeno-trials-relief-hold-v220.mjs',
  'scripts/verify-xeno-trials-replay-coop-v234.mjs',
  'scripts/verify-xeno-trials-replay-coop-v235.mjs',
  'scripts/verify-xeno-trials-replay-takeover-v237.mjs',
  'scripts/verify-xeno-trials-replay-v232.mjs',
  'scripts/verify-xeno-trials-replay-v236.mjs',
  'scripts/verify-xeno-trials-research-art-v231.mjs',
  'scripts/verify-xeno-trials-research-lab-v209.mjs',
  'scripts/verify-xeno-trials-research-v209.mjs',
  'scripts/verify-xeno-trials-research-v210.mjs',
  'scripts/verify-xeno-trials-ripostes-v208.mjs',
  'scripts/verify-xeno-trials-roster-ui-v227.mjs',
  'scripts/verify-xeno-trials-runtime-v232.mjs',
  'scripts/verify-xeno-trials-runtime-v233.mjs',
  'scripts/verify-xeno-trials-runtime-v234.mjs',
  'scripts/verify-xeno-trials-runtime-v235.mjs',
  'scripts/verify-xeno-trials-runtime-v236.mjs',
  'scripts/verify-xeno-trials-runtime-v237.mjs',
  'scripts/verify-xeno-trials-runtime-v238.mjs',
  'scripts/verify-xeno-trials-runtime-v239.mjs',
  'scripts/verify-xeno-trials-runtime-v240.mjs',
  'scripts/verify-xeno-trials-runtime-v241.mjs',
  'scripts/verify-xeno-trials-runtime-v242.mjs',
  'scripts/verify-xeno-trials-runtime-v243.mjs',
  'scripts/verify-xeno-trials-runtime-v244.mjs',
  'scripts/verify-xeno-trials-runtime-v245.mjs',
  'scripts/verify-xeno-trials-runtime-v246.mjs',
  'scripts/verify-xeno-trials-runtime-v247.mjs',
  'scripts/verify-xeno-trials-runtime-v248.mjs',
  'scripts/verify-xeno-trials-runtime-v249.mjs',
  'scripts/verify-xeno-trials-runtime-v250.mjs',
  'scripts/verify-xeno-trials-selection-motion-v230.mjs',
  'scripts/verify-xeno-trials-signature-kit-v208.mjs',
  'scripts/verify-xeno-trials-signature-kit-v209.mjs',
  'scripts/verify-xeno-trials-signature-kit-v210.mjs',
  'scripts/verify-xeno-trials-signature-kit-v211.mjs',
  'scripts/verify-xeno-trials-spatial-outro-v220.mjs',
  'scripts/verify-xeno-trials-spatial-outro-v224.mjs',
  'scripts/verify-xeno-trials-stage-events-v211.mjs',
  'scripts/verify-xeno-trials-stage-isolation-v212.mjs',
  'scripts/verify-xeno-trials-stage-links-v239.mjs',
  'scripts/verify-xeno-trials-super-kits-v209.mjs',
  'scripts/verify-xeno-trials-super-kits-v210.mjs',
  'scripts/verify-xeno-trials-super-kits-v211.mjs',
  'scripts/verify-xeno-trials-survival-outro-v225.mjs',
  'scripts/verify-xeno-trials-tag-v232.mjs',
  'scripts/verify-xeno-trials-team-finisher-v238.mjs',
  'scripts/verify-xeno-trials-tournament-v233.mjs',
  'scripts/verify-xeno-trials-transit-art-v239.mjs',
  'scripts/verify-xeno-trials-ui-v234.mjs',
  'scripts/verify-xeno-trials-ui-v235.mjs',
  'scripts/verify-xeno-trials-ui-v236.mjs',
  'scripts/verify-xeno-trials-ui-v237.mjs',
  'scripts/verify-xeno-trials-ui-v238.mjs',
  'scripts/verify-xeno-trials-ui-v239.mjs',
  'scripts/verify-xeno-trials-ui-v240.mjs'
]);

const XENO_PRODUCTION_SOURCE_ONLY_V206 = new Set([
  'scripts/audit-xeno-production-assets-v206.mjs',
  'scripts/public-xeno-production-admissions-v206.mjs',
  'scripts/verify-xeno-production-assets-v206.mjs',
  'docs/forge/xeno-trials/ASSET_LOT_V206.json',
  'docs/forge/xeno-trials/V206-ASSETS.md'
]);

const XENO_VISUAL_SOURCE_ONLY_V205 = new Set([
  'scripts/audit-xeno-visual-assets-v205.mjs',
  'scripts/public-xeno-visual-admissions-v205.mjs',
  'scripts/verify-xeno-trials-visual-assets-v205.mjs',
  'scripts/verify-xeno-visual-assets-audit-v205.mjs',
  'docs/forge/xeno-trials/ASSET_LOT_V205.json',
  'docs/forge/xeno-trials/V205-ASSETS.md'
]);

const XENO_PRIORITIES_SOURCE_ONLY_V204 = new Set([
  'docs/forge/xeno-trials/V204-PRIORITIES.md',
  'scripts/audit-xeno-priorities-v204.mjs',
  'scripts/verify-xeno-priorities-audit-v204.mjs',
  'scripts/verify-xeno-trials-priority-actions-v204.mjs',
  'scripts/verify-xeno-trials-purge-presentation-v204.mjs',
  'scripts/verify-xeno-trials-defense-v204.mjs',
  'scripts/public-xeno-priority-admissions-v204.mjs'
]);

const XENO_PRIORITIES_SOURCE_ONLY_V203 = new Set([
  'docs/forge/xeno-trials/V203-PRIORITIES.md',
  'scripts/audit-xeno-priorities-v203.mjs',
  'scripts/verify-xeno-priorities-audit-v203.mjs',
  'scripts/verify-xeno-trials-priority-actions-v203.mjs',
  'scripts/verify-xeno-trials-extraction-presentation-v203.mjs',
  'scripts/verify-xeno-trials-defense-v203.mjs',
  'scripts/public-xeno-priority-admissions-v203.mjs'
]);

const XENO_PRIORITIES_SOURCE_ONLY_V202 = new Set([
  'docs/forge/xeno-trials/V202-PRIORITIES.md',
  'scripts/audit-xeno-priorities-v202.mjs',
  'scripts/verify-xeno-priorities-audit-v202.mjs',
  'scripts/verify-xeno-trials-priority-actions-v202.mjs',
  'scripts/verify-xeno-trials-beacon-windows-v202.mjs',
  'scripts/verify-xeno-trials-rig-v202.mjs',
  'scripts/public-xeno-priority-admissions-v202.mjs'
]);

const XENO_PRIORITIES_SOURCE_ONLY_V201 = new Set([
  'docs/forge/xeno-trials/V201-PRIORITIES.md',
  'scripts/audit-xeno-priorities-v201.mjs',
  'scripts/verify-xeno-priorities-audit-v201.mjs',
  'scripts/verify-xeno-trials-priority-actions-v201.mjs',
  'scripts/verify-xeno-trials-reinforcements-v201.mjs',
  'scripts/verify-xeno-trials-rig-v201.mjs',
  'scripts/public-xeno-priority-admissions-v201.mjs'
]);

const XENO_SUPERS_SOURCE_ONLY_V200 = new Set([
  'docs/forge/xeno-trials/V200-SUPERS.md',
  'scripts/audit-xeno-supers-v200.mjs',
  'scripts/verify-xeno-supers-audit-v200.mjs',
  'scripts/verify-xeno-trials-supers-v200.mjs',
  'scripts/public-xeno-super-admissions-v200.mjs'
]);

const XENO_PRIORITIES_SOURCE_ONLY_V199 = new Set([
  'docs/forge/xeno-trials/V199-PRIORITIES.md',
  'scripts/audit-xeno-priorities-v199.mjs',
  'scripts/public-xeno-action-admissions-v199.mjs',
  'scripts/verify-xeno-priorities-audit-v199.mjs',
  'scripts/verify-xeno-trials-actions-v199.mjs',
  'scripts/verify-xeno-trials-rig-v199.mjs'
]);

const XENO_PRIORITY_STAGES_SOURCE_ONLY_V198 = new Set([
  'docs/forge/xeno-trials/V198-PRIORITY-STAGES.md',
  'scripts/audit-xeno-priority-stages-v198.mjs',
  'scripts/public-xeno-priority-stage-admissions-v198.mjs',
  'scripts/verify-xeno-priority-stages-audit-v198.mjs',
  'scripts/verify-xeno-priority-stages-v198.mjs'
]);

const XENO_PRIORITIES_SOURCE_ONLY_V197 = new Set([
  'docs/forge/xeno-trials/V197-PRIORITIES.md',
  'scripts/audit-xeno-priorities-v197.mjs',
  'scripts/public-xeno-sprite-admissions-v197.mjs',
  'scripts/verify-xeno-priorities-audit-v197.mjs',
  'scripts/verify-xeno-trials-priorities-v197.mjs',
  'scripts/verify-xeno-trials-duel-checkpoint-v197.mjs',
  'scripts/verify-xeno-trials-pilot-sequences-v197.mjs',
  'scripts/verify-xeno-trials-rig-v197.mjs'
]);

const XENO_REFERENCED_STAGE_SOURCE_ONLY_V196 = new Set([
  'docs/forge/xeno-trials/V196-REFERENCED-FILM-STAGES.md',
  'scripts/public-xeno-referenced-stage-admissions-v196.mjs',
  'scripts/audit-xeno-referenced-film-stages-v196.mjs',
  'scripts/verify-xeno-referenced-film-stages-audit-v196.mjs',
  'scripts/verify-xeno-referenced-film-stages-v196.mjs'
]);

const XENO_STAGE_CLASSIFICATION_SOURCE_ONLY_V195 = new Set([
  'docs/forge/xeno-trials/V195-STAGE-CLASSIFICATION.md',
  'scripts/audit-xeno-stage-classification-v195.mjs',
  'scripts/verify-xeno-stage-classification-audit-v195.mjs'
]);

const XENO_ICONIC_STAGE_SOURCE_ONLY_V194 = new Set([
  'docs/forge/xeno-trials/V194-ICONIC-STAGES.md',
  'scripts/public-xeno-iconic-stage-admissions-v194.mjs',
  'scripts/audit-xeno-iconic-stages-v194.mjs',
  'scripts/verify-xeno-iconic-stages-audit-v194.mjs',
  'scripts/verify-xeno-iconic-stages-v194.mjs'
]);

const XENO_ORIGINAL_ARENA_SOURCE_ONLY_V193 = new Set([
  'docs/forge/xeno-trials/V193-ORIGINAL-ARENAS.md',
  'scripts/public-xeno-original-arena-admissions-v193.mjs',
  'scripts/audit-xeno-original-arenas-v193.mjs',
  'scripts/verify-xeno-original-arenas-audit-v193.mjs',
  'scripts/verify-xeno-original-arenas-v193.mjs'
]);

// Pure checks are exported so adversarial cases can be verified without placing
// private fixtures anywhere inside the distribution tree.
const FIORINA_INTEGRATION_SOURCE_ONLY_V114 = new Set([
  'scripts/verify-fiorina-production-v114.mjs',
  'scripts/qa-fiorina-native-v114.mjs',
  'docs/development/FIORINA_GITHUB_INTEGRATION_V114.md',
  '.github/workflows/fiorina-native-v114.yml'
]);

// Exact AVP production sources remain outside the playable distribution.
// A generated candidate is not a runtime asset or a fidelity certification.
const AVP_PRODUCTION_SOURCE_DIRECTORIES_20261126 = new Set([
  "docs/narrative/dlc/avp-2004-production-20261126",
  "assets/openai/sprites/avp2004-production-v001"
]);
const AVP_PRODUCTION_SOURCE_FILES_20261126 = new Set([
  "docs/narrative/dlc/avp-2004-production-20261126/README.md",
  "docs/narrative/dlc/avp-2004-production-20261126/SOURCES.md",
  "docs/narrative/dlc/avp-2004-production-20261126/INVENTORY.md",
  "docs/narrative/dlc/avp-2004-production-20261126/runtime-inventory.json",
  "docs/narrative/dlc/avp-2004-production-20261126/PRODUCTION_SPECIFICATIONS.md",
  "docs/narrative/dlc/avp-2004-production-20261126/production-specs.json",
  "docs/narrative/dlc/avp-2004-production-20261126/GALLERY.md",
  "docs/narrative/dlc/avp-2004-production-20261126/manifest.json",
  "docs/narrative/dlc/avp-2004-production-20261126/canon-research.json",
  "assets/openai/sprites/avp2004-production-v001/chestburster-human-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/piper-maru-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/earth-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/glacier-face-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/snowcat-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/whalebone-arch-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/whaling-station-facade-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/weyland-satellite-avp2004-v001.png"
]);

// Reference originals and review evidence stay source-only. Selected pixels are
// separately embedded in the reviewed autonomous AVP HTML by its exact registry.
const AVP_REFERENCE_SOURCE_DIRECTORIES_V002 = new Set([
  'docs/narrative/dlc/avp-2004-reference-v002',
  'docs/narrative/dlc/avp-2004-reference-v002/evidence',
  'assets/openai/sprites/avp2004-reference-v002'
]);
const AVP_REFERENCE_SOURCE_FILES_V002 = new Set([
  'docs/narrative/dlc/avp-2004-reference-v002/README.md',
  'docs/narrative/dlc/avp-2004-reference-v002/GALLERY.md',
  'docs/narrative/dlc/avp-2004-reference-v002/manifest.json',
  'docs/narrative/dlc/avp-2004-reference-v002/reference-sources.json',
  'docs/narrative/dlc/avp-2004-reference-v002/VALIDATION.md',
  'docs/narrative/dlc/avp-2004-reference-v002/evidence/before-desktop-landing.png',
  'docs/narrative/dlc/avp-2004-reference-v002/evidence/before-desktop-station.png',
  'docs/narrative/dlc/avp-2004-reference-v002/evidence/desktop-landing.png',
  'docs/narrative/dlc/avp-2004-reference-v002/evidence/desktop-station.png',
  'docs/narrative/dlc/avp-2004-reference-v002/evidence/mobile-landing.png',
  'docs/narrative/dlc/avp-2004-reference-v002/evidence/mobile-station.png',
  'assets/openai/sprites/avp2004-reference-v002/snowcat-avp2004-v002.png',
  'assets/openai/sprites/avp2004-reference-v002/whalebone-avp2004-v002.png',
  'assets/openai/sprites/avp2004-reference-v002/weyland-satellite-avp2004-v002.png',
  'assets/openai/sprites/avp2004-reference-v002/celtic-damaged-avp2004-v001.png',
  'assets/openai/sprites/avp2004-reference-v002/queen-machine-avp2004-v001.png'
]);

// SPEE V150: exact reviewed source paths, never admitted to the legacy build.
const SPEE_SOURCE_FILES_V150 = new Set([
  "scripts/verify-spee-navigation-v226.mjs",
  "src/spee/game/duty-navigation.mjs",
  "docs/spee/V226_ATMOSPHERES.md",
  "docs/spee/V226_CARTE_PLANETAIRE.md",
  "docs/spee/V226_CIEL_SYSTEME.md",
  "docs/spee/V226_DEBARQUEMENT.md",
  "docs/spee/V226_RELIEF_VOL.md",
  "docs/spee/V226_SITES.md",
  "docs/spee/V226_TERRAIN.md",
  "scripts/fixtures/flight-relief-v226.mjs",
  "scripts/verify-spee-flight-relief-v226.mjs",
  "scripts/verify-spee-planet-outposts-v226.mjs",
  "scripts/verify-spee-planet-site-v226.mjs",
  "scripts/verify-spee-space-v226.mjs",
  "scripts/verify-spee-terrain-v226.mjs",
  "src/spee/core/cosmic-grid.mjs",
  "src/spee/earth/flight-relief-grid.mjs",
  "src/spee/earth/flight-relief-source.mjs",
  "src/spee/earth/flight-relief.mjs",
  "src/spee/game/air-layers.mjs",
  "src/spee/game/carrier-route.mjs",
  "src/spee/game/flight-corridor.mjs",
  "src/spee/game/orbital-mechanics.mjs",
  "src/spee/game/planet-facilities.mjs",
  "src/spee/game/planet-foundations.mjs",
  "src/spee/game/planet-landing.mjs",
  "src/spee/game/planet-motor.mjs",
  "src/spee/game/planet-outposts.mjs",
  "src/spee/game/planet-rings.mjs",
  "src/spee/game/planet-scatter.mjs",
  "src/spee/game/planet-site.mjs",
  "src/spee/game/planet-survey.mjs",
  "src/spee/game/planet-team-route.mjs",
  "src/spee/game/solar-visibility.mjs",
  "src/spee/game/space-flight.mjs",
  "src/spee/game/space-helm.mjs",
  "src/spee/game/stellar-atlas.mjs",
  "src/spee/game/survey-log.mjs",
  "src/spee/rendering/celestial-shadows.mjs",
  "src/spee/rendering/flight-deck.mjs",
  "src/spee/rendering/planet-facilities-view.mjs",
  "src/spee/rendering/planet-join.mjs",
  "src/spee/rendering/planet-lod.mjs",
  "src/spee/rendering/planet-material.mjs",
  "src/spee/rendering/planet-scatter-view.mjs",
  "src/spee/rendering/planet-site-view.mjs",
  "src/spee/rendering/planet-stage.mjs",
  "src/spee/rendering/planet-stream.mjs",
  "src/spee/rendering/planet-surface.mjs",
  "src/spee/rendering/planet-tiles.mjs",
  "src/spee/rendering/planet-worker.mjs",
  "src/spee/rendering/sky-noise.mjs",
  "src/spee/rendering/sky-scattering.mjs",
  "src/spee/rendering/sky-shells.mjs",
  "src/spee/rendering/solar-disc.mjs",
  "src/spee/rendering/solar-sky.mjs",
  "src/spee/rendering/space-view.mjs",
  "src/spee/rendering/stellar-vault.mjs",
  "tools/spee-preview/planet-lab.mjs",
  "tools/spee-preview/planet-site-panel.mjs",
  "tools/spee-preview/surface-chart.mjs",
  "tools/spee-preview/surface-ink.mjs",
  "tools/spee-preview/surface-raster.mjs",
  "tools/spee-preview/verify-flight-relief-browser.mjs",
  "tools/spee-preview/verify-planet-outposts-browser.mjs",
  "tools/spee-preview/verify-planet-site-browser.mjs",
  "tools/spee-preview/verify-planet-tiles-browser.mjs",
  "tools/spee-preview/verify-planet-tiles.mjs",
  "tools/spee-preview/verify-sky-shells-browser.mjs",
  "tools/spee-preview/verify-sky-shells.mjs",
  "tools/spee-preview/verify-solar-maps-browser.mjs",
  "tools/spee-preview/verify-solar-sky-browser.mjs",
  "tools/spee-preview/verify-solar-sky.mjs",
  "tools/spee-preview/verify-surface-chart.mjs",
  "src/spee/game/planet-terrain.mjs",
  "docs/spee/V226_RENDU.md",
  "docs/spee/V226_RENDU.json",
  "docs/spee/V226_ECLAIRAGE_PROCHE.md",
  "docs/spee/V226_SOL_ET_CARTOGRAPHIE.md",
  "docs/spee/V226_VOISINAGE_SOLAIRE.md",
  "scripts/fixtures/solar-jpl-v226.mjs",
  "scripts/verify-spee-nearby-stars-v226.mjs",
  "scripts/verify-spee-planet-maps-v226.mjs",
  "scripts/verify-spee-solar-system-v226.mjs",
  "src/spee/game/nearby-observations.mjs",
  "src/spee/game/nearby-stars.mjs",
  "src/spee/game/planet-maps.mjs",
  "src/spee/game/solar-belt.mjs",
  "src/spee/game/solar-elements.mjs",
  "src/spee/game/solar-geodesy.mjs",
  "src/spee/game/solar-lunar.mjs",
  "src/spee/game/solar-moon-corrections.mjs",
  "src/spee/game/solar-motion.mjs",
  "src/spee/game/solar-orbits.mjs",
  "src/spee/game/solar-satellites.mjs",
  "src/spee/game/solar-system.mjs",
  "src/spee/rendering/atmospheric-light.mjs",
  "src/spee/rendering/frame-budget.mjs",
  "src/spee/rendering/material-layers.mjs",
  "src/spee/rendering/micro-shader.mjs",
  "src/spee/rendering/micro-worker.mjs",
  "src/spee/rendering/microstructure.mjs",
  "src/spee/rendering/nearby-air.mjs",
  "src/spee/rendering/orbital-plumes.mjs",
  "src/spee/rendering/patrol-air.mjs",
  "src/spee/rendering/solar-maps.mjs",
  "tools/spee-preview/verify-frame-browser.mjs",
  "tools/spee-preview/verify-frame-pacing.mjs",
  "tools/spee-preview/verify-lighting-browser.mjs",
  "tools/spee-preview/verify-material-browser.mjs",
  "tools/spee-preview/verify-material-layers.mjs",
  "tools/spee-preview/verify-nearby-air-browser.mjs",
  "tools/spee-preview/verify-nearby-air.mjs",
  "tools/spee-preview/verify-recovery-browser.mjs",
  "docs/spee/V226_FRET.md",
  "docs/spee/V226_IA_TERRAIN.md",
  "docs/spee/V226_ORDRES_MISSION.md",
  "docs/spee/V226_PILOTAGE.md",
  "scripts/verify-spee-dispatch-v226.mjs",
  "scripts/verify-spee-flight-deck-v226.mjs",
  "scripts/verify-spee-freight-v226.mjs",
  "src/spee/core/distress-journal.mjs",
  "src/spee/game/dispatch-complex.mjs",
  "src/spee/game/dispatch-incursion.mjs",
  "src/spee/game/dispatch-ledger.mjs",
  "src/spee/game/dispatch-records.mjs",
  "src/spee/game/dropship-console.mjs",
  "src/spee/game/field-contact.mjs",
  "src/spee/game/field-enemies.mjs",
  "src/spee/game/field-pursuit.mjs",
  "src/spee/game/patrol-freight.mjs",
  "src/spee/game/patrol-haul.mjs",
  "src/spee/game/patrol-manifest.mjs",
  "src/spee/game/patrol-receipts.mjs",
  "src/spee/rendering/dispatch-guidance.mjs",
  "src/spee/rendering/dropship-dash.mjs",
  "src/spee/rendering/enemy-action.mjs",
  "src/spee/rendering/patrol-freight-view.mjs",
  "tools/spee-preview/dispatch-screen.mjs",
  "tools/spee-preview/dispatch.css",
  "tools/spee-preview/enemy-panel.mjs",
  "tools/spee-preview/flight-console.css",
  "tools/spee-preview/flight-console.mjs",
  "tools/spee-preview/patrol-freight-panel.mjs",
  "tools/spee-preview/patrol-freight.css",
  "tools/spee-preview/verify-dispatch-browser.mjs",
  "tools/spee-preview/verify-dispatch-view.mjs",
  "tools/spee-preview/verify-field-enemies-browser.mjs",
  "tools/spee-preview/verify-field-enemies.mjs",
  "tools/spee-preview/verify-flight-deck-browser.mjs",
  "tools/spee-preview/verify-flight-deck-view.mjs",
  "tools/spee-preview/verify-freight-browser.mjs",
  "docs/spee/V226_ESCOUADE.md",
  "docs/spee/V226_MILIEUX_HOSTILES.md",
  "docs/spee/V226_SOLSTICE.md",
  "scripts/verify-spee-facilities-v226.mjs",
  "scripts/verify-spee-fireteam-v226.mjs",
  "src/spee/game/facility-catalog.mjs",
  "src/spee/game/facility-plans.mjs",
  "src/spee/game/facility-routines.mjs",
  "src/spee/game/facility-use.mjs",
  "src/spee/game/fireteam-nerve.mjs",
  "src/spee/game/fireteam-state.mjs",
  "src/spee/game/fireteam.mjs",
  "src/spee/game/hostile-environment.mjs",
  "src/spee/rendering/facility-forms.mjs",
  "src/spee/rendering/field-weather-audio.mjs",
  "src/spee/rendering/field-weather.mjs",
  "src/spee/rendering/fireteam-view.mjs",
  "src/spee/rendering/visor-wet.mjs",
  "src/spee/rendering/weapon-drills.mjs",
  "src/spee/rendering/weapon-feeds.mjs",
  "src/spee/rendering/weapon-handles.mjs",
  "tools/spee-preview/facility-words.mjs",
  "tools/spee-preview/fireteam-panel.mjs",
  "tools/spee-preview/fireteam.css",
  "tools/spee-preview/verify-arm-drills-browser.mjs",
  "tools/spee-preview/verify-arm-drills.mjs",
  "tools/spee-preview/verify-facilities-browser.mjs",
  "tools/spee-preview/verify-facilities-view.mjs",
  "tools/spee-preview/verify-field-weather-browser.mjs",
  "tools/spee-preview/verify-field-weather.mjs",
  "tools/spee-preview/verify-fireteam-browser.mjs",
  "tools/spee-preview/weather-panel.mjs",
  "docs/spee/V226_ARMES_OUTILS.md",
  "docs/spee/V226_ARMURES.md",
  "docs/spee/V226_COMMAND_APC.md",
  "docs/spee/V226_CONDUITE_APC.md",
  "docs/spee/V226_EFFETS_ARMES.md",
  "docs/spee/V226_EFFETS_PATROUILLE.md",
  "docs/spee/V226_LIVREES.md",
  "docs/spee/V226_MODULES_BORD.md",
  "docs/spee/V226_PRISE_EN_MAIN.md",
  "docs/spee/V226_SONS_ARMES.md",
  "scripts/verify-spee-apc-command-v226.mjs",
  "scripts/verify-spee-apc-driver-v226.mjs",
  "scripts/verify-spee-apc-turret-v226.mjs",
  "scripts/verify-spee-armor-v226.mjs",
  "scripts/verify-spee-board-v226.mjs",
  "scripts/verify-spee-cell-dock-v226.mjs",
  "scripts/verify-spee-courses-v226.mjs",
  "scripts/verify-spee-ground-arms-v226.mjs",
  "scripts/verify-spee-instruments-v226.mjs",
  "scripts/verify-spee-liveries-v226.mjs",
  "scripts/verify-spee-optics-v226.mjs",
  "scripts/verify-spee-ordnance-v226.mjs",
  "scripts/verify-spee-support-v226.mjs",
  "scripts/verify-spee-sweep-v226.mjs",
  "src/spee/core/afe-parts.mjs",
  "src/spee/core/ground-weapons.mjs",
  "src/spee/game/apc-command.mjs",
  "src/spee/game/apc-driver.mjs",
  "src/spee/game/apc-ground.mjs",
  "src/spee/game/apc-route.mjs",
  "src/spee/game/apc-turret.mjs",
  "src/spee/game/arm-presets.mjs",
  "src/spee/game/armory-paint.mjs",
  "src/spee/game/ballistic-plates.mjs",
  "src/spee/game/board-ports.mjs",
  "src/spee/game/board-services.mjs",
  "src/spee/game/cell-dock.mjs",
  "src/spee/game/field-tools.mjs",
  "src/spee/game/instruments.mjs",
  "src/spee/game/issue-series.mjs",
  "src/spee/game/issued-kit.mjs",
  "src/spee/game/motion-sweep.mjs",
  "src/spee/game/ordnance.mjs",
  "src/spee/game/range-course.mjs",
  "src/spee/game/smartgun-mount.mjs",
  "src/spee/game/weapon-drop.mjs",
  "src/spee/game/weapon-optics.mjs",
  "src/spee/game/weapon-tactics.mjs",
  "src/spee/rendering/apc-cabin.mjs",
  "src/spee/rendering/apc-command-display.mjs",
  "src/spee/rendering/apc-dashboard.mjs",
  "src/spee/rendering/apc-turret-rig.mjs",
  "src/spee/rendering/arm-sockets.mjs",
  "src/spee/rendering/arm-stencil.mjs",
  "src/spee/rendering/armor-wear.mjs",
  "src/spee/rendering/blast-cloud.mjs",
  "src/spee/rendering/board-ports-view.mjs",
  "src/spee/rendering/effect-batch.mjs",
  "src/spee/rendering/fleet-paint.mjs",
  "src/spee/rendering/glove-seams.mjs",
  "src/spee/rendering/ground-arm-view.mjs",
  "src/spee/rendering/instrument-view.mjs",
  "src/spee/rendering/motion-equipment.mjs",
  "src/spee/rendering/ordnance-view.mjs",
  "src/spee/rendering/paint-shop.mjs",
  "src/spee/rendering/patrol-atmosphere.mjs",
  "src/spee/rendering/patrol-ribbons.mjs",
  "src/spee/rendering/patrol-signals.mjs",
  "src/spee/rendering/patrol-sound.mjs",
  "src/spee/rendering/patrol-wake.mjs",
  "src/spee/rendering/side-tracker.mjs",
  "src/spee/rendering/smartgun-support.mjs",
  "src/spee/rendering/weapon-acoustics.mjs",
  "src/spee/rendering/weapon-audio.mjs",
  "src/spee/rendering/weapon-fx.mjs",
  "src/spee/rendering/weapon-glass.mjs",
  "src/spee/rendering/weapon-signatures.mjs",
  "src/spee/rendering/weapon-timbres.mjs",
  "tools/spee-preview/apc-command-panel.mjs",
  "tools/spee-preview/apc-command.css",
  "tools/spee-preview/apc-driver-panel.mjs",
  "tools/spee-preview/apc-driver.css",
  "tools/spee-preview/apc-gunner.css",
  "tools/spee-preview/apc-gunner.mjs",
  "tools/spee-preview/armor-screen.mjs",
  "tools/spee-preview/armor.css",
  "tools/spee-preview/board-screen.mjs",
  "tools/spee-preview/board.css",
  "tools/spee-preview/field-instruments.css",
  "tools/spee-preview/field-instruments.mjs",
  "tools/spee-preview/field-readings.mjs",
  "tools/spee-preview/handset.css",
  "tools/spee-preview/handset.mjs",
  "tools/spee-preview/locker-screen.mjs",
  "tools/spee-preview/paint-panel.mjs",
  "tools/spee-preview/range-panel.mjs",
  "tools/spee-preview/range.css",
  "tools/spee-preview/verify-apc-command-browser.mjs",
  "tools/spee-preview/verify-apc-driver-browser.mjs",
  "tools/spee-preview/verify-apc-turret-rig.mjs",
  "tools/spee-preview/verify-armor-browser.mjs",
  "tools/spee-preview/verify-armor-launch.mjs",
  "tools/spee-preview/verify-armor-view.mjs",
  "tools/spee-preview/verify-board-browser.mjs",
  "tools/spee-preview/verify-board-view.mjs",
  "tools/spee-preview/verify-cell-dock-browser.mjs",
  "tools/spee-preview/verify-course-browser.mjs",
  "tools/spee-preview/verify-ground-arms-browser.mjs",
  "tools/spee-preview/verify-ground-arms-view.mjs",
  "tools/spee-preview/verify-handset-browser.mjs",
  "tools/spee-preview/verify-livery-browser.mjs",
  "tools/spee-preview/verify-livery-view.mjs",
  "tools/spee-preview/verify-optics-browser.mjs",
  "tools/spee-preview/verify-optics-view.mjs",
  "tools/spee-preview/verify-patrol-fx-browser.mjs",
  "tools/spee-preview/verify-patrol-fx.mjs",
  "tools/spee-preview/verify-sidearm-browser.mjs",
  "tools/spee-preview/verify-support-browser.mjs",
  "tools/spee-preview/verify-support-view.mjs",
  "tools/spee-preview/verify-sweep-browser.mjs",
  "tools/spee-preview/verify-sweep-view.mjs",
  "tools/spee-preview/verify-weapon-audio-browser.mjs",
  "tools/spee-preview/verify-weapon-audio.mjs",
  "tools/spee-preview/verify-weapon-fx-browser.mjs",
  "tools/spee-preview/verify-weapon-fx.mjs",
  "src/spee/rendering/trigger-contact.mjs",
  "src/spee/game/offhand.mjs",
  "src/spee/rendering/slings.mjs",
  "tools/spee-preview/verify-carry-view.mjs",
  "scripts/verify-spee-first-watch-v226.mjs",
  "src/spee/game/first-watch.mjs",
  "src/spee/rendering/first-watch-cryo.mjs",
  "src/spee/rendering/first-watch-space.mjs",
  "tools/spee-assets/watch-alden3.mp3",
  "tools/spee-assets/watch-deshmukh.mp3",
  "tools/spee-assets/watch-koury.mp3",
  "tools/spee-preview/first-watch-audio.mjs",
  "tools/spee-preview/first-watch-mode.mjs",
  "tools/spee-preview/first-watch.css",
  "tools/spee-preview/verify-first-watch-browser.mjs",
  "tools/spee-preview/verify-first-watch-view.mjs",
  "tools/spee-preview/verify-launcher-browser.mjs",
  "scripts/verify-spee-loader-v226.mjs",
  "src/spee/core/loader-kit.mjs",
  "src/spee/game/loader-arms.mjs",
  "src/spee/game/loader-yard.mjs",
  "src/spee/rendering/loader-mechanics.mjs",
  "src/spee/rendering/loader-yard-view.mjs",
  "tools/spee-preview/loader-controls.mjs",
  "tools/spee-preview/loader-dash.mjs",
  "tools/spee-preview/loader.css",
  "tools/spee-preview/verify-loader-browser.mjs",
  "tools/spee-preview/verify-loader-view.mjs",
  "scripts/verify-spee-sight-v226.mjs",
  "src/spee/game/helmet-sight.mjs",
  "tools/spee-preview/sight-overlay.mjs",
  "tools/spee-preview/sight.css",
  "tools/spee-preview/verify-sight-browser.mjs",
  "scripts/verify-spee-medpod-v226.mjs",
  "src/spee/game/medpod.mjs",
  "src/spee/rendering/medpod-screen.mjs",
  "src/spee/rendering/medpod-view.mjs",
  "tools/spee-preview/medpod-mode.mjs",
  "tools/spee-preview/verify-medpod-browser.mjs",
  "tools/spee-preview/verify-medpod-view.mjs",
  "scripts/verify-spee-airlock-v226.mjs",
  "src/spee/game/airlock.mjs",
  "src/spee/rendering/airlock-view.mjs",
  "tools/spee-preview/verify-airlock-browser.mjs",
  "scripts/verify-spee-lift-v226.mjs",
  "src/spee/game/lift.mjs",
  "src/spee/rendering/lift-view.mjs",
  "src/spee/rendering/primitive-batch.mjs",
  "tools/spee-preview/verify-lift-browser.mjs",
  "tools/spee-preview/verify-lift-view.mjs",
  "scripts/verify-spee-access-v226.mjs",
  "src/spee/game/access-control.mjs",
  "src/spee/game/bulkheads.mjs",
  "src/spee/game/shipboard.mjs",
  "src/spee/rendering/access-view.mjs",
  "tools/spee-preview/access-mode.mjs",
  "tools/spee-preview/access.css",
  "tools/spee-preview/verify-access-browser.mjs",
  "src/spee/rendering/motor-forms.mjs",
  "src/spee/rendering/patrol-instruments.mjs",
  "src/spee/rendering/patrol-landscape.mjs",
  "src/spee/rendering/patrol-view.mjs",
  "tools/spee-preview/motor-screen.mjs",
  "tools/spee-preview/patrol-mode.mjs",
  "tools/spee-preview/patrol-panel.mjs",
  "tools/spee-preview/patrol.css",
  "tools/spee-preview/verify-patrol-browser.mjs",
  "tools/spee-preview/verify-patrol-career.mjs",
  "tools/spee-preview/verify-patrol-view.mjs",
  "scripts/verify-spee-patrol-v226.mjs",
  "src/spee/core/motor-pool.mjs",
  "src/spee/game/patrol-cargo.mjs",
  "src/spee/game/patrol-chart.mjs",
  "src/spee/game/patrol-crew.mjs",
  "src/spee/game/patrol-log.mjs",
  "src/spee/game/patrol-motion.mjs",
  "src/spee/game/patrol-surface.mjs",
  "src/spee/game/patrol.mjs",
  "src/spee/game/shipyard.mjs",
  "scripts/build-spee-stores.mjs",
  "scripts/verify-spee-stores-v226.mjs",
  "src/spee/core/armory.mjs",
  "src/spee/core/feeds.mjs",
  "src/spee/core/stores-data.mjs",
  "src/spee/game/firing-range.mjs",
  "src/spee/game/garments.mjs",
  "src/spee/game/handling.mjs",
  "src/spee/rendering/fuel-jet.mjs",
  "src/spee/rendering/stores-view.mjs",
  "src/spee/rendering/weapon-parts.mjs",
  "tools/spee-preview/armory-screen.mjs",
  "tools/spee-preview/armory.css",
  "tools/spee-preview/verify-stores-browser.mjs",
  "tools/spee-preview/verify-stores-view.mjs",
  "src/spee/rendering/dropship-flight-view.mjs",
  "scripts/verify-spee-hangar-scale.mjs",
  "scripts/verify-spee-landing-handoff.mjs",
  "tools/spee-preview/verify-dropship-flight.mjs",
  "tools/spee-preview/verify-hangar-models.mjs",
  "tools/spee-preview/verify-cargo-flight-browser.mjs",
  "scripts/verify-spee-sentry-icons.mjs",
  "scripts/verify-spee-iconic-interfaces.mjs",
  "src/spee/rendering/hand-welder-view.mjs",
  "src/spee/rendering/tracker-view.mjs",
  "tools/spee-assets/build_hand_welder.py",
  "tools/spee-assets/models/uscm_hand_welder.glb",
  "tools/spee-preview/verify-iconic-equipment.mjs",
  "tools/spee-preview/verify-iconic-vehicles.mjs",
  "tools/spee-preview/audit-ud4l-cargo-clearance.mjs",
  "tools/spee-preview/verify-iconic-hands.mjs",
  "tools/spee-preview/verify-iconic-browser.mjs",
  "docs/spee/reviews-20261229/icons-queen-comparison.jpg",
  "docs/spee/reviews-20261229/icons-xeno-inventory.jpg",
  "docs/spee/reviews-20261229/icons-apc-studio.png",
  "docs/spee/reviews-20261229/icons-dropship-studio.png",
  "docs/spee/reviews-20261229/icons-m314.jpg",
  "docs/spee/reviews-20261229/icons-ua571c.jpg",
  "docs/spee/reviews-20261229/icons-welder.jpg",
  "docs/spee/reviews-20261229/icons-video.jpg",
  "docs/spee/reviews-20261229/icons-video-clear.jpg",
  "docs/spee/reviews-20261229/icons-apc-console.jpg",
  "docs/spee/reviews-20261229/icons-sulaco.jpg",
  "docs/spee/reviews-20261229/cargo-clearance.json",
  "docs/spee/reviews-20261229/cargo-browser.json",
  "docs/spee/reviews-20261229/cargo-coupling-3q.png",
  "docs/spee/reviews-20261229/cargo-coupling-low.png",
  "docs/spee/reviews-20261229/cargo-praetorian-comparison.jpg",
  "docs/spee/reviews-20261229/cargo-hangar.jpg",
  "docs/spee/reviews-20261229/cargo-flight-tps.jpg",
  "docs/spee/reviews-20261229/cargo-flight-gear.jpg",
  "docs/spee/reviews-20261229/cargo-flight-unloading.jpg",
  "docs/spee/reviews-20261229/cargo-flight-fps.jpg",
  "docs/spee/reviews-20261229/cargo-praetorian.jpg",
  "tools/spee-preview/package-lock.json",
  "tools/spee-preview/verify-xeno-film-pose.mjs",
  "tools/spee-preview/verify-weapons-browser.mjs",
  "tools/spee-preview/verify-grenades-browser.mjs",
  "tools/spee-preview/verify-incinerator-browser.mjs",
  "tools/spee-preview/verify-medlab-browser.mjs",
  "tools/spee-assets/retain_loader_surfaces.mjs",
  "tools/spee-preview/verify-franchise-browser.mjs",
  "tools/spee-preview/verify-monitor-browser.mjs",
  "src/spee/rendering/camera-view.mjs",
  "docs/spee/reviews-20261229/film-posture-idle.png",
  "docs/spee/reviews-20261229/film-posture-run.png",
  "docs/spee/reviews-20261229/m41a-paint.png",
  "docs/spee/reviews-20261229/m37a2-pump.jpg",
  "docs/spee/reviews-20261229/m56-harness.jpg",
  "docs/spee/reviews-20261229/p5000-grounded.jpg",
  "docs/spee/reviews-20261229/p5000-operator-fps.jpg",
  "docs/spee/reviews-20261229/p5000-operator-third.jpg",
  "docs/spee/reviews-20261229/monitor-live.jpg",
  "docs/spee/reviews-20261229/hadley-medlab-overview.jpg",
  "docs/spee/reviews-20261229/hadley-stasis-inspection.jpg",
  ".github/workflows/spee-validation.yml",
  "docs/spee/BIBLE_SPEE_USCM.md",
  "docs/spee/SPEE_USCM_V02_PORTAGE.md",
  "docs/spee/SPEE_USCM_V03_TRANSMEDIA.md",
  "docs/spee/SPEE_USCM_V04_CARRIERE.md",
  "docs/spee/SPEE_USCM_V05_EQUIPMENT.md",
  "docs/spee/SPEE_USCM_V06_ENGINE_FLEET.md",
  "docs/spee/SPEE_USCM_V07_WORLDS.md",
  "docs/spee/SPEE_USCM_V08_ORGANISMS.md",
  "docs/spee/SPEE_USCM_V09_FACTIONS.md",
  "docs/spee/SPEE_USCM_V100_PACK_LANCEMENT.md",
  "docs/spee/SPEE_USCM_V101_IDENTITE_CAMPAGNE_CITYBUILDER.md",
  "docs/spee/SPEE_USCM_V102_CITYBUILDER.md",
  "docs/spee/SPEE_USCM_V103_ARCHITECTURE_1TO1.md",
  "docs/spee/SPEE_USCM_V104_POPULATION.md",
  "docs/spee/SPEE_USCM_V105_INDUSTRIE.md",
  "docs/spee/SPEE_USCM_V106_TERRAFORMAGE.md",
  "docs/spee/SPEE_USCM_V107_ADMINISTRATION.md",
  "docs/spee/SPEE_USCM_V108_DEFENSE_CRISES.md",
  "docs/spee/SPEE_USCM_V109_COMMERCE.md",
  "docs/spee/SPEE_USCM_V10_NAVIGATION.md",
  "docs/spee/SPEE_USCM_V110_MULTICOLONIES.md",
  "docs/spee/SPEE_USCM_V111_FLOTTES.md",
  "docs/spee/SPEE_USCM_V112_EXPANSION_GALACTIQUE.md",
  "docs/spee/SPEE_USCM_V113_CAMPAGNE_PROLOGUE.md",
  "docs/spee/SPEE_USCM_V114_GUERRE_DYNAMIQUE.md",
  "docs/spee/SPEE_USCM_V115_ADDENDA.json",
  "docs/spee/SPEE_USCM_V115_CONSOLIDATION.md",
  "docs/spee/SPEE_USCM_V116_ORGANISATION_USCM.md",
  "docs/spee/SPEE_USCM_V117_ARMES_EQUIPEMENTS.md",
  "docs/spee/SPEE_USCM_V118_VEHICULES.md",
  "docs/spee/SPEE_USCM_V119_XENOMORPHES.md",
  "docs/spee/SPEE_USCM_V11_VEHICLES.md",
  "docs/spee/SPEE_USCM_V120_INGENIEURS.md",
  "docs/spee/SPEE_USCM_V121_SYNTHETIQUES_IA.md",
  "docs/spee/SPEE_USCM_V122_MEDECINE_SURVIE_CRYOGENIE.md",
  "docs/spee/SPEE_USCM_V123_INTERFACES_TERMINAUX.md",
  "docs/spee/SPEE_USCM_V124_ANIMATIONS_VFX_SFX.md",
  "docs/spee/SPEE_USCM_V125_AUDIT_MANQUANTS.md",
  "docs/spee/SPEE_USCM_V126_COMPARAISON_ALIEN_BASE.md",
  "docs/spee/SPEE_USCM_V127_COMPARAISON_YAUTJA.md",
  "docs/spee/SPEE_USCM_V128_AUDIT_SPRITES_TEXTURES.md",
  "docs/spee/SPEE_USCM_V129_PIPELINE_3D.md",
  "docs/spee/SPEE_USCM_V12_COMBAT.md",
  "docs/spee/SPEE_USCM_V130_AUDIT_AUDIO_ANIMATIONS.md",
  "docs/spee/SPEE_USCM_V131_AUDIT_MOTEUR_PLANETAIRE.md",
  "docs/spee/SPEE_USCM_V132_AUDIT_MENUS_SAUVEGARDES.md",
  "docs/spee/SPEE_USCM_V133_AUDIT_CITYBUILDER.md",
  "docs/spee/SPEE_USCM_V134_AUDIT_CAMPAGNE_HUB.md",
  "docs/spee/SPEE_USCM_V135_ADDENDA.json",
  "docs/spee/SPEE_USCM_V135_REGISTRE_PRODUCTION.md",
  "docs/spee/SPEE_USCM_V136_BASELINE_A01.md",
  "docs/spee/SPEE_USCM_V137_PREUVES_CI.md",
  "docs/spee/SPEE_USCM_V138_NON_REGRESSION_2D.md",
  "docs/spee/SPEE_USCM_V139_CONTRATS_LANCEUR.md",
  "docs/spee/SPEE_USCM_V13_CONSTRUCTION.md",
  "docs/spee/SPEE_USCM_V140_CONTRATS_SAUVEGARDES.md",
  "docs/spee/SPEE_USCM_V141_ARCHITECTURE_HUB.md",
  "docs/spee/SPEE_USCM_V142_MARINE_MODULAIRE.md",
  "docs/spee/SPEE_USCM_V143_VERTICAL_SLICE.md",
  "docs/spee/SPEE_USCM_V144_PLAN_ASSETS.md",
  "docs/spee/SPEE_USCM_V145_GATE_PRODUCTION.md",
  "docs/spee/SPEE_USCM_V146_CHRONOLOGIE_CONTINUITES.md",
  "docs/spee/SPEE_USCM_V147_GEOPOLITIQUE_FACTIONS.md",
  "docs/spee/SPEE_USCM_V148_ATLAS_SECTEURS_LIEUX.md",
  "docs/spee/SPEE_USCM_V149_BIOLOGIE_PATHOGENE_ECOLOGIE.md",
  "docs/spee/SPEE_USCM_V14_MISSIONS.md",
  "docs/spee/SPEE_USCM_V150_VAISSEAUX_TECHNOLOGIE_VIE_BORD.md",
  "docs/spee/SPEE_USCM_V151_TON_HORREUR_PONT_TANTALUS.md",
  "docs/spee/SPEE_USCM_V152_CONSOLIDATION_LORE.md",
  "docs/spee/SPEE_USCM_V153_DOCTRINE_USCM_ARSENAL_VEHICULES.md",
  "docs/spee/SPEE_USCM_V154_SYNTHETIQUES_IA_ETHIQUE.md",
  "docs/spee/SPEE_USCM_V155_INGENIEURS_ARCHEOLOGIE_MYSTERE.md",
  "docs/spee/SPEE_USCM_V156_SOCIETE_COLONIALE_ECONOMIE_FRONTIERE.md",
  "docs/spee/SPEE_USCM_V157_HORREUR_FURTIVITE_DIRECTEUR_TENSION.md",
  "docs/spee/SPEE_USCM_V158_ARCHIVES_HISTORIQUES_AVP_NMS.md",
  "docs/spee/SPEE_USCM_V159_HADLEYS_HOPE_PROCESSEUR_1TO1.md",
  "docs/spee/SPEE_USCM_V15_ART_AUDIO_UI.md",
  "docs/spee/SPEE_USCM_V160_VAISSEAUX_VEHICULES_PLANS_1TO1.md",
  "docs/spee/SPEE_USCM_V161_ARSENAL_EVA_PROPS_1TO1.md",
  "docs/spee/SPEE_USCM_V162_BESTIAIRE_ANATOMIE_COMPORTEMENT_1TO1.md",
  "docs/spee/SPEE_USCM_V163_SILENT_COLONY_UNIFORMES_1TO1.md",
  "docs/spee/SPEE_USCM_V164_AUDIT_VERIFICATION_DEDUPLICATION.md",
  "docs/spee/SPEE_USCM_V165_SEVASTOPOL_RENAISSANCE_HOMMAGE_1TO1.md",
  "docs/spee/SPEE_USCM_V166_FIORINA_LV223_PLANET4_AURIGA_HOMMAGE_1TO1.md",
  "docs/spee/SPEE_USCM_V167_CITYBUILDER_65_BATIMENTS_1TO1.md",
  "docs/spee/SPEE_USCM_V168_FIL_ROUGE_QUETES_EXPEDITIONS.md",
  "docs/spee/SPEE_USCM_V169_AUDIT_A01_H01_YAUTJA_ALIEN_BASE.md",
  "docs/spee/SPEE_USCM_V16_PARITY.md",
  "docs/spee/SPEE_USCM_V170_AUDIO_TRACKER_LUMIERE_UI_DIEGETIQUE.md",
  "docs/spee/SPEE_USCM_V171_HUB_4_PONTS_VESTA6.md",
  "docs/spee/SPEE_USCM_V172_MOTEUR_QUETES_MISSIONS_DYNAMIQUES.md",
  "docs/spee/SPEE_USCM_V173_CLOTURE_PARTIELLE_H01_ALIEN_BASE.md",
  "docs/spee/SPEE_USCM_V174_NOYAU_CITYBUILDER_5M_65_STRUCTURES.md",
  "docs/spee/SPEE_USCM_V175_IA_ADAPTATIVE_ENNEMIS_ENVIRONNEMENTS_HOSTILES.md",
  "docs/spee/SPEE_USCM_V176_COOPERATION_ESCOUADE_ORDRES_TACTIQUES.md",
  "docs/spee/SPEE_USCM_V177_RECU_GATE_COMPLET_PREVIEW_3D.md",
  "docs/spee/SPEE_USCM_V178_PIPELINE_GLB_VEHICULES_ZEROG_HOMMAGES.md",
  "docs/spee/SPEE_USCM_V179_RECU_GATE_GLB_VEHICULES_HOMMAGES.md",
  "docs/spee/SPEE_USCM_V180_GLB15_CAMPAGNE_OPHIR_HOMMAGES_BIO_PONT.md",
  "docs/spee/SPEE_USCM_V181_RECU_GATE_V180_24_PARCOURS.md",
  "docs/spee/SPEE_USCM_V182_TEXTURES_PBR_OPHIR_CH08_GUERRE_AVP_LANCEUR.md",
  "docs/spee/SPEE_USCM_V183_RECU_GATE_V182_33_PARCOURS.md",
  "docs/spee/SPEE_USCM_V184_OPHIR_CH12_EXP21_GLB30_ECOLOGIE_ARCHIVES_ECON.md",
  "docs/spee/SPEE_USCM_V185_RECU_GATE_V184_43_PARCOURS.md",
  "docs/spee/SPEE_USCM_V186_LOYAUTES7_FACTIONS_INCIDENTS_MEDICAL_LOD_AUDIO3D_POP_CRT.md",
  "docs/spee/SPEE_USCM_V187_RECU_GATE_V186_TEST_ALL_QA.md",
  "docs/spee/SPEE_USCM_V188_STUDIO_1TO1_TRAQUEUR3D_INTERIEURS_ARSENAL_EXP21_MAIN.md",
  "docs/spee/SPEE_USCM_V189_RECU_GATE_V188_STUDIO_EXP21_MAIN.md",
  "docs/spee/SPEE_USCM_V190_SILHOUETTES10_RIGS_ESCOUADE3D_DETRESSE4P_MUTHUR_2X2.md",
  "docs/spee/SPEE_USCM_V191_RECU_GATE_V190_48_PARCOURS_2X2.md",
  "docs/spee/SPEE_USCM_V17_CREW_COMPANIONS.md",
  "docs/spee/SPEE_USCM_V18_RUNTIME_AUDIT.md",
  "docs/spee/SPEE_USCM_V19_ENGINE_PORT.md",
  "docs/spee/SPEE_USCM_V20_ENGINE_EVOLUTION.md",
  "docs/spee/SPEE_USCM_V21_FOUNDATION.md",
  "docs/spee/SPEE_USCM_V22_PERSISTENCE.md",
  "docs/spee/SPEE_USCM_V23_SPATIAL.md",
  "docs/spee/SPEE_USCM_V24_GALAXY.md",
  "docs/spee/SPEE_USCM_V25_TERRAIN.md",
  "docs/spee/SPEE_USCM_V26_STREAMING.md",
  "docs/spee/SPEE_USCM_V27_VISIBILITY.md",
  "docs/spee/SPEE_USCM_V28_RENDERER.md",
  "docs/spee/SPEE_USCM_V29_BROWSER.md",
  "docs/spee/SPEE_USCM_V30_MARINE.md",
  "docs/spee/SPEE_USCM_V31_COLLISION.md",
  "docs/spee/SPEE_USCM_V32_DECK.md",
  "docs/spee/SPEE_USCM_V33_BROWSER_DECK.md",
  "docs/spee/SPEE_USCM_V34_COMPARTMENTS.md",
  "docs/spee/SPEE_USCM_V35_ATMOSPHERE.md",
  "docs/spee/SPEE_USCM_V36_VITALS.md",
  "docs/spee/SPEE_USCM_V37_SQUAD.md",
  "docs/spee/SPEE_USCM_V38_NAVIGATION_AI.md",
  "docs/spee/SPEE_USCM_V39_XENO_AI.md",
  "docs/spee/SPEE_USCM_V40_HIVE.md",
  "docs/spee/SPEE_USCM_V41_COMBAT_RUNTIME.md",
  "docs/spee/SPEE_USCM_V42_INVENTORY.md",
  "docs/spee/SPEE_USCM_V43_CATALOG.md",
  "docs/spee/SPEE_USCM_V44_FLIGHT.md",
  "docs/spee/SPEE_USCM_V45_ATLAS.md",
  "docs/spee/SPEE_USCM_V46_WORLD_CLOCK.md",
  "docs/spee/SPEE_USCM_V47_ECONOMY.md",
  "docs/spee/SPEE_USCM_V48_CONSTRUCTION_RUNTIME.md",
  "docs/spee/SPEE_USCM_V49_VEHICLES_RUNTIME.md",
  "docs/spee/SPEE_USCM_V50_INTEGRATION.md",
  "docs/spee/SPEE_USCM_V53_SAVE.md",
  "docs/spee/SPEE_USCM_V54_MISSIONS_RUNTIME.md",
  "docs/spee/SPEE_USCM_V55_SCENARIO.md",
  "docs/spee/SPEE_USCM_V56_COLONY.md",
  "docs/spee/SPEE_USCM_V57_NORME_FIDELITE_AAA.md",
  "docs/spee/SPEE_USCM_V57_PROMPTS_A01_F01.md",
  "docs/spee/SPEE_USCM_V57_PROMPT_MAITRE.md",
  "docs/spee/SPEE_USCM_V57_TICKETS_CODEX.md",
  "docs/spee/SPEE_USCM_V58_PACK_01_ARCHITECTURE.md",
  "docs/spee/SPEE_USCM_V58_PACK_02_REFERENTIELS.md",
  "docs/spee/SPEE_USCM_V58_PACK_03_RENDER_AAA.md",
  "docs/spee/SPEE_USCM_V59_PACK_04_GALAXIE.md",
  "docs/spee/SPEE_USCM_V59_PACK_05_PLANETES.md",
  "docs/spee/SPEE_USCM_V59_PACK_06_ATMOSPHERES.md",
  "docs/spee/SPEE_USCM_V59_PACK_07_OCEANS.md",
  "docs/spee/SPEE_USCM_V60_PACK_08_VAISSEAUX.md",
  "docs/spee/SPEE_USCM_V60_PACK_09_VEHICULES.md",
  "docs/spee/SPEE_USCM_V60_PACK_10_PERSONNAGES.md",
  "docs/spee/SPEE_USCM_V60_PACK_11_ARMES_EQUIPEMENTS.md",
  "docs/spee/SPEE_USCM_V60_PACK_12_ANIMATIONS.md",
  "docs/spee/SPEE_USCM_V61_PACK_13_ESPECES.md",
  "docs/spee/SPEE_USCM_V61_PACK_14_IA.md",
  "docs/spee/SPEE_USCM_V61_PACK_15_RUCHES.md",
  "docs/spee/SPEE_USCM_V61_PACK_16_COLONIES.md",
  "docs/spee/SPEE_USCM_V62_PACK_17_CONSTRUCTION.md",
  "docs/spee/SPEE_USCM_V62_PACK_18_ECONOMIE.md",
  "docs/spee/SPEE_USCM_V62_PACK_19_FACTIONS.md",
  "docs/spee/SPEE_USCM_V62_PACK_20_CARRIERE_USCM.md",
  "docs/spee/SPEE_USCM_V63_PACK_21_ESCOUADES.md",
  "docs/spee/SPEE_USCM_V63_PACK_22_MISSIONS.md",
  "docs/spee/SPEE_USCM_V63_PACK_23_SURVIE.md",
  "docs/spee/SPEE_USCM_V63_PACK_24_INTERFACES.md",
  "docs/spee/SPEE_USCM_V63_PACK_25_AUDIO_VFX.md",
  "docs/spee/SPEE_USCM_V64_PACK_26_HISTORIQUE.md",
  "docs/spee/SPEE_USCM_V64_PACK_27_AVP.md",
  "docs/spee/SPEE_USCM_V64_PACK_28_PARITE_NMS.md",
  "docs/spee/SPEE_USCM_V64_PACK_29_PERSISTANCE.md",
  "docs/spee/SPEE_USCM_V64_PACK_30_QA.md",
  "docs/spee/SPEE_USCM_V65_LANCEMENT.md",
  "docs/spee/SPEE_USCM_V66_DEPENDANCES.md",
  "docs/spee/SPEE_USCM_V66_REGISTRE_LOT1.md",
  "docs/spee/SPEE_USCM_V66_REGISTRE_LOT2.md",
  "docs/spee/SPEE_USCM_V66_REGISTRE_LOT3.md",
  "docs/spee/SPEE_USCM_V67_LORE_AUDIT.md",
  "docs/spee/SPEE_USCM_V68_BIOLOGIE_1TO1.md",
  "docs/spee/SPEE_USCM_V69_FLOTTE_1TO1.md",
  "docs/spee/SPEE_USCM_V70_VEHICULES_1TO1.md",
  "docs/spee/SPEE_USCM_V71_EQUIPEMENTS_1TO1.md",
  "docs/spee/SPEE_USCM_V72_TECHNOLOGIES_1TO1.md",
  "docs/spee/SPEE_USCM_V73_PROPS_1TO1.md",
  "docs/spee/SPEE_USCM_V74_LIEUX_1TO1.md",
  "docs/spee/SPEE_USCM_V75_PERSONNAGES_1TO1.md",
  "docs/spee/SPEE_USCM_V76_FACTIONS_1TO1.md",
  "docs/spee/SPEE_USCM_V77_AUDIOVISUEL_1TO1.md",
  "docs/spee/SPEE_USCM_V78_REGISTRE_LORE.md",
  "docs/spee/SPEE_USCM_V79_DEPENDANCES_LORE.md",
  "docs/spee/SPEE_USCM_V80_COUVERTURE_MEDIAS.md",
  "docs/spee/SPEE_USCM_V81_INVENTAIRE_REEL.md",
  "docs/spee/SPEE_USCM_V82_PROMPTS_2D.md",
  "docs/spee/SPEE_USCM_V83_PROMPTS_3D.md",
  "docs/spee/SPEE_USCM_V84_PROMPTS_GAMEPLAY.md",
  "docs/spee/SPEE_USCM_V85_CERTIFICATION_AAA.md",
  "docs/spee/SPEE_USCM_V86_ORDONNANCEMENT.md",
  "docs/spee/SPEE_USCM_V87_SUPER_PROMPT.md",
  "docs/spee/SPEE_USCM_V88_PROMPTS_LOT1.md",
  "docs/spee/SPEE_USCM_V88_PROMPTS_LOT2.md",
  "docs/spee/SPEE_USCM_V88_PROMPTS_LOT3.md",
  "docs/spee/SPEE_USCM_V89_LIVRAISONS.md",
  "docs/spee/SPEE_USCM_V90_INDEX_CONSOLIDE.md",
  "docs/spee/SPEE_USCM_V91_PROMPTS_LORE_PARENTS.md",
  "docs/spee/SPEE_USCM_V92_PROMPTS_LORE_LOT1.md",
  "docs/spee/SPEE_USCM_V92_PROMPTS_LORE_LOT2.md",
  "docs/spee/SPEE_USCM_V92_PROMPTS_LORE_LOT3.md",
  "docs/spee/SPEE_USCM_V92_PROMPTS_LORE_LOT4.md",
  "docs/spee/SPEE_USCM_V92_PROMPTS_LORE_LOT5.md",
  "docs/spee/SPEE_USCM_V93_PROMPTS_RECHERCHE.md",
  "docs/spee/SPEE_USCM_V94_CONTRATS_2D.md",
  "docs/spee/SPEE_USCM_V95_CONTRATS_3D.md",
  "docs/spee/SPEE_USCM_V96_CONTRATS_GAMEPLAY.md",
  "docs/spee/SPEE_USCM_V97_CONTRATS_CERTIFICATION.md",
  "docs/spee/SPEE_USCM_V98_GRAPHE_ETENDU.md",
  "docs/spee/SPEE_USCM_V99_REGISTRE.json",
  "docs/spee/SPEE_USCM_V99_SUIVI.md",
  "scripts/audit-spee-h01-alien-base-v180.mjs",
  "scripts/audit-spee-main-readiness-v188.mjs",
  "scripts/compose-spee-2x2-review-sheets-v190.mjs",
  "scripts/export-spee-1to1-contact-sheets-v188.mjs",
  "scripts/generate-spee-1to1-review-sheet-v186.mjs",
  "scripts/verify-spee-adaptive-ai-v175.mjs",
  "scripts/verify-spee-arsenal-1to1-v188.mjs",
  "scripts/verify-spee-atlas-v45.mjs",
  "scripts/verify-spee-atmosphere-v35.mjs",
  "scripts/verify-spee-audio-synth-v176.mjs",
  "scripts/verify-spee-avp-optin-v182.mjs",
  "scripts/verify-spee-bio-lifecycle-v180.mjs",
  "scripts/verify-spee-bridge-2d-3d-v180.mjs",
  "scripts/verify-spee-campaign-ophir-v180.mjs",
  "scripts/verify-spee-cassette-textures-v182.mjs",
  "scripts/verify-spee-catalog-v43.mjs",
  "scripts/verify-spee-citybuilder-v174.mjs",
  "scripts/verify-spee-collision-v31.mjs",
  "scripts/verify-spee-colony-population-v186.mjs",
  "scripts/verify-spee-colony-v56.mjs",
  "scripts/verify-spee-combat-v41.mjs",
  "scripts/verify-spee-compartments-v34.mjs",
  "scripts/verify-spee-construction-v48.mjs",
  "scripts/verify-spee-deck-v32.mjs",
  "scripts/verify-spee-diegetic-terminal-v190.mjs",
  "scripts/verify-spee-diegetic-ui-v186.mjs",
  "scripts/verify-spee-distress-loop-v190.mjs",
  "scripts/verify-spee-economy-v47.mjs",
  "scripts/verify-spee-expeditions-3d-main-v188.mjs",
  "scripts/verify-spee-expeditions-v184.mjs",
  "scripts/verify-spee-field-gear-v170.mjs",
  "scripts/verify-spee-flight-v44.mjs",
  "scripts/verify-spee-foundation-v21.mjs",
  "scripts/verify-spee-frontier-war-v182.mjs",
  "scripts/verify-spee-galaxy-v24.mjs",
  "scripts/verify-spee-glb-builder-v178.mjs",
  "scripts/verify-spee-glb-loader-v180.mjs",
  "scripts/verify-spee-h01-audit-v180.mjs",
  "scripts/verify-spee-historical-archives-v184.mjs",
  "scripts/verify-spee-hive-v40.mjs",
  "scripts/verify-spee-homage-sites-v178.mjs",
  "scripts/verify-spee-hub-v171.mjs",
  "scripts/verify-spee-iconic-glb-rigs-v190.mjs",
  "scripts/verify-spee-inventory-v42.mjs",
  "scripts/verify-spee-ledger-v22.mjs",
  "scripts/verify-spee-lod-anim-audio3d-v186.mjs",
  "scripts/verify-spee-loyalty-factions-incidents-v186.mjs",
  "scripts/verify-spee-marine-v30.mjs",
  "scripts/verify-spee-medical-survival-v186.mjs",
  "scripts/verify-spee-missions-v54.mjs",
  "scripts/verify-spee-navigation-v38.mjs",
  "scripts/verify-spee-operation-save-v53.mjs",
  "scripts/verify-spee-operation-v50.mjs",
  "scripts/verify-spee-quests-v172.mjs",
  "scripts/verify-spee-renderer-v28.mjs",
  "scripts/verify-spee-review-contact-sheets-v188.mjs",
  "scripts/verify-spee-review-ledger-2x2-v190.mjs",
  "scripts/verify-spee-scenario-v55.mjs",
  "scripts/verify-spee-spatial-v23.mjs",
  "scripts/verify-spee-squad-3d-v190.mjs",
  "scripts/verify-spee-squad-tactics-v176.mjs",
  "scripts/verify-spee-squad-v37.mjs",
  "scripts/verify-spee-stalker-vents-3d-v188.mjs",
  "scripts/verify-spee-streaming-v26.mjs",
  "scripts/verify-spee-tactical-ecology-v184.mjs",
  "scripts/verify-spee-terrain-v25.mjs",
  "scripts/verify-spee-vehicle-interiors-v188.mjs",
  "scripts/verify-spee-vehicle-ops-v178.mjs",
  "scripts/verify-spee-vehicles-v49.mjs",
  "scripts/verify-spee-visibility-v27.mjs",
  "scripts/verify-spee-vitals-v36.mjs",
  "scripts/verify-spee-world-clock-v46.mjs",
  "scripts/verify-spee-xeno-ai-v39.mjs",
  "scripts/verify-spee-zero-g-acid-v178.mjs",
  "src/spee/core/arsenal-1to1.mjs",
  "src/spee/core/atlas.mjs",
  "src/spee/core/atmosphere.mjs",
  "src/spee/core/avp-optin.mjs",
  "src/spee/core/bio-lifecycle.mjs",
  "src/spee/core/bridge-2d-3d.mjs",
  "src/spee/core/campaign-ophir.mjs",
  "src/spee/core/catalog.mjs",
  "src/spee/core/citybuilder-catalog.mjs",
  "src/spee/core/collision.mjs",
  "src/spee/core/colony-population.mjs",
  "src/spee/core/combat.mjs",
  "src/spee/core/compartments.mjs",
  "src/spee/core/construction.mjs",
  "src/spee/core/diegetic-terminal.mjs",
  "src/spee/core/diegetic-ui.mjs",
  "src/spee/core/distress-loop.mjs",
  "src/spee/core/dynamic-incidents.mjs",
  "src/spee/core/economy.mjs",
  "src/spee/core/entities.mjs",
  "src/spee/core/expeditions.mjs",
  "src/spee/core/field-gear.mjs",
  "src/spee/core/flight.mjs",
  "src/spee/core/frontier-war.mjs",
  "src/spee/core/galaxy.mjs",
  "src/spee/core/glb-builder.mjs",
  "src/spee/core/historical-archives.mjs",
  "src/spee/core/hive.mjs",
  "src/spee/core/homage-sites.mjs",
  "src/spee/core/hub-vesta6.mjs",
  "src/spee/core/inventory.mjs",
  "src/spee/core/ledger-storage.mjs",
  "src/spee/core/marine.mjs",
  "src/spee/core/medical-survival.mjs",
  "src/spee/core/missions.mjs",
  "src/spee/core/navigation.mjs",
  "src/spee/core/operation-save.mjs",
  "src/spee/core/operation.mjs",
  "src/spee/core/quests.mjs",
  "src/spee/core/review-ledger.mjs",
  "src/spee/core/scenario.mjs",
  "src/spee/core/spatial.mjs",
  "src/spee/core/squad-3d-runtime.mjs",
  "src/spee/core/squad.mjs",
  "src/spee/core/state.mjs",
  "src/spee/core/streaming.mjs",
  "src/spee/core/tactical-ecology.mjs",
  "src/spee/core/terrain.mjs",
  "src/spee/core/vehicle-ops.mjs",
  "src/spee/core/vehicles.mjs",
  "src/spee/core/visibility.mjs",
  "src/spee/core/vitals.mjs",
  "src/spee/core/world-clock.mjs",
  "src/spee/core/xeno-ai.mjs",
  "src/spee/core/zero-g-acid.mjs",
  "src/spee/rendering/audio-synth.mjs",
  "src/spee/rendering/cassette-textures.mjs",
  "src/spee/rendering/colony-builder-view.mjs",
  "src/spee/rendering/colony-session.mjs",
  "src/spee/rendering/deck-session.mjs",
  "src/spee/rendering/deck-view.mjs",
  "src/spee/rendering/glb-loader.mjs",
  "src/spee/rendering/renderer.mjs",
  "src/spee/rendering/special-views.mjs",
  "tools/spee-preview/deck-main.mjs",
  "tools/spee-preview/deck.html",
  "tools/spee-preview/index.html",
  "tools/spee-preview/launcher-main.mjs",
  "tools/spee-preview/launcher.html",
  "tools/spee-preview/main.mjs",
  "tools/spee-preview/package.json",
  "tools/spee-preview/vite.config.mjs",
  "docs/spee/SPEE_USCM_V192_JEU_UNIFIE.md",
  "docs/spee/SPEE_USCM_V194_SERVICE.md",
  "scripts/verify-spee-game-v192.mjs",
  "scripts/verify-spee-service-v194.mjs",
  "src/spee/game/approach.mjs",
  "src/spee/game/autopilot.mjs",
  "src/spee/game/career.mjs",
  "src/spee/game/catalog.mjs",
  "src/spee/game/crew.mjs",
  "src/spee/game/field-sim.mjs",
  "src/spee/game/site.mjs",
  "src/spee/game/text.mjs",
  "src/spee/game/walker.mjs",
  "src/spee/game/wardrobe.mjs",
  "src/spee/game/service.mjs",
  "src/spee/rendering/figures.mjs",
  "src/spee/rendering/game-audio.mjs",
  "src/spee/rendering/game-view.mjs",
  "src/spee/rendering/post.mjs",
  "src/spee/rendering/site-view.mjs",
  "src/spee/rendering/surface-maps.mjs",
  "src/spee/rendering/approach-view.mjs",
  "src/spee/rendering/flora.mjs",
  "tools/spee-preview/game-main.mjs",
  "tools/spee-preview/game.html",
  "docs/spee/SPEE_USCM_V195_MODELES_REFERENCES.md",
  "scripts/verify-spee-models-v195.mjs",
  "src/spee/rendering/human-models.mjs",
  "src/spee/rendering/vehicle-interior.mjs",
  "src/spee/rendering/xeno-models.mjs",
  "src/spee/game/outposts.mjs",
  "scripts/verify-spee-outposts-v196.mjs",
  "scripts/verify-spee-xenos-v197.mjs",
  "scripts/verify-spee-hadley-v198.mjs",
  "docs/spee/SPEE_USCM_V196_AVANT_POSTES.md",
  "docs/spee/SPEE_USCM_V197_XENOMORPHES.md",
  "docs/spee/SPEE_USCM_V198_HADLEYS_HOPE.md",
  "src/spee/rendering/machine-models.mjs",
  "tools/spee-preview/models.mjs",
  "tools/spee-assets/README.md",
  "tools/spee-assets/build_apc.py",
  "tools/spee-assets/build_brood.py",
  "tools/spee-assets/build_colony.py",
  "tools/spee-assets/build_dropship.py",
  "tools/spee-assets/build_humans.py",
  "tools/spee-assets/build_interiors.py",
  "tools/spee-assets/build_loader_sentry.py",
  "tools/spee-assets/build_weapons.py",
  "tools/spee-assets/build_xeno.py",
  "tools/spee-assets/colony_parts.py",
  "tools/spee-assets/human_armor.py",
  "tools/spee-assets/human_base.py",
  "tools/spee-assets/human_cloth.py",
  "tools/spee-assets/human_dress.py",
  "tools/spee-assets/human_face_maps.py",
  "tools/spee-assets/human_head.py",
  "tools/spee-assets/human_kit.py",
  "tools/spee-assets/human_rig.py",
  "tools/spee-assets/lib.py",
  "tools/spee-assets/pack.mjs",
  "tools/spee-assets/weapon_parts.py",
  "tools/spee-assets/weapons_heavy.py",
  "tools/spee-assets/models/face-female-a.webp",
  "tools/spee-assets/models/face-female-b.webp",
  "tools/spee-assets/models/face-female-n.webp",
  "tools/spee-assets/models/face-male-a.webp",
  "tools/spee-assets/models/face-male-b.webp",
  "tools/spee-assets/models/face-male-n.webp",
  "tools/spee-assets/models/human-female.glb",
  "tools/spee-assets/models/human-male.glb",
  "tools/spee-assets/models/m240_incinerator.glb",
  "tools/spee-assets/models/m314_motion_tracker.glb",
  "tools/spee-assets/models/m37a2_shotgun.glb",
  "tools/spee-assets/models/m41a_pulse_rifle.glb",
  "tools/spee-assets/models/m4a3_service_pistol.glb",
  "tools/spee-assets/models/m56_harness.glb",
  "tools/spee-assets/models/m56_smartgun.glb",
  "tools/spee-assets/models/m577.glb",
  "tools/spee-assets/models/m83_sadar.glb",
  "tools/spee-assets/models/p5000.glb",
  "tools/spee-assets/models/ua571c.glb",
  "tools/spee-assets/models/ud4l.glb",
  "tools/spee-assets/models/vp70_pistol.glb",
  "tools/spee-assets/models/atmosphere_processor.glb",
  "tools/spee-assets/models/barrel.glb",
  "tools/spee-assets/models/bunk.glb",
  "tools/spee-assets/models/colony_corridor.glb",
  "tools/spee-assets/models/colony_door.glb",
  "tools/spee-assets/models/crate_uscm.glb",
  "tools/spee-assets/models/cryotube.glb",
  "tools/spee-assets/models/daihotai_tractor.glb",
  "tools/spee-assets/models/hh_garage.glb",
  "tools/spee-assets/models/hh_module.glb",
  "tools/spee-assets/models/hh_operations.glb",
  "tools/spee-assets/models/hh_tower.glb",
  "tools/spee-assets/models/hh_windbreak.glb",
  "tools/spee-assets/models/locker.glb",
  "tools/spee-assets/models/medlab_table.glb",
  "tools/spee-assets/models/medlab_tank.glb",
  "tools/spee-assets/models/mess_table.glb",
  "tools/spee-assets/models/ops_console.glb",
  "tools/spee-assets/models/ops_table.glb",
  "tools/spee-assets/models/weapon_rack.glb",
  "tools/spee-assets/models/xeno-chestburster.glb",
  "tools/spee-assets/models/xeno-drone.glb",
  "tools/spee-assets/models/xeno-facehugger.glb",
  "tools/spee-assets/models/xeno-ovomorph.glb",
  "tools/spee-assets/models/xeno-praetorian.glb",
  "tools/spee-assets/models/xeno-queen.glb",
  "tools/spee-assets/models/xeno-runner.glb",
  "tools/spee-assets/models/xeno-warrior.glb",
  "scripts/verify-spee-furniture-kit-v199.mjs",
  "tools/spee-assets/build_sulaco_rooms.py",
  "tools/spee-assets/models/sulaco_airlock.glb",
  "tools/spee-assets/models/sulaco_bay_door.glb",
  "tools/spee-assets/models/sulaco_bomb_lift.glb",
  "tools/spee-assets/models/sulaco_catwalk.glb",
  "tools/spee-assets/models/sulaco_chain_hoist.glb",
  "tools/spee-assets/models/sulaco_crate_bay.glb",
  "tools/spee-assets/models/sulaco_dropship_crane.glb",
  "tools/spee-assets/models/sulaco_floodlight.glb",
  "tools/spee-assets/models/sulaco_hangar_floor.glb",
  "tools/spee-assets/models/sulaco_hangar_wall.glb",
  "tools/spee-assets/models/sulaco_kiosk.glb",
  "tools/spee-assets/models/sulaco_missile_cart.glb",
  "tools/spee-assets/models/sulaco_missile_rack.glb",
  "tools/spee-assets/models/sulaco_plinth.glb",
  "tools/spee-assets/models/sulaco_power_cart.glb",
  "src/spee/game/marine-kit.mjs",
  "src/spee/rendering/marine-marks.mjs",
  "tools/spee-assets/build_hadley_film.py",
  "tools/spee-assets/build_hadley_props.py",
  "tools/spee-assets/build_processor.py",
  "tools/spee-assets/build_ships.py",
  "tools/spee-assets/build_ud4l_interior.py",
  "tools/spee-assets/build_vehicles_air.py",
  "tools/spee-assets/build_vehicles_colony.py",
  "tools/spee-assets/build_vehicles_uscm.py",
  "tools/spee-assets/human_field.py",
  "tools/spee-assets/models/admin_desk.glb",
  "tools/spee-assets/models/anvil_howitzer.glb",
  "tools/spee-assets/models/bar_counter.glb",
  "tools/spee-assets/models/bar_stool.glb",
  "tools/spee-assets/models/barricade.glb",
  "tools/spee-assets/models/bastion_tank.glb",
  "tools/spee-assets/models/beacon_lamp.glb",
  "tools/spee-assets/models/boiler.glb",
  "tools/spee-assets/models/burro_hauler.glb",
  "tools/spee-assets/models/cable_tray.glb",
  "tools/spee-assets/models/cairn_carrier.glb",
  "tools/spee-assets/models/catwalk.glb",
  "tools/spee-assets/models/ceiling_light.glb",
  "tools/spee-assets/models/child_trike.glb",
  "tools/spee-assets/models/coffee_machine.glb",
  "tools/spee-assets/models/desk_cluttered.glb",
  "tools/spee-assets/models/drawings_board.glb",
  "tools/spee-assets/models/dray_forklift.glb",
  "tools/spee-assets/models/extinguisher.glb",
  "tools/spee-assets/models/flood_mast.glb",
  "tools/spee-assets/models/floor_grating.glb",
  "tools/spee-assets/models/fuel_pump.glb",
  "tools/spee-assets/models/fuel_tank.glb",
  "tools/spee-assets/models/generator.glb",
  "tools/spee-assets/models/heron_excavator.glb",
  "tools/spee-assets/models/hh_sign.glb",
  "tools/spee-assets/models/hh_trike.glb",
  "tools/spee-assets/models/hydroponic_bay.glb",
  "tools/spee-assets/models/intercom.glb",
  "tools/spee-assets/models/med_bed.glb",
  "tools/spee-assets/models/med_cabinet.glb",
  "tools/spee-assets/models/med_scanner.glb",
  "tools/spee-assets/models/microscope.glb",
  "tools/spee-assets/models/mineral_pillar.glb",
  "tools/spee-assets/models/mineral_wall.glb",
  "tools/spee-assets/models/mole_drill.glb",
  "tools/spee-assets/models/mooring_bollard.glb",
  "tools/spee-assets/models/office_chair.glb",
  "tools/spee-assets/models/pad_marker.glb",
  "tools/spee-assets/models/petrel_gunship.glb",
  "tools/spee-assets/models/pipe_valve.glb",
  "tools/spee-assets/models/reaction_column.glb",
  "tools/spee-assets/models/school_desk.glb",
  "tools/spee-assets/models/screw_lift.glb",
  "tools/spee-assets/models/server_rack.glb",
  "tools/spee-assets/models/settlement_sign.glb",
  "tools/spee-assets/models/shaft_ladder.glb",
  "tools/spee-assets/models/shower_stall.glb",
  "tools/spee-assets/models/shrike_interceptor.glb",
  "tools/spee-assets/models/skerry_rover.glb",
  "tools/spee-assets/models/squall_launcher.glb",
  "tools/spee-assets/models/storage_rack.glb",
  "tools/spee-assets/models/stork_lifter.glb",
  "tools/spee-assets/models/tern_rover.glb",
  "tools/spee-assets/models/toy_set.glb",
  "tools/spee-assets/models/tube_exchanger.glb",
  "tools/spee-assets/models/ud4l_cockpit.glb",
  "tools/spee-assets/models/ud4l_hold.glb",
  "tools/spee-assets/models/uplink_dish.glb",
  "tools/spee-assets/models/uss_sulaco.glb",
  "tools/spee-assets/models/vehicle_gate.glb",
  "tools/spee-assets/models/vending_machine.glb",
  "tools/spee-assets/models/vent_duct.glb",
  "tools/spee-assets/models/wall_terminal.glb",
  "tools/spee-assets/models/washbasin.glb",
  "tools/spee-assets/models/welding_set.glb",
  "tools/spee-assets/models/workbench.glb",
  "tools/spee-assets/models/works_stair.glb",
  "tools/spee-assets/models/xeno-bigchap.glb",
  "tools/spee-assets/models/xeno-crusher.glb",
  "tools/spee-assets/models/xeno-neomorph.glb",
  "tools/spee-assets/models/xeno-predalien.glb",
  "tools/spee-assets/models/eev_type337.glb",
  "tools/spee-assets/models/narcissus.glb",
  "tools/spee-assets/models/sulaco_armory_bench.glb",
  "tools/spee-assets/models/sulaco_armory_cage.glb",
  "tools/spee-assets/models/sulaco_bridge_console.glb",
  "tools/spee-assets/models/sulaco_bridge_seat.glb",
  "tools/spee-assets/models/sulaco_briefing_bench.glb",
  "tools/spee-assets/models/sulaco_corridor.glb",
  "tools/spee-assets/models/sulaco_corridor_door.glb",
  "tools/spee-assets/models/sulaco_cryo_ceiling.glb",
  "tools/spee-assets/models/sulaco_cryo_wall.glb",
  "tools/spee-assets/models/sulaco_cryopod.glb",
  "tools/spee-assets/models/sulaco_deck_grate.glb",
  "tools/spee-assets/models/sulaco_food_wall.glb",
  "tools/spee-assets/models/sulaco_locker_bank.glb",
  "tools/spee-assets/models/sulaco_mess_counter.glb",
  "tools/spee-assets/models/sulaco_mess_panels.glb",
  "tools/spee-assets/models/sulaco_shower.glb",
  "tools/spee-assets/models/sulaco_wake_console.glb",
  "tools/spee-assets/models/uscss_nostromo.glb",
  "docs/spee/SPEE_USCM_V199_COLONIE_SULACO_NID_ARCHETYPES.md",
  "tools/spee-assets/build_hive.py",
  "tools/spee-assets/models/hive_arch.glb",
  "tools/spee-assets/models/hive_floor.glb",
  "tools/spee-assets/models/hive_roof.glb",
  "tools/spee-assets/models/hive_wall_a.glb",
  "tools/spee-assets/models/hive_wall_b.glb",
  "tools/spee-assets/models/nostromo_airlock_wall.glb",
  "tools/spee-assets/models/nostromo_bridge_console.glb",
  "tools/spee-assets/models/nostromo_bridge_port.glb",
  "tools/spee-assets/models/nostromo_corridor.glb",
  "tools/spee-assets/models/nostromo_cryo_hub.glb",
  "tools/spee-assets/models/nostromo_cryopod.glb",
  "tools/spee-assets/models/nostromo_ladder.glb",
  "tools/spee-assets/models/nostromo_maze_panel.glb",
  "tools/spee-assets/models/nostromo_mess_table.glb",
  "tools/spee-assets/models/nostromo_muthur.glb",
  "tools/spee-assets/models/nostromo_seat.glb",
  "tools/spee-assets/models/nostromo_wall_ribbed.glb",
  "docs/spee/SPEE_USCM_V200_LUMIERE_ATMOSPHERE.md",
  "scripts/verify-spee-light-v200.mjs",
  "src/spee/rendering/atmosphere.mjs",
  "src/spee/rendering/spray.mjs",
  "docs/spee/SPEE_USCM_V201_EXPLORATION_POSTES_MANETTE.md",
  "scripts/verify-spee-explore-v201.mjs",
  "src/spee/game/menu-pad.mjs",
  "src/spee/game/survey.mjs",
  "docs/spee/SPEE_USCM_V202_GESTES_REELS.md",
  "scripts/verify-spee-hands-v202.mjs",
  "src/spee/game/devices.mjs",
  "src/spee/rendering/devices-view.mjs",
  "docs/spee/SPEE_USCM_V203_VIE_A_BORD.md",
  "scripts/verify-spee-aboard-v203.mjs",
  "src/spee/game/aboard-plan.mjs",
  "src/spee/game/aboard.mjs",
  "src/spee/rendering/aboard-view.mjs",
  "docs/spee/SPEE_USCM_V204_BATIMENTS_LIEUX_FLOTTE.md",
  "scripts/verify-spee-fleet-v204.mjs",
  "scripts/verify-spee-places-v204.mjs",
  "src/spee/game/fleet.mjs",
  "src/spee/game/landmarks.mjs",
  "src/spee/rendering/landmarks-view.mjs",
  "src/spee/rendering/structures.mjs",
  "docs/spee/SPEE_USCM_V205_FIN_A_PIED.md",
  "scripts/verify-spee-epilogue-v205.mjs",
  "src/spee/game/epilogue.mjs",
  "docs/spee/SPEE_USCM_V206_GRAVITE.md",
  "scripts/verify-spee-gravity-v206.mjs",
  "docs/spee/SPEE_USCM_V207_ORDRES_SCAPHANDRES_TABLEAU.md",
  "scripts/verify-spee-grid-v207.mjs",
  "scripts/verify-spee-orders-v207.mjs",
  "docs/spee/SPEE_USCM_V208_NIDS_ENTRAINEMENT.md",
  "scripts/verify-spee-nests-v208.mjs",
  "src/spee/game/nests.mjs",
  "docs/spee/SPEE_USCM_V209_SALLE_OPERATIONS.md",
  "docs/spee/SPEE_USCM_V210_ENQUETE_EXTRACTION.md",
  "scripts/verify-spee-operations-v209.mjs",
  "scripts/verify-spee-traces-v210.mjs",
  "src/spee/game/traces.mjs",
  "docs/spee/SPEE_USCM_V211_VOL_ORBITAL.md",
  "docs/spee/SPEE_USCM_V212_TRAVERSEE.md",
  "scripts/verify-spee-orbit-v211.mjs",
  "src/spee/game/orbit.mjs",
  "src/spee/rendering/orbit-view.mjs",
  "docs/spee/SPEE_USCM_V213_TABLE_SOLSTICE.md",
  "scripts/verify-spee-town-v213.mjs",
  "docs/spee/SPEE_USCM_V214_SCAPHANDRE.md",
  "scripts/verify-spee-eva-v214.mjs",
  "src/spee/game/eva.mjs",
  "src/spee/rendering/eva-view.mjs",
  "docs/spee/SPEE_USCM_V215_PORT.md",
  "docs/spee/SPEE_USCM_V216_DESCENTE.md",
  "scripts/verify-spee-entry-v216.mjs",
  "scripts/verify-spee-port-v215.mjs",
  "src/spee/game/entry.mjs",
  "src/spee/game/port.mjs",
  "src/spee/rendering/entry-view.mjs",
  "docs/spee/SPEE_USCM_V223_TERRE.md",
  "scripts/verify-spee-sol-v223.mjs",
  "src/spee/game/earth-data.mjs",
  "src/spee/game/sol.mjs",
  "src/spee/rendering/globe-view.mjs",
  "tools/spee-assets/build_earth.py",
  "tools/spee-assets/earth/earth-data.png",
  "tools/spee-assets/earth/earth-day.webp",
  "tools/spee-assets/earth/earth-night.webp",
  "docs/spee/SPEE_USCM_V221_EPAVES.md",
  "docs/spee/SPEE_USCM_V222_CHANTIER.md",
  "scripts/verify-spee-wells-v221.mjs",
  "scripts/verify-spee-yard-v222.mjs",
  "src/spee/game/watch.mjs",
  "src/spee/game/wells.mjs",
  "src/spee/rendering/wells-view.mjs",
  "docs/spee/SPEE_USCM_V219_GUERRE.md",
  "scripts/verify-spee-war-v219.mjs",
  "src/spee/game/front-text.mjs",
  "src/spee/game/front.mjs",
  "src/spee/game/war-table.mjs",
  "src/spee/rendering/war-view.mjs",
  "docs/spee/SPEE_USCM_V220_COLONIE.md",
  "scripts/verify-spee-colony-v220.mjs",
  "src/spee/game/colony-yard.mjs",
  "src/spee/game/settlement.mjs",
  "src/spee/rendering/settlement-view.mjs",
  "docs/spee/SPEE_USCM_V217_VEHICULES.md",
  "scripts/verify-spee-vehicles-v217.mjs",
  "src/spee/game/vehicles.mjs",
  "src/spee/rendering/ride-bay.mjs",
  "src/spee/rendering/vehicle-view.mjs",
  "docs/spee/SPEE_USCM_V218_SURVIE.md",
  "scripts/verify-spee-survival-v218.mjs",
  "src/spee/game/infirmary.mjs",
  "src/spee/game/survival.mjs",
  "src/spee/rendering/infirmary-view.mjs",
  "src/spee/rendering/survival-view.mjs",
  "tools/spee-preview/colony-mode.mjs",
  "tools/spee-preview/survival-mode.mjs",
  "tools/spee-preview/vehicles-mode.mjs",
  "tools/spee-preview/war-mode.mjs",
  "docs/spee/SPEE_USCM_V224_TERRE_SOL.md",
  "scripts/verify-spee-earth-ground-v224.mjs",
  "src/spee/earth/shapes.mjs",
  "src/spee/earth/sources.mjs",
  "src/spee/earth/sun.mjs",
  "src/spee/earth/tiles.mjs",
  "src/spee/earth/walk.mjs",
  "src/spee/earth/zone.mjs",
  "src/spee/rendering/earth-maps.mjs",
  "src/spee/rendering/earth-view.mjs",
  "src/spee/earth/decks.mjs",
  "src/spee/earth/heights.mjs",
  "docs/spee/SPEE_USCM_V225_PONTS_RIVES_SIECLE.md",
  "scripts/verify-spee-earth-spans-v225.mjs",
  "src/spee/earth/century.mjs",
  "src/spee/earth/shore.mjs",
  "src/spee/rendering/earth-century.mjs",
  "src/spee/rendering/earth-decks.mjs",
  "docs/spee/SPEE_USCM_V225_HOUSE.md",
  "scripts/verify-spee-earth-house-v225.mjs",
  "src/spee/earth/archive.mjs",
  "src/spee/earth/heights-fit.mjs",
  "src/spee/earth/house-plan.mjs",
  "src/spee/earth/houses.mjs",
  "src/spee/earth/measured.mjs",
  "src/spee/earth/roofs.mjs",
  "src/spee/earth/street.mjs",
  "src/spee/rendering/earth-house.mjs",
  "src/spee/rendering/earth-interior.mjs",
  "src/spee/rendering/earth-street.mjs",
  "docs/spee/SPEE_USCM_V225_LIFE.md",
  "scripts/verify-spee-earth-life-v225.mjs",
  "src/spee/earth/drive.mjs",
  "src/spee/earth/lanes.mjs",
  "src/spee/earth/life.mjs",
  "src/spee/earth/movers.mjs",
  "src/spee/earth/people.mjs",
  "src/spee/earth/talk.mjs",
  "src/spee/earth/traffic.mjs",
  "src/spee/rendering/earth-audio.mjs",
  "src/spee/rendering/earth-life.mjs",
  "src/spee/rendering/earth-movers.mjs",
  "src/spee/rendering/earth-people.mjs",
  "src/spee/rendering/earth-vehicles.mjs",
  "docs/spee/SPEE_USCM_V225_STREAM.md",
  "scripts/verify-spee-earth-stream-v225.mjs",
  "src/spee/earth/jobs.mjs",
  "src/spee/earth/solids.mjs",
  "src/spee/earth/stream.mjs",
  "src/spee/rendering/earth-beacon.mjs",
  "src/spee/rendering/earth-sectors.mjs",
  "src/spee/rendering/earth-skin-worker.mjs",
]);
const SPEE_SOURCE_DIRS_V150 = new Set([
  "docs/spee/reviews-20261229",
  "tools",
  "docs/spee",
  "src/spee",
  "src/spee/core",
  "src/spee/game",
  "src/spee/earth",
  "src/spee/rendering",
  "tools/spee-preview",
  "tools/spee-assets",
  "tools/spee-assets/earth",
  "tools/spee-assets/models"
]);
export function isPublicDistributionPathV86(path, { directory = false, built = false } = {}) {
  const admissionV253 = publicReferenceActionAdmissionV253(path, { directory, built });
  if (admissionV253 !== null) return admissionV253;
  const productionAdmissionV252 = publicReferenceProductionPathAdmissionV252(path, { directory, built });
  if (productionAdmissionV252 !== null) return productionAdmissionV252;
  const referenceAdmissionV251 = publicXenoReferencePathAdmissionV251(path, { directory, built });
  if (referenceAdmissionV251 !== null) return referenceAdmissionV251;
  if (['scripts/build-common-launcher.mjs','scripts/common-game-dev.mjs','scripts/verify-common-launcher.mjs'].includes(path)) return !built && !directory;
  if (['.fidelity','.fidelity/subjects','.fidelity/subjects/derelict-hull','.fidelity/subjects/derelict-hull/revisions'].includes(path)) return !built && directory;
  if (['.fidelity/subjects/derelict-hull/README.md','.fidelity/subjects/derelict-hull/revisions/001-reference-baseline.json','.fidelity/subjects/derelict-hull/revisions/002-raised-asymmetric-heads.json'].includes(path)) return !built && !directory;
  if ([".fidelity/subjects/hadley-rpg", ".fidelity/subjects/hadley-rpg/revisions", ".fidelity/subjects/derelict-rpg", ".fidelity/subjects/derelict-rpg/revisions", "docs/spee/reviews-variants"].includes(path)) return !built && directory;
  if ([".fidelity/subjects/hadley-rpg/README.md", ".fidelity/subjects/hadley-rpg/revisions/001-reference-baseline.json", ".fidelity/subjects/hadley-rpg/revisions/002-integrated-plan.json", ".fidelity/subjects/hadley-rpg/revisions/003-native-routing-and-roof.json", ".fidelity/subjects/derelict-rpg/README.md", ".fidelity/subjects/derelict-rpg/revisions/001-reference-baseline.json", ".fidelity/subjects/derelict-rpg/revisions/002-integrated-plan.json", ".fidelity/subjects/derelict-rpg/revisions/003-native-routing-and-roof.json", "docs/spee/reviews-variants/browser.json", "docs/spee/reviews-variants/hadley-approach.jpg", "docs/spee/reviews-variants/hadley-command.jpg", "docs/spee/reviews-variants/derelict-low.jpg"].includes(path)) return !built && !directory;
  if (path === '.fidelity' || path.startsWith('.fidelity/')) return false;
  if (["docs/spee/SPEE_USCM_VARIANTES_FILMS_RPG.md", "src/spee/game/scenario-variants.mjs", "src/spee/game/hadley-rpg-plan.mjs", "src/spee/game/authored-plan.mjs", "src/spee/game/hadley-rpg-site.mjs", "src/spee/game/derelict-rpg-site.mjs", "src/spee/rendering/deck-clip-view.mjs", "src/spee/rendering/rpg-floor-view.mjs", "scripts/verify-spee-scenario-variants.mjs", "scripts/verify-spee-hadley-rpg.mjs", "scripts/verify-spee-derelict-rpg.mjs", "tools/spee-preview/verify-rpg-deck-clip.mjs", "tools/spee-preview/verify-rpg-floor-view.mjs", "tools/spee-preview/verify-scenario-variants-browser.mjs"].includes(path)) return !built && !directory;
  if (['src/spee/rendering/sentry-command-view.mjs','src/spee/game/derelict-hull-envelope.mjs','scripts/verify-spee-sentry-command.mjs','scripts/verify-spee-existing-level-traversal.mjs','scripts/verify-spee-derelict-hull-envelope.mjs','tools/spee-assets/derelict_hull_form.py','tools/spee-preview/verify-existing-levels-browser.mjs'].includes(path)) return !built && !directory;
  if (path === 'tantalus' || path === 'uscm' || path === 'uscm/assets') return built && directory;
  if (path === 'tantalus/index.html' || path === 'uscm/game.html' || path === 'uscm/index.html' || path === 'uscm/release.json') return built && !directory;
  if (/^uscm\/assets\/watch-(?:alden3|koury|deshmukh)-[a-zA-Z0-9_-]{8}\.mp3$/.test(path)) return built && !directory;
  if (/^uscm\/assets\/[a-zA-Z0-9_-]+\.(?:js|css|glb|png|jpg|webp|bin)$/.test(path)) return built && !directory;
  if (['tools/spee-preview/field-equipment.mjs','scripts/verify-spee-field-equipment.mjs','tools/spee-preview/verify-uscm-lv426-browser.mjs','scripts/verify-spee-lv426-sites.mjs','scripts/verify-spee-smartgun-sentry-operations.mjs','tools/spee-assets/build_derelict.py','tools/spee-assets/models/derelict_arch.glb','tools/spee-assets/models/derelict_pilot.glb','tools/spee-assets/models/derelict_hull.glb','tools/spee-assets/models/derelict_wall.glb'].includes(path)) return !built && !directory;
  if (['src/spee/game/dropship-cargo.mjs','scripts/verify-spee-dropship-cargo.mjs','scripts/verify-spee-cargo-field.mjs','src/spee/rendering/dropship-cargo-view.mjs','tools/spee-preview/verify-dropship-cargo-view.mjs','tools/spee-preview/cargo-mode.mjs','tools/spee-preview/verify-cargo-mode.mjs','tools/spee-preview/verify-dropship-loading-browser.mjs','tools/spee-assets/build_m56_hms.py','tools/spee-assets/models/m56_hms.glb','src/spee/rendering/smartgun-hms-view.mjs'].includes(path)) return !built && !directory;
  if (['docs/spee/reviews-20261230/dropship-loading-browser.json','docs/spee/reviews-20261230/lv426-browser.json','docs/spee/reviews-20261230/production-portal.json'].includes(path)) return !built && !directory;
  if (path === 'docs/spee/reviews-20261230') return !built && directory;
  if (['launcher.png','lv426-sentry.png','derelict-exterior.jpg','derelict-pilot.jpg','m56-reload-fps.jpg','m56-reload-tps.jpg','cargo-staging.jpg','cargo-loading.jpg','cargo-secured.jpg','cargo-terrain.jpg'].some(name=>path === 'docs/spee/reviews-20261230/'+name)) return !built && !directory;
  if (SPEE_SOURCE_FILES_V150.has(path)) return !built && !directory;
  if (SPEE_SOURCE_DIRS_V150.has(path)) return !built && directory;
  if (typeof path === 'string' && /^(?:docs\/spee\/|src\/spee\/|tools\/spee-(?:preview|assets)\/|scripts\/verify-spee-)/.test(path)) return false;

  if(path === 'scripts/verify-bibles-continuation-pass7-20261203.mjs')return !directory && !built;
  if (path === 'docs/development/BIBLES_CONTINUATION_20261202.json'
    || path === 'docs/development/BIBLES_CONTINUATION_PASS2_20261202.json'
    || path === 'docs/development/QZ17_DOSSIER_ILLUSTRATIONS_20261202.json'
    || path === 'docs/development/QZ17_DOSSIER_ILLUSTRATIONS_V189_20261202.json'
    || path === 'docs/development/BIBLES_CONTINUATION_PASS4_20261203.json'
    || path === 'docs/development/BIBLES_CONTINUATION_PASS5_20261203.json'
    || path === 'docs/development/BIBLES_CONTINUATION_PASS6_20261203.json'
    || path === 'docs/development/BIBLES_CONTINUATION_PASS7_20261203.json'
    || path === 'docs/development/CONFRONTATION_ART_V192_PASS7_20261203.json'
    || path === 'docs/development/VOYAGE_NAVIGATION_V192_PASS7_20261203.json'
    || path === 'docs/development/VOYAGE_CANOPY_V191_PASS6_20261203.json'
    || path === 'docs/development/COSTUMES_V184.json'
    || path === 'docs/development/COSTUMES_V185.json'
    || path === 'docs/development/COSTUMES_V186.json'
    || path === 'docs/development/VOYAGE_ART_V190_PASS5_20261203.json'
    || path === 'docs/development/BIBLES_CONTINUATION_PASS3_20261202.json') return !directory && !built;
  const dossierArtAdmissionV189 = publicStoryDossierArtPathAdmissionV189(path, { directory });
  if (dossierArtAdmissionV189 !== null) return dossierArtAdmissionV189;
  const dossierArtAdmissionV188 = publicStoryDossierArtPathAdmissionV188(path, { directory });
  if (dossierArtAdmissionV188 !== null) return dossierArtAdmissionV188;
  if (typeof path === 'string') {
    const archiveAdmission = publicChatgptArchiveAdmission20261202(path, { directory, built });
    if (archiveAdmission !== null) return archiveAdmission;
  }
  const expeditionVoiceAdmission = expeditionVoicePathAdmission20261206(path, { directory, built });
  if (expeditionVoiceAdmission !== null) return expeditionVoiceAdmission;
  // Owner decision 2026-12-06 (RM-5-b-3): the expeditions' English copies and their tooling (exact paths).
  const expeditionEnglishAdmission = expeditionEnglishPathAdmission20261206(path, { directory, built });
  if (expeditionEnglishAdmission !== null) return expeditionEnglishAdmission;
  // Owner decision 2026-12-06 (RM-5-b-4): the site icon every page without an icon link falls back to.
  const assistantSkillsAdmission = assistantSkillsPathAdmission20261222(path, { directory, built });
  if (assistantSkillsAdmission !== null) return assistantSkillsAdmission;
  const siteIconAdmission = siteIconPathAdmission20261206(path, { directory, built });
  if (siteIconAdmission !== null) return siteIconAdmission;
  const merAdmission = merDesChagrinsPathAdmission20261125(path, { directory, built });
  if (merAdmission !== null) return merAdmission;
  if (AVP_REFERENCE_SOURCE_DIRECTORIES_V002.has(path)) return !built && directory;
  if (typeof path === 'string' && [...AVP_REFERENCE_SOURCE_DIRECTORIES_V002].some(root => path.startsWith(root + '/')))
    return !built && !directory && AVP_REFERENCE_SOURCE_FILES_V002.has(path);
  if (AVP_PRODUCTION_SOURCE_DIRECTORIES_20261126.has(path)) return !built && directory;
  if (typeof path === 'string' && [...AVP_PRODUCTION_SOURCE_DIRECTORIES_20261126].some(root => path.startsWith(root + '/')))
    return !built && !directory && AVP_PRODUCTION_SOURCE_FILES_20261126.has(path);
  const covenantAdmission = publicCovenantPathAdmissionV011(path, { directory, built });
  if (covenantAdmission !== null) return covenantAdmission;
  const fiorinaSpriteAdmission = publicFiorinaSpritePathAdmissionV115(path, { directory, built });
  if (fiorinaSpriteAdmission !== null) return fiorinaSpriteAdmission;
  const isolationAdmission = publicAlienIsolationDlcPathAdmission(path, { directory, built });
  if (isolationAdmission !== null) return isolationAdmission;
  const aliens1986Admission = publicAliens1986DlcPathAdmission(path, { directory, built });
  if (aliens1986Admission !== null) return aliens1986Admission;
  const avpAdmission = avpPathAdmission(path, { directory, built });
  if (avpAdmission !== null) return avpAdmission;
  if (FIORINA_INTEGRATION_SOURCE_ONLY_V114.has(path)) return !built;
  const chronicleAdmission = horsDesOmbresPathAdmissionV010(path, { directory, built });
  if (chronicleAdmission !== null) return chronicleAdmission;
  const recoveryAdmission = projectRecoveryPathAdmission20261116(path, { directory, built });
  if (recoveryAdmission !== null) return recoveryAdmission;
  if (typeof path !== 'string' || !path || path.includes('\\') || path.startsWith('/')) return false;
  const earthAdmission = publicEarthDlcPathAdmissionV12(path, { directory, built });
  if (earthAdmission !== null) return earthAdmission;
  const riverAdmission = riverOfPainPathAdmission(path, { directory, built });
  if (riverAdmission !== null) return riverAdmission;
  // Alien: Blackout v0.7 recovery: exact source-only records; since 2026-12-06 (RM-7) a build ships exactly the
  // playable page and its return frame (additive successor module, the 2026-11-25 module keeps its published bytes).
  const blackoutAdmission = publicAlienBlackoutPathAdmission20261206(path, { directory, built });
  if (blackoutAdmission !== null) return blackoutAdmission;
  const chatgptArchiveAdmission = publicChatgptArchivePathAdmission20261202(path, { directory, built });
  if (chatgptArchiveAdmission !== null) return chatgptArchiveAdmission;
  if (TANTALUS_XENO_MERGE_SOURCE_ONLY_V188.has(path)) return !built;
  if (XENO_TRIALS_PORT_SOURCE_ONLY_V250.has(path)) return !built && !directory;
  const xenoTrialsPortAssetAdmissionV250Result = xenoTrialsPortAssetAdmissionV250(path, { directory });
  if (xenoTrialsPortAssetAdmissionV250Result !== null) return xenoTrialsPortAssetAdmissionV250Result;
  if (XENO_PRODUCTION_SOURCE_ONLY_V206.has(path)) return !built;
  const productionAdmissionV206 = publicXenoProductionPathAdmissionV206(path, { directory, built });
  if (productionAdmissionV206 !== null) return productionAdmissionV206;
  if (XENO_VISUAL_SOURCE_ONLY_V205.has(path)) return !built;
  const visualAdmissionV205 = publicXenoVisualPathAdmissionV205(path, { directory, built });
  if (visualAdmissionV205 !== null) return visualAdmissionV205;
  if (XENO_PRIORITIES_SOURCE_ONLY_V204.has(path)) return !built;
  if (XENO_PRIORITIES_SOURCE_ONLY_V203.has(path)) return !built;
  if (XENO_PRIORITIES_SOURCE_ONLY_V202.has(path)) return !built;
  if (XENO_PRIORITIES_SOURCE_ONLY_V201.has(path)) return !built;
  if (XENO_SUPERS_SOURCE_ONLY_V200.has(path)) return !built;
  if (XENO_PRIORITIES_SOURCE_ONLY_V199.has(path)) return !built;
  if (XENO_PRIORITY_STAGES_SOURCE_ONLY_V198.has(path)) return !built;
  if (XENO_PRIORITIES_SOURCE_ONLY_V197.has(path)) return !built;
  if (XENO_REFERENCED_STAGE_SOURCE_ONLY_V196.has(path)) return !built;
  if (XENO_STAGE_CLASSIFICATION_SOURCE_ONLY_V195.has(path)) return !built;
  if (XENO_ICONIC_STAGE_SOURCE_ONLY_V194.has(path)) return !built;
  if (XENO_ORIGINAL_ARENA_SOURCE_ONLY_V193.has(path)) return !built;
  if (V179_SOURCE_ONLY_SCRIPTS.has(path)) return !built;
  if (XENO_COMPLETION_SOURCE_ONLY_V186.has(path)) return !built;
  if (XENO_OPERATIONS_SOURCE_ONLY_V188.has(path)) return !built;
  if (XENO_ARBITER_SOURCE_ONLY_V191.has(path)) return !built;
  if (XENO_ARBITER_SOURCE_ONLY_V190.has(path)) return !built;
  if (XENO_ANIMATION_SOURCE_ONLY_V189.has(path)) return !built;
  if (!built && FORGE_TOOLING_V140.has(path)) return true;
  // Built distribution: one hidden top-level directory with exactly the developer tool files
  // (scripts/verify-release-artifact-v143.mjs checks there is a single one and its fingerprint).
  if (built) {
    const [devDirectory, devFile, ...devRest] = path.split('/');
    if (isDevToolsPublicPathV188(devDirectory) && !PRIVATE_SEGMENT.test(devDirectory))
      return devFile === undefined ? directory : !directory && devRest.length === 0 && DEV_TOOLS_FILES_V188.includes(devFile);
  }
  if (!built && AI_TOOLS_ADOPTED_V188.has(path)) return true;
  if (FORGE_STYLES_V140.has(path)) return true;
  const segments = path.split('/');
  if (segments.some(part => !part || part === '.' || part === '..' || PRIVATE_SEGMENT.test(part))) return false;
  const priorityAdmissionV204 = publicXenoPriorityPathAdmissionV204(path, { directory });
  if (priorityAdmissionV204 !== null) return priorityAdmissionV204;
  const priorityAdmissionV203 = publicXenoPriorityPathAdmissionV203(path, { directory });
  if (priorityAdmissionV203 !== null) return priorityAdmissionV203;
  const priorityAdmissionV202 = publicXenoPriorityPathAdmissionV202(path, { directory });
  if (priorityAdmissionV202 !== null) return priorityAdmissionV202;
  const priorityAdmissionV201 = publicXenoPriorityPathAdmissionV201(path, { directory });
  if (priorityAdmissionV201 !== null) return priorityAdmissionV201;
  const superAdmissionV200 = publicXenoSuperPathAdmissionV200(path, { directory });
  if (superAdmissionV200 !== null) return superAdmissionV200;
  const actionAdmissionV199 = publicXenoActionPathAdmissionV199(path, { directory });
  if (actionAdmissionV199 !== null) return actionAdmissionV199;
  const spriteAdmissionV197 = publicXenoSpritePathAdmissionV197(path, { directory });
  if (spriteAdmissionV197 !== null) return spriteAdmissionV197;
  const spriteAdmissionV191 = publicXenoSpritePathAdmissionV191(path, { directory });
  if (spriteAdmissionV191 !== null) return spriteAdmissionV191;
  const priorityStageAdmissionV198 = publicXenoPriorityStagePathAdmissionV198(path, { directory });
  if (priorityStageAdmissionV198 !== null) return priorityStageAdmissionV198;
  const referencedStageAdmissionV196 = publicXenoReferencedStagePathAdmissionV196(path, { directory });
  if (referencedStageAdmissionV196 !== null) return referencedStageAdmissionV196;
  const iconicStageAdmissionV194 = publicXenoIconicStagePathAdmissionV194(path, { directory });
  if (iconicStageAdmissionV194 !== null) return iconicStageAdmissionV194;
  const originalArenaAdmissionV193 = publicXenoOriginalArenaPathAdmissionV193(path, { directory });
  if (originalArenaAdmissionV193 !== null) return originalArenaAdmissionV193;
  const franchiseAdmissionV192 = publicXenoFranchiseStagePathAdmissionV192(path, { directory });
  if (franchiseAdmissionV192 !== null) return franchiseAdmissionV192;
  const arbiterAdmissionV190 = publicArbiterPathAdmissionV190(path, { directory });
  if (arbiterAdmissionV190 !== null) return arbiterAdmissionV190;
  const costumeAdmissionV183 = publicCostumePathAdmissionV183(path, { directory });
  if (costumeAdmissionV183 !== null) return costumeAdmissionV183;
  const voyageNavigationAdmissionV192 = publicVoyageNavigationPathAdmissionV192(path, { directory, built });
  if (voyageNavigationAdmissionV192 !== null) return voyageNavigationAdmissionV192;
  const confrontationArtAdmissionV192 = publicConfrontationArtPathAdmissionV192(path, { directory, built });
  if (confrontationArtAdmissionV192 !== null) return confrontationArtAdmissionV192;
  const voyageCanopyAdmissionV191 = publicVoyageCanopyPathAdmissionV191(path, { directory });
  if (voyageCanopyAdmissionV191 !== null) return voyageCanopyAdmissionV191;
  const voyageArtAdmissionV190 = publicVoyageArtPathAdmissionV190(path, { directory });
  if (voyageArtAdmissionV190 !== null) return voyageArtAdmissionV190;
  const costumeAdmissionV184 = publicCostumePathAdmissionV184(path, { directory });
  if (costumeAdmissionV184 !== null) return costumeAdmissionV184;
  const costumeAdmissionV185 = publicCostumePathAdmissionV185(path, { directory, built });
  if (costumeAdmissionV185 !== null) return costumeAdmissionV185;
  const costumeAdmissionV186 = publicCostumePathAdmissionV186(path, { directory, built });
  if (costumeAdmissionV186 !== null) return costumeAdmissionV186;
  const costumeAdmissionV182 = publicCostumePathAdmissionV182(path, { directory });
  if (costumeAdmissionV182 !== null) return costumeAdmissionV182;
  const costumeAdmissionV181 = publicCostumePathAdmissionV181(path, { directory });
  if (costumeAdmissionV181 !== null) return costumeAdmissionV181;
  const costumeAdmissionV180 = publicCostumePathAdmissionV180(path, { directory });
  if (costumeAdmissionV180 !== null) return costumeAdmissionV180;
  const costumeAdmissionV165 = publicCostumePathAdmissionV165(path, { directory });
  if (costumeAdmissionV165 !== null) return costumeAdmissionV165;
  const xenoSpriteAdmissionV189 = publicXenoSpritePathAdmissionV189(path, { directory });
  if (xenoSpriteAdmissionV189 !== null) return xenoSpriteAdmissionV189;
  const xenoSpriteAdmissionV188 = publicXenoSpritePathAdmissionV188(path, { directory });
  if (xenoSpriteAdmissionV188 !== null) return xenoSpriteAdmissionV188;
  const campaignAdmissionV180 = publicCampaignArtPathAdmissionV180(path, { directory });
  if (campaignAdmissionV180 !== null) return campaignAdmissionV180;
  const v163Admission = publicReleasePathAdmissionV163(path, { directory });
  if (v163Admission !== null) return v163Admission;
  const v123Admission = publicReleasePathAdmissionV123(path, { directory });
  if (v123Admission !== null) return v123Admission;
  const v122Admission = publicReleasePathAdmissionV122(path, { directory });
  if (v122Admission !== null) return v122Admission;
  const v121Admission = publicReleasePathAdmissionV121(path, { directory });
  if (v121Admission !== null) return v121Admission;
  const v120Admission = publicReleasePathAdmissionV120(path, { directory });
  if (v120Admission !== null) return v120Admission;
  const v119Admission = publicReleasePathAdmissionV119(path, { directory });
  if (v119Admission !== null) return v119Admission;
  // V141 adds one reviewed original torso atlas, not an open candidate folder.
  if (path === 'assets/openai/sprites/player/v141') return directory;
  if (path.startsWith('assets/openai/sprites/player/v141/')) return !directory
    && path === 'assets/openai/sprites/player/v141/hudson-torso-candidate-v141.png';
  if (directory) {
    if (segments.length === 1) return ['src', 'scripts', 'assets'].includes(path);
    return segments[0] === 'assets' && segments.every(part => !part.startsWith('.') && !PRIVATE_FILENAME.test(part));
  }
  if (segments.length === 1) return ROOT_FILES.has(path) || built && path === 'build-info.json';
  if (segments[0] === 'src') return ['src/ship-port-v87.css', 'src/refuge-v87.css'].includes(path) || segments.length === 2 && /^[a-z0-9][a-z0-9-]*\.js$/i.test(segments[1]);
  if (segments[0] === 'scripts') return segments.length === 2 && SCRIPT_FILES.has(segments[1]);
  if (path === 'assets/audio/manifest.json' || AUDIO_FILES.has(path)) return true;
  if (USER_REFERENCE_JPG_PATHS_V100.has(path)) return true;
  return segments[0] === 'assets' && segments.every(part => !part.startsWith('.') && !PRIVATE_FILENAME.test(part))
    && /\.(?:png|webp)$/i.test(path);
}

export function isPublicDistributionTextV86(text) {
  return typeof text === 'string' && PRIVATE_TEXT.every(pattern => !pattern.test(text));
}

const BIBLES_SOURCE_METADATA_20261202 = new Map([
  ['docs/development/QZ17_DOSSIER_ILLUSTRATIONS_V189_20261202.json', '00222a5abdfb582811341f95f5bac6bdb05fec38b230956efff12d084a54bc26'],
  ['dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json', '4fd7858e8ebbc33487998fb53fb18ef58b42c3cee7bbfdb4e14c950d7ec36e78'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html', '44203027506d409273f49548793349922d6d3b57ef542bca67f5db68287f2e73'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json', 'e2dbe6869dff18f4f98753ca3d2531a3145d1f2fce7d058cfde69f3761817c59'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/EDITORIAL_NOTES.json', '11ec53b29cf8bdec71af9758a0f8ca64e88f6c00fcd8cd02872c02c9f692c2ca'],
  ['docs/development/QZ17_DOSSIER_ILLUSTRATIONS_20261202.json', '6ad9e702bca70c8a1ebf665c6ba786361af8d96635ff856feb2d08e82eba5cf7'],
  ['docs/development/aliens-1986-sprites-v124/generation-ledger.json',
    '1a0ec1e80ca4cce4ef91473ea790c7542eb78c1bd38a4d6df2eec38cc86a0216']
]);

const BIBLES_SOURCE_METADATA_PASS4_20261203 = new Map([
  ['dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json', '740aa2d13e36cb3f4a97a460daad23b2990277e96e2070f295cb7fc557c25251'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html', '88576ca6ab41b2ac427c171049374f987f25d701b1c6fffa25c5b7197c6e2e13'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json', '35d88ec53a5f655148966d81b3b7eb99708c975c92da3579f26a36e973f25253']
]);

const BIBLES_SOURCE_METADATA_PASS5_20261203 = new Map([
  ['dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json', 'cad66927f749d859af740182505e1ce3c162f2e7ab15bb66c1d6e7b547daf15c'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html', '6fe366b2b21f04b49a8642c935ba2ad10e950de45ec109d53b28fb19838d3158'],
  ['dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json', '1c84d255c3e7278b2a2d9f6b875147c32f529e2ea88305a1d0e86dc352955aad'],
]);

const BIBLES_SOURCE_METADATA_PASS6_20261203 = new Map([
  ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "2c1c3cc6b3a9e3cc9d6dbc9f1f53f8f9e1fb6eb32dc509404ce19de31d984be9"],
  ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "1b9a5792cb64b2762633abca0c8f25654314b446c9080eac52943e7d9e79c3b1"],
  ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "1f90764dd5acd2244cc35dc4e7446f36e47466d1b64ad4910034833bdbdc86db"],
]);

const BIBLES_SOURCE_METADATA_PASS7_20261203 = new Map([
  ["dlc/fleuve-de-la-douleur/visual-v1/GENERATION_LOG.json", "06683a82cbfd031c5b4d80ac191153a9922ef84f4abafb5e1b73cdb60a9ff4db"],
  ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.html", "c26168ee2c48c56fc04eeb2c3f33530d4e06e9f193a3f5194bda0f8063eb8d89"],
  ["dlc/fleuve-de-la-douleur/visual-v1/bible/BIBLE_FLEUVE_DOULEUR.json", "ec2b748cdbf13e3fbee8538c181bdb414ab13ce208158fba946c99f7b324ff14"],
]);

export async function verifyPublicReleaseV86(root = process.cwd(), { built = basename(resolve(root)) === 'dist' } = {}) {
  const validation = validateContent();
  assert.equal(validation.ok, true, `Gameplay registry invalid: ${validation.failures.join(', ')}`);
  assert.equal(RELEASE.releaseVersion, APP_RELEASE_V143.version);
  assert.equal(APP_RELEASE_V143.saveSchema, 52, 'Release version must not change the save format.');
  assert.equal((await lstat(resolve(root))).isSymbolicLink(), false, 'Distribution root must not be a symbolic link.');
  let files = 0, assets = 0, userReferenceJpgs = 0;
  async function walk(directory, prefix = '') {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = prefix + entry.name;
      assert.equal(entry.isSymbolicLink(), false, `Unexpected symbolic link: ${path}`);
      if (!prefix && ROOT_IGNORES.has(entry.name)) continue;
      // The separately installed development bundler is never part of a player release.
      if (!built && path === 'tools/spee-preview/node_modules') continue;
      assert.equal(isPublicDistributionPathV86(path, { directory: entry.isDirectory(), built }), true, `Unapproved distribution path: ${path}`);
      if (entry.isDirectory()) { await walk(join(directory, entry.name), path + '/'); continue; }
      assert.equal(entry.isFile(), true, `Unsupported filesystem entry: ${path}`);
      files++; if (path.startsWith('assets/')) assets++;
      if (USER_REFERENCE_JPG_PATHS_V100.has(path)) userReferenceJpgs++;
      if (!built && chatgptArchiveFile20261202(path)) {
        const bytes = await readFile(join(directory, entry.name));
        assert.equal(reviewedChatgptArchive20261202(path, bytes), true, 'Changed historical archive: ' + path);
        continue;
      }
      // Exact historical DLC records are preserved as sources, never runtime.
      // Their complete pinned inventories are checked after this path scan.
      if (!built && isMerDesChagrinsSourceOnly20261125(path)) continue;
      const recoveredAliens1986 = !built && (aliens1986RecoveryFile(path) || alienIsolationRecoveryFile(path)
        || recoveredDlcArchivePin20261126(path));
      if (recoveredAliens1986) {
        // Original QA receipts retain historical machine paths. The independently
        // pinned inventory permits only these exact bytes, outside every build.
        const bytes = await readFile(join(directory, entry.name));
        assert.equal(bytes.length, recoveredAliens1986.bytes, 'Changed recovered DLC size: ' + path);
        assert.equal(createHash('sha256').update(bytes).digest('hex'), recoveredAliens1986.sha256,
          'Changed recovered DLC bytes: ' + path);
        continue;
      }
      const recoveredEarth = !built && earthRecoveryFileV11(path);
      if (recoveredEarth) {
        // Independently pinned archive bytes retain historical QA paths only
        // in source. No historical report enters the playable distribution.
        const bytes = await readFile(join(directory, entry.name));
        assert.equal(bytes.length, recoveredEarth.bytes, 'Changed archived recovery size: ' + path);
        assert.equal(createHash('sha256').update(bytes).digest('hex'), recoveredEarth.sha256,
          'Changed archived recovery bytes: ' + path);
        continue;
      }
      if (!built && covenantSourceMetadataPathV011(path)) {
        // Exact reviewed source metadata, including sprite prompts and public URLs.
        // The path gate above rejects this file from every built distribution.
        const bytes = await readFile(join(directory, entry.name));
        assert.equal(reviewedCovenantSourceMetadataV011(path, bytes, { built }), true,
          'Unreviewed Covenant source metadata bytes: ' + path);
        continue;
      }
      if (!built && AI_TOOLS_FILE_SHA256_V188.has(path)) {
        // Third-party tooling keeps its exact upstream bytes (examples may name
        // generic home paths); it is source-only and rejected from any build.
        const digest = createHash('sha256').update(await readFile(join(directory, entry.name))).digest('hex');
        assert.equal(digest, AI_TOOLS_FILE_SHA256_V188.get(path), `Unreviewed AI tooling bytes: ${path}`);
        continue;
      }
      const reviewedBibleMetadata = BIBLES_SOURCE_METADATA_PASS7_20261203.get(path) || BIBLES_SOURCE_METADATA_PASS6_20261203.get(path) || BIBLES_SOURCE_METADATA_PASS5_20261203.get(path) || BIBLES_SOURCE_METADATA_PASS4_20261203.get(path) || BIBLES_SOURCE_METADATA_20261202.get(path);
      if (!built && reviewedBibleMetadata) {
        const digest = createHash('sha256').update(await readFile(join(directory, entry.name))).digest('hex');
        assert.equal(digest, reviewedBibleMetadata, 'Changed bible generation provenance: ' + path);
        continue;
      }
      if (ROOT_FILES.has(path) || path === 'src/vendor/supabase-LICENSE.txt' || /\.(?:js|mjs|py|json|css|html|md|webmanifest)$/i.test(path)) {
        const text = await readFile(join(directory, entry.name), 'utf8');
        assert.equal(isPublicDistributionTextV86(text), true, `Private source metadata in distribution: ${path}`);
      }
    }
  }
  await walk(resolve(root));
  if (built) await verifyCommonLauncherBundle(root);
  // Scan admitted paths and private text first, including partial adversarial
  // fixtures. A complete source validation still requires the exact archives.
  await verifyProjectRecoveryArchive20261116(root, { built });
  await verifyMerDesChagrinsImport20261125(root, { built, catalog: MER_CATALOG_20261206 });
  await verifyMerRecoveryArchive20261126(root, { built });
  await verifyMerVisual20261126(root, { built });
  await verifyAliens1986DlcAdmissions(root, { built });
  await verifyAlienIsolationDlcAdmissions(root, { built });
  await verifyFiorinaSpriteAdmissionsV115(root);
  if (built) await verifyCovenantAssetsV011(root);
  else await verifyCovenantBundleV011(root);
  await verifyAvpAdmission(root, { built });
  if (built) await verifyRiverOfPainRuntime(root);
  await verifyEarthDlcV12(root, { built });
  await verifyAlienBlackoutRecovery20261206(root, { built });
  await verifyExpeditionVoice20261206(root);
  await verifyExpeditionEnglish20261206(root);
  await verifySiteIcon20261206(root);
  if (!built) await verifyAssistantSkills20261222(root);
  await verifyChatgptArchive20261202(root, { built });
  await verifyHorsDesOmbresV010(root, { built });
  const { USER_REFERENCE_LIBRARY_V100 } = await import(pathToFileURL(join(resolve(root), 'src/user-reference-library-v100.js')).href);
  const registeredJpgs = USER_REFERENCE_LIBRARY_V100.map(entry => entry.path.replace(/^\//, '')).filter(path => path.endsWith('.jpg'));
  assert.deepEqual([...new Set(registeredJpgs)].sort(), [...USER_REFERENCE_JPG_PATHS_V100].sort(), 'Reference JPG allowlist differs from the runtime registry.');
  assert.equal(userReferenceJpgs, USER_REFERENCE_JPG_PATHS_V100.size, 'An approved original JPG is missing.');
  await verifyPublicAdmissionsV119(root, { strict: true });
  await verifyPublicAdmissionsV120(root, { strict: true });
  await verifyPublicAdmissionsV121(root, { strict: true });
  await verifyPublicAdmissionsV122(root, { strict: true });
  await verifyPublicAdmissionsV123(root, { strict: true });
  await verifyPublicAdmissionsV163(root);
  await verifyPublicCostumeAdmissionsV165(root, { strict: true, built });
  await verifyPublicCostumeAdmissionsV180(root, { strict: true });
  await verifyPublicCostumeAdmissionsV181(root, { strict: true });
  await verifyPublicCostumeAdmissionsV182(root, { strict: true });
  await verifyPublicCostumeAdmissionsV183(root, { strict: true });
  await verifyPublicCostumeAdmissionsV184(root, { strict: true });
  await verifyPublicCostumeAdmissionsV185(root, { strict: true });
  await verifyPublicCostumeAdmissionsV186(root, { strict: true });
  await verifyPublicVoyageArtV190(root, { strict: true });
  await verifyPublicVoyageCanopyV191(root, { strict: true });
  await verifyPublicVoyageNavigationV192(root, { strict: true });
  await verifyPublicConfrontationArtV192(root, { strict: true });
  await verifyPublicStoryDossierArtV188(root);
  await verifyPublicStoryDossierArtV189(root);
  await verifyCampaignArtAdmissionsV180(root);
  await verifyXenoSpriteAdmissionsV188(root);
  await verifyXenoSpriteAdmissionsV189(root);
  await verifyArbiterImageAdmissionsV190(root);
  await verifyXenoSpriteAdmissionsV191(root);
  await verifyXenoSpriteAdmissionsV197(root);
  await verifyXenoActionAdmissionsV199(root);
  await verifyXenoSuperAdmissionsV200(root);
  await verifyXenoPriorityAdmissionsV201(root);
  await verifyXenoPriorityAdmissionsV202(root);
  await verifyXenoPriorityAdmissionsV203(root);
  await verifyXenoPriorityAdmissionsV204(root);
  await verifyXenoVisualAdmissionsV205(root);
  if (!built) await verifyXenoProductionAdmissionsV206(root);
  await verifyXenoFranchiseStageAdmissionsV192(root);
  await verifyXenoOriginalArenaAdmissionsV193(root);
  await verifyXenoIconicStageAdmissionsV194(root);
  await verifyXenoReferencedStageAdmissionsV196(root);
  await verifyXenoPriorityStageAdmissionsV198(root);
  await verifyXenoTrialsPortAssetsV250(root);
  await verifyXenoReferenceAdmissionsV251(root);
  await verifyReferenceProductionAdmissionsV252(root);
  await verifyReferenceActionAdmissionsV253(root);
  return { ok: true, version: RELEASE.version, files, assets, privateDocuments: 0 };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(JSON.stringify(await verifyPublicReleaseV86(), null, 2));
}

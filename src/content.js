import { APP_RELEASE_V143 } from './release-info-v143.js';
import { buildMireCampaignsV143, validateMireCampaignsV143 } from './mire-settings-v143.js';
import { WEAPON_CATALOG_LOT_D_V188 } from './weapon-catalog-lot-d-v188.js'; // V188 spec 023: 25 weapons that were missing
import { WEAPONS } from './weapons-v188.js'; // V188 spec 022: magazines with a published figure
import { ENEMIES } from './enemies-v188.js'; // V188 spec 023: figures that follow the works
import { VEHICLES } from './vehicles-v188.js';
import { EQUIPMENT } from './equipment-v188.js';
import { SHIP_MODULES, NEURO_XENO_PROFILES } from './ship-neuro-figures-v188.js';
import { WORLDS } from './worlds-v188.js'; // V188 spec 016: the core catalogue and the places of the annex campaigns
import {
  WORLDS as CORE_WORLDS,
  CAMPAIGNS as CORE_CAMPAIGNS,
  CONTENT_COUNTS as CORE_CONTENT_COUNTS,
  CONTENT_TARGETS as CORE_CONTENT_TARGETS,
  RELEASE as PREVIOUS_RELEASE,
  validateContent as validateCoreContent
} from './content-core-v50.js';
import { buildCampaignsWithSpecialOperationsV67 } from './special-operations-v67.js';
import { BLACK_COCOON_CAMPAIGN_V121 } from './black-cocoon-state-v121.js';
import { APC_CONVOY_CAMPAIGN_V121 } from './apc-convoy-state-v121.js';
import { C12_HORDE_CAMPAIGN_V121 } from './c12-horde-state-v121.js';
import { ARCHIVE_RELAY_CAMPAIGN_V122 } from './archive-relay-state-v122.js';
import { NEW_SPECIAL_CAMPAIGNS_V131, validateSpecialOperationsV131 } from './special-operations-v131.js';
import { STATION_CAMPAIGNS_V188 } from './station-asphodele-v188.js';
import { ASPHODELE_CAMPAIGNS_V188 } from './asphodele-missions-v188.js';
import { ACT5_CAMPAIGNS_V188 } from './story-act5-v188.js';
import { COLONY_CAMPAIGNS_V188 } from './colony-missions-v188.js';
import { ARBITER_CAMPAIGNS_V190 } from './xeno-arbiter-campaign-v190.js';
import { QUEENS_CAMPAIGNS_V188 } from './side-campaign-queens-v188.js';
import { FIORINA_CAMPAIGN_V114 } from './fiorina-campaign-v114.js';
import { ADDED_CAMPAIGNS_V188 } from './added-missions-catalog-v188.js';
import { ANNEX_CATALOG_V188 } from './annex-missions-v188.js';
import { WORLD_MISSION_CATALOG_V188 } from './world-missions-v188.js';

export * from './content-core-v50.js';
export { WORLDS, WEAPONS, ENEMIES, VEHICLES, EQUIPMENT, SHIP_MODULES, NEURO_XENO_PROFILES };

export const CAMPAIGNS = Object.freeze([...buildCampaignsWithSpecialOperationsV67(buildMireCampaignsV143(CORE_CAMPAIGNS, CORE_WORLDS)), BLACK_COCOON_CAMPAIGN_V121, APC_CONVOY_CAMPAIGN_V121, C12_HORDE_CAMPAIGN_V121, ARCHIVE_RELAY_CAMPAIGN_V122, ...NEW_SPECIAL_CAMPAIGNS_V131, ...STATION_CAMPAIGNS_V188, ...ASPHODELE_CAMPAIGNS_V188, ...ACT5_CAMPAIGNS_V188, ...COLONY_CAMPAIGNS_V188, ...ARBITER_CAMPAIGNS_V190, ...QUEENS_CAMPAIGNS_V188, FIORINA_CAMPAIGN_V114, ...ADDED_CAMPAIGNS_V188, ...ANNEX_CATALOG_V188, ...WORLD_MISSION_CATALOG_V188]);
export const CONTENT_COUNTS = Object.freeze({ ...CORE_CONTENT_COUNTS, campaigns: CAMPAIGNS.length, worlds: WORLDS.length, weapons: WEAPONS.length });
// Fiorina V114 adds one native MIRE reconstruction to the 526 existing campaigns.
// V188 owner decision LC-3 (2026-11-28): the missions of bible §5.9-§5.10 follow Fiorina (scripts/audit-campaigns-after-fiorina-v188.mjs).
export const CONTENT_TARGETS = Object.freeze({ ...CORE_CONTENT_TARGETS, campaigns: 527 + ADDED_CAMPAIGNS_V188.length + ANNEX_CATALOG_V188.length + WORLD_MISSION_CATALOG_V188.length, worlds: 72, weapons: CORE_CONTENT_TARGETS.weapons + WEAPON_CATALOG_LOT_D_V188.length }); // V188 spec 011: + the nine Arc 1 missions of « La Saison des Reines » (3 story, 3 side, 3 local contracts); V188: + the four Asphodèle station missions (spec 005), + 7 station side missions and 6 contracts (spec 007), + the four Act V missions (spec 006), + the lower-decks night mission orig-asphodele-2 (spec 007 follow-up) + 19 Port-Méridien colony missions and contracts; V190: + the six Xeno Arbiter special operations Second lot (2026-11-23): + 15 missions of Arc 2 (4 story, 4 side, 3 local contracts on Echo Basin) and Arc 3 (2 story, 2 side on TR-0) → 526.

export function validateContent() {
  const core = validateCoreContent();
  const failures = [...core.failures, ...validateMireCampaignsV143(CAMPAIGNS, WORLDS).failures];
  if (CONTENT_COUNTS.campaigns !== CONTENT_TARGETS.campaigns) failures.push(`campaigns: ${CONTENT_COUNTS.campaigns} != ${CONTENT_TARGETS.campaigns}`);
  if (new Set(CAMPAIGNS.map((campaign) => campaign.id)).size !== CAMPAIGNS.length) failures.push('CAMPAIGNS: duplicate ids');
  failures.push(...validateSpecialOperationsV131(CAMPAIGNS).failures);
  return { ok: failures.length === 0, failures, counts: CONTENT_COUNTS };
}

export const RELEASE = Object.freeze({
  ...PREVIOUS_RELEASE,
  version: APP_RELEASE_V143.displayVersion,
  releaseVersion: APP_RELEASE_V143.version,
  buildId: APP_RELEASE_V143.buildId,
  sourceCommit: APP_RELEASE_V143.sourceCommit,
  subtitle: 'Frontière — archives cohérentes et publication vérifiable',
  sourceVersion: APP_RELEASE_V143.sourceVersion
});

// Cross-game identity/reference lookup. Never mutates runtime catalogues or save IDs.
export { ALIEN_BASE_SNAPSHOT_INFO_V1, ALIEN_BASE_ENTITIES_V1, ALIEN_BASE_WEAPONS_V1, ALIEN_BASE_MASTER_ENTITIES_V1, ALIEN_BASE_MASTER_LINKS_V1, resolveAlienBaseMasterEntityV1, resolveAlienBaseIdentityProposalV1, resolveAlienBaseDossierV1, resolveAlienBaseWeaponReferenceV1, resolveAlienBaseGameMappingV1, auditAlienBaseBridgeV1 } from './alien-base-bridge-v1.js';

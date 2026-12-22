// V188 spec 017 — registry and save field of the missions outside the campaigns (bible §22-§26, §39).
// Data: world-after/legacy/sites/archive-v188.js. Conditions, results and panel: world-missions-state-v188.js.
// Runtime: the annex mission layer (annex-missions-runtime-v188.js). Everything the bible does not fix is [PROPOSÉ].
import { MIRE_PROTOCOLS_V188 } from './mire-protocols-v188.js';
import { WORLD_AFTER_V188 } from './world-after-v188.js';
import { WORLD_LEGACY_V188 } from './world-legacy-v188.js';
import { WORLD_SITES_V188 } from './world-sites-v188.js';
import { WORLD_ARCHIVE_V188 } from './world-archive-v188.js';
import { WORLD_FAITHFUL_V188 } from './world-faithful-v188.js';
import { WORLD_FAITHFUL_WORKS_V188 } from './world-faithful-works-v188.js';

export const WORLD_MISSIONS_V188 = Object.freeze([...WORLD_AFTER_V188, ...WORLD_LEGACY_V188, ...WORLD_SITES_V188, ...WORLD_ARCHIVE_V188, ...WORLD_FAITHFUL_V188, ...WORLD_FAITHFUL_WORKS_V188]);
/** Catalogue records, appended last to CAMPAIGNS (content.js). */
export const WORLD_MISSION_CATALOG_V188 = Object.freeze(WORLD_MISSIONS_V188.map(entry => entry.catalog));
const BY_ID = new Map(WORLD_MISSIONS_V188.map(entry => [entry.id, entry]));
/** `variant` 'alt': the same mission as the ending of its campaign left the place. */
export function worldMissionSpecV188(campaign, variant = null) {
  const spec = BY_ID.get(typeof campaign === 'string' ? campaign : campaign?.id) || null;
  return spec?.alt && variant === 'alt' ? { ...spec, ...spec.alt } : spec;
}

// —— Save: additive field `worldMissionsV188`. What is done is read from `galaxy.completedCampaignIds`; this keeps the
// decisions taken on the spot and the return line that has not been read yet.
const WORD = /^[\w-]{1,32}$/;
export const createWorldMissionsV188 = () => ({ schema: 188, records: {}, unread: null, protocol: null });
export function normalizeWorldMissionsV188(raw) {
  const state = createWorldMissionsV188();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;
  for (const spec of WORLD_MISSIONS_V188) {
    const source = raw.records?.[spec.id], record = {};
    if (source && typeof source === 'object' && !Array.isArray(source)) for (const [key, value] of Object.entries(source).slice(0, 12)) if (WORD.test(key)) {
      if (typeof value === 'string' && WORD.test(value)) record[key] = value;
      else if (Number.isFinite(value)) record[key] = Math.max(0, Math.min(99, Math.floor(value)));
    }
    if (Object.keys(record).length) state.records[spec.id] = record;
  }
  state.unread = BY_ID.has(raw.unread) ? raw.unread : null;
  state.protocol = MIRE_PROTOCOLS_V188.some(entry => entry.id === raw.protocol) ? raw.protocol : null;
  return state;
}
/** French → English of what the catalogue records show, for the automatic translation. */
export const worldMissionPairsV188 = () => WORLD_MISSIONS_V188.flatMap(entry => [[entry.catalog.name, entry.nameEn], [entry.title.fr, entry.title.en], [entry.summary.fr, entry.summary.en], [entry.brief.fr, entry.brief.en], ...(entry.alt ? [[entry.alt.brief.fr, entry.alt.brief.en]] : [])]);

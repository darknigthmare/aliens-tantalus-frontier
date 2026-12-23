// V188 spec 017 — when the missions outside the campaigns open (bible §27.1, « État requis » of §39), what they change,
// and what the briefing table shows. Pure rules, no DOM.
import { WORLD_MISSIONS_V188, worldMissionSpecV188, normalizeWorldMissionsV188 } from './world-missions-v188.js';
import { annexStateV188, annexCompleteV188, annexArcCompleteV188, applyAnnexFxV188, normalizeAnnexCampaignsV188, ANNEX_CAMPAIGN_RULES_V188 } from './annex-campaigns-v188.js';
import { carriedArchivesV188 } from './new-game-plus-v188.js';
import { mainCampaignCompleteV188, queensArcCompleteV188, queensCampaignCompleteV188 } from './side-campaign-queens-v188.js';
import { colonyTierV188, COLONY_TIERS_V188 } from './colony-reconstruction-v188.js';
import { normalizeStationV188 } from './station-asphodele-v188.js';

const t = (fr, en) => Object.freeze({ fr, en }), L = language => (language === 'en' ? 'en' : 'fr');
const done = save => (Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : []);
const has = (save, ...ids) => ids.every(id => done(save).includes(id));
const shipWorld = save => save?.galaxy?.shipWorldIdV116 ?? save?.worldId;
const cassius = save => normalizeStationV188(save?.stationV188).cassius;
const ending = (id, value) => save => annexStateV188(save, id).ending === value;
const after = title => t(`Après « ${title.fr} ».`, `After "${title.en}".`), QUEENS = t('La Saison des Reines', 'The Season of Queens'), SYNTH = t('Directive zéro', 'Zero Directive'), BUILDERS = t('Les Bâtisseurs', 'The Builders'), FEVER = t('Fièvre noire', 'Black Fever'), BENCH = t('Le banc d’essai', 'The Test Bench');
const during = (title, arc) => t(`Après l’arc ${arc} de « ${title.fr} ».`, `After arc ${arc} of "${title.en}".`);
const COND = {
  console: [() => true, t('Depuis les consoles du Tantalus.', 'From the consoles of the Tantalus.')],
  visit: [() => true, t('Se rendre en orbite de ce monde.', 'Travel to this world’s orbit.')],
  main: [mainCampaignCompleteV188, t('Après la campagne principale (Acte V).', 'After the main campaign (Act V).')],
  act2: [save => has(save, 'special-archive-relay'), t('Après l’Acte II (QZ-18).', 'After Act II (QZ-18).')],
  act3: [save => has(save, 'special-apc-convoy', 'special-c12-horde'), t('Après l’Acte III (corridor et complexe C-12).', 'After Act III (corridor and complex C-12).')],
  restored: [save => COLONY_TIERS_V188.findIndex(tier => tier.id === colonyTierV188(save?.colonyV188)) >= 1, t('Quand Port-Méridien sera au palier « Rétablie ».', 'Once Port-Méridien reaches the "Restored" tier.')],
  station: [save => has(save, 'station-s4'), t('Après la reprise de la station Asphodèle (S4).', 'After Asphodèle station is retaken (S4).')],
  cassiusRewritten: [save => has(save, 'station-s4') && cassius(save) === 'rewrite', t('Si les priorités de CASSIUS ont été réécrites.', 'If CASSIUS’s priorities were rewritten.'), save => ['restrain', 'erase'].includes(cassius(save))],
  codeKept: [save => has(save, 'station-s4') && Boolean(cassius(save)) && cassius(save) !== 'erase' && !has(save, 'station-a-bishop'), t('Si BISHOP-9 garde encore le code d’accès de la compagnie.', 'If BISHOP-9 still holds the company’s access code.'), save => cassius(save) === 'erase' || has(save, 'station-a-bishop')],
  queens1: [save => queensArcCompleteV188(save, 1), during(QUEENS, 1)], queens2: [save => queensArcCompleteV188(save, 2), during(QUEENS, 2)], queensAll: [queensCampaignCompleteV188, after(QUEENS)],
  synth1: [save => annexArcCompleteV188(save, 'synth', 1), during(SYNTH, 1)], synth2: [save => annexArcCompleteV188(save, 'synth', 2), during(SYNTH, 2)], synthAll: [save => annexCompleteV188(save, 'synth'), after(SYNTH)],
  vatsKept: [save => annexCompleteV188(save, 'synth') && annexStateV188(save, 'synth').records['synth-a-cuves']?.vats === 'keep', t('Après « Directive zéro », si les cuves de Kéos ont été gardées.', 'After "Zero Directive", if the Kéos vats were kept.'), save => annexStateV188(save, 'synth').records['synth-a-cuves']?.vats === 'destroy'],
  builders1: [save => annexArcCompleteV188(save, 'builders', 1), during(BUILDERS, 1)], buildersAll: [save => annexCompleteV188(save, 'builders'), after(BUILDERS)],
  herd: [save => annexStateV188(save, 'builders').done.includes('builders-a-troupeau') && annexCompleteV188(save, 'builders'), t('Après « Les Bâtisseurs », si le troupeau a été guidé.', 'After "The Builders", if the herd was guided.')],
  feverAll: [save => annexCompleteV188(save, 'fever'), after(FEVER)],
  bench1: [save => annexArcCompleteV188(save, 'bench', 1), during(BENCH, 1)], bench2: [save => annexArcCompleteV188(save, 'bench', 2), during(BENCH, 2)],
  benchFile: [save => annexCompleteV188(save, 'bench') && annexStateV188(save, 'bench').ending === 'file', t('Après « Le banc d’essai », si le dossier a été transmis à la justice.', 'After "The Test Bench", if the file was handed to the courts.'), save => annexCompleteV188(save, 'bench') && annexStateV188(save, 'bench').ending !== 'file'],
  benchAll: [save => annexCompleteV188(save, 'bench'), after(BENCH)]
};
/** Endings that change what a mission finds. */
const ALT = { synthAccord: ending('synth', 'coexistence'), buildersBarren: ending('builders', 'barren'), feverFire: ending('fever', 'fire'), benchFile: ending('bench', 'file') };
export const WORLD_MISSION_CONDITIONS_V188 = Object.freeze(Object.keys(COND));
export const WORLD_MISSION_VARIANTS_V188 = Object.freeze(Object.keys(ALT));

export const worldMissionDoneV188 = (save, id) => done(save).includes(id);
export const worldMissionVariantV188 = (save, id) => (ALT[worldMissionSpecV188(id)?.alt?.when]?.(save) ? 'alt' : null);
/** §55.8: a new game + keeps the MIRE archives its first game had opened. */
const met = (save, spec) => COND[spec.cond][0](save) || spec.group === 'archive' && carriedArchivesV188(save);
export const mireArchivesOpenV188 = save => WORLD_MISSIONS_V188.some(spec => spec.group === 'archive' && met(save, spec));
/** Both kinds of archive are played from the consoles of the Tantalus, wherever the ship is. */
const atConsole = spec => spec.group === 'archive' || spec.group === 'faithful';
const open = (save, spec) => met(save, spec) && (!spec.after || worldMissionDoneV188(save, spec.after));
/** Why a mission cannot be launched: { reason, text } or null. */
export function worldMissionLockV188(save, campaignId) {
  const spec = worldMissionSpecV188(campaignId);
  if (!spec) return null;
  const lock = (reason, text) => Object.freeze({ reason, text });
  if (!met(save, spec)) return lock(COND[spec.cond][2]?.(save) ? 'closed' : 'condition', COND[spec.cond][1]);
  if (spec.after && !worldMissionDoneV188(save, spec.after)) { const title = worldMissionSpecV188(spec.after).title; return lock('previous', t(`Terminez d’abord « ${title.fr} ».`, `Finish "${title.en}" first.`)); }
  if (!spec.catalog.replayableV188 && worldMissionDoneV188(save, spec.id)) return lock('done', t('Mission déjà accomplie.', 'Mission already completed.'));
  // §26.1: an archive is replayed from the consoles of the Tantalus, wherever the ship is.
  if (!atConsole(spec) && shipWorld(save) !== spec.worldId) return lock('orbit', t(`Le Tantalus doit être en orbite de ce monde (${spec.place.fr}) : carte galactique, saut hyperspatial.`, `The Tantalus must be in orbit of this world (${spec.place.en}): galaxy map, hyperspace jump.`));
  return null;
}
export const filterWorldMissionsV188 = (save, campaigns) => { const active = save?.strategy?.currentOperation?.campaignId; return campaigns.filter(entry => entry.id === active || !entry.worldMissionV188 || !worldMissionLockV188(save, entry.id)); };

/** `engine.start` option `annexCampaignsV188` of these missions. */
export function worldMissionStartOptionsV188(save, campaignId) {
  if (!worldMissionSpecV188(campaignId)) return null;
  return { completed: done(save).filter(id => worldMissionSpecV188(id)), variant: worldMissionVariantV188(save, campaignId), filters: annexStateV188(save, 'fever').done.includes(ANNEX_CAMPAIGN_RULES_V188.filterMission), treatments: normalizeAnnexCampaignsV188(save?.annexCampaignsV188).treatments, pressure: 0 };
}
/**
 * In the operation's resolution transaction (mutates the candidate save). `first`: the mission was not done at launch.
 * A first success pays its reward and what was decided on the spot, once, and leaves its return line to be read.
 */
export function applyWorldMissionResultV188(save, { success = false, campaignId = null, first = false, result = null } = {}) {
  const spec = success && first ? worldMissionSpecV188(campaignId, worldMissionVariantV188(save, campaignId)) : null;
  if (!spec) return null;
  const record = result?.campaignId === campaignId && result.record || {};
  save.worldMissionsV188 = normalizeWorldMissionsV188({ ...normalizeWorldMissionsV188(save.worldMissionsV188), records: { ...normalizeWorldMissionsV188(save.worldMissionsV188).records, [campaignId]: record }, unread: spec.returned ? campaignId : null });
  applyAnnexFxV188(save, spec.reward);
  for (const [key, values] of Object.entries(spec.fx)) applyAnnexFxV188(save, values[record[key]]);
  return { id: campaignId, kind: spec.kind };
}
/** The return line to show, or null: { id, art, title, text }. */
export function worldMissionReturnV188(save, language = 'fr') {
  const id = normalizeWorldMissionsV188(save?.worldMissionsV188).unread, spec = id && worldMissionSpecV188(id, worldMissionVariantV188(save, id));
  return spec?.returned ? Object.freeze({ id, art: spec.art, worldId: spec.worldId, title: spec.title[L(language)], text: spec.returned[L(language)] }) : null;
}
export function readWorldMissionReturnV188(save) { const state = normalizeWorldMissionsV188(save.worldMissionsV188); if (!state.unread) return false; save.worldMissionsV188 = { ...state, unread: null }; return true; }

// —— Panel of the briefing table ——
const KIND = Object.freeze({ A: t('Annexe', 'Side mission'), L: t('Contrat local', 'Local contract'), D: t('Défi', 'Challenge'), R: t('Archive', 'Archive') });
export const WORLD_GROUPS_V188 = Object.freeze({ after: t('Après les campagnes', 'After the campaigns'), legacy: t('Héritage', 'Legacy'), sites: t('Contrats des mondes', 'World contracts'), archive: t('Archives MIRE originales', 'Original MIRE archives'), faithful: t('Archives MIRE fidèles', 'Faithful MIRE archives') });
/** What can be played here, and where the rest is waiting. Missions whose state is not reached are only counted. */
export function worldMissionSnapshotV188(save, language = 'fr') {
  const lang = L(language), here = [], away = new Map(); let later = 0, sites = 0, finished = 0, total = 0;
  for (const spec of WORLD_MISSIONS_V188) {
    const complete = worldMissionDoneV188(save, spec.id), lock = worldMissionLockV188(save, spec.id);
    if (lock?.reason === 'closed' && !complete) continue; // a choice already made closed it
    total += 1; if (complete) finished += 1;
    if (!open(save, spec) && !complete) { later += 1; continue; }
    if (atConsole(spec) ? !complete : shipWorld(save) === spec.worldId) here.push(Object.freeze({ id: spec.id, kind: KIND[spec.kind][lang], name: spec.title[lang], place: spec.place[lang], done: complete, open: !lock }));
    else if (atConsole(spec)) continue; // done: still listed among the operations
    else if (spec.cond === 'visit') { if (!complete) sites += 1; } // one contract waits on every world visited: counted, not listed
    else if (!lock || lock.reason === 'orbit') away.set(spec.worldId, { worldId: spec.worldId, place: spec.place[lang], count: (away.get(spec.worldId)?.count || 0) + 1 });
  }
  return Object.freeze({ here: Object.freeze(here), away: Object.freeze([...away.values()].map(Object.freeze)), later, sites, finished, total });
}

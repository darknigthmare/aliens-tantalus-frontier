// V188 — storyCampaign: the first-hour vertical slice as one campaign state
// (bible §53.1, §11). The existing step machines stay the source of truth
// (onboardingV84, openingV88, openingExerciseV89, portMeridienV90, operations).
// This module derives the current step from them and persists only what no
// other record holds: which story debriefs the player has opened.
import { normalizeDepotRevealV188 } from './act4-depot-exhibits-v188.js';
import { currentLanguageV185 } from './i18n-v185.js';
import { normalizeAct5V188 } from './story-act5-state-v188.js';
import { normalizeConfrontationsV188 } from './confrontation-state-v188.js';
import { normalizeStoryQuaiNordV188 } from './story-quai-nord-state-v188.js';
import { normalizeMireArchivesV188 } from './mission-classes-v188.js';
import { normalizeAddedMissionsV188 } from './added-missions-v188.js';

export const STORY_RELAY_CAMPAIGN_ID_V188 = 'special-archive-relay';
export const STORY_ACT_ONE_CAMPAIGN_ID_V188 = 'special-narrative-qz17';
export const STORY_SLICE_STEPS_V188 = Object.freeze(['creation', 'wake', 'ship', 'port', 'briefing', 'qz18', 'debrief', 'next']);
const MAX_SEEN = 32;
// Seen cinematics: 32 could no longer hold the set (49 cinematics with the CIN-A intros, 2026-12-05), so the oldest
// ids fell off and replayed. The list keeps up to 96 (additive: an older save's list is a subset).
const MAX_CINEMATICS_SEEN = 96;

const TEXT = Object.freeze({
  briefing: {
    fr: 'BRIEFING · Port-Méridien attend des réponses. Salle de briefing, table tactique : préparez « Le dernier relais » (QZ-18), puis déployez.',
    en: 'BRIEFING · Port-Méridien wants answers. Briefing room, tactical table: prepare "The Last Relay" (QZ-18), then deploy.'
  },
  // Owner decision 2026-11-23 (P-3): Act I (QZ-17) comes first, as in the bible.
  briefingActOne: {
    fr: 'BRIEFING · Port-Méridien attend des réponses. Salle de briefing, table tactique : préparez l’Acte I « La cargaison fantôme » (QZ-17), puis déployez.',
    en: 'BRIEFING · Port-Méridien wants answers. Briefing room, tactical table: prepare Act I "The Ghost Cargo" (QZ-17), then deploy.'
  },
  qz18: {
    fr: 'ACTE II · QZ-18 : reconstituez le dossier du relais et revenez à bord.',
    en: 'ACT II · QZ-18: rebuild the relay case file and return aboard.'
  },
  debrief: {
    fr: 'COMPTE RENDU · Salle de briefing, table tactique : lisez le dossier de QZ-18 et la suite recommandée.',
    en: 'DEBRIEF · Briefing room, tactical table: read the QZ-18 case file and the recommended next step.'
  },
  next: {
    fr: 'COCYTE · Salle de briefing, table tactique : poursuivez la campagne avec le chapitre recommandé (★).',
    en: 'COCYTE · Briefing room, tactical table: continue the campaign with the recommended chapter (★).'
  }
});

export function createStoryCampaignV188() { return { schema: 188, debriefSeen: [], cinematicsSeen: [], beatsSeen: [], m577Manifest: null, interlude: null }; }

export function normalizeStoryCampaignV188(raw) {
  const base = createStoryCampaignV188();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const seen = Array.isArray(raw.debriefSeen) ? raw.debriefSeen : [];
  base.debriefSeen = [...new Set(seen.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,80}$/.test(id)))].slice(0, MAX_SEEN);
  const cinematics = Array.isArray(raw.cinematicsSeen) ? raw.cinematicsSeen : [];
  base.cinematicsSeen = [...new Set(cinematics.filter(id => typeof id === 'string' && /^cin-[a-z0-9-]{1,40}$/.test(id)))].slice(0, MAX_CINEMATICS_SEEN);
  const beats = Array.isArray(raw.beatsSeen) ? raw.beatsSeen : [];
  base.beatsSeen = [...new Set(beats.filter(id => typeof id === 'string' && /^beat-[a-z0-9-]{1,40}$/.test(id)))].slice(0, MAX_SEEN);
  base.m577Manifest = normalizeM577ManifestV188(raw.m577Manifest);
  base.interlude = normalizeInterludeV188(raw.interlude);
  // Act V (spec 006): additive, present only once the save holds something for it.
  const act5 = normalizeAct5V188(raw.act5);
  if (act5) base.act5 = act5;
  // No-shooting audiences (spec 010): additive, present only once an audience has started.
  // « Le quai nord » (V188 campaign combat lot C): additive, present only once the mission succeeded.
  const quaiNord = normalizeStoryQuaiNordV188(raw.quaiNordV188);
  if (quaiNord) base.quaiNordV188 = quaiNord;
  // Faithful MIRE archives already paid to the campaign (owner decision A, 2026-11-28): additive.
  const mireArchives = normalizeMireArchivesV188(raw.mireArchivesV188);
  if (mireArchives) base.mireArchivesV188 = mireArchives;
  // The other missions of §5.9-§5.10: additive, one record per first success.
  const addedMissions = normalizeAddedMissionsV188(raw.addedMissionsV188);
  if (addedMissions) base.addedMissionsV188 = addedMissions;
  const confrontations = normalizeConfrontationsV188(raw.confrontationsV188);
  if (confrontations) base.confrontationsV188 = confrontations;
  // Act IV depot exhibits examined (owner decision Q-IF-3, 2026-12-05): additive, present once Act IV started under the rule.
  const depotReveal = normalizeDepotRevealV188(raw.depotRevealV188);
  if (depotReveal) base.depotRevealV188 = depotReveal;
  return base;
}

/** Mutates the given candidate save. Returns true when it changed. */
export function markStoryCinematicSeenV188(save, cinematicId) {
  if (!save || typeof cinematicId !== 'string' || !/^cin-[a-z0-9-]{1,40}$/.test(cinematicId)) return false;
  const state = normalizeStoryCampaignV188(save.storyCampaignV188);
  if (state.cinematicsSeen.includes(cinematicId)) { save.storyCampaignV188 = state; return false; }
  state.cinematicsSeen = [...state.cinematicsSeen, cinematicId].slice(-MAX_CINEMATICS_SEEN);
  save.storyCampaignV188 = state; return true;
}

/** In-game staged beats (ingame-staging-v188.js). Mutates the candidate save; true when it changed. */
export function markStoryBeatSeenV188(save, beatId) {
  if (!save || typeof beatId !== 'string' || !/^beat-[a-z0-9-]{1,40}$/.test(beatId)) return false;
  const state = normalizeStoryCampaignV188(save.storyCampaignV188);
  if (state.beatsSeen.includes(beatId)) { save.storyCampaignV188 = state; return false; }
  state.beatsSeen = [...state.beatsSeen, beatId].slice(-MAX_SEEN);
  save.storyCampaignV188 = state; return true;
}

/** Mutates the given candidate save. Returns true when it changed. */
export function markStoryDebriefSeenV188(save, campaignId) {
  if (!save || typeof campaignId !== 'string') return false;
  const state = normalizeStoryCampaignV188(save.storyCampaignV188);
  if (state.debriefSeen.includes(campaignId)) { save.storyCampaignV188 = state; return false; }
  state.debriefSeen = [...state.debriefSeen, campaignId].slice(-MAX_SEEN);
  save.storyCampaignV188 = state; return true;
}

const phase = value => value && typeof value === 'object' ? value.phase : null;

/** Derived, never stored: the current step of the first hour. */
export function deriveStoryCampaignV188(save, { language = null } = {}) {
  const lang = language || (() => { try { return currentLanguageV185(); } catch { return 'fr'; } })();
  const pick = key => TEXT[key][lang === 'en' ? 'en' : 'fr'];
  const story = normalizeStoryCampaignV188(save?.storyCampaignV188);
  if (story.interlude?.phase === 'alert' || story.interlude?.phase === 'choice') {
    const { crisisCleared, junRescued } = story.interlude;
    const text = story.interlude.phase === 'choice'
      ? { fr: 'QUARANTAINE · Décidez du sort de la créature : la détruire ou la capturer pour Inez et BISHOP-9.', en: 'QUARANTINE · Decide the creature’s fate: destroy it or capture it for Inez and BISHOP-9.' }
      : crisisCleared
        ? { fr: 'QUARANTAINE À BORD · La menace est neutralisée. Jun Park ne répond toujours pas : conduits du support-vie, pont 3.', en: 'QUARANTINE ABOARD · The threat is neutralised. Jun Park is still not answering: life-support ducts, deck 3.' }
        : junRescued
          ? { fr: 'QUARANTAINE À BORD · Jun Park est à l’abri. Pont 2, salle de quarantaine : neutralisez la menace.', en: 'QUARANTINE ABOARD · Jun Park is safe. Deck 2, quarantine room: neutralise the threat.' }
          : { fr: 'QUARANTAINE À BORD · Pont 2, salle de quarantaine : neutralisez la menace. Jun Park ne répond plus : cherchez-le dans les conduits du support-vie, pont 3.', en: 'QUARANTINE ABOARD · Deck 2, quarantine room: neutralise the threat. Jun Park is not answering: search the life-support ducts, deck 3.' };
    return Object.freeze({ step: 'interlude', objective: text[lang === 'en' ? 'en' : 'fr'], recommendedCampaignId: null, index: STORY_SLICE_STEPS_V188.length,
      relayComplete: (Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : []).includes(STORY_RELAY_CAMPAIGN_ID_V188) });
  }
  const completed = Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : [];
  const current = save?.strategy?.currentOperation || null;
  const result = (step, objective = null, recommendedCampaignId = null) => Object.freeze({ step, objective, recommendedCampaignId,
    index: STORY_SLICE_STEPS_V188.indexOf(step), relayComplete: completed.includes(STORY_RELAY_CAMPAIGN_ID_V188) });
  if (!save || save.needsPlayerCreationV84) return result('creation');
  if (save.onboardingV84 && phase(save.onboardingV84) !== 'complete') return result('wake');
  const opening = phase(save.openingV88);
  if (save.openingV88 && !['ready', 'deployed', 'complete'].includes(opening)) return result('ship');
  if (save.portMeridienV90 && phase(save.portMeridienV90) !== 'complete') return result('port');
  if (current?.campaignId === STORY_RELAY_CAMPAIGN_ID_V188) return result('qz18', pick('qz18'), STORY_RELAY_CAMPAIGN_ID_V188);
  if (!completed.includes(STORY_RELAY_CAMPAIGN_ID_V188)) {
    // Owner decision 2026-11-23 (P-3): Act I (QZ-17) is recommended first, then Act II (QZ-18). QZ-18 is
    // de-prioritised, not locked: a save that already started or finished it stays valid.
    if (!completed.includes(STORY_ACT_ONE_CAMPAIGN_ID_V188))
      return result('briefing', current ? null : pick('briefingActOne'), STORY_ACT_ONE_CAMPAIGN_ID_V188);
    // Only the default route: a player already engaged elsewhere keeps control.
    return result('briefing', current ? null : pick('briefing'), STORY_RELAY_CAMPAIGN_ID_V188);
  }
  if (!story.debriefSeen.includes(STORY_RELAY_CAMPAIGN_ID_V188)) return result('debrief', current ? null : pick('debrief'), STORY_RELAY_CAMPAIGN_ID_V188);
  // After QZ-18, the chronological Act I (QZ-17) is recommended until it is done.
  const actOne = STORY_ACT_ONE_CAMPAIGN_ID_V188, recommended = completed.includes(actOne) ? null : actOne;
  // The text points at a ★ chapter: without one, no story objective is shown.
  return result('next', current || !recommended ? null : pick('next'), recommended);
}

// The four playable Cocyte chapters (bible §5, Lethe continuity V163). Finishing
// all four opens Act V « Non viable » (story-act5-v188.js, spec 006); the
// briefing table keeps the ending theme from that threshold on.
export const STORY_ENDING_CHAPTERS_V188 = Object.freeze(['special-archive-relay', 'special-apc-convoy', 'special-c12-horde', 'special-black-cocoon']);
/** A main-line chapter (Acts I-IV) already completed: a plan left on it no longer stands for the next step
 * (playthrough 2026-11-28: the Command hero button relaunched a finished QZ-17 instead of QZ-18). */
export function storyChapterDoneV188(save, campaignId) {
  const completed = Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : [];
  return [STORY_ACT_ONE_CAMPAIGN_ID_V188, ...STORY_ENDING_CHAPTERS_V188].includes(campaignId) && completed.includes(campaignId);
}
export function storyEndingReachedV188(save) {
  const completed = Array.isArray(save?.galaxy?.completedCampaignIds) ? save.galaxy.completedCampaignIds : [];
  return STORY_ENDING_CHAPTERS_V188.every(id => completed.includes(id));
}

// —— Act III: the M577 manifest (bible §5.3) ——
// The company order requires three sealed containers; Asha asks for seats for
// the C-12 workers. Six places in all; each container removes two.
export const M577_MANIFEST_V188 = Object.freeze({ seats: 6, maxContainers: 3, seatsPerContainer: 2 });
export function m577ManifestFromContainersV188(containers) {
  const count = Math.max(0, Math.min(M577_MANIFEST_V188.maxContainers, Math.floor(Number(containers) || 0)));
  return { containers: count, colonists: M577_MANIFEST_V188.seats - count * M577_MANIFEST_V188.seatsPerContainer, resolved: false };
}
export function normalizeM577ManifestV188(raw) {
  if (!raw || typeof raw !== 'object' || !Number.isInteger(raw.containers)) return null;
  return { ...m577ManifestFromContainersV188(raw.containers), resolved: raw.resolved === true };
}
/** Mutates the candidate save. Consequence (bible §5.3): the colonists brought
 * back join Port-Méridien's population once, when C-12 is completed. */
export function resolveM577ManifestV188(save, worldId) {
  const story = normalizeStoryCampaignV188(save?.storyCampaignV188), manifest = story.m577Manifest;
  if (!manifest || manifest.resolved) return false;
  const world = save?.galaxy?.worldState?.[worldId];
  if (world && Number.isFinite(world.population)) world.population += manifest.colonists;
  story.m577Manifest = { ...manifest, resolved: true }; save.storyCampaignV188 = story; return true;
}

// —— Interlude « Quarantaine » (bible §5.4) on the existing hub crisis system ——
export const INTERLUDE_PHASES_V188 = Object.freeze(['alert', 'choice', 'resolved']);
export const INTERLUDE_OUTCOMES_V188 = Object.freeze(['destroyed', 'captured']);
export const INTERLUDE_CRISIS_V188 = Object.freeze({ kind: 'xenomorph', deck: 2, roomId: 'quarantine' });
export const BISHOP_TRUST_DROP_V188 = 20; // about one NPC_TRUST_LEVELS_V62 band
export function normalizeInterludeV188(raw) {
  if (!raw || typeof raw !== 'object' || !INTERLUDE_PHASES_V188.includes(raw.phase)) return null;
  const crisisId = typeof raw.crisisId === 'string' && /^[a-z0-9-]{1,80}$/.test(raw.crisisId) ? raw.crisisId : null;
  const outcome = INTERLUDE_OUTCOMES_V188.includes(raw.outcome) ? raw.outcome : null;
  const phase = raw.phase === 'resolved' && !outcome ? 'choice' : raw.phase;
  // While the alert lasts, both conditions of the choice are recorded; afterwards they are implied.
  return phase === 'alert' ? { phase, crisisId, outcome, crisisCleared: raw.crisisCleared === true, junRescued: raw.junRescued === true } : { phase, crisisId, outcome };
}
// Jun Park is stuck in the life-support duct (deck 3), where he works (bible §5.4, step 4).
export const INTERLUDE_JUN_VENT_NODE_V188 = 'hub-life-support';
const advanceInterlude = (save, story, patch) => {
  const next = { ...story.interlude, ...patch };
  story.interlude = next.crisisCleared && next.junRescued ? { phase: 'choice', crisisId: next.crisisId, outcome: null } : next;
  save.storyCampaignV188 = story; return true;
};
/** Starts after Act III's manifest is resolved: a container (or the quay patient) opened in quarantine. */
export function interludeDueV188(save) {
  const story = normalizeStoryCampaignV188(save?.storyCampaignV188);
  return Boolean(story.m577Manifest?.resolved && !story.interlude);
}
/** True when a hub crisis is the Interlude's own deck-2 quarantine xenomorph. */
export function interludeCrisisShapeV188(crisis) {
  return Boolean(crisis && typeof crisis === 'object' && crisis.kind === INTERLUDE_CRISIS_V188.kind
    && Number(crisis.deck) === INTERLUDE_CRISIS_V188.deck && crisis.roomId === INTERLUDE_CRISIS_V188.roomId);
}
/** Owner decision 2026-11-23 (P-4): the live Interlude crisis is bound to its deck (deck 2, quarantine).
 * Derived from the save, so an Interlude already in progress in an existing save is bound too. */
export function interludeCrisisDeckBoundV188(save, crisis) {
  const interlude = normalizeStoryCampaignV188(save?.storyCampaignV188).interlude;
  return Boolean(interlude?.phase === 'alert' && !interlude.crisisCleared && crisis && typeof crisis === 'object'
    && crisis.id === interlude.crisisId && interludeCrisisShapeV188(crisis));
}
// Owner decision "replace the crisis": an ordinary crisis still active when the Interlude begins is
// cancelled without penalty (no resolution rule, no casualty, no module damage) so the quarantine
// crisis always carries its own kind, deck and room. Returns the cancelled crisis id or null.
function cancelOrdinaryCrisisV188(save) {
  const active = save?.hub?.activeCrisis;
  if (!active || typeof active !== 'object' || active.resolved === true || interludeCrisisShapeV188(active)) return null;
  save.hub.activeCrisis = null;
  return typeof active.id === 'string' ? active.id : 'crisis';
}
// Owner decision 2026-12-05 (Q-IF-1): the quarantine brings one creature, tougher (hub-interlude-hunt-v188.js), not four.
function oneInterludeCreatureV188(save, crisis) {
  if (crisis?.id && save?.hub?.activeCrisis && typeof save.hub.activeCrisis === 'object' && save.hub.activeCrisis.id === crisis.id) save.hub.activeCrisis.count = 1;
  return crisis;
}
export function startInterludeV188(save, createCrisis) {
  if (!interludeDueV188(save) || typeof createCrisis !== 'function') return null;
  const replaced = cancelOrdinaryCrisisV188(save);
  const crisis = oneInterludeCreatureV188(save, createCrisis(save, { ...INTERLUDE_CRISIS_V188, force: true }));
  if (!crisis?.id) return null;
  const story = normalizeStoryCampaignV188(save.storyCampaignV188);
  story.interlude = { phase: 'alert', crisisId: crisis.id, outcome: null }; save.storyCampaignV188 = story;
  return replaced ? Object.defineProperty(crisis, 'replacedCrisisIdV188', { value: replaced, enumerable: false }) : crisis;
}
/**
 * Keeps a saved alert coherent with its crisis (hub open, reload). Repairs saves where the
 * Interlude adopted an ordinary crisis, an ordinary crisis replaced it, or the marine went down
 * (the crisis is closed but the creature is still loose): the quarantine crisis is armed again
 * so the alert can always be completed. A crisis resolved before the flag was saved is cleared.
 * Returns 'cleared', 'rearmed' or null (nothing to do).
 */
export function reconcileInterludeCrisisV188(save, createCrisis) {
  const story = normalizeStoryCampaignV188(save?.storyCampaignV188);
  const interlude = story.interlude;
  if (interlude?.phase !== 'alert' || interlude.crisisCleared || !save?.hub || typeof createCrisis !== 'function') return null;
  const active = save.hub.activeCrisis && typeof save.hub.activeCrisis === 'object' ? save.hub.activeCrisis : null;
  if (active && active.id === interlude.crisisId) {
    if (active.resolved !== true && interludeCrisisShapeV188(active)) return null;
    // The hub records a cleared crisis in the marine's room, so a resolved one is matched by id only.
    const alerts = Array.isArray(save.galaxy?.alerts) ? save.galaxy.alerts : [];
    if (active.resolved === true && alerts.some(alert => alert?.id === `alert-${active.id}-resolved`)) return advanceInterlude(save, story, { crisisCleared: true }) ? 'cleared' : null;
  }
  if (active && active.resolved !== true) save.hub.activeCrisis = null;
  const crisis = oneInterludeCreatureV188(save, createCrisis(save, { ...INTERLUDE_CRISIS_V188, force: true }));
  if (!crisis?.id) return null;
  story.interlude = { ...interlude, crisisId: crisis.id }; save.storyCampaignV188 = story;
  return 'rearmed';
}
export function interludeCrisisClearedV188(save, crisisId) {
  const story = normalizeStoryCampaignV188(save?.storyCampaignV188);
  if (story.interlude?.phase !== 'alert' || story.interlude.crisisId !== crisisId || story.interlude.crisisCleared) return false;
  return advanceInterlude(save, story, { crisisCleared: true });
}
/** Reaching Jun Park's duct node during the alert brings him back. */
export function rescueJunParkV188(save, nodeId) {
  const story = normalizeStoryCampaignV188(save?.storyCampaignV188);
  if (story.interlude?.phase !== 'alert' || story.interlude.junRescued || nodeId !== INTERLUDE_JUN_VENT_NODE_V188) return false;
  return advanceInterlude(save, story, { junRescued: true });
}
export function interludeChoicePendingV188(save) { return normalizeStoryCampaignV188(save?.storyCampaignV188).interlude?.phase === 'choice'; }
/** Records the choice; BISHOP-9's trust drops one level once (CIN-41). */
export function resolveInterludeV188(save, outcome) {
  const story = normalizeStoryCampaignV188(save?.storyCampaignV188);
  if (story.interlude?.phase !== 'choice' || !INTERLUDE_OUTCOMES_V188.includes(outcome)) return false;
  story.interlude = { ...story.interlude, phase: 'resolved', outcome }; save.storyCampaignV188 = story;
  const bishop = save.crew?.find?.(member => member.id === 'crew-05-bishop-9');
  if (bishop && Number.isFinite(bishop.loyalty)) bishop.loyalty = Math.max(0, bishop.loyalty - BISHOP_TRUST_DROP_V188);
  return true;
}

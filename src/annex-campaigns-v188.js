// V188 spec 016 — state of the annex campaigns 2-5 (bible §13.3-§13.5, §15-§18): unlocking, the call, arcs and routes,
// mission locks, results and decisions, crises aboard, debriefs, endings, passengers taken on. Pure rules, no DOM.
// Every campaign runs on the same rules; what differs is its data (annex-synth/builders/fever/bench-v188.js).
// Additive save field: `annexCampaignsV188`. An older save simply has received no call. Values and lines: [PROPOSÉ].
import { decipherDebriefV188 } from './decipher-v188.js';
import { ANNEX_CAMPAIGNS_V188, annexMissionSpecV188 } from './annex-missions-v188.js';
import { addColonyPopulationV188 } from './colony-missions-v188.js';
import { mainCampaignCompleteV188, queensCampaignCompleteV188, queensConsequencesV188, queensStateV188 } from './side-campaign-queens-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => (language === 'en' ? 'en' : 'fr');
const has = (list, id) => Array.isArray(list) && list.includes(id);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? '—'));
const clamp = (value, a, b) => Math.max(a, Math.min(b, value));
const day = value => (Number.isSafeInteger(value) && value >= 1 && value <= 1e6 ? value : null);
const today = save => Math.max(1, Math.floor(Number(save?.clock?.day) || 1));
const shipWorld = save => save?.galaxy?.shipWorldIdV116 ?? save?.worldId;
const infestation = (save, worldId) => { const value = save?.galaxy?.worldState?.[worldId]?.infestation; return Number.isFinite(value) ? Math.round(value) : null; };

const DEFS = new Map(ANNEX_CAMPAIGNS_V188.map(entry => [entry.id, entry]));
export const annexCampaignV188 = id => DEFS.get(id) || null;
/** Story chapters that already existed and that an arc reuses (never locked nor moved: owner question RN-8). */
const CHAPTERS = new Map(ANNEX_CAMPAIGNS_V188.flatMap(def => def.arcs.flatMap(arc => arc.order.filter(id => def.chapters[id]).map(id => [id, { def, arc }]))));
export const ANNEX_CHAPTER_IDS_V188 = Object.freeze([...CHAPTERS.keys()]);
/** { def, arc, mission|null } of a campaign record: one of ours, or a reused chapter. */
function placeOf(campaignId) {
  const mission = annexMissionSpecV188(campaignId);
  if (mission) { const def = DEFS.get(mission.campaign); return { def, arc: def.arcs[mission.arc - 1], mission }; }
  const chapter = CHAPTERS.get(campaignId);
  return chapter ? { ...chapter, mission: null } : null;
}
export const annexCampaignOfV188 = campaignId => placeOf(campaignId)?.def.id || null;
const idsOf = def => [...def.missions.map(entry => entry.id), ...Object.keys(def.chapters)];

// —— Constants [PROPOSÉ] ——
export const ANNEX_CAMPAIGN_RULES_V188 = Object.freeze({
  callGapDays: 3, treatmentsMax: 5, treatmentMission: 'fever-3-3-vaccin', treatmentsGiven: 2, firstTreatmentMission: 'fever-a-noor', firstTreatment: 1, treatmentContractGift: 1, filterMission: 'fever-a-park',
  dealPressure: 1, specimenPressure: 1, evidenceTotal: 7
});
const PHASES = Object.freeze(['call', 'accepted']);
const OUTCOMES = Object.freeze(['neutralised', 'extracted']);
/** The seven documents of the QZ17 file (§19). A seized royal egg is an eighth exhibit that can stand in for one. */
export const ANNEX_EVIDENCE_V188 = Object.freeze([
  Object.freeze({ id: 'cassius', label: t('Ordres de CASSIUS (Asphodèle)', 'CASSIUS’s orders (Asphodèle)'), held: save => has(save?.galaxy?.completedCampaignIds, 'station-s2') || mainCampaignCompleteV188(save) }),
  Object.freeze({ id: 'ombelle', label: t('Registres de Base Ombelle (TR-0)', 'Ombelle Base registers (TR-0)'), held: save => queensConsequencesV188(save).ombelleRegisters }),
  ...[['synth-a-hyperdyne', t('Contrat Hyperdyne (Murmure)', 'Hyperdyne contract (Murmure)')], ['builders-a-viret', t('Contrat de Viret (Tyndare)', 'Viret’s contract (Tyndare)')], ['fever-a-moreau', t('Dossier Moreau (Pallas Rift)', 'Moreau file (Pallas Rift)')],
    ['bench-3-4-asch', t('Signature de Halloran (Khepri Forge)', 'Halloran’s signature (Khepri Forge)')], ['bench-a-cages', t('Colons de Cocyte (Khepri Forge)', 'Cocyte colonists (Khepri Forge)')]]
    .map(([id, label]) => Object.freeze({ id, label, held: save => annexStateV188(save, annexMissionSpecV188(id).campaign).done.includes(id) }))
]);
/** People who come aboard at the end of a mission (§15.9, §16.9, §17.9, §18.9): specialists, not combat crew. */
export const ANNEX_PASSENGERS_V188 = Object.freeze({
  fever: Object.freeze({ name: 'Dr Hana Szabo', gift: 'medical', effect: t('bloc médical : +1 fourniture médicale par opération réussie', 'medical bay: +1 medical supply per successful operation') }),
  synth: Object.freeze({ name: 'Marta Oyelaran', gift: 'alloy', effect: t('atelier : +1 alliage par opération réussie', 'workshop: +1 alloy per successful operation') }),
  builders: Object.freeze({ name: 'Grue', gift: 'research', effect: t('relevés de Grue : +1 recherche par opération réussie', 'Grue’s surveys: +1 research per successful operation') }),
  bench: Object.freeze({ name: 'Rask', gift: 'credits', amount: 25, effect: t('contacts de Rask : +25 crédits par opération réussie', 'Rask’s contacts: +25 credits per successful operation') })
});

// —— State ——
const createState = () => ({ phase: null, callDay: null, acceptedDay: null, arrived: {}, done: [], contracts: {}, choices: {}, records: {}, crises: {}, scenesSeen: [], ending: null, endingDay: null, passenger: null });
export function createAnnexCampaignsV188() { return { schema: 188, treatments: 0, campaigns: Object.fromEntries(ANNEX_CAMPAIGNS_V188.map(def => [def.id, createState()])) }; }
const orderDone = (state, arc) => arc.order.every(id => state.done.includes(id));
const wanted = (entry, state) => !entry.when || Boolean(entry.when(state));
const arcSettled = (def, state, arc) => orderDone(state, arc) && def.choices.every(entry => entry.arc !== arc.arc || !wanted(entry, state) || state.choices[entry.id])
  && def.crises.every(entry => entry.arc !== arc.arc || !wanted(entry, state) || state.crises[entry.id]?.phase === 'resolved');
const arcOpen = (def, state, arc) => state.phase === 'accepted' && (arc.arc === 1 || arcSettled(def, state, def.arcs[arc.arc - 2]) && arcOpen(def, state, def.arcs[arc.arc - 2]));
const complete = (def, state) => Boolean(state.ending) && def.crises.every(entry => !wanted(entry, state) || state.crises[entry.id]?.phase === 'resolved');
const sceneIds = def => [...idsOf(def), 'arrival-1', 'arrival-2', 'arrival-3', 'debrief-1', 'debrief-2', 'ending'];
function sceneAllowed(def, state, id) {
  if (id.startsWith('arrival-')) return Boolean(state.arrived[id.slice(8)]);
  if (id.startsWith('debrief-')) return arcSettled(def, state, def.arcs[Number(id.slice(8)) - 1]);
  return id === 'ending' ? Boolean(state.ending) : state.done.includes(id);
}
function normalizeRecord(raw) {
  const record = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const [key, value] of Object.entries(raw).slice(0, 12)) {
    if (!/^[\w-]{1,32}$/.test(key)) continue;
    if (typeof value === 'string' && /^[\w-]{1,32}$/.test(value)) record[key] = value;
    else if (Number.isFinite(value)) record[key] = clamp(Math.floor(value), 0, 99);
  }
  return record;
}
function normalizeState(def, raw) {
  const state = createState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;
  state.phase = PHASES.includes(raw.phase) ? raw.phase : null;
  state.callDay = state.phase ? day(raw.callDay) : null;
  if (state.phase !== 'accepted') return state;
  state.acceptedDay = day(raw.acceptedDay);
  state.done = Array.isArray(raw.done) ? idsOf(def).filter(id => raw.done.includes(id) && !annexMissionSpecV188(id)?.contract) : [];
  for (const mission of def.missions) if (mission.contract) { const value = Math.floor(Number(raw.contracts?.[mission.contract])); if (value > 0) state.contracts[mission.contract] = Math.min(99, value); }
  for (const id of state.done) { const record = normalizeRecord(raw.records?.[id]); if (Object.keys(record).length) state.records[id] = record; }
  for (const entry of def.choices) { const value = raw.choices?.[entry.id]; if (state.done.includes(entry.after) && Object.hasOwn(entry.options, String(value)) && wanted(entry, state)) state.choices[entry.id] = value; }
  state.ending = state.done.includes(def.ending.after) && typeof raw.ending === 'string' && Object.hasOwn(def.ending.options, raw.ending) ? raw.ending : null;
  state.endingDay = state.ending ? day(raw.endingDay) : null;
  for (const entry of def.crises) {
    const crisis = raw.crises?.[entry.id];
    if (!wanted(entry, state) || !crisis || typeof crisis.crisisId !== 'string' || !/^[\w-]{1,120}$/.test(crisis.crisisId)) continue;
    state.crises[entry.id] = crisis.phase === 'resolved' && OUTCOMES.includes(crisis.outcome) ? { phase: 'resolved', crisisId: crisis.crisisId, outcome: crisis.outcome } : { phase: 'alert', crisisId: crisis.crisisId, outcome: null };
  }
  for (const arc of def.arcs) { const value = arcOpen(def, state, arc) ? day(raw.arrived?.[arc.arc]) : null; if (value) state.arrived[arc.arc] = value; }
  state.scenesSeen = Array.isArray(raw.scenesSeen) ? sceneIds(def).filter(id => raw.scenesSeen.includes(id) && sceneAllowed(def, state, id)) : [];
  state.passenger = def.recruit && state.done.includes(def.recruit.after) && ['aboard', 'declined'].includes(raw.passenger) ? raw.passenger : null;
  return state;
}
export function normalizeAnnexCampaignsV188(raw) {
  const value = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return { schema: 188, treatments: clamp(Math.floor(Number(value.treatments)) || 0, 0, ANNEX_CAMPAIGN_RULES_V188.treatmentsMax),
    campaigns: Object.fromEntries(ANNEX_CAMPAIGNS_V188.map(def => [def.id, normalizeState(def, value.campaigns?.[def.id])])) };
}
export const annexStateV188 = (save, id) => normalizeState(DEFS.get(id), save?.annexCampaignsV188?.campaigns?.[id]);
function write(save, id, mutate) {
  const all = normalizeAnnexCampaignsV188(save.annexCampaignsV188);
  if (mutate(all.campaigns[id], all) === false) return false;
  save.annexCampaignsV188 = normalizeAnnexCampaignsV188(all);
  return true;
}

// —— Unlocking (§13.5) and the call ——
export const annexCompleteV188 = (save, id) => complete(DEFS.get(id), annexStateV188(save, id));
/** Side campaigns finished, « La Saison des Reines » included. */
export const sideCampaignsCompletedV188 = save => Number(queensCampaignCompleteV188(save)) + ANNEX_CAMPAIGNS_V188.filter(def => annexCompleteV188(save, def.id)).length;
export function annexUnlockedV188(save, id) {
  const def = DEFS.get(id);
  return mainCampaignCompleteV188(save) && sideCampaignsCompletedV188(save) >= def.unlock.completed && def.unlock.needs.every(other => annexCompleteV188(save, other));
}
/** The campaign whose call reaches the Tantalus now, or null: one at a time, a few days apart. */
export function annexCallDueV188(save) {
  if (!mainCampaignCompleteV188(save) || !save?.clock) return null;
  const queens = queensStateV188(save), states = ANNEX_CAMPAIGNS_V188.map(def => annexStateV188(save, def.id));
  if (queens.phase !== 'accepted' || states.some(state => state.phase === 'call')) return null; // the first call is answered first
  const last = Math.max(queens.acceptedDay || 0, ...states.map(state => state.acceptedDay || 0));
  if (today(save) < last + ANNEX_CAMPAIGN_RULES_V188.callGapDays) return null;
  return ANNEX_CAMPAIGNS_V188.find((def, index) => !states[index].phase && annexUnlockedV188(save, def.id))?.id || null;
}
/** Records the call; returns the late message to file in the journal, or null. Mutates the candidate save. */
export function receiveAnnexCallV188(save) {
  const id = annexCallDueV188(save);
  if (!id) return null;
  const { call } = DEFS.get(id), now = today(save), value = infestation(save, call.worldId);
  write(save, id, state => { state.phase = 'call'; state.callDay = now; });
  return { id: `campaign-annex-${id}-call`, kind: 'campaign', worldId: call.worldId, sentDay: Math.max(1, now - call.delay), receivedDay: now, phase: 'during', values: value === null ? {} : { infestation: value } };
}
export const annexCallPendingV188 = save => ANNEX_CAMPAIGNS_V188.find(def => annexStateV188(save, def.id).phase === 'call')?.id || null;
export function acceptAnnexCallV188(save, id) {
  if (!DEFS.has(id) || annexStateV188(save, id).phase !== 'call') return false;
  write(save, id, state => { state.phase = 'accepted'; state.acceptedDay = today(save); });
  syncAnnexRoutesV188(save);
  return true;
}

// —— Routes and arrivals ——
/** Worlds an arc needs on the map: its own, and the one of a reused chapter that takes place elsewhere (the Nostromo). */
const arcWorlds = (def, arc) => [arc.worldId, ...arc.order.map(id => def.chapters[id]?.worldId).filter(Boolean)];
/** Opens the route of every open arc; an arc that opens while the Tantalus is already there counts as an arrival. */
export function syncAnnexRoutesV188(save) {
  const unlocked = save?.galaxy?.unlockedWorldIds;
  if (!Array.isArray(unlocked)) return false;
  let changed = false;
  for (const def of ANNEX_CAMPAIGNS_V188) for (const arc of def.arcs) {
    const state = annexStateV188(save, def.id);
    if (!arcOpen(def, state, arc)) continue;
    for (const id of arcWorlds(def, arc)) if (!unlocked.includes(id)) { unlocked.push(id); changed = true; }
    if (!state.arrived[arc.arc] && shipWorld(save) === arc.worldId) { write(save, def.id, next => { next.arrived[arc.arc] = today(save); }); changed = true; }
  }
  return changed;
}
export function annexUpkeepDueV188(save) {
  const unlocked = save?.galaxy?.unlockedWorldIds || [];
  return ANNEX_CAMPAIGNS_V188.some(def => {
    const state = annexStateV188(save, def.id);
    return state.phase === 'accepted' && (def.arcs.some(arc => arcOpen(def, state, arc) && (arcWorlds(def, arc).some(id => !unlocked.includes(id)) || !state.arrived[arc.arc] && shipWorld(save) === arc.worldId))
      || def.crises.some(entry => wanted(entry, state) && state.crises[entry.id]?.phase !== 'resolved'));
  });
}
/** Inside the jump settlement: first arrival in the orbit of an open arc. Returns the messages to file. */
export function recordAnnexArrivalsV188(save, settlement) {
  const jump = save?.galaxy?.jumpV116;
  if (settlement?.status !== 'arrived' || jump?.phase !== 'arrived') return [];
  const messages = [], now = today(save);
  for (const def of ANNEX_CAMPAIGNS_V188) for (const arc of def.arcs) {
    const state = annexStateV188(save, def.id);
    if (arc.worldId !== jump.destinationId || state.arrived[arc.arc] || !arcOpen(def, state, arc)) continue;
    write(save, def.id, next => { next.arrived[arc.arc] = now; });
    const value = infestation(save, arc.worldId);
    messages.push({ id: `campaign-annex-${def.id}-arrival-${arc.arc}-${jump.completedAt}`, kind: 'campaign', worldId: arc.worldId, sentDay: now, receivedDay: now, phase: 'after', values: value === null ? {} : { infestation: value } });
  }
  return messages;
}
/** Text entry of a campaign message for travel-messages-v188.js: { from, body } or null. */
export function annexMessageTextV188(message) {
  const [, id, kind, arc] = /^campaign-annex-([a-z]+)-(call|arrival)(?:-(\d))?/.exec(String(message?.id || '')) || [], def = DEFS.get(id);
  if (!def) return null;
  return kind === 'call' ? def.call : def.arcs[Number(arc) - 1] ? { from: def.arcs[Number(arc) - 1].place, body: def.arcs[Number(arc) - 1].arrival } : null;
}

/** An arc is over: its missions, its decisions and its crisis. */
export const annexArcCompleteV188 = (save, id, arc) => { const def = DEFS.get(id), state = annexStateV188(save, id); return arcOpen(def, state, def.arcs[arc - 1]) && arcSettled(def, state, def.arcs[arc - 1]); };

// —— Mission locks ——
const LOCK_TEXT = Object.freeze({
  call: t('Répondez d’abord à l’appel (salle de briefing).', 'First answer the call (briefing room).'),
  waiting: t('Un appel arrivera au Tantalus.', 'A call will reach the Tantalus.'),
  arc: t('Terminez d’abord l’arc précédent de « {title} ».', 'Finish the previous arc of "{title}" first.'),
  orbit: t('Le Tantalus doit être en orbite de {world} : carte galactique, saut hyperspatial.', 'The Tantalus must be in orbit of {world}: galaxy map, hyperspace jump.'),
  previous: t('Terminez d’abord « {mission} ».', 'Finish "{mission}" first.'),
  crisis: t('Alerte à bord : réglez d’abord la crise du Tantalus.', 'Alert aboard: deal with the crisis on the Tantalus first.'),
  done: t('Mission déjà accomplie dans cette campagne.', 'Mission already completed in this campaign.')
});
const nameOf = (def, id) => def.chapters[id]?.title || annexMissionSpecV188(id)?.title || t(id, id);
/** Why a mission cannot be launched: { reason, text } or null. Reused chapters are never locked. */
export function annexLockV188(save, campaignId) {
  const mission = annexMissionSpecV188(campaignId);
  if (!mission) return null;
  const def = DEFS.get(mission.campaign), state = annexStateV188(save, def.id), arc = def.arcs[mission.arc - 1];
  const lock = (reason, values = {}, text = LOCK_TEXT[reason]) => Object.freeze({ reason, text: Object.freeze({ fr: fill(text.fr, Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.fr]))), en: fill(text.en, Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.en]))) }) });
  if (!state.phase) return annexUnlockedV188(save, def.id) ? lock('waiting') : lock('main', {}, def.unlockText);
  if (state.phase !== 'accepted') return lock('call');
  if (!arcOpen(def, state, arc)) return lock('arc', { title: def.title });
  if (state.done.includes(campaignId)) return lock('done');
  if (shipWorld(save) !== arc.worldId) return lock('orbit', { world: arc.place });
  if (Object.values(state.crises).some(entry => entry.phase === 'alert')) return lock('crisis');
  const index = arc.order.indexOf(campaignId), needed = index > 0 ? arc.order[index - 1] : index < 0 ? arc.order[0] : null;
  if (needed && !state.done.includes(needed)) return lock('previous', { mission: nameOf(def, needed) });
  const own = def.locks[campaignId];
  if (own && (own.after && !state.done.includes(own.after) || own.when && !own.when(state))) return lock('own', {}, own.text);
  return null;
}
export const filterAnnexCampaignsV188 = (save, campaigns) => { const active = save?.strategy?.currentOperation?.campaignId; return campaigns.filter(entry => entry.id === active || !entry.annexCampaignV188 || !annexLockV188(save, entry.id)); };

// —— Results ——
export function applyAnnexFxV188(save, fx) {
  if (!fx) return;
  const resources = save.galaxy?.resources, systems = save.hub?.systems, crew = Array.isArray(save.crew) ? save.crew : [];
  for (const [key, value] of Object.entries(fx)) {
    if (['credits', 'alloy', 'medical', 'research'].includes(key) && resources) resources[key] = Math.max(0, (Number(resources[key]) || 0) + value);
    else if (['morale', 'supplies'].includes(key) && systems) systems[key] = clamp((Number(systems[key]) || 0) + value, 0, 100);
    else if (key === 'stress') for (const member of crew) { if (Number.isFinite(member?.stress)) member.stress = clamp(member.stress + value, 0, 100); }
    else if (key === 'loyalty') { for (const [id, change] of Object.entries(value)) { const member = crew.find(entry => entry?.id === id); if (Number.isFinite(member?.loyalty)) member.loyalty = clamp(member.loyalty + change, 0, 100); } }
    else if (key === 'colonists' && value > 0) addColonyPopulationV188(save, value);
  }
}
/**
 * In the operation's resolution transaction (mutates the candidate save). `result`: `engine.annexMissionResultV188()`;
 * `hiveEnding`: what was decided at Éloïse's nexus. Returns { kind: 'step'|'side'|'contract', ... } or null.
 */
export function applyAnnexOperationResultV188(save, { success, campaignId, result = null, hiveEnding = null } = {}) {
  const place = placeOf(campaignId);
  // A passenger's work, whatever the operation; treatments used on the ground are used.
  if (success) for (const [id, person] of Object.entries(ANNEX_PASSENGERS_V188)) if (annexStateV188(save, id).passenger === 'aboard') applyFx(save, { [person.gift]: person.amount || 1 });
  if (result?.campaignId === campaignId && Number.isFinite(result.treatmentsLeft)) save.annexCampaignsV188 = normalizeAnnexCampaignsV188({ ...normalizeAnnexCampaignsV188(save.annexCampaignsV188), treatments: result.treatmentsLeft });
  if (!success || !place) return null;
  const { def, arc, mission } = place, state = annexStateV188(save, def.id), R = ANNEX_CAMPAIGN_RULES_V188;
  if (!arcOpen(def, state, arc)) return null;
  if (mission?.contract) {
    let count = 0;
    write(save, def.id, (next, all) => { count = next.contracts[mission.contract] = Math.min(99, (next.contracts[mission.contract] || 0) + 1); if (def.id === 'fever') all.treatments = Math.min(R.treatmentsMax, all.treatments + R.treatmentContractGift); });
    return { kind: 'contract', campaign: def.id, id: campaignId, count };
  }
  const index = arc.order.indexOf(campaignId);
  if (state.done.includes(campaignId) || index > 0 && !state.done.includes(arc.order[index - 1]) || index < 0 && !state.done.includes(arc.order[0])) return null; // a replay, or out of turn
  const record = normalizeRecord(result?.campaignId === campaignId ? result.record : null);
  write(save, def.id, (next, all) => {
    next.done = [...next.done, campaignId];
    if (Object.keys(record).length) next.records[campaignId] = record;
    // The colony post that treated Noor leaves its last dose, before Moreau’s protocol is found.
    if (campaignId === R.firstTreatmentMission) all.treatments = Math.min(R.treatmentsMax, all.treatments + R.firstTreatment);
    if (campaignId === R.treatmentMission) all.treatments = Math.min(R.treatmentsMax, all.treatments + R.treatmentsGiven);
  });
  for (const [key, values] of Object.entries(def.recordFx[campaignId] || {})) applyFx(save, values[record[key]]);
  if (def.ending.fromResult && campaignId === def.ending.after) setEnding(save, def, Object.hasOwn(def.ending.options, String(hiveEnding)) ? hiveEnding : def.ending.fallback);
  syncAnnexRoutesV188(save);
  return { kind: index < 0 ? 'side' : 'step', campaign: def.id, id: campaignId };
}
const applyFx = applyAnnexFxV188;
function setEnding(save, def, key) {
  write(save, def.id, state => { state.ending = key; state.endingDay = today(save); });
  applyFx(save, def.ending.options[key].fx);
}
export function annexEvidenceV188(save) {
  const pieces = ANNEX_EVIDENCE_V188.filter(entry => entry.held(save)), egg = queensConsequencesV188(save).qz17ThreadPiece ? 1 : 0;
  return Object.freeze({ count: Math.min(ANNEX_CAMPAIGN_RULES_V188.evidenceTotal, pieces.length + egg), egg: Boolean(egg), held: Object.freeze(pieces.map(entry => entry.id)) });
}
/** What the campaigns hand to a mission at launch (`engine.start` option `annexCampaignsV188`). */
export function annexStartOptionsV188(save, campaignId) {
  const mission = annexMissionSpecV188(campaignId), fever = annexStateV188(save, 'fever'), R = ANNEX_CAMPAIGN_RULES_V188;
  if (!mission) return null;
  return { completed: ANNEX_CAMPAIGNS_V188.flatMap(def => annexStateV188(save, def.id).done), filters: fever.done.includes(R.filterMission), treatments: normalizeAnnexCampaignsV188(save?.annexCampaignsV188).treatments,
    // §17.8 « Le marché » and the egg left to Rask (§14.8): the company has a strain to use at the test bench.
    pressure: mission.campaign === 'bench' ? (fever.ending === 'deal' ? R.dealPressure : 0) + (queensConsequencesV188(save).companySpecimen ? R.specimenPressure : 0) : 0 };
}

// —— Crises aboard ——
const activeCrisis = save => { const crisis = save?.hub?.activeCrisis; return crisis && typeof crisis === 'object' ? crisis : null; };
const eachCrisis = function* (save) { for (const def of ANNEX_CAMPAIGNS_V188) { const state = annexStateV188(save, def.id); for (const entry of def.crises) if (wanted(entry, state)) yield { def, entry, current: state.crises[entry.id] || null }; } };
function arm(save, def, entry, createCrisis) {
  const created = createCrisis(save, { kind: entry.kind, deck: entry.deck, ...(entry.roomId ? { roomId: entry.roomId } : {}), force: true }), saved = activeCrisis(save);
  if (!created?.id || saved?.id !== created.id) return null;
  saved.count = entry.count;
  write(save, def.id, state => { state.crises[entry.id] = { phase: 'alert', crisisId: String(created.id), outcome: null }; });
  return Object.freeze({ campaign: def.id, id: entry.id, crisisId: String(created.id), notice: entry.notice });
}
/** Starts the crisis that is due, or arms a lost one again; closes one the hub already closed. Returns the notice to show, or null. */
export function syncAnnexCrisesV188(save, createCrisis) {
  if (!save?.hub || typeof createCrisis !== 'function') return null;
  const running = activeCrisis(save), alerts = Array.isArray(save.galaxy?.alerts) ? save.galaxy.alerts : [];
  for (const { def, entry, current } of eachCrisis(save)) {
    if (current?.phase === 'resolved') continue;
    if (current) {
      if (running?.id === current.crisisId && running.resolved !== true) continue;
      const outcome = ['resolved', 'player-down'].find(value => alerts.some(alert => alert?.id === `alert-${current.crisisId}-${value}`)) || (running?.id === current.crisisId ? 'resolved' : null);
      if (outcome) { resolveAnnexCrisisV188(save, current.crisisId, outcome); continue; }
    }
    if (running && running.resolved !== true) return null; // another alert aboard comes first
    return arm(save, def, entry, createCrisis);
  }
  return null;
}
/** The hub reports the end of a crisis. True when it was one of ours. */
export function resolveAnnexCrisisV188(save, crisisId, hubOutcome) {
  for (const { def, entry, current } of eachCrisis(save)) if (current?.phase === 'alert' && current.crisisId === crisisId) {
    write(save, def.id, state => { state.crises[entry.id] = { phase: 'resolved', crisisId, outcome: hubOutcome === 'resolved' ? 'neutralised' : 'extracted' }; });
    syncAnnexRoutesV188(save);
    return true;
  }
  return false;
}

// —— What the briefing table shows next ——
const UI = Object.freeze({
  accept: t('ACCEPTER', 'ACCEPT'), later: t('PLUS TARD', 'LATER'), next: t('CONTINUER', 'CONTINUE'), aboard: t('BIENVENUE À BORD', 'WELCOME ABOARD'), decline: t('DÉCLINER', 'DECLINE'),
  arrival: t('Arrivée · {world}', 'Arrival · {world}'), debrief: t('Bilan · {title}', 'Debrief · {title}'), passenger: t('Une place à bord', 'A berth aboard'), jump: t('Route : {days} jours, {fuel} de carburant.', 'Route: {days} days, {fuel} fuel.'), here: t('Le Tantalus est déjà en orbite.', 'The Tantalus is already in orbit.')
});
const callFor = (def, save, lang, { fuel, days }) => `${def.call.text[lang]}\n\n${shipWorld(save) === def.call.worldId ? UI.here[lang] : fill(UI.jump[lang], { fuel, days })}`;
/**
 * The next thing to show, or null: { campaign, kind, id, art, title, text, cinematic, options:[{ id, label }] }.
 * kind: 'call' | 'scene' | 'choice' | 'ending' | 'passenger'. `annexSettleBeatV188` records it.
 */
export function annexBeatV188(save, language = 'fr', { fuel = null, days = null } = {}) {
  const lang = L(language), out = (def, kind, id, data) => Object.freeze({ campaign: def.id, kind, id, art: def.art, cinematic: null, options: [{ id: 'continue', label: UI.next[lang] }], ...data });
  for (const def of ANNEX_CAMPAIGNS_V188) {
    const state = annexStateV188(save, def.id), unseen = id => !state.scenesSeen.includes(id);
    if (state.phase === 'call') return out(def, 'call', 'call', { cinematic: null, title: def.call.title[lang], text: callFor(def, save, lang, { fuel, days }), options: [{ id: 'accept', label: UI.accept[lang] }, { id: 'later', label: UI.later[lang] }] });
    if (state.phase !== 'accepted') continue;
    const finals = [];
    for (const arc of def.arcs) {
      if (!arcOpen(def, state, arc)) break;
      if (state.arrived[arc.arc] && unseen(`arrival-${arc.arc}`)) return out(def, 'scene', `arrival-${arc.arc}`, { art: annexMissionSpecV188(arc.order.find(id => annexMissionSpecV188(id)))?.art || def.art, title: fill(UI.arrival[lang], { world: arc.place[lang] }), text: fill(arc.arrival[lang], { nowInfestation: infestation(save, arc.worldId) }) });
      const listed = [...arc.order, ...def.missions.filter(entry => entry.arc === arc.arc && entry.giver).map(entry => entry.id)], due = listed.find(id => state.done.includes(id) && unseen(id));
      if (due) {
        const mission = annexMissionSpecV188(due), returned = mission?.returned || def.chapters[due]?.returned || null;
        return out(def, 'scene', due, { art: mission?.art || def.art, cinematic: def.cinematics[due] || null, title: nameOf(def, due)[lang], text: decipherDebriefV188(due, returned?.[lang] || null, state.records[due], lang) });
      }
      const choice = def.choices.find(entry => entry.arc === arc.arc && state.done.includes(entry.after) && wanted(entry, state) && !state.choices[entry.id]);
      if (choice) return out(def, 'choice', choice.id, { art: choice.art, cinematic: choice.cinematic || null, title: choice.title[lang], text: choice.text[lang], options: Object.entries(choice.options).map(([id, option]) => ({ id, label: option.label[lang] })) });
      if (arc.arc < 3 && arcSettled(def, state, arc) && unseen(`debrief-${arc.arc}`)) finals.push(out(def, 'scene', `debrief-${arc.arc}`, { title: fill(UI.debrief[lang], { title: arc.place[lang] }), text: def.debriefs[arc.arc][lang] }));
    }
    if (def.recruit && state.done.includes(def.recruit.after) && !state.passenger && (!def.recruit.needsRask || raskAlive(save)))
      return out(def, 'passenger', 'passenger', { person: ANNEX_PASSENGERS_V188[def.id].name, title: UI.passenger[lang], text: `${def.recruit.text[lang]}\n\n${ANNEX_PASSENGERS_V188[def.id].effect[lang]}.`, options: [{ id: 'aboard', label: UI.aboard[lang] }, { id: 'declined', label: UI.decline[lang] }] });
    if (finals.length) return finals[0];
    if (!state.ending && state.done.includes(def.ending.after) && !def.ending.fromResult) {
      const evidence = annexEvidenceV188(save).count, refused = [];
      const options = Object.entries(def.ending.options).filter(([, option]) => { const open = !option.when || option.when(state, evidence); if (!open) refused.push(`${option.label[lang]} — ${option.why[lang]}`); return open; }).map(([id, option]) => ({ id, label: option.label[lang] }));
      return out(def, 'ending', 'ending', { art: def.ending.art || def.art, title: def.ending.title[lang], text: [fill(def.ending.text[lang], { evidence }), ...refused].join('\n\n'), options });
    }
    if (state.ending && unseen('ending')) { const option = def.ending.options[state.ending]; return out(def, 'scene', 'ending', { art: def.ending.art || def.art, cinematic: option.cinematic || null, title: option.title[lang], text: option.text[lang] }); }
  }
  return null;
}
const raskAlive = save => { const facts = queensConsequencesV188(save); return facts.raskInformant || facts.companySpecimen; };
/** Records what was read or decided. Returns { ok, text } (`text`: what follows a decision, or null). Mutates the candidate save. */
export function settleAnnexBeatV188(save, beat, optionId = 'continue', language = 'fr') {
  const def = DEFS.get(beat?.campaign), lang = L(language), current = def && annexBeatV188(save, lang);
  if (!current || current.campaign !== def.id || current.kind !== beat.kind || current.id !== beat.id) return { ok: false, text: null };
  if (beat.kind === 'call') return optionId === 'accept' && acceptAnnexCallV188(save, def.id) ? { ok: true, text: def.call.accepted[lang] } : { ok: false, text: null };
  if (beat.kind === 'scene') return { ok: write(save, def.id, state => { state.scenesSeen = [...state.scenesSeen, beat.id]; }), text: null };
  if (!current.options.some(option => option.id === optionId)) return { ok: false, text: null };
  if (beat.kind === 'passenger') return { ok: write(save, def.id, state => { state.passenger = optionId; }), text: null };
  if (beat.kind === 'ending') { setEnding(save, def, optionId); return { ok: true, text: null }; }
  const option = def.choices.find(entry => entry.id === beat.id).options[optionId];
  write(save, def.id, state => { state.choices[beat.id] = optionId; });
  applyFx(save, option.fx); syncAnnexRoutesV188(save);
  return { ok: true, text: option.result[lang] };
}

// —— Panel of the briefing table ——
const PANEL = Object.freeze({
  heading: t('CAMPAGNE ANNEXE', 'SIDE CAMPAIGN'), locked: t('Verrouillée', 'Locked'), call: t('Appel en attente', 'Call waiting'), accepted: t('En cours', 'In progress'), complete: t('Terminée', 'Complete'),
  orbitHere: t('Le Tantalus est en orbite de {world}.', 'The Tantalus is in orbit of {world}.'), orbitAway: t('Route de {world} : {days} jours, {fuel} de carburant.', 'Route to {world}: {days} days, {fuel} fuel.'), later: t('à venir', 'to come'), unknown: t('Destination inconnue', 'Unknown destination'),
  side: t('Annexe', 'Side mission'), contracts: t('Contrats locaux', 'Local contracts'), done: t('terminé', 'complete'), ending: t('Fin : {title}', 'Ending: {title}'), choice: t('Décision', 'Decision'), crisis: t('ALERTE À BORD', 'ALERT ABOARD'), crisisOver: t('Alerte à bord terminée', 'Alert aboard over'),
  evidence: t('Dossier QZ17 : {evidence} pièces sur 7', 'QZ17 file: {evidence} of 7 documents'), aboard: t('À bord : {name}', 'Aboard: {name}'), treatments: t('Traitements d’exposition précoce : {count}', 'Early exposure treatments: {count}'), filters: t('Filtres améliorés', 'Improved filters')
});
/** One block per annex campaign the player has heard of, plus one line for each that is still locked. */
export function annexSnapshotV188(save, language = 'fr', { fuel = () => null, days = () => null } = {}) {
  const lang = L(language), all = normalizeAnnexCampaignsV188(save?.annexCampaignsV188);
  return Object.freeze(ANNEX_CAMPAIGNS_V188.map(def => {
    const state = all.campaigns[def.id], finished = complete(def, state), status = !state.phase ? 'locked' : state.phase === 'call' ? 'call' : finished ? 'complete' : 'accepted';
    const step = id => Object.freeze({ id, label: annexMissionSpecV188(id)?.step || def.chapters[id]?.step || PANEL.side[lang], name: nameOf(def, id)[lang], done: state.done.includes(id) });
    const arcs = def.arcs.map(arc => {
      const open = arcOpen(def, state, arc), settled = open && arcSettled(def, state, arc), steps = arc.order.map(step), next = steps.find(entry => !entry.done) || null, missions = def.missions.filter(entry => entry.arc === arc.arc), lock = next && annexLockV188(save, next.id);
      return Object.freeze({ arc: arc.arc, title: open || state.phase === 'accepted' && arc.arc === 1 ? arc.title[lang] : `${PANEL.unknown[lang]} — ${PANEL.later[lang]}`, open, complete: settled, steps: Object.freeze(steps), nextId: next?.id || null,
        sides: Object.freeze(missions.filter(entry => entry.giver).map(entry => step(entry.id))), contracts: Object.freeze(missions.filter(entry => entry.contract).map(entry => ({ name: entry.title[lang], count: state.contracts[entry.contract] || 0 }))),
        orbit: !open || settled ? null : shipWorld(save) === arc.worldId ? fill(PANEL.orbitHere[lang], { world: arc.place[lang] }) : fill(PANEL.orbitAway[lang], { world: arc.place[lang], days: days(arc.worldId), fuel: fuel(arc.worldId) }), blocked: lock && lock.reason !== 'orbit' ? lock.text[lang] : null });
    });
    const notes = [];
    for (const entry of def.choices) if (state.choices[entry.id]) notes.push(`${PANEL.choice[lang]} · ${entry.options[state.choices[entry.id]].label[lang]}`);
    for (const entry of def.crises) if (state.crises[entry.id]) notes.push(state.crises[entry.id].phase === 'alert' ? `${PANEL.crisis[lang]} · ${entry.notice[lang]}` : PANEL.crisisOver[lang]);
    if (state.passenger === 'aboard') notes.push(`${fill(PANEL.aboard[lang], { name: ANNEX_PASSENGERS_V188[def.id].name })} · ${ANNEX_PASSENGERS_V188[def.id].effect[lang]}`);
    if (def.id === 'fever' && all.treatments) notes.push(fill(PANEL.treatments[lang], { count: all.treatments }));
    if (def.id === 'fever' && state.done.includes(ANNEX_CAMPAIGN_RULES_V188.filterMission)) notes.push(PANEL.filters[lang]);
    if (def.id === 'bench' && state.phase === 'accepted') notes.push(fill(PANEL.evidence[lang], { evidence: annexEvidenceV188(save).count }));
    if (state.ending) notes.push(fill(PANEL.ending[lang], { title: def.ending.options[state.ending].title[lang] }));
    const opened = arcs.filter(arc => arc.open);
    return Object.freeze({ id: def.id, heading: `${PANEL.heading[lang]} · « ${def.title[lang]} »`, accent: def.accent, status, statusLabel: PANEL[status][lang], hint: status === 'locked' ? def.unlockText[lang] : null, arcs: Object.freeze(arcs),
      currentArc: (opened.find(arc => !arc.complete) || opened.at(-1))?.arc || 0, contractsLabel: PANEL.contracts[lang], doneLabel: PANEL.done[lang], notes: Object.freeze(notes) });
  }));
}

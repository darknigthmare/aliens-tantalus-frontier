// V188 spec 015 — interstellar voyage of the Tantalus (owner decisions of 2026-11-23).
// Pure rules, state and texts (FR/EN); no DOM. The additive save field is `voyageV188`.
//
// Flow: the jump is CONFIRMED at the navigation table (`confirmVoyageV188`), the player walks to the pod,
// lies down (`departVoyageV188`), sleeps, sometimes wakes mid-route (rare, deterministic per save), and the
// arrival is settled by the existing jump rules (`prepareJumpV116` → `confirmJumpV115`, fuel debited on
// arrival, `arriveVoyageV188`). A save written at any step resumes at that step.
//
// Numbers marked [PROPOSÉ] are project choices (bible §13.8). ARGOS is the project's ship computer (§1).
import { WORLDS } from './worlds-v188.js';
import { getJumpReadinessV115, prepareJumpV116, confirmJumpV115, getShipWorldIdV116, JUMP_CHARGE_MS_V116 } from './galaxy-jump-v115.js';
import { applyJumpTravelTimeV188, infestationJumpGuidanceV188 } from './galaxy-travel-v188.js';
import { landingSiteCatalogueV188 } from './landing-sites-v188.js';
import { jumpLegV188, closedZoneForWorldV188, isWorldOffChartV188, legKindTextV188, tankRangeLyV188, chartSectorV188, worldChartPositionV188 } from './star-chart-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });
const L = language => language === 'en' ? 'en' : 'fr';
const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
// French decimals take a comma (« 4,2 années-lumière »); review 2026-12-05.
const lyText = (ly, language) => L(language) === 'fr' ? String(ly).replace('.', ',') : ly;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const int = (value, low, high, fallback = low) => { const number = Math.floor(Number(value)); return Number.isFinite(number) ? clamp(number, low, high) : fallback; };
const worldKnown = id => typeof id === 'string' && WORLDS.some(world => world.id === id);
function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

export const VOYAGE_LOG_MAX_V188 = 40;
// [PROPOSÉ] supplies: a sleeping crew draws one unit per 7 days; an awake crew one unit per day.
export const VOYAGE_SUPPLY_RULES_V188 = Object.freeze({ sleepDaysPerUnit: 7, awakePerDay: 1, rationingMorale: 5 });
// [PROPOSÉ] mid-route wakes: never on the first jump, never on a trip shorter than 5 days, never on two
// jumps in a row; otherwise 18 chances in 100, drawn from the save (creation time and profile) and the jump count.
export const VOYAGE_WAKE_RULES_V188 = Object.freeze({ chancePercent: 18, minDays: 5, minJumpsBetween: 2, awakeDays: 1 });

/** Days of supplies drawn by a trip: `days` asleep, `awakeDays` awake. */
export function voyageSuppliesCostV188(days, awakeDays = 0) {
  const asleep = Math.max(0, Math.floor(Number(days) || 0)), awake = Math.max(0, Math.floor(Number(awakeDays) || 0));
  return (asleep > 0 ? Math.ceil(asleep / VOYAGE_SUPPLY_RULES_V188.sleepDaysPerUnit) : 0) + awake * VOYAGE_SUPPLY_RULES_V188.awakePerDay;
}

// —— Mid-route wake events. `mode: 'card'` is settled by a choice card; `mode: 'aboard'` is played in the
// ship first (a search, or a real hub crisis), then settled. Every event has one choice that costs nothing,
// so the main line can never be blocked. Effects: systems (0-100), resources (never below 0), extra days. ——
const choice = (id, label, result, effects = {}, needs = null) => Object.freeze({ id, label, result, effects: Object.freeze(effects), needs: needs && Object.freeze(needs) });
export const WAKE_EVENTS_V188 = Object.freeze([
  Object.freeze({ id: 'breakdown', mode: 'card',
    title: t('Panne du circuit de refroidissement', 'Cooling loop failure'),
    text: t('ARGOS vous sort du sommeil au jour {day} du trajet. Le circuit de refroidissement des caissons perd de la pression. Sans intervention, il tiendra, mais le réacteur devra compenser jusqu’à l’arrivée.',
      'ARGOS brings you out of sleep on day {day} of the trip. The pods’ cooling loop is losing pressure. Left alone it will hold, but the reactor will have to compensate until arrival.'),
    choices: Object.freeze([
      choice('repair', t('Réparer avec les pièces de l’atelier (6 alliage)', 'Repair with workshop parts (6 alloy)'),
        t('La boucle est remise en pression. Vous retournez au caisson.', 'The loop is back under pressure. You return to the pod.'), { resources: { alloy: -6 } }, { alloy: 6 }),
      choice('compensate', t('Laisser le réacteur compenser', 'Let the reactor compensate'),
        t('Le réacteur compense. À l’arrivée, le réseau principal aura perdu de la marge.', 'The reactor compensates. On arrival the main grid will have lost some margin.'), { systems: { power: -8 } })
    ]) }),
  Object.freeze({ id: 'distress', mode: 'card',
    title: t('Signal de détresse', 'Distress signal'),
    text: t('ARGOS vous réveille au jour {day}. Une balise automatique répète un appel à moins d’une année-lumière de la route : un cargo à la dérive, sans réponse radio. L’appel a déjà plusieurs semaines.',
      'ARGOS wakes you on day {day}. An automatic beacon repeats a call less than a light-year off the route: a drifting freighter, no radio answer. The call is already several weeks old.'),
    choices: Object.freeze([
      choice('divert', t('Se dérouter (2 jours de plus)', 'Divert (2 more days)'),
        t('Le cargo est vide, ses capsules parties. Vous récupérez ses réserves et consignez sa position.', 'The freighter is empty, its lifeboats gone. You recover its stores and log its position.'),
        { resources: { alloy: 10, credits: 240 }, systems: { morale: 3 }, days: 2 }),
      choice('log', t('Consigner l’appel et poursuivre', 'Log the call and carry on'),
        t('L’appel est consigné au journal et relayé. L’équipage en parlera au réveil.', 'The call is logged and relayed. The crew will talk about it on waking.'), { systems: { morale: -2 } })
    ]) }),
  Object.freeze({ id: 'pod-fault', mode: 'card',
    title: t('Défaillance d’un caisson', 'Pod malfunction'),
    text: t('ARGOS vous réveille au jour {day}. Le caisson d’un membre d’Echo-9 affiche une dérive de température. Il peut être stabilisé, ou son occupant réveillé pour le reste du trajet.',
      'ARGOS wakes you on day {day}. The pod of an Echo-9 member shows a temperature drift. It can be stabilised, or its occupant woken for the rest of the trip.'),
    choices: Object.freeze([
      choice('stabilise', t('Stabiliser avec la pharmacie de bord (2 médical)', 'Stabilise with the ship’s pharmacy (2 medical)'),
        t('Le caisson est stabilisé. Son occupant ne saura rien.', 'The pod is stabilised. Its occupant will never know.'), { resources: { medical: -2 } }, { medical: 2 }),
      choice('wake', t('Réveiller son occupant', 'Wake its occupant'),
        t('Il passera le reste du trajet éveillé, seul avec ARGOS. Il puise dans les vivres.', 'He will spend the rest of the trip awake, alone with ARGOS. He draws on the stores.'), { systems: { supplies: -2, morale: -1 } })
    ]) }),
  Object.freeze({ id: 'hull-breach', mode: 'card',
    title: t('Impact sur la coque', 'Hull impact'),
    text: t('ARGOS vous réveille au jour {day}. Un impact a ouvert une fuite lente dans une soute. Le compartiment peut être colmaté, ou isolé jusqu’à l’arrivée.',
      'ARGOS wakes you on day {day}. An impact opened a slow leak in a hold. The compartment can be patched, or sealed off until arrival.'),
    choices: Object.freeze([
      choice('patch', t('Colmater (4 alliage)', 'Patch (4 alloy)'),
        t('La fuite est colmatée. La coque tient.', 'The leak is patched. The hull holds.'), { resources: { alloy: -4 } }, { alloy: 4 }),
      choice('seal', t('Isoler le compartiment', 'Seal off the compartment'),
        t('Le compartiment est isolé. La coque a perdu un peu d’intégrité.', 'The compartment is sealed off. The hull lost some integrity.'), { systems: { hull: -6 } })
    ]) }),
  Object.freeze({ id: 'stowaway', mode: 'aboard', aboard: 'search',
    title: t('Passager clandestin', 'Stowaway'),
    text: t('ARGOS vous réveille au jour {day}. Une présence non inscrite au manifeste respire dans la baie véhicules, pont industriel. Allez voir, puis décidez.',
      'ARGOS wakes you on day {day}. A presence missing from the manifest is breathing in the vehicle bay, industrial deck. Go and look, then decide.'),
    found: t('Derrière le pont élévateur, un colon de Port-Méridien, monté avec une caisse de fret. Il demande seulement à ne pas être renvoyé.',
      'Behind the vehicle lift, a Port-Méridien colonist who came up with a freight crate. He only asks not to be sent back.'),
    choices: Object.freeze([
      choice('enlist', t('L’inscrire au manifeste comme volontaire', 'Enter him on the manifest as a volunteer'),
        t('Il est inscrit au manifeste et mis au travail. Une bouche de plus, deux bras de plus.', 'He is entered on the manifest and put to work. One more mouth, two more hands.'), { systems: { supplies: -1, morale: 2 } }),
      choice('confine', t('Le consigner jusqu’à la prochaine escale', 'Confine him until the next stop'),
        t('Il passe le trajet consigné aux quartiers. L’équipage n’aime pas ça.', 'He spends the trip confined to quarters. The crew does not like it.'), { systems: { morale: -2 } })
    ]) }),
  Object.freeze({ id: 'intruder', mode: 'aboard', aboard: 'crisis',
    title: t('Alerte de pont', 'Deck alert'),
    text: t('ARGOS vous réveille au jour {day}. Une alerte de confinement s’est déclarée à bord pendant le sommeil. Elle doit être traitée sur place avant de reprendre la route.',
      'ARGOS wakes you on day {day}. A containment alert broke out aboard during sleep. It must be dealt with on the spot before the trip resumes.'),
    choices: Object.freeze([
      choice('resume', t('Reprendre le sommeil', 'Go back to sleep'),
        t('L’alerte est close. Vous retournez au caisson.', 'The alert is closed. You return to the pod.'), {})
    ]) })
]);
export const WAKE_EVENT_IDS_V188 = Object.freeze(WAKE_EVENTS_V188.map(entry => entry.id));
export const wakeEventV188 = id => WAKE_EVENTS_V188.find(entry => entry.id === id) || null;
/** Where the stowaway is found: deck 2 (industrial), vehicle bay. Read by the hub layer. */
export const VOYAGE_SEARCH_TARGET_V188 = Object.freeze({ deck: 2, roomId: 'vehicle-bay' });

/** The thresholds `getJumpReadinessV115` checks: a mid-route incident never pushes the ship below them. */
export const JUMP_SAFETY_FLOORS_V188 = Object.freeze({ hull: 30, power: 35, oxygen: 35 });

// —— State ——
export function createVoyageV188() {
  return { schema: 188, jumps: 0, sleepDays: 0, awakeDays: 0, lastWakeJump: 0, wakeSeen: [], sequenceSeen: false,
    pending: null, transit: null, lastArrival: null, log: [], landingSites: {}, forceWake: null, stowaway: null };
}
// Owner decision V-5 (2026-11-28): the fate of the stowaway after the wake (voyage-stowaway-v188.js).
// `{ fate: 'aboard' | 'confined' | 'ashore', day, jump, worldId, messaged }`; additive, null before the wake.
function normalizeStowaway(raw) {
  if (!raw || typeof raw !== 'object' || !['aboard', 'confined', 'ashore'].includes(raw.fate)) return null;
  return { fate: raw.fate, day: int(raw.day, 1, 1e6, 1), jump: int(raw.jump, 0, 1e6), worldId: raw.fate === 'ashore' && worldKnown(raw.worldId) ? raw.worldId : null,
    messaged: raw.fate === 'ashore' && raw.messaged === true };
}
const dayOf = save => Math.max(1, Math.floor(Number(save?.clock?.day) || 1));
const hourOf = save => clamp(Math.floor(Number(save?.clock?.hour) || 0), 0, 23);
function normalizeArrival(raw) {
  if (!raw || typeof raw !== 'object' || !worldKnown(raw.originId) || !worldKnown(raw.destinationId)) return null;
  const pair = value => Array.isArray(value) && value.length === 2 ? [int(value[0], 0, 100), int(value[1], 0, 100)] : null;
  const changes = (Array.isArray(raw.changes) ? raw.changes : []).filter(entry => worldKnown(entry?.worldId) && pair(entry.infestation) && pair(entry.stability))
    .slice(0, 8).map(entry => ({ worldId: entry.worldId, infestation: pair(entry.infestation), stability: pair(entry.stability) }));
  let before = null;
  if (raw.before && typeof raw.before === 'object' && !Array.isArray(raw.before)) {
    before = { worlds: {}, unlocked: int(raw.before.unlocked, 0, 999), alerts: Array.isArray(raw.before.alerts) ? raw.before.alerts.filter(id => typeof id === 'string').slice(0, 256).map(id => id.slice(0, 120)) : [] };
    for (const [id, value] of Object.entries(raw.before.worlds || {})) if (worldKnown(id) && pair(value)) before.worlds[id] = pair(value);
  }
  return { jumpAt: Number.isSafeInteger(raw.jumpAt) ? raw.jumpAt : 0, originId: raw.originId, destinationId: raw.destinationId,
    departDay: int(raw.departDay, 1, 1e6, 1), arriveDay: int(raw.arriveDay, 1, 1e6, 1), days: int(raw.days, 0, 1e5), ly: clamp(Number(raw.ly) || 0, 0, 1e4),
    kind: ['system', 'sector', 'lane', 'direct'].includes(raw.kind) ? raw.kind : 'sector', fuel: int(raw.fuel, 0, 1e4), supplies: int(raw.supplies, 0, 1e3),
    rationed: raw.rationed === true, wakeId: WAKE_EVENT_IDS_V188.includes(raw.wakeId) ? raw.wakeId : null,
    choiceId: typeof raw.choiceId === 'string' ? raw.choiceId.slice(0, 24) : null, messages: int(raw.messages, 0, 99), changes,
    unlocks: int(raw.unlocks, 0, 99), alerts: int(raw.alerts, 0, 999), ...(before ? { before } : {}),
    reportSeen: raw.reportSeen === true, orbitSeen: raw.orbitSeen === true };
}
export function normalizeVoyageV188(raw) {
  const state = createVoyageV188();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state;
  state.jumps = int(raw.jumps, 0, 1e6); state.sleepDays = int(raw.sleepDays, 0, 1e7); state.awakeDays = int(raw.awakeDays, 0, 1e7);
  state.lastWakeJump = int(raw.lastWakeJump, 0, 1e6);
  state.wakeSeen = [...new Set((Array.isArray(raw.wakeSeen) ? raw.wakeSeen : []).filter(id => WAKE_EVENT_IDS_V188.includes(id)))];
  state.sequenceSeen = raw.sequenceSeen === true;
  state.forceWake = WAKE_EVENT_IDS_V188.includes(raw.forceWake) ? raw.forceWake : null; // declared dev injection (devtools fixtures)
  if (raw.pending && worldKnown(raw.pending.destinationId) && worldKnown(raw.pending.originId) && raw.pending.originId !== raw.pending.destinationId)
    state.pending = { originId: raw.pending.originId, destinationId: raw.pending.destinationId, confirmedDay: int(raw.pending.confirmedDay, 1, 1e6, 1) };
  const transit = raw.transit;
  if (transit && worldKnown(transit.originId) && worldKnown(transit.destinationId) && transit.originId !== transit.destinationId) {
    const wakeId = WAKE_EVENT_IDS_V188.includes(transit.wakeId) ? transit.wakeId : null, days = int(transit.days, 1, 1e5, 1);
    const phases = wakeId ? ['aboard', 'card', 'resolved'] : ['asleep'];
    state.transit = { originId: transit.originId, destinationId: transit.destinationId, departDay: int(transit.departDay, 1, 1e6, 1), days,
      spentDays: int(transit.spentDays, 0, days), extraDays: int(transit.extraDays, 0, 30), wakeId,
      phase: phases.includes(transit.phase) ? transit.phase : phases[0], choiceId: typeof transit.choiceId === 'string' ? transit.choiceId.slice(0, 24) : null,
      crisisId: typeof transit.crisisId === 'string' ? transit.crisisId.slice(0, 120) : null };
    state.pending = null;
  }
  state.lastArrival = normalizeArrival(raw.lastArrival);
  state.stowaway = normalizeStowaway(raw.stowaway);
  // T025: local contracts made pressing by the last trip (contract-drift-v188.js); additive, absent before the first one.
  if (raw.pressing && typeof raw.pressing === 'object') { const ids = list => (Array.isArray(list) ? list : []).filter(id => typeof id === 'string' && /^(?:colony-l|station-c)-[a-z0-9-]{1,40}$/.test(id)).slice(0, 2);
    state.pressing = { jump: int(raw.pressing.jump, 0, 1e6), ids: ids(raw.pressing.ids), gone: ids(raw.pressing.gone) }; }
  state.log = (Array.isArray(raw.log) ? raw.log : []).filter(entry => entry && typeof entry === 'object' && ['confirm', 'cancel', 'depart', 'wake', 'choice', 'arrive', 'ration'].includes(entry.kind))
    .map(entry => ({ day: int(entry.day, 1, 1e6, 1), hour: int(entry.hour, 0, 23), kind: entry.kind,
      ...(worldKnown(entry.a) ? { a: entry.a } : {}), ...(worldKnown(entry.b) ? { b: entry.b } : {}),
      ...(Number.isFinite(Number(entry.n)) ? { n: Math.round(Number(entry.n) * 10) / 10 } : {}), ...(Number.isFinite(Number(entry.m)) ? { m: Math.round(Number(entry.m)) } : {}),
      ...(typeof entry.x === 'string' ? { x: entry.x.slice(0, 40) } : {}) })).slice(-VOYAGE_LOG_MAX_V188);
  for (const [campaignId, siteId] of Object.entries(raw.landingSites && typeof raw.landingSites === 'object' ? raw.landingSites : {}).slice(-64))
    if (/^[a-z0-9-]{1,80}$/.test(campaignId) && typeof siteId === 'string' && /^[a-z0-9-]{1,40}$/.test(siteId)) state.landingSites[campaignId] = siteId;
  return state;
}
export const voyageStateV188 = save => normalizeVoyageV188(save?.voyageV188);
export const voyagePendingV188 = save => voyageStateV188(save).pending;
export const voyageTransitV188 = save => voyageStateV188(save).transit;
/** True between lying down and the arrival: no operation can be launched and no other jump confirmed. */
export const voyageInTransitV188 = save => Boolean(save?.voyageV188?.transit) && Boolean(voyageTransitV188(save));
function write(save, mutate) { const state = voyageStateV188(save); mutate(state); save.voyageV188 = normalizeVoyageV188(state); return save.voyageV188; }
function logEntry(state, save, entry) { state.log = [...state.log, { day: dayOf(save), hour: hourOf(save), ...entry }].slice(-VOYAGE_LOG_MAX_V188); }
function addDays(save, days) {
  const total = (dayOf(save) - 1) * 24 + (Number(save.clock.hour) || 0) + Math.max(0, days) * 24;
  save.clock.day = Math.floor(total / 24) + 1; save.clock.hour = Math.round((total % 24) * 100) / 100;
}

// —— Deterministic wake draw ——
export const voyageSeedV188 = save => hash(`${Number(save?.createdAt) || 0}|${Number(save?.profile) || 1}`);
/** The wake event of the NEXT jump for this save and this route, or null. Pure. */
export function plannedWakeV188(save, originId, destinationId) {
  const state = voyageStateV188(save), leg = jumpLegV188(originId, destinationId);
  if (!leg) return null;
  if (state.forceWake) return state.forceWake;
  const rules = VOYAGE_WAKE_RULES_V188, number = state.jumps + 1;
  if (state.jumps < 1 || leg.days < rules.minDays || (state.lastWakeJump && number - state.lastWakeJump < rules.minJumpsBetween)) return null;
  const seed = voyageSeedV188(save);
  if (hash(`${seed}:wake:${number}`) % 100 >= rules.chancePercent) return null;
  const unseen = WAKE_EVENT_IDS_V188.filter(id => !state.wakeSeen.includes(id)), pool = unseen.length ? unseen : WAKE_EVENT_IDS_V188;
  return pool[hash(`${seed}:event:${number}`) % pool.length];
}

// —— Flow ——
const destinationOf = (worlds, id) => worlds.find(world => world.id === id) || null;
/** Step 1, at the navigation table. Throws with the refusal when the jump is not ready. */
export function confirmVoyageV188(save, destination, worlds = WORLDS) {
  const state = voyageStateV188(save);
  if (state.transit) throw new Error('Trajet en cours');
  const readiness = getJumpReadinessV115(save, destination, worlds);
  if (!readiness.ready) throw new Error(readiness.reasons.join(' · '));
  const originId = getShipWorldIdV116(save);
  write(save, next => { next.pending = { originId, destinationId: destination.id, confirmedDay: dayOf(save) }; logEntry(next, save, { kind: 'confirm', a: originId, b: destination.id }); });
  return { status: 'confirmed', fuel: readiness.fuel, leg: jumpLegV188(originId, destination.id) };
}
/** Cancels a confirmed jump before the pod. Nothing was debited. */
export function cancelVoyageV188(save) {
  const state = voyageStateV188(save);
  if (!state.pending || state.transit) throw new Error('Aucun saut confirmé à annuler');
  write(save, next => { logEntry(next, save, { kind: 'cancel', a: next.pending.originId, b: next.pending.destinationId }); next.pending = null; });
  return { status: 'cancelled' };
}
/**
 * Step 2, at the pod: the crew goes under. Returns `{ status: 'blocked', reasons, codes }` (nothing changed),
 * `{ status: 'wake', wakeId }` (the first part of the trip is spent, the wake is recorded) or
 * `{ status: 'asleep' }` (the caller settles the arrival in the same transaction).
 */
export function departVoyageV188(save, worlds = WORLDS) {
  const state = voyageStateV188(save);
  if (state.transit) return { status: state.transit.wakeId && state.transit.phase !== 'resolved' ? 'wake' : 'asleep', wakeId: state.transit.wakeId, resumed: true };
  if (!state.pending) return { status: 'blocked', reasons: ['Aucun saut confirmé'], codes: ['no-pending'] };
  const destination = destinationOf(worlds, state.pending.destinationId), readiness = getJumpReadinessV115(save, destination, worlds);
  if (!readiness.ready) return { status: 'blocked', reasons: readiness.reasons, codes: readiness.codes };
  const originId = getShipWorldIdV116(save), leg = jumpLegV188(originId, destination.id);
  const days = leg?.days ?? 14, wakeId = plannedWakeV188(save, originId, destination.id), event = wakeEventV188(wakeId);
  const spentDays = event ? clamp(Math.floor(days / 2), 1, Math.max(1, days - 1)) : 0;
  const departDay = dayOf(save);
  write(save, next => {
    logEntry(next, save, { kind: 'depart', a: originId, b: destination.id, n: leg?.ly ?? 0, m: days });
    next.pending = null;
    next.transit = { originId, destinationId: destination.id, departDay, days, spentDays, extraDays: 0, wakeId: event?.id || null,
      phase: event ? (event.mode === 'aboard' ? 'aboard' : 'card') : 'asleep', choiceId: null, crisisId: null };
  });
  if (!event) return { status: 'asleep' };
  addDays(save, spentDays);
  write(save, next => { next.lastWakeJump = next.jumps + 1; if (!next.wakeSeen.includes(event.id)) next.wakeSeen = [...next.wakeSeen, event.id]; next.forceWake = null;
    logEntry(next, save, { kind: 'wake', x: event.id, a: originId, b: destination.id }); });
  return { status: 'wake', wakeId: event.id, spentDays };
}
/** The aboard part of a wake is done (the stowaway is found; the deck alert is closed): the choice card opens. */
export function completeWakeAboardV188(save) {
  const state = voyageStateV188(save);
  if (state.transit?.phase !== 'aboard') return false;
  write(save, next => { next.transit.phase = 'card'; });
  return true;
}
/** Records the hub crisis that plays the « deck alert » wake, so a reload finds it again. */
export function bindWakeCrisisV188(save, crisisId) {
  const state = voyageStateV188(save);
  if (state.transit?.wakeId !== 'intruder' || state.transit.phase !== 'aboard') return false;
  write(save, next => { next.transit.crisisId = String(crisisId).slice(0, 120); });
  return true;
}
const amount = (save, key) => Number(key === 'supplies' ? save?.hub?.systems?.supplies : save?.galaxy?.resources?.[key]) || 0;
/** The choices of the current wake, with `available` (the free choice always is). */
export function wakeChoicesV188(save, language = 'fr') {
  const transit = voyageTransitV188(save), event = wakeEventV188(transit?.wakeId), lang = L(language);
  if (!event) return [];
  return event.choices.map(entry => ({ id: entry.id, label: entry.label[lang], available: !entry.needs || Object.entries(entry.needs).every(([key, need]) => amount(save, key) >= need) }));
}
/** Settles the wake by a choice. Throws on an unknown or unaffordable choice. */
export function resolveWakeChoiceV188(save, choiceId, language = 'fr') {
  const transit = voyageTransitV188(save), event = wakeEventV188(transit?.wakeId);
  if (!event || transit.phase !== 'card') throw new Error('Aucun choix en attente');
  const picked = event.choices.find(entry => entry.id === choiceId);
  if (!picked) throw new Error('Choix inconnu');
  if (picked.needs && !Object.entries(picked.needs).every(([key, need]) => amount(save, key) >= need)) throw new Error('Ressources insuffisantes');
  // A wake never leaves the ship unable to finish its jump: hull, power and life support stop at the jump thresholds.
  for (const [key, delta] of Object.entries(picked.effects.systems || {})) if (save.hub?.systems && Number.isFinite(Number(save.hub.systems[key]))) {
    const current = Number(save.hub.systems[key]), floor = Math.min(current, JUMP_SAFETY_FLOORS_V188[key] ?? 0);
    save.hub.systems[key] = clamp(current + delta, floor, 100);
  }
  for (const [key, delta] of Object.entries(picked.effects.resources || {})) if (save.galaxy?.resources && Number.isFinite(Number(save.galaxy.resources[key]))) save.galaxy.resources[key] = Math.max(0, Number(save.galaxy.resources[key]) + delta);
  const extra = Math.max(0, Math.floor(Number(picked.effects.days) || 0));
  if (extra) addDays(save, extra);
  write(save, next => { next.transit.phase = 'resolved'; next.transit.choiceId = picked.id; next.transit.extraDays = extra; logEntry(next, save, { kind: 'choice', x: `${event.id}:${picked.id}` });
    // V-5: entered on the manifest he stays aboard; confined, he is put ashore at the arrival of this trip.
    if (event.id === 'stowaway') next.stowaway = { fate: picked.id === 'enlist' ? 'aboard' : 'confined', day: dayOf(save), jump: next.jumps, worldId: null, messaged: false }; });
  return { status: 'resolved', result: picked.result[L(language)], extraDays: extra };
}
/**
 * Step 3: the arrival, settled by the existing jump rules. Returns the settlement of `confirmJumpV115`
 * (`status: 'arrived'`) with the voyage facts, or `{ status: 'blocked', reasons, codes }` with nothing changed.
 */
export function arriveVoyageV188(save, worlds = WORLDS, now = Date.now()) {
  const state = voyageStateV188(save), transit = state.transit;
  if (!transit) return { status: 'blocked', reasons: ['Aucun trajet en cours'], codes: ['no-transit'] };
  if (transit.wakeId && transit.phase !== 'resolved') return { status: 'blocked', reasons: ['Réveil en cours de route non résolu'], codes: ['wake'] };
  const destination = destinationOf(worlds, transit.destinationId);
  let readiness = getJumpReadinessV115(save, destination, worlds);
  // Mid-route the ship is already under way: after a wake, ARGOS draws on the emergency reserve rather than
  // leave the Tantalus between two stars (fuel up to the cost of the jump, systems up to the jump thresholds).
  const reserve = new Set(['fuel', 'hull', 'power', 'oxygen']);
  if (!readiness.ready && transit.wakeId && readiness.codes.every(code => reserve.has(code))) {
    if (readiness.codes.includes('fuel')) save.galaxy.resources.fuel = readiness.fuel;
    for (const [key, floor] of Object.entries(JUMP_SAFETY_FLOORS_V188)) if (readiness.codes.includes(key)) save.hub.systems[key] = floor;
    readiness = getJumpReadinessV115(save, destination, worlds);
  }
  if (!readiness.ready) return { status: 'blocked', reasons: readiness.reasons, codes: readiness.codes };
  const leg = jumpLegV188(transit.originId, transit.destinationId);
  const before = { worlds: Object.fromEntries(Object.entries(save.galaxy?.worldState || {}).filter(([id]) => worldKnown(id))
    .map(([id, entry]) => [id, [Math.round(Number(entry?.infestation) || 0), Math.round(Number(entry?.stability) || 0)]])),
    unlocked: (save.galaxy?.unlockedWorldIds || []).length, alerts: (save.galaxy?.alerts || []).map(alert => String(alert?.id || '')).filter(Boolean).slice(0, 256) };
  const safeNow = Number.isSafeInteger(now) && now >= JUMP_CHARGE_MS_V116 ? now : JUMP_CHARGE_MS_V116;
  // The 8-second charge of the former flow is replaced by the walk to the pod: the receipt keeps its shape.
  prepareJumpV116(save, destination, worlds, safeNow - JUMP_CHARGE_MS_V116);
  const settlement = confirmJumpV115(save, destination, worlds, safeNow);
  if (settlement.status !== 'arrived') return { ...settlement, reasons: [save.galaxy?.jumpV116?.reason || ''], codes: ['blocked'] };
  applyJumpTravelTimeV188(save, settlement, { alreadySpentDays: transit.spentDays });
  const awake = transit.wakeId ? VOYAGE_WAKE_RULES_V188.awakeDays + transit.extraDays : 0, asleep = Math.max(0, transit.days - (transit.wakeId ? VOYAGE_WAKE_RULES_V188.awakeDays : 0));
  const supplies = voyageSuppliesCostV188(asleep, awake), stock = Number(save.hub?.systems?.supplies) || 0, rationed = stock < supplies;
  if (save.hub?.systems) {
    save.hub.systems.supplies = Math.max(0, Math.round((stock - supplies) * 100) / 100);
    if (rationed && Number.isFinite(Number(save.hub.systems.morale))) save.hub.systems.morale = clamp(Number(save.hub.systems.morale) - VOYAGE_SUPPLY_RULES_V188.rationingMorale, 0, 100);
  }
  const arriveDay = dayOf(save), sequenceFirst = !state.sequenceSeen;
  write(save, next => {
    next.transit = null; next.pending = null; next.jumps += 1; next.sleepDays += asleep; next.awakeDays += awake; next.sequenceSeen = true;
    if (next.stowaway?.fate === 'confined') next.stowaway = { fate: 'ashore', day: arriveDay, jump: next.jumps, worldId: transit.destinationId, messaged: false };
    next.lastArrival = { jumpAt: save.galaxy.jumpV116.completedAt, originId: transit.originId, destinationId: transit.destinationId, departDay: transit.departDay, arriveDay,
      days: transit.days + transit.extraDays, ly: leg?.ly ?? 0, kind: leg?.kind || 'sector', fuel: settlement.fuel, supplies: Math.min(supplies, Math.round(stock)), rationed,
      wakeId: transit.wakeId, choiceId: transit.choiceId, messages: 0, changes: [], unlocks: 0, alerts: 0, before, reportSeen: false, orbitSeen: false };
    logEntry(next, save, { kind: 'arrive', a: transit.originId, b: transit.destinationId, n: leg?.ly ?? 0, m: transit.days + transit.extraDays });
    if (rationed) logEntry(next, save, { kind: 'ration' });
  });
  return { ...settlement, voyage: { days: transit.days + transit.extraDays, ly: leg?.ly ?? 0, supplies, rationed, wakeId: transit.wakeId, sequenceFirst } };
}
/** After the world simulation ran the days of the trip: turns the snapshot into the arrival summary. True when changed. */
export function finalizeArrivalV188(save, { messages = null } = {}) {
  const state = voyageStateV188(save), arrival = state.lastArrival;
  if (!arrival?.before) { if (arrival && messages !== null && arrival.messages !== messages) { write(save, next => { next.lastArrival.messages = messages; }); return true; } return false; }
  const rows = [];
  for (const [worldId, [infestation, stability]] of Object.entries(arrival.before.worlds)) {
    const now = save.galaxy?.worldState?.[worldId]; if (!now) continue;
    rows.push({ worldId, infestation: [infestation, Math.round(Number(now.infestation) || 0)], stability: [stability, Math.round(Number(now.stability) || 0)] });
  }
  const weight = row => Math.abs(row.infestation[1] - row.infestation[0]) + Math.abs(row.stability[1] - row.stability[0]);
  const priority = [arrival.destinationId, arrival.originId, 'world-05-lethe'], open = new Set(save.galaxy?.unlockedWorldIds || []);
  const picked = [...new Set(priority)].map(id => rows.find(row => row.worldId === id)).filter(Boolean);
  for (const row of rows.filter(entry => open.has(entry.worldId) && weight(entry) > 0).sort((a, b) => weight(b) - weight(a))) { if (picked.length >= 6) break; if (!picked.includes(row)) picked.push(row); }
  const seen = new Set(arrival.before.alerts);
  write(save, next => {
    next.lastArrival.changes = picked; next.lastArrival.unlocks = Math.max(0, (save.galaxy?.unlockedWorldIds || []).length - arrival.before.unlocked);
    next.lastArrival.alerts = (save.galaxy?.alerts || []).filter(alert => alert?.id && !seen.has(String(alert.id))).length;
    if (messages !== null) next.lastArrival.messages = messages;
    delete next.lastArrival.before;
  });
  return true;
}
export function markArrivalSeenV188(save, what) {
  const state = voyageStateV188(save);
  if (!state.lastArrival || !['report', 'orbit'].includes(what) || state.lastArrival[`${what}Seen`]) return false;
  write(save, next => { next.lastArrival[`${what}Seen`] = true; });
  return true;
}
/** Which jump sequence plays: the full one the first time or when the setting asks, the short one afterwards. */
export function voyageSequenceIdV188(save, { alwaysFull = false, first = null } = {}) {
  const firstTime = first === null ? !voyageStateV188(save).sequenceSeen : first;
  return firstTime || alwaysFull ? 'cin-voyage-full' : 'cin-voyage-short';
}

// —— Crew ageing against the people left in the colonies (bible §13.6, spec 011 T108) ——
/** Days lived by the colonies while the crew slept: the gap hypersleep opens. */
export function crewAgeGapV188(save) {
  const state = voyageStateV188(save);
  return Object.freeze({ sleptDays: state.sleepDays, awakeDays: state.awakeDays, jumps: state.jumps,
    tier: state.sleepDays >= 365 ? 'year' : state.sleepDays >= 120 ? 'season' : state.sleepDays >= 30 ? 'month' : 'none' });
}
const AGE_LINES = Object.freeze({
  colony: Object.freeze({
    month: t('« Ça fait {days} jours pour nous. Pour vous, quelques nuits. Ne nous le dites pas trop souvent. »', '"It has been {days} days for us. For you, a few nights. Do not remind us too often."'),
    season: t('« {days} jours. Les enfants du quai ont grandi ; vous, vous avez la même tête qu’au départ. »', '"{days} days. The quay children have grown; you look exactly as you did when you left."'),
    year: t('« Plus d’un an ici pendant que vous dormiez. Certains ne vous reconnaîtront pas ; vous, vous les reconnaîtrez tous. »', '"More than a year here while you slept. Some will not know you; you will know every one of them."') }),
  navigator: Object.freeze({
    month: t('« {days} jours de sommeil cumulés. En bas, ils les ont vécus un par un. »', '"{days} days of sleep in all. Down there, they lived them one by one."'),
    season: t('« {days} jours de sommeil au compteur. On revient toujours plus jeunes que ceux qui nous attendent. »', '"{days} days of sleep on the counter. We always come back younger than those who wait."'),
    year: t('« Plus d’un an de sommeil. Les colons vieillissent ; nous, on compte les sauts. »', '"More than a year asleep. The colonists age; we count jumps."') })
});
/** A line that varies with the gap, for 'colony' (Adèle Sarrazin's messages) or 'navigator'; null below 30 days. */
export function ageingLineV188(save, who, language = 'fr') {
  const gap = crewAgeGapV188(save), text = AGE_LINES[who]?.[gap.tier];
  return text ? fill(text[L(language)], { days: gap.sleptDays }) : null;
}

// —— Texts for the map: why a jump is refused and what to do ——
const GUIDE = Object.freeze({
  'unknown-destination': [t('Destination inconnue de la navigation.', 'Destination unknown to navigation.'), t('À faire : choisir un monde de la carte.', 'To do: pick a world on the chart.')],
  'unknown-orbit': [t('Position du Tantalus indéterminée.', 'Position of the Tantalus undetermined.'), t('À faire : recharger la sauvegarde ; si le problème persiste, signalez-le.', 'To do: reload the save; if it persists, report it.')],
  locked: [t('Aucune route n’est ouverte vers ce monde, et ce n’est pas une balise de secteur.', 'No route is open to this world, and it is not a sector beacon.'),
    t('À faire : les routes s’ouvrent avec les opérations réussies et les appels reçus au Commandement. Les balises de secteur restent toujours joignables.', 'To do: routes open with successful operations and the calls received at Command. Sector beacons can always be reached.')],
  operation: [t('Une opération est en cours : l’escouade est engagée.', 'An operation is under way: the squad is committed.'), t('À faire : terminer ou abandonner l’opération en cours.', 'To do: finish or abandon the current operation.')],
  crisis: [t('Une crise est en cours à bord.', 'A crisis is under way aboard.'), t('À faire : neutraliser l’incident sur le pont signalé par ARGOS.', 'To do: neutralise the incident on the deck ARGOS reports.')],
  bioforge: [t('Le confinement Bioforge est actif.', 'Bioforge containment is active.'), t('À faire : revenir de la session Bioforge et lancer la purge.', 'To do: return from the Bioforge session and run the purge.')],
  hull: [t('La coque est sous le seuil de sécurité (30 %).', 'The hull is below the safety threshold (30%).'), t('À faire : réparer la coque (modules, atelier).', 'To do: repair the hull (modules, workshop).')],
  power: [t('L’énergie est insuffisante (35 % requis).', 'Power is insufficient (35% required).'), t('À faire : réaffecter du carburant au réacteur (pont ingénierie).', 'To do: reassign fuel to the reactor (engineering deck).')],
  oxygen: [t('Le support-vie est sous le seuil de sécurité (35 %).', 'Life support is below the safety threshold (35%).'), t('À faire : purger les filtres au support-vie (pont ingénierie).', 'To do: purge the filters at life support (engineering deck).')],
  'port-docked': [t('Le relais civil est encore arrimé.', 'The civilian relay is still docked.'), t('À faire : désarrimer au pupitre d’amarrage du hangar.', 'To do: undock at the hangar docking desk.')],
  'port-check': [t('L’état du relais civil est à vérifier.', 'The state of the civilian relay must be checked.'), t('À faire : vérifier le pupitre d’amarrage du hangar.', 'To do: check the hangar docking desk.')],
  manifest: [t('Le manifeste à bord est incomplet.', 'The manifest aboard is incomplete.'), t('À faire : terminer les transferts au comptoir portuaire.', 'To do: finish the transfers at the port counter.')],
  onboarding: [t('L’accueil à bord n’est pas terminé.', 'Onboarding is not finished.'), t('À faire : suivre l’objectif affiché dans le Tantalus.', 'To do: follow the objective shown aboard the Tantalus.')],
  opening: [t('La prise de poste n’est pas terminée.', 'Taking up the post is not finished.'), t('À faire : suivre l’objectif affiché dans le Tantalus.', 'To do: follow the objective shown aboard the Tantalus.')],
  landing: [t('Le débarquement initial n’est pas terminé.', 'The initial landing is not finished.'), t('À faire : terminer le débarquement à Port-Méridien.', 'To do: finish the landing at Port-Méridien.')],
  charging: [t('Une préparation hyperspatiale est déjà en cours.', 'A hyperspace preparation is already under way.'), t('À faire : attendre l’arrivée ou annuler le transit.', 'To do: wait for the arrival or cancel the transit.')],
  'in-orbit': [t('Le Tantalus est déjà en orbite de ce monde.', 'The Tantalus is already in orbit of this world.'), t('À faire : choisir une autre destination.', 'To do: pick another destination.')],
  transit: [t('Le Tantalus est en route : l’équipage est en hypersommeil.', 'The Tantalus is under way: the crew is in hypersleep.'), t('À faire : régler le réveil en cours, puis retourner au caisson (baie cryogénique).', 'To do: settle the current wake, then return to the pod (cryo bay).')],
  pending: [t('Un saut est déjà confirmé.', 'A jump is already confirmed.'), t('À faire : rejoindre votre caisson en baie cryogénique, ou annuler le saut ici.', 'To do: go to your pod in the cryo bay, or cancel the jump here.')]
});
/**
 * One entry per refusal of `readiness` (`codes`), in the player's language: `{ code, why, how }`.
 * `route` is `routeSummaryV188` for the same destination (used for the fuel and range explanation).
 */
export function jumpGuidanceV188(save, readiness, destinationId, language = 'fr', { route = null, worldName = id => id } = {}) {
  const lang = L(language), list = [];
  for (const code of readiness?.codes || []) {
    if (code === 'infestation') { const guidance = infestationJumpGuidanceV188(save, lang); if (guidance) list.push({ code, why: guidance.why, how: guidance.how }); continue; }
    if (code === 'zone-closed') { const zone = closedZoneForWorldV188(save, destinationId); if (zone) list.push({ code, kind: zone.kind, why: zone.why[lang], how: zone.how[lang] }); continue; }
    if (code === 'fuel') {
      const tank = route?.tank ?? Math.max(0, Number(save?.galaxy?.resources?.fuel) || 0), need = readiness.fuel, direct = route?.direct;
      const why = lang === 'en' ? `Out of range: this jump needs ${need} fuel, the tank holds ${tank}${direct?.kind === 'direct' ? ` (off-lane range: ${tankRangeLyV188(tank)} light-years for ${direct.ly})` : ''}.`
        : `Hors de portée : ce saut demande ${need} unités de carburant, le réservoir en contient ${tank}${direct?.kind === 'direct' ? ` (portée hors couloir : ${tankRangeLyV188(tank)} années-lumière pour ${direct.ly})` : ''}.`;
      const viaLanes = route?.route && route.route.legs[0].fuel <= tank;
      const how = viaLanes
        ? (lang === 'en' ? `To do: follow the jump lanes. First stop-over: ${worldName(route.nextStopId)} (${route.route.legs[0].fuel} fuel, ${route.route.legs[0].days} days), ${route.route.legs.length} jumps in all.`
          : `À faire : suivre les couloirs de saut. Première escale : ${worldName(route.nextStopId)} (${route.route.legs[0].fuel} carburant, ${route.route.legs[0].days} jours), ${route.route.legs.length} sauts en tout.`)
        : (lang === 'en' ? 'To do: refuel. Successful operations, wreck salvage (Command) and trade with a world bring fuel back.'
          : 'À faire : refaire le plein. Les opérations réussies, la récupération d’épaves (Commandement) et le commerce avec un monde rapportent du carburant.');
      list.push({ code, why, how }); continue;
    }
    const entry = GUIDE[code];
    if (entry) list.push({ code, why: entry[0][lang], how: entry[1][lang] });
  }
  return list;
}
/** The off-chart explanation of a hidden world (TR-0), should it be asked by id. */
export function offChartGuidanceV188(save, worldId, language = 'fr') {
  if (!isWorldOffChartV188(save, worldId)) return null;
  return L(language) === 'en'
    ? { why: 'This world is on no civilian chart.', how: 'To do: follow the trail of « La Saison des Reines »; its third arc reveals the route.' }
    : { why: 'Ce monde ne figure sur aucune carte civile.', how: 'À faire : suivre la piste de « La Saison des Reines » ; son troisième arc révèle la route.' };
}

const UI = Object.freeze({
  route: t('{kind} · {ly} années-lumière · {days} jours en hypersommeil · {fuel} unités de carburant · réservoir {tank} → {after}',
    '{kind} · {ly} light-years · {days} days in hypersleep · {fuel} fuel units · tank {tank} → {after}'),
  system: t('{kind} · {days} jour à vitesse subluminique · {fuel} unité de carburant · réservoir {tank} → {after}', '{kind} · {days} day at sublight speed · {fuel} fuel unit · tank {tank} → {after}'),
  supplies: t('Vivres du trajet : {supplies} (équipage en hypersommeil) · réserve {stock}', 'Trip supplies: {supplies} (crew in hypersleep) · reserve {stock}'),
  staged: t('Par les couloirs : {jumps} sauts, {fuel} carburant, {days} jours · première escale : {stop}', 'By the lanes: {jumps} jumps, {fuel} fuel, {days} days · first stop-over: {stop}'),
  dates: t('Départ jour {depart} · arrivée jour {arrive}', 'Departure day {depart} · arrival day {arrive}'),
  confirmed: t('Saut confirmé vers {world}. Rejoignez votre caisson en baie cryogénique (pont commandement) et allongez-vous.', 'Jump confirmed to {world}. Go to your pod in the cryo bay (command deck) and lie down.'),
  cancelled: t('Saut annulé. Rien n’a été débité.', 'Jump cancelled. Nothing was debited.'),
  noPending: t('Aucun saut confirmé. La table de navigation est sur la passerelle.', 'No jump confirmed. The navigation table is on the bridge.'),
  podPrompt: t('S’allonger dans votre caisson d’hypersommeil', 'Lie down in your hypersleep pod'), podIdle: t('CAISSON PRÊT · SAUT CONFIRMÉ', 'POD READY · JUMP CONFIRMED'),
  tablePrompt: t('Table de navigation : tracer une route', 'Navigation table: plot a course'), searchPrompt: t('Inspecter derrière le pont élévateur', 'Inspect behind the vehicle lift'),
  transit: t('EN ROUTE · {origin} → {destination} · jour {spent} sur {days}', 'UNDER WAY · {origin} → {destination} · day {spent} of {days}'),
  wakeObjective: t('Réveil en cours de route : {title}.', 'Mid-route wake: {title}.'),
  backToPod: t('Incident réglé. Retournez à votre caisson pour reprendre la route.', 'Incident settled. Return to your pod to resume the trip.'),
  blocked: t('Le saut ne peut pas partir : {reasons}', 'The jump cannot leave: {reasons}')
});
export const voyageTextV188 = (key, language = 'fr', values = {}) => fill(UI[key]?.[L(language)] || '', values);
/** The line shown before departure for one direct jump (`leg` from `jumpLegV188`). */
export function voyageRouteLineV188(leg, tank, language = 'fr') {
  if (!leg) return '';
  return fill(UI[leg.kind === 'system' ? 'system' : 'route'][L(language)], { kind: legKindTextV188(leg.kind, language).toUpperCase(), ly: lyText(leg.ly, language), days: leg.days, fuel: leg.fuel, tank, after: tank - leg.fuel });
}

// —— Navigator: Mara Vega comments the route at the navigation table ([PROPOSÉ] lines) ——
export const VOYAGE_NAVIGATOR_V188 = Object.freeze({ crewId: 'crew-01-mara-vega', name: 'MARA VEGA', role: t('NAVIGATION', 'NAVIGATION') });
const NAV = Object.freeze({
  orbit: t('« On y est déjà. Choisissez une destination, je trace. »', '"We are already there. Pick a destination and I will plot it."'),
  system: t('« Même étoile. Un jour de manœuvre, pas de sommeil long. »', '"Same star. One day of manoeuvring, no long sleep."'),
  sector: t('« Saut libre dans le secteur : {ly} années-lumière, {days} jours de sommeil. Rien de compliqué. »', '"Free jump inside the sector: {ly} light-years, {days} days of sleep. Nothing complicated."'),
  lane: t('« Couloir balisé jusqu’à la balise du secteur voisin. {days} jours ; les balises nous guident, le carburant suit. »', '"Surveyed lane to the next sector’s beacon. {days} days; the beacons guide us and the fuel holds."'),
  direct: t('« Hors couloir, {ly} années-lumière d’un trait. Ça passe, mais le réservoir le sentira : {fuel} unités. »', '"Off-lane, {ly} light-years in one burn. It can be done, but the tank will feel it: {fuel} units."'),
  staged: t('« Je conseille les couloirs : escale à {stop}, {jumps} sauts. Plus long, bien moins cher. »', '"I recommend the lanes: stop-over at {stop}, {jumps} jumps. Longer, far cheaper."'),
  fuel: t('« Pas assez de carburant pour celui-là. Je ne trace pas une route qu’on ne peut pas finir. »', '"Not enough fuel for that one. I do not plot a course we cannot finish."'),
  closed: t('« Zone fermée. ARGOS refusera le plan de vol, et moi aussi. »', '"Closed zone. ARGOS will refuse the flight plan, and so will I."'),
  blocked: t('« Le vaisseau n’est pas en état de sauter. Réglez ça d’abord. »', '"The ship is in no state to jump. Settle that first."'),
  locked: t('« Aucune route ouverte vers ce monde. Je peux vous donner la distance, pas le plan de vol. »', '"No route is open to that world. I can give you the distance, not the flight plan."'),
  long: t('« {days} jours. À l’arrivée, les nouvelles qu’on emporte seront vieilles. »', '"{days} days. By the time we arrive, the news we carry will be old."'),
  pending: t('« Route tracée. Les caissons vous attendent en baie cryogénique. »', '"Course plotted. The pods are waiting in the cryo bay."'),
  transit: t('« On est entre deux étoiles. Rien à tracer avant l’arrivée. »', '"We are between two stars. Nothing to plot before arrival."')
});
/** The navigator's comment on the selected destination: one or two lines. */
export function navigatorCommentV188(save, { readiness = null, route = null, destinationId = null, worldName = id => id } = {}, language = 'fr') {
  const lang = L(language), state = voyageStateV188(save), lines = [];
  const say = (key, values = {}) => lines.push(fill(NAV[key][lang], values));
  if (state.transit) say('transit');
  else if (state.pending) say('pending');
  else if (!readiness || !route) say('orbit');
  else if (readiness.codes?.includes('in-orbit')) say('orbit');
  else if (readiness.codes?.includes('zone-closed')) say('closed');
  else if (readiness.codes?.includes('fuel')) { say('fuel'); if (route.route && route.route.legs[0].fuel <= route.tank) say('staged', { stop: worldName(route.nextStopId), jumps: route.route.legs.length }); }
  else if (readiness.codes?.includes('locked')) say('locked');
  else if (readiness.codes?.length) say('blocked');
  else {
    say(route.direct.kind, { ly: lyText(route.direct.ly, lang), days: route.direct.days, fuel: route.direct.fuel });
    if (route.recommended === 'route') say('staged', { stop: worldName(route.nextStopId), jumps: route.route.legs.length });
    else if (route.direct.days >= 21) say('long', { days: route.direct.days });
  }
  const age = !state.transit && lines.length < 2 ? ageingLineV188(save, 'navigator', lang) : null;
  if (age) lines.push(age);
  return Object.freeze({ speaker: VOYAGE_NAVIGATOR_V188.name, role: VOYAGE_NAVIGATOR_V188.role[lang], crewId: VOYAGE_NAVIGATOR_V188.crewId, lines: Object.freeze(lines), destinationId });
}

// —— Ship log (dated) ——
const LOG = Object.freeze({
  confirm: t('Route confirmée : {a} → {b}.', 'Course confirmed: {a} → {b}.'), cancel: t('Saut annulé : {a} → {b}.', 'Jump cancelled: {a} → {b}.'),
  depart: t('Départ de {a} vers {b} · {n} années-lumière · {m} jours prévus. Équipage en hypersommeil.', 'Departure from {a} to {b} · {n} light-years · {m} days planned. Crew in hypersleep.'),
  wake: t('Réveil en cours de route : {x}.', 'Mid-route wake: {x}.'), choice: t('Décision consignée : {x}.', 'Decision logged: {x}.'),
  arrive: t('Arrivée en orbite de {b} · {m} jours depuis {a}.', 'Arrival in orbit of {b} · {m} days from {a}.'),
  ration: t('Vivres insuffisants pour le trajet : rationnement.', 'Not enough supplies for the trip: rationing.')
});
export const VOYAGE_LOG_HEADING_V188 = t('JOURNAL DE BORD', 'SHIP LOG');
/** The dated ship log, newest first: `{ date, text }`. */
export function voyageLogV188(save, language = 'fr', worldName = id => id, limit = 8) {
  const lang = L(language);
  return voyageStateV188(save).log.slice().reverse().slice(0, limit).map(entry => {
    let x = entry.x || '';
    if (entry.kind === 'wake') x = wakeEventV188(entry.x)?.title[lang] || x;
    if (entry.kind === 'choice') { const [eventId, choiceId] = String(entry.x).split(':'); x = wakeEventV188(eventId)?.choices.find(item => item.id === choiceId)?.label[lang] || x; }
    return Object.freeze({ kind: entry.kind, date: lang === 'en' ? `DAY ${entry.day} · ${String(entry.hour).padStart(2, '0')}:00` : `JOUR ${entry.day} · ${String(entry.hour).padStart(2, '0')} h`,
      text: fill(LOG[entry.kind][lang], { a: entry.a ? worldName(entry.a) : '', b: entry.b ? worldName(entry.b) : '', n: entry.n ?? '', m: entry.m ?? '', x }) });
  });
}

// —— Arrival: ARGOS's watch report and the trip summary ——
const REPORT = Object.freeze({
  heading: t('ARGOS · RAPPORT DE VEILLE', 'ARGOS · WATCH REPORT'),
  trip: t('Trajet {origin} → {destination} : {ly} années-lumière, {days} jours. Départ jour {depart}, arrivée jour {arrive}.', 'Trip {origin} → {destination}: {ly} light-years, {days} days. Departure day {depart}, arrival day {arrive}.'),
  cost: t('Consommé : {fuel} u. de carburant, {supplies} u. de vivres.', 'Consumed: {fuel} u. of fuel, {supplies} u. of supplies.'),
  rationed: t('Vivres épuisés avant l’arrivée : l’équipage a été rationné. Moral en baisse.', 'Supplies ran out before arrival: the crew was rationed. Morale is down.'),
  quiet: t('Veille sans incident. Aucun réveil en cours de route.', 'Uneventful watch. No mid-route wake.'),
  wake: t('Réveil en cours de route : {title}. Décision : {choice}.', 'Mid-route wake: {title}. Decision: {choice}.'),
  messages: t('{n} messages reçus en retard : voir le Commandement.', '{n} messages received late: see Command.'),
  worlds: t('Pendant le sommeil : mondes suivis changés : {n} · alertes : {alerts} · routes ouvertes : {unlocks}.', 'During sleep: tracked worlds changed: {n} · alerts: {alerts} · routes opened: {unlocks}.'),
  age: t('Sommeil cumulé de l’équipage : {days} jours. Les colonies ont vécu ces jours ; l’équipage, non.', 'Crew’s cumulative sleep: {days} days. The colonies lived those days; the crew did not.'),
  change: t('{world} : infestation {i0}\u00a0% → {i1}\u00a0%, stabilité {s0}\u00a0% → {s1}\u00a0%', '{world}: infestation {i0}% → {i1}%, stability {s0}% → {s1}%')
});
export const VOYAGE_REPORT_TEXT_V188 = REPORT;
/** ARGOS's watch report on waking: `{ heading, lines, changes }`, or null when there was no jump. */
export function watchReportV188(save, language = 'fr', worldName = id => id) {
  const lang = L(language), state = voyageStateV188(save), arrival = state.lastArrival;
  if (!arrival) return null;
  const event = wakeEventV188(arrival.wakeId), lines = [];
  lines.push(fill(REPORT.trip[lang], { origin: worldName(arrival.originId), destination: worldName(arrival.destinationId), ly: lyText(arrival.ly, lang), days: arrival.days, depart: arrival.departDay, arrive: arrival.arriveDay }));
  lines.push(fill(REPORT.cost[lang], { fuel: arrival.fuel, supplies: arrival.supplies }));
  if (arrival.rationed) lines.push(REPORT.rationed[lang]);
  lines.push(event ? fill(REPORT.wake[lang], { title: event.title[lang], choice: event.choices.find(item => item.id === arrival.choiceId)?.label[lang] || '—' }) : REPORT.quiet[lang]);
  if (arrival.messages) lines.push(fill(REPORT.messages[lang], { n: arrival.messages }));
  lines.push(fill(REPORT.worlds[lang], { n: arrival.changes.filter(row => row.infestation[0] !== row.infestation[1] || row.stability[0] !== row.stability[1]).length, alerts: arrival.alerts, unlocks: arrival.unlocks }));
  if (state.sleepDays >= 30) lines.push(fill(REPORT.age[lang], { days: state.sleepDays }));
  const changes = arrival.changes.map(row => fill(REPORT.change[lang], { world: worldName(row.worldId), i0: row.infestation[0], i1: row.infestation[1], s0: row.stability[0], s1: row.stability[1] }));
  return Object.freeze({ heading: REPORT.heading[lang], lines: Object.freeze(lines), changes: Object.freeze(changes), arrival });
}
/** Sector name of a world on the chart, in the player's language. */
export function worldSectorNameV188(worldId, language = 'fr') {
  return chartSectorV188(worldChartPositionV188(worldId)?.sectorId)?.name[L(language)] || '';
}

// —— Landing sites (orbit view). A mission offers a choice only when it has at least two sites: an explicit
// declaration (`campaign.landingSitesV188`: `[{ id, name: { fr, en }, note: { fr, en } }]`), else the catalogue of
// landing-sites-v188.js (owner decision V-7, 2026-11-28: colony missions, contracts, generic operations and the
// story missions whose level has another way in). The engine reads the choice at launch (app.js). ——
export function landingSitesV188(campaign, language = 'fr') {
  const lang = L(language), list = Array.isArray(campaign?.landingSitesV188) ? campaign.landingSitesV188 : landingSiteCatalogueV188(campaign);
  const sites = list.filter(site => site && /^[a-z0-9-]{1,40}$/.test(String(site.id)) && site.name?.fr && site.name?.en)
    .map(site => Object.freeze({ id: site.id, name: site.name[lang], note: site.note?.[lang] || '', entry: ['ramp', 'hatch', 'airlock'].includes(site.entry) ? site.entry : null }));
  return sites.length >= 2 ? sites : [];
}
/** The site chosen for a mission (the first one by default), or null when the mission has a single site. */
export function selectedLandingSiteV188(save, campaign) {
  const sites = landingSitesV188(campaign);
  if (!sites.length) return null;
  const chosen = voyageStateV188(save).landingSites[campaign.id];
  return sites.some(site => site.id === chosen) ? chosen : sites[0].id;
}
export function chooseLandingSiteV188(save, campaign, siteId) {
  if (!landingSitesV188(campaign).some(site => site.id === siteId)) return false;
  write(save, next => { next.landingSites[campaign.id] = siteId; });
  return true;
}

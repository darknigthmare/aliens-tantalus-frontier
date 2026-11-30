// V188 — travel time of a hyperspace jump (bible §13.2; owner Q21: a fixed cost
// per jump, in fuel and in days, shown before departure). The fuel rule stays
// the one of `galaxy-jump-v115.js`; this module only adds the strategic days
// spent in hypersleep. They are added to the clock when the arrival is settled,
// inside the same timed mutation, so the existing elapsed-time simulation
// (`advanceGalaxy` through `simulateElapsed`) lets the worlds left behind evolve.
// A reload after arrival cannot charge the days twice: the jump receipt
// (`galaxy.jumpV116`, phase `arrived`) is the only trigger and it is read once.

// V188 spec 015 (owner decision 2026-11-23): the days now depend on the distance (`star-chart-v188.js`,
// light-years at the Tantalus cruise speed). `JUMP_TRAVEL_DAYS_V188` stays as the fallback for a jump whose
// worlds the chart does not know.
import { jumpTravelDaysV188 } from './star-chart-v188.js';

const t = (fr, en) => Object.freeze({ fr, en });

// [PROPOSÉ] « un trajet entre systèmes prend des semaines » (§13.2): 14 days when the distance is unknown.
export const JUMP_TRAVEL_DAYS_V188 = 14;
export const JUMP_TRAVEL_HOURS_V188 = JUMP_TRAVEL_DAYS_V188 * 24;

const TEXT = Object.freeze({
  route: t('Route calculée · {fuel} unités de carburant · {days} jours en hypersommeil · séquence de 8 secondes · annulation possible',
    'Route plotted · {fuel} fuel units · {days} days in hypersleep · 8-second sequence · can be cancelled'),
  arrived: t('{days} jours en hypersommeil : les mondes laissés derrière ont continué sans le Tantalus.',
    '{days} days in hypersleep: the worlds left behind went on without the Tantalus.')
});
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

/** Days in hypersleep between two worlds (distance on the chart); 14 when the chart does not know them. */
export function jumpDaysBetweenV188(originId, destinationId) {
  return jumpTravelDaysV188(originId, destinationId) ?? JUMP_TRAVEL_DAYS_V188;
}
/** Cost shown before departure (Q21). `readiness.days` wins when the caller resolved the route. */
export function jumpTravelCostV188(readiness) {
  const days = Number.isFinite(Number(readiness?.days)) && Number(readiness.days) > 0 ? Math.round(Number(readiness.days)) : JUMP_TRAVEL_DAYS_V188;
  return Object.freeze({ fuel: Math.max(0, Number(readiness?.fuel) || 0), days, hours: days * 24 });
}
export function jumpRouteTextV188(readiness, language = 'fr') {
  const cost = jumpTravelCostV188(readiness);
  return fill(TEXT.route[language === 'en' ? 'en' : 'fr'], cost);
}
export function jumpArrivalTextV188(language = 'fr', days = JUMP_TRAVEL_DAYS_V188) {
  return fill(TEXT.arrived[language === 'en' ? 'en' : 'fr'], { days });
}

/** Mutates the candidate save after `confirmJumpV115` returned 'arrived'. Returns the hours added (0 otherwise).
 * `alreadySpentDays` (spec 015): days of the trip already added to the clock before a mid-route wake. */
/** Owner decision 2026-11-29 (playthrough R8) [PROPOSÉ value]: while the Tantalus travels, the infestation of the
 * worlds progresses half as fast; the arrival summary still lists every change. */
export const TRAVEL_INFESTATION_RATE_V188 = 0.5;

export function applyJumpTravelTimeV188(save, settlement, { alreadySpentDays = 0 } = {}) {
  if (settlement?.status !== 'arrived' || save?.galaxy?.jumpV116?.phase !== 'arrived' || !save.clock) return 0;
  if (save.galaxy.jumpV116.travelDaysV188 !== undefined) return 0;
  const jump = save.galaxy.jumpV116, days = jumpDaysBetweenV188(jump.originWorldId, jump.destinationId);
  const hours = Math.max(0, days - Math.max(0, Math.floor(Number(alreadySpentDays) || 0))) * 24;
  const total = (save.clock.day - 1) * 24 + save.clock.hour + hours;
  save.clock.day = Math.floor(total / 24) + 1; save.clock.hour = Math.round((total % 24) * 100) / 100;
  save.galaxy.jumpV116 = { ...jump, travelDaysV188: days };
  return hours || days * 24;
}

// —— Owner decision 2026-11-23 (P-2): the jump stays blocked by an open infestation chain, but the map says
// why and where to resolve it. The three consoles are the existing annex services that act on the chain
// (`applyHubAnnexBusinessV71`: arrival airlock = quarantine, CCTV = scan, Bioforge access = seal). ——
const INFESTATION_STAGE_LABELS_V188 = Object.freeze({
  exposure: t('exposition', 'exposure'), anomaly: t('anomalie', 'anomaly'), clues: t('indices', 'clues'),
  confirmation: t('confirmation', 'confirmation'), containment: t('confinement', 'containment'), infestation: t('rupture du confinement', 'containment breach')
});
export const INFESTATION_JUMP_ANNEX_IDS_V188 = Object.freeze(['arrival-airlock', 'cctv', 'bioforge']);
/** Null when no open chain blocks the jump; otherwise the reason and the way out, in FR or EN. */
export function infestationJumpGuidanceV188(save, language = 'fr') {
  const chain = save?.hub?.infestationChain;
  if (!chain || chain.resolved === true) return null;
  const lang = language === 'en' ? 'en' : 'fr', stage = INFESTATION_STAGE_LABELS_V188[chain.stage]?.[lang] || null;
  const breach = chain.stage === 'infestation';
  const why = lang === 'en'
    ? `Why: MU/TH/UR is tracking a contamination aboard${stage ? ` (stage: ${stage})` : ''}. The jump is refused until it is contained.`
    : `Pourquoi : MU/TH/UR suit une contamination à bord${stage ? ` (étape : ${stage})` : ''}. Le saut est refusé tant qu’elle n’est pas contenue.`;
  const how = breach
    ? (lang === 'en' ? 'To do: containment has failed. Return to the Tantalus and clear the intrusion on the deck MU/TH/UR reports.'
      : 'À faire : le confinement a cédé. Retournez dans le Tantalus et éliminez l’intrusion sur le pont signalé par MU/TH/UR.')
    : (lang === 'en' ? 'To do, aboard the Tantalus: arrival airlock console (hangar deck), CCTV matrix (Security / CCTV, next to the CIC), then BIOFORGE airlock control (next to quarantine). Each check strengthens containment; the jump reopens once the chain is closed.'
      : 'À faire, à bord du Tantalus : console du sas d’arrivée (pont du hangar), matrice CCTV (Sécurité / CCTV, à côté du CIC), puis contrôle du sas BIOFORGE (à côté de la quarantaine). Chaque contrôle renforce le confinement ; le saut se rouvre dès que la chaîne est close.');
  return Object.freeze({ stage: chain.stage || null, breach, why, how, annexIds: INFESTATION_JUMP_ANNEX_IDS_V188 });
}

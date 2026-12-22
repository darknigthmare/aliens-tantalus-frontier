// V188 spec 016 — registry and pure rules of the missions of the annex campaigns 2-5 (bible §15-§18).
// Data: annex-synth/builders/fever/bench-v188.js. Runtime: annex-missions-runtime-v188.js. All values are [PROPOSÉ].
import { SYNTH_CAMPAIGN_V188 } from './annex-synth-v188.js';
import { BUILDERS_CAMPAIGN_V188 } from './annex-builders-v188.js';
import { FEVER_CAMPAIGN_V188 } from './annex-fever-v188.js';
import { BENCH_CAMPAIGN_V188 } from './annex-bench-v188.js';

/** In the order they open (bible §13.5): Fever → Synth → Builders → Bench. */
export const ANNEX_CAMPAIGNS_V188 = Object.freeze([FEVER_CAMPAIGN_V188, SYNTH_CAMPAIGN_V188, BUILDERS_CAMPAIGN_V188, BENCH_CAMPAIGN_V188]);
export const ANNEX_CAMPAIGN_IDS_V188 = Object.freeze(ANNEX_CAMPAIGNS_V188.map(entry => entry.id));
export const ANNEX_MISSIONS_V188 = Object.freeze(ANNEX_CAMPAIGNS_V188.flatMap(entry => entry.missions));
/** Catalogue records, appended last to CAMPAIGNS (content.js). */
export const ANNEX_CATALOG_V188 = Object.freeze(ANNEX_MISSIONS_V188.map(entry => entry.catalog));
const BY_ID = new Map(ANNEX_MISSIONS_V188.map(entry => [entry.id, entry]));
export const annexMissionSpecV188 = campaign => BY_ID.get(typeof campaign === 'string' ? campaign : campaign?.id) || null;

export const ANNEX_RULES_V188 = Object.freeze({
  safeZonePx: 900, graceSeconds: 4, reach: 80, damagePause: .9, walkSpeed: 105, followGap: 50, followRange: 480, takeReach: 40, homeRadius: 170,
  gravity: Object.freeze({ standard: 1900, minimum: .3, speedAtMinimum: .7 }),
  defendRadius: 420, clearAlive: 3,
  // Exposure gauge (spores, urns, contact with pathogen forms) and its treatment.
  exposure: Object.freeze({ perSecond: 8, filteredFactor: .3, filterSeconds: 90, upgradedFilterSeconds: 150, hit: 7, treatmentSeconds: 40, afterTreatment: 35, deconSeconds: 3, deconReach: 70 }),
  // Urns: a shot, or a body running past, breaks one; it makes a spore cloud for a while.
  ampoule: Object.freeze({ halfWidth: 20, height: 62, runSpeed: 180, runReach: 34, cloudRadius: 120, cloudSeconds: 22 }),
  cold: Object.freeze({ perSecond: 1.6, recoverPerSecond: 28, damagePerSecond: 5 }),
  stop: Object.freeze({ seconds: 1.1, reach: 105 }),
  // Bible §18: the walls of MIRE-9 slide shut and open again on a cycle; they stop for whoever stands under them. [PROPOSÉ]
  walls: Object.freeze({ open: 4.4, slide: .7, shut: 1.6, warn: 1.1, width: 30, height: 200, sense: 26, followers: 90 }),
  // Live capture: weakened below `weak` of its health, then held on the catch pole. Squad fire never kills the animal.
  capture: Object.freeze({ seconds: 3, reach: 120, weak: .4, slow: .45, spare: .22 }),
  sleepers: Object.freeze({ hearing: 760, grace: 1.5 }),
  // Spec 021: under water the body floats, and there is only so much air.
  water: Object.freeze({ gravity: .38, depth: 214, breathSeconds: 26, recoverPerSecond: 9, warnSeconds: 9, damagePerSecond: 14 }),
  hunter: Object.freeze({ reach: 64, period: 1.5, headStart: 260 }),
  triage: Object.freeze({ seconds: 2.4, spacing: 84, decisionOffset: 62 })
});

const clamp = (value, a, b) => Math.max(a, Math.min(b, value));
/** Spec 021: the flooded stretches of a mission now, in world units. */
export function annexWaterV188(m) {
  return (m?.spec.env.flooded || []).map(([a, b]) => {
    const x0 = m.places.at(a), x1 = m.places.at(b), grounds = [0, .25, .5, .75, 1].map(t => m.places.groundAt(x0 + (x1 - x0) * t));
    return { x0, x1, top: Math.min(...grounds) - ANNEX_RULES_V188.water.depth };
  });
}
/** Deterministic 0..1 from a seed and a key (same seed → same people in the queue). */
export function annexRollV188(seed, key) {
  let h = 2166136261 ^ (Number(seed) || 0);
  for (const c of String(key)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/**
 * §17.3 triage: who stands in the queue. One person is contaminated and shows it, one is contaminated and the test
 * hesitates or misses it, one healthy person tests uncertain; the others are clear. `safe`: nobody is contaminated.
 */
export function annexTriageQueueV188(seed, key, count, safe = false) {
  const kinds = safe ? ['uncertain'] : ['positive', annexRollV188(seed, `${key}:miss`) < .5 ? 'missed' : 'hidden', 'uncertain'];
  while (kinds.length < count) kinds.push('clear');
  const people = kinds.slice(0, count).map((kind, index) => ({ kind, order: annexRollV188(seed, `${key}:${index}`) })).sort((a, b) => a.order - b.order);
  return people.map(({ kind }, index) => ({ id: `${key}-${index + 1}`, row: index % 3, state: 'waiting',
    infected: ['positive', 'missed', 'hidden'].includes(kind), result: kind === 'positive' ? 'positive' : kind === 'uncertain' || kind === 'hidden' ? 'uncertain' : 'clear' }));
}
export function annexTriageRecordV188(people = []) {
  const count = (state, infected) => people.filter(entry => entry.state === state && (infected === undefined || entry.infected === infected)).length;
  return { boarded: count('boarded'), isolated: count('isolated'), infected: count('boarded', true), wronged: count('isolated', false) };
}
/** One step of the exposure gauge. Returns the new { exposure, filter, critical } (critical: seconds left, or null). */
export function stepAnnexExposureV188(state, { inSpores = false, dt = 0 } = {}) {
  const E = ANNEX_RULES_V188.exposure;
  let { exposure = 0, filter = 0, critical = null } = state;
  if (inSpores && dt > 0) {
    exposure += E.perSecond * dt * (filter > 0 ? E.filteredFactor : 1);
    filter = Math.max(0, filter - dt);
  }
  exposure = clamp(exposure, 0, 100);
  if (exposure >= 100 && critical === null) critical = E.treatmentSeconds;
  else if (critical !== null) critical = Math.max(0, critical - dt);
  return { exposure, filter, critical };
}
export const annexGravityV188 = spec => clamp(Number(spec?.env?.gravity) || 1, ANNEX_RULES_V188.gravity.minimum, 1);
/** What a finished mission tells the campaign: decisions taken on the spot, people saved, tests, machines stopped. */
export function annexResultRecordV188(progress = {}) {
  const record = {};
  for (const [key, value] of Object.entries(progress.values || {})) if (typeof value === 'string') record[key] = value;
  if (progress.queue?.length) Object.assign(record, annexTriageRecordV188(progress.queue));
  if (progress.followers?.length) record.saved = progress.followers.filter(entry => entry.state === 'aboard').length;
  if (progress.stopped) record.stopped = progress.stopped;
  return record;
}

/** French → English of what the catalogue records show (names, summaries, descriptions, titles), for the automatic translation. */
export const annexMissionPairsV188 = () => ANNEX_MISSIONS_V188.flatMap(entry => [[entry.catalog.name, entry.nameEn], [entry.title.fr, entry.title.en], [entry.summary.fr, entry.summary.en], [entry.brief.fr, entry.brief.en]]);

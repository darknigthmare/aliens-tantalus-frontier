import { getXenoTrialsReferenceRouteV253 } from './xeno-trials-reference-routes-v253.js';
import { XENO_REFERENCE_ASSETS_V251 } from './xeno-reference-assets-v251.js';

const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
export const XENO_TRIALS_REFERENCE_LOANS_V252 = Object.freeze(XENO_REFERENCE_ASSETS_V251.map(asset => `reference-v${asset.series}-${asset.slug}`));
const robots = XENO_TRIALS_REFERENCE_LOANS_V252.filter(id => id.includes('robot-xeno-'));
const organisms = XENO_TRIALS_REFERENCE_LOANS_V252.filter(id => !robots.includes(id)
  && !id.endsWith('king-red-xeno') && !id.endsWith('queen-four-wings-flying'));
const orders = 'Neutralisez les unités de sécurité, puis réarmez le poste ouest. Traversez le confinement biologique et rétablissez le poste central. Affrontez le contact royal, puis maintenez Interagir au sas est. Chaque poste ouvre la vague suivante ; les pauses entre vagues permettent de reprendre votre position. Les 22 spécimens de cette étude sont prêtés pour cette opération uniquement.';

export const XENO_TRIALS_REFERENCE_ESCAPE_PROTOCOLS_V252 = freeze(['king', 'queen'].map(finale => {
  const fighterId = finale === 'king' ? 'reference-v195-king-red-xeno' : 'reference-v195-queen-four-wings-flying';
  const bossHp = finale === 'king' ? 180 : 165;
  const bossFinaleV186 = { fighterId, hp: bossHp, damageScale: .42, wave: 3,
    label: finale === 'king' ? 'KING RED · SAS PRINCIPAL' : 'QUEEN VOLANTE · SAS SUPÉRIEUR' };
  const waves = [
    { index: 0, label: 'SÉCURITÉ AUTOMATE', opponentIds: robots, total: robots.length, concurrent: 2, hp: 15, damageScale: .10,
      enemySlotsV186: robots.map(id => ({ fighterId: id, rank: 'troop', hp: 15, damageScale: .10 })) },
    { index: 1, label: 'CONFINEMENT BIOLOGIQUE', opponentIds: organisms, total: organisms.length, concurrent: 2, hp: 18, damageScale: .12,
      enemySlotsV186: organisms.map(id => ({ fighterId: id, rank: 'troop', hp: 18, damageScale: .12 })) },
    { index: 2, label: 'CONTACT ROYAL', opponentIds: [fighterId], total: 1, concurrent: 1, hp: 18, damageScale: .42,
      enemySlotsV186: [{ fighterId, rank: 'boss', hp: bossHp, damageScale: .42 }] }
  ];
  return { id: `xth252-bioforge-escape-${finale}`, title: `ÉVASION BIOFORGE · ${finale === 'king' ? 'KING RED' : 'QUATRE AILES'}`,
    label: 'ÉVASION BIOFORGE', description: orders, difficulty: 'easy', factionId: 'rival-lab',
    eventFamily: 'reference-escape', stageId: 'xt179-laboratory', roundSeconds: 360,
    waves, totalEnemies: waves.reduce((sum, wave) => sum + wave.total, 0), reward: 650,
    opponentIds: [...robots, ...organisms, fighterId], bossFinaleV186, escapeV252: true,
    canonExact: false, canonStatus: 'original-tantalus-simulation' };
}));

export const XENO_TRIALS_REFERENCE_ESCAPE_OPERATIONS_V252 = freeze(XENO_TRIALS_REFERENCE_ESCAPE_PROTOCOLS_V252.map(protocol => ({
  id: protocol.id.replace('xth252-', 'xto252-'), kind: 'relay', title: protocol.title, label: protocol.title,
  description: orders, instruction: orders, stageId: protocol.stageId, hordeProtocolId: protocol.id,
  difficulty: protocol.difficulty, factionId: protocol.factionId, roundSeconds: protocol.roundSeconds, reward: protocol.reward,
  escapeV252: true, startX: 220, cargoStartX: 220, cargoEndX: 220,
  objectives: [
    { id: 'security-release', kind: 'terminal', label: 'Poste ouest · sécurité', x: 220, y: 0, radius: 105, requiredTicks: 90 },
    { id: 'containment-release', kind: 'terminal', label: 'Poste central · confinement', x: 700, y: 0, radius: 105, requiredTicks: 108 },
    { id: 'royal-airlock', kind: 'terminal', label: 'Sas est · extraction', x: 1280, y: 0, radius: 115, requiredTicks: 120 }
  ], bossFinaleV186: protocol.bossFinaleV186, revision: 252, canonExact: false, canonStatus: 'original-tantalus-simulation'
})));

export const getXenoTrialsReferenceEscapeProtocolV252 = id => XENO_TRIALS_REFERENCE_ESCAPE_PROTOCOLS_V252.find(entry => entry.id === id) || null;
export const getXenoTrialsReferenceEscapeOperationV252 = id => XENO_TRIALS_REFERENCE_ESCAPE_OPERATIONS_V252.find(entry => entry.id === id) || null;
export function isXenoTrialsReferenceLoanV252(activity, fighterId) {
  return activity?.branch === 'operations' && Boolean(getXenoTrialsReferenceEscapeOperationV252(activity.id) || getXenoTrialsReferenceRouteV253(activity.id))
    && XENO_TRIALS_REFERENCE_LOANS_V252.includes(fighterId);
}
export function isXenoTrialsReferenceObjectiveReadyV252(match, index) {
  return Boolean(Number.isInteger(index) && index >= 0 && index < 3
    && match?.hordeV180?.wavesCleared >= index + 1);
}

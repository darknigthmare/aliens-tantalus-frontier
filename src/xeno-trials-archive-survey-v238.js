import { getXenoTrialsArchiveWalkViewV237 } from './xeno-trials-archive-walk-v237.js';

/** Optional original MIRE reconstruction trial (Extension01§43, Extension02§58).
 * These relays are local interaction objectives, not campaign proofs or keys.
 * Existing V234 fragments and their native saved prerequisites remain the only
 * persistent collection. No new roster, lore fragment or entitlement is minted.
 */
export const XENO_TRIALS_ARCHIVE_SURVEY_V238 = Object.freeze({ version: 238,
  relayRadius: 32, relayY: 244, relayWidth: 40, relayHeight: 28,
  positions: Object.freeze([210, 390, 790]), persistentSurvey: false,
  storageVersion: 234, canonStatus: 'original-tantalus-simulation', campaignRewards: false });
const RULES = XENO_TRIALS_ARCHIVE_SURVEY_V238;
const IDS = Object.freeze(['A', 'B', 'C']);
const ORDERS = Object.freeze([
  Object.freeze(['A', 'C', 'B']), Object.freeze(['C', 'A', 'B']),
  Object.freeze(['B', 'C', 'A']), Object.freeze(['C', 'B', 'A']),
  Object.freeze(['A', 'B', 'C']), Object.freeze(['B', 'A', 'C']),
]);
const WALK_KEYS = ['version', 'ownerId', 'nodeId', 'x', 'facing', 'tick', 'accumulator', 'interactHeld', 'distance'];
const copy = value => JSON.parse(JSON.stringify(value));
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
function roomFor(walk, map, profile, options) {
  if (!plain(walk)) return null;
  const physical = Object.fromEntries(WALK_KEYS.map(key => [key, walk[key]]));
  return getXenoTrialsArchiveWalkViewV237(physical, map, profile, options);
}
const orderFor = room => ORDERS[(room.index - 1) % ORDERS.length];
function valid(state, room) {
  const names = ['version', 'ownerId', 'nodeId', 'scanned', 'attempts'];
  return plain(state) && Object.keys(state).length === names.length && names.every(name => Object.hasOwn(state, name))
    && state.version === 238 && state.ownerId === room.ownerId && typeof state.nodeId === 'string'
    && Number.isSafeInteger(state.attempts) && state.attempts >= 0
    && Array.isArray(state.scanned) && state.scanned.length <= 3
    && state.scanned.every((id, index) => IDS.includes(id) && id === orderFor(room)[index]);
}
export function createXenoTrialsArchiveSurveyV238(walk, map, profile, options) {
  const room = roomFor(walk, map, profile, options);
  return room ? { version: 238, ownerId: room.ownerId, nodeId: room.nodeId, scanned: [], attempts: 0 } : null;
}
export function syncXenoTrialsArchiveSurveyV238(state, walk, map, profile, options) {
  const room = roomFor(walk, map, profile, options);
  if (!room || !plain(state) || state.version !== 238 || state.ownerId !== room.ownerId) return null;
  // A passage or an external map selection starts a different local trial.
  if (state.nodeId !== room.nodeId) return createXenoTrialsArchiveSurveyV238(walk, map, profile, options);
  return valid(state, room) ? copy(state) : null;
}
export function getXenoTrialsArchiveSurveyViewV238(state, walk, map, profile, options) {
  const room = roomFor(walk, map, profile, options), synchronized = syncXenoTrialsArchiveSurveyV238(state, walk, map, profile, options);
  if (!room || !synchronized) return null;
  const order = [...orderFor(room)], complete = !!room.fragment, ready = synchronized.scanned.length === 3;
  const relays = IDS.map((id, index) => ({ id, x: RULES.positions[index], y: RULES.relayY,
    near: Math.abs(room.player.x - RULES.positions[index]) <= RULES.relayRadius,
    scanned: synchronized.scanned.includes(id), width: RULES.relayWidth, height: RULES.relayHeight }));
  const target = ready ? { x: 500, near: room.atConsole, label: 'Console centrale' }
    : { ...relays.find(relay => relay.id === order[synchronized.scanned.length]), label: `Prochain relais ${order[synchronized.scanned.length]}` };
  const guidance = complete ? null : `${target.label} : ${target.near ? 'à portée' : target.x < room.player.x ? 'à gauche' : 'à droite'}.`;
  return { version: 238, ownerId: room.ownerId, nodeId: room.nodeId,
    order, scanned: [...synchronized.scanned], relays, nextRelayId: order[synchronized.scanned.length] || null,
    ready, collected: complete, atConsole: room.atConsole, evidenceComplete: room.evidence?.complete === true,
    evaluationInProgress: room.evaluationInProgress, attempts: synchronized.attempts,
    status: complete ? 'archived' : ready ? 'ready' : synchronized.scanned.length ? 'surveying' : 'waiting',
    guidance, objective: complete ? 'Fragment déjà conservé : consultation libre.'
      : ready ? 'Reconstitution prête. Revenez à la console centrale.' : `Relever les relais dans cet ordre : ${order.join(' → ')}.`,
    persistentSurvey: false, campaignRewards: false, storageVersion: 234,
    canonStatus: RULES.canonStatus };
}

/** Invoked only by the guarded walking runtime's fresh-edge hook. Position is
 * the actual native operator position after movement, never a relay parameter.
 * A handled interaction returns presentation/local trial state only. A claim
 * still falls through to V237's ordinary transaction and host confirmation.
 */
export function interactXenoTrialsArchiveSurveyV238(state, walk, map, profile, options) {
  const synchronized = syncXenoTrialsArchiveSurveyV238(state, walk, map, profile, options);
  const view = synchronized && getXenoTrialsArchiveSurveyViewV238(synchronized, walk, map, profile, options);
  const rejected = reason => ({ state: synchronized, handled: true, reason, notice: 'Relevé indisponible. Revenez à la carte.' });
  if (!view) return rejected('invalid-state');
  if (walk.paused === true || walk.stopped === true || view.evaluationInProgress)
    return { ...rejected('unavailable'), notice: 'Relevé en attente : reprenez le parcours après l’évaluation.' };
  const relay = view.relays.find(item => item.near);
  if (relay) {
    if (view.collected) return { state: synchronized, handled: true, reason: 'already-collected', notice: 'Ce fragment est déjà conservé. Sa consultation reste libre.' };
    if (view.ready) return { state: synchronized, handled: true, reason: 'survey-ready', notice: 'Reconstitution prête. Revenez à la console centrale.' };
    if (relay.id !== view.nextRelayId) return { state: { ...synchronized, scanned: [], attempts: Math.min(Number.MAX_SAFE_INTEGER, synchronized.attempts + 1) },
      handled: true, reason: 'wrong-relay', notice: `Ordre interrompu. Recommencez : ${view.order.join(' → ')}.` };
    const next = { ...synchronized, scanned: [...synchronized.scanned, relay.id] };
    return { state: next, handled: true, reason: null,
      notice: next.scanned.length === 3 ? 'LES TROIS RELAIS SONT RELEVÉS · REVENEZ À LA CONSOLE.'
        : `RELAIS ${relay.id} RELEVÉ · PROCHAIN RELAIS ${view.order[next.scanned.length]}.` };
  }
  if (view.atConsole && !view.collected && !view.ready) return { state: synchronized, handled: true,
    reason: 'survey-required', notice: `Reconstituez d’abord la transmission : ${view.order.join(' → ')}. Les preuves de l’épreuve restent requises.` };
  return { state: synchronized, handled: false, reason: null, notice: '' };
}

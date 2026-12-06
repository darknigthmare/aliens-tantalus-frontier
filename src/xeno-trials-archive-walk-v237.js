import { getXenoTrialsArchiveMapViewV234, normalizeXenoTrialsArchiveMapV234,
  selectXenoTrialsArchiveNodeV234, claimXenoTrialsArchiveFragmentV234 } from './xeno-trials-archive-map-v234.js';

/** A small original MIRE archive simulation. The existing V234 archive remains
 * the only authority for rooms, links, evidence and lore. Physical movement is
 * transient: it grants no progress, credit, fighter, ticket or combat power.
 * A host must confirm every map transaction before adopting its proposed room.
 */
export const XENO_TRIALS_ARCHIVE_WALK_V237 = Object.freeze({ version: 237,
  width: 1000, height: 450, floorY: 354, wallLeft: 40, wallRight: 960,
  playerWidth: 28, playerHeight: 66, speed: 220, step: 1 / 120,
  consoleX: 500, consoleRadius: 62, doorRadius: 54, arrivalClearance: 80,
  canonStatus: 'original-tantalus-simulation', persistentPosition: false,
  campaignRewards: false, usesExistingArchiveVersion: 234 });
const RULES = XENO_TRIALS_ARCHIVE_WALK_V237;
const copy = value => JSON.parse(JSON.stringify(value));
const finite = Number.isFinite;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const keys = ['version', 'ownerId', 'nodeId', 'x', 'facing', 'tick', 'accumulator', 'interactHeld', 'distance'];
const valid = (state, ownerId) => plain(state) && Object.keys(state).length === keys.length
  && keys.every(key => Object.hasOwn(state, key)) && state.version === 237 && state.ownerId === ownerId
  && typeof state.nodeId === 'string' && finite(state.x)
  && state.x >= RULES.wallLeft + RULES.playerWidth / 2 && state.x <= RULES.wallRight - RULES.playerWidth / 2
  && [-1, 1].includes(state.facing) && Number.isSafeInteger(state.tick) && state.tick >= 0
  && finite(state.accumulator) && state.accumulator >= 0 && state.accumulator < RULES.step + 1e-10
  && typeof state.interactHeld === 'boolean' && finite(state.distance) && state.distance >= 0;
const optionsFor = options => ({ ownerId: options?.ownerId });

function doorsFor(view) {
  const neighbors = view.links.flatMap(link => link.from === view.selected.id ? [link.to]
    : link.to === view.selected.id ? [link.from] : []);
  const positions = ({ 1: [120], 2: [120, 880], 3: [110, 300, 890], 4: [110, 300, 700, 890] })[neighbors.length];
  if (!positions) return [];
  return neighbors.map((id, index) => {
    const target = view.nodes.find(node => node.id === id);
    return { id, x: positions[index], width: 64, label: target.label, sector: target.sector,
      open: target.canSelect, status: target.status, revealed: target.revealed,
      reason: target.canSelect ? null : 'sealed-sector' };
  });
}

export function createXenoTrialsArchiveWalkV237(mapState, profile, options) {
  const map = normalizeXenoTrialsArchiveMapV234(mapState, profile, optionsFor(options));
  return map ? { version: 237, ownerId: map.ownerId, nodeId: map.selectedId,
    x: RULES.consoleX, facing: 1, tick: 0, accumulator: 0, interactHeld: false, distance: 0 } : null;
}

/** New external selection (or reload) starts at that room's safe central bay.
 * A successful physical passage uses the reciprocal doorway instead below.
 */
export function syncXenoTrialsArchiveWalkV237(state, mapState, profile, options) {
  const map = normalizeXenoTrialsArchiveMapV234(mapState, profile, optionsFor(options));
  if (!map || !valid(state, map.ownerId)) return null;
  return state.nodeId === map.selectedId ? copy(state)
    : { ...copy(state), nodeId: map.selectedId, x: RULES.consoleX, accumulator: 0, interactHeld: true };
}

export function getXenoTrialsArchiveWalkViewV237(state, mapState, profile, options) {
  const view = getXenoTrialsArchiveMapViewV234(mapState, profile, optionsFor(options));
  if (!view || !valid(state, view.selected ? mapState.ownerId : null) || state.nodeId !== view.selected.id) return null;
  const doors = doorsFor(view).map(door => ({ ...door, near: Math.abs(door.x - state.x) <= RULES.doorRadius }));
  const nearDoor = doors.find(door => door.near) || null;
  const atConsole = Math.abs(state.x - RULES.consoleX) <= RULES.consoleRadius;
  const interaction = nearDoor ? { kind: 'select', id: nearDoor.id,
    enabled: nearDoor.open && !view.evaluationInProgress, label: nearDoor.open ? 'FRANCHIR LA LIAISON' : 'LIAISON SCELLÉE' }
    : atConsole ? { kind: 'claim', id: view.selected.id,
      enabled: view.selected.canClaim && !view.evaluationInProgress,
      label: view.selected.collected ? 'FRAGMENT CONSERVÉ' : view.selected.canClaim ? 'CONSERVER LE FRAGMENT' : 'PREUVE REQUISE' } : null;
  return { version: 237, ownerId: mapState.ownerId, nodeId: state.nodeId, label: view.selected.label,
    sector: view.selected.sector, index: view.selected.index, total: view.total, collected: view.collected,
    player: { x: state.x, y: RULES.floorY, facing: state.facing, width: RULES.playerWidth, height: RULES.playerHeight,
      distance: state.distance }, doors, atConsole, interaction,
    clue: view.selected.clue, evidence: copy(view.selected.evidence), fragment: copy(view.selected.fragment),
    evaluationInProgress: view.evaluationInProgress, tick: state.tick,
    canonStatus: RULES.canonStatus, campaignRewards: false, persistentPosition: false };
}

/** Fixed120Hz physical movement and an edge-triggered interaction proposal.
 * The returned action is not a committed grant: on failure the host keeps the
 * old room/map and uses the neutralized physical state returned by reject().
 */
export function stepXenoTrialsArchiveWalkV237(state, dt, controls, mapState, profile, options) {
  const synchronized = syncXenoTrialsArchiveWalkV237(state, mapState, profile, options);
  const rejected = reason => ({ state: synchronized || null, action: null, reason });
  if (!synchronized) return rejected('invalid-state');
  if (!finite(dt) || dt < 0 || dt > .25 || !plain(controls || {})) return rejected('invalid-input');
  const next = synchronized, view = getXenoTrialsArchiveWalkViewV237(next, mapState, profile, options);
  if (view.evaluationInProgress) return { state: { ...next, accumulator: 0, interactHeld: true }, action: null, reason: 'evaluation-in-progress' };
  const direction = Number(controls?.right === true) - Number(controls?.left === true);
  next.accumulator += dt;
  while (next.accumulator + 1e-10 >= RULES.step) {
    next.accumulator = Math.max(0, next.accumulator - RULES.step); next.tick++;
    if (direction) {
      const previous = next.x;
      next.x = clamp(next.x + direction * RULES.speed * RULES.step,
        RULES.wallLeft + RULES.playerWidth / 2, RULES.wallRight - RULES.playerWidth / 2);
      next.distance += Math.abs(next.x - previous); next.facing = direction;
    }
  }
  const interact = controls?.interact === true, fresh = interact && !next.interactHeld;
  next.interactHeld = interact;
  if (!fresh) return { state: next, action: null, reason: null };
  const current = getXenoTrialsArchiveWalkViewV237(next, mapState, profile, options), target = current.interaction;
  if (!target) return { state: next, action: null, reason: 'out-of-range' };
  if (!target.enabled) return { state: next, action: null,
    reason: target.kind === 'select' ? 'sealed-sector' : current.fragment ? 'already-collected' : 'evidence-required' };
  const transaction = target.kind === 'select'
    ? selectXenoTrialsArchiveNodeV234(mapState, target.id, profile, optionsFor(options))
    : claimXenoTrialsArchiveFragmentV234(mapState, target.id, profile, optionsFor(options));
  if (!transaction.applied) return { state: next, action: null, reason: transaction.reason };
  const prior = copy(next);
  if (target.kind === 'select') {
    const destination = getXenoTrialsArchiveMapViewV234(transaction.state, profile, optionsFor(options));
    const reciprocal = doorsFor(destination).find(door => door.id === current.nodeId);
    if (!reciprocal) return { state: next, action: null, reason: 'disconnected-door' };
    next.nodeId = target.id; next.x = reciprocal.x + (reciprocal.x < RULES.consoleX ? 1 : -1) * RULES.arrivalClearance;
    next.accumulator = 0;
  }
  return { state: next, action: { kind: target.kind, id: target.id, fromId: current.nodeId,
    transaction, rejectedState: prior }, reason: null };
}

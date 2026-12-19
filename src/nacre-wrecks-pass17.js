// Nacre-7, local contract from §14.4. The exterior radio logs remain a
// separate PASS16 objective. Inside, the MANTA holds position while its
// tethered probe visits the numbered stations, then returns through S.
import { depthLockPass16, depthPatchPass16, normalizeDepthsPass16, SITES_PASS16,
  lostPass16, hasSitePass16 } from './nacre-depths-pass16.js';

export const WRECKS_PASS17 = {
  west: {
    title: ['A · Timonerie', 'A · Wheelhouse'], art: 'wheelhouse', cable: 12,
    rows: ['...#.#....', '.#...#..#.', '.....=....', 'S.#1###.2.', '..####....'],
    stations: [['Rétablir le courant', 'Restore power'], ['Lire la boîte noire', 'Read the recorder']],
    story: ['« On a laissé les filets. Le bateau rouge rentre par la passe est. »',
      '“We left the nets. The red boat is heading home through the eastern pass.”']
  },
  east: {
    title: ['B · Cale frigorifique', 'B · Freezer hold'], art: 'hold', cable: 12,
    rows: ['..#..#..S.', '...2.#.#..', '.#...=....', '.3.#.#..1.', '##...#.###'],
    stations: [['Arrêter la pompe', 'Stop the pump'], ['Libérer le loquet', 'Release the latch'],
      ['Lire la boîte noire', 'Read the recorder']],
    story: ['« Le dernier canot a quitté la cale. Cap sur les feux de Sous-Récif. »',
      '“The last boat is clear of the hold. Make for the Under-Reef lights.”']
  }
};
const sites = ['west', 'east'];
const moves = { L: -1, R: 1, U: -10, D: 10 };
const back = { L: 'R', R: 'L', U: 'D', D: 'U' };
const validCount = n => Number.isSafeInteger(n) && n >= 0 && n < 1e9;
export const emptyWrecksPass17 = () => ({ schema: 17, revision: 0, active: null, west: null, east: null, delivered: false });
export function atWreckPass17(run) {
  if (!run || lostPass16(run) || Math.hypot(run.vx, run.vy) >= 58) return null;
  return sites.find(key => hasSitePass16(run, key) &&
    Math.hypot(run.x - SITES_PASS16[key].x, run.y - SITES_PASS16[key].y) <= 85) || null;
}

// A route records actual moves and station uses (X), never a supplied
// position, open door, cable meter or objective count. Immediate inverse
// moves cancel until the last station, bounding even a long session.
function advance(board, op) {
  if (typeof op !== 'string') return 'control';
  const { cable, cells, trail, pos, actions } = board;
  if (op === 'X') {
    if (cells[pos] !== String(board.stage + 1)) return 'station';
    board.stage++;
  } else {
    if (!Object.hasOwn(moves, op)) return 'control';
    const next = pos + moves[op];
    if (next < 0 || next >= cells.length || Math.abs(next % 10 - pos % 10) > 1 || cells[next] === '#') return 'wall';
    if (cells[next] === '=' && board.stage === 0) return 'gate';
    if (next === trail[trail.length - 2]) trail.pop();
    else {
      if (trail.includes(next)) return 'loop';
      if (trail.length > cable) return 'length';
      trail.push(next);
    }
    board.pos = next;
  }
  board.trace = back[op] && board.trace.endsWith(back[op]) ? board.trace.slice(0, -1) : board.trace + op;
  board.read = board.stage === actions;
  board.home = trail.length === 1;
  board.remaining = cable - trail.length + 1;
  return '';
}

export function replayWreckPass17(site, trace) {
  if (!sites.includes(site) || typeof trace !== 'string' || trace.length > 96) return null;
  const wreck = WRECKS_PASS17[site], cells = wreck.rows.join(''), pos = cells.indexOf('S');
  const board = { site, pos, cells, cable: wreck.cable, remaining: wreck.cable, actions: wreck.stations.length,
    stage: 0, read: false, home: true, trace: '', trail: [pos] };
  for (const command of trace) if (advance(board, command)) return null;
  return board.trace === trace ? board : null;
}

export function moveProbePass17(board, command) {
  if (command === 'reel' || command === 'haul') {
    if (board.home || (command === 'haul' && !board.read)) return 'station';
    do {
      const delta = board.trail[board.trail.length - 2] - board.pos;
      const error = advance(board, Object.keys(moves).find(key => moves[key] === delta));
      if (error) return error;
    } while (command === 'haul' && !board.home);
    return '';
  }
  return advance(board, command);
}

function anchored(save, proof, site) {
  const depths = normalizeDepthsPass16(save, { schema: 16, visited: true, run: proof?.run });
  if (!depths.run || atWreckPass17(depths.run) !== site) return null;
  const board = replayWreckPass17(site, proof.trace);
  if (!board?.home || !board.read) return null;
  return { run: depths.run, trace: board.trace };
}

export function normalizeWrecksPass17(save, raw = save?.nacreWrecksPass17) {
  const state = emptyWrecksPass17();
  if (raw?.schema !== 17 || !validCount(raw.revision)) return state;
  const depth = normalizeDepthsPass16(save);
  if (!depth.visited) return state;
  state.revision = raw.revision;
  for (const key of sites) if (raw[key]) state[key] = anchored(save, raw[key], key);
  state.delivered = Boolean(raw.delivered === true && depth.report && state.west && state.east);
  const a = raw.active;
  if (a && a.depth === depth.revision && a.site === atWreckPass17(depth.run) && replayWreckPass17(a.site, a.trace)) {
    state.active = { site: a.site, depth: a.depth, trace: a.trace };
  }
  return state;
}

// Both revisions belong to the open command view. No state is modified
// until the save system accepts the entire patch.
export function wreckStepPass17(save, depthRevision, revision, action) {
  if (depthLockPass16(save)) return { error: 'locked' };
  const depth = normalizeDepthsPass16(save), state = normalizeWrecksPass17(save);
  if (depthRevision !== depth.revision || state.revision !== revision || !validCount(revision + 1)) return { error: 'stale' };
  const site = atWreckPass17(depth.run);
  if (!site) return { error: 'anchor' };
  const a = state.active;
  if (action === 'launch' && !a) state.active = { site, depth: depthRevision, trace: '' };
  else if (!a || action === 'launch') return { error: 'inactive' };
  else if (action === 'withdraw') state.active = null;
  else {
    const board = replayWreckPass17(site, a.trace);
    if (action === 'recover') {
      if (!board.home || !board.read) return { error: 'return' };
      if (!state[site]) state[site] = { run: depth.run, trace: board.trace };
      state.active = null;
    } else {
      const error = moveProbePass17(board, action);
      if (error) return { error };
      a.trace = board.trace;
    }
  }
  state.revision++;
  return { patch: { nacreWrecksPass17: state } };
}

export function landWrecksPass17(save, depthRevision, revision, run, decision) {
  if (!['return', 'fleet', 'archive'].includes(decision)) return null;
  const state = normalizeWrecksPass17(save);
  if (state.active || state.revision !== revision || !validCount(revision + 1)) return null;
  const patch = depthPatchPass16(save, depthRevision, run, decision);
  if (!patch?.galaxy) return null;
  if (state.west && state.east && !state.delivered) {
    state.delivered = true;
    state.revision++;
    patch.galaxy.resources.research = Math.min(999999999, patch.galaxy.resources.research + 6);
    patch.nacreWrecksPass17 = state;
  }
  return patch;
}

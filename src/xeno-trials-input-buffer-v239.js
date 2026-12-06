import { XENO_TRIALS_BINDING_ACTIONS_V234 } from './xeno-trials-bindings-v234.js';

/** Frontend event retention, independent of combat eligibility or move buffers.
 * No clock, listeners, match mutation, storage or synthetic key events. */
export const XENO_TRIALS_INPUT_BUFFER_V239 = Object.freeze({
  maximumEdgesPerSide: 64, maximumSourcesPerSide: 64, maximumSourceCharacters: 96,
});
const ACTIONS = XENO_TRIALS_BINDING_ACTIONS_V234;
const SIDES = ['player', 'opponent'];
const actionSet = new Set(ACTIONS);
const empty = () => Object.fromEntries(ACTIONS.map(action => [action, false]));
const validSource = source => typeof source === 'string' && source.length > 0
  && source.length <= XENO_TRIALS_INPUT_BUFFER_V239.maximumSourceCharacters;
const copyInputs = inputs => ({ playerInput: { ...inputs.playerInput },
  opponentInput: inputs.opponentInput === null ? null : { ...inputs.opponentInput } });

/** Call press/release for a physical source (e.g. `key:KeyJ`) after resolving
 * its current binding and owner. Report rejected/menu/repeat presses too, so
 * they cannot become fresh presses after activation. A source keeps its first
 * action until its real release; preferences must call suspend beforehand.
 *
 * beforeStep receives ONLY OTHER sources (pads/touch/virtual), excluding keys
 * managed here. It merges every action's next edge with those other sources;
 * chords therefore retain native priority, and another held source is never
 * released artificially. Pass opponentInput=null to keep the native CPU.
 *
 * Pair beforeStep/afterStep around exactly ONE native simulation tick. Reads
 * and failed/no-tick steps do not consume edges. A RAF with two ticks requires
 * two pairs, so a completed short tap is true for one tick then false. Never
 * retry a rejected move: eligibility, resource costs and rearm stay native.
 *
 * Call suspend for menu/focus/pause/scene/owner changes (even without a tick).
 * This drops pending edges and blocks held sources until actual release.
 * readHeld is a detached PHYSICAL snapshot for native release callbacks, not
 * the future buffered stream. Keyboard keyup must still call native release.
 */
export function createXenoTrialsInputBufferV239() {
  const slots = Object.fromEntries(SIDES.map(side => [side, {
    sources: new Map(), queues: Object.fromEntries(ACTIONS.map(action => [action, []])),
    current: empty(), edges: 0, overflows: 0,
  }]));
  let stopped = false, pending = null;

  function readHeld(side) {
    const result = empty(), slot = SIDES.includes(side) ? slots[side] : null;
    if (!slot || stopped) return result;
    for (const source of slot.sources.values()) if (!source.blocked) result[source.action] = true;
    return result;
  }
  function suspend(reason = 'suspend', side = null) {
    if (side !== null && !SIDES.includes(side)) return false;
    pending = null;
    for (const name of side === null ? SIDES : [side]) {
      const slot = slots[name];
      for (const source of slot.sources.values()) source.blocked = true;
      for (const queue of Object.values(slot.queues)) queue.length = 0;
      slot.current = empty(); slot.edges = 0;
    }
    return true;
  }
  function enqueue(side, action, value) {
    const slot = slots[side];
    if (slot.edges >= XENO_TRIALS_INPUT_BUFFER_V239.maximumEdgesPerSide) {
      slot.overflows++; suspend('overflow', side); return false;
    }
    slot.queues[action].push({ value }); slot.edges++;
    return true;
  }
  function press(side, source, action, { accepted = true, repeat = false } = {}) {
    const slot = SIDES.includes(side) ? slots[side] : null;
    if (stopped || !slot || !validSource(source) || !actionSet.has(action)) return false;
    // Duplicate browser keydown events cannot reinterpret or rearm a source.
    // Losing admission while held is a source gate, never a continued hold.
    if (slot.sources.has(source)) {
      if (accepted !== true && !slot.sources.get(source).blocked) suspend('rejected-source', side);
      return false;
    }
    if (slot.sources.size >= XENO_TRIALS_INPUT_BUFFER_V239.maximumSourcesPerSide) {
      slot.overflows++; suspend('overflow', side); return false;
    }
    const previouslyHeld = readHeld(side)[action];
    const blocked = accepted !== true || repeat === true;
    slot.sources.set(source, { action, blocked });
    if (blocked) return false;
    return previouslyHeld || enqueue(side, action, true);
  }
  function release(side, source) {
    // An old binding can be absent from the new code -> owner map on keyup.
    // The physical release still belongs to its original retained source.
    if (side === null) return SIDES.map(name => release(name, source)).some(Boolean);
    const slot = SIDES.includes(side) ? slots[side] : null;
    if (stopped || !slot || !validSource(source)) return false;
    const held = slot.sources.get(source);
    if (!held) return false;
    slot.sources.delete(source);
    if (!held.blocked && !readHeld(side)[held.action]) enqueue(side, held.action, false);
    return true;
  }
  function beforeStep(match, playerInput = {}, opponentInput = null) {
    if (!match || !Number.isSafeInteger(match.tick) || match.tick < 0)
      throw new TypeError('Input retention requires a native match tick');
    if (pending) {
      if (pending.match !== match || pending.tick !== match.tick)
        throw new Error('Complete the previous native input step before preparing another');
      return copyInputs(pending.inputs);
    }
    if (match.paused || match.phase !== 'active') suspend('inactive');
    const inputs = { playerInput: empty(), opponentInput: opponentInput === null ? null : empty() };
    const heads = [];
    for (const side of SIDES) {
      if (side === 'opponent' && opponentInput === null) continue;
      const slot = slots[side], base = side === 'player' ? playerInput : opponentInput;
      const output = inputs[side === 'player' ? 'playerInput' : 'opponentInput'];
      for (const action of ACTIONS) {
        const head = stopped ? undefined : slot.queues[action][0];
        output[action] = base?.[action] === true || (!stopped && (head ? head.value : slot.current[action]));
        if (head) heads.push({ side, action, head });
      }
    }
    pending = { match, tick: match.tick, inputs, heads };
    return copyInputs(inputs);
  }
  function afterStep(match) {
    const transaction = pending; pending = null;
    if (!transaction || transaction.match !== match) return false;
    if (match.tick === transaction.tick) return false;
    if (match.tick !== transaction.tick + 1)
      throw new RangeError('Retained input must advance exactly one native tick per step');
    for (const { side, action, head } of transaction.heads) {
      const slot = slots[side];
      if (slot.queues[action][0] !== head) continue;
      slot.current[action] = head.value; slot.queues[action].shift(); slot.edges--;
    }
    if (match.paused || match.phase !== 'active') suspend('inactive');
    return true;
  }
  function view() {
    return { stopped, sides: Object.fromEntries(SIDES.map(side => [side, {
      queuedEdges: slots[side].edges, sources: slots[side].sources.size,
      blockedSources: [...slots[side].sources.values()].filter(source => source.blocked).length,
      overflows: slots[side].overflows,
    }])) };
  }
  function stop() {
    if (stopped) return false;
    suspend('stop'); stopped = true;
    for (const slot of Object.values(slots)) slot.sources.clear();
    return true;
  }
  return Object.freeze({ press, release, beforeStep, afterStep, readHeld, suspend, stop, view });
}

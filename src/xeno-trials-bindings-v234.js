/** Keyboard preferences only. This storage never contains a fighter, match,
 * progression ticket, replay operation, owner identity or gamepad assignment. */
export const XENO_TRIALS_BINDING_ACTIONS_V234 = Object.freeze([
  'left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super',
  'crouch', 'evade', 'antiAir', 'parry', 'signature2', 'signature3', 'interact', 'tag', 'assist'
]);
export const XENO_TRIALS_BINDINGS_V234 = Object.freeze({ schema: 234,
  storageKey: 'atf-xeno-trials-bindings-v234', maximumCharacters: 4096,
  reservedCodes: Object.freeze(['Escape', 'KeyP', 'KeyF', 'KeyT', 'Tab', 'Enter', 'NumpadEnter']) });
const SIDES = ['player', 'opponent'];
const ACTIONS = XENO_TRIALS_BINDING_ACTIONS_V234;
const PRIMARY = Object.freeze({
  player: Object.freeze({ left: 'KeyQ', right: 'KeyD', jump: 'KeyZ', guard: 'KeyS',
    light: 'KeyJ', heavy: 'KeyK', special: 'KeyL', super: 'KeyI', crouch: 'KeyC', evade: 'ShiftLeft',
    antiAir: 'KeyU', parry: 'KeyV', signature2: 'KeyH', signature3: 'KeyO', interact: 'KeyE', tag: 'KeyR', assist: 'KeyG' }),
  opponent: Object.freeze({ left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', guard: 'ArrowDown',
    light: 'Numpad1', heavy: 'Numpad2', special: 'Numpad3', super: 'Numpad0', crouch: 'Numpad7', evade: 'Numpad8',
    antiAir: 'Numpad9', parry: 'Numpad4', signature2: 'Numpad5', signature3: 'Numpad6', interact: 'NumpadDecimal',
    tag: 'NumpadAdd', assist: 'NumpadSubtract' })
});
const LEGACY = Object.freeze({ ArrowLeft: 'left', KeyQ: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyZ: 'jump', KeyW: 'jump', Space: 'jump', ArrowDown: 'guard', KeyS: 'guard',
  KeyC: 'crouch', ShiftLeft: 'evade', ShiftRight: 'evade', KeyU: 'antiAir', KeyV: 'parry', KeyH: 'signature2',
  KeyO: 'signature3', KeyJ: 'light', KeyK: 'heavy', KeyL: 'special', KeyI: 'super', KeyE: 'interact' });
const EXTRA_CODES = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'ShiftLeft', 'ShiftRight',
  'Comma', 'Period', 'Slash', 'Backslash', 'BracketLeft', 'BracketRight', 'Semicolon', 'Quote', 'Backquote',
  'Minus', 'Equal', 'IntlBackslash', 'IntlRo', 'IntlYen', 'Insert', 'Delete', 'Home', 'End', 'PageUp', 'PageDown',
  'NumpadAdd', 'NumpadSubtract', 'NumpadMultiply', 'NumpadDivide', 'NumpadDecimal', 'NumpadEqual', 'NumpadComma',
  ...XENO_TRIALS_BINDINGS_V234.reservedCodes]);
const reserved = new Set(XENO_TRIALS_BINDINGS_V234.reservedCodes);
const isCode = code => typeof code === 'string' && code.length <= 24
  && (/^(?:Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(code) || EXTRA_CODES.has(code));
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const exact = (value, keys) => plain(value) && Object.keys(value).length === keys.length
  && keys.every(key => Object.hasOwn(value, key));
const copy = value => JSON.parse(JSON.stringify(value));

/** A detached primary-key editing draft. Null, not a saved draft, denotes the
 * historical alias map. Reset removes the preference entirely. */
export function getXenoTrialsDefaultBindingsV234() {
  return { schema: 234, player: { ...PRIMARY.player }, opponent: { ...PRIMARY.opponent } };
}

/** Validation never repairs a duplicate or imports an arbitrary keyboard name.
 * Storage always validates both local players, even when edited in solo. */
export function validateXenoTrialsBindingsV234(value, { mode = 'local' } = {}) {
  const fail = (reason, conflicts = []) => ({ valid: false, profile: null, reason, conflicts });
  if (!['local', 'solo'].includes(mode)) return fail('mode');
  if (!exact(value, ['schema', ...SIDES]) || value.schema !== 234
    || SIDES.some(side => !exact(value[side], ACTIONS))) return fail('schema');
  const conflicts = [], used = Object.fromEntries(SIDES.map(side => [side, new Map()]));
  for (const side of SIDES) for (const action of ACTIONS) {
    const code = value[side][action];
    if (!isCode(code)) { conflicts.push({ type: 'invalid-code', side, action, code: typeof code === 'string' ? code.slice(0, 24) : null }); continue; }
    if (reserved.has(code)) conflicts.push({ type: 'reserved', side, action, code });
    if (used[side].has(code)) conflicts.push({ type: 'duplicate', side, action, code, otherAction: used[side].get(code) });
    else used[side].set(code, action);
  }
  if (mode === 'local') for (const [code, action] of used.player) if (used.opponent.has(code))
    conflicts.push({ type: 'shared', side: 'player', action, code, otherSide: 'opponent', otherAction: used.opponent.get(code) });
  if (conflicts.length) return fail(conflicts[0].type, conflicts);
  return { valid: true, profile: { schema: 234,
    ...Object.fromEntries(SIDES.map(side => [side, Object.fromEntries(ACTIONS.map(action => [action, value[side][action]]))])) },
  reason: null, conflicts: [] };
}

export function loadXenoTrialsBindingsV234(storage) {
  let raw;
  try { if (typeof storage?.getItem !== 'function') return { profile: null, reason: 'storage' };
    raw = storage.getItem(XENO_TRIALS_BINDINGS_V234.storageKey); }
  catch { return { profile: null, reason: 'storage' }; }
  if (raw === null || raw === undefined) return { profile: null, reason: null };
  if (typeof raw !== 'string' || raw.length > XENO_TRIALS_BINDINGS_V234.maximumCharacters)
    return { profile: null, reason: 'size' };
  let value;
  try { value = JSON.parse(raw); } catch { return { profile: null, reason: 'json' }; }
  const result = validateXenoTrialsBindingsV234(value);
  return { profile: result.profile, reason: result.reason };
}

export function saveXenoTrialsBindingsV234(storage, value) {
  const result = validateXenoTrialsBindingsV234(value);
  if (!result.valid) return { saved: false, profile: null, reason: result.reason, conflicts: result.conflicts };
  const serialized = JSON.stringify(result.profile);
  if (serialized.length > XENO_TRIALS_BINDINGS_V234.maximumCharacters)
    return { saved: false, profile: null, reason: 'size', conflicts: [] };
  try { if (typeof storage?.setItem !== 'function') throw new TypeError('storage');
    storage.setItem(XENO_TRIALS_BINDINGS_V234.storageKey, serialized); }
  catch { return { saved: false, profile: null, reason: 'storage', conflicts: [] }; }
  return { saved: true, profile: copy(result.profile), reason: null, conflicts: [] };
}

export function resetXenoTrialsBindingsV234(storage) {
  try { if (typeof storage?.removeItem !== 'function') throw new TypeError('storage');
    storage.removeItem(XENO_TRIALS_BINDINGS_V234.storageKey); }
  catch { return { saved: false, profile: null, reason: 'storage' }; }
  return { saved: true, profile: null, reason: null };
}

/** Read-only code -> action map. A customized profile uses one primary code per
 * action. Absent preferences retain every historical solo alias; local mode
 * gives arrows exclusively to P2. Invalid supplied profiles fail closed. */
export function getXenoTrialsPlayerKeysV234(profile, { side = 'player', mode = 'solo', team = false } = {}) {
  if (!SIDES.includes(side) || !['solo', 'local'].includes(mode)) return Object.freeze({});
  let mapping;
  if (profile === null || profile === undefined) {
    mapping = side === 'player' ? { ...LEGACY, ...(team ? { KeyR: 'tag', KeyG: 'assist' } : {}) }
      : Object.fromEntries(ACTIONS.map(action => [PRIMARY.opponent[action], action]));
    if (side === 'player' && mode === 'local') for (const code of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) delete mapping[code];
  } else {
    const checked = validateXenoTrialsBindingsV234(profile, { mode });
    if (!checked.valid) return Object.freeze({});
    mapping = Object.fromEntries(ACTIONS.filter(action => team || !['tag', 'assist'].includes(action))
      .map(action => [checked.profile[side][action], action]));
  }
  return Object.freeze(mapping);
}

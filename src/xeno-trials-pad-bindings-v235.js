/** Device preferences only: no save owner, fighter, match or reward is stored. */
export const XENO_TRIALS_PAD_ACTIONS_V235 = Object.freeze([
  'left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super',
  'crouch', 'evade', 'antiAir', 'parry', 'signature2', 'signature3', 'interact', 'tag', 'assist',
]);
export const XENO_TRIALS_PAD_BINDINGS_V235 = Object.freeze({ schema: 235,
  storageKey: 'atf-xeno-trials-pad-bindings-v235', maximumCharacters: 8192,
  minimumDeadzone: .15, maximumDeadzone: .60, maximumPort: 3, pauseButton: 9 });
const sides = ['player', 'opponent'], actions = XENO_TRIALS_PAD_ACTIONS_V235;
const primary = Object.freeze({ left: 'axis:0:-1', right: 'axis:0:1', jump: 'button:0', guard: 'button:6',
  light: 'button:2', heavy: 'button:3', special: 'button:1', super: 'button:7', crouch: 'axis:1:1',
  evade: 'button:11', antiAir: 'axis:3:-1', parry: 'axis:3:1', signature2: 'axis:2:-1',
  signature3: 'axis:2:1', interact: 'button:10', tag: 'button:10', assist: 'button:8' });
export const XENO_TRIALS_PAD_CONTROLS_V235 = Object.freeze([
  ...Array.from({ length: 17 }, (_, index) => `button:${index}`).filter(token => token !== 'button:9'),
  ...Array.from({ length: 4 }, (_, index) => [`axis:${index}:-1`, `axis:${index}:1`]).flat(),
]);
const controls = new Set(XENO_TRIALS_PAD_CONTROLS_V235);
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const exact = (value, keys) => plain(value) && Object.keys(value).length === keys.length
  && keys.every(key => Object.hasOwn(value, key));
const copy = value => JSON.parse(JSON.stringify(value));
const empty = () => Object.fromEntries(actions.map(action => [action, false]));

/** A custom draft uses one primary control per action. The absent preference
 * keeps the complete historical aliases in each production adapter. L3 retains
 * its context-exclusive interaction/tag role, never both at once. */
export function getXenoTrialsDefaultPadBindingsV235() {
  return { schema: 235, deadzone: .30, player: { port: 0, actions: { ...primary } },
    opponent: { port: 1, actions: { ...primary } } };
}

export function validateXenoTrialsPadBindingsV235(value) {
  const fail = (reason, conflicts = []) => ({ valid: false, profile: null, reason, conflicts });
  if (!exact(value, ['schema', 'deadzone', ...sides]) || value.schema !== 235
    || sides.some(side => !exact(value[side], ['port', 'actions']) || !exact(value[side].actions, actions))) return fail('schema');
  if (!Number.isFinite(value.deadzone) || value.deadzone < .15 || value.deadzone > .60) return fail('deadzone');
  if (sides.some(side => !Number.isInteger(value[side].port) || value[side].port < 0 || value[side].port > 3)) return fail('port');
  if (value.player.port === value.opponent.port) return fail('shared-port');
  const conflicts = [];
  for (const side of sides) {
    const used = new Map();
    for (const action of actions) {
      const token = value[side].actions[action];
      if (!controls.has(token)) {
        conflicts.push({ type: token === 'button:9' ? 'reserved' : 'control', side, action }); continue;
      }
      const others = used.get(token) || [];
      for (const otherAction of others) if (!(action === 'tag' && otherAction === 'interact'
        || action === 'interact' && otherAction === 'tag'))
        conflicts.push({ type: 'duplicate', side, action, otherAction, token });
      used.set(token, [...others, action]);
    }
  }
  if (conflicts.length) return fail(conflicts[0].type, conflicts);
  return { valid: true, profile: { schema: 235, deadzone: value.deadzone,
    ...Object.fromEntries(sides.map(side => [side, { port: value[side].port,
      actions: Object.fromEntries(actions.map(action => [action, value[side].actions[action]])) }])) }, reason: null, conflicts: [] };
}

export function loadXenoTrialsPadBindingsV235(storage) {
  let raw;
  try { if (typeof storage?.getItem !== 'function') return { profile: null, reason: 'storage' };
    raw = storage.getItem(XENO_TRIALS_PAD_BINDINGS_V235.storageKey); }
  catch { return { profile: null, reason: 'storage' }; }
  if (raw === null || raw === undefined) return { profile: null, reason: null };
  if (typeof raw !== 'string' || raw.length > 8192) return { profile: null, reason: 'size' };
  let value;
  try { value = JSON.parse(raw); } catch { return { profile: null, reason: 'json' }; }
  const checked = validateXenoTrialsPadBindingsV235(value);
  return { profile: checked.profile, reason: checked.reason };
}

export function saveXenoTrialsPadBindingsV235(storage, value) {
  const checked = validateXenoTrialsPadBindingsV235(value);
  if (!checked.valid) return { saved: false, profile: null, reason: checked.reason, conflicts: checked.conflicts };
  const raw = JSON.stringify(checked.profile);
  if (raw.length > 8192) return { saved: false, profile: null, reason: 'size', conflicts: [] };
  try { if (typeof storage?.setItem !== 'function') throw new TypeError('storage');
    storage.setItem(XENO_TRIALS_PAD_BINDINGS_V235.storageKey, raw); }
  catch { return { saved: false, profile: null, reason: 'storage', conflicts: [] }; }
  return { saved: true, profile: copy(checked.profile), reason: null, conflicts: [] };
}

export function resetXenoTrialsPadBindingsV235(storage) {
  try { if (typeof storage?.removeItem !== 'function') throw new TypeError('storage');
    storage.removeItem(XENO_TRIALS_PAD_BINDINGS_V235.storageKey); }
  catch { return { saved: false, profile: null, reason: 'storage' }; }
  return { saved: true, profile: null, reason: null };
}

const axis = value => Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
function pressed(pad, token, action, deadzone) {
  const [kind, rawIndex, rawDirection] = token.split(':'), index = Number(rawIndex);
  if (kind === 'button') {
    const value = pad.buttons?.[index], threshold = index === 6 || index === 7 ? .55 : .5;
    return value?.value !== undefined ? Number.isFinite(value.value) && value.value >= threshold : value?.pressed === true;
  }
  const amount = axis(pad.axes?.[index]), direction = Number(rawDirection);
  // The right stick keeps one dominant direction, matching native techniques.
  if (index === 2 && Math.abs(axis(pad.axes?.[3])) >= Math.abs(amount)
    || index === 3 && Math.abs(axis(pad.axes?.[2])) > Math.abs(amount)) return false;
  const threshold = ['left', 'right'].includes(action) ? deadzone : Math.max(deadzone, .55);
  return direction * amount > threshold;
}

/** Pure sample; gamepad ownership and physical neutral latches remain adapter
 * responsibilities. Contradictory movement still counts as physically held. */
export function sampleXenoTrialsPadBindingsV235(profile, pad, { side = 'player', team = false, allowInteract = false } = {}) {
  const checked = validateXenoTrialsPadBindingsV235(profile);
  if (!checked.valid || !sides.includes(side)) return { valid: false, input: empty(), held: false, port: null, reason: checked.reason || 'side' };
  const slot = checked.profile[side], value = checked.profile;
  if (!pad || pad.connected === false || pad.mapping !== 'standard' || pad.index !== slot.port)
    return { valid: true, input: empty(), held: false, port: slot.port, reason: 'controller' };
  const input = empty(), contradictoryContext = team && allowInteract;
  for (const action of actions) {
    if (action === 'interact' && (!allowInteract || contradictoryContext)
      || action === 'tag' && (!team || contradictoryContext) || action === 'assist' && !team) continue;
    input[action] = pressed(pad, slot.actions[action], action, value.deadzone);
  }
  let held = Object.values(input).some(Boolean);
  if (contradictoryContext) held ||= pressed(pad, slot.actions.interact, 'interact', value.deadzone)
    || pressed(pad, slot.actions.tag, 'tag', value.deadzone);
  if (input.left && input.right) input.left = input.right = false;
  return { valid: true, input, held, port: slot.port, reason: contradictoryContext ? 'conflicting-context' : null };
}

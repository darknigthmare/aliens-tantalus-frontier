import { validateXenoTrialsPadBindingsV235, sampleXenoTrialsPadBindingsV235 } from './xeno-trials-pad-bindings-v235.js';

/** Standard Gamepad sampling only. The runtime owns polling, pause and the
 * simulation; this adapter never reads the DOM, RAF, navigator or saved state. */
export const XENO_TRIALS_GAMEPAD_ACTIONS_V186 = Object.freeze(['left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super']);
export const XENO_TRIALS_GAMEPAD_MAPPING_V186 = Object.freeze({ deadzone: .30, triggerThreshold: .55,
  left: 'Left stick / D-pad left', right: 'Left stick / D-pad right', jump: 'A / D-pad up',
  guard: 'LT / LB / D-pad down', light: 'X', heavy: 'Y', special: 'B', super: 'RT / RB', pause: 'Start / Back' });
const moveActions = ['crouch', 'evade', 'antiAir'];
const advancedActions = ['parry', 'signature2', 'signature3'];
const empty = (allowMoves, allowAdvanced) => Object.fromEntries([
  ...XENO_TRIALS_GAMEPAD_ACTIONS_V186, ...(allowMoves ? moveActions : []),
  ...(allowAdvanced ? advancedActions : [])
].map(action => [action, false]));
const axis = value => Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
const button = (pad, index, threshold = .5) => {
  const value = pad.buttons?.[index];
  return value?.value !== undefined ? Number.isFinite(value.value) && value.value >= threshold : value?.pressed === true;
};
const compatible = pad => pad && pad.connected !== false && pad.mapping === 'standard'
  && Number.isInteger(pad.index) && pad.index >= 0;

export function createXenoTrialsGamepadV186(options = {}) {
  let owner = null, needsNeutral = true, pauseArmed = false;
  let preference = null, preferenceValid = true, preferenceFingerprint, identity = null;
  function reset() { needsNeutral = true; pauseArmed = false; }
  function synchronizePreferences() {
    let raw;
    try { raw = typeof options.getPadBindingsV235 === 'function' ? options.getPadBindingsV235() : options.padBindingsV235; }
    catch { raw = {}; }
    const checked = raw == null ? { valid: true, profile: null } : validateXenoTrialsPadBindingsV235(raw);
    const fingerprint = JSON.stringify(checked.valid ? checked.profile : { invalid: true });
    if (fingerprint !== preferenceFingerprint && preferenceFingerprint !== undefined) { owner = null; identity = null; reset(); }
    preferenceFingerprint = fingerprint; preference = checked.profile; preferenceValid = checked.valid;
  }
  function sample(gamepads, { active = false, paused = false, focused = true,
    allowInteract = false, allowMoves = false, allowAdvanced = false } = {}) {
    synchronizePreferences();
    const pads = Array.from(gamepads || []).filter(compatible);
    let pad = !preferenceValid || owner === null ? null : pads.find(pad => pad.index === owner);
    // Some hosts reuse a standard port before emitting an empty sample.
    if (pad && !preference && identity !== null && identity !== String(pad.id || '')) pad = null;
    const disconnected = owner !== null && !pad;
    if (disconnected) { owner = null; identity = null; reset(); }
    // A disconnect is delivered before another controller can become owner.
    // New ownership always requires a neutral sample, even on the same index.
    if (!pad && !disconnected) {
      pad = !preferenceValid ? null : preference ? pads.find(value => value.index === preference.player.port) || null : pads[0] || null;
      if (pad) { owner = pad.index; reset(); }
    }
    if (!pad) return { input: empty(allowMoves, allowAdvanced), pauseToggle: false, connected: false, disconnected,
      index: null, needsNeutral: true };
    if (identity !== String(pad.id || '')) { identity = String(pad.id || ''); reset(); }
    const horizontal = axis(pad.axes?.[0]);
    const rightX = axis(pad.axes?.[2]), rightY = axis(pad.axes?.[3]);
    const verticalCommand = !allowAdvanced || Math.abs(rightY) >= Math.abs(rightX);
    const sampled = preference ? sampleXenoTrialsPadBindingsV235(preference, pad, { allowInteract }) : null;
    const input = sampled ? Object.fromEntries([...Object.keys(empty(allowMoves, allowAdvanced)),
      ...(allowInteract ? ['interact'] : [])].map(action => [action, sampled.input[action]])) : {
      left: horizontal < -.30 || button(pad, 14), right: horizontal > .30 || button(pad, 15),
      jump: button(pad, 0) || button(pad, 12),
      guard: button(pad, 6, .55) || button(pad, 4) || button(pad, 13),
      light: button(pad, 2), heavy: button(pad, 3), special: button(pad, 1),
      super: button(pad, 7, .55) || button(pad, 5),
      ...(allowMoves ? { crouch: axis(pad.axes?.[1]) > .55, evade: button(pad, 11),
        antiAir: verticalCommand && rightY < -.55 } : {}),
      ...(allowAdvanced ? { parry: verticalCommand && rightY > .55,
        signature2: !verticalCommand && rightX < -.55, signature3: !verticalCommand && rightX > .55 } : {}),
      ...(allowInteract ? { interact: button(pad, 10) } : {})
    };
    const combatHeld = sampled ? sampled.held : Object.values(input).some(Boolean);
    if (input.left && input.right) input.left = input.right = false;
    const pausePressed = button(pad, 9) || !preference && button(pad, 8);
    const neutral = !pausePressed && !combatHeld;
    if (!focused) { reset(); return { input: empty(allowMoves, allowAdvanced), pauseToggle: false, connected: true, disconnected: false,
      index: owner, needsNeutral }; }
    const pauseToggle = pausePressed && pauseArmed;
    if (pausePressed) pauseArmed = false;
    else if (neutral) pauseArmed = true;
    if (!active || paused || pauseToggle) needsNeutral = true;
    // A neutral frame acknowledges release; it never also dispatches an action.
    if (neutral) needsNeutral = false;
    return { input: active && !paused && !needsNeutral && !pauseToggle ? input : empty(allowMoves, allowAdvanced), pauseToggle,
      connected: true, disconnected: false, index: owner, needsNeutral };
  }
  return Object.freeze({ sample, reset });
}

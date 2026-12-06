import { normalizeXenoTrialsRecordingV209 } from './xeno-trials-practice-v209.js';
import { getMirroredXenoTrialsInputV208 } from './xeno-trials-practice-v208.js';

// These are logical input clips, not replay states or a campaign save. The
// historical V209 recording remains untouched unless explicitly copied here.
export const XENO_TRIALS_LAB_SEQUENCE_STORAGE_KEY_V238 = 'atf:xeno-trials:lab-sequences:v238';
export const XENO_TRIALS_LAB_SEQUENCE_LIMITS_V238 = Object.freeze({
  owners: 4, slots: 3, ticks: 960, minimumTicks: 24, bytes: 196608,
});
export const XENO_TRIALS_LAB_SEQUENCE_ACTIONS_V238 = Object.freeze([
  'left', 'right', 'jump', 'guard', 'light', 'heavy', 'special', 'super',
  'crouch', 'evade', 'antiAir', 'parry', 'signature2', 'signature3',
]);
const LIMITS = XENO_TRIALS_LAB_SEQUENCE_LIMITS_V238;
const ownerValid = value => typeof value === 'string' && /^[a-zA-Z0-9_.:@-]{1,160}$/.test(value);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const keys = (value, names) => record(value) && Object.keys(value).length === names.length
  && names.every(name => Object.hasOwn(value, name));
const slotValid = value => Number.isSafeInteger(value) && value >= 0 && value < LIMITS.slots;
const copy = value => JSON.parse(JSON.stringify(value));
const bytes = value => new TextEncoder().encode(value).byteLength;
const emptyBank = ownerId => ({ version: 238, ownerId, slots: [null, null, null] });
const maskFor = input => XENO_TRIALS_LAB_SEQUENCE_ACTIONS_V238.reduce((mask, action, index) =>
  mask + (input?.[action] === true ? 2 ** index : 0), 0);
const inputFor = mask => Object.fromEntries(XENO_TRIALS_LAB_SEQUENCE_ACTIONS_V238
  .filter((_, index) => (mask & (2 ** index)) !== 0).map(action => [action, true]));

function clip(value) {
  if (!keys(value, ['version', 'runs']) && !keys(value, ['version', 'duration', 'runs'])) return null;
  const normalized = normalizeXenoTrialsRecordingV209(value);
  return normalized && (!Object.hasOwn(value, 'duration') || value.duration === normalized.duration) ? normalized : null;
}

export function normalizeXenoTrialsLabSequenceBankV238(value, ownerId) {
  try {
    if (!ownerValid(ownerId) || !keys(value, ['version', 'ownerId', 'slots'])
      || value.version !== 238 || value.ownerId !== ownerId
      || !Array.isArray(value.slots) || value.slots.length !== LIMITS.slots) return null;
    const slots = [];
    for (let i = 0; i < LIMITS.slots; i++) {
      if (!Object.hasOwn(value.slots, i)) return null;
      if (value.slots[i] === null) slots.push(null);
      else {
        const normalized = clip(value.slots[i]);
        if (!normalized) return null;
        slots.push(normalized);
      }
    }
    return { version: 238, ownerId, slots };
  } catch { return null; }
}

function readArchive(storage) {
  if (typeof storage?.getItem !== 'function') throw new Error('storage-unavailable');
  const raw = storage.getItem(XENO_TRIALS_LAB_SEQUENCE_STORAGE_KEY_V238);
  if (raw === null || raw === undefined) return { version: 238, banks: [] };
  if (typeof raw !== 'string' || raw.length > LIMITS.bytes || bytes(raw) > LIMITS.bytes) return null;
  let archive;
  try { archive = JSON.parse(raw); } catch { return null; }
  if (!keys(archive, ['version', 'banks']) || archive.version !== 238 || !Array.isArray(archive.banks)
    || archive.banks.length > LIMITS.owners) return null;
  const banks = [], owners = new Set();
  for (const row of archive.banks) {
    const bank = normalizeXenoTrialsLabSequenceBankV238(row, row?.ownerId);
    if (!bank || owners.has(bank.ownerId)) return null;
    owners.add(bank.ownerId); banks.push(bank);
  }
  return { version: 238, banks };
}

/** Bounded structural status; no clip executes merely because a menu opens. */
export function getXenoTrialsLabSequenceArchiveStatusV238(storage) {
  try {
    const archive = readArchive(storage);
    if (!archive) return { version: 238, status: 'blocked', reason: 'archive-invalid', owners: null, canClear: true };
    return { version: 238, status: archive.banks.length ? 'ready' : 'empty', reason: null,
      owners: archive.banks.length, canClear: false };
  } catch {
    return { version: 238, status: 'unavailable', reason: 'storage-unavailable', owners: null, canClear: false };
  }
}

/** The UI owns its explicit all-owners deletion action and idle/owner guard.
 * Re-check current bytes so an old blocked-menu observation cannot erase a
 * now-valid archive. This intentionally never clears valid banks or V209.
 * There is no cross-tab distributed lock between this read and removeItem.
 */
export function clearBlockedXenoTrialsLabSequenceArchiveV238(storage) {
  const status = getXenoTrialsLabSequenceArchiveStatusV238(storage);
  if (status.status === 'unavailable') return { cleared: false, reason: 'storage-unavailable' };
  if (status.status !== 'blocked') return { cleared: false, reason: 'archive-not-blocked' };
  try {
    if (typeof storage?.removeItem !== 'function') throw new Error('storage-unavailable');
    storage.removeItem(XENO_TRIALS_LAB_SEQUENCE_STORAGE_KEY_V238);
    return { cleared: true, reason: null };
  } catch { return { cleared: false, reason: 'storage-unavailable' }; }
}

export function loadXenoTrialsLabSequenceBankV238(storage, ownerId) {
  if (!ownerValid(ownerId)) return { bank: null, reason: 'bank-owner' };
  try {
    const archive = readArchive(storage);
    if (!archive) return { bank: null, reason: 'archive-invalid' };
    const bank = archive.banks.find(row => row.ownerId === ownerId);
    return { bank: bank ? copy(bank) : null, reason: bank ? null : 'bank-missing' };
  } catch { return { bank: null, reason: 'storage-unavailable' }; }
}

/** Re-read the complete bounded archive; never evict another owner, replace
 * corrupt bytes, or touch the historical recording/campaign namespaces.
 * This synchronous browser transaction is not a distributed-tab lock. */
export function saveXenoTrialsLabSequenceBankV238(storage, ownerId, value) {
  const bank = normalizeXenoTrialsLabSequenceBankV238(value, ownerId);
  if (!bank) return { saved: false, reason: 'bank-invalid' };
  try {
    const archive = readArchive(storage);
    if (!archive) return { saved: false, reason: 'archive-invalid' };
    const previous = archive.banks.find(row => row.ownerId === ownerId);
    const hasClips = bank.slots.some(Boolean);
    // An explicit clear of the last owned cell releases this owner's capacity.
    // Empty new sessions never reserve a slot or evict another profile.
    if (!hasClips && !previous) return { saved: true, unchanged: true, bank, reason: null };
    if (hasClips && !previous && archive.banks.length === LIMITS.owners) return { saved: false, reason: 'archive-full' };
    if (previous && JSON.stringify(previous) === JSON.stringify(bank))
      return { saved: true, unchanged: true, bank, reason: null };
    const banks = [...(hasClips ? [bank] : []), ...archive.banks.filter(row => row.ownerId !== ownerId)];
    const serialized = JSON.stringify({ version: 238, banks });
    if (bytes(serialized) > LIMITS.bytes) return { saved: false, reason: 'archive-full' };
    if (typeof storage?.setItem !== 'function') throw new Error('storage-unavailable');
    storage.setItem(XENO_TRIALS_LAB_SEQUENCE_STORAGE_KEY_V238, serialized);
    return { saved: true, bank, reason: null };
  } catch { return { saved: false, reason: 'storage-unavailable' }; }
}

/** Session-local input coordinator. The runtime creates this only for an
 * admitted laboratory and calls the two hooks around each native fixed step.
 * It never writes a match field, manufactures an event, or resets resources.
 * Permission/focus and native pause/phase are separate: menu time cannot add
 * samples. A failed storage callback leaves the ready clip available to retry.
 */
export function createXenoTrialsLabSequencesV238(options = {}) {
  if (!record(options) || !ownerValid(options.ownerId)
    || Object.hasOwn(options, 'getOwnerId') && typeof options.getOwnerId !== 'function'
    || Object.hasOwn(options, 'canAct') && typeof options.canAct !== 'function'
    || Object.hasOwn(options, 'onCommitBank') && typeof options.onCommitBank !== 'function'
    || options.seed !== undefined && (!Number.isSafeInteger(options.seed) || options.seed < 1 || options.seed > 0xffffffff)) return null;
  const ownerId = options.ownerId, seed = options.seed ?? 238;
  let bank = options.bank === null || options.bank === undefined ? emptyBank(ownerId)
    : normalizeXenoTrialsLabSequenceBankV238(options.bank, ownerId);
  if (!bank) return null;
  const legacy = normalizeXenoTrialsRecordingV209(options.legacyRecording);
  const getOwnerId = options.getOwnerId || (() => ownerId), canAct = options.canAct || (() => true);
  let stopped = false, revoked = false, capture = null, ready = null, pendingStep = null;
  let selectedSlot = 0, error = null, random = seed >>> 0, nextOrdered = 0;
  let playing = false, mode = 'slot', activeSlot = null, cursor = 0, loops = 0, release = true, lastRound = null;
  let expanded = bank.slots.map(row => row?.runs.flatMap(([ticks, mask]) => Array(ticks).fill(mask)) || []);
  const refresh = () => { expanded = bank.slots.map(row => row?.runs.flatMap(([ticks, mask]) => Array(ticks).fill(mask)) || []); };
  function stopPlaying() {
    playing = false; activeSlot = null; cursor = 0; release = true; pendingStep = null; lastRound = null;
  }
  function admitted() {
    if (stopped || revoked) return false;
    try {
      if (getOwnerId() !== ownerId) {
        revoked = true; capture = ready = pendingStep = null; stopPlaying(); error = 'owner-changed'; return false;
      }
      return canAct() === true;
    } catch { pendingStep = null; return false; }
  }
  function finishCapture() {
    if (!capture) return false;
    const value = normalizeXenoTrialsRecordingV209({ version: 209, runs: capture.runs });
    const slot = capture.slot; capture = null; pendingStep = null;
    if (!value) { error = 'capture-too-short'; return false; }
    ready = { slot, clip: value, source: 'capture' }; error = null; return true;
  }
  function commit(next) {
    if (!admitted() || typeof options.onCommitBank !== 'function') { error = 'commit-unavailable'; return false; }
    let saved = false;
    try { saved = options.onCommitBank(copy(next)) === true; } catch { saved = false; }
    if (!admitted()) return false;
    if (!saved) { error = 'commit-failed'; return false; }
    bank = next; refresh(); error = null; return true;
  }
  function choose() {
    const available = bank.slots.flatMap((row, index) => row ? [index] : []);
    if (!available.length) return null;
    if (mode === 'slot') return bank.slots[selectedSlot] ? selectedSlot : null;
    if (mode === 'ordered') {
      const result = available[nextOrdered % available.length]; nextOrdered++; return result;
    }
    random ^= random << 13; random ^= random >>> 17; random ^= random << 5;
    return available[Math.floor((random >>> 0) / 0x100000000 * available.length)];
  }
  function live(match) {
    return match && match.phase === 'active' && match.paused !== true && Number.isSafeInteger(match.tick)
      && Number.isSafeInteger(match.round) && Array.isArray(match.fighters) && match.fighters.length === 2
      && match.fighters.every(row => row.hp > 0);
  }
  return Object.freeze({
    startCapture(slot = selectedSlot) {
      if (!admitted() || !slotValid(slot) || capture || ready || playing) return false;
      selectedSlot = slot; capture = { slot, runs: [], ticks: 0 }; error = null; pendingStep = null; return true;
    },
    stopCapture() { return admitted() ? finishCapture() : false; },
    commitCapture() {
      if (!admitted() || !ready || capture || playing) return false;
      const next = copy(bank); next.slots[ready.slot] = copy(ready.clip);
      if (!commit(next)) return false;
      ready = null; return true;
    },
    importLegacy(slot = selectedSlot) {
      if (!admitted() || !slotValid(slot) || !legacy || capture || ready || playing) return false;
      selectedSlot = slot; ready = { slot, clip: copy(legacy), source: 'legacy' }; error = null; return true;
    },
    clearSlot(slot = selectedSlot) {
      if (!admitted() || !slotValid(slot) || capture || ready || playing || !bank.slots[slot]) return false;
      const next = copy(bank); next.slots[slot] = null;
      return commit(next);
    },
    startPlayback(value = {}) {
      if (!admitted() || !record(value) || Object.keys(value).some(key => !['mode', 'slot'].includes(key))
        || capture || ready) return false;
      const requestedMode = Object.hasOwn(value, 'mode') ? value.mode : 'slot';
      const slot = Object.hasOwn(value, 'slot') ? value.slot : selectedSlot;
      if (!['slot', 'ordered', 'random'].includes(requestedMode) || !slotValid(slot)
        || !bank.slots.some(Boolean) || requestedMode === 'slot' && !bank.slots[slot]) return false;
      stopPlaying(); selectedSlot = slot; mode = requestedMode; random = seed >>> 0;
      nextOrdered = 0; loops = 0; playing = true; error = null; return true;
    },
    stopPlayback() {
      if (!admitted() || !playing) return false;
      stopPlaying(); return true;
    },
    beforeStep(match, input = {}) {
      if (!admitted() || !live(match)) { pendingStep = null; return undefined; }
      if (!capture && !playing) return undefined;
      let inputMask;
      try { inputMask = maskFor(input); } catch { pendingStep = null; error = 'input-invalid'; return undefined; }
      if (pendingStep) {
        if (pendingStep.match === match && pendingStep.tick === match.tick && pendingStep.inputMask === inputMask)
          return pendingStep.output === undefined ? undefined : { ...pendingStep.output };
        // An unmatched native transaction cannot be relabelled as a recording.
        capture = null; stopPlaying(); error = 'step-unmatched'; return undefined;
      }
      if (playing && lastRound !== match.round) { activeSlot = null; cursor = 0; release = true; lastRound = match.round; }
      if (playing && activeSlot === null) activeSlot = choose();
      if (playing && activeSlot === null) { stopPlaying(); return undefined; }
      const output = playing ? release ? {} : getMirroredXenoTrialsInputV208(inputFor(expanded[activeSlot][cursor])) : undefined;
      pendingStep = { match, tick: match.tick, round: match.round, inputMask, output, wasRelease: release };
      return output === undefined ? undefined : { ...output };
    },
    afterStep(match, input = {}) {
      const transaction = pendingStep; pendingStep = null;
      if (!admitted() || !transaction || transaction.match !== match) return false;
      let mask;
      try { mask = maskFor(input); } catch { error = 'input-invalid'; return false; }
      if (transaction.inputMask !== mask || match.tick !== transaction.tick + 1 || match.round !== transaction.round) {
        // Pause/no accepted tick is harmless; a skipped or different input step
        // makes a capture discontinuous and is rejected rather than fabricated.
        if (match.tick === transaction.tick && transaction.inputMask === mask) return false;
        capture = null; stopPlaying(); error = 'step-unmatched'; return false;
      }
      if (capture) {
        const previous = capture.runs.at(-1);
        if (previous?.[1] === mask) previous[0]++; else capture.runs.push([1, mask]);
        capture.ticks++;
        if (capture.ticks === LIMITS.ticks || match.phase !== 'active') finishCapture();
      }
      if (playing) {
        if (transaction.wasRelease) release = false;
        else if (++cursor === expanded[activeSlot].length) {
          loops++; cursor = 0; activeSlot = null; release = true;
        }
        if (match.phase !== 'active') { cursor = 0; activeSlot = null; release = true; }
        if (match.phase === 'match-over') stopPlaying();
      }
      return true;
    },
    // Native clearInputs/pause/focus calls this. One accepted neutral tick
    // rearms the opponent before continuing the same clip position.
    suspend() { pendingStep = null; if (playing) release = true; },
    reset() {
      if (!admitted()) return false;
      capture = ready = null; stopPlaying(); random = seed >>> 0; nextOrdered = 0; loops = 0; error = null; return true;
    },
    stop() { if (stopped) return; stopped = true; capture = ready = null; stopPlaying(); },
    getBank() { return admitted() ? copy(bank) : null; },
    view() {
      const enabled = admitted();
      return { version: 238, state: stopped ? 'stopped' : !enabled ? 'unavailable' : capture ? 'recording'
        : ready ? 'ready' : playing ? 'playing' : 'idle',
      enabled, selectedSlot, captureTicks: capture?.ticks || 0, readyTicks: ready?.clip.duration || 0,
      readySource: ready?.source || null, mode, playingSlot: activeSlot, playbackTick: cursor, loops,
      slots: enabled ? bank.slots.map((row, slot) => ({ slot, ticks: row?.duration || 0, available: Boolean(row) })) : [],
      legacyAvailable: enabled && Boolean(legacy), error, rewardEligible: false };
    },
  });
}

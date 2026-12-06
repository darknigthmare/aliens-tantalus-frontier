import { XENO_TRIALS_REPLAY_LIMITS_V232, XENO_TRIALS_REPLAY_SOURCE_HASH_V232,
  normalizeXenoTrialsReplayV232, restoreXenoTrialsReplayRecorderV236 } from './xeno-trials-replay-v232.js';

/** A local free-play memory, separate from the campaign profile, its evaluation
 * ticket, paid horde checkpoints, training loops, and the read-only replay list.
 * One paused cooperative session per owner; a full archive never evicts another
 * owner's session. Source-incompatible entries survive until explicitly erased.
 */
export const XENO_TRIALS_COOP_CHECKPOINT_STORAGE_KEY_V236 = 'atf:xeno-trials:coop-checkpoints:v236';
export const XENO_TRIALS_COOP_CHECKPOINT_LIMITS_V236 = Object.freeze({
  owners: 4, replayBytes: XENO_TRIALS_REPLAY_LIMITS_V232.bytes,
  bytes: 4 * (XENO_TRIALS_REPLAY_LIMITS_V232.bytes + 1024) + 256,
});
const LIMITS = XENO_TRIALS_COOP_CHECKPOINT_LIMITS_V236;
const ownerValid = value => typeof value === 'string' && /^[a-zA-Z0-9_.:@-]{1,160}$/.test(value);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const keys = (value, names) => record(value) && Object.keys(value).length === names.length
  && names.every(name => Object.hasOwn(value, name));
const bytes = value => new TextEncoder().encode(value).byteLength;

function admittedReplay(value, profile) {
  const replay = normalizeXenoTrialsReplayV232(value);
  if (!replay || replay.complete || !replay.config.coopV234 || replay.config.exhibitionV232
    || !Array.isArray(profile?.unlocked)) return null;
  const owned = new Set(profile.unlocked);
  if (!owned.has(replay.config.playerId) || !owned.has(replay.config.coopV234.partnerId)) return null;
  // A cooperative human port is always present, including neutral input. A CPU
  // stream from an ordinary replay cannot be repurposed as operator two.
  if (replay.runs.some(row => typeof row[0] === 'number' && row[3] === null)) return null;
  return replay;
}

export function normalizeXenoTrialsCoopCheckpointV236(value, ownerId, profile) {
  try {
    if (!ownerValid(ownerId) || !keys(value, ['version', 'ownerId', 'replay'])
      || value.version !== 236 || value.ownerId !== ownerId) return null;
    const replay = admittedReplay(value.replay, profile);
    return replay ? { version: 236, ownerId, replay } : null;
  } catch { return null; }
}

function readArchive(storage) {
  if (typeof storage?.getItem !== 'function') throw new Error('storage-unavailable');
  const raw = storage.getItem(XENO_TRIALS_COOP_CHECKPOINT_STORAGE_KEY_V236);
  if (raw === null || raw === undefined) return { version: 236, checkpoints: [] };
  if (typeof raw !== 'string' || raw.length > LIMITS.bytes || bytes(raw) > LIMITS.bytes) return null;
  let archive;
  try { archive = JSON.parse(raw); } catch { return null; }
  if (!keys(archive, ['version', 'checkpoints']) || archive.version !== 236 || !Array.isArray(archive.checkpoints)
    || archive.checkpoints.length > LIMITS.owners || new Set(archive.checkpoints.map(row => row?.ownerId)).size !== archive.checkpoints.length
    || archive.checkpoints.some(row => !keys(row, ['version', 'ownerId', 'replay']) || row.version !== 236
      || !ownerValid(row.ownerId) || !record(row.replay) || bytes(JSON.stringify(row.replay)) > LIMITS.replayBytes)) return null;
  return archive;
}

/** Loading admits bounded metadata only. Full native verification takes place
 * on save and resume, not while the preparation panel is being rendered. */
export function loadXenoTrialsCoopCheckpointV236(storage, ownerId, profile) {
  if (!ownerValid(ownerId)) return { checkpoint: null, reason: 'checkpoint-owner' };
  try {
    const archive = readArchive(storage);
    if (!archive) return { checkpoint: null, reason: 'archive-invalid' };
    const saved = archive.checkpoints.find(row => row.ownerId === ownerId);
    if (!saved) return { checkpoint: null, reason: 'checkpoint-missing' };
    if (saved.replay.sourceHash !== XENO_TRIALS_REPLAY_SOURCE_HASH_V232)
      return { checkpoint: null, reason: 'checkpoint-source' };
    const checkpoint = normalizeXenoTrialsCoopCheckpointV236(saved, ownerId, profile);
    return { checkpoint, reason: checkpoint ? null : 'checkpoint-invalid' };
  } catch { return { checkpoint: null, reason: 'storage-unavailable' }; }
}

/** Returns a fresh native match plus its continuing recorder. No raw gameplay
 * snapshot is accepted, and no view/result from a replay is hydrated. Pausing is
 * part of the verified transcript, so the session cannot advance behind a menu.
 */
export function resumeXenoTrialsCoopCheckpointV236(value, ownerId, profile) {
  const checkpoint = normalizeXenoTrialsCoopCheckpointV236(value, ownerId, profile);
  if (!checkpoint) return null;
  const live = restoreXenoTrialsReplayRecorderV236(checkpoint.replay);
  if (!live || !live.match.paused || !live.match.coopV234 || live.match.phase === 'match-over' || live.match.result) return null;
  return live;
}

export function saveXenoTrialsCoopCheckpointV236(storage, ownerId, profile, value) {
  if (!ownerValid(ownerId)) return { saved: false, reason: 'checkpoint-owner' };
  const replay = admittedReplay(value, profile);
  if (!replay) return { saved: false, reason: 'checkpoint-invalid' };
  const checkpoint = { version: 236, ownerId, replay };
  if (!resumeXenoTrialsCoopCheckpointV236(checkpoint, ownerId, profile)) return { saved: false, reason: 'checkpoint-unverified' };
  try {
    const archive = readArchive(storage);
    if (!archive) return { saved: false, reason: 'archive-invalid' };
    const previous = archive.checkpoints.find(row => row.ownerId === ownerId);
    if (previous && previous.replay.sourceHash !== XENO_TRIALS_REPLAY_SOURCE_HASH_V232)
      return { saved: false, reason: 'checkpoint-source' };
    if (!previous && archive.checkpoints.length >= LIMITS.owners) return { saved: false, reason: 'archive-full' };
    const checkpoints = [checkpoint, ...archive.checkpoints.filter(row => row.ownerId !== ownerId)];
    const serialized = JSON.stringify({ version: 236, checkpoints });
    if (bytes(serialized) > LIMITS.bytes) return { saved: false, reason: 'archive-full' };
    storage.setItem(XENO_TRIALS_COOP_CHECKPOINT_STORAGE_KEY_V236, serialized);
    return { saved: true, checkpoint, reason: null };
  } catch { return { saved: false, reason: 'storage-unavailable' }; }
}

export function removeXenoTrialsCoopCheckpointV236(storage, ownerId) {
  if (!ownerValid(ownerId)) return { removed: false, reason: 'checkpoint-owner' };
  try {
    const archive = readArchive(storage);
    if (!archive) return { removed: false, reason: 'archive-invalid' };
    const checkpoints = archive.checkpoints.filter(row => row.ownerId !== ownerId);
    if (checkpoints.length === archive.checkpoints.length) return { removed: false, reason: 'checkpoint-missing' };
    storage.setItem(XENO_TRIALS_COOP_CHECKPOINT_STORAGE_KEY_V236, JSON.stringify({ version: 236, checkpoints }));
    return { removed: true, reason: null };
  } catch { return { removed: false, reason: 'storage-unavailable' }; }
}

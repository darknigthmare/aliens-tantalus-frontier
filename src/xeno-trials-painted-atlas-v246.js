import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V245, XENO_TRIALS_PAINTED_ASSETS_V245,
  getXenoTrialsPaintedEntriesV245 } from './xeno-trials-painted-atlas-v245.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240,
  drawXenoTrialsPaintedFrameV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V246 } from './xeno-trials-painted-xeno-v246.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V246 } from './xeno-trials-painted-synth-v246.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V246 } from './xeno-trials-painted-humanoid-v246.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V246 } from './xeno-trials-painted-retries-v246.js';

const presentations = new Set(['select', 'intro', 'victory']);
const policy = Object.freeze({ revision: 246, prefix: '/assets/openai/xeno-trials-v246/',
  actions: Object.freeze(['light', 'heavy', 'low', 'anti-air']), passiveKinds: Object.freeze(['guard', 'low', 'evade']) });
export const normalizeXenoTrialsPaintedFrameV246 = entry => normalizeXenoTrialsPaintedFrameContractV241(entry, policy);

export const XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V246 = Object.freeze([
  ...XENO_TRIALS_PAINTED_XENO_FRAMES_V246, ...XENO_TRIALS_PAINTED_SYNTH_FRAMES_V246,
  ...XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V246
].map(normalizeXenoTrialsPaintedFrameV246).filter(Boolean));
export const XENO_TRIALS_RETRIED_PAINTED_FRAMES_V246 = Object.freeze(
  XENO_TRIALS_PAINTED_RETRIED_FRAMES_V246.map(normalizeXenoTrialsPaintedFrameV246).filter(Boolean));
export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V246 = Object.freeze([
  ...XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V246, ...XENO_TRIALS_RETRIED_PAINTED_FRAMES_V246
]);
export const XENO_TRIALS_PAINTED_FRAMES_V246 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V246, ...XENO_TRIALS_PAINTED_FRAMES_V245
]);
export const XENO_TRIALS_PAINTED_ASSETS_V246 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V246.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V245
])]);

function admittedAdditional(fighter, art) {
  if (!fighter || !art) return [];
  const variant = fighter.variant ?? null;
  return XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V246.filter(frame => {
    const source = frame.referenceSource, rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
    return frame.fighterId === fighter.id && frame.variant === variant && frame.profileId === art.profileId
      && source.path === art.path && source.width === art.sourceWidth && source.height === art.sourceHeight
      && source.facing === art.sourceFacing && (art.sha256 === undefined || source.sha256 === art.sha256)
      && Array.isArray(rect) && rect.length === 4 && rect.every((value, i) => value === source.rect[i]);
  });
}
export function getXenoTrialsPaintedEntriesV246(fighter, art) {
  return [...admittedAdditional(fighter, art), ...getXenoTrialsPaintedEntriesV245(fighter, art)];
}
export function getXenoTrialsPaintedAssetsV246(fighter = null, art = null) {
  return fighter ? [...new Set(getXenoTrialsPaintedEntriesV246(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))] : [...XENO_TRIALS_PAINTED_ASSETS_V246];
}
export function getXenoTrialsPaintedPresentationV246(kind, id, variant = null) {
  return presentations.has(kind) ? getXenoTrialsPaintedEntriesV246({ id, variant }, getXenoTrialsArtV96(id, variant))
    .find(frame => frame.kind === kind) || null : null;
}
export function getXenoTrialsPaintedNativePoseV246(fighter, art, options = {}) {
  return sampleXenoTrialsPaintedNativePoseV240(fighter, getXenoTrialsPaintedEntriesV246(fighter, art), options);
}
export const getXenoTrialsPaintedEnvelopeV246 = getXenoTrialsPaintedEnvelopeV240;
export function getXenoTrialsPaintedFighterEnvelopeV246(fighter, art, visibleHeight) {
  const bounds = getXenoTrialsPaintedEntriesV246(fighter, art).filter(frame => !presentations.has(frame.kind))
    .map(frame => getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing)).filter(Boolean);
  return bounds.length ? { left: Math.min(...bounds.map(row => row.left)), right: Math.max(...bounds.map(row => row.right)),
    top: Math.max(...bounds.map(row => row.top)), bottom: Math.max(...bounds.map(row => row.bottom)) } : null;
}
// Reuse the measured crop renderer and its stable poseV240 receipt format.
export const drawXenoTrialsPaintedFrameV246 = drawXenoTrialsPaintedFrameV240;

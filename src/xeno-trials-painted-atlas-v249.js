import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V248, XENO_TRIALS_PAINTED_ASSETS_V248,
  getXenoTrialsPaintedEntriesV248 } from './xeno-trials-painted-atlas-v248.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240,
  drawXenoTrialsPaintedFrameV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V249 } from './xeno-trials-painted-xeno-v249.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V249 } from './xeno-trials-painted-synth-v249.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V249 } from './xeno-trials-painted-humanoid-v249.js';
import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V249 } from './xeno-trials-painted-retries-v249.js';

const presentations = new Set(['select', 'intro', 'victory']);
const policy = Object.freeze({ revision: 249, prefix: '/assets/openai/xeno-trials-v249/',
  actions: Object.freeze(['light', 'heavy', 'low', 'anti-air']), passiveKinds: Object.freeze(['guard', 'low', 'evade']) });
export const normalizeXenoTrialsPaintedFrameV249 = entry => normalizeXenoTrialsPaintedFrameContractV241(entry, policy);

export const XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V249 = Object.freeze([
  ...XENO_TRIALS_PAINTED_XENO_FRAMES_V249, ...XENO_TRIALS_PAINTED_SYNTH_FRAMES_V249,
  ...XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V249
].map(normalizeXenoTrialsPaintedFrameV249).filter(Boolean));
export const XENO_TRIALS_RETRIED_PAINTED_FRAMES_V249 = Object.freeze(
  XENO_TRIALS_PAINTED_RETRIED_FRAMES_V249.map(normalizeXenoTrialsPaintedFrameV249).filter(Boolean));
export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V249 = Object.freeze([
  ...XENO_TRIALS_NORMAL_ADDITIONAL_PAINTED_FRAMES_V249, ...XENO_TRIALS_RETRIED_PAINTED_FRAMES_V249
]);
export const XENO_TRIALS_PAINTED_FRAMES_V249 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V249, ...XENO_TRIALS_PAINTED_FRAMES_V248
]);
export const XENO_TRIALS_PAINTED_ASSETS_V249 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V249.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V248
])]);

function admittedAdditional(fighter, art) {
  if (!fighter || !art) return [];
  const variant = fighter.variant ?? null;
  return XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V249.filter(frame => {
    const source = frame.referenceSource, rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
    return frame.fighterId === fighter.id && frame.variant === variant && frame.profileId === art.profileId
      && source.path === art.path && source.width === art.sourceWidth && source.height === art.sourceHeight
      && source.facing === art.sourceFacing && (art.sha256 === undefined || source.sha256 === art.sha256)
      && Array.isArray(rect) && rect.length === 4 && rect.every((value, i) => value === source.rect[i]);
  });
}
export function getXenoTrialsPaintedEntriesV249(fighter, art) {
  return [...admittedAdditional(fighter, art), ...getXenoTrialsPaintedEntriesV248(fighter, art)];
}
export function getXenoTrialsPaintedAssetsV249(fighter = null, art = null) {
  return fighter ? [...new Set(getXenoTrialsPaintedEntriesV249(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))] : [...XENO_TRIALS_PAINTED_ASSETS_V249];
}
export function getXenoTrialsPaintedPresentationV249(kind, id, variant = null) {
  return presentations.has(kind) ? getXenoTrialsPaintedEntriesV249({ id, variant }, getXenoTrialsArtV96(id, variant))
    .find(frame => frame.kind === kind) || null : null;
}
export function getXenoTrialsPaintedNativePoseV249(fighter, art, options = {}) {
  return sampleXenoTrialsPaintedNativePoseV240(fighter, getXenoTrialsPaintedEntriesV249(fighter, art), options);
}
export const getXenoTrialsPaintedEnvelopeV249 = getXenoTrialsPaintedEnvelopeV240;
export function getXenoTrialsPaintedFighterEnvelopeV249(fighter, art, visibleHeight) {
  const bounds = getXenoTrialsPaintedEntriesV249(fighter, art).filter(frame => !presentations.has(frame.kind))
    .map(frame => getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing)).filter(Boolean);
  return bounds.length ? { left: Math.min(...bounds.map(row => row.left)), right: Math.max(...bounds.map(row => row.right)),
    top: Math.max(...bounds.map(row => row.top)), bottom: Math.max(...bounds.map(row => row.bottom)) } : null;
}
// Reuse the measured crop renderer and its stable poseV240 receipt format.
export const drawXenoTrialsPaintedFrameV249 = drawXenoTrialsPaintedFrameV240;

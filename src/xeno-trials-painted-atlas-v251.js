import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V250, XENO_TRIALS_PAINTED_ASSETS_V250,
  getXenoTrialsPaintedEntriesV250 } from './xeno-trials-painted-atlas-v250.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240,
  drawXenoTrialsPaintedFrameV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V251 } from './xeno-trials-painted-humanoid-v251.js';

const presentations = new Set(['select', 'intro', 'victory']);
const policy = Object.freeze({ revision: 251, prefix: '/assets/openai/xeno-trials-v251/humanoid/',
  actions: Object.freeze(['light', 'heavy']), passiveKinds: Object.freeze(['guard', 'low']) });
export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V251 = Object.freeze(
  XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V251.map(entry => normalizeXenoTrialsPaintedFrameContractV241(entry, policy)).filter(Boolean));
export const XENO_TRIALS_PAINTED_FRAMES_V251 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V251, ...XENO_TRIALS_PAINTED_FRAMES_V250
]);
export const XENO_TRIALS_PAINTED_ASSETS_V251 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V251.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V250
])]);

function admittedAdditional(fighter, art) {
  if (!fighter || !art) return [];
  const variant = fighter.variant ?? null;
  return XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V251.filter(frame => {
    const source = frame.referenceSource, rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
    return frame.fighterId === fighter.id && frame.variant === variant && frame.profileId === art.profileId
      && source.path === art.path && source.width === art.sourceWidth && source.height === art.sourceHeight
      && source.facing === art.sourceFacing && (art.sha256 === undefined || source.sha256 === art.sha256)
      && Array.isArray(rect) && rect.length === 4 && rect.every((value, i) => value === source.rect[i]);
  });
}
export function getXenoTrialsPaintedEntriesV251(fighter, art) {
  return [...admittedAdditional(fighter, art), ...getXenoTrialsPaintedEntriesV250(fighter, art)];
}
export function getXenoTrialsPaintedAssetsV251(fighter = null, art = null) {
  return fighter ? [...new Set(getXenoTrialsPaintedEntriesV251(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))] : [...XENO_TRIALS_PAINTED_ASSETS_V251];
}
export function getXenoTrialsPaintedPresentationV251(kind, id, variant = null) {
  return presentations.has(kind) ? getXenoTrialsPaintedEntriesV251({ id, variant }, getXenoTrialsArtV96(id, variant))
    .find(frame => frame.kind === kind) || null : null;
}
export function getXenoTrialsPaintedNativePoseV251(fighter, art, options = {}) {
  return sampleXenoTrialsPaintedNativePoseV240(fighter, getXenoTrialsPaintedEntriesV251(fighter, art), options);
}
export const getXenoTrialsPaintedEnvelopeV251 = getXenoTrialsPaintedEnvelopeV240;
export function getXenoTrialsPaintedFighterEnvelopeV251(fighter, art, visibleHeight) {
  const bounds = getXenoTrialsPaintedEntriesV251(fighter, art).filter(frame => !presentations.has(frame.kind))
    .map(frame => getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing)).filter(Boolean);
  return bounds.length ? { left: Math.min(...bounds.map(row => row.left)), right: Math.max(...bounds.map(row => row.right)),
    top: Math.max(...bounds.map(row => row.top)), bottom: Math.max(...bounds.map(row => row.bottom)) } : null;
}
// Reuse the measured crop renderer and its stable poseV240 receipt format.
export const drawXenoTrialsPaintedFrameV251 = drawXenoTrialsPaintedFrameV240;

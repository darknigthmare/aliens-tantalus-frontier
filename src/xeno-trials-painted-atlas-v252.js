import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_PAINTED_FRAMES_V251, XENO_TRIALS_PAINTED_ASSETS_V251,
  getXenoTrialsPaintedEntriesV251, getXenoTrialsPaintedPresentationV251 } from './xeno-trials-painted-atlas-v251.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240,
  drawXenoTrialsPaintedFrameV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V252 } from './xeno-trials-painted-humanoid-v252.js';

const policy = { revision: 252, prefix: '/assets/openai/xeno-trials-v252/humanoid/',
  actions: ['light', 'heavy', 'low'], passiveKinds: ['guard', 'low', 'evade'] };
export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V252 = Object.freeze(
  XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V252.map(entry => normalizeXenoTrialsPaintedFrameContractV241(entry, policy)).filter(Boolean));
export const XENO_TRIALS_PAINTED_FRAMES_V252 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V252, ...XENO_TRIALS_PAINTED_FRAMES_V251
]);
export const XENO_TRIALS_PAINTED_ASSETS_V252 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V252.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V251
])]);

const sheets = new Map();
for (const frame of XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V252) {
  if (!sheets.has(frame.fighterId)) sheets.set(frame.fighterId, []);
  sheets.get(frame.fighterId).push(frame);
}

export function getXenoTrialsPaintedEntriesV252(fighter, art) {
  const prior = getXenoTrialsPaintedEntriesV251(fighter, art);
  const frames = sheets.get(fighter?.id);
  if (!art || !frames) return prior;
  const rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
  if (!Array.isArray(rect) || rect.length !== 4) return prior;
  const extra = frames.filter(({ variant, profileId, referenceSource: source }) =>
    variant === (fighter.variant ?? null) && profileId === art.profileId && source.path === art.path
    && source.width === art.sourceWidth && source.height === art.sourceHeight && source.facing === art.sourceFacing
    && (art.sha256 === undefined || source.sha256 === art.sha256) && source.rect.every((value, i) => value === rect[i]));
  return extra.concat(prior);
}
export function getXenoTrialsPaintedAssetsV252(fighter = null, art = null) {
  if (!fighter) return [...XENO_TRIALS_PAINTED_ASSETS_V252];
  return [...new Set(getXenoTrialsPaintedEntriesV252(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))];
}
export function getXenoTrialsPaintedNativePoseV252(fighter, art, options = {}) {
  return sampleXenoTrialsPaintedNativePoseV240(fighter, getXenoTrialsPaintedEntriesV252(fighter, art), options);
}
export const getXenoTrialsPaintedPresentationV252 = getXenoTrialsPaintedPresentationV251;
export const getXenoTrialsPaintedEnvelopeV252 = getXenoTrialsPaintedEnvelopeV240;
// The two low lunges have a long stride. At point-blank range place the
// striking hand at the defender's centre, keeping the attacker's physical
// pivot between the measured soles. Never stretch a limb or move a hitbox.
function stride(frame, layout) {
  return frame.visualRevision === 252 && frame.action === 'low' && frame.phase === 'contact'
    ? Math.abs(frame.supports[0][0] - frame.rootX) * layout.scale : 0;
}
export function drawXenoTrialsPaintedFrameV252(context, image, frame, options = {}) {
  const { fighter, match, x, facing, visibleHeight } = options;
  if (frame?.visualRevision === 252 && frame.action === 'low' && frame.phase === 'contact'
    && fighter?.attack?.hit && match?.fighters?.length === 2 && !match.hordeV180
    && !match.coopV234 && !fighter.assistV232 && match.fighters.includes(fighter)) {
    const other = match.fighters.find(actor => actor !== fighter);
    const layout = getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, facing);
    if (layout && other?.y === 0) {
      const distance = (getXenoTrialsBodyBoundsV105(other).center - x) * facing;
      const reach = facing > 0 ? layout.right : -layout.left;
      if (distance > 0 && distance < reach) {
        const shift = Math.min(stride(frame, layout), reach - distance);
        return drawXenoTrialsPaintedFrameV240(context, image, frame, { ...options, x: x - facing * shift });
      }
    }
  }
  return drawXenoTrialsPaintedFrameV240(context, image, frame, options);
}
export function getXenoTrialsPaintedFighterEnvelopeV252(fighter, art, visibleHeight) {
  const bounds = getXenoTrialsPaintedEntriesV252(fighter, art)
    .filter(frame => !['select', 'intro', 'victory'].includes(frame.kind))
    .map(frame => {
      const box = getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing);
      if (box) box[fighter.facing > 0 ? 'left' : 'right'] -= fighter.facing * stride(frame, box);
      return box;
    }).filter(Boolean);
  return bounds.length ? { left: Math.min(...bounds.map(row => row.left)), right: Math.max(...bounds.map(row => row.right)),
    top: Math.max(...bounds.map(row => row.top)), bottom: Math.max(...bounds.map(row => row.bottom)) } : null;
}

import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_PAINTED_FRAMES_V252, XENO_TRIALS_PAINTED_ASSETS_V252,
  getXenoTrialsPaintedEntriesV252, getXenoTrialsPaintedPresentationV252,
  getXenoTrialsPaintedFighterEnvelopeV252, drawXenoTrialsPaintedFrameV252 } from './xeno-trials-painted-atlas-v252.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V253 } from './xeno-trials-painted-humanoid-v253.js';

const policy = { revision: 253, prefix: '/assets/openai/xeno-trials-v253/humanoid/',
  actions: ['light', 'heavy'], passiveKinds: ['guard'] };
export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V253 = Object.freeze(
  XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V253.map(entry => normalizeXenoTrialsPaintedFrameContractV241(entry, policy)).filter(Boolean));
export const XENO_TRIALS_PAINTED_FRAMES_V253 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V253, ...XENO_TRIALS_PAINTED_FRAMES_V252
]);
export const XENO_TRIALS_PAINTED_ASSETS_V253 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V253.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V252
])]);

const sheets = new Map();
for (const frame of XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V253) {
  if (!sheets.has(frame.fighterId)) sheets.set(frame.fighterId, []);
  sheets.get(frame.fighterId).push(frame);
}

export function getXenoTrialsPaintedEntriesV253(fighter, art) {
  const prior = getXenoTrialsPaintedEntriesV252(fighter, art);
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
export function getXenoTrialsPaintedAssetsV253(fighter = null, art = null) {
  if (!fighter) return [...XENO_TRIALS_PAINTED_ASSETS_V253];
  return [...new Set(getXenoTrialsPaintedEntriesV253(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))];
}
export function getXenoTrialsPaintedNativePoseV253(fighter, art, options = {}) {
  return sampleXenoTrialsPaintedNativePoseV240(fighter, getXenoTrialsPaintedEntriesV253(fighter, art), options);
}
export const getXenoTrialsPaintedPresentationV253 = getXenoTrialsPaintedPresentationV252;
export const getXenoTrialsPaintedEnvelopeV253 = getXenoTrialsPaintedEnvelopeV240;

// Long silhouettes can put the push centre well ahead of the upright torso.
// Keep either the pivot or the shadow centre between the planted soles.
function travel(frame, layout, fighter, facing) {
  const stride = Math.min(...frame.supports.map(([x]) => Math.abs(x - frame.rootX))) * layout.scale;
  const shadow = getXenoTrialsBodyBoundsV105({ id: fighter.id, variant: fighter.variant, x: 0, y: 0, facing }).center * facing;
  return { back: stride, forward: stride + Math.max(0, shadow) };
}
export function drawXenoTrialsPaintedFrameV253(context, image, frame, options = {}) {
  const { fighter, match, x, facing, visibleHeight } = options;
  if (frame?.visualRevision === 253 && frame.phase === 'contact' && frame.fighterId === fighter?.id
    && fighter?.attack?.hit && fighter.attack.kind === frame.action && fighter.y === 0
    && match?.fighters?.length === 2 && match.fighters.includes(fighter)
    && !match.hordeV180 && !match.coopV234 && !fighter.assistV232) {
    const other = match.fighters.find(actor => actor !== fighter);
    const layout = getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, facing);
    if (layout && other?.y === 0) {
      const { center, width } = getXenoTrialsBodyBoundsV105(other);
      const distance = (center - x) * facing;
      const delta = distance - (facing > 0 ? layout.right : -layout.left);
      const { back, forward } = travel(frame, layout, fighter, facing);
      if (distance > 0 && Math.abs(delta) > width / 2 && delta >= -back - width / 2 && delta <= forward + width / 2) {
        const torso = Math.max(0, Math.min(width / 4, (other.x - center) * facing / 2));
        const shift = Math.max(-back, Math.min(forward, delta + torso));
        return drawXenoTrialsPaintedFrameV252(context, image, frame, { ...options, x: x + facing * shift });
      }
    }
  }
  return drawXenoTrialsPaintedFrameV252(context, image, frame, options);
}

// Retain the calibrated space for the earlier lunges even when computing
// camera bounds for a roster that includes the new sheets.
export function getXenoTrialsPaintedFighterEnvelopeV253(fighter, art, visibleHeight) {
  const prior = getXenoTrialsPaintedFighterEnvelopeV252(fighter, art, visibleHeight);
  if (!sheets.has(fighter?.id)) return prior;
  const boxes = getXenoTrialsPaintedEntriesV253(fighter, art)
    .filter(frame => frame.visualRevision === 253)
    .map(frame => {
      const box = getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing);
      if (box && frame.phase === 'contact') {
        const { back, forward } = travel(frame, box, fighter, fighter.facing);
        box.left -= fighter.facing > 0 ? back : forward;
        box.right += fighter.facing > 0 ? forward : back;
      }
      return box;
    }).filter(Boolean);
  if (prior) boxes.push(prior);
  return boxes.length ? { left: Math.min(...boxes.map(row => row.left)), right: Math.max(...boxes.map(row => row.right)),
    top: Math.max(...boxes.map(row => row.top)), bottom: Math.max(...boxes.map(row => row.bottom)) } : null;
}

import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { getXenoTrialsRenderMetricsV110 } from './xeno-trials-scale-v110.js';
import { getXenoTrialsBodyBoundsV105 } from './xeno-trials-geometry-v105.js';
import { XENO_TRIALS_PAINTED_FRAMES_V253, XENO_TRIALS_PAINTED_ASSETS_V253,
  getXenoTrialsPaintedEntriesV253, getXenoTrialsPaintedPresentationV253,
  getXenoTrialsPaintedFighterEnvelopeV253, drawXenoTrialsPaintedFrameV253 } from './xeno-trials-painted-atlas-v253.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { sampleXenoTrialsPaintedNativePoseV240, getXenoTrialsPaintedEnvelopeV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V254 } from './xeno-trials-painted-humanoid-v254.js';

const policy = { revision: 254, prefix: '/assets/openai/xeno-trials-v254/humanoid/',
  actions: ['light', 'heavy'], passiveKinds: ['guard', 'walk'] };
export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V254 = Object.freeze(
  XENO_TRIALS_PAINTED_HUMANOID_FRAMES_V254.map(entry => normalizeXenoTrialsPaintedFrameContractV241(entry, policy)).filter(Boolean));
export const XENO_TRIALS_PAINTED_FRAMES_V254 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V254, ...XENO_TRIALS_PAINTED_FRAMES_V253
]);
export const XENO_TRIALS_PAINTED_ASSETS_V254 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V254.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V253
])]);

const sheets = new Map();
for (const frame of XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V254) {
  if (!sheets.has(frame.fighterId)) sheets.set(frame.fighterId, []);
  sheets.get(frame.fighterId).push(frame);
}

export function getXenoTrialsPaintedEntriesV254(fighter, art) {
  const prior = getXenoTrialsPaintedEntriesV253(fighter, art);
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
export function getXenoTrialsPaintedAssetsV254(fighter = null, art = null) {
  if (!fighter) return [...XENO_TRIALS_PAINTED_ASSETS_V254];
  return [...new Set(getXenoTrialsPaintedEntriesV254(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))];
}
export function getXenoTrialsPaintedNativePoseV254(fighter, art, options = {}) {
  const frames = getXenoTrialsPaintedEntriesV254(fighter, art);
  const action = sampleXenoTrialsPaintedNativePoseV240(fighter, frames, options);
  if (action || !sheets.has(fighter?.id)) return action;
  if ((options.phase ?? 'active') !== 'active' || options.reducedMotion || options.cue?.state
    || fighter.hp <= 0 || fighter.y !== 0 || fighter.attack || fighter.guard || fighter.stun > 0 || fighter.assistV232
    || fighter.movesetV207?.low || fighter.movesetV207?.evade || !Number.isFinite(fighter.x)
    || ![-1, 1].includes(fighter.facing)) return null;
  const input = fighter.previousInput;
  if (Boolean(input?.left) === Boolean(input?.right)) return null;
  const walk = frames.filter(f => f.kind === 'walk').sort((a, b) => a.walkIndex - b.walkIndex);
  if (walk.length !== 4 || !walk.every((f, i) => f.walkIndex === i && f.path === walk[0].path && f.sha256 === walk[0].sha256
    && f.sourceFacing === walk[0].sourceFacing && f.statureHeight === walk[0].statureHeight)) return null;

  // Each double-support drawing spans one measured half stride. A signed
  // world coordinate keeps planted feet in phase when the player backs up,
  // hits a wall, pauses or seeks a replay. No independent animation clock.
  const scale = getXenoTrialsRenderMetricsV110(fighter.id, fighter.variant).visibleHeight / walk[0].statureHeight;
  const span = frame => Math.abs(frame.supports[1][0] - frame.supports[0][0]) * scale;
  const first = span(walk[0]), second = span(walk[2]), length = first + second;
  const distance = fighter.x * fighter.facing;
  const phase = distance - Math.floor(distance / length) * length;
  const index = phase < first ? Math.round(2 * phase / first) : 2 + Math.round(2 * (phase - first) / second);
  return walk[index % 4];
}

export const getXenoTrialsPaintedPresentationV254 = getXenoTrialsPaintedPresentationV253;
export const getXenoTrialsPaintedEnvelopeV254 = getXenoTrialsPaintedEnvelopeV240;
function heavyReach(frame, layout) {
  if (frame.visualRevision !== 254 || frame.action !== 'heavy' || frame.phase !== 'contact') return 0;
  return Math.min(...frame.supports.map(([x]) => Math.abs(x - frame.rootX))) * layout.scale;
}

// With broad shoulders and forward-projecting limbs the near edge of a
// defender's push box can still be empty at fist height. Only advance the
// confirmed contact crop, by at most half its painted stance.
function contactOrigin(frame, { match, fighter, x, visibleHeight, facing }) {
  if (frame?.visualRevision !== 254 || frame.action !== 'heavy' || frame.phase !== 'contact'
    || !fighter?.attack?.hit || fighter.attack.kind !== frame.action || fighter.id !== frame.fighterId
    || fighter.y !== 0 || fighter.assistV232 || match?.fighters?.length !== 2
    || match.hordeV180 || match.coopV234 || !match.fighters.includes(fighter)) return x;
  const other = match.fighters.find(actor => actor !== fighter);
  const layout = getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, facing);
  if (other?.y !== 0 || !layout) return x;
  const { center, width } = getXenoTrialsBodyBoundsV105(other);
  const delta = (center - x) * facing - (facing > 0 ? layout.right : -layout.left);
  const limit = heavyReach(frame, layout);
  if (delta <= 0 || delta > limit + width / 2) return x;
  const inset = Math.max(0, Math.min(width * .18, (other.x - center) * facing / 2));
  return x + facing * Math.min(limit, delta + inset);
}
export function drawXenoTrialsPaintedFrameV254(context, image, frame, options = {}) {
  const x = contactOrigin(frame, options);
  const result = drawXenoTrialsPaintedFrameV253(context, image, frame, x === options.x ? options : { ...options, x });
  if (result && frame.kind === 'walk') {
    result.poseV240.walkIndex = frame.walkIndex;
    result.poseV240.walkStep = frame.walkStep;
  }
  return result;
}
export function getXenoTrialsPaintedFighterEnvelopeV254(fighter, art, visibleHeight) {
  const prior = getXenoTrialsPaintedFighterEnvelopeV253(fighter, art, visibleHeight);
  if (!sheets.has(fighter?.id)) return prior;
  const boxes = getXenoTrialsPaintedEntriesV254(fighter, art)
    .filter(frame => frame.visualRevision === 254)
    .map(frame => {
      const box = getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing);
      if (box) box[fighter.facing < 0 ? 'left' : 'right'] += fighter.facing * heavyReach(frame, box);
      return box;
    }).filter(Boolean);
  if (prior) boxes.push(prior);
  return boxes.length ? { left: Math.min(...boxes.map(row => row.left)), right: Math.max(...boxes.map(row => row.right)),
    top: Math.max(...boxes.map(row => row.top)), bottom: Math.max(...boxes.map(row => row.bottom)) } : null;
}

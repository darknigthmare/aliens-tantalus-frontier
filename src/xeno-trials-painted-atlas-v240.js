import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V240, getXenoTrialsPaintedXenoForArtV240 } from './xeno-trials-painted-xeno-v240.js';
import { XENO_TRIALS_PAINTED_SYNTH_V240, getXenoTrialsPaintedSynthEntriesV240 } from './xeno-trials-painted-synth-v240.js';
import { XENO_TRIALS_PAINTED_RESEARCH_V240 } from './xeno-trials-painted-research-v240.js';

const finite = values => values.every(Number.isFinite);
const presentations = new Set(['select', 'intro', 'victory']);
const allFrames = [...XENO_TRIALS_PAINTED_XENO_FRAMES_V240, ...XENO_TRIALS_PAINTED_SYNTH_V240,
  ...XENO_TRIALS_PAINTED_RESEARCH_V240];

/** Convert measured atlas cells into one crop contract. Every foot and bound
 * stays local to its cell. Texture dimensions always describe the whole PNG.
 * A single standing-equivalent reference across a sheet preserves low poses.
 */
export function normalizeXenoTrialsPaintedFrameV240(entry) {
  const rect = entry?.sourceRect, bounds = entry?.alphaBounds;
  const sourceWidth = entry?.textureWidth ?? entry?.sourceWidth;
  const sourceHeight = entry?.textureHeight ?? entry?.sourceHeight;
  const statureHeight = entry?.referenceStature ?? entry?.statureHeight;
  if (!Array.isArray(rect) || rect.length !== 4 || !Array.isArray(bounds) || bounds.length !== 4
    || !finite([...rect, ...bounds, sourceWidth, sourceHeight, statureHeight, entry.rootX, entry.rootY])
    || !rect.every(Number.isInteger) || rect[0] < 0 || rect[1] < 0 || rect[2] <= 0 || rect[3] <= 0
    || rect[0] + rect[2] > sourceWidth || rect[1] + rect[3] > sourceHeight
    || bounds[0] < 0 || bounds[1] < 0 || bounds[2] > rect[2] || bounds[3] > rect[3]
    || bounds[0] >= bounds[2] || bounds[1] >= bounds[3] || entry.rootX < bounds[0] || entry.rootX > bounds[2]
    || entry.rootY < bounds[3] - 3 || entry.rootY > bounds[3] || statureHeight <= 0
    || ![-1, 1].includes(entry.sourceFacing) || !entry.path?.startsWith('/assets/openai/xeno-trials-v240/')) return null;
  return Object.freeze({ ...entry, sourceWidth, sourceHeight, statureHeight,
    sourceRect: Object.freeze([...rect]), alphaBounds: Object.freeze([...bounds]) });
}
export const XENO_TRIALS_PAINTED_FRAMES_V240 = Object.freeze(allFrames.map(normalizeXenoTrialsPaintedFrameV240).filter(Boolean));
export const XENO_TRIALS_PAINTED_ASSETS_V240 = Object.freeze([...new Set(XENO_TRIALS_PAINTED_FRAMES_V240.map(frame => frame.path))]);

function admitted(fighter, art) {
  if (!fighter || !art || !XENO_TRIALS_FIGHTERS_V96.some(definition => definition.id === fighter.id)) return [];
  const variant = fighter.variant ?? null;
  const xeno = getXenoTrialsPaintedXenoForArtV240(fighter, art);
  const synth = getXenoTrialsPaintedSynthEntriesV240(fighter, art);
  return XENO_TRIALS_PAINTED_FRAMES_V240.filter(frame => {
    if (frame.fighterId !== fighter.id || (frame.variant ?? null) !== variant) return false;
    if (XENO_TRIALS_PAINTED_XENO_FRAMES_V240.some(row => row.path === frame.path)) return Boolean(xeno);
    if (XENO_TRIALS_PAINTED_SYNTH_V240.some(row => row.path === frame.path)) return synth.some(row => row.id === frame.id);
    return frame.profileId === art.profileId && frame.sourceStylePath === art.path
      && (art.sha256 === undefined || frame.sourceStyleSha256 === art.sha256);
  });
}
export const getXenoTrialsPaintedEntriesV240 = (fighter, art) => admitted(fighter, art);
export function getXenoTrialsPaintedAssetsV240(fighter = null, art = null) {
  return fighter ? [...new Set(admitted(fighter, art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))]
    : [...XENO_TRIALS_PAINTED_ASSETS_V240];
}
export function getXenoTrialsPaintedPresentationV240(kind, id, variant = null) {
  if (!presentations.has(kind)) return null;
  return admitted({ id, variant }, getXenoTrialsArtV96(id, variant)).find(frame => frame.kind === kind) || null;
}

/** Pure projection from an accepted native state; this never launches a move.
 * Incompatible actions retain the existing renderer. Static samples remain
 * tied to real evasion/guard-break/guard/crouch rather than held UI buttons.
 */
export function getXenoTrialsPaintedNativePoseV240(fighter, art, { spec, cue, phase = 'active', reducedMotion = false } = {}) {
  return sampleXenoTrialsPaintedNativePoseV240(fighter, admitted(fighter, art), { spec, cue, phase, reducedMotion });
}
/** Shared renderer contract: only already-admitted drawings may be sampled. */
export function sampleXenoTrialsPaintedNativePoseV240(fighter, frames, { spec, cue, phase = 'active', reducedMotion = false } = {}) {
  if (phase !== 'active' || reducedMotion || fighter?.hp <= 0 || fighter?.y !== 0) return null;
  if (!Array.isArray(frames)) return null;
  const attack = fighter.attack;
  if (attack) {
    if (fighter.stun > 0 || !finite([attack.age, spec?.startup, spec?.active, spec?.recovery]) || attack.age < 0
      || attack.age >= spec.startup + spec.active + spec.recovery) return null;
    const currentPhase = attack.age < spec.startup ? 'windup' : attack.age < spec.startup + spec.active ? 'contact' : 'recovery';
    return frames.find(frame => frame.action === attack.kind && frame.phase === currentPhase) || null;
  }
  if (cue?.state === 'guard-break') return frames.find(frame => frame.action === 'break' || frame.kind === 'break') || null;
  if (fighter.stun > 0) return null;
  if (fighter.movesetV207?.evade) return frames.find(frame => frame.action === 'evade' || frame.kind === 'evade') || null;
  if (fighter.guard) return frames.find(frame => frame.kind === 'guard') || null;
  if (fighter.movesetV207?.low) return frames.find(frame => frame.kind === 'low' && !frame.action) || null;
  return null;
}
export function getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, facing = 1) {
  if (!frame || !Number.isFinite(visibleHeight) || visibleHeight <= 0 || ![-1, 1].includes(facing)) return null;
  const scale = visibleHeight / frame.statureHeight, flip = facing === frame.sourceFacing ? 1 : -1;
  const [l, t, r, b] = frame.alphaBounds;
  const a = (l - frame.rootX) * scale * flip, z = (r - frame.rootX) * scale * flip;
  return { scale, flip, left: Math.min(a, z), right: Math.max(a, z),
    top: (frame.rootY - t) * scale, bottom: (b - frame.rootY) * scale };
}
/** Conservative painted-action envelope; does not consume reaction observers. */
export function getXenoTrialsPaintedFighterEnvelopeV240(fighter, art, visibleHeight) {
  const frames = admitted(fighter, art).filter(frame => !presentations.has(frame.kind));
  const bounds = frames.map(frame => getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing));
  return bounds.length ? { left: Math.min(...bounds.map(b => b.left)), right: Math.max(...bounds.map(b => b.right)),
    top: Math.max(...bounds.map(b => b.top)), bottom: Math.max(...bounds.map(b => b.bottom)) } : null;
}
export function drawXenoTrialsPaintedFrameV240(context, image, frame, { x, ground, visibleHeight, facing = 1 } = {}) {
  const layout = getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, facing);
  if (!layout || !context || image?.complete === false || image?.naturalWidth !== frame.sourceWidth
    || image?.naturalHeight !== frame.sourceHeight || !finite([x, ground])) return null;
  const [sx, sy, width, height] = frame.sourceRect;
  context.save();
  try {
    context.translate(x, ground); context.scale(layout.flip, 1);
    context.drawImage(image, sx, sy, width, height, -frame.rootX * layout.scale, -frame.rootY * layout.scale,
      width * layout.scale, height * layout.scale);
  } finally { context.restore(); }
  return { drawn: true, animation: 'painted-native-v240', poseV240: {
    fighterId: frame.fighterId, variant: frame.variant ?? null, kind: frame.kind, action: frame.action ?? null,
    phase: frame.phase ?? null, path: frame.path, sha256: frame.sha256, sourceRect: [...frame.sourceRect],
    support: [x, ground], bounds: { left: x + layout.left, right: x + layout.right,
      top: ground - layout.top, bottom: ground + layout.bottom }, canonExact: false } };
}

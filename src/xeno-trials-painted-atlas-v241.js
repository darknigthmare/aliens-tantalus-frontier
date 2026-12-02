import { XENO_TRIALS_FIGHTERS_V96, getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { XENO_TRIALS_PAINTED_FRAMES_V240, XENO_TRIALS_PAINTED_ASSETS_V240,
  getXenoTrialsPaintedEntriesV240, sampleXenoTrialsPaintedNativePoseV240,
  getXenoTrialsPaintedEnvelopeV240, drawXenoTrialsPaintedFrameV240 } from './xeno-trials-painted-atlas-v240.js';
import { XENO_TRIALS_PAINTED_XENO_FRAMES_V241 } from './xeno-trials-painted-xeno-v241.js';
import { XENO_TRIALS_PAINTED_SYNTH_FRAMES_V241 } from './xeno-trials-painted-synth-v241.js';
import { XENO_TRIALS_PAINTED_RESEARCH_FRAMES_V241 } from './xeno-trials-painted-research-v241.js';

const finite = values => values.every(Number.isFinite);
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const presentations = new Set(['select', 'intro', 'victory']);
const positiveRect = (rect, width, height) => Array.isArray(rect) && rect.length === 4
  && rect.every(Number.isInteger) && rect[0] >= 0 && rect[1] >= 0 && rect[2] > 0 && rect[3] > 0
  && rect[0] + rect[2] <= width && rect[1] + rect[3] <= height;

/** Texture dimensions describe the complete, unchanged PNG. Anatomical bounds
 * and roots are local to its measured cell, never inferred from an equal grid.
 * The reference pins the existing neutral specimen and edition independently.
 */
export function normalizeXenoTrialsPaintedFrameV241(entry) {
  return normalizeXenoTrialsPaintedFrameContractV241(entry, {
    revision: 241, prefix: '/assets/openai/xeno-trials-v241/', actions: ['low', 'anti-air'], passiveKinds: ['guard']
  });
}
/** Shared measured-cell contract. Callers pin their own revision, asset root
 * and native action kinds; historical V241 admission remains unchanged. */
export function normalizeXenoTrialsPaintedFrameContractV241(entry, policy) {
  if (!entry || typeof entry !== 'object') return null;
  const rect = entry.sourceRect, bounds = entry.alphaBounds, reference = entry.referenceSource;
  const definition = XENO_TRIALS_FIGHTERS_V96.find(row => row.id === entry.fighterId);
  const pose = entry.kind === 'pose' && policy.actions.includes(entry.action)
    && ['windup', 'contact', 'recovery'].includes(entry.phase);
  const passive = (presentations.has(entry.kind) || policy.passiveKinds.includes(entry.kind)) && entry.action == null;
  const extended = entry.groundExtensionPx !== undefined;
  const groundExtension = extended ? entry.groundExtensionPx : 3;
  // Two Runner keys retain a measured tail tip below the anatomical toe pivot.
  // This exception cannot move the feet or be borrowed by another specimen.
  if (extended && (entry.fighterId !== 'runner' || entry.groundExtensionPart !== 'tail-tip'
    || !Number.isInteger(groundExtension) || groundExtension < 0 || groundExtension > 12
    || !Array.isArray(bounds) || bounds.length !== 4 || groundExtension !== bounds[3] - entry.rootY
    || !entry.supports?.some(point => Array.isArray(point) && point.length === 2
      && finite(point) && point[0] >= bounds[0] && point[0] <= bounds[2]
      && entry.rootY >= point[1] && entry.rootY - point[1] <= 2))) return null;
  if (!Number.isInteger(entry.sourceWidth) || !Number.isInteger(entry.sourceHeight)
    || !positiveRect(rect, entry.sourceWidth, entry.sourceHeight)
    || !Array.isArray(bounds) || bounds.length !== 4
    || !finite([...bounds, entry.rootX, entry.rootY, entry.statureHeight])
    || bounds[0] < 0 || bounds[1] < 0 || bounds[0] >= bounds[2] || bounds[1] >= bounds[3]
    || bounds[2] > rect[2] || bounds[3] > rect[3]
    || entry.rootX < bounds[0] || entry.rootX > bounds[2]
    || entry.rootY < bounds[3] - groundExtension || entry.rootY > bounds[3] || entry.statureHeight <= 0
    || ![-1, 1].includes(entry.sourceFacing) || !digest(entry.sha256)
    || !entry.path?.startsWith(policy.prefix)
    || typeof entry.id !== 'string' || typeof entry.fighterId !== 'string' || typeof entry.profileId !== 'string'
    || !definition || definition.profileId !== entry.profileId || (entry.variant ?? null) !== null || !pose && !passive
    || entry.visualRevision !== policy.revision || entry.canonExact !== false
    || !reference || !reference.path?.startsWith('/assets/') || !digest(reference.sha256)
    || !Number.isInteger(reference.width) || !Number.isInteger(reference.height)
    || !positiveRect(reference.rect, reference.width, reference.height) || ![-1, 1].includes(reference.facing)) return null;
  return Object.freeze({ ...entry, variant: entry.variant ?? null,
    sourceRect: Object.freeze([...rect]), alphaBounds: Object.freeze([...bounds]),
    referenceSource: Object.freeze({ ...reference, rect: Object.freeze([...reference.rect]) }) });
}

export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241 = Object.freeze([
  ...XENO_TRIALS_PAINTED_XENO_FRAMES_V241, ...XENO_TRIALS_PAINTED_SYNTH_FRAMES_V241,
  ...XENO_TRIALS_PAINTED_RESEARCH_FRAMES_V241
].map(normalizeXenoTrialsPaintedFrameV241).filter(Boolean));
export const XENO_TRIALS_PAINTED_FRAMES_V241 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241, ...XENO_TRIALS_PAINTED_FRAMES_V240
]);
export const XENO_TRIALS_PAINTED_ASSETS_V241 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V240
])]);

function admittedAdditional(fighter, art) {
  if (!fighter || !art || !XENO_TRIALS_FIGHTERS_V96.some(row => row.id === fighter.id)) return [];
  const variant = fighter.variant ?? null;
  return XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V241.filter(frame => {
    const source = frame.referenceSource;
    const rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
    return frame.fighterId === fighter.id && frame.variant === variant && frame.profileId === art.profileId
      && source.path === art.path && source.width === art.sourceWidth && source.height === art.sourceHeight
      && source.facing === art.sourceFacing && (art.sha256 === undefined || source.sha256 === art.sha256)
      && Array.isArray(rect) && rect.length === 4 && rect.every((value, i) => value === source.rect[i]);
  });
}
export function getXenoTrialsPaintedEntriesV241(fighter, art) {
  return [...admittedAdditional(fighter, art), ...getXenoTrialsPaintedEntriesV240(fighter, art)];
}
export function getXenoTrialsPaintedAssetsV241(fighter = null, art = null) {
  return fighter ? [...new Set(getXenoTrialsPaintedEntriesV241(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))] : [...XENO_TRIALS_PAINTED_ASSETS_V241];
}
export function getXenoTrialsPaintedPresentationV241(kind, id, variant = null) {
  if (!presentations.has(kind)) return null;
  return getXenoTrialsPaintedEntriesV241({ id, variant }, getXenoTrialsArtV96(id, variant))
    .find(frame => frame.kind === kind) || null;
}
export function getXenoTrialsPaintedNativePoseV241(fighter, art, options = {}) {
  return sampleXenoTrialsPaintedNativePoseV240(fighter, getXenoTrialsPaintedEntriesV241(fighter, art), options);
}
export const getXenoTrialsPaintedEnvelopeV241 = getXenoTrialsPaintedEnvelopeV240;
/** The camera reserves every admitted native pose without reading observers. */
export function getXenoTrialsPaintedFighterEnvelopeV241(fighter, art, visibleHeight) {
  const bounds = getXenoTrialsPaintedEntriesV241(fighter, art).filter(frame => !presentations.has(frame.kind))
    .map(frame => getXenoTrialsPaintedEnvelopeV240(frame, visibleHeight, fighter.facing)).filter(Boolean);
  return bounds.length ? { left: Math.min(...bounds.map(row => row.left)), right: Math.max(...bounds.map(row => row.right)),
    top: Math.max(...bounds.map(row => row.top)), bottom: Math.max(...bounds.map(row => row.bottom)) } : null;
}
// poseV240 is the stable draw-receipt format; its path/SHA identify V241 cells.
export const drawXenoTrialsPaintedFrameV241 = drawXenoTrialsPaintedFrameV240;

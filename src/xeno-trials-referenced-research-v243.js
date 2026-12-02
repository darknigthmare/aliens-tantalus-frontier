import { XENO_TRIALS_PAINTED_RETRIED_FRAMES_V243 } from './xeno-trials-painted-retries-v243.js';

// The old Scorched neutral is an unrelated horned MIRE interpretation. This
// explicit visual correction reuses the new SELECT cell as the neutral. The
// production concepts establish a closer Romulus silhouette, not a certified
// final-film reconstruction. Original texture bytes and fighter stats stay
// intact. Front/rear contact geometry follows the corrected neutral silhouette;
// replay source identity therefore advances. Logical cell dimensions and
// physical texture dimensions are separate.
const neutral = XENO_TRIALS_PAINTED_RETRIED_FRAMES_V243.find(frame =>
  frame.fighterId === 'mire-v210-scorched' && frame.kind === 'select');
const corrected = new WeakMap();

export function applyXenoTrialsReferencedResearchArtV243(id, previous) {
  if (id !== 'mire-v210-scorched' || !previous || !neutral) return previous;
  if (corrected.has(previous)) return corrected.get(previous);
  const [x, y, width, height] = neutral.sourceRect;
  // Origin-zero neutral crops preserve the historical raw-sprite renderer's
  // local coordinate convention without resampling or extracting PNG pixels.
  if (x !== 0 || y !== 0 || previous.profileId !== neutral.profileId) return previous;
  const priorBounds = previous.alphaBounds || [0, 0, previous.sourceWidth, previous.sourceHeight];
  const opaqueHeight = previous.renderHeight * (priorBounds[3] - priorBounds[1]) / previous.sourceHeight;
  const renderHeight = opaqueHeight * height / (neutral.alphaBounds[3] - neutral.alphaBounds[1]);
  const art = Object.freeze({ ...previous, path: neutral.path, sha256: neutral.sha256,
    sourceWidth: width, sourceHeight: height, sourceRectV209: Object.freeze([...neutral.sourceRect]),
    sourceTextureWidthV243: neutral.sourceWidth, sourceTextureHeightV243: neutral.sourceHeight,
    sourceFacing: neutral.sourceFacing, alphaBounds: Object.freeze([...neutral.alphaBounds]),
    pivot: Object.freeze({ x: neutral.rootX / width, y: neutral.rootY / height }),
    renderWidth: renderHeight * width / height, renderHeight,
    sourceWork: 'Alien: Romulus (2024) · production-concept adaptation',
    visualRevision: 243, canonExact: false, neutralCorrectionV243: true });
  corrected.set(previous, art);
  return art;
}

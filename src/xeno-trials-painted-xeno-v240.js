/** Twelve new grounded key drawings in three unedited image_gen PNGs.
 * Warrior and Runner preserve the supplied project specimens; the olive
 * Praetorian deliberately preserves the existing MIRE model, whose crown and
 * rock-like shoulder plates differ from the Classic 2000 game creature.
 * None of these generated drawings certifies a canonical 1:1 reconstruction.
 * Crops follow the measured clear gutters, rather than assuming equal cells.
 * Alpha bounds and roots are LOCAL to sourceRect; textures remain full-sized.
 */
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const dir = '/assets/openai/xeno-trials-v240/xeno/';
const phases = ['windup', 'contact', 'recovery'];

const definitions = [
  {
    fighterId: 'warrior', profileId: 'castes-film_warrior_aliens_1986',
    file: 'warrior-light-victory-atlas.png',
    sha256: '6338e38aa43b7b729b7072cf7839710adf50661fdaa019bab9b97190e5f0e176',
    presentation: 'victory', referenceStature: 527, sourceVisibleHeight: 976,
    lowAlphaMassFraction: .002911446260994901, transparentFraction: .7255942026774088,
    source: { path: '/assets/user/castes-v87/film_warrior_aliens_1986.png',
      sha256: 'c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f',
      width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1,
      status: 'user-supplied-project-specimen', work: 'Aliens (1986)' },
    franchiseReferences: ['https://catalog.afi.com/Film/68347-ALIENS'],
    limitations: ['project-reference-not-canon-certification', 'three-grounded-light-keys', 'one-victory-key'],
    // rect, local alpha>16 bounds, anatomical floor root, local opaque support.
    frames: [
      [[0, 0, 768, 456], [38, 15, 592, 444], [410, 443], [293, 442]],
      [[768, 0, 768, 456], [23, 17, 740, 443], [390, 442], [254, 441]],
      [[0, 456, 768, 568], [38, 41, 660, 535], [415, 534], [312, 533]],
      [[768, 456, 768, 568], [67, 12, 623, 539], [400, 539], [276, 538]]
    ]
  },
  {
    fighterId: 'runner', profileId: 'castes-film_runner_alien3_1992',
    file: 'runner-light-select-atlas.png',
    sha256: '20e7c03332f33a1d2c823bd3bcb72906dddbbb06fc84d1fb6f109cc11ac85c6c',
    presentation: 'select', referenceStature: 345, sourceVisibleHeight: 593,
    lowAlphaMassFraction: .0029393425931685834, transparentFraction: .7100493113199869,
    source: { path: '/assets/user/castes-v87/film_runner_alien3_1992.png',
      sha256: 'f117c7ad0e6da9a02d3a4ce315066d75acfd67a909620f560ff6cd8c3d7b64b3',
      width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1,
      status: 'user-supplied-project-specimen', work: 'Alien 3 (1992)' },
    franchiseReferences: ['https://propstore.com/product/alien-1992/lot-545-dave-jones-collection-production-made-castings-of-xenomorph-go-motion-puppet/'],
    limitations: ['project-reference-not-canon-certification', 'three-grounded-light-keys', 'one-selection-key'],
    frames: [
      [[0, 0, 752, 512], [32, 93, 739, 443], [555, 442], [709, 441]],
      [[752, 0, 784, 512], [11, 115, 768, 441], [515, 440], [151, 439]],
      [[0, 512, 768, 512], [19, 80, 753, 396], [545, 395], [206, 394]],
      [[768, 512, 768, 512], [11, 53, 723, 398], [560, 398], [603, 397]]
    ]
  },
  {
    fighterId: 'mire-v210-praetorian-avp', profileId: 'design-v210-praetorian-avp',
    file: 'praetorian-avp-light-intro-atlas.png',
    sha256: 'f7e69b5a8d35106e1c0530d82c162645ea2234814a4970d25cdd1b753af1f7bb',
    presentation: 'intro', referenceStature: 522, sourceVisibleHeight: 536,
    lowAlphaMassFraction: .0018998965514687885, transparentFraction: .6830348968505859,
    source: { path: '/assets/openai/xeno-trials-v210/research/guard-plates.png',
      sha256: 'be30e31d315fe6fd7bd96c25fa1777b381aed5c56ab8659586988a886e4165ea',
      width: 462, height: 536, rect: [34, 23, 462, 536], facing: 1,
      status: 'original-mire-model-not-classic-game-reconstruction',
      work: 'MIRE · interprétation originale associée au dossier Classic 2000' },
    franchiseReferences: ['https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3730/manuals/Aliens%20Versus%20Predator%20Classic%202000%20Manual.pdf'],
    limitations: ['olive-mire-model-differs-from-classic-2000', 'three-grounded-shoulder-light-keys', 'one-introduction-key'],
    frames: [
      [[0, 0, 768, 440], [130, 24, 601, 433], [410, 432], [349, 431]],
      [[768, 0, 768, 440], [88, 28, 632, 433], [390, 432], [272, 431]],
      [[0, 440, 768, 584], [84, 45, 628, 530], [440, 530], [365, 529]],
      [[768, 440, 768, 584], [91, 8, 589, 530], [430, 530], [312, 529]]
    ]
  }
];

export const XENO_TRIALS_PAINTED_XENO_V240 = freeze(definitions.map(definition => {
  const { file, frames, presentation, ...identity } = definition;
  const path = `${dir}${file}`, density = definition.sourceVisibleHeight / definition.referenceStature;
  return { ...identity, variant: null, path, textureWidth: 1536, textureHeight: 1024,
    sourceFacing: 1, density, canonExact: false, visualRevision: 240,
    alphaBoundsThreshold: 16, supportAlphaMin: 128, cutEdgeAlphaMax: 1,
    sourceStatus: definition.source.status, generation: 'image_gen-reference-edit',
    reviewStatus: 'project-specimen-reviewed-awaiting-native-integration',
    frames: frames.map(([sourceRect, alphaBounds, root, support], index) => ({
      fighterId: definition.fighterId, profileId: definition.profileId, variant: null,
      id: `${definition.fighterId}-${index < 3 ? `light-${phases[index]}` : presentation}-v240`,
      kind: index < 3 ? 'pose' : presentation,
      ...(index < 3 ? { action: 'light', phase: phases[index] } : {}),
      path, sha256: definition.sha256, sourceRect, alphaBounds,
      rootX: root[0], rootY: root[1], supports: [support],
      // All four drawings use ONE stature; a lowered key cannot grow to fill.
      referenceStature: definition.referenceStature, statureHeight: definition.referenceStature,
      density, sourceWidth: sourceRect[2], sourceHeight: sourceRect[3],
      textureWidth: 1536, textureHeight: 1024, sourceFacing: 1,
      canonExact: false, visualRevision: 240, sourceStatus: definition.source.status
    })) };
}));
export const XENO_TRIALS_PAINTED_XENO_FRAMES_V240 = freeze(XENO_TRIALS_PAINTED_XENO_V240.flatMap(atlas => atlas.frames));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V240 = freeze(XENO_TRIALS_PAINTED_XENO_V240.map(atlas => atlas.path));
export const getXenoTrialsPaintedXenoAtlasV240 = (id, variant = null) =>
  XENO_TRIALS_PAINTED_XENO_V240.find(atlas => atlas.fighterId === id && atlas.variant === variant) ?? null;

/** Exact identity/variant lookup; callers select an existing engine phase.
 * Presentation: get('victory','warrior'). Combat: get('light','warrior',null,'contact').
 */
export function getXenoTrialsPaintedXenoV240(kind, id, variant = null, phase = null) {
  const atlas = getXenoTrialsPaintedXenoAtlasV240(id, variant);
  return atlas?.frames.find(frame => phase === null ? frame.kind === kind
    : frame.action === kind && frame.phase === phase) ?? null;
}

/** Source matching preserves the original body and the Praetorian sheet cell.
 * Missing source digests may be checked by the existing alpha registry; an
 * explicitly supplied digest must agree. No substitute edition is accepted.
 */
export function getXenoTrialsPaintedXenoForArtV240(fighter, art) {
  const atlas = getXenoTrialsPaintedXenoAtlasV240(fighter?.id, fighter?.variant ?? null);
  if (!atlas || !art) return null;
  const source = atlas.source, rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
  if (art.profileId !== atlas.profileId || art.path !== source.path || art.sourceFacing !== source.facing
    || art.sourceWidth !== source.width || art.sourceHeight !== source.height
    || art.sha256 !== undefined && art.sha256 !== source.sha256 || !Array.isArray(rect)
    || rect.length !== 4 || !rect.every((value, index) => value === source.rect[index])) return null;
  return atlas;
}

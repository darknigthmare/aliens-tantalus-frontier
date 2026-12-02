/** Sixteen new key drawings for four EXISTING, strictly separate specimens.
 * Native image_gen PNG bytes are unchanged. Crops follow measured gutters,
 * rather than assuming four equal cells. Bounds/roots/supports are cell-local.
 * Supplied fan-made project plates define the identities; edition references
 * below document context/anatomy and do not certify canonical 1:1 imagery.
 * No Warrior V241 drawing was produced: its single call was rejected.
 */
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const root = '/assets/openai/xeno-trials-v241/xeno/';
const source = (file, sha256) => ({ path: `/assets/user/castes-v87/${file}.png`, sha256,
  width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1 });
const definitions = [
  {
    fighterId: 'runner', profileId: 'castes-film_runner_alien3_1992',
    file: 'runner-low-anti-air-atlas-v241.png', sha256: 'bba3c1eb4dce8e429845518b596e30ee7352e5c4e20176f9c22eb0c9c16b9c50',
    // Standing-equivalent height from the unchanged smooth skull proportions;
    // the raised anti-air arm is allowed to extend above this common stature.
    statureHeight: 286, sourceWork: 'Alien 3 (1992) · supplied project specimen',
    referenceSource: source('film_runner_alien3_1992', 'f117c7ad0e6da9a02d3a4ce315066d75acfd67a909620f560ff6cd8c3d7b64b3'),
    franchiseReferences: [{ url: 'https://propstore.com/product/alien-1992/lot-545-dave-jones-collection-production-made-castings-of-xenomorph-go-motion-puppet/',
      access: 'page-opened', role: 'Production puppet provenance, sleek anatomy and brown/gray physical components; not a frame-exact animation reference.' }],
    limitations: ['three-grounded-low-keys', 'one-anti-air-contact-only', 'source-specimen-not-canon-certification',
      'recovery-and-anti-air-tail-tip-extends-9-to-11-source-pixels-below-real-foot-pivot-about-3-world-pixels'],
    transparentFraction: .7374172210693359, lowAlphaMassFraction: .0036828120475345645,
    frames: [
      ['pose', 'low', 'windup', [0, 0, 768, 512], [30, 222, 712, 419], [555, 418], [[225, 417], [450, 413], [687, 412]], 1],
      ['pose', 'low', 'contact', [768, 0, 768, 512], [13, 226, 752, 418], [490, 417], [[226, 416], [432, 413]], 1],
      ['pose', 'low', 'recovery', [0, 512, 744, 512], [9, 128, 717, 397], [545, 386], [[244, 385], [450, 380], [687, 377]], 4, 11],
      ['pose', 'anti-air', 'contact', [744, 512, 792, 512], [23, 78, 782, 397], [490, 388], [[215, 387], [464, 380], [638, 382]], 1, 9]
    ]
  },
  {
    fighterId: 'royal-guard', profileId: 'castes-game_avp_capcom_royal_guard',
    file: 'royal-guard-presentations-guard-atlas-v241.png', sha256: 'e26d51df6d43b2cd082481f39be58608aa9f56867f15ba1686a4cbbf7b3ae1a5',
    statureHeight: 508, sourceWork: 'Alien vs. Predator · Capcom arcade (1994), supplied project interpretation',
    referenceSource: source('game_avp_capcom_royal_guard', 'f8678cd4d343ec643c79791258fc4d25540aba43de40fc4b20ae720818b04cd3'),
    franchiseReferences: [{ url: 'https://www.spriters-resource.com/arcade/alienvspredator/asset/55355/',
      access: 'search-index-only-page-unavailable', role: 'Edition-specific Royal Guard sprite-sheet listing; exact supplied palette/crown are not certified by this listing.' },
    { url: 'https://crazykong.com/manuals/AlienvsPreditor.man.pdf', access: 'search-index-only', role: 'Original Capcom 1994 arcade-manual context.' }],
    limitations: ['three-presentation-keys', 'one-guard-key', 'supplied-green-gold-project-palette-not-certified-canon'],
    transparentFraction: .7141653696695963, lowAlphaMassFraction: .0035272925700577874,
    frames: [
      ['select', null, null, [0, 0, 768, 488], [39, 10, 622, 477], [420, 476], [[375, 475]], 2],
      ['intro', null, null, [768, 0, 768, 488], [90, 26, 633, 463], [430, 462], [[614, 461]], 1],
      ['victory', null, null, [0, 488, 768, 536], [43, 11, 688, 519], [440, 518], [[384, 517]], 1],
      ['guard', null, null, [768, 488, 768, 536], [61, 43, 601, 510], [420, 510], [[297, 509]], 1]
    ]
  },
  {
    fighterId: 'ravager', profileId: 'castes-game_avp_extinction_ravager',
    file: 'ravager-presentations-low-atlas-v241.png', sha256: 'b5432e9869e7b4bae418cda460a5f4edbf4cf7747e87d008019a2b6849cf9818',
    statureHeight: 474, sourceWork: 'Aliens versus Predator: Extinction (2003) · supplied project interpretation',
    referenceSource: source('game_avp_extinction_ravager', '7e2d1e236ef7de411c5458aee40520951c2c6dec2dc932a21164eea087738cbe'),
    franchiseReferences: [{ url: 'https://gamingalexandria.com/ps2/Aliens%20Versus%20Predator%20Extinction/Aliens%20Versus%20Predator%20Extinction%20-%20Manual.pdf',
      access: 'search-index-and-page-description', role: 'Original game manual, printed page25: paired hull blades in place of hands; source color is still the supplied interpretation.' }],
    limitations: ['three-presentation-keys', 'one-low-contact-only', 'paired-hull-blades-preserved', 'project-palette-not-canon-certification'],
    transparentFraction: .5594520568847656, lowAlphaMassFraction: .004774387186793421,
    frames: [
      ['select', null, null, [0, 0, 768, 512], [14, 8, 663, 482], [450, 481], [[553, 480]], 1],
      ['intro', null, null, [768, 0, 768, 512], [41, 20, 755, 478], [425, 477], [[285, 476]], 1],
      ['victory', null, null, [0, 512, 720, 512], [42, 19, 684, 490], [460, 489], [[351, 488]], 1],
      ['pose', 'low', 'contact', [720, 512, 816, 512], [33, 109, 795, 471], [490, 470], [[340, 469]], 1]
    ]
  },
  {
    fighterId: 'razor-claws', profileId: 'castes-game_avp_capcom_razor_claws',
    file: 'razor-claws-presentations-guard-atlas-v241.png', sha256: '4ffef64636530c066b90bb85b990982858c8bfcc178a5d4000b01cf62e40a5e1',
    statureHeight: 497, sourceWork: 'Alien vs. Predator · Capcom arcade (1994), supplied project interpretation',
    referenceSource: source('game_avp_capcom_razor_claws', 'a1d024f5a20e4a7210b7f77f011ed2f81e6a177ba787afd07a430b5cd71d1987'),
    franchiseReferences: [{ url: 'https://www.spriters-resource.com/arcade/alienvspredator/asset/102110/',
      access: 'search-index-only', role: 'Edition-specific Razor Claws sprite-sheet listing.' },
    { url: 'https://www.toyark.com/2017/07/21/sdcc-2017-neca-official-images-info-alien-vs-predator-arcade-figures-263208',
      access: 'search-index-only', role: 'Report of licensed NECA arcade-appearance figure references; a figure is not the game animation.' }],
    limitations: ['three-presentation-keys', 'one-guard-key', 'magenta-silver-source-identity-not-canon-certification', 'independent-existing-caste-not-warrior-substitution'],
    transparentFraction: .6867459615071615, lowAlphaMassFraction: .003880273259973808,
    frames: [
      ['select', null, null, [0, 0, 768, 500], [80, 10, 668, 490], [390, 489], [[283, 488]], 1],
      ['intro', null, null, [768, 0, 768, 500], [66, 10, 675, 485], [370, 485], [[165, 484]], 1],
      ['victory', null, null, [0, 500, 768, 524], [84, 10, 694, 507], [415, 506], [[314, 505]], 1],
      ['guard', null, null, [768, 500, 768, 524], [88, 63, 647, 503], [370, 502], [[238, 501]], 1]
    ]
  }
];

export const XENO_TRIALS_PAINTED_XENO_FRAMES_V241 = freeze(definitions.flatMap(definition =>
  definition.frames.map(([kind, action, phase, sourceRect, alphaBounds, pivot, supports, cutEdgeAlphaMax, groundExtensionPx]) => ({
    id: `v241-${definition.fighterId}-${action ? `${action}-${phase}` : kind}`,
    fighterId: definition.fighterId, profileId: definition.profileId, variant: null,
    kind, ...(action ? { action, phase } : {}), path: root + definition.file, sha256: definition.sha256,
    sourceWidth: 1536, sourceHeight: 1024, sourceRect, alphaBounds,
    rootX: pivot[0], rootY: pivot[1], supports, statureHeight: definition.statureHeight,
    sourceFacing: 1, canonExact: false, visualRevision: 241,
    referenceSource: definition.referenceSource, sourceWork: definition.sourceWork,
    sourceStatus: 'fan-made-user-import-identity-preserved', franchiseReferences: definition.franchiseReferences,
    limitations: definition.limitations, alphaThreshold: 16, supportAlphaMin: 128, cutEdgeAlphaMax,
    transparentFraction: definition.transparentFraction, lowAlphaMassFraction: definition.lowAlphaMassFraction,
    ...(groundExtensionPx ? { groundExtensionPx, groundExtensionPart: 'tail-tip' } : {})
  }))));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V241 = freeze([...new Set(XENO_TRIALS_PAINTED_XENO_FRAMES_V241.map(frame => frame.path))]);
export const XENO_TRIALS_PAINTED_XENO_REFUSALS_V241 = freeze([
  { fighterId: 'warrior', status: 'imagegen-rejected-no-output', attemptedOnce: true,
    code: 'moderation_blocked', category: 'other',
    retryAttempted: false, producedDrawings: 0 }
]);

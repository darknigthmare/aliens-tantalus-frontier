/** Sixteen new drawings for four existing, strictly distinct identities.
 * Native generated PNG bytes are unchanged. Full texture dimensions are kept
 * separate from measured cell-local crops, bounds, roots and solid toe samples.
 * Project neutral sources pin identity; edition evidence does not certify 1:1.
 */
const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const root = '/assets/openai/xeno-trials-v242/xeno/';
const source = (path, sha256) => ({ path, sha256, width: 1536, height: 1024,
  rect: [0, 0, 1536, 1024], facing: 1 });
const definitions = [
  {
    fighterId: 'chrysalis', profileId: 'castes-game_avp_capcom_chrysalis',
    file: 'chrysalis-low-select-atlas-v242.png', sha256: '7d26fe49d9bff710a9610f6bb7373a3b7880f49b98655226dcf58faa597d9990',
    statureHeight: 360, sourceWork: 'Alien vs. Predator · Capcom arcade (1994), corrected project interpretation',
    referenceSource: source('/assets/openai/sprites/static-enemy-v93/game_avp_capcom_chrysalis.png',
      '616aeca6329e615cd42be6324d50de450d22b62d8950c7891acaf56e4a70abb7'),
    sourceStatus: 'reference-guided-project-adaptation-v93-identity-preserved',
    franchiseReferences: [
      { url: 'https://www.spriters-resource.com/arcade/alienvspredator/asset/55354/', access: 'page-and-sheet-opened',
        role: 'Community archive of the specific Capcom Chrysalis sprite sheet; corrected project gold shell and grey-green body remain the neutral identity.' },
      { url: 'https://store.necaonline.com/blogs/news/shipping-this-week-it-accessory-set-and-alien-vs-predator-arcade-aliens-assortment-1', access: 'page-opened',
        role: 'Official 2019 arcade-appearance figure context; later Movie Deco is a different treatment and is not used as palette certification.' }
    ],
    limitations: ['three-low-keys-and-one-select-only', 'corrected-v93-source-not-old-user-import', 'project-palette-not-canon-certification'],
    transparentFraction: .6649792989095052, lowAlphaMassFraction: .00457934300751604,
    frames: [
      ['pose', 'low', 'windup', [0, 0, 768, 512], [24, 156, 732, 423], [440, 422], [[393, 421]]],
      ['pose', 'low', 'contact', [768, 0, 768, 512], [5, 156, 744, 425], [440, 424], [[696, 423]]],
      ['pose', 'low', 'recovery', [0, 512, 744, 512], [24, 103, 717, 417], [440, 417], [[368, 416]]],
      ['select', null, null, [744, 512, 792, 512], [24, 57, 723, 417], [464, 417], [[370, 416]]]
    ]
  },
  {
    fighterId: 'burster', profileId: 'castes-game_afe_burster',
    file: 'burster-low-select-atlas-v242.png', sha256: '266bff7acfa1377bf9ac1ebcae63581dccde8e00a3c2829248dbe590714c06d3',
    statureHeight: 438, sourceWork: 'Aliens: Fireteam Elite (2021) · supplied project interpretation',
    referenceSource: source('/assets/user/castes-v87/game_afe_burster.png',
      'b2db2418502099d9f2551434cf207ef72fe0a09dc68914fbc85e18705720ce13'),
    sourceStatus: 'fan-made-user-import-identity-preserved',
    franchiseReferences: [
      { url: 'https://www.necaonline.com.au/products/aliens-fireteam-elite-burster-alien-7-action-figure', access: 'page-opened-image-url-opened-local-download-403',
        role: 'Licensed NECA Fireteam Elite Burster edition reference; figure articulation is not anatomical evidence for animation.' },
      { url: 'https://www.aliensfireteamelite.com/en/releasenotes/', access: 'page-opened',
        role: 'Primary Cold Iron edition and Burster acid/explosion context; these drawings add no new ability or effect.' }
    ],
    limitations: ['three-low-keys-and-one-select-only', 'green-sacs-and-quadruped-source-identity-preserved', 'project-palette-not-canon-certification'],
    transparentFraction: .6525052388509115, lowAlphaMassFraction: .0030706480936533564,
    frames: [
      ['pose', 'low', 'windup', [0, 0, 768, 512], [49, 38, 676, 470], [450, 468], [[525, 467]]],
      ['pose', 'low', 'contact', [768, 0, 768, 512], [22, 33, 754, 470], [450, 469], [[719, 468]]],
      ['pose', 'low', 'recovery', [0, 512, 768, 512], [41, 31, 723, 464], [450, 463], [[190, 462]]],
      ['select', null, null, [768, 512, 768, 512], [46, 26, 716, 464], [450, 464], [[189, 463]]]
    ]
  },
  {
    fighterId: 'boiler', profileId: 'castes-game_acm_boiler',
    file: 'boiler-presentations-guard-atlas-v242.png', sha256: '0508cb1f33f8540dec4caeff4aa0be01a92b285584afa8e11d3e27cd5559cd29',
    statureHeight: 467, sourceWork: 'Aliens: Colonial Marines (2013) · supplied project interpretation',
    referenceSource: source('/assets/user/castes-v87/game_acm_boiler.png',
      'c1385916ec2e5bb3f1d6ff421f2a58850cb907697bdbcc7845d3b1f729f00ac1'),
    sourceStatus: 'fan-made-user-import-identity-preserved',
    franchiseReferences: [
      { url: 'https://toywiz.com/aliens-colonial-marines-xenomorph-boiler-alien-exclusive-action-figure/', access: 'page-opened-image-url-opened-local-download-403',
        role: 'Licensed Hiya Colonial Marines edition reference via retailer: deformed upright body, pustules, aged shell and blind sound sensitivity. A figure is not the game animation.' }
    ],
    limitations: ['three-presentation-keys-and-one-guard-only', 'decrepit-source-identity-preserved-without-new-explosion', 'project-palette-not-canon-certification'],
    transparentFraction: .7053540547688802, lowAlphaMassFraction: .003236312463271284,
    frames: [
      ['select', null, null, [0, 0, 768, 488], [37, 10, 667, 477], [450, 476], [[398, 475]]],
      ['intro', null, null, [768, 0, 768, 512], [16, 24, 723, 477], [480, 476], [[312, 475]]],
      ['victory', null, null, [0, 488, 768, 536], [37, 12, 722, 518], [500, 517], [[390, 516]]],
      ['guard', null, null, [768, 512, 768, 512], [37, 39, 701, 494], [480, 493], [[356, 492]]]
    ]
  },
  {
    fighterId: 'smasher', profileId: 'castes-game_avp_capcom_smasher',
    file: 'smasher-low-select-atlas-v242.png', sha256: '0f8f437afa6f118d31f96c2c2ef2001cdfea38fd8b223ba0167365f14453e546',
    statureHeight: 399, sourceWork: 'Alien vs. Predator · Capcom arcade (1994), corrected project interpretation',
    referenceSource: source('/assets/openai/sprites/static-enemy-v92/game_avp_capcom_smasher.png',
      '0efaa9b6afe6f817567725d7aae0b57c15093d1f68a8e480bb34ede566c7dee8'),
    sourceStatus: 'reference-guided-project-adaptation-v92-identity-preserved',
    franchiseReferences: [
      { url: 'https://scrollboss.illmosis.net/sprites.php?game=avp', access: 'page-opened',
        role: 'Community Capcom arcade sprite gallery with Smasher identity, used as edition context; neutral source pins the project olive/gold specimen.' },
      { url: 'https://www.spriters-resource.com/arcade/alienvspredator/', access: 'page-opened-and-search-index',
        role: 'Specific Capcom arcade enemy roster lists Alien Smasher; not the similarly titled SNES or Jaguar games.' }
    ],
    limitations: ['three-low-keys-and-one-select-only', 'corrected-v92-source-not-old-user-import', 'independent-caste-not-crusher-substitution', 'project-palette-not-canon-certification'],
    transparentFraction: .7447090148925781, lowAlphaMassFraction: .005132563063108573,
    frames: [
      ['pose', 'low', 'windup', [0, 0, 768, 512], [107, 153, 653, 454], [420, 453], [[447, 452]]],
      ['pose', 'low', 'contact', [768, 0, 768, 512], [64, 171, 683, 454], [420, 453], [[382, 452]]],
      ['pose', 'low', 'recovery', [0, 512, 768, 512], [104, 108, 653, 438], [420, 437], [[423, 436]]],
      ['select', null, null, [768, 512, 768, 512], [47, 39, 621, 438], [420, 437], [[441, 436]]]
    ]
  }
];

export const XENO_TRIALS_PAINTED_XENO_FRAMES_V242 = freeze(definitions.flatMap(definition =>
  definition.frames.map(([kind, action, phase, sourceRect, alphaBounds, pivot, supports]) => ({
    id: `v242-${definition.fighterId}-${action ? `${action}-${phase}` : kind}`,
    fighterId: definition.fighterId, profileId: definition.profileId, variant: null,
    kind, ...(action ? { action, phase } : {}), path: root + definition.file, sha256: definition.sha256,
    sourceWidth: 1536, sourceHeight: 1024, sourceRect, alphaBounds,
    rootX: pivot[0], rootY: pivot[1], supports, statureHeight: definition.statureHeight,
    sourceFacing: 1, canonExact: false, visualRevision: 242,
    referenceSource: definition.referenceSource, sourceWork: definition.sourceWork,
    sourceStatus: definition.sourceStatus, franchiseReferences: definition.franchiseReferences,
    limitations: definition.limitations, alphaThreshold: 16, supportAlphaMin: 128, cutEdgeAlphaMax: 1,
    transparentFraction: definition.transparentFraction, lowAlphaMassFraction: definition.lowAlphaMassFraction
  }))));
export const XENO_TRIALS_PAINTED_XENO_ASSETS_V242 = freeze([...new Set(XENO_TRIALS_PAINTED_XENO_FRAMES_V242.map(frame => frame.path))]);
export const XENO_TRIALS_PAINTED_XENO_REFUSALS_V242 = freeze([
  { fighterId: 'crusher-acm', status: 'imagegen-rejected-no-output', attemptedOnce: true,
    code: 'moderation_blocked', category: 'other', retryAttempted: false, producedDrawings: 0 }
]);

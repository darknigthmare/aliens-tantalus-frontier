import { getXenoTrialsArtV96 } from './xeno-trials-data-v96.js';
import { normalizeXenoTrialsPaintedFrameContractV241 } from './xeno-trials-painted-atlas-v241.js';
import { XENO_TRIALS_PAINTED_FRAMES_V261, XENO_TRIALS_PAINTED_ASSETS_V261,
  getXenoTrialsPaintedEntriesV261, getXenoTrialsPaintedNativePoseV261,
  getXenoTrialsPaintedFighterEnvelopeV261, getXenoTrialsPaintedEnvelopeV261 } from './xeno-trials-painted-atlas-v261.js';

import { sampleXenoTrialsPaintedNativePoseV240 } from './xeno-trials-painted-atlas-v240.js';

export { getXenoTrialsPaintedPresentationV261 as getXenoTrialsPaintedPresentationV262,
  getXenoTrialsPaintedEnvelopeV261 as getXenoTrialsPaintedEnvelopeV262,
  drawXenoTrialsPaintedFrameV261 as drawXenoTrialsPaintedFrameV262 } from './xeno-trials-painted-atlas-v261.js';

// Rectangles address the full texture. Alpha bounds and anatomical supports
// are measured in each cell. A crouched pose keeps a standing scale.
const sheets = [
  {
    fighterId: "warrior", profileId: "castes-film_warrior_aliens_1986",
    path: "/assets/openai/xeno-trials-v262/signal/guardians-v262.png",
    sha256: "74e91ed969b57bea4642f995b8aaadebf1ea6d23b48b044a64c9c05db4c4aee9",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 771,
    transparentFraction: 0.6747830708821615, lowAlphaMassFraction: 0.0015170740685050618,
    referenceSource: { path: "/assets/user/castes-v87/film_warrior_aliens_1986.png", sha256: "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens (1986)",
    editionQualification: "High guard adapted from the user-supplied V87 warrior sprite in this project.",
    referenceWork: "Aliens (1986)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 0, 1024, 895], alphaBounds: [57, 55, 944, 828],
        rootX: 610.5, rootY: 826, supports: [[437, 825], [784, 826]], cutEdgeAlphaMax: 1,
        pixelSha256: "ad20ff8ab0c75c6298faec87486afa15ec4bd4f456a986b4cba9ea902139b097" }
    ]
  },
  {
    fighterId: "runner", profileId: "castes-film_runner_alien3_1992",
    path: "/assets/openai/xeno-trials-v262/signal/guardians-v262.png",
    sha256: "74e91ed969b57bea4642f995b8aaadebf1ea6d23b48b044a64c9c05db4c4aee9",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 496,
    transparentFraction: 0.6747830708821615, lowAlphaMassFraction: 0.0015170740685050618,
    referenceSource: { path: "/assets/user/castes-v87/film_runner_alien3_1992.png", sha256: "f117c7ad0e6da9a02d3a4ce315066d75acfd67a909620f560ff6cd8c3d7b64b3", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Alien 3 (1992)",
    editionQualification: "High guard adapted from the user-supplied V87 runner sprite in this project.",
    referenceWork: "Alien 3 (1992)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 895, 1024, 641], alphaBounds: [55, 86, 949, 583],
        rootX: 562, rootY: 582, supports: [[242, 582], [550, 580], [894, 580]], cutEdgeAlphaMax: 1,
        pixelSha256: "2cd11ee3520e79c4f8c071bb1e52ac669fd4fbf9c58a393f1360e55baef3b088" }
    ]
  },
  {
    fighterId: "queen", profileId: "castes-film_queen_aliens_1986",
    path: "/assets/openai/xeno-trials-v262/signal/guardians-2-v262.png",
    sha256: "dcbd8805e530318444efe93fc29c0b66d65954190f05c31ba5531bc3e54768c4",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 677,
    transparentFraction: 0.7213471730550131, lowAlphaMassFraction: 0.0019581325867132375,
    referenceSource: { path: "/assets/user/castes-v87/film_queen_aliens_1986.png", sha256: "985abf27db63400d8a6a68101bfaa7dde3335da0e8986ea85c409ab30da5e991", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens (1986)",
    editionQualification: "High guard adapted from the user-supplied V87 queen sprite in this project.",
    referenceWork: "Aliens (1986)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 0, 1024, 790], alphaBounds: [80, 67, 946, 745],
        rootX: 562, rootY: 744, supports: [[323, 744], [801, 744]], cutEdgeAlphaMax: 0,
        pixelSha256: "dbbcfd41ebb7894cfccc90d442b3f5a88342244995f551e6a857ee02d20104f8" }
    ]
  },
  {
    fighterId: "ravager", profileId: "castes-game_avp_extinction_ravager",
    path: "/assets/openai/xeno-trials-v262/signal/guardians-2-v262.png",
    sha256: "dcbd8805e530318444efe93fc29c0b66d65954190f05c31ba5531bc3e54768c4",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 637,
    transparentFraction: 0.7213471730550131, lowAlphaMassFraction: 0.0019581325867132375,
    referenceSource: { path: "/assets/user/castes-v87/game_avp_extinction_ravager.png", sha256: "7e2d1e236ef7de411c5458aee40520951c2c6dec2dc932a21164eea087738cbe", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens versus Predator: Extinction (2003)",
    editionQualification: "High guard adapted from the user-supplied V87 ravager sprite in this project.",
    referenceWork: "Aliens versus Predator: Extinction (2003)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 790, 1024, 746], alphaBounds: [47, 44, 929, 683],
        rootX: 606.5, rootY: 681, supports: [[452, 681], [761, 681]], cutEdgeAlphaMax: 0,
        pixelSha256: "1a90c19bb96e906653ec58bb612dabc4669407a628ce9f46d9630d2b71e8f056" }
    ]
  },
  {
    fighterId: "spitter", profileId: "castes-game_acm_spitter",
    path: "/assets/openai/xeno-trials-v262/signal/hunters-v262.png",
    sha256: "5c08383b4d297b7220e591ce4851521d88e9913b502de4f2359a44bb9c408111",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 384,
    transparentFraction: 0.7273267110188802, lowAlphaMassFraction: 0.0029453297802253153,
    referenceSource: { path: "/assets/user/castes-v87/game_acm_spitter.png", sha256: "c281ad7c020999e2796af1c904be45c028bd8643e45bfc45b93edaf5ba4642c7", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens: Colonial Marines (2013)",
    editionQualification: "High guard adapted from the supplied V87 spitter project sprite with its yellow cranial panels and double crescent tail.",
    referenceWork: "Aliens: Colonial Marines (2013)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 0, 768, 512], alphaBounds: [147, 68, 672, 453],
        rootX: 420, rootY: 452, supports: [[260, 452], [580, 452]], cutEdgeAlphaMax: 1,
        pixelSha256: "43b362fc3b19fe089b7a0d874d2ff05c105068d94fecc29a3d052269e23b0e10" }
    ]
  },
  {
    fighterId: "prowler", profileId: "castes-game_afe_prowler",
    path: "/assets/openai/xeno-trials-v262/signal/hunters-v262.png",
    sha256: "5c08383b4d297b7220e591ce4851521d88e9913b502de4f2359a44bb9c408111",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 366,
    transparentFraction: 0.7273267110188802, lowAlphaMassFraction: 0.0029453297802253153,
    referenceSource: { path: "/assets/user/castes-v87/game_afe_prowler.png", sha256: "48edd1af2710048a065433b9e2c8dc20a03b05bc0a46a47394704f3a0c8bd544", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens: Fireteam Elite (2021)",
    editionQualification: "High guard adapted from the supplied V87 prowler project sprite with its black chitin, red cranial shell, shoulder plates and curled red tail.",
    referenceWork: "Aliens: Fireteam Elite (2021)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [768, 0, 768, 512], alphaBounds: [75, 85, 601, 453],
        rootX: 360, rootY: 451, supports: [[212, 451], [508, 451]], cutEdgeAlphaMax: 1,
        pixelSha256: "ba527fb6259c361136152d1cb73d3513edb915c74676a1b7fecb8698099fd637" }
    ]
  },
  {
    fighterId: "crusher-acm", profileId: "castes-game_acm_crusher",
    path: "/assets/openai/xeno-trials-v262/signal/hunters-v262.png",
    sha256: "5c08383b4d297b7220e591ce4851521d88e9913b502de4f2359a44bb9c408111",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 377,
    transparentFraction: 0.7273267110188802, lowAlphaMassFraction: 0.0029453297802253153,
    referenceSource: { path: "/assets/user/castes-v87/game_acm_crusher.png", sha256: "eca7855c29455b87bf9fc4e26afe2ab07adbd3ff4afa2c5ffb36dc6b4ebc2baa", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens: Colonial Marines (2013)",
    editionQualification: "High guard adapted from the supplied V87 crusher-acm project sprite with its broad silver armored shield, paired dorsal tubes and thick grey tail.",
    referenceWork: "Aliens: Colonial Marines (2013)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 512, 768, 512], alphaBounds: [108, 54, 692, 432],
        rootX: 448, rootY: 431, supports: [[314, 431], [582, 430]], cutEdgeAlphaMax: 1,
        pixelSha256: "c83bfc5bc57b47d037b1d962b32038f291695f87c570c36fbc83ac21b2099b59" }
    ]
  },
  {
    fighterId: "burster", profileId: "castes-game_afe_burster",
    path: "/assets/openai/xeno-trials-v262/signal/hunters-v262.png",
    sha256: "5c08383b4d297b7220e591ce4851521d88e9913b502de4f2359a44bb9c408111",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 361,
    transparentFraction: 0.7273267110188802, lowAlphaMassFraction: 0.0029453297802253153,
    referenceSource: { path: "/assets/user/castes-v87/game_afe_burster.png", sha256: "b2db2418502099d9f2551434cf207ef72fe0a09dc68914fbc85e18705720ce13", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens: Fireteam Elite (2021)",
    editionQualification: "High guard adapted from the supplied V87 burster project sprite with its bronze frame, green blisters and long bladed tail.",
    referenceWork: "Aliens: Fireteam Elite (2021)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [768, 512, 768, 512], alphaBounds: [88, 69, 612, 432],
        rootX: 359, rootY: 430, supports: [[208, 430], [510, 429]], cutEdgeAlphaMax: 1,
        pixelSha256: "344cafce18ce0ecfc6a454fadc0fb94215d269e5e5d17ddae000d2a0f66f63a9" }
    ]
  },
  {
    fighterId: "synth-trooper", profileId: "pose-v94-afe-synth-trooper",
    path: "/assets/openai/xeno-trials-v262/signal/synth-v262.png",
    sha256: "60e3ad9cfc3379ea82eafbb8c277fe276fe81f608353ac5d5c6a7015cdf441a2",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: -1, statureHeight: 818,
    transparentFraction: 0.674035390218099, lowAlphaMassFraction: 0.0010567203335655492,
    referenceSource: { path: "/assets/openai/sprites/static-enemy-v94/game-afe-synth-trooper.png", sha256: "524e20c5f99303a243baaa8e2e763f22e2bb983decc24d34e90ebb89c1260338", width: 1024, height: 1536, rect: [0, 0, 1024, 1536], facing: -1 },
    edition: "Aliens: Fireteam Elite (2021)",
    editionQualification: "Closed vertical two-hand guard and dark woven upper sleeves adapted from the existing project neutral sprite in left-facing profile.",
    referenceWork: "Aliens: Fireteam Elite (2021)",
    referenceUrls: [],
    sourceKind: "franchise-project-pose-adaptation", sourceStatus: "generated-pose-adaptation-of-current-neutral",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 0, 512, 1024], alphaBounds: [94, 135, 437, 955],
        rootX: 246, rootY: 953, supports: [[138, 953], [354, 953]], cutEdgeAlphaMax: 1,
        pixelSha256: "152ab9eec4f918a9cb3c4df8a8cd005de4975f41f30644f9857f5c911d514ba1" }
    ]
  },
  {
    fighterId: "synth-guard", profileId: "pose-v94-afe-synth-guard",
    path: "/assets/openai/xeno-trials-v262/signal/synth-v262.png",
    sha256: "60e3ad9cfc3379ea82eafbb8c277fe276fe81f608353ac5d5c6a7015cdf441a2",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: -1, statureHeight: 820,
    transparentFraction: 0.674035390218099, lowAlphaMassFraction: 0.0010567203335655492,
    referenceSource: { path: "/assets/openai/sprites/static-enemy-v94/game-afe-synth-guard.png", sha256: "b0d36997b4ea3ddc7816bd1738b89de239fc441707611de8cbcf6333d6523c05", width: 1024, height: 1536, rect: [0, 0, 1024, 1536], facing: -1 },
    edition: "Aliens: Fireteam Elite (2021)",
    editionQualification: "Crossed bracers on the heavier white armoured shell adapted from the existing project neutral sprite in left-facing profile.",
    referenceWork: "Aliens: Fireteam Elite (2021)",
    referenceUrls: [],
    sourceKind: "franchise-project-pose-adaptation", sourceStatus: "generated-pose-adaptation-of-current-neutral",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [512, 0, 512, 1024], alphaBounds: [62, 134, 430, 956],
        rootX: 241, rootY: 954, supports: [[118, 954], [364, 954]], cutEdgeAlphaMax: 1,
        pixelSha256: "ed9775622bc4842d76cd681f56726dd2720255de250273631ebb278c0b3981e1" }
    ]
  },
  {
    fighterId: "import-game-afe-synth-warden", profileId: "pose-v106-import-game-afe-synth-warden",
    path: "/assets/openai/xeno-trials-v262/signal/synth-v262.png",
    sha256: "60e3ad9cfc3379ea82eafbb8c277fe276fe81f608353ac5d5c6a7015cdf441a2",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: -1, statureHeight: 824,
    transparentFraction: 0.674035390218099, lowAlphaMassFraction: 0.0010567203335655492,
    referenceSource: { path: "/assets/openai/sprites/static-game-v106/game-afe-synth-warden.png", sha256: "019e4e3a3c1c184b8ded522ce17d129ba844965abbfbcb62d61d0f7598d9462e", width: 1024, height: 1536, rect: [0, 0, 1024, 1536], facing: -1 },
    edition: "Aliens: Fireteam Elite (2021)",
    editionQualification: "Open gloves with the black cap and the compact pack adapted from the existing project neutral sprite in left-facing profile.",
    referenceWork: "Aliens: Fireteam Elite (2021)",
    referenceUrls: [],
    sourceKind: "franchise-project-pose-adaptation", sourceStatus: "generated-pose-adaptation-of-current-neutral",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [1024, 0, 512, 1024], alphaBounds: [70, 129, 418, 955],
        rootX: 230, rootY: 953, supports: [[120, 953], [340, 953]], cutEdgeAlphaMax: 0,
        pixelSha256: "2020bc1b3374fb2caafe561498af2a21c6dcdd8290e2223fc7a01ece45315f80" }
    ]
  },
  {
    fighterId: "chrysalis", profileId: "castes-game_avp_capcom_chrysalis",
    path: "/assets/openai/xeno-trials-v262/signal/veterans-v262.png",
    sha256: "fee6fb4309dd889292594c64a2cad1151c823c721a8f12b105ac4a61ce056062",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 649,
    transparentFraction: 0.6959355672200521, lowAlphaMassFraction: 0.0027550328493482143,
    referenceSource: { path: "/assets/openai/sprites/static-enemy-v93/game_avp_capcom_chrysalis.png", sha256: "616aeca6329e615cd42be6324d50de450d22b62d8950c7891acaf56e4a70abb7", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1 },
    referenceOriginal: { path: "/assets/user/castes-v87/game_avp_capcom_chrysalis.png", sha256: "adfbb16a1a28996d4e0668b8be5c9ed66e105bd5f8e43f0e226b1deea1e46a8b" },
    edition: "Alien vs. Predator — Capcom (1994)",
    editionQualification: "A high guard adapted from the supplied V87 chrysalis illustration. The reference texture identifies the corresponding neutral model.",
    referenceWork: "Alien vs. Predator — Capcom (1994)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 0, 1024, 768], alphaBounds: [73, 62, 945, 713],
        rootX: 581.5, rootY: 711, supports: [[398, 711], [765, 711]], cutEdgeAlphaMax: 1,
        pixelSha256: "2de0d00072804eec61d576626d4d5a80462bca5eaafba51712feb6c0749788cb" }
    ]
  },
  {
    fighterId: "smasher", profileId: "castes-game_avp_capcom_smasher",
    path: "/assets/openai/xeno-trials-v262/signal/veterans-v262.png",
    sha256: "fee6fb4309dd889292594c64a2cad1151c823c721a8f12b105ac4a61ce056062",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 611,
    transparentFraction: 0.6959355672200521, lowAlphaMassFraction: 0.0027550328493482143,
    referenceSource: { path: "/assets/openai/sprites/static-enemy-v92/game_avp_capcom_smasher.png", sha256: "0efaa9b6afe6f817567725d7aae0b57c15093d1f68a8e480bb34ede566c7dee8", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1 },
    referenceOriginal: { path: "/assets/user/castes-v87/game_avp_capcom_smasher.png", sha256: "962806005136e2b82b1741cc77b4d9938886092dbd2c05fc2c45e7b5521bc96e" },
    edition: "Alien vs. Predator — Capcom (1994)",
    editionQualification: "A high guard adapted from the supplied V87 smasher illustration. The reference texture identifies the corresponding neutral model.",
    referenceWork: "Alien vs. Predator — Capcom (1994)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 768, 1024, 768], alphaBounds: [60, 66, 918, 679],
        rootX: 639.5, rootY: 677, supports: [[472, 677], [807, 677]], cutEdgeAlphaMax: 1,
        pixelSha256: "c730b5556964f6e8e2ad8af8042b880bbfb27d22b63e896176b8b40e96382337" }
    ]
  },
  {
    fighterId: "mire-v210-praetorian-avp", profileId: "design-v210-praetorian-avp",
    path: "/assets/openai/xeno-trials-v262/signal/veterans-2-v262.png",
    sha256: "9f55680b8179e62b876cb4b92fa6691df2b1b37bc0d7456d6fc9079fb90f2978",
    sourceWidth: 1254, sourceHeight: 1254, sourceFacing: 1, statureHeight: 1122,
    transparentFraction: 0.6558737717136105, lowAlphaMassFraction: 0.0007163271498164676,
    referenceSource: { path: "/assets/openai/xeno-trials-v210/research/guard-plates.png", sha256: "be30e31d315fe6fd7bd96c25fa1777b381aed5c56ab8659586988a886e4165ea", width: 1261, height: 1247, rect: [34, 23, 462, 536], facing: 1 },
    edition: "MIRE · Interprétation originale",
    editionQualification: "A high guard adapted from the V261 MIRE sentinel. V210 identifies the original project model.",
    referenceWork: "MIRE · Interprétation originale",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "guard", action: null, phase: null, sourceRect: [0, 0, 1254, 1254], alphaBounds: [123, 63, 1100, 1187],
        rootX: 640.5, rootY: 1185, supports: [[248, 1185], [1033, 1180]], cutEdgeAlphaMax: 1,
        pixelSha256: "85556c1a68b0e4804be804e8c06c28d4b179ae7e02fd7743eb98158d29172767" }
    ]
  },
  {
    fighterId: "drive-v123-creature-resurrection-newborn-v2", profileId: "pose-v123-drive-creature-resurrection-newborn-v2",
    path: "/assets/openai/xeno-trials-v262/signal/newborn-v262.png",
    sha256: "b17d891ea9a8cc85bec18cdfd59a79f8c369ebb939f17a2263af4b093ec77bef",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 620,
    transparentFraction: 0.8052120208740234, lowAlphaMassFraction: 0.0020080366843741033,
    referenceSource: { path: "/assets/user/drive-v123/enemies/creature-resurrection-newborn-v2.png", sha256: "60350fb7a6097a4986dea51b2b4211d6cddac065dc4df8753e22af3a244eb3fd", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Alien Resurrection (1997)",
    editionQualification: "V123 Altered Newborn low sweep adapted from the supplied project sprite and V260 reference poses.",
    referenceWork: "Alien Resurrection (1997)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "low", phase: "windup", sourceRect: [0, 0, 384, 1024], alphaBounds: [52, 302, 352, 766],
        rootX: 238.5, rootY: 764, supports: [[186, 764], [291, 761]], cutEdgeAlphaMax: 1,
        pixelSha256: "a4174b093c45cd5ab4cabba75932a3e863d62ae495a8b1ee3b7bdd64bb33a6ba" },
      { kind: "pose", action: "low", phase: "contact", sourceRect: [384, 0, 748, 1024], alphaBounds: [33, 349, 725, 766],
        rootX: 282.5, rootY: 764, supports: [[96, 762], [469, 764]], cutEdgeAlphaMax: 1,
        pixelSha256: "9d1601ce36a0bffeb6cd164f324873e0928f41c3811b382071d533ef94802fae" },
      { kind: "pose", action: "low", phase: "recovery", sourceRect: [1132, 0, 404, 1024], alphaBounds: [28, 286, 351, 767],
        rootX: 209.5, rootY: 764, supports: [[161, 764], [258, 762]], cutEdgeAlphaMax: 1,
        pixelSha256: "5eed66f65f5c83f1b7a6490573ccd03941ae1b66f1c1e10e5493cd41544b90f0" }
    ]
  },
  {
    fighterId: "warrior", profileId: "castes-film_warrior_aliens_1986",
    path: "/assets/openai/xeno-trials-v262/signal/riposte-v262.png",
    sha256: "9ad58f70d52c96a8b6ff27d6239ac4c66f8022f19130e852aa9927221793a6ae",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 638,
    transparentFraction: 0.8109639485677084, lowAlphaMassFraction: 0.0015970070979131942,
    referenceSource: { path: "/assets/user/castes-v87/film_warrior_aliens_1986.png", sha256: "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens (1986)",
    editionQualification: "anti-air windup adapted from the user-supplied V87 warrior sprite in this project.",
    referenceWork: "Aliens (1986)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "anti-air", phase: "windup", sourceRect: [0, 0, 1024, 768], alphaBounds: [156, 231, 889, 692],
        rootX: 548, rootY: 690, supports: [[406, 690], [690, 690]], cutEdgeAlphaMax: 0,
        pixelSha256: "3a8c1701e5a22d8613599d3c434b7a0109689e9c50450567854ef48c69459b2b" },
      { kind: "pose", action: "anti-air", phase: "recovery", sourceRect: [0, 768, 1024, 768], alphaBounds: [125, 51, 801, 691],
        rootX: 564, rootY: 689, supports: [[413, 689], [715, 689]], cutEdgeAlphaMax: 1,
        pixelSha256: "3a4fd1b40582dd8214b4dab641584a1c5c92e7750d6eaef6219cec058eeb5365" }
    ]
  },
  {
    fighterId: "grid", profileId: "castes-film_grid_avp_2004",
    path: "/assets/openai/xeno-trials-v262/signal/riposte-2-v262.png",
    sha256: "12301b25e7c960d593c272a4deded930af42273e84b0ccb93197738b1ad22d32",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 637,
    transparentFraction: 0.7898337046305338, lowAlphaMassFraction: 0.001775558684025269,
    referenceSource: { path: "/assets/user/castes-v87/film_grid_avp_2004.png", sha256: "49d756a01928adb1c3fa787d47efbb158da988699fd9d0008bf9a723a7002a74", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Alien vs. Predator (2004)",
    editionQualification: "light windup adapted from the user-supplied V87 grid sprite in this project.",
    referenceWork: "Alien vs. Predator (2004)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "light", phase: "windup", sourceRect: [0, 0, 1024, 768], alphaBounds: [162, 76, 749, 716],
        rootX: 557, rootY: 713, supports: [[404, 713], [710, 711]], cutEdgeAlphaMax: 0,
        pixelSha256: "193930c53b38d78f1a30f27272e02e686cdc68c6bebcb2e2f8d8b7dab666be53" },
      { kind: "pose", action: "light", phase: "contact", sourceRect: [0, 768, 1024, 768], alphaBounds: [73, 84, 971, 680],
        rootX: 500, rootY: 679, supports: [[279, 679], [721, 677]], cutEdgeAlphaMax: 0,
        pixelSha256: "078ccc286f50800c3991f7807787a7eae0b74c81577429d6b355c01c7f937248" }
    ]
  },
  {
    fighterId: "spitter", profileId: "castes-game_acm_spitter",
    path: "/assets/openai/xeno-trials-v262/signal/reflex-v262.png",
    sha256: "0d0b5c29129ca021edd0fe61452eb924798b9bb07575c096e2327d1d67c7bbd7",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 358,
    transparentFraction: 0.736670176188151, lowAlphaMassFraction: 0.0042136928653206535,
    referenceSource: { path: "/assets/user/castes-v87/game_acm_spitter.png", sha256: "c281ad7c020999e2796af1c904be45c028bd8643e45bfc45b93edaf5ba4642c7", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens: Colonial Marines (2013)",
    editionQualification: "Rising swipe windup adapted from the supplied V87 spitter project sprite with its yellow cranial panels and double crescent tail.",
    referenceWork: "Aliens: Colonial Marines (2013)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "anti-air", phase: "windup", sourceRect: [0, 0, 768, 512], alphaBounds: [111, 125, 682, 438],
        rootX: 468, rootY: 437, supports: [[378, 437], [558, 437]], cutEdgeAlphaMax: 1,
        pixelSha256: "fe3cb758ff3bbe5b10b59a5e24d3df0e6b6aa8aecfc14eeac9069197200ff35b" },
      { kind: "pose", action: "anti-air", phase: "recovery", sourceRect: [768, 0, 768, 512], alphaBounds: [54, 79, 684, 438],
        rootX: 422, rootY: 437, supports: [[308, 437], [536, 437]], cutEdgeAlphaMax: 1,
        pixelSha256: "bdf686495dca45cbb3b1c19d8c2dc58e620c1faa95a2e53f26ac7c96c987a46a" }
    ]
  },
  {
    fighterId: "prowler", profileId: "castes-game_afe_prowler",
    path: "/assets/openai/xeno-trials-v262/signal/reflex-v262.png",
    sha256: "0d0b5c29129ca021edd0fe61452eb924798b9bb07575c096e2327d1d67c7bbd7",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 338,
    transparentFraction: 0.736670176188151, lowAlphaMassFraction: 0.0042136928653206535,
    referenceSource: { path: "/assets/user/castes-v87/game_afe_prowler.png", sha256: "48edd1af2710048a065433b9e2c8dc20a03b05bc0a46a47394704f3a0c8bd544", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens: Fireteam Elite (2021)",
    editionQualification: "Rising swipe windup adapted from the supplied V87 prowler project sprite with its black chitin, red cranial shell, shoulder plates and curled red tail.",
    referenceWork: "Aliens: Fireteam Elite (2021)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "anti-air", phase: "windup", sourceRect: [0, 512, 768, 512], alphaBounds: [133, 80, 653, 413],
        rootX: 397, rootY: 411, supports: [[201, 411], [593, 410]], cutEdgeAlphaMax: 1,
        pixelSha256: "79ea9ebb5f18e607132449be54938270b8258fa71e0b32743e2cb2630b4db6a8" },
      { kind: "pose", action: "anti-air", phase: "recovery", sourceRect: [768, 512, 768, 512], alphaBounds: [74, 74, 683, 414],
        rootX: 326, rootY: 412, supports: [[188, 412], [464, 411]], cutEdgeAlphaMax: 1,
        pixelSha256: "c5c59e65650448b293dd74ccc384b9adee63becd57a01cb8eb75cb67541bbe0a" }
    ]
  },
  {
    fighterId: "import-game-dd-wy-commando", profileId: "pose-v106-import-game-dd-wy-commando",
    path: "/assets/openai/xeno-trials-v262/signal/commando-v262.png",
    sha256: "e4d7217726e3d2508c6efa84efc8a3c924fb8cc6570d665254a541d04a2fb62b",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: -1, statureHeight: 896,
    transparentFraction: 0.737884521484375, lowAlphaMassFraction: 0.0005195501441136318,
    referenceSource: { path: "/assets/openai/sprites/static-game-v106/game-dd-wy-commando.png", sha256: "1bcafd4c6b5e06611d0184c317f76422749d43e4b97a14f39316eef3eca3c012", width: 1024, height: 1536, rect: [0, 0, 1024, 1536], facing: -1 },
    edition: "Aliens: Dark Descent (2023)",
    editionQualification: "Exact current registered work/source; existing project adaptation, no canon1:1 certification.",
    referenceWork: "Aliens: Dark Descent (2023) — Weyland-Yutani Commando production concept, existing project adaptation",
    referenceUrls: ["https://www.raymondsebastien.com/projects/JvgEP0"],
    sourceKind: "franchise-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "anti-air", phase: "windup", sourceRect: [0, 0, 768, 1024], alphaBounds: [140, 226, 677, 960],
        rootX: 402, rootY: 958, supports: [[210, 958], [594, 958]], cutEdgeAlphaMax: 1,
        pixelSha256: "304634caad5b2c182ac1676eaeac7ae37951ec9b9022bccf9ae0ebc9b4daa0a5" },
      { kind: "pose", action: "anti-air", phase: "recovery", sourceRect: [768, 0, 768, 1024], alphaBounds: [116, 63, 597, 961],
        rootX: 335, rootY: 959, supports: [[177, 959], [493, 959]], cutEdgeAlphaMax: 0,
        pixelSha256: "484ce5b032e25a48721e8b32c7a68227d6be45a80fcb1a8c080a4c2b24645463" }
    ]
  },
  {
    fighterId: "mire-v209-blight", profileId: "castes-game_pathogen_blight",
    path: "/assets/openai/xeno-trials-v262/signal/blight-v262.png",
    sha256: "9817ba6708dbf6612fef09dbe70d84222d7f37784eeeb6fe9a23da27ac006d24",
    sourceWidth: 1536, sourceHeight: 1024, sourceFacing: 1, statureHeight: 539,
    transparentFraction: 0.8005034128824869, lowAlphaMassFraction: 0.0009049649719604466,
    referenceSource: { path: "/assets/user/castes-v87/game_pathogen_blight.png", sha256: "0a8080a14a63f942bea16b811e0d3050e37c2b71fc89a9d57e75955da66d9a3f", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1, textureWidth: 1536, textureHeight: 1024 },
    edition: "Aliens: Fireteam Elite — Pathogen (2022)",
    editionQualification: "V87 user-supplied Blight and the V248 low contact pose. Crouched, with the far claw drawn beneath the lowered jaw.",
    referenceWork: "Aliens: Fireteam Elite — Pathogen (2022)",
    referenceUrls: ["https://www.aliensfireteamelite.com/en/community/pathogen-deep-dive-an-exhilarating-new-story/", "https://www.aliensfireteamelite.com/images/uploads/2667899f22dfb1fad4d7924488543e91.jpg"],
    sourceKind: "franchise-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    continuityAtlas: "/assets/openai/xeno-trials-v248/xeno/blight-heavy-low-contact-atlas-v248.png", continuityStature: 463,
    cells: [
      { kind: "pose", action: "low", phase: "windup", sourceRect: [0, 0, 1536, 512], alphaBounds: [355, 157, 1121, 447],
        rootX: 713, rootY: 445, supports: [[622, 438], [804, 445]], cutEdgeAlphaMax: 1,
        pixelSha256: "fedf05afe3eccfd97eca3e24d266df2c0cd583f98bc1aa6c78e7926e9cc24114" },
      { kind: "pose", action: "low", phase: "recovery", sourceRect: [0, 512, 1536, 512], alphaBounds: [356, 12, 1145, 425],
        rootX: 714.5, rootY: 423, supports: [[623, 416], [806, 423]], cutEdgeAlphaMax: 1,
        pixelSha256: "b1d653baf5a37bb0dcae5fb5088cb94dcc9274d95dcfe65d24808dd682183253" }
    ]
  },
  {
    fighterId: "mire-v210-scorched", profileId: "design-v210-scorched",
    path: "/assets/openai/xeno-trials-v262/signal/vector-v262.png",
    sha256: "38cb502c4b403a132b04f111a6eaf5d317366d38b734695b34bb862441de5f19",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 740,
    transparentFraction: 0.6971162160237631, lowAlphaMassFraction: 0.0015558048158722595,
    referenceSource: { path: "/assets/openai/xeno-trials-v243/retries/scorched-presentations-guard-v243.png", sha256: "cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab", width: 631, height: 600, rect: [0, 0, 631, 600], facing: 1, textureWidth: 1262, textureHeight: 1246 },
    referenceContactV249: { path: "/assets/openai/xeno-trials-v249/retries/scorched-low-heavy-evade-atlas-v249.png", sha256: "dfb0f523f78055091e3baea20c1921773d74707d45a0ee475b055f21c11bf10b", rect: [0, 512, 768, 512] },
    edition: "Alien: Romulus (2024)",
    editionQualification: "Heavy lunge adapted from the V243 MIRE Scorched project model and its V249 heavy contact pose.",
    referenceWork: "Alien: Romulus (2024)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "heavy", phase: "windup", sourceRect: [0, 0, 1024, 768], alphaBounds: [43, 65, 937, 721],
        rootX: 622, rootY: 719, supports: [[452, 719], [792, 715]], cutEdgeAlphaMax: 1,
        pixelSha256: "d8e709ce29cf617208108f0f8c7f94d3e77a25b5285e353e84fbb0a0da8f582b" },
      { kind: "pose", action: "heavy", phase: "recovery", sourceRect: [0, 768, 1024, 768], alphaBounds: [27, 74, 989, 702],
        rootX: 568, rootY: 700, supports: [[324, 700], [812, 698]], cutEdgeAlphaMax: 1,
        pixelSha256: "16b37b44e65d00a744d37b35cc1bb96c61a8f559283eb5a8dabaf7ba6e57d219" }
    ]
  },
  {
    fighterId: "mire-v210-predalien-avpr", profileId: "design-v210-predalien-avpr",
    path: "/assets/openai/xeno-trials-v262/signal/vector-2-v262.png",
    sha256: "521fd596900015ba918e99c4a1fb3d550d49b8acea8c5b866c7d6c7863d75244",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 730,
    transparentFraction: 0.6512413024902344, lowAlphaMassFraction: 0.0012561183392406487,
    referenceSource: { path: "/assets/openai/xeno-trials-v231/predalien-avpr-neutral.png", sha256: "dc9dec47f5dccd1c1a42f4390b9cf050ee8b80043f43bed89d77c43f28bab792", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1 },
    referenceContactV249: { path: "/assets/openai/xeno-trials-v249/retries/predalien-avpr-low-light-aa-atlas-v249.png", sha256: "e40bfafffc8c0cde864be5d779ea0850d2fd14d4479efadea5ebc22b9a98c257", rect: [0, 437, 768, 587] },
    edition: "Aliens vs. Predator: Requiem (2007)",
    editionQualification: "Claw movement adapted from the V231 MIRE Predalien project model and its V249 light contact pose.",
    referenceWork: "Aliens vs. Predator: Requiem (2007)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "light", phase: "windup", sourceRect: [0, 0, 1024, 768], alphaBounds: [69, 35, 862, 741],
        rootX: 551.5, rootY: 740, supports: [[338, 740], [765, 739]], cutEdgeAlphaMax: 1,
        pixelSha256: "20c8134d665c72eb3d157c0430a49bfd1a805beefaae901275f2550e3e96fc87" },
      { kind: "pose", action: "light", phase: "recovery", sourceRect: [0, 768, 1024, 768], alphaBounds: [64, 102, 921, 738],
        rootX: 507.5, rootY: 737, supports: [[252, 736], [763, 737]], cutEdgeAlphaMax: 1,
        pixelSha256: "e041cfdb28e935fa50a46ebe9bc5d402c6fd2493303d90eac61371406e0d3a1c" }
    ]
  },
  {
    fighterId: "mire-v210-predalien-avpr", profileId: "design-v210-predalien-avpr",
    path: "/assets/openai/xeno-trials-v262/signal/vector-3-v262.png",
    sha256: "5cdbe8bc0ec723ea4d1940ff236f828b3a4922d2e0b5281bdcfde423e07cb4fb",
    sourceWidth: 1024, sourceHeight: 1536, sourceFacing: 1, statureHeight: 750,
    transparentFraction: 0.6570326487223307, lowAlphaMassFraction: 0.0014633943184851653,
    referenceSource: { path: "/assets/openai/xeno-trials-v231/predalien-avpr-neutral.png", sha256: "dc9dec47f5dccd1c1a42f4390b9cf050ee8b80043f43bed89d77c43f28bab792", width: 1536, height: 1024, rect: [0, 0, 1536, 1024], facing: 1 },
    referenceContactV249: { path: "/assets/openai/xeno-trials-v249/retries/predalien-avpr-low-light-aa-atlas-v249.png", sha256: "e40bfafffc8c0cde864be5d779ea0850d2fd14d4479efadea5ebc22b9a98c257", rect: [768, 437, 768, 587] },
    edition: "Aliens vs. Predator: Requiem (2007)",
    editionQualification: "Claw movement adapted from the V231 MIRE Predalien project model and its V249 anti-air contact pose.",
    referenceWork: "Aliens vs. Predator: Requiem (2007)",
    referenceUrls: [],
    sourceKind: "user-provided-project-pose-adaptation", sourceStatus: "source-qualified-project-adaptation",
    cells: [
      { kind: "pose", action: "anti-air", phase: "windup", sourceRect: [0, 0, 1024, 671], alphaBounds: [63, 86, 891, 635],
        rootX: 598, rootY: 634, supports: [[447, 634], [749, 628]], cutEdgeAlphaMax: 1,
        pixelSha256: "996eb4b940fc1e757f34b40972c3fe3940bc2fba068aecede04529b1419a24e4" },
      { kind: "pose", action: "anti-air", phase: "recovery", sourceRect: [0, 671, 1024, 865], alphaBounds: [58, 42, 904, 809],
        rootX: 642, rootY: 807, supports: [[441, 807], [843, 804]], cutEdgeAlphaMax: 1,
        pixelSha256: "bbfeff3bf2e59c0690406528e6a7f43deee56ffa14a58fd6dc71f517643d60d9" }
    ]
  }
];

const policy = { revision: 262, prefix: '/assets/openai/xeno-trials-v262/signal/',
  actions: ['light', 'heavy', 'low', 'anti-air'], passiveKinds: ['guard'] };

function admit({ cells, ...sheet }) {
  if (sheet.referenceOriginal) Object.freeze(sheet.referenceOriginal);
  if (sheet.referenceContactV249) {
    Object.freeze(sheet.referenceContactV249.rect);
    Object.freeze(sheet.referenceContactV249);
  }
  sheet.referenceUrls = Object.freeze(sheet.referenceUrls);
  return cells.map(cell => normalizeXenoTrialsPaintedFrameContractV241({
    ...sheet, ...cell, variant: null,
    id: ['v262', sheet.fighterId, cell.action || cell.kind, cell.phase].filter(Boolean).join('-'),
    visualRevision: 262, canonExact: false, alphaThreshold: 16, supportAlphaMin: 128,
    supports: Object.freeze(cell.supports.map(point => Object.freeze(point))),
    limitations: Object.freeze(['static-combat-keys', 'no-canon-one-to-one-certification'])
  }, policy)).filter(Boolean);
}

export const XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V262 = Object.freeze(sheets.flatMap(admit));
export const XENO_TRIALS_PAINTED_FRAMES_V262 = Object.freeze([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V262, ...XENO_TRIALS_PAINTED_FRAMES_V261
]);
export const XENO_TRIALS_PAINTED_ASSETS_V262 = Object.freeze([...new Set([
  ...XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V262.map(frame => frame.path), ...XENO_TRIALS_PAINTED_ASSETS_V261
])]);

const byFighter = new Map();
for (const frame of XENO_TRIALS_ADDITIONAL_PAINTED_FRAMES_V262) {
  if (!byFighter.has(frame.fighterId)) byFighter.set(frame.fighterId, []);
  byFighter.get(frame.fighterId).push(frame);
}
function admitted(fighter, art) {
  const rows = byFighter.get(fighter?.id);
  if (!rows || !art || fighter.variant != null) return null;
  const { profileId, referenceSource: source, referenceOriginal: original } = rows[0];
  // For a MIRE sheet the neutral art reports cell dimensions, not texture
  // dimensions. Pin the exact cell so editions sharing a PNG cannot alias.
  const rect = art.sourceRectV209 ?? [0, 0, art.sourceWidth, art.sourceHeight];
  if (profileId !== art.profileId || source.path !== art.path || source.facing !== art.sourceFacing
    || source.rect[2] !== art.sourceWidth || source.rect[3] !== art.sourceHeight
    || !Array.isArray(rect) || rect.length !== 4 || !source.rect.every((n, i) => rect[i] === n)
    || (art.sha256 !== undefined && art.sha256 !== source.sha256)
    || (original && (original.path !== art.originalPath
      || (art.sourceSha256 !== undefined && art.sourceSha256 !== original.sha256)))) return null;
  return rows;
}

export function getXenoTrialsPaintedEntriesV262(fighter, art) {
  const prior = getXenoTrialsPaintedEntriesV261(fighter, art);
  return admitted(fighter, art)?.concat(prior) ?? prior;
}
export function getXenoTrialsPaintedAssetsV262(fighter = null, art = null) {
  if (!fighter) return [...XENO_TRIALS_PAINTED_ASSETS_V262];
  return [...new Set(getXenoTrialsPaintedEntriesV262(fighter,
    art || getXenoTrialsArtV96(fighter.id, fighter.variant)).map(frame => frame.path))];
}

export function getXenoTrialsPaintedNativePoseV262(fighter, art, options = {}) {
  // The contact of each previously started attack stays on its original
  // sheet. Only sample an addition when its actual engine phase is active.
  if (fighter?.attack || fighter?.guard) {
    const frame = sampleXenoTrialsPaintedNativePoseV240(fighter, admitted(fighter, art), options);
    if (frame) return frame;
  }
  return getXenoTrialsPaintedNativePoseV261(fighter, art, options);
}

export function getXenoTrialsPaintedFighterEnvelopeV262(fighter, art, visibleHeight) {
  const previous = getXenoTrialsPaintedFighterEnvelopeV261(fighter, art, visibleHeight);
  const frames = admitted(fighter, art);
  if (!frames) return previous;
  const boxes = frames.map(frame => getXenoTrialsPaintedEnvelopeV261(frame, visibleHeight, fighter.facing)).filter(Boolean);
  if (previous) boxes.push(previous);
  return boxes.length ? { left: Math.min(...boxes.map(b => b.left)), right: Math.max(...boxes.map(b => b.right)),
    top: Math.max(...boxes.map(b => b.top)), bottom: Math.max(...boxes.map(b => b.bottom)) } : null;
}

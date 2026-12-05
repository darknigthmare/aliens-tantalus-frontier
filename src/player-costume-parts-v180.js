// Native RGBA bytes copied unchanged from image generation using photographs
// of screen-used costumes. Adaptations on Echo9; no source-character identity,
// armour/stat bonus or canonical 1:1 approval is inferred.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V180 = freeze({
  "fury-ripley": {
    "slug": "fury-ripley",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v180.fury-ripley.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV180:fury-ripley:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v180/fury-ripley/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "dda3965a207d89649ee39b6a0c17aedb822f8d46510e962e5c30625e4dbf13ca",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v180.fury-ripley.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV180:fury-ripley:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v180/fury-ripley/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "b5e2a93e80e951298e078e96dfd5ab930836cfbcadfe14b4c45782b81cbdee1a",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          967,
          52,
          1221,
          334
        ],
        "alphaBoundsThreshold": 128,
        "width": 254,
        "source": {
          "x": 964,
          "y": 49,
          "width": 260,
          "height": 288
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1019.672,
            "y": 173.647
          },
          "far": {
            "x": 1178.862,
            "y": 150.423
          },
          "waist": {
            "x": 1112.143,
            "y": 294.188
          }
        },
        "apertures": {
          "neck": {
            "x": 1109,
            "y": 70
          },
          "arm": {
            "x": 1008,
            "y": 163
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1224,
          "armPixels": 3265,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          50,
          383,
          290,
          669
        ],
        "alphaBoundsThreshold": 128,
        "width": 240,
        "source": {
          "x": 47,
          "y": 380,
          "width": 246,
          "height": 292
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 131.142,
            "y": 505.087
          },
          "far": {
            "x": 262.572,
            "y": 475.696
          },
          "waist": {
            "x": 166.572,
            "y": 628.304
          }
        },
        "apertures": {
          "neck": {
            "x": 198,
            "y": 418
          },
          "arm": {
            "x": 93,
            "y": 476
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1208,
          "armPixels": 2659,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          334,
          408,
          617,
          678
        ],
        "alphaBoundsThreshold": 128,
        "width": 283,
        "source": {
          "x": 331,
          "y": 405,
          "width": 289,
          "height": 276
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 411.182,
            "y": 540.711
          },
          "far": {
            "x": 572.897,
            "y": 502.958
          },
          "waist": {
            "x": 465.087,
            "y": 641.39
          }
        },
        "apertures": {
          "neck": {
            "x": 532,
            "y": 450
          },
          "arm": {
            "x": 407,
            "y": 528
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1063,
          "armPixels": 2577,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            699,
            376,
            863,
            695
          ],
          "alphaBoundsThreshold": 128,
          "width": 164,
          "source": {
            "x": 696,
            "y": 373,
            "width": 170,
            "height": 325
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 779.205,
            "y": 411.567
          },
          "distal": {
            "x": 780.402,
            "y": 637.202
          }
        },
        "fore": {
          "alphaBounds": [
            1015,
            385,
            1192,
            699
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 1012,
            "y": 382,
            "width": 183,
            "height": 320
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1093.088,
            "y": 439.301
          },
          "distal": {
            "x": 1141.243,
            "y": 650.601
          }
        },
        "grip": {
          "alphaBounds": [
            87,
            738,
            261,
            966
          ],
          "alphaBoundsThreshold": 128,
          "width": 174,
          "source": {
            "x": 84,
            "y": 735,
            "width": 180,
            "height": 234
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 153.337,
            "y": 768.536
          },
          "distal": {
            "x": 176.175,
            "y": 880.5
          }
        },
        "service": {
          "alphaBounds": [
            361,
            737,
            555,
            984
          ],
          "alphaBoundsThreshold": 128,
          "width": 194,
          "source": {
            "x": 358,
            "y": 734,
            "width": 200,
            "height": 253
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 452.232,
            "y": 770.071
          },
          "distal": {
            "x": 453.281,
            "y": 897.189
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            689,
            711,
            883,
            1014
          ],
          "alphaBoundsThreshold": 128,
          "width": 194,
          "source": {
            "x": 686,
            "y": 708,
            "width": 200,
            "height": 309
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 793.066,
            "y": 744.19
          },
          "distal": {
            "x": 767.37,
            "y": 964.75
          }
        },
        "fore": {
          "alphaBounds": [
            1024,
            726,
            1191,
            1007
          ],
          "alphaBoundsThreshold": 128,
          "width": 167,
          "source": {
            "x": 1021,
            "y": 723,
            "width": 173,
            "height": 287
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1118.173,
            "y": 769.565
          },
          "distal": {
            "x": 1093.06,
            "y": 966.701
          }
        },
        "grip": {
          "alphaBounds": [
            66,
            1022,
            240,
            1235
          ],
          "alphaBoundsThreshold": 128,
          "width": 174,
          "source": {
            "x": 63,
            "y": 1019,
            "width": 180,
            "height": 219
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 175.434,
            "y": 1053.323
          },
          "distal": {
            "x": 145.886,
            "y": 1170.264
          }
        },
        "service": {
          "alphaBounds": [
            368,
            1025,
            569,
            1252
          ],
          "alphaBoundsThreshold": 128,
          "width": 201,
          "source": {
            "x": 365,
            "y": 1022,
            "width": 207,
            "height": 233
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 483.518,
            "y": 1055.477
          },
          "distal": {
            "x": 473.121,
            "y": 1183.69
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          42,
          709,
          354,
          914
        ],
        "alphaBoundsThreshold": 128,
        "width": 312,
        "source": {
          "x": 39,
          "y": 706,
          "width": 318,
          "height": 211
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 198.0,
          "y": 797.431
        },
        "near": {
          "x": 110.249,
          "y": 868.445
        },
        "far": {
          "x": 305.249,
          "y": 864.425
        },
        "belt": {
          "x": 198.0,
          "y": 755.895
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            414,
            662,
            645,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 231,
          "source": {
            "x": 411,
            "y": 659,
            "width": 237,
            "height": 294
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 519.759,
            "y": 708.672
          },
          "distal": {
            "x": 555.939,
            "y": 913.573
          }
        },
        "lower": {
          "alphaBounds": [
            733,
            668,
            878,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 145,
          "source": {
            "x": 730,
            "y": 665,
            "width": 151,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 810.481,
            "y": 723.69
          },
          "distal": {
            "x": 802.733,
            "y": 920.314
          }
        },
        "boot": {
          "alphaBounds": [
            1000,
            831,
            1231,
            969
          ],
          "alphaBoundsThreshold": 128,
          "width": 231,
          "source": {
            "x": 997,
            "y": 828,
            "width": 237,
            "height": 144
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1068.099,
            "y": 908.625
          },
          "proximal": {
            "x": 1068.099,
            "y": 908.625
          },
          "sole": {
            "x": 1145,
            "y": 968
          },
          "distal": {
            "x": 1145,
            "y": 968
          },
          "heel": {
            "x": 1025.37,
            "y": 956.541
          },
          "toe": {
            "x": 1208.301,
            "y": 956.541
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            84,
            961,
            369,
            1226
          ],
          "alphaBoundsThreshold": 128,
          "width": 285,
          "source": {
            "x": 81,
            "y": 958,
            "width": 291,
            "height": 271
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 190.322,
            "y": 1009.787
          },
          "distal": {
            "x": 278.922,
            "y": 1194.954
          }
        },
        "lower": {
          "alphaBounds": [
            429,
            960,
            621,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 426,
            "y": 957,
            "width": 198,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 530.818,
            "y": 1015.691
          },
          "distal": {
            "x": 510.454,
            "y": 1203.927
          }
        },
        "boot": {
          "alphaBounds": [
            729,
            1073,
            974,
            1228
          ],
          "alphaBoundsThreshold": 128,
          "width": 245,
          "source": {
            "x": 726,
            "y": 1070,
            "width": 251,
            "height": 161
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 796.443,
            "y": 1158.362
          },
          "proximal": {
            "x": 796.443,
            "y": 1158.362
          },
          "sole": {
            "x": 889,
            "y": 1227
          },
          "distal": {
            "x": 889,
            "y": 1227
          },
          "heel": {
            "x": 755.152,
            "y": 1212.276
          },
          "toe": {
            "x": 950.601,
            "y": 1212.276
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          42,
          709,
          354,
          914
        ],
        "alphaBoundsThreshold": 128,
        "width": 312,
        "source": {
          "x": 39,
          "y": 706,
          "width": 318,
          "height": 211
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 198.0,
          "y": 797.431
        },
        "near": {
          "x": 110.249,
          "y": 868.445
        },
        "far": {
          "x": 305.249,
          "y": 864.425
        },
        "belt": {
          "x": 198.0,
          "y": 755.895
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            414,
            662,
            645,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 231,
          "source": {
            "x": 411,
            "y": 659,
            "width": 237,
            "height": 294
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 519.759,
            "y": 708.672
          },
          "distal": {
            "x": 555.939,
            "y": 913.573
          }
        },
        "lower": {
          "alphaBounds": [
            733,
            668,
            878,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 145,
          "source": {
            "x": 730,
            "y": 665,
            "width": 151,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 810.481,
            "y": 723.69
          },
          "distal": {
            "x": 802.733,
            "y": 920.314
          }
        },
        "boot": {
          "alphaBounds": [
            961,
            221,
            1211,
            361
          ],
          "alphaBoundsThreshold": 128,
          "width": 250,
          "source": {
            "x": 958,
            "y": 218,
            "width": 256,
            "height": 146
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1137.301,
            "y": 299.75
          },
          "proximal": {
            "x": 1137.301,
            "y": 299.75
          },
          "sole": {
            "x": 1055,
            "y": 360
          },
          "distal": {
            "x": 1055,
            "y": 360
          },
          "heel": {
            "x": 1183.543,
            "y": 348.361
          },
          "toe": {
            "x": 985.566,
            "y": 348.361
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            84,
            961,
            369,
            1226
          ],
          "alphaBoundsThreshold": 128,
          "width": 285,
          "source": {
            "x": 81,
            "y": 958,
            "width": 291,
            "height": 271
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 190.322,
            "y": 1009.787
          },
          "distal": {
            "x": 278.922,
            "y": 1194.954
          }
        },
        "lower": {
          "alphaBounds": [
            429,
            960,
            621,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 426,
            "y": 957,
            "width": 198,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 530.818,
            "y": 1015.691
          },
          "distal": {
            "x": 510.454,
            "y": 1203.927
          }
        },
        "boot": {
          "alphaBounds": [
            663,
            505,
            915,
            647
          ],
          "alphaBoundsThreshold": 128,
          "width": 252,
          "source": {
            "x": 660,
            "y": 502,
            "width": 258,
            "height": 148
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 845.63,
            "y": 583.202
          },
          "proximal": {
            "x": 845.63,
            "y": 583.202
          },
          "sole": {
            "x": 748,
            "y": 646
          },
          "distal": {
            "x": 748,
            "y": 646
          },
          "heel": {
            "x": 888.101,
            "y": 632.594
          },
          "toe": {
            "x": 687.068,
            "y": 632.594
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    }
  },
  "ripley8": {
    "slug": "ripley8",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v180.ripley8.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV180:ripley8:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v180/ripley8/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "dac0f5d3aa8a88ec6267d11ce207c9b91f993eeb26acf02db2c76d0f9013754a",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v180.ripley8.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV180:ripley8:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v180/ripley8/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "205b979e02a524222c627c4137e2ea1ecf3a49220deb0564d61f9eb4feda8004",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          986,
          58,
          1224,
          339
        ],
        "alphaBoundsThreshold": 128,
        "width": 238,
        "source": {
          "x": 983,
          "y": 55,
          "width": 244,
          "height": 287
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1035.354,
            "y": 179.216
          },
          "far": {
            "x": 1184.516,
            "y": 156.074
          },
          "waist": {
            "x": 1122.0,
            "y": 299.33
          }
        },
        "apertures": {
          "neck": {
            "x": 1149,
            "y": 115
          },
          "arm": {
            "x": 1028,
            "y": 163
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1314,
          "armPixels": 3943,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          65,
          376,
          298,
          649
        ],
        "alphaBoundsThreshold": 128,
        "width": 233,
        "source": {
          "x": 62,
          "y": 373,
          "width": 239,
          "height": 279
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 143.776,
            "y": 492.538
          },
          "far": {
            "x": 271.372,
            "y": 464.482
          },
          "waist": {
            "x": 178.172,
            "y": 610.154
          }
        },
        "apertures": {
          "neck": {
            "x": 230,
            "y": 438
          },
          "arm": {
            "x": 106,
            "y": 472
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1510,
          "armPixels": 3542,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          354,
          395,
          625,
          651
        ],
        "alphaBoundsThreshold": 128,
        "width": 271,
        "source": {
          "x": 351,
          "y": 392,
          "width": 277,
          "height": 262
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 427.909,
            "y": 520.83
          },
          "far": {
            "x": 582.767,
            "y": 485.034
          },
          "waist": {
            "x": 479.528,
            "y": 616.288
          }
        },
        "apertures": {
          "neck": {
            "x": 563,
            "y": 460
          },
          "arm": {
            "x": 436,
            "y": 507
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1627,
          "armPixels": 3798,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            729,
            374,
            868,
            666
          ],
          "alphaBoundsThreshold": 128,
          "width": 139,
          "source": {
            "x": 726,
            "y": 371,
            "width": 145,
            "height": 298
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 796.979,
            "y": 406.557
          },
          "distal": {
            "x": 797.993,
            "y": 613.094
          }
        },
        "fore": {
          "alphaBounds": [
            1042,
            395,
            1196,
            674
          ],
          "alphaBoundsThreshold": 128,
          "width": 154,
          "source": {
            "x": 1039,
            "y": 392,
            "width": 160,
            "height": 285
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1109.941,
            "y": 443.249
          },
          "distal": {
            "x": 1151.839,
            "y": 630.996
          }
        },
        "grip": {
          "alphaBounds": [
            96,
            749,
            267,
            942
          ],
          "alphaBoundsThreshold": 128,
          "width": 171,
          "source": {
            "x": 93,
            "y": 746,
            "width": 177,
            "height": 199
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 161.194,
            "y": 774.848
          },
          "distal": {
            "x": 183.638,
            "y": 869.625
          }
        },
        "service": {
          "alphaBounds": [
            368,
            751,
            560,
            961
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 365,
            "y": 748,
            "width": 198,
            "height": 216
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 458.292,
            "y": 779.117
          },
          "distal": {
            "x": 459.329,
            "y": 887.193
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            712,
            687,
            875,
            979
          ],
          "alphaBoundsThreshold": 128,
          "width": 163,
          "source": {
            "x": 709,
            "y": 684,
            "width": 169,
            "height": 298
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 799.437,
            "y": 718.985
          },
          "distal": {
            "x": 777.847,
            "y": 931.538
          }
        },
        "fore": {
          "alphaBounds": [
            1041,
            713,
            1192,
            978
          ],
          "alphaBoundsThreshold": 128,
          "width": 151,
          "source": {
            "x": 1038,
            "y": 710,
            "width": 157,
            "height": 271
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1126.151,
            "y": 754.085
          },
          "distal": {
            "x": 1103.444,
            "y": 939.996
          }
        },
        "grip": {
          "alphaBounds": [
            77,
            1031,
            247,
            1207
          ],
          "alphaBoundsThreshold": 128,
          "width": 170,
          "source": {
            "x": 74,
            "y": 1028,
            "width": 176,
            "height": 182
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 183.918,
            "y": 1056.882
          },
          "distal": {
            "x": 155.05,
            "y": 1153.51
          }
        },
        "service": {
          "alphaBounds": [
            378,
            1031,
            579,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 201,
          "source": {
            "x": 375,
            "y": 1028,
            "width": 207,
            "height": 205
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 493.518,
            "y": 1057.717
          },
          "distal": {
            "x": 483.121,
            "y": 1170.116
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          40,
          711,
          357,
          915
        ],
        "alphaBoundsThreshold": 128,
        "width": 317,
        "source": {
          "x": 37,
          "y": 708,
          "width": 323,
          "height": 210
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 198.5,
          "y": 799.0
        },
        "near": {
          "x": 109.343,
          "y": 869.668
        },
        "far": {
          "x": 307.468,
          "y": 865.666
        },
        "belt": {
          "x": 198.5,
          "y": 757.667
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            422,
            660,
            646,
            949
          ],
          "alphaBoundsThreshold": 128,
          "width": 224,
          "source": {
            "x": 419,
            "y": 657,
            "width": 230,
            "height": 295
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.554,
            "y": 706.834
          },
          "distal": {
            "x": 559.638,
            "y": 912.447
          }
        },
        "lower": {
          "alphaBounds": [
            738,
            669,
            863,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 125,
          "source": {
            "x": 735,
            "y": 666,
            "width": 131,
            "height": 288
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 804.794,
            "y": 724.493
          },
          "distal": {
            "x": 798.115,
            "y": 920.422
          }
        },
        "boot": {
          "alphaBounds": [
            1001,
            811,
            1223,
            971
          ],
          "alphaBoundsThreshold": 128,
          "width": 222,
          "source": {
            "x": 998,
            "y": 808,
            "width": 228,
            "height": 166
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1066.446,
            "y": 901.0
          },
          "proximal": {
            "x": 1066.446,
            "y": 901.0
          },
          "sole": {
            "x": 1140,
            "y": 970
          },
          "distal": {
            "x": 1140,
            "y": 970
          },
          "heel": {
            "x": 1025.381,
            "y": 956.555
          },
          "toe": {
            "x": 1201.185,
            "y": 956.555
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            90,
            959,
            366,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 276,
          "source": {
            "x": 87,
            "y": 956,
            "width": 282,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 192.964,
            "y": 1009.444
          },
          "distal": {
            "x": 278.767,
            "y": 1200.9
          }
        },
        "lower": {
          "alphaBounds": [
            432,
            958,
            617,
            1237
          ],
          "alphaBoundsThreshold": 128,
          "width": 185,
          "source": {
            "x": 429,
            "y": 955,
            "width": 191,
            "height": 285
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 530.106,
            "y": 1014.708
          },
          "distal": {
            "x": 510.485,
            "y": 1206.378
          }
        },
        "boot": {
          "alphaBounds": [
            733,
            1060,
            958,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 225,
          "source": {
            "x": 730,
            "y": 1057,
            "width": 231,
            "height": 179
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 794.938,
            "y": 1155.275
          },
          "proximal": {
            "x": 794.938,
            "y": 1155.275
          },
          "sole": {
            "x": 880,
            "y": 1232
          },
          "distal": {
            "x": 880,
            "y": 1232
          },
          "heel": {
            "x": 757.017,
            "y": 1215.449
          },
          "toe": {
            "x": 936.511,
            "y": 1215.449
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          40,
          711,
          357,
          915
        ],
        "alphaBoundsThreshold": 128,
        "width": 317,
        "source": {
          "x": 37,
          "y": 708,
          "width": 323,
          "height": 210
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 198.5,
          "y": 799.0
        },
        "near": {
          "x": 109.343,
          "y": 869.668
        },
        "far": {
          "x": 307.468,
          "y": 865.666
        },
        "belt": {
          "x": 198.5,
          "y": 757.667
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            422,
            660,
            646,
            949
          ],
          "alphaBoundsThreshold": 128,
          "width": 224,
          "source": {
            "x": 419,
            "y": 657,
            "width": 230,
            "height": 295
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.554,
            "y": 706.834
          },
          "distal": {
            "x": 559.638,
            "y": 912.447
          }
        },
        "lower": {
          "alphaBounds": [
            738,
            669,
            863,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 125,
          "source": {
            "x": 735,
            "y": 666,
            "width": 131,
            "height": 288
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 804.794,
            "y": 724.493
          },
          "distal": {
            "x": 798.115,
            "y": 920.422
          }
        },
        "boot": {
          "alphaBounds": [
            961,
            190,
            1198,
            362
          ],
          "alphaBoundsThreshold": 128,
          "width": 237,
          "source": {
            "x": 958,
            "y": 187,
            "width": 243,
            "height": 178
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1128.133,
            "y": 286.75
          },
          "proximal": {
            "x": 1128.133,
            "y": 286.75
          },
          "sole": {
            "x": 1050,
            "y": 361
          },
          "distal": {
            "x": 1050,
            "y": 361
          },
          "heel": {
            "x": 1171.971,
            "y": 346.472
          },
          "toe": {
            "x": 984.289,
            "y": 346.472
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            90,
            959,
            366,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 276,
          "source": {
            "x": 87,
            "y": 956,
            "width": 282,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 192.964,
            "y": 1009.444
          },
          "distal": {
            "x": 278.767,
            "y": 1200.9
          }
        },
        "lower": {
          "alphaBounds": [
            432,
            958,
            617,
            1237
          ],
          "alphaBoundsThreshold": 128,
          "width": 185,
          "source": {
            "x": 429,
            "y": 955,
            "width": 191,
            "height": 285
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 530.106,
            "y": 1014.708
          },
          "distal": {
            "x": 510.485,
            "y": 1206.378
          }
        },
        "boot": {
          "alphaBounds": [
            665,
            485,
            895,
            657
          ],
          "alphaBoundsThreshold": 128,
          "width": 230,
          "source": {
            "x": 662,
            "y": 482,
            "width": 236,
            "height": 178
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 831.686,
            "y": 579.724
          },
          "proximal": {
            "x": 831.686,
            "y": 579.724
          },
          "sole": {
            "x": 749,
            "y": 656
          },
          "distal": {
            "x": 749,
            "y": 656
          },
          "heel": {
            "x": 870.45,
            "y": 639.551
          },
          "toe": {
            "x": 686.967,
            "y": 639.551
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V180 = freeze(Object.values(PLAYER_COSTUME_PARTS_V180)
  .flatMap(kit => [kit.upperAsset, kit.legAsset]));
export const PLAYER_COSTUME_LEG_DEFINITIONS_V180 = freeze(Object.fromEntries(
  Object.values(PLAYER_COSTUME_PARTS_V180).map(kit => [`legs-${kit.slug}-v180`,
    { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
const outfit = (slug, name, sourceWork, sourceCharacter, description, references, limits) => ({
  id: `outfit-${slug}-v180`, costumeId: `franchise-${slug}`, slug, name, label: name,
  sourceWork, sourceCharacter, description, collection: 'franchise-modular-v180',
  provenance: 'screen-used-costume-photograph-adaptation', references, limits,
  exact: false, cosmeticOnly: true, runtimeMode: 'separated-echo9-parts',
  slots: { helmet: null, mask: null, torso: `torso-${slug}-v180`,
    arms: `arms-${slug}-v180`, legs: `legs-${slug}-v180`, back: null }
});
export const PLAYER_COSTUME_OUTFITS_V180 = freeze([
  outfit('fury-ripley', 'Uniforme Fury 161 · adaptation Ripley', 'Alien 3 (1992)', 'Ripley',
    'Veste brune à capuche et œillets, manches séparées et pantalon de coton clair ; tenue adaptée sur votre opérateur.',
    ['https://propstore.com/product/alien-1992/ripleys-sigourney-weaver-jacket/',
     'https://propstore.com/product/alien-1992/ripleys-sigourney-weaver-prison-uniform-2/'],
    ['Veste brune seule : le manteau vert du lot complet est une autre couche non incluse.',
     'Chaussures de travail du projet : les pieds ne sont pas établis par la photo du lot.',
     'Piquage, usure et vue opposée interprétés ; fidélité exacte non certifiée.']),
  outfit('ripley8', 'Cuir de bord · adaptation Ripley 8', 'Alien Resurrection (1997)', 'Ripley 8',
    'Gilet brun à épaules matelassées, débardeur beige, bras découverts et pantalon de cuir à genoux piqués ; tenue adaptée sur votre opérateur.',
    ['https://www.juliensauctions.com/en/items/72008/sigourney-weaver-ripley-screen-used-costume-from-alien-resurrection-with-dvd'],
    ['Bottes oxblood adaptées de la description du lot, absentes de la photographie inspectée.',
     'Crochets, reliefs, usure et vue opposée interprétés ; fidélité exacte non certifiée.'])
]);
export const COSTUME_APPEARANCE_ITEMS_V180 = freeze(PLAYER_COSTUME_OUTFITS_V180.flatMap(outfit =>
  ['torso', 'arms', 'legs'].map(slot => ({ id: outfit.slots[slot], slot,
    name: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures'}[slot]} · ${outfit.name}`,
    label: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures'}[slot]} · ${outfit.name}`,
    description: outfit.description, rigType: 'echo9', cosmeticOnly: true, exact: false,
    collection: outfit.collection, sourceWork: outfit.sourceWork,
    sourceCharacter: outfit.sourceCharacter, provenance: outfit.provenance }))));
export const COSTUME_APPEARANCE_PRESETS_V180 = freeze(PLAYER_COSTUME_OUTFITS_V180.map(outfit => ({
  id: outfit.id, name: outfit.name, label: outfit.label, description: outfit.description,
  sourceWork: outfit.sourceWork, sourceCharacter: outfit.sourceCharacter,
  collection: outfit.collection, cosmeticOnly: true, provenance: outfit.provenance,
  exact: false, slots: outfit.slots
})));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V180).map(kit => [`torso-${kit.slug}-v180`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V180).map(kit => [`arms-${kit.slug}-v180`, kit]));
export function getPlayerCostumeTorsoV180(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV180(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}

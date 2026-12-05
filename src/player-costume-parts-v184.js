// Native RGBA bytes copied unchanged from image generation using photographs
// of licensed costume models. Adaptations on Echo9; no source-character identity,
// armour/stat bonus or canonical 1:1 approval is inferred.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V184 = freeze({
  "nostromo-dallas-compression": {
    "slug": "nostromo-dallas-compression",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v184.nostromo-dallas-compression.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV184:nostromo-dallas-compression:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-dallas-compression/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "6f97d44b5104cb493baa100e315854d0367c102e4424b699cca984f6053f8d7e",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v184.nostromo-dallas-compression.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV184:nostromo-dallas-compression:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-dallas-compression/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "2537003595d326484f4d77529f4bde26445930dbd6a7db383565cd7da5181981",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          966,
          35,
          1223,
          348
        ],
        "alphaBoundsThreshold": 128,
        "width": 257,
        "source": {
          "x": 963,
          "y": 32,
          "width": 263,
          "height": 319
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1019.295,
            "y": 170.019
          },
          "far": {
            "x": 1180.365,
            "y": 144.243
          },
          "waist": {
            "x": 1112.856,
            "y": 303.812
          }
        },
        "apertures": {
          "neck": {
            "x": 1108,
            "y": 68
          },
          "arm": {
            "x": 1009,
            "y": 156
          }
        },
        "apertureMeasurements": {
          "neckPixels": 814,
          "armPixels": 4133,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          27,
          378,
          287,
          692
        ],
        "alphaBoundsThreshold": 128,
        "width": 260,
        "source": {
          "x": 24,
          "y": 375,
          "width": 266,
          "height": 320
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 114.905,
            "y": 512.04
          },
          "far": {
            "x": 257.286,
            "y": 479.771
          },
          "waist": {
            "x": 153.286,
            "y": 647.32
          }
        },
        "apertures": {
          "neck": {
            "x": 179,
            "y": 422
          },
          "arm": {
            "x": 68,
            "y": 482
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1106,
          "armPixels": 3693,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          320,
          409,
          607,
          686
        ],
        "alphaBoundsThreshold": 128,
        "width": 287,
        "source": {
          "x": 317,
          "y": 406,
          "width": 293,
          "height": 283
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 398.272,
            "y": 545.152
          },
          "far": {
            "x": 562.274,
            "y": 506.42
          },
          "waist": {
            "x": 452.939,
            "y": 648.44
          }
        },
        "apertures": {
          "neck": {
            "x": 526,
            "y": 464
          },
          "arm": {
            "x": 382,
            "y": 530
          }
        },
        "apertureMeasurements": {
          "neckPixels": 2144,
          "armPixels": 3497,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            688,
            376,
            858,
            691
          ],
          "alphaBoundsThreshold": 128,
          "width": 170,
          "source": {
            "x": 685,
            "y": 373,
            "width": 176,
            "height": 321
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 771.14,
            "y": 411.121
          },
          "distal": {
            "x": 772.38,
            "y": 633.926
          }
        },
        "fore": {
          "alphaBounds": [
            1003,
            378,
            1191,
            695
          ],
          "alphaBoundsThreshold": 128,
          "width": 188,
          "source": {
            "x": 1000,
            "y": 375,
            "width": 194,
            "height": 323
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1085.941,
            "y": 432.82
          },
          "distal": {
            "x": 1137.089,
            "y": 646.139
          }
        },
        "grip": {
          "alphaBounds": [
            68,
            711,
            245,
            952
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 65,
            "y": 708,
            "width": 183,
            "height": 247
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 135.481,
            "y": 743.277
          },
          "distal": {
            "x": 158.713,
            "y": 861.625
          }
        },
        "service": {
          "alphaBounds": [
            332,
            710,
            549,
            964
          ],
          "alphaBoundsThreshold": 128,
          "width": 217,
          "source": {
            "x": 329,
            "y": 707,
            "width": 223,
            "height": 260
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 434.048,
            "y": 744.008
          },
          "distal": {
            "x": 435.221,
            "y": 874.729
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            673,
            702,
            841,
            970
          ],
          "alphaBoundsThreshold": 128,
          "width": 168,
          "source": {
            "x": 670,
            "y": 699,
            "width": 174,
            "height": 274
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 763.119,
            "y": 731.357
          },
          "distal": {
            "x": 740.867,
            "y": 926.438
          }
        },
        "fore": {
          "alphaBounds": [
            1018,
            705,
            1196,
            970
          ],
          "alphaBoundsThreshold": 128,
          "width": 178,
          "source": {
            "x": 1015,
            "y": 702,
            "width": 184,
            "height": 271
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1118.376,
            "y": 746.085
          },
          "distal": {
            "x": 1091.609,
            "y": 931.996
          }
        },
        "grip": {
          "alphaBounds": [
            37,
            989,
            220,
            1225
          ],
          "alphaBoundsThreshold": 128,
          "width": 183,
          "source": {
            "x": 34,
            "y": 986,
            "width": 189,
            "height": 242
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 152.094,
            "y": 1023.706
          },
          "distal": {
            "x": 121.019,
            "y": 1153.274
          }
        },
        "service": {
          "alphaBounds": [
            294,
            992,
            506,
            1239
          ],
          "alphaBoundsThreshold": 128,
          "width": 212,
          "source": {
            "x": 291,
            "y": 989,
            "width": 218,
            "height": 253
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 415.839,
            "y": 1025.162
          },
          "distal": {
            "x": 404.874,
            "y": 1164.672
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          31,
          680,
          353,
          916
        ],
        "alphaBoundsThreshold": 128,
        "width": 322,
        "source": {
          "x": 28,
          "y": 677,
          "width": 328,
          "height": 242
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 192,
          "y": 781.804
        },
        "near": {
          "x": 101.437,
          "y": 863.557
        },
        "far": {
          "x": 302.687,
          "y": 858.928
        },
        "belt": {
          "x": 192,
          "y": 733.987
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            391,
            646,
            650,
            946
          ],
          "alphaBoundsThreshold": 128,
          "width": 259,
          "source": {
            "x": 388,
            "y": 643,
            "width": 265,
            "height": 306
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 509.578,
            "y": 694.617
          },
          "distal": {
            "x": 550.144,
            "y": 908.055
          }
        },
        "lower": {
          "alphaBounds": [
            716,
            655,
            866,
            961
          ],
          "alphaBoundsThreshold": 128,
          "width": 150,
          "source": {
            "x": 713,
            "y": 652,
            "width": 156,
            "height": 312
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 796.153,
            "y": 715.216
          },
          "distal": {
            "x": 788.138,
            "y": 927.82
          }
        },
        "boot": {
          "alphaBounds": [
            955,
            798,
            1219,
            980
          ],
          "alphaBoundsThreshold": 128,
          "width": 264,
          "source": {
            "x": 952,
            "y": 795,
            "width": 270,
            "height": 188
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1032.827,
            "y": 900.375
          },
          "proximal": {
            "x": 1032.827,
            "y": 900.375
          },
          "sole": {
            "x": 1128,
            "y": 979
          },
          "distal": {
            "x": 1128,
            "y": 979
          },
          "heel": {
            "x": 983.994,
            "y": 963.569
          },
          "toe": {
            "x": 1193.058,
            "y": 963.569
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            73,
            951,
            369,
            1236
          ],
          "alphaBoundsThreshold": 128,
          "width": 296,
          "source": {
            "x": 70,
            "y": 948,
            "width": 302,
            "height": 291
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 183.426,
            "y": 1003.469
          },
          "distal": {
            "x": 275.445,
            "y": 1202.612
          }
        },
        "lower": {
          "alphaBounds": [
            430,
            954,
            608,
            1237
          ],
          "alphaBoundsThreshold": 128,
          "width": 178,
          "source": {
            "x": 427,
            "y": 951,
            "width": 184,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.393,
            "y": 1011.52
          },
          "distal": {
            "x": 505.515,
            "y": 1205.939
          }
        },
        "boot": {
          "alphaBounds": [
            688,
            1051,
            962,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 274,
          "source": {
            "x": 685,
            "y": 1048,
            "width": 280,
            "height": 188
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 763.426,
            "y": 1151.232
          },
          "proximal": {
            "x": 763.426,
            "y": 1151.232
          },
          "sole": {
            "x": 871,
            "y": 1232
          },
          "distal": {
            "x": 871,
            "y": 1232
          },
          "heel": {
            "x": 717.248,
            "y": 1214.536
          },
          "toe": {
            "x": 935.831,
            "y": 1214.536
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          31,
          680,
          353,
          916
        ],
        "alphaBoundsThreshold": 128,
        "width": 322,
        "source": {
          "x": 28,
          "y": 677,
          "width": 328,
          "height": 242
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 192,
          "y": 781.804
        },
        "near": {
          "x": 101.437,
          "y": 863.557
        },
        "far": {
          "x": 302.687,
          "y": 858.928
        },
        "belt": {
          "x": 192,
          "y": 733.987
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            391,
            646,
            650,
            946
          ],
          "alphaBoundsThreshold": 128,
          "width": 259,
          "source": {
            "x": 388,
            "y": 643,
            "width": 265,
            "height": 306
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 509.578,
            "y": 694.617
          },
          "distal": {
            "x": 550.144,
            "y": 908.055
          }
        },
        "lower": {
          "alphaBounds": [
            716,
            655,
            866,
            961
          ],
          "alphaBoundsThreshold": 128,
          "width": 150,
          "source": {
            "x": 713,
            "y": 652,
            "width": 156,
            "height": 312
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 796.153,
            "y": 715.216
          },
          "distal": {
            "x": 788.138,
            "y": 927.82
          }
        },
        "boot": {
          "alphaBounds": [
            938,
            171,
            1210,
            367
          ],
          "alphaBoundsThreshold": 128,
          "width": 272,
          "source": {
            "x": 935,
            "y": 168,
            "width": 278,
            "height": 202
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1129.815,
            "y": 281.25
          },
          "proximal": {
            "x": 1129.815,
            "y": 281.25
          },
          "sole": {
            "x": 1025,
            "y": 366
          },
          "distal": {
            "x": 1025,
            "y": 366
          },
          "heel": {
            "x": 1180.127,
            "y": 349.306
          },
          "toe": {
            "x": 964.728,
            "y": 349.306
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            73,
            951,
            369,
            1236
          ],
          "alphaBoundsThreshold": 128,
          "width": 296,
          "source": {
            "x": 70,
            "y": 948,
            "width": 302,
            "height": 291
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 183.426,
            "y": 1003.469
          },
          "distal": {
            "x": 275.445,
            "y": 1202.612
          }
        },
        "lower": {
          "alphaBounds": [
            430,
            954,
            608,
            1237
          ],
          "alphaBoundsThreshold": 128,
          "width": 178,
          "source": {
            "x": 427,
            "y": 951,
            "width": 184,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.393,
            "y": 1011.52
          },
          "distal": {
            "x": 505.515,
            "y": 1205.939
          }
        },
        "boot": {
          "alphaBounds": [
            650,
            463,
            911,
            638
          ],
          "alphaBoundsThreshold": 128,
          "width": 261,
          "source": {
            "x": 647,
            "y": 460,
            "width": 267,
            "height": 181
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 839.152,
            "y": 559.376
          },
          "proximal": {
            "x": 839.152,
            "y": 559.376
          },
          "sole": {
            "x": 744,
            "y": 637
          },
          "distal": {
            "x": 744,
            "y": 637
          },
          "heel": {
            "x": 883.141,
            "y": 620.246
          },
          "toe": {
            "x": 674.928,
            "y": 620.246
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "helmet": {
      "right": {
        "asset": {
          "id": "player.echo9.costume-parts-v184.nostromo-dallas-compression.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV184:nostromo-dallas-compression:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-dallas-compression/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "6f97d44b5104cb493baa100e315854d0367c102e4424b699cca984f6053f8d7e",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            537,
            977,
            738,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 201,
          "source": {
            "x": 534,
            "y": 974,
            "width": 207,
            "height": 259
          },
          "ear": {
            "x": 607.35,
            "y": 1128.8
          },
          "sourceFacing": 1,
          "fitScale": 1.097015,
          "apertures": {
            "face": {
              "x": 670,
              "y": 1108
            }
          },
          "apertureMeasurements": {
            "facePixels": 10991,
            "maxAlpha": 16
          },
          "pivotMethod": "measured hollow helmet; native calibration required"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v184.nostromo-dallas-compression.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV184:nostromo-dallas-compression:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-dallas-compression/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "6f97d44b5104cb493baa100e315854d0367c102e4424b699cca984f6053f8d7e",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            793,
            977,
            996,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 203,
          "source": {
            "x": 790,
            "y": 974,
            "width": 209,
            "height": 259
          },
          "ear": {
            "x": 924.95,
            "y": 1128.8
          },
          "sourceFacing": -1,
          "fitScale": 1.086207,
          "apertures": {
            "face": {
              "x": 862,
              "y": 1108
            }
          },
          "apertureMeasurements": {
            "facePixels": 11335,
            "maxAlpha": 16
          },
          "pivotMethod": "measured hollow helmet; native calibration required"
        }
      }
    },
    "back": {
      "asset": {
        "id": "player.echo9.costume-parts-v184.nostromo-dallas-compression.upper",
        "kind": "costume-upper-parts",
        "rigType": "echo9",
        "imageKey": "playerCostumePartsV184:nostromo-dallas-compression:upper",
        "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-dallas-compression/upper.png",
        "sourceWidth": 1254,
        "sourceHeight": 1254,
        "width": 1254,
        "height": 1254,
        "sha256": "6f97d44b5104cb493baa100e315854d0367c102e4424b699cca984f6053f8d7e",
        "sourceFacing": 1,
        "exact": false,
        "visualStatus": "adapted-separated-outfit-parts",
        "provenance": "imagegen-adaptation-of-documented-costume-reference",
        "pixelEditsAfterGeneration": false
      },
      "part": {
        "alphaBounds": [
          1038,
          983,
          1228,
          1229
        ],
        "alphaBoundsThreshold": 128,
        "width": 190,
        "source": {
          "x": 1035,
          "y": 980,
          "width": 196,
          "height": 252
        },
        "mount": {
          "x": 1195.7,
          "y": 1032.2
        },
        "sourceFacing": 1,
        "scaleX": 0.196605,
        "scaleY": 0.268293,
        "pivotMethod": "measured independent pack; existing spine/shoulder attachment"
      }
    }
  },
  "nostromo-ripley-compression": {
    "slug": "nostromo-ripley-compression",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v184.nostromo-ripley-compression.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV184:nostromo-ripley-compression:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-ripley-compression/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "fae1a162e380c1fb94759e236fa46ab84e3bc421b2d91a762dd7c6ca0f8244b9",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v184.nostromo-ripley-compression.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV184:nostromo-ripley-compression:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-ripley-compression/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "d55b5557476ceacf0c631162bc9bcc75ed6f345e8928ebb7d4746079ee4d7266",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          972,
          34,
          1226,
          354
        ],
        "alphaBoundsThreshold": 128,
        "width": 254,
        "source": {
          "x": 969,
          "y": 31,
          "width": 260,
          "height": 326
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1024.672,
            "y": 172.039
          },
          "far": {
            "x": 1183.862,
            "y": 145.686
          },
          "waist": {
            "x": 1117.142,
            "y": 308.824
          }
        },
        "apertures": {
          "neck": {
            "x": 1116,
            "y": 73
          },
          "arm": {
            "x": 1024,
            "y": 167
          }
        },
        "apertureMeasurements": {
          "neckPixels": 681,
          "armPixels": 4256,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          38,
          383,
          296,
          689
        ],
        "alphaBoundsThreshold": 128,
        "width": 258,
        "source": {
          "x": 35,
          "y": 380,
          "width": 264,
          "height": 312
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 125.229,
            "y": 513.625
          },
          "far": {
            "x": 266.514,
            "y": 482.178
          },
          "waist": {
            "x": 163.314,
            "y": 645.459
          }
        },
        "apertures": {
          "neck": {
            "x": 203,
            "y": 431
          },
          "arm": {
            "x": 84,
            "y": 499
          }
        },
        "apertureMeasurements": {
          "neckPixels": 242,
          "armPixels": 3877,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          333,
          410,
          614,
          679
        ],
        "alphaBoundsThreshold": 128,
        "width": 281,
        "source": {
          "x": 330,
          "y": 407,
          "width": 287,
          "height": 275
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 409.636,
            "y": 542.22
          },
          "far": {
            "x": 570.209,
            "y": 504.607
          },
          "waist": {
            "x": 463.16,
            "y": 642.525
          }
        },
        "apertures": {
          "neck": {
            "x": 534,
            "y": 474
          },
          "arm": {
            "x": 393,
            "y": 544
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1935,
          "armPixels": 2827,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            684,
            378,
            841,
            688
          ],
          "alphaBoundsThreshold": 128,
          "width": 157,
          "source": {
            "x": 681,
            "y": 375,
            "width": 163,
            "height": 316
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 760.782,
            "y": 412.563
          },
          "distal": {
            "x": 761.928,
            "y": 631.832
          }
        },
        "fore": {
          "alphaBounds": [
            1013,
            380,
            1190,
            691
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 1010,
            "y": 377,
            "width": 183,
            "height": 317
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1091.088,
            "y": 433.783
          },
          "distal": {
            "x": 1139.243,
            "y": 643.064
          }
        },
        "grip": {
          "alphaBounds": [
            70,
            710,
            257,
            952
          ],
          "alphaBoundsThreshold": 128,
          "width": 187,
          "source": {
            "x": 67,
            "y": 707,
            "width": 193,
            "height": 248
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 141.293,
            "y": 742.411
          },
          "distal": {
            "x": 165.838,
            "y": 861.25
          }
        },
        "service": {
          "alphaBounds": [
            329,
            711,
            553,
            969
          ],
          "alphaBoundsThreshold": 128,
          "width": 224,
          "source": {
            "x": 326,
            "y": 708,
            "width": 230,
            "height": 264
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 434.34,
            "y": 745.544
          },
          "distal": {
            "x": 435.551,
            "y": 878.323
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            644,
            699,
            835,
            973
          ],
          "alphaBoundsThreshold": 128,
          "width": 191,
          "source": {
            "x": 641,
            "y": 696,
            "width": 197,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 746.457,
            "y": 729.014
          },
          "distal": {
            "x": 721.158,
            "y": 928.463
          }
        },
        "fore": {
          "alphaBounds": [
            1007,
            704,
            1196,
            979
          ],
          "alphaBoundsThreshold": 128,
          "width": 189,
          "source": {
            "x": 1004,
            "y": 701,
            "width": 195,
            "height": 281
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1113.579,
            "y": 746.635
          },
          "distal": {
            "x": 1085.158,
            "y": 939.562
          }
        },
        "grip": {
          "alphaBounds": [
            51,
            994,
            234,
            1220
          ],
          "alphaBoundsThreshold": 128,
          "width": 183,
          "source": {
            "x": 48,
            "y": 991,
            "width": 189,
            "height": 232
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 166.094,
            "y": 1027.235
          },
          "distal": {
            "x": 135.019,
            "y": 1151.313
          }
        },
        "service": {
          "alphaBounds": [
            291,
            997,
            502,
            1236
          ],
          "alphaBoundsThreshold": 128,
          "width": 211,
          "source": {
            "x": 288,
            "y": 994,
            "width": 217,
            "height": 245
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 412.264,
            "y": 1029.088
          },
          "distal": {
            "x": 401.351,
            "y": 1164.079
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          34,
          692,
          360,
          922
        ],
        "alphaBoundsThreshold": 128,
        "width": 326,
        "source": {
          "x": 31,
          "y": 689,
          "width": 332,
          "height": 236
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 197,
          "y": 791.216
        },
        "near": {
          "x": 105.312,
          "y": 870.89
        },
        "far": {
          "x": 309.062,
          "y": 866.379
        },
        "belt": {
          "x": 197,
          "y": 744.615
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            403,
            662,
            651,
            955
          ],
          "alphaBoundsThreshold": 128,
          "width": 248,
          "source": {
            "x": 400,
            "y": 659,
            "width": 254,
            "height": 299
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.542,
            "y": 709.482
          },
          "distal": {
            "x": 555.385,
            "y": 917.941
          }
        },
        "lower": {
          "alphaBounds": [
            711,
            662,
            879,
            965
          ],
          "alphaBoundsThreshold": 128,
          "width": 168,
          "source": {
            "x": 708,
            "y": 659,
            "width": 174,
            "height": 309
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 800.771,
            "y": 721.626
          },
          "distal": {
            "x": 791.794,
            "y": 932.145
          }
        },
        "boot": {
          "alphaBounds": [
            951,
            800,
            1215,
            979
          ],
          "alphaBoundsThreshold": 128,
          "width": 264,
          "source": {
            "x": 948,
            "y": 797,
            "width": 270,
            "height": 185
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1028.827,
            "y": 900.688
          },
          "proximal": {
            "x": 1028.827,
            "y": 900.688
          },
          "sole": {
            "x": 1119,
            "y": 978
          },
          "distal": {
            "x": 1119,
            "y": 978
          },
          "heel": {
            "x": 979.994,
            "y": 962.84
          },
          "toe": {
            "x": 1189.058,
            "y": 962.84
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            100,
            953,
            344,
            1241
          ],
          "alphaBoundsThreshold": 128,
          "width": 244,
          "source": {
            "x": 97,
            "y": 950,
            "width": 250,
            "height": 294
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 191.027,
            "y": 1006.021
          },
          "distal": {
            "x": 266.881,
            "y": 1207.26
          }
        },
        "lower": {
          "alphaBounds": [
            437,
            957,
            582,
            1242
          ],
          "alphaBoundsThreshold": 128,
          "width": 145,
          "source": {
            "x": 434,
            "y": 954,
            "width": 151,
            "height": 291
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 513.894,
            "y": 1014.927
          },
          "distal": {
            "x": 498.515,
            "y": 1210.72
          }
        },
        "boot": {
          "alphaBounds": [
            685,
            1048,
            969,
            1229
          ],
          "alphaBoundsThreshold": 128,
          "width": 284,
          "source": {
            "x": 682,
            "y": 1045,
            "width": 290,
            "height": 187
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 763.179,
            "y": 1147.681
          },
          "proximal": {
            "x": 763.179,
            "y": 1147.681
          },
          "sole": {
            "x": 871,
            "y": 1228
          },
          "distal": {
            "x": 871,
            "y": 1228
          },
          "heel": {
            "x": 715.315,
            "y": 1210.637
          },
          "toe": {
            "x": 941.876,
            "y": 1210.637
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          34,
          692,
          360,
          922
        ],
        "alphaBoundsThreshold": 128,
        "width": 326,
        "source": {
          "x": 31,
          "y": 689,
          "width": 332,
          "height": 236
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 197,
          "y": 791.216
        },
        "near": {
          "x": 105.312,
          "y": 870.89
        },
        "far": {
          "x": 309.062,
          "y": 866.379
        },
        "belt": {
          "x": 197,
          "y": 744.615
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            403,
            662,
            651,
            955
          ],
          "alphaBoundsThreshold": 128,
          "width": 248,
          "source": {
            "x": 400,
            "y": 659,
            "width": 254,
            "height": 299
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.542,
            "y": 709.482
          },
          "distal": {
            "x": 555.385,
            "y": 917.941
          }
        },
        "lower": {
          "alphaBounds": [
            711,
            662,
            879,
            965
          ],
          "alphaBoundsThreshold": 128,
          "width": 168,
          "source": {
            "x": 708,
            "y": 659,
            "width": 174,
            "height": 309
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 800.771,
            "y": 721.626
          },
          "distal": {
            "x": 791.794,
            "y": 932.145
          }
        },
        "boot": {
          "alphaBounds": [
            916,
            179,
            1193,
            366
          ],
          "alphaBoundsThreshold": 128,
          "width": 277,
          "source": {
            "x": 913,
            "y": 176,
            "width": 283,
            "height": 193
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1111.341,
            "y": 284.188
          },
          "proximal": {
            "x": 1111.341,
            "y": 284.188
          },
          "sole": {
            "x": 1019,
            "y": 365
          },
          "distal": {
            "x": 1019,
            "y": 365
          },
          "heel": {
            "x": 1162.578,
            "y": 349.118
          },
          "toe": {
            "x": 943.219,
            "y": 349.118
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            100,
            953,
            344,
            1241
          ],
          "alphaBoundsThreshold": 128,
          "width": 244,
          "source": {
            "x": 97,
            "y": 950,
            "width": 250,
            "height": 294
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 191.027,
            "y": 1006.021
          },
          "distal": {
            "x": 266.881,
            "y": 1207.26
          }
        },
        "lower": {
          "alphaBounds": [
            437,
            957,
            582,
            1242
          ],
          "alphaBoundsThreshold": 128,
          "width": 145,
          "source": {
            "x": 434,
            "y": 954,
            "width": 151,
            "height": 291
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 513.894,
            "y": 1014.927
          },
          "distal": {
            "x": 498.515,
            "y": 1210.72
          }
        },
        "boot": {
          "alphaBounds": [
            634,
            466,
            910,
            646
          ],
          "alphaBoundsThreshold": 128,
          "width": 276,
          "source": {
            "x": 631,
            "y": 463,
            "width": 282,
            "height": 186
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 834.023,
            "y": 565.129
          },
          "proximal": {
            "x": 834.023,
            "y": 565.129
          },
          "sole": {
            "x": 735,
            "y": 645
          },
          "distal": {
            "x": 735,
            "y": 645
          },
          "heel": {
            "x": 880.54,
            "y": 627.739
          },
          "toe": {
            "x": 660.36,
            "y": 627.739
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "helmet": {
      "right": {
        "asset": {
          "id": "player.echo9.costume-parts-v184.nostromo-ripley-compression.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV184:nostromo-ripley-compression:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-ripley-compression/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "fae1a162e380c1fb94759e236fa46ab84e3bc421b2d91a762dd7c6ca0f8244b9",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            528,
            982,
            728,
            1217
          ],
          "alphaBoundsThreshold": 128,
          "width": 200,
          "source": {
            "x": 525,
            "y": 979,
            "width": 206,
            "height": 241
          },
          "ear": {
            "x": 598,
            "y": 1123
          },
          "sourceFacing": 1,
          "fitScale": 1.1025,
          "apertures": {
            "face": {
              "x": 642,
              "y": 1102
            }
          },
          "apertureMeasurements": {
            "facePixels": 11756,
            "maxAlpha": 16
          },
          "pivotMethod": "measured hollow helmet; native calibration required"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v184.nostromo-ripley-compression.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV184:nostromo-ripley-compression:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-ripley-compression/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "fae1a162e380c1fb94759e236fa46ab84e3bc421b2d91a762dd7c6ca0f8244b9",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            773,
            982,
            977,
            1217
          ],
          "alphaBoundsThreshold": 128,
          "width": 204,
          "source": {
            "x": 770,
            "y": 979,
            "width": 210,
            "height": 241
          },
          "ear": {
            "x": 905.6,
            "y": 1123
          },
          "sourceFacing": -1,
          "fitScale": 1.080882,
          "apertures": {
            "face": {
              "x": 858,
              "y": 1102
            }
          },
          "apertureMeasurements": {
            "facePixels": 11704,
            "maxAlpha": 16
          },
          "pivotMethod": "measured hollow helmet; native calibration required"
        }
      }
    },
    "back": {
      "asset": {
        "id": "player.echo9.costume-parts-v184.nostromo-ripley-compression.upper",
        "kind": "costume-upper-parts",
        "rigType": "echo9",
        "imageKey": "playerCostumePartsV184:nostromo-ripley-compression:upper",
        "path": "/assets/openai/sprites/player/costume-parts-v184/nostromo-ripley-compression/upper.png",
        "sourceWidth": 1254,
        "sourceHeight": 1254,
        "width": 1254,
        "height": 1254,
        "sha256": "fae1a162e380c1fb94759e236fa46ab84e3bc421b2d91a762dd7c6ca0f8244b9",
        "sourceFacing": 1,
        "exact": false,
        "visualStatus": "adapted-separated-outfit-parts",
        "provenance": "imagegen-adaptation-of-documented-costume-reference",
        "pixelEditsAfterGeneration": false
      },
      "part": {
        "alphaBounds": [
          1020,
          997,
          1214,
          1215
        ],
        "alphaBoundsThreshold": 128,
        "width": 194,
        "source": {
          "x": 1017,
          "y": 994,
          "width": 200,
          "height": 224
        },
        "mount": {
          "x": 1181.02,
          "y": 1040.6
        },
        "sourceFacing": 1,
        "scaleX": 0.192552,
        "scaleY": 0.302752,
        "pivotMethod": "measured independent pack; existing spine/shoulder attachment"
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V184 = freeze(Object.values(PLAYER_COSTUME_PARTS_V184)
  .flatMap(kit => [kit.upperAsset, kit.legAsset]));
export const PLAYER_COSTUME_LEG_DEFINITIONS_V184 = freeze(Object.fromEntries(
  Object.values(PLAYER_COSTUME_PARTS_V184).map(kit => [`legs-${kit.slug}-v184`,
    { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
const outfit = (slug, name, sourceWork, sourceCharacter, description, references, limits) => ({
  id: `outfit-${slug}-v184`, costumeId: `franchise-${slug}`, slug, name, label: name,
  sourceWork, sourceCharacter, description, collection: 'franchise-modular-v184',
  provenance: 'licensed-model-photograph-adaptation', references, limits,
  exact: false, cosmeticOnly: true, runtimeMode: 'separated-echo9-parts',
  slots: { helmet: `helmet-${slug}-v184`, mask: null, torso: `torso-${slug}-v184`,
    arms: `arms-${slug}-v184`, legs: `legs-${slug}-v184`, back: `back-${slug}-v184` }
});
export const PLAYER_COSTUME_OUTFITS_V184 = freeze([
  outfit('nostromo-dallas-compression', 'Compression Nostromo · adaptation Dallas', 'Alien (1979)', 'Dallas · modèle sous licence NECA',
    'Combinaison rose mauve matelassée, plastron vert bronze vieilli, filets écrus et grèves claires ; casque et pack cosmétiques amovibles, adaptés sur votre opérateur.',
    ['https://store.necaonline.com/blogs/behind-the-scenes/closer-look-alien-series-4-action-figures'],
    ['Référence : photographies officielles du modèle NECA sous licence ; aucun costume de tournage Dallas inspecté.',
     'Casque sans verre rempli, pack et boîtiers vestimentaires purement cosmétiques ; aucun pistolet, outil, lampe ou protection fonctionnelle ajouté.',
     'Petits motifs, sangles, plaques neutres, tuyaux et vues opposées adaptés ; fidélité exacte non certifiée.']),
  outfit('nostromo-ripley-compression', 'Compression Nostromo · adaptation Ripley', 'Alien (1979)', 'Ripley · modèle blanc sous licence NECA',
    'Combinaison de compression blanc gris à plastron lamellaire, filets et grèves verticales ; casque et pack cosmétiques amovibles, adaptés sur votre opérateur.',
    ['https://store.necaonline.com/blogs/behind-the-scenes/closer-look-alien-series-4-action-figures'],
    ['Variante blanche du modèle NECA sous licence, explicitement distincte du vêtement fin de secours du Narcissus ; aucune fusion de références.',
     'Casque sans verre rempli et pack sont des pièces cosmétiques ; ni harpon, chat, lampe ni protection fonctionnelle ajoutés.',
     'Détails de dos partiellement documentés, pack et vue opposée adaptés ; fidélité exacte non certifiée.'])
]);
export const COSTUME_APPEARANCE_ITEMS_V184 = freeze(PLAYER_COSTUME_OUTFITS_V184.flatMap(outfit =>
  ['torso', 'arms', 'legs', 'helmet', 'back'].map(slot => ({ id: outfit.slots[slot], slot,
    name: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:'Casque de compression', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    label: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:'Casque de compression', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    description: outfit.description, rigType: 'echo9', cosmeticOnly: true, exact: false,
    collection: outfit.collection, sourceWork: outfit.sourceWork,
    sourceCharacter: outfit.sourceCharacter, provenance: outfit.provenance }))));
export const COSTUME_APPEARANCE_PRESETS_V184 = freeze(PLAYER_COSTUME_OUTFITS_V184.map(outfit => ({
  id: outfit.id, name: outfit.name, label: outfit.label, description: outfit.description,
  sourceWork: outfit.sourceWork, sourceCharacter: outfit.sourceCharacter,
  collection: outfit.collection, cosmeticOnly: true, provenance: outfit.provenance,
  exact: false, slots: outfit.slots
})));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V184).map(kit => [`torso-${kit.slug}-v184`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V184).map(kit => [`arms-${kit.slug}-v184`, kit]));
export function getPlayerCostumeTorsoV184(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV184(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}

export function getPlayerCostumeHelmetV184(id, facing = 1) {
  const kit=Object.values(PLAYER_COSTUME_PARTS_V184).find(kit=>id===`helmet-${kit.slug}-v184`);
  return kit?.helmet[facing < 0 ? 'left' : 'right'] || null;
}
export function getPlayerCostumeBackV184(id) {
  return Object.values(PLAYER_COSTUME_PARTS_V184).find(kit=>id===`back-${kit.slug}-v184`)?.back || null;
}

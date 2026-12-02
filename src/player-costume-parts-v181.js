// Native RGBA bytes copied unchanged from image generation using official film
// stills, workshop photographs and a credited production costume illustration.
// Adaptations on Echo9; no source-character identity,
// armour/stat bonus or canonical 1:1 approval is inferred.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V181 = freeze({
  "andy-coveralls": {
    "slug": "andy-coveralls",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v181.andy-coveralls.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV181:andy-coveralls:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v181/andy-coveralls/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "db6fafcd5c321041572a2cea6bba112c0079ab493bcebc0f06099f577d6acf8c",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v181.andy-coveralls.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV181:andy-coveralls:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v181/andy-coveralls/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "74dc7152c48a583fe76eea0663cfd81b8ca2b0080bf25c19eea75d0613fe0ffa",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          992,
          52,
          1225,
          334
        ],
        "alphaBoundsThreshold": 128,
        "width": 233,
        "source": {
          "x": 989,
          "y": 49,
          "width": 239,
          "height": 288
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1040.318,
            "y": 173.647
          },
          "far": {
            "x": 1186.346,
            "y": 150.423
          },
          "waist": {
            "x": 1125.143,
            "y": 294.188
          }
        },
        "apertures": {
          "neck": {
            "x": 1128,
            "y": 73
          },
          "arm": {
            "x": 1027,
            "y": 165
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1062,
          "armPixels": 3099,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          68,
          377,
          294,
          644
        ],
        "alphaBoundsThreshold": 128,
        "width": 226,
        "source": {
          "x": 65,
          "y": 374,
          "width": 232,
          "height": 273
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 144.409,
            "y": 490.977
          },
          "far": {
            "x": 268.172,
            "y": 463.537
          },
          "waist": {
            "x": 177.772,
            "y": 606.008
          }
        },
        "apertures": {
          "neck": {
            "x": 215,
            "y": 405
          },
          "arm": {
            "x": 102,
            "y": 463
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1174,
          "armPixels": 2876,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          355,
          395,
          627,
          650
        ],
        "alphaBoundsThreshold": 128,
        "width": 272,
        "source": {
          "x": 352,
          "y": 392,
          "width": 278,
          "height": 261
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 429.182,
            "y": 520.339
          },
          "far": {
            "x": 584.611,
            "y": 484.682
          },
          "waist": {
            "x": 480.991,
            "y": 615.424
          }
        },
        "apertures": {
          "neck": {
            "x": 546,
            "y": 425
          },
          "arm": {
            "x": 418,
            "y": 518
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1310,
          "armPixels": 2541,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            717,
            373,
            871,
            669
          ],
          "alphaBoundsThreshold": 128,
          "width": 154,
          "source": {
            "x": 714,
            "y": 370,
            "width": 160,
            "height": 302
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 792.314,
            "y": 406.003
          },
          "distal": {
            "x": 793.438,
            "y": 615.369
          }
        },
        "fore": {
          "alphaBounds": [
            1037,
            383,
            1195,
            678
          ],
          "alphaBoundsThreshold": 128,
          "width": 158,
          "source": {
            "x": 1034,
            "y": 380,
            "width": 164,
            "height": 301
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1106.706,
            "y": 434.016
          },
          "distal": {
            "x": 1149.692,
            "y": 632.53
          }
        },
        "grip": {
          "alphaBounds": [
            94,
            716,
            266,
            941
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 91,
            "y": 713,
            "width": 178,
            "height": 231
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 159.575,
            "y": 746.134
          },
          "distal": {
            "x": 182.15,
            "y": 856.625
          }
        },
        "service": {
          "alphaBounds": [
            367,
            717,
            560,
            960
          ],
          "alphaBoundsThreshold": 128,
          "width": 193,
          "source": {
            "x": 364,
            "y": 714,
            "width": 199,
            "height": 249
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 457.762,
            "y": 749.535
          },
          "distal": {
            "x": 458.805,
            "y": 874.594
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            712,
            687,
            884,
            978
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 709,
            "y": 684,
            "width": 178,
            "height": 297
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 804.265,
            "y": 718.876
          },
          "distal": {
            "x": 781.483,
            "y": 930.7
          }
        },
        "fore": {
          "alphaBounds": [
            1036,
            703,
            1194,
            978
          ],
          "alphaBoundsThreshold": 128,
          "width": 158,
          "source": {
            "x": 1033,
            "y": 700,
            "width": 164,
            "height": 281
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1125.098,
            "y": 745.635
          },
          "distal": {
            "x": 1101.339,
            "y": 938.562
          }
        },
        "grip": {
          "alphaBounds": [
            74,
            998,
            247,
            1207
          ],
          "alphaBoundsThreshold": 128,
          "width": 173,
          "source": {
            "x": 71,
            "y": 995,
            "width": 179,
            "height": 215
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 182.805,
            "y": 1028.735
          },
          "distal": {
            "x": 153.427,
            "y": 1143.48
          }
        },
        "service": {
          "alphaBounds": [
            376,
            1001,
            578,
            1231
          ],
          "alphaBoundsThreshold": 128,
          "width": 202,
          "source": {
            "x": 373,
            "y": 998,
            "width": 208,
            "height": 236
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 492.092,
            "y": 1031.88
          },
          "distal": {
            "x": 481.644,
            "y": 1161.787
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          41,
          717,
          354,
          917
        ],
        "alphaBoundsThreshold": 128,
        "width": 313,
        "source": {
          "x": 38,
          "y": 714,
          "width": 319,
          "height": 206
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 197.5,
          "y": 803.274
        },
        "near": {
          "x": 109.468,
          "y": 872.556
        },
        "far": {
          "x": 305.093,
          "y": 868.634
        },
        "belt": {
          "x": 197.5,
          "y": 762.751
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            417,
            659,
            646,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 229,
          "source": {
            "x": 414,
            "y": 656,
            "width": 235,
            "height": 297
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 521.843,
            "y": 706.158
          },
          "distal": {
            "x": 557.71,
            "y": 913.194
          }
        },
        "lower": {
          "alphaBounds": [
            733,
            667,
            874,
            954
          ],
          "alphaBoundsThreshold": 128,
          "width": 141,
          "source": {
            "x": 730,
            "y": 664,
            "width": 147,
            "height": 293
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 808.344,
            "y": 723.477
          },
          "distal": {
            "x": 800.809,
            "y": 922.88
          }
        },
        "boot": {
          "alphaBounds": [
            998,
            869,
            1226,
            969
          ],
          "alphaBoundsThreshold": 128,
          "width": 228,
          "source": {
            "x": 995,
            "y": 866,
            "width": 234,
            "height": 106
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1065.214,
            "y": 925.25
          },
          "proximal": {
            "x": 1065.214,
            "y": 925.25
          },
          "sole": {
            "x": 1141,
            "y": 968
          },
          "distal": {
            "x": 1141,
            "y": 968
          },
          "heel": {
            "x": 1023.04,
            "y": 959.972
          },
          "toe": {
            "x": 1203.596,
            "y": 959.972
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            80,
            957,
            368,
            1225
          ],
          "alphaBoundsThreshold": 128,
          "width": 288,
          "source": {
            "x": 77,
            "y": 954,
            "width": 294,
            "height": 274
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 187.441,
            "y": 1006.339
          },
          "distal": {
            "x": 276.974,
            "y": 1193.603
          }
        },
        "lower": {
          "alphaBounds": [
            434,
            956,
            621,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 187,
          "source": {
            "x": 431,
            "y": 953,
            "width": 193,
            "height": 284
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 533.166,
            "y": 1012.504
          },
          "distal": {
            "x": 513.333,
            "y": 1203.488
          }
        },
        "boot": {
          "alphaBounds": [
            714,
            1133,
            929,
            1229
          ],
          "alphaBoundsThreshold": 128,
          "width": 215,
          "source": {
            "x": 711,
            "y": 1130,
            "width": 221,
            "height": 102
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 773.185,
            "y": 1185.869
          },
          "proximal": {
            "x": 773.185,
            "y": 1185.869
          },
          "sole": {
            "x": 855,
            "y": 1228
          },
          "distal": {
            "x": 855,
            "y": 1228
          },
          "heel": {
            "x": 736.949,
            "y": 1219.261
          },
          "toe": {
            "x": 908.466,
            "y": 1219.261
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          41,
          717,
          354,
          917
        ],
        "alphaBoundsThreshold": 128,
        "width": 313,
        "source": {
          "x": 38,
          "y": 714,
          "width": 319,
          "height": 206
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 197.5,
          "y": 803.274
        },
        "near": {
          "x": 109.468,
          "y": 872.556
        },
        "far": {
          "x": 305.093,
          "y": 868.634
        },
        "belt": {
          "x": 197.5,
          "y": 762.751
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            417,
            659,
            646,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 229,
          "source": {
            "x": 414,
            "y": 656,
            "width": 235,
            "height": 297
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 521.843,
            "y": 706.158
          },
          "distal": {
            "x": 557.71,
            "y": 913.194
          }
        },
        "lower": {
          "alphaBounds": [
            733,
            667,
            874,
            954
          ],
          "alphaBoundsThreshold": 128,
          "width": 141,
          "source": {
            "x": 730,
            "y": 664,
            "width": 147,
            "height": 293
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 808.344,
            "y": 723.477
          },
          "distal": {
            "x": 800.809,
            "y": 922.88
          }
        },
        "boot": {
          "alphaBounds": [
            963,
            247,
            1213,
            357
          ],
          "alphaBoundsThreshold": 128,
          "width": 250,
          "source": {
            "x": 960,
            "y": 244,
            "width": 256,
            "height": 116
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1139.301,
            "y": 308.875
          },
          "proximal": {
            "x": 1139.301,
            "y": 308.875
          },
          "sole": {
            "x": 1057,
            "y": 356
          },
          "distal": {
            "x": 1057,
            "y": 356
          },
          "heel": {
            "x": 1185.543,
            "y": 347.069
          },
          "toe": {
            "x": 987.566,
            "y": 347.069
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            80,
            957,
            368,
            1225
          ],
          "alphaBoundsThreshold": 128,
          "width": 288,
          "source": {
            "x": 77,
            "y": 954,
            "width": 294,
            "height": 274
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 187.441,
            "y": 1006.339
          },
          "distal": {
            "x": 276.974,
            "y": 1193.603
          }
        },
        "lower": {
          "alphaBounds": [
            434,
            956,
            621,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 187,
          "source": {
            "x": 431,
            "y": 953,
            "width": 193,
            "height": 284
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 533.166,
            "y": 1012.504
          },
          "distal": {
            "x": 513.333,
            "y": 1203.488
          }
        },
        "boot": {
          "alphaBounds": [
            664,
            543,
            913,
            655
          ],
          "alphaBoundsThreshold": 128,
          "width": 249,
          "source": {
            "x": 661,
            "y": 540,
            "width": 255,
            "height": 118
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 844.456,
            "y": 604.681
          },
          "proximal": {
            "x": 844.456,
            "y": 604.681
          },
          "sole": {
            "x": 741,
            "y": 654
          },
          "distal": {
            "x": 741,
            "y": 654
          },
          "heel": {
            "x": 886.422,
            "y": 643.638
          },
          "toe": {
            "x": 687.781,
            "y": 643.638
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "waistPouches": {
      "right": {
        "alphaBounds": [
          673,
          1052,
          886,
          1179
        ],
        "alphaBoundsThreshold": 128,
        "width": 213,
        "source": {
          "x": 670,
          "y": 1049,
          "width": 219,
          "height": 133
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "mount": {
          "x": 779.5,
          "y": 1070
        },
        "sourceFacing": 1,
        "scale": 0.13
      },
      "left": {
        "alphaBounds": [
          986,
          1056,
          1209,
          1180
        ],
        "alphaBoundsThreshold": 128,
        "width": 223,
        "source": {
          "x": 983,
          "y": 1053,
          "width": 229,
          "height": 130
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "mount": {
          "x": 1097.5,
          "y": 1074
        },
        "sourceFacing": -1,
        "scale": 0.13
      }
    }
  },
  "navarro-jacket": {
    "slug": "navarro-jacket",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v181.navarro-jacket.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV181:navarro-jacket:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v181/navarro-jacket/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "b1e016b352797b3423b3a46005e398f3a65bcb278bb3dc0bbdd95d6944e134cd",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v181.navarro-jacket.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV181:navarro-jacket:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v181/navarro-jacket/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "46269215106236b7766f5b1dd87b16c31410ed9a4aac56f23801174d1b0a1a92",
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
          59,
          1225,
          335
        ],
        "alphaBoundsThreshold": 128,
        "width": 239,
        "source": {
          "x": 983,
          "y": 56,
          "width": 245,
          "height": 282
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1035.562,
            "y": 178.059
          },
          "far": {
            "x": 1185.351,
            "y": 155.329
          },
          "waist": {
            "x": 1122.571,
            "y": 296.035
          }
        },
        "apertures": {
          "neck": {
            "x": 1125,
            "y": 88
          },
          "arm": {
            "x": 1021,
            "y": 161
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1249,
          "armPixels": 2371,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          68,
          378,
          304,
          645
        ],
        "alphaBoundsThreshold": 128,
        "width": 236,
        "source": {
          "x": 65,
          "y": 375,
          "width": 242,
          "height": 273
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 147.79,
            "y": 491.977
          },
          "far": {
            "x": 277.029,
            "y": 464.537
          },
          "waist": {
            "x": 182.629,
            "y": 607.008
          }
        },
        "apertures": {
          "neck": {
            "x": 211,
            "y": 415
          },
          "arm": {
            "x": 104,
            "y": 460
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1124,
          "armPixels": 2316,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          357,
          396,
          622,
          651
        ],
        "alphaBoundsThreshold": 128,
        "width": 265,
        "source": {
          "x": 354,
          "y": 393,
          "width": 271,
          "height": 261
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 429.273,
            "y": 521.339
          },
          "far": {
            "x": 580.702,
            "y": 485.682
          },
          "waist": {
            "x": 479.749,
            "y": 616.424
          }
        },
        "apertures": {
          "neck": {
            "x": 556,
            "y": 429
          },
          "arm": {
            "x": 430,
            "y": 513
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1291,
          "armPixels": 2199,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            721,
            374,
            870,
            665
          ],
          "alphaBoundsThreshold": 128,
          "width": 149,
          "source": {
            "x": 718,
            "y": 371,
            "width": 155,
            "height": 297
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 793.869,
            "y": 406.446
          },
          "distal": {
            "x": 794.957,
            "y": 612.275
          }
        },
        "fore": {
          "alphaBounds": [
            1035,
            388,
            1194,
            674
          ],
          "alphaBoundsThreshold": 128,
          "width": 159,
          "source": {
            "x": 1032,
            "y": 385,
            "width": 165,
            "height": 292
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1105.147,
            "y": 437.459
          },
          "distal": {
            "x": 1148.405,
            "y": 629.917
          }
        },
        "grip": {
          "alphaBounds": [
            95,
            717,
            267,
            941
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 92,
            "y": 714,
            "width": 178,
            "height": 230
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 160.575,
            "y": 747.0
          },
          "distal": {
            "x": 183.15,
            "y": 857.0
          }
        },
        "service": {
          "alphaBounds": [
            368,
            716,
            560,
            961
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 365,
            "y": 713,
            "width": 198,
            "height": 251
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 458.292,
            "y": 748.803
          },
          "distal": {
            "x": 459.329,
            "y": 874.891
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            713,
            688,
            885,
            976
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 710,
            "y": 685,
            "width": 178,
            "height": 294
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 805.265,
            "y": 719.547
          },
          "distal": {
            "x": 782.483,
            "y": 929.188
          }
        },
        "fore": {
          "alphaBounds": [
            1037,
            708,
            1191,
            976
          ],
          "alphaBoundsThreshold": 128,
          "width": 154,
          "source": {
            "x": 1034,
            "y": 705,
            "width": 160,
            "height": 274
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1123.842,
            "y": 749.55
          },
          "distal": {
            "x": 1100.684,
            "y": 937.566
          }
        },
        "grip": {
          "alphaBounds": [
            77,
            999,
            247,
            1205
          ],
          "alphaBoundsThreshold": 128,
          "width": 170,
          "source": {
            "x": 74,
            "y": 996,
            "width": 176,
            "height": 212
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 183.918,
            "y": 1029.294
          },
          "distal": {
            "x": 155.05,
            "y": 1142.392
          }
        },
        "service": {
          "alphaBounds": [
            377,
            1003,
            578,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 201,
          "source": {
            "x": 374,
            "y": 1000,
            "width": 207,
            "height": 233
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 492.518,
            "y": 1033.477
          },
          "distal": {
            "x": 482.121,
            "y": 1161.69
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          43,
          710,
          349,
          915
        ],
        "alphaBoundsThreshold": 128,
        "width": 306,
        "source": {
          "x": 40,
          "y": 707,
          "width": 312,
          "height": 211
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 196.0,
          "y": 798.431
        },
        "near": {
          "x": 109.937,
          "y": 869.445
        },
        "far": {
          "x": 301.187,
          "y": 865.425
        },
        "belt": {
          "x": 196.0,
          "y": 756.895
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            409,
            664,
            644,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 235,
          "source": {
            "x": 406,
            "y": 661,
            "width": 241,
            "height": 293
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.59,
            "y": 710.51
          },
          "distal": {
            "x": 553.397,
            "y": 914.7
          }
        },
        "lower": {
          "alphaBounds": [
            731,
            665,
            882,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 151,
          "source": {
            "x": 728,
            "y": 662,
            "width": 157,
            "height": 292
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 811.687,
            "y": 721.28
          },
          "distal": {
            "x": 803.619,
            "y": 919.988
          }
        },
        "boot": {
          "alphaBounds": [
            1013,
            821,
            1211,
            967
          ],
          "alphaBoundsThreshold": 128,
          "width": 198,
          "source": {
            "x": 1010,
            "y": 818,
            "width": 204,
            "height": 152
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1071.37,
            "y": 903.125
          },
          "proximal": {
            "x": 1071.37,
            "y": 903.125
          },
          "sole": {
            "x": 1137,
            "y": 966
          },
          "distal": {
            "x": 1137,
            "y": 966
          },
          "heel": {
            "x": 1034.746,
            "y": 953.819
          },
          "toe": {
            "x": 1191.543,
            "y": 953.819
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            77,
            959,
            371,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 294,
          "source": {
            "x": 74,
            "y": 956,
            "width": 300,
            "height": 277
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 186.679,
            "y": 1008.891
          },
          "distal": {
            "x": 278.078,
            "y": 1198.252
          }
        },
        "lower": {
          "alphaBounds": [
            430,
            958,
            622,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 427,
            "y": 955,
            "width": 198,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 531.818,
            "y": 1014.098
          },
          "distal": {
            "x": 511.454,
            "y": 1203.707
          }
        },
        "boot": {
          "alphaBounds": [
            736,
            1058,
            976,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 240,
          "source": {
            "x": 733,
            "y": 1055,
            "width": 246,
            "height": 181
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 802.067,
            "y": 1154.376
          },
          "proximal": {
            "x": 802.067,
            "y": 1154.376
          },
          "sole": {
            "x": 795,
            "y": 1232
          },
          "distal": {
            "x": 795,
            "y": 1232
          },
          "heel": {
            "x": 761.618,
            "y": 1215.247
          },
          "toe": {
            "x": 953.079,
            "y": 1215.247
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          43,
          710,
          349,
          915
        ],
        "alphaBoundsThreshold": 128,
        "width": 306,
        "source": {
          "x": 40,
          "y": 707,
          "width": 312,
          "height": 211
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 196.0,
          "y": 798.431
        },
        "near": {
          "x": 109.937,
          "y": 869.445
        },
        "far": {
          "x": 301.187,
          "y": 865.425
        },
        "belt": {
          "x": 196.0,
          "y": 756.895
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            409,
            664,
            644,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 235,
          "source": {
            "x": 406,
            "y": 661,
            "width": 241,
            "height": 293
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.59,
            "y": 710.51
          },
          "distal": {
            "x": 553.397,
            "y": 914.7
          }
        },
        "lower": {
          "alphaBounds": [
            731,
            665,
            882,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 151,
          "source": {
            "x": 728,
            "y": 662,
            "width": 157,
            "height": 292
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 811.687,
            "y": 721.28
          },
          "distal": {
            "x": 803.619,
            "y": 919.988
          }
        },
        "boot": {
          "alphaBounds": [
            973,
            189,
            1209,
            361
          ],
          "alphaBoundsThreshold": 128,
          "width": 236,
          "source": {
            "x": 970,
            "y": 186,
            "width": 242,
            "height": 178
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1139.428,
            "y": 285.75
          },
          "proximal": {
            "x": 1139.428,
            "y": 285.75
          },
          "sole": {
            "x": 1061,
            "y": 360
          },
          "distal": {
            "x": 1061,
            "y": 360
          },
          "heel": {
            "x": 1183.081,
            "y": 345.472
          },
          "toe": {
            "x": 996.19,
            "y": 345.472
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            77,
            959,
            371,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 294,
          "source": {
            "x": 74,
            "y": 956,
            "width": 300,
            "height": 277
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 186.679,
            "y": 1008.891
          },
          "distal": {
            "x": 278.078,
            "y": 1198.252
          }
        },
        "lower": {
          "alphaBounds": [
            430,
            958,
            622,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 427,
            "y": 955,
            "width": 198,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 531.818,
            "y": 1014.098
          },
          "distal": {
            "x": 511.454,
            "y": 1203.707
          }
        },
        "boot": {
          "alphaBounds": [
            685,
            486,
            905,
            649
          ],
          "alphaBoundsThreshold": 128,
          "width": 220,
          "source": {
            "x": 682,
            "y": 483,
            "width": 226,
            "height": 169
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 844.439,
            "y": 575.768
          },
          "proximal": {
            "x": 844.439,
            "y": 575.768
          },
          "sole": {
            "x": 766,
            "y": 648
          },
          "distal": {
            "x": 766,
            "y": 648
          },
          "heel": {
            "x": 881.517,
            "y": 632.464
          },
          "toe": {
            "x": 706.012,
            "y": 632.464
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V181 = freeze(Object.values(PLAYER_COSTUME_PARTS_V181)
  .flatMap(kit => [kit.upperAsset, kit.legAsset]));
export const PLAYER_COSTUME_LEG_DEFINITIONS_V181 = freeze(Object.fromEntries(
  Object.values(PLAYER_COSTUME_PARTS_V181).map(kit => [`legs-${kit.slug}-v181`,
    { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
const outfit = (slug, name, sourceWork, sourceCharacter, description, references, limits) => ({
  id: `outfit-${slug}-v181`, costumeId: `franchise-${slug}`, slug, name, label: name,
  sourceWork, sourceCharacter, description, collection: 'franchise-modular-v181',
  provenance: 'film-and-costume-production-reference-adaptation', references, limits,
  exact: false, cosmeticOnly: true, runtimeMode: 'separated-echo9-parts',
  slots: { helmet: null, mask: null, torso: `torso-${slug}-v181`,
    arms: `arms-${slug}-v181`, legs: `legs-${slug}-v181`, back: null }
});
export const PLAYER_COSTUME_OUTFITS_V181 = freeze([
  { ...outfit('andy-coveralls', 'Combinaison grise · adaptation Andy', 'Alien: Romulus (2024)', 'Andy',
    'Combinaison grise à capuche rabattue et poches zippées, bras et jambes séparés ; pochette de ceinture amovible.',
    ['https://www.caftcad.com/alien-romulus', 'https://nofilmschool.com/carlos-rosario-alien-romulus',
     'https://www.dazeddigital.com/fashion/article/64405/1/alien-romulus-costume-designer-carlos-rosario-fede-alvarez-cailee-spaeny'],
    ['Photographie studio de la combinaison et entretien du chef costumier inspectés.',
     'Seul le fabricant Crafted Society est attesté pour les chaussures : modèle exact non établi ; chaussures grises sans marque adaptées pour le jeu.',
     'Écusson, coutures et vue opposée interprétés ; fidélité exacte non certifiée.']),
    slots: { helmet:null, mask:null, torso:'torso-andy-coveralls-v181', arms:'arms-andy-coveralls-v181',
      legs:'legs-andy-coveralls-v181', back:'back-andy-pouch-v181' } },
  outfit('navarro-jacket', 'Tenue d’aviatrice · adaptation Navarro', 'Alien: Romulus (2024)', 'Navarro',
    'Blouson en cuir brun, chemise corail à palmiers et pantalon de travail à empiècements ; tenue adaptée sur votre opérateur.',
    ['https://www.motionpictures.org/2024/09/designed-to-shred-how-alien-romulus-costume-designer-carlos-rosario-stylized-horror/',
     'https://www.caftcad.com/alien-romulus'],
    ['Blouson guidé par la photographie studio ; motif guidé par la photographie de la chemise originale dans l’atelier.',
     'Pantalon et bottes guidés par l’illustration de production créditée à James Casey Holland et Carlos Rosario : conformité finale du film non établie.',
     'Motif de tissu, écusson, accessoires et vue opposée interprétés ; fidélité exacte non certifiée.'])
]);
export const COSTUME_APPEARANCE_ITEMS_V181 = freeze(PLAYER_COSTUME_OUTFITS_V181.flatMap(outfit =>
  ['torso', 'arms', 'legs', ...(outfit.slots.back ? ['back'] : [])].map(slot => ({ id: outfit.slots[slot], slot,
    name: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', back:'Pochette de ceinture'}[slot]} · ${outfit.name}`,
    label: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', back:'Pochette de ceinture'}[slot]} · ${outfit.name}`,
    description: outfit.description, rigType: 'echo9', cosmeticOnly: true, exact: false,
    collection: outfit.collection, sourceWork: outfit.sourceWork,
    sourceCharacter: outfit.sourceCharacter, provenance: outfit.provenance }))));
export const COSTUME_APPEARANCE_PRESETS_V181 = freeze(PLAYER_COSTUME_OUTFITS_V181.map(outfit => ({
  id: outfit.id, name: outfit.name, label: outfit.label, description: outfit.description,
  sourceWork: outfit.sourceWork, sourceCharacter: outfit.sourceCharacter,
  collection: outfit.collection, cosmeticOnly: true, provenance: outfit.provenance,
  exact: false, slots: outfit.slots
})));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V181).map(kit => [`torso-${kit.slug}-v181`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V181).map(kit => [`arms-${kit.slug}-v181`, kit]));
export function getPlayerCostumeTorsoV181(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV181(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}

// The two native pouch views are distinct optional components, not baked into
// a torso/pelvis and not an equipment item. They follow the clothing belt.
export function getPlayerCostumeWaistPouchV181(id, facing = 1) {
  if (id !== 'back-andy-pouch-v181') return null;
  const kit = PLAYER_COSTUME_PARTS_V181['andy-coveralls'];
  return { asset: kit.upperAsset, part: kit.waistPouches[facing < 0 ? 'left' : 'right'] };
}

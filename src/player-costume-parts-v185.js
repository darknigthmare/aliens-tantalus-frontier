// Original image-generation PNG bytes preserved. Designer-photograph adaptations on Echo9.
// No source-character identity, functional equipment or canonical 1:1 approval is inferred.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V185 = freeze({
  "rain-pressure": {
    "slug": "rain-pressure",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v185.rain-pressure.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV185:rain-pressure:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v185/rain-pressure/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "033969bf9508ee270294de5fba3ce1091c04b83dbd2fa1961428a4ff5198591f",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v185.rain-pressure.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV185:rain-pressure:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v185/rain-pressure/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "d8c37e9e443eec53af25b670d61264124bda6f76a7c9ed5464576a3e401593a4",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          968,
          38,
          1225,
          356
        ],
        "alphaBoundsThreshold": 128,
        "width": 257,
        "source": {
          "x": 965,
          "y": 35,
          "width": 263,
          "height": 324
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1021.295,
            "y": 175.176
          },
          "far": {
            "x": 1182.365,
            "y": 148.988
          },
          "waist": {
            "x": 1114.856,
            "y": 311.106
          }
        },
        "apertures": {
          "neck": {
            "x": 1117,
            "y": 70
          },
          "arm": {
            "x": 1013,
            "y": 160
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1490,
          "armPixels": 4138,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          31,
          389,
          287,
          692
        ],
        "alphaBoundsThreshold": 128,
        "width": 256,
        "source": {
          "x": 28,
          "y": 386,
          "width": 262,
          "height": 309
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 117.552,
            "y": 518.344
          },
          "far": {
            "x": 257.743,
            "y": 487.206
          },
          "waist": {
            "x": 155.343,
            "y": 648.886
          }
        },
        "apertures": {
          "neck": {
            "x": 196,
            "y": 426
          },
          "arm": {
            "x": 78,
            "y": 484
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1346,
          "armPixels": 3829,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          324,
          416,
          604,
          687
        ],
        "alphaBoundsThreshold": 128,
        "width": 280,
        "source": {
          "x": 321,
          "y": 413,
          "width": 286,
          "height": 277
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 400.363,
            "y": 549.203
          },
          "far": {
            "x": 560.365,
            "y": 511.31
          },
          "waist": {
            "x": 453.697,
            "y": 650.254
          }
        },
        "apertures": {
          "neck": {
            "x": 532,
            "y": 461
          },
          "arm": {
            "x": 390,
            "y": 550
          }
        },
        "apertureMeasurements": {
          "neckPixels": 2018,
          "armPixels": 2507,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            689,
            385,
            850,
            690
          ],
          "alphaBoundsThreshold": 128,
          "width": 161,
          "source": {
            "x": 686,
            "y": 382,
            "width": 167,
            "height": 311
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 767.738,
            "y": 419.006
          },
          "distal": {
            "x": 768.913,
            "y": 634.738
          }
        },
        "fore": {
          "alphaBounds": [
            1012,
            387,
            1177,
            695
          ],
          "alphaBoundsThreshold": 128,
          "width": 165,
          "source": {
            "x": 1009,
            "y": 384,
            "width": 171,
            "height": 314
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1084.794,
            "y": 440.264
          },
          "distal": {
            "x": 1129.684,
            "y": 647.526
          }
        },
        "grip": {
          "alphaBounds": [
            71,
            716,
            258,
            956
          ],
          "alphaBoundsThreshold": 128,
          "width": 187,
          "source": {
            "x": 68,
            "y": 713,
            "width": 193,
            "height": 246
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 142.293,
            "y": 748.143
          },
          "distal": {
            "x": 166.838,
            "y": 866
          }
        },
        "service": {
          "alphaBounds": [
            335,
            715,
            557,
            970
          ],
          "alphaBoundsThreshold": 128,
          "width": 222,
          "source": {
            "x": 332,
            "y": 712,
            "width": 228,
            "height": 261
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 439.4,
            "y": 749.142
          },
          "distal": {
            "x": 440.6,
            "y": 880.377
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            676,
            697,
            845,
            974
          ],
          "alphaBoundsThreshold": 128,
          "width": 169,
          "source": {
            "x": 673,
            "y": 694,
            "width": 175,
            "height": 283
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 766.655,
            "y": 727.343
          },
          "distal": {
            "x": 744.271,
            "y": 928.975
          }
        },
        "fore": {
          "alphaBounds": [
            1015,
            708,
            1187,
            983
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 1012,
            "y": 705,
            "width": 178,
            "height": 281
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1111.992,
            "y": 750.635
          },
          "distal": {
            "x": 1086.128,
            "y": 943.562
          }
        },
        "grip": {
          "alphaBounds": [
            35,
            994,
            221,
            1221
          ],
          "alphaBoundsThreshold": 128,
          "width": 186,
          "source": {
            "x": 32,
            "y": 991,
            "width": 192,
            "height": 233
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 151.981,
            "y": 1027.382
          },
          "distal": {
            "x": 120.396,
            "y": 1152.009
          }
        },
        "service": {
          "alphaBounds": [
            285,
            995,
            497,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 212,
          "source": {
            "x": 282,
            "y": 992,
            "width": 218,
            "height": 245
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 406.839,
            "y": 1027.088
          },
          "distal": {
            "x": 395.874,
            "y": 1162.079
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          36,
          694,
          353,
          923
        ],
        "alphaBoundsThreshold": 128,
        "width": 317,
        "source": {
          "x": 33,
          "y": 691,
          "width": 323,
          "height": 235
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 194.5,
          "y": 792.784
        },
        "near": {
          "x": 105.343,
          "y": 872.112
        },
        "far": {
          "x": 303.468,
          "y": 867.621
        },
        "belt": {
          "x": 194.5,
          "y": 746.386
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            400,
            660,
            646,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 246,
          "source": {
            "x": 397,
            "y": 657,
            "width": 252,
            "height": 297
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 512.627,
            "y": 707.158
          },
          "distal": {
            "x": 551.156,
            "y": 914.194
          }
        },
        "lower": {
          "alphaBounds": [
            722,
            660,
            870,
            965
          ],
          "alphaBoundsThreshold": 128,
          "width": 148,
          "source": {
            "x": 719,
            "y": 657,
            "width": 154,
            "height": 311
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 801.084,
            "y": 720.019
          },
          "distal": {
            "x": 793.176,
            "y": 931.929
          }
        },
        "boot": {
          "alphaBounds": [
            957,
            804,
            1220,
            981
          ],
          "alphaBoundsThreshold": 128,
          "width": 263,
          "source": {
            "x": 954,
            "y": 801,
            "width": 269,
            "height": 183
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1034.533,
            "y": 903.562
          },
          "proximal": {
            "x": 1034.533,
            "y": 903.562
          },
          "sole": {
            "x": 1122,
            "y": 980
          },
          "distal": {
            "x": 1122,
            "y": 980
          },
          "heel": {
            "x": 985.884,
            "y": 965.02
          },
          "toe": {
            "x": 1194.156,
            "y": 965.02
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            81,
            963,
            372,
            1239
          ],
          "alphaBoundsThreshold": 128,
          "width": 291,
          "source": {
            "x": 78,
            "y": 960,
            "width": 297,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 189.56,
            "y": 1013.812
          },
          "distal": {
            "x": 280.026,
            "y": 1206.666
          }
        },
        "lower": {
          "alphaBounds": [
            450,
            964,
            593,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 143,
          "source": {
            "x": 447,
            "y": 961,
            "width": 149,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 525.833,
            "y": 1019.691
          },
          "distal": {
            "x": 510.666,
            "y": 1207.927
          }
        },
        "boot": {
          "alphaBounds": [
            708,
            1058,
            959,
            1231
          ],
          "alphaBoundsThreshold": 128,
          "width": 251,
          "source": {
            "x": 705,
            "y": 1055,
            "width": 257,
            "height": 179
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 777.095,
            "y": 1153.275
          },
          "proximal": {
            "x": 777.095,
            "y": 1153.275
          },
          "sole": {
            "x": 872,
            "y": 1230
          },
          "distal": {
            "x": 872,
            "y": 1230
          },
          "heel": {
            "x": 734.792,
            "y": 1213.449
          },
          "toe": {
            "x": 935.028,
            "y": 1213.449
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          36,
          694,
          353,
          923
        ],
        "alphaBoundsThreshold": 128,
        "width": 317,
        "source": {
          "x": 33,
          "y": 691,
          "width": 323,
          "height": 235
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 194.5,
          "y": 792.784
        },
        "near": {
          "x": 105.343,
          "y": 872.112
        },
        "far": {
          "x": 303.468,
          "y": 867.621
        },
        "belt": {
          "x": 194.5,
          "y": 746.386
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            400,
            660,
            646,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 246,
          "source": {
            "x": 397,
            "y": 657,
            "width": 252,
            "height": 297
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 512.627,
            "y": 707.158
          },
          "distal": {
            "x": 551.156,
            "y": 914.194
          }
        },
        "lower": {
          "alphaBounds": [
            722,
            660,
            870,
            965
          ],
          "alphaBoundsThreshold": 128,
          "width": 148,
          "source": {
            "x": 719,
            "y": 657,
            "width": 154,
            "height": 311
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 801.084,
            "y": 720.019
          },
          "distal": {
            "x": 793.176,
            "y": 931.929
          }
        },
        "boot": {
          "alphaBounds": [
            928,
            182,
            1201,
            369
          ],
          "alphaBoundsThreshold": 128,
          "width": 273,
          "source": {
            "x": 925,
            "y": 179,
            "width": 279,
            "height": 193
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1120.52,
            "y": 287.188
          },
          "proximal": {
            "x": 1120.52,
            "y": 287.188
          },
          "sole": {
            "x": 997,
            "y": 368
          },
          "distal": {
            "x": 997,
            "y": 368
          },
          "heel": {
            "x": 1171.017,
            "y": 352.118
          },
          "toe": {
            "x": 954.826,
            "y": 352.118
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            81,
            963,
            372,
            1239
          ],
          "alphaBoundsThreshold": 128,
          "width": 291,
          "source": {
            "x": 78,
            "y": 960,
            "width": 297,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 189.56,
            "y": 1013.812
          },
          "distal": {
            "x": 280.026,
            "y": 1206.666
          }
        },
        "lower": {
          "alphaBounds": [
            450,
            964,
            593,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 143,
          "source": {
            "x": 447,
            "y": 961,
            "width": 149,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 525.833,
            "y": 1019.691
          },
          "distal": {
            "x": 510.666,
            "y": 1207.927
          }
        },
        "boot": {
          "alphaBounds": [
            648,
            475,
            914,
            648
          ],
          "alphaBoundsThreshold": 128,
          "width": 266,
          "source": {
            "x": 645,
            "y": 472,
            "width": 272,
            "height": 179
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 840.776,
            "y": 570.274
          },
          "proximal": {
            "x": 840.776,
            "y": 570.274
          },
          "sole": {
            "x": 745,
            "y": 647
          },
          "distal": {
            "x": 745,
            "y": 647
          },
          "heel": {
            "x": 885.607,
            "y": 630.449
          },
          "toe": {
            "x": 673.405,
            "y": 630.449
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "helmet": {
      "right": {
        "asset": {
          "id": "player.echo9.costume-parts-v185.rain-pressure.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV185:rain-pressure:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v185/rain-pressure/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "033969bf9508ee270294de5fba3ce1091c04b83dbd2fa1961428a4ff5198591f",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            536,
            980,
            729,
            1220
          ],
          "alphaBoundsThreshold": 128,
          "width": 193,
          "source": {
            "x": 533,
            "y": 977,
            "width": 199,
            "height": 246
          },
          "ear": {
            "x": 603.55,
            "y": 1124
          },
          "sourceFacing": 1,
          "fitScale": 1.142487,
          "apertures": {
            "face": {
              "x": 675,
              "y": 1101
            }
          },
          "apertureMeasurements": {
            "facePixels": 7061,
            "maxAlpha": 16
          },
          "pivotMethod": "measured separate helmet/hood; native calibration required"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v185.rain-pressure.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV185:rain-pressure:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v185/rain-pressure/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "033969bf9508ee270294de5fba3ce1091c04b83dbd2fa1961428a4ff5198591f",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            771,
            978,
            974,
            1221
          ],
          "alphaBoundsThreshold": 128,
          "width": 203,
          "source": {
            "x": 768,
            "y": 975,
            "width": 209,
            "height": 249
          },
          "ear": {
            "x": 902.95,
            "y": 1123.8
          },
          "sourceFacing": -1,
          "fitScale": 1.086207,
          "apertures": {
            "face": {
              "x": 827,
              "y": 1102
            }
          },
          "apertureMeasurements": {
            "facePixels": 7445,
            "maxAlpha": 16
          },
          "pivotMethod": "measured separate helmet/hood; native calibration required"
        }
      }
    },
    "back": {
      "asset": {
        "id": "player.echo9.costume-parts-v185.rain-pressure.upper",
        "kind": "costume-upper-parts",
        "rigType": "echo9",
        "imageKey": "playerCostumePartsV185:rain-pressure:upper",
        "path": "/assets/openai/sprites/player/costume-parts-v185/rain-pressure/upper.png",
        "sourceWidth": 1254,
        "sourceHeight": 1254,
        "width": 1254,
        "height": 1254,
        "sha256": "033969bf9508ee270294de5fba3ce1091c04b83dbd2fa1961428a4ff5198591f",
        "sourceFacing": 1,
        "exact": false,
        "visualStatus": "adapted-separated-outfit-parts",
        "provenance": "imagegen-adaptation-of-documented-costume-reference",
        "pixelEditsAfterGeneration": false
      },
      "part": {
        "alphaBounds": [
          1010,
          1001,
          1220,
          1212
        ],
        "alphaBoundsThreshold": 128,
        "width": 210,
        "source": {
          "x": 1007,
          "y": 998,
          "width": 216,
          "height": 217
        },
        "mount": {
          "x": 1184.3,
          "y": 1043.2
        },
        "sourceFacing": 1,
        "scaleX": 0.177881,
        "scaleY": 0.312796,
        "pivotMethod": "measured independent pack; existing spine/shoulder attachment"
      }
    }
  },
  "romulus-hazmat": {
    "slug": "romulus-hazmat",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v185.romulus-hazmat.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV185:romulus-hazmat:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v185/romulus-hazmat/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "a529549939ff24ba89af394762879d23c01a9284f7d509fa486cb46403d01a55",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v185.romulus-hazmat.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV185:romulus-hazmat:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v185/romulus-hazmat/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "ab35a0f9a940a02c2b58096b3c15b5381949f7dcdf7a0e9ea5913973bd09c855",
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
          42,
          1224,
          352
        ],
        "alphaBoundsThreshold": 128,
        "width": 252,
        "source": {
          "x": 969,
          "y": 39,
          "width": 258,
          "height": 316
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1024.258,
            "y": 175.725
          },
          "far": {
            "x": 1182.194,
            "y": 150.196
          },
          "waist": {
            "x": 1115.999,
            "y": 308.236
          }
        },
        "apertures": {
          "neck": {
            "x": 1115,
            "y": 83
          },
          "arm": {
            "x": 1021,
            "y": 171
          }
        },
        "apertureMeasurements": {
          "neckPixels": 41,
          "armPixels": 3024,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          40,
          391,
          289,
          694
        ],
        "alphaBoundsThreshold": 128,
        "width": 249,
        "source": {
          "x": 37,
          "y": 388,
          "width": 255,
          "height": 309
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 124.186,
            "y": 520.344
          },
          "far": {
            "x": 260.543,
            "y": 489.206
          },
          "waist": {
            "x": 160.943,
            "y": 650.886
          }
        },
        "apertures": {
          "neck": {
            "x": 203,
            "y": 444
          },
          "arm": {
            "x": 86,
            "y": 503
          }
        },
        "apertureMeasurements": {
          "neckPixels": 232,
          "armPixels": 2106,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          326,
          420,
          607,
          697
        ],
        "alphaBoundsThreshold": 128,
        "width": 281,
        "source": {
          "x": 323,
          "y": 417,
          "width": 287,
          "height": 283
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 402.636,
            "y": 556.152
          },
          "far": {
            "x": 563.209,
            "y": 517.42
          },
          "waist": {
            "x": 456.16,
            "y": 659.44
          }
        },
        "apertures": {
          "neck": {
            "x": 525,
            "y": 476
          },
          "arm": {
            "x": 395,
            "y": 559
          }
        },
        "apertureMeasurements": {
          "neckPixels": 308,
          "armPixels": 2093,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            681,
            394,
            857,
            698
          ],
          "alphaBoundsThreshold": 128,
          "width": 176,
          "source": {
            "x": 678,
            "y": 391,
            "width": 182,
            "height": 310
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 767.074,
            "y": 427.894
          },
          "distal": {
            "x": 768.358,
            "y": 642.919
          }
        },
        "fore": {
          "alphaBounds": [
            1011,
            392,
            1177,
            699
          ],
          "alphaBoundsThreshold": 128,
          "width": 166,
          "source": {
            "x": 1008,
            "y": 389,
            "width": 172,
            "height": 313
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1084.235,
            "y": 445.091
          },
          "distal": {
            "x": 1129.397,
            "y": 651.681
          }
        },
        "grip": {
          "alphaBounds": [
            64,
            722,
            252,
            956
          ],
          "alphaBoundsThreshold": 128,
          "width": 188,
          "source": {
            "x": 61,
            "y": 719,
            "width": 194,
            "height": 240
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 135.675,
            "y": 753.34
          },
          "distal": {
            "x": 160.351,
            "y": 868.25
          }
        },
        "service": {
          "alphaBounds": [
            331,
            721,
            545,
            967
          ],
          "alphaBoundsThreshold": 128,
          "width": 214,
          "source": {
            "x": 328,
            "y": 718,
            "width": 220,
            "height": 252
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 431.638,
            "y": 753.937
          },
          "distal": {
            "x": 432.794,
            "y": 880.54
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            672,
            708,
            843,
            978
          ],
          "alphaBoundsThreshold": 128,
          "width": 171,
          "source": {
            "x": 669,
            "y": 705,
            "width": 177,
            "height": 276
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 763.728,
            "y": 737.576
          },
          "distal": {
            "x": 741.079,
            "y": 934.113
          }
        },
        "fore": {
          "alphaBounds": [
            1020,
            714,
            1197,
            983
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 1017,
            "y": 711,
            "width": 183,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1119.812,
            "y": 755.705
          },
          "distal": {
            "x": 1093.195,
            "y": 944.423
          }
        },
        "grip": {
          "alphaBounds": [
            45,
            998,
            236,
            1224
          ],
          "alphaBoundsThreshold": 128,
          "width": 191,
          "source": {
            "x": 42,
            "y": 995,
            "width": 197,
            "height": 232
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 165.126,
            "y": 1031.235
          },
          "distal": {
            "x": 132.692,
            "y": 1155.313
          }
        },
        "service": {
          "alphaBounds": [
            314,
            999,
            530,
            1241
          ],
          "alphaBoundsThreshold": 128,
          "width": 216,
          "source": {
            "x": 311,
            "y": 996,
            "width": 222,
            "height": 248
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 438.138,
            "y": 1031.491
          },
          "distal": {
            "x": 426.966,
            "y": 1168.177
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          37,
          698,
          350,
          918
        ],
        "alphaBoundsThreshold": 128,
        "width": 313,
        "source": {
          "x": 34,
          "y": 695,
          "width": 319,
          "height": 226
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 193.5,
          "y": 792.902
        },
        "near": {
          "x": 105.468,
          "y": 869.112
        },
        "far": {
          "x": 301.093,
          "y": 864.797
        },
        "belt": {
          "x": 193.5,
          "y": 748.327
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            399,
            659,
            641,
            944
          ],
          "alphaBoundsThreshold": 128,
          "width": 242,
          "source": {
            "x": 396,
            "y": 656,
            "width": 248,
            "height": 291
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 509.795,
            "y": 705.186
          },
          "distal": {
            "x": 547.698,
            "y": 907.952
          }
        },
        "lower": {
          "alphaBounds": [
            721,
            660,
            868,
            955
          ],
          "alphaBoundsThreshold": 128,
          "width": 147,
          "source": {
            "x": 718,
            "y": 657,
            "width": 153,
            "height": 301
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 799.55,
            "y": 718.051
          },
          "distal": {
            "x": 791.695,
            "y": 923.013
          }
        },
        "boot": {
          "alphaBounds": [
            967,
            801,
            1222,
            979
          ],
          "alphaBoundsThreshold": 128,
          "width": 255,
          "source": {
            "x": 964,
            "y": 798,
            "width": 261,
            "height": 184
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1042.174,
            "y": 901.125
          },
          "proximal": {
            "x": 1042.174,
            "y": 901.125
          },
          "sole": {
            "x": 1127,
            "y": 978
          },
          "distal": {
            "x": 1127,
            "y": 978
          },
          "heel": {
            "x": 995.005,
            "y": 962.93
          },
          "toe": {
            "x": 1196.942,
            "y": 962.93
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            83,
            964,
            369,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 286,
          "source": {
            "x": 80,
            "y": 961,
            "width": 292,
            "height": 276
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 189.695,
            "y": 1013.707
          },
          "distal": {
            "x": 278.606,
            "y": 1202.369
          }
        },
        "lower": {
          "alphaBounds": [
            423,
            964,
            608,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 185,
          "source": {
            "x": 420,
            "y": 961,
            "width": 191,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 521.106,
            "y": 1018.675
          },
          "distal": {
            "x": 501.484,
            "y": 1203.476
          }
        },
        "boot": {
          "alphaBounds": [
            708,
            1054,
            964,
            1227
          ],
          "alphaBoundsThreshold": 128,
          "width": 256,
          "source": {
            "x": 705,
            "y": 1051,
            "width": 262,
            "height": 179
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 778.471,
            "y": 1149.275
          },
          "proximal": {
            "x": 778.471,
            "y": 1149.275
          },
          "sole": {
            "x": 876,
            "y": 1226
          },
          "distal": {
            "x": 876,
            "y": 1226
          },
          "heel": {
            "x": 735.326,
            "y": 1209.449
          },
          "toe": {
            "x": 939.55,
            "y": 1209.449
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          37,
          698,
          350,
          918
        ],
        "alphaBoundsThreshold": 128,
        "width": 313,
        "source": {
          "x": 34,
          "y": 695,
          "width": 319,
          "height": 226
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 193.5,
          "y": 792.902
        },
        "near": {
          "x": 105.468,
          "y": 869.112
        },
        "far": {
          "x": 301.093,
          "y": 864.797
        },
        "belt": {
          "x": 193.5,
          "y": 748.327
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            399,
            659,
            641,
            944
          ],
          "alphaBoundsThreshold": 128,
          "width": 242,
          "source": {
            "x": 396,
            "y": 656,
            "width": 248,
            "height": 291
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 509.795,
            "y": 705.186
          },
          "distal": {
            "x": 547.698,
            "y": 907.952
          }
        },
        "lower": {
          "alphaBounds": [
            721,
            660,
            868,
            955
          ],
          "alphaBoundsThreshold": 128,
          "width": 147,
          "source": {
            "x": 718,
            "y": 657,
            "width": 153,
            "height": 301
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 799.55,
            "y": 718.051
          },
          "distal": {
            "x": 791.695,
            "y": 923.013
          }
        },
        "boot": {
          "alphaBounds": [
            928,
            184,
            1197,
            364
          ],
          "alphaBoundsThreshold": 128,
          "width": 269,
          "source": {
            "x": 925,
            "y": 181,
            "width": 275,
            "height": 186
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1117.699,
            "y": 285.25
          },
          "proximal": {
            "x": 1117.699,
            "y": 285.25
          },
          "sole": {
            "x": 1028,
            "y": 363
          },
          "distal": {
            "x": 1028,
            "y": 363
          },
          "heel": {
            "x": 1167.456,
            "y": 347.75
          },
          "toe": {
            "x": 954.433,
            "y": 347.75
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            83,
            964,
            369,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 286,
          "source": {
            "x": 80,
            "y": 961,
            "width": 292,
            "height": 276
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 189.695,
            "y": 1013.707
          },
          "distal": {
            "x": 278.606,
            "y": 1202.369
          }
        },
        "lower": {
          "alphaBounds": [
            423,
            964,
            608,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 185,
          "source": {
            "x": 420,
            "y": 961,
            "width": 191,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 521.106,
            "y": 1018.675
          },
          "distal": {
            "x": 501.484,
            "y": 1203.476
          }
        },
        "boot": {
          "alphaBounds": [
            648,
            475,
            904,
            644
          ],
          "alphaBoundsThreshold": 128,
          "width": 256,
          "source": {
            "x": 645,
            "y": 472,
            "width": 262,
            "height": 175
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 833.528,
            "y": 568.071
          },
          "proximal": {
            "x": 833.528,
            "y": 568.071
          },
          "sole": {
            "x": 742,
            "y": 643
          },
          "distal": {
            "x": 742,
            "y": 643
          },
          "heel": {
            "x": 876.675,
            "y": 626.855
          },
          "toe": {
            "x": 672.45,
            "y": 626.855
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "helmet": {
      "right": {
        "asset": {
          "id": "player.echo9.costume-parts-v185.romulus-hazmat.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV185:romulus-hazmat:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v185/romulus-hazmat/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "a529549939ff24ba89af394762879d23c01a9284f7d509fa486cb46403d01a55",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            585,
            993,
            816,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 231,
          "source": {
            "x": 582,
            "y": 990,
            "width": 237,
            "height": 251
          },
          "ear": {
            "x": 665.85,
            "y": 1140
          },
          "sourceFacing": 1,
          "fitScale": 0.954545,
          "opaqueVisor": true,
          "pivotMethod": "measured separate helmet/hood; native calibration required"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v185.romulus-hazmat.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV185:romulus-hazmat:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v185/romulus-hazmat/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "a529549939ff24ba89af394762879d23c01a9284f7d509fa486cb46403d01a55",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            895,
            993,
            1119,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 224,
          "source": {
            "x": 892,
            "y": 990,
            "width": 230,
            "height": 251
          },
          "ear": {
            "x": 1040.6,
            "y": 1140
          },
          "sourceFacing": -1,
          "fitScale": 0.984375,
          "opaqueVisor": true,
          "pivotMethod": "measured separate helmet/hood; native calibration required"
        }
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V185 = freeze(Object.values(PLAYER_COSTUME_PARTS_V185)
  .flatMap(kit => [kit.upperAsset, kit.legAsset]));
export const PLAYER_COSTUME_LEG_DEFINITIONS_V185 = freeze(Object.fromEntries(
  Object.values(PLAYER_COSTUME_PARTS_V185).map(kit => [`legs-${kit.slug}-v185`,
    { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
const outfit = (slug, name, sourceWork, sourceCharacter, description, references, limits) => ({
  id: `outfit-${slug}-v185`, costumeId: `franchise-${slug}`, slug, name, label: name,
  sourceWork, sourceCharacter, description, collection: 'franchise-modular-v185',
  provenance: 'costume-designer-photograph-adaptation', references, limits,
  exact: false, cosmeticOnly: true, runtimeMode: 'separated-echo9-parts',
  slots: { helmet: `helmet-${slug}-v185`, mask: null, torso: `torso-${slug}-v185`,
    arms: `arms-${slug}-v185`, legs: `legs-${slug}-v185`, back: slug === 'rain-pressure' ? `back-${slug}-v185` : null }
});
export const PLAYER_COSTUME_OUTFITS_V185 = freeze([
  outfit('rain-pressure', 'Pression Renaissance · adaptation Rain', 'Alien: Romulus (2024)', 'Rain · combinaison de pression',
    'Coton ciré ocre matelassé, soufflets sombres et raccords gris vieillis ; casque et pack à deux cylindres cosmétiques amovibles, adaptés sur votre opérateur.',
    ['https://www.caftcad.com/alien-romulus'],
    ['Références : photographies du costume et du casque fournies par le costumier Carlos Rosario, avec un still officiel du studio.',
     'Face du torse partiellement visible, vues opposées, petits raccords et tuyaux adaptés ; visière rendue sans surface vitrée pour conserver votre visage.',
     'Casque et pack cosmétiques sans protection, réserve d’air, outil ou arme supplémentaires ; fidélité exacte non certifiée.']),
  outfit('romulus-hazmat', 'Récupération Renaissance · adaptation latex', 'Alien: Romulus (2024)', 'Équipe de récupération · essayage hazmat',
    'Combinaison latex jaune, harnais noir à trois lignes claires, gants et bottes noirs ; capuche à visière opaque amovible, sans pack dorsal inventé.',
    ['https://www.caftcad.com/alien-romulus'],
    ['Référence : photographie intégrale d’essayage du costumier Carlos Rosario et patch Renaissance ; aucune vue arrière inspectée.',
     'Vues opposées, plis et patch simplifiés ; visière noire opaque fidèle à l’essayage, identité de votre opérateur conservée sous la capuche.',
     'Capuche et tuyau purement cosmétiques ; aucun filtre, protection, outil ou arme fonctionnels ajoutés ; fidélité exacte non certifiée.'])
]);
export const COSTUME_APPEARANCE_ITEMS_V185 = freeze(PLAYER_COSTUME_OUTFITS_V185.flatMap(outfit =>
  ['torso', 'arms', 'legs', 'helmet', 'back'].filter(slot=>outfit.slots[slot]).map(slot => ({ id: outfit.slots[slot], slot,
    name: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:outfit.slug==='romulus-hazmat'?'Capuche hazmat':'Casque de pression', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    label: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:outfit.slug==='romulus-hazmat'?'Capuche hazmat':'Casque de pression', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    description: outfit.description, rigType: 'echo9', cosmeticOnly: true, exact: false,
    collection: outfit.collection, sourceWork: outfit.sourceWork,
    sourceCharacter: outfit.sourceCharacter, provenance: outfit.provenance }))));
export const COSTUME_APPEARANCE_PRESETS_V185 = freeze(PLAYER_COSTUME_OUTFITS_V185.map(outfit => ({
  id: outfit.id, name: outfit.name, label: outfit.label, description: outfit.description,
  sourceWork: outfit.sourceWork, sourceCharacter: outfit.sourceCharacter,
  collection: outfit.collection, cosmeticOnly: true, provenance: outfit.provenance,
  exact: false, slots: outfit.slots
})));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V185).map(kit => [`torso-${kit.slug}-v185`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V185).map(kit => [`arms-${kit.slug}-v185`, kit]));
export function getPlayerCostumeTorsoV185(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV185(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}

export function getPlayerCostumeHelmetV185(id, facing = 1) {
  const kit=Object.values(PLAYER_COSTUME_PARTS_V185).find(kit=>id===`helmet-${kit.slug}-v185`);
  return kit?.helmet[facing < 0 ? 'left' : 'right'] || null;
}
export function getPlayerCostumeBackV185(id) {
  return Object.values(PLAYER_COSTUME_PARTS_V185).find(kit=>id===`back-${kit.slug}-v185`)?.back || null;
}

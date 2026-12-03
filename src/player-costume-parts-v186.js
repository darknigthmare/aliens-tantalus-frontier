// Original image-generation PNG bytes preserved. Primary game-creator model/concept adaptations on Echo9.
// No source-character identity, functional equipment or canonical 1:1 approval is inferred.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V186 = freeze({
  "fireteam-ape-mk3": {
    "slug": "fireteam-ape-mk3",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v186.fireteam-ape-mk3.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV186:fireteam-ape-mk3:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v186/fireteam-ape-mk3/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "04e8ac88bcdaf157b2fcff599796826a0aee0adc3e903cc584e20219aea5de43",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v186.fireteam-ape-mk3.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV186:fireteam-ape-mk3:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v186/fireteam-ape-mk3/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "98c633e10ce8f801792c31ada5ae7af59818616f7be7c83fd5e320a006976f5b",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          974,
          34,
          1230,
          348
        ],
        "alphaBoundsThreshold": 128,
        "width": 256,
        "source": {
          "x": 971,
          "y": 31,
          "width": 262,
          "height": 320
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1027.087,
            "y": 169.451
          },
          "far": {
            "x": 1187.53,
            "y": 143.592
          },
          "waist": {
            "x": 1120.285,
            "y": 303.671
          }
        },
        "apertures": {
          "neck": {
            "x": 1120,
            "y": 70
          },
          "arm": {
            "x": 1018,
            "y": 157
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1378,
          "armPixels": 3991,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          34,
          381,
          287,
          679
        ],
        "alphaBoundsThreshold": 128,
        "width": 253,
        "source": {
          "x": 31,
          "y": 378,
          "width": 259,
          "height": 304
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 119.538,
            "y": 508.21
          },
          "far": {
            "x": 258.086,
            "y": 477.585
          },
          "waist": {
            "x": 156.886,
            "y": 636.597
          }
        },
        "apertures": {
          "neck": {
            "x": 191,
            "y": 425
          },
          "arm": {
            "x": 80,
            "y": 492
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1462,
          "armPixels": 4542,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          330,
          410,
          605,
          680
        ],
        "alphaBoundsThreshold": 128,
        "width": 275,
        "source": {
          "x": 327,
          "y": 407,
          "width": 281,
          "height": 276
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 405.0,
            "y": 542.712
          },
          "far": {
            "x": 562.144,
            "y": 504.958
          },
          "waist": {
            "x": 457.381,
            "y": 643.39
          }
        },
        "apertures": {
          "neck": {
            "x": 520,
            "y": 465
          },
          "arm": {
            "x": 384,
            "y": 556
          }
        },
        "apertureMeasurements": {
          "neckPixels": 2417,
          "armPixels": 2030,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            685,
            374,
            865,
            682
          ],
          "alphaBoundsThreshold": 128,
          "width": 180,
          "source": {
            "x": 682,
            "y": 371,
            "width": 186,
            "height": 314
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 773.03,
            "y": 408.34
          },
          "distal": {
            "x": 774.344,
            "y": 626.194
          }
        },
        "fore": {
          "alphaBounds": [
            1008,
            378,
            1180,
            690
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 1005,
            "y": 375,
            "width": 178,
            "height": 318
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1083.882,
            "y": 431.955
          },
          "distal": {
            "x": 1130.677,
            "y": 641.91
          }
        },
        "grip": {
          "alphaBounds": [
            66,
            701,
            259,
            951
          ],
          "alphaBoundsThreshold": 128,
          "width": 193,
          "source": {
            "x": 63,
            "y": 698,
            "width": 199,
            "height": 256
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 139.581,
            "y": 734.483
          },
          "distal": {
            "x": 164.913,
            "y": 857.25
          }
        },
        "service": {
          "alphaBounds": [
            330,
            706,
            552,
            970
          ],
          "alphaBoundsThreshold": 128,
          "width": 222,
          "source": {
            "x": 327,
            "y": 703,
            "width": 228,
            "height": 270
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 434.4,
            "y": 741.347
          },
          "distal": {
            "x": 435.6,
            "y": 877.214
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            669,
            691,
            849,
            974
          ],
          "alphaBoundsThreshold": 128,
          "width": 180,
          "source": {
            "x": 666,
            "y": 688,
            "width": 186,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 765.556,
            "y": 722.0
          },
          "distal": {
            "x": 741.715,
            "y": 928.0
          }
        },
        "fore": {
          "alphaBounds": [
            1018,
            703,
            1201,
            976
          ],
          "alphaBoundsThreshold": 128,
          "width": 183,
          "source": {
            "x": 1015,
            "y": 700,
            "width": 189,
            "height": 279
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1121.195,
            "y": 745.325
          },
          "distal": {
            "x": 1093.677,
            "y": 936.849
          }
        },
        "grip": {
          "alphaBounds": [
            42,
            992,
            232,
            1227
          ],
          "alphaBoundsThreshold": 128,
          "width": 190,
          "source": {
            "x": 39,
            "y": 989,
            "width": 196,
            "height": 241
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 161.497,
            "y": 1026.559
          },
          "distal": {
            "x": 129.233,
            "y": 1155.578
          }
        },
        "service": {
          "alphaBounds": [
            316,
            997,
            517,
            1237
          ],
          "alphaBoundsThreshold": 128,
          "width": 201,
          "source": {
            "x": 313,
            "y": 994,
            "width": 207,
            "height": 246
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 431.517,
            "y": 1029.222
          },
          "distal": {
            "x": 421.121,
            "y": 1164.778
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          37,
          692,
          352,
          920
        ],
        "alphaBoundsThreshold": 128,
        "width": 315,
        "source": {
          "x": 34,
          "y": 689,
          "width": 321,
          "height": 234
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 194.5,
          "y": 790.353
        },
        "near": {
          "x": 105.906,
          "y": 869.334
        },
        "far": {
          "x": 302.781,
          "y": 864.862
        },
        "belt": {
          "x": 194.5,
          "y": 744.157
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            398,
            654,
            654,
            941
          ],
          "alphaBoundsThreshold": 128,
          "width": 256,
          "source": {
            "x": 395,
            "y": 651,
            "width": 262,
            "height": 293
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 515.205,
            "y": 700.51
          },
          "distal": {
            "x": 555.3,
            "y": 904.7
          }
        },
        "lower": {
          "alphaBounds": [
            723,
            660,
            882,
            958
          ],
          "alphaBoundsThreshold": 128,
          "width": 159,
          "source": {
            "x": 720,
            "y": 657,
            "width": 165,
            "height": 304
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 807.962,
            "y": 718.642
          },
          "distal": {
            "x": 799.466,
            "y": 925.688
          }
        },
        "boot": {
          "alphaBounds": [
            945,
            796,
            1221,
            979
          ],
          "alphaBoundsThreshold": 128,
          "width": 276,
          "source": {
            "x": 942,
            "y": 793,
            "width": 282,
            "height": 189
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1026.365,
            "y": 898.938
          },
          "proximal": {
            "x": 1026.365,
            "y": 898.938
          },
          "sole": {
            "x": 1118,
            "y": 978
          },
          "distal": {
            "x": 1118,
            "y": 978
          },
          "heel": {
            "x": 975.312,
            "y": 962.478
          },
          "toe": {
            "x": 1193.878,
            "y": 962.478
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            71,
            955,
            374,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 303,
          "source": {
            "x": 68,
            "y": 952,
            "width": 309,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 184.037,
            "y": 1007.1
          },
          "distal": {
            "x": 278.233,
            "y": 1204.846
          }
        },
        "lower": {
          "alphaBounds": [
            425,
            956,
            598,
            1236
          ],
          "alphaBoundsThreshold": 128,
          "width": 173,
          "source": {
            "x": 422,
            "y": 953,
            "width": 179,
            "height": 286
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.742,
            "y": 1012.911
          },
          "distal": {
            "x": 498.394,
            "y": 1205.268
          }
        },
        "boot": {
          "alphaBounds": [
            686,
            1052,
            969,
            1231
          ],
          "alphaBoundsThreshold": 128,
          "width": 283,
          "source": {
            "x": 683,
            "y": 1049,
            "width": 289,
            "height": 185
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 763.903,
            "y": 1150.579
          },
          "proximal": {
            "x": 763.903,
            "y": 1150.579
          },
          "sole": {
            "x": 871,
            "y": 1230
          },
          "distal": {
            "x": 871,
            "y": 1230
          },
          "heel": {
            "x": 716.208,
            "y": 1212.84
          },
          "toe": {
            "x": 941.972,
            "y": 1212.84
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
          692,
          352,
          920
        ],
        "alphaBoundsThreshold": 128,
        "width": 315,
        "source": {
          "x": 34,
          "y": 689,
          "width": 321,
          "height": 234
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 194.5,
          "y": 790.353
        },
        "near": {
          "x": 105.906,
          "y": 869.334
        },
        "far": {
          "x": 302.781,
          "y": 864.862
        },
        "belt": {
          "x": 194.5,
          "y": 744.157
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            398,
            654,
            654,
            941
          ],
          "alphaBoundsThreshold": 128,
          "width": 256,
          "source": {
            "x": 395,
            "y": 651,
            "width": 262,
            "height": 293
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 515.205,
            "y": 700.51
          },
          "distal": {
            "x": 555.3,
            "y": 904.7
          }
        },
        "lower": {
          "alphaBounds": [
            723,
            660,
            882,
            958
          ],
          "alphaBoundsThreshold": 128,
          "width": 159,
          "source": {
            "x": 720,
            "y": 657,
            "width": 165,
            "height": 304
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 807.962,
            "y": 718.642
          },
          "distal": {
            "x": 799.466,
            "y": 925.688
          }
        },
        "boot": {
          "alphaBounds": [
            922,
            177,
            1206,
            367
          ],
          "alphaBoundsThreshold": 128,
          "width": 284,
          "source": {
            "x": 919,
            "y": 174,
            "width": 290,
            "height": 196
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1122.277,
            "y": 283.875
          },
          "proximal": {
            "x": 1122.277,
            "y": 283.875
          },
          "sole": {
            "x": 1028,
            "y": 366
          },
          "distal": {
            "x": 1028,
            "y": 366
          },
          "heel": {
            "x": 1174.809,
            "y": 349.847
          },
          "toe": {
            "x": 949.907,
            "y": 349.847
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            71,
            955,
            374,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 303,
          "source": {
            "x": 68,
            "y": 952,
            "width": 309,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 184.037,
            "y": 1007.1
          },
          "distal": {
            "x": 278.233,
            "y": 1204.846
          }
        },
        "lower": {
          "alphaBounds": [
            425,
            956,
            598,
            1236
          ],
          "alphaBoundsThreshold": 128,
          "width": 173,
          "source": {
            "x": 422,
            "y": 953,
            "width": 179,
            "height": 286
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.742,
            "y": 1012.911
          },
          "distal": {
            "x": 498.394,
            "y": 1205.268
          }
        },
        "boot": {
          "alphaBounds": [
            637,
            463,
            911,
            641
          ],
          "alphaBoundsThreshold": 128,
          "width": 274,
          "source": {
            "x": 634,
            "y": 460,
            "width": 280,
            "height": 184
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 835.573,
            "y": 561.028
          },
          "proximal": {
            "x": 835.573,
            "y": 561.028
          },
          "sole": {
            "x": 737,
            "y": 640
          },
          "distal": {
            "x": 737,
            "y": 640
          },
          "heel": {
            "x": 881.753,
            "y": 622.942
          },
          "toe": {
            "x": 663.169,
            "y": 622.942
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "helmet": {
      "right": {
        "asset": {
          "id": "player.echo9.costume-parts-v186.fireteam-ape-mk3.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV186:fireteam-ape-mk3:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v186/fireteam-ape-mk3/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "04e8ac88bcdaf157b2fcff599796826a0aee0adc3e903cc584e20219aea5de43",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            548,
            991,
            748,
            1229
          ],
          "alphaBoundsThreshold": 128,
          "width": 200,
          "source": {
            "x": 545,
            "y": 988,
            "width": 206,
            "height": 244
          },
          "ear": {
            "x": 618.0,
            "y": 1133.8
          },
          "sourceFacing": 1,
          "fitScale": 1.1025,
          "opaqueVisor": true,
          "pivotMethod": "measured separate helmet; native calibration required"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v186.fireteam-ape-mk3.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV186:fireteam-ape-mk3:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v186/fireteam-ape-mk3/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "04e8ac88bcdaf157b2fcff599796826a0aee0adc3e903cc584e20219aea5de43",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            787,
            992,
            983,
            1229
          ],
          "alphaBoundsThreshold": 128,
          "width": 196,
          "source": {
            "x": 784,
            "y": 989,
            "width": 202,
            "height": 243
          },
          "ear": {
            "x": 914.4,
            "y": 1134.2
          },
          "sourceFacing": -1,
          "fitScale": 1.125,
          "opaqueVisor": true,
          "pivotMethod": "measured separate helmet; native calibration required"
        }
      }
    }
  },
  "dark-descent-marine": {
    "slug": "dark-descent-marine",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v186.dark-descent-marine.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV186:dark-descent-marine:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v186/dark-descent-marine/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "f84e70ffcd88c2cd0da19f7811939ee9693017402033cb064701c69b222f183b",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v186.dark-descent-marine.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV186:dark-descent-marine:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v186/dark-descent-marine/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "f607a831af8ccd54821c7d1f749882925f65db727b4c50e18b8a3e390d109f3c",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          960,
          44,
          1233,
          352
        ],
        "alphaBoundsThreshold": 128,
        "width": 273,
        "source": {
          "x": 957,
          "y": 41,
          "width": 279,
          "height": 314
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1016.613,
            "y": 176.863
          },
          "far": {
            "x": 1187.71,
            "y": 151.498
          },
          "waist": {
            "x": 1115.999,
            "y": 308.518
          }
        },
        "apertures": {
          "neck": {
            "x": 1122,
            "y": 68
          },
          "arm": {
            "x": 1001,
            "y": 163
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1193,
          "armPixels": 3586,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          29,
          394,
          285,
          689
        ],
        "alphaBoundsThreshold": 128,
        "width": 256,
        "source": {
          "x": 26,
          "y": 391,
          "width": 262,
          "height": 301
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 115.552,
            "y": 519.929
          },
          "far": {
            "x": 255.743,
            "y": 489.613
          },
          "waist": {
            "x": 153.343,
            "y": 647.024
          }
        },
        "apertures": {
          "neck": {
            "x": 185,
            "y": 428
          },
          "arm": {
            "x": 72,
            "y": 507
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1605,
          "armPixels": 3115,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          328,
          426,
          607,
          687
        ],
        "alphaBoundsThreshold": 128,
        "width": 279,
        "source": {
          "x": 325,
          "y": 423,
          "width": 285,
          "height": 267
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 404.091,
            "y": 554.288
          },
          "far": {
            "x": 563.52,
            "y": 517.793
          },
          "waist": {
            "x": 457.234,
            "y": 651.61
          }
        },
        "apertures": {
          "neck": {
            "x": 517,
            "y": 474
          },
          "arm": {
            "x": 384,
            "y": 547
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1525,
          "armPixels": 3363,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            686,
            389,
            852,
            694
          ],
          "alphaBoundsThreshold": 128,
          "width": 166,
          "source": {
            "x": 683,
            "y": 386,
            "width": 172,
            "height": 311
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 767.183,
            "y": 423.006
          },
          "distal": {
            "x": 768.395,
            "y": 638.738
          }
        },
        "fore": {
          "alphaBounds": [
            1016,
            391,
            1185,
            693
          ],
          "alphaBoundsThreshold": 128,
          "width": 169,
          "source": {
            "x": 1013,
            "y": 388,
            "width": 175,
            "height": 308
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1090.559,
            "y": 443.226
          },
          "distal": {
            "x": 1136.537,
            "y": 646.451
          }
        },
        "grip": {
          "alphaBounds": [
            66,
            731,
            248,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 182,
          "source": {
            "x": 63,
            "y": 728,
            "width": 188,
            "height": 225
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 135.387,
            "y": 760.331
          },
          "distal": {
            "x": 159.276,
            "y": 867.875
          }
        },
        "service": {
          "alphaBounds": [
            335,
            730,
            546,
            962
          ],
          "alphaBoundsThreshold": 128,
          "width": 211,
          "source": {
            "x": 332,
            "y": 727,
            "width": 217,
            "height": 238
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 434.227,
            "y": 761.063
          },
          "distal": {
            "x": 435.367,
            "y": 880.461
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            662,
            714,
            822,
            962
          ],
          "alphaBoundsThreshold": 128,
          "width": 160,
          "source": {
            "x": 659,
            "y": 711,
            "width": 166,
            "height": 254
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 747.828,
            "y": 741.166
          },
          "distal": {
            "x": 726.635,
            "y": 921.689
          }
        },
        "fore": {
          "alphaBounds": [
            1028,
            715,
            1187,
            973
          ],
          "alphaBoundsThreshold": 128,
          "width": 159,
          "source": {
            "x": 1025,
            "y": 712,
            "width": 165,
            "height": 264
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1117.662,
            "y": 755.0
          },
          "distal": {
            "x": 1093.752,
            "y": 936.0
          }
        },
        "grip": {
          "alphaBounds": [
            46,
            1013,
            230,
            1215
          ],
          "alphaBoundsThreshold": 128,
          "width": 184,
          "source": {
            "x": 43,
            "y": 1010,
            "width": 190,
            "height": 208
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 161.723,
            "y": 1042.706
          },
          "distal": {
            "x": 130.478,
            "y": 1153.608
          }
        },
        "service": {
          "alphaBounds": [
            312,
            1012,
            506,
            1232
          ],
          "alphaBoundsThreshold": 128,
          "width": 194,
          "source": {
            "x": 309,
            "y": 1009,
            "width": 200,
            "height": 226
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 423.494,
            "y": 1041.537
          },
          "distal": {
            "x": 413.46,
            "y": 1165.797
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          34,
          694,
          352,
          928
        ],
        "alphaBoundsThreshold": 128,
        "width": 318,
        "source": {
          "x": 31,
          "y": 691,
          "width": 324,
          "height": 240
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 193.0,
          "y": 794.941
        },
        "near": {
          "x": 103.562,
          "y": 876.001
        },
        "far": {
          "x": 302.312,
          "y": 871.411
        },
        "belt": {
          "x": 193.0,
          "y": 747.53
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            391,
            656,
            649,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 258,
          "source": {
            "x": 388,
            "y": 653,
            "width": 264,
            "height": 300
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 509.121,
            "y": 703.644
          },
          "distal": {
            "x": 549.529,
            "y": 912.814
          }
        },
        "lower": {
          "alphaBounds": [
            721,
            660,
            856,
            968
          ],
          "alphaBoundsThreshold": 128,
          "width": 135,
          "source": {
            "x": 718,
            "y": 657,
            "width": 141,
            "height": 314
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 793.137,
            "y": 720.61
          },
          "distal": {
            "x": 785.924,
            "y": 934.603
          }
        },
        "boot": {
          "alphaBounds": [
            961,
            795,
            1217,
            987
          ],
          "alphaBoundsThreshold": 128,
          "width": 256,
          "source": {
            "x": 958,
            "y": 792,
            "width": 262,
            "height": 198
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1036.469,
            "y": 903.0
          },
          "proximal": {
            "x": 1036.469,
            "y": 903.0
          },
          "sole": {
            "x": 1118,
            "y": 986
          },
          "distal": {
            "x": 1118,
            "y": 986
          },
          "heel": {
            "x": 989.115,
            "y": 969.666
          },
          "toe": {
            "x": 1191.844,
            "y": 969.666
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            74,
            963,
            372,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 298,
          "source": {
            "x": 71,
            "y": 960,
            "width": 304,
            "height": 281
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 185.172,
            "y": 1013.628
          },
          "distal": {
            "x": 277.813,
            "y": 1205.783
          }
        },
        "lower": {
          "alphaBounds": [
            423,
            958,
            600,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 420,
            "y": 955,
            "width": 183,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.863,
            "y": 1014.098
          },
          "distal": {
            "x": 498.091,
            "y": 1203.707
          }
        },
        "boot": {
          "alphaBounds": [
            685,
            1056,
            941,
            1235
          ],
          "alphaBoundsThreshold": 128,
          "width": 256,
          "source": {
            "x": 682,
            "y": 1053,
            "width": 262,
            "height": 185
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 755.471,
            "y": 1154.579
          },
          "proximal": {
            "x": 755.471,
            "y": 1154.579
          },
          "sole": {
            "x": 853,
            "y": 1234
          },
          "distal": {
            "x": 853,
            "y": 1234
          },
          "heel": {
            "x": 712.326,
            "y": 1216.84
          },
          "toe": {
            "x": 916.55,
            "y": 1216.84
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
          694,
          352,
          928
        ],
        "alphaBoundsThreshold": 128,
        "width": 318,
        "source": {
          "x": 31,
          "y": 691,
          "width": 324,
          "height": 240
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 193.0,
          "y": 794.941
        },
        "near": {
          "x": 103.562,
          "y": 876.001
        },
        "far": {
          "x": 302.312,
          "y": 871.411
        },
        "belt": {
          "x": 193.0,
          "y": 747.53
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            391,
            656,
            649,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 258,
          "source": {
            "x": 388,
            "y": 653,
            "width": 264,
            "height": 300
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 509.121,
            "y": 703.644
          },
          "distal": {
            "x": 549.529,
            "y": 912.814
          }
        },
        "lower": {
          "alphaBounds": [
            721,
            660,
            856,
            968
          ],
          "alphaBoundsThreshold": 128,
          "width": 135,
          "source": {
            "x": 718,
            "y": 657,
            "width": 141,
            "height": 314
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 793.137,
            "y": 720.61
          },
          "distal": {
            "x": 785.924,
            "y": 934.603
          }
        },
        "boot": {
          "alphaBounds": [
            936,
            168,
            1201,
            369
          ],
          "alphaBoundsThreshold": 128,
          "width": 265,
          "source": {
            "x": 933,
            "y": 165,
            "width": 271,
            "height": 207
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1122.878,
            "y": 281.062
          },
          "proximal": {
            "x": 1122.878,
            "y": 281.062
          },
          "sole": {
            "x": 1035,
            "y": 368
          },
          "distal": {
            "x": 1035,
            "y": 368
          },
          "heel": {
            "x": 1171.895,
            "y": 350.854
          },
          "toe": {
            "x": 962.04,
            "y": 350.854
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            74,
            963,
            372,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 298,
          "source": {
            "x": 71,
            "y": 960,
            "width": 304,
            "height": 281
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 185.172,
            "y": 1013.628
          },
          "distal": {
            "x": 277.813,
            "y": 1205.783
          }
        },
        "lower": {
          "alphaBounds": [
            423,
            958,
            600,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 420,
            "y": 955,
            "width": 183,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 516.863,
            "y": 1014.098
          },
          "distal": {
            "x": 498.091,
            "y": 1203.707
          }
        },
        "boot": {
          "alphaBounds": [
            642,
            469,
            887,
            648
          ],
          "alphaBoundsThreshold": 128,
          "width": 245,
          "source": {
            "x": 639,
            "y": 466,
            "width": 251,
            "height": 185
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 819.557,
            "y": 567.579
          },
          "proximal": {
            "x": 819.557,
            "y": 567.579
          },
          "sole": {
            "x": 735,
            "y": 647
          },
          "distal": {
            "x": 735,
            "y": 647
          },
          "heel": {
            "x": 860.849,
            "y": 629.841
          },
          "toe": {
            "x": 665.399,
            "y": 629.841
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "helmet": {
      "right": {
        "asset": {
          "id": "player.echo9.costume-parts-v186.dark-descent-marine.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV186:dark-descent-marine:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v186/dark-descent-marine/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "f84e70ffcd88c2cd0da19f7811939ee9693017402033cb064701c69b222f183b",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            547,
            1002,
            757,
            1211
          ],
          "alphaBoundsThreshold": 128,
          "width": 210,
          "source": {
            "x": 544,
            "y": 999,
            "width": 216,
            "height": 215
          },
          "ear": {
            "x": 620.5,
            "y": 1127.4
          },
          "sourceFacing": 1,
          "fitScale": 1.05,
          "apertures": {
            "face": {
              "x": 690,
              "y": 1117
            }
          },
          "apertureMeasurements": {
            "maxAlpha": 1,
            "method": "transparent face-region sample; open shell has no closed hole"
          },
          "pivotMethod": "measured separate helmet; native calibration required"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v186.dark-descent-marine.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV186:dark-descent-marine:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v186/dark-descent-marine/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "f84e70ffcd88c2cd0da19f7811939ee9693017402033cb064701c69b222f183b",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            786,
            1001,
            994,
            1211
          ],
          "alphaBoundsThreshold": 128,
          "width": 208,
          "source": {
            "x": 783,
            "y": 998,
            "width": 214,
            "height": 216
          },
          "ear": {
            "x": 921.2,
            "y": 1127.0
          },
          "sourceFacing": -1,
          "fitScale": 1.060096,
          "apertures": {
            "face": {
              "x": 853,
              "y": 1116
            }
          },
          "apertureMeasurements": {
            "maxAlpha": 1,
            "method": "transparent face-region sample; open shell has no closed hole"
          },
          "pivotMethod": "measured separate helmet; native calibration required"
        }
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V186 = freeze(Object.values(PLAYER_COSTUME_PARTS_V186)
  .flatMap(kit => [kit.upperAsset, kit.legAsset]));
export const PLAYER_COSTUME_LEG_DEFINITIONS_V186 = freeze(Object.fromEntries(
  Object.values(PLAYER_COSTUME_PARTS_V186).map(kit => [`legs-${kit.slug}-v186`,
    { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
export const PLAYER_COSTUME_OUTFITS_V186 = freeze([
  {
    "slug": "fireteam-ape-mk3",
    "name": "APE Mk.3 · adaptation Ophion",
    "sourceWork": "Aliens: Fireteam Elite (2021)",
    "sourceCharacter": "APEsuit Mk.3 · modèle de production",
    "description": "Plaques ivoire usées, sous-couche grège, gants sombres et bottes noires ; casque grillagé amovible, adapté sur votre opérateur.",
    "references": [
      "https://ophionstudios.artstation.com/projects/QXge8B",
      "https://store.steampowered.com/app/1643354/"
    ],
    "limits": [
      "Références : planche face, dos, profil et chaussures du studio producteur Ophion, recoupée aux captures officielles du Frontier Freelancer Pack.",
      "Textures, petits raccords et vues opposées adaptés ; casque opaque conservant votre identité enregistrée, aucun pack non documenté ajouté.",
      "Plaques, grille et casque purement cosmétiques ; aucun filtre, protection, jumelles, arme ou ressource fonctionnels délivrés ; fidélité exacte non certifiée."
    ],
    "referenceStage": "production-model",
    "variantLabel": "APE Mk.3 · adaptation du modèle de production",
    "id": "outfit-fireteam-ape-mk3-v186",
    "costumeId": "franchise-fireteam-ape-mk3",
    "label": "APE Mk.3 · adaptation Ophion",
    "collection": "franchise-modular-v186",
    "provenance": "game-artist-primary-reference-adaptation",
    "exact": false,
    "cosmeticOnly": true,
    "runtimeMode": "separated-echo9-parts",
    "slots": {
      "helmet": "helmet-fireteam-ape-mk3-v186",
      "mask": null,
      "torso": "torso-fireteam-ape-mk3-v186",
      "arms": "arms-fireteam-ape-mk3-v186",
      "legs": "legs-fireteam-ape-mk3-v186",
      "back": null
    }
  },
  {
    "slug": "dark-descent-marine",
    "name": "Marine de Lethe · étude préliminaire",
    "sourceWork": "Aliens: Dark Descent (2023)",
    "sourceCharacter": "Marine · concept préliminaire 2018–2019",
    "description": "Plastron olive sombre à sangles, pantalon tactique et bottes lacées ; casque ouvert amovible, d’après les recherches préliminaires du jeu.",
    "references": [
      "https://arnaudgrimber.artstation.com/projects/5vY11z",
      "https://arnaudgrimber.artstation.com/projects/ob6WQk"
    ],
    "limits": [
      "Variante : concepts préliminaires 2018–2019 publiés par Arnaud Grimber, membre de l’équipe concept Tindalos ; aucun modèle final du jeu revendiqué.",
      "Armure, base textile, gants, bottes et casque documentés ; vues opposées, petits motifs et peau adaptée à votre opérateur, sans visage ni tatouages copiés.",
      "Casque, micro et boîtier latéral décoratifs ; pas de radio, caméra, protection, arme ou outil fonctionnels délivrés ; fidélité exacte non certifiée."
    ],
    "referenceStage": "preproduction-concept",
    "variantLabel": "Concept préliminaire 2018–2019 · adaptation, distincte du modèle final",
    "id": "outfit-dark-descent-marine-v186",
    "costumeId": "franchise-dark-descent-marine",
    "label": "Marine de Lethe · étude préliminaire",
    "collection": "franchise-modular-v186",
    "provenance": "game-artist-primary-reference-adaptation",
    "exact": false,
    "cosmeticOnly": true,
    "runtimeMode": "separated-echo9-parts",
    "slots": {
      "helmet": "helmet-dark-descent-marine-v186",
      "mask": null,
      "torso": "torso-dark-descent-marine-v186",
      "arms": "arms-dark-descent-marine-v186",
      "legs": "legs-dark-descent-marine-v186",
      "back": null
    }
  }
]);
export const COSTUME_APPEARANCE_ITEMS_V186 = freeze(PLAYER_COSTUME_OUTFITS_V186.flatMap(outfit =>
  ['torso', 'arms', 'legs', 'helmet', 'back'].filter(slot=>outfit.slots[slot]).map(slot => ({ id: outfit.slots[slot], slot,
    name: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:'Casque cosmétique', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    label: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:'Casque cosmétique', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    description: outfit.description, rigType: 'echo9', cosmeticOnly: true, exact: false,
    collection: outfit.collection, sourceWork: outfit.sourceWork,
    sourceCharacter: outfit.sourceCharacter, provenance: outfit.provenance }))));
export const COSTUME_APPEARANCE_PRESETS_V186 = freeze(PLAYER_COSTUME_OUTFITS_V186.map(outfit => ({
  id: outfit.id, name: outfit.name, label: outfit.label, description: outfit.description,
  sourceWork: outfit.sourceWork, sourceCharacter: outfit.sourceCharacter,
  collection: outfit.collection, cosmeticOnly: true, provenance: outfit.provenance,
  exact: false, slots: outfit.slots
})));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V186).map(kit => [`torso-${kit.slug}-v186`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V186).map(kit => [`arms-${kit.slug}-v186`, kit]));
export function getPlayerCostumeTorsoV186(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV186(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}

export function getPlayerCostumeHelmetV186(id, facing = 1) {
  const kit=Object.values(PLAYER_COSTUME_PARTS_V186).find(kit=>id===`helmet-${kit.slug}-v186`);
  return kit?.helmet[facing < 0 ? 'left' : 'right'] || null;
}
export function getPlayerCostumeBackV186(id) {
  return Object.values(PLAYER_COSTUME_PARTS_V186).find(kit=>id===`back-${kit.slug}-v186`)?.back || null;
}

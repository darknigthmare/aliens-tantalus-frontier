// Native RGBA bytes copied unchanged from image generation using photographs
// of screen-used costumes. Adaptations on Echo9; no source-character identity,
// armour/stat bonus or canonical 1:1 approval is inferred.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V182 = freeze({
  "fury-inmate": {
    "slug": "fury-inmate",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v182.fury-inmate.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV182:fury-inmate:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v182/fury-inmate/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "03eb59e8a951a2808e444ed16608b8e0c845f9ef1f30d57a2780c7ea6c398cb8",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v182.fury-inmate.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV182:fury-inmate:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v182/fury-inmate/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "790f51db56447228b0fbb3848e2e744c36d2670767aca76cb962edc91316eb65",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          975,
          43,
          1222,
          341
        ],
        "alphaBoundsThreshold": 128,
        "width": 247,
        "source": {
          "x": 972,
          "y": 40,
          "width": 253,
          "height": 304
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1026.221,
            "y": 171.549
          },
          "far": {
            "x": 1181.023,
            "y": 147.007
          },
          "waist": {
            "x": 1116.143,
            "y": 298.93
          }
        },
        "apertures": {
          "neck": {
            "x": 1117,
            "y": 77
          },
          "arm": {
            "x": 1011,
            "y": 162
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1184,
          "armPixels": 2717,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          47,
          380,
          290,
          678
        ],
        "alphaBoundsThreshold": 128,
        "width": 243,
        "source": {
          "x": 44,
          "y": 377,
          "width": 249,
          "height": 304
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 129.157,
            "y": 507.21
          },
          "far": {
            "x": 262.229,
            "y": 476.585
          },
          "waist": {
            "x": 165.029,
            "y": 635.597
          }
        },
        "apertures": {
          "neck": {
            "x": 207,
            "y": 418
          },
          "arm": {
            "x": 81,
            "y": 479
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1011,
          "armPixels": 2316,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          338,
          402,
          624,
          687
        ],
        "alphaBoundsThreshold": 128,
        "width": 286,
        "source": {
          "x": 335,
          "y": 399,
          "width": 292,
          "height": 291
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 416,
            "y": 542.084
          },
          "far": {
            "x": 579.429,
            "y": 502.233
          },
          "waist": {
            "x": 470.476,
            "y": 648.356
          }
        },
        "apertures": {
          "neck": {
            "x": 548,
            "y": 450
          },
          "arm": {
            "x": 406,
            "y": 534
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1277,
          "armPixels": 2082,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            693,
            377,
            863,
            701
          ],
          "alphaBoundsThreshold": 128,
          "width": 170,
          "source": {
            "x": 690,
            "y": 374,
            "width": 176,
            "height": 330
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 776.139,
            "y": 413.125
          },
          "distal": {
            "x": 777.38,
            "y": 642.296
          }
        },
        "fore": {
          "alphaBounds": [
            1021,
            388,
            1190,
            705
          ],
          "alphaBoundsThreshold": 128,
          "width": 169,
          "source": {
            "x": 1018,
            "y": 385,
            "width": 175,
            "height": 323
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1095.559,
            "y": 442.82
          },
          "distal": {
            "x": 1141.537,
            "y": 656.139
          }
        },
        "grip": {
          "alphaBounds": [
            79,
            726,
            258,
            973
          ],
          "alphaBoundsThreshold": 128,
          "width": 179,
          "source": {
            "x": 76,
            "y": 723,
            "width": 185,
            "height": 253
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 147.244,
            "y": 759.081
          },
          "distal": {
            "x": 170.738,
            "y": 880.375
          }
        },
        "service": {
          "alphaBounds": [
            349,
            724,
            545,
            993
          ],
          "alphaBoundsThreshold": 128,
          "width": 196,
          "source": {
            "x": 346,
            "y": 721,
            "width": 202,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 441.173,
            "y": 760.016
          },
          "distal": {
            "x": 442.232,
            "y": 898.456
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            687,
            724,
            868,
            1016
          ],
          "alphaBoundsThreshold": 128,
          "width": 181,
          "source": {
            "x": 684,
            "y": 721,
            "width": 187,
            "height": 298
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 784.093,
            "y": 755.985
          },
          "distal": {
            "x": 760.119,
            "y": 968.538
          }
        },
        "fore": {
          "alphaBounds": [
            1024,
            729,
            1191,
            1020
          ],
          "alphaBoundsThreshold": 128,
          "width": 167,
          "source": {
            "x": 1021,
            "y": 726,
            "width": 173,
            "height": 297
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1118.173,
            "y": 774.116
          },
          "distal": {
            "x": 1093.06,
            "y": 978.267
          }
        },
        "grip": {
          "alphaBounds": [
            56,
            1013,
            228,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 53,
            "y": 1010,
            "width": 178,
            "height": 223
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 164.176,
            "y": 1044.912
          },
          "distal": {
            "x": 134.968,
            "y": 1164.049
          }
        },
        "service": {
          "alphaBounds": [
            354,
            1015,
            557,
            1253
          ],
          "alphaBoundsThreshold": 128,
          "width": 203,
          "source": {
            "x": 351,
            "y": 1012,
            "width": 209,
            "height": 244
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 470.667,
            "y": 1046.954
          },
          "distal": {
            "x": 460.167,
            "y": 1181.38
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          39,
          699,
          359,
          927
        ],
        "alphaBoundsThreshold": 128,
        "width": 320,
        "source": {
          "x": 36,
          "y": 696,
          "width": 326,
          "height": 234
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 199,
          "y": 797.353
        },
        "near": {
          "x": 108.999,
          "y": 876.334
        },
        "far": {
          "x": 308.999,
          "y": 871.862
        },
        "belt": {
          "x": 199,
          "y": 751.157
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            406,
            662,
            652,
            957
          ],
          "alphaBoundsThreshold": 128,
          "width": 246,
          "source": {
            "x": 403,
            "y": 659,
            "width": 252,
            "height": 301
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 518.627,
            "y": 709.807
          },
          "distal": {
            "x": 557.156,
            "y": 919.688
          }
        },
        "lower": {
          "alphaBounds": [
            712,
            666,
            862,
            956
          ],
          "alphaBoundsThreshold": 128,
          "width": 150,
          "source": {
            "x": 709,
            "y": 663,
            "width": 156,
            "height": 296
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 792.153,
            "y": 723.067
          },
          "distal": {
            "x": 784.138,
            "y": 924.555
          }
        },
        "boot": {
          "alphaBounds": [
            961,
            814,
            1214,
            979
          ],
          "alphaBoundsThreshold": 128,
          "width": 253,
          "source": {
            "x": 958,
            "y": 811,
            "width": 259,
            "height": 171
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1035.584,
            "y": 906.812
          },
          "proximal": {
            "x": 1035.584,
            "y": 906.812
          },
          "sole": {
            "x": 1011,
            "y": 978
          },
          "distal": {
            "x": 1011,
            "y": 978
          },
          "heel": {
            "x": 988.786,
            "y": 964.104
          },
          "toe": {
            "x": 1189.139,
            "y": 964.104
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            80,
            960,
            374,
            1236
          ],
          "alphaBoundsThreshold": 128,
          "width": 294,
          "source": {
            "x": 77,
            "y": 957,
            "width": 300,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 189.679,
            "y": 1010.812
          },
          "distal": {
            "x": 281.078,
            "y": 1203.666
          }
        },
        "lower": {
          "alphaBounds": [
            411,
            965,
            602,
            1239
          ],
          "alphaBoundsThreshold": 128,
          "width": 191,
          "source": {
            "x": 408,
            "y": 962,
            "width": 197,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 512.287,
            "y": 1020.691
          },
          "distal": {
            "x": 492.03,
            "y": 1208.927
          }
        },
        "boot": {
          "alphaBounds": [
            689,
            1066,
            962,
            1235
          ],
          "alphaBoundsThreshold": 128,
          "width": 273,
          "source": {
            "x": 686,
            "y": 1063,
            "width": 279,
            "height": 175
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 764.151,
            "y": 1159.072
          },
          "proximal": {
            "x": 764.151,
            "y": 1159.072
          },
          "sole": {
            "x": 867,
            "y": 1234
          },
          "distal": {
            "x": 867,
            "y": 1234
          },
          "heel": {
            "x": 718.14,
            "y": 1217.855
          },
          "toe": {
            "x": 935.927,
            "y": 1217.855
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          39,
          699,
          359,
          927
        ],
        "alphaBoundsThreshold": 128,
        "width": 320,
        "source": {
          "x": 36,
          "y": 696,
          "width": 326,
          "height": 234
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 199,
          "y": 797.353
        },
        "near": {
          "x": 108.999,
          "y": 876.334
        },
        "far": {
          "x": 308.999,
          "y": 871.862
        },
        "belt": {
          "x": 199,
          "y": 751.157
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            406,
            662,
            652,
            957
          ],
          "alphaBoundsThreshold": 128,
          "width": 246,
          "source": {
            "x": 403,
            "y": 659,
            "width": 252,
            "height": 301
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 518.627,
            "y": 709.807
          },
          "distal": {
            "x": 557.156,
            "y": 919.688
          }
        },
        "lower": {
          "alphaBounds": [
            712,
            666,
            862,
            956
          ],
          "alphaBoundsThreshold": 128,
          "width": 150,
          "source": {
            "x": 709,
            "y": 663,
            "width": 156,
            "height": 296
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 792.153,
            "y": 723.067
          },
          "distal": {
            "x": 784.138,
            "y": 924.555
          }
        },
        "boot": {
          "alphaBounds": [
            933,
            202,
            1190,
            367
          ],
          "alphaBoundsThreshold": 128,
          "width": 257,
          "source": {
            "x": 930,
            "y": 199,
            "width": 263,
            "height": 171
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1114.237,
            "y": 294.812
          },
          "proximal": {
            "x": 1114.237,
            "y": 294.812
          },
          "sole": {
            "x": 1029,
            "y": 366
          },
          "distal": {
            "x": 1029,
            "y": 366
          },
          "heel": {
            "x": 1161.774,
            "y": 352.104
          },
          "toe": {
            "x": 958.254,
            "y": 352.104
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            80,
            960,
            374,
            1236
          ],
          "alphaBoundsThreshold": 128,
          "width": 294,
          "source": {
            "x": 77,
            "y": 957,
            "width": 300,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 189.679,
            "y": 1010.812
          },
          "distal": {
            "x": 281.078,
            "y": 1203.666
          }
        },
        "lower": {
          "alphaBounds": [
            411,
            965,
            602,
            1239
          ],
          "alphaBoundsThreshold": 128,
          "width": 191,
          "source": {
            "x": 408,
            "y": 962,
            "width": 197,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 512.287,
            "y": 1020.691
          },
          "distal": {
            "x": 492.03,
            "y": 1208.927
          }
        },
        "boot": {
          "alphaBounds": [
            635,
            493,
            886,
            656
          ],
          "alphaBoundsThreshold": 128,
          "width": 251,
          "source": {
            "x": 632,
            "y": 490,
            "width": 257,
            "height": 169
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 816.905,
            "y": 582.768
          },
          "proximal": {
            "x": 816.905,
            "y": 582.768
          },
          "sole": {
            "x": 720,
            "y": 655
          },
          "distal": {
            "x": 720,
            "y": 655
          },
          "heel": {
            "x": 859.208,
            "y": 639.464
          },
          "toe": {
            "x": 658.972,
            "y": 639.464
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    }
  },
  "betty-crew": {
    "slug": "betty-crew",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v182.betty-crew.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV182:betty-crew:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v182/betty-crew/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "c8c97da72779567b1cb1d9343f3317b2877bb7b6fb19b4929a5f7f314aff72c8",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v182.betty-crew.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV182:betty-crew:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v182/betty-crew/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "8560ceecbeec374f5a1649dd5e8a4abfcbe867a389a38ec0fd5da97eb8bbad8c",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          981,
          55,
          1216,
          353
        ],
        "alphaBoundsThreshold": 128,
        "width": 235,
        "source": {
          "x": 978,
          "y": 52,
          "width": 241,
          "height": 304
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1029.732,
            "y": 183.549
          },
          "far": {
            "x": 1177.014,
            "y": 159.007
          },
          "waist": {
            "x": 1115.285,
            "y": 310.93
          }
        },
        "apertures": {
          "neck": {
            "x": 1126,
            "y": 95
          },
          "arm": {
            "x": 1015,
            "y": 157
          }
        },
        "apertureMeasurements": {
          "neckPixels": 3715,
          "armPixels": 3198,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          56,
          397,
          282,
          683
        ],
        "alphaBoundsThreshold": 128,
        "width": 226,
        "source": {
          "x": 53,
          "y": 394,
          "width": 232,
          "height": 292
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 132.409,
            "y": 519.087
          },
          "far": {
            "x": 256.172,
            "y": 489.696
          },
          "waist": {
            "x": 165.772,
            "y": 642.304
          }
        },
        "apertures": {
          "neck": {
            "x": 206,
            "y": 439
          },
          "arm": {
            "x": 95,
            "y": 483
          }
        },
        "apertureMeasurements": {
          "neckPixels": 3111,
          "armPixels": 3363,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          341,
          417,
          615,
          684
        ],
        "alphaBoundsThreshold": 128,
        "width": 274,
        "source": {
          "x": 338,
          "y": 414,
          "width": 280,
          "height": 273
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 415.727,
            "y": 548.237
          },
          "far": {
            "x": 572.299,
            "y": 510.903
          },
          "waist": {
            "x": 467.918,
            "y": 647.797
          }
        },
        "apertures": {
          "neck": {
            "x": 550,
            "y": 464
          },
          "arm": {
            "x": 429,
            "y": 512
          }
        },
        "apertureMeasurements": {
          "neckPixels": 3252,
          "armPixels": 4607,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            713,
            397,
            856,
            691
          ],
          "alphaBoundsThreshold": 128,
          "width": 143,
          "source": {
            "x": 710,
            "y": 394,
            "width": 149,
            "height": 300
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 782.935,
            "y": 429.78
          },
          "distal": {
            "x": 783.979,
            "y": 637.731
          }
        },
        "fore": {
          "alphaBounds": [
            1040,
            399,
            1195,
            702
          ],
          "alphaBoundsThreshold": 128,
          "width": 155,
          "source": {
            "x": 1037,
            "y": 396,
            "width": 161,
            "height": 309
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1108.382,
            "y": 451.399
          },
          "distal": {
            "x": 1150.552,
            "y": 655.297
          }
        },
        "grip": {
          "alphaBounds": [
            81,
            746,
            258,
            959
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 78,
            "y": 743,
            "width": 183,
            "height": 219
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 148.481,
            "y": 774.527
          },
          "distal": {
            "x": 171.713,
            "y": 879.125
          }
        },
        "service": {
          "alphaBounds": [
            363,
            744,
            563,
            980
          ],
          "alphaBoundsThreshold": 128,
          "width": 200,
          "source": {
            "x": 360,
            "y": 741,
            "width": 206,
            "height": 242
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 457.054,
            "y": 775.598
          },
          "distal": {
            "x": 458.135,
            "y": 897.055
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            706,
            720,
            864,
            994
          ],
          "alphaBoundsThreshold": 128,
          "width": 158,
          "source": {
            "x": 703,
            "y": 717,
            "width": 164,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 790.755,
            "y": 750.014
          },
          "distal": {
            "x": 769.827,
            "y": 949.463
          }
        },
        "fore": {
          "alphaBounds": [
            1023,
            728,
            1180,
            995
          ],
          "alphaBoundsThreshold": 128,
          "width": 157,
          "source": {
            "x": 1020,
            "y": 725,
            "width": 163,
            "height": 273
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1111.534,
            "y": 769.395
          },
          "distal": {
            "x": 1087.925,
            "y": 956.709
          }
        },
        "grip": {
          "alphaBounds": [
            62,
            1013,
            240,
            1216
          ],
          "alphaBoundsThreshold": 128,
          "width": 178,
          "source": {
            "x": 59,
            "y": 1010,
            "width": 184,
            "height": 209
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 173.95,
            "y": 1042.853
          },
          "distal": {
            "x": 143.723,
            "y": 1154.304
          }
        },
        "service": {
          "alphaBounds": [
            359,
            1016,
            570,
            1241
          ],
          "alphaBoundsThreshold": 128,
          "width": 211,
          "source": {
            "x": 356,
            "y": 1013,
            "width": 217,
            "height": 231
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 480.265,
            "y": 1046.208
          },
          "distal": {
            "x": 469.351,
            "y": 1173.292
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          43,
          707,
          354,
          916
        ],
        "alphaBoundsThreshold": 128,
        "width": 311,
        "source": {
          "x": 40,
          "y": 704,
          "width": 317,
          "height": 215
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 198.5,
          "y": 797.157
        },
        "near": {
          "x": 111.031,
          "y": 869.556
        },
        "far": {
          "x": 305.406,
          "y": 865.457
        },
        "belt": {
          "x": 198.5,
          "y": 754.81
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            415,
            666,
            653,
            952
          ],
          "alphaBoundsThreshold": 128,
          "width": 238,
          "source": {
            "x": 412,
            "y": 663,
            "width": 244,
            "height": 292
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 523.964,
            "y": 712.348
          },
          "distal": {
            "x": 561.24,
            "y": 915.826
          }
        },
        "lower": {
          "alphaBounds": [
            734,
            670,
            875,
            953
          ],
          "alphaBoundsThreshold": 128,
          "width": 141,
          "source": {
            "x": 731,
            "y": 667,
            "width": 147,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 809.344,
            "y": 725.69
          },
          "distal": {
            "x": 801.809,
            "y": 922.314
          }
        },
        "boot": {
          "alphaBounds": [
            990,
            823,
            1237,
            973
          ],
          "alphaBoundsThreshold": 128,
          "width": 247,
          "source": {
            "x": 987,
            "y": 820,
            "width": 253,
            "height": 156
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1062.816,
            "y": 907.375
          },
          "proximal": {
            "x": 1062.816,
            "y": 907.375
          },
          "sole": {
            "x": 1144,
            "y": 972
          },
          "distal": {
            "x": 1144,
            "y": 972
          },
          "heel": {
            "x": 1017.127,
            "y": 959.458
          },
          "toe": {
            "x": 1212.728,
            "y": 959.458
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            79,
            962,
            377,
            1228
          ],
          "alphaBoundsThreshold": 128,
          "width": 298,
          "source": {
            "x": 76,
            "y": 959,
            "width": 304,
            "height": 272
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 190.172,
            "y": 1010.971
          },
          "distal": {
            "x": 282.813,
            "y": 1196.837
          }
        },
        "lower": {
          "alphaBounds": [
            423,
            962,
            615,
            1231
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 420,
            "y": 959,
            "width": 198,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.818,
            "y": 1016.675
          },
          "distal": {
            "x": 504.454,
            "y": 1201.475
          }
        },
        "boot": {
          "alphaBounds": [
            718,
            1057,
            982,
            1231
          ],
          "alphaBoundsThreshold": 128,
          "width": 264,
          "source": {
            "x": 715,
            "y": 1054,
            "width": 270,
            "height": 180
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 790.674,
            "y": 1152.826
          },
          "proximal": {
            "x": 790.674,
            "y": 1152.826
          },
          "sole": {
            "x": 891,
            "y": 1230
          },
          "distal": {
            "x": 891,
            "y": 1230
          },
          "heel": {
            "x": 746.18,
            "y": 1213.348
          },
          "toe": {
            "x": 956.786,
            "y": 1213.348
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
          707,
          354,
          916
        ],
        "alphaBoundsThreshold": 128,
        "width": 311,
        "source": {
          "x": 40,
          "y": 704,
          "width": 317,
          "height": 215
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 198.5,
          "y": 797.157
        },
        "near": {
          "x": 111.031,
          "y": 869.556
        },
        "far": {
          "x": 305.406,
          "y": 865.457
        },
        "belt": {
          "x": 198.5,
          "y": 754.81
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            415,
            666,
            653,
            952
          ],
          "alphaBoundsThreshold": 128,
          "width": 238,
          "source": {
            "x": 412,
            "y": 663,
            "width": 244,
            "height": 292
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 523.964,
            "y": 712.348
          },
          "distal": {
            "x": 561.24,
            "y": 915.826
          }
        },
        "lower": {
          "alphaBounds": [
            734,
            670,
            875,
            953
          ],
          "alphaBoundsThreshold": 128,
          "width": 141,
          "source": {
            "x": 731,
            "y": 667,
            "width": 147,
            "height": 289
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 809.344,
            "y": 725.69
          },
          "distal": {
            "x": 801.809,
            "y": 922.314
          }
        },
        "boot": {
          "alphaBounds": [
            949,
            204,
            1214,
            366
          ],
          "alphaBoundsThreshold": 128,
          "width": 265,
          "source": {
            "x": 946,
            "y": 201,
            "width": 271,
            "height": 168
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1135.879,
            "y": 295.125
          },
          "proximal": {
            "x": 1135.879,
            "y": 295.125
          },
          "sole": {
            "x": 1048,
            "y": 365
          },
          "distal": {
            "x": 1048,
            "y": 365
          },
          "heel": {
            "x": 1184.896,
            "y": 351.375
          },
          "toe": {
            "x": 975.04,
            "y": 351.375
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            79,
            962,
            377,
            1228
          ],
          "alphaBoundsThreshold": 128,
          "width": 298,
          "source": {
            "x": 76,
            "y": 959,
            "width": 304,
            "height": 272
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 190.172,
            "y": 1010.971
          },
          "distal": {
            "x": 282.813,
            "y": 1196.837
          }
        },
        "lower": {
          "alphaBounds": [
            423,
            962,
            615,
            1231
          ],
          "alphaBoundsThreshold": 128,
          "width": 192,
          "source": {
            "x": 420,
            "y": 959,
            "width": 198,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.818,
            "y": 1016.675
          },
          "distal": {
            "x": 504.454,
            "y": 1201.475
          }
        },
        "boot": {
          "alphaBounds": [
            658,
            496,
            930,
            659
          ],
          "alphaBoundsThreshold": 128,
          "width": 272,
          "source": {
            "x": 655,
            "y": 493,
            "width": 278,
            "height": 169
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 855.124,
            "y": 585.768
          },
          "proximal": {
            "x": 855.124,
            "y": 585.768
          },
          "sole": {
            "x": 758,
            "y": 658
          },
          "distal": {
            "x": 758,
            "y": 658
          },
          "heel": {
            "x": 900.967,
            "y": 642.464
          },
          "toe": {
            "x": 683.978,
            "y": 642.464
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V182 = freeze(Object.values(PLAYER_COSTUME_PARTS_V182)
  .flatMap(kit => [kit.upperAsset, kit.legAsset]));
export const PLAYER_COSTUME_LEG_DEFINITIONS_V182 = freeze(Object.fromEntries(
  Object.values(PLAYER_COSTUME_PARTS_V182).map(kit => [`legs-${kit.slug}-v182`,
    { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
const outfit = (slug, name, sourceWork, sourceCharacter, description, references, limits) => ({
  id: `outfit-${slug}-v182`, costumeId: `franchise-${slug}`, slug, name, label: name,
  sourceWork, sourceCharacter, description, collection: 'franchise-modular-v182',
  provenance: 'screen-used-costume-photograph-adaptation', references, limits,
  exact: false, cosmeticOnly: true, runtimeMode: 'separated-echo9-parts',
  slots: { helmet: null, mask: null, torso: `torso-${slug}-v182`,
    arms: `arms-${slug}-v182`, legs: `legs-${slug}-v182`, back: null }
});
export const PLAYER_COSTUME_OUTFITS_V182 = freeze([
  outfit('fury-inmate', 'Travail Fury 161 · adaptation Dillon', 'Alien 3 (1992)', 'Dillon',
    'Veste courte à capuche et panneaux matelassés, gilet olive, pantalon brun et bottes de travail ; variante de travail sans manteau long, adaptée sur votre opérateur.',
    ['https://propstore.com/product/alien-1992/dillons-charles-s-dutton-complete-costume/'],
    ['Variante de travail avec veste courte : le manteau long documenté du lot complet est exclu.',
     'Mains et proportions restent celles de votre opérateur ; les gants ne sont pas établis par les références retenues.',
     'Piquage, œillets, marquage de manche, usure et vue opposée interprétés ; fidélité exacte non certifiée.']),
  outfit('betty-crew', 'Travail du Betty · adaptation Christie', 'Alien Resurrection (1997)', 'Christie',
    'Gilet brun à canaux matelassés sur débardeur olive, bras découverts et pantalon de travail ; variante sans manteau long, adaptée sur votre opérateur.',
    ['https://propstore.com/product/alien-resurrection-1997/christie-gary-dourdan-costume/'],
    ['Gilet documenté par les photographies du costume de tournage ; le manteau long du lot est exclu.',
     'Pantalon cargo et bottes interprétés depuis les photogrammes du lot ; leurs détails ne sont pas certifiés.',
     'Holsters, pistolets et autres armes exclus de la tenue ; identité et équipement restent ceux de votre opérateur.',
     'Maille, poches, usure et vue opposée interprétées ; fidélité exacte non certifiée.'])
]);
export const COSTUME_APPEARANCE_ITEMS_V182 = freeze(PLAYER_COSTUME_OUTFITS_V182.flatMap(outfit =>
  ['torso', 'arms', 'legs'].map(slot => ({ id: outfit.slots[slot], slot,
    name: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures'}[slot]} · ${outfit.name}`,
    label: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures'}[slot]} · ${outfit.name}`,
    description: outfit.description, rigType: 'echo9', cosmeticOnly: true, exact: false,
    collection: outfit.collection, sourceWork: outfit.sourceWork,
    sourceCharacter: outfit.sourceCharacter, provenance: outfit.provenance }))));
export const COSTUME_APPEARANCE_PRESETS_V182 = freeze(PLAYER_COSTUME_OUTFITS_V182.map(outfit => ({
  id: outfit.id, name: outfit.name, label: outfit.label, description: outfit.description,
  sourceWork: outfit.sourceWork, sourceCharacter: outfit.sourceCharacter,
  collection: outfit.collection, cosmeticOnly: true, provenance: outfit.provenance,
  exact: false, slots: outfit.slots
})));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V182).map(kit => [`torso-${kit.slug}-v182`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V182).map(kit => [`arms-${kit.slug}-v182`, kit]));
export function getPlayerCostumeTorsoV182(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV182(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}

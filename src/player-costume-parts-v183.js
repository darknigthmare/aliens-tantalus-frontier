// Native RGBA bytes copied unchanged from image generation using photographs
// of screen-used costumes. Adaptations on Echo9; no source-character identity,
// armour/stat bonus or canonical 1:1 approval is inferred.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V183 = freeze({
  "prometheus-expedition": {
    "slug": "prometheus-expedition",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v183.prometheus-expedition.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV183:prometheus-expedition:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v183/prometheus-expedition/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "de96cf653a1342ca239c8985faf982300f26250151576f0d79f99afc7d600781",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v183.prometheus-expedition.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV183:prometheus-expedition:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v183/prometheus-expedition/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "afc7c9a361e84766bbc0c9a93db948349c667f227d66c2e922992df85eda8fb0",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          978,
          48,
          1222,
          340
        ],
        "alphaBoundsThreshold": 128,
        "width": 244,
        "source": {
          "x": 975,
          "y": 45,
          "width": 250,
          "height": 298
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1028.599,
            "y": 173.961
          },
          "far": {
            "x": 1181.521,
            "y": 149.913
          },
          "waist": {
            "x": 1117.428,
            "y": 298.777
          }
        },
        "apertures": {
          "neck": {
            "x": 1110,
            "y": 82
          },
          "arm": {
            "x": 1013,
            "y": 163
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1106,
          "armPixels": 2589,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          55,
          368,
          286,
          657
        ],
        "alphaBoundsThreshold": 128,
        "width": 231,
        "source": {
          "x": 52,
          "y": 365,
          "width": 237,
          "height": 295
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 133.1,
            "y": 491.368
          },
          "far": {
            "x": 259.6,
            "y": 461.668
          },
          "waist": {
            "x": 167.2,
            "y": 615.877
          }
        },
        "apertures": {
          "neck": {
            "x": 198,
            "y": 413
          },
          "arm": {
            "x": 91,
            "y": 472
          }
        },
        "apertureMeasurements": {
          "neckPixels": 885,
          "armPixels": 2377,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          342,
          389,
          613,
          660
        ],
        "alphaBoundsThreshold": 128,
        "width": 271,
        "source": {
          "x": 339,
          "y": 386,
          "width": 277,
          "height": 277
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 415.909,
            "y": 522.203
          },
          "far": {
            "x": 570.767,
            "y": 484.31
          },
          "waist": {
            "x": 467.528,
            "y": 623.255
          }
        },
        "apertures": {
          "neck": {
            "x": 537,
            "y": 444
          },
          "arm": {
            "x": 410,
            "y": 521
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1159,
          "armPixels": 2083,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            705,
            379,
            852,
            680
          ],
          "alphaBoundsThreshold": 128,
          "width": 147,
          "source": {
            "x": 702,
            "y": 376,
            "width": 153,
            "height": 307
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 776.891,
            "y": 412.56
          },
          "distal": {
            "x": 777.964,
            "y": 625.463
          }
        },
        "fore": {
          "alphaBounds": [
            1030,
            387,
            1197,
            685
          ],
          "alphaBoundsThreshold": 128,
          "width": 167,
          "source": {
            "x": 1027,
            "y": 384,
            "width": 173,
            "height": 304
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1103.676,
            "y": 438.534
          },
          "distal": {
            "x": 1149.111,
            "y": 639.068
          }
        },
        "grip": {
          "alphaBounds": [
            85,
            711,
            254,
            942
          ],
          "alphaBoundsThreshold": 128,
          "width": 169,
          "source": {
            "x": 82,
            "y": 708,
            "width": 175,
            "height": 237
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 149.431,
            "y": 741.938
          },
          "distal": {
            "x": 171.613,
            "y": 855.375
          }
        },
        "service": {
          "alphaBounds": [
            359,
            710,
            559,
            962
          ],
          "alphaBoundsThreshold": 128,
          "width": 200,
          "source": {
            "x": 356,
            "y": 707,
            "width": 206,
            "height": 258
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 453.054,
            "y": 743.74
          },
          "distal": {
            "x": 454.135,
            "y": 873.431
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            690,
            695,
            862,
            982
          ],
          "alphaBoundsThreshold": 128,
          "width": 172,
          "source": {
            "x": 687,
            "y": 692,
            "width": 178,
            "height": 293
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 782.265,
            "y": 726.438
          },
          "distal": {
            "x": 759.483,
            "y": 935.35
          }
        },
        "fore": {
          "alphaBounds": [
            1024,
            704,
            1183,
            983
          ],
          "alphaBoundsThreshold": 128,
          "width": 159,
          "source": {
            "x": 1021,
            "y": 701,
            "width": 165,
            "height": 285
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1113.662,
            "y": 747.255
          },
          "distal": {
            "x": 1089.752,
            "y": 942.988
          }
        },
        "grip": {
          "alphaBounds": [
            66,
            998,
            239,
            1221
          ],
          "alphaBoundsThreshold": 128,
          "width": 173,
          "source": {
            "x": 63,
            "y": 995,
            "width": 179,
            "height": 229
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 174.805,
            "y": 1030.794
          },
          "distal": {
            "x": 145.427,
            "y": 1153.225
          }
        },
        "service": {
          "alphaBounds": [
            358,
            998,
            571,
            1242
          ],
          "alphaBoundsThreshold": 128,
          "width": 213,
          "source": {
            "x": 355,
            "y": 995,
            "width": 219,
            "height": 250
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 480.414,
            "y": 1030.759
          },
          "distal": {
            "x": 469.397,
            "y": 1168.574
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          48,
          718,
          355,
          925
        ],
        "alphaBoundsThreshold": 128,
        "width": 307,
        "source": {
          "x": 45,
          "y": 715,
          "width": 313,
          "height": 213
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 201.5,
          "y": 807.294
        },
        "near": {
          "x": 115.156,
          "y": 879.001
        },
        "far": {
          "x": 307.031,
          "y": 874.941
        },
        "belt": {
          "x": 201.5,
          "y": 765.353
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            406,
            683,
            650,
            957
          ],
          "alphaBoundsThreshold": 128,
          "width": 244,
          "source": {
            "x": 403,
            "y": 680,
            "width": 250,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 517.711,
            "y": 727.403
          },
          "distal": {
            "x": 555.927,
            "y": 922.344
          }
        },
        "lower": {
          "alphaBounds": [
            731,
            681,
            867,
            961
          ],
          "alphaBoundsThreshold": 128,
          "width": 136,
          "source": {
            "x": 728,
            "y": 678,
            "width": 142,
            "height": 286
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 803.672,
            "y": 736.099
          },
          "distal": {
            "x": 796.405,
            "y": 930.639
          }
        },
        "boot": {
          "alphaBounds": [
            991,
            773,
            1217,
            970
          ],
          "alphaBoundsThreshold": 128,
          "width": 226,
          "source": {
            "x": 988,
            "y": 770,
            "width": 232,
            "height": 203
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1057.625,
            "y": 883.812
          },
          "proximal": {
            "x": 1057.625,
            "y": 883.812
          },
          "sole": {
            "x": 1132,
            "y": 969
          },
          "distal": {
            "x": 1132,
            "y": 969
          },
          "heel": {
            "x": 1015.821,
            "y": 952.215
          },
          "toe": {
            "x": 1194.792,
            "y": 952.215
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            78,
            967,
            374,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 296,
          "source": {
            "x": 75,
            "y": 964,
            "width": 302,
            "height": 273
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 188.425,
            "y": 1016.155
          },
          "distal": {
            "x": 280.446,
            "y": 1202.72
          }
        },
        "lower": {
          "alphaBounds": [
            426,
            964,
            606,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 180,
          "source": {
            "x": 423,
            "y": 961,
            "width": 186,
            "height": 272
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 521.454,
            "y": 1018.065
          },
          "distal": {
            "x": 502.364,
            "y": 1200.805
          }
        },
        "boot": {
          "alphaBounds": [
            710,
            1031,
            972,
            1229
          ],
          "alphaBoundsThreshold": 128,
          "width": 262,
          "source": {
            "x": 707,
            "y": 1028,
            "width": 268,
            "height": 204
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 782.123,
            "y": 1140.043
          },
          "proximal": {
            "x": 782.123,
            "y": 1140.043
          },
          "sole": {
            "x": 761,
            "y": 1228
          },
          "distal": {
            "x": 761,
            "y": 1228
          },
          "heel": {
            "x": 737.966,
            "y": 1208.913
          },
          "toe": {
            "x": 946.977,
            "y": 1208.913
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          48,
          718,
          355,
          925
        ],
        "alphaBoundsThreshold": 128,
        "width": 307,
        "source": {
          "x": 45,
          "y": 715,
          "width": 313,
          "height": 213
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 201.5,
          "y": 807.294
        },
        "near": {
          "x": 115.156,
          "y": 879.001
        },
        "far": {
          "x": 307.031,
          "y": 874.941
        },
        "belt": {
          "x": 201.5,
          "y": 765.353
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            406,
            683,
            650,
            957
          ],
          "alphaBoundsThreshold": 128,
          "width": 244,
          "source": {
            "x": 403,
            "y": 680,
            "width": 250,
            "height": 280
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 517.711,
            "y": 727.403
          },
          "distal": {
            "x": 555.927,
            "y": 922.344
          }
        },
        "lower": {
          "alphaBounds": [
            731,
            681,
            867,
            961
          ],
          "alphaBoundsThreshold": 128,
          "width": 136,
          "source": {
            "x": 728,
            "y": 678,
            "width": 142,
            "height": 286
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 803.672,
            "y": 736.099
          },
          "distal": {
            "x": 796.405,
            "y": 930.639
          }
        },
        "boot": {
          "alphaBounds": [
            945,
            144,
            1201,
            370
          ],
          "alphaBoundsThreshold": 128,
          "width": 256,
          "source": {
            "x": 942,
            "y": 141,
            "width": 262,
            "height": 232
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1125.532,
            "y": 271.125
          },
          "proximal": {
            "x": 1125.532,
            "y": 271.125
          },
          "sole": {
            "x": 1041,
            "y": 369
          },
          "distal": {
            "x": 1041,
            "y": 369
          },
          "heel": {
            "x": 1172.884,
            "y": 349.597
          },
          "toe": {
            "x": 970.156,
            "y": 349.597
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            78,
            967,
            374,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 296,
          "source": {
            "x": 75,
            "y": 964,
            "width": 302,
            "height": 273
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 188.425,
            "y": 1016.155
          },
          "distal": {
            "x": 280.446,
            "y": 1202.72
          }
        },
        "lower": {
          "alphaBounds": [
            426,
            964,
            606,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 180,
          "source": {
            "x": 423,
            "y": 961,
            "width": 186,
            "height": 272
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 521.454,
            "y": 1018.065
          },
          "distal": {
            "x": 502.364,
            "y": 1200.805
          }
        },
        "boot": {
          "alphaBounds": [
            661,
            458,
            902,
            666
          ],
          "alphaBoundsThreshold": 128,
          "width": 241,
          "source": {
            "x": 658,
            "y": 455,
            "width": 247,
            "height": 214
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 835.658,
            "y": 572.55
          },
          "proximal": {
            "x": 835.658,
            "y": 572.55
          },
          "sole": {
            "x": 747,
            "y": 665
          },
          "distal": {
            "x": 747,
            "y": 665
          },
          "heel": {
            "x": 876.275,
            "y": 644.899
          },
          "toe": {
            "x": 684.017,
            "y": 644.899
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    }
  },
  "covenant-expedition": {
    "slug": "covenant-expedition",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v183.covenant-expedition.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV183:covenant-expedition:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v183/covenant-expedition/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "eb6beca991f51fe732e243639517c8d431b4c0a438f306ca855a9c9e79dcba11",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v183.covenant-expedition.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV183:covenant-expedition:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v183/covenant-expedition/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "5c455f06df00555287267d2a6047e9dd3f0d2be55fe87ea6317967cc3cc138b5",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-separated-outfit-parts",
      "provenance": "imagegen-adaptation-of-documented-costume-reference",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          980,
          46,
          1222,
          355
        ],
        "alphaBoundsThreshold": 128,
        "width": 242,
        "source": {
          "x": 977,
          "y": 43,
          "width": 248,
          "height": 315
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 1030.184,
            "y": 179.294
          },
          "far": {
            "x": 1181.853,
            "y": 153.847
          },
          "waist": {
            "x": 1118.285,
            "y": 311.377
          }
        },
        "apertures": {
          "neck": {
            "x": 1118,
            "y": 74
          },
          "arm": {
            "x": 1019,
            "y": 157
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1283,
          "armPixels": 3466,
          "maxAlpha": 16
        }
      },
      "forward": {
        "alphaBounds": [
          45,
          394,
          287,
          689
        ],
        "alphaBoundsThreshold": 128,
        "width": 242,
        "source": {
          "x": 42,
          "y": 391,
          "width": 248,
          "height": 301
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 126.819,
            "y": 519.929
          },
          "far": {
            "x": 259.343,
            "y": 489.613
          },
          "waist": {
            "x": 162.543,
            "y": 647.024
          }
        },
        "apertures": {
          "neck": {
            "x": 201,
            "y": 424
          },
          "arm": {
            "x": 84,
            "y": 484
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1400,
          "armPixels": 2853,
          "maxAlpha": 16
        }
      },
      "compact": {
        "alphaBounds": [
          334,
          423,
          604,
          684
        ],
        "alphaBoundsThreshold": 128,
        "width": 270,
        "source": {
          "x": 331,
          "y": 420,
          "width": 276,
          "height": 267
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "joints": {
          "near": {
            "x": 407.636,
            "y": 551.288
          },
          "far": {
            "x": 561.923,
            "y": 514.793
          },
          "waist": {
            "x": 459.065,
            "y": 648.61
          }
        },
        "apertures": {
          "neck": {
            "x": 534,
            "y": 464
          },
          "arm": {
            "x": 398,
            "y": 546
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1737,
          "armPixels": 2267,
          "maxAlpha": 16
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            694,
            387,
            855,
            686
          ],
          "alphaBoundsThreshold": 128,
          "width": 161,
          "source": {
            "x": 691,
            "y": 384,
            "width": 167,
            "height": 305
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 772.738,
            "y": 420.337
          },
          "distal": {
            "x": 773.913,
            "y": 631.825
          }
        },
        "fore": {
          "alphaBounds": [
            1020,
            387,
            1180,
            691
          ],
          "alphaBoundsThreshold": 128,
          "width": 160,
          "source": {
            "x": 1017,
            "y": 384,
            "width": 166,
            "height": 310
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1090.588,
            "y": 439.572
          },
          "distal": {
            "x": 1134.118,
            "y": 644.143
          }
        },
        "grip": {
          "alphaBounds": [
            76,
            720,
            257,
            950
          ],
          "alphaBoundsThreshold": 128,
          "width": 181,
          "source": {
            "x": 73,
            "y": 717,
            "width": 187,
            "height": 236
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 145.006,
            "y": 750.804
          },
          "distal": {
            "x": 168.763,
            "y": 863.75
          }
        },
        "service": {
          "alphaBounds": [
            336,
            719,
            548,
            966
          ],
          "alphaBoundsThreshold": 128,
          "width": 212,
          "source": {
            "x": 333,
            "y": 716,
            "width": 218,
            "height": 253
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 435.697,
            "y": 752.071
          },
          "distal": {
            "x": 436.843,
            "y": 879.189
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            682,
            698,
            855,
            974
          ],
          "alphaBoundsThreshold": 128,
          "width": 173,
          "source": {
            "x": 679,
            "y": 695,
            "width": 179,
            "height": 282
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 774.801,
            "y": 728.233
          },
          "distal": {
            "x": 751.887,
            "y": 929.138
          }
        },
        "fore": {
          "alphaBounds": [
            1026,
            712,
            1191,
            980
          ],
          "alphaBoundsThreshold": 128,
          "width": 165,
          "source": {
            "x": 1023,
            "y": 709,
            "width": 171,
            "height": 274
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 1119.045,
            "y": 753.55
          },
          "distal": {
            "x": 1094.233,
            "y": 941.566
          }
        },
        "grip": {
          "alphaBounds": [
            54,
            996,
            238,
            1217
          ],
          "alphaBoundsThreshold": 128,
          "width": 184,
          "source": {
            "x": 51,
            "y": 993,
            "width": 190,
            "height": 227
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 169.723,
            "y": 1028.5
          },
          "distal": {
            "x": 138.478,
            "y": 1149.833
          }
        },
        "service": {
          "alphaBounds": [
            321,
            1000,
            530,
            1235
          ],
          "alphaBoundsThreshold": 128,
          "width": 209,
          "source": {
            "x": 318,
            "y": 997,
            "width": 215,
            "height": 241
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 441.115,
            "y": 1031.551
          },
          "distal": {
            "x": 430.305,
            "y": 1164.283
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          38,
          696,
          349,
          916
        ],
        "alphaBoundsThreshold": 128,
        "width": 311,
        "source": {
          "x": 35,
          "y": 693,
          "width": 317,
          "height": 226
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 193.5,
          "y": 790.902
        },
        "near": {
          "x": 106.031,
          "y": 867.112
        },
        "far": {
          "x": 300.406,
          "y": 862.797
        },
        "belt": {
          "x": 193.5,
          "y": 746.327
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            405,
            660,
            643,
            946
          ],
          "alphaBoundsThreshold": 128,
          "width": 238,
          "source": {
            "x": 402,
            "y": 657,
            "width": 244,
            "height": 292
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 513.964,
            "y": 706.348
          },
          "distal": {
            "x": 551.24,
            "y": 909.826
          }
        },
        "lower": {
          "alphaBounds": [
            724,
            662,
            872,
            959
          ],
          "alphaBoundsThreshold": 128,
          "width": 148,
          "source": {
            "x": 721,
            "y": 659,
            "width": 154,
            "height": 303
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 803.084,
            "y": 720.445
          },
          "distal": {
            "x": 795.176,
            "y": 926.796
          }
        },
        "boot": {
          "alphaBounds": [
            964,
            805,
            1215,
            979
          ],
          "alphaBoundsThreshold": 128,
          "width": 251,
          "source": {
            "x": 961,
            "y": 802,
            "width": 257,
            "height": 180
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1037.995,
            "y": 902.875
          },
          "proximal": {
            "x": 1037.995,
            "y": 902.875
          },
          "sole": {
            "x": 1121,
            "y": 978
          },
          "distal": {
            "x": 1121,
            "y": 978
          },
          "heel": {
            "x": 991.566,
            "y": 963.291
          },
          "toe": {
            "x": 1190.335,
            "y": 963.291
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            84,
            964,
            369,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 285,
          "source": {
            "x": 81,
            "y": 961,
            "width": 291,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 190.322,
            "y": 1013.523
          },
          "distal": {
            "x": 278.922,
            "y": 1201.486
          }
        },
        "lower": {
          "alphaBounds": [
            427,
            964,
            610,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 183,
          "source": {
            "x": 424,
            "y": 961,
            "width": 189,
            "height": 276
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.045,
            "y": 1018.878
          },
          "distal": {
            "x": 504.636,
            "y": 1204.366
          }
        },
        "boot": {
          "alphaBounds": [
            712,
            1057,
            961,
            1230
          ],
          "alphaBoundsThreshold": 128,
          "width": 249,
          "source": {
            "x": 709,
            "y": 1054,
            "width": 255,
            "height": 179
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 780.544,
            "y": 1152.275
          },
          "proximal": {
            "x": 780.544,
            "y": 1152.275
          },
          "sole": {
            "x": 875,
            "y": 1229
          },
          "distal": {
            "x": 875,
            "y": 1229
          },
          "heel": {
            "x": 738.579,
            "y": 1212.449
          },
          "toe": {
            "x": 937.219,
            "y": 1212.449
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": 1
        }
      }
    },
    "legsLeft": {
      "pelvis": {
        "alphaBounds": [
          38,
          696,
          349,
          916
        ],
        "alphaBoundsThreshold": 128,
        "width": 311,
        "source": {
          "x": 35,
          "y": 693,
          "width": 317,
          "height": 226
        },
        "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
        "waist": {
          "x": 193.5,
          "y": 790.902
        },
        "near": {
          "x": 106.031,
          "y": 867.112
        },
        "far": {
          "x": 300.406,
          "y": 862.797
        },
        "belt": {
          "x": 193.5,
          "y": 746.327
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            405,
            660,
            643,
            946
          ],
          "alphaBoundsThreshold": 128,
          "width": 238,
          "source": {
            "x": 402,
            "y": 657,
            "width": 244,
            "height": 292
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 513.964,
            "y": 706.348
          },
          "distal": {
            "x": 551.24,
            "y": 909.826
          }
        },
        "lower": {
          "alphaBounds": [
            724,
            662,
            872,
            959
          ],
          "alphaBoundsThreshold": 128,
          "width": 148,
          "source": {
            "x": 721,
            "y": 659,
            "width": 154,
            "height": 303
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 803.084,
            "y": 720.445
          },
          "distal": {
            "x": 795.176,
            "y": 926.796
          }
        },
        "boot": {
          "alphaBounds": [
            930,
            186,
            1198,
            366
          ],
          "alphaBoundsThreshold": 128,
          "width": 268,
          "source": {
            "x": 927,
            "y": 183,
            "width": 274,
            "height": 186
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 1118.994,
            "y": 287.25
          },
          "proximal": {
            "x": 1118.994,
            "y": 287.25
          },
          "sole": {
            "x": 1030,
            "y": 365
          },
          "distal": {
            "x": 1030,
            "y": 365
          },
          "heel": {
            "x": 1168.566,
            "y": 349.75
          },
          "toe": {
            "x": 956.335,
            "y": 349.75
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            84,
            964,
            369,
            1233
          ],
          "alphaBoundsThreshold": 128,
          "width": 285,
          "source": {
            "x": 81,
            "y": 961,
            "width": 291,
            "height": 275
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 190.322,
            "y": 1013.523
          },
          "distal": {
            "x": 278.922,
            "y": 1201.486
          }
        },
        "lower": {
          "alphaBounds": [
            427,
            964,
            610,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 183,
          "source": {
            "x": 424,
            "y": 961,
            "width": 189,
            "height": 276
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "proximal": {
            "x": 524.045,
            "y": 1018.878
          },
          "distal": {
            "x": 504.636,
            "y": 1204.366
          }
        },
        "boot": {
          "alphaBounds": [
            654,
            478,
            908,
            645
          ],
          "alphaBoundsThreshold": 128,
          "width": 254,
          "source": {
            "x": 651,
            "y": 475,
            "width": 260,
            "height": 173
          },
          "pivotMethod": "corresponding V126/V128 anatomical landmarks normalized inside measured native silhouette",
          "ankle": {
            "x": 838.079,
            "y": 569.97
          },
          "proximal": {
            "x": 838.079,
            "y": 569.97
          },
          "sole": {
            "x": 747,
            "y": 644
          },
          "distal": {
            "x": 747,
            "y": 644
          },
          "heel": {
            "x": 880.888,
            "y": 628.058
          },
          "toe": {
            "x": 678.259,
            "y": 628.058
          },
          "supportMethod": "actual opaque bottom row; original ankle/heel/toe anatomical correspondence",
          "sourceFacing": -1
        }
      }
    },
    "helmet": {
      "right": {
        "asset": {
          "id": "player.echo9.costume-parts-v183.covenant-expedition.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV183:covenant-expedition:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v183/covenant-expedition/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "eb6beca991f51fe732e243639517c8d431b4c0a438f306ca855a9c9e79dcba11",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            563,
            988,
            751,
            1222
          ],
          "alphaBoundsThreshold": 128,
          "width": 188,
          "source": {
            "x": 560,
            "y": 985,
            "width": 194,
            "height": 240
          },
          "ear": {
            "x": 628.8,
            "y": 1128.4
          },
          "sourceFacing": 1,
          "fitScale": 1.172872,
          "apertures": {
            "face": {
              "x": 684,
              "y": 1127
            }
          },
          "apertureMeasurements": {
            "facePixels": 5933,
            "maxAlpha": 16
          },
          "pivotMethod": "measured hollow helmet; ear and head scale calibrated in native rig"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v183.covenant-expedition.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV183:covenant-expedition:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v183/covenant-expedition/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "eb6beca991f51fe732e243639517c8d431b4c0a438f306ca855a9c9e79dcba11",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "adapted-separated-outfit-parts",
          "provenance": "imagegen-adaptation-of-documented-costume-reference",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            826,
            985,
            1013,
            1222
          ],
          "alphaBoundsThreshold": 128,
          "width": 187,
          "source": {
            "x": 823,
            "y": 982,
            "width": 193,
            "height": 243
          },
          "ear": {
            "x": 947.55,
            "y": 1127.2
          },
          "sourceFacing": -1,
          "fitScale": 1.179144,
          "apertures": {
            "face": {
              "x": 892,
              "y": 1127
            }
          },
          "apertureMeasurements": {
            "facePixels": 6764,
            "maxAlpha": 16
          },
          "pivotMethod": "measured hollow helmet; ear and head scale calibrated in native rig"
        }
      }
    },
    "back": {
      "asset": {
        "id": "player.echo9.costume-parts-v183.covenant-expedition.upper",
        "kind": "costume-upper-parts",
        "rigType": "echo9",
        "imageKey": "playerCostumePartsV183:covenant-expedition:upper",
        "path": "/assets/openai/sprites/player/costume-parts-v183/covenant-expedition/upper.png",
        "sourceWidth": 1254,
        "sourceHeight": 1254,
        "width": 1254,
        "height": 1254,
        "sha256": "eb6beca991f51fe732e243639517c8d431b4c0a438f306ca855a9c9e79dcba11",
        "sourceFacing": 1,
        "exact": false,
        "visualStatus": "adapted-separated-outfit-parts",
        "provenance": "imagegen-adaptation-of-documented-costume-reference",
        "pixelEditsAfterGeneration": false
      },
      "part": {
        "alphaBounds": [
          1056,
          989,
          1224,
          1227
        ],
        "alphaBoundsThreshold": 128,
        "width": 168,
        "source": {
          "x": 1053,
          "y": 986,
          "width": 174,
          "height": 244
        },
        "mount": {
          "x": 1195.44,
          "y": 1036.6
        },
        "sourceFacing": 1,
        "scaleX": 0.222351,
        "scaleY": 0.277311,
        "pivotMethod": "measured independent pack; existing spine/shoulder attachment"
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V183 = freeze(Object.values(PLAYER_COSTUME_PARTS_V183)
  .flatMap(kit => [kit.upperAsset, kit.legAsset]));
export const PLAYER_COSTUME_LEG_DEFINITIONS_V183 = freeze(Object.fromEntries(
  Object.values(PLAYER_COSTUME_PARTS_V183).map(kit => [`legs-${kit.slug}-v183`,
    { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
const outfit = (slug, name, sourceWork, sourceCharacter, description, references, limits) => ({
  id: `outfit-${slug}-v183`, costumeId: `franchise-${slug}`, slug, name, label: name,
  sourceWork, sourceCharacter, description, collection: 'franchise-modular-v183',
  provenance: 'screen-used-costume-photograph-adaptation', references, limits,
  exact: false, cosmeticOnly: true, runtimeMode: 'separated-echo9-parts',
  slots: { helmet: slug === 'covenant-expedition' ? 'helmet-covenant-iva-v183' : null, mask: null, torso: `torso-${slug}-v183`,
    arms: `arms-${slug}-v183`, legs: `legs-${slug}-v183`, back: slug === 'covenant-expedition' ? 'back-covenant-iva-v183' : null }
});
export const PLAYER_COSTUME_OUTFITS_V183 = freeze([
  outfit('prometheus-expedition', 'EVA Prometheus · Vickers sans casque', 'Prometheus (2012)', 'Vickers · ensemble stunt exposé',
    'Combinaison bleu-noir à liserés orange, collier ouvert, gants et bottes renforcées ; adaptation de l’ensemble stunt de Vickers, sans casque, sur votre opérateur.',
    ['https://propstore.com/product/prometheus-2012/lot-304-meredith-vickers-stunt-spacesuit-costume-display/'],
    ['Variante sans casque : le lot photographié ne comporte pas de casque, aucun n’est inventé.',
     'Ensemble d’exposition composite : combinaison Vickers Stunt 2 Stephanie, bottes marquées IAN et armure M1 ; pas une preuve d’une tenue complète Vickers portée à l’écran.',
     'Liserés, collerette, gants, usure et vue opposée adaptés ; fidélité exacte non certifiée.']),
  outfit('covenant-expedition', 'IVA Covenant · adaptation Tennessee', 'Alien: Covenant (2017)', 'Tennessee · variante IVA de sas',
    'Combinaison IVA gris clair à harnais olive, gants et bottes ; casque à visière relevée et pack dorsal séparés, amovibles, adaptés sur votre opérateur.',
    ['https://propstore.com/product/alien-covenant-2017/lot-20-tennessees-danny-mcbride-screen-matched-light-up-hero-spacesuit-display/'],
    ['Variante IVA de sas portée par Tennessee ; distincte de la combinaison ECO jaune de survie.',
     'Casque à visière relevée et pack dorsal sont des pièces cosmétiques indépendantes ; aucune protection, aimantation ou lampe fonctionnelle n’est accordée.',
     'Écussons de bras retirés sur le costume d’archive : aucun écusson exact n’est reconstitué.',
     'Petits détails, voyants, visière et pack miroir adaptés ; fidélité exacte non certifiée.'])
]);
export const COSTUME_APPEARANCE_ITEMS_V183 = freeze(PLAYER_COSTUME_OUTFITS_V183.flatMap(outfit =>
  ['torso', 'arms', 'legs', ...(outfit.slug === 'covenant-expedition' ? ['helmet', 'back'] : [])].map(slot => ({ id: outfit.slots[slot], slot,
    name: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:'Casque à visière relevée', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    label: `${{torso:'Haut', arms:'Bras et mains', legs:'Pantalon et chaussures', helmet:'Casque à visière relevée', back:'Pack dorsal cosmétique'}[slot]} · ${outfit.name}`,
    description: outfit.description, rigType: 'echo9', cosmeticOnly: true, exact: false,
    collection: outfit.collection, sourceWork: outfit.sourceWork,
    sourceCharacter: outfit.sourceCharacter, provenance: outfit.provenance }))));
export const COSTUME_APPEARANCE_PRESETS_V183 = freeze(PLAYER_COSTUME_OUTFITS_V183.map(outfit => ({
  id: outfit.id, name: outfit.name, label: outfit.label, description: outfit.description,
  sourceWork: outfit.sourceWork, sourceCharacter: outfit.sourceCharacter,
  collection: outfit.collection, cosmeticOnly: true, provenance: outfit.provenance,
  exact: false, slots: outfit.slots
})));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V183).map(kit => [`torso-${kit.slug}-v183`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V183).map(kit => [`arms-${kit.slug}-v183`, kit]));
export function getPlayerCostumeTorsoV183(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV183(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}

export function getPlayerCostumeHelmetV183(id, facing = 1) {
  return id === 'helmet-covenant-iva-v183' ? PLAYER_COSTUME_PARTS_V183['covenant-expedition'].helmet[facing < 0 ? 'left' : 'right'] : null;
}
export function getPlayerCostumeBackV183(id) {
  return id === 'back-covenant-iva-v183' ? PLAYER_COSTUME_PARTS_V183['covenant-expedition'].back : null;
}

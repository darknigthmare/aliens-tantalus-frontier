// V187: documented upper garments only. Source PNG bytes remain untouched.
// These two pieces do not certify or unlock Walter's complete source uniform.
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze); Object.freeze(value);
  }
  return value;
};
export const PLAYER_COSTUME_PARTS_V187 = freeze({
  "walter-board-upper": {
    "slug": "walter-board-upper",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v187.walter-board-upper.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV187:walter-board-upper:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v187/walter-board-upper/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "480b8b4facf48b20a07e38c3c6bc727cbd8cb29ae596fcf10c569ddcec919aaf",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "adapted-documented-upper-garment-only",
      "provenance": "imagegen-adaptation-of-holovis-foxnext-walter-primary-uniform-photo",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          976,
          38,
          1227,
          344
        ],
        "alphaBoundsThreshold": 128,
        "width": 251,
        "source": {
          "x": 973,
          "y": 35,
          "width": 257,
          "height": 312
        },
        "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
        "joints": {
          "near": {
            "x": 1028.051,
            "y": 170.0
          },
          "far": {
            "x": 1185.36,
            "y": 144.799
          },
          "waist": {
            "x": 1119.428,
            "y": 300.801
          }
        },
        "apertures": {
          "neck": {
            "x": 1124,
            "y": 87
          },
          "arm": {
            "x": 1014,
            "y": 166
          }
        },
        "apertureMeasurements": {
          "neckPixels": 842,
          "armPixels": 4278,
          "maxAlpha": 0
        }
      },
      "forward": {
        "alphaBounds": [
          51,
          366,
          289,
          667
        ],
        "alphaBoundsThreshold": 128,
        "width": 238,
        "source": {
          "x": 48,
          "y": 363,
          "width": 244,
          "height": 307
        },
        "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
        "joints": {
          "near": {
            "x": 131.467,
            "y": 494.491
          },
          "far": {
            "x": 261.8,
            "y": 463.557
          },
          "waist": {
            "x": 166.6,
            "y": 624.169
          }
        },
        "apertures": {
          "neck": {
            "x": 204,
            "y": 431
          },
          "arm": {
            "x": 88,
            "y": 487
          }
        },
        "apertureMeasurements": {
          "neckPixels": 991,
          "armPixels": 3918,
          "maxAlpha": 0
        }
      },
      "compact": {
        "alphaBounds": [
          337,
          384,
          620,
          668
        ],
        "alphaBoundsThreshold": 128,
        "width": 283,
        "source": {
          "x": 334,
          "y": 381,
          "width": 289,
          "height": 290
        },
        "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
        "joints": {
          "near": {
            "x": 414.182,
            "y": 523.593
          },
          "far": {
            "x": 575.897,
            "y": 483.882
          },
          "waist": {
            "x": 468.086,
            "y": 629.492
          }
        },
        "apertures": {
          "neck": {
            "x": 545,
            "y": 460
          },
          "arm": {
            "x": 405,
            "y": 515
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1438,
          "armPixels": 4296,
          "maxAlpha": 0
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            707,
            377,
            853,
            681
          ],
          "alphaBoundsThreshold": 128,
          "width": 146,
          "source": {
            "x": 704,
            "y": 374,
            "width": 152,
            "height": 310
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 778.402,
            "y": 410.894
          },
          "distal": {
            "x": 779.468,
            "y": 625.919
          }
        },
        "fore": {
          "alphaBounds": [
            1029,
            385,
            1203,
            686
          ],
          "alphaBoundsThreshold": 128,
          "width": 174,
          "source": {
            "x": 1026,
            "y": 382,
            "width": 180,
            "height": 307
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 1105.764,
            "y": 437.053
          },
          "distal": {
            "x": 1153.104,
            "y": 639.606
          }
        },
        "grip": {
          "alphaBounds": [
            95,
            709,
            252,
            945
          ],
          "alphaBoundsThreshold": 128,
          "width": 157,
          "source": {
            "x": 92,
            "y": 706,
            "width": 163,
            "height": 242
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 154.856,
            "y": 740.608
          },
          "distal": {
            "x": 175.463,
            "y": 856.5
          }
        },
        "service": {
          "alphaBounds": [
            370,
            709,
            555,
            969
          ],
          "alphaBoundsThreshold": 128,
          "width": 185,
          "source": {
            "x": 367,
            "y": 706,
            "width": 191,
            "height": 266
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 457.0,
            "y": 743.811
          },
          "distal": {
            "x": 458.0,
            "y": 877.619
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            691,
            696,
            859,
            984
          ],
          "alphaBoundsThreshold": 128,
          "width": 168,
          "source": {
            "x": 688,
            "y": 693,
            "width": 174,
            "height": 294
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 781.119,
            "y": 727.548
          },
          "distal": {
            "x": 758.867,
            "y": 937.187
          }
        },
        "fore": {
          "alphaBounds": [
            1024,
            703,
            1187,
            983
          ],
          "alphaBoundsThreshold": 128,
          "width": 163,
          "source": {
            "x": 1021,
            "y": 700,
            "width": 169,
            "height": 286
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 1115.918,
            "y": 746.41
          },
          "distal": {
            "x": 1091.406,
            "y": 942.845
          }
        },
        "grip": {
          "alphaBounds": [
            66,
            998,
            233,
            1219
          ],
          "alphaBoundsThreshold": 128,
          "width": 167,
          "source": {
            "x": 63,
            "y": 995,
            "width": 173,
            "height": 227
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 171.031,
            "y": 1030.5
          },
          "distal": {
            "x": 142.672,
            "y": 1151.833
          }
        },
        "service": {
          "alphaBounds": [
            365,
            999,
            567,
            1244
          ],
          "alphaBoundsThreshold": 128,
          "width": 202,
          "source": {
            "x": 362,
            "y": 996,
            "width": 208,
            "height": 251
          },
          "pivotMethod": "anatomical landmarks transferred from existing native V183 template into measured original alpha silhouette",
          "proximal": {
            "x": 481.092,
            "y": 1031.893
          },
          "distal": {
            "x": 470.644,
            "y": 1170.273
          }
        }
      }
    }
  },
  "lancer-production-sculpt": {
    "slug": "lancer-production-sculpt",
    "upperAsset": {
      "id": "player.echo9.costume-parts-v187.lancer-production-sculpt.upper",
      "kind": "costume-upper-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV187:lancer-production-sculpt:upper",
      "path": "/assets/openai/sprites/player/costume-parts-v187/lancer-production-sculpt/upper.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "dc0eef6993ae78fde40851cfa61caa515eac19f131a66cc61aed2cb019c32775",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "documented-production-sculpt-shape-adaptation",
      "provenance": "imagegen-adaptation-of-ophion-cold-iron-lancer-production-sculpt",
      "pixelEditsAfterGeneration": false
    },
    "legAsset": {
      "id": "player.echo9.costume-parts-v187.lancer-production-sculpt.legs",
      "kind": "costume-legs-parts",
      "rigType": "echo9",
      "imageKey": "playerCostumePartsV187:lancer-production-sculpt:legs",
      "path": "/assets/openai/sprites/player/costume-parts-v187/lancer-production-sculpt/legs.png",
      "sourceWidth": 1254,
      "sourceHeight": 1254,
      "width": 1254,
      "height": 1254,
      "sha256": "57f8f7be9d5d8e0f50b26ecd7f0efdb490684ced9ade6ad7f5ca1847eb75c3b8",
      "sourceFacing": 1,
      "exact": false,
      "visualStatus": "documented-production-sculpt-shape-adaptation",
      "provenance": "imagegen-adaptation-of-ophion-cold-iron-lancer-production-sculpt",
      "pixelEditsAfterGeneration": false
    },
    "torso": {
      "upright": {
        "alphaBounds": [
          962,
          22,
          1235,
          351
        ],
        "alphaBoundsThreshold": 128,
        "width": 273,
        "source": {
          "x": 959,
          "y": 19,
          "width": 279,
          "height": 335
        },
        "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
        "joints": {
          "near": {
            "x": 1018.612,
            "y": 163.922
          },
          "far": {
            "x": 1189.71,
            "y": 136.827
          },
          "waist": {
            "x": 1117.999,
            "y": 304.553
          }
        },
        "apertures": {
          "neck": {
            "x": 1119,
            "y": 73
          },
          "arm": {
            "x": 1008,
            "y": 151
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1507,
          "armPixels": 4454,
          "maxAlpha": 0
        }
      },
      "forward": {
        "alphaBounds": [
          29,
          372,
          293,
          690
        ],
        "alphaBoundsThreshold": 128,
        "width": 264,
        "source": {
          "x": 26,
          "y": 369,
          "width": 270,
          "height": 324
        },
        "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
        "joints": {
          "near": {
            "x": 118.257,
            "y": 507.748
          },
          "far": {
            "x": 262.829,
            "y": 475.067
          },
          "waist": {
            "x": 157.229,
            "y": 644.751
          }
        },
        "apertures": {
          "neck": {
            "x": 203,
            "y": 446
          },
          "arm": {
            "x": 77,
            "y": 496
          }
        },
        "apertureMeasurements": {
          "neckPixels": 1228,
          "armPixels": 4702,
          "maxAlpha": 0
        }
      },
      "compact": {
        "alphaBounds": [
          321,
          390,
          622,
          689
        ],
        "alphaBoundsThreshold": 128,
        "width": 301,
        "source": {
          "x": 318,
          "y": 387,
          "width": 307,
          "height": 305
        },
        "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
        "joints": {
          "near": {
            "x": 403.091,
            "y": 536.966
          },
          "far": {
            "x": 575.092,
            "y": 495.157
          },
          "waist": {
            "x": 460.424,
            "y": 648.458
          }
        },
        "apertures": {
          "neck": {
            "x": 537,
            "y": 479
          },
          "arm": {
            "x": 378,
            "y": 543
          }
        },
        "apertureMeasurements": {
          "neckPixels": 2325,
          "armPixels": 1911,
          "maxAlpha": 0
        }
      }
    },
    "arms": {
      "near": {
        "upper": {
          "alphaBounds": [
            681,
            371,
            845,
            689
          ],
          "alphaBoundsThreshold": 128,
          "width": 164,
          "source": {
            "x": 678,
            "y": 368,
            "width": 170,
            "height": 324
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 761.205,
            "y": 406.455
          },
          "distal": {
            "x": 762.402,
            "y": 631.382
          }
        },
        "fore": {
          "alphaBounds": [
            1000,
            369,
            1183,
            688
          ],
          "alphaBoundsThreshold": 128,
          "width": 183,
          "source": {
            "x": 997,
            "y": 366,
            "width": 189,
            "height": 325
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 1080.735,
            "y": 424.166
          },
          "distal": {
            "x": 1130.523,
            "y": 638.831
          }
        },
        "grip": {
          "alphaBounds": [
            58,
            701,
            257,
            945
          ],
          "alphaBoundsThreshold": 128,
          "width": 199,
          "source": {
            "x": 55,
            "y": 698,
            "width": 205,
            "height": 250
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 133.868,
            "y": 733.679
          },
          "distal": {
            "x": 159.988,
            "y": 853.5
          }
        },
        "service": {
          "alphaBounds": [
            336,
            702,
            556,
            963
          ],
          "alphaBoundsThreshold": 128,
          "width": 220,
          "source": {
            "x": 333,
            "y": 699,
            "width": 226,
            "height": 267
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 439.459,
            "y": 736.945
          },
          "distal": {
            "x": 440.649,
            "y": 871.268
          }
        }
      },
      "far": {
        "upper": {
          "alphaBounds": [
            667,
            695,
            856,
            965
          ],
          "alphaBoundsThreshold": 128,
          "width": 189,
          "source": {
            "x": 664,
            "y": 692,
            "width": 195,
            "height": 276
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 768.384,
            "y": 724.576
          },
          "distal": {
            "x": 743.351,
            "y": 921.113
          }
        },
        "fore": {
          "alphaBounds": [
            1030,
            699,
            1207,
            960
          ],
          "alphaBoundsThreshold": 128,
          "width": 177,
          "source": {
            "x": 1027,
            "y": 696,
            "width": 183,
            "height": 267
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 1129.812,
            "y": 739.465
          },
          "distal": {
            "x": 1103.196,
            "y": 922.57
          }
        },
        "grip": {
          "alphaBounds": [
            42,
            986,
            244,
            1231
          ],
          "alphaBoundsThreshold": 128,
          "width": 202,
          "source": {
            "x": 39,
            "y": 983,
            "width": 208,
            "height": 251
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 169.044,
            "y": 1022.03
          },
          "distal": {
            "x": 134.742,
            "y": 1156.539
          }
        },
        "service": {
          "alphaBounds": [
            311,
            988,
            514,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 203,
          "source": {
            "x": 308,
            "y": 985,
            "width": 209,
            "height": 256
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 427.666,
            "y": 1021.565
          },
          "distal": {
            "x": 417.167,
            "y": 1162.769
          }
        }
      }
    },
    "legs": {
      "pelvis": {
        "alphaBounds": [
          29,
          683,
          349,
          921
        ],
        "alphaBoundsThreshold": 128,
        "width": 320,
        "source": {
          "x": 26,
          "y": 680,
          "width": 326,
          "height": 244
        },
        "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
        "waist": {
          "x": 189.0,
          "y": 785.667
        },
        "near": {
          "x": 99.0,
          "y": 868.112
        },
        "far": {
          "x": 299.0,
          "y": 863.444
        },
        "belt": {
          "x": 189.0,
          "y": 737.445
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            391,
            652,
            658,
            941
          ],
          "alphaBoundsThreshold": 128,
          "width": 267,
          "source": {
            "x": 388,
            "y": 649,
            "width": 273,
            "height": 295
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 513.241,
            "y": 698.834
          },
          "distal": {
            "x": 555.059,
            "y": 904.447
          }
        },
        "lower": {
          "alphaBounds": [
            716,
            660,
            877,
            968
          ],
          "alphaBoundsThreshold": 128,
          "width": 161,
          "source": {
            "x": 713,
            "y": 657,
            "width": 167,
            "height": 314
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 802.031,
            "y": 720.61
          },
          "distal": {
            "x": 793.428,
            "y": 934.604
          }
        },
        "boot": {
          "alphaBounds": [
            941,
            790,
            1225,
            980
          ],
          "alphaBoundsThreshold": 128,
          "width": 284,
          "source": {
            "x": 938,
            "y": 787,
            "width": 290,
            "height": 196
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "ankle": {
            "x": 1024.723,
            "y": 896.876
          },
          "proximal": {
            "x": 1024.723,
            "y": 896.876
          },
          "sole": {
            "x": 1109,
            "y": 979
          },
          "distal": {
            "x": 1109,
            "y": 979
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
            78,
            950,
            362,
            1242
          ],
          "alphaBoundsThreshold": 128,
          "width": 284,
          "source": {
            "x": 75,
            "y": 947,
            "width": 290,
            "height": 298
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 183.949,
            "y": 1003.757
          },
          "distal": {
            "x": 272.238,
            "y": 1207.792
          }
        },
        "lower": {
          "alphaBounds": [
            426,
            953,
            580,
            1242
          ],
          "alphaBoundsThreshold": 128,
          "width": 154,
          "source": {
            "x": 423,
            "y": 950,
            "width": 160,
            "height": 295
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 507.666,
            "y": 1011.74
          },
          "distal": {
            "x": 491.333,
            "y": 1210.28
          }
        },
        "boot": {
          "alphaBounds": [
            674,
            1043,
            975,
            1234
          ],
          "alphaBoundsThreshold": 128,
          "width": 301,
          "source": {
            "x": 671,
            "y": 1040,
            "width": 307,
            "height": 197
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "ankle": {
            "x": 756.858,
            "y": 1148.188
          },
          "proximal": {
            "x": 756.858,
            "y": 1148.188
          },
          "sole": {
            "x": 867,
            "y": 1233
          },
          "distal": {
            "x": 867,
            "y": 1233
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
          29,
          683,
          349,
          921
        ],
        "alphaBoundsThreshold": 128,
        "width": 320,
        "source": {
          "x": 26,
          "y": 680,
          "width": 326,
          "height": 244
        },
        "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
        "waist": {
          "x": 189.0,
          "y": 785.667
        },
        "near": {
          "x": 99.0,
          "y": 868.112
        },
        "far": {
          "x": 299.0,
          "y": 863.444
        },
        "belt": {
          "x": 189.0,
          "y": 737.445
        }
      },
      "near": {
        "upper": {
          "alphaBounds": [
            391,
            652,
            658,
            941
          ],
          "alphaBoundsThreshold": 128,
          "width": 267,
          "source": {
            "x": 388,
            "y": 649,
            "width": 273,
            "height": 295
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 513.241,
            "y": 698.834
          },
          "distal": {
            "x": 555.059,
            "y": 904.447
          }
        },
        "lower": {
          "alphaBounds": [
            716,
            660,
            877,
            968
          ],
          "alphaBoundsThreshold": 128,
          "width": 161,
          "source": {
            "x": 713,
            "y": 657,
            "width": 167,
            "height": 314
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 802.031,
            "y": 720.61
          },
          "distal": {
            "x": 793.428,
            "y": 934.604
          }
        },
        "boot": {
          "alphaBounds": [
            916,
            170,
            1213,
            368
          ],
          "alphaBoundsThreshold": 128,
          "width": 297,
          "source": {
            "x": 913,
            "y": 167,
            "width": 303,
            "height": 204
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "ankle": {
            "x": 1125.445,
            "y": 281.375
          },
          "proximal": {
            "x": 1125.445,
            "y": 281.375
          },
          "sole": {
            "x": 1018,
            "y": 367
          },
          "distal": {
            "x": 1018,
            "y": 367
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
            78,
            950,
            362,
            1242
          ],
          "alphaBoundsThreshold": 128,
          "width": 284,
          "source": {
            "x": 75,
            "y": 947,
            "width": 290,
            "height": 298
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 183.949,
            "y": 1003.757
          },
          "distal": {
            "x": 272.238,
            "y": 1207.792
          }
        },
        "lower": {
          "alphaBounds": [
            426,
            953,
            580,
            1242
          ],
          "alphaBoundsThreshold": 128,
          "width": 154,
          "source": {
            "x": 423,
            "y": 950,
            "width": 160,
            "height": 295
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "proximal": {
            "x": 507.666,
            "y": 1011.74
          },
          "distal": {
            "x": 491.333,
            "y": 1210.28
          }
        },
        "boot": {
          "alphaBounds": [
            625,
            456,
            913,
            640
          ],
          "alphaBoundsThreshold": 128,
          "width": 288,
          "source": {
            "x": 622,
            "y": 453,
            "width": 294,
            "height": 190
          },
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette",
          "ankle": {
            "x": 833.719,
            "y": 557.332
          },
          "proximal": {
            "x": 833.719,
            "y": 557.332
          },
          "sole": {
            "x": 722,
            "y": 639
          },
          "distal": {
            "x": 722,
            "y": 639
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
          "id": "player.echo9.costume-parts-v187.lancer-production-sculpt.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV187:lancer-production-sculpt:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v187/lancer-production-sculpt/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "dc0eef6993ae78fde40851cfa61caa515eac19f131a66cc61aed2cb019c32775",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "documented-production-sculpt-shape-adaptation",
          "provenance": "imagegen-adaptation-of-ophion-cold-iron-lancer-production-sculpt",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            556,
            984,
            775,
            1238
          ],
          "alphaBoundsThreshold": 128,
          "width": 219,
          "source": {
            "x": 553,
            "y": 981,
            "width": 225,
            "height": 260
          },
          "ear": {
            "x": 632.65,
            "y": 1136.4
          },
          "sourceFacing": 1,
          "fitScale": 1.1025,
          "opaqueVisor": true,
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette"
        }
      },
      "left": {
        "asset": {
          "id": "player.echo9.costume-parts-v187.lancer-production-sculpt.upper",
          "kind": "costume-upper-parts",
          "rigType": "echo9",
          "imageKey": "playerCostumePartsV187:lancer-production-sculpt:upper",
          "path": "/assets/openai/sprites/player/costume-parts-v187/lancer-production-sculpt/upper.png",
          "sourceWidth": 1254,
          "sourceHeight": 1254,
          "width": 1254,
          "height": 1254,
          "sha256": "dc0eef6993ae78fde40851cfa61caa515eac19f131a66cc61aed2cb019c32775",
          "sourceFacing": 1,
          "exact": false,
          "visualStatus": "documented-production-sculpt-shape-adaptation",
          "provenance": "imagegen-adaptation-of-ophion-cold-iron-lancer-production-sculpt",
          "pixelEditsAfterGeneration": false
        },
        "part": {
          "alphaBounds": [
            826,
            984,
            1045,
            1237
          ],
          "alphaBoundsThreshold": 128,
          "width": 219,
          "source": {
            "x": 823,
            "y": 981,
            "width": 225,
            "height": 259
          },
          "ear": {
            "x": 968.35,
            "y": 1135.8
          },
          "sourceFacing": -1,
          "fitScale": 1.125,
          "opaqueVisor": true,
          "pivotMethod": "native anatomical V186 landmarks transferred into measured original alpha silhouette"
        }
      }
    }
  }
});
export const PLAYER_COSTUME_PART_ASSETS_V187 = freeze(Object.values(PLAYER_COSTUME_PARTS_V187).flatMap(kit => [kit.upperAsset, ...(kit.legAsset ? [kit.legAsset] : [])]));
export const COSTUME_DOCUMENTED_GARMENTS_V187 = freeze([{
  costumeId: 'franchise-walter', slug: 'walter-board-upper', sourceWork: 'Alien: Covenant (2017)', sourceCharacter: 'Walter',
  name: 'Haut de bord de Walter', referenceScope: 'documented-upper-garment-only', completeUniform: false, exact: false,
  references: ['https://www.holovis.com/entertainment/alien-escape-madame-tussauds'],
  items: { torso: 'torso-walter-board-upper-v187', arms: 'arms-walter-board-upper-v187' },
  remaining: ['trousers', 'boots', 'opposite-side garment evidence', 'human fidelity approval']
}, {
  costumeId: 'documented-lancer-production-sculpt-v187', slug: 'lancer-production-sculpt', sourceWork: 'Aliens: Fireteam Elite (2021)', sourceCharacter: 'Lancer',
  name: 'Armure Lancer · modèle de production', referenceScope: 'documented-production-sculpt-shape-render-colors', completeUniform: false, exact: false,
  references: ['https://ophionstudios.artstation.com/projects/w0vRdZ'],
  items: { torso: 'torso-lancer-production-sculpt-v187', arms: 'arms-lancer-production-sculpt-v187', legs: 'legs-lancer-production-sculpt-v187', helmet: 'helmet-lancer-production-sculpt-v187' },
  remaining: ['Final game texture colors and exact Specialist-skin attribution not established', 'human fidelity approval']
}]);
export const COSTUME_APPEARANCE_ITEMS_V187 = freeze(COSTUME_DOCUMENTED_GARMENTS_V187.flatMap(garment =>
  Object.entries(garment.items).map(([slot, id]) => ({ id, slot,
    name: `${{torso:'Haut',arms:'Manches et mains',legs:'Jambes et bottes',helmet:'Casque'}[slot]} · ${garment.name}`, label: `${{torso:'Haut',arms:'Manches et mains',legs:'Jambes et bottes',helmet:'Casque'}[slot]} · ${garment.name}`,
    description: garment.slug === 'walter-board-upper' ? 'Haut de bord gris charbon à capuche rabattue, inspiré de Walter. Pantalon et chaussures restent à votre choix.' : 'Pièces blanches et noires du modèle de production Lancer ; textures finales et attribution au Specialist non confirmées.',
    rigType: 'echo9', cosmeticOnly: true, exact: false, collection: 'franchise-documented-garments-v187',
    sourceWork: garment.sourceWork, sourceCharacter: garment.sourceCharacter,
    provenance: 'primary-costume-upper-garment-adaptation', referenceScope: garment.referenceScope }))));
const torsoById = new Map(Object.values(PLAYER_COSTUME_PARTS_V187).map(kit => [`torso-${kit.slug}-v187`, kit]));
const armsById = new Map(Object.values(PLAYER_COSTUME_PARTS_V187).map(kit => [`arms-${kit.slug}-v187`, kit]));
export function getPlayerCostumeTorsoV187(id, facing = 1, family = 'upright') {
  const kit = torsoById.get(id), part = kit?.torso[family];
  return part ? { asset: kit.upperAsset, part } : null;
}
export function getPlayerCostumeArmsV187(id) {
  const kit = armsById.get(id); return kit ? { asset: kit.upperAsset, parts: kit.arms } : null;
}
export const getDocumentedCostumeGarmentV187 = costumeId => COSTUME_DOCUMENTED_GARMENTS_V187.find(item => item.costumeId === costumeId) || null;

export const PLAYER_COSTUME_LEG_DEFINITIONS_V187 = freeze(Object.fromEntries(Object.values(PLAYER_COSTUME_PARTS_V187).filter(kit => kit.legAsset).map(kit => [`legs-${kit.slug}-v187`, { asset: kit.legAsset, parts: kit.legs, partsLeft: kit.legsLeft }])));
export function getPlayerCostumeHelmetV187(id, facing = 1) {
  const kit = Object.values(PLAYER_COSTUME_PARTS_V187).find(kit => id === `helmet-${kit.slug}-v187`);
  return kit?.helmet?.[facing < 0 ? 'left' : 'right'] || null;
}

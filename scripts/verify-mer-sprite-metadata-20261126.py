#!/usr/bin/env python3
"""Verify unchanged PNG bytes and the reconstructed source-pixel placement data.

Requires Pillow. This checks the art metadata, not browser gameplay or canon.
"""
from collections import Counter
from hashlib import sha1, sha256
from pathlib import Path
import argparse
import json
import math
import re
import struct

from PIL import Image


# Captured from the published manifest at 8cb25462b9b0328b09ae28b278356113d325c603.
# The digest pins every original id, SHA256 and byte length without requiring Git
# history to be present in a shallow CI checkout.
HISTORICAL_COUNT = 119
HISTORICAL_BYTES = 234227391
HISTORICAL_DIGEST = '5aaa154ce42483758ffc2693dd117938f3c50fd4f3b50d01c17c3c99d746ee7e'
WALK_PNGS = {
    'characters/decker-walk-a': {
        'sha256': '5346662681f590e25e53dbd75da3360c345284254942cea9f717c5095317987d',
        'sizeBytes': 1867661,
    },
    'characters/decker-walk-b': {
        'sha256': 'd5a1922de8ec49f2609a02c654ec0204df45b29c26d8107da813217d4d84625e',
        'sizeBytes': 1766518,
    },
}
COMPLETION_PNGS = {
    "creatures/queen": {
        "sha256": "0f882eff7928bcd130d09676e3117616656de7dc9c8e401c85b2ded8857f6251",
        "sizeBytes": 2208282
    },
    "weapons/flame": {
        "sha256": "81166877f76721c6316f0eeeeca2cbf5b0f87f8741c7002db241aa3444075f97",
        "sizeBytes": 1558386
    },
    "characters/carlyle-physician": {
        "sha256": "a357b23a4509b913f8467f7efd98815c64b4b5b58f8b9851b94f60c325ec52f7",
        "sizeBytes": 1560708
    },
    "characters/decker-medical-gown": {
        "sha256": "b2b55de00f85e0bc2df551e88ec3dbe3fa64782f10516771689a261b6a3476d4",
        "sizeBytes": 1516131
    },
    "objectives/icc-handheld": {
        "sha256": "f659a2c161942a3eaf7704dc41fc24f6d67b1d08bf9a071e3187302a672683c4",
        "sizeBytes": 1773875
    }
}
STATE_PNGS = {
    "characters/decker-focus": {
        "sha256": "8659b23dbb7ecc99dc9dfd1937b1020c5b38a95482c268be8461977451151f6f",
        "sizeBytes": 1725805
    },
    "characters/decker-medical-report": {
        "sha256": "004e6ca5b3208f83d97c1641c537fb6ea80a6ffeefb8d1b5431cb44a22d9647d",
        "sizeBytes": 1562846
    },
    "characters/decker-walk-pass-a": {
        "sha256": "ad724f2c102a874976a4ac90ff15ae9bdf1f6feecee713335a76e1cf7492c4a0",
        "sizeBytes": 1696702
    },
    "characters/decker-walk-pass-b": {
        "sha256": "67a33165abeb8bb8ee8bcdff148ab3ecf19872c455e5d24556022bff57b503ac",
        "sizeBytes": 1726714
    },
    "decor/medical-chart": {
        "sha256": "97ebe16bfdb18696e229ddcfef4e6e72b4fb0fcddc2559c8644872ef9bdabff5",
        "sizeBytes": 2305126
    },
    "decor/medical-cups": {
        "sha256": "fc27ce0faa84b419885cbd3006b491ab3b8658782b7b9037c566b969c2ce8471",
        "sizeBytes": 1703691
    },
    "devices/parts-empty": {
        "sha256": "6297a0ffa45e87ac4dab75f4330152d6b6be1ee3579a77798c31081616ec6684",
        "sizeBytes": 2330186
    },
    "doors/lift-cage": {
        "sha256": "554ffcf5dce6a5652474a5bf1b36b7e696cf3a7f14621c5720407799e1ccd0f5",
        "sizeBytes": 1344816
    },
    "equipment/locker-stocked": {
        "sha256": "1d52abe726fa1cef6dc02544514046ccca9415ba4a0413ab2a568d7af4e2e6e9",
        "sizeBytes": 2310254
    },
    "equipment/supply-empty": {
        "sha256": "197acef18a7082229c4d4e91b175c60f809b83b6d356fc3fcfd85029c8262f42",
        "sizeBytes": 2195513
    },
    "planets/lv178-orbital": {
        "sha256": "14aabbcdea3fcf7330a391e20752c138fe049a1e7e7fc9f0d6935e0e079cb196",
        "sizeBytes": 1893668
    },
    "terrain/sand": {
        "sha256": "abb35029ec62424e8c9f13b4f2f05ff4e3ade0a3ff15750e2e3168324bedd276",
        "sizeBytes": 1722927
    },
    "terrain/silica": {
        "sha256": "1bc859b5800d8db432aa9848ebef16f45ce026309aa16845607a66b2d50e87ac",
        "sizeBytes": 1597263
    }
}
CONTINUATION_PNGS = {
    "characters/decker-walk-a-ready": {
        "sha256": "3fbbea74e01378c3da240aa9f6c3443d6c24313fa52724a6486e18161e264f52",
        "sizeBytes": 1764629
    },
    "characters/decker-walk-b-ready": {
        "sha256": "5e2053595a8a3c8ad2be198b0f673f2f0223a4fbc0635f9ca2714564b667b1a5",
        "sizeBytes": 1764986
    },
    "characters/manning-walk-a-ready": {
        "sha256": "2a596789d0447a4d9207872c9e727b882cbc5fed22a6be523608d1c993f1faf1",
        "sizeBytes": 1853882
    },
    "characters/manning-walk-b-ready": {
        "sha256": "2ea4fee779b7216efe38f557d1efc07fa0e99be3289febd091fcfb4cb565111e",
        "sizeBytes": 1816517
    },
    "characters/manning-walk-pass-a-ready": {
        "sha256": "2bad7edbaeb6737c6237220bb825e976126ee09b44440b60dcc5128b1bca2aff",
        "sizeBytes": 1713000
    },
    "characters/manning-walk-pass-b-ready": {
        "sha256": "3d947888368c21c4ef77880335650d7023ff293727c8fdc33994e83243559481",
        "sizeBytes": 1679099
    },
    "devices/console-complete": {
        "sha256": "9cdfa8e39afde7165180591af5432165fd9b073226fe4954a612fd079d33922e",
        "sizeBytes": 1874678
    },
    "devices/isolation-closed": {
        "sha256": "19df65f100687ad47fac328a4fe3273de189ca5209fc0c2a77065e730e8f38c6",
        "sizeBytes": 903057
    },
    "doors/boarding-ramp": {
        "sha256": "bb223fc2a0963d0d9707805e92f1fdc2dbf0f419bf123e8205264436def36d44",
        "sizeBytes": 1669244
    },
    "doors/rock-breach": {
        "sha256": "148bd0426393027befd6399f8f55267a03cfeaa2c41f11d775b5ce7ef923da3b",
        "sizeBytes": 777778
    },
    "equipment/sensor-off": {
        "sha256": "1ac6df767ac033e86123e917d401505c2b4093ab10879b7ef83602f83facf54b",
        "sizeBytes": 1660847
    },
    "equipment/weakpoint-destroyed": {
        "sha256": "28fd32af2e78a8b716bfeb4381606c43493864ef9b310ab4a956b6d7f702efef",
        "sizeBytes": 570761
    },
    "terrain/hive": {
        "sha256": "63d4d08fc5963c8d7d71d01c0e75e17f1b63da70bb19db39656e150ba51c0179",
        "sizeBytes": 1457136
    }
}
INTERIOR_PNGS = {
    "terrain/medical": {
        "sha256": "98908cd7d2eefeebeb0da15da3509eaf1bfef01d14ac6597c38c02df70c8d0d7",
        "sizeBytes": 1894902
    },
    "terrain/office": {
        "sha256": "ef047bfa85037e24e38f7176fa822aebe03e221a44d1819ec2a0bf12ca1dcd5a",
        "sizeBytes": 2046282
    }
}
PUBLISHED_0_10_5_ROWS_SHA256 = 'ce5caf08d507f2b6b94db64ef59e5bc61f5c84b7c5623751ad5182a9d883afdf'
INDUSTRIAL_PNGS = {
    "terrain/decon": {
        "sha256": "fc93d2370584e31bb4697f406afcc89306f2fb13209b00df9eac99cfbfc4badb",
        "sizeBytes": 1879162
    },
    "terrain/power": {
        "sha256": "3dc16b64ef975c712ec2b62f74fa97d3ee7f142d3e750bdce854bb5aa3ed6b7f",
        "sizeBytes": 1819920
    },
    "terrain/relay": {
        "sha256": "2a6093e8caf822088468e9380db50874379dc0d79d63d4b8036d3e9423bfedc8",
        "sizeBytes": 1747252
    },
    "terrain/workshop": {
        "sha256": "b7aa5555fd15a5d974c94c7a10779b7741e40cc8e9f11e5871b1ee8fe4686a6f",
        "sizeBytes": 3021432
    }
}
PUBLISHED_0_10_6_ROWS_SHA256 = 'd5c302b5048a3e4c658200fd16a2276965a5b9bfa22cb4a26b36c66e373c374e'
PUBLISHED_0_10_7_ROWS_SHA256 = '411781c816424f87d86fe70914b209e51c8c6b770abec30499f2fdb0552daa0e'
PUBLISHED_0_10_8_ROWS_SHA256 = '2436c1131f6c5784931a2b0fe572e136367bbc0bcf1a256cd21a63be525fd9bf'
PUBLISHED_0_10_9_ROWS_SHA256 = '21c0793818a13cefc1db329b5e590ebe94dc575ba6516ed33b7a4e6e32c90ddf'
LAST_PANORAMA_PNGS = {
    "backdrop/home": {
        "sizeBytes": 2196370,
        "sha256": "79384f900ee9173dc57f9b0e38263abeef65dd3bf0164ba591662b7acb63ca73"
    },
    "backdrop/ship": {
        "sizeBytes": 2275933,
        "sha256": "833207924489d53881bf5d8babaa9cde18f65b4ac77bd9809ea541b86531c210"
    },
    "backdrop/armory": {
        "sizeBytes": 2002132,
        "sha256": "b76c075b9b8228d38cefe238c11380732e493c9648791d2f45930fbf139343e0"
    },
    "backdrop/derelict": {
        "sizeBytes": 2481171,
        "sha256": "34ef825c67979e3e2a174be99a4eee19a9e0558d525560df52cdc3305a643e1b"
    },
    "backdrop/alien": {
        "sizeBytes": 2443037,
        "sha256": "f328c23b494d653660b6dbbd02fe76629336f9ac46e500f37c51b6b3564b26c4"
    },
    "backdrop/ossuary": {
        "sizeBytes": 2451114,
        "sha256": "19467c03483041db3e9c986e1b62a255207a4dc5e68dede1f0b2e2caab5e9b98"
    },
    "backdrop/silica": {
        "sizeBytes": 2299457,
        "sha256": "ddadce05a240ede69fa5dd44c5e56325bbdffc85e005aa3693e313cba0be78d2"
    },
    "backdrop/hive": {
        "sizeBytes": 2219160,
        "sha256": "38d52db562a249e4113624c4ce090f2f80ea43e24c89f80eddef7b78460e85a7"
    },
    "backdrop/stairs": {
        "sizeBytes": 2197026,
        "sha256": "98ecc92b72441e587805cc20a8d766b78c172f22826dec26cb8444c6021184aa"
    },
    "backdrop/queen": {
        "sizeBytes": 2064752,
        "sha256": "34350eb30ca5767f30cfadb818c07334abce682e36d6eb43463b2f1a606905bb"
    }
}
PANORAMA_PNGS = {
    **LAST_PANORAMA_PNGS,
    "backdrop/bridge": {
        "sizeBytes": 2176166,
        "sha256": "044b7ea2847984c72dd9ca4b4dd1fd9505fd7cf3785b87e52d0230d00e345b2f"
    },
    "backdrop/camp": {
        "sizeBytes": 2342577,
        "sha256": "d2573354e8a801088769a1aa675762b2e7b6a7e6c340add9a451f85dd2860e02"
    },
    "backdrop/hangar": {
        "sizeBytes": 2158890,
        "sha256": "f207a5b5ad8ed41901b59afe110130867799870ea07568a83fab5f4106e14d54"
    },
    "backdrop/lift": {
        "sizeBytes": 2421758,
        "sha256": "3eece95d7aa368c2559bfa266da57f7d1bc9ab5fdb4aa66cca4d251d14b34d10"
    },
    "backdrop/ruins": {
        "sizeBytes": 2611106,
        "sha256": "c376b21c6cd0a1649b5023f88f4eba404921638bc71d095bf6643afce038ffa6"
    },
    "backdrop/sand": {
        "sizeBytes": 1887893,
        "sha256": "d533a955e07141425cfb61ac0744f1b68df699312b91bbded7d4f45480b17971"
    }
}
BACKDROP_PNGS = {
    **PANORAMA_PNGS,
    "backdrop/medical": {
        "sizeBytes": 2424389,
        "sha256": "0f23346c1fdb6fcc3dd8014eac551be4c4ddb8342c132d6475bd233eade24fb6"
    },
    "backdrop/office": {
        "sizeBytes": 2254731,
        "sha256": "d2c13d22f705950f7b1c56347b4876c169b6395500f0a70c6f94739e82d5a54a"
    },
    "backdrop/decon": {
        "sizeBytes": 2217716,
        "sha256": "47b5d90f45ecda24fbc62695c04b698930829daea070a07fd8d6f7cdd46d8e13"
    },
    "backdrop/power": {
        "sizeBytes": 2410959,
        "sha256": "42da89b8550338078699175344ff7eb121fa9166697aa014cdaa4096bc5eef42"
    },
    "backdrop/relay": {
        "sizeBytes": 2404614,
        "sha256": "d119e8db80dcc5c47a3ab6fe10e94559e8b530047855becd45456f63e7bb961d"
    },
    "backdrop/workshop": {
        "sizeBytes": 2475535,
        "sha256": "4746537192e859318729cd9ad7a3944dd6c91c580c311fdb21f3c6e7e05e68f4"
    }
}
PUBLISHED_0_10_10_ROWS_SHA256 = '6d6c1cb1b0ab368dfaf84719a0c90fee89d645781cfddbc63746859ebc17c2b4'
NEW_FLOORS = {
    "terrain/home": {
        "sizeBytes": 2629044,
        "sha256": "d57e0d5289ee2934fb8b9ac2c19c9cf5540eec9ba3044d73e10c5fdd430cfa4e"
    },
    "terrain/ship": {
        "sizeBytes": 2419969,
        "sha256": "df15ff5fe8eea2a4443bf6b394537530c7591005cc514f1f1f4eb507bda84d80"
    },
    "terrain/armory": {
        "sizeBytes": 2676126,
        "sha256": "020a646d5abb5f769ef43541780f368f60570a94022cbd1310d40945eb7e5cd7"
    },
    "terrain/derelict": {
        "sizeBytes": 3402426,
        "sha256": "4596879124d9b73928785e583647b6acd83fd738e8661e53002e023275230346"
    },
    "terrain/alien": {
        "sizeBytes": 3219035,
        "sha256": "c0b8df2fad6269c9f633bc4417c8c6d36995f635cbd2796fe9479b360bbbf635"
    },
    "terrain/ossuary": {
        "sizeBytes": 3269295,
        "sha256": "ab434e3297eb129f046e89cfb30a285f194c324eb8d49a746b36b02f95e4efe7"
    },
    "terrain/stairs": {
        "sizeBytes": 2290362,
        "sha256": "1ee95f7a1e0d5bcee35edc333ba3f35706bdc2faa31051a10f378b4891bb7ecf"
    },
    "terrain/queen": {
        "sizeBytes": 2325079,
        "sha256": "ad55699b0c1b26bd57780b40c75aecfdc3e018ade7352b333255556aeb9ee7cc"
    },
    "terrain/camp": {
        "sizeBytes": 2875875,
        "sha256": "26fe9912d0e11cbb2754b11358240206e1f8bbac31fefdf662c3a7669a2a325c"
    },
    "terrain/ruins": {
        "sizeBytes": 1654689,
        "sha256": "9b042c4a97a8da64c4b1d5fe455fe37f7c0a893b63c157215f05c62fe7db05af"
    },
    "terrain/bridge": {
        "sizeBytes": 2436250,
        "sha256": "9c57afbed99d4d7f2035c647605a0e949a665d69fd72a14b7a68fc23e60ddd6b"
    },
    "terrain/lift": {
        "sizeBytes": 3007870,
        "sha256": "1085d15a41b8a24bf6742279d5673b29f3a27f1b26167f659b0f655fe5026b60"
    },
    "terrain/hangar": {
        "sizeBytes": 2901445,
        "sha256": "9ac60152b77ea0fd8559bd37fe7e35621039fc06c78882e87a40ba2c8ea940cb"
    }
}
PUBLISHED_0_10_11_ROWS_SHA256 = 'd31f0fb75280ba29572b1b5802c6d846dd730b37c9248066d7f8a55293f3c5c3'
PASSAGE_PNGS = {
    "planets/earth-orbital": {
        "sha256": "b67b84d174a2d8fb281bb6996b33eaea9c2feebbad4060f3de1da113fb42b6da",
        "sizeBytes": 2306330
    },
    "decor/tram": {
        "sha256": "da0f9601eaf0b6d311214e04ae0f1914eb2f9450a3cd71d2f1cc559bef9568e6",
        "sizeBytes": 1906325
    },
    "decor/carlyle": {
        "sha256": "98ab3e70eccf81deb1de5bb381b6d5b7a2a4c89a2ad9133961bb12b474f9f790",
        "sizeBytes": 1705994
    },
    "decor/contractual": {
        "sha256": "2680718faf02dc230c7329afc7a330292245d52edf135b4edea6ee14e8fa9613",
        "sizeBytes": 1452304
    },
    "equipment/shutter-closed": {
        "sha256": "ac2c882286dd9029d910a1cc76a2470c4662863a437040865ae5b861ccd91537",
        "sizeBytes": 2284567
    },
    "equipment/shutter-broken": {
        "sha256": "921befbd96649378d4d21fa147fb38d1a2312355e0209a54349ec0dac51665a9",
        "sizeBytes": 2397944
    }
}
PUBLISHED_0_10_12_ROWS_SHA256 = 'ea7594cda0e27ef798eefbf41226ca4040a38c428a1d267aa1e96b94656bd7e0'
DIALOGUE_PNGS = {
    "characters/rand-dialogue": {
        "sha256": "b70fccbe5024f3907cdc9e105c091163399e8f10c1bb3becb96bb514da908247",
        "sizeBytes": 1900416
    },
    "characters/bronson-dialogue": {
        "sha256": "c56c9c27e14829909c1a4d236e407ec5278eb0a42382c4594adee6f77704e1e3",
        "sizeBytes": 1816968
    },
    "characters/badejo-dialogue": {
        "sha256": "2a1996ebaf787263a9e53bcd565c9a8e64fe2d12f52102806c7c724bdd478c7a",
        "sizeBytes": 1700631
    },
    "characters/carlyle-physician-dialogue": {
        "sha256": "41a31b3ce8b592edd35fba426f73f335c79a17a1c53cdaad48a7f1bf1ee50df4",
        "sizeBytes": 1703557
    },
    "characters/harriman-dialogue": {
        "sha256": "2f84a73c1713175507ba21d5d4f7134c0f537b2102b8e8bf46fead5056f2d92e",
        "sizeBytes": 1651355
    },
    "characters/medic-dialogue": {
        "sha256": "9bcd758549f6a9522b1be976702cc65807c959e64e11373731c68d440198a1f9",
        "sizeBytes": 1598424
    },
    "characters/rollins-dialogue": {
        "sha256": "3806aae4895d8d80a473ffedf7886a72a68ba435956e3fc34ac709c2ab202ab5",
        "sizeBytes": 1490311
    },
    "characters/adams-dialogue": {
        "sha256": "53e4b31113d7be4969cea29166be027bb22d6af63f1853a8568e7ca4c6e02f49",
        "sizeBytes": 1812723
    },
    "characters/elway-dialogue": {
        "sha256": "7684a5c7e0d70fcf400906ab0a572199934df0f405da2599f7e8461ad1fa39f7",
        "sizeBytes": 1745720
    },
    "characters/cho-dialogue": {
        "sha256": "b89be9eb9a026c9744c75d9deea8b88222c6e731b1d856803c8ead354b4a0be7",
        "sizeBytes": 1685987
    },
    "characters/cherbourg-dialogue": {
        "sha256": "02f670fe5743f43c8de5296e0f6e8665a2b144d3af79f8d4376bbd4c8737c18b",
        "sizeBytes": 1466922
    }
}
PUBLISHED_0_10_13_ROWS_SHA256 = '8b69abe952859c9d7622bf476f2d9d765b0d7148804195564320cebd35542ac4'
ESCORT_PNGS = {
    "stretchers/hub": {
        "sha256": "2d34e3817bd81bebb2cc08055e031c170425a8b19ea22ded9d7b9a4602110e28",
        "sizeBytes": 2531359
    },
    "stretchers/brake": {
        "sha256": "26a3019693b424e323baae1517e227dd7256f94aedb63e3ef515bbe29781c726",
        "sizeBytes": 1464190
    },
    "stretchers/service": {
        "sha256": "2631f55e1e57cbc743b4d2397d053eb98f8801ab583056f7879b1f60284534ad",
        "sizeBytes": 2869456
    },
    "stretchers/dock": {
        "sha256": "f8bb8029c40901edcb73516e9c890bdbfc466aab3e8c03c7c2c5567cc0ef4b05",
        "sizeBytes": 1992115
    },
    "equipment/hazard-safe": {
        "sha256": "f11dc57ed544982fa74dd50a6f3fd9707ecb08b35afa961809743b8358365bb3",
        "sizeBytes": 2204570
    },
    "equipment/hazard-warning": {
        "sha256": "f42e33849afc6a6c7c6dd99e239ea45e97fc2a0e900019eca83eef800123bd2b",
        "sizeBytes": 2231473
    },
    "equipment/hazard-active": {
        "sha256": "a7e10256dac4df8e34da8a1c3e17a4942ae423ad81becf977548c3fbb3f0821b",
        "sizeBytes": 2239493
    },
    "equipment/hazard-stopped": {
        "sha256": "0da95e31f25e87625c29e2d279242b0f65b0964723570a763461d5994db32230",
        "sizeBytes": 2187703
    }
}
PUBLISHED_0_10_14_ROWS_SHA256 = '5a7bc8c0d801d064d3d97adb8ea2d92b9d3bfc72ae240c2b69f13ac04605569b'
MACHINE_PNGS = {
    "decor/drill-rotor": {
        "sha256": "5ef8506ffc9933c6d19a1bb9bd6d1659c8759833d62c4e56ff980356bff93d5f",
        "sizeBytes": 2318690
    },
    "decor/reel-rotor": {
        "sha256": "3e8394c67d0c938d738c46a5de40074dacef22ed60c6fc39c5ece5bb82730915",
        "sizeBytes": 2366161
    },
    "decor/hoist-drive-rotor": {
        "sha256": "1dde4d34d073a0c81c08f957ebb3882f7163c655538cd6c6bc72e9f6999602cd",
        "sizeBytes": 2504540
    },
    "decor/winch-rotor": {
        "sha256": "e3933196f251a3c60c4940bfe9375557c3db5155cce416a1a8e529dde521152b",
        "sizeBytes": 2562755
    },
    "decor/generator-rotor": {
        "sha256": "7bbc8c7e659178e58d5ada1591cf1c585088842bd0a76ccc8f96be41fda4fca4",
        "sizeBytes": 2580747
    },
    "decor/pump-rotor": {
        "sha256": "2311b49c5146ea4ddb177892b9a11df01d04a6f61b900ae9f516645115912886",
        "sizeBytes": 2368526
    },
    "decor/valve-rotor": {
        "sha256": "75fdd1eb0a878dcd3d815c1760f4f0d036c9e03e686cdac1180305b83a4331c1",
        "sizeBytes": 2352406
    },
    "decor/survey-flag": {
        "sha256": "33897f23b84ffc78d479a79481172e4eb8a38496fca95a261b56594648d9318a",
        "sizeBytes": 1240026
    }
}
PUBLISHED_0_10_15_ROWS_SHA256 = 'be00ac54fe1f7b03001088e2499c8f010c1cf3f611581ed81b4059b790857667'
GESTURE_PNGS = {
    "characters/decker-medkit": {
        "sha256": "0a711ffab0ddf5ad18994791b27e7537daee713ee056fdcfc408fff29aafc9e6",
        "sizeBytes": 1733605
    },
    "characters/decker-filter": {
        "sha256": "acd0d0e0db8bf142fad8018bc4e7f654e3f4ee1b44cca7c4ae37d52defa82858",
        "sizeBytes": 1701523
    },
    "characters/decker-tracker": {
        "sha256": "1ea3d172f4fce9409ea464d80dae3e2e519cb572eaccc96e6a683e47d753a0fb",
        "sizeBytes": 1756578
    },
    "characters/decker-medical-seated": {
        "sha256": "4fcdf7774e50d2628927af1c78138a48a9684684e3f18294616b719739e68294",
        "sizeBytes": 1995430
    },
    "characters/decker-medical-rising": {
        "sha256": "5023e964cc308767d967557e503966b0e939cfe1a893403e20b5c2fa7667136e",
        "sizeBytes": 1725156
    },
    "parasites/normal-inhale": {
        "sha256": "173f7cb694eabadf8dc5c438aec469cdf940eee0e0aafc25e9c9b8e872f1a2c4",
        "sizeBytes": 1917901
    },
    "parasites/royal-inhale": {
        "sha256": "de7e1ce1784a3995f33f5122c0b611f04b0f035b48ec035aeb6939cbbc1be8a4",
        "sizeBytes": 2072097
    },
    "decor/audio-crawler": {
        "sha256": "ec3440ded752366b2ff3d3572d508ee96fe5746e86792b7b46c0a0729ece9bba",
        "sizeBytes": 2575639
    },
    "decor/audio-chair": {
        "sha256": "b0f22f46788376857ddafe3f43852d356b9b919f5eb664a8398b84160a9ebf12",
        "sizeBytes": 2002902
    },
    "decor/audio-hood": {
        "sha256": "cbcc03f5745ead719548a25508364e42ae6f23fa57cbf0ac4b63934e338a451f",
        "sizeBytes": 2539803
    }
}
PUBLISHED_0_10_16_ROWS_SHA256 = 'aab77f99b1df80268beda6b90125febf9df9112e96f6fca5a5dfd07766ecc4d2'
VOYAGE_PNGS = {
    "decor/carlyle-section": {
        "sha256": "38116a13d4c44bb2338b4ab4a34f773f28e9dbbe6f096a7527a599b972cbf84c",
        "sizeBytes": 2326575
    },
    "decor/contractual-section": {
        "sha256": "67abcfc14cd3405ff99af62134f98d3362865ba1b18245abb12be5ecca111aa0",
        "sizeBytes": 1518709
    },
    "decor/shuttle-section": {
        "sha256": "8bde6880c7bd63bafc2876de110dc407bc97fe3e38bbac28518cabf97558355a",
        "sizeBytes": 1899863
    },
    "decor/shuttle-flight": {
        "sha256": "bd3af9295bd7ecddc8643fd1cca635501e666f958f57fbd7f4bc154867086265",
        "sizeBytes": 1717842
    },
    "decor/shuttle-descent": {
        "sha256": "36bd4ac2e382282bb13bd15de219c6d93275c47f118798dbd0e33f1ab434523d",
        "sizeBytes": 1845255
    },
    "decor/hull-section": {
        "sha256": "5d66ad532f4a50ebf53a76431cb5474b096ca83e984d030eeaaf95ec32d63d68",
        "sizeBytes": 2525277
    },
    "decor/audio-kiangya": {
        "sha256": "76e36850f68838eb392a9cc2eb8f6d223a3bea4037be609ff10afa70d3d5e2bc",
        "sizeBytes": 2301464
    }
}
PUBLISHED_0_10_17_ROWS_SHA256 = '8db7051c139190656df99f256c293658f4716f2945f34f3c136c0afb7d84337e'
ARCHIVE_PNGS = {
    "characters/silas-archive-1": {
        "sha256": "5a67930a203c981ac5effc10a2c578d4db65d2506d7c6ca1c64ae9c64cc4a158",
        "sizeBytes": 1690423
    },
    "characters/silas-archive-2": {
        "sha256": "a43632f105800111a2b8f2a1e907b17f56dc8e628e2fb243538a7c6ee821edff",
        "sizeBytes": 1635964
    },
    "characters/muller-archive-1": {
        "sha256": "3333317d5aa9556e81b38750cf28336501aaed8796ae2cda24f0393889246049",
        "sizeBytes": 1665353
    },
    "characters/muller-archive-2": {
        "sha256": "6ac34b45ca8c4539711d8fa33ff5516a998ae44c01c0d9f2268de6158c4fda06",
        "sizeBytes": 1731058
    },
    "characters/dave-archive-1": {
        "sha256": "40594ae48a1eb0bb1e6789efe759166beb737131c07c9eb4104e327d73a40512",
        "sizeBytes": 1735570
    },
    "characters/dave-archive-2": {
        "sha256": "f1de0e03db3ba35fae0fe698ec30cb32d70360fb69ea80f8783ac7c940600693",
        "sizeBytes": 1724272
    },
    "characters/pritchett-archive-1": {
        "sha256": "ff8ba8e1003704e00be8f3fdca694c3bb24856e28c2f624be38d17900287c139",
        "sizeBytes": 1708142
    },
    "characters/pritchett-archive-2": {
        "sha256": "3a41e6d5a720de8bd88e4f665cf615684c007eaa09a487942c166e062fe3e960",
        "sizeBytes": 1659091
    },
    "characters/manning-archive-1": {
        "sha256": "5f15224be35d9b777e06d31a95dff454fab70037c8ee288aaccb0b09c5308a8b",
        "sizeBytes": 1831102
    },
    "characters/manning-archive-2": {
        "sha256": "9934b0e82776dcacc999dcc320e651aedcc560fc4db299fb4d703522091a953a",
        "sizeBytes": 1789928
    }
}
PUBLISHED_0_10_18_ROWS_SHA256 = 'd9ed9a9b2c41bd6979d64f4cb14f9278805b9b4d11c2ef348bf6a06cf38e0d56'
PASS21_PROJECT_SOURCES = {
    "creatures/adult": "dlc/fleuve-de-la-douleur/visual-v1/assets/adult-idle-right.png"
}
PASS21_PNGS = {
    "creatures/adult": {
        "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f",
        "sizeBytes": 1801730
    },
    "creatures/adult-step-1": {
        "sha256": "1445f5efa94179ad816faa928f3a579c010f7a607704d14477071945e16cfc46",
        "sizeBytes": 1976017
    },
    "creatures/queen-step-1": {
        "sha256": "ede2ee8373c54c2436b2287daf0ca3d9bc411796996c874ace90b26e7d643844",
        "sizeBytes": 2243014
    },
    "creatures/queen-step-2": {
        "sha256": "f2b2cf725e9a6152dad6d40fa0bf84b785761585e532d7675ad1c8a2f4df02bf",
        "sizeBytes": 2171398
    },
    "corpses/adult": {
        "sha256": "c2b3788b2015d88a4d69a337f9bec0c0631a3722e328244903cc49ba658112e2",
        "sizeBytes": 1809146
    },
    "corpses/queen": {
        "sha256": "0fcfc762b71a2df004f80612fd0fd0bd4958978e2f1361ff4f60df7c5b983a79",
        "sizeBytes": 1429172
    },
    "effects/acid-rise": {
        "sha256": "835b1baedaa8c740105aee74eaded4e445d067e06bd6015cb8d4782625c375f1",
        "sizeBytes": 641654
    },
    "effects/acid-fade": {
        "sha256": "9f0d9954ecca78ef7a754c9fd36f587702fcf17bf2ec14f58a3704b9fb4837a5",
        "sizeBytes": 1998031
    },
    "effects/spark-rise": {
        "sha256": "5609bb4c48e32618de4238d671839514b9735789292eff74809933882b22ab97",
        "sizeBytes": 1057160
    },
    "effects/spark-fade": {
        "sha256": "12bc124800e7284abdd8770dc2ca663bcbbca345d1b31b94fd2af56e9b083ede",
        "sizeBytes": 157389
    }
}
PUBLISHED_0_10_19_ROWS_SHA256 = 'd3c063fd83acdd23e6233bd4ec36835efced7765b022ef92e3b5e88864e9b326'
PASS23_PNGS = {
    "effects/foam-rise": {
        "sha256": "0b3fd0331d6e806a218a0385499ac25c5398f2909290750477b36eb629481f10",
        "sizeBytes": 391512
    },
    "effects/foam-fade": {
        "sha256": "27bf14c5c94049e3864b1377ba10cd5c113b565a81ffd7672cd93d32da69df3c",
        "sizeBytes": 813405
    },
    "effects/flame-rise": {
        "sha256": "ba39e1541334738ff0eb5d1152178d40fd08dabf1c495f4bffd0350ae26cea77",
        "sizeBytes": 171219
    },
    "effects/flame-fade": {
        "sha256": "a82ba41e9009e83d2378d73ed7ea41fd0d5738572689bf611129794f81dfecfa",
        "sizeBytes": 222719
    },
    "effects/impact-rise": {
        "sha256": "faaadcac9ba1654bae2803eff6ed40e71a7d4b1027f2ee4d875ad3dfcb8d48d3",
        "sizeBytes": 714191
    },
    "effects/impact-fade": {
        "sha256": "05b31eb15c00f3e036e8d10cf92c51c24830458f83ec3901d570422b3b114d68",
        "sizeBytes": 782587
    },
    "effects/muzzle-rise": {
        "sha256": "a1ac91f6158dc75865783ee18b794a62e738f8297d710a9e920ecbc04ba3abc0",
        "sizeBytes": 92245
    },
    "effects/muzzle-fade": {
        "sha256": "26b43f59480b0b37da777e1b7ba003ab142a15aec2298eb3f86a6182bc61851d",
        "sizeBytes": 188718
    },
    "characters/worker": {
        "sha256": "6ede7ce167833e57b0567fd17b6724c6e01c966a74f533aa106e82f19d76cc2e",
        "sizeBytes": 1702369
    }
}
PUBLISHED_0_10_20_ROWS_SHA256 = '534cf611ea7a042f7087b5748e60a4807dc48c6154a2ad953b486cdc307baa47'
PASS24_PNGS = {
    "equipment/armory-rack-stocked": {
        "sha256": "4deee77c26a313bfacad7222d968b3c5eccd9733f7718261fe5bbfa85e6a98f4",
        "sizeBytes": 2063401
    },
    "decor/audio-tranquillizer": {
        "sha256": "73a36f7cbc823685cac8084a7f6ac71e524aeb7ec2764b051801f3292ec137c5",
        "sizeBytes": 2222796
    }
}
PUBLISHED_0_10_21_ROWS_SHA256 = 'a893c4a8a2cbbec215d240a26cfbcfc29b160a877b85dc8c75ec14fc5054eac8'
PASS26_PNGS = {
    "decor/excavator-lower": {
        "sha256": "166ef3a5297c370efdbc2a953685551842ac9632edafcdff8a8aeed013a27765",
        "sizeBytes": 2203495
    },
    "decor/excavator-curl": {
        "sha256": "01c117fe808b1be91f0d64bc532c19bbad2f89f50cfe5cd12259f2866144b6ad",
        "sizeBytes": 2294535
    }
}
PUBLISHED_0_10_22_ROWS_SHA256 = '604ad9d696ed33520e2f70eb6884889974eb10d4dfea07bf3ac53eadf82bb33f'
PASS27_PNGS = {
    "creatures/adult-step-2": {
        "sha256": "1a20ac405a670299902673c29947b0ae4a6e23e80d275d919c32d969b670b278",
        "sizeBytes": 1877062
    },
    "creatures/adult-ready": {
        "sha256": "62d8f2a15830b762a3871fbc1e9b442c578e9d4bfa1ce1bad931d09c2641af88",
        "sizeBytes": 1870600
    },
    "creatures/adult-reach": {
        "sha256": "88d6b8c469bbbd6fcc08083d5ee42e7dd0864af3d66726957abbddf2d33cb6e8",
        "sizeBytes": 1573349
    },
    "creatures/adult-fold": {
        "sha256": "259aa603f50c69b76d2cb76cbda6ee9d4026689c84ff7bb9a45e18ea8249bf07",
        "sizeBytes": 1664755
    },
    "creatures/facehugger-step-1": {
        "sha256": "7f0329545b46a6b45be2b0c64e3f29ab58093c3e98e2c70a7c0c8de8eea95cba",
        "sizeBytes": 1821909
    },
    "creatures/facehugger-step-2": {
        "sha256": "1d1723773eb80e496bebc0f642a883d9ae3b1b336bd9c53570d2e6fb35b194c6",
        "sizeBytes": 1664483
    },
    "creatures/facehugger-ready": {
        "sha256": "4da61d77ea32e7e39de11f794d81ce065ee817d2e343c220411bec8bb6323dc5",
        "sizeBytes": 1909705
    },
    "creatures/facehugger-reach": {
        "sha256": "5f044e0f6ede6c6393c81ddfd26aa786b663eb28108373eeda79f31e7390ee19",
        "sizeBytes": 1581753
    },
    "creatures/facehugger-fold": {
        "sha256": "76e1f80b9150e2288ca6fb535dafa76c098b48a58675ab811ff928758fc7b40e",
        "sizeBytes": 1505297
    },
    "creatures/queen-reach": {
        "sha256": "63a6be37bc28004e531ec7768ce9fd252b9356609214a27d6343ac59f5df321e",
        "sizeBytes": 2005793
    },
    "creatures/queen-fold": {
        "sha256": "7ed0990002e42d72172cd41618de16fa58c38929ddc205ae85e18da5e7968900",
        "sizeBytes": 1774222
    }
}
PUBLISHED_0_10_23_ROWS_SHA256 = 'cc481609d8a7bb6340685fb850424e7e15f0007376b6eabf07c84c9736a39176'
PASS28_PNGS = {
    "organic/egg-tense": {
        "sha256": "731d64cb7e11eebc479380989239a6b5dde4647e85dd9b2bb9feecbc972a083d",
        "sizeBytes": 1456277
    },
    "organic/egg-opening": {
        "sha256": "d735cd03c6f25c803d835c3b415b8b9bc5e9525e7b364c0e1afd18fb0206bcee",
        "sizeBytes": 1589908
    },
    "organic/egg-open": {
        "sha256": "2a073b4b76f5a63ba1a77c532defacdc7de46dcbd61e4d21c3d2d883f526ba96",
        "sizeBytes": 1721399
    },
    "characters/decker-run-a": {
        "sha256": "518ee12fbdc68ae36a5b23b2ca164b6e8a2f4d7622b185fbdc351ee82eae0285",
        "sizeBytes": 1880196
    },
    "characters/decker-run-pass-a": {
        "sha256": "4b8ac0cd84cd836216591a1974f4b97492205c4fb983b9e2c56ce46add55447d",
        "sizeBytes": 1818428
    },
    "characters/decker-run-b": {
        "sha256": "47728715db2a5f7904b45458ce6522c21a4748ae4c3e82087141d6b00caafb87",
        "sizeBytes": 1738110
    },
    "characters/decker-run-pass-b": {
        "sha256": "6971405f0309cd7fb62a66733ed4f500667126b4ea79c5a3fdd479f08939c637",
        "sizeBytes": 1878143
    },
    "characters/decker-interact-lift": {
        "sha256": "40ff7b208499e8226b98af8cdf55817f363fc57e99d9cd718d003b61967a1ebd",
        "sizeBytes": 1620197
    },
    "characters/decker-interact-reach": {
        "sha256": "933b304e5cddcd4b0edddec2c2deafd19083aea76361a6d98b5a15486989a5fd",
        "sizeBytes": 1630456
    }
}
PUBLISHED_0_10_24_ROWS_SHA256 = 'd23f55f4c1ebf97bc44ebb112a59253bea800762efd76e92130b336e879af7c9'
PASS29_PNGS = {
    "characters/decker-cross-lift": {
        "sha256": "d32a74a8afa1ab8133551739f74869530a93563bd821fb35bf7c7f366f29431e",
        "sizeBytes": 1848828
    },
    "characters/decker-cross-stride": {
        "sha256": "8e208f2fb7da74bcf8a8a50de4c30c89c61f2c19dd4f5d0f6e1759a991d097c1",
        "sizeBytes": 1692747
    },
    "characters/decker-cross-land": {
        "sha256": "680de59e2041299469a0ed117b36747762d7ee5f401a1ab52be987d1a55990bf",
        "sizeBytes": 1913343
    }
}
NEW_PNGS = {**PASS29_PNGS, **PASS28_PNGS, **PASS27_PNGS, **PASS26_PNGS, **PASS24_PNGS, **PASS23_PNGS, **PASS21_PNGS, **ARCHIVE_PNGS, **VOYAGE_PNGS, **GESTURE_PNGS, **MACHINE_PNGS, **ESCORT_PNGS, **DIALOGUE_PNGS, **PASSAGE_PNGS, **NEW_FLOORS, **BACKDROP_PNGS, **WALK_PNGS, **COMPLETION_PNGS, **STATE_PNGS, **CONTINUATION_PNGS, **INTERIOR_PNGS, **INDUSTRIAL_PNGS}
PUBLISHED_0_10_4_ROWS_SHA256 = '2335f0c8d687753d567479510b5208180b1f1724aa22070a3649a825b7d66f43'
PREVIOUS_ASSET_ROWS_SHA256 = 'b7458b3d7667db1e2acd819ca18a83267e637ab3351b31b4e3818a3bcd86be34'


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def verify(repo):
    base = repo / 'dlc/sea-of-sorrows-visual'
    manifest = json.loads((base / 'SPRITE_MANIFEST.json').read_text())
    source = (base / 'src/art-pack.js').read_text()
    match = re.search(r'root\.SoSArtPack = (\{.*\});\s*\}\)\(globalThis\);', source, re.S)
    require(match is not None, 'Cannot locate the JSON art registry')
    pack = json.loads(match.group(1))
    actual = {p.relative_to(base).as_posix(): p for p in (base / 'sprites').rglob('*.png')}
    entries = {f'{category}/{ident}': entry for category, group in pack['assets'].items() for ident, entry in group.items()}
    rows = manifest['assets']
    require(pack['version'] == 1, 'Unexpected coordinate contract')
    require(len(rows) == len(entries) == len(actual) == 299, 'Expected 299 individual PNG assets')
    require(pack['spriteCount'] == manifest['counts']['pngFiles'] == 299, 'Declared PNG counts differ')
    require(len({r['id'] for r in rows}) == len(rows), 'Duplicate asset identifiers')
    require({r['metadata']['src'] for r in rows} == set(actual), 'PNG inventory is not exact')
    require(manifest['canonicalOneToOneCertified'] is False, 'Unsupported canon certification')
    require(manifest['completeAnimationCycles'] is False, 'Unsupported animation completion')

    historical = [row for row in rows if row['id'] not in NEW_PNGS]
    records = ''.join(f"{row['id']}\t{row['sha256']}\t{row['sizeBytes']}\n"
                      for row in sorted(historical, key=lambda row: row['id'])).encode('utf-8')
    require(len(historical) == HISTORICAL_COUNT, 'Historical 119-asset inventory changed')
    require(sum(row['sizeBytes'] for row in historical) == HISTORICAL_BYTES, 'Historical PNG byte total changed')
    require(sha256(records).hexdigest() == HISTORICAL_DIGEST, 'Historical PNG hashes or identifiers changed')
    require(manifest['historicalIntegrity']['sha256'] == HISTORICAL_DIGEST, 'Historical digest declaration differs')
    published_0_10_24_rows = rows[:296]
    require([row['id'] for row in rows[296:]] == list(PASS29_PNGS), 'Appended crossing poses differ')
    published_0_10_24_bytes = json.dumps(published_0_10_24_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_24_bytes).hexdigest() == PUBLISHED_0_10_24_ROWS_SHA256, 'Published 0.10.24 asset metadata changed')
    require(manifest['priorEdition0_10_24Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_24_ROWS_SHA256, '0.10.24 preservation pin differs')
    published_0_10_23_rows = published_0_10_24_rows[:287]
    require([row['id'] for row in published_0_10_24_rows[287:]] == list(PASS28_PNGS), 'Appended field poses differ')
    published_0_10_23_bytes = json.dumps(published_0_10_23_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_23_bytes).hexdigest() == PUBLISHED_0_10_23_ROWS_SHA256, 'Published 0.10.23 asset metadata changed')
    require(manifest['priorEdition0_10_23Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_23_ROWS_SHA256, '0.10.23 preservation pin differs')
    published_0_10_22_rows = published_0_10_23_rows[:276]
    require([row['id'] for row in published_0_10_23_rows[276:]] == list(PASS27_PNGS), 'Appended creature poses differ')
    published_0_10_22_bytes = json.dumps(published_0_10_22_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_22_bytes).hexdigest() == PUBLISHED_0_10_22_ROWS_SHA256, 'Published 0.10.22 asset metadata changed')
    require(manifest['priorEdition0_10_22Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_22_ROWS_SHA256, '0.10.22 preservation pin differs')
    published_0_10_21_rows = published_0_10_22_rows[:274]
    require([row['id'] for row in published_0_10_22_rows[274:]] == list(PASS26_PNGS), 'Appended excavator poses differ')
    published_0_10_21_bytes = json.dumps(published_0_10_21_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_21_bytes).hexdigest() == PUBLISHED_0_10_21_ROWS_SHA256, 'Published 0.10.21 asset metadata changed')
    require(manifest['priorEdition0_10_21Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_21_ROWS_SHA256, '0.10.21 preservation pin differs')
    published_0_10_20_rows = [row for row in published_0_10_21_rows if row['id'] not in PASS24_PNGS]
    require(len(published_0_10_20_rows) == 272, 'Published 0.10.20 inventory changed')
    published_0_10_20_bytes = json.dumps(published_0_10_20_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_20_bytes).hexdigest() == PUBLISHED_0_10_20_ROWS_SHA256, 'Published 0.10.20 asset metadata changed')
    require(manifest['priorEdition0_10_20Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_20_ROWS_SHA256, '0.10.20 preservation pin differs')
    published_0_10_19_rows = [row for row in published_0_10_20_rows if row['id'] not in PASS23_PNGS]
    require(len(published_0_10_19_rows) == 263, 'Published 0.10.19 inventory changed')
    published_0_10_19_bytes = json.dumps(published_0_10_19_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_19_bytes).hexdigest() == PUBLISHED_0_10_19_ROWS_SHA256, 'Published 0.10.19 asset metadata changed')
    require(manifest['priorEdition0_10_19Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_19_ROWS_SHA256, '0.10.19 preservation pin differs')
    published_0_10_18_rows = [row for row in published_0_10_19_rows if row['id'] not in PASS21_PNGS]
    require(len(published_0_10_18_rows) == 253, 'Published 0.10.18 inventory changed')
    published_0_10_18_bytes = json.dumps(published_0_10_18_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_18_bytes).hexdigest() == PUBLISHED_0_10_18_ROWS_SHA256, 'Published 0.10.18 asset metadata changed')
    require(manifest['priorEdition0_10_18Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_18_ROWS_SHA256, '0.10.18 preservation pin differs')
    published_0_10_17_rows = [row for row in published_0_10_18_rows if row['id'] not in ARCHIVE_PNGS]
    require(len(published_0_10_17_rows) == 243, 'Published 0.10.17 inventory changed')
    published_0_10_17_bytes = json.dumps(published_0_10_17_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_17_bytes).hexdigest() == PUBLISHED_0_10_17_ROWS_SHA256, 'Published 0.10.17 asset metadata changed')
    require(manifest['priorEdition0_10_17Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_17_ROWS_SHA256, '0.10.17 preservation pin differs')
    published_0_10_16_rows = [row for row in published_0_10_17_rows if row['id'] not in VOYAGE_PNGS]
    require(len(published_0_10_16_rows) == 236, 'Published 0.10.16 inventory changed')
    published_0_10_16_bytes = json.dumps(published_0_10_16_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_16_bytes).hexdigest() == PUBLISHED_0_10_16_ROWS_SHA256, 'Published 0.10.16 asset metadata changed')
    require(manifest['priorEdition0_10_16Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_16_ROWS_SHA256, '0.10.16 preservation pin differs')
    published_0_10_15_rows = [row for row in published_0_10_16_rows if row['id'] not in GESTURE_PNGS]
    require(len(published_0_10_15_rows) == 226, 'Published 0.10.15 inventory changed')
    published_0_10_15_bytes = json.dumps(published_0_10_15_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_15_bytes).hexdigest() == PUBLISHED_0_10_15_ROWS_SHA256, 'Published 0.10.15 asset metadata changed')
    require(manifest['priorEdition0_10_15Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_15_ROWS_SHA256, '0.10.15 preservation pin differs')
    published_0_10_14_rows = [row for row in published_0_10_15_rows if row['id'] not in MACHINE_PNGS]
    require(len(published_0_10_14_rows) == 218, 'Published 0.10.14 inventory changed')
    published_0_10_14_bytes = json.dumps(published_0_10_14_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_14_bytes).hexdigest() == PUBLISHED_0_10_14_ROWS_SHA256, 'Published 0.10.14 asset metadata changed')
    require(manifest['priorEdition0_10_14Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_14_ROWS_SHA256, '0.10.14 preservation pin differs')
    published_0_10_13_rows = [row for row in published_0_10_14_rows if row['id'] not in ESCORT_PNGS]
    require(len(published_0_10_13_rows) == 210, 'Published 0.10.13 inventory changed')
    published_0_10_13_bytes = json.dumps(published_0_10_13_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_13_bytes).hexdigest() == PUBLISHED_0_10_13_ROWS_SHA256, 'Published 0.10.13 asset metadata changed')
    require(manifest['priorEdition0_10_13Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_13_ROWS_SHA256, '0.10.13 preservation pin differs')
    published_0_10_12_rows = [row for row in published_0_10_13_rows if row['id'] not in DIALOGUE_PNGS]
    require(len(published_0_10_12_rows) == 199, 'Published 0.10.12 inventory changed')
    published_0_10_12_bytes = json.dumps(published_0_10_12_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_12_bytes).hexdigest() == PUBLISHED_0_10_12_ROWS_SHA256, 'Published 0.10.12 asset metadata changed')
    require(manifest['priorEdition0_10_12Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_12_ROWS_SHA256, '0.10.12 preservation pin differs')
    published_0_10_11_rows = [row for row in published_0_10_12_rows if row['id'] not in PASSAGE_PNGS]
    require(len(published_0_10_11_rows) == 193, 'Published 0.10.11 inventory changed')
    published_0_10_11_bytes = json.dumps(published_0_10_11_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_11_bytes).hexdigest() == PUBLISHED_0_10_11_ROWS_SHA256, 'Published 0.10.11 asset metadata changed')
    require(manifest['priorEdition0_10_11Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_11_ROWS_SHA256, '0.10.11 preservation pin differs')
    published_0_10_10_rows = [row for row in published_0_10_11_rows if row['id'] not in NEW_FLOORS]
    require(len(published_0_10_10_rows) == 180, 'Published 0.10.10 inventory changed')
    published_0_10_10_bytes = json.dumps(published_0_10_10_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_10_bytes).hexdigest() == PUBLISHED_0_10_10_ROWS_SHA256, 'Published 0.10.10 asset metadata changed')
    require(manifest['priorEdition0_10_10Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_10_ROWS_SHA256, '0.10.10 preservation pin differs')
    previous_rows = sorted([row for row in published_0_10_10_rows if row['id'] not in STATE_PNGS and row['id'] not in CONTINUATION_PNGS and row['id'] not in INTERIOR_PNGS and row['id'] not in INDUSTRIAL_PNGS and row['id'] not in BACKDROP_PNGS], key=lambda row: row['id'])
    require(len(previous_rows) == 126, 'Published 0.10.3 inventory changed')
    previous_bytes = json.dumps(previous_rows, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
    require(sha256(previous_bytes).hexdigest() == PREVIOUS_ASSET_ROWS_SHA256, 'A published 0.10.3 asset row or metadata changed')
    require(manifest['priorEdition0_10_3Integrity']['assetRowsSha256'] == PREVIOUS_ASSET_ROWS_SHA256, '0.10.3 metadata preservation pin differs')
    published_rows = sorted([row for row in published_0_10_10_rows if row['id'] not in CONTINUATION_PNGS and row['id'] not in INTERIOR_PNGS and row['id'] not in INDUSTRIAL_PNGS and row['id'] not in BACKDROP_PNGS], key=lambda row: row['id'])
    require(len(published_rows) == 139, 'Published 0.10.4 inventory changed')
    published_bytes = json.dumps(published_rows, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
    require(sha256(published_bytes).hexdigest() == PUBLISHED_0_10_4_ROWS_SHA256, 'A published 0.10.4 asset row or metadata changed')
    require(manifest['priorEdition0_10_4Integrity']['assetRowsSha256'] == PUBLISHED_0_10_4_ROWS_SHA256, '0.10.4 metadata preservation pin differs')
    published_0_10_5_rows = [row for row in published_0_10_10_rows if row['id'] not in INTERIOR_PNGS and row['id'] not in INDUSTRIAL_PNGS and row['id'] not in BACKDROP_PNGS]
    require(len(published_0_10_5_rows) == 152, 'Published 0.10.5 inventory changed')
    published_0_10_5_bytes = json.dumps(published_0_10_5_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_5_bytes).hexdigest() == PUBLISHED_0_10_5_ROWS_SHA256, 'A published 0.10.5 asset row or metadata changed')
    require(manifest['priorEdition0_10_5Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_5_ROWS_SHA256, '0.10.5 metadata preservation pin differs')
    published_0_10_6_rows = [row for row in published_0_10_10_rows if row['id'] not in INDUSTRIAL_PNGS and row['id'] not in BACKDROP_PNGS]
    require(len(published_0_10_6_rows) == 154, 'Published 0.10.6 inventory changed')
    published_0_10_6_bytes = json.dumps(published_0_10_6_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_6_bytes).hexdigest() == PUBLISHED_0_10_6_ROWS_SHA256, 'A published 0.10.6 asset row or metadata changed')
    require(manifest['priorEdition0_10_6Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_6_ROWS_SHA256, '0.10.6 metadata preservation pin differs')
    published_0_10_7_rows = [row for row in published_0_10_10_rows if row['id'] not in BACKDROP_PNGS]
    require(len(published_0_10_7_rows) == 158, 'Published 0.10.7 inventory changed')
    published_0_10_7_bytes = json.dumps(published_0_10_7_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_7_bytes).hexdigest() == PUBLISHED_0_10_7_ROWS_SHA256, 'Published 0.10.7 asset metadata changed')
    require(manifest['priorEdition0_10_7Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_7_ROWS_SHA256, '0.10.7 metadata preservation pin differs')
    campaign = json.loads((repo / 'dlc/sea-of-sorrows/data/campaign.json').read_text())
    published_0_10_8_rows = [row for row in published_0_10_10_rows if row['id'] not in PANORAMA_PNGS]
    require(len(published_0_10_8_rows) == 164, 'Published 0.10.8 inventory changed')
    published_0_10_8_bytes = json.dumps(published_0_10_8_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_8_bytes).hexdigest() == PUBLISHED_0_10_8_ROWS_SHA256, 'Published 0.10.8 asset metadata changed')
    require(manifest['priorEdition0_10_8Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_8_ROWS_SHA256, '0.10.8 metadata preservation pin differs')
    published_0_10_9_rows = [row for row in published_0_10_10_rows if row['id'] not in LAST_PANORAMA_PNGS]
    require(len(published_0_10_9_rows) == 170, 'Published 0.10.9 inventory changed')
    published_0_10_9_bytes = json.dumps(published_0_10_9_rows, ensure_ascii=False, separators=(',', ':')).encode()
    require(sha256(published_0_10_9_bytes).hexdigest() == PUBLISHED_0_10_9_ROWS_SHA256, 'Published 0.10.9 asset metadata changed')
    require(manifest['priorEdition0_10_9Integrity']['completeAssetRowsSha256'] == PUBLISHED_0_10_9_ROWS_SHA256, '0.10.9 preservation pin differs')
    for key in BACKDROP_PNGS:
        kind = key.split('/')[1]
        entry = entries[key]
        room_ids = [r['id'] for r in campaign['rooms'] if r['kind'] == kind]
        require(entry['sceneScope'] == room_ids and entry['terrainScope'] == [kind], f'{key}: rear plane room scope changed')
        require(entry['crop'] == [0, 0, 2172, 724] and entry['pivot'] == [0, 0] and entry['facing'] == 'none',
                f'{key}: complete rear plane with upper-left origin required')
    require(manifest['coverage']['backdropKinds'] == len(BACKDROP_PNGS) == 22, 'Wall families differ')
    require(manifest['coverage']['interiorRoomsWithPaintedBackdrop'] == sum(len(entries[k]['sceneScope']) for k in BACKDROP_PNGS if k not in PANORAMA_PNGS) == 20,
            'Wall coverage differs')
    require(manifest['coverage']['additionalRoomsWithPaintedBackdrop'] == sum(len(entries[k]['sceneScope']) for k in PANORAMA_PNGS) == 30,
            'Panorama coverage differs')
    require(manifest['coverage']['roomsWithPaintedBackdrop'] == len({room for k in BACKDROP_PNGS for room in entries[k]['sceneScope']}) == 50,
            'Total room coverage differs')
    by_id = {row['id']: row for row in rows}
    for key, expected in NEW_PNGS.items():
        require(key in by_id and all(by_id[key][field] == value for field, value in expected.items()),
                f'{key}: new source PNG hash or byte length changed')

    total = 0
    hashes = set()
    for row in rows:
        key = row['id']
        entry = entries[key]
        require(row['metadata'] == entry, f'{key}: manifest/registry mismatch')
        rel = Path(entry['src'])
        require(not rel.is_absolute() and '..' not in rel.parts and rel.parts[0] == 'sprites', f'{key}: unsafe source path')
        data = actual[entry['src']].read_bytes()
        digest = sha256(data).hexdigest()
        require(digest == row['sha256'], f'{key}: SHA256 differs')
        require(sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest() == row['gitBlobSha'], f'{key}: Git blob SHA differs')
        require(len(data) == row['sizeBytes'], f'{key}: byte length differs')
        require(data[:8] == b'\x89PNG\r\n\x1a\n', f'{key}: invalid PNG signature')
        width, height, depth, color = struct.unpack('>IIBB', data[16:26])
        require((depth, color) == (8, 2 if key in BACKDROP_PNGS else 6), f'{key}: unexpected PNG encoding')
        require((width, height) == (entry['width'], entry['height']), f'{key}: dimensions differ')
        hashes.add(digest)
        total += len(data)
        with Image.open(actual[entry['src']]) as im:
            im.load()
            if key in BACKDROP_PNGS:
                bounds = (0, 0, width, height)
                require(im.mode == row['mode'] == 'RGB' and 'transparency' not in im.info, f'{key}: expected opaque panorama')
                require(row['transparentPixelCount'] == 0 and row['visiblePixelCountAlpha8'] == width * height and
                        row['alphaBounds'] == row['visibleBoundsAlpha8'] == list(bounds), f'{key}: opaque bounds differ')
            else:
                require(im.mode == 'RGBA', f'{key}: expected RGBA pixels')
                alpha = im.getchannel('A')
                hist = alpha.histogram()
                require(hist[0] == row['transparentPixelCount'] and hist[0] > 0, f'{key}: transparency changed')
                require(sum(hist[8:]) == row['visiblePixelCountAlpha8'] and sum(hist[8:]) > 0, f'{key}: visible pixels changed')
                require(list(alpha.getbbox()) == row['alphaBounds'], f'{key}: alpha bounds differ')
                bounds = alpha.point(lambda v: 255 if v >= 8 else 0).getbbox()
                require(list(bounds) == row['visibleBoundsAlpha8'], f'{key}: visible bounds differ')
        x, y, w, h = entry['crop']
        require(all(isinstance(n, int) for n in [x, y, w, h]), f'{key}: crop is not in integer pixels')
        require(0 <= x < width and 0 <= y < height and 0 < w <= width-x and 0 < h <= height-y, f'{key}: crop outside image')
        require(x <= bounds[0] and y <= bounds[1] and x+w >= bounds[2] and y+h >= bounds[3], f'{key}: crop clips visible pixels')
        require(entry['facing'] in ['left', 'right', 'none'], f'{key}: invalid facing')
        require(math.isfinite(entry['worldHeight']) and 0 < entry['worldHeight'] <= 2000, f'{key}: invalid world scale')
        for name, value in entry.items():
            if name == 'pivot' or name.endswith('Anchor'):
                require(isinstance(value, list) and len(value) == 2, f'{key}: invalid {name}')
                px, py = value
                require(all(isinstance(n, (int, float)) and math.isfinite(n) for n in value), f'{key}: nonfinite {name}')
                require(0 <= px <= width and 0 <= py <= height, f'{key}: {name} is not a source pixel coordinate')
        provenance = row['provenance']
        source_path = provenance.get('restoredSourcePath', provenance.get('sourcePath'))
        if key in PASS21_PROJECT_SOURCES:
            require(source_path == PASS21_PROJECT_SOURCES[key] and provenance['kind'] == 'project-reuse'
                    and provenance['generator'] is None and provenance['sourceSha256'] == digest,
                    f'{key}: supplied artwork must remain byte-identical to the original')
        elif key in NEW_PNGS:
            require(provenance.get('kind') == 'imagegen-new-source' and provenance.get('generator') == 'image_gen',
                    f'{key}: new generation must not be classified as recovered artwork')
            require(source_path == row['path'] and provenance.get('generatedOn') == ('2026-12-15' if key in PASS29_PNGS or key in PASS28_PNGS or key in PASS27_PNGS or key in PASS26_PNGS else
                    '2026-12-14' if key in PASS24_PNGS or key in PASS23_PNGS or key in PASS21_PNGS or key in ARCHIVE_PNGS or key in VOYAGE_PNGS or key in GESTURE_PNGS or key in MACHINE_PNGS or key in ESCORT_PNGS or key in DIALOGUE_PNGS else '2026-12-13' if key in PASSAGE_PNGS or key in LAST_PANORAMA_PNGS or key in NEW_FLOORS else '2026-12-12' if key in INDUSTRIAL_PNGS or key in BACKDROP_PNGS else '2026-12-10' if key in INTERIOR_PNGS else '2026-11-26'),
                    f'{key}: new source provenance differs')
            if key in PASS29_PNGS:
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_25.json' and
                        provenance['referenceSourcePath'] == 'dlc/sea-of-sorrows-visual/' + entries['characters/decker-walk-a']['src'],
                        f'{key}: missing reference to the published walk pose')
                require(row['runtimeSurfaces'] == ['gallery', 'world-renderer'] and entry['stateSource'] == 'characters/decker'
                        and entry['facing'] == 'right' and entry['pivot'][1] == bounds[3]
                        and bounds[0] < entry['pivot'][0] < bounds[2], f'{key}: misplaced ground anchor')
                require(entry['unarmedOnly'] is True and entry['pose'] == 'cross'
                        and key == 'characters/decker-cross-' + entry['phase']
                        and entry['sceneScope'] == ['s01', 's02', 's04', 's05', 's06', 's07', 's08', 's09']
                        and entry['portalScope'] == ['link-01', 'link-03', 'link-04', 'link-05', 'link-06', 'link-07', 'link-08'],
                        f'{key}: crossing phase or scope differs')
                anchors = {name: entry[name] for name in ('pivot', 'lampAnchor')}
                require(anchors == row['calibration']['manualSourcePixelAnchors']
                        and alpha.getpixel(tuple(anchors['lampAnchor'])) >= 8, f'{key}: misplaced light')
            elif key in PASS28_PNGS:
                source, movement = key.split('-', 1)
                running = movement.startswith('run-')
                reference = 'characters/decker-walk-b' if movement == 'run-b' else 'characters/decker-walk-a' if running else source
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_24.json' and
                        provenance['referenceSourcePath'] == 'dlc/sea-of-sorrows-visual/' + entries[reference]['src'],
                        f'{key}: wrong project reference')
                require(row['runtimeSurfaces'] == ['gallery', 'world-renderer'] and entry['stateSource'] == source
                        and entry['facing'] == entries[source]['facing'] and entry['pivot'][1] == bounds[3]
                        and bounds[0] < entry['pivot'][0] < bounds[2], f'{key}: misplaced ground anchor')
                for name, point in row['calibration']['manualSourcePixelAnchors'].items():
                    require(point == entry[name], f'{key}: metadata and calibration differ at {name}')
                    if name.endswith('Anchor'):
                        require(alpha.getpixel(tuple(point)) >= 8, f'{key}: transparent {name}')
                if source == 'organic/egg':
                    require(entry['phase'] == movement and entry['pose'] == 'brood' and entry['sceneScope'] == ['s32']
                            and entry['operationId'] == 'o12-02' and 60 <= entry['worldHeight'] <= 62,
                            f'{key}: egg stage or scope differs')
                else:
                    require(source == 'characters/decker' and entry['unarmedOnly'] is True and 'lampAnchor' in entry,
                            f'{key}: exploration pose or lamp differs')
                    if running:
                        require(entry['pose'] == 'run' and entry['phase'] == ['run-a', 'run-pass-a', 'run-b', 'run-pass-b'].index(movement)
                                and entry['sceneScope'] == ['s01', 's02', 's04', 's05', 's06', 's07', 's08', 's09'],
                                f'{key}: run phase or scope differs')
                    else:
                        require(entry['pose'] == 'interact' and entry['phase'] == movement.split('-')[1]
                                and 'interactionAnchor' in entry and entry['sceneScope'] == ['s02', 's04', 's06', 's09']
                                and entry['actionScope'] == ['o01-01', 'o03-01', 'o03-02', 'o04-02'],
                                f'{key}: interaction or scope differs')
            elif key in PASS27_PNGS:
                source, movement = key.split('-', 1)
                reference = 'creatures/adult-step-1' if key == 'creatures/adult-step-2' else source
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_23.json' and
                        provenance['referenceSourcePath'] == 'dlc/sea-of-sorrows-visual/' + entries[reference]['src'],
                        f'{key}: wrong creature reference')
                walking = movement.startswith('step-')
                require(row['runtimeSurfaces'] == ['gallery', 'world-renderer'] and entry['stateSource'] == source
                        and entry['morphology'] == source.split('/')[1] and entry['facing'] == entries[source]['facing']
                        and entry['phase'] == (int(movement[-1]) if walking else movement)
                        and entry['pose'] == ('motion' if walking else movement),
                        f'{key}: creature pose or direction differs')
                # The airborne cel keeps its resting baseline below its visible
                # silhouette. Every ground pose lands on the lower alpha bound.
                baseline = entries[source]['pivot'][1] if key == 'creatures/facehugger-reach' else bounds[3]
                require(entry['pivot'][1] == baseline and bounds[0] < entry['pivot'][0] < bounds[2],
                        f'{key}: misplaced ground anchor')
            elif key in PASS26_PNGS:
                base_pose = entries['decor/excavator']
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_22.json' and
                        provenance['referenceSourcePath'] == 'dlc/sea-of-sorrows-visual/' + base_pose['src'],
                        f'{key}: wrong excavator source')
                require(row['runtimeSurfaces'] == ['gallery', 'world-renderer'] and entry['stateSource'] == 'decor/excavator'
                        and entry['operationId'] == 'o07-02' and entry['sceneScope'] == ['s21'],
                        f'{key}: excavator escaped the survey')
                # The bucket moves beyond the track baseline. Match the chassis in
                # world coordinates, independently of the changing alpha bounds.
                require(entry['pivot'] == base_pose['pivot'] and entry['trackAnchor'] == [110, 866]
                        and entry['trackEndAnchor'] == [857, 894] and entry['facing'] == base_pose['facing']
                        and math.isclose(entry['worldHeight'] / h, base_pose['worldHeight'] / base_pose['crop'][3], rel_tol=1e-10),
                        f'{key}: excavator track position or scale changed')
            elif key in PASS24_PNGS:
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_21.json' and
                        (repo / provenance['referenceSourcePath']).is_file(), f'{key}: missing original reference')
                if key == 'equipment/armory-rack-stocked':
                    require(row['runtimeSurfaces'] == ['gallery', 'world-renderer'] and entry['sceneScope'] == ['s09', 's17'] and
                            entry['pivot'][1] == bounds[3] and entry['stateSource'] == 'equipment/armory-rack' and
                            entry['worldHeight'] == entries[entry['stateSource']]['worldHeight'], f'{key}: stock display differs')
                else:
                    require(key == 'decor/audio-tranquillizer' and row['runtimeSurfaces'] == ['gallery', 'map'] and
                            entry['sceneScope'] == ['s05'] and entry['continuity'] == 'audio_dirk_maggs_optional' and
                            entry['mapNoteOnly'] is True, f'{key}: optional map note is not isolated')
            elif key in PASS23_PNGS:
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_20.json' and
                        (repo / provenance['referenceSourcePath']).is_file(), f'{key}: missing original reference')
                require(row['runtimeSurfaces'] == ['gallery', 'world-renderer'], f'{key}: missing surface')
                if key == 'characters/worker':
                    require(entry['sceneScope'] == ['s38'] and entry['actionScope'] == ['o17-01'] and
                            entry['pivot'][1] == bounds[3], f'{key}: reception window differs')
                else:
                    source, phase = key.rsplit('-', 1)
                    anchor = {'effects/foam': 'groundAnchor', 'effects/muzzle': 'emissionAnchor', 'effects/flame': 'emissionAnchor',
                              'effects/impact': 'impactAnchor'}[source]
                    require(entry['stateSource'] == source and entry['phase'] == phase and
                            entry['facing'] == entries[source]['facing'] and entry[anchor] == entry['pivot'],
                            f'{key}: inconsistent frame attachment')
                    require(provenance['referenceSourcePath'] == f'dlc/sea-of-sorrows-visual/sprites/{source}.png',
                            f'{key}: mismatched effect reference')
            elif key in PASS21_PNGS:
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_19.json' and
                        (repo / provenance['referenceSourcePath']).is_file(), f'{key}: missing project reference')
            elif key in ARCHIVE_PNGS:
                identity, phase = key.split('/')[1].split('-archive-')
                ref = 'characters/' + identity
                gates = {'silas': 'dossier-silas', 'muller': 'hosts_secured', 'dave': 'hosts_secured',
                         'pritchett': 'live_capture', 'manning': 'beacon_lit'}
                require(entry['archiveRole'] == identity and entry['archivePhase'] == int(phase) and
                        entry['archiveGate'] == gates[identity] and entry['sceneScope'] and
                        entry['pivot'][1] == bounds[3] and entry['worldHeight'] == entries[ref]['worldHeight'] and
                        entry['archiveOnly'] and row['runtimeSurfaces'] == ['gallery', 'codex'],
                        f'{key}: inconsistent incident log frame')
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_18.json' and
                        provenance['referenceSourcePath'] == f'dlc/sea-of-sorrows-visual/sprites/{ref}.png',
                        f'{key}: missing source reference')
            elif key in VOYAGE_PNGS:
                ref = 'decor/' + (entry.get('deckPlanFor') or ('contractual' if key == 'decor/audio-kiangya' else 'dropship'))
                require(ref in entries and entry['sceneScope'], f'{key}: missing reference or room')
                if 'flightPhase' in entry:
                    require(entry['pivot'][1] == bounds[3] and 'world-renderer' in row['runtimeSurfaces'] and
                            entry['sceneScope'] == ['s10', 's11', 's37', 's38'], f'{key}: unexpected shuttle scope')
                else:
                    require(row['runtimeSurfaces'] == ['gallery', 'map'], f'{key}: map only')
                    if key == 'decor/audio-kiangya':
                        require(entry['mapNoteOnly'] and entry['continuity'] == 'audio_dirk_maggs_optional',
                                f'{key}: audio continuity differs')
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_17.json' and
                        provenance['referenceSourcePath'] == f'dlc/sea-of-sorrows-visual/sprites/{ref}.png',
                        f'{key}: missing source reference')
            elif key in GESTURE_PNGS:
                refs = {'decor/audio-hood': 'equipment/medkit', 'decor/audio-chair': 'decor/medical',
                        'decor/audio-crawler': 'decor/survey'}
                if key.startswith('parasites/'):
                    ref = key.removesuffix('-inhale')
                    require(entry['worldHeight'] == entries[ref]['worldHeight'] and
                            entry['hostPatient'] == ('elway' if ref == 'parasites/normal' else 'adams') and
                            entry['respiratoryPhase'] == 'inhale', f'{key}: missing patient binding')
                elif key in refs:
                    ref = refs[key]
                    require(entry['mapNoteOnly'] and entry['continuity'] == 'audio_dirk_maggs_optional' and
                            'world-renderer' not in row['runtimeSurfaces'], f'{key}: audio continuity differs')
                elif key.startswith('characters/decker-medical-'):
                    ref = 'characters/decker-medical-gown'
                    require(entry['sceneScope'] == ['s03'] and entry['unarmedOnly'] and
                            entry['arrivalScope'] == 'link-02-arrival' and entry['pivot'][1] == bounds[3],
                            f'{key}: medical pose outside arrival')
                else:
                    ref = 'characters/decker'
                    item = key.removeprefix('characters/decker-')
                    require(entry['fieldItem'] == item and entry['heldProp'] == 'equipment/' + item and
                            entries[entry['heldProp']]['src'] and entry['pivot'][1] == bounds[3] and
                            entry['worldHeight'] == 110 and 'lampAnchor' in entry and
                            entries[entry['heldProp']]['src'] in [p.split('sea-of-sorrows-visual/')[-1] for p in provenance['projectReferencePaths']],
                            f'{key}: missing field equipment')
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_16.json' and
                        provenance['referenceSourcePath'] == f'dlc/sea-of-sorrows-visual/sprites/{ref}.png',
                        f'{key}: missing source reference')
            elif key in MACHINE_PNGS:
                ref = 'decor/survey' if key.endswith('survey-flag') else key.removesuffix('-rotor')
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_15.json' and
                        provenance['referenceSourcePath'] == f'dlc/sea-of-sorrows-visual/sprites/{ref}.png',
                        f'{key}: missing source reference')
                if key.endswith('survey-flag'):
                    require(entry['mapNoteOnly'] and entry['sceneScope'] == ['s01', 's02'] and
                            'world-renderer' not in row['runtimeSurfaces'], f'{key}: incorrect continuity')
                else:
                    host = entries[ref]
                    x, y = entry['hostCenter']
                    require(entry['hostSize'] == [host['width'], host['height']] and
                            0 < x < host['width'] and 0 < y < host['height'] and
                            0 < entry['axisRatio'] <= 1 and abs(entry['turns']) in (1, 2, 3) and
                            list(entry['operations']) == entry['sceneScope'], f'{key}: invalid rotor mount')
            elif key in ESCORT_PNGS:
                hazard = key.startswith('equipment/')
                ref = 'equipment/light-panel' if hazard else 'stretchers/adams'
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_14.json' and
                        provenance['referenceSourcePath'] == f'dlc/sea-of-sorrows-visual/sprites/{ref}.png',
                        f'{key}: missing source reference')
                if hazard:
                    require(entry['phase'] == key.split('-')[-1] and entry['worldHeight'] == 40 and
                            entry['sceneScope'] == [r['id'] for r in campaign['rooms'] if r['hazards']],
                            f'{key}: hazard state scope differs')
                else:
                    require(entry['chassisState'] == key.split('/')[1] and
                            set(entry['hostMounts']) == {'adams', 'elway'}, f'{key}: missing host')
                    for patient, anchors in entry['hostMounts'].items():
                        host = entries['stretchers/' + patient]
                        require(len(anchors) == (1 if key == 'stretchers/service' else 2) and
                                all(0 <= x < host['width'] and 0 <= y < host['height'] for x, y in anchors),
                                f'{key}: misplaced chassis mount for {patient}')
            elif key in DIALOGUE_PNGS:
                identity = key.split('/')[1].removesuffix('-dialogue')
                require(provenance['promptId'] == key and
                        provenance['promptSource'] == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_13.json' and
                        provenance['referenceSourcePath'] == f'dlc/sea-of-sorrows-visual/sprites/characters/{identity}.png',
                        f'{key}: missing speaker reference')
                cast = [(r['id'], 'carlyle-physician' if a['id'] == 'medic' and r['id'] == 's03' else a['id'])
                        for r in campaign['rooms'] for a in r['cast']]
                require(entry['sceneScope'] == [room for room, role in cast if role == identity] and
                        entry['speaker'] == ('medic' if identity == 'carlyle-physician' else identity) and
                        entry['worldHeight'] == 110 and entry['facing'] == 'right', f'{key}: speaker placement changed')
            elif key in PASSAGE_PNGS:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_12.json',
                        f'{key}: missing origin for the travel log or control state')
                if key.startswith('equipment/'):
                    require(entry['sceneScope'] == [r['id'] for r in campaign['rooms'] if r['shutters']] and
                            entry['shutterState'] == key.split('-')[-1] and entry['worldHeight'] == 27 and
                            entry['statusAnchor'] == [921, 278], f'{key}: inconsistent control metadata')
                else:
                    require('travel-log' in row['runtimeSurfaces'] and 'world-renderer' not in row['runtimeSurfaces'] and
                            len(entry['travelScope']) >= 2, f'{key}: travel illustration scope')
            elif key in NEW_FLOORS:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_11.json',
                        f'{key}: floor provenance missing')
                kind = key.split('/')[1]
                require(entry['sceneScope'] == [r['id'] for r in campaign['rooms'] if r['kind'] == kind]
                        and entry['terrainScope'] == [kind] and entry['worldHeight'] == 174, f'{key}: floor scope differs')
            elif key in BACKDROP_PNGS:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == ('docs/mer-des-chagrins-20261126/GENERATION_0_10_10.json' if key in LAST_PANORAMA_PNGS else
                                                           'docs/mer-des-chagrins-20261126/GENERATION_0_10_9.json' if key in PANORAMA_PNGS else
                                                           'docs/mer-des-chagrins-20261126/GENERATION_0_10_8.json'),
                        f'{key}: rear plane provenance missing')
            elif key in INDUSTRIAL_PNGS:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_7.json',
                        f'{key}: industrial material prompt provenance missing')
            elif key in INTERIOR_PNGS:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_6.json',
                        f'{key}: interior material prompt provenance missing')
            elif key in WALK_PNGS:
                require(provenance.get('promptId') == key.split('/')[1] and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/CONTINUATION_PROMPTS.json' and
                        provenance.get('referenceSourcePath') == 'dlc/sea-of-sorrows-visual/sprites/characters/decker.png',
                        f'{key}: walking prompt/reference provenance missing')
            elif key in CONTINUATION_PNGS:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_5.json',
                        f'{key}: armed gait/state/portal prompt provenance missing')
            elif key in STATE_PNGS:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_4.json',
                        f'{key}: state/environment prompt provenance missing')
            else:
                require(provenance.get('promptId') == key and
                        provenance.get('promptSource') == 'docs/mer-des-chagrins-20261126/GENERATION_0_10_3.json',
                        f'{key}: completion prompt provenance missing')
        require(source_path and (repo / source_path).is_file(), f'{key}: original source file missing')
        require((repo / source_path).read_bytes() == data, f'{key}: original PNG bytes were changed')

    require(len(hashes) == 299, 'Duplicate PNG content assigned to different assets')
    require(total == manifest['counts']['bytes'] == 575185051, 'Unexpected PNG byte total')
    require(manifest['counts']['recoveredOriginalPng'] == 110 and manifest['counts']['preservedNewPng'] == 9 and
            manifest['counts']['newContinuationPng'] == 180 and manifest['counts']['newThisPassPng'] == 3, 'Recovery and new-generation counts are conflated')
    require(manifest['counts']['generatedThisPassPng'] == len(PASS29_PNGS) and
            manifest['counts']['reusedProjectPng'] == 0, 'Generated and reused counts differ')
    require(dict(sorted(Counter(key.split('/')[0] for key in entries).items())) == manifest['counts']['categories'], 'Category inventory differs')
    for key in ['characters/decker-ready', 'characters/decker-crouch-ready', 'characters/decker-dodge-ready', 'characters/manning-ready']:
        require('handAnchor' in entries[key], f'{key}: primary grip attachment missing')
    for key in ['characters/decker', 'characters/decker-ready', 'characters/decker-crouch', 'characters/decker-crouch-ready', 'characters/decker-dodge', 'characters/decker-dodge-ready']:
        require('lampAnchor' in entries[key], f'{key}: lamp attachment missing')
    for key in ['weapons/pistol', 'weapons/pulse', 'weapons/foam', 'weapons/flame']:
        require('gripAnchor' in entries[key], f'{key}: weapon grip missing')
    for key in ['stretchers/adams', 'stretchers/elway']:
        require(entries[key]['facing'] == 'none' and 'faceAnchor' in entries[key], f'{key}: invalid patient orientation/attachment')
    require(entries['parasites/normal']['worldHeight'] == 25, 'Normal parasite scale changed')
    require(entries['parasites/royal']['worldHeight'] == 31.75, 'Royal parasite scale changed')
    for key in [*WALK_PNGS, 'characters/decker-walk-pass-a', 'characters/decker-walk-pass-b']:
        entry = entries[key]
        require(entry.get('unarmedOnly') is True and 'handAnchor' not in entry,
                f'{key}: walking pose must remain explicitly unarmed')
        require(entry['worldHeight'] == 110 and entry['facing'] == 'right' and 'lampAnchor' in entry,
                f'{key}: walking scale/orientation/lamp attachment differs')
        require(entry['pivot'][1] == by_id[key]['visibleBoundsAlpha8'][3], f'{key}: walking footprint not grounded')
    for key in ['characters/carlyle-physician', 'characters/decker-medical-gown', 'objectives/icc-handheld']:
        require(entries[key].get('sceneScope') == ['s03'], f'{key}: medical scene scope differs')
    require(entries['characters/decker-medical-gown'].get('unarmedOnly') is True,
            'Medical gown must remain unarmed')
    for key in ['characters/decker-medical-report', 'decor/medical-chart', 'decor/medical-cups']:
        require(entries[key].get('sceneScope') == ['s03'], f'{key}: new medical scene scope differs')
    report = entries['characters/decker-medical-report']
    require(report.get('heldProp') == 'objectives/icc-handheld' and report.get('actionScope') == ['o02-01'] and report.get('unarmedOnly') is True, 'Medical report reader/action contract differs')
    for field, surface in [('runtimeWorldMappings', 'world-renderer'), ('galleryAssets', 'gallery')]:
        require(manifest['coverage'][field] == sum(surface in row['runtimeSurfaces'] for row in rows), f'{field}: stale coverage count')
    require(manifest['coverage']['interfaceOnlyAssets'] == sum('world-renderer' not in row['runtimeSurfaces'] for row in rows),
            'Interface-only asset total differs')
    require(manifest['coverage']['decorSprites'] == manifest['counts']['categories']['decor'], 'Decor total differs')
    require(manifest['coverage']['terrainKindsWithPngSurface'] == manifest['counts']['categories']['terrain'], 'Terrain coverage differs')
    for kind in ['sand', 'silica', 'hive', 'medical', 'office', 'decon', 'power', 'relay', 'workshop']:
        require(entries['terrain/' + kind].get('terrainScope') == [kind], f'{kind}: terrain scope differs')
    require(entries['planets/lv178-orbital'].get('sceneScope') == ['s39'], 'Orbital globe scene scope differs')
    for key in [key for key in CONTINUATION_PNGS if key.startswith('characters/')]:
        entry = entries[key]
        role = 'decker' if '/decker-' in key else 'manning'
        require(entry.get('armedOnly') is True and entry.get('weaponScope') == ['pistol'] and
                entry.get('roleScope') == [role] and entry.get('motionScope') == ['walk'], f'{key}: armed gait scope differs')
        require(entry['worldHeight'] == 110 and entry['facing'] == 'right' and
                'handAnchor' in entry and 'supportHandAnchor' in entry, f'{key}: scale/orientation/grips missing')
        if role == 'decker':
            require('lampAnchor' in entry, f'{key}: lamp attachment missing')
        require(entry['pivot'][1] == by_id[key]['visibleBoundsAlpha8'][3], f'{key}: sole not grounded')
    for key, kind in [('doors/rock-breach', 'apertureBounds'), ('doors/boarding-ramp', 'rampBounds')]:
        entry = entries[key]
        a = entry.get(kind, [])
        require(len(a) == 4 and all(isinstance(n, (int, float)) and math.isfinite(n) for n in a), f'{key}: projection bounds missing')
        x, y, w, h = a
        require(0 <= x < entry['width'] and 0 <= y < entry['height'] and
                0 < w <= entry['width'] - x and 0 < h <= entry['height'] - y, f'{key}: projection outside source')
        require(entry.get('portalScope') == [key.split('/')[1]] and
                set(entry.get('mountScope', [])) == {'front', 'back'} and entry['facing'] == 'none', f'{key}: portal scope differs')
    rock = entries['doors/rock-breach']
    x, y, w, h = rock['apertureBounds']
    polygon = rock.get('aperturePolygon', [])
    require(len(polygon) >= 3 and all(isinstance(p, list) and len(p) == 2 and
            all(isinstance(v, (int, float)) and math.isfinite(v) for v in p) and
            x <= p[0] <= x+w and y <= p[1] <= y+h for p in polygon), 'Rock aperture polygon differs')
    require(entries['doors/boarding-ramp'].get('sceneScope') == ['s11', 's37'], 'Boarding ramp scene scope differs')
    for key, source in {'devices/isolation-closed': 'devices/isolation', 'devices/console-complete': 'devices/console',
                        'equipment/sensor-off': 'equipment/sensor', 'equipment/weakpoint-destroyed': 'equipment/weakpoint'}.items():
        require(entries[key].get('stateSource') == source and entries[key]['worldHeight'] == entries[source]['worldHeight'],
                f'{key}: source state/height differs')
    lift = entries['doors/lift-cage']
    aperture = lift.get('apertureBounds', [])
    require(len(aperture) == 4 and all(isinstance(n, (int, float)) and math.isfinite(n) for n in aperture), 'Lift aperture missing')
    ax, ay, aw, ah = aperture
    require(lift['facing'] == 'none' and 0 <= ax < lift['width'] and 0 <= ay < lift['height'] and 0 < aw <= lift['width'] - ax and 0 < ah <= lift['height'] - ay, 'Lift aperture outside image')
    # A declined image request did not supply this pose. The existing campaign
    # PNG is separately pinned above and compared directly against its source.
    require('creatures/adult' in PASS21_PROJECT_SOURCES and
            'creatures/adult' not in {row['id'] for row in published_0_10_18_rows} and
            'weapons/plasma' not in entries,
            'Refused generations must not be counted as produced PNGs')
    for key, names in {
        'equipment/lamp': ['mountAnchor', 'emitterAnchor'],
        'equipment/light-panel': ['onAnchor', 'offAnchor'],
        'equipment/shutter-control': ['statusAnchor'],
        'effects/acid': ['groundAnchor'],
        'effects/foam': ['groundAnchor'],
        'effects/impact': ['impactAnchor'],
        'effects/spark': ['impactAnchor'],
        'effects/flame': ['emissionAnchor'],
        'effects/muzzle': ['emissionAnchor'],
    }.items():
        require(all(name in entries[key] for name in names), f'{key}: presentation attachment missing')
    for key in ['effects/flame', 'effects/muzzle']:
        require(entries[key]['facing'] == 'right' and entries[key]['pivot'] == entries[key]['emissionAnchor'],
                f'{key}: directional source is not anchored at its emission tip')
    require(entries['equipment/lamp']['facing'] == 'right', 'Lamp lens orientation differs')
    require(entries['equipment/light-panel']['worldHeight'] == 39 and
            entries['equipment/shutter-control']['worldHeight'] == 27, 'Control enclosure scale differs')
    frame, panel = entries['doors/bulkhead-frame'], entries['doors/bulkhead-panel']
    aperture = frame.get('apertureBounds', [])
    require(len(aperture) == 4 and all(isinstance(v, int) for v in aperture), 'Door aperture bounds missing')
    ax, ay, aw, ah = aperture
    require(0 <= ax < frame['width'] and 0 <= ay < frame['height'] and
            0 < aw <= frame['width']-ax and 0 < ah <= frame['height']-ay, 'Door aperture is outside source canvas')
    polygon = frame.get('aperturePolygon', [])
    require(len(polygon) >= 3 and all(isinstance(p, list) and len(p) == 2 and
            all(isinstance(v, (int, float)) and math.isfinite(v) for v in p) and
            ax <= p[0] <= ax+aw and ay <= p[1] <= ay+ah for p in polygon), 'Door aperture polygon differs')
    require(panel.get('canvasMatch') == 'bulkhead-frame' and
            (frame['width'], frame['height']) == (panel['width'], panel['height']), 'Door panel/frame source canvases differ')
    return {'verifiedPngFiles': len(rows), 'verifiedBytes': total, 'uniquePngHashes': len(hashes),
            'historicalPngFilesUnchanged': HISTORICAL_COUNT, 'historicalInventorySha256': HISTORICAL_DIGEST,
            'previousEditionPngAndMetadataUnchanged': 296, 'previousEditionAssetRowsSha256': PUBLISHED_0_10_24_ROWS_SHA256,
            'newThisEditionPngFiles': len(PASS29_PNGS), 'reusedThisEdition': 0,
            'generatedThisEdition': len(PASS29_PNGS), 'newSourcePngFiles': len(NEW_PNGS) - len(PASS21_PROJECT_SOURCES), 'categories': manifest['counts']['categories'], 'browserGameplayCertified': False}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    print(json.dumps(verify(args.repo.resolve()), ensure_ascii=False, indent=2))

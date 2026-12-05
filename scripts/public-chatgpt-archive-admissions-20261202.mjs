/** ChatGPT December 2026 archive (PR #88, merged on main 2026-12-02).
 *
 * The archived conversation exports and documents are kept as source records
 * only: nothing here is copied to or admitted in a built distribution.
 * Admission is exact: these 215 files (pinned by size and SHA-256) and their
 * parent directories, nothing else.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const CHATGPT_ARCHIVE_ROOTS_20261202 = Object.freeze(['archives/chatgpt-2026-12']);
export const CHATGPT_ARCHIVE_FILES_20261202 = Object.freeze([
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V88.md",
    "bytes": 6075,
    "sha256": "64e5a11ca8371d42d10263d8edb9e83ca8d1f3c564cd1bb5e700f9e8a3dd6ce4"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V89.md",
    "bytes": 7998,
    "sha256": "82ba614da65d39810078cf71b227c86b3feb5beaa2e3ced1cdd728df82f7aba0"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V90.md",
    "bytes": 8019,
    "sha256": "a7d6a41b713463e9fd3c5581f9584c8eb1a4e99bf2272f5326dcccf0a71af4c2"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V91.md",
    "bytes": 4847,
    "sha256": "f1bfc4a8ed68236fe40b8efa347eb594af482d9eb859bfeca32b231bf09ce05e"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V92.md",
    "bytes": 4156,
    "sha256": "9b4180f80b830529d0efa72ccb7655ea9b689c64e06537e46ebfb62bfdb6f1cf"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V93.md",
    "bytes": 3940,
    "sha256": "48f863133229399a5164b2e18c06e388d81f7eb5a43917ce285273e3ee36801e"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V94.md",
    "bytes": 4155,
    "sha256": "9c23c197244876abba589ac3b298a501923921afd089b29d86f99e075d2c01ef"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V95.md",
    "bytes": 2192,
    "sha256": "19188b949ba1ed3663627b11bdce8738c4633437929dc03996e0aadd6b7c7c3b"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V96.md",
    "bytes": 2251,
    "sha256": "9c53b58eff8f52b84b38138550098b84ef91a30dc126a9e544941530f5b3b4f0"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V97.md",
    "bytes": 5292,
    "sha256": "c744b6acb871ab353a0103f125e4edc1b60a7df20f27b70c75583e2a1212e641"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V98.md",
    "bytes": 2429,
    "sha256": "3e49d806ee01755aedaa476c1978416a201cd8a05a4445a9f79a4db7a220dc7f"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_DLC_V99.md",
    "bytes": 2644,
    "sha256": "d52f94ea48f1afd33f6f0835b36583264b0cb443521db3278ea36f1fe31637a3"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN3_LEVEL_DESIGN_CODEX_V101.md",
    "bytes": 22612,
    "sha256": "70e730ed521d3deb5bd1a3f11425df91e6108ecf09e4e1178d74ac1390e1d253"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIENS_INFESTATION_BLACKOUT_REFORGED_v30.0.0_GALACTIC_ATLAS.md",
    "bytes": 35727,
    "sha256": "e2053e4a8f4d77b4a68b5cf0ee32c186097cc12bc226ab864ba05eee347ee108"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V100.md",
    "bytes": 4376,
    "sha256": "0f927e8c9baf6bb1a4070eab0de7f46d1b28f4dc8507867e77c5ccaa42bb2453"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V102.md",
    "bytes": 4888,
    "sha256": "4e8f895b963578115aa1727b4394b398ac7d5d6e6f2b13b42605ee69beebe150"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V103.md",
    "bytes": 1448,
    "sha256": "f25d1136930659157538983649992735d43115e42fe8f1b4a75bcd0052c88be8"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V104.md",
    "bytes": 2056,
    "sha256": "b3d18d8e82dd24a70a6a063d1fc892409e16c14b4b1551dd3e056ed2c98edcd9"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V105.md",
    "bytes": 1145,
    "sha256": "85fcf42aaf4812d31c2c8b1057ce8b97c659d92b31c6e8d77769b745b03ae063"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V106.md",
    "bytes": 1910,
    "sha256": "0b22befcfebc783882bc97372b96446275ec8870d7ab1f9dc7b4bb1d12aa7b05"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V107.md",
    "bytes": 2546,
    "sha256": "607952f8b631a6340d495934e71d98ad79c8eb4840a5c673e31a648c0f51e824"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V108.md",
    "bytes": 1431,
    "sha256": "47a5780931af676293b2dbb3beeb18181770afaaca57cb08a730c9bc02899d9a"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V109.md",
    "bytes": 4967,
    "sha256": "459ad05293df8a5bf2f79236749d1ac2473ea4435973540e71237a32c4f668c8"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V92.md",
    "bytes": 6646,
    "sha256": "f0ce980107569f4d28af6561d7e18d6c1086fc2b5967d842cb990a8060919182"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V93.md",
    "bytes": 7597,
    "sha256": "1a2958a4341b3ac043ed131c12aefdfa93a8464bd5bb3ab0321b9e8b3cdda2aa"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V94.md",
    "bytes": 8914,
    "sha256": "f506c328ccfe86e7bf138f25fc849f30b257467866fc356c376010b1f0c55462"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V95.md",
    "bytes": 5056,
    "sha256": "7b219e74cbe8ba3de79f25acf0b4be61fe92df3ad9561f66097fc20e00c4bfe1"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V96.md",
    "bytes": 4191,
    "sha256": "2cf30714a7dfeeb962883fa3f424bfe2b370717c56a59486810e18a65ed29597"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V97.md",
    "bytes": 4689,
    "sha256": "a89df5f33c4ae18e6bb4cf26481fbbbd68486a4f15344daaa2e97b8a6a4ed38b"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V98.md",
    "bytes": 3116,
    "sha256": "6804ef9c65e49c0855bba5c1972352e0614cf033c5f7a7ce065f304158e9ccba"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_RESURRECTION_DLC_V99.md",
    "bytes": 4520,
    "sha256": "01246ace683f559b78f92121800581a4a797b6956cf67c9ff2cfdbbec3e6524f"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_ROMULUS_CONVERGENCES_v0.20.html",
    "bytes": 2974509,
    "sha256": "3d2a03dc6ad1acc7945b087a3b5016f172e68e9395fbb0d66137e9cd30219d64"
  },
  {
    "path": "archives/chatgpt-2026-12/ALIEN_ROMULUS_CONVERGENCES_v0.20_REGISTRE.html",
    "bytes": 227632,
    "sha256": "23b9db6f5691c921b1c3d60c34c3c7e1fd80f8210e2a0b57c9b3c11781fd1758"
  },
  {
    "path": "archives/chatgpt-2026-12/AUDIT_HUB_USS_TANTALUS_V66_DIRECTIVE_V67.md",
    "bytes": 47086,
    "sha256": "120e7e88eb2d52468d24cc52b2377f28fe9c48344c6081bc3d9cdb6914f60d95"
  },
  {
    "path": "archives/chatgpt-2026-12/AUDIT_LEVEL_DESIGN_V110.md",
    "bytes": 14860,
    "sha256": "6a8f621fd09fb1143f2df9d6d3f0a6c5905c44b776bcc0a416709adeaa5f5610"
  },
  {
    "path": "archives/chatgpt-2026-12/AUDIT_MATRIX_V110.json",
    "bytes": 26421,
    "sha256": "9af83e389f63d9df20441efa0c101531770458dc6c13a3f8d3d867dfba379cdd"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v100.md",
    "bytes": 3082,
    "sha256": "fd0cc08cba1a0eb3e4335e1b11163428b31a70d12a906c9c70068af4b36ad575"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v101.md",
    "bytes": 1374,
    "sha256": "86da8fcc32ab8eb9ecfdc7033f5ed5ef31388591d3730c04b490bcecd1cf19d0"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v102.md",
    "bytes": 1603,
    "sha256": "f01a4ee257fe88c0faaf48c54d5ad5085ee0cddcfbbeabeca4df3bae92e9abe0"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v103.md",
    "bytes": 853,
    "sha256": "5724dc26abfccd5e1fe7b025c35c3c430cb5b087eb1468112b7dfd0c8e3f1d5a"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v104.md",
    "bytes": 1945,
    "sha256": "a7ca4f3c1d7ee2b0d4c50a8a106e6002a0fe7d4e0d0c2d9fcddf6f60fe07ae00"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v105.md",
    "bytes": 1094,
    "sha256": "afeca038f57b1bfcb9a0ee041045cdf30cbb714b816bfe2ca60a22af2e4e0c00"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v89.md",
    "bytes": 2206,
    "sha256": "ef5d58a29bfe901c135cb492da6150957f72f999172bf9494a041d897183d06d"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v90.md",
    "bytes": 2627,
    "sha256": "07a7f477874af7ea174a5f4e7f67baaa59de2ed0b432752bc8429e0e2952ad84"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v92.md",
    "bytes": 3241,
    "sha256": "e10283c641ccd2052481096118cd6dcb26df93ebbbb4a448ae78de4ef3c4ae4c"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v93.md",
    "bytes": 4054,
    "sha256": "5b9289f8cca674d14f37fa7cdc6737b295780e7e469fe891f17fd04346e1484d"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v94.md",
    "bytes": 2658,
    "sha256": "572127eb89e3b54790a7044716cff1c043d2e6cf1401316a6f02108ca0c3b540"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v95.md",
    "bytes": 3677,
    "sha256": "04de9ad9e1fc70779135ffd3d7c7ee3f4ae86b80c86aadc258e47fee7353235c"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v96.md",
    "bytes": 1980,
    "sha256": "588a68049257da091a1837a6522a4073b555d5cbd6714df0ef21fc7b6f213991"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v97.md",
    "bytes": 1758,
    "sha256": "884a66de5559beb34c7f107cbc6c7251840ab99c7089ef0f8de8c9853cef9e40"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v98.md",
    "bytes": 1581,
    "sha256": "3b2c6c7803c5529e3267b0244ff25d430f4bd6433499492964059a207d16409c"
  },
  {
    "path": "archives/chatgpt-2026-12/CHANGELOG_v99.md",
    "bytes": 2127,
    "sha256": "053adb05f8773f7f4b1b1ed395de0ab0acfb09dd1903116eb579196afe907972"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_ARENA_AFTERMACTH_V106.md",
    "bytes": 1678,
    "sha256": "69632da4b4a378dac7e44218988c5cfd1223ee931d678117e808069d727449d2"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_ARENA_RESILIENCE_V107.md",
    "bytes": 2527,
    "sha256": "21f87283abdb58420c7470a118ed5bfe3771432ca0feb14012eda7b14c9732c7"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_COMBAT_HYBRID_V105.md",
    "bytes": 3506,
    "sha256": "49c06c008cd516bfb38614289a6090ed01985945ff13dad0d042ec53f248bbd8"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_HYBRIDE_ALIENS_1986_V102.md",
    "bytes": 7141,
    "sha256": "be6e993a532337f9fa97baa9cc1a36601d59b264de51a8cd2c83ff024fbe7c07"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_HYBRIDE_ALIENS_1986_V103_ADDENDUM.md",
    "bytes": 2758,
    "sha256": "872ccb035001eb7132996568d7f1ac9ee45b1a254917207007e77102ae60832a"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_HYBRID_ALIEN_RESURRECTION_V102.md",
    "bytes": 14132,
    "sha256": "8806ffb3511f89ce42b109dab186a47e0df4138fa6adf66b3dc0298185edab43"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_INTEGRITE_ARENE_V108.md",
    "bytes": 1895,
    "sha256": "fc96633c24229492f31aad545b02db5379b56ddfe2b6106015e98e82e582de29"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_LEVEL_DESIGN_FILM_ACCURATE_V110.md",
    "bytes": 106379,
    "sha256": "4fea83e9a40e0d7049e362b84501f6bed3fb618c1f2359b5a8f31abf4c2504d9"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_LEVEL_DESIGN_PARALLAX_ALIENS_1986_V104.md",
    "bytes": 19358,
    "sha256": "594f6fa8e27e6f5ec71855b0edd5699724f0371f7a9acd75aae730c9344f185e"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_LEVEL_DESIGN_ROOM_BY_ROOM_ALIENS_1986_V105.md",
    "bytes": 17616,
    "sha256": "fe1b8ed0ab153fa2b8af234178544e616a666f79cb11624a8678bee6b5c17d88"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_LEVEL_DESIGN_ULTRA_V109.md",
    "bytes": 115259,
    "sha256": "03d34964ab24f8c737474023209df2414b1f5cef45327d6831e3a179e94bf1e3"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_NAVIGATION_HYBRID_V104.md",
    "bytes": 1621,
    "sha256": "d8a0e5d441e839ebde929e38436f298e979af79a16a37c75c251002cf94178cc"
  },
  {
    "path": "archives/chatgpt-2026-12/CODEX_VISUEL_HYBRID_V103.md",
    "bytes": 3749,
    "sha256": "acf6a18b50ca7bbe33451b2db1f594d65b8e5b9b1ed9ea7d41d097dea6f8e061"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V100.json",
    "bytes": 239795,
    "sha256": "d3dc926aa069765af88a92c3779a2ca9c7d6ad05dce4a39c51a4d6d1c6a5bfc4"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V101.json",
    "bytes": 247410,
    "sha256": "37c2669bba84d1715e1a59a52fa89db9ae5b161b87bcd118b59c8c34af0ea6e3"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V102.json",
    "bytes": 353909,
    "sha256": "cc8553df528ff27ff692d385670c9d117c20988da4c374bbaebddb4e88f8954d"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V104.json",
    "bytes": 375321,
    "sha256": "33e2be1c970358276d8fcf5e4de3a01304707961a2ba64b6143fbb52605b8b38"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V105.json",
    "bytes": 408840,
    "sha256": "32f6f0c74a12c4e76150ec17ebe9892c1e385ee1e6927e2d81ce5de1cbed0d1a"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V89.json",
    "bytes": 25309,
    "sha256": "1c26a2fffd446d4360ba05198cf835537be7380026fc0e808cfdee06d9294498"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V90.json",
    "bytes": 71544,
    "sha256": "3bbc33093e97b1c8402860c193d0891baac7a417c8d6ead5d9026f27cdcc6abe"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V92.json",
    "bytes": 86212,
    "sha256": "b89825a5bdf6afa1315be27f66b7f7a219b4a299f8353e81324a29f9d1552bcd"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V93.json",
    "bytes": 132840,
    "sha256": "289b54109927b9870de52a800369ccab99a04aae05671a76e949a0127d214288"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V94.json",
    "bytes": 148749,
    "sha256": "e25107b8d5b289394748cbc04119209505f31c2c83c7cf73e0e21c60280d115a"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V95.json",
    "bytes": 156738,
    "sha256": "446a057bf2985cb7c1be663037e8f98f5bc721deb45bf172df8307da279f40cb"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V96.json",
    "bytes": 180630,
    "sha256": "17bc0ca110aa740780e104ffda8b9fc92f5969315017a0d68d9c1ddca241b650"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V97.json",
    "bytes": 204629,
    "sha256": "68f110988f6b73c44eb89aed7afdf318727dbb81588f10d3f597da517f17abe5"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V98.json",
    "bytes": 227556,
    "sha256": "5d628798fa6530aaae43c07a5d2fc88108769f85bb10be0dff601b5941d2388d"
  },
  {
    "path": "archives/chatgpt-2026-12/DLC_CONTENT_MANIFEST_V99.json",
    "bytes": 232734,
    "sha256": "5d8a180f5b2c2a69a3879a6b865d4773ca8feab38702dc0da0ed7a257bb2fc98"
  },
  {
    "path": "archives/chatgpt-2026-12/FILM_REFERENCE_MATRIX_V110.json",
    "bytes": 176114,
    "sha256": "5540e503f6d8373ba4803ec0558fa271a82c1ec031ebd973e8db7f59d18cdda6"
  },
  {
    "path": "archives/chatgpt-2026-12/HYBRID_VIEW_MATRIX_V102.json",
    "bytes": 67995,
    "sha256": "ea6c28ec8fb2a70ee46b495249bf8b5ed16edb9290dbd4798f6958e69e35e207"
  },
  {
    "path": "archives/chatgpt-2026-12/HYBRID_VISUAL_MATRIX_V103.json",
    "bytes": 46337,
    "sha256": "c496ab981b5d1576a826d1e0220f709a7f47e6f96dc9116f47a4430de64ae96b"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_10_0.html",
    "bytes": 912113,
    "sha256": "a1b0c34bbeb47610455b01cb06fa63300a31c073fa4836c490e5383d9c5d9b6c"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_2_0.html",
    "bytes": 353044,
    "sha256": "255c481e18abacc514f081dd82c045bd54d9d275712f5e58586f3f01d93c13ff"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_3_0.html",
    "bytes": 463145,
    "sha256": "c47922c6b3d7a07311db0c13a4ed33cdd2b94579df4e9c50d4cab71df290da34"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_5_0.html",
    "bytes": 564417,
    "sha256": "99c451d51a40eb7f0df6d2161479dc754c29d85a37bb778d9cd960697cd5cbed"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_6_0.html",
    "bytes": 576302,
    "sha256": "5c45a0c612ba4413c77940726544a87f8dcc75a74bfbd004aa702a5efe7f4a85"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_7_0.html",
    "bytes": 594762,
    "sha256": "30cc3eb981a4875cc605596d6d49db3a04c2d293b48226c0e463d107cd995751"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_8_0.html",
    "bytes": 612167,
    "sha256": "cd7d5943cb75aad0a81e89b5a1bfc22ce3d3e76ad386542bd39a19a618d9278c"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_COLONIAL_MARINES_0_9_0.html",
    "bytes": 627575,
    "sha256": "44c24e7af39870cb24279e142c18c05789368d9d2d897dbace391f87bf1307ae"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_NOSTROMO_V119.html",
    "bytes": 1091510,
    "sha256": "7a333554ef7b966e8153ec6eb3357ef7f936918097c67a9304698467a9ab86e8"
  },
  {
    "path": "archives/chatgpt-2026-12/JOUER_PROMETHEUS_V12.html",
    "bytes": 603869,
    "sha256": "036afcd73b1e1d2089d9e73f1f136b70a7cd9ffb5b42fc43fa779d1f181a4cde"
  },
  {
    "path": "archives/chatgpt-2026-12/LEVEL_DESIGN_MATRIX_V109.json",
    "bytes": 330615,
    "sha256": "760a7cf087755cadc0f35978beb50234bf55f259f74e9c7c5cd50d94fab4b616"
  },
  {
    "path": "archives/chatgpt-2026-12/MANIFEST_OPENAI_IMAGES_HUB_TANTALUS_V67.json",
    "bytes": 257282,
    "sha256": "5dd267fb5add0eb415b23c4fcdd3299d48815c52a5dbbf87a48f646c81db568e"
  },
  {
    "path": "archives/chatgpt-2026-12/PROMPT_CODEX_REFONTE_HUB_USS_TANTALUS_V67.md",
    "bytes": 7740,
    "sha256": "1352fdbb8911537780eb660a6a7dfd75e58b8d40d3f82bd79a891def5050c748"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_MIRE_NOSTROMO_V88.md",
    "bytes": 2838,
    "sha256": "46c0c747a8d29233afabcbd11d9da70c7c42a3dbfc91a57acba80e4cc67ae525"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT.md",
    "bytes": 1804,
    "sha256": "89d3650e9597c0703e6c3125bc74f4ce9d8e6aa9e3332aa8f80fb0f4c8282199"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V100.md",
    "bytes": 1931,
    "sha256": "19137b99320337049cb08892af89c4243dc2d7f325acbef20e83f449cdbb8893"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V102.md",
    "bytes": 2632,
    "sha256": "0aa1761977888a88b637a27d7f572c2298c1c65efff0c2fc5a7cb41bcb7071ee"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V103.md",
    "bytes": 2259,
    "sha256": "ce7cc2f746b95b0b7efa34bd1120463b2f72644e5d849756c7b29b8771977238"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V104.md",
    "bytes": 1190,
    "sha256": "1e70bfc7ab97db72380e7b23f69d5c498e824f3c126546a6c8a7b924ec83cf0d"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V105.md",
    "bytes": 1423,
    "sha256": "36675b8aa3f88c3ea880f3b2b4ca309bdeae35b8660516d4d4dd7d6ffe9fb33c"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V106.md",
    "bytes": 1779,
    "sha256": "bbfbcf2b31c6067773dfdfba190021bcd646a9702158142d317134b9636066d7"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V107.md",
    "bytes": 1925,
    "sha256": "9eccc7776003723c5d73336086189b31d30ca9b14a50ee6579b72c91dbe60a2b"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V108.md",
    "bytes": 1208,
    "sha256": "7b727945839d2f6218c65ebc6dfe18856ecb6f327fcdeff7f36a04633cb40eb4"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V109.md",
    "bytes": 2259,
    "sha256": "21dcb2a8baaf7a3ea7da96cdc57512579076d42895064096db48ea2bd293e7d9"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V110.md",
    "bytes": 2467,
    "sha256": "46e5601a0b924e2d26bb23e6f02a7ea59d1f565611559dbd9dae1ef497b6f95b"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V92.md",
    "bytes": 1689,
    "sha256": "70b202578e1e29e5e93bd198337b5bd6bfdbe73c0d0ca31ad1463b1f9c75c594"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V93.md",
    "bytes": 2467,
    "sha256": "1bd99aaeca07a663608f4bdcc93c02c5083e5792220b1309b153212c7debb539"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V94.md",
    "bytes": 2533,
    "sha256": "d2b03f25c65c4fffc67ec82c7e78501997aad7d918d59b4200253fcf186d7bdd"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V95.md",
    "bytes": 2663,
    "sha256": "3fabb56f635b9d7b50a5dd248225488f7d6490cf55b23f23ad748786cadb933f"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V96.md",
    "bytes": 2010,
    "sha256": "2707b5128d9a3313f4061abac48139a789af90a5df01cce797ecec618b447e6e"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V97.md",
    "bytes": 2507,
    "sha256": "d26a2c5eb34476135c3326680f81afaa3ce4a72116a8555d062fddffd3519686"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V98.md",
    "bytes": 1095,
    "sha256": "ac5248a9a1b1e400558c8a3b4a5940dcddc19003a623326b8e6545c3cfaeb843"
  },
  {
    "path": "archives/chatgpt-2026-12/QA_REPORT_V99.md",
    "bytes": 2616,
    "sha256": "1e4fae6a64e0ad024007464f05fc52b8be6c39799ad675ba7cec8cc615c88642"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_ILLUSTRE_CAPTURES_V101.html",
    "bytes": 1774,
    "sha256": "e80c07ce7211a02d0925572d2ea4c2b7e468ca2aa42ea2862abd1e077034b362"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_ILLUSTRE_CAPTURES_V98.html",
    "bytes": 868973,
    "sha256": "56942e68840f8c21fe13e99baced103048632a931415fe4ec82cebc6229cae3a"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_ILLUSTRE_CAPTURES_V99.html",
    "bytes": 1079607,
    "sha256": "6ca7321ad99127beb0d92a45ea8a95663e3eaf83d853131c48a0503d05b95d70"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_ILLUSTRE_V103.md",
    "bytes": 2200,
    "sha256": "acae6c5494d71e782b5772ee8b4e7da9857102e19e3a62e6308e19538786cd06"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_ILLUSTRE_V104.md",
    "bytes": 2849,
    "sha256": "ee15ad845b632dd80dc2d68a8dcc3f391872854df6acca76355ecdd84f70c3f4"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_ILLUSTRE_V105.md",
    "bytes": 1574,
    "sha256": "2628d8346bc4fb4d9c758b829412a103205a949aca3b93427eaeda29b8447824"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V101.md",
    "bytes": 597,
    "sha256": "2b35d45891e55d15ff9bc4f58e3a64eaf8b7dc4a59962699db03ca08bda7bf9f"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V93.md",
    "bytes": 3644,
    "sha256": "6b0fd6dbf589bc91b59e6d0f4fabb4e570ff4f5cc2fd21d0f2aa675582e0278c"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V94.md",
    "bytes": 2957,
    "sha256": "50d3a6c5eac8bda526de435b7bc86edb512c85fb8c89442f58b606a70294b466"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V95.md",
    "bytes": 1803,
    "sha256": "8f5eddb95833a6e2552d039ddfa0a0bdbe548eda278f9179a0006d98e92a6d4d"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V96.md",
    "bytes": 2567,
    "sha256": "36b53e5cc3331918bac298cf100c2491e8718f875b90079e00e1bf7c02ffd6e1"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V97.md",
    "bytes": 1497,
    "sha256": "b14b791641aecceb227def82570659955bfa2a0fa0e11e134e1223408d27ee2c"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V98.md",
    "bytes": 882,
    "sha256": "cde3e9efb6b3b6fb00e86d7fbeaa33fce01dd5573bc8f744a79a369c80ab057a"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_INTEGRATION_PRODUCTION_V99.md",
    "bytes": 1243,
    "sha256": "2d955276c9bb138ce197d40d67eb8547cd430ebe1ec7f702a809da93962ddf70"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V101.md",
    "bytes": 1390,
    "sha256": "db31af60a686cdeca887725da858c1018a130aea319b8518d6dae9de7226143c"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V88.md",
    "bytes": 2659,
    "sha256": "a9141ffcabed08cef1ea3cc55e1efdf04c354880eb626d4bec02b45b9828ef47"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V89.md",
    "bytes": 5590,
    "sha256": "9ec5cc42002757e4541232807480105b49556db33c4d15e10e7e9cfef4eb5e94"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V90.md",
    "bytes": 4987,
    "sha256": "95f50d2950becd8e89eecdc013779645d3e5266cdc73b1213644cdebd1323999"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V91.md",
    "bytes": 4067,
    "sha256": "1264a72dc4b5775ae321469eeeac49ba2882c27bd15dc54169ea31babbe378d0"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V92.md",
    "bytes": 2605,
    "sha256": "2fafef0d85f7c2b5ec85a87ea7f9c8272bd79e34f76199be4ed66dd9f254a63f"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V93.md",
    "bytes": 2441,
    "sha256": "732a3b9ca820ffb56ef7dbde72149b5b9a3f834bb82ce3e0887c46864e80eb9e"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V94.md",
    "bytes": 3510,
    "sha256": "d72b39b0f79bba02c742a8fa8629504ecbb9571c6b9e5786503118f7e444fbc3"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V95.md",
    "bytes": 2760,
    "sha256": "1ea800be83fca7423040027d2882b52a027130fe8a722876f62ee26c7ee3f205"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V96.md",
    "bytes": 3586,
    "sha256": "09955f16e691763ede4a79ac04aeb5a6e939e838770e67c012c00f1f4c10580d"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V97.md",
    "bytes": 2879,
    "sha256": "6f70251c36a5f91e2e3f235a7f82169a72d423781e39385408f1f26fa8edfd1e"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V98.md",
    "bytes": 2133,
    "sha256": "c577b9d3537b8c0f562075b1a538edd3dbd1b87385c8c8d1e8e6df5f3212ff87"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_QA_V99.md",
    "bytes": 2176,
    "sha256": "309e414bea219f953c05ad2358e57c787e478d1cf39a86ee1a4cdd589856c78d"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V103.md",
    "bytes": 3980,
    "sha256": "737b27d7bade4084bd87606c578cb1a05305963447d5e8758100320fa3b48b09"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V104.md",
    "bytes": 2583,
    "sha256": "c4f8ddba75c222793f69c04a6fbbb6a53358e9995f4f1906e771a4a9571d1304"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V105.md",
    "bytes": 2757,
    "sha256": "cb1b81ba69f67759ec2ca3cc4f312eafdac83b2434e0c0a21d563e86fd0aa851"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V106.md",
    "bytes": 2528,
    "sha256": "05d80aac612c83a6a540351d41d30445d7d82978e9589e069710c8021acc8c2c"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V107.md",
    "bytes": 2037,
    "sha256": "b38b20831049321e454ee17567b7dc7a1d2b89340d2375f7676a506c6217282f"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V108.md",
    "bytes": 1665,
    "sha256": "c36f4e339257d80f6c974730be91ef3e0108ae70e2b64ba5e65414a2c21ec1a9"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V109.md",
    "bytes": 2393,
    "sha256": "c4349a98af921af71e755f8fbdac519ff9c2bf9976bea236de734c8910b77eda"
  },
  {
    "path": "archives/chatgpt-2026-12/RAPPORT_VISUEL_V110.md",
    "bytes": 8242,
    "sha256": "77b03a24004b9b9bfe56db969cff5fd4fe37d0f162bc179c2c5eee6a40017369"
  },
  {
    "path": "archives/chatgpt-2026-12/README(8).md",
    "bytes": 4887,
    "sha256": "b06dabf64da08d68cbddacea93e201e19c72f1c167986e5f95f03f96c317cdba"
  },
  {
    "path": "archives/chatgpt-2026-12/README(9).md",
    "bytes": 486,
    "sha256": "f8b5dfbaf2337e3a14ecc66ed5e075716040822408f2187452a869203196eb54"
  },
  {
    "path": "archives/chatgpt-2026-12/README_MIRE004_DIRECTIONAL_ASSET_SLOTS_V105.md",
    "bytes": 1336,
    "sha256": "33fba43430e60b07a7dfb1001ac1c8827ae1ea6aeba67c6c601efab9cae9f806"
  },
  {
    "path": "archives/chatgpt-2026-12/README_MIRE004_HYBRID_ASSET_SLOTS_V102.md",
    "bytes": 1278,
    "sha256": "aca9758479e55760cfdafa30a5a4e0968cf32a78239e09f7dff1ad1b0e046a39"
  },
  {
    "path": "archives/chatgpt-2026-12/README_MIRE004_INTEGRITY_ASSET_SLOTS_V108.md",
    "bytes": 642,
    "sha256": "4630b4bb75df1abb70bcf8f51d0423f8d61eca8be57001e02ee3a57f2ee48e0a"
  },
  {
    "path": "archives/chatgpt-2026-12/README_MIRE004_LEVEL_DESIGN_ASSET_SLOTS_V109.md",
    "bytes": 2140,
    "sha256": "7446101f89448d09108eb9135e2d258df323bb7fa512cb0c20b45310a0f52221"
  },
  {
    "path": "archives/chatgpt-2026-12/README_MIRE004_RESILIENCE_ASSET_SLOTS_V107.md",
    "bytes": 833,
    "sha256": "cecbf4d315386e60aa2792db1c40523fa9154d8611fc0a1f94d15f33cc7d46c9"
  },
  {
    "path": "archives/chatgpt-2026-12/README_MIRE_NOSTROMO_V88.md",
    "bytes": 4041,
    "sha256": "931bb9cdf9aa8cdce44086fe091aafc058629a3b19530cebf090d583ae99c55a"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V100.md",
    "bytes": 3404,
    "sha256": "58fa9788326d579516220a29118e08d916884086b679f338a45d50a90ade2e13"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V102.md",
    "bytes": 2793,
    "sha256": "ca8643473f0d8bda04ae97854302919cc67f2144c0cb804ea9e73f72d354d5d4"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V103.md",
    "bytes": 1015,
    "sha256": "da185d1de998ea50723c3876c65c04cdce6c3fbe2231a0ebf841d535be8ea63b"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V104.md",
    "bytes": 1543,
    "sha256": "8ede7ac74bee3b687ba1e235933fa82fa6cfff4412c3036a633d1f965598fa6b"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V105.md",
    "bytes": 815,
    "sha256": "7991fedb578c8de8fbbe6708d926d8ba9146fdd4af83a4044b888738afab33ac"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V106.md",
    "bytes": 816,
    "sha256": "d8d2347633848e591123e4ffab664b83be71a221879cee7c38721612fc2b55fd"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V107.md",
    "bytes": 835,
    "sha256": "e80b1a607a696cece7b2ef3b2411af9c4b12364394a8fa2919fcb7176dcbcb0a"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V108.md",
    "bytes": 1169,
    "sha256": "9c2943a14122336d3f7e7bbfbf51a84285f42de1f9a0225ebadec92e86e48304"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V109.md",
    "bytes": 2492,
    "sha256": "1408133e085cfcb12bf794b16bea2d4de50b2fa6c804fb3c12667c41e1cb27ba"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V110.md",
    "bytes": 3528,
    "sha256": "2ec2576f8c1cdadf88354be2639a53bc5494920309d5b506f9dc3ecae25ad2ca"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V95.md",
    "bytes": 2612,
    "sha256": "96c422164b96a9b29bb8a1f9f0e0a7b9bd8df8b0f5ec3efa1d7255b8bcd29424"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V96.md",
    "bytes": 2908,
    "sha256": "9fd4d3e6f63849e629d511d1dfddef1858ff2c1d615a3648e9375ff20376e7f7"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V97.md",
    "bytes": 3620,
    "sha256": "8f8b0cf597f81f79fb79fce58c3fd893da7ac5f3afc2d729dd15f2e68d939d63"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V98.md",
    "bytes": 2327,
    "sha256": "62401c3245106d0cb7c6728542c704d26770c3d15a3903fa8efe96322f9f09ef"
  },
  {
    "path": "archives/chatgpt-2026-12/README_V99.md",
    "bytes": 2784,
    "sha256": "69cde039f5066091ba2f71fdec96f97a730d3f400c3f1df014a11bfc66c95267"
  },
  {
    "path": "archives/chatgpt-2026-12/aliens-1986-v104.css",
    "bytes": 19904,
    "sha256": "61574b66d17fc2fc28c883f08f5660778f952822cf4b1ada46983618cf07db90"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v100.json",
    "bytes": 5038,
    "sha256": "75246090a738b6df023d0c6e36269d2d47d4c562b099fffe4e7458a46670b382"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v102.json",
    "bytes": 6252,
    "sha256": "fe78cb337b5185b342dcb5f0564669739043f62473b71f729c40b287868670c3"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v103.json",
    "bytes": 25984,
    "sha256": "1841d3701cff6bdcd823f086990287e5f6ac76668610b44647d1ad65f36e1c94"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v104.json",
    "bytes": 30814,
    "sha256": "8a6957b21c71103ab921019ad1eac443013c9a06eadd5e633adbacae0df1378c"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v105.json",
    "bytes": 34903,
    "sha256": "6be957ce564f546a4e20fd857a250c4ca3a2ef4391546616ca1a69bdb44a4332"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v106.json",
    "bytes": 35454,
    "sha256": "7b14e093496c43ecbf143d08849f549ac162ea4e2d417c38a6c1d172d8a7d700"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v107.json",
    "bytes": 40113,
    "sha256": "efefb70efca37cdd616ffcb980b44c4eaf67911954849bd892490a21291b7b57"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v108.json",
    "bytes": 44282,
    "sha256": "33e235ae4f2dfe7b6cd25c157970e78cb8f13d898db81310174b9f632cd705db"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v109.json",
    "bytes": 49577,
    "sha256": "4872d80885a0558ff50a2ec225801d2d9bec31ed240f75b2c69df9a3b94e8181"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v97.json",
    "bytes": 3797,
    "sha256": "0eea57e1ec8206c76734c4b56b4c082e81c6d4d6298c266fa7ff85a6ada9c502"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v98.json",
    "bytes": 1622,
    "sha256": "f27f3e103b7505b5ad512bace01ab2ec071ae6c601091c7b71f1b530c2f97205"
  },
  {
    "path": "archives/chatgpt-2026-12/manifest-v99.json",
    "bytes": 1969,
    "sha256": "8fccd93e347c9fe6e2da06e9b634f88d23a8e09ce49666bdadc189b3a6766525"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-install-v91.json",
    "bytes": 627,
    "sha256": "ab9d04746fc1ae3e44f187b7670fc7b766d169a528baee3b583d149ae6ccf341"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-install-v92.json",
    "bytes": 739,
    "sha256": "347fd9f12c4832c9e0f9d1e9e70f41876d9cbe4d8a063b96305a3825039b0918"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-install-v93.json",
    "bytes": 729,
    "sha256": "9d4416d6becdf0a84f1804ecca8aa9d370d6a8fc516eb0d232184a043c303f47"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-install-v94.json",
    "bytes": 735,
    "sha256": "d5e0b137f2c0db613cc65b6716e8d76d444cbfecd09164628a95e90ce272e15b"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-install-v95.json",
    "bytes": 741,
    "sha256": "bdf269d2b6f0986baa645500367fb70d86e789ac46f64a5b60abe13b696b8f5e"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-install-v96.json",
    "bytes": 804,
    "sha256": "edb287ed2ace311a1278d6d55b7c6ae4f1da87b8944488cdcb0928a82599b6c2"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-install-v97.json",
    "bytes": 833,
    "sha256": "570a00de8fbd54320a661979c8e7c267e99ababfb1aaa8d8c26a6f33bfa27065"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v101.json",
    "bytes": 2118,
    "sha256": "94b7868435c4d6b1fbbbd170c51d13920d8d8e1b4684697cc264e9398b0b9ef1"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v91.json",
    "bytes": 917,
    "sha256": "a70dfb24ca36299cbea11e8027ce49b16aa254d0f3cfaf58ffa3cb7de27aa899"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v92.json",
    "bytes": 1159,
    "sha256": "f5e50d38e52a85d436b97e54b053be969d6019c116dd5b034cd95a2539d0ba78"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v93.json",
    "bytes": 1028,
    "sha256": "3138249a2eb05c1902a56ecd47fa61d615a2a1b0008f470fe3572fe2b2bc2f09"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v94.json",
    "bytes": 1241,
    "sha256": "8333fd5d816f05bbb735c82693e473aefd59f11f01823581176b15c9cbdc59ce"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v95.json",
    "bytes": 1479,
    "sha256": "7426090c206f4c44d75d8f021553e39dbc62dca6d035aa8b9852cf8ed80814e5"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v96.json",
    "bytes": 1107,
    "sha256": "12b886a8625d9b690a636b61d62615620697cd95c0aa7d1f94d72223e9a953e0"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-last-v97.json",
    "bytes": 954,
    "sha256": "8a32ded845cf4ebb29655a3ecbd6e8e5e5f7581e8af17b90ff252423266eb828"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v101.json",
    "bytes": 1601,
    "sha256": "aa6c7586d9b9ced9ec5e065b420e486f8faba0516c68fb70a0d021826fe387e8"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v91.json",
    "bytes": 157,
    "sha256": "9c55a2a0c56b518f0af1f1d6b62194794081e9efe8c7ccd7a6a89f565d05d226"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v92.json",
    "bytes": 227,
    "sha256": "5bce60632f369d00d7ce024457a56e8ea7c6745e57e18b13d2c6851f5409dfac"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v93.json",
    "bytes": 273,
    "sha256": "4fc35586b5edf0f80cdbbcb7d8d97b4bf815adef1dce818c601d6e24d17219e6"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v94.json",
    "bytes": 228,
    "sha256": "247682ff7fe0337f07cc8e4a792c4cbb5e30db951ed9fdcc320ba7526ce9a029"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v95.json",
    "bytes": 228,
    "sha256": "8b0112ba3a57b1e5609af863602b80bd736cde8eddc4c0aff6c3f5ab802d9b68"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v96.json",
    "bytes": 227,
    "sha256": "3324909d09098b921fdfebc08f01ef8318cbe7d7cb31cb78fa0767997eb22e90"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-physical-v97.json",
    "bytes": 326,
    "sha256": "b27248909187d678e359e006bca1b1c900e8c259018456090e491e366534cf53"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-regression-v88-v95-summary.json",
    "bytes": 2151,
    "sha256": "f12e0a7c13e8d6b1fd32ee1c284ae6e61d3ea613e6cb9aaca366b7f4820781b7"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-regression-v88-v96-summary.json",
    "bytes": 3596,
    "sha256": "288def8b84666998ebae19efb9e85f76b6a7d82c6727936640ec81d00e391486"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-regression-v88-v97-summary.json",
    "bytes": 4762,
    "sha256": "a55478a9ac7d547824916061b2d57b0f4d1100701d769bc3697e61479258c182"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-regression-v88-v98-summary.json",
    "bytes": 1809,
    "sha256": "faa126451d77743c258c7d2c893cd5a4049486578530ceb0bd68b095ee074791"
  },
  {
    "path": "archives/chatgpt-2026-12/qa-regression-v88-v99-summary.json",
    "bytes": 215,
    "sha256": "55221fda7da5ba6e4724c65b7ec033d4e692cafa831e1cc3ce85062723693a99"
  }
].map(row => Object.freeze(row)));
const files = new Map(CHATGPT_ARCHIVE_FILES_20261202.map(row => [row.path, row]));
const directories = new Set();
for (const { path } of CHATGPT_ARCHIVE_FILES_20261202) {
  const segments = path.split('/');
  for (let index = 2; index < segments.length; index++) directories.add(segments.slice(0, index).join('/'));
}
const inRoot = path => CHATGPT_ARCHIVE_ROOTS_20261202.some(root => path === root || path.startsWith(root + '/'));

export const CHATGPT_ARCHIVE_TOOLING_20261202 = Object.freeze([
  'scripts/public-chatgpt-archive-admissions-20261202.mjs',
  'scripts/verify-chatgpt-archive-admissions-20261202.mjs',
]);

/** null outside the archive root; otherwise an exact, source-only decision. */
export function publicChatgptArchivePathAdmission20261202(path, { directory = false, built = false } = {}) {
  if (CHATGPT_ARCHIVE_TOOLING_20261202.includes(path)) return !directory && !built;
  if (typeof path !== 'string' || !inRoot(path)) return null;
  if (built) return false;
  return directory ? directories.has(path) : files.has(path);
}

export function chatgptArchiveFile20261202(path) {
  return files.get(path) || null;
}

/** Source: every pinned file has its exact bytes and no member is added.
 * Built: none of the archive root is present. */
export async function verifyChatgptArchive20261202(root, { built = false } = {}) {
  const base = resolve(root);
  if (built) {
    for (const top of CHATGPT_ARCHIVE_ROOTS_20261202) {
      try { await lstat(join(base, top)); }
      catch (error) { if (error?.code === 'ENOENT') continue; throw error; }
      throw new Error('ChatGPT December archive must not be present in a built distribution: ' + top);
    }
    return { ok: true, built: true, files: 0 };
  }
  const seen = new Set();
  async function walk(relative) {
    let entries;
    try { entries = await readdir(join(base, relative), { withFileTypes: true }); }
    catch (error) { if (error?.code === 'ENOENT') return; throw error; }
    for (const entry of entries) {
      const path = relative + '/' + entry.name;
      // PR #90 workshop subtree: verified by its own exact admission.
      if (path === 'archives/chatgpt-2026-12/atelier-octobre') continue;
      assert.equal(entry.isSymbolicLink(), false, 'ChatGPT December archive symlink: ' + path);
      if (entry.isDirectory()) {
        assert.ok(directories.has(path), 'Unapproved ChatGPT December archive directory: ' + path);
        await walk(path); continue;
      }
      const expected = files.get(path);
      assert.ok(expected && entry.isFile(), 'Unapproved ChatGPT December archive member: ' + path);
      const bytes = await readFile(join(base, path));
      assert.equal(bytes.length, expected.bytes, 'Changed ChatGPT December archive size: ' + path);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected.sha256, 'Changed ChatGPT December archive bytes: ' + path);
      seen.add(path);
    }
  }
  for (const top of CHATGPT_ARCHIVE_ROOTS_20261202) await walk(top);
  for (const path of files.keys()) assert.ok(seen.has(path), 'Missing ChatGPT December archive member: ' + path);
  return { ok: true, built: false, files: seen.size };
}

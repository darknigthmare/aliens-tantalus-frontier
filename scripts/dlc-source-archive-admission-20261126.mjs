/** Source-only recovery from PR #73 and its historical continuation.
 * The 207 independent pins are carried verbatim from the original release
 * verifier; the other 140 remain in the original historical inventory module.
 * No runtime registration or private-text exception is granted here.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { HISTORICAL_ARCHIVE_FILES_20261126 } from './historical-archive-admissions-20261126.mjs';

export const DLC_ARCHIVE_FILES_20261126 = Object.freeze(Object.fromEntries(
  Object.entries({
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/README_V12.md": {
    "bytes": 989,
    "sha256": "06df53524a7ba010964866e4b1951b49b0e60ea01817be631a1988938826c2bc"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/src/dlc-prometheus/content.json": {
    "bytes": 272928,
    "sha256": "ff12e36d3c9cc347724dbfdd4a56dd76f998780077b651d4156ff6c5060e41c3"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/LICENSE_NOTICE.md": {
    "bytes": 619,
    "sha256": "03b3c02d5f1f6777dbd3faed36932b36b67b5091d025f574f962b6f205b83706"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/CODEX_PROMETHEUS_V12.md": {
    "bytes": 12598,
    "sha256": "a44a6f704ad2204d0c5aca6213c8674f847c6166c8448c15886ada57a86b3d09"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v8/README_V8.md": {
    "bytes": 5035,
    "sha256": "c86167f6075e355899a736d1efe68841365f103a8bed1f3f164ce34034f62f12"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v4/README.md": {
    "bytes": 8027,
    "sha256": "7d2bfd757ab119ca1db3539f29ade637c9fd1b69d483db6850946611b459f665"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v4/CODEX_PROMETHEUS_V4.md": {
    "bytes": 128357,
    "sha256": "3ca54ca793fb50546f11763cae9bad159ef6d25dc65a5953d057e3bacb909fe3"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v5/README_V5.md": {
    "bytes": 6937,
    "sha256": "4c294d23041a22f969410e274dbc012b14c95bfd54b8b8fbcfde13c2fb5dd4fb"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/development/README.md": {
    "bytes": 168,
    "sha256": "38682fa2277683e76b5ecf62ff1e401231f0401c2752d9c99271949f9799ef26"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/development/v6/README.md": {
    "bytes": 317,
    "sha256": "f0d8557b95cb0ca645a1ddca5d0681f5ea5e49fb9fa8c99dd29044ee18f087a0"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v1/content.json": {
    "bytes": 88163,
    "sha256": "1d715b1b0cf77f96a193b17d6576cb919c07e21208f7490562b64462a3c25c89"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v1/README.md": {
    "bytes": 4398,
    "sha256": "1948445911c228645bba449a8077b8d2eaa761d075756fe52a1fe84430363927"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v3/README.md": {
    "bytes": 8542,
    "sha256": "eadad6501572b8465536fc223cc62287afa32f20c4dd257cc6ea436151135a8c"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v3/CODEX_PROMETHEUS_V3.md": {
    "bytes": 111097,
    "sha256": "8308d5faf9b3d430ff3cc6b122b236233b5a0108ce11de24c5ac4b5dac4bd854"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v2/README.md": {
    "bytes": 5936,
    "sha256": "c97e91bda492d8d6fd8264b3b7b446496b2aa10ec72f77f0d83053ed96faf835"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/history/v2/CODEX_PROMETHEUS_V2.md": {
    "bytes": 79559,
    "sha256": "1d520d8e98f06a3cba769c5a3a9996478f0c88658fd336b100ddcca83e37b8e6"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/RULES_V12.json": {
    "bytes": 51039,
    "sha256": "3904ab798b6cd3c15edf582bf2d956e9e20f9f3874afa39e4909d3621b8ac369"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/PORTAL_CLEARANCE_CHANGES.json": {
    "bytes": 937,
    "sha256": "682dacd63901579aba1053beb0fb97c0f52cca133b07a664a28358fd6bd4d83f"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/REFERENCE_MATRIX_V11.json": {
    "bytes": 78015,
    "sha256": "ceeda78894fbc1e3306fff2351a309dcf3ea5ea189e8659085447dce3633175e"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/RULES_V11.json": {
    "bytes": 47835,
    "sha256": "8360b79cb6db00f7a049f60d428b85ee3eed4c2dc987145b8fc9a1e97992e848"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/QA_SUMMARY_V12.json": {
    "bytes": 1097,
    "sha256": "6ae0948b98542765e923be34a1ad069bfbf1d697c9945fc953cfa26fc5142e5a"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/rules-v10.json": {
    "bytes": 44237,
    "sha256": "618924016a252946a454784b8220cf4cdb565a8d079f9310c8addc7bce11fb05"
  },
  "archives/dlc-source-recovery-20261126/prometheus/documents/PROMETHEUS_DLC_V12/docs/QA_SUMMARY_V11.json": {
    "bytes": 2797,
    "sha256": "5e55e26f5f1a7848f1d165330142319200d7852551256c1adbbb0a73b246bae3"
  },
  "archives/dlc-source-recovery-20261126/prometheus/parts/ALIENS_TANTALUS_DLC_PROMETHEUS_V12.zip.part-000": {
    "bytes": 10485760,
    "sha256": "bc7e9b94ae4bb2473153b686f16cc3525d1088f60c1b847fa7d7233f6ce5058f"
  },
  "archives/dlc-source-recovery-20261126/prometheus/parts/ALIENS_TANTALUS_DLC_PROMETHEUS_V12.zip.part-001": {
    "bytes": 4193236,
    "sha256": "96b9844af6a686ff87fcf4b2e079acc72fad5df4db586f9e1e9ef79e62eb7837"
  },
  "archives/dlc-source-recovery-20261126/prometheus/MANIFEST.json": {
    "bytes": 3721,
    "sha256": "948601cdaa13477c56fdb2b73ccde4f519126e9b6d22b348e123db6e02d41960"
  },
  "archives/dlc-source-recovery-20261126/prometheus/ZIP_CONTENTS.json": {
    "bytes": 82062,
    "sha256": "87756786283188684d0b95f5ed3c77917033f8a197ed90e7b214295144a106b1"
  },
  "archives/dlc-source-recovery-20261126/prometheus/IMAGE_CANDIDATES.json": {
    "bytes": 3015,
    "sha256": "fce2d1dbeecd8fef53c489210cd88869a37c15b38a44e6d60a4ab4875977929d"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/NOTICE_ASSETS.md": {
    "bytes": 1223,
    "sha256": "df56d70d2854a21d09441bd5349131329555445fc1c9b80445f0544add0e8914"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/README.md": {
    "bytes": 10326,
    "sha256": "1e871502a39370c38c6f2f928ecdb30ed2a782b6cace43b7ca327122fd5150bb"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/audio-incarnation/manifest.json": {
    "bytes": 3708,
    "sha256": "cadce3b3f831697a0aaec070c7f8c87298fd51f241a740621d809f57e271dbe7"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/concordance/manifest.json": {
    "bytes": 1307,
    "sha256": "a8e0b03bbbd789e337cafb90a96e11e55c26603dc77e56e969f8dfb7a4377719"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/assets/incarnation/manifest.json": {
    "bytes": 14918,
    "sha256": "bfe61685f9590375b9633b56e6ec6f088dd08999092a3409ff639bd19e5b2506"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/BASE_PROVENANCE.json": {
    "bytes": 183,
    "sha256": "1773ae6935eb92ff43d3d0f2907cd500f62d19805d1979c996e2a81eef791bb7"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/BASE_PROVENANCE_V18.json": {
    "bytes": 272,
    "sha256": "4093f48f52622744cd6d4dfb7723e65a70e386e3ffedc1fde27d7409e85e071f"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/BASE_PROVENANCE_V19.json": {
    "bytes": 494,
    "sha256": "bfb66486b1ad8c2ff3a50354d8263877a82eadca6a69f2a4949664f455abf696"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/CAMPAGNE_ET_DIALOGUES_V20.md": {
    "bytes": 32879,
    "sha256": "faf2bdbf12edf0714638bc41aaa50baa096fdfe7a1f1670cc0207e7e7cfa49c1"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/REGISTRE_CONCORDANCE_V19.json": {
    "bytes": 69730,
    "sha256": "6372bbf7f264d4f5ae74c0cc4baca5963cfaffe0e980624b3b554624709ed053"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/REGISTRE_CONVERGENCES_V20.json": {
    "bytes": 56841,
    "sha256": "f9b63e7bd71b9709f2289d04d42d86e7ccd9f50bd63584d47c9a8bc65ad72e78"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V14.json": {
    "bytes": 849217,
    "sha256": "61ae8674c5dcb2ab37a1b625d307498d6f362e841b909b8d989838fb15c5ba38"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V15.json": {
    "bytes": 852569,
    "sha256": "55705b47349a2242f1ed4ca50cb2b31f2f2039962f2bf15db2724e6c3846ea8a"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V17.json": {
    "bytes": 858296,
    "sha256": "f4ef7105a5f67f751b46dfcf651895da54dcedbcfedc9f921c91c22c0d38fcf9"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V18.json": {
    "bytes": 859513,
    "sha256": "37e68e67a6d4328fef6f368acf7bb0bbeffbc0e0d1540c37030c8f80669f5862"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V19.json": {
    "bytes": 946602,
    "sha256": "e76e2a33f9dad1aa223b5e840fd37af91b25e24339677b35fd1daf2b3fa8066c"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/ROMULUS_MANIFEST_V20.json": {
    "bytes": 953955,
    "sha256": "c8895a44dfcaef960d7597c3337daa68631f9eb9c6d9238f41de07defe7b4bb4"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/SOURCES_V14.json": {
    "bytes": 17287,
    "sha256": "2d480e9dce9a1c3622c9ea7cb8e8fdc71951b5b06bba59f86f24d1b0a29f9e45"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/SOURCES_V18.json": {
    "bytes": 1710,
    "sha256": "152bbb23fc1b5de7d6cc05622384231cd86c384b78633eeddd03e6b418accdb7"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v13/ROMULUS_MANIFEST_V13.json": {
    "bytes": 846497,
    "sha256": "d623cb564fe3b7aa4b1aeb8ea073e50c5a9c8f650c6d93e177b61ac05b1d0ee2"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v13/SOURCES_V13.json": {
    "bytes": 18225,
    "sha256": "83611a5485c826c368498317917fb78cec358935a4b6ea9d67147f1e3f92fbb8"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v15/SOURCES_V15.json": {
    "bytes": 18989,
    "sha256": "55805a6ccca94270733f501205ad16aed58f5977842541310b759e9d3dbf0312"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/ROMULUS_MANIFEST_V16.json": {
    "bytes": 856771,
    "sha256": "a8f6edf85ff5f55dca46b448e1175ea6e52a989ca51643910323592d874da772"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/SOURCES_V16.json": {
    "bytes": 2244,
    "sha256": "9eff56613b53d984ceb04a8a7ed4c24ddbe4263ae435e22f57a938369239b0d9"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/ASSET_CONTINUITY_V16.json": {
    "bytes": 29037,
    "sha256": "82cafdff2de4c87ec2c74c3bbc272953abb62d2e36a951c7615fc2827f7e9143"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/CAPTURES_V16.json": {
    "bytes": 110949,
    "sha256": "34176bc381afe54d44ea519a980c922d101eddaca32cf5f18d358630059e7521"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/PDF_LAYOUT_V16.json": {
    "bytes": 757,
    "sha256": "5e57c27001a3049bdd350a9cd88372abccbaeda4511d133bf1cc6a8b83a6b41d"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v16/qa/TEST_SCHEMA_CHANGES_V16.json": {
    "bytes": 64882,
    "sha256": "3ef3b516e9be3cd083e5938b82f7b6e97da5d920cce514a89422199345f8bb4a"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v17/BASE_PROVENANCE_V17.json": {
    "bytes": 183,
    "sha256": "1773ae6935eb92ff43d3d0f2907cd500f62d19805d1979c996e2a81eef791bb7"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/docs/historique_v17/SOURCES_V17.json": {
    "bytes": 1775,
    "sha256": "bc39ad7bb1b436baff903531cfc3047438132c7d1d8ddd5a09f6a12f46d4149f"
  },
  "archives/dlc-source-recovery-20261126/romulus/documents/ALIEN_ROMULUS_CONVERGENCES_v0.20/qa/fixtures/v13/manifest.json": {
    "bytes": 846497,
    "sha256": "d623cb564fe3b7aa4b1aeb8ea073e50c5a9c8f650c6d93e177b61ac05b1d0ee2"
  },
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-000": {
    "bytes": 10485760,
    "sha256": "2b6293abcbbddba97c0ac5c885ccf42604e61fdd25e67c32dcb5e19859f50685"
  },
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-001": {
    "bytes": 10485760,
    "sha256": "e523bae96cc211de9ce20cd800c632d8dd335c22137ebee1230d59c98edd3639"
  },
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-002": {
    "bytes": 10485760,
    "sha256": "bc0c4a85087db25d86d837e0d437326a40083a5a45e929898a612c7ba506836b"
  },
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-003": {
    "bytes": 10485760,
    "sha256": "bf4932363772ce077d7b4e41d45d9cf99e95be9695bb98c7177b0952e85e7f7b"
  },
  "archives/dlc-source-recovery-20261126/romulus/parts/ALIEN_ROMULUS_CONVERGENCES_v0.20.zip.part-004": {
    "bytes": 5406159,
    "sha256": "6e04525c92f8b66b200cc9eaa9d2835c3f26b383b9f9421044eb0ecd07b18519"
  },
  "archives/dlc-source-recovery-20261126/romulus/MANIFEST.json": {
    "bytes": 6095,
    "sha256": "2de32cada778a17bc63f3745df36ef6bc3c2382a5d99b8103945ebbd2ebbb58b"
  },
  "archives/dlc-source-recovery-20261126/romulus/ZIP_CONTENTS.json": {
    "bytes": 120331,
    "sha256": "45ff0b1f423f82c7c811ee79b83b7950bc0dff41742865ad36a6646d50440950"
  },
  "archives/dlc-source-recovery-20261126/romulus/IMAGE_CANDIDATES.json": {
    "bytes": 19865,
    "sha256": "eb2394af524d1211957ff39472112848c389f437d10a470bf597f2c980c3c9c5"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/CHANGELOG.md": {
    "bytes": 9173,
    "sha256": "a3a87c3db941362b6ad9f862f4c4b4390a018130f604ba84fe58f417d8fdaca1"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/README_FR.md": {
    "bytes": 9204,
    "sha256": "2d5f06c8d8dc12dcce4827d77dfffe59e64a2c61c3bbc5518eed08d8cebcc3b4"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/docs/CODEX_ISOLATION.md": {
    "bytes": 281,
    "sha256": "4302a8d97fd2eeb9adfd88e03c8be2c8be3b311f77b631acfe2740d5c5fafda5"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/docs/METRIQUES.json": {
    "bytes": 499,
    "sha256": "b7bc3f53673b7fc25aa7e3d25c1f0dc8bf557fdcc6c38505f9755a3396e66436"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/docs/QA_RESUME.md": {
    "bytes": 670,
    "sha256": "f9f6d45a79962c4d4cb2269cbf7d4bc15db396d6b3f280454e671d7d646f24d1"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/documents/ALIEN_ISOLATION_DLC_V0_8/src/content.json": {
    "bytes": 640411,
    "sha256": "8014f745999f55aff9ae129a6d63f33f15b9f9b1ff7426c0438cb59584ad3d9d"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-000": {
    "bytes": 10485760,
    "sha256": "56991c33f3c3946b73be7e1afe6331fcb1d1dc279238d768093965881271681a"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-001": {
    "bytes": 10485760,
    "sha256": "54f1fa7f92dea91fd33dd9a79a60c6ad8f103d1d97eb72dc70838ae9429dec92"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-002": {
    "bytes": 10485760,
    "sha256": "442e3de45c3e19aad0bf498ad301f43058247ffce3ff96481571bdfa5c22bcc3"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-003": {
    "bytes": 10485760,
    "sha256": "60a651893ed8fc53c9270c77964f59c107114bd24418e73633db0939727ff767"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-004": {
    "bytes": 10485760,
    "sha256": "4e873884d76c5241ae0415c7bb3281d983cbb5a4551dec912311b21321c20c5a"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-005": {
    "bytes": 10485760,
    "sha256": "1c2c19c8476bbea850a097fab7693e914f819f797307a3f4d566d9c0fd315b9b"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-006": {
    "bytes": 10485760,
    "sha256": "89dc34ef4d9dc564ffc217ba9072dbbfa6e53e4a23494089080c5209de4dda67"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-007": {
    "bytes": 10485760,
    "sha256": "34d6752b53f2bead21fd46139428b1c9c212ce2b5b1d03844c3a47539ee3f8fc"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/parts/ALIENS_TANTALUS_DLC_ALIEN_ISOLATION_V0_8.zip.part-008": {
    "bytes": 1115698,
    "sha256": "52f7231014445b36848153c72202484e27fdafa1608d68240cbb6f98178434b6"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/MANIFEST.json": {
    "bytes": 4095,
    "sha256": "be500a9fa03141976cbff2eb29269299d228c29c950f0eed4f8e2ccca1c1a254"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/ZIP_CONTENTS.json": {
    "bytes": 181831,
    "sha256": "208d80727feda2ba41a1a8b13bdc26b359a033bc81c884d06b32a384be905fbb"
  },
  "archives/dlc-source-recovery-20261126/alien-isolation/IMAGE_CANDIDATES.json": {
    "bytes": 54001,
    "sha256": "43dcb4ac47b090791f6f6b1e2c0a92a2ee98633a95581ef4d9bdb09ff6dd9c5d"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/LIRE_DABORD.md": {
    "bytes": 4431,
    "sha256": "a37ea0303872a311d8fb12872b28aa7db55a0b0e99ef928424a3d1cfa56b4847"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/NOTICE.md": {
    "bytes": 593,
    "sha256": "ce7cdabffe7976acea8506d10510ab55e19a3a16a456f9bad4d28b8e6c3ed0d2"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/SHA256SUMS.txt": {
    "bytes": 33169,
    "sha256": "eca1ca064f26bf44f015d9ca1db60394627374f1b7d26a2840c65fb9286fb26a"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/AUDIT_FIDELITE_V0_10.md": {
    "bytes": 32016,
    "sha256": "13e9a2ca4bf2fab4157f99586b255d8ee8f9cc320c0f8f39a08f0f2e71181444"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_10.md": {
    "bytes": 12471,
    "sha256": "3e63e96a7257466077535cc3257a0703408832fd011029fb4614424ab77e1832"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_2.md": {
    "bytes": 1813,
    "sha256": "29dadfb71c640c890d7deaa9df0e9277f388e51e35e49addd4cd8c53599d2d76"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_3.md": {
    "bytes": 8051,
    "sha256": "6417574557c35bf4f1db50d8451a6d60d1538f9d5915603b2f57e8b5f08c9b50"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_4.md": {
    "bytes": 11048,
    "sha256": "36c069d3fb28194e5fb3007ff5b221280c9118ed6748f4416f82475d37312dbc"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_5.md": {
    "bytes": 17585,
    "sha256": "ea29b5dd0205f096ac711c20fa5813aca1dcb390d911b23fd033f813b6bbee4a"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_6.md": {
    "bytes": 13172,
    "sha256": "d296708f9948690f5e4a567e3aa1355ad2a1eff7e8ccae04d9ad657bb453008a"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_7.md": {
    "bytes": 11562,
    "sha256": "daa43ca3431bfc92a67fb1d27c8a3d69fde3e248f64ee027f6eaa23e0bcbf2b2"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_8.md": {
    "bytes": 14177,
    "sha256": "d75e2e5744600cfc72b01a75e12cebf46c62a4f633003be3ae85f1cbf00ab515"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CHANGEMENTS_0_9.md": {
    "bytes": 12598,
    "sha256": "3c17a346b2374ac5f81c9ed9ab3a738494cee77f3688b5817e29dfd7ce42cf51"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CODEX_AVPR.md": {
    "bytes": 207,
    "sha256": "d1f611d26f87ea64d089e79ad1f8594cb61d7b4593b70b21ec1082708b9e4ac3"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CODEX_V0_10.md": {
    "bytes": 154461,
    "sha256": "5c5101e562df38bab2049668396d697a44c8ee0586d3002fd5e1ff40af006e0a"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/CONTENT_MANIFEST.json": {
    "bytes": 564096,
    "sha256": "5e155bab97685a7a36ed4eab43474b6f819b2021c01865a3c54cb9be66236737"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/FIDELITY_CHANGES.json": {
    "bytes": 317904,
    "sha256": "0a3528763332ace1e210bbfc46efe00a5bdd0853e715760c275c690e9933e127"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/FIDELITY_MANIFEST.json": {
    "bytes": 88201,
    "sha256": "ad9435dff269cfe39d4e63795e4dee858bcf14112cce2833f8fde7d1b5182df2"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/STATUT_ET_SOURCES.md": {
    "bytes": 278,
    "sha256": "d2cae5600daf8ee240744bce8ba1ce68c94f8beaaea39bd20d963f1a6464b107"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v03/content.json": {
    "bytes": 309797,
    "sha256": "221126463f5d572164c5c5c80b441937224cee9f32890af167e9b679a5346853"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v04/content.json": {
    "bytes": 363948,
    "sha256": "8ae2ca76824e95dc7545766a11e13ca0c2017a089c013eec09572da5c977fa73"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v05/content.json": {
    "bytes": 246605,
    "sha256": "e74cd9b16e31f1efe3677d26000c7cd5bf468e547a6b7f22150488ce7b528534"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v06/content.json": {
    "bytes": 387664,
    "sha256": "462de3a5337f6cefc81fbb93c2b565e0752ed0816f69ff88a409d81b4a7ec330"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v07/content.json": {
    "bytes": 400017,
    "sha256": "c545d4bc1a0e8aa506a32aa8d89387f332a605b437bd63ba1fc95b4bacb4c027"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v08/content.json": {
    "bytes": 410479,
    "sha256": "3bb844edce3565796d00c63df819923fba6f33ddbb06c50d1e7467982a46b8d9"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/baseline-v09/content.json": {
    "bytes": 417984,
    "sha256": "bdb6b4fd19d71a7c93ca470680dd8f951cfaabb831538a45a96f7ab94832d089"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/docs/tests-v09-original/README.md": {
    "bytes": 498,
    "sha256": "291757f909ed8b37ded49c7f0fc3d591e4d8461b728af267bf60a75e4031e93b"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/rapport/ENVIRONNEMENT.md": {
    "bytes": 3846,
    "sha256": "52e3e5a2675b13292f890f1dc1880e1809482bb7cf02313f47fcb8da0a80033c"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/rapport/HISTORIQUE_VALIDATION_0_10.md": {
    "bytes": 1345,
    "sha256": "c74f61eaa75dab2c0c1a5c748622097da3036cab6ef099e4c2ecf0c6987e9c02"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/rapport/QA.md": {
    "bytes": 1200,
    "sha256": "a4d6b275c7185ecf160cb64ef7e1e4d866903e86a107d43024ed57f27961938e"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests/fixtures/previous-v07/PROVENANCE.md": {
    "bytes": 379,
    "sha256": "f02f976a230bbb371ea29345f3784b319821a1defa4347a4800bfe4cb120d5c2"
  },
  "archives/dlc-source-recovery-20261126/avpr/documents/AVPR_REQUIEM_V010/tests/fixtures/previous-v09/PROVENANCE.md": {
    "bytes": 338,
    "sha256": "641e240ca98835acec276f1507ae2c268d4cbe126ab3473e4b611bc7f8cc0b25"
  },
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-000": {
    "bytes": 10485760,
    "sha256": "7c7a3ce0b8aff559174ae6d532f88ed61cbe1038cea0131262c47778b39306db"
  },
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-001": {
    "bytes": 10485760,
    "sha256": "60e054fda5109b54aa36233d43232b35ce9b7e4085d2b9b75d316b3ccbc5b933"
  },
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-002": {
    "bytes": 10485760,
    "sha256": "188d89043fe8d7d97fc2f66a164cc384d59d2b21dd7cf4344cf3df496d981694"
  },
  "archives/dlc-source-recovery-20261126/avpr/parts/ALIENS_TANTALUS_DLC_AVPR_V0_10.zip.part-003": {
    "bytes": 1049106,
    "sha256": "e147119e77a477f32d4dfc7dad84a9f2e50b888faf55de2cde1059601fa118f8"
  },
  "archives/dlc-source-recovery-20261126/avpr/MANIFEST.json": {
    "bytes": 5086,
    "sha256": "19a4c5ccde7f247bbd58ec309e0faaeb16b1fc0de2b6ce67b001a7a8953a321d"
  },
  "archives/dlc-source-recovery-20261126/avpr/ZIP_CONTENTS.json": {
    "bytes": 95616,
    "sha256": "cffc794b78eda2b1166811e877f0e837f7b467e9dbb94d24cfce7c4418b8413b"
  },
  "archives/dlc-source-recovery-20261126/avpr/IMAGE_CANDIDATES.json": {
    "bytes": 10023,
    "sha256": "0b0485634cecb90b8ea3614a1a909ee4b90fa9685b978bdd42bcb0d5276204e0"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_10_0.md": {
    "bytes": 1806,
    "sha256": "b1b3a47c5a0068abc8afa9b2478cc3bba6725e378277125fcee4401b3386cec0"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_2_0.md": {
    "bytes": 1705,
    "sha256": "8e0c5a0d2058e776775e80afafd2d22b7a9410075051429e6f387af3ffb38fd9"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_3_0.md": {
    "bytes": 1800,
    "sha256": "b03b4478e4c67d6610d51fcac46753e413f3dabaa452dbb49ef4df73c59fc618"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_4_0.md": {
    "bytes": 1699,
    "sha256": "62e777d98260ce0b89ebeb8587b359eb374d4841fd82e9c2aa2d6d3d31cd4e3d"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_5_0.md": {
    "bytes": 2056,
    "sha256": "3509506b446477e7256d2227c0a7c6c9ca30575a4a1b6c69a21131b3759e1594"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_6_0.md": {
    "bytes": 1849,
    "sha256": "0f3e6174ef716543b80957b6b0f534f8371975e08faa60cd1f17c3e39518eab4"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_7_0.md": {
    "bytes": 1631,
    "sha256": "bbc4676d445e20ff389735b40a54baf4620ef707bb79d2e2449ad8c2694416cd"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_8_0.md": {
    "bytes": 1324,
    "sha256": "ad88110f4f0191ec936480a875ee0e96b5ac14a64d18051ab9df78ade716adfc"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/CHANGELOG_0_9_0.md": {
    "bytes": 1833,
    "sha256": "3227ef4e65ffc93bf111f1f57fad3133b4689f9ca95f6ececb27fd27a70537ad"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/NOTICE.txt": {
    "bytes": 604,
    "sha256": "a155fe30d6463229e3c3c52b469b82debfa00a9fdaaede31b8ffc99c4fb77ed5"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/README.md": {
    "bytes": 8236,
    "sha256": "6de956e38d0981ebf58ff546a4e5ceb3b9744e5ef338eacf8cdd7253aa2faef7"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/ADAPTATION.md": {
    "bytes": 1054,
    "sha256": "397c9577dfd7956be3e7bb418813b791bba04376d51d2f5404111b44e83c2927"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/ASSETS_STATUS.md": {
    "bytes": 405,
    "sha256": "0cd0f74190c51610d1a59e829edc2714b950c538e8bcb567d6b2855c1391b350"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/CODEX_LEVEL_DESIGN.md": {
    "bytes": 153863,
    "sha256": "6a4325ce5371eae05fa2cabd22d8ac19c863e553c5e26105307cd8d875ff2e18"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/COUNTS.json": {
    "bytes": 228,
    "sha256": "c11327975569af6220bf93134f75addd1163df5fb7c0fc32df091062e3c19756"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/COUNTS_010.json": {
    "bytes": 228,
    "sha256": "c11327975569af6220bf93134f75addd1163df5fb7c0fc32df091062e3c19756"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/DOCUMENT_COUNTS.json": {
    "bytes": 241,
    "sha256": "545a591028883d01e270939ec419b62925e58abbf25c609f5a35106630ec3d28"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/FIDELITY_RULES_010.json": {
    "bytes": 8125,
    "sha256": "2d13892b7938eaf0fbe52e715343862c0c422d4cd169f1df59e6572385f9c27a"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/INTEGRATION_CODEX.md": {
    "bytes": 2756,
    "sha256": "b59c73c264eb5ca631f86843fc0ba08d48d70c08c6f0435d912d46a519f14c55"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/PROVENANCE.json": {
    "bytes": 3367,
    "sha256": "b691c196c0c39a800d81d98038cbf8e7014be4baffc61b7d6415dce5ea870b0f"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/SOURCES.md": {
    "bytes": 2002,
    "sha256": "9535b3f8ef3b76f0a77712334cccbdc731ab4df44c3fb3eb589eb30e1ac87ce3"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/content-manifest.json": {
    "bytes": 647563,
    "sha256": "410d7a9762225b0e4ac359978acc3fce15ccff2c17a196819dd28b7c3d2dd7ae"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/fidelity/REFERENCE_LEDGER.json": {
    "bytes": 50016,
    "sha256": "405192c51976e936da3d8f887883e80ae21cac0ef7136ae59e79a3f760bfc293"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/docs/history-v09/CODEX_LEVEL_DESIGN_0_9.md": {
    "bytes": 214362,
    "sha256": "e2369507ad732df03c7cd065bb6dbeb448b078aff81908ebc1bbf21eb5f89e3b"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/legacy/README.md": {
    "bytes": 543,
    "sha256": "f59f6a84a99669b75db9bdca8c2ecf97e30e3e9cc998055bb906485ff9bcde18"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/DIAGNOSTIC_HISTORY.md": {
    "bytes": 3555,
    "sha256": "4b07fd41a9aa3815dfba55b807b7471cb53aee9cfc7c75b69124e42b94b9e479"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/QA_REPORT.md": {
    "bytes": 726,
    "sha256": "659c59d88dcb9a4400b111b938a2e5616686d1d725ad3e0cef98f2a99429a14f"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history06/README.md": {
    "bytes": 216,
    "sha256": "dc6e06d399393c42e7938073aed07a15bb6657f74aa7f040ec509e436c6926ff"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history08/DIAGNOSTIC_HISTORY_08.md": {
    "bytes": 948,
    "sha256": "9d5f4985ad0d58b88a350ac10a96d79c02c8e2d11ff35626f6558819e396e512"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/documents/COLONIAL_MARINES_0_10_0/reports/history08/README.md": {
    "bytes": 102,
    "sha256": "fa6ee936363c330c200d09a047a895b19a059fef292acfa050ed4322e234988f"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-000": {
    "bytes": 10485760,
    "sha256": "5a1a309d28bcfbda5c1f3f8b368cc9a3d5295ed48f95b920e190243bd0827455"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-001": {
    "bytes": 10485760,
    "sha256": "e9d10de8ae90fdbab6109446fb44815cc1c03a5778ba6d8a3662265443ba8f4a"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-002": {
    "bytes": 10485760,
    "sha256": "12a0cc381b3605d379d1e94745b842a61e639995525e35650e9757ef04a44622"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-003": {
    "bytes": 10485760,
    "sha256": "373df459d4c5a98f930e9fcb2c226945c9af9ea566e9494a029495b34f57a110"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-004": {
    "bytes": 10485760,
    "sha256": "0006d1040815b6053c6bc9d0ab68e7f3cb75a3cdcaeb42fee67cfa846186fe8d"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/parts/ALIENS_TANTALUS_DLC_COLONIAL_MARINES_0_10_0.zip.part-005": {
    "bytes": 10192853,
    "sha256": "7c68594515ba28d87fb887bc78415b987e9cb51c879a913bbf5006918d81c684"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/MANIFEST.json": {
    "bytes": 6067,
    "sha256": "379fc0204fadd439f077f43ebf8a040af9690214a92440b8e58a23c39e0f2137"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/ZIP_CONTENTS.json": {
    "bytes": 128371,
    "sha256": "80e1aaa9197c3e75ae8909cf1d9d3cc0150bc15f22ad321736bb8e39855941d9"
  },
  "archives/dlc-source-recovery-20261126/colonial-marines/IMAGE_CANDIDATES.json": {
    "bytes": 23095,
    "sha256": "9dfc9886c17a631ef0cd8cea7bc229e7284cb3c5dd922de0c225e50bf42dea51"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/CHANGELOG_V11.md": {
    "bytes": 942,
    "sha256": "c4fa41947b92af109fc3917cec08472cb1e3341164c3bf61c9ccf8be21a49c60"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/LICENSE_NOTICE.md": {
    "bytes": 667,
    "sha256": "0a0a802657b6c9823a0ebbcb2462c25958b26ec512fadb1f2cf044f3731077d2"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/README.md": {
    "bytes": 2329,
    "sha256": "1e7fd0587c3374f04fa16adcc1de0c63f4d16ee2c35bc70bf078dcb16eff09af"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/AUDIT_FIDELITE_V11.json": {
    "bytes": 31501,
    "sha256": "8860542fa8788b7f71b12d964b94e897b954861cb3087639af707c24d047c3ca"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/CODEX_REGLES_V11.md": {
    "bytes": 63351,
    "sha256": "ef2030b79f318bbf7574f05a61f7b0ed4264642a4f0342f0f94c49e1a3b476f8"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/ROOMS_V11.json": {
    "bytes": 491758,
    "sha256": "cfd6298ccc40599f29b8e4d157837730ef2a5dd4cb7d3bda391a7f6820838419"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/base-v10-data.json": {
    "bytes": 525822,
    "sha256": "3963bb8a2696ebba1cb92be843dceb5a00313a8ecb427b468fcc2fe6f0073bf6"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/reference-corpus-v10.json": {
    "bytes": 17310,
    "sha256": "275374176b830ff1f49bc93cce7bb1bee90924caaa82887121e38d4b62794a43"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/reference-corpus-v11.json": {
    "bytes": 19808,
    "sha256": "91da303d57e0a2a773d455b01fa08e9b8895ecf88a5fb93628e9d7443e02f2de"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/rules-v10.json": {
    "bytes": 60983,
    "sha256": "6203ab7ff4a6cfffb0bab5e7a02b421fe34d028e094ea4c12c8b2980bb29b130"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/docs/rules-v11.json": {
    "bytes": 65249,
    "sha256": "e9b1c47320a07b5f66f5b662140f6ea46e992ebb8be49d5b46bb228411de5a66"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/game/data.json": {
    "bytes": 595355,
    "sha256": "253c6f195c01c304bd4afbde45dc1f3a803f41fe0a0ddd33bce123f26d3fc793"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/integration/README.md": {
    "bytes": 1225,
    "sha256": "2220784c0fc2ad147749bad18a1f8876ec58200e1c143016f4cc5bd3647d6e2d"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/qa/README.md": {
    "bytes": 1383,
    "sha256": "9b2b21867e96db6698d661c5f4a90930b4c99b3c5b598c4ff8d4ea80d70478f0"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/documents/ALIEN5_PROJET_LAZARE_V11/requirements-qa.txt": {
    "bytes": 117,
    "sha256": "c8af901bb16a938cfb79aec752b5ea3dee7921c38807b5a02e51f3f698f6733f"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/parts/DLC_ALIEN5_PROJET_LAZARE_V11_CANDIDAT.zip.part-000": {
    "bytes": 7330460,
    "sha256": "c90acf14976373a0bcdb28748f32a1abcf1d29693384d6258e36b38b1774841c"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/MANIFEST.json": {
    "bytes": 2610,
    "sha256": "a9594d7b15a4bae50e9cafdf1ca1061c043eea3b041dc6aec1dd3e2440b6aeb5"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/ZIP_CONTENTS.json": {
    "bytes": 48492,
    "sha256": "5661fdb2881b562786550669515b5f9da10a2d54030acf30424b25cf27c4adcd"
  },
  "archives/dlc-source-recovery-20261126/alien5-lazare/IMAGE_CANDIDATES.json": {
    "bytes": 7880,
    "sha256": "969c04123fbb8d143510402f2d2d062fe36c0aa21c390657d399e325ef33e2f4"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/README.md": {
    "bytes": 5999,
    "sha256": "46435eb5353954bc0c0066e126d288b6ea50025a7b4f2f3249215f954397a634"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CHANGELOG.md": {
    "bytes": 1516,
    "sha256": "bc9084789e8722fa6a9097e490f2f8acd64442f184b359c29be04aa23081edad"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CODEX_COMPLET_v0.6.0.md": {
    "bytes": 143192,
    "sha256": "d0019c7016710f3b5a59d22c87395b268d5dfb6923817f8627ad98b4448cfe9b"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CODEX_COMPLET_v0.7.0.md": {
    "bytes": 242145,
    "sha256": "b8e937041f210c4d123e103d3ba7168a180089901b09761cd7540add54447688"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/CONTENT_MANIFEST.json": {
    "bytes": 290,
    "sha256": "6959d3732d5f33b364f7d8f8649d3a635beecbe3149c9dabbec8d0f464843bb3"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/INTEGRATION.md": {
    "bytes": 1737,
    "sha256": "2c40e6d5bb48c0cc51107e067e7f7b7e537dd4928cf9b568b3a858f9c8ec0699"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/KNOWN_LIMITS.md": {
    "bytes": 1979,
    "sha256": "8d49e9a1079b87f05a9e0533923522e659f727b4832163dda1d33b15fda33be0"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/REGISTRE_FIDELITE_V7.json": {
    "bytes": 26793,
    "sha256": "530801b24d12c0ab88929144a13545099519d67d84ef34a4dd254ac9e9106b6a"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SMOKE_TEST_MANUEL.md": {
    "bytes": 1734,
    "sha256": "9dbfe860d35cc772f209c2f234c3a10fa9440194fe7704721fafc3e8a52ee68b"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCES_ET_FIDELITE.md": {
    "bytes": 4025,
    "sha256": "7558183813796e38b0504d92d27d43b4b4365a399aca8f7fb54c31d48ab5b73d"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_PROVENANCE_V3_INHERITED.json": {
    "bytes": 1265,
    "sha256": "06977385d03830ff8847735ab88630d15786fb57fa70a3cd3bb326730a4a78f0"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_V4.json": {
    "bytes": 232,
    "sha256": "66f982f29135db2946c628fe2fdd303cb431a4c6942808b52c85518528c911a4"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_V5.json": {
    "bytes": 297,
    "sha256": "a93bc8c7ead46b3858354cfe54bf5df82da3a895e624f3bf3c7e248bdc278dbb"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/SOURCE_V7.json": {
    "bytes": 3129,
    "sha256": "bacf6572236dc91fd15596f27c4b7804c1ee6f2dc4efe182ef4e7a324da817d1"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/docs/content-v7.json": {
    "bytes": 513161,
    "sha256": "355b896cae3db50aa2bbe027a777b3c6b8031d3956a3bbb60562132b5a5a8ea8"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/documents/ALIEN_BLACKOUT_v0.7.0/qa/REPRODUCIBILITE.md": {
    "bytes": 1772,
    "sha256": "d4405eeb24639fa28ca042b32606dae576a569cfd4bf1f18924951b5672f584a"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-000": {
    "bytes": 10485760,
    "sha256": "53899e34f00eeaba4ae00a377450f2b807bfa365b2a2f0b4d6e1dc3ec4ddd16e"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-001": {
    "bytes": 10485760,
    "sha256": "9802aea249acda73c64b6b0c1b5350f8a9f10cbdce2eaa195b2e99776cd088f7"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-002": {
    "bytes": 10485760,
    "sha256": "10a9fc00c08d993bd8959971b9b0413902a5c9af74435816d54d9b5ba1ec9783"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/parts/ALIENS_TANTALUS_DLC_ALIEN_BLACKOUT_v0.7.0.zip.part-003": {
    "bytes": 1646472,
    "sha256": "709340dd800a1658fda66fa10c38b501fab89dc4436e838df5d973400ff030f3"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/MANIFEST.json": {
    "bytes": 3795,
    "sha256": "3b5753306437fcef0e560fc7432cbe3d87a0ab5ea06aa0d32cd7a952579d524e"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/ZIP_CONTENTS.json": {
    "bytes": 110132,
    "sha256": "3de069dd720f3c3f531adc946b2561615335490ec593ed2a5f30777eb3646b6c"
  },
  "archives/blackout-source-recovery-20261126/alien-blackout/IMAGE_CANDIDATES.json": {
    "bytes": 22234,
    "sha256": "7ea388357d3a69ec24d2e7e785d76f933f7ca4627d3f8b13c1e84b971ca5bbd5"
  },
  "archives/dlc-source-recovery-20261126/reconstruct.py": {
    "bytes": 2004,
    "sha256": "b29a54799cd8de96d4cabd05504a115e191b83751cf61b22927929d1cc68758d"
  },
  "archives/dlc-source-recovery-20261126/README.md": {
    "bytes": 3452,
    "sha256": "68b71442dba4f9e150b7f4f7e8a6f631f39195b4f0830e411de635e7b803719c"
  }
}).map(([path, pin]) => [path, Object.freeze(pin)])
));
export const DLC_RECOVERY_ROOTS_20261126 = Object.freeze([
  'archives/dlc-source-recovery-20261126',
  'archives/blackout-source-recovery-20261126',
  'archives/dlc-historical-recovery-20261126',
  'archives/local-recovery-20261125',
]);
export const DLC_RECOVERY_TOOLS_20261126 = Object.freeze([
  'scripts/dlc-source-archive-admission-20261126.mjs',
  'scripts/historical-archive-admissions-20261126.mjs',
  'scripts/verify-historical-archive-admissions-20261126.mjs',
]);
const validPath = path => typeof path === 'string' && path.length > 0
  && !path.includes('\\') && !path.startsWith('/') && !/[\x00-\x1f]/.test(path)
  && path.split('/').every(part => part && part !== '.' && part !== '..');
const within = (path, root) => path === root || path.startsWith(root + '/');
const pins = new Map([...Object.entries(DLC_ARCHIVE_FILES_20261126), ...Object.entries(HISTORICAL_ARCHIVE_FILES_20261126)]);
assert.equal(pins.size, 347, 'Unexpected recovered DLC inventory');
const directories = new Set(['archives', ...DLC_RECOVERY_ROOTS_20261126]);
// The original two AVP records and their directory retain the existing AVP
// owner. This module never reauthorizes or replaces either original pin.
const avpFiles = new Set([
  'archives/local-recovery-20261125/PENDING_TRANSFER.json',
  'archives/local-recovery-20261125/avp-2004/original-standalone-v0.11.0.html',
]);
const avpDirectory = 'archives/local-recovery-20261125/avp-2004';
for (const [path, pin] of pins) {
  assert.ok(validPath(path) && DLC_RECOVERY_ROOTS_20261126.some(root => path.startsWith(root + '/')), 'Unsafe recovered DLC path: ' + path);
  assert.ok(Number.isSafeInteger(pin.bytes) && pin.bytes >= 0);
  assert.match(pin.sha256, /^[a-f0-9]{64}$/);
  assert.ok(!avpFiles.has(path), 'Original AVP record must keep its owner');
  const parts = path.split('/');
  for (let i = 1; i < parts.length; i++) directories.add(parts.slice(0, i).join('/'));
}
for (const path of pins.keys()) assert.ok(!directories.has(path), 'Recovered DLC file/directory collision: ' + path);

/** null delegates unrelated paths, including the original AVP records. */
export function publicRecoveredDlcArchivePathAdmission20261126(path, { directory = false, built = false } = {}) {
  if (!validPath(path)) return false;
  if (DLC_RECOVERY_TOOLS_20261126.includes(path)) return !built && !directory;
  if (avpFiles.has(path) || path === avpDirectory) return null;
  if (!DLC_RECOVERY_ROOTS_20261126.some(root => within(path, root))) return null;
  return !built && (directory ? directories.has(path) : pins.has(path));
}

async function hashFile(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

/** Check the complete four-root inventory without loading large fragments in
 * memory. Existing AVP bytes are checked by verifyAvpAdmission separately. */
export async function verifyRecoveredDlcArchives20261126(root, { built = false } = {}) {
  const base = resolve(root);
  if (built) {
    for (const relative of [...DLC_RECOVERY_ROOTS_20261126, ...DLC_RECOVERY_TOOLS_20261126]) {
      try { await lstat(join(base, relative)); }
      catch (error) { if (error?.code === 'ENOENT') continue; throw error; }
      throw new Error('DLC recovery must not be present in a built distribution: ' + relative);
    }
    return { ok: true, files: 0, bytes: 0, built: true };
  }
  const parent = await lstat(join(base, 'archives'));
  assert.ok(parent.isDirectory() && !parent.isSymbolicLink(), 'Invalid recovered DLC parent directory');
  const seen = new Set();
  const seenAvp = new Set();
  let bytes = 0;
  async function walk(relative) {
    const stat = await lstat(join(base, relative));
    assert.ok(stat.isDirectory() && !stat.isSymbolicLink(), 'Invalid recovered DLC directory: ' + relative);
    for (const entry of await readdir(join(base, relative), { withFileTypes: true })) {
      const path = relative + '/' + entry.name;
      assert.ok(!entry.isSymbolicLink(), 'Recovered DLC symlink: ' + path);
      if (entry.isDirectory()) {
        assert.ok(directories.has(path) || path === avpDirectory, 'Unlisted recovered DLC directory: ' + path);
        await walk(path);
        continue;
      }
      assert.ok(entry.isFile(), 'Invalid recovered DLC member: ' + path);
      if (avpFiles.has(path)) { seenAvp.add(path); continue; }
      const pin = pins.get(path);
      assert.ok(pin, 'Unlisted recovered DLC member: ' + path);
      const actual = await lstat(join(base, path));
      assert.ok(actual.isFile() && !actual.isSymbolicLink(), 'Invalid recovered DLC member: ' + path);
      assert.equal(actual.size, pin.bytes, 'Changed recovered DLC size: ' + path);
      assert.equal(await hashFile(join(base, path)), pin.sha256, 'Changed recovered DLC bytes: ' + path);
      seen.add(path); bytes += actual.size;
    }
  }
  for (const relative of DLC_RECOVERY_ROOTS_20261126) await walk(relative);
  for (const path of pins.keys()) assert.ok(seen.has(path), 'Missing recovered DLC member: ' + path);
  for (const path of avpFiles) assert.ok(seenAvp.has(path), 'Missing original AVP record: ' + path);
  return { ok: true, files: seen.size, bytes, built: false };
}

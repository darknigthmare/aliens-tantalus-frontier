import './verify-historical-archive-admissions-20261126.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { AVP_HOST_BASELINE_20261125 as baseline, AVP_HOST_SUCCESSORS_20261125 as successors,
  AVP_FIORINA_JOIN_BASELINES_20261125 as joinBaselines,
  AVP_FIORINA_INCOMING_SOURCES_20261125 as incomingSources,
  AVP_FIORINA_JOIN_SUCCESSORS_20261125 as joinSuccessors,
  AVP_FIORINA_QA_BASELINE_20261125 as qualityBaseline,
  AVP_FIORINA_QA_SUCCESSORS_20261125 as qualitySuccessors,
  AVP_ALIENS_JOIN_BASELINES_20261125 as aliensBaselines,
  AVP_ALIENS_INCOMING_SOURCES_20261125 as aliensIncoming,
  AVP_ALIENS_JOIN_SUCCESSORS_20261125 as aliensMerge,
  ALIENS_AVP_JOIN_SUCCESSORS_20261125 as aliasesFromAliens,
  AVP_FIORINA_SPRITES_BASELINE_20261125 as spriteBaseline,
  AVP_FIORINA_SPRITES_SUCCESSORS_20261125 as spriteSuccessors,
  AVP_FIORINA_V116_BASELINE_20261125 as spriteV116Baseline,
  AVP_FIORINA_V116_SUCCESSORS_20261125 as spriteV116Successors,
  AVP_DLC_BIBLE_DOCUMENTS_BASELINE_20261126 as bibleDocumentsBaseline,
  AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126 as bibleDocumentsSuccessors,
  reviewedDlcBibleDocumentsHostDigest20261126 as advanceBibleDocumentsPasse12,
  AVP_DLC_BIBLE_BRIDGE_BASELINE_20261126 as bibleBridgeBaseline,
  AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126 as bibleBridgeSuccessors,
  reviewedDlcBibleBridgeHostDigest20261126 as advanceBibleBridgePasse12,
  AVP_PRODUCTION_BIBLE_BASELINE_20261126 as productionBibleBaseline,
  AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126 as productionBibleSuccessors,
  reviewedAvpProductionBibleHostDigest20261126 as advanceProductionBiblePasse12,
  COVENANT_DLC_BIBLE_MERGE_BASELINES_20261126 as covenantBibleMergeBaselines,
  COVENANT_DLC_BIBLE_MERGE_SOURCES_20261126 as covenantBibleMergeSources,
  reviewedCovenantDlcBibleMergeDigest20261126 as advanceCovenantBibleMerge,
  COVENANT_V017_BIBLE_BASELINE_20261126 as covenantV017BibleBaseline,
  COVENANT_V017_BIBLE_SUCCESSORS_20261126 as covenantV017BibleSuccessors,
  reviewedCovenantV017BibleDigest20261126 as advanceCovenantV017Bible,
  reviewedFiorinaV116HostDigest20261125 as advanceV116Passe12,
  AVP_COVENANT_BASELINE_20261126 as covenantBaseline,
  AVP_COVENANT_SUCCESSORS_20261126 as covenantSuccessors,
  reviewedCovenantHostDigest20261126 as advanceCovenantPasse12,
  AVP_COVENANT_V012_BASELINE_20261126 as covenantV012Baseline,
  AVP_COVENANT_V012_SUCCESSORS_20261126 as covenantV012Successors,
  reviewedCovenantV012HostDigest20261126 as advanceCovenantV012Passe12,
  reviewedFiorinaSpriteHostDigest20261125 as advanceSpritesPasse12,
  reviewedAliensIncomingDigest20261125 as advanceAliensLatest,
  reviewedAvpHostDigest20261125 as advanceLatest, avpHostRuntimeSources20261125 as runtimeViewLatest,
  verifyAvpHostSources20261125 as verifyPublishedHostSources20261125,
  TANTALUS_PASSE12_BASELINE_20261128 as passe12Baseline,
  TANTALUS_PASSE12_SUCCESSORS_20261128 as passe12Successors,
  AVP_RELIEF_RECONCILIATION_BASELINE_20261130 as reliefBaseline,
  AVP_RELIEF_RECONCILIATION_SUCCESSORS_20261130 as reliefSuccessors,
  reviewedAvpReliefReconciliationDigest20261130 as advanceRelief,
  MAIN_SHARED_SKILL_GUIDANCE_SUCCESSORS_20261130 as sharedGuideSuccessors,
  BIBLES_CONTINUATION_PASS7_BASELINE_20261203 as biblesPass7Baseline,
  BIBLES_CONTINUATION_PASS7_SUCCESSORS_20261203 as biblesPass7Successors,
  reviewedBiblesContinuationPass7Digest20261203 as advanceBiblesPass7,
  verifyBiblesContinuationPass7_20261203 as publishedVerifyBiblesPass7,
  BIBLES_CONTINUATION_PASS6_BASELINE_20261203 as biblesPass6Baseline,
  BIBLES_CONTINUATION_PASS6_SUCCESSORS_20261203 as biblesPass6Successors,
  reviewedBiblesContinuationPass6Digest20261203 as advanceBiblesPass6,
  verifyBiblesContinuationPass6_20261203 as publishedVerifyBiblesPass6,
  BIBLES_CONTINUATION_PASS5_BASELINE_20261203 as biblesPass5Baseline,
  BIBLES_CONTINUATION_PASS5_SUCCESSORS_20261203 as biblesPass5Successors,
  reviewedBiblesContinuationPass5Digest20261203 as advanceBiblesPass5,
  verifyBiblesContinuationPass5_20261203 as publishedVerifyBiblesPass5,
  BIBLES_CONTINUATION_PASS4_BASELINE_20261203 as biblesPass4Baseline,
  BIBLES_CONTINUATION_PASS4_SUCCESSORS_20261203 as biblesPass4Successors,
  reviewedBiblesContinuationPass4Digest20261203 as advanceBiblesPass4,
  verifyBiblesContinuationPass4_20261203 as publishedVerifyBiblesPass4,
  BIBLES_CONTINUATION_PASS3_BASELINE_20261202 as biblesPass3Baseline,
  BIBLES_CONTINUATION_PASS3_SUCCESSORS_20261202 as biblesPass3Successors,
  reviewedBiblesContinuationPass3Digest20261202 as advanceBiblesPass3,
  verifyBiblesContinuationPass3_20261202 as publishedVerifyBiblesPass3,
  BIBLES_CONTINUATION_PASS2_BASELINE_20261202 as biblesPass2Baseline,
  BIBLES_CONTINUATION_PASS2_SUCCESSORS_20261202 as biblesPass2Successors,
  reviewedBiblesContinuationPass2Digest20261202 as advanceBiblesPass2,
  verifyBiblesContinuationPass2_20261202 as publishedVerifyBiblesPass2,
  BIBLES_CONTINUATION_BASELINE_20261202 as biblesBaseline,
  BIBLES_CONTINUATION_SUCCESSORS_20261202 as biblesSuccessors,
  reviewedBiblesContinuationDigest20261202 as advanceBibles,
  verifyBiblesContinuation20261202 as publishedVerifyBibles,
  reviewedMainSharedSkillGuidance20261130 as advanceSharedGuide,
  reviewedAfterTantalusPasse12_20261205 as advanceAfterPasse12, reviewedPostPasse12Tail20261205,
  reviewedTantalusPasse12Digest20261128 as advanceOnlyLatest } from './audit-dlc-avp-2004-20261125.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { createBuildAssetFilter, EXCLUDED_BUILD_ASSET_PATHS } from './build-asset-filter.mjs';
import { reviewedAfterNativeQaResourcesV187 as reviewedAfterNativeQaResourcesPasse12 } from './audit-native-qa-resources-v187.mjs';
import { XENO_TRIALS_TANTALUS_JOIN_V206 as xenoJoin,
  reviewedXenoTrialsTantalusJoinV206 as reviewedXenoTrialsTantalusJoinPasse12,
  verifyXenoTrialsTantalusJoinV206 as verifyXenoTrialsTantalusJoinPasse12 } from './audit-xeno-production-assets-v206.mjs';

// Historical fixture head: reviewed launcher integration edits are inverted
// exactly before the older per-branch readers run. Unknown bytes still fail
// closed. Production launcher/build tests keep reading the real source files.
const readHead = path => reviewedCurrentPostPasse12Bytes20270102(path, readFileSync(new URL('../' + path, import.meta.url)));
const verifyLatest = (reader=readHead) => verifyPublishedHostSources20261125(reader);
const verifyBibles = (reader=readHead) => publishedVerifyBibles(reader);
const verifyBiblesPass2 = (reader=readHead) => publishedVerifyBiblesPass2(reader);
const verifyBiblesPass3 = (reader=readHead) => publishedVerifyBiblesPass3(reader);
const verifyBiblesPass4 = (reader=readHead) => publishedVerifyBiblesPass4(reader);
const verifyBiblesPass5 = (reader=readHead) => publishedVerifyBiblesPass5(reader);
const verifyBiblesPass6 = (reader=readHead) => publishedVerifyBiblesPass6(reader);
const verifyBiblesPass7 = (reader=readHead) => publishedVerifyBiblesPass7(reader);
const readLive = path => stripPostPasse12Links20261205(path, readHead(path));
// Every post-passe-12 branch now ends in the shared tail: a branch endpoint
// continues to the reviewed joined bytes (unchanged when the tail lists nothing).
const viaTail = (path, digest) => reviewedPostPasse12Tail20261205(path, digest);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
// Reconstruct the exact pre-relief build filter for the unchanged historical
// assertions. Both endpoints are pinned; unknown current bytes fail closed.
const reliefGuardPath = 'scripts/build-asset-filter.mjs';
const reliefExclusion = "  'assets/openai/sprites/avp2004-reliefs-v001',\n";
const guidePath = 'AGENTS.md';
const guideSuffix = "\n<!-- BEGIN:codegraph-integration -->\n## CodeGraph (complément des autres skills)\n\nPour explorer des symboles, dépendances, chemins d'appel ou l'impact d'un changement,\nconsulter d'abord [le skill CodeGraph](.agents/skills/codegraph/SKILL.md)\nsi le CLI/MCP CodeGraph est **réellement disponible** et que le projet est indexé.\nUtiliser ensuite Spec Kit, Superpowers, les skills 3D et les autres outils du\ndépôt selon le besoin. Ne pas remplacer les tests et les validations par un\nrésultat de graphe. En l'absence de CodeGraph, employer les outils classiques.\n\nCodeGraph fonctionne **localement** : sa présence dans ce dépôt ne signifie\npas que le CLI ou le serveur MCP est installé sur la machine de l'agent.\n<!-- END:codegraph-integration -->\n";
// Only the seven existing historical host paths changed in the new bible lot.
// Recover their exact 9ea42ab0 bytes before applying the older inverse edits.
// No Git checkout/object database or new accepted predecessor is needed at test time.
const biblesPublishedRecovery = {
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [
    [
      0,
      659018
    ]
  ],
  "package.json": [
    [
      0,
      26276
    ],
    "    \"test:dlc:blackout\": \"node --test scripts/verify-alien-blackout-admissions-20261125.mjs\"\n",
    [
      26604,
      26713
    ]
  ],
  "scripts/audit-native-qa-resources-v187.mjs": [
    [
      0,
      1139
    ],
    [
      1233,
      4815
    ],
    "  return receipt.currentSha256;\n",
    [
      4895,
      24465
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      0,
      2522
    ],
    [
      2642,
      2866
    ],
    [
      3077,
      24812
    ],
    [
      25012,
      33044
    ]
  ],
  "scripts/verify-audit-v143.mjs": [
    [
      0,
      20062
    ],
    "  assert.equal(h.api.CACHE, 'atf-v143-tantalus-arsenal-reines-voyage-combat-escouade-classes-suites-recit-rampant-20261129');\n",
    [
      20132,
      47770
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      0,
      3547
    ],
    [
      3702,
      4844
    ],
    [
      4966,
      6211
    ],
    [
      6361,
      71163
    ],
    [
      71455,
      77948
    ],
    [
      78098,
      80851
    ],
    [
      81049,
      82420
    ],
    [
      82681,
      84837
    ],
    [
      85160,
      87123
    ],
    [
      87190,
      88379
    ]
  ],
  "sw.js": [
    [
      0,
      91
    ],
    "const CACHE = 'atf-v143-tantalus-arsenal-reines-voyage-combat-escouade-classes-suites-recit-rampant-20261129';\n",
    [
      146,
      4650
    ],
    [
      4689,
      51802
    ]
  ]
};
// Only these ten historical fixture hosts changed again after 2b45e222.
// This inverse is strictly current -> the published first-pass bytes. The
// seven older 9ea42ab0 inverses below remain unchanged and run afterwards.
const biblesPass2PublishedRecovery = {
  "docs/development/AUDIT_CONTENU_V188.md": [
    [
      0,
      152
    ],
    [
      722,
      165830
    ]
  ],
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [
    [
      0,
      661927
    ]
  ],
  "package.json": [
    [
      0,
      26370
    ],
    "    \"test:bibles:continuation:20261202\": \"node --test scripts/verify-costume-parts-v180.mjs scripts/verify-chatgpt-archive-20261202.mjs scripts/verify-aliens1986-raster-states-v124.mjs scripts/verify-bibles-continuation-20261202.mjs\"\n",
    [
      26862,
      26971
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      0,
      2642
    ],
    [
      2856,
      3291
    ],
    [
      3502,
      25237
    ],
    [
      25685,
      33917
    ]
  ],
  "scripts/verify-audit-v143.mjs": [
    [
      0,
      20062
    ],
    "  assert.equal(h.api.CACHE, 'atf-v143-bibles-continuation-20261202');\n",
    [
      20138,
      47776
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      0,
      4966
    ],
    [
      5215,
      6460
    ],
    [
      6748,
      71700
    ],
    "  if (path === 'docs/development/BIBLES_CONTINUATION_20261202.json') return !directory && !built;\n",
    [
      72116,
      78803
    ],
    [
      78953,
      81906
    ],
    [
      82039,
      88328
    ],
    [
      88442,
      89631
    ]
  ],
  "src/app.js": [
    [
      0,
      6930
    ],
    [
      7022,
      180313
    ],
    [
      180406,
      420725
    ]
  ],
  "src/player-modular-rig-v126.js": [
    [
      81,
      12824
    ],
    "  if(slots.back) {\n",
    [
      12936,
      15657
    ],
    [
      16141,
      28204
    ]
  ],
  "styles.css": [
    [
      0,
      31905
    ],
    [
      32425,
      45862
    ]
  ],
  "sw.js": [
    [
      0,
      91
    ],
    "const CACHE = 'atf-v143-bibles-continuation-20261202';\n",
    [
      152,
      4695
    ],
    [
      4780,
      51893
    ]
  ]
};
// Only historical fixture hosts changed from the exact published 84962a3a
// source. Current bytes and recovered bytes are both hash-checked. No Git is
// consulted at test time; the two older inverse tables stay byte-identical.
const biblesPass3PublishedRecovery = {
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [
    [
      0,
      664558
    ]
  ],
  "package.json": [
    [
      0,
      24450
    ],
    [
      24649,
      26804
    ],
    "    \"test:bibles:continuation:20261202:pass2\": \"node --test scripts/verify-costume-parts-v181.mjs scripts/verify-aliens1986-raster-equipment-v125.mjs scripts/verify-story-dossier-illustrations-v188.mjs scripts/verify-bibles-continuation-pass2-20261202.mjs\"\n",
    [
      27318,
      27427
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      0,
      2762
    ],
    [
      2882,
      2976
    ],
    [
      3070,
      3716
    ],
    [
      3927,
      25662
    ],
    [
      25910,
      26158
    ],
    [
      26358,
      34790
    ]
  ],
  "scripts/verify-audit-v143.mjs": [
    [
      0,
      20062
    ],
    "  assert.equal(h.api.CACHE, 'atf-v143-bibles-continuation-pass2-20261202');\n",
    [
      20138,
      35488
    ],
    [
      36223,
      48511
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      0,
      5088
    ],
    [
      5210,
      5337
    ],
    [
      5464,
      6709
    ],
    [
      6997,
      72380
    ],
    "    || path === 'docs/development/QZ17_DOSSIER_ILLUSTRATIONS_20261202.json') return !directory && !built;\n",
    [
      72809,
      79663
    ],
    [
      79813,
      82916
    ],
    [
      83605,
      90094
    ],
    [
      90161,
      90208
    ],
    [
      90255,
      91444
    ]
  ],
  "sw.js": [
    [
      0,
      91
    ],
    "const CACHE = 'atf-v143-bibles-continuation-pass2-20261202';\n",
    [
      152,
      4734
    ],
    [
      4773,
      4819
    ],
    [
      4865,
      51978
    ]
  ]
};
// Only exact changed historical hosts are reconstructed to the published
// cea3d4ba bytes. Both endpoints and each byte span are verified; Git is never
// consulted at test time. All three older bible inverse tables stay unchanged.
const biblesPass4PublishedRecovery = {
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [
    [
      0,
      667697
    ]
  ],
  "package.json": [
    [
      0,
      27062
    ],
    "    \"test:bibles:continuation:20261202:pass3\": \"node --test scripts/verify-costume-parts-v182.mjs scripts/verify-aliens1986-raster-costumes-v126.mjs scripts/verify-story-dossier-illustrations-v189.mjs scripts/verify-bibles-continuation-pass3-20261202.mjs\"\n",
    [
      27522,
      27631
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      0,
      2882
    ],
    [
      3002,
      4047
    ],
    [
      4258,
      26489
    ],
    [
      26689,
      35321
    ]
  ],
  "scripts/verify-audit-v143.mjs": [
    [
      0,
      20062
    ],
    "  assert.equal(h.api.CACHE, 'atf-v143-bibles-continuation-pass3-20261202');\n",
    [
      20138,
      48511
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      0,
      5210
    ],
    [
      5332,
      6882
    ],
    [
      7038,
      72815
    ],
    [
      72890,
      80016
    ],
    [
      80166,
      84384
    ],
    [
      84858,
      88651
    ],
    "      if (!built && BIBLES_SOURCE_METADATA_20261202.has(path)) {\n",
    [
      88826,
      88937
    ],
    "        assert.equal(digest, BIBLES_SOURCE_METADATA_20261202.get(path), 'Changed bible generation provenance: ' + path);\n",
    [
      89038,
      91228
    ],
    [
      91295,
      92578
    ]
  ],
  "src/game-production-runtime.js": [
    [
      0,
      16071
    ],
    "      tacticalReloadRestoredV77[role] = restoreTacticalReloadV77(actor, rawState?.[role]?.tacticalReloadV77, this.reloadWeaponV77(actor));\n",
    [
      16278,
      23269
    ]
  ],
  "src/player-locomotion-rig-v129.js": [
    [
      0,
      2397
    ],
    [
      2430,
      16059
    ],
    "    if (Math.abs(shapes[side].offset) > 4 * scale) next.stopRecoveryV165 = {\n",
    [
      16840,
      16905
    ],
    "        lift: shapes[side].lift, angle: shapes[side].angle }, targetOffset: 0 };\n",
    [
      16983,
      41257
    ]
  ],
  "src/player-modular-rig-v126.js": [
    [
      75,
      13011
    ],
    "    const colonialBack=getPlayerColonialBackV129(slots.back,bodyRig.facing);\n",
    [
      13126,
      28317
    ]
  ],
  "sw.js": [
    [
      0,
      91
    ],
    "const CACHE = 'atf-v143-bibles-continuation-pass3-20261202';\n",
    [
      152,
      4773
    ],
    [
      4812,
      52017
    ]
  ]
};
// Only exact changed historical hosts are reconstructed to published ad140b3a.
// This fifth inverse is computed from current bytes and Git only at preparation;
// the generated verifier consults no Git and retains all older inverse objects.
const biblesPass5PublishedRecovery = {
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [
    [
      0,
      671135
    ]
  ],
  "package.json": [
    [
      0,
      27319
    ],
    "    \"test:bibles:continuation:20261203:pass4\": \"node --test scripts/verify-costume-parts-v183.mjs scripts/verify-aliens1986-raster-defeats-v127.mjs scripts/verify-bibles-continuation-pass4-20261203.mjs\"\n",
    [
      27806,
      27915
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      0,
      3002
    ],
    [
      3203,
      4459
    ],
    [
      4670,
      27101
    ],
    [
      27512,
      36144
    ]
  ],
  "scripts/verify-audit-v143.mjs": [
    [
      0,
      20062
    ],
    "  assert.equal(h.api.CACHE, 'atf-v143-bibles-continuation-pass4-20261203');\n",
    [
      20138,
      48511
    ]
  ],
  "scripts/verify-native-qa-resources-v187.mjs": [
    [
      0,
      1681
    ],
    [
      5769,
      8740
    ],
    "  const workflow = read(path).toString();\n",
    [
      8818,
      17508
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      0,
      5332
    ],
    [
      5562,
      7268
    ],
    [
      7632,
      73484
    ],
    [
      73684,
      80960
    ],
    [
      81268,
      85965
    ],
    [
      86440,
      90228
    ],
    "      const reviewedBibleMetadata = BIBLES_SOURCE_METADATA_PASS4_20261203.get(path) || BIBLES_SOURCE_METADATA_20261202.get(path);\n",
    [
      90409,
      92923
    ],
    [
      93049,
      94332
    ]
  ],
  "scripts/verify-xeno-arbiter-campaign-audit-v190.mjs": [
    [
      75,
      4597
    ],
    [
      4708,
      5341
    ],
    [
      5344,
      10121
    ]
  ],
  "scripts/verify-xeno-arbiter-protocols-audit-v191.mjs": [
    [
      75,
      5053
    ],
    [
      5164,
      5696
    ],
    [
      5699,
      10488
    ]
  ],
  "scripts/verify-xeno-franchise-stages-audit-v192.mjs": [
    [
      75,
      7881
    ],
    [
      7992,
      8524
    ],
    [
      8527,
      15310
    ]
  ],
  "src/player-modular-rig-v126.js": [
    [
      75,
      13086
    ],
    "    const colonialBack=getPlayerCostumeBackV183(slots.back)||getPlayerColonialBackV129(slots.back,bodyRig.facing);\n",
    [
      13239,
      28430
    ]
  ],
  "src/story-cinematics-v188.js": [
    [
      0,
      1794
    ],
    "import { VOYAGE_CINEMATICS_V188, drawVoyageShotV188, voyageCinematicSourcesV188 } from './voyage-cinematics-v188.js';\n",
    [
      1940,
      51567
    ],
    "export function drawCinematicFrameV188(ctx, id, time, { images = {}, language = 'fr', reducedMotion = false, context = {} } = {}) {\n",
    [
      51729,
      70886
    ],
    "      if (drawVoyageShotV188(ctx, current, { images, local, progress, lang, reducedMotion, context, caption: (text, y) => caption(ctx, text, y), W, H })) break;\n",
    [
      71058,
      74263
    ],
    "    const voyageSources = voyageCinematicSourcesV188(id); // V188 spec 015: the existing cryo bay picture only\n",
    [
      74436,
      77350
    ],
    "        drawCinematicFrameV188(ctx, id, time, { images: this.images, language, reducedMotion, context });\n",
    [
      77483,
      77619
    ]
  ],
  "sw.js": [
    [
      0,
      91
    ],
    "const CACHE = 'atf-v143-bibles-continuation-pass4-20261203';\n",
    [
      152,
      4812
    ],
    [
      4880,
      52085
    ]
  ]
};
// Only exact changed historical hosts are reconstructed to published 73aab333.
// This inverse is prepared from current and Git baseline bytes; Git is never
// consulted by the generated verifier. All six older inverse objects remain.
const biblesPass6PublishedRecovery = {
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [
    [
      0,
      674895
    ]
  ],
  "package.json": [
    [
      0,
      27523
    ],
    "    \"test:bibles:continuation:20261203:pass5\": \"node --test scripts/verify-costume-parts-v184.mjs scripts/verify-aliens1986-field-equipment-v128.mjs scripts/verify-reload-ci-parallel-pass5.mjs scripts/verify-bibles-continuation-pass5-20261203.mjs scripts/verify-voyage-art-v190.mjs\"\n",
    [
      28045,
      28154
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      0,
      3122
    ],
    [
      3242,
      3323
    ],
    [
      3410,
      4877
    ],
    [
      5088,
      27519
    ],
    [
      27742,
      28153
    ],
    [
      28366,
      36998
    ]
  ],
  "scripts/verify-audit-v143.mjs": [
    [
      0,
      20062
    ],
    "  assert.equal(h.api.CACHE, 'atf-v143-bibles-continuation-pass5-20261203');\n",
    [
      20138,
      48511
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      0,
      5454
    ],
    [
      5576,
      5684
    ],
    [
      5801,
      7547
    ],
    [
      7652,
      7768
    ],
    [
      7819,
      8027
    ],
    [
      8127,
      74054
    ],
    [
      74203,
      74257
    ],
    [
      74311,
      81658
    ],
    [
      81828,
      82136
    ],
    [
      82293,
      87465
    ],
    [
      87940,
      91728
    ],
    "      const reviewedBibleMetadata = BIBLES_SOURCE_METADATA_PASS5_20261203.get(path) || BIBLES_SOURCE_METADATA_PASS4_20261203.get(path) || BIBLES_SOURCE_METADATA_20261202.get(path);\n",
    [
      91960,
      94541
    ],
    [
      94608,
      94667
    ],
    [
      94729,
      96012
    ]
  ],
  "src/player-modular-rig-v126.js": [
    [
      75,
      13161
    ],
    "    const colonialBack=getPlayerCostumeBackV184(slots.back)||getPlayerCostumeBackV183(slots.back)||getPlayerColonialBackV129(slots.back,bodyRig.facing);\n",
    [
      13352,
      28543
    ]
  ],
  "sw.js": [
    [
      0,
      91
    ],
    "const CACHE = 'atf-v143-bibles-continuation-pass5-20261203';\n",
    [
      152,
      4851
    ],
    [
      4890,
      4919
    ],
    [
      4955,
      52160
    ]
  ]
};
// Only exact changed historical hosts are reconstructed to published a2066f80.
// Current and baseline byte spans are prepared once; Git is never consulted by
// this verifier. All seven older inverse objects remain byte-identical.
const biblesPass7PublishedRecovery = {
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [
    [
      0,
      113401
    ],
    "- **Fidélité** : ton de la compagnie qui « cite » (§1.3) ; audience de l'ICC (*Aliens*, 1986). Clause 14 reprise du §21 (CE-05) ; autres numéros de clause et répliques **[PROPOSÉ]**. Portrait de Halloran : substitut Canvas (buste sur écran CRT, emplacement `confrontation-halloran-crt`), aucune fidélité « 1:1 ».\n",
    [
      114169,
      678864
    ]
  ],
  "package.json": [
    [
      0,
      27807
    ],
    "    \"test:bibles:continuation:20261203:pass6\": \"node --test scripts/verify-costume-parts-v185.mjs scripts/verify-aliens1986-door-frames-v129.mjs scripts/verify-bibles-continuation-pass6-20261203.mjs scripts/verify-voyage-canopy-v191.mjs\"\n",
    [
      28409,
      28518
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      0,
      3242
    ],
    [
      3362,
      3530
    ],
    [
      3720,
      5398
    ],
    [
      5609,
      28040
    ],
    [
      28551,
      29398
    ],
    [
      29611,
      38243
    ]
  ],
  "scripts/verify-audit-v143.mjs": [
    [
      0,
      20062
    ],
    "  assert.equal(h.api.CACHE, 'atf-v143-bibles-continuation-pass6-20261203');\n",
    [
      20138,
      48511
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      0,
      5576
    ],
    [
      5698,
      5923
    ],
    [
      6181,
      8032
    ],
    [
      8137,
      8304
    ],
    [
      8546,
      74331
    ],
    [
      74430,
      74955
    ],
    [
      75186,
      75368
    ],
    [
      75422,
      82769
    ],
    [
      83155,
      83790
    ],
    [
      83947,
      89594
    ],
    [
      90069,
      93857
    ],
    "      const reviewedBibleMetadata = BIBLES_SOURCE_METADATA_PASS6_20261203.get(path) || BIBLES_SOURCE_METADATA_PASS5_20261203.get(path) || BIBLES_SOURCE_METADATA_PASS4_20261203.get(path) || BIBLES_SOURCE_METADATA_20261202.get(path);\n",
    [
      94140,
      96788
    ],
    [
      96855,
      96976
    ],
    [
      97108,
      98391
    ]
  ],
  "sw.js": [
    [
      0,
      91
    ],
    "const CACHE = 'atf-v143-bibles-continuation-pass6-20261203';\n",
    [
      152,
      4890
    ],
    [
      4929,
      4994
    ],
    [
      5079,
      52284
    ]
  ]
};
function publishedBeforeBiblesPass7(path, current) {
  const receipt = biblesPass7Successors[path], edits = biblesPass7PublishedRecovery[path];
  assert.ok(receipt && Array.isArray(edits), 'Missing bible pass 7 inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed bible pass 7 source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid bible pass 7 inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Bible pass 7 inverse edits must recover exact a2066f80 bytes: ' + path);
  return published;
}
function publishedBeforeBiblesPass6(path, current) {
  if (Object.hasOwn(biblesPass7PublishedRecovery, path)) current = publishedBeforeBiblesPass7(path, current);
  const receipt = biblesPass6Successors[path], edits = biblesPass6PublishedRecovery[path];
  assert.ok(receipt && Array.isArray(edits), 'Missing bible pass 6 inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed bible pass 6 source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid bible pass 6 inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Bible pass 6 inverse edits must recover exact 73aab333 bytes: ' + path);
  return published;
}
function publishedBeforeBiblesPass5(path, current) {
  if (Object.hasOwn(biblesPass6PublishedRecovery, path)) current = publishedBeforeBiblesPass6(path, current);
  else if (Object.hasOwn(biblesPass7PublishedRecovery, path)) current = publishedBeforeBiblesPass7(path, current);
  const receipt = biblesPass5Successors[path], edits = biblesPass5PublishedRecovery[path];
  assert.ok(receipt && Array.isArray(edits), 'Missing bible pass 5 inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed bible pass 5 source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid bible pass 5 inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Bible pass 5 inverse edits must recover exact ad140b3a bytes: ' + path);
  return published;
}
function publishedBeforeBiblesPass4(path, current) {
  if (Object.hasOwn(biblesPass5PublishedRecovery, path)) current = publishedBeforeBiblesPass5(path, current);
  else if (Object.hasOwn(biblesPass6PublishedRecovery, path)) current = publishedBeforeBiblesPass6(path, current);
  else if (Object.hasOwn(biblesPass7PublishedRecovery, path)) current = publishedBeforeBiblesPass7(path, current);
  const receipt = biblesPass4Successors[path], edits = biblesPass4PublishedRecovery[path];
  assert.ok(receipt && Array.isArray(edits), 'Missing bible pass 4 inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed bible pass 4 source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid bible pass 4 inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Bible pass 4 inverse edits must recover exact cea3d4ba bytes: ' + path);
  return published;
}
function publishedBeforeBiblesPass3(path, current) {
  if (Object.hasOwn(biblesPass4PublishedRecovery, path)) current = publishedBeforeBiblesPass4(path, current);
  else if (Object.hasOwn(biblesPass5PublishedRecovery, path)) current = publishedBeforeBiblesPass5(path, current);
  else if (Object.hasOwn(biblesPass6PublishedRecovery, path)) current = publishedBeforeBiblesPass6(path, current);
  else if (Object.hasOwn(biblesPass7PublishedRecovery, path)) current = publishedBeforeBiblesPass7(path, current);
  const receipt = biblesPass3Successors[path], edits = biblesPass3PublishedRecovery[path];
  assert.ok(receipt && Array.isArray(edits), 'Missing bible pass 3 inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed bible pass 3 source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid bible pass 3 inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Bible pass 3 inverse edits must recover exact 84962a3a bytes: ' + path);
  return published;
}
function publishedBeforeBiblesPass2(path, current) {
  if (Object.hasOwn(biblesPass3PublishedRecovery, path)) current = publishedBeforeBiblesPass3(path, current);
  else if (Object.hasOwn(biblesPass4PublishedRecovery, path)) current = publishedBeforeBiblesPass4(path, current);
  else if (Object.hasOwn(biblesPass5PublishedRecovery, path)) current = publishedBeforeBiblesPass5(path, current);
  else if (Object.hasOwn(biblesPass6PublishedRecovery, path)) current = publishedBeforeBiblesPass6(path, current);
  else if (Object.hasOwn(biblesPass7PublishedRecovery, path)) current = publishedBeforeBiblesPass7(path, current);
  const receipt = biblesPass2Successors[path], edits = biblesPass2PublishedRecovery[path];
  assert.ok(receipt && Array.isArray(edits), 'Missing bible pass 2 inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed bible pass 2 source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid bible pass 2 inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Bible pass 2 inverse edits must recover exact 2b45e222 bytes: ' + path);
  return published;
}
function publishedBeforeBibles(path, current) {
  if (Object.hasOwn(biblesPass2PublishedRecovery, path)) current = publishedBeforeBiblesPass2(path, current);
  else if (Object.hasOwn(biblesPass3PublishedRecovery, path)) current = publishedBeforeBiblesPass3(path, current);
  else if (Object.hasOwn(biblesPass4PublishedRecovery, path)) current = publishedBeforeBiblesPass4(path, current);
  else if (Object.hasOwn(biblesPass5PublishedRecovery, path)) current = publishedBeforeBiblesPass5(path, current);
  else if (Object.hasOwn(biblesPass6PublishedRecovery, path)) current = publishedBeforeBiblesPass6(path, current);
  else if (Object.hasOwn(biblesPass7PublishedRecovery, path)) current = publishedBeforeBiblesPass7(path, current);
  const receipt = biblesSuccessors[path], edits = biblesPublishedRecovery[path];
  assert.ok(receipt && Array.isArray(edits), 'Missing bible continuation inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed bible continuation source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid bible continuation inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Bible inverse edits must recover exact 9ea42ab0 bytes: ' + path);
  return published;
}
const beforeBibles = (path, digest) => {
  const beforePass7 = biblesPass7Successors[path]?.currentSha256 === digest
    ? biblesPass7Successors[path].previousSha256 : digest;
  const beforePass6 = biblesPass6Successors[path]?.currentSha256 === beforePass7
    ? biblesPass6Successors[path].previousSha256 : beforePass7;
  const beforePass5 = biblesPass5Successors[path]?.currentSha256 === beforePass6
    ? biblesPass5Successors[path].previousSha256 : beforePass6;
  const beforePass4 = biblesPass4Successors[path]?.currentSha256 === beforePass5
    ? biblesPass4Successors[path].previousSha256 : beforePass5;
  const beforePass3 = biblesPass3Successors[path]?.currentSha256 === beforePass4
    ? biblesPass3Successors[path].previousSha256 : beforePass4;
  const previous = biblesPass2Successors[path]?.currentSha256 === beforePass3
    ? biblesPass2Successors[path].previousSha256 : beforePass3;
  return biblesSuccessors[path]?.currentSha256 === previous
    ? biblesSuccessors[path].previousSha256 : previous;
};
const beforeGuide = (path, digest) => {
  const previous = beforeBibles(path, digest);
  return sharedGuideSuccessors[path]?.currentSha256 === previous
    ? sharedGuideSuccessors[path].previousSha256 : previous;
};
import { stripPostPasse12Links20261205, beforePostPasse12Links20261205, advancePostPasse12After20261205,
  postPasse12Paths20261205, readBeforePostPasse12Links20261205,
  reviewedCurrentPostPasse12Bytes20270102, reviewedCurrentPostPasse12ProfileBytes20270102 } from './post-passe12-recovery-20261205.mjs';

// BEGIN POST-PASSE-12 IMPORT BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205
import { BIBLES_TANTALUS_JOIN_BASELINE_20261205, BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205, reviewedBiblesTantalusJoin20261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205
import { CHATGPT_ARCHIVE_ADMISSION_BASELINE_20261205, CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205, reviewedChatgptArchiveAdmission20261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205
import { TANTALUS_ATELIER_ARCHIVE_BASELINE_20261205, TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205, reviewedTantalusAtelierArchive20261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT ALIEN_ISOLATION_DLC_SUCCESSORS_20261205
import { ALIEN_ISOLATION_DLC_BASELINE_20261205, ALIEN_ISOLATION_DLC_SUCCESSORS_20261205, reviewedAlienIsolationDlc20261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT ALIEN_ISOLATION_DLC_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT HORS_DES_OMBRES_DLC_SUCCESSORS_20261205
import { HORS_DES_OMBRES_DLC_BASELINE_20261205, HORS_DES_OMBRES_DLC_SUCCESSORS_20261205, reviewedHorsDesOmbresDlc20261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT HORS_DES_OMBRES_DLC_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205
import { MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_BASELINE_20261205, MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedMerDesChagrinsDlcSuccessors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205
import { AVP_REFERENCE_V002_SUCCESSORS_20261205_BASELINE_20261205, AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedAvpReferenceV002Successors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205
import { FIORINA_SPRITES_V117_SUCCESSORS_20261205_BASELINE_20261205, FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedFiorinaSpritesV117Successors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205
import { DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_BASELINE_20261205, DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedDlcSourceArchivesSuccessors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205
import { ADDED_CINEMATICS_SUCCESSORS_20261205_BASELINE_20261205, ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedAddedCinematicsSuccessors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205
import { TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_BASELINE_20261205, TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedTantalusOwnerDecisionsSuccessors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205
import { REVIEW_REINES_MIRE_SUCCESSORS_20261205_BASELINE_20261205, REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedReviewReinesMireSuccessors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205
import { REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_BASELINE_20261205, REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedReviewPrologueActe2Successors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205
import { REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_BASELINE_20261205, REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205, reviewedReviewInterludeFinSuccessors2026120520261205 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205
// BEGIN POST-PASSE-12 IMPORT REVIEW_DECISIONS_A_SUCCESSORS_20261206
import { REVIEW_DECISIONS_A_BASELINE_20261206, REVIEW_DECISIONS_A_SUCCESSORS_20261206, reviewedReviewDecisionsA20261206 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_DECISIONS_A_SUCCESSORS_20261206
// BEGIN POST-PASSE-12 IMPORT REVIEW_DECISIONS_B_SUCCESSORS_20261206
import { REVIEW_DECISIONS_B_BASELINE_20261206, REVIEW_DECISIONS_B_SUCCESSORS_20261206, reviewedReviewDecisionsB20261206 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_DECISIONS_B_SUCCESSORS_20261206
// BEGIN POST-PASSE-12 IMPORT REVIEW_DECISIONS_C_SUCCESSORS_20261206
import { REVIEW_DECISIONS_C_BASELINE_20261206, REVIEW_DECISIONS_C_SUCCESSORS_20261206, reviewedReviewDecisionsC20261206 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_DECISIONS_C_SUCCESSORS_20261206
// BEGIN POST-PASSE-12 IMPORT XENO_TRIALS_V250_PORT_SUCCESSORS_20261206
import { XENO_TRIALS_V250_PORT_BASELINE_20261206, XENO_TRIALS_V250_PORT_SUCCESSORS_20261206, reviewedXenoTrialsV250Port20261206 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT XENO_TRIALS_V250_PORT_SUCCESSORS_20261206
// BEGIN POST-PASSE-12 IMPORT REVIEW_DECISIONS_D_SUCCESSORS_20261206
import { REVIEW_DECISIONS_D_BASELINE_20261206, REVIEW_DECISIONS_D_SUCCESSORS_20261206, reviewedReviewDecisionsD20261206 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_DECISIONS_D_SUCCESSORS_20261206
// BEGIN POST-PASSE-12 IMPORT REVIEW_DECISIONS_E_SUCCESSORS_20261206
import { REVIEW_DECISIONS_E_BASELINE_20261206, REVIEW_DECISIONS_E_SUCCESSORS_20261206, reviewedReviewDecisionsE20261206 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT REVIEW_DECISIONS_E_SUCCESSORS_20261206
// BEGIN POST-PASSE-12 IMPORT NEXT_GEN_RENDER_SUCCESSORS_20261222
import { NEXT_GEN_RENDER_BASELINE_20261222, NEXT_GEN_RENDER_SUCCESSORS_20261222, reviewedNextGenRender20261222 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT NEXT_GEN_RENDER_SUCCESSORS_20261222
// BEGIN POST-PASSE-12 IMPORT WEATHER_PLAY_SUCCESSORS_20261223
import { WEATHER_PLAY_BASELINE_20261223, WEATHER_PLAY_SUCCESSORS_20261223, reviewedWeatherPlay20261223 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT WEATHER_PLAY_SUCCESSORS_20261223
// BEGIN POST-PASSE-12 IMPORT SAURIA_LANDSCAPE_SUCCESSORS_20261224
import { SAURIA_LANDSCAPE_BASELINE_20261224, SAURIA_LANDSCAPE_SUCCESSORS_20261224, reviewedSauriaLandscape20261224 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT SAURIA_LANDSCAPE_SUCCESSORS_20261224
// BEGIN POST-PASSE-12 IMPORT ECHO_BASIN_AIR_SUCCESSORS_20261225
import { ECHO_BASIN_AIR_BASELINE_20261225, ECHO_BASIN_AIR_SUCCESSORS_20261225, reviewedEchoBasinAir20261225 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT ECHO_BASIN_AIR_SUCCESSORS_20261225
// BEGIN POST-PASSE-12 IMPORT WEAPON_FIGURES_SUCCESSORS_20261226
import { WEAPON_FIGURES_BASELINE_20261226, WEAPON_FIGURES_SUCCESSORS_20261226, reviewedWeaponFigures20261226 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT WEAPON_FIGURES_SUCCESSORS_20261226
// BEGIN POST-PASSE-12 IMPORT FRANCHISE_FIGURES_SUCCESSORS_20261227
import { FRANCHISE_FIGURES_BASELINE_20261227, FRANCHISE_FIGURES_SUCCESSORS_20261227, reviewedFranchiseFigures20261227 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT FRANCHISE_FIGURES_SUCCESSORS_20261227
// BEGIN POST-PASSE-12 IMPORT WEAPON_SHAPES_SUCCESSORS_20261228
import { WEAPON_SHAPES_BASELINE_20261228, WEAPON_SHAPES_SUCCESSORS_20261228, reviewedWeaponShapes20261228 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT WEAPON_SHAPES_SUCCESSORS_20261228
// BEGIN POST-PASSE-12 IMPORT COSTUME_LOCKER_SUCCESSORS_20261229
import { COSTUME_LOCKER_BASELINE_20261229, COSTUME_LOCKER_SUCCESSORS_20261229, reviewedCostumeLocker20261229 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT COSTUME_LOCKER_SUCCESSORS_20261229
// BEGIN POST-PASSE-12 IMPORT BODY_POSTURE_SUCCESSORS_20261230
import { BODY_POSTURE_BASELINE_20261230, BODY_POSTURE_SUCCESSORS_20261230, reviewedBodyPosture20261230 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT BODY_POSTURE_SUCCESSORS_20261230
// BEGIN POST-PASSE-12 IMPORT CIVILIAN_STANCE_SUCCESSORS_20261231
import { CIVILIAN_STANCE_BASELINE_20261231, CIVILIAN_STANCE_SUCCESSORS_20261231, reviewedCivilianStance20261231 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT CIVILIAN_STANCE_SUCCESSORS_20261231
// BEGIN POST-PASSE-12 IMPORT PAINTED_RETURNS_SUCCESSORS_20270101
import { PAINTED_RETURNS_BASELINE_20270101, PAINTED_RETURNS_SUCCESSORS_20270101, reviewedPaintedReturns20270101 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT PAINTED_RETURNS_SUCCESSORS_20270101
// BEGIN POST-PASSE-12 IMPORT CONTROL_ARCH_SUCCESSORS_20270102
import { CONTROL_ARCH_BASELINE_20270102, CONTROL_ARCH_SUCCESSORS_20270102, reviewedControlArch20270102 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT CONTROL_ARCH_SUCCESSORS_20270102
// BEGIN POST-PASSE-12 IMPORT XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227
import { XENO_REFERENCE_BIOFORGE_V251_BASELINE_20261227, XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227, reviewedXenoReferenceBioforgeV25120261227 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227
// BEGIN POST-PASSE-12 IMPORT XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227
import { XENO_REFERENCE_PRODUCTION_V252_BASELINE_20261227, XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227, reviewedXenoReferenceProductionV25220261227 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227
// BEGIN POST-PASSE-12 IMPORT XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228
import { XENO_REFERENCE_ACTIONS_V253_BASELINE_20261228, XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228, reviewedXenoReferenceActionsV25320261228 } from './audit-dlc-avp-2004-20261125.mjs';
// END POST-PASSE-12 IMPORT XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228
function readCurrent(path) {
  const head = readLive(path);
  const bytes = Object.hasOwn(biblesPublishedRecovery, path) ? publishedBeforeBibles(path, head)
    : Object.hasOwn(biblesPass2PublishedRecovery, path) ? publishedBeforeBiblesPass2(path, head)
    : Object.hasOwn(biblesPass3PublishedRecovery, path) ? publishedBeforeBiblesPass3(path, head)
    : Object.hasOwn(biblesPass4PublishedRecovery, path) ? publishedBeforeBiblesPass4(path, head)
    : Object.hasOwn(biblesPass5PublishedRecovery, path) ? publishedBeforeBiblesPass5(path, head)
    : Object.hasOwn(biblesPass6PublishedRecovery, path) ? publishedBeforeBiblesPass6(path, head)
    : Object.hasOwn(biblesPass7PublishedRecovery, path) ? publishedBeforeBiblesPass7(path, head) : head;
  // After the 2026-12-05 join the bible inverse edits already reach the
  // passe 12 filter bytes; only the relief branch bytes still carry the exclusion.
  if (path === reliefGuardPath && sha(bytes) !== reliefSuccessors[path].previousSha256) {
    const receipt = reliefSuccessors[path];
    assert.equal(sha(bytes), receipt.currentSha256, 'Unreviewed live relief build filter');
    const source = bytes.toString('utf8');
    assert.equal(source.split(reliefExclusion).length, 2);
    const original = Buffer.from(source.replace(reliefExclusion, ''));
    assert.equal(sha(original), receipt.previousSha256, 'Exact pre-relief filter not recovered');
    return original;
  }
  if (path !== guidePath) return bytes;
  const receipt = sharedGuideSuccessors[path], tail = Buffer.from(guideSuffix);
  assert.equal(sha(bytes), receipt.currentSha256, 'Unreviewed shared skill guidance');
  assert.deepEqual(bytes.subarray(bytes.length-tail.length), tail, 'Unexpected CodeGraph appendix');
  const previous = bytes.subarray(0, bytes.length-tail.length);
  assert.equal(sha(previous), receipt.previousSha256, 'Unreviewed previous guidance');
  return previous;
}
const beforeRelief = (path, digest) => reliefSuccessors[path]?.currentSha256 === digest
  ? reliefSuccessors[path].previousSha256 : digest;
const beforeAfterPasse12 = (path, digest) => beforeRelief(path, beforeGuide(path, beforePostPasse12Links20261205(path, digest)));
const advanceOnlyPasse12 = (path, endpoint) => beforeAfterPasse12(path, advanceOnlyLatest(path, endpoint));
const advancePasse12 = (path, endpoint) => beforeAfterPasse12(path, advanceLatest(path, endpoint));
const advanceAliensPasse12 = (path, endpoint) => beforeAfterPasse12(path, advanceAliensLatest(path, endpoint));
const runtimeViewPasse12 = view => Object.freeze(Object.fromEntries(Object.entries(runtimeViewLatest(view))
  .map(([path,digest]) => [path,beforeAfterPasse12(path,digest)])));
const currentAfterPasse12Reader = reader => path => {
  const bytes = reader(path);
  // A path first changed by a bible pass and then by a tail link reads as the
  // tail-stripped bible endpoint (readLive): it also stands for the live bytes.
  if (postPasse12Paths20261205().has(path) && [beforeAfterPasse12(path, sha(readHead(path))),
    beforePostPasse12Links20261205(path, sha(readHead(path)))].includes(sha(bytes))) return readHead(path);
  if (biblesSuccessors[path]?.previousSha256 === sha(bytes)
    || biblesPass2Successors[path]?.previousSha256 === sha(bytes)
    || biblesPass3Successors[path]?.previousSha256 === sha(bytes)
    || biblesPass4Successors[path]?.previousSha256 === sha(bytes)
    || biblesPass5Successors[path]?.previousSha256 === sha(bytes)
    || biblesPass6Successors[path]?.previousSha256 === sha(bytes)
    || biblesPass7Successors[path]?.previousSha256 === sha(bytes)) return readHead(path);
  if (path === reliefGuardPath && sha(bytes) === reliefSuccessors[path].previousSha256) return readHead(path);
  return path===guidePath && sha(bytes)===sharedGuideSuccessors[path].previousSha256 ? readHead(path) : bytes;
};
const verifyPasse12 = (reader = readCurrent) => verifyLatest(currentAfterPasse12Reader(reader));

// Tantalus passe 12 follows the published ba7d8a4d head. Every historical test
// below keeps its original assertions and literals: it reads the exact ba7d8a4d
// bytes, rebuilt from the current files by the recorded inverse edits and checked
// against the receipt, and it sees each chain one link before the new terminal.
// The passe 12 tests at the end of this file cover that last link on real bytes.
// BEGIN TANTALUS PASSE 12 PUBLISHED RECOVERY 20261128
const passe12PublishedRecovery = {
  ".gitattributes": [[0, 5346]],
  ".vercelignore": [[0, 6134]],
  "AGENTS.md": [[0, 4531], "- Lanceur de scènes caché. En développement : `npm run dev`, puis `/devtools/` (ou `/dev`). Dans le build public (décision du propriétaire du 2026-11-23) : `/<chemin>/`, où `<chemin>` vaut `labo-tantalus-v188` par défaut et se change au build par la variable `ATF_DEV_TOOLS_PATH` (un segment de 8 à 64 caractères `a-z`, `0-9`, `-`), par exemple dans les variables d'environnement de l'hébergeur, sans la consigner dans le dépôt.\n", [5158, 8530]],
  "docs/arsenal/README.md": [[0, 43767]],
  "docs/development/AUDIT_CONTENU_V188.md": [[0, 13094], "| Campagne 1 *La Saison des Reines* (§14) | Partiel | Spec 011 : appel après l'Acte V, acceptation, sauts vers Nacre-7, Echo Basin et TR-0 ; trois arcs jouables de bout en bout (9 missions propres d'histoire, 4 chapitres réutilisés, 9 annexes, 6 contrats) sur gabarits génériques ; choix de Rask et du Praetorian, crise de l'œuf saisi à bord, comptes rendus et fin nuancée ; CQ-01 à CQ-06 jouées en primitives ; quêtes `ship-q-*` et bestiaire. Manquent : niveaux dédiés, **art**, variantes de castes, arme anti-Reine, statistiques Cheyenne/smartgun, recrue Navarre, effets sur la campagne 5 |\n", [13834, 119263], [121804, 126005], [128110, 128199], "Outil de développement, pas du contenu joueur. Livré : lanceur caché (`/devtools/` sur `npm run dev` ; dans le build public sous un dossier discret, `labo-tantalus-v188` par défaut ou `ATF_DEV_TOOLS_PATH`, depuis la décision du propriétaire du 2026-11-23 ; environ 650 entrées générées depuis les registres : prologue, hubs Tantalus et Asphodèle, campagne principale, fins, colonie, station, Saison des Reines, cinématiques, opérations spéciales, toutes les campagnes, checkpoints de phase des niveaux dédiés), fixtures construites par les règles du jeu et validées (`migrateSave`, `inspectSaveSlotV78`), stockage isolé, options et surcouches, stand de tir dans le moteur réel avec mesures et export des réglages. Livré caché dans le build public : discrétion sans contrôle d'accès, isolation côté client par le premier script de `index.html` (actif pour `?atf-dev=v188` seulement), hors précache du service worker, panneaux utilisables au doigt à 390×844 (émulation Chromium). Non livré (spec 012, `tasks.md`) : essai sur l'hébergeur et sur un téléphone réels, contrôle d'accès, checkpoints internes de la course du convoi et des chapitres V131, retours ARBITER 02-06 (reçus runtime), réglage des ordres d'escouade gelés, traces des tirs instantanés, surcouches en profondeur.\n", [129511, 136217], "| Ravitaillement (P-1) | La colonie rend du ravitaillement (+8 par mission réussie, +4 par niveau de chantier validé, **[PROPOSÉ]**) ; sources affichées au Commandement ; refus de départ conservé ; simulation de la ligne principale testée | Carburant non décidé (stock de départ égal au coût des 16 sorties) ; équilibrage non éprouvé en partie réelle |\n", [136895, 138550]],
  "docs/development/QUESTIONS_PROPRIETAIRE_V188.md": [[0, 61951], "| R10 | Issue « équipe évacuée » de la crise | La crise est close avec les dégâts des règles existantes du hub ; l'arc 3 s'ouvre | Réarmer la crise jusqu'à la victoire, comme l'Interlude |\n", [62266, 64150], "| R20 | Nombre de créatures de la crise de l'œuf | Une seule (`QUEENS_EGG_CRISIS_COUNT_V188 = 1`) : un œuf, une créature, comme le disent les scènes ; le compte dérivé par le hub (cinq menaces lors de l'essai) est remplacé sur la crise créée. Le combat est donc court | Garder le compte dérivé par le hub (plus de combat, à expliquer dans les textes) ; une créature unique plus résistante |\n", [64635, 71170], "| B-A1 | Armes dont seul le nom vient du suivi (six armes d'*Alien Resurrection*) | Ajoutées et jouables comme adaptation de classe, tout en [PROPOSÉ], étiquetées « page non relue » | Les retirer de la vente jusqu'à relecture de la source |\n| B-A2 | Familles reportées (*Fireteam Elite* 17, *Colonial Marines* 14, *Fireteam Elite 2* 16, *Alien RPG* 5, engins d'*Isolation*, comics, romans) | Non ajoutées : listes inaccessibles pendant le lot (HTTP 403/402) ou sans source au niveau de l'arme | Les ajouter sur le seul nom du suivi, comme B-A1 |\n", [71924, 72059], "| B-A4 | Tir secondaire (lance-grenades U1 du M41A, combinaison de Ripley, F90 + SL40, M41A/2) | Non fait : touche et affichage à décider avec les réglages des commandes | Lot dédié ; touche proposée à choisir |\n| B-A5 | Capacité du VP70 | 52 (valeur de jeu) avec chargeur physique | 18 (arme réelle) : changement d'équilibrage |\n", [72592, 77773], "| — | **Libellés génériques** (« Soutes dépressurisées… ») dans les niveaux de la station | Onze noms de zone FR/EN propres à la station sur les plaques, la ligne de zone et le plan local de S1-S4 | Noms à confirmer |\n", [78109, 79191], "| Q-S9-7 | Forme de l'aide de Grue | La vague est réduite ; deux récupérateurs en silhouette à la cloison | Alliés armés qui tirent (comportement d'escouade à écrire) |\n", [79486, 79631], "| B7 | Le protocole doit-il changer une règle de la Bioforge ? | Non : texte, loyauté, stress et recherche seulement | Harlow : purge automatique en fin de session ; BISHOP-9 : un spécimen gardé pour la session suivante |\n| B8 | Quand le débat se présente-t-il ? | À la première visite à la Bioforge, dès le début de la partie | Après l'Acte I (le sceau), pour que la pièce du dossier soit disponible |\n", [80216, 82644], "- **Q-012-1 [PRODUCTION].** Garder le nom par défaut public `labo-tantalus-v188` ou poser `ATF_DEV_TOOLS_PATH` chez l'hébergeur (recommandé si la discrétion compte) ? Dans ce cas l'adresse n'est connue que de ceux à qui elle est donnée, sans être protégée pour autant.\n", [83064, 90284], "### P-6. Carburant de la ligne principale [PRODUCTION]\n", [90525, 90978]],
  "docs/narrative/CAMPAGNE_PRINCIPALE.md": [[0, 65133], "1. **CIN-10 « Les quais déserts »** (30 s) — **[EXISTANT] (V188)**, à la prise de contrôle de QZ-17 : dropship d'Orlov, approche sous la pluie. Rook : « Quatre accès. Aucun ne répond. Le détecteur est calme. Trop calme. »\n", [65515, 72307], "3. Traque dans les ponts 2 et 3 avec les systèmes de survie **[EXISTANT]** comme système (soudure de portes, routage d'énergie, caméras, acide persistant).\n", [72732, 77232], "7. Arrivée aux murs de Port-Méridien : la course débouche sur C5 (§6.2).\n", [77416, 82901], "| Créature capturée à l'Interlude (`story-quarantine-outcome` = `captured`) | Halloran l'exige en plus du dépôt ; *Tenir la colonie* déclenche une tentative de récupération à bord du Tantalus pendant C5. |\n", [83309, 90098], "#### `story-quai-nord` · Le quai nord (Horreur, ≈ 35 min)\n", [90282, 91492], "#### `story-route-depot` · La route du dépôt (Tension, ≈ 35 min)\n", [91607, 92568], "#### `story-moyeu` · Le moyeu (Horreur, ≈ 35 min)\n", [92711, 93687], "#### `story-recuperation` · L'atterrissage (Tension, ≈ 35 min)\n", [93825, 94402], "**Conséquences :** chaque information rapportée devient un avantage au conseil de guerre (§5.6, étape 1) : effectifs connus, matériel connu, ordre écrit. L'ordre écrit **n'est pas** une pièce du dossier : il prouve l'intention de récupérer, pas ce qui s'est passé.\n", [95056, 97660], "**Cinématiques ajoutées :** CIN-21, CIN-59, CIN-73 (CIN-49 n'est pas nécessaire : `story-route-depot` enchaîne sur CIN-50). Elles suivent les contraintes du §10.\n", [98076, 117732], "| `colony-c5` | **La nuit des murs** | Fin de l'Acte V | Les rescapés du dernier convoi franchissent les portes ; la ruche du dépôt suit. Tenir les murs reconstruits jusqu'à l'aube. Le niveau des chantiers détermine la difficulté. | `hold the extraction zone` | Siège, tourelles sentinelles, détecteur de mouvement. |\n", [118105, 123056], "**Ravitaillement rendu par la colonie (décision du 2026-11-23) [PROPOSÉ]** : chaque mission de Port-Méridien réussie rend **8** de ravitaillement (rejouées et contrats compris), chaque niveau de chantier validé **4** ; soute plafonnée à 100 (`COLONY_SUPPLY_RETURNS_V188`). Une sortie sur Cocyte coûte 6. Le Commandement affiche ces sources ; le bilan nomme le montant reçu. Le carburant n'est pas concerné.\n", [124062, 128014], "**C5 [PROPOSÉ].** Le niveau validé des Murs et sas règle la défense au lancement de `act5-port-walls` (une fois par lancement, pas à la reprise) : sas soudés +40 munitions ; mur nord blindage 60 ; tourelles sentinelles +80 munitions.\n", [128570, 211181], "| **Le carburant et les réserves sont comptés.** | Ressource `fuel` existante : choisir l'ordre des campagnes a un coût. |\n", [211397, 216769], [217034, 219259], "Les valeurs citées sont celles des mondes avant les 14 jours de simulation ; la table montre à côté la valeur du jour, souvent pire (« la situation à l'arrivée est pire que le message », §13.2). Fidélité : règle d'univers du projet (§1.3, §13.2) ; repère documenté, le silence de Hadley's Hope connu après coup et la traversée en hypersommeil du Sulaco (*Aliens*, 1986). Textes [PROPOSÉ]. Reste : vieillissement de l'équipage pendant le voyage, appels qui ouvrent les campagnes annexes (§13.3).\n", [228429, 228435], "## 14. Campagne annexe 1 — « La Saison des Reines » — [PARTIEL] V188 (spec 011 : cadre et arcs 1 à 3 sur gabarits génériques)\n", [228609, 243015], "« Partiel » ci-dessous signifie : jouable de bout en bout avec les systèmes existants, sur des gabarits de niveau génériques et avec un art provisoire. Aucun niveau dédié ni aucune image n'a été produit pour cette campagne.\n", [243372, 244951], "| Arc 2, histoire (§14.5) | Partiel | 2.1 `queens-2-1-relais`, 2.2 `queens-2-2-sol`, 2.3 chapitre **Broodstorm** (déplacé d'Acheron vers Echo Basin, identifiant conservé), 2.4 `queens-2-4-aire`, 2.5 `queens-2-5-carte` ; ordre strict ; orbite d'Echo Basin. Gabarits génériques : les faux signaux du détecteur (2.1), le sol qui s'ouvre (2.2) et le combat en hauteur (2.4) ne sont pas produits ; 2.4 se joue au sol contre la caste royale du catalogue |\n", [245515, 245806], "| Arc 3, histoire (§14.6) | Partiel | 3.1 `queens-3-1-peau`, 3.2 `queens-3-2-ombelle`, 3.3-3.4 chapitre **Le chant de la Reine-Mère**, 3.5 chapitre **TR-0 · la Ruche-monde** (tous deux déplacés de Cocyte vers TR-0, identifiants conservés) ; ordre strict ; orbite de TR-0. 3.1 et 3.2 sur gabarits génériques : l'alerte planétaire au bruit n'est pas produite |\n", [246228, 249004], "| Niveaux dédiés, art (§30) | Manquant | Toutes les missions propres à la campagne sur gabarits génériques ; emplacements `queens-*` en primitives ; aucune image |\n", [249280, 250374], [254969, 307689], [308585, 311978], [314053, 363396], [363835, 405909], [406094, 428779], [430161, 527477], [528170, 532716], "| P0-6 | Directeur de tension piloté par le registre | §53.3, §55.7 | Fait (V188) |\n", [532964, 533413], "| P1-1 | Comportements propres à chaque caste : plafond, contournement, fuite de la lumière, embuscade | §53.3 | Fait (V188) : drone (recul, plafond), rôdeur, embusqué |\n", [534201, 534317], "| P1-3 | Origines d'Echo-9 : choix au créateur et capacités bornées | §2.4, §55.6 | Fait (V188) : 19 capacités raccordées, dont 03, 11 et 16 selon les propositions du §56.6 ; fil caviardé lié à Asphodèle |\n| P1-4 | Difficulté à la carte (`custom`) | §55.4 | Fait (V188) |\n", [534870, 584755], "    - **« Quatre accès »** : un tableau dans le tube d'amarrage liste les quatre accès réels : sas principal, échelle de service, ascenseur de coque, conduit de maintenance.\n", [585121, 606344], [613938, 613942], [650043, 659018]],
  "index.html": [[0, 3530], [3658, 4694], [4779, 4949], [5024, 5314], [5385, 9376], "            <article class=\"command-select-v110\"><img src=\"/assets/openai/hub/rooms/command-briefing.png\" alt=\"Salle de briefing et table de préparation\"><p class=\"eyebrow\">ORDRES DISPONIBLES // ROUTES AUTORISÉES</p><h3>Prochaine affectation</h3><label>DESTINATION<select id=\"command-world-v110\" aria-label=\"Destination de la mission\"></select></label><label>ORDRE DE MISSION<select id=\"command-mission-v110\" aria-label=\"Ordre de mission\"></select></label><p id=\"command-mission-status-v110\" class=\"hint\" aria-live=\"polite\"></p><section id=\"story-dossier-v188\" class=\"story-dossier-v188\" aria-label=\"Dossier QZ17\"></section><section id=\"colony-reconstruction-v188\" class=\"story-dossier-v188 colony-reconstruction-v188\" aria-label=\"Reconstruction de Port-Méridien\"></section><section id=\"station-front-v188\" class=\"story-dossier-v188 station-front-v188\" aria-label=\"Station Asphodèle\"></section><section id=\"side-campaign-queens-v188\" class=\"story-dossier-v188 side-campaign-v188\" aria-label=\"La Saison des Reines\"></section><section id=\"crew-quests-v188\" class=\"story-dossier-v188 crew-quests-v188\" aria-label=\"Quêtes de l’équipage\"></section><section id=\"act5-panel-v188\" class=\"story-dossier-v188 act5-panel-v188\" aria-label=\"Acte V · Non viable\"></section></article>\n", [10786, 32483], "            <article class=\"panel\"><header><h3 data-i18n=\"settings.experience\">Expérience</h3></header><label data-i18n=\"settings.language\">LANGUE<select id=\"language-select-v185\"><option value=\"fr\">Français</option><option value=\"en\">English</option></select></label><label data-i18n=\"settings.difficulty\">DIFFICULTÉ<select id=\"setting-difficulty\"><option value=\"story\" data-i18n=\"settings.difficulty.story\">Histoire</option><option value=\"standard\" data-i18n=\"settings.difficulty.standard\">Standard</option><option value=\"nightmare\" data-i18n=\"settings.difficulty.nightmare\">Cauchemar</option><option value=\"custom\">À la carte</option></select></label><fieldset id=\"setting-custom-v188\" class=\"custom-difficulty-v188\" hidden><legend>DIFFICULTÉ À LA CARTE · récompense calculée</legend><label>SANTÉ DES ENNEMIS<input id=\"setting-custom-enemyHealth-v188\" type=\"range\" min=\"0.5\" max=\"2\" step=\"0.05\"></label><label>DÉGÂTS DES ENNEMIS<input id=\"setting-custom-enemyDamage-v188\" type=\"range\" min=\"0.5\" max=\"2\" step=\"0.05\"></label><label>VITESSE DES ENNEMIS<input id=\"setting-custom-enemySpeed-v188\" type=\"range\" min=\"0.8\" max=\"1.25\" step=\"0.05\"></label><label>APPARITIONS<input id=\"setting-custom-spawnMultiplier-v188\" type=\"range\" min=\"0.5\" max=\"2\" step=\"0.05\"></label><label>MUNITIONS TROUVÉES<input id=\"setting-custom-ammoFound-v188\" type=\"range\" min=\"0.5\" max=\"2\" step=\"0.05\"></label><label>FRÉQUENCE DES ALERTES<input id=\"setting-custom-alertFrequency-v188\" type=\"range\" min=\"0.5\" max=\"2\" step=\"0.05\"></label></fieldset><label><input id=\"setting-permadeath-v188\" type=\"checkbox\"> Mort définitive de l’équipage (désactivable, irréversible)</label><label data-i18n=\"settings.quality\">QUALITÉ<select id=\"setting-quality\"><option value=\"low\" data-i18n=\"settings.quality.low\">Basse</option><option value=\"high\" data-i18n=\"settings.quality.high\">Haute</option></select></label><label data-i18n=\"settings.contrast\">CONTRASTE<select id=\"setting-contrast\"><option value=\"standard\" data-i18n=\"settings.contrast.standard\">Standard</option><option value=\"high\" data-i18n=\"settings.contrast.high\">Renforcé</option></select></label><label data-i18n=\"settings.aim\">AIDE À LA VISÉE<select id=\"setting-aim-assist\"><option value=\"off\" data-i18n=\"settings.aim.off\">Désactivée</option><option value=\"standard\" data-i18n=\"settings.aim.standard\">Standard</option><option value=\"high\" data-i18n=\"settings.aim.high\">Forte</option></select></label><label data-i18n=\"settings.shake\">SECOUSSES CAMÉRA<input id=\"setting-screen-shake\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\"></label><label data-i18n=\"settings.coop\"><input id=\"setting-coop\" type=\"checkbox\"> Coop locale</label><label data-i18n=\"settings.motion\"><input id=\"setting-motion\" type=\"checkbox\"> Réduire les mouvements</label><label data-i18n=\"settings.subtitles\"><input id=\"setting-subtitles\" type=\"checkbox\"> Sous-titres</label><label><input id=\"setting-insertion-full-v188\" type=\"checkbox\"> Insertions : toujours la version complète</label><label><input id=\"setting-pump-manual-v188\" type=\"checkbox\"> Fusils à pompe : pompe manuelle (touche dédiée)</label><label>MODE DALTONIEN<select id=\"setting-colorblind-v188\"><option value=\"off\">Désactivé</option><option value=\"protanopia\">Protanopie</option><option value=\"deuteranopia\">Deutéranopie</option><option value=\"tritanopia\">Tritanopie</option></select></label><label>TAILLE DU TEXTE<select id=\"setting-text-scale-v188\"><option value=\"1\">Standard</option><option value=\"1.15\">Grande</option><option value=\"1.3\">Très grande</option></select></label><label data-i18n=\"settings.effects\">EFFETS AUDIO<input id=\"setting-effects\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\"></label><label data-i18n=\"settings.music\">MUSIQUE<input id=\"setting-music\" type=\"range\" min=\"0\" max=\"1\" step=\"0.05\"></label></article>\n", [36806, 40259], "          <div class=\"mission-touch-controls runtime-touch\" role=\"group\" aria-label=\"Contrôles tactiles de mission\"><button data-mission-key=\"KeyA\" aria-label=\"Aller à gauche\">←</button><button data-mission-key=\"KeyD\" aria-label=\"Aller à droite\">→</button><button data-mission-key=\"KeyW\" aria-label=\"Monter une échelle\">↑</button><button data-mission-key=\"KeyS\" aria-label=\"Descendre une échelle\">↓</button><button data-mission-key=\"Space\" aria-label=\"Sauter\">SAUT</button><button data-mission-key=\"KeyZ\" aria-label=\"Rester accroupi ou à couvert\">COUVERT</button><button data-mission-key=\"ShiftLeft\" aria-label=\"Viser sur place\">VISER</button><button data-mission-key=\"KeyF\" aria-label=\"Tirer\">F</button><button id=\"mission-melee-v124\" aria-label=\"Attaquer au corps à corps\">CQC</button><button id=\"mission-interact\">E</button><button id=\"mission-tracker\" aria-label=\"Activer le détecteur de mouvement\">Q</button><button id=\"mission-vehicle\">V</button><button id=\"mission-reload\">R</button><button id=\"mission-pump-v188\" aria-label=\"Pomper le fusil à pompe\" hidden>POMPE</button><button id=\"mission-medkit\">H</button><button id=\"mission-neuro-counter\" title=\"Contre-impulsion Neuro\">X</button></div>\n", [41585, 45021]],
  "package.json": [[0, 1150], "    \"test:weapons\": \"node --test scripts/verify-weapon-presentation-profiles-v124.mjs scripts/verify-weapon-effects-v124.mjs scripts/verify-weapon-runtime-v124.mjs scripts/verify-held-weapon-v125.mjs scripts/verify-weapon-image-cache-v125.mjs scripts/verify-weapon-arsenal-v167.mjs scripts/verify-weapon-magazine-world-v168.mjs scripts/verify-weapon-attachments-v168.mjs scripts/verify-weapon-fidelity-v170.mjs scripts/verify-weapon-research-v171.mjs scripts/verify-weapon-special-feeds-v171.mjs scripts/verify-weapon-underbarrel-v174.mjs scripts/verify-armory-art-installer-v171.mjs scripts/verify-armory-resupply-v174.mjs scripts/verify-weapon-conservation-v177.mjs scripts/verify-weapon-feed-admission-v193.mjs scripts/verify-weapon-arsenal-v188.mjs scripts/verify-weapon-franchise-v188.mjs\",\n", [1993, 8545], [8923, 9643], "    \"test:priorities:v188\": \"node --test scripts/verify-tantalus-priorities-v188.mjs scripts/verify-tension-director-v188.mjs scripts/verify-story-slice-v188.mjs scripts/verify-audio-cues-v188.mjs scripts/verify-combat-feel-v188.mjs scripts/verify-run-options-v188.mjs scripts/verify-accessibility-v188.mjs scripts/verify-reactive-lines-v188.mjs scripts/verify-caste-behaviors-v188.mjs scripts/verify-origin-abilities-v188.mjs scripts/verify-story-cinematics-v188.mjs scripts/verify-story-dossier-v188.mjs scripts/verify-colony-reconstruction-v188.mjs scripts/verify-intro-v188.mjs scripts/verify-title-vfx-v188.mjs scripts/verify-ingame-staging-v188.mjs scripts/verify-hub-depth-rooms-v188.mjs scripts/verify-mission-depth-v188.mjs scripts/verify-cinematic-coherence-v188.mjs scripts/verify-qz17-coherence-v188.mjs scripts/verify-quay-coherence-v188.mjs scripts/verify-prologue-rooms-v188.mjs scripts/verify-bugfix-campaign-v188.mjs scripts/verify-bugfix-first-hour-v188.mjs scripts/verify-bugfix-story-missions-v188.mjs scripts/verify-bugfix-hub-ui-v188.mjs scripts/verify-bugfix-interaction-v188.mjs scripts/verify-bugfix-mobile-ui-v188.mjs scripts/verify-bugfix-hub-story-v188.mjs scripts/verify-bugfix-i18n-v188.mjs scripts/verify-bugfix-systems-v188.mjs scripts/verify-bugfix-i18n-ui-v188.mjs scripts/verify-bugfix-missions-generic-v188.mjs scripts/verify-bugfix-interaction-modes-v188.mjs scripts/verify-bugfix-audio-settings-v188.mjs scripts/verify-bugfix-insertion-v188.mjs scripts/verify-bugfix-texts-v188.mjs scripts/verify-bugfix-playthrough-v188.mjs scripts/verify-placeholder-portraits-v188.mjs scripts/verify-colony-portraits-v188.mjs scripts/verify-bugfix-decisions-v188.mjs scripts/verify-insertion-cinematic-v188.mjs scripts/verify-dropship-handover-v188.mjs scripts/verify-depth-holds-v188.mjs scripts/verify-bugfix-playthrough-modes-v188.mjs scripts/verify-content-gaps-v188.mjs scripts/verify-vfx-v188.mjs scripts/verify-gameplay-gaps-v188.mjs scripts/verify-asphodele-hub-v188.mjs scripts/verify-asphodele-hub-2-v188.mjs scripts/verify-creature-scale-v188.mjs scripts/verify-colony-crew-v188.mjs scripts/verify-colony-levels-v188.mjs scripts/verify-visual-fixes-v188.mjs scripts/verify-act5-endings-v188.mjs scripts/verify-act5-convoy-race-v188.mjs scripts/verify-m577-everywhere-v188.mjs scripts/verify-confrontation-v188.mjs scripts/verify-cargo-matriarch-art-v188.mjs scripts/verify-manta-art-v188.mjs scripts/verify-hadal-player-art-v188.mjs scripts/verify-broodstorm-queen-art-v188.mjs scripts/verify-queen-mother-art-v188.mjs scripts/verify-queen-mother-guard-art-v188.mjs scripts/verify-queen-mother-choir-art-v188.mjs scripts/verify-station-levels-v188.mjs scripts/verify-side-campaign-queens-v188.mjs scripts/verify-bugfix-full-run-v188.mjs scripts/verify-owner-decisions-20261123-v188.mjs scripts/verify-dev-tools-v188.mjs scripts/verify-bioforge-lab-v188.mjs\",\n", [13477, 24205], "    \"test:dlc:aliens1986\": \"npm --prefix modules/aliens-1986/v114 run check && node --test scripts/verify-aliens1986-dlc-integration.mjs\",\n", [24450, 25665], "    \"qa:covenant:playthrough\": \"node modules/covenant/qa/release-playthrough-v10.cjs\"\n", [26369, 26478]],
  "scripts/audit-native-qa-resources-v187.mjs": [[0, 1533], [14163, 15991], "  if (path !== receipt.path) return endpoint;\n", [16078, 16289], "  return receipt.currentSha256;\n", [16362, 24323]],
  "scripts/build-dev-tools-v188.mjs": [[0, 1756], "export const DEV_TOOLS_DEFAULT_PATH_V188 = 'labo-tantalus-v188';\n", [1812, 7363]],
  "scripts/build.mjs": [[141, 7338], [7422, 9319]],
  "scripts/dev.mjs": [[414, 1696], [2641, 3149], [3223, 3498], [3745, 4041], "    const body = file === join(root, 'index.html') ? shellHtml(bytes.toString('utf8')) : bytes;\n", [4232, 4893], "    if (extname(file) || request.url?.startsWith('/assets/')) {\n", [4993, 5497]],
  "scripts/i18n-tantalus-xeno-merge-v188.mjs": [[0, 64379], "      \"65 MONDES // COLONIES SIMULÉES\"\n", [96854, 103046], "      \"CONFIRMER · {0}\"\n", [105707, 107518]],
  "scripts/qa-title-compositions-v163.py": [[0, 19005], "                    # Real arrow keys exercise the complete focus ring including\n                    # the deferred Forge button without entering that workspace.\n", [19165, 19309], "                    expected_focus = ['title-continue', 'title-new', 'title-dlc', 'title-forge',\n                                      'title-aliens1986', 'title-covenant', 'title-options']\n", [19543, 19887], [20045, 23610]],
  "scripts/verify-accessibility-v188.mjs": [[0, 1694], "  assert.equal(KEY_ACTIONS_V188.length, 15); // 14 + the manual pump (owner decision 2026-11-23)\n", [1813, 6849]],
  "scripts/verify-act5-endings-v188.mjs": [[0, 602], "import { projectFiorinaHistoricalCampaignsV188 } from './audit-tantalus-priorities-v188.mjs';\n", [772, 6932], "  assert.equal(CAMPAIGNS.length, 527);\n", [7049, 39195], "  assert.match(facts.cassius, /the living first/); assert.match(facts.dossier, /6\\/7/); assert.match(facts.dossier, /badge signer is established/);\n", [39343, 48856]],
  "scripts/verify-audit-continuation-v157.mjs": [[0, 2051], "// The V157 record is historical: the V188 pending-plaque weapons (spec 014) came later.\n", [2265, 2391], "  total: liveCatalogueCounts.total - WEAPON_ADDITION_IDS_V188.length };\n", [2579, 18900]],
  "scripts/verify-audit-v143.mjs": [[0, 155], "import { readFile } from 'node:fs/promises';\n", [209, 349], "import { projectFiorinaHistoricalCampaignsV188 } from './audit-tantalus-priorities-v188.mjs';\n", [519, 8838], "  assert.equal(CAMPAIGNS.length, 527);\n", [8955, 10385], "  assert.equal(new Set(CAMPAIGNS.map(c => c.id)).size, 527);\n", [10471, 20062], "  assert.equal(h.api.CACHE, 'atf-v143-tantalus-decisions-arsenal-franchise-collier-s1-debat-bioforge-reines-arcs-fiorina-sprites-v116-20261125');\n", [20188, 35538], [36674, 47826]],
  "scripts/verify-campaign-lethe-v163.mjs": [[0, 82], [373, 23874], "  const dependencies = { saveSystem: system, deriveStoryCampaignV188, markStoryDebriefSeenV188, STORY_RELAY_CAMPAIGN_ID_V188, campaignObjectiveLabelV188, researchBonusRowV188: () => '', colonyPreparationCrewV188, clone, CAMPAIGNS, WORLDS, CREW, WEAPONS, EQUIPMENT, VEHICLES,\n", [24293, 34962]],
  "scripts/verify-campaign-story-v160.mjs": [[0, 82], [421, 39485], "  const dependencies = { saveSystem: system, deriveStoryCampaignV188, markStoryDebriefSeenV188, campaignObjectiveLabelV188, researchBonusRowV188: () => '', colonyPreparationCrewV188, STORY_RELAY_CAMPAIGN_ID_V188, clone, preserveCampaignStoryReturnV160,\n", [39815, 41305], "    launchCampaign() {}, abandonBlockedOperationV69() {}, renderCommandMissionsV110() {},\n", [41462, 45225], "  assert.notEqual(frame(), replaced, 'the real renderer recreates the media element');\n", [45433, 63703], "    missionNameV188: entry => entry.name, renderSpecialOperationsV67() {},\n", [63992, 64359], "    recordCampaignStoryReviewV160, recordLetheContinuityReviewV163, campaignObjectiveLabelV188, researchBonusRowV188: () => '', colonyPreparationCrewV188,\n", [64591, 81928]],
  "scripts/verify-colony-crew-v188.mjs": [[0, 672], "import { projectFiorinaHistoricalCampaignsV188 } from './audit-tantalus-priorities-v188.mjs';\n", [842, 2504], "import { applyJumpTravelTimeV188 } from '../src/galaxy-travel-v188.js';\n", [2597, 4742], "  assert.equal(CAMPAIGNS.length, 527);\n", [4859, 11990], "test('C5 « La nuit des murs » is act5-port-walls: the walls set the launch bonus, once per launch; its reward is paid once', () => {\n", [12112, 12616], "  assert.deepEqual(applyColonyC5LaunchV188(save, COLONY_C5_CAMPAIGN_ID_V188), { level: 2, ammo: 40, armour: 60 });\n  assert.equal(save.player.ammo.primary, 140); assert.equal(save.player.armor, 60);\n", [12940, 16955], "  assert.equal(CREW_QUESTS_ALL_V188.length, 20); assert.equal(CREW_QUESTS_ALL_V188[16].id, 'ship-bioforge');\n  assert.deepEqual(CREW_QUESTS_ALL_V188.slice(17).map(quest => quest.id), ['ship-q-doyle', 'ship-q-orlov', 'ship-q-harlow']);\n", [17304, 25416], "  for (const message of added) { assert.equal(message.receivedDay, 17); assert.ok(message.sentDay < 17 && message.sentDay >= 3, message.kind); }\n", [25700, 43318]],
  "scripts/verify-depth-holds-v188.mjs": [[0, 4001], "  assert.deepEqual(DEPTH_HOLD_IDS_V188, ['qz17-cargo-hold', 'freighter-cargo-hold', 'lethe-quarantine-hold', 'colony-c1-port-corridor', 'station-s1-docking-collar']);\n", [4323, 25079]],
  "scripts/verify-native-qa-resources-v187.mjs": [[0, 756], "  reviewedObscuraDigest20261115, verifyObscuraSources20261115\n", [853, 9273], "  assert.equal(reviewedObscuraDigest20261115(receipt.path, receipt.previousSha256), receipt.currentSha256);\n", [9522, 13384]],
  "scripts/verify-placeables-extension-v132.mjs": [[0, 14844], [15130, 15460], [15506, 34991]],
  "scripts/verify-public-release-v86.mjs": [[379, 28258], [29237, 33210], [33251, 33798], [33880, 34817], [35714, 36523], [36767, 37204], [37295, 37461], [38034, 44777], [45135, 71950], [72461, 81983], [82576, 84355], [84512, 86661]],
  "scripts/verify-story-cinematics-v188.mjs": [[0, 1687], "  assert.deepEqual(CINEMATIC_IDS_V188, ['cin-00', 'cin-01', 'cin-p2', 'cin-02', 'cin-03', 'cin-p3-wren', 'cin-p3-ferro', 'cin-20', 'cin-10', 'cin-11', 'cin-qz17-retour', 'cin-doyenne', 'cin-31', 'cin-50', 'cin-51', 'cin-40', 'cin-41', 'cin-60', 'cin-61', 'cin-90-relay', 'cin-90-freight', 'cin-90-living', 'cin-92', 'cin-99-credits', 'cin-20-rook', 'cin-70', 'cin-71', 'cin-72', 'cin-cq-01', 'cin-cq-02', 'cin-cq-03', 'cin-cq-04', 'cin-cq-05', 'cin-cq-06']); // V188 spec 006: + Act V and endings; spec 007: + the station cinematics; spec 011: + CQ-01 to CQ-06\n", [2306, 4166], "    'Quatre accès. Aucun ne répond. Le détecteur est calme. Trop calme.', 'Ne concluez pas. Rapportez.',\n", [4286, 36448]],
  "scripts/verify-story-slice-v188.mjs": [[0, 6332], "  const plan = app.indexOf('strategy.plannedCampaignId)\\n'), story = app.indexOf('deriveStoryCampaignV188(saveSystem.data).recommendedCampaignId', plan);\n", [6666, 14186]],
  "scripts/verify-tantalus-priorities-v188.mjs": [[0, 2072], [2310, 6253], "  const campaigns = projectFiorinaHistoricalCampaignsV188(CAMPAIGNS);\n", [6357, 6396], "  assert.equal(CAMPAIGNS.length, 527);\n  assert.equal(CONTENT_COUNTS.campaigns, 527);\n  assert.equal(CONTENT_TARGETS.campaigns, 527);\n", [6605, 9841], "    const campaigns = structuredClone(CAMPAIGNS); mutate(campaigns);\n", [10033, 93451]],
  "scripts/verify-xeno-arbiter-campaign-v190.mjs": [[0, 245], "import { projectFiorinaHistoricalCampaignsV188 } from './audit-tantalus-priorities-v188.mjs';\n", [415, 1339], "  assert.equal(CONTENT_COUNTS.campaigns, 527);\n", [1464, 10057]],
  "src/accessibility-v188.js": [[0, 5017], "  { id: 'pump', code: 'KeyB', fr: 'Pomper (pompe manuelle)', en: 'Pump (manual pump)' }\n", [5320, 11100]],
  "src/app.js": [[0, 933], "import { jumpRouteTextV188, applyJumpTravelTimeV188, jumpArrivalTextV188, infestationJumpGuidanceV188 } from './galaxy-travel-v188.js';\n", [1706, 3560], [3964, 5369], "import { filterAct5CampaignsV188, act5LockReasonV188, act5LockTextV188, applyAct5LaunchAdvantagesV188, applyAct5OperationResultV188, act5TableActionV188,\n", [5549, 7345], "import { spareCrewMemberV188, normalizeCrewPermadeathV188, normalizeCustomDifficultyV188, normalizeOriginV188, CUSTOM_DIFFICULTY_BOUNDS_V188 } from './run-options-v188.js';\n", [7737, 7811], "import { deriveStoryCampaignV188, markStoryDebriefSeenV188, markStoryCinematicSeenV188, STORY_RELAY_CAMPAIGN_ID_V188, storyEndingReachedV188, resolveM577ManifestV188, normalizeStoryCampaignV188, startInterludeV188, interludeCrisisDeckBoundV188, interludeCrisisClearedV188, resolveInterludeV188, rescueJunParkV188, interludeChoicePendingV188, interludeDueV188, markStoryBeatSeenV188, reconcileInterludeCrisisV188 } from './story-campaign-v188.js';\n", [8280, 10186], "import { getJumpReadinessV115, confirmJumpV115, prepareJumpV116, cancelJumpV116, getJumpProgressV116, isJumpChargingV116, getShipWorldIdV116 } from './galaxy-jump-v115.js';\n", [10342, 11538], "import { paidRewardsV188, paidRewardsLineV188, strategyLogTitleV188, rebindDeploymentOperationV188 } from './mission-debrief-v188.js';\n", [11752, 23263], [24006, 27872], [27941, 30808], [30939, 31435], "  withHubDestinationSignsV138, withHubNpcInterdeckRoutesV165, withHubNpcInterdeckPassageV165, withHubNpcStationRelaysV166, withHubLiftTransitV163\n", [31602, 31660], "const HubGame = withHubArmoryStorefrontV169(withHubDepthRoomsV188(withHubMotionTrackerV160(withForgeDecorationV141(withForgeShipRuntimeV141(withHubPrologueRoomsV188(withHubEcho8LockerV188(NativeHubGame)))))));\n", [31896, 32414], "hubEngine.crisisDeckBoundV188 = crisis => interludeCrisisDeckBoundV188(saveSystem.data, crisis);\n", [32902, 38103], "function simulateElapsed(previousHours, { generateCrisis = true, minimumCrisisScore } = {}) {\n", [38218, 38522], "    minimumCrisisScore\n", [38570, 39214], [39444, 39574], "function runTimedMutation(mutation, successMessage, { duringTransitV116 = false } = {}) {\n", [39684, 39991], "    simulateElapsed(before);\n", [40204, 64235], [64441, 65047], [65500, 69032], [70409, 70795], [72641, 102998], [103106, 105177], "  byId('squad-summary').innerHTML = `${meter('MORAL', systems.morale)}${meter('QUARANTAINE', systems.quarantine)}${meter('COQUE', systems.hull)}<p class=\"detail-copy\">${saveSystem.data.strategy.selectedCrewIds.length}/${MAX_SQUAD_SIZE} affectés · ${saveSystem.data.memorial.length} au mémorial</p>`;\n", [105915, 106795], "    .map(message => `<article class=\"alert-item travel-message-v188\" data-travel-message-v188=\"${escapeHtml(message.kind)}\"><span>${escapeHtml(message.label)}</span><div><strong>${escapeHtml(message.from)}</strong><p>${escapeHtml(message.body)}</p></div></article>`).join('');\n", [107232, 109329], "  info.textContent = en ? `Active sites ${snapshot.active}/${snapshot.activeLimit} · people brought back: ${snapshot.rescued}` : `Chantiers actifs ${snapshot.active}/${snapshot.activeLimit} · personnes ramenées : ${snapshot.rescued}`;\n", [109926, 116656], [116946, 116982], [117796, 117877], [118101, 118487], "  const snapshot = queensSnapshotV188(saveSystem.data, lang, { fuel: queensJumpFuelV188(),\n", [118606, 118720], [118834, 122612], "    text: queensCallTextV188(saveSystem.data, lang, { fuel: queensJumpFuelV188() }),\n", [122725, 129719], [130401, 130438], [130504, 146601], "    const workforce = () => asphodeleStationIndicesV188(saveSystem.data).workforce;\n", [146857, 146984], "      return { text: [lead || S('marketIntro', { day: saveSystem.data.clock.day }), asphodeleTextV188('market', lang)].join(' '),\n", [147174, 153187], "function unlockedCampaignsV188(list) { return filterQueensCampaignsV188(saveSystem.data, filterColonyCampaignsV188(saveSystem.data, filterAct5CampaignsV188(saveSystem.data, filterUnlockedCampaignsV188(saveSystem.data, list)))); }\n", [153510, 179882], "      item.textContent = `${piece.held ? '■' : '□'} ${piece.label}${piece.unavailable ? (en ? ' (not playable yet)' : ' (pas encore jouable)') : ''}`;\n", [180221, 180785], [180819, 183198], "  byId('strategy-log').innerHTML = saveSystem.data.strategy.log.slice(0, 10).map((entry) => `<article class=\"strategy-log-entry ${entry.incident ? 'danger' : ''}\"><span>${currentLanguageV185() === 'en' ? 'D' : 'J'}${entry.day} · ${entry.risk || 0}%</span><strong>${escapeHtml(strategyLogTextV188(strategyLogTitleV188(entry, CAMPAIGNS)))}</strong><p>${escapeHtml(strategyLogTextV188(entry.result))}</p></article>`).join('') || '<p class=\"detail-copy\">Le journal attend votre première décision.</p>';\n", [183771, 185748], "function worldPosition(index) {\n  const angle = index * 2.39996;\n  const radius = Math.min(44, 8 + 5.1 * Math.sqrt(index));\n  return { left: 50 + Math.cos(angle) * radius, top: 50 + Math.sin(angle) * Math.min(42, radius) };\n}\n\n", [185748, 186818], "  byId('world-detail').innerHTML = `<button type=\"button\" class=\"button compact world-sheet-close-v188\" data-world-sheet-close-v188 aria-label=\"Fermer le détail du monde\">FERMER</button><p class=\"eyebrow\">${escapeHtml(world.sector)} · DANGER ${world.danger}</p><h3 id=\"world-detail-title-v188\" tabindex=\"-1\">${escapeHtml(world.name)}</h3><p>${escapeHtml(world.description)}</p><div class=\"mini-tags\">${world.biomes.map((biome) => `<span>${escapeHtml(biome)}</span>`).join('')}</div><div class=\"data-list\"><span>INFESTATION</span><b>${Math.round(state.infestation)}%</b><span>STABILITÉ</span><b>${Math.round(state.stability)}%</b><span>QUARANTAINE</span><b>${Math.round(state.quarantine)}%</b><span>POPULATION</span><b>${number(state.population)}</b></div>${diplomacyStatus}<div class=\"button-row\"><button class=\"button compact\" data-diplomacy=\"aid\" data-world-id=\"${world.id}\" ${diplomacyDisabled}${diplomacyTitle}>AIDE</button><button class=\"button compact\" data-diplomacy=\"quarantine\" data-world-id=\"${world.id}\" ${diplomacyDisabled}${diplomacyTitle}>QUARANTAINE</button><button class=\"button compact\" data-diplomacy=\"trade\" data-world-id=\"${world.id}\" ${diplomacyDisabled}${diplomacyTitle}>COMMERCE</button></div><button class=\"button primary wide\" data-world-operations=\"${world.id}\" ${unlocked ? '' : 'disabled'}>${unlocked ? 'PLANIFIER SUR CE MONDE' : 'ROUTE VERROUILLÉE'}</button>`;\n", [188279, 189159], "  const phoneGrid = snapWorldsToPhoneGridV188(worlds.map(world => ({ id: world.id, ...worldPosition(WORLDS.indexOf(world)) })));\n", [189402, 189594], "    const point = worldPosition(WORLDS.indexOf(world));\n", [189647, 190517], [190550, 190634], [190660, 192472], "  const orbitalWorld = WORLDS.find(world => world.id === getShipWorldIdV116(saveSystem.data));\n", [192472, 193269], [193570, 193674], "  const infestationGuidanceV188 = jump.ready ? null : infestationJumpGuidanceV188(saveSystem.data, document.documentElement.lang);\n  const content = `<section id=\"galaxy-jump-panel-v116\" class=\"galaxy-jump-v115\"><p class=\"eyebrow\">TANTALUS · PRÉPARATION HYPERSPATIALE</p><p>ORBITE · ${escapeHtml(orbitalWorld?.name || 'Position indéterminée')}</p>${preparation}<p>${jump.ready ? escapeHtml(jumpRouteTextV188(jump, document.documentElement.lang)) : escapeHtml(jump.reasons.join(' · '))}</p>${infestationGuidanceV188 ? `<div class=\"hint\" role=\"note\" data-jump-infestation-guidance-v188><p>${escapeHtml(infestationGuidanceV188.why)}</p><p>${escapeHtml(infestationGuidanceV188.how)}</p></div>` : ''}<button class=\"button primary wide\" data-confirm-jump-v115=\"${activeWorld.id}\" ${jump.ready ? '' : 'disabled'}>PRÉPARER LE TRANSIT</button></section>`;\n", [194477, 195592], "      if (applyJumpTravelTimeV188(saveSystem.data, settlement)) settlement.result = `${settlement.result} ${jumpArrivalTextV188(document.documentElement.lang)}`;\n      // V188 colony and crew lot (bible §13.2): the messages that followed the Tantalus arrive late, once per jump.\n      const lateV188 = deliverTravelMessagesV188(saveSystem.data, settlement, { relayRoomReady: asphodeleRelayReadyV188(saveSystem.data) });\n      if (lateV188.length) settlement.result = `${settlement.result} ${travelArrivalNoticeV188(lateV188.length, document.documentElement.lang)}`;\n      // V188 spec 011: the first arrival in the orbit of an open arc (Nacre-7, Echo Basin, TR-0), in the same transaction.\n      const queensArrivalV188 = recordQueensArrivalV188(saveSystem.data, settlement);\n      if (queensArrivalV188) pushCampaignTravelMessageV188(saveSystem.data, queensArrivalV188);\n      // The seized royal egg hatches when the crew wakes above TR-0: the hub's own quarantine crisis (same transaction).\n      if (queensEggCrisisDueV188(saveSystem.data) && startQueensEggCrisisV188(saveSystem.data, createForcedHubCrisisV188))\n        settlement.result = `${settlement.result} ${QUEENS_EGG_CRISIS_NOTICE_V188[document.documentElement.lang === 'en' ? 'en' : 'fr']}`;\n", [195850, 195875], "    }, undefined, { duringTransitV116: true });\n", [195941, 196464], [197790, 198725], [199396, 199597], "  const campaigns = unlockedCampaignsV188(CAMPAIGNS).filter((campaign) => (mode === 'all' || campaign.mode === mode) && JSON.stringify(campaign).toLowerCase().includes(term));\n", [199939, 200475], "    return `<article class=\"catalog-card ${planned ? 'selected' : ''}\" data-index=\"${index + 1}\"><span class=\"eyebrow\">${escapeHtml(campaign.mode)} · ${escapeHtml(campaign.source)}</span><h3>${escapeHtml(campaign.name)}</h3><p>${escapeHtml(campaign.summary)}</p><div class=\"mini-tags\"><span>${escapeHtml(campaign.archiveWorld?.name || world?.name || 'Frontier')}</span><span>${escapeHtml(campaignObjectiveLabelV188(campaign.objective))}</span><span>${campaign.routes} routes</span><span>${completed ? 'ACCOMPLIE' : unlocked ? 'OUVERTE' : 'VERROUILLÉE'}</span></div><footer><span>${escapeHtml(campaign.canon)}</span><button class=\"button compact\" data-plan-campaign=\"${campaign.id}\" ${unlocked ? '' : 'disabled'}>${planned ? 'PLANIFIÉE' : 'PLANIFIER'}</button></footer></article>`;\n", [201524, 207881], "  let campaign = CAMPAIGNS.find((entry) => entry.id === saveSystem.data.strategy.currentOperation?.campaignId)\n    || CAMPAIGNS.find((entry) => entry.id === saveSystem.data.strategy.plannedCampaignId)\n    // V188: the first-hour slice routes the briefing to QZ-18 (bible §53.1).\n    // V188 spec 006: during Act V, its next final mission.\n    || CAMPAIGNS.find((entry) => entry.id === storyStateV188().recommendedCampaignId)\n    || CAMPAIGNS.find((entry) => entry.id === deriveStoryCampaignV188(saveSystem.data).recommendedCampaignId)\n    || CAMPAIGNS.find((entry) => saveSystem.data.galaxy.unlockedWorldIds.includes(entry.worldId));\n", [208173, 208198], "  saveSystem.data.strategy.plannedCampaignId = campaign.id;\n", [208279, 211415], "  const launchRefusalV188 = launchMissingV188.length ? `<p class=\"hint\" role=\"status\" data-launch-refusal-v188>${escapeHtml(strategicCostRefusalV188({ missingCosts: launchMissingV188 }, document.documentElement.lang))}${launchMissingV188.some(entry => entry.key === 'supplies') ? ` ${escapeHtml(colonySupplySourcesTextV188(document.documentElement.lang))}` : ''}</p>` : '';\n", [211928, 214579], "  const specialNotice = specialOperation\n", [214836, 214998], "    : soloNoticeV121;\n", [216306, 216790], "  byId('operation-plan').innerHTML = `<span class=\"eyebrow\">PLAN OPÉRATIONNEL · ${escapeHtml(campaign.mode)}</span><h3>${escapeHtml(campaign.name)}</h3><p>${escapeHtml(campaignObjectiveLabelV188(campaign.objective))} · ${escapeHtml(campaign.archiveWorld?.name || world.name)}</p>${specialNotice}${fiorinaSelectorV114}${recoveryNotice}<div class=\"operation-risk\"><b>${brief.risk}%</b><span>RISQUE</span></div><div class=\"data-list\"><span>TRANSIT</span><b>${brief.hours} h</b><span>COÛT</span><b>${formatCost(brief.cost)}</b><span>RÉCOMPENSE</span><b>${formatCost(brief.reward)}</b>${researchBonusRowV188(campaign)}<span>ESCOUADE</span><b>${fiorinaV114 ? 'RIPLEY · ARCHIVE SOLO' : soloOperationV121 ? 'UN OPÉRATEUR · SOLO' : escapeHtml(crewNames.join(', ') || 'AUCUNE')}</b>${soloOperationV121 ? '' : unavailableCrewRowsV188}<span>ARME</span><b>${fiorinaV114 ? 'FUSÉES DE DIVERSION' : escapeHtml(weapon?.name || 'AUCUNE')}</b><span>ÉQUIPEMENT</span><b>${fiorinaV114 ? 'OUTILS RÉCUPÉRÉS SUR PLACE' : escapeHtml(equipment.join(', ') || 'AUCUN')}</b><span>VÉHICULE</span><b>${escapeHtml(vehicle?.name || 'AUCUN')}${issuedVehicle ? ' · FOURNI SUR ZONE' : ''}</b></div><div class=\"button-row\"><button id=\"operation-launch\" class=\"button primary wide\" ${launchDisabled ? 'disabled' : ''}>${launchLabel}</button>${recoveryAction}</div>${launchRefusalV188}`;\n", [218201, 221577], [223130, 241609], [241792, 249531], [249939, 252564], [252960, 253160], "  return held ? ` · ${held.count} ${document.documentElement.lang === 'en' ? 'ON DECK' : 'AU PONT'} ${held.deck}` : '';\n", [253475, 259312], [259484, 259967], [260106, 260239], [260367, 288677], [288803, 289471], [290029, 291312], [291438, 297194], [297616, 299119], "  campaign = resumedCampaign || campaign || CAMPAIGNS.find((entry) => entry.id === saveSystem.data.strategy.plannedCampaignId);\n", [299347, 300644], [301286, 302329], [302566, 306251], "    const en = document.documentElement.lang === 'en', labels = { turrets: en ? 'Sanaa’s turret belts (+120 ammunition)' : 'bandes des tourelles de Sanaa (+120 munitions)', armour: en ? 'Cal’s plates (armour 100)' : 'plaques de Cal (blindage 100)' };\n", [306632, 306829], "    toast(colonyC5V188.level ? `${en ? 'C5 · Night of the walls: walls level' : 'C5 · La nuit des murs : murs niveau'} ${colonyC5V188.level}${colonyC5V188.ammo ? ` · +${colonyC5V188.ammo} ${en ? 'ammunition' : 'munitions'}` : ''}${colonyC5V188.armour ? ` · ${en ? 'armour' : 'blindage'} ${colonyC5V188.armour}` : ''}.`\n", [307362, 307546], "  byId('mission-title').textContent = campaign.name;\n", [307626, 309726], [311107, 312320], "  if (campaign && world) applyCampaignConsequence(candidate, campaign, world, { success: resolvedSuccess });\n", [312774, 313696], "  const colonyChangeV188 = applyColonyOperationResultV188(candidate, { success: resolvedSuccess, worldId: operation.worldId || campaign?.worldId });\n", [313871, 313984], "  const questChangeV188 = applyCrewQuestOperationResultV188(candidate, { success: resolvedSuccess, worldId: operation.worldId || campaign?.worldId, objective: campaign?.objective || null, campaignId: operation.campaignId });\n", [314233, 314595], [315248, 315631], [315832, 318541], [318704, 339740], "    log.textContent = outcome.success ? `${outcome.result} ${paidRewardsLineV188(outcome.paidV188)}${colonySuppliesLineV188(outcome.suppliesPaidV188, document.documentElement.lang)}` : outcome.result;\n", [340016, 359755], [359931, 366376], [366576, 374683], [374769, 384493], [384712, 384828], [385332, 391153], "    if (target.dataset.confirmJumpV115) {\n      const destination = WORLDS.find(world => world.id === target.dataset.confirmJumpV115);\n      failedJumpOwnerV116 = null;\n      runTimedMutation(() => prepareJumpV116(saveSystem.data, destination, WORLDS));\n    }\n", [391322, 403474], [403562, 403644], [403722, 404952], [405546, 411358], [411394, 416198], "  globalThis.addEventListener('pagehide', () => { clearInterval(galaxyJumpTimerV116); galaxyJumpTimerV116 = null; });\n  globalThis.addEventListener('pageshow', event => { if (event.persisted) startGalaxyJumpSchedulerV116(); });\n", [416781, 417596], [417874, 420540]],
  "src/colony-missions-v188.js": [[0, 24018], "/** [PROPOSÉ] Sas soudés +40 munitions ; mur nord : blindage 60 ; tourelles sentinelles : +80 munitions. */\n", [24155, 24404], [24690, 24829], "  const bonus = colonyC5LaunchBonusV188(colonyWallsLevelV188(save));\n  if (!bonus.ammo && !bonus.armour) return bonus;\n  if (bonus.ammo && save.player.ammo && typeof save.player.ammo === 'object') save.player.ammo.primary = (Number(save.player.ammo.primary) || 0) + bonus.ammo;\n  if (bonus.armour) save.player.armor = Math.max(Number(save.player.armor) || 0, bonus.armour);\n  return bonus;\n", [24943, 37370]],
  "src/colony-reconstruction-v188.js": [[0, 6687], "/** Active sites (invested above validated) allowed: 1 + one per two rescued or added [PROPOSÉ]. */\nexport function colonyActiveLimitV188(save) { return 1 + Math.floor((colonyRescuedV188(save) + colonyPopulationBonusRawV188(save)) / 2); }\n", [8089, 9266], [9352, 13619]],
  "src/content-core-v50.js": [[0, 778], [848, 15325], [20768, 22516], "  ...WEAPON_CATALOG_ADDITIONS_V188]);\n", [22597, 30622], "export const ENEMIES = Object.freeze([...GENERATED_ENEMIES_V50, ...ENEMY_HYBRIDS_V64].map(entry => {\n", [31172, 42404], "  enemies: 571,\n", [42499, 43425]],
  "src/content.js": [[0, 1396], [1469, 1510], "export const CAMPAIGNS = Object.freeze([...buildCampaignsWithSpecialOperationsV67(buildMireCampaignsV143(CORE_CAMPAIGNS, WORLDS)), BLACK_COCOON_CAMPAIGN_V121, APC_CONVOY_CAMPAIGN_V121, C12_HORDE_CAMPAIGN_V121, ARCHIVE_RELAY_CAMPAIGN_V122, ...NEW_SPECIAL_CAMPAIGNS_V131, ...STATION_CAMPAIGNS_V188, ...ASPHODELE_CAMPAIGNS_V188, ...ACT5_CAMPAIGNS_V188, ...COLONY_CAMPAIGNS_V188, ...ARBITER_CAMPAIGNS_V190, ...QUEENS_CAMPAIGNS_V188, FIORINA_CAMPAIGN_V114]);\n", [1989, 2174], "export const CONTENT_TARGETS = Object.freeze({ ...CORE_CONTENT_TARGETS, campaigns: 527 }); // V188 spec 011: + the nine Arc 1 missions of « La Saison des Reines » (3 story, 3 side, 3 local contracts); V188: + the four Asphodèle station missions (spec 005), + 7 station side missions and 6 contracts (spec 007), + the four Act V missions (spec 006), + the lower-decks night mission orig-asphodele-2 (spec 007 follow-up) + 19 Port-Méridien colony missions and contracts; V190: + the six Xeno Arbiter special operations Second lot (2026-11-23): + 15 missions of Arc 2 (4 story, 4 side, 3 local contracts on Echo Basin) and Arc 3 (2 story, 2 side on TR-0) → 526.\n", [3011, 4424]],
  "src/crew-quests-v188.js": [[0, 1160], [1232, 14040], "export const CREW_QUESTS_ALL_V188 = Object.freeze([...CREW_QUESTS_V188, ...CREW_QUESTS_TANTALUS_V188, ...CREW_QUESTS_SHIP_LIFE_V188, ...QUEENS_CREW_QUESTS_V188]);\n", [14361, 29872]],
  "src/depth-hold-sections-v188.js": [[0, 1529], [1600, 19066], [20219, 23362]],
  "src/galaxy-travel-v188.js": [[0, 635], [944, 994], "// [PROPOSÉ] « un trajet entre systèmes prend des semaines » (§13.2): 14 days, the same for every jump.\n", [1107, 1799], "/** Cost shown before departure (Q21). */\n", [2151, 2199], "  return Object.freeze({ fuel: Math.max(0, Number(readiness?.fuel) || 0), days: JUMP_TRAVEL_DAYS_V188, hours: JUMP_TRAVEL_HOURS_V188 });\n", [2448, 2628], "export function jumpArrivalTextV188(language = 'fr') {\n  return fill(TEXT.arrived[language === 'en' ? 'en' : 'fr'], { days: JUMP_TRAVEL_DAYS_V188 });\n", [2785, 2788], "/** Mutates the candidate save after `confirmJumpV115` returned 'arrived'. Returns the hours added (0 otherwise). */\nexport function applyJumpTravelTimeV188(save, settlement) {\n", [3349, 3528], "  const total = (save.clock.day - 1) * 24 + save.clock.hour + JUMP_TRAVEL_HOURS_V188;\n", [3799, 3902], "  save.galaxy.jumpV116 = { ...save.galaxy.jumpV116, travelDaysV188: JUMP_TRAVEL_DAYS_V188 };\n  return JUMP_TRAVEL_HOURS_V188;\n", [3991, 6474]],
  "src/game-final-runtime.js": [[0, 40921], "    if (this.environmentStatus.oxygen < this.environmentStatus.maxOxygen && this.environmentStatus.lastHazard !== 'vacuum') this.environmentStatus.oxygen = Math.min(this.environmentStatus.maxOxygen, this.environmentStatus.oxygen + delta * 2);\n", [41759, 55632]],
  "src/game-production-base.js": [[0, 4436], "  const entries = list(catalog).map((enemy) => ({ enemy, eligibility: buildEnemyEncounterEligibility(enemy, context) }));\n", [4778, 35632]],
  "src/game-production-runtime.js": [[0, 768], [847, 3046], [3115, 4594], [4667, 5820], [6091, 7158], "const V126ProductionEngine = withPlayerAppearanceV126(V125ProductionEngine);\n", [7359, 10303], [11117, 11412], "export class GameEngine extends withMissionDropshipHandoverV188(withMissionDepthRoomsV188(withQz17LevelDressingV188(withCasteBehaviorsV188(withInsertionSafeZoneV188(withRunOptionsRuntimeV188(withAsphodeleMissionDressingV188(withVfxV188(withFranchiseFidelityV188(withGameplayGapsV188(withCombatFeelV188(withCreatureScaleV188(withFootstepCuesV188(withColonyMissionLevelsV188(withMissionObjectivePanelV188(withStationMissionLevelsV188(withTensionDirectorV188(withArbiterCampaignRuntimeV190(withMagazineRecoveryWorldV168(withArsenalFeedsV188(withMotionTrackerV160(withArchiveRelayPresentationV160(withAlien3ProductionV115(withForgeDecorationV141(withForgeMissionRuntimeV141(withMissionLayerMatteV188(V158ProductionEngine)))))))))))))))))))))))))) {\n", [12300, 23201]],
  "src/game-v52-level-runtime.js": [[0, 1148], [1395, 16952], [17166, 17721], [17928, 19789], "        spawns: plan.spawns.length\n", [19885, 24888], "      const spawn = plan.anchors.spawn;\n", [24952, 31074], "      const safeRadius = Number(this.insertionSafeZoneV188?.radius) || 0, insertion = plan.anchors?.spawn;\n", [31218, 31615], "        const clear = graphNodes.filter((candidate) => candidate.anchor !== 'spawn' && fromInsertion(candidate) >= safeRadius + INSERTION_SAFE_MARGIN_V188);\n", [31805, 32325], "        const nodes = nodesByZone.get(spawn.zoneId) || [], awayFromInsertion = nodes.filter((node) => node.anchor !== 'spawn');\n", [32481, 32862], "          if (node.anchor === 'spawn' && awayFromInsertion.length) node = awayFromInsertion[index % awayFromInsertion.length];\n          // Awake patrols only: delayed waves stay where their event wakes them.\n          const safeNode = spawn.active ? safeNodeFor(node) : node;\n", [33315, 123128]],
  "src/held-weapon-renderer-v125.js": [[0, 380], [548, 11323], [11644, 14581], [14900, 14911], [15013, 17492], [17697, 18526], [18691, 18982]],
  "src/hub-v51-runtime.js": [[0, 25443], "    // spawns there, around its room; its threats wait on that deck until the marine arrives. Other crises\n    // keep the historical behaviour (threats on the marine's deck).\n    if (Number.isInteger(crisis.deck) && HUB_DECKS[crisis.deck] && this.crisisDeckBoundV188?.(crisis) === true) {\n      this.crisis.deckV188 = crisis.deck;\n", [26058, 26698], "    const deck = this.crisis?.deckV188;\n", [26768, 27288], "    return count ? { count, deck: this.crisis.deckV188 } : null;\n", [27382, 54911]],
  "src/i18n-en-catalog-v185.js": [[0, 844352], "\"65 MONDES // COLONIES SIMULÉES\": \"65 WORLDS // SIMULATED COLONIES\"\n", [903839, 970330], "\"{0} — plaque provisoire dessinée, illustration à produire\": \"{0} — provisional drawn plate, artwork to be produced\"\n", [975492, 975496]],
  "src/mission-input-v77.js": [[0, 382], "  { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', fire: 'KeyF', interact: 'KeyE', jump: 'Space' },\n", [616, 4295], "        const held = { left: axis(pad, 0) < -0.25 || buttons[14], right: axis(pad, 0) > 0.25 || buttons[15], up: axis(pad, 1) < -0.25 || buttons[12], down: axis(pad, 1) > 0.25 || buttons[13], fire: buttons[7], interact: buttons[3], jump: buttons[0] };\n", [4739, 14882]],
  "src/mission-insertion-ui-v62.js": [[0, 27915], [29143, 29509], [29724, 35354]],
  "src/player-appearance-hub-v126.js": [[0, 147], "import { resolvePlayerModularRigV126, drawPlayerModularRigV126 } from './player-modular-rig-v126.js';\n", [280, 1246], [1499, 3115], [3167, 7098], [7141, 8031], [8453, 10259], [10920, 12018], [12063, 12069]],
  "src/player-appearance-runtime-v126.js": [[0, 737], [907, 9658], [10168, 10914], [11010, 11629], [11893, 11922], [12586, 14860], [15481, 15964], "      return super.beginPlayerWeaponShotV125(actor);\n", [16269, 20819], [20888, 22842], [22913, 24350], [24419, 25353], [25442, 26247], [26336, 27418]],
  "src/player-body-rig-v125.js": [[0, 10061], "  if (actor.grounded === false) return { atlas: 'locomotion', frame: finite(actor.vy) < -35 ? 9 : 10, gait: 'airborne', moving: true };\n", [10885, 32982]],
  "src/player-locomotion-rig-v129.js": [[0, 861], [1094, 21820], "  images = null, locomotionState = null, legDefinitions = {}, groundSupport = null } = {}) {\n", [21956, 24266], "  const hips = { near: point(waist.x + f * hipOffset.near * s, waist.y + hipDrop * s),\n    far: point(waist.x + f * hipOffset.far * s, waist.y + hipDrop * s) };\n", [25049, 25480], "    hips.near = point(center + f * hipOffset.near * s, (hadalPelvis?.y ?? floor - height * s) + pelvisBob * s);\n    hips.far = point(center + f * hipOffset.far * s, hips.near.y);\n", [25713, 26694], [29073, 29697], "    const supportY = Math.max(hips.near.y, ...['near', 'far'].map(side => {\n", [29762, 29807], "      const dx = foot.ankle.x - hips[side].x;\n", [29864, 29941], "    }));\n    const pelvisY = grounded && !staticAction ? supportY : Math.min(waist.y + 28 * s, supportY);\n", [30470, 30603], [30685, 31248], "    legs[side] = { ...leg, clearanceAdjusted };\n", [32611, 33187], "        && segment.right > segment.left && Math.abs(segment.y - leg.sole.y) <= .5\n        && leg.sole.x >= segment.left - 1e-6 && leg.sole.x <= segment.right + 1e-6);\n", [33366, 33476], "    contacts.feet[side] = { point: leg.sole, planted, phase: contact.phase, swing: contact.swing,\n", [33692, 34708], "  ) : point(0, 0);\n", [34754, 35383], "      : point(registeredWaist.x, Math.min(registeredWaist.y, hips.near.y - 12 * s)) : waist;\n", [35486, 36157], "  const pocketLeg = legs.far, pocketFraction = PLAYER_HUMAN_PROPORTIONS_V160.servicePouchThighFraction;\n", [36586, 39605], "    modularLowerLayersV128: lower, locomotionV129: detail });\n", [39944, 40523]],
  "src/player-modular-rig-v126.js": [[0, 1009], [1106, 12513], "  const lean=Math.atan2(anatomical.neck.x-anatomical.waist.x,anatomical.waist.y-anatomical.neck.y);\n", [12724, 19039], "  const grip=point(bodyRig.shoulders.near.x+f*8*s+sway,bodyRig.shoulders.near.y+55*s);\n  const support=point(bodyRig.shoulders.far.x-f*8*s-sway,bodyRig.shoulders.far.y+55*s);\n", [19610, 21131], "  const resolved=resolvePlayerModularRigV126(options),bodyRig=options.bodyRig;\n", [21131, 21268], [21971, 22953], [23327, 23822], [24132, 24352], [25048, 25211], "  for(const l of resolved.layers)if(l.id!=='back')draw(l);\n", [26278, 27098], [27198, 27349], [27408, 27546]],
  "src/player-weapon-runtime-v125.js": [[0, 322], [557, 19781], [20180, 22171], "        visualStatus: render.visualStatus };\n", [22385, 24504]],
  "src/qz17-level-dressing-v188.js": [[0, 1501], "// - « Quatre accès. Aucun ne répond. » (CIN-10): a docking-tube board lists the four accesses that\n//   exist in the level (pressurised spine, service ladder, hull lift, maintenance duct).\n", [1858, 2013], [2106, 5427], "  Object.freeze({ id: 'maintenance', kind: 'vent', ref: 'ship-command-depth-entrance', fr: 'CONDUIT DE MAINTENANCE', en: 'MAINTENANCE DUCT' })\n", [5586, 6195], "  return class Qz17LevelDressingV188 extends Base {\n", [6375, 15431], "/** Docking-tube board, CIN-10: four accesses, none answering. */\n", [15660, 15731], "  const { x, y, w, h } = board;\n  ctx.fillStyle = '#0b1210'; ctx.fillRect(x, y, w, h);\n  ctx.strokeStyle = '#5d6f62'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);\n  ctx.font = '700 9px monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#c9d6c4';\n  ctx.fillText(english ? 'QZ17 · ACCESS STATUS' : 'QZ17 · ÉTAT DES ACCÈS', x + 8, y + 14);\n  QZ17_ACCESS_POINTS_V188.forEach((access, index) => {\n    const ly = y + 30 + index * 14;\n    ctx.fillStyle = '#b8332b'; ctx.fillRect(x + 8, ly - 7, 7, 7); // no answer\n    ctx.fillStyle = '#9fb3a2'; ctx.fillText(`${index + 1} ${english ? access.en : access.fr}`, x + 20, ly);\n  });\n  ctx.fillStyle = '#d65a4c'; ctx.fillText(english ? 'NONE ANSWERING' : 'AUCUN NE RÉPOND', x + 8, y + h - 6);\n", [15793, 18604]],
  "src/save.js": [[0, 263], "import { createTravelMessagesV188, normalizeTravelMessagesV188 } from './travel-messages-v188.js';\n", [570, 1388], "import { spareCrewMemberV188, normalizeOriginV188, normalizeCustomDifficultyV188, DEFAULT_CUSTOM_DIFFICULTY_V188 } from './run-options-v188.js';\n", [1717, 1918], [1990, 19964], "      shipWorldIdV116: WORLDS[0].id,\n", [20281, 20950], [20986, 21695], [21887, 22407], "      pumpManualV188: false\n", [22496, 46153], [46273, 61850], "      if (['injured', 'recovering'].includes(member.status) && member.health >= 70) member.status = 'active';\n", [62009, 63824], "  if (kind === 'weapon') return { credits: Math.ceil(((140 + item.damage * 8 + item.magazine * 2 + item.penetration * 3) * factor * discount) / 10) * 10 };\n", [64503, 67830], "    if (strategy.selectedCrewIds.length <= 1) throw new Error('Escouade minimale : un membre.');\n", [67991, 82417], "  if (['injured', 'recovering'].includes(member.status) && member.health >= 70) member.status = 'active';\n", [82617, 82675], "  addStrategyLog(save, { type: 'medical', title: 'Traitement individuel', risk: 0, incident: false, result: crewId + ' stabilisé : santé +' + healing + '.' });\n", [82992, 147419], [147578, 148288], [149283, 150480], [150661, 150840], [151027, 166540]],
  "src/story-act5-state-v188.js": [[0, 1431], [1722, 3553], [4126, 5809], [5902, 5953]],
  "src/story-act5-v188.js": [[0, 1195], "import { createAct5V188, normalizeAct5V188, normalizeAct5ConvoyV188, ACT5_OPTION_IDS_V188, ACT5_TRAILER_IDS_V188, ACT5_DROP_CAUSES_V188 } from './story-act5-state-v188.js';\n", [1680, 9279], "    effect: t('Munitions +120 au départ de chaque mission finale', 'Ammunition +120 at the start of each final mission') }),\n", [9556, 16417], [16469, 17997], "    vegaLoyalty: vega, vegaFollows: vega >= ACT5_VEGA_THRESHOLD_V188 });\n", [18087, 19314], "  const resolved = resolveFinalChoiceV188(save, recommended, context);\n", [19454, 21309], "  if (state.advantages.includes('turrets') && save.player.ammo && typeof save.player.ammo === 'object') {\n", [21674, 21919], [22254, 22434], "export const act5BridgeSecondsV188 = save => ACT5_BRIDGE_SECONDS_V188 + (act5StateV188(save).advantages.includes('window') ? 6 : 0);\n", [22611, 30395], [31916, 33700], "    'During the night, a company team tries to recover the creature aboard the Tantalus. The crew pushes it back at the laboratory airlock.')\n", [34188, 40399], "  if (state.decision.recoveryAttempt && state.decision.option === 'hold') lines.push(ACT5_STANDOFF_TEXT_V188.recovery[lang]);\n", [40586, 41213], "/** CIN-61: the real sum of the campaign's rescues (quay civilians, M577 colonists, late colonists). */\nexport function act5RollCallV188(save) { return colonyRescuedV188(save) + act5LateColonistsSavedV188(save); }\n", [41782, 51746], [51955, 55233], "  if (outcome) facts.push({ id: 'creature', text: EPILOGUE_TEXT[outcome][lang] });\n", [55382, 61718]],
  "src/story-campaign-v188.js": [[0, 575], [795, 3818], [4480, 10668], [11177, 19974]],
  "src/story-cinematics-v188.js": [[0, 1705], [1912, 10269], "      'Quatre accès. Aucun ne répond. Le détecteur est calme. Trop calme.',\n      'Four accesses. None answering. The tracker is quiet. Too quiet.') })\n", [10445, 20699], "  ...QUEENS_CINEMATICS_V188\n", [20860, 70828], [70989, 74194], "    const sources = new Set(stationSources || act5Sources || biologicalSources || prologueSources || queensSources || Object.values(CINEMATIC_IMAGES_V188));\n", [74479, 77461]],
  "src/title-screen-v61.js": [[0, 661], "  constructor({ root, app, scene = null, getSave, getRecoveryStatus = () => null, onUnlock, onContinue, onNewTimeline, onForge, onOptions, onDlc, onAliens1986, onCovenant }) {\n", [866, 1345], [1423, 2024], [2097, 2166], [2236, 3480], "      [this.optionsButton, 'openOptions'], [this.newButton, 'requestNewTimeline'], [this.dlcButton, 'openDlc'], [this.forgeButton, 'openForge']]) {\n      if (!button) continue; // Historical title fixtures have no extensions button.\n", [3840, 5364], "    return [this.continueButton, this.newButton, this.dlcButton, this.forgeButton, this.aliens1986Button, this.covenantButton, this.optionsButton]\n", [5558, 11078], "    if (this.root.hidden || this.state !== 'menu') return;\n", [11186, 11228], "    this.suspendInput();\n    if (this.onAliens1986) return this.onAliens1986();\n    globalThis.location.assign('/dlc/aliens-1986/');\n", [12121, 17899], [18142, 18312]],
  "src/travel-messages-v188.js": [[0, 1104], [1291, 1563], "export const TRAVEL_MESSAGE_KINDS_V188 = Object.freeze(['colony', 'asphodele', 'company', 'origin', 'destination', 'campaign']);\n", [1704, 3204], [3353, 5135], "  const arrival = Math.max(1, Math.floor(Number(save.clock.day) || 1)), departure = Math.max(1, arrival - JUMP_TRAVEL_DAYS_V188);\n", [5524, 7574], [8142, 10327], "      'Call dated day {sent}: infestation {infestation}%. On arrival, {delay} days later: {nowInfestation}%.') })\n", [10483, 13251]],
  "src/weapon-actions-v130.js": [[0, 1903], [2389, 30930]],
  "src/weapon-actions-v131.js": [[0, 23267], "        const damage = projectile.damage * falloff + finite(target.armor) * .35 * bypass;\n", [23717, 42173]],
  "src/world-crisis-core.js": [[0, 19134], [19467, 20519], "    state.infestation = round(clamp(before.infestation + infestationGrowth));\n", [20665, 25595]],
  "styles.css": [[0, 8187], "/* V188 galaxy map: desktop shows the full name; phones show a short code on a\n   snapped chart grid (44 px targets) and the detail opens as a bottom sheet. */\n", [8520, 8666], "    left: calc((var(--cell-col, 0) + .5) * 100% / var(--cell-columns, 7)) !important;\n    top: calc((var(--cell-row, 0) + .5) * 100% / var(--cell-rows, 10)) !important;\n    width: calc(100% / var(--cell-columns, 7) - 2px);\n", [8666, 40728]],
  "sw.js": [[0, 91], "const CACHE = 'atf-v143-tantalus-decisions-arsenal-franchise-collier-s1-debat-bioforge-reines-arcs-fiorina-sprites-v116-20261125';\n", [202, 3923], [4008, 13292], [13326, 15999], [16244, 16320], [16724, 16913], [17026, 28235], [28440, 51819]]
};
// END TANTALUS PASSE 12 PUBLISHED RECOVERY 20261128
function publishedBeforePasse12(path, current) {
  const receipt = passe12Successors[path], edits = passe12PublishedRecovery[path];
  assert.ok(Array.isArray(edits), 'Missing passe 12 inverse edits: ' + path);
  assert.equal(sha(current), receipt.currentSha256, 'Unreviewed Tantalus passe 12 source bytes: ' + path);
  const published = Buffer.concat(edits.map(edit => {
    if (typeof edit === 'string') return Buffer.from(edit);
    assert.ok(Array.isArray(edit) && edit.length === 2 && Number.isSafeInteger(edit[0]) && Number.isSafeInteger(edit[1])
      && edit[0] >= 0 && edit[0] < edit[1] && edit[1] <= current.length, 'Invalid passe 12 inverse edit: ' + path);
    return current.subarray(edit[0], edit[1]);
  }));
  assert.equal(sha(published), receipt.previousSha256, 'Passe 12 inverse edits must recover the exact ba7d8a4d bytes: ' + path);
  return published;
}
const read = path => Object.hasOwn(passe12Successors, path) ? publishedBeforePasse12(path, readCurrent(path)) : readCurrent(path);
const beforePasse12 = (path, digest) => Object.hasOwn(passe12Successors, path)
  && digest === passe12Successors[path].currentSha256 ? passe12Successors[path].previousSha256 : digest;
const publishedDigest = advanceCurrent => (path, endpoint) => beforePasse12(path, beforeAfterPasse12(path, advanceCurrent(path, endpoint)));
// Exact ba7d8a4d bytes stand for the reviewed current bytes; any other bytes
// reach the real verifier unchanged and must be refused by it.
const currentReader = reader => path => {
  const bytes = reader(path);
  return Object.hasOwn(passe12Successors, path) && sha(bytes) === passe12Successors[path].previousSha256
    ? readCurrent(path) : bytes;
};
const advanceBibleDocuments = publishedDigest(advanceBibleDocumentsPasse12);
const advanceBibleBridge = publishedDigest(advanceBibleBridgePasse12);
const advanceProductionBible = publishedDigest(advanceProductionBiblePasse12);
const advanceV116 = publishedDigest(advanceV116Passe12);
const advanceCovenant = publishedDigest(advanceCovenantPasse12);
const advanceCovenantV012 = publishedDigest(advanceCovenantV012Passe12);
const advanceSprites = publishedDigest(advanceSpritesPasse12);
const advanceAliens = publishedDigest(advanceAliensPasse12);
const advance = publishedDigest(advancePasse12);
const reviewedAfterNativeQaResourcesV187 = publishedDigest(reviewedAfterNativeQaResourcesPasse12);
const reviewedXenoTrialsTantalusJoinV206 = publishedDigest(reviewedXenoTrialsTantalusJoinPasse12);
const runtimeView = view => Object.freeze(Object.fromEntries(Object.entries(runtimeViewPasse12(view))
  .map(([path, digest]) => [path, beforePasse12(path, digest)])));
const verify = (reader = read) => verifyPasse12(currentReader(reader));
const verifyXenoTrialsTantalusJoinV206 = (reader = read) => verifyXenoTrialsTantalusJoinPasse12(currentAfterPasse12Reader(currentReader(reader)));
const audit = 'scripts/audit-dlc-avp-2004-20261125.mjs';
const expectedPaths = [
  "index.html",
  "package.json",
  "scripts/audit-tantalus-priorities-v188.mjs",
  "scripts/audit-xeno-production-assets-v206.mjs",
  "scripts/build.mjs",
  "scripts/qa-title-compositions-v163.py",
  "scripts/verify-i18n-audit-v186.mjs",
  "scripts/verify-native-qa-resources-v187.mjs",
  "scripts/verify-public-release-v86.mjs",
  "scripts/verify-tantalus-priorities-v188.mjs",
  "scripts/verify-xeno-animation-audio-audit-v189.mjs",
  "scripts/verify-xeno-arbiter-campaign-audit-v190.mjs",
  "scripts/verify-xeno-arbiter-protocols-audit-v191.mjs",
  "scripts/verify-xeno-franchise-stages-audit-v192.mjs",
  "scripts/verify-xeno-iconic-stages-audit-v194.mjs",
  "scripts/verify-xeno-priorities-audit-v201.mjs",
  "scripts/verify-xeno-priorities-audit-v202.mjs",
  "scripts/verify-xeno-priorities-audit-v203.mjs",
  "scripts/verify-xeno-priorities-audit-v204.mjs",
  "scripts/verify-xeno-production-assets-v206.mjs",
  "scripts/verify-xeno-stage-classification-audit-v195.mjs",
  "scripts/verify-xeno-stage-operations-audit-v188.mjs",
  "scripts/verify-xeno-supers-audit-v200.mjs",
  "scripts/verify-xeno-trials-completion-audit-v186.mjs",
  "scripts/verify-xeno-visual-assets-audit-v205.mjs",
  "src/app.js",
  "src/title-screen-v61.js",
  "sw.js"
];
const historicalAnchors = [
  {
    "path": "scripts/audit-tantalus-priorities-v188.mjs",
    "begin": "// BEGIN XENO TRIALS JOIN RECEIPTS",
    "end": "// END XENO TRIALS JOIN RECEIPTS",
    "sha256": "e648a73099bae04ee8cd794735a4ca9b16d60c5c6c5b6d7c24737ec53e0e73dd"
  },
  {
    "path": "scripts/audit-xeno-production-assets-v206.mjs",
    "begin": "// BEGIN TANTALUS JOIN RECEIPTS",
    "end": "// END TANTALUS JOIN RECEIPTS",
    "sha256": "54b61195023c9ccef0968d3411fd1db15b8af6a006847a488a0981b11b928b73"
  }
];

// Exact published AVP receipt map, independent of the later merge.
const publishedAvpReceiptsSha256 = 'b306f50308f5e61e0a57c1cc5472227fed4805f3f3977c1b89bbbfb6498d19fa';
// BEGIN EXPECTED FIORINA JOIN PATHS
const expectedJoinPaths = [
  "index.html",
  "package.json",
  "scripts/audit-tantalus-priorities-v188.mjs",
  "scripts/verify-act5-endings-v188.mjs",
  "scripts/verify-audit-v143.mjs",
  "scripts/verify-black-cocoon-presentation-v158.mjs",
  "scripts/verify-colony-crew-v188.mjs",
  "scripts/verify-public-release-v86.mjs",
  "scripts/verify-tantalus-priorities-v188.mjs",
  "scripts/verify-xeno-arbiter-campaign-v190.mjs",
  "src/app.js",
  "src/content.js",
  "src/game-production-runtime.js",
  "src/special-operations-v131.js",
  "sw.js"
];
// END EXPECTED FIORINA JOIN PATHS
const publishedJoinReceiptsSha256 = '7fed71bed2ff7dbf2e3cc24aa7cf7c2cee7513c85b4ae309d86bf5bf00576132';
const expectedQualityPaths = [
  "scripts/i18n-tantalus-xeno-merge-v188.mjs",
  "scripts/verify-bugfix-texts-v188.mjs",
  "scripts/verify-campaign-lethe-v163.mjs",
  "scripts/verify-campaign-story-v160.mjs",
  "scripts/verify-insertion-cinematic-v188.mjs",
  "scripts/verify-m577-everywhere-v188.mjs",
  "src/i18n-en-catalog-v185.js"
];
const expectedSpritePaths = [
  '.github/workflows/fiorina-native-v114.yml',
  'package.json',
  'scripts/build-asset-filter.mjs',
  'scripts/build.mjs',
  'scripts/qa-fiorina-native-v114.mjs',
  'scripts/verify-audit-v143.mjs',
  'scripts/verify-public-release-v86.mjs',
  'src/game-production-runtime.js',
  'sw.js'
];
const expectedSpriteV116Paths = ['.github/workflows/fiorina-native-v114.yml',
  'scripts/qa-fiorina-native-v114.mjs', 'scripts/verify-audit-v143.mjs', 'sw.js'];
const expectedCovenantPaths = [
  "index.html",
  "package.json",
  "scripts/build-asset-filter.mjs",
  "scripts/build.mjs",
  "scripts/verify-public-release-v86.mjs",
  "src/title-screen-v61.js"
];
const expectedCovenantV012Paths = ['scripts/qa-title-compositions-v163.py', 'scripts/verify-public-release-v86.mjs'];
const verifiedPaths = [...new Set([...expectedPaths, ...expectedJoinPaths, ...expectedQualityPaths, ...Object.keys(aliensMerge), ...expectedSpritePaths, ...expectedSpriteV116Paths, ...expectedCovenantPaths, ...expectedCovenantV012Paths, ...Object.keys(bibleBridgeSuccessors)])];
const firstEndpoint = path => (successors[path] || joinSuccessors[path] || qualitySuccessors[path] || aliensMerge[path] || spriteSuccessors[path] || bibleBridgeSuccessors[path]).previousSha256;
const mergedEndpoint = path => (aliensMerge[path] || qualitySuccessors[path] || joinSuccessors[path] || successors[path])?.currentSha256;
const preCovenantEndpoint = path => spriteV116Successors[path]?.currentSha256 || spriteSuccessors[path]?.currentSha256 || mergedEndpoint(path);
const preCovenantV012Endpoint = path => covenantSuccessors[path]?.currentSha256 || preCovenantEndpoint(path);
const finalEndpoint = path => covenantV017BibleSuccessors[path]?.currentSha256
  || covenantBibleMergeSources[path]?.currentSha256
  || covenantV012Successors[path]?.currentSha256 || covenantSuccessors[path]?.currentSha256
  || productionBibleSuccessors[path]?.currentSha256 || bibleBridgeSuccessors[path]?.currentSha256
  || bibleDocumentsSuccessors[path]?.currentSha256 || preCovenantEndpoint(path);
const brokenChain = /Broken (?:merged-Tantalus-to-AVP host|AVP-to-Fiorina host|joined-host-to-Fiorina-QA|published-AVP-to-Aliens-merge|published-merge-to-Fiorina-sprites|Fiorina-V115-to-V116|published-host-to-Covenant|Covenant-V011-to-V012 host|V116-to-DLC-bible-documents|DLC-bible-document-bridge|DLC-bible-to-AVP-production|Covenant-and-DLC-bibles merge|merged-bible-to-Covenant-V017) source chain/;

const covenantV017CampaignPath = 'docs/narrative/CAMPAGNE_PRINCIPALE.md';
const covenantV017AppendixBytes = 4803;
const covenantV017AppendixSha256 = 'd27153bbe216970df12d287d2505e0bf8fe6da85605a0aa185025f6b1f838c03';

// Recover bytes, not a heading-based approximation: the historical bridge and
// both parent inversions must still verify against the exact published merge.
function campaignBeforeCovenantV017(bytes) {
  const receipt = covenantV017BibleSuccessors[covenantV017CampaignPath];
  assert.equal(bytes.length, 591772, 'Unreviewed Covenant V017 campaign length');
  const historical = bytes.subarray(0, -covenantV017AppendixBytes);
  const appendix = bytes.subarray(-covenantV017AppendixBytes);
  assert.equal(sha(appendix), covenantV017AppendixSha256, 'Unreviewed Covenant V016/V017 appendix bytes');
  assert.equal(historical.length, 586969, 'Changed historical merged campaign length');
  assert.equal(sha(historical), receipt.previousSha256, 'Changed historical merged campaign bytes');
  assert.equal(sha(bytes), receipt.currentSha256, 'Unreviewed Covenant V017 campaign bytes');
  return historical;
}

test('AVP published receipts remain immutable while the exact Fiorina join verifies current bytes', () => {
  assert.equal(baseline, '001a20bdc0f9f1a3c835e84d8f3c9434bc159330');
  assert.deepEqual(Object.keys(successors).sort(), [...expectedPaths].sort());
  assert.equal(sha(JSON.stringify(successors)), publishedAvpReceiptsSha256);
  assert.deepEqual(Object.keys(joinSuccessors).sort(), [...expectedJoinPaths].sort());
  assert.equal(sha(JSON.stringify(joinSuccessors)), publishedJoinReceiptsSha256);
  assert.deepEqual(Object.keys(qualitySuccessors).sort(), [...expectedQualityPaths].sort());
  assert.equal(sha(JSON.stringify(qualitySuccessors)), 'ecd1c1d5d2f2c0756c107084269f6436b19d46e4269e77e390e618a0a89dce62');
  assert.equal(Object.hasOwn(successors, audit), false);
  assert.equal(Object.hasOwn(joinSuccessors, audit), false);
  assert.ok(Object.isFrozen(successors) && Object.isFrozen(joinSuccessors) && Object.isFrozen(qualitySuccessors));
  assert.deepEqual(verify(), { baselineCommit: baseline, successors: verifiedPaths.length,
    joinedSuccessors: expectedJoinPaths.length, qualitySuccessors: expectedQualityPaths.length,
    aliensMergedSuccessors: Object.keys(aliensMerge).length, aliensIncomingSuccessors: Object.keys(aliasesFromAliens).length,
    spriteSuccessors: expectedSpritePaths.length, spriteV116Successors: expectedSpriteV116Paths.length,
    covenantV012Successors: expectedCovenantV012Paths.length, historicalEvidenceTransferred: false });
});

test('reviewed launcher host fixtures retain exact historical bytes and reject altered current files', () => {
  const paths = [
    "scripts/build-asset-filter.mjs",
    "package.json",
    "scripts/verify-public-release-v86.mjs",
    "scripts/build.mjs",
    "index.html",
    "sw.js",
    "scripts/build-dev-tools-v188.mjs",
    "scripts/verify-aliens1986-dlc-integration.mjs",
    "scripts/verify-aliens1986-main-succession-v116.mjs",
    "scripts/verify-audit-v143.mjs",
    "scripts/dev.mjs",
    "scripts/qa-title-compositions-v163.py",
    "scripts/build-release-v143.mjs",
    ".github/workflows/fiorina-native-v114.yml",
    "scripts/qa-fiorina-native-v114.mjs",
    ".github/workflows/alien-earth-dlc.yml",
    "scripts/qa-alien-earth-integration-v12.py",
    "scripts/qa-covenant-v011.py",
    ".github/workflows/covenant-v011.yml",
    "scripts/qa-player-allies-contacts-v165.py",
    "scripts/qa-reload-branches-v163.py",
    "scripts/qa-trials-continuity-v163.py",
    "scripts/qa-xeno-trials-capture-v163.py",
    "scripts/qa-bioforge-lab-v188.mjs",
    ".github/workflows/full-release-v143.yml",
    ".github/workflows/non-forge-regression-v163.yml",
    "scripts/qa-xeno-trials-v145.py",
    "scripts/qa-dlc-avp-2004.mjs",
    "scripts/qa-player-browser-v124.mjs",
    "scripts/qa-audio-native-v162.py",
    "scripts/qa-black-cocoon-browser-v158.mjs",
    "scripts/qa-campaign-convoy-history-v162.py",
    "scripts/qa-campaign-convoy-v161.py",
    "scripts/qa-campaign-lethe-v163.py",
    "scripts/qa-campaign-story-v160.py",
    "scripts/qa-forge-npcs-v158.py",
    "scripts/qa-harpoon-native-v162.py",
    "scripts/qa-hub-lift-transit-v163.py",
    "scripts/qa-hub-navigation-v133.mjs",
    "scripts/verify-release-artifact-v143.mjs",
    "scripts/verify-river-of-pain-succession.mjs",
    "scripts/qa-bioforge-mobile-view-v251.mjs",
    "scripts/qa-xeno-operation-camera-v252.mjs",
    "scripts/qa-xeno-reference-actions-v253.mjs",
    "scripts/qa-xeno-reference-animation-v252.mjs",
    "scripts/qa-xeno-reference-controls-v253.mjs",
    "scripts/qa-xeno-reference-escape-v252.mjs",
    "scripts/qa-xeno-reference-lab-v253.mjs",
    "scripts/qa-xeno-reference-port-v251.mjs",
    "scripts/verify-audit-continuation-v157.mjs",
    "scripts/verify-audit-continuation-v158.mjs",
    "scripts/verify-campaigns-after-fiorina-v188.mjs",
    "scripts/verify-bibles-continuation-20261202.mjs",
    "scripts/verify-bibles-continuation-pass2-20261202.mjs",
    "scripts/verify-bibles-continuation-pass3-20261202.mjs",
    "scripts/verify-bibles-continuation-pass4-20261203.mjs",
    "scripts/verify-bibles-continuation-pass5-20261203.mjs",
    "scripts/verify-bibles-continuation-pass6-20261203.mjs",
    "scripts/verify-bibles-continuation-pass7-20261203.mjs",
    "scripts/verify-i18n-audit-v186.mjs",
    "scripts/verify-intro-v188.mjs",
    "scripts/verify-native-qa-resources-v187.mjs",
    "scripts/verify-xeno-trials-completion-audit-v186.mjs",
  ];
  for(const path of paths){
    const raw=readFileSync(new URL('../'+path,import.meta.url)),fixture=readHead(path);
    assert.notEqual(sha(raw),sha(fixture),path);
    assert.deepEqual(stripPostPasse12Links20261205(path,raw),stripPostPasse12Links20261205(path,fixture),path);
    const changed=Buffer.from(raw);changed[0]^=1;
    for(const bad of [changed,raw.subarray(0,-1),Buffer.concat([raw,Buffer.from(' ')])])assert.throws(()=>stripPostPasse12Links20261205(path,bad),/Unreviewed post-passe-12 bytes/,path);
  }
});

test('shared launcher fixtures choose only a reviewed incoming profile and reject arbitrary identity targets', () => {
  const profiles={
    'scripts/build-asset-filter.mjs':['4a9da0d050ec934ef049aeb898f848909f3e200883e3ece6a1779e42c2034eeb','018875ddaaae73983d49ab5a1d1c3b1af40f92c4fbf677e933e3627c0f762004'],
    'scripts/verify-public-release-v86.mjs':['81d6f1afcba71aefa00a9d0777c2f8942bfea191cbc4dc1b0603cf51156f417f',
      '97ebce389bb9d86bfca24925e8f9f20b4dd2f64e2f0b8c7b7ed37d597353972b','3f8461ec4a1152d835498b315813fb4d26cdc7b8a1171c04a166ec092eb73d24']
  };
  for(const [path,targets] of Object.entries(profiles)){
    const raw=readFileSync(new URL('../'+path,import.meta.url));
    const fixture=reviewedCurrentPostPasse12ProfileBytes20270102(path,raw,targets);
    assert.deepEqual(fixture,readHead(path),path);
    const altered=Buffer.from(raw);altered[0]^=1;
    for(const bad of [altered,raw.subarray(0,-1),Buffer.concat([raw,Buffer.from(' ')])])
      assert.throws(()=>reviewedCurrentPostPasse12ProfileBytes20270102(path,bad,[...targets,sha(bad)]),/Unreviewed host fixture profile/,path);
    assert.throws(()=>reviewedCurrentPostPasse12ProfileBytes20270102(path,fixture,[sha(fixture)]),/Unreviewed host fixture profile/,path);
    assert.throws(()=>reviewedCurrentPostPasse12ProfileBytes20270102(path,raw,['0'.repeat(64)]),/Unreviewed host fixture profile/,path);
    assert.throws(()=>reviewedCurrentPostPasse12ProfileBytes20270102(path,raw,[]),/Invalid reviewed host fixture targets/,path);
  }
  for(const path of ['constructor','__proto__','scripts/unreviewed.mjs'])
    assert.throws(()=>reviewedCurrentPostPasse12ProfileBytes20270102(path,Buffer.from('unknown'),[sha('unknown')]),/Unreviewed host fixture profile/,path);
});

test('the Aliens merge joins both exact published parents and refuses any unrecorded incoming endpoint', () => {
  assert.deepEqual(aliensBaselines, {
    avpCommit: '1290733d51b6be5d075ab8bbc3eb9e87d684e8f4',
    aliensCommit: 'eb4a3107b3abe073acc536ab453be3b98ecb6685',
    commonCommit: '38a4a2272ec48a9cd5011f8a0055caaca6ab0774'
  });
  assert.equal(Object.keys(aliensIncoming).length, 23);
  for (const [path, digest] of Object.entries(aliensIncoming)) {
    assert.equal(advanceAliens(path, digest), finalEndpoint(path), path);
    assert.equal(sha(read(path)), finalEndpoint(path), path);
    for (const unrecorded of ['0'.repeat(64), undefined])
      assert.throws(() => advanceAliens(path, unrecorded), /Broken published-Aliens incoming source chain/, path);
    if (aliasesFromAliens[path]) {
      assert.equal(aliasesFromAliens[path].previousSha256, digest, path);
      assert.notEqual(aliasesFromAliens[path].currentSha256, digest, path);
      assert.throws(() => advanceAliens(path, aliasesFromAliens[path].currentSha256), /Broken published-Aliens incoming source chain/, path);
    } else assert.equal(digest, mergedEndpoint(path), 'An unchanged historical parent needs no invented merge successor: ' + path);
  }
  for (const [path, receipt] of Object.entries(aliensMerge)) {
    const published = qualitySuccessors[path] || joinSuccessors[path] || successors[path];
    if (published) assert.equal(receipt.previousSha256, published.currentSha256, path);
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, path);
    assert.ok(Object.isFrozen(receipt));
  }
  for (const path of ['src/unreviewed.js', 'src/app.js/extra', '__proto__', 'constructor', audit])
    assert.equal(advanceAliens(path, 'untouched'), 'untouched');
});

test('the Fiorina join identifies both exact parents and every changed incoming host source', () => {
  assert.deepEqual(joinBaselines, {
    avpCommit: 'ed323c37811e832604d1790b48c6d602a0b0b296',
    fiorinaCommit: '38a4a2272ec48a9cd5011f8a0055caaca6ab0774',
    commonCommit: baseline
  });
  assert.deepEqual(Object.keys(incomingSources).sort(), ['index.html', 'package.json',
    'scripts/verify-public-release-v86.mjs', 'src/app.js', 'src/content.js',
    'src/game-production-runtime.js', 'src/special-operations-v131.js', 'sw.js']);
  assert.ok(Object.isFrozen(joinBaselines) && Object.isFrozen(incomingSources));
  for (const [path, receipt] of Object.entries(joinSuccessors)) {
    assert.ok(Object.isFrozen(receipt));
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    assert.notEqual(receipt.currentSha256, receipt.previousSha256, path);
    if (successors[path]) assert.equal(receipt.previousSha256, successors[path].currentSha256, path);
  }
  // These sources changed only on Fiorina, so the joined bytes must remain its
  // exact reviewed bytes rather than silently replacing that implementation.
  for (const path of ['src/content.js', 'src/game-production-runtime.js', 'src/special-operations-v131.js'])
    assert.equal(joinSuccessors[path].currentSha256, incomingSources[path], path);
});

test('translation and fixture corrections advance only from the published combined commit', () => {
  assert.equal(qualityBaseline, 'd61077b3d71dc75d5268d62eb44373f4c8fe4bf4');
  assert.equal(Object.hasOwn(qualitySuccessors, audit), false);
  for (const [path, receipt] of Object.entries(qualitySuccessors)) {
    assert.ok(Object.isFrozen(receipt));
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, path);
    const prior = joinSuccessors[path] || successors[path];
    if (prior) assert.equal(receipt.previousSha256, prior.currentSha256, path);
    if (xenoJoin.successors[path]) {
      assert.equal(xenoJoin.successors[path].currentSha256, firstEndpoint(path), path);
      assert.equal(reviewedXenoTrialsTantalusJoinV206(path, xenoJoin.successors[path].previousSha256), finalEndpoint(path), path);
    }
  }
});

test('the combined chain refuses unknown, skipped or repeated predecessors', () => {
  for (const path of verifiedPaths) {
    assert.equal(advance(path, firstEndpoint(path)), finalEndpoint(path), path);
    const wrong = ['0'.repeat(64), finalEndpoint(path), undefined];
    if (successors[path]) wrong.push(successors[path].currentSha256);
    if (incomingSources[path]) wrong.push(incomingSources[path]);
    for (const endpoint of new Set(wrong))
      assert.throws(() => advance(path, endpoint), brokenChain, path);
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit])
    assert.equal(advance(path, 'untouched'), 'untouched');
});

test('both historical chains reach the merged sources without rewriting either join witness', () => {
  const title = 'src/title-screen-v61.js', receipt = successors[title];
  assert.equal(Object.hasOwn(xenoJoin.successors, title), false);
  assert.equal(reviewedAfterNativeQaResourcesV187(title, receipt.previousSha256), finalEndpoint(title));
  for (const path of Object.keys(incomingSources)) {
    const join = xenoJoin.successors[path];
    assert.equal(join.currentSha256, firstEndpoint(path), path);
    assert.equal(reviewedXenoTrialsTantalusJoinV206(path, join.previousSha256), finalEndpoint(path), path);
  }
});

test('runtime views accept only recorded baseline, AVP, join, quality, merge or sprite endpoints', () => {
  const predecessor = Object.fromEntries(verifiedPaths.map(path => [path, firstEndpoint(path)]));
  const publishedAvp = Object.fromEntries(verifiedPaths.map(path => [path, successors[path]?.currentSha256 || firstEndpoint(path)]));
  const joined = Object.fromEntries(verifiedPaths.map(path => [path, joinSuccessors[path]?.currentSha256 || successors[path]?.currentSha256 || firstEndpoint(path)]));
  const expected = Object.fromEntries(verifiedPaths.map(path => [path, finalEndpoint(path)]));
  predecessor['src/untouched.js'] = publishedAvp['src/untouched.js'] = joined['src/untouched.js'] = expected['src/untouched.js'] = 'unchanged';
  assert.deepEqual(runtimeView(predecessor), expected);
  assert.deepEqual(runtimeView(publishedAvp), expected);
  assert.deepEqual(runtimeView(joined), expected);
  assert.deepEqual(runtimeView(expected), expected);
  assert.ok(Object.isFrozen(runtimeView(predecessor)));
  assert.deepEqual(runtimeView({}), {});
  for (const path of verifiedPaths)
    assert.throws(() => runtimeView({ [path]: '0'.repeat(64) }), /Incorrect AVP host runtime view predecessor/, path);
  for (const [path, digest] of Object.entries(incomingSources)) {
    if (!successors[path]) continue;
    assert.notEqual(digest, finalEndpoint(path), path);
    assert.throws(() => runtimeView({ [path]: digest }), /Incorrect AVP host runtime view predecessor/, path);
  }
});

test('a changed byte in every host, join or quality successor fails the real reader contract', () => {
  for (const path of verifiedPaths) {
    const altered = candidate => candidate === path ? Buffer.concat([read(candidate), Buffer.from('\n// unreviewed byte\n')]) : read(candidate);
    assert.throws(() => verify(altered), /Unreviewed AVP host source bytes/, path);
  }
});

test('both historical join receipt blocks remain byte-for-byte identical to the merged baseline', () => {
  for (const anchor of historicalAnchors) {
    const source = read(anchor.path).toString(), start = source.indexOf(anchor.begin), end = source.indexOf(anchor.end, start);
    assert.ok(start >= 0 && end > start);
    assert.equal(sha(source.slice(start, end)), anchor.sha256, anchor.path);
  }
});

test('the actual terminal imports no audit and cannot admit its own bytes', () => {
  const source = read(audit).toString();
  assert.doesNotMatch(source, /(?:from\s*|import\s*\(?\s*)['"]\.\//);
  assert.equal(Object.hasOwn(successors, audit), false);
  assert.equal(Object.hasOwn(joinSuccessors, audit), false);
  assert.equal(Object.hasOwn(qualitySuccessors, audit), false);
  assert.equal(Object.hasOwn(aliensMerge, audit), false);
  assert.equal(Object.hasOwn(aliasesFromAliens, audit), false);
  assert.equal(Object.hasOwn(aliensIncoming, audit), false);
  assert.equal(Object.hasOwn(spriteSuccessors, audit), false);
  assert.equal(Object.hasOwn(spriteV116Successors, audit), false);
  assert.equal(Object.hasOwn(covenantSuccessors, audit), false);
  assert.equal(Object.hasOwn(covenantV012Successors, audit), false);
  assert.equal(Object.hasOwn(covenantV017BibleSuccessors, audit), false);
  assert.doesNotMatch(source, /from\s+['"].*audit-/);
});


test('the V115 sprite host stage pins exactly its reviewed continuation changes', () => {
  assert.equal(spriteBaseline, 'b89dc6ba47ee1ca90de29f3ccff47ddfe699d2d9');
  assert.deepEqual(Object.keys(spriteSuccessors).sort(), [...expectedSpritePaths].sort());
  assert.equal(sha(JSON.stringify(spriteSuccessors)), '9439407be7bf7587f66811d397d9d8e715e4087d4aed780abd776f532167be9a');
  assert.ok(Object.isFrozen(spriteSuccessors));
  for (const [path, receipt] of Object.entries(spriteSuccessors)) {
    assert.ok(Object.isFrozen(receipt), path);
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256'], path);
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, path);
    if (mergedEndpoint(path)) assert.equal(receipt.previousSha256, mergedEndpoint(path), path);
    assert.equal(sha(read(path)), finalEndpoint(path), path);
    assert.equal(advanceSprites(path, receipt.previousSha256), finalEndpoint(path), path);
  }
  assert.equal(Object.hasOwn(spriteSuccessors, audit), false);
});

test('the sprite stage rejects wrong or repeated predecessors and both parents reach its endpoint', () => {
  for (const [path, receipt] of Object.entries(spriteSuccessors)) {
    for (const value of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceSprites(path, value), /Broken published-merge-to-Fiorina-sprites source chain/, path);
    assert.equal(advance(path, firstEndpoint(path)), finalEndpoint(path), path);
    if (Object.hasOwn(aliensIncoming, path))
      assert.equal(advanceAliens(path, aliensIncoming[path]), finalEndpoint(path), path);
    assert.deepEqual(runtimeView({ [path]: receipt.previousSha256 }), { [path]: finalEndpoint(path) });
    assert.deepEqual(runtimeView({ [path]: receipt.currentSha256 }), { [path]: finalEndpoint(path) });
  }
  for (const path of ['src/unreviewed.js', 'src/game-production-runtime.js/extra', '__proto__', 'constructor', audit])
    assert.equal(advanceSprites(path, 'unchanged'), 'unchanged', path);
});

test('V116 advances exactly four reviewed hosts after the merged V115 receipts', () => {
  assert.equal(spriteV116Baseline, 'ae4e49bef5fea639d0c381466aefea85f8a57300');
  assert.deepEqual(Object.keys(spriteV116Successors).sort(), [...expectedSpriteV116Paths].sort());
  assert.equal(sha(JSON.stringify(spriteV116Successors)), 'c0ec33023116df2d63f3153eba08217f702526a3298f25246cfe12323f98f05e');
  assert.ok(Object.isFrozen(spriteV116Successors));
  for (const [path, receipt] of Object.entries(spriteV116Successors)) {
    assert.ok(Object.isFrozen(receipt));
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    assert.equal(receipt.previousSha256, spriteSuccessors[path].currentSha256, path);
    assert.equal(sha(read(path)), receipt.currentSha256, path);
    assert.equal(advanceV116(path, receipt.previousSha256), receipt.currentSha256, path);
    assert.equal(advanceSprites(path, spriteSuccessors[path].previousSha256), receipt.currentSha256, path);
    for (const value of [receipt.currentSha256, spriteSuccessors[path].previousSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceV116(path, value), /Broken Fiorina-V115-to-V116 source chain/, path);
    assert.deepEqual(runtimeView({ [path]: receipt.currentSha256 }), { [path]: receipt.currentSha256 });
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit])
    assert.equal(advanceV116(path, 'unchanged'), 'unchanged', path);
  assert.equal(Object.hasOwn(spriteV116Successors, audit), false);
});

test('Covenant advances only six exact reviewed host endpoints after the published V116 parent', () => {
  assert.equal(covenantBaseline, 'b0df1877a058f0818f96437fdfdea3f21ba7f415');
  assert.deepEqual(Object.keys(covenantSuccessors).sort(), [...expectedCovenantPaths].sort());
  assert.equal(sha(JSON.stringify(covenantSuccessors)), 'baa661ba0b58d60fa0278d83c0b6b353cbe70c3b03ddc2ffb39e5a965ef65524');
  assert.ok(Object.isFrozen(covenantSuccessors));
  for (const [path, receipt] of Object.entries(covenantSuccessors)) {
    assert.ok(Object.isFrozen(receipt));
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
    assert.equal(receipt.previousSha256, preCovenantEndpoint(path), path);
    assert.equal(sha(read(path)), finalEndpoint(path), path);
    assert.equal(advanceCovenant(path, receipt.previousSha256), finalEndpoint(path), path);
    assert.equal(advance(path, firstEndpoint(path)), finalEndpoint(path), path);
    if (Object.hasOwn(aliensIncoming, path))
      assert.equal(advanceAliens(path, aliensIncoming[path]), finalEndpoint(path), path);
    for (const invalid of [receipt.currentSha256, firstEndpoint(path), '0'.repeat(64), undefined])
      assert.throws(() => advanceCovenant(path, invalid), /Broken published-host-to-Covenant source chain/, path);
    assert.deepEqual(runtimeView({ [path]: receipt.previousSha256 }), { [path]: finalEndpoint(path) });
    assert.deepEqual(runtimeView({ [path]: receipt.currentSha256 }), { [path]: finalEndpoint(path) });
  }
  for (const path of ['src/unreviewed.js', 'index.html/extra', '__proto__', 'constructor', audit])
    assert.equal(advanceCovenant(path, 'unchanged'), 'unchanged', path);
  assert.equal(Object.hasOwn(covenantSuccessors, audit), false);
});

test('all pre-Covenant receipt declarations retain their published bytes', () => {
  const source = withoutTargetReceiptDeclarations(read(audit).toString());
  const end = source.indexOf('// BEGIN COVENANT V011 HOST RECEIPTS');
  assert.ok(end > 0);
  assert.equal(sha(source.slice(0, end)), 'ed20ec02354311aaa7639697bdc05e01b652671ea3291c14ae69f478115b26c0');
});

// Only these reviewed Covenant edits reconstruct the exact immutable parent.
// This is a proof over source bytes, not a runtime admission exception.
const covenantSourceEdits = {
  "index.html": [
    [
      "        <button id=\"title-covenant\" type=\"button\">ALIEN: COVENANT</button>\n",
      ""
    ]
  ],
  "package.json": [
    [
      "    \"qa:fiorina:native-sprites\": \"node scripts/qa-fiorina-native-sprites-v115.mjs\",\n    \"test:covenant\": \"node --test scripts/verify-covenant-sprites-v011.mjs scripts/verify-covenant-integration-v011.mjs\",\n    \"build:covenant\": \"node scripts/build-covenant-v011.mjs\",\n    \"check:covenant\": \"node scripts/build-covenant-v011.mjs --check\",\n    \"qa:covenant\": \"python scripts/qa-covenant-v011.py\",\n    \"qa:covenant:playthrough\": \"node modules/covenant/qa/release-playthrough-v10.cjs\"\n",
      "    \"qa:fiorina:native-sprites\": \"node scripts/qa-fiorina-native-sprites-v115.mjs\"\n"
    ]
  ],
  "scripts/build-asset-filter.mjs": [
    [
      "import { publicCovenantPathAdmissionV011 } from './public-covenant-admissions-v011.mjs';\n",
      ""
    ],
    [
      "    const covenantAdmission = publicCovenantPathAdmissionV011(sourcePath, { directory: sourcePath === 'assets/openai/sprites/alien-covenant-v011', built: true });\n    if (covenantAdmission !== null) return covenantAdmission;\n",
      ""
    ]
  ],
  "scripts/build.mjs": [
    [
      "import { buildCovenantDlcV011 } from './build-covenant-v011.mjs';\n",
      ""
    ],
    [
      "await buildCovenantDlcV011(root, output);\n",
      ""
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      "import { publicCovenantPathAdmissionV011 } from './public-covenant-admissions-v011.mjs';\nimport { verifyCovenantBundleV011, verifyCovenantAssetsV011, COVENANT_PROVENANCE_V011,\n  reviewedCovenantSourceMetadataV011 } from './build-covenant-v011.mjs';\n",
      ""
    ],
    [
      "  const covenantAdmission = publicCovenantPathAdmissionV011(path, { directory, built });\n  if (covenantAdmission !== null) return covenantAdmission;\n",
      ""
    ],
    [
      "      if (!built && path === COVENANT_PROVENANCE_V011) {\n        // Exact reviewed source metadata, including sprite prompts and public URLs.\n        // The path gate above rejects this file from every built distribution.\n        const bytes = await readFile(join(directory, entry.name));\n        assert.equal(reviewedCovenantSourceMetadataV011(path, bytes, { built }), true,\n          'Unreviewed Covenant source metadata bytes: ' + path);\n        continue;\n      }\n",
      ""
    ],
    [
      "  if (built) await verifyCovenantAssetsV011(root);\n  else await verifyCovenantBundleV011(root);\n",
      ""
    ]
  ],
  "src/title-screen-v61.js": [
    [
      "  constructor({ root, app, scene = null, getSave, getRecoveryStatus = () => null, onUnlock, onContinue, onNewTimeline, onForge, onOptions, onDlc, onAliens1986, onCovenant }) {\n",
      "  constructor({ root, app, scene = null, getSave, getRecoveryStatus = () => null, onUnlock, onContinue, onNewTimeline, onForge, onOptions, onDlc, onAliens1986 }) {\n"
    ],
    [
      "    this.onCovenant = onCovenant;\n",
      ""
    ],
    [
      "    this.covenantButton = root.querySelector('#title-covenant');\n",
      ""
    ],
    [
      "    if (this.covenantButton) listen(this.covenantButton, 'click', (event) => {\n      if (event.detail <= 1) this.openCovenant();\n    });\n",
      ""
    ],
    [
      "    return [this.continueButton, this.newButton, this.dlcButton, this.forgeButton, this.aliens1986Button, this.covenantButton, this.optionsButton]\n",
      "    return [this.continueButton, this.newButton, this.dlcButton, this.forgeButton, this.aliens1986Button, this.optionsButton]\n"
    ],
    [
      "  openCovenant() {\n    if (this.root.hidden || this.state !== 'menu') return;\n    this.cancelNewTimelineConfirmation();\n    this.suspendInput();\n    if (this.onCovenant) return this.onCovenant();\n    globalThis.location.assign('/dlc/covenant/?from=tantalus');\n  }\n\n",
      ""
    ]
  ]
};
test('removing only the reviewed Covenant host edits recovers all six exact parent sources', () => {
  assert.deepEqual(Object.keys(covenantSourceEdits).sort(), [...expectedCovenantPaths].sort());
  for (const [path, edits] of Object.entries(covenantSourceEdits)) {
    let source = withoutCovenantV012HostEdits(path, withoutTargetHostEdits(path, read(path).toString()));
    for (const [current, previous] of edits) {
      assert.notEqual(current, '', path);
      assert.equal(source.split(current).length, 2, 'Missing or repeated Covenant source edit: ' + path);
      source = source.replace(current, () => previous);
    }
    assert.equal(sha(source), covenantSuccessors[path].previousSha256, 'Unrelated host change: ' + path);
  }
});

// These two inverse edits prove the exact aa6e3cc parent, without accepting other source changes.
const covenantV012SourceEdits = {
  "scripts/qa-title-compositions-v163.py": [
    [
      "                    expected_focus = ['title-continue', 'title-new', 'title-dlc', 'title-forge',\n                                      'title-aliens1986', 'title-covenant', 'title-options']\n                    focus_order = []\n                    for _ in range(len(expected_focus)):\n                        focus_order.append(observed(page)['focus'])\n                        page.keyboard.press('ArrowDown')\n                    check(label + ': native keyboard reaches each existing menu action once', focus_order == expected_focus)",
      "                    focus_order = []\n                    for _ in range(5):\n                        focus_order.append(observed(page)['focus'])\n                        page.keyboard.press('ArrowDown')\n                    check(label + ': native keyboard reaches each existing menu action once', focus_order == ['title-continue', 'title-new', 'title-dlc', 'title-forge', 'title-options'])"
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      "verifyCovenantAssetsV011, covenantSourceMetadataPathV011,",
      "verifyCovenantAssetsV011, COVENANT_PROVENANCE_V011,"
    ],
    [
      "if (!built && covenantSourceMetadataPathV011(path)) {",
      "if (!built && path === COVENANT_PROVENANCE_V011) {"
    ]
  ]
};
function withoutCovenantV012HostEdits(path, text) {
  for (const [current, previous] of covenantV012SourceEdits[path] || []) {
    assert.equal(text.split(current).length, 2, 'Missing or repeated Covenant V012 source edit: ' + path);
    text = text.replace(current, () => previous);
  }
  return text;
}

test('Covenant V012 advances only two exact sources from the published V011 head', () => {
  assert.equal(covenantV012Baseline, 'aa6e3ccdecd54a5d20905e9d5cb6f9273cc27fa9');
  assert.deepEqual(Object.keys(covenantV012Successors).sort(), [...expectedCovenantV012Paths].sort());
  assert.equal(sha(JSON.stringify(covenantV012Successors)), 'ae421a28f1097236bdd7acc6e4db4fcb98ed09a7a595b99b762fb2954822f946');
  assert.ok(Object.isFrozen(covenantV012Successors));
  for (const [path, receipt] of Object.entries(covenantV012Successors)) {
    assert.ok(Object.isFrozen(receipt));
    assert.equal(receipt.previousSha256, preCovenantV012Endpoint(path), path);
    assert.equal(sha(read(path)), finalEndpoint(path), path);
    assert.equal(advanceCovenantV012(path, receipt.previousSha256), finalEndpoint(path), path);
    assert.equal(advance(path, firstEndpoint(path)), finalEndpoint(path), path);
    if (Object.hasOwn(aliensIncoming, path))
      assert.equal(advanceAliens(path, aliensIncoming[path]), finalEndpoint(path), path);
    for (const invalid of [receipt.currentSha256, firstEndpoint(path), '0'.repeat(64), undefined])
      assert.throws(() => advanceCovenantV012(path, invalid), /Broken Covenant-V011-to-V012 host source chain/, path);
    assert.deepEqual(runtimeView({ [path]: receipt.previousSha256 }), { [path]: finalEndpoint(path) });
    assert.deepEqual(runtimeView({ [path]: receipt.currentSha256 }), { [path]: finalEndpoint(path) });
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit])
    assert.equal(advanceCovenantV012(path, 'unchanged'), 'unchanged', path);
  assert.equal(Object.hasOwn(covenantV012Successors, audit), false);
});

test('all published receipt declarations including Covenant V011 remain byte-identical', () => {
  const source = withoutTargetReceiptDeclarations(read(audit).toString()), end = source.indexOf('// BEGIN COVENANT V012 HOST RECEIPTS');
  assert.ok(end > 0);
  assert.equal(sha(source.slice(0, end)), '58ebb68d615843dda9113ba88d69534b1cb1394a9262cf638e7ad173ef1ca731');
  assert.equal(sha(JSON.stringify(covenantSuccessors)), 'baa661ba0b58d60fa0278d83c0b6b353cbe70c3b03ddc2ffb39e5a965ef65524');
});

test('removing only the reviewed V012 source edits recovers both exact V011 parent sources', () => {
  assert.deepEqual(Object.keys(covenantV012SourceEdits).sort(), [...expectedCovenantV012Paths].sort());
  for (const [path, receipt] of Object.entries(covenantV012Successors)) {
    const previous = withoutCovenantV012HostEdits(path, withoutTargetHostEdits(path, read(path).toString()));
    assert.equal(sha(previous), receipt.previousSha256, 'Unrelated V012 host change: ' + path);
  }
});


// These projections prove the immutable parent bytes. They never relax runtime
// admissions: the real reader still hashes the three merged source files.
const targetReceiptDeclarations = "// BEGIN DLC BIBLE DOCUMENT HOST RECEIPTS 20261126\n// Source-only paths follow the exact V116 baseline. Historical receipts and\n// earlier QA remain unchanged; this stage grants no artistic or runtime approval.\nexport const AVP_DLC_BIBLE_DOCUMENTS_BASELINE_20261126 = 'b0df1877a058f0818f96437fdfdea3f21ba7f415';\nexport const AVP_DLC_BIBLE_DOCUMENTS_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(\n  Object.entries({\n  \"scripts/verify-public-release-v86.mjs\": {\n    \"previousSha256\": \"6c42dac3d674ebbfb07a3bb5953faa76d5d246f10b889b793d9d916031efcf3f\",\n    \"currentSha256\": \"699e7e0234f0528ffe1e7be1b78b6d0130a5f7cb364ac1be1e670c1b625f7558\"\n  }\n}).map(([path, receipt]) => [path, Object.freeze(receipt)])\n));\n// END DLC BIBLE DOCUMENT HOST RECEIPTS 20261126\n\n// BEGIN DLC BIBLE BRIDGE HOST RECEIPTS 20261126\n// PR 68 added the campaign-to-DLC index link without its source successor.\n// Record that exact document change after the published document-admission stage.\n// This source-only receipt changes no campaign content, game state or art status.\nexport const AVP_DLC_BIBLE_BRIDGE_BASELINE_20261126 = '16686e8681cc0370db3fa3df2967704ef1862155';\nexport const AVP_DLC_BIBLE_BRIDGE_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(\n  Object.entries({\n  \"docs/narrative/CAMPAGNE_PRINCIPALE.md\": {\n    \"previousSha256\": \"aa4681a3a1eec25fb8bb2ef4502fd0a0dbcffd10bb57a8092b3fbc559bfc51b2\",\n    \"currentSha256\": \"0828b50f85fb83f3e10a831ceb0f8d5aa489e20a289007057758d03b836bfcf2\"\n  }\n}).map(([path, receipt]) => [path, Object.freeze(receipt)])\n));\n// END DLC BIBLE BRIDGE HOST RECEIPTS 20261126\n\n// BEGIN AVP PRODUCTION BIBLE HOST RECEIPTS 20261126\n// A closed source-only production inventory follows the exact corrected bible head.\n// Earlier receipts remain immutable; this stage grants no gameplay or art approval.\nexport const AVP_PRODUCTION_BIBLE_BASELINE_20261126 = '268b1a517c60338899578a165e9784c5b7313dba';\nexport const AVP_PRODUCTION_BIBLE_SUCCESSORS_20261126 = Object.freeze(Object.fromEntries(\n  Object.entries({\n  \"scripts/verify-public-release-v86.mjs\": {\n    \"previousSha256\": \"699e7e0234f0528ffe1e7be1b78b6d0130a5f7cb364ac1be1e670c1b625f7558\",\n    \"currentSha256\": \"ee4324f23d1a4d3282f55490ea19222dcc9bcea096f4a38d3dce4c937b74916b\"\n  },\n  \"scripts/build-asset-filter.mjs\": {\n    \"previousSha256\": \"c49bbc4bf3598a633f78c98febff0309e54b367e5643e4a98daf0371d9b91a56\",\n    \"currentSha256\": \"5735cc0a8110342349313df1c70cba220308238ee756674a357f45aa98a4f8bd\"\n  }\n}).map(([path, receipt]) => [path, Object.freeze(receipt)])\n));\n// END AVP PRODUCTION BIBLE HOST RECEIPTS 20261126\n\n";
const targetSourceEdits = {
  "scripts/build-asset-filter.mjs": [
    [
      "  'assets/openai/sprites/avp2004-production-v001',\n  'docs/narrative/dlc/avp-2004-production-20261126',\n",
      ""
    ]
  ],
  "scripts/verify-public-release-v86.mjs": [
    [
      "  // DLC bible consolidation: exact source-only documents, never shipped.\n  'docs/narrative/dlc',\n  'docs/narrative/dlc/RECUPERATION_20261126.json',\n  'docs/narrative/dlc/RECUPERATION_20261126.md',\n  'docs/narrative/DLC_DISCUSSIONS_20261126.json',\n  'docs/narrative/DLC_INDEX_20261126.md',\n  'docs/narrative/dlc/40th-anniversary.md',\n  'docs/narrative/dlc/alien-1979-nostromo.md',\n  'docs/narrative/dlc/alien-blackout.md',\n  'docs/narrative/dlc/alien-covenant.md',\n  'docs/narrative/dlc/alien-earth.md',\n  'docs/narrative/dlc/alien-isolation.md',\n  'docs/narrative/dlc/alien-resurrection.md',\n  'docs/narrative/dlc/alien-romulus.md',\n  'docs/narrative/dlc/alien3-fiorina.md',\n  'docs/narrative/dlc/alien5-projet-lazare.md',\n  'docs/narrative/dlc/aliens-1986.md',\n  'docs/narrative/dlc/avp-2004.md',\n  'docs/narrative/dlc/avp-requiem.md',\n  'docs/narrative/dlc/colonial-marines.md',\n  'docs/narrative/dlc/out-of-the-shadows.md',\n  'docs/narrative/dlc/prometheus.md',\n  'docs/narrative/dlc/river-of-pain.md',\n  'docs/narrative/dlc/sea-of-sorrows.md',\n",
      ""
    ],
    [
      "// Exact AVP production sources remain outside the playable distribution.\n// A generated candidate is not a runtime asset or a fidelity certification.\nconst AVP_PRODUCTION_SOURCE_DIRECTORIES_20261126 = new Set([\n  \"docs/narrative/dlc/avp-2004-production-20261126\",\n  \"assets/openai/sprites/avp2004-production-v001\"\n]);\nconst AVP_PRODUCTION_SOURCE_FILES_20261126 = new Set([\n  \"docs/narrative/dlc/avp-2004-production-20261126/README.md\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/SOURCES.md\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/INVENTORY.md\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/runtime-inventory.json\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/PRODUCTION_SPECIFICATIONS.md\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/production-specs.json\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/GALLERY.md\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/manifest.json\",\n  \"docs/narrative/dlc/avp-2004-production-20261126/canon-research.json\",\n  \"assets/openai/sprites/avp2004-production-v001/chestburster-human-avp2004-v001.png\",\n  \"assets/openai/sprites/avp2004-production-v001/piper-maru-avp2004-v001.png\",\n  \"assets/openai/sprites/avp2004-production-v001/earth-avp2004-v001.png\",\n  \"assets/openai/sprites/avp2004-production-v001/glacier-face-avp2004-v001.png\",\n  \"assets/openai/sprites/avp2004-production-v001/snowcat-avp2004-v001.png\",\n  \"assets/openai/sprites/avp2004-production-v001/whalebone-arch-avp2004-v001.png\",\n  \"assets/openai/sprites/avp2004-production-v001/whaling-station-facade-avp2004-v001.png\",\n  \"assets/openai/sprites/avp2004-production-v001/weyland-satellite-avp2004-v001.png\"\n]);\n\n",
      ""
    ],
    [
      "  if (AVP_PRODUCTION_SOURCE_DIRECTORIES_20261126.has(path)) return !built && directory;\n  if (typeof path === 'string' && [...AVP_PRODUCTION_SOURCE_DIRECTORIES_20261126].some(root => path.startsWith(root + '/')))\n    return !built && !directory && AVP_PRODUCTION_SOURCE_FILES_20261126.has(path);\n",
      ""
    ]
  ]
};
const covenantCampaignAppendices = "\n---\n\n## Annexe de production — DLC Alien: Covenant V0.14\n\nLe suivi détaillé du DLC est regroupé dans la [bible Covenant V0.14](../covenant/BIBLE_COVENANT_V014.md) et son [inventaire structuré](../covenant/BIBLE_COVENANT_V014.json) : personnages et variantes, lieux, armes, accessoires, véhicules, vaisseaux, terrains et planète. Chaque entrée distingue la source retrouvée, la présence dans le moteur, l’image disponible, son admission et les manques encore ouverts. Ces adaptations du film gardent leur provenance propre, distincte des campagnes originales décrites ci-dessus.\n\nLa consolidation parallèle de PR68 reste consultable dans son [index des DLC épinglé](https://github.com/darknigthmare/aliens-tantalus-frontier/blob/16686e8681cc0370db3fa3df2967704ef1862155/docs/narrative/DLC_INDEX_20261126.md) et sa [fiche Covenant historique](https://github.com/darknigthmare/aliens-tantalus-frontier/blob/16686e8681cc0370db3fa3df2967704ef1862155/docs/narrative/dlc/alien-covenant.md). Ses comptes datés conservent leur version ; l’annexe V0.14 les rapproche des sources effectivement récupérées et du suivi courant, sans modifier cette branche. La production d’une image et les résultats techniques ne certifient pas la fidélité 1:1.\n\n\n## Covenant — continuation V0.15 : sprites récupérés et bible détaillée\n\nMise à jour du 26 novembre 2026. Cette annexe poursuit l’inventaire Covenant V0.14 et conserve ses données historiques.\n\nLa continuation ajoute **22 PNG originaux** : huit phases de marche de Ricks, huit d’Oram et six équipements (consoles du Covenant et du Lander, leurs deux sièges, table centrale du pont et table médicale avec colonne). Les originaux ont été récupérés et leurs empreintes vérifiées après l’incident de l’environnement. Le total atteint **125 PNG dans les sources**, dont **72 utilisés par le runtime V0.14** et **53 hors runtime**.\n\nLe jeu conserve **cinq cycles et 40 phases intégrées**. Les deux nouvelles séries, soit seize phases, sont au catalogue documentaire ; elles n’ajoutent pas de cycle au rendu. Leurs planches finales ont été revues, mais les pivots, la cadence et l’animation continue restent à valider. Les nouveaux équipements conservent leurs limites de rapprochement avec les objets natifs.\n\nLa bible V015 reprend les **315 références** et détaille les personnages, lieux, armes, props, véhicules, vaisseaux, terrains et planètes. Les 23 profils, 126 familles de props / 630 occurrences, 57 fiches spatiales, 67 liaisons, 134 seuils, sept familles d’armes, 16 familles de terrains et trois fiches planétaires sont conservés. Les mises à jour datées distinguent l’apparence sourcée, les PNG présents, les manques, les états attendus et les prochaines actions.\n\nDocuments de référence :\n\n- [Bible Covenant V015 — fiches détaillées](../covenant/BIBLE_COVENANT_V015.md).\n- [Bible Covenant V015 — vue HTML](../covenant/BIBLE_COVENANT_V015.html).\n- [Bible Covenant V015 — données JSON](../covenant/BIBLE_COVENANT_V015.json).\n- [État des sprites et manques V015](../covenant/SPRITES_V015_STATUS.md).\n- [Provenance et portée de vérification V015](../covenant/PROVENANCE_V015.json).\n- [Manifeste des 22 nouveaux PNG](../../assets/openai/sprites/alien-covenant-v015/manifest.json).\n\nLes 15 profils mobiles de PNJ sans marche intégrée restent ouverts ; 13 ne disposent pas encore de série PNG de marche publiée. Les quatre courses joueurs, les sept familles d’armes et les autres besoins demeurent suivis. Aucun PNG de ce lot n’attend encore sa récupération. Le checkpoint Oram non téléversé au moment de l’interruption est conservé comme historique résolu, sans modifier le statut courant des huit originaux publiés.\n\nLes formats V015 livrés sont Markdown, HTML et JSON. Le dernier classeur XLSX finalisé reste V014 ; aucun XLSX ni pack ZIP V015 n’est inclus. Les bibles V014 et les PNG antérieurs restent inchangés. Les références de film, les concepts de production, les adaptations pour le jeu et l’admission dans le rendu gardent des statuts distincts. **La fidélité filmique 1:1 n’est pas certifiée.**\n\n";
function withoutTargetReceiptDeclarations(source) {
  assert.equal(sha(targetReceiptDeclarations), 'ed53c2e5ec231fcff4e951252e7fcbee5be99c73884420cc61bcdb61397c327c');
  assert.equal(source.split(targetReceiptDeclarations).length, 2,
    'Missing or repeated target receipt declaration block');
  return source.replace(targetReceiptDeclarations, '');
}
function undoExactSourceEdits(path, source, edits) {
  for (const [current, previous] of edits || []) {
    assert.notEqual(current, '', path);
    assert.equal(source.split(current).length, 2, 'Missing or repeated merge source edit: ' + path);
    source = source.replace(current, () => previous);
  }
  return source;
}
function withoutTargetHostEdits(path, source) {
  if (!Object.hasOwn(targetSourceEdits, path)) return source;
  const receipt = covenantBibleMergeSources[path];
  assert.equal(sha(source), receipt.currentSha256, 'Unreviewed merged source: ' + path);
  const covenant = undoExactSourceEdits(path, source, targetSourceEdits[path]);
  assert.equal(sha(covenant), receipt.covenantSha256, 'Target removal must recover the exact Covenant parent: ' + path);
  return covenant;
}

test('DLC bible documents advance only the exact public path verifier from the V116 baseline', () => {
  const path = 'scripts/verify-public-release-v86.mjs';
  assert.equal(bibleDocumentsBaseline, 'b0df1877a058f0818f96437fdfdea3f21ba7f415');
  assert.deepEqual(Object.keys(bibleDocumentsSuccessors), [path]);
  assert.equal(sha(JSON.stringify(bibleDocumentsSuccessors)), '880cbccbca1045dca2e6603597bb6706f704811a30053ec5b2cb18ef392572f2');
  assert.ok(Object.isFrozen(bibleDocumentsSuccessors));
  const receipt = bibleDocumentsSuccessors[path];
  assert.ok(Object.isFrozen(receipt));
  assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256']);
  assert.equal(receipt.previousSha256, spriteSuccessors[path].currentSha256);
  assert.equal(sha(read(path)), finalEndpoint(path));
  assert.equal(advanceBibleDocuments(path, receipt.previousSha256), finalEndpoint(path));
  for (const value of [receipt.currentSha256, '0'.repeat(64), undefined])
    assert.throws(() => advanceBibleDocuments(path, value), /Broken V116-to-DLC-bible-documents source chain/);
  for (const value of [receipt.previousSha256, receipt.currentSha256])
    assert.deepEqual(runtimeView({ [path]: value }), { [path]: finalEndpoint(path) });
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit])
    assert.equal(advanceBibleDocuments(path, 'unchanged'), 'unchanged', path);
  assert.equal(Object.hasOwn(bibleDocumentsSuccessors, audit), false);
});


test('DLC bible admission is limited to the exact documents and excludes them from built distributions', () => {
  const files = [
    "docs/narrative/DLC_DISCUSSIONS_20261126.json",
    "docs/narrative/DLC_INDEX_20261126.md",
    "docs/narrative/dlc/40th-anniversary.md",
    "docs/narrative/dlc/RECUPERATION_20261126.json",
    "docs/narrative/dlc/RECUPERATION_20261126.md",
    "docs/narrative/dlc/alien-1979-nostromo.md",
    "docs/narrative/dlc/alien-blackout.md",
    "docs/narrative/dlc/alien-covenant.md",
    "docs/narrative/dlc/alien-earth.md",
    "docs/narrative/dlc/alien-isolation.md",
    "docs/narrative/dlc/alien-resurrection.md",
    "docs/narrative/dlc/alien-romulus.md",
    "docs/narrative/dlc/alien3-fiorina.md",
    "docs/narrative/dlc/alien5-projet-lazare.md",
    "docs/narrative/dlc/aliens-1986.md",
    "docs/narrative/dlc/avp-2004.md",
    "docs/narrative/dlc/avp-requiem.md",
    "docs/narrative/dlc/colonial-marines.md",
    "docs/narrative/dlc/out-of-the-shadows.md",
    "docs/narrative/dlc/prometheus.md",
    "docs/narrative/dlc/river-of-pain.md",
    "docs/narrative/dlc/sea-of-sorrows.md"
  ];
  assert.equal(files.length, 22);
  for (const path of files) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
  }
  assert.equal(isPublicDistributionPathV86('docs/narrative/dlc', { directory: true }), true);
  assert.equal(isPublicDistributionPathV86('docs/narrative/dlc', { directory: true, built: true }), false);
  for (const path of ['docs/narrative/dlc/unreviewed.md', 'docs/narrative/dlc/extra.png',
    'docs/narrative/dlc/nested/file.md', 'docs/narrative/dlc/../unreviewed.md',
    'docs/narrative/dlc/RECUPERATION_20261126.JSON']) {
    assert.equal(isPublicDistributionPathV86(path), false, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
  }
});


test('the campaign-to-DLC bible link advances its exact historical document and preserves all published receipts', () => {
  const path = 'docs/narrative/CAMPAGNE_PRINCIPALE.md';
  assert.equal(bibleBridgeBaseline, '16686e8681cc0370db3fa3df2967704ef1862155');
  assert.deepEqual(Object.keys(bibleBridgeSuccessors), [path]);
  assert.equal(sha(JSON.stringify(bibleBridgeSuccessors)), '9144fec80c7f058a58d9c027af8addcb61e4bb5f5abd8503d9ef4967d2b70edc');
  assert.ok(Object.isFrozen(bibleBridgeSuccessors) && Object.isFrozen(bibleBridgeSuccessors[path]));
  const receipt = bibleBridgeSuccessors[path];
  assert.equal(receipt.previousSha256, xenoJoin.successors[path].currentSha256);
  const currentDocument = read(path);
  const document = campaignBeforeCovenantV017(currentDocument).toString();
  const addition = "## DLC issus des œuvres — reprise du 26 novembre 2026\n\nLa [bible et l'index des DLC](DLC_INDEX_20261126.md) regroupent les 18 familles retrouvées, les décisions des discussions disponibles, leurs versions, PR et manques documentés. La provenance originale annoncée ci-dessus concerne les campagnes Cocyte et leurs annexes ; les adaptations des œuvres et la branche originale Projet Lazare gardent leurs sources et leurs limites dans cet index. La fidélité 1:1 reste une cible suivie élément par élément.\n\n";
  assert.equal(document.split(addition).length, 2, 'Exactly one index bridge is added');
  const withoutBridge = document.replace(addition, '');
  assert.equal(sha(withoutBridge), covenantBibleMergeSources[path].covenantSha256,
    'Removing the exact target bridge recovers the published Covenant parent');
  assert.equal(document.split(covenantCampaignAppendices).length, 2,
    'Exactly one unchanged Covenant appendix suffix is present');
  assert.ok(document.endsWith(covenantCampaignAppendices));
  assert.equal(sha(document.slice(0, -covenantCampaignAppendices.length)), receipt.currentSha256,
    'Removing the exact Covenant appendices recovers the published target document');
  assert.equal(sha(withoutBridge.slice(0, -covenantCampaignAppendices.length)), receipt.previousSha256,
    'Removing both reviewed contributions recovers the exact common campaign bible');
  assert.equal(sha(document), covenantBibleMergeSources[path].currentSha256);
  assert.equal(sha(currentDocument), finalEndpoint(path));
  assert.equal(advanceBibleBridge(path, receipt.previousSha256), finalEndpoint(path));
  assert.equal(reviewedXenoTrialsTantalusJoinV206(path, xenoJoin.successors[path].previousSha256), finalEndpoint(path));
  for (const value of [receipt.currentSha256, '0'.repeat(64), undefined])
    assert.throws(() => advanceBibleBridge(path, value), /Broken DLC-bible-document-bridge source chain/);
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit])
    assert.equal(advanceBibleBridge(path, 'unchanged'), 'unchanged');
  const terminal = read(audit).toString();
  assert.equal(sha(terminal.slice(0, terminal.indexOf('// BEGIN DLC BIBLE BRIDGE HOST RECEIPTS 20261126'))),
    '6dec230cc7c3e1da4d06fc7e72bcb2af42359732218d711402d1b35ed42ee159', 'All preceding AVP, Aliens, Fiorina and DLC document receipts are preserved');
  assert.equal(Object.hasOwn(bibleBridgeSuccessors, audit), false);
});

test('the complete Tantalus join accepts the reviewed campaign link and rejects one changed document byte', () => {
  assert.ok(verifyXenoTrialsTantalusJoinV206().successors > 0);
  const path = 'docs/narrative/CAMPAGNE_PRINCIPALE.md';
  const altered = candidate => candidate === path ? Buffer.concat([read(candidate), Buffer.from('\n')]) : read(candidate);
  assert.throws(() => verifyXenoTrialsTantalusJoinV206(altered), /Unreviewed tantalus-join source bytes: docs\/narrative\/CAMPAGNE_PRINCIPALE\.md/);
});


// Source documents and individual PNG candidates; none are admitted to gameplay.
const avpProductionDocumentDirectory = 'docs/narrative/dlc/avp-2004-production-20261126';
const avpProductionAssetDirectory = 'assets/openai/sprites/avp2004-production-v001';
const avpProductionDocumentPaths = [
  "docs/narrative/dlc/avp-2004-production-20261126/README.md",
  "docs/narrative/dlc/avp-2004-production-20261126/SOURCES.md",
  "docs/narrative/dlc/avp-2004-production-20261126/INVENTORY.md",
  "docs/narrative/dlc/avp-2004-production-20261126/runtime-inventory.json",
  "docs/narrative/dlc/avp-2004-production-20261126/PRODUCTION_SPECIFICATIONS.md",
  "docs/narrative/dlc/avp-2004-production-20261126/production-specs.json",
  "docs/narrative/dlc/avp-2004-production-20261126/GALLERY.md",
  "docs/narrative/dlc/avp-2004-production-20261126/manifest.json",
  "docs/narrative/dlc/avp-2004-production-20261126/canon-research.json"
];
const avpProductionPngPaths = [
  "assets/openai/sprites/avp2004-production-v001/chestburster-human-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/piper-maru-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/earth-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/glacier-face-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/snowcat-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/whalebone-arch-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/whaling-station-facade-avp2004-v001.png",
  "assets/openai/sprites/avp2004-production-v001/weyland-satellite-avp2004-v001.png"
];

test('AVP production advances only its two exact source admission hosts after the corrected bible head', () => {
  assert.equal(productionBibleBaseline, '268b1a517c60338899578a165e9784c5b7313dba');
  assert.deepEqual(Object.keys(productionBibleSuccessors), ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs']);
  assert.equal(sha(JSON.stringify(productionBibleSuccessors)), '06bf85ba4eff298ce3a1f19fc7e706e7f636760a9ea3343cffce72eb43d6a973');
  assert.ok(Object.isFrozen(productionBibleSuccessors));
  for (const [path, receipt] of Object.entries(productionBibleSuccessors)) {
    assert.ok(Object.isFrozen(receipt));
    const prior = bibleDocumentsSuccessors[path] || spriteSuccessors[path];
    assert.equal(receipt.previousSha256, prior.currentSha256, path);
    assert.equal(sha(read(path)), finalEndpoint(path), path);
    assert.equal(advanceProductionBible(path, receipt.previousSha256), finalEndpoint(path), path);
    assert.equal(advance(path, firstEndpoint(path)), finalEndpoint(path), path);
    for (const value of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceProductionBible(path, value), /Broken DLC-bible-to-AVP-production source chain/);
    for (const value of [receipt.previousSha256, receipt.currentSha256])
      assert.deepEqual(runtimeView({ [path]: value }), { [path]: finalEndpoint(path) });
  }
  const terminal = read(audit).toString();
  assert.equal(sha(terminal.slice(0, terminal.indexOf('// BEGIN AVP PRODUCTION BIBLE HOST RECEIPTS 20261126'))),
    '35a14e4f36ab0f8ab0bc119f248d66ecf965e4be24af7d2c77382d9948d8160d', 'All published receipt declarations, including the campaign bridge, remain exact');
  assert.equal(Object.hasOwn(productionBibleSuccessors, audit), false);
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit])
    assert.equal(advanceProductionBible(path, 'unchanged'), 'unchanged');
});

test('AVP production documents and PNG candidates have closed source admission and are excluded from the build', () => {
  const projectRoot = fileURLToPath(new URL('../', import.meta.url));
  const filter = createBuildAssetFilter(projectRoot);
  for (const directory of [avpProductionDocumentDirectory, avpProductionAssetDirectory]) {
    assert.equal(isPublicDistributionPathV86(directory, { directory: true }), true, directory);
    assert.equal(isPublicDistributionPathV86(directory, { directory: true, built: true }), false, directory);
    assert.equal(isPublicDistributionPathV86(directory), false, directory);
    assert.ok(EXCLUDED_BUILD_ASSET_PATHS.includes(directory));
    assert.equal(filter(join(projectRoot, directory)), false, directory);
    for (const suffix of ['unreviewed.md', 'extra.png', 'nested/file.png', '../unreviewed.md', 'MANIFEST.JSON']) {
      const path = directory + '/' + suffix;
      assert.equal(isPublicDistributionPathV86(path), false, path);
      assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
      assert.equal(filter(join(projectRoot, directory, 'nested/unreviewed.png')), false);
    }
  }
  for (const path of [...avpProductionDocumentPaths, ...avpProductionPngPaths]) {
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path, { directory: true }), false, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
    assert.equal(filter(join(projectRoot, path)), false, path);
    assert.ok(lstatSync(join(projectRoot, path)).isFile(), path);
    assert.equal(lstatSync(join(projectRoot, path)).isSymbolicLink(), false, path);
  }
  assert.deepEqual(readdirSync(join(projectRoot, avpProductionAssetDirectory)).sort(),
    avpProductionPngPaths.map(path => path.slice(avpProductionAssetDirectory.length + 1)).sort());
  for (const path of avpProductionDocumentPaths.filter(path => path.endsWith('.json')))
    assert.doesNotThrow(() => JSON.parse(read(path).toString()), path);
});

test('the AVP production manifest pins each original PNG and keeps generated, integrated and exact states separate', () => {
  const manifest = JSON.parse(read(avpProductionDocumentDirectory + '/manifest.json').toString());
  assert.ok(Array.isArray(manifest.files) && Array.isArray(manifest.references) && Array.isArray(manifest.generationAttempts));
  assert.deepEqual(manifest.files.map(entry => entry.path).sort(), [...avpProductionPngPaths].sort());
  assert.equal(new Set(manifest.files.map(entry => entry.path)).size, manifest.files.length);
  const references = new Set(manifest.references.map(entry => entry.id));
  assert.equal(references.size, manifest.references.length);
  for (const reference of manifest.references) {
    assert.ok(typeof reference.id === 'string' && reference.id.length > 0);
    assert.match(reference.url, /^https:\/\//);
    assert.ok(typeof reference.kind === 'string' && reference.kind.length > 0);
  }
  for (const entry of manifest.files) {
    const bytes = read(entry.path);
    assert.equal(bytes.length, entry.bytes, entry.path);
    assert.match(entry.sha256, /^[a-f0-9]{64}$/);
    assert.equal(sha(bytes), entry.sha256, entry.path);
    if (entry.gitBlobSha !== undefined) {
      assert.match(entry.gitBlobSha, /^[a-f0-9]{40}$/);
      assert.equal(createHash('sha1').update('blob ' + bytes.length).update(Buffer.from([0])).update(bytes).digest('hex'), entry.gitBlobSha, entry.path);
    }
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], entry.path);
    assert.equal(bytes.subarray(12, 16).toString(), 'IHDR', entry.path);
    assert.equal(bytes.readUInt32BE(16), entry.width, entry.path);
    assert.equal(bytes.readUInt32BE(20), entry.height, entry.path);
    assert.ok(entry.width > 0 && entry.height > 0);
    assert.equal(entry.generated, true);
    assert.equal(entry.status, 'candidate');
    assert.equal(entry.runtimeIntegrated, false);
    assert.equal(entry.exact, false);
    assert.ok(typeof entry.promptKey === 'string' && entry.promptKey.length > 0);
    assert.ok(Array.isArray(entry.sourceRefs) && entry.sourceRefs.length > 0);
    for (const reference of entry.sourceRefs) assert.ok(references.has(reference), entry.path + ': ' + reference);
    assert.ok(entry.review && (typeof entry.review === 'string' ? entry.review.length > 0 : Object.keys(entry.review).length > 0));
  }
});

test('the Covenant and DLC bible merge joins only three exact sources from both published parents', () => {
  assert.deepEqual(covenantBibleMergeBaselines, {
    commonCommit: 'b0df1877a058f0818f96437fdfdea3f21ba7f415',
    covenantCommit: '9ee21033a71fc0f965ef270fa560d13eaa89d813',
    targetCommit: '2e8309081d206b86d9f234ebfc33c13ea74970f4'
  });
  assert.deepEqual(Object.keys(covenantBibleMergeSources).sort(), [
    'docs/narrative/CAMPAGNE_PRINCIPALE.md',
    'scripts/build-asset-filter.mjs', 'scripts/verify-public-release-v86.mjs'
  ]);
  assert.equal(sha(JSON.stringify(covenantBibleMergeSources)), '74761c461a5855d46dc8b0189cb29f13acbdeb3be722051c76966e6a365f252a');
  assert.ok(Object.isFrozen(covenantBibleMergeBaselines) && Object.isFrozen(covenantBibleMergeSources));
  for (const [path, receipt] of Object.entries(covenantBibleMergeSources)) {
    assert.ok(Object.isFrozen(receipt));
    assert.deepEqual(Object.keys(receipt).sort(),
      ['commonSha256', 'covenantSha256', 'currentSha256', 'targetSha256']);
    const mergedSource = path === covenantV017CampaignPath
      ? campaignBeforeCovenantV017(read(path)) : read(path);
    assert.equal(sha(mergedSource), receipt.currentSha256, path);
    assert.equal(sha(read(path)), finalEndpoint(path), path);
    for (const endpoint of [receipt.covenantSha256, receipt.targetSha256])
      assert.equal(advanceCovenantBibleMerge(path, endpoint), receipt.currentSha256, path);
    for (const endpoint of [receipt.commonSha256, receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceCovenantBibleMerge(path, endpoint),
        /Broken Covenant-and-DLC-bibles merge source chain/, path);
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit])
    assert.equal(advanceCovenantBibleMerge(path, 'unchanged'), 'unchanged', path);
  assert.equal(Object.hasOwn(covenantBibleMergeSources, audit), false);
});

test('inverse merge edits recover both exact admission parents and the common guard bytes', () => {
  assert.deepEqual(Object.keys(targetSourceEdits).sort(),
    ['scripts/build-asset-filter.mjs', 'scripts/verify-public-release-v86.mjs']);
  for (const path of Object.keys(targetSourceEdits)) {
    const source = read(path).toString(), receipt = covenantBibleMergeSources[path];
    const covenant = withoutTargetHostEdits(path, source);
    const target = undoExactSourceEdits(path,
      withoutCovenantV012HostEdits(path, source), covenantSourceEdits[path]);
    const common = undoExactSourceEdits(path,
      withoutCovenantV012HostEdits(path, covenant), covenantSourceEdits[path]);
    assert.equal(sha(covenant), receipt.covenantSha256, path);
    assert.equal(sha(target), receipt.targetSha256, path);
    assert.equal(sha(common), receipt.commonSha256, path);
    if (path === 'scripts/verify-public-release-v86.mjs') {
      const privateRules = text => text.match(/const PRIVATE_TEXT = \[[\s\S]*?\n\];/)[0];
      assert.equal(privateRules(source), privateRules(covenant));
      assert.equal(privateRules(source), privateRules(target));
      assert.equal(privateRules(source), privateRules(common));
    }
  }
});

test('runtime source views converge from either published merge parent and accept no unknown digest', () => {
  const expected = {}, covenant = {}, target = {}, historicalMerged = {};
  for (const [path, receipt] of Object.entries(covenantBibleMergeSources)) {
    expected[path] = finalEndpoint(path);
    historicalMerged[path] = receipt.currentSha256;
    covenant[path] = receipt.covenantSha256;
    target[path] = receipt.targetSha256;
    assert.throws(() => runtimeView({ [path]: 'f'.repeat(64) }),
      /Incorrect AVP host runtime view predecessor/, path);
  }
  assert.deepEqual(runtimeView(covenant), expected);
  assert.deepEqual(runtimeView(target), expected);
  assert.deepEqual(runtimeView(historicalMerged), expected);
  assert.deepEqual(runtimeView(expected), expected);
  assert.ok(Object.isFrozen(runtimeView(covenant)));
});

test('Covenant V017 advances only the exact merged campaign and preserves every historical declaration', () => {
  const path = covenantV017CampaignPath;
  const receipt = covenantV017BibleSuccessors[path];
  assert.equal(covenantV017BibleBaseline, '6c2d610b7faf9ed88fc6c6977a98411ad1880940');
  assert.deepEqual(covenantV017BibleSuccessors, {
    [path]: {
      previousSha256: '7f318ee44a83d3cf0fd7a84b48aa94ae7d7a51d25253ae0c289a7e862a37a525',
      currentSha256: 'e74a6c39b2e4e85f658680578b4e0d03963bc8a42d642638dae4551c302b837c'
    }
  });
  assert.ok(Object.isFrozen(covenantV017BibleSuccessors) && Object.isFrozen(receipt));
  assert.equal(receipt.previousSha256, covenantBibleMergeSources[path].currentSha256);
  assert.equal(advanceCovenantV017Bible(path, receipt.previousSha256), receipt.currentSha256);
  assert.equal(advance(path, firstEndpoint(path)), receipt.currentSha256);
  assert.equal(sha(read(path)), receipt.currentSha256);
  for (const endpoint of [receipt.currentSha256, covenantBibleMergeSources[path].commonSha256,
    covenantBibleMergeSources[path].covenantSha256, covenantBibleMergeSources[path].targetSha256,
    '0'.repeat(64), undefined])
    assert.throws(() => advanceCovenantV017Bible(path, endpoint),
      /Broken merged-bible-to-Covenant-V017 source chain/);
  for (const candidate of ['src/unreviewed.js', path + '/extra', '__proto__', 'constructor', audit]) {
    assert.equal(Object.hasOwn(covenantV017BibleSuccessors, candidate), false, candidate);
    assert.equal(advanceCovenantV017Bible(candidate, 'unreviewed'), 'unreviewed', candidate);
  }
  const terminal = read(audit).toString();
  const marker = '// BEGIN COVENANT V017 BIBLE HOST RECEIPTS 20261126';
  assert.equal(terminal.split(marker).length, 2);
  assert.equal(sha(terminal.slice(0, terminal.indexOf(marker))),
    '265cfc6a482a93251fb7270b21d2f828a066cbca326e8e5c33dcd910ed06163c',
    'All receipt declarations through the published Covenant/DLC merge remain exact');
  assert.equal(Buffer.byteLength(covenantCampaignAppendices), 4177);
  assert.equal(sha(covenantCampaignAppendices),
    'a75388aa46650c46468ba77131b4c5aff479fc7c5d11b6b958a1e81d57e22e23',
    'The historical V014/V015 suffix fixture remains byte-identical');
});

test('exact campaign recovery rejects absent, altered or duplicated appendices and changed historical bytes', () => {
  const path = covenantV017CampaignPath, current = read(path);
  const historical = campaignBeforeCovenantV017(current);
  const appendix = current.subarray(-covenantV017AppendixBytes);
  const alteredAppendix = Buffer.from(current);
  alteredAppendix[alteredAppendix.length - 1] ^= 1;
  const alteredHistorical = Buffer.from(current);
  alteredHistorical[0] ^= 1;
  const invalidDocuments = [
    ['absent appendix', historical],
    ['truncated appendix', current.subarray(0, -1)],
    ['altered appendix', alteredAppendix],
    ['duplicated appendix', Buffer.concat([current, appendix])],
    ['changed historical prefix', alteredHistorical]
  ];
  for (const [label, bytes] of invalidDocuments) {
    assert.throws(() => campaignBeforeCovenantV017(bytes),
      /Unreviewed Covenant|Changed historical merged campaign/, label);
    assert.throws(() => verify(candidate => candidate === path ? bytes : read(candidate)),
      /Unreviewed AVP host source bytes: docs\/narrative\/CAMPAGNE_PRINCIPALE\.md/, label);
  }
  assert.equal(sha(historical), covenantBibleMergeSources[path].currentSha256);
  assert.equal(sha(appendix), covenantV017AppendixSha256);
});

test('the V017 campaign successor remains source-only and changes no general admission guard', () => {
  const path = covenantV017CampaignPath;
  const projectRoot = fileURLToPath(new URL('../', import.meta.url));
  assert.equal(isPublicDistributionPathV86(path), true);
  assert.ok(lstatSync(join(projectRoot, path)).isFile());
  assert.equal(lstatSync(join(projectRoot, path)).isSymbolicLink(), false);
  assert.equal(isPublicDistributionPathV86(path, { built: true }), false);
  // The builder copies only its runtime roots; the asset filter is not a
  // general document filter. Built admission rejects the document and parents.
  for (const directory of ['docs', 'docs/narrative'])
    assert.equal(isPublicDistributionPathV86(directory, { directory: true, built: true }), false, directory);
  for (const candidate of [path + '.unreviewed', 'docs/narrative/CAMPAGNE_PRINCIPALE_V017.md',
    'docs/narrative/unreviewed/extra.md']) {
    assert.equal(isPublicDistributionPathV86(candidate), false, candidate);
    assert.equal(isPublicDistributionPathV86(candidate, { built: true }), false, candidate);
  }
  for (const guard of ['scripts/verify-public-release-v86.mjs', 'scripts/build-asset-filter.mjs']) {
    assert.equal(sha(read(guard)), covenantBibleMergeSources[guard].currentSha256, guard);
    assert.equal(Object.hasOwn(covenantV017BibleSuccessors, guard), false, guard);
  }
});

test('Tantalus passe 12 advances only pinned sources from their exact ba7d8a4d bytes to the merged bytes', () => {
  assert.equal(passe12Baseline, 'ba7d8a4dc347547d56063f398ac2b7e938570edb');
  assert.ok(Object.isFrozen(passe12Successors));
  assert.ok(Object.keys(passe12Successors).length > 0);
  assert.deepEqual(Object.keys(passe12PublishedRecovery).sort(), Object.keys(passe12Successors).sort());
  for (const [path, receipt] of Object.entries(passe12Successors)) {
    assert.ok(Object.isFrozen(receipt), path);
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256'], path);
    assert.match(receipt.previousSha256, /^[a-f0-9]{64}$/, path);
    assert.match(receipt.currentSha256, /^[a-f0-9]{64}$/, path);
    assert.notEqual(receipt.previousSha256, receipt.currentSha256, path);
    assert.equal(sha(readCurrent(path)), receipt.currentSha256, path);
    assert.equal(sha(read(path)), receipt.previousSha256, path);
    assert.equal(advanceOnlyPasse12(path, receipt.previousSha256), receipt.currentSha256, path);
    for (const endpoint of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceOnlyPasse12(path, endpoint),
        /Broken published-head-to-Tantalus-passe-12 source chain/, path);
  }
  for (const candidate of ['src/unreviewed.js', '__proto__', 'constructor', audit,
    'scripts/audit-tantalus-priorities-v188.mjs', 'scripts/audit-xeno-production-assets-v206.mjs']) {
    assert.equal(Object.hasOwn(passe12Successors, candidate), false, candidate);
    assert.equal(advanceOnlyPasse12(candidate, 'unreviewed'), 'unreviewed', candidate);
  }
  const terminal = readCurrent(audit).toString();
  const marker = '// BEGIN TANTALUS PASSE 12 HOST RECEIPTS 20261128';
  assert.equal(terminal.split(marker).length, 2);
  assert.equal(sha(terminal.slice(0, terminal.indexOf(marker))),
    '33008a761010d84284ef98fa49a378e7292408f74116b3b45818bf7b4c57c1f4',
    'All receipt declarations through Covenant V017 remain exact');
});

test('every published chain reaches the passe 12 bytes through its own historical endpoint', () => {
  for (const path of verifiedPaths) {
    const receipt = passe12Successors[path];
    // finalEndpoint is the published ba7d8a4d endpoint computed from the older receipts alone.
    const expected = receipt ? receipt.currentSha256 : finalEndpoint(path);
    if (receipt) assert.equal(receipt.previousSha256, finalEndpoint(path), path);
    assert.equal(advancePasse12(path, firstEndpoint(path)), expected, path);
    assert.equal(sha(readCurrent(path)), expected, path);
    assert.throws(() => advancePasse12(path, expected), brokenChain, path);
    assert.deepEqual(runtimeViewPasse12({ [path]: firstEndpoint(path) }), { [path]: expected });
    assert.deepEqual(runtimeViewPasse12({ [path]: finalEndpoint(path) }), { [path]: expected });
    assert.deepEqual(runtimeViewPasse12({ [path]: expected }), { [path]: expected });
  }
  for (const [path, receipt] of Object.entries(passe12Successors)) {
    assert.deepEqual(runtimeViewPasse12({ [path]: receipt.previousSha256 }), { [path]: receipt.currentSha256 });
    assert.deepEqual(runtimeViewPasse12({ [path]: receipt.currentSha256 }), { [path]: receipt.currentSha256 });
    assert.throws(() => runtimeViewPasse12({ [path]: 'f'.repeat(64) }),
      /Incorrect AVP host runtime view predecessor|Broken published-head-to-Tantalus-passe-12 source chain/, path);
    assert.equal(advancePasse12('src/unreviewed.js', 'untouched'), 'untouched');
  }
  for (const [path, digest] of Object.entries(aliensIncoming)) {
    const receipt = passe12Successors[path];
    assert.equal(advanceAliensPasse12(path, digest), receipt ? receipt.currentSha256 : advanceAliens(path, digest), path);
  }
});

test('the real verifier accepts the passe 12 bytes and refuses the published or any altered bytes', () => {
  assert.equal(verifyPasse12().successors, verifiedPaths.length);
  for (const path of Object.keys(passe12Successors)) {
    const published = read(path);
    assert.throws(() => verifyPasse12(candidate => candidate === path ? published : readCurrent(candidate)),
      /Unreviewed (?:AVP host|Tantalus passe 12) source bytes/, path);
    const altered = Buffer.concat([readCurrent(path), Buffer.from('\n// unreviewed byte\n')]);
    assert.throws(() => verifyPasse12(candidate => candidate === path ? altered : readCurrent(candidate)),
      /Unreviewed (?:AVP host|Tantalus passe 12) source bytes/, path);
    assert.throws(() => publishedBeforePasse12(path, altered), /Unreviewed Tantalus passe 12 source bytes/, path);
  }
});


// Source-only PR #69 is now admitted by the dedicated Covenant adapter.
// The original host receipt (V116 6c42dac3 -> 7b5d58ef) stays in its
// original parent commit, not spliced into the later cumulative host chain.
test('Covenant source-art PR #69 preserves the exact six original files and rejects every build admission', () => {
  const directory = 'docs/development/covenant-sprites-20261126';
  const pins = Object.freeze({
  "README.md": "6de47528db2bc0ae2a117f313ba7ba51ef18f209",
  "facehugger-covenant.png": "8f1161acdb6b59a0fcb9ab61b9647686fb18c3ce",
  "gallery.html": "81002cd2a9e28e3e7624860aaae31b6246eb62f6",
  "manifest.json": "6abaa8555e264fb96c327e984fdee3df61161b95",
  "neomorph-adult-citadel.png": "a6579a83b7b5c92cfa1eb1c6b08a1eb0283b1935",
  "ovomorph-covenant.png": "d66bc57c9fdc4061752e315a160a78271e82b446"
});
  const projectRoot = fileURLToPath(new URL('../', import.meta.url));
  const filter = createBuildAssetFilter(projectRoot);
  assert.equal(isPublicDistributionPathV86(directory, {directory:true}), true);
  assert.equal(isPublicDistributionPathV86(directory), false);
  assert.equal(isPublicDistributionPathV86(directory, {directory:true,built:true}), false);
  assert.deepEqual(readdirSync(join(projectRoot,directory)).sort(), Object.keys(pins).sort());
  assert.equal(filter(join(projectRoot,directory)), false);
  for(const [name,blob] of Object.entries(pins)) {
    const path = directory+'/'+name;
    assert.ok(lstatSync(join(projectRoot,path)).isFile(), path);
    assert.equal(lstatSync(join(projectRoot,path)).isSymbolicLink(), false, path);
    const bytes=readCurrent(path);
    const gitBlob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    assert.equal(gitBlob,blob,'Original source bytes changed: '+path);
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(isPublicDistributionPathV86(path,{directory:true}), false,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}), false,path);
    assert.equal(filter(join(projectRoot,path)), false, path);
  }
  const manifest=JSON.parse(readCurrent(directory+'/manifest.json'));
  assert.equal(manifest.assetCount,3);
  assert.equal(manifest.runtimeIntegrated,false);
  assert.equal(manifest.verified1to1,false);
  assert.equal(manifest.assets.reduce((n,row)=>n+row.sizeBytes,0),4414495);
  for(const row of manifest.assets) {
    const bytes=readCurrent(row.path);
    assert.equal(bytes.length,row.sizeBytes);
    assert.equal(sha(bytes),row.sha256);
    assert.equal(row.runtimeIntegrated,false);
    assert.equal(row.verified1to1,false);
  }
  for(const path of [directory+'/extra.png',directory+'/nested/file.png',
    directory+'/README.md/extra',directory+'/../README.md',directory+'/manifest.JSON']) {
    assert.equal(isPublicDistributionPathV86(path),false,path);
    assert.equal(isPublicDistributionPathV86(path,{directory:true}),false,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}),false,path);
  }
});

test('AVP relief PR #74 advances the exact cumulative filter and rejects old or unknown live bytes', () => {
  assert.equal(reliefBaseline, '0a8deacfe73daafa932a4b42e4ddb7c65071a65e');
  assert.deepEqual(Object.keys(reliefSuccessors), [reliefGuardPath]);
  const receipt = reliefSuccessors[reliefGuardPath];
  assert.equal(sha(readCurrent(reliefGuardPath)), receipt.previousSha256);
  assert.equal(sha(readBeforePostPasse12Links20261205(reliefGuardPath, receipt.currentSha256)), receipt.currentSha256);
  assert.equal(advanceRelief(reliefGuardPath, receipt.previousSha256), viaTail(reliefGuardPath, receipt.currentSha256));
  for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
    assert.throws(() => advanceRelief(reliefGuardPath, digest), /Broken current-host-to-AVP-relief source chain/);
  assert.equal(advanceLatest(reliefGuardPath, firstEndpoint(reliefGuardPath)), viaTail(reliefGuardPath, receipt.currentSha256));
  for (const digest of [receipt.previousSha256, receipt.currentSha256])
    assert.deepEqual(runtimeViewLatest({[reliefGuardPath]:digest}), {[reliefGuardPath]:viaTail(reliefGuardPath, receipt.currentSha256)});
  assert.equal(verifyLatest().successors, verifiedPaths.length);
  assert.throws(() => verifyLatest(path => path === reliefGuardPath ? readCurrent(path) : readHead(path)),
    /Unreviewed AVP host source bytes/);
  assert.throws(() => verifyLatest(path => path === reliefGuardPath ? Buffer.concat([readHead(path),Buffer.from(' ')]) : readHead(path)),
    /Unreviewed AVP host source bytes/);
});

test('AVP relief source admission preserves the eight exact files and five PNG fingerprints', () => {
  const directory = 'assets/openai/sprites/avp2004-reliefs-v001';
  const pins = Object.freeze({
  "GALLERY.md": "fe52ff3e2fac5cb140470dffd2d94c2e60236aa0",
  "README.md": "cf0d082ee44a53ef50ce054f58ffd44ec5ec9631",
  "avp2004-crowned-human-relief-tile.png": "dab2ec328ea492eca6e89dfdde374b54e540f57d",
  "avp2004-headdress-human-relief-tile.png": "a4beb318a8789106df87511daca985e9fc75cbea",
  "avp2004-mask-relief-tile.png": "2a5e4045e1659217c0b48cd4f037d7d808be3e1c",
  "avp2004-ritual-wall-panel.png": "7357e2c20af83c5e4dc55941e94923bdc3a09298",
  "avp2004-serpent-relief-tile.png": "88b0cd389d414418fa26bfe8b7b485c2627959e9",
  "manifest.json": "422e9bcf087fce25ecbabe0cb2aab4ab116c7892"
});
  const projectRoot = fileURLToPath(new URL('../', import.meta.url));
  assert.deepEqual(readdirSync(join(projectRoot,directory)).sort(),Object.keys(pins).sort());
  assert.equal(isPublicDistributionPathV86(directory,{directory:true}),true);
  assert.equal(isPublicDistributionPathV86(directory),false);
  assert.equal(isPublicDistributionPathV86(directory,{directory:true,built:true}),false);
  for(const [name,blob] of Object.entries(pins)) {
    const path=directory+'/'+name, bytes=readLive(path);
    const stat=lstatSync(join(projectRoot,path));
    assert.ok(stat.isFile()&&!stat.isSymbolicLink());
    assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),blob);
    assert.equal(isPublicDistributionPathV86(path),true,path);
    assert.equal(isPublicDistributionPathV86(path,{directory:true}),false,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}),false,path);
  }
  const manifest=JSON.parse(readLive(directory+'/manifest.json'));
  assert.equal(manifest.spriteCount,5);
  assert.equal(manifest.totalPngBytes,17995777);
  assert.equal(manifest.entries.reduce((n,row)=>n+row.bytes,0),17995777);
  for(const row of manifest.entries) {
    const bytes=readLive(row.repositoryPath);
    assert.equal(bytes.length,row.bytes);
    assert.equal(sha(bytes),row.sha256);
    assert.equal(pins[row.file],row.git_blob_sha);
  }
  for(const path of [directory+'/extra.png',directory+'/nested/file.png',
    directory+'/README.md/extra',directory+'/../README.md',directory+'/manifest.JSON']) {
    assert.equal(isPublicDistributionPathV86(path),false,path);
    assert.equal(isPublicDistributionPathV86(path,{directory:true}),false,path);
    assert.equal(isPublicDistributionPathV86(path,{built:true}),false,path);
  }
});

test('AVP relief real build copy excludes all candidates and retains an unrelated asset',async()=>{
  const temporary=await mkdtemp(join(tmpdir(),'avp-relief-reconciliation-'));
  try {
    const source=join(temporary,'source'),output=join(temporary,'output'),directory='assets/openai/sprites/avp2004-reliefs-v001';
    await mkdir(join(source,directory,'unknown'),{recursive:true});
    await writeFile(join(source,directory,'avp2004-ritual-wall-panel.png'),'candidate fixture');
    await writeFile(join(source,directory,'unknown','extra.png'),'unreviewed fixture');
    await writeFile(join(source,'assets','control.png'),'unrelated fixture');
    assert.ok(EXCLUDED_BUILD_ASSET_PATHS.includes(directory));
    await cp(join(source,'assets'),join(output,'assets'),{recursive:true,filter:createBuildAssetFilter(source)});
    assert.equal(await readFile(join(output,'assets','control.png'),'utf8'),'unrelated fixture');
    await assert.rejects(readFile(join(output,directory,'avp2004-ritual-wall-panel.png')),{code:'ENOENT'});
    await assert.rejects(readFile(join(output,directory,'unknown','extra.png')),{code:'ENOENT'});
  } finally {await rm(temporary,{recursive:true,force:true});}
});


test('main shared skill guidance preserves the exact passe12 predecessor and admits only the reviewed appendix',()=>{
  const receipt=sharedGuideSuccessors[guidePath];
  assert.deepEqual(Object.keys(sharedGuideSuccessors),[guidePath]);
  assert.equal(receipt.previousSha256,passe12Successors[guidePath].currentSha256);
  assert.equal(sha(readCurrent(guidePath)),receipt.previousSha256);
  assert.equal(sha(readLive(guidePath)),receipt.currentSha256);
  assert.equal(sha(readBeforePostPasse12Links20261205(guidePath,receipt.currentSha256)),receipt.currentSha256);
  assert.equal(advanceSharedGuide(guidePath,receipt.previousSha256),viaTail(guidePath,receipt.currentSha256));
  assert.equal(advanceOnlyLatest(guidePath,passe12Successors[guidePath].previousSha256),viaTail(guidePath,receipt.currentSha256));
  for(const digest of [receipt.currentSha256,'0'.repeat(64),undefined])
    assert.throws(()=>advanceSharedGuide(guidePath,digest),/Broken passe12-to-shared-skill-guidance source chain/);
  for(const digest of [passe12Successors[guidePath].previousSha256,receipt.previousSha256,receipt.currentSha256])
    assert.deepEqual(runtimeViewLatest({[guidePath]:digest}),{[guidePath]:viaTail(guidePath,receipt.currentSha256)});
  assert.equal(verifyLatest().successors,verifiedPaths.length);
  assert.throws(()=>verifyLatest(path=>path===guidePath?readCurrent(path):readHead(path)),/Unreviewed Tantalus passe 12 source bytes/);
  assert.throws(()=>verifyLatest(path=>path===guidePath?Buffer.concat([readHead(path),Buffer.from(' ')]):readHead(path)),/Unreviewed Tantalus passe 12 source bytes/);
});

test('main 9ea42ab0 joins the Tantalus line: relief filter and shared guide follow passe 12 on disjoint paths', () => {
  assert.deepEqual(Object.keys(reliefSuccessors).filter(path => Object.hasOwn(sharedGuideSuccessors, path)), []);
  for (const [path, receipt] of [...Object.entries(reliefSuccessors), ...Object.entries(sharedGuideSuccessors)]) {
    assert.equal(advanceAfterPasse12(path, receipt.previousSha256), viaTail(path, receipt.currentSha256), path);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.currentSha256)), receipt.currentSha256, path);
    assert.throws(() => advanceAfterPasse12(path, receipt.currentSha256), /Broken/, path);
  }
  assert.equal(advanceAfterPasse12('index.html', 'unlisted'), 'unlisted');
  assert.equal(advanceOnlyLatest(guidePath, passe12Successors[guidePath].previousSha256),
    viaTail(guidePath, sharedGuideSuccessors[guidePath].currentSha256));
  assert.deepEqual(runtimeViewLatest({[reliefGuardPath]: reliefSuccessors[reliefGuardPath].previousSha256,
    [guidePath]: sharedGuideSuccessors[guidePath].previousSha256}),
  {[reliefGuardPath]: viaTail(reliefGuardPath, reliefSuccessors[reliefGuardPath].currentSha256), [guidePath]: viaTail(guidePath, sharedGuideSuccessors[guidePath].currentSha256)});
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});

// The historical tests above deliberately retain their old pins and refusal
// cases. These tests cover the new terminal independently on real current bytes.
test('bible continuation advances only exact main predecessors and cannot admit itself or a repeated endpoint', () => {
  assert.equal(biblesBaseline, '9ea42ab0f83e7a1c896bccc1f7d1e767502c42b4');
  assert.ok(Object.isFrozen(biblesSuccessors));
  assert.equal(Object.hasOwn(biblesSuccessors, audit), false);
  assert.equal(Object.hasOwn(biblesSuccessors, 'scripts/verify-dlc-audit-succession.mjs'), false);
  assert.equal(verifyBibles().successors, Object.keys(biblesSuccessors).length);
  assert.equal(biblesPass2Baseline, '2b45e2226d1f1839fa63aa7a6df1f9aaf83b2c0a');
  assert.equal(verifyBiblesPass2().successors, 69);
  assert.ok(Object.isFrozen(biblesPass2Successors));
  assert.equal(Object.hasOwn(biblesPass2Successors, audit), false);
  assert.equal(Object.hasOwn(biblesPass2Successors, 'scripts/verify-dlc-audit-succession.mjs'), false);
  for (const [path, receipt] of Object.entries(biblesSuccessors)) {
    assert.ok(Object.isFrozen(receipt));
    const head = advanceBiblesPass2(path, receipt.currentSha256);
    if (biblesPass2Successors[path]) assert.equal(biblesPass2Successors[path].previousSha256, receipt.currentSha256, path);
    assert.equal(advanceBibles(path, receipt.previousSha256), head, path);
    assert.equal(sha(readHead(path)), head, path);
    for (const digest of [receipt.currentSha256, head, '0'.repeat(64), undefined])
      assert.throws(() => advanceBibles(path, digest), /Broken current-main-to-bibles-continuation source chain/, path);
    const altered = Buffer.concat([readLive(path), Buffer.from(' ')]);
    assert.throws(() => verifyBibles(candidate => candidate === path ? altered : readLive(candidate)),
      /Unreviewed bibles continuation source bytes/, path);
  }
  for (const [path, receipt] of Object.entries(biblesPass2Successors)) {
    assert.ok(Object.isFrozen(receipt));
    const head = advanceBiblesPass3(path, receipt.currentSha256);
    assert.equal(advanceBiblesPass2(path, receipt.previousSha256), head, path);
    assert.equal(sha(readHead(path)), head, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceBiblesPass2(path, digest), /Broken first-pass-to-bibles-pass-2 source chain/, path);
    const altered = Buffer.concat([readLive(path), Buffer.from(' ')]);
    assert.throws(() => verifyBiblesPass2(candidate => candidate === path ? altered : readLive(candidate)),
      /Unreviewed bibles pass 2 source bytes/, path);
  }
});

test('historical host reconstruction requires current bible bytes and refuses old or corrupted input bytes', () => {
  assert.equal(Object.keys(biblesPublishedRecovery).length, 7);
  for (const path of Object.keys(biblesPublishedRecovery)) {
    const current = readLive(path), published = publishedBeforeBibles(path, current);
    assert.equal(sha(published), biblesSuccessors[path].previousSha256, path);
    for (const altered of [published, Buffer.concat([current, Buffer.from(' ')])])
      assert.throws(() => publishedBeforeBibles(path, altered), /Unreviewed bible (?:continuation|pass 2|pass 3|pass 4|pass 5|pass 6|pass 7) source bytes/, path);
    assert.throws(() => verifyLatest(candidate => candidate === path ? published : readLive(candidate)),
      /Unreviewed (?:AVP host|Tantalus passe 12) source bytes/, path);
  }
  assert.equal(Object.keys(biblesPass2PublishedRecovery).length, 10);
  for (const path of Object.keys(biblesPass2PublishedRecovery)) {
    const current = readLive(path), published = publishedBeforeBiblesPass2(path, current);
    assert.equal(sha(published), biblesPass2Successors[path].previousSha256, path);
    for (const altered of [published, Buffer.concat([current, Buffer.from(' ')])])
      assert.throws(() => publishedBeforeBiblesPass2(path, altered), /Unreviewed bible (?:pass 2|pass 3|pass 4|pass 5|pass 6|pass 7) source bytes/, path);
    assert.throws(() => verifyLatest(candidate => candidate === path ? published : readLive(candidate)),
      /Unreviewed (?:AVP host|Tantalus passe 12) source bytes/, path);
  }
});


// The current terminal is verified separately; recovering a historical test
// fixture never admits those old bytes as current production input.
test('bible pass 3 advances only exact 84962a3a predecessors and refuses prior, repeated or altered current bytes', () => {
  assert.equal(biblesPass3Baseline, '84962a3a4dffda195b706692ac0ae5bd779b96c3');
  assert.ok(Object.isFrozen(biblesPass3Successors));
  assert.equal(Object.hasOwn(biblesPass3Successors, audit), false);
  assert.equal(Object.hasOwn(biblesPass3Successors, 'scripts/verify-dlc-audit-succession.mjs'), false);
  assert.equal(verifyBiblesPass3().successors, Object.keys(biblesPass3Successors).length);
  for (const [path, receipt] of Object.entries(biblesPass3Successors)) {
    assert.ok(Object.isFrozen(receipt), path);
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256'], path);
    const head = advanceBiblesPass4(path, receipt.currentSha256);
    assert.equal(advanceBiblesPass3(path, receipt.previousSha256), head, path);
    assert.equal(sha(readHead(path)), head, path);
    for (const endpoint of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceBiblesPass3(path, endpoint), /Broken second-pass-to-bibles-pass-3 source chain/, path);
    const priorStage = biblesPass2Successors[path] || biblesSuccessors[path];
    if (priorStage) {
      assert.equal(receipt.previousSha256, priorStage.currentSha256, path);
      assert.throws(() => advanceBiblesPass3(path, priorStage.previousSha256), /Broken second-pass-to-bibles-pass-3 source chain/, path);
    }
    const altered = Buffer.concat([readLive(path), Buffer.from(' ')]);
    assert.throws(() => verifyBiblesPass3(candidate => candidate === path ? altered : readLive(candidate)),
      /Unreviewed bibles pass 3 source bytes/, path);
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit, 'scripts/verify-dlc-audit-succession.mjs'])
    assert.equal(advanceBiblesPass3(path, 'unreviewed'), 'unreviewed', path);
});

test('pass 3 historical inverse accepts only pinned current hosts and reconstructs exact 84962a3a bytes without Git', () => {
  assert.equal(Object.keys(biblesPass3PublishedRecovery).length, 6);
  for (const path of Object.keys(biblesPass3PublishedRecovery)) {
    const current = readLive(path), published = publishedBeforeBiblesPass3(path, current);
    assert.equal(sha(published), biblesPass3Successors[path].previousSha256, path);
    const alteredPrefix = Buffer.from(current); alteredPrefix[0] ^= 1;
    for (const altered of [published, current.subarray(0, -1), alteredPrefix, Buffer.concat([current, Buffer.from(' ')])])
      assert.throws(() => publishedBeforeBiblesPass3(path, altered), /Unreviewed bible (?:pass 3|pass 4|pass 5|pass 6|pass 7) source bytes/, path);
    assert.throws(() => verifyBiblesPass3(candidate => candidate === path ? published : readLive(candidate)),
      /Unreviewed bibles pass 3 source bytes/, path);
  }
});


// Exact current terminal control. An inverse fixture is never an admission for
// old production input, and the proof machinery cannot certify itself.
test('bible pass 4 advances only exact cea3d4ba predecessors and refuses prior, repeated or altered current bytes', () => {
  assert.equal(biblesPass4Baseline, 'cea3d4ba0c284923d89f3f35d504f96e38c1506f');
  assert.ok(Object.isFrozen(biblesPass4Successors));
  for (const path of [audit, 'scripts/verify-dlc-audit-succession.mjs', 'scripts/verify-bibles-continuation-pass4-20261203.mjs'])
    assert.equal(Object.hasOwn(biblesPass4Successors, path), false);
  assert.equal(verifyBiblesPass4().successors, Object.keys(biblesPass4Successors).length);
  for (const [path, receipt] of Object.entries(biblesPass4Successors)) {
    assert.ok(Object.isFrozen(receipt), path);
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256'], path);
    const head = advanceBiblesPass5(path, receipt.currentSha256);
    assert.equal(advanceBiblesPass4(path, receipt.previousSha256), head, path);
    assert.equal(sha(readHead(path)), head, path);
    for (const endpoint of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceBiblesPass4(path, endpoint), /Broken third-pass-to-bibles-pass-4 source chain/, path);
    const priorStage = biblesPass3Successors[path] || biblesPass2Successors[path] || biblesSuccessors[path];
    if (priorStage) {
      assert.equal(receipt.previousSha256, priorStage.currentSha256, path);
      assert.throws(() => advanceBiblesPass4(path, priorStage.previousSha256), /Broken third-pass-to-bibles-pass-4 source chain/, path);
    }
    const altered = Buffer.concat([readLive(path), Buffer.from(' ')]);
    assert.throws(() => verifyBiblesPass4(candidate => candidate === path ? altered : readLive(candidate)),
      /Unreviewed bibles pass 4 source bytes/, path);
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit, 'scripts/verify-dlc-audit-succession.mjs'])
    assert.equal(advanceBiblesPass4(path, 'unreviewed'), 'unreviewed', path);
});

test('pass 4 historical inverse accepts only pinned current hosts and reconstructs exact cea3d4ba bytes without Git', () => {
  assert.equal(Object.keys(biblesPass4PublishedRecovery).length, 9);
  for (const path of Object.keys(biblesPass4PublishedRecovery)) {
    const current = readLive(path), published = publishedBeforeBiblesPass4(path, current);
    assert.equal(sha(published), biblesPass4Successors[path].previousSha256, path);
    const alteredPrefix = Buffer.from(current); alteredPrefix[0] ^= 1;
    for (const altered of [published, current.subarray(0, -1), alteredPrefix, Buffer.concat([current, Buffer.from(' ')])])
      assert.throws(() => publishedBeforeBiblesPass4(path, altered), /Unreviewed bible (?:pass 4|pass 5|pass 6|pass 7) source bytes/, path);
    assert.throws(() => verifyBiblesPass4(candidate => candidate === path ? published : readLive(candidate)),
      /Unreviewed bibles pass 4 source bytes/, path);
  }
});


// Exact current terminal control. An inverse fixture is never an admission for
// old production input, and the proof machinery cannot certify itself.
test('bible pass 5 advances only exact ad140b3a predecessors and refuses prior, repeated or altered current bytes', () => {
  assert.equal(biblesPass5Baseline, 'ad140b3aad99bdf37313a1e7b2d94d4b2c504cb6');
  assert.ok(Object.isFrozen(biblesPass5Successors));
  for (const path of [audit, 'scripts/verify-dlc-audit-succession.mjs', 'scripts/verify-bibles-continuation-pass5-20261203.mjs'])
    assert.equal(Object.hasOwn(biblesPass5Successors, path), false);
  assert.equal(verifyBiblesPass5().successors, Object.keys(biblesPass5Successors).length);
  for (const [path, receipt] of Object.entries(biblesPass5Successors)) {
    assert.ok(Object.isFrozen(receipt), path);
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256'], path);
    const head = advanceBiblesPass6(path, receipt.currentSha256);
    assert.equal(advanceBiblesPass5(path, receipt.previousSha256), head, path);
    assert.equal(sha(readHead(path)), head, path);
    for (const endpoint of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceBiblesPass5(path, endpoint), /Broken fourth-pass-to-bibles-pass-5 source chain/, path);
    const priorStage = biblesPass4Successors[path] || biblesPass3Successors[path] || biblesPass2Successors[path] || biblesSuccessors[path];
    if (priorStage) {
      assert.equal(receipt.previousSha256, priorStage.currentSha256, path);
      assert.throws(() => advanceBiblesPass5(path, priorStage.previousSha256), /Broken fourth-pass-to-bibles-pass-5 source chain/, path);
    }
    const altered = Buffer.concat([readLive(path), Buffer.from(' ')]);
    assert.throws(() => verifyBiblesPass5(candidate => candidate === path ? altered : readLive(candidate)),
      /Unreviewed bibles pass 5 source bytes/, path);
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit, 'scripts/verify-dlc-audit-succession.mjs'])
    assert.equal(advanceBiblesPass5(path, 'unreviewed'), 'unreviewed', path);
});

test('pass 5 historical inverse accepts only pinned current hosts and reconstructs exact ad140b3a bytes without Git', () => {
  assert.equal(Object.keys(biblesPass5PublishedRecovery).length, 12);
  for (const path of Object.keys(biblesPass5PublishedRecovery)) {
    const current = readLive(path), published = publishedBeforeBiblesPass5(path, current);
    assert.equal(sha(published), biblesPass5Successors[path].previousSha256, path);
    const alteredPrefix = Buffer.from(current); alteredPrefix[0] ^= 1;
    for (const altered of [published, current.subarray(0, -1), alteredPrefix, Buffer.concat([current, Buffer.from(' ')])])
      assert.throws(() => publishedBeforeBiblesPass5(path, altered), /Unreviewed bible (?:pass 5|pass 6|pass 7) source bytes/, path);
    assert.throws(() => verifyBiblesPass5(candidate => candidate === path ? published : readLive(candidate)),
      /Unreviewed bibles pass 5 source bytes/, path);
  }
});


// Exact current terminal control. An inverse fixture is never an admission for
// old production input, and the proof machinery cannot certify itself.
test('bible pass 6 advances only exact 73aab333 predecessors and refuses prior, repeated or altered current bytes', () => {
  assert.equal(biblesPass6Baseline, '73aab3334cdc56cc72138ec155cc91938c5981ef');
  assert.ok(Object.isFrozen(biblesPass6Successors));
  for (const path of [audit, 'scripts/verify-dlc-audit-succession.mjs', 'scripts/verify-bibles-continuation-pass6-20261203.mjs'])
    assert.equal(Object.hasOwn(biblesPass6Successors, path), false);
  assert.equal(verifyBiblesPass6().successors, Object.keys(biblesPass6Successors).length);
  for (const [path, receipt] of Object.entries(biblesPass6Successors)) {
    assert.ok(Object.isFrozen(receipt), path);
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256'], path);
    const head = advanceBiblesPass7(path, receipt.currentSha256);
    assert.equal(advanceBiblesPass6(path, receipt.previousSha256), head, path);
    assert.equal(sha(readHead(path)), head, path);
    for (const endpoint of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceBiblesPass6(path, endpoint), /Broken fifth-pass-to-bibles-pass-6 source chain/, path);
    const priorStage = biblesPass5Successors[path] || biblesPass4Successors[path] || biblesPass3Successors[path] || biblesPass2Successors[path] || biblesSuccessors[path];
    if (priorStage) {
      assert.equal(receipt.previousSha256, priorStage.currentSha256, path);
      assert.throws(() => advanceBiblesPass6(path, priorStage.previousSha256), /Broken fifth-pass-to-bibles-pass-6 source chain/, path);
    }
    const altered = Buffer.concat([readLive(path), Buffer.from(' ')]);
    assert.throws(() => verifyBiblesPass6(candidate => candidate === path ? altered : readLive(candidate)),
      /Unreviewed bibles pass 6 source bytes/, path);
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit, 'scripts/verify-dlc-audit-succession.mjs'])
    assert.equal(advanceBiblesPass6(path, 'unreviewed'), 'unreviewed', path);
});

test('pass 6 historical inverse accepts only pinned current hosts and reconstructs exact 73aab333 bytes without Git', () => {
  assert.equal(Object.keys(biblesPass6PublishedRecovery).length, 7);
  for (const path of Object.keys(biblesPass6PublishedRecovery)) {
    const current = readLive(path), published = publishedBeforeBiblesPass6(path, current);
    assert.equal(sha(published), biblesPass6Successors[path].previousSha256, path);
    const alteredPrefix = Buffer.from(current); alteredPrefix[0] ^= 1;
    for (const altered of [published, current.subarray(0, -1), alteredPrefix, Buffer.concat([current, Buffer.from(' ')])])
      assert.throws(() => publishedBeforeBiblesPass6(path, altered), /Unreviewed bible (?:pass 6|pass 7) source bytes/, path);
    assert.throws(() => verifyBiblesPass6(candidate => candidate === path ? published : readLive(candidate)),
      /Unreviewed bibles pass 6 source bytes/, path);
  }
});


// Exact current terminal control. An inverse fixture is never an admission for
// old production input, and the proof machinery cannot certify itself.
test('bible pass 7 advances only exact a2066f80 predecessors and refuses prior, repeated or altered current bytes', () => {
  assert.equal(biblesPass7Baseline, 'a2066f8015412aee1cf33b98c02e26e300399d1c');
  assert.ok(Object.isFrozen(biblesPass7Successors));
  for (const path of [audit, 'scripts/verify-dlc-audit-succession.mjs', 'scripts/verify-bibles-continuation-pass7-20261203.mjs'])
    assert.equal(Object.hasOwn(biblesPass7Successors, path), false);
  assert.equal(verifyBiblesPass7().successors, Object.keys(biblesPass7Successors).length);
  for (const [path, receipt] of Object.entries(biblesPass7Successors)) {
    assert.ok(Object.isFrozen(receipt), path);
    assert.deepEqual(Object.keys(receipt).sort(), ['currentSha256', 'previousSha256'], path);
    assert.equal(advanceBiblesPass7(path, receipt.previousSha256), viaTail(path, receipt.currentSha256), path);
    assert.equal(sha(readLive(path)), receipt.currentSha256, path);
    for (const endpoint of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => advanceBiblesPass7(path, endpoint), /Broken sixth-pass-to-bibles-pass-7 source chain/, path);
    const priorStage = biblesPass6Successors[path] || biblesPass5Successors[path] || biblesPass4Successors[path] || biblesPass3Successors[path] || biblesPass2Successors[path] || biblesSuccessors[path];
    if (priorStage) {
      assert.equal(receipt.previousSha256, priorStage.currentSha256, path);
      assert.throws(() => advanceBiblesPass7(path, priorStage.previousSha256), /Broken sixth-pass-to-bibles-pass-7 source chain/, path);
    }
    const altered = Buffer.concat([readLive(path), Buffer.from(' ')]);
    assert.throws(() => verifyBiblesPass7(candidate => candidate === path ? altered : readLive(candidate)),
      /Unreviewed bibles pass 7 source bytes/, path);
  }
  for (const path of ['src/unreviewed.js', '__proto__', 'constructor', audit, 'scripts/verify-dlc-audit-succession.mjs'])
    assert.equal(advanceBiblesPass7(path, 'unreviewed'), 'unreviewed', path);
});

test('pass 7 historical inverse accepts only pinned current hosts and reconstructs exact a2066f80 bytes without Git', () => {
  assert.equal(Object.keys(biblesPass7PublishedRecovery).length, 6);
  for (const path of Object.keys(biblesPass7PublishedRecovery)) {
    const current = readLive(path), published = publishedBeforeBiblesPass7(path, current);
    assert.equal(sha(published), biblesPass7Successors[path].previousSha256, path);
    const alteredPrefix = Buffer.from(current); alteredPrefix[0] ^= 1;
    for (const altered of [published, current.subarray(0, -1), alteredPrefix, Buffer.concat([current, Buffer.from(' ')])])
      assert.throws(() => publishedBeforeBiblesPass7(path, altered), /Unreviewed bible pass 7 source bytes/, path);
    assert.throws(() => verifyBiblesPass7(candidate => candidate === path ? published : readLive(candidate)),
      /Unreviewed bibles pass 7 source bytes/, path);
  }
});

// BEGIN POST-PASSE-12 TEST BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205
test('post-passe-12 tail link BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(BIBLES_TANTALUS_JOIN_BASELINE_20261205, '43b8707149313fc5cd39f83a72bf7edd86e500f2');
  assert.deepEqual(Object.keys(BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205), ["scripts/build-asset-filter.mjs", "scripts/public-covenant-admissions-v011.mjs"]);
  for (const [path, receipt] of Object.entries(BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedBiblesTantalusJoin20261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedBiblesTantalusJoin20261205(path, digest), /Broken bibles\-and\-Tantalus\-join source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST BIBLES_TANTALUS_JOIN_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205
test('post-passe-12 tail link CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(CHATGPT_ARCHIVE_ADMISSION_BASELINE_20261205, 'd53f2c7c5821127390ca62be4cae841fb5a6fafb');
  assert.deepEqual(Object.keys(CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205), ["package.json", "scripts/verify-public-release-v86.mjs"]);
  for (const [path, receipt] of Object.entries(CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedChatgptArchiveAdmission20261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedChatgptArchiveAdmission20261205(path, digest), /Broken ChatGPT\-archive\-admission source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST CHATGPT_ARCHIVE_ADMISSION_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205
test('post-passe-12 tail link TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(TANTALUS_ATELIER_ARCHIVE_BASELINE_20261205, 'f54f3821b044ed4318f4f94f4d97fd9c09db9150');
  assert.deepEqual(Object.keys(TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205), ["package.json"]);
  for (const [path, receipt] of Object.entries(TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedTantalusAtelierArchive20261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedTantalusAtelierArchive20261205(path, digest), /Broken Tantalus\-atelier\-archive source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST TANTALUS_ATELIER_ARCHIVE_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST ALIEN_ISOLATION_DLC_SUCCESSORS_20261205
test('post-passe-12 tail link ALIEN_ISOLATION_DLC_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(ALIEN_ISOLATION_DLC_BASELINE_20261205, '20469bef8b38e2fcfae1c17bf220c100c67e912e');
  assert.deepEqual(Object.keys(ALIEN_ISOLATION_DLC_SUCCESSORS_20261205), ["package.json", "scripts/build.mjs", "scripts/verify-public-release-v86.mjs"]);
  for (const [path, receipt] of Object.entries(ALIEN_ISOLATION_DLC_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedAlienIsolationDlc20261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedAlienIsolationDlc20261205(path, digest), /Broken Alien\-Isolation\-DLC source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST ALIEN_ISOLATION_DLC_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST HORS_DES_OMBRES_DLC_SUCCESSORS_20261205
test('post-passe-12 tail link HORS_DES_OMBRES_DLC_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(HORS_DES_OMBRES_DLC_BASELINE_20261205, 'd254634afb71410f37cd6d76ecdef09bc67d869c');
  assert.deepEqual(Object.keys(HORS_DES_OMBRES_DLC_SUCCESSORS_20261205), [".gitattributes", "index.html", "package.json", "scripts/build.mjs", "scripts/verify-public-release-v86.mjs", "src/app.js", "src/title-screen-v61.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(HORS_DES_OMBRES_DLC_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedHorsDesOmbresDlc20261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedHorsDesOmbresDlc20261205(path, digest), /Broken Hors\-des\-ombres\-DLC source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST HORS_DES_OMBRES_DLC_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_BASELINE_20261205, 'f438ff48044a3a2333cb158bff6cc0ce5b9206d9');
  assert.deepEqual(Object.keys(MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205), [".gitattributes", ".vercelignore", "index.html", "package.json", "scripts/build-asset-filter.mjs", "scripts/build-dev-tools-v188.mjs", "scripts/build.mjs", "scripts/verify-public-release-v86.mjs", "src/title-screen-v61.js", "title-screen-v61.css"]);
  for (const [path, receipt] of Object.entries(MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedMerDesChagrinsDlcSuccessors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedMerDesChagrinsDlcSuccessors2026120520261205(path, digest), /Broken Mer\ des\ Chagrins\ DLC\ merge source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST MER_DES_CHAGRINS_DLC_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(AVP_REFERENCE_V002_SUCCESSORS_20261205_BASELINE_20261205, 'f1a8feed5e782afd7df43fa44dcbf0bd871e7f35');
  assert.deepEqual(Object.keys(AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205), ["scripts/build-asset-filter.mjs", "scripts/dlc/avp-2004/MANIFEST.json", "scripts/dlc/avp-2004/web/app.js", "scripts/dlc/avp-2004/web/assets.js", "scripts/dlc/avp-2004/web/render.js", "scripts/verify-public-release-v86.mjs", "src/dlc/avp-2004/index.html"]);
  for (const [path, receipt] of Object.entries(AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedAvpReferenceV002Successors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedAvpReferenceV002Successors2026120520261205(path, digest), /Broken AVP\ 2004\ reference\ pass\ V002 source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST AVP_REFERENCE_V002_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(FIORINA_SPRITES_V117_SUCCESSORS_20261205_BASELINE_20261205, 'c996b2b990425fa014f19320bef86469d56f8e88');
  assert.deepEqual(Object.keys(FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205), [".github/workflows/fiorina-native-v114.yml", "assets/openai/sprites/alien3-fiorina-v115/manifest.json", "scripts/verify-audit-v143.mjs", "sw.js"]);
  for (const [path, receipt] of Object.entries(FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedFiorinaSpritesV117Successors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedFiorinaSpritesV117Successors2026120520261205(path, digest), /Broken Fiorina\ V117\ sprites source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST FIORINA_SPRITES_V117_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_BASELINE_20261205, 'ff80e8c63150d6bdcb38ae576060ec13f5906a34');
  assert.deepEqual(Object.keys(DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205), ["scripts/verify-public-release-v86.mjs"]);
  for (const [path, receipt] of Object.entries(DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedDlcSourceArchivesSuccessors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedDlcSourceArchivesSuccessors2026120520261205(path, digest), /Broken DLC\ source\ archives source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST DLC_SOURCE_ARCHIVES_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(ADDED_CINEMATICS_SUCCESSORS_20261205_BASELINE_20261205, '939c495cd524fa91b6406f4834ddb00ba22e979f');
  assert.deepEqual(Object.keys(ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205), ["docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-story-cinematics-v188.mjs", "src/app.js", "src/story-cinematics-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedAddedCinematicsSuccessors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedAddedCinematicsSuccessors2026120520261205(path, digest), /Broken Added\ story\ cinematics source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST ADDED_CINEMATICS_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_BASELINE_20261205, 'e4c0233b849b5bf3ee9186266b14f5d46e3e785c');
  assert.deepEqual(Object.keys(TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205), ["docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md"]);
  for (const [path, receipt] of Object.entries(TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedTantalusOwnerDecisionsSuccessors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedTantalusOwnerDecisionsSuccessors2026120520261205(path, digest), /Broken Owner\ decisions\ MD\-4b\ LD\-7b\ Q\-M9\-b source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST TANTALUS_OWNER_DECISIONS_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_REINES_MIRE_SUCCESSORS_20261205_BASELINE_20261205, '914a43612b04cf57a1808d34ee2eb01997796b0a');
  assert.deepEqual(Object.keys(REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-public-release-v86.mjs", "src/app.js"]);
  for (const [path, receipt] of Object.entries(REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewReinesMireSuccessors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewReinesMireSuccessors2026120520261205(path, digest), /Broken Coherence\ review\ REINES\-MIRE\-ANNEXES source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_REINES_MIRE_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_BASELINE_20261205, '57479a7a12608d487cb9d0dceca1e2b8e3d5b0c3');
  assert.deepEqual(Object.keys(REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/i18n-tantalus-xeno-merge-v188.mjs", "scripts/verify-public-release-v86.mjs", "src/i18n-en-catalog-v185.js", "src/i18n-v185.js", "src/mission-insertion-ui-v62.js", "src/player-creator-ui-v84.js", "src/player-opening-v88.js", "src/save.js", "src/story-cinematics-v188.js"]);
  for (const [path, receipt] of Object.entries(REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewPrologueActe2Successors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewPrologueActe2Successors2026120520261205(path, digest), /Broken Coherence\ review\ PROLOGUE\-ACTE2 source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_PROLOGUE_ACTE2_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205
test('post-passe-12 tail link REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_BASELINE_20261205, 'e0c1c4f60179cb17c7d8e4ef41186cd275e63b81');
  assert.deepEqual(Object.keys(REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "scripts/verify-public-release-v86.mjs"]);
  for (const [path, receipt] of Object.entries(REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewInterludeFinSuccessors2026120520261205(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewInterludeFinSuccessors2026120520261205(path, digest), /Broken Coherence\ review\ INTERLUDE\-FIN source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_INTERLUDE_FIN_SUCCESSORS_20261205_SUCCESSORS_20261205

// BEGIN POST-PASSE-12 TEST REVIEW_DECISIONS_A_SUCCESSORS_20261206
test('post-passe-12 tail link REVIEW_DECISIONS_A_SUCCESSORS_20261206 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_DECISIONS_A_BASELINE_20261206, 'ffddcdddd5c25704f2c8bb1b191fec126c0baa55');
  assert.deepEqual(Object.keys(REVIEW_DECISIONS_A_SUCCESSORS_20261206), ["command-v110.css", "docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "index.html", "package.json", "scripts/i18n-tantalus-xeno-merge-v188.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-bugfix-texts-v188.mjs", "scripts/verify-campaign-lethe-v163.mjs", "scripts/verify-campaign-story-v160.mjs", "scripts/verify-dropship-handover-v188.mjs", "scripts/verify-legacy-operations-v131.mjs", "scripts/verify-m577-everywhere-v188.mjs", "scripts/verify-operations-integration-v131.mjs", "scripts/verify-public-release-v86.mjs", "src/alien-survival-runtime-v70.js", "src/alien-survival-ui-v70.js", "src/app.js", "src/campaign-convoy-history-v162.js", "src/campaign-convoy-story-v161.js", "src/campaign-lethe-continuity-v163.js", "src/campaign-lethe-story-v163.js", "src/campaign-story-v160.js", "src/galaxy-travel-v188.js", "src/game-production-base.js", "src/hub-v51-runtime.js", "src/i18n-en-catalog-v185.js", "src/legacy-operation-state-v131.js", "src/legacy-operations-v131.js", "src/mission-insertion-ui-v62.js", "src/qz17-level-dressing-v188.js", "src/story-act5-v188.js", "src/story-campaign-v188.js", "src/voyage-cinematics-v188.js", "src/world-crisis.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_A_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewDecisionsA20261206(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewDecisionsA20261206(path, digest), /Broken post\-passe\-12\-review\-decisions\-a source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_DECISIONS_A_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 TEST REVIEW_DECISIONS_B_SUCCESSORS_20261206
test('post-passe-12 tail link REVIEW_DECISIONS_B_SUCCESSORS_20261206 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_DECISIONS_B_BASELINE_20261206, '3c96ed780e6af871aa22d8995ffab9263365e868');
  assert.deepEqual(Object.keys(REVIEW_DECISIONS_B_SUCCESSORS_20261206), ["docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "index.html", "package.json", "scripts/i18n-tantalus-xeno-merge-v188.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-campaign-lethe-v163.mjs", "scripts/verify-campaign-story-v160.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-story-cinematics-v188.mjs", "src/app.js", "src/catalog-ui-v62.js", "src/i18n-en-catalog-v185.js", "src/player-surfaces-v110.js", "src/story-campaign-v188.js", "src/story-cinematics-v188.js", "styles.css", "sw.js"]);
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_B_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewDecisionsB20261206(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewDecisionsB20261206(path, digest), /Broken post\-passe\-12\-review\-decisions\-b source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_DECISIONS_B_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 TEST REVIEW_DECISIONS_C_SUCCESSORS_20261206
test('post-passe-12 tail link REVIEW_DECISIONS_C_SUCCESSORS_20261206 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_DECISIONS_C_BASELINE_20261206, '644b356870be5eb001f7cfb71c81070e2313f801');
  assert.deepEqual(Object.keys(REVIEW_DECISIONS_C_SUCCESSORS_20261206), ["docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "index.html", "package.json", "scripts/build-dev-tools-v188.mjs", "scripts/build.mjs", "scripts/dev.mjs", "scripts/qa-title-compositions-v163.py", "scripts/verify-public-release-v86.mjs", "src/app.js", "src/game-v52-runtime.js", "src/story-cinematics-v188.js", "src/title-screen-v61.js", "title-screen-v61.css"]);
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_C_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewDecisionsC20261206(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewDecisionsC20261206(path, digest), /Broken review\-decisions\-c source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_DECISIONS_C_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 TEST XENO_TRIALS_V250_PORT_SUCCESSORS_20261206
test('post-passe-12 tail link XENO_TRIALS_V250_PORT_SUCCESSORS_20261206 admits exactly its reviewed bytes', () => {
  assert.equal(XENO_TRIALS_V250_PORT_BASELINE_20261206, '841c3489499f07c1b3c1714d70da118abfb4f804');
  assert.deepEqual(Object.keys(XENO_TRIALS_V250_PORT_SUCCESSORS_20261206), ["docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-native-rig-catalog-v163.mjs", "scripts/verify-native-rig-terminal-v163.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-trials-navigation-v163.mjs", "scripts/verify-xeno-arbiter-protocols-v191.mjs", "scripts/verify-xeno-trials-acid-v152.mjs", "scripts/verify-xeno-trials-actions-v199.mjs", "scripts/verify-xeno-trials-animation-audio-i18n-v189.mjs", "scripts/verify-xeno-trials-animation-coverage-v189.mjs", "scripts/verify-xeno-trials-animation-coverage-v191.mjs", "scripts/verify-xeno-trials-animation-ui-v189.mjs", "scripts/verify-xeno-trials-castes-v151.mjs", "scripts/verify-xeno-trials-controls-v150.mjs", "scripts/verify-xeno-trials-feedback-v149.mjs", "scripts/verify-xeno-trials-franchise-stage-render-v192.mjs", "scripts/verify-xeno-trials-franchise-stage-ui-v192.mjs", "scripts/verify-xeno-trials-gamepad-v186.mjs", "scripts/verify-xeno-trials-grapple-v153.mjs", "scripts/verify-xeno-trials-horde-ui-v180.mjs", "scripts/verify-xeno-trials-plan-v146.mjs", "scripts/verify-xeno-trials-presentations-v156.mjs", "scripts/verify-xeno-trials-priorities-v197.mjs", "scripts/verify-xeno-trials-priority-actions-v204.mjs", "scripts/verify-xeno-trials-rig-v154.mjs", "scripts/verify-xeno-trials-roster-v179.mjs", "scripts/verify-xeno-trials-sequences-v155.mjs", "scripts/verify-xeno-trials-signatures-v147.mjs", "scripts/verify-xeno-trials-stage-hazards-v188.mjs", "scripts/verify-xeno-trials-supers-v148.mjs", "scripts/verify-xeno-trials-ui-v186.mjs", "scripts/verify-xeno-trials-v145.mjs", "src/app.js", "src/i18n-auto-v185.js", "src/xeno-trials-action-atlas-v199.js", "src/xeno-trials-animation-coverage-v199.js", "src/xeno-trials-audio-v189.js", "src/xeno-trials-capture-v163.js", "src/xeno-trials-combat-contract-v186.js", "src/xeno-trials-data-v96.js", "src/xeno-trials-duel-checkpoint-v197.js", "src/xeno-trials-engine-v96.js", "src/xeno-trials-gamepad-v186.js", "src/xeno-trials-grapple-v153.js", "src/xeno-trials-horde-checkpoint-v186.js", "src/xeno-trials-horde-ui-v180.js", "src/xeno-trials-horde-v180.js", "src/xeno-trials-modes-v119.js", "src/xeno-trials-operation-presentation-v188.js", "src/xeno-trials-operations-v188.js", "src/xeno-trials-pilot-sequences-v197.js", "src/xeno-trials-progress-v96.js", "src/xeno-trials-purge-presentation-v204.js", "src/xeno-trials-reinforcements-v201.js", "src/xeno-trials-rig-v154.js", "src/xeno-trials-roster-v179.js", "src/xeno-trials-runtime-v96.js", "src/xeno-trials-scale-v110.js", "src/xeno-trials-sequences-v155.js", "src/xeno-trials-sprite-atlas-v188.js", "src/xeno-trials-sprite-atlas-v189.js", "src/xeno-trials-sprite-atlas-v191.js", "src/xeno-trials-stage-hazards-render-v188.js", "src/xeno-trials-stage-hazards-v188.js", "src/xeno-trials-ui-v96.js", "sw.js", "xeno-trials-fullscreen-v119.css", "xeno-trials-v96.css"]);
  for (const [path, receipt] of Object.entries(XENO_TRIALS_V250_PORT_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedXenoTrialsV250Port20261206(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedXenoTrialsV250Port20261206(path, digest), /Broken xeno\-trials\-v250\-port source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST XENO_TRIALS_V250_PORT_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 TEST REVIEW_DECISIONS_D_SUCCESSORS_20261206
test('post-passe-12 tail link REVIEW_DECISIONS_D_SUCCESSORS_20261206 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_DECISIONS_D_BASELINE_20261206, 'c2cfa0209e3a91db0ac7cf48fcb1569dfd2e01d0');
  assert.deepEqual(Object.keys(REVIEW_DECISIONS_D_SUCCESSORS_20261206), [".vercelignore", "docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/build-release-v143.mjs", "scripts/build.mjs", "scripts/dev.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "src/app.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_D_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewDecisionsD20261206(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewDecisionsD20261206(path, digest), /Broken review\-decisions\-d source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_DECISIONS_D_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 TEST REVIEW_DECISIONS_E_SUCCESSORS_20261206
test('post-passe-12 tail link REVIEW_DECISIONS_E_SUCCESSORS_20261206 admits exactly its reviewed bytes', () => {
  assert.equal(REVIEW_DECISIONS_E_BASELINE_20261206, '982c2ded572e8d64decf3190c9b6442ec5317fb1');
  assert.deepEqual(Object.keys(REVIEW_DECISIONS_E_SUCCESSORS_20261206), ["docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/build.mjs", "scripts/dev.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "sw.js"]);
  for (const [path, receipt] of Object.entries(REVIEW_DECISIONS_E_SUCCESSORS_20261206)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedReviewDecisionsE20261206(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedReviewDecisionsE20261206(path, digest), /Broken review\-decisions\-e source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST REVIEW_DECISIONS_E_SUCCESSORS_20261206

// BEGIN POST-PASSE-12 TEST NEXT_GEN_RENDER_SUCCESSORS_20261222
test('post-passe-12 tail link NEXT_GEN_RENDER_SUCCESSORS_20261222 admits exactly its reviewed bytes', () => {
  assert.equal(NEXT_GEN_RENDER_BASELINE_20261222, '1296a3be00cc61a0c6b84f9f0be7567c0269e3c4');
  assert.deepEqual(Object.keys(NEXT_GEN_RENDER_SUCCESSORS_20261222), ["AGENTS.md", "CLAUDE.md", "docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "index.html", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "src/apc-convoy-runtime-v121.js", "src/game-production-runtime.js", "src/game-v51-runtime.js", "src/game-v52-level-runtime.js", "src/game-v52-runtime.js", "src/save.js", "src/vfx-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(NEXT_GEN_RENDER_SUCCESSORS_20261222)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedNextGenRender20261222(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedNextGenRender20261222(path, digest), /Broken next\-gen\-render source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST NEXT_GEN_RENDER_SUCCESSORS_20261222

// BEGIN POST-PASSE-12 TEST WEATHER_PLAY_SUCCESSORS_20261223
test('post-passe-12 tail link WEATHER_PLAY_SUCCESSORS_20261223 admits exactly its reviewed bytes', () => {
  assert.equal(WEATHER_PLAY_BASELINE_20261223, '625edf836ac53679b8695ba7839da6ecd7132ab0');
  assert.deepEqual(Object.keys(WEATHER_PLAY_SUCCESSORS_20261223), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "index.html", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "src/app.js", "src/c12-horde-runtime-v121.js", "src/ecosystem-missions-v131.js", "src/game-production-runtime.js", "src/game-v51-runtime.js", "src/game-v52-level-runtime.js", "src/legacy-operations-v131.js", "src/mecha-missions-v131.js", "src/mecha-systems-v131.js", "src/narrative-evidence-v132.js", "src/save.js", "src/vertical-world-v130.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(WEATHER_PLAY_SUCCESSORS_20261223)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedWeatherPlay20261223(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedWeatherPlay20261223(path, digest), /Broken weather\-play source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST WEATHER_PLAY_SUCCESSORS_20261223

// BEGIN POST-PASSE-12 TEST SAURIA_LANDSCAPE_SUCCESSORS_20261224
test('post-passe-12 tail link SAURIA_LANDSCAPE_SUCCESSORS_20261224 admits exactly its reviewed bytes', () => {
  assert.equal(SAURIA_LANDSCAPE_BASELINE_20261224, '74cdce1eb55e7622a599f2e9694b61a5e2d9ede6');
  assert.deepEqual(Object.keys(SAURIA_LANDSCAPE_SUCCESSORS_20261224), ["docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "index.html", "package.json", "player-onboarding-v84.css", "scripts/verify-act5-endings-v188.mjs", "scripts/verify-asphodele-hub-2-v188.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-bugfix-insertion-v188.mjs", "scripts/verify-campaign-story-v160.mjs", "scripts/verify-campaigns-after-fiorina-v188.mjs", "scripts/verify-colony-crew-v188.mjs", "scripts/verify-colony-siege-v188.mjs", "scripts/verify-mission-classes-v188.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-queen-mother-art-v188.mjs", "scripts/verify-side-campaign-queens-v188.mjs", "scripts/verify-story-cinematics-v188.mjs", "scripts/verify-story-quai-nord-v188.mjs", "scripts/verify-tantalus-priorities-v188.mjs", "src/app.js", "src/content.js", "src/crew-quests-v188.js", "src/crew-ui-v85.js", "src/ecosystem-missions-v131.js", "src/game-production-runtime.js", "src/game-v52-runtime.js", "src/hub-port-meridien-v90.js", "src/i18n-auto-v185.js", "src/mission-dropship-handover-v188.js", "src/player-creator-ui-v84.js", "src/save.js", "src/story-act5-v188.js", "src/story-cinematics-v188.js", "src/travel-messages-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(SAURIA_LANDSCAPE_SUCCESSORS_20261224)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedSauriaLandscape20261224(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedSauriaLandscape20261224(path, digest), /Broken sauria\-landscape source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST SAURIA_LANDSCAPE_SUCCESSORS_20261224

// BEGIN POST-PASSE-12 TEST ECHO_BASIN_AIR_SUCCESSORS_20261225
test('post-passe-12 tail link ECHO_BASIN_AIR_SUCCESSORS_20261225 admits exactly its reviewed bytes', () => {
  assert.equal(ECHO_BASIN_AIR_BASELINE_20261225, '4058743c32026fb99649b37c40587c316058809c');
  assert.deepEqual(Object.keys(ECHO_BASIN_AIR_SUCCESSORS_20261225), [".vercelignore", "docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "scripts/verify-dev-tools-v188.mjs"]);
  for (const [path, receipt] of Object.entries(ECHO_BASIN_AIR_SUCCESSORS_20261225)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedEchoBasinAir20261225(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedEchoBasinAir20261225(path, digest), /Broken echo\-basin\-air source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST ECHO_BASIN_AIR_SUCCESSORS_20261225

// BEGIN POST-PASSE-12 TEST WEAPON_FIGURES_SUCCESSORS_20261226
test('post-passe-12 tail link WEAPON_FIGURES_SUCCESSORS_20261226 admits exactly its reviewed bytes', () => {
  assert.equal(WEAPON_FIGURES_BASELINE_20261226, 'afd791517fd35d8780078999f26cb538f82f720c');
  assert.deepEqual(Object.keys(WEAPON_FIGURES_SUCCESSORS_20261226), ["docs/development/ARSENAL_COMPLETION_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-dev-tools-v188.mjs", "scripts/verify-owner-decisions-20261129-v188.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-vfx-v188.mjs", "scripts/verify-weapon-arsenal-v188.mjs", "scripts/verify-weapon-franchise-v188.mjs", "src/catalog-ui-v62.js", "src/content.js", "src/held-weapon-profiles-v125.js", "src/legacy-operations-v131.js", "src/player-action-rig-v127.js", "src/save.js", "src/vfx-slots-v188.js", "src/vfx-v188.js", "src/weapon-arsenal-runtime-v188.js", "src/weapon-feed-admission-v193.js", "src/weapon-presentation-profiles-v124.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(WEAPON_FIGURES_SUCCESSORS_20261226)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedWeaponFigures20261226(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedWeaponFigures20261226(path, digest), /Broken weapon\-figures source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST WEAPON_FIGURES_SUCCESSORS_20261226

// BEGIN POST-PASSE-12 TEST FRANCHISE_FIGURES_SUCCESSORS_20261227
test('post-passe-12 tail link FRANCHISE_FIGURES_SUCCESSORS_20261227 admits exactly its reviewed bytes', () => {
  assert.equal(FRANCHISE_FIGURES_BASELINE_20261227, 'a11b77b9656a5cd820115f76907a4f7abe573129');
  assert.deepEqual(Object.keys(FRANCHISE_FIGURES_SUCCESSORS_20261227), ["docs/development/ARSENAL_COMPLETION_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-audit-continuation-v157.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-weapon-arsenal-v188.mjs", "scripts/verify-weapon-franchise-v188.mjs", "scripts/verify-weapon-presentation-profiles-v124.mjs", "src/apc-convoy-runtime-v121.js", "src/app.js", "src/bioforge-runtime-v80.js", "src/catalog-runtime-v62.js", "src/catalog-ui-v62.js", "src/content.js", "src/game-runtime.js", "src/game-v51-runtime.js", "src/game-v52-level-runtime.js", "src/hive-missions-v131.js", "src/legacy-operations-v131.js", "src/mecha-missions-v131.js", "src/save.js", "src/weapon-reference-coverage-v122.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(FRANCHISE_FIGURES_SUCCESSORS_20261227)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedFranchiseFigures20261227(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedFranchiseFigures20261227(path, digest), /Broken franchise\-figures source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST FRANCHISE_FIGURES_SUCCESSORS_20261227

// BEGIN POST-PASSE-12 TEST WEAPON_SHAPES_SUCCESSORS_20261228
test('post-passe-12 tail link WEAPON_SHAPES_SUCCESSORS_20261228 admits exactly its reviewed bytes', () => {
  assert.equal(WEAPON_SHAPES_BASELINE_20261228, '14d93ea1443108eabd873586924d3dc357aecab0');
  assert.deepEqual(Object.keys(WEAPON_SHAPES_SUCCESSORS_20261228), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "src/catalog-ui-v62.js", "src/game-v51-runtime.js", "src/weapon-arsenal-runtime-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(WEAPON_SHAPES_SUCCESSORS_20261228)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedWeaponShapes20261228(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedWeaponShapes20261228(path, digest), /Broken weapon\-shapes source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST WEAPON_SHAPES_SUCCESSORS_20261228

// BEGIN POST-PASSE-12 TEST COSTUME_LOCKER_SUCCESSORS_20261229
test('post-passe-12 tail link COSTUME_LOCKER_SUCCESSORS_20261229 admits exactly its reviewed bytes', () => {
  assert.equal(COSTUME_LOCKER_BASELINE_20261229, '1fa55767b33aaa20c1eb989bf71afe0435ddc457');
  assert.deepEqual(Object.keys(COSTUME_LOCKER_SUCCESSORS_20261229), ["LICENSE_NOTICE.md", "assets/audio/manifest.json", "docs/development/AUDIT_CONTENU_V188.md", "docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "index.html", "package.json", "scripts/verify-annex-campaigns-v188.mjs", "scripts/verify-audio-cues-v188.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-campaign-lethe-v163.mjs", "scripts/verify-campaign-story-v160.mjs", "scripts/verify-colony-levels-v188.mjs", "scripts/verify-colony-siege-v188.mjs", "scripts/verify-depth-holds-v188.mjs", "scripts/verify-dev-tools-v188.mjs", "scripts/verify-dropship-handover-v188.mjs", "scripts/verify-gameplay-gaps-v188.mjs", "scripts/verify-legacy-operations-v131.mjs", "scripts/verify-mission-depth-v188.mjs", "scripts/verify-port-life-v188.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-reload-presentation-v163.mjs", "scripts/verify-squad-motion-rig-v188.mjs", "scripts/verify-story-cinematics-v188.mjs", "scripts/verify-story-quai-nord-v188.mjs", "scripts/verify-voyage-art-v190.mjs", "scripts/verify-voyage-canopy-v191.mjs", "scripts/verify-weapon-actions-v131.mjs", "scripts/verify-weapon-arsenal-v188.mjs", "scripts/verify-weapon-feed-admission-v193.mjs", "scripts/verify-weapon-franchise-v188.mjs", "scripts/verify-weapons-v188.mjs", "src/accessibility-v188.js", "src/added-missions-runtime-v188.js", "src/app.js", "src/audio-assets-v77.js", "src/audio.js", "src/catalog-ui-v62.js", "src/costume-ui-v119.js", "src/depth-hold-sections-v188.js", "src/game-complete-core.js", "src/game-production-runtime.js", "src/game-v51-runtime.js", "src/game-v52-runtime.js", "src/legacy-operations-v131.js", "src/mission-input-v77.js", "src/player-action-rig-v127.js", "src/player-appearance-runtime-v126.js", "src/player-gait-v133.js", "src/player-locomotion-rig-v129.js", "src/player-modular-rig-v126.js", "src/player-transit-rig-v128.js", "src/story-cinematics-v188.js", "src/vfx-v188.js", "src/voyage-cinematics-v188.js", "src/weapon-actions-v130.js", "src/weapon-actions-v131.js", "src/weapon-arsenal-runtime-v188.js", "src/weapon-arsenal-v188.js", "src/weapon-effects-runtime-v124.js", "src/weapon-feed-admission-v193.js", "src/world-faithful-works-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(COSTUME_LOCKER_SUCCESSORS_20261229)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedCostumeLocker20261229(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedCostumeLocker20261229(path, digest), /Broken costume\-locker source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST COSTUME_LOCKER_SUCCESSORS_20261229

// BEGIN POST-PASSE-12 TEST BODY_POSTURE_SUCCESSORS_20261230
test('post-passe-12 tail link BODY_POSTURE_SUCCESSORS_20261230 admits exactly its reviewed bytes', () => {
  assert.equal(BODY_POSTURE_BASELINE_20261230, '5c8925378c54792b28786ce7298b774367d63e19');
  assert.deepEqual(Object.keys(BODY_POSTURE_SUCCESSORS_20261230), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-annex-campaigns-v188.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-costume-atlases-v165.mjs", "scripts/verify-human-natural-gait-v139.mjs", "scripts/verify-placeables-extension-v132.mjs", "scripts/verify-player-allies-contacts-v165.mjs", "scripts/verify-player-arm-phase-v167.mjs", "scripts/verify-player-body-alignment-v142.mjs", "scripts/verify-player-colonial-art-v129.mjs", "scripts/verify-player-human-coherence-v160.mjs", "scripts/verify-player-locomotion-rig-v129.mjs", "scripts/verify-player-modular-rig-v126.mjs", "scripts/verify-player-motion-v188.mjs", "scripts/verify-player-posture-v188.mjs", "scripts/verify-player-transit-rig-v128.mjs", "scripts/verify-player-weapon-rig-v125.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-squad-motion-rig-v188.mjs", "src/hadal-player-art-v188.js", "src/held-weapon-profiles-v125.js", "src/held-weapon-renderer-v125.js", "src/human-motion-v136.js", "src/player-action-rig-v127.js", "src/player-body-rig-v125.js", "src/player-colonial-art-v129.js", "src/player-human-proportions-v160.js", "src/player-locomotion-rig-v129.js", "src/player-modular-rig-v126.js", "src/player-transit-rig-v128.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(BODY_POSTURE_SUCCESSORS_20261230)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedBodyPosture20261230(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedBodyPosture20261230(path, digest), /Broken body\-posture source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST BODY_POSTURE_SUCCESSORS_20261230

// BEGIN POST-PASSE-12 TEST CIVILIAN_STANCE_SUCCESSORS_20261231
test('post-passe-12 tail link CIVILIAN_STANCE_SUCCESSORS_20261231 admits exactly its reviewed bytes', () => {
  assert.equal(CIVILIAN_STANCE_BASELINE_20261231, '08153399a82232b1166440da06999bd9b93376d2');
  assert.deepEqual(Object.keys(CIVILIAN_STANCE_SUCCESSORS_20261231), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-annex-campaigns-v188.mjs", "scripts/verify-audit-v143.mjs", "scripts/verify-crew-painted-v188.mjs", "scripts/verify-player-body-alignment-v142.mjs", "scripts/verify-player-modular-rig-v126.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-review-decisions-a-20261205-v188.mjs", "scripts/verify-ship-life-v188.mjs", "scripts/verify-side-campaign-queens-v188.mjs", "src/app.js", "src/archive-persona-looks-v188.js", "src/cinema-plates-v188.js", "src/civilian-rig-v188.js", "src/crew-painted-v188.js", "src/hub-port-visit-v188.js", "src/player-appearance-preview-v126.js", "src/player-appearance-v126.js", "src/player-body-rig-v125.js", "src/player-modular-rig-v126.js", "src/ship-life-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(CIVILIAN_STANCE_SUCCESSORS_20261231)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedCivilianStance20261231(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedCivilianStance20261231(path, digest), /Broken civilian\-stance source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST CIVILIAN_STANCE_SUCCESSORS_20261231

// BEGIN POST-PASSE-12 TEST PAINTED_RETURNS_SUCCESSORS_20270101
test('post-passe-12 tail link PAINTED_RETURNS_SUCCESSORS_20270101 admits exactly its reviewed bytes', () => {
  assert.equal(PAINTED_RETURNS_BASELINE_20270101, '1144ecadfc7552c32dd2a98cc59418f0e26d1b87');
  assert.deepEqual(Object.keys(PAINTED_RETURNS_SUCCESSORS_20270101), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-cinematic-coherence-v188.mjs", "scripts/verify-legacy-operations-v131.mjs", "scripts/verify-place-walls-v188.mjs", "scripts/verify-public-release-v86.mjs", "src/added-missions-runtime-v188.js", "src/app.js", "src/cinema-plates-v188.js", "src/hadal-player-art-v188.js", "src/hub-seated-crew-v188.js", "src/legacy-operations-v131.js", "src/npc-dialogue-portraits-v168.js", "src/player-body-rig-v125.js", "src/player-locomotion-rig-v129.js", "src/prologue-art-v188.js", "src/story-cinematics-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(PAINTED_RETURNS_SUCCESSORS_20270101)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedPaintedReturns20270101(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedPaintedReturns20270101(path, digest), /Broken painted\-returns source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST PAINTED_RETURNS_SUCCESSORS_20270101

// BEGIN POST-PASSE-12 TEST CONTROL_ARCH_SUCCESSORS_20270102
test('post-passe-12 tail link CONTROL_ARCH_SUCCESSORS_20270102 admits exactly its reviewed bytes', () => {
  assert.equal(CONTROL_ARCH_BASELINE_20270102, '2352addd03ded62b57c0ea20e9171e31745bceb7');
  assert.deepEqual(Object.keys(CONTROL_ARCH_SUCCESSORS_20270102), ["docs/development/QUESTIONS_PROPRIETAIRE_V188.md", "docs/narrative/CAMPAGNE_PRINCIPALE.md", "index.html", "package.json", "scripts/verify-audit-v143.mjs", "scripts/verify-m577-everywhere-v188.mjs", "scripts/verify-place-walls-v188.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-story-cinematics-v188.mjs", "scripts/verify-work-outfits-v188.mjs", "specs/006-acte-v-fins/tasks.md", "specs/010-face-a-face/tasks.md", "specs/013-bioforge/tasks.md", "specs/015-voyage-interstellaire/tasks.md", "src/annex-art-v188.js", "src/app.js", "src/bioforge-lab-runtime-v188.js", "src/bioforge-ui-v80.js", "src/cinema-plates-v188.js", "src/confrontation-ui-v188.js", "src/crew-ui-v85.js", "src/ecosystem-missions-v131.js", "src/game-production-runtime.js", "src/hive-missions-v131.js", "src/hub-port-visit-v188.js", "src/hub-voyage-v188.js", "src/i18n-auto-v185.js", "src/mecha-missions-v131.js", "src/mission-people-v188.js", "src/player-work-outfits-v188.js", "src/story-cinematics-v188.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(CONTROL_ARCH_SUCCESSORS_20270102)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedControlArch20270102(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedControlArch20270102(path, digest), /Broken control\-arch source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST CONTROL_ARCH_SUCCESSORS_20270102

// BEGIN POST-PASSE-12 TEST XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227
test('post-passe-12 tail link XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227 admits exactly its reviewed bytes', () => {
  assert.equal(XENO_REFERENCE_BIOFORGE_V251_BASELINE_20261227, '09d046c0d7945585b6e6646158ee34ee342624b1');
  assert.deepEqual(Object.keys(XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227), ["package.json", "scripts/build-asset-filter.mjs", "scripts/verify-audit-continuation-roster-v250.mjs", "scripts/verify-bioforge-admissions-v132.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-xeno-arbiter-protocols-v191.mjs", "scripts/verify-xeno-trials-assist-counterplay-v239.mjs", "scripts/verify-xeno-trials-assist-profiles-v233.mjs", "scripts/verify-xeno-trials-assists-v232.mjs", "scripts/verify-xeno-trials-character-routes-v232.mjs", "scripts/verify-xeno-trials-character-routes-v233.mjs", "scripts/verify-xeno-trials-character-routes-v234.mjs", "scripts/verify-xeno-trials-character-routes-v235.mjs", "scripts/verify-xeno-trials-character-routes-v236.mjs", "scripts/verify-xeno-trials-character-routes-v238.mjs", "scripts/verify-xeno-trials-character-routes-v244.mjs", "scripts/verify-xeno-trials-character-routes-v245.mjs", "scripts/verify-xeno-trials-controls-v150.mjs", "scripts/verify-xeno-trials-duo-v236.mjs", "scripts/verify-xeno-trials-presentation-v230.mjs", "scripts/verify-xeno-trials-recruit-kits-v231.mjs", "scripts/verify-xeno-trials-recruits-v230.mjs", "scripts/verify-xeno-trials-rig-v154.mjs", "scripts/verify-xeno-trials-selection-motion-v230.mjs", "scripts/verify-xeno-trials-signatures-v147.mjs", "scripts/verify-xeno-trials-stage-hazards-v188.mjs", "specs/013-bioforge/tasks.md", "src/bioforge-lab-render-v188.js", "src/bioforge-lab-runtime-v188.js", "src/bioforge-runtime-v80.js", "src/catalog-ui-v62.js", "src/enemy-behavior-registry-v119.js", "src/enemy-static-poses-v96.js", "src/enemy-user-campaign-v88.js", "src/enemy-user-pose-runtime-v87.js", "src/mission-input-v77.js", "src/next-gen-render-v188.js", "src/xeno-trials-ai-v119.js", "src/xeno-trials-assists-v232.js", "src/xeno-trials-data-v96.js", "src/xeno-trials-duel-checkpoint-v197.js", "src/xeno-trials-engine-v96.js", "src/xeno-trials-geometry-v105.js", "src/xeno-trials-horde-checkpoint-v186.js", "src/xeno-trials-operation-presentation-v188.js", "src/xeno-trials-operations-v188.js", "src/xeno-trials-runtime-v96.js", "src/xeno-trials-stage-links-v239.js", "src/xeno-trials-tag-v232.js", "src/xeno-trials-ui-v96.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedXenoReferenceBioforgeV25120261227(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedXenoReferenceBioforgeV25120261227(path, digest), /Broken xeno\-reference\-bioforge\-v251 source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227

// BEGIN POST-PASSE-12 TEST XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227
test('post-passe-12 tail link XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227 admits exactly its reviewed bytes', () => {
  assert.equal(XENO_REFERENCE_PRODUCTION_V252_BASELINE_20261227, 'a2b3e25541a5a9af57d04689c4d8eede71288b43');
  assert.deepEqual(Object.keys(XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227), ["package.json", "scripts/audit-xeno-reference-port-v251.mjs", "scripts/build-asset-filter.mjs", "scripts/build-xeno-trials-v207.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-xeno-flight-v251.mjs", "scripts/verify-xeno-reference-variants-v251.mjs", "scripts/verify-xeno-trials-artifact-v207.mjs", "specs/013-bioforge/tasks.md", "src/catalog-ui-v62.js", "src/enemy-reference-variants-v251.js", "src/enemy-user-pose-runtime-v87.js", "src/xeno-trials-character-route-ui-v231.js", "src/xeno-trials-duel-checkpoint-v197.js", "src/xeno-trials-engine-v96.js", "src/xeno-trials-flight-v251.js", "src/xeno-trials-horde-checkpoint-v186.js", "src/xeno-trials-horde-v180.js", "src/xeno-trials-operation-presentation-v188.js", "src/xeno-trials-operations-v188.js", "src/xeno-trials-progress-v96.js", "src/xeno-trials-runtime-v96.js", "src/xeno-trials-scale-v110.js", "src/xeno-trials-signatures-v147.js", "src/xeno-trials-ui-v96.js", "sw.js"]);
  for (const [path, receipt] of Object.entries(XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedXenoReferenceProductionV25220261227(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedXenoReferenceProductionV25220261227(path, digest), /Broken xeno\-reference\-production\-v252 source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227

// BEGIN POST-PASSE-12 TEST XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228
test('post-passe-12 tail link XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228 admits exactly its reviewed bytes', () => {
  assert.equal(XENO_REFERENCE_ACTIONS_V253_BASELINE_20261228, '51ee6c4abed480ec572b3682ee4b3423e3a36ef5');
  assert.deepEqual(Object.keys(XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228), ["package.json", "scripts/audit-xeno-reference-production-v252.mjs", "scripts/build-asset-filter.mjs", "scripts/build-xeno-trials-v207.mjs", "scripts/qa-native-rig-catalog-v163.py", "scripts/qa-native-rig-catalog-v165.py", "scripts/qa-trials-continuity-v163.py", "scripts/qa-xeno-reference-escape-v252.mjs", "scripts/qa-xeno-trials-capture-v163.py", "scripts/verify-audit-v143.mjs", "scripts/verify-public-release-v86.mjs", "scripts/verify-xeno-reference-animation-runtime-v252.mjs", "scripts/verify-xeno-trials-animation-audio-i18n-v189.mjs", "scripts/verify-xeno-trials-animation-coverage-v189.mjs", "scripts/verify-xeno-trials-animation-coverage-v191.mjs", "scripts/verify-xeno-trials-animation-ui-v189.mjs", "scripts/verify-xeno-trials-artifact-v207.mjs", "scripts/verify-xeno-trials-finishers-v211.mjs", "scripts/verify-xeno-trials-model-training-v240.mjs", "scripts/verify-xeno-trials-painted-atlas-v248.mjs", "scripts/verify-xeno-trials-painted-atlas-v249.mjs", "scripts/verify-xeno-trials-painted-atlas-v250.mjs", "scripts/verify-xeno-trials-pilot-sequences-v197.mjs", "scripts/verify-xeno-trials-roster-ui-v227.mjs", "scripts/verify-xeno-trials-spatial-outro-v224.mjs", "specs/013-bioforge/tasks.md", "src/app.js", "src/bioforge-lab-runtime-v188.js", "src/bioforge-runtime-v80.js", "src/catalog-ui-v62.js", "src/enemy-reference-variants-v251.js", "src/enemy-user-pose-runtime-v87.js", "src/group-glossary-v188.js", "src/xeno-reference-animation-v252.js", "src/xeno-trials-advanced-training-v235.js", "src/xeno-trials-animation-coverage-v199.js", "src/xeno-trials-audio-v189.js", "src/xeno-trials-engine-v96.js", "src/xeno-trials-exhibition-ui-v232.js", "src/xeno-trials-gamepad-v186.js", "src/xeno-trials-horde-checkpoint-v186.js", "src/xeno-trials-horde-v180.js", "src/xeno-trials-model-training-ui-v240.js", "src/xeno-trials-model-training-v240.js", "src/xeno-trials-offline-v223.js", "src/xeno-trials-operation-presentation-v188.js", "src/xeno-trials-operations-v188.js", "src/xeno-trials-reference-escape-v252.js", "src/xeno-trials-replay-v232.js", "src/xeno-trials-runtime-v96.js", "src/xeno-trials-sequences-v155.js", "src/xeno-trials-signature-kit-v208.js", "src/xeno-trials-ui-v96.js", "sw.js", "xeno-trials-v96.css"]);
  for (const [path, receipt] of Object.entries(XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228)) {
    assert.ok(Object.isFrozen(receipt), path);
    for (const predecessor of [receipt.previousSha256, ...(receipt.alternateSha256s || [])])
      assert.equal(reviewedXenoReferenceActionsV25320261228(path, predecessor), receipt.currentSha256, path);
    for (const digest of [receipt.currentSha256, '0'.repeat(64), undefined])
      assert.throws(() => reviewedXenoReferenceActionsV25320261228(path, digest), /Broken xeno\-reference\-actions\-v253 source chain/, path);
    const live = sha(readHead(path)), before = beforeAfterPasse12(path, live);
    assert.equal(sha(readBeforePostPasse12Links20261205(path, receipt.previousSha256)), receipt.previousSha256, path);
    if (Object.hasOwn(passe12Successors, path)) {
      assert.equal(sha(readCurrent(path)), before, path);
      assert.equal(advanceAfterPasse12(path, before), live, path);
    }
    assert.equal(advancePostPasse12After20261205(path, receipt.previousSha256), live, path);
    for (const predecessor of receipt.alternateSha256s || [])
      assert.equal(sha(readBeforePostPasse12Links20261205(path, predecessor)), predecessor, path);
    if (Object.hasOwn(passe12Successors, path)) {
      for (const digest of [receipt.previousSha256, receipt.currentSha256])
        assert.deepEqual(runtimeViewLatest({[path]: digest}), {[path]: live}, path);
      assert.throws(() => verifyLatest(candidate => candidate === path ? Buffer.concat([readHead(candidate), Buffer.from(' ')]) : readHead(candidate)),
        /Unreviewed/, path);
    }
  }
  assert.equal(verifyLatest().successors, verifiedPaths.length);
});
// END POST-PASSE-12 TEST XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228

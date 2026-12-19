import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import {
  MER_RECOVERY_ROOT_20261126 as recoveryRoot, MER_RECOVERY_MANIFEST_20261126 as manifestPath,
  MER_RECOVERY_SOURCE_FILES_20261126 as sourceFiles,
  reviewedMerRecovery20261126, compileMerRecoveryManifest20261126,
  merRecoveryPathAdmission20261126, verifyMerRecoveryArchive20261126,
} from './mer-des-chagrins-recovery-admission-20261126.mjs';
import { isPublicDistributionPathV86 } from './verify-public-release-v86.mjs';
import { createBuildAssetFilter } from './build-asset-filter.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const encode = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const gitBlob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const compile = value => { const bytes = encode(value); return compileMerRecoveryManifest20261126(bytes, sha(bytes)); };
async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'mer-recovery-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  // Tiny byte fixtures exercise archive integrity, not PNG rendering.
  const contents = new Map([
    [recoveryRoot + '/source/notes.md', Buffer.from('Historical exact bytes\r\n')],
    [recoveryRoot + '/sprites-complete/decor/valve.png', Buffer.concat([Buffer.from('fixture binary bytes'), Buffer.from([0, 1, 2])])],
  ]);
  const manifest = { schemaVersion: 1, root: recoveryRoot, sourceCommit: '7efa1b55eb12c3c4b7401940048ffa2e30caf04a',
    fileCount: contents.size, totalBytes: [...contents.values()].reduce((sum, b) => sum + b.length, 0),
    files: [...contents].map(([path, bytes]) => ({ path, mode: '100644', sizeBytes: bytes.length, gitBlobSha: gitBlob(bytes) })) };
  for (const [path, bytes] of [...contents, [manifestPath, encode(manifest)]]) {
    await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), bytes);
  }
  return { root, manifest, contents, inventory: compile(manifest) };
}
// PASS8 constants come from exact Git982c blobs and the declared0.10.6 metadata only.
const merVisualRuntimePass8 = Object.freeze({
  "baseline": "982c2ded572e8d64decf3190c9b6442ec5317fb1",
  "previousRuntimeSha256": "49e4f088df6e7a4ca8a6a2d7ee693bb02ef92af2ac3fe2f6993346189252b070",
  "currentRuntimeSha256": "c0f691465f2b85301953557dfa5f64bd1ac1f220f921307ec20864f7a09bb493",
  "previousRevision": "0.10.5",
  "currentRevision": "0.10.6",
  "previousFiles": 172,
  "currentFiles": 174,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 340843,
        "sha256": "bdb5718911626106cdf99fefe8bdc5c7981d7d55003b2d76103a18f92144cd04",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 346800,
        "sha256": "aabcdb99b715b962eac0113d2b337fc0d67a90b1fd707ac00aa2dffef1140b51",
        "public": false
      },
      "inverse": [
        [
          0,
          123
        ],
        "  \"date\": \"2026-11-26\",\n",
        [
          147,
          248
        ],
        "    \"pngFiles\": 152,\n",
        [
          269,
          328
        ],
        "    \"bytes\": 290100077,\n",
        [
          352,
          668
        ],
        "      \"terrain\": 3,\n",
        [
          688,
          714
        ],
        "    \"newContinuationPng\": 33,\n    \"newThisPassPng\": 13\n",
        [
          768,
          2127
        ],
        "    \"edition\": \"0.10.5\",\n    \"pngDecodeAndAlpha\": \"152 unique RGBA PNGs verified with Pillow and decoded at full resolution by native Canvas.\",\n    \"sha256AndGitBlobSha\": \"139 previous PNGs and complete asset rows preserved exactly; thirteen new source hashes, lengths and Git blobs verified.\",\n    \"manualAnchorInspection\": \"Thirteen new sources and scoped real Canvas placements inspected. Sensor lens overlay corrected to source pixel [924,571] at radius 0.8 world unit; prior metadata rows untouched.\",\n    \"logicTests\": \"128/128 visual-suite tests passed, including 107 renderer tests. Final commands and hashes are recorded in VALIDATION_0_10_5.json.\",\n    \"renderedPlacement\": \"270 structured cases: 50 rooms, 24 posture/weapon cases, 16 unarmed locomotion cases, 38 established diagnostics (19 native-door pixel comparisons), 11 prior 0.10.3 cases, 35 prior 0.10.4 cases and 96 new state/gait/portal/terrain cases. 140 PNG kinds observed, including all thirteen additions. Fifteen final captures.\",\n    \"browserGameplay\": \"not certified by this manifest\"\n",
        [
          2831,
          335880
        ],
        [
          340880,
          345477
        ],
        [
          346794,
          346800
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7876,
        "sha256": "3a4efd13b00b2d05046747913efd7b11859caeb9afe03ab7c88c0bab47406aea",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7876,
        "sha256": "9d5e9dc29d60797015205bed94bc1365da4062cf3a87b52c292c02013167abd9",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.5</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Chaque silhouette possède un fond transparent. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          5971,
          7876
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "7de409ede92d055593366e906fb8582711ec1989874bd857a4d996d83ee72bf9",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "b79ac9a740092ca4b10708425dbcd34fba38eb98ead651630e2530a02f6f223a",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.5 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5215,
          7217
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 62073,
        "sha256": "0cd5dfb5f5cc36199a21e9c2d44f7491fad99e458d1e75ec26452c2713e76ed8",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 62832,
        "sha256": "b70027e30a2915590a9dffce1e1bc6743a2a703a35efc777022ec9c4f3ad02e4",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 152,\n",
        [
          315,
          62036
        ],
        [
          62795,
          62832
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 47345,
        "sha256": "935b94faa9c3a3fef7333253e7695425f0251c7c850632addf96f3d0a508c39b",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 47411,
        "sha256": "05127cb6a728827432dd3896d4bfc1e301037c83af06706314cb21558ba41736",
        "public": true
      },
      "inverse": [
        [
          0,
          19224
        ],
        "    if (!['sand', 'silica', 'hive'].includes(kind)) return;\n",
        [
          19305,
          19410
        ],
        "    const c = this.ctx, spacing = 440;\n",
        [
          19494,
          47411
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/medical.png",
      "sizeBytes": 1894902,
      "sha256": "98908cd7d2eefeebeb0da15da3509eaf1bfef01d14ac6597c38c02df70c8d0d7",
      "public": true
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/office.png",
      "sizeBytes": 2046282,
      "sha256": "ef047bfa85037e24e38f7176fa822aebe03e221a44d1819ec2a0bf12ca1dcd5a",
      "public": true
    }
  ]
});

// Each operation copies an unchanged byte range or restores literal UTF-8
// from the preceding edition. The chain is independent of local Git history.
const merVisualRuntimePass9 = Object.freeze({
  "baseline": "682b48f84e6029ed560aed5783fd698105aaeb38",
  "previousRuntimeSha256": "c0f691465f2b85301953557dfa5f64bd1ac1f220f921307ec20864f7a09bb493",
  "currentRuntimeSha256": "ed1ba02e1f4643428d58b33c013f0580e98598e6f4cd8e30e93ac03432f03010",
  "previousRevision": "0.10.6",
  "currentRevision": "0.10.7",
  "previousFiles": 174,
  "currentFiles": 178,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 346800,
        "sha256": "aabcdb99b715b962eac0113d2b337fc0d67a90b1fd707ac00aa2dffef1140b51",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 357736,
        "sha256": "a6c90b7c450da3901784034935399e466abddbee47114692fb8b426a8e8b0e3b",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.5, marche armée et états du terrain\",\n  \"date\": \"2026-12-10\",\n",
        [
          128,
          229
        ],
        "    \"pngFiles\": 154,\n",
        [
          250,
          309
        ],
        "    \"bytes\": 294041261,\n",
        [
          333,
          649
        ],
        "      \"terrain\": 5,\n",
        [
          669,
          695
        ],
        "    \"newContinuationPng\": 35,\n    \"newThisPassPng\": 2\n",
        [
          749,
          1771
        ],
        "    \"runtimeWorldMappings\": 148,\n",
        [
          1804,
          1834
        ],
        "    \"galleryAssets\": 152,\n",
        [
          1860,
          1884
        ],
        "    \"terrainKindsWithPngSurface\": 3,\n",
        [
          1921,
          2108
        ],
        "    \"version\": \"0.10.6\",\n",
        [
          2133,
          2223
        ],
        "      \"tests\": 130,\n      \"passed\": 130,\n",
        [
          2264,
          2289
        ],
        "    \"metadataFilesVerified\": 154,\n",
        [
          2323,
          2345
        ],
        "      \"allSourcesDecoded\": 154,\n      \"actualKindsDrawn\": 142,\n",
        [
          2408,
          2434
        ],
        "      \"newInteriorFloorFixtures\": 32,\n      \"totalRenderedCases\": 302,\n",
        [
          2540,
          2650
        ],
        "    \"browserCampaign\": \"See separate native browser receipt in VALIDATION_0_10_6.json; no full campaign claim.\",\n    \"nativeBrowserReceipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_6.json\"\n",
        [
          2879,
          340928
        ],
        [
          350858,
          356772
        ],
        [
          357730,
          357736
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7876,
        "sha256": "9d5e9dc29d60797015205bed94bc1365da4062cf3a87b52c292c02013167abd9",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7876,
        "sha256": "0182829d06707d31741d21566d3fc2909d77254b41dc81063988421d73c6cd86",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.6</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Chaque silhouette possède un fond transparent. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          5971,
          7876
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "b79ac9a740092ca4b10708425dbcd34fba38eb98ead651630e2530a02f6f223a",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "0cf981644ebbab7acb67c5d1d9dc61c54fe53d0cdcbf83ed52943ac3737780d6",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.6 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5215,
          7217
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 62832,
        "sha256": "b70027e30a2915590a9dffce1e1bc6743a2a703a35efc777022ec9c4f3ad02e4",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 64343,
        "sha256": "d926fae87225d64624039c6b88bdb673e95742f11cf25f19ab22240db3cff3ce",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 154,\n",
        [
          315,
          62795
        ],
        [
          64306,
          64343
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 47411,
        "sha256": "05127cb6a728827432dd3896d4bfc1e301037c83af06706314cb21558ba41736",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 47518,
        "sha256": "5dd9aa10910fbd8faed33201b3012e5eb89516f1887634d0f9fbd3bc30a6a3c1",
        "public": true
      },
      "inverse": [
        [
          0,
          19119
        ],
        [
          19215,
          19320
        ],
        "    if (!['sand', 'silica', 'hive', 'medical', 'office'].includes(kind)) return;\n",
        [
          19440,
          19545
        ],
        "    const c = this.ctx, spacing = ['medical', 'office'].includes(kind) ? 140 : 440;\n",
        [
          19601,
          47518
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/decon.png",
      "sizeBytes": 1879162,
      "sha256": "fc93d2370584e31bb4697f406afcc89306f2fb13209b00df9eac99cfbfc4badb",
      "public": true
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/power.png",
      "sizeBytes": 1819920,
      "sha256": "3dc16b64ef975c712ec2b62f74fa97d3ee7f142d3e750bdce854bb5aa3ed6b7f",
      "public": true
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/relay.png",
      "sizeBytes": 1747252,
      "sha256": "2a6093e8caf822088468e9380db50874379dc0d79d63d4b8036d3e9423bfedc8",
      "public": true
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/workshop.png",
      "sizeBytes": 3021432,
      "sha256": "b7aa5555fd15a5d974c94c7a10779b7741e40cc8e9f11e5871b1ee8fe4686a6f",
      "public": true
    }
  ]
});

const merVisualRuntimePass10 = Object.freeze({
  "baseline": "695292b0b45f84976a671886de3a30040c90da38",
  "previousRuntimeSha256": "ed1ba02e1f4643428d58b33c013f0580e98598e6f4cd8e30e93ac03432f03010",
  "currentRuntimeSha256": "1c49a9be2c3c8df3252e8b7076f72125807bed4356e6c95dd807f5f57d6b7b63",
  "previousRevision": "0.10.7",
  "currentRevision": "0.10.8",
  "previousFiles": 178,
  "currentFiles": 184,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 357736,
        "sha256": "a6c90b7c450da3901784034935399e466abddbee47114692fb8b426a8e8b0e3b",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 372923,
        "sha256": "77499337f9d85ca8cfb383ce2c0bcb7cdd23dea5ae4386c367a232ee3c8e57fa",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.7, sols techniques\",\n",
        [
          107,
          232
        ],
        "    \"pngFiles\": 158,\n",
        [
          253,
          312
        ],
        "    \"bytes\": 302509027,\n",
        [
          336,
          672
        ],
        "      \"weapons\": 4\n",
        [
          712,
          719
        ],
        "    \"newContinuationPng\": 39,\n    \"newThisPassPng\": 4\n",
        [
          773,
          1461
        ],
        "    \"effectOrigin\": \"Directional effects use emissionAnchor; radial impacts use impactAnchor; ground effects use groundAnchor.\"\n",
        [
          1771,
          1977
        ],
        "    \"runtimeWorldMappings\": 154,\n",
        [
          2010,
          2040
        ],
        "    \"galleryAssets\": 158,\n",
        [
          2066,
          2127
        ],
        "    \"planetSprites\": 1\n",
        [
          2218,
          2382
        ],
        "    \"version\": \"0.10.7\",\n",
        [
          2407,
          2472
        ],
        "    \"nodeVisualSuite\": {\n      \"tests\": 135,\n      \"passed\": 135,\n      \"failed\": 0\n    },\n    \"metadataFilesVerified\": 158,\n    \"nativeCanvas\": {\n      \"allSourcesDecoded\": 158,\n      \"actualKindsDrawn\": 146,\n      \"roomFixtures\": 50,\n      \"newInteriorFloorFixtures\": 48,\n      \"interiorFloorFixtures\": 80,\n      \"totalRenderedCases\": 350,\n      \"browserJourney\": false\n    },\n",
        [
          2472,
          2545
        ],
        "    \"browserCampaign\": \"Native keyboard journey to s03, then twelve independent imports through the save UI. The full campaign was not played.\",\n    \"nativeBrowserReceipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_7.json\"\n",
        [
          3150,
          4943
        ],
        "    \"All 152 images have a declared presentation use (148 world mappings, four interface illustrations); this is not a full-campaign playthrough certification.\"\n",
        [
          5090,
          351115
        ],
        [
          365020,
          371892
        ],
        [
          372917,
          372923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7876,
        "sha256": "0182829d06707d31741d21566d3fc2909d77254b41dc81063988421d73c6cd86",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7922,
        "sha256": "02a7265f2e5dbf572c9e00f279ac3a43b1d36aaaa9cebf007ed42fada89e52a2",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.7</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Chaque silhouette possède un fond transparent. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6017,
          7922
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "0cf981644ebbab7acb67c5d1d9dc61c54fe53d0cdcbf83ed52943ac3737780d6",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "819a365c5a784dc181eeb0e9a80cc167a3c7498b05dd8af1eedf139c337f666a",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.7 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5215,
          7217
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 64343,
        "sha256": "d926fae87225d64624039c6b88bdb673e95742f11cf25f19ab22240db3cff3ce",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 67366,
        "sha256": "fd6f54186feb7829e429a57c37558176a35e3b27b6953629f91c5a57dbdcf9f0",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 158,\n",
        [
          315,
          64314
        ],
        [
          67337,
          67366
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 6110,
        "sha256": "71f64a2630aa7611149135bb8f6a2b90f83ff18a720ae488034479aa7b123bdb",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 6142,
        "sha256": "7a569ed3ba2aa2d3f695d804be382c35e16559cc4755cd370ea34b58417fb207",
        "public": true
      },
      "inverse": [
        [
          0,
          384
        ],
        "    terrain: 'Terrains', planets: 'Planètes',\n",
        [
          463,
          6142
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 47518,
        "sha256": "5dd9aa10910fbd8faed33201b3012e5eb89516f1887634d0f9fbd3bc30a6a3c1",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 48874,
        "sha256": "cd73596afb7bf1333a4535ecb8c79837465f97e2c39aca04748baad53c47b2c7",
        "public": true
      },
      "inverse": [
        [
          0,
          783
        ],
        "    'tacticalGround', 'drawEffects', 'floor',\n",
        [
          841,
          19227
        ],
        [
          20571,
          48874
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/decon.png",
      "public": true,
      "sizeBytes": 2217716,
      "sha256": "47b5d90f45ecda24fbc62695c04b698930829daea070a07fd8d6f7cdd46d8e13"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/medical.png",
      "public": true,
      "sizeBytes": 2424389,
      "sha256": "0f23346c1fdb6fcc3dd8014eac551be4c4ddb8342c132d6475bd233eade24fb6"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/office.png",
      "public": true,
      "sizeBytes": 2254731,
      "sha256": "d2c13d22f705950f7b1c56347b4876c169b6395500f0a70c6f94739e82d5a54a"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/power.png",
      "public": true,
      "sizeBytes": 2410959,
      "sha256": "42da89b8550338078699175344ff7eb121fa9166697aa014cdaa4096bc5eef42"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/relay.png",
      "public": true,
      "sizeBytes": 2404614,
      "sha256": "d119e8db80dcc5c47a3ab6fe10e94559e8b530047855becd45456f63e7bb961d"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/workshop.png",
      "public": true,
      "sizeBytes": 2475535,
      "sha256": "4746537192e859318729cd9ad7a3944dd6c91c580c311fdb21f3c6e7e05e68f4"
    }
  ]
});

const merVisualRuntimePass11 = Object.freeze({
  "baseline": "493b85fbddcadd60f26a05cfbe117aaa3adaf92d",
  "previousRuntimeSha256": "1c49a9be2c3c8df3252e8b7076f72125807bed4356e6c95dd807f5f57d6b7b63",
  "currentRuntimeSha256": "b07530b98ca9dfdc87e0341324f9ab4651fa393351d3954d0854f4e68c999c23",
  "previousRevision": "0.10.8",
  "currentRevision": "0.10.9",
  "previousFiles": 184,
  "currentFiles": 190,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 372923,
        "sha256": "77499337f9d85ca8cfb383ce2c0bcb7cdd23dea5ae4386c367a232ee3c8e57fa",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 387936,
        "sha256": "7c771cbbec3cea40ea866c6cb237dda0acc56e42b49a6152babd509d9b8a8010",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.8, parois et plafonds\",\n",
        [
          119,
          244
        ],
        "    \"pngFiles\": 164,\n",
        [
          265,
          324
        ],
        "    \"bytes\": 316696971,\n",
        [
          348,
          704
        ],
        "      \"backdrop\": 6\n",
        [
          725,
          732
        ],
        "    \"newContinuationPng\": 45,\n",
        [
          762,
          1603
        ],
        "    \"backdrop\": \"Full image above the native floor seam, scaled uniformly to 60.5% of the viewport height. Adjacent edges rounded to the same horizontal pixel. Camera factor 0.34.\"\n",
        [
          1896,
          2102
        ],
        "    \"runtimeWorldMappings\": 160,\n",
        [
          2135,
          2165
        ],
        "    \"galleryAssets\": 164,\n",
        [
          2191,
          2276
        ],
        "    \"backdropKinds\": 6,\n    \"interiorRoomsWithPaintedBackdrop\": 20\n",
        [
          2426,
          2590
        ],
        "    \"version\": \"0.10.8\",\n",
        [
          2615,
          2778
        ],
        "      \"tests\": 142,\n      \"passed\": 142,\n",
        [
          2819,
          2844
        ],
        "    \"metadataFilesVerified\": 164,\n",
        [
          2878,
          2900
        ],
        "      \"allSourcesDecoded\": 164,\n      \"actualKindsDrawn\": 152,\n",
        [
          2963,
          2989
        ],
        "      \"newInteriorBackdropFixtures\": 80,\n",
        [
          3057,
          3092
        ],
        "      \"totalRenderedCases\": 430,\n",
        [
          3125,
          3162
        ],
        "    \"browserCampaign\": \"Native keyboard journey to s03 and twenty independent imports via the save UI. The full campaign was not played.\",\n    \"nativeBrowserReceipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_8.json\"\n",
        [
          3387,
          5180
        ],
        "    \"164 images have a declared presentation use (160 world mappings, four interface illustrations). Complete campaign verification remains open.\"\n",
        [
          5327,
          365257
        ],
        [
          379011,
          386908
        ],
        [
          387930,
          387936
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7922,
        "sha256": "02a7265f2e5dbf572c9e00f279ac3a43b1d36aaaa9cebf007ed42fada89e52a2",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7922,
        "sha256": "731fef503201f2ea0ded63c5eb443532f43da1010f7a5db911acfa8468782cd1",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.8</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6017,
          7922
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "819a365c5a784dc181eeb0e9a80cc167a3c7498b05dd8af1eedf139c337f666a",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "c1e6298bd363a55b1bf45839b257011e233b8794af0d20e4b2ce1e4e4340456c",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.8 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5215,
          7217
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 67366,
        "sha256": "fd6f54186feb7829e429a57c37558176a35e3b27b6953629f91c5a57dbdcf9f0",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 70265,
        "sha256": "6109a2a52840d0b81b57f59d178fa8ab0aca431d4b6aaf6b5819fc3f9e38ba2f",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 164,\n",
        [
          315,
          67329
        ],
        [
          70228,
          70265
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 6142,
        "sha256": "7a569ed3ba2aa2d3f695d804be382c35e16559cc4755cd370ea34b58417fb207",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 6142,
        "sha256": "5b65df7ada44a07400d8576ed758fc46b1bfe45e9256289ab45b74ed71bad5e6",
        "public": true
      },
      "inverse": [
        [
          0,
          384
        ],
        "    terrain: 'Terrains', planets: 'Planètes', backdrop: 'Parois et plafonds',\n",
        [
          463,
          6142
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 48874,
        "sha256": "cd73596afb7bf1333a4535ecb8c79837465f97e2c39aca04748baad53c47b2c7",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 50097,
        "sha256": "0814c5586fc8d8717b71a07dde5f04da0be67aedcd4aa9502b52fba9a0fcc998",
        "public": true
      },
      "inverse": [
        [
          0,
          19227
        ],
        [
          19311,
          19543
        ],
        "    const png = interiorFloors.has(kind) ? asset('backdrop', kind) : null;\n",
        [
          19674,
          20279
        ],
        "      for (let tile = Math.floor(offset / span); tile * span - offset < this.W; tile++) {\n",
        [
          21452,
          50097
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/bridge.png",
      "public": true,
      "sizeBytes": 2176166,
      "sha256": "044b7ea2847984c72dd9ca4b4dd1fd9505fd7cf3785b87e52d0230d00e345b2f"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/camp.png",
      "public": true,
      "sizeBytes": 2342577,
      "sha256": "d2573354e8a801088769a1aa675762b2e7b6a7e6c340add9a451f85dd2860e02"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/hangar.png",
      "public": true,
      "sizeBytes": 2158890,
      "sha256": "f207a5b5ad8ed41901b59afe110130867799870ea07568a83fab5f4106e14d54"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/lift.png",
      "public": true,
      "sizeBytes": 2421758,
      "sha256": "3eece95d7aa368c2559bfa266da57f7d1bc9ab5fdb4aa66cca4d251d14b34d10"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/ruins.png",
      "public": true,
      "sizeBytes": 2611106,
      "sha256": "c376b21c6cd0a1649b5023f88f4eba404921638bc71d095bf6643afce038ffa6"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/sand.png",
      "public": true,
      "sizeBytes": 1887893,
      "sha256": "d533a955e07141425cfb61ac0744f1b68df699312b91bbded7d4f45480b17971"
    }
  ]
});

const merVisualRuntimePass12 = Object.freeze({
  "baseline": "dc1c5bd65e9596fdfc84a2844027613a00bb96b9",
  "previousRuntimeSha256": "b07530b98ca9dfdc87e0341324f9ab4651fa393351d3954d0854f4e68c999c23",
  "currentRuntimeSha256": "b1a46a6b7e8f14867469fdc2f1897647b638531abdb31958019b60dcba75b3f6",
  "previousRevision": "0.10.9",
  "currentRevision": "0.10.10",
  "previousFiles": 190,
  "currentFiles": 200,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 387936,
        "sha256": "7c771cbbec3cea40ea866c6cb237dda0acc56e42b49a6152babd509d9b8a8010",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 412038,
        "sha256": "3fa4d23c88fc3daebc269c34a71ffec401bc43403cc8b52f3556069813ccc4b8",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.9, horizons et décors de la mine\",\n  \"date\": \"2026-12-12\",\n",
        [
          145,
          246
        ],
        "    \"pngFiles\": 170,\n",
        [
          267,
          326
        ],
        "    \"bytes\": 330295361,\n",
        [
          350,
          706
        ],
        "      \"backdrop\": 12\n",
        [
          727,
          734
        ],
        "    \"newContinuationPng\": 51,\n    \"newThisPassPng\": 6\n",
        [
          789,
          2105
        ],
        "    \"runtimeWorldMappings\": 166,\n",
        [
          2138,
          2168
        ],
        "    \"galleryAssets\": 170,\n",
        [
          2194,
          2279
        ],
        "    \"backdropKinds\": 12,\n",
        [
          2304,
          2348
        ],
        "    \"additionalRoomsWithPaintedBackdrop\": 14,\n    \"roomsWithPaintedBackdrop\": 34\n",
        [
          2429,
          2593
        ],
        "    \"version\": \"0.10.9\",\n",
        [
          2619,
          2782
        ],
        "      \"tests\": 149,\n      \"passed\": 149,\n",
        [
          2823,
          2848
        ],
        "    \"metadataFilesVerified\": 170,\n",
        [
          2882,
          2904
        ],
        "      \"allSourcesDecoded\": 170,\n      \"actualKindsDrawn\": 158,\n",
        [
          2967,
          2993
        ],
        "      \"priorBackdropFixtures\": 80,\n      \"newBackdropFixtures\": 56,\n",
        [
          3062,
          3097
        ],
        "      \"totalRenderedCases\": 486,\n",
        [
          3130,
          3167
        ],
        "    \"browserCampaign\": \"Native keyboard journey to s03 and fourteen independent imports via the save UI. The full campaign was not played.\",\n    \"nativeBrowserReceipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_9.json\"\n",
        [
          3465,
          5258
        ],
        "    \"170 images have a declared presentation use (166 world mappings, four interface illustrations). Complete campaign verification remains open.\"\n",
        [
          5451,
          379135
        ],
        [
          402062,
          410981
        ],
        [
          412032,
          412038
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7922,
        "sha256": "731fef503201f2ea0ded63c5eb443532f43da1010f7a5db911acfa8468782cd1",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "3fab3f8a1fd9b853e7f6ea215bcb8f845dfaa0007e1d8e46497629de321416a1",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.9</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7217,
        "sha256": "c1e6298bd363a55b1bf45839b257011e233b8794af0d20e4b2ce1e4e4340456c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "6a1ec505724643cd464e7e0d00a1341dd51625b02bd1227e3a1d685243a4223d",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.9 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 70265,
        "sha256": "6109a2a52840d0b81b57f59d178fa8ab0aca431d4b6aaf6b5819fc3f9e38ba2f",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 74937,
        "sha256": "0506c789fcf95a1a7902303eb010526930598b7ec8da7d937907e7a63872cf45",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 170,\n",
        [
          315,
          70228
        ],
        [
          74900,
          74937
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 1788,
        "sha256": "c57194d4aa4f12ad0fe3c3643cdfcd815f4655979a09cd261ab31e13b0a49a27",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 2644,
        "sha256": "80c5a97c5efd1728f74b4dfb63997db09d84e15cc99808291fe53f42071f060c",
        "public": true
      },
      "inverse": [
        [
          0,
          1788
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 5778,
        "sha256": "777401f4e943782923c55bdfee16975db57ac37de5baef5c39315b978a8b0784",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 8624,
        "sha256": "2ef7b7da525ad8e08aca2dc85d3e14d63e08358df613138338768a162ed320aa",
        "public": true
      },
      "inverse": [
        [
          0,
          2602
        ],
        [
          5427,
          5506
        ],
        [
          5527,
          8624
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 50097,
        "sha256": "0814c5586fc8d8717b71a07dde5f04da0be67aedcd4aa9502b52fba9a0fcc998",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 53036,
        "sha256": "0ee88ceb7e25ad46df1908abbece5f8dd0fd97d6293047c11fbb56523173a306",
        "public": true
      },
      "inverse": [
        [
          0,
          19227
        ],
        "  const panoramas = new Set(['sand', 'camp', 'ruins', 'bridge', 'lift', 'hangar']);\n",
        [
          19410,
          19642
        ],
        [
          19675,
          21869
        ],
        "    if (!ok) fallback('backdrop', this, arguments);\n",
        [
          21956,
          29752
        ],
        [
          31684,
          33083
        ],
        "    // Keep the authored enclosing facade and bay. Only the frontal rocky rim\n    // or the ramp surface is replaced; lateral portals retain their own art.\n",
        [
          33221,
          33307
        ],
        "    const fill = rock ? '#273d38' : '#243e49';\n    renderer.rect(left.x, q.y - wallH, Math.max(0, q.x - w * .61 - left.x), wallH + renderer.H * .12, fill);\n    renderer.rect(q.x + w * .61, q.y - wallH, Math.max(0, right.x - q.x - w * .61), wallH + renderer.H * .12, fill);\n    for (let x = left.x + 25 * u; x < right.x; x += 140 * u) {\n      if (Math.abs(x - q.x) < w * .8) continue;\n      renderer.line(x, q.y - wallH + 5 * u, x, q.y + renderer.H * .11, rock ? '#5d796e' : '#718a91', 4 * u);\n      renderer.line(x + 7 * u, q.y - wallH + 5 * u, x + 7 * u, q.y + renderer.H * .11, '#0c2028', 2 * u);\n",
        [
          34270,
          34276
        ],
        "    renderer.line(left.x, q.y, right.x, q.y, '#9bafa7', 4 * u); c.globalAlpha = keep;\n    renderer.line(left.x, q.y - h * 1.13, right.x, q.y - h * 1.13, '#758c93', 3 * u);\n",
        [
          34276,
          36276
        ],
        "    // Oblique walls, travel and stairs keep their authored native\n",
        [
          36982,
          37957
        ],
        [
          37998,
          38246
        ],
        "    // Preserve the exact native enclosing wall and approach. Only its frame\n",
        [
          38309,
          53036
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/alien.png",
      "public": true,
      "sizeBytes": 2443037,
      "sha256": "f328c23b494d653660b6dbbd02fe76629336f9ac46e500f37c51b6b3564b26c4"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/armory.png",
      "public": true,
      "sizeBytes": 2002132,
      "sha256": "b76c075b9b8228d38cefe238c11380732e493c9648791d2f45930fbf139343e0"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/derelict.png",
      "public": true,
      "sizeBytes": 2481171,
      "sha256": "34ef825c67979e3e2a174be99a4eee19a9e0558d525560df52cdc3305a643e1b"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/hive.png",
      "public": true,
      "sizeBytes": 2219160,
      "sha256": "38d52db562a249e4113624c4ce090f2f80ea43e24c89f80eddef7b78460e85a7"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/home.png",
      "public": true,
      "sizeBytes": 2196370,
      "sha256": "79384f900ee9173dc57f9b0e38263abeef65dd3bf0164ba591662b7acb63ca73"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/ossuary.png",
      "public": true,
      "sizeBytes": 2451114,
      "sha256": "19467c03483041db3e9c986e1b62a255207a4dc5e68dede1f0b2e2caab5e9b98"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/queen.png",
      "public": true,
      "sizeBytes": 2064752,
      "sha256": "34350eb30ca5767f30cfadb818c07334abce682e36d6eb43463b2f1a606905bb"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/ship.png",
      "public": true,
      "sizeBytes": 2275933,
      "sha256": "833207924489d53881bf5d8babaa9cde18f65b4ac77bd9809ea541b86531c210"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/silica.png",
      "public": true,
      "sizeBytes": 2299457,
      "sha256": "ddadce05a240ede69fa5dd44c5e56325bbdffc85e005aa3693e313cba0be78d2"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/backdrop/stairs.png",
      "public": true,
      "sizeBytes": 2197026,
      "sha256": "98ecc92b72441e587805cc20a8d766b78c172f22826dec26cb8444c6021184aa"
    }
  ]
});

const merVisualRuntimePass13 = Object.freeze({
  "baseline": "7ccd51b0d2272a255bdb2c9e5514a17f5617aff7",
  "previousRuntimeSha256": "b1a46a6b7e8f14867469fdc2f1897647b638531abdb31958019b60dcba75b3f6",
  "currentRuntimeSha256": "fd93b6f3f408941c4c2e663a647cf8142185d5e56a54a66416f6d702cb4358fc",
  "previousRevision": "0.10.10",
  "currentRevision": "0.10.11",
  "previousFiles": 200,
  "currentFiles": 213,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 412038,
        "sha256": "3fa4d23c88fc3daebc269c34a71ffec401bc43403cc8b52f3556069813ccc4b8",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 442835,
        "sha256": "91670c88a01d6272b1c6a1877c398c5f00b4431b304f47799c191c0c75f1221a",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.10, cinquante lieux et leurs accès\",\n",
        [
          110,
          235
        ],
        "    \"pngFiles\": 180,\n",
        [
          256,
          315
        ],
        "    \"bytes\": 352925513,\n",
        [
          339,
          655
        ],
        "      \"terrain\": 9,\n",
        [
          676,
          724
        ],
        "    \"newContinuationPng\": 61,\n    \"newThisPassPng\": 10\n",
        [
          779,
          2095
        ],
        "    \"runtimeWorldMappings\": 176,\n",
        [
          2128,
          2158
        ],
        "    \"galleryAssets\": 180,\n",
        [
          2184,
          2208
        ],
        "    \"terrainKindsWithPngSurface\": 9,\n",
        [
          2246,
          2385
        ],
        "    \"roomsWithPaintedBackdrop\": 50\n",
        [
          2449,
          2613
        ],
        "    \"version\": \"0.10.10\",\n    \"stage\": \"scoped-source-Canvas-and-native-browser-verified\",\n    \"canonicalOneToOneCertified\": false,\n    \"fullNovelCompared\": false,\n",
        [
          2697,
          2722
        ],
        "      \"tests\": 160,\n      \"passed\": 160,\n",
        [
          2763,
          2788
        ],
        "    \"metadataFilesVerified\": 180,\n    \"nativeCanvas\": {\n      \"allSourcesDecoded\": 180,\n      \"actualKindsDrawn\": 168,\n      \"roomFixtures\": 50,\n      \"priorBackdropFixtures\": 136,\n      \"newBackdropFixtures\": 64,\n      \"interiorFloorFixtures\": 80,\n      \"totalRenderedCases\": 550,\n      \"browserJourney\": false\n    },\n    \"browserCampaign\": \"Chromium on real saves from the exploration driver. Continuous campaigns in the engine, separate imported states in Chromium. See the validation receipt for the scope of keyboard checks.\",\n    \"nativeBrowserReceipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_10.json\"\n",
        [
          3114,
          4907
        ],
        "    \"180 images have a declared presentation use (176 world mappings, four interface illustrations). A continuous browser campaign and a complete visual comparison with the novel remain open.\"\n",
        [
          5135,
          401746
        ],
        [
          431731,
          441701
        ],
        [
          442829,
          442835
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "3fab3f8a1fd9b853e7f6ea215bcb8f845dfaa0007e1d8e46497629de321416a1",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "7a808dd9df8436a372b64fae96551c6f9ab2dfa8a0d6ac5bed00ec91d252d4f5",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.10</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "6a1ec505724643cd464e7e0d00a1341dd51625b02bd1227e3a1d685243a4223d",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "bac50a945419de44708bd0a9439ac3899636a20281bea48f831eeaf38565a820",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.10 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 74937,
        "sha256": "0506c789fcf95a1a7902303eb010526930598b7ec8da7d937907e7a63872cf45",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 81126,
        "sha256": "b8d7fc15a82ac1b2c81882efccce388c78e75fcc3d4bc638568837fb40cb64d5",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 180,\n",
        [
          315,
          64306
        ],
        [
          70495,
          81126
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 2644,
        "sha256": "80c5a97c5efd1728f74b4dfb63997db09d84e15cc99808291fe53f42071f060c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 3220,
        "sha256": "7f63410b821770bfe0684977adc0d31deb6e4f2bfeb84f8dbaf97e5b0dbb1fdd",
        "public": true
      },
      "inverse": [
        [
          0,
          2644
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 8624,
        "sha256": "2ef7b7da525ad8e08aca2dc85d3e14d63e08358df613138338768a162ed320aa",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 10760,
        "sha256": "374f34e7927cb6692ecc11976606df369e7ce073fc428e0d4905880467b37aa1",
        "public": true
      },
      "inverse": [
        [
          0,
          3061
        ],
        [
          5151,
          5959
        ],
        [
          6005,
          10760
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 53036,
        "sha256": "0ee88ceb7e25ad46df1908abbece5f8dd0fd97d6293047c11fbb56523173a306",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 55212,
        "sha256": "bf06cc685a183814d8f5d73a6c025e6ee267ef47bdc7fb3efe2c34f3796df649",
        "public": true
      },
      "inverse": [
        [
          0,
          21961
        ],
        [
          22121,
          22273
        ],
        "    if (!interior && !['sand', 'silica', 'hive'].includes(kind)) return;\n",
        [
          22412,
          22452
        ],
        "    if (!png || !png.entry.terrainScope?.includes(kind)) return;\n    const c = this.ctx, spacing = interior ? 140 : 440;\n",
        [
          22660,
          22748
        ],
        "    c.globalAlpha *= this.highContrast ? .2 : .38;\n",
        [
          22818,
          25234
        ],
        [
          27056,
          27092
        ],
        [
          27114,
          55212
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/alien.png",
      "public": true,
      "sizeBytes": 3219035,
      "sha256": "c0b8df2fad6269c9f633bc4417c8c6d36995f635cbd2796fe9479b360bbbf635"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/armory.png",
      "public": true,
      "sizeBytes": 2676126,
      "sha256": "020a646d5abb5f769ef43541780f368f60570a94022cbd1310d40945eb7e5cd7"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/bridge.png",
      "public": true,
      "sizeBytes": 2436250,
      "sha256": "9c57afbed99d4d7f2035c647605a0e949a665d69fd72a14b7a68fc23e60ddd6b"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/camp.png",
      "public": true,
      "sizeBytes": 2875875,
      "sha256": "26fe9912d0e11cbb2754b11358240206e1f8bbac31fefdf662c3a7669a2a325c"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/derelict.png",
      "public": true,
      "sizeBytes": 3402426,
      "sha256": "4596879124d9b73928785e583647b6acd83fd738e8661e53002e023275230346"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/hangar.png",
      "public": true,
      "sizeBytes": 2901445,
      "sha256": "9ac60152b77ea0fd8559bd37fe7e35621039fc06c78882e87a40ba2c8ea940cb"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/home.png",
      "public": true,
      "sizeBytes": 2629044,
      "sha256": "d57e0d5289ee2934fb8b9ac2c19c9cf5540eec9ba3044d73e10c5fdd430cfa4e"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/lift.png",
      "public": true,
      "sizeBytes": 3007870,
      "sha256": "1085d15a41b8a24bf6742279d5673b29f3a27f1b26167f659b0f655fe5026b60"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/ossuary.png",
      "public": true,
      "sizeBytes": 3269295,
      "sha256": "ab434e3297eb129f046e89cfb30a285f194c324eb8d49a746b36b02f95e4efe7"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/queen.png",
      "public": true,
      "sizeBytes": 2325079,
      "sha256": "ad55699b0c1b26bd57780b40c75aecfdc3e018ade7352b333255556aeb9ee7cc"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/ruins.png",
      "public": true,
      "sizeBytes": 1654689,
      "sha256": "9b042c4a97a8da64c4b1d5fe455fe37f7c0a893b63c157215f05c62fe7db05af"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/ship.png",
      "public": true,
      "sizeBytes": 2419969,
      "sha256": "df15ff5fe8eea2a4443bf6b394537530c7591005cc514f1f1f4eb507bda84d80"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/terrain/stairs.png",
      "public": true,
      "sizeBytes": 2290362,
      "sha256": "1ee95f7a1e0d5bcee35edc333ba3f35706bdc2faa31051a10f378b4891bb7ecf"
    }
  ]
});

const merVisualRuntimePass14 = Object.freeze({
  "baseline": "94cb829c938c4e5ef81c62ca14fa2d7f96999aae",
  "previousRuntimeSha256": "fd93b6f3f408941c4c2e663a647cf8142185d5e56a54a66416f6d702cb4358fc",
  "currentRuntimeSha256": "6b0f324d2952e1d93a7fb37541e799215ca765f3324cc028d8b03523a26a6508",
  "previousRevision": "0.10.11",
  "currentRevision": "0.10.12",
  "previousFiles": 213,
  "currentFiles": 219,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 442835,
        "sha256": "91670c88a01d6272b1c6a1877c398c5f00b4431b304f47799c191c0c75f1221a",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 457840,
        "sha256": "0d931dfee413f8add64ebb3894dd5178dad1772aafe4c90f6736036d0fa456fa",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.11, sols et itinéraires\",\n",
        [
          109,
          234
        ],
        "    \"pngFiles\": 193,\n",
        [
          255,
          314
        ],
        "    \"bytes\": 388032978,\n",
        [
          338,
          424
        ],
        "      \"decor\": 52,\n",
        [
          443,
          501
        ],
        "      \"equipment\": 20,\n",
        [
          524,
          611
        ],
        "      \"planets\": 1,\n",
        [
          631,
          723
        ],
        "    \"newContinuationPng\": 74,\n    \"newThisPassPng\": 13\n",
        [
          777,
          2093
        ],
        "    \"runtimeWorldMappings\": 189,\n    \"interfaceOnlyAssets\": 4,\n    \"galleryAssets\": 193,\n    \"decorSprites\": 52,\n",
        [
          2206,
          2244
        ],
        "    \"planetSprites\": 1,\n",
        [
          2268,
          2611
        ],
        "    \"version\": \"0.10.11\",\n    \"stage\": \"scoped-source-and-native-browser-verified\",\n",
        [
          2702,
          2727
        ],
        "      \"tests\": 162,\n      \"passed\": 162,\n",
        [
          2768,
          2793
        ],
        "    \"metadataFilesVerified\": 193,\n    \"nativeBrowserReceipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_11.json\",\n    \"browserCampaign\": \"Movement, waypoints and local guidance in 226 threshold save imports and the two resumed report operations.\",\n",
        [
          2998,
          3039
        ],
        "    \"fullNovelCompared\": false\n",
        [
          3310,
          4703
        ],
        "    \"The orbital globe remains an interpretive s39 viewport layer, not a canonical map, coordinates or new playable planet.\",\n",
        [
          4833,
          5107
        ],
        "    \"193 images have a declared presentation use (189 world mappings, four interface illustrations). Threshold movement in Chromium is sampled on imported saves. Continuous browser play and a novel-wide comparison remain open.\"\n",
        [
          5315,
          431911
        ],
        [
          445979,
          457077
        ],
        [
          457834,
          457840
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 81126,
        "sha256": "b8d7fc15a82ac1b2c81882efccce388c78e75fcc3d4bc638568837fb40cb64d5",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 84223,
        "sha256": "d36634815dc3adf73f381ebd84ce127d5ce6caa6e3030f01eef1ab1a114de12f",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 193,\n",
        [
          315,
          35380
        ],
        [
          36716,
          53917
        ],
        [
          55236,
          63455
        ],
        [
          63897,
          84223
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 3220,
        "sha256": "7f63410b821770bfe0684977adc0d31deb6e4f2bfeb84f8dbaf97e5b0dbb1fdd",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 5145,
        "sha256": "f1bb343d6a449ef23f63d546eb6307aecfaa2732702f6198c9becfe8bed098b1",
        "public": true
      },
      "inverse": [
        [
          0,
          3220
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 10760,
        "sha256": "374f34e7927cb6692ecc11976606df369e7ce073fc428e0d4905880467b37aa1",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 20813,
        "sha256": "49057f2f5c6bb98f2a03eb6b3268ebd62616dd6a6c0afeba3ee6f6806d3dd78d",
        "public": true
      },
      "inverse": [
        [
          0,
          577
        ],
        "  const safeSource = /^sprites\\/(equipment|weapons)\\/[a-z0-9-]+\\.png$/;\n",
        [
          695,
          3107
        ],
        [
          12446,
          15390
        ],
        [
          15465,
          16932
        ],
        [
          16983,
          17174
        ],
        [
          17234,
          19353
        ],
        [
          19835,
          20813
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 55212,
        "sha256": "bf06cc685a183814d8f5d73a6c025e6ee267ef47bdc7fb3efe2c34f3796df649",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 55437,
        "sha256": "1d94f187c8df48ec2a7c5a93cb746fb4dd4add96e2d9a3062a83671faac2f70a",
        "public": true
      },
      "inverse": [
        [
          0,
          42498
        ],
        "    const png = asset('equipment', 'shutter-control'), status = png && localPoint(png, 'statusAnchor');\n    if (!status) return;\n",
        [
          42498,
          42548
        ],
        [
          42900,
          43077
        ],
        "    // The painted lever is static; the live indicator and native label carry\n    // open/closed/broken state at both actual control positions.\n",
        [
          43223,
          55437
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/carlyle.png",
      "public": true,
      "sizeBytes": 1705994,
      "sha256": "98ab3e70eccf81deb1de5bb381b6d5b7a2a4c89a2ad9133961bb12b474f9f790"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/contractual.png",
      "public": true,
      "sizeBytes": 1452304,
      "sha256": "2680718faf02dc230c7329afc7a330292245d52edf135b4edea6ee14e8fa9613"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/tram.png",
      "public": true,
      "sizeBytes": 1906325,
      "sha256": "da0f9601eaf0b6d311214e04ae0f1914eb2f9450a3cd71d2f1cc559bef9568e6"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/equipment/shutter-broken.png",
      "public": true,
      "sizeBytes": 2397944,
      "sha256": "921befbd96649378d4d21fa147fb38d1a2312355e0209a54349ec0dac51665a9"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/equipment/shutter-closed.png",
      "public": true,
      "sizeBytes": 2284567,
      "sha256": "ac2c882286dd9029d910a1cc76a2470c4662863a437040865ae5b861ccd91537"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/planets/earth-orbital.png",
      "public": true,
      "sizeBytes": 2306330,
      "sha256": "b67b84d174a2d8fb281bb6996b33eaea9c2feebbad4060f3de1da113fb42b6da"
    }
  ]
});

const merVisualRuntimePass15 = Object.freeze({
  "baseline": "01a642cd8296fdb555ad423077921cc8fed1d742",
  "previousRuntimeSha256": "6b0f324d2952e1d93a7fb37541e799215ca765f3324cc028d8b03523a26a6508",
  "currentRuntimeSha256": "064ea9c234446239056206287ceca621995a66fb66064d68af74f56cafe97a44",
  "previousRevision": "0.10.12",
  "currentRevision": "0.10.13",
  "previousFiles": 219,
  "currentFiles": 230,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 457840,
        "sha256": "0d931dfee413f8add64ebb3894dd5178dad1772aafe4c90f6736036d0fa456fa",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 485459,
        "sha256": "b90d549bd532bab4813820502795421d1dfd586d871fae6d3f5c72059dd115f8",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.12, passages et escorte\",\n  \"date\": \"2026-12-13\",\n",
        [
          134,
          235
        ],
        "    \"pngFiles\": 199,\n",
        [
          256,
          315
        ],
        "    \"bytes\": 400086442,\n",
        [
          339,
          359
        ],
        "      \"characters\": 36,\n",
        [
          383,
          724
        ],
        "    \"newContinuationPng\": 80,\n    \"newThisPassPng\": 6\n",
        [
          779,
          1941
        ],
        "    \"additionalCharacterPoses\": 19,\n",
        [
          1977,
          2095
        ],
        "    \"runtimeWorldMappings\": 191,\n",
        [
          2128,
          2158
        ],
        "    \"galleryAssets\": 199,\n",
        [
          2184,
          2613
        ],
        "    \"version\": \"0.10.12\",\n    \"stage\": \"scoped-source-Canvas-and-native-browser-verified\",\n    \"nodeVisualSuite\": {\n      \"tests\": 163,\n      \"passed\": 163,\n      \"failed\": 0\n    },\n    \"metadataFilesVerified\": 199,\n    \"nativeBrowserReceipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_12.json\",\n    \"browserCampaign\": \"226 departures and reloaded arrivals, 70 interface checks.\",\n",
        [
          2778,
          2819
        ],
        "    \"fullNovelCompared\": false,\n    \"nativeCanvas\": {\n      \"allSourcesDecoded\": 199,\n      \"actualKindsDrawn\": 183,\n      \"roomFixtures\": 50,\n      \"backdropFixtures\": 200,\n      \"floorFixtures\": 200,\n      \"totalRenderedCases\": 670,\n      \"browserJourney\": false\n    }\n",
        [
          2850,
          4647
        ],
        "    \"199 PNGs have a declared presentation use (191 world mappings, eight interface illustrations). Browser checks sample crossing saves. A continuous browser campaign and full novel comparison remain open.\"\n",
        [
          4846,
          445510
        ],
        [
          472643,
          484498
        ],
        [
          485453,
          485459
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "7a808dd9df8436a372b64fae96551c6f9ab2dfa8a0d6ac5bed00ec91d252d4f5",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "8b56710ee76a7ff09d60497c248990f0df8d7c67e35a4972189b48c743c3d85b",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.11</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "bac50a945419de44708bd0a9439ac3899636a20281bea48f831eeaf38565a820",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "62f3130dcdbf89eace88b210fa8bd341b4e70cbd68fbda17c5d8bd68a48f7599",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.11 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 84223,
        "sha256": "d36634815dc3adf73f381ebd84ce127d5ce6caa6e3030f01eef1ab1a114de12f",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 89374,
        "sha256": "ee8b2f3c1de8c72a2a61c04c0457fc468fd25636e4fbe9690d7475cea492ab5a",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 199,\n",
        [
          315,
          17470
        ],
        [
          22621,
          89374
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 5145,
        "sha256": "f1bb343d6a449ef23f63d546eb6307aecfaa2732702f6198c9becfe8bed098b1",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 6762,
        "sha256": "df9bdb1bacc49fee8eb455f6f1955f4536cd8cd7f8ff78df77861692d141532e",
        "public": true
      },
      "inverse": [
        [
          0,
          5145
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 20813,
        "sha256": "49057f2f5c6bb98f2a03eb6b3268ebd62616dd6a6c0afeba3ee6f6806d3dd78d",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 23879,
        "sha256": "08542dbc2ddb7a8413887321efbc3f9dbcf8fbc347a1584a29edea3daf5e0bbe",
        "public": true
      },
      "inverse": [
        [
          0,
          12446
        ],
        [
          15429,
          18416
        ],
        [
          18449,
          20118
        ],
        [
          20142,
          23761
        ],
        "  root.SoSEquipmentArt = Object.freeze({ version: 1, describe, decorate });\n",
        [
          23863,
          23879
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 55437,
        "sha256": "1d94f187c8df48ec2a7c5a93cb746fb4dd4add96e2d9a3062a83671faac2f70a",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 55990,
        "sha256": "abc2c5853a0105379b61c976784e6ba99d024b3dee7455b3aa0014e6bc0c7a3a",
        "public": true
      },
      "inverse": [
        [
          0,
          9289
        ],
        [
          9516,
          9573
        ],
        [
          9734,
          25893
        ],
        "    if (!target || target === g.room.id) { guides.delete(renderer); return; }\n    const route = g.routeTo(target), door = route?.[0];\n    if (!door || g.routeBarrier(route)) { guides.delete(renderer); return; }\n",
        [
          26234,
          26587
        ],
        "        points: g.pathTo(g.p, door), ready: g.doorStatus(door).open };\n",
        [
          26671,
          26750
        ],
        "    const u = renderer.unit, ink = guide.ready ? '#89eddb' : '#ffcb75';\n",
        [
          26844,
          55990
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/adams-dialogue.png",
      "public": true,
      "sizeBytes": 1812723,
      "sha256": "53e4b31113d7be4969cea29166be027bb22d6af63f1853a8568e7ca4c6e02f49"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/badejo-dialogue.png",
      "public": true,
      "sizeBytes": 1700631,
      "sha256": "2a1996ebaf787263a9e53bcd565c9a8e64fe2d12f52102806c7c724bdd478c7a"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/bronson-dialogue.png",
      "public": true,
      "sizeBytes": 1816968,
      "sha256": "c56c9c27e14829909c1a4d236e407ec5278eb0a42382c4594adee6f77704e1e3"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/carlyle-physician-dialogue.png",
      "public": true,
      "sizeBytes": 1703557,
      "sha256": "41a31b3ce8b592edd35fba426f73f335c79a17a1c53cdaad48a7f1bf1ee50df4"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/cherbourg-dialogue.png",
      "public": true,
      "sizeBytes": 1466922,
      "sha256": "02f670fe5743f43c8de5296e0f6e8665a2b144d3af79f8d4376bbd4c8737c18b"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/cho-dialogue.png",
      "public": true,
      "sizeBytes": 1685987,
      "sha256": "b89be9eb9a026c9744c75d9deea8b88222c6e731b1d856803c8ead354b4a0be7"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/elway-dialogue.png",
      "public": true,
      "sizeBytes": 1745720,
      "sha256": "7684a5c7e0d70fcf400906ab0a572199934df0f405da2599f7e8461ad1fa39f7"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/harriman-dialogue.png",
      "public": true,
      "sizeBytes": 1651355,
      "sha256": "2f84a73c1713175507ba21d5d4f7134c0f537b2102b8e8bf46fead5056f2d92e"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/medic-dialogue.png",
      "public": true,
      "sizeBytes": 1598424,
      "sha256": "9bcd758549f6a9522b1be976702cc65807c959e64e11373731c68d440198a1f9"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/rand-dialogue.png",
      "public": true,
      "sizeBytes": 1900416,
      "sha256": "b70fccbe5024f3907cdc9e105c091163399e8f10c1bb3becb96bb514da908247"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/rollins-dialogue.png",
      "public": true,
      "sizeBytes": 1490311,
      "sha256": "3806aae4895d8d80a473ffedf7886a72a68ba435956e3fc34ac709c2ab202ab5"
    }
  ]
});

const merVisualRuntimePass16 = Object.freeze({
  "baseline": "e957f9c65c995e5800f94db4f5f1f4335ecf099e",
  "previousRuntimeSha256": "064ea9c234446239056206287ceca621995a66fb66064d68af74f56cafe97a44",
  "currentRuntimeSha256": "fb82a1d15e5adc5f0fb83e5ac362651c5beb20497d8e8e54dda7aae2f0b63031",
  "previousRevision": "0.10.13",
  "currentRevision": "0.10.14",
  "previousFiles": 230,
  "currentFiles": 238,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 485459,
        "sha256": "b90d549bd532bab4813820502795421d1dfd586d871fae6d3f5c72059dd115f8",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 507754,
        "sha256": "5e7b5fb5f018f28c4a2813060a202b2468c2c33dfa8c39a16100b187b11ebffe",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.13, dialogues et guidage\",\n",
        [
          122,
          247
        ],
        "    \"pngFiles\": 210,\n",
        [
          268,
          327
        ],
        "    \"bytes\": 418659456,\n",
        [
          351,
          514
        ],
        "      \"equipment\": 22,\n",
        [
          537,
          644
        ],
        "      \"stretchers\": 2,\n",
        [
          667,
          736
        ],
        "    \"newContinuationPng\": 91,\n    \"newThisPassPng\": 11\n",
        [
          790,
          2106
        ],
        "    \"runtimeWorldMappings\": 202,\n",
        [
          2139,
          2169
        ],
        "    \"galleryAssets\": 210,\n",
        [
          2195,
          2624
        ],
        "    \"version\": \"0.10.13\",\n    \"stage\": \"scoped-dialogue-and-guidance-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_13.json\",\n",
        [
          2786,
          4655
        ],
        "    \"210 PNGs (202 world mappings, eight interface illustrations). Dialogue checks use native saves. Complete movement cycles, a continuous browser campaign and a full novel comparison remain open.\"\n",
        [
          4864,
          472661
        ],
        [
          494445,
          507255
        ],
        [
          507748,
          507754
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "8b56710ee76a7ff09d60497c248990f0df8d7c67e35a4972189b48c743c3d85b",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "55108f533a11e0fe5502383bcac595dbf4ad870097dbb7949b9a1a71514d8423",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.13</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "62f3130dcdbf89eace88b210fa8bd341b4e70cbd68fbda17c5d8bd68a48f7599",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "382c4f239118e10456ec28bbe3d47ad8361c11a60743d06bf1422e2ca778330c",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.13 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 89374,
        "sha256": "ee8b2f3c1de8c72a2a61c04c0457fc468fd25636e4fbe9690d7475cea492ab5a",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 95279,
        "sha256": "dd58a3a69b47da285b97bf9af157971240b4ade6221783750b677658db4d07db",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 210,\n",
        [
          315,
          60387
        ],
        [
          62746,
          68410
        ],
        [
          71956,
          95279
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 6762,
        "sha256": "df9bdb1bacc49fee8eb455f6f1955f4536cd8cd7f8ff78df77861692d141532e",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 7987,
        "sha256": "1a2d543f6fe240ee17c290396629ea2a84189a36f9b87c0dfce7fb0bbe5972ed",
        "public": true
      },
      "inverse": [
        [
          0,
          6762
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 23879,
        "sha256": "08542dbc2ddb7a8413887321efbc3f9dbcf8fbc347a1584a29edea3daf5e0bbe",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 28341,
        "sha256": "aee5d89ebd0b8f863350c8a7dcce29ad9cc88abf01ce512aec8eba8a57c46ccb",
        "public": true
      },
      "inverse": [
        [
          0,
          9765
        ],
        [
          14125,
          16110
        ],
        [
          16145,
          22811
        ],
        [
          22843,
          24375
        ],
        [
          24410,
          28341
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 55990,
        "sha256": "abc2c5853a0105379b61c976784e6ba99d024b3dee7455b3aa0014e6bc0c7a3a",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 59208,
        "sha256": "95f542e91dfa17852119bd2c27d8e796a1d30d8a8b597d6605928e59ef340b70",
        "public": true
      },
      "inverse": [
        [
          0,
          27716
        ],
        [
          28311,
          53420
        ],
        [
          56002,
          56841
        ],
        [
          56868,
          58353
        ],
        "    version: 1,\n",
        [
          58383,
          59208
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/equipment/hazard-active.png",
      "public": true,
      "sizeBytes": 2239493,
      "sha256": "a7e10256dac4df8e34da8a1c3e17a4942ae423ad81becf977548c3fbb3f0821b"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/equipment/hazard-safe.png",
      "public": true,
      "sizeBytes": 2204570,
      "sha256": "f11dc57ed544982fa74dd50a6f3fd9707ecb08b35afa961809743b8358365bb3"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/equipment/hazard-stopped.png",
      "public": true,
      "sizeBytes": 2187703,
      "sha256": "0da95e31f25e87625c29e2d279242b0f65b0964723570a763461d5994db32230"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/equipment/hazard-warning.png",
      "public": true,
      "sizeBytes": 2231473,
      "sha256": "f42e33849afc6a6c7c6dd99e239ea45e97fc2a0e900019eca83eef800123bd2b"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/stretchers/brake.png",
      "public": true,
      "sizeBytes": 1464190,
      "sha256": "26a3019693b424e323baae1517e227dd7256f94aedb63e3ef515bbe29781c726"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/stretchers/dock.png",
      "public": true,
      "sizeBytes": 1992115,
      "sha256": "f8bb8029c40901edcb73516e9c890bdbfc466aab3e8c03c7c2c5567cc0ef4b05"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/stretchers/hub.png",
      "public": true,
      "sizeBytes": 2531359,
      "sha256": "2d34e3817bd81bebb2cc08055e031c170425a8b19ea22ded9d7b9a4602110e28"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/stretchers/service.png",
      "public": true,
      "sizeBytes": 2869456,
      "sha256": "2631f55e1e57cbc743b4d2397d053eb98f8801ab583056f7879b1f60284534ad"
    }
  ]
});

const merVisualRuntimePass17 = Object.freeze({
  "baseline": "4a171aa42d14544370e9baa804eaf24bf2f4c680",
  "previousRuntimeSha256": "fb82a1d15e5adc5f0fb83e5ac362651c5beb20497d8e8e54dda7aae2f0b63031",
  "currentRuntimeSha256": "3c004b6ba083349b01145f8e17fa13dfb2186fcbaa5e0b88b845d16488cb15a5",
  "previousRevision": "0.10.14",
  "currentRevision": "0.10.15",
  "previousFiles": 238,
  "currentFiles": 246,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 507754,
        "sha256": "5e7b5fb5f018f28c4a2813060a202b2468c2c33dfa8c39a16100b187b11ebffe",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 529216,
        "sha256": "caa3c0d4909b20e0890f70775f0b6a8f62fe2ee8667c35e50185d8b0b703c5f6",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.14, brancards et dangers industriels\",\n",
        [
          130,
          255
        ],
        "    \"pngFiles\": 218,\n",
        [
          276,
          335
        ],
        "    \"bytes\": 436379815,\n",
        [
          359,
          445
        ],
        "      \"decor\": 55,\n",
        [
          464,
          744
        ],
        "    \"newContinuationPng\": 99,\n",
        [
          775,
          2115
        ],
        "    \"runtimeWorldMappings\": 210,\n    \"interfaceOnlyAssets\": 8,\n    \"galleryAssets\": 218,\n    \"decorSprites\": 55,\n",
        [
          2228,
          2633
        ],
        "    \"version\": \"0.10.14\",\n    \"stage\": \"scoped-escort-and-hazards-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_14.json\",\n",
        [
          2799,
          4668
        ],
        "    \"218 PNGs (210 world mappings, eight interface illustrations). Chassis and hazard checks use native saves. Complete movement cycles, a continuous browser campaign and a full novel comparison remain open.\"\n",
        [
          4934,
          494515
        ],
        [
          515417,
          528720
        ],
        [
          529210,
          529216
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "55108f533a11e0fe5502383bcac595dbf4ad870097dbb7949b9a1a71514d8423",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "d55ab2ef06e5dbc72c767886f894e17c2798336d8203436b7fa7f80d1b1a3346",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.14</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "382c4f239118e10456ec28bbe3d47ad8361c11a60743d06bf1422e2ca778330c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "4a5035994fed6eae0d5239283b16c881f47fada26a39994014bbf72d37a38167",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.14 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 95279,
        "sha256": "dd58a3a69b47da285b97bf9af157971240b4ade6221783750b677658db4d07db",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 100624,
        "sha256": "f247b5c238219426fedabcb7da1783d0fad059e009a65ced456fadf63f20a7e8",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 218,\n",
        [
          315,
          41867
        ],
        [
          47212,
          100624
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 7987,
        "sha256": "1a2d543f6fe240ee17c290396629ea2a84189a36f9b87c0dfce7fb0bbe5972ed",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 8745,
        "sha256": "a8c53c5268b960c41fc954b56fb1661fb8789c2ecc8d6fdc84ccd6135048485e",
        "public": true
      },
      "inverse": [
        [
          0,
          7987
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 28341,
        "sha256": "aee5d89ebd0b8f863350c8a7dcce29ad9cc88abf01ce512aec8eba8a57c46ccb",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 31884,
        "sha256": "89a47a945d72cc845afc8420f82c26696cbf825f004258c99c0d3d469ae5aba3",
        "public": true
      },
      "inverse": [
        [
          0,
          9956
        ],
        [
          13449,
          26304
        ],
        [
          26337,
          31749
        ],
        "  root.SoSEquipmentArt = Object.freeze({ version: 1, describe, decorate, speaker, selectedContact });\n",
        [
          31868,
          31884
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 59208,
        "sha256": "95f542e91dfa17852119bd2c27d8e796a1d30d8a8b597d6605928e59ef340b70",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 61776,
        "sha256": "dd7cb7e5295c20cca8df4837c00d2f767b982f86accde79d0f26ad4ac194ac3d",
        "public": true
      },
      "inverse": [
        [
          0,
          17315
        ],
        [
          19797,
          19974
        ],
        [
          20002,
          28403
        ],
        "    const contact = root.SoSEquipmentArt?.selectedContact?.(g);\n",
        [
          28513,
          60909
        ],
        "    version: 1, chassisState,\n",
        [
          60951,
          61776
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/drill-rotor.png",
      "public": true,
      "sizeBytes": 2318690,
      "sha256": "5ef8506ffc9933c6d19a1bb9bd6d1659c8759833d62c4e56ff980356bff93d5f"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/generator-rotor.png",
      "public": true,
      "sizeBytes": 2580747,
      "sha256": "7bbc8c7e659178e58d5ada1591cf1c585088842bd0a76ccc8f96be41fda4fca4"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/hoist-drive-rotor.png",
      "public": true,
      "sizeBytes": 2504540,
      "sha256": "1dde4d34d073a0c81c08f957ebb3882f7163c655538cd6c6bc72e9f6999602cd"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/pump-rotor.png",
      "public": true,
      "sizeBytes": 2368526,
      "sha256": "2311b49c5146ea4ddb177892b9a11df01d04a6f61b900ae9f516645115912886"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/reel-rotor.png",
      "public": true,
      "sizeBytes": 2366161,
      "sha256": "3e8394c67d0c938d738c46a5de40074dacef22ed60c6fc39c5ece5bb82730915"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/survey-flag.png",
      "public": true,
      "sizeBytes": 1240026,
      "sha256": "33897f23b84ffc78d479a79481172e4eb8a38496fca95a261b56594648d9318a"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/valve-rotor.png",
      "public": true,
      "sizeBytes": 2352406,
      "sha256": "75fdd1eb0a878dcd3d815c1760f4f0d036c9e03e686cdac1180305b83a4331c1"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/winch-rotor.png",
      "public": true,
      "sizeBytes": 2562755,
      "sha256": "e3933196f251a3c60c4940bfe9375557c3db5155cce416a1a8e529dde521152b"
    }
  ]
});

const merVisualRuntimePass18 = Object.freeze({
  "baseline": "9f72a6bfc655f2bec3d70d606c4a020e79d8817f",
  "previousRuntimeSha256": "3c004b6ba083349b01145f8e17fa13dfb2186fcbaa5e0b88b845d16488cb15a5",
  "currentRuntimeSha256": "772ca28bf98c41a3c689d7f7153b5738485ccdb0b8451ef0d0a64d600aabf75c",
  "previousRevision": "0.10.15",
  "currentRevision": "0.10.16",
  "previousFiles": 246,
  "currentFiles": 256,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 529216,
        "sha256": "caa3c0d4909b20e0890f70775f0b6a8f62fe2ee8667c35e50185d8b0b703c5f6",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 558395,
        "sha256": "f99671b517b3c85821a65649613a8e98860e5884cdb6c92bec5b12d730ee748e",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.15, manœuvres industrielles et balise audio\",\n",
        [
          130,
          255
        ],
        "    \"pngFiles\": 226,\n",
        [
          276,
          335
        ],
        "    \"bytes\": 454673666,\n",
        [
          359,
          379
        ],
        "      \"characters\": 47,\n",
        [
          403,
          445
        ],
        "      \"decor\": 63,\n",
        [
          464,
          610
        ],
        "      \"parasites\": 2,\n",
        [
          632,
          744
        ],
        "    \"newContinuationPng\": 107,\n    \"newThisPassPng\": 8\n",
        [
          800,
          1962
        ],
        "    \"additionalCharacterPoses\": 30,\n",
        [
          1998,
          2116
        ],
        "    \"runtimeWorldMappings\": 217,\n    \"interfaceOnlyAssets\": 9,\n    \"galleryAssets\": 226,\n    \"decorSprites\": 63,\n",
        [
          2230,
          2635
        ],
        "    \"version\": \"0.10.15\",\n    \"stage\": \"scoped-machine-and-audio-note-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_15.json\",\n",
        [
          2793,
          4662
        ],
        "    \"226 PNGs (217 world mappings, nine interface illustrations). Machine motion uses native saved work. Survey flag offered only in an optional audio adaptation note. Complete movement cycles, a continuous browser campaign and a full novel comparison remain open.\"\n",
        [
          4889,
          515372
        ],
        [
          544102,
          557895
        ],
        [
          558389,
          558395
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "d55ab2ef06e5dbc72c767886f894e17c2798336d8203436b7fa7f80d1b1a3346",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "8921bdc4c382edd98ad8786b55ca5da1d87432b000829100ead748a266a6eb21",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.15</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "4a5035994fed6eae0d5239283b16c881f47fada26a39994014bbf72d37a38167",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "e6cf64bb4ced5226fb1ad98a20c28b5f2993d1133ca827d5cf4acec0f64a627c",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.15 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 100624,
        "sha256": "f247b5c238219426fedabcb7da1783d0fad059e009a65ced456fadf63f20a7e8",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 108870,
        "sha256": "6cfb9051b0dd3e4713f4ec15ce2b72fa7cfacd2efac038205912c34474c03987",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 226,\n",
        [
          315,
          22621
        ],
        [
          27902,
          52403
        ],
        [
          53999,
          79757
        ],
        [
          81126,
          108870
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 8745,
        "sha256": "a8c53c5268b960c41fc954b56fb1661fb8789c2ecc8d6fdc84ccd6135048485e",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 9567,
        "sha256": "0ffc834c5331cbb8f524574b54a898a1e39b25728d342e6ed861aec2bb4eaaaf",
        "public": true
      },
      "inverse": [
        [
          0,
          8745
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 31884,
        "sha256": "89a47a945d72cc845afc8420f82c26696cbf825f004258c99c0d3d469ae5aba3",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 37510,
        "sha256": "74298d4dbb6889b72293b58c6d49886de9bf19192bb9438725cb3882c758579c",
        "public": true
      },
      "inverse": [
        [
          0,
          149
        ],
        " * of all actions. This module only reads their current state. */\n",
        [
          235,
          13470
        ],
        [
          18963,
          25151
        ],
        [
          25196,
          31895
        ],
        [
          31926,
          34077
        ],
        [
          34114,
          37510
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 61776,
        "sha256": "dd7cb7e5295c20cca8df4837c00d2f767b982f86accde79d0f26ad4ac194ac3d",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 67886,
        "sha256": "069cbe7b02b3f31cde86830eba9296a753df0fe0878e7d01544275285771d584",
        "public": true
      },
      "inverse": [
        [
          0,
          6632
        ],
        [
          9645,
          12529
        ],
        [
          12748,
          13018
        ],
        [
          13146,
          18279
        ],
        [
          20896,
          21002
        ],
        "    return nativeDraw.call(this, time, dt);\n",
        [
          21123,
          64689
        ],
        "    const parasite = asset('parasites', a.id === 'adams' ? 'royal' : 'normal');\n",
        [
          64825,
          67886
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-filter.png",
      "public": true,
      "sizeBytes": 1701523,
      "sha256": "acd0d0e0db8bf142fad8018bc4e7f654e3f4ee1b44cca7c4ae37d52defa82858"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-medical-rising.png",
      "public": true,
      "sizeBytes": 1725156,
      "sha256": "5023e964cc308767d967557e503966b0e939cfe1a893403e20b5c2fa7667136e"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-medical-seated.png",
      "public": true,
      "sizeBytes": 1995430,
      "sha256": "4fcdf7774e50d2628927af1c78138a48a9684684e3f18294616b719739e68294"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-medkit.png",
      "public": true,
      "sizeBytes": 1733605,
      "sha256": "0a711ffab0ddf5ad18994791b27e7537daee713ee056fdcfc408fff29aafc9e6"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-tracker.png",
      "public": true,
      "sizeBytes": 1756578,
      "sha256": "1ea3d172f4fce9409ea464d80dae3e2e519cb572eaccc96e6a683e47d753a0fb"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/audio-chair.png",
      "public": true,
      "sizeBytes": 2002902,
      "sha256": "b0f22f46788376857ddafe3f43852d356b9b919f5eb664a8398b84160a9ebf12"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/audio-crawler.png",
      "public": true,
      "sizeBytes": 2575639,
      "sha256": "ec3440ded752366b2ff3d3572d508ee96fe5746e86792b7b46c0a0729ece9bba"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/audio-hood.png",
      "public": true,
      "sizeBytes": 2539803,
      "sha256": "cbcc03f5745ead719548a25508364e42ae6f23fa57cbf0ac4b63934e338a451f"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/parasites/normal-inhale.png",
      "public": true,
      "sizeBytes": 1917901,
      "sha256": "173f7cb694eabadf8dc5c438aec469cdf940eee0e0aafc25e9c9b8e872f1a2c4"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/parasites/royal-inhale.png",
      "public": true,
      "sizeBytes": 2072097,
      "sha256": "de7e1ce1784a3995f33f5122c0b611f04b0f035b48ec035aeb6939cbbc1be8a4"
    }
  ]
});

const merVisualRuntimePass19 = Object.freeze({
  "baseline": "f2938f2ec61bc28d3ebfdc778c9f9daf1301f228",
  "previousRuntimeSha256": "772ca28bf98c41a3c689d7f7153b5738485ccdb0b8451ef0d0a64d600aabf75c",
  "currentRuntimeSha256": "9afb8f1d264aeabf524a8dcb7768e4ba312f4c0c442b84b077a5c91b79f0e530",
  "previousRevision": "0.10.16",
  "currentRevision": "0.10.17",
  "previousFiles": 256,
  "currentFiles": 263,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 558395,
        "sha256": "f99671b517b3c85821a65649613a8e98860e5884cdb6c92bec5b12d730ee748e",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 576167,
        "sha256": "d4f4445ca2f69d0424704f716bbfe465cd827b921eaeedf1fedbe93433b8163e",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.16, gestes de terrain et transport sanitaire\",\n",
        [
          128,
          253
        ],
        "    \"pngFiles\": 236,\n",
        [
          274,
          333
        ],
        "    \"bytes\": 474694300,\n",
        [
          357,
          443
        ],
        "      \"decor\": 66,\n",
        [
          462,
          742
        ],
        "    \"newContinuationPng\": 117,\n    \"newThisPassPng\": 10\n",
        [
          797,
          2113
        ],
        "    \"runtimeWorldMappings\": 224,\n    \"interfaceOnlyAssets\": 12,\n    \"galleryAssets\": 236,\n    \"decorSprites\": 66,\n",
        [
          2227,
          2632
        ],
        "    \"version\": \"0.10.16\",\n    \"stage\": \"scoped-field-gestures-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_16.json\",\n",
        [
          2786,
          4655
        ],
        "    \"236 PNGs (224 world mappings, twelve interface illustrations). Field gestures, the medical arrival and breathing are visual adaptations. The full novel, continuous browser campaign and complete action cycles remain open.\"\n",
        [
          4857,
          544070
        ],
        [
          561388,
          575675
        ],
        [
          576161,
          576167
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "8921bdc4c382edd98ad8786b55ca5da1d87432b000829100ead748a266a6eb21",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "d4bc179cef5544662dd9b9bd4d8998bef37713f611e72cad52ada23c78d5586a",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.16</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "e6cf64bb4ced5226fb1ad98a20c28b5f2993d1133ca827d5cf4acec0f64a627c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "7fc81526c89423fa235a521540609774a5fec2d405c3f1a6226bb7b32508116b",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.16 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 108870,
        "sha256": "6cfb9051b0dd3e4713f4ec15ce2b72fa7cfacd2efac038205912c34474c03987",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 112455,
        "sha256": "fc0a56165b6f97bcf434d9647520c9b3335e9d8651775060fc20e00270f4f1cb",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 236,\n",
        [
          315,
          53999
        ],
        [
          57584,
          112455
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 9567,
        "sha256": "0ffc834c5331cbb8f524574b54a898a1e39b25728d342e6ed861aec2bb4eaaaf",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 10314,
        "sha256": "9ed1bff11918e4327113a57103fa1d3944671a083dfc7705cc81c276aa3e8a23",
        "public": true
      },
      "inverse": [
        [
          0,
          9567
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 37510,
        "sha256": "74298d4dbb6889b72293b58c6d49886de9bf19192bb9438725cb3882c758579c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 41490,
        "sha256": "0fa82aea88d299d77b29c0b5534a7711185443d15cacd5ee1cd3d6f86a57b5b0",
        "public": true
      },
      "inverse": [
        [
          0,
          28875
        ],
        [
          32803,
          35790
        ],
        [
          35842,
          41490
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 67886,
        "sha256": "069cbe7b02b3f31cde86830eba9296a753df0fe0878e7d01544275285771d584",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 70598,
        "sha256": "3c3205d2ef1f1b4b42c2654df349a516e0e5cdf841b98eeb8cddf4c59d03cd1c",
        "public": true
      },
      "inverse": [
        [
          0,
          20896
        ],
        [
          23585,
          23793
        ],
        [
          23816,
          70598
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/audio-kiangya.png",
      "public": true,
      "sizeBytes": 2301464,
      "sha256": "76e36850f68838eb392a9cc2eb8f6d223a3bea4037be609ff10afa70d3d5e2bc"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/carlyle-section.png",
      "public": true,
      "sizeBytes": 2326575,
      "sha256": "38116a13d4c44bb2338b4ab4a34f773f28e9dbbe6f096a7527a599b972cbf84c"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/contractual-section.png",
      "public": true,
      "sizeBytes": 1518709,
      "sha256": "67abcfc14cd3405ff99af62134f98d3362865ba1b18245abb12be5ecca111aa0"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/hull-section.png",
      "public": true,
      "sizeBytes": 2525277,
      "sha256": "5d66ad532f4a50ebf53a76431cb5474b096ca83e984d030eeaaf95ec32d63d68"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/shuttle-descent.png",
      "public": true,
      "sizeBytes": 1845255,
      "sha256": "36bd4ac2e382282bb13bd15de219c6d93275c47f118798dbd0e33f1ab434523d"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/shuttle-flight.png",
      "public": true,
      "sizeBytes": 1717842,
      "sha256": "bd3af9295bd7ecddc8643fd1cca635501e666f958f57fbd7f4bc154867086265"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/shuttle-section.png",
      "public": true,
      "sizeBytes": 1899863,
      "sha256": "8bde6880c7bd63bafc2876de110dc407bc97fe3e38bbac28518cabf97558355a"
    }
  ]
});

const merVisualRuntimePass20 = Object.freeze({
  "baseline": "6c18a54a4be4e7b45da5ffc3885c7b2ee399666d",
  "previousRuntimeSha256": "9afb8f1d264aeabf524a8dcb7768e4ba312f4c0c442b84b077a5c91b79f0e530",
  "currentRuntimeSha256": "951c7c4bb406ae355d6359390303fbd045a70aa6e0de90c73c8077c4dd946c8e",
  "previousRevision": "0.10.17",
  "currentRevision": "0.10.18",
  "previousFiles": 263,
  "currentFiles": 273,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 576167,
        "sha256": "d4f4445ca2f69d0424704f716bbfe465cd827b921eaeedf1fedbe93433b8163e",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 604154,
        "sha256": "6a87f2107f1e5eecbd6745db7090471e933070bb928e293cd7b3040cd8876945",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.17, plans de bord et trajets de la navette\",\n",
        [
          141,
          266
        ],
        "    \"pngFiles\": 243,\n",
        [
          287,
          346
        ],
        "    \"bytes\": 488829285,\n",
        [
          370,
          390
        ],
        "      \"characters\": 52,\n",
        [
          414,
          755
        ],
        "    \"newContinuationPng\": 124,\n    \"newThisPassPng\": 7\n",
        [
          811,
          1973
        ],
        "    \"additionalCharacterPoses\": 35,\n",
        [
          2009,
          2160
        ],
        "    \"interfaceOnlyAssets\": 17,\n    \"galleryAssets\": 243,\n",
        [
          2217,
          2646
        ],
        "    \"version\": \"0.10.17\",\n    \"stage\": \"scoped-ship-plans-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_17.json\",\n",
        [
          2802,
          4671
        ],
        "    \"243 PNGs (226 world mappings, seventeen interface illustrations). Ship plans and flight timing are adaptations. The full novel, continuous browser campaign and complete action cycles remain open.\"\n",
        [
          4855,
          561386
        ],
        [
          588893,
          603666
        ],
        [
          604148,
          604154
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "d4bc179cef5544662dd9b9bd4d8998bef37713f611e72cad52ada23c78d5586a",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "612ca6665c582767b0de91f32cc8fbcb743a05a2906209a81760c9af8b4c4b92",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.17</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "7fc81526c89423fa235a521540609774a5fec2d405c3f1a6226bb7b32508116b",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "74a29de37e4d2239040cd2eb17c1d5d111ef4ff58171cd0dbc0695b17cae2079",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.17 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 112455,
        "sha256": "fc0a56165b6f97bcf434d9647520c9b3335e9d8651775060fc20e00270f4f1cb",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 118444,
        "sha256": "f3c29413db6d9e5561218daaffaf0cc0c4f027c9ced5501abe53059a68846b2f",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 243,\n",
        [
          315,
          27902
        ],
        [
          33891,
          118444
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 10314,
        "sha256": "9ed1bff11918e4327113a57103fa1d3944671a083dfc7705cc81c276aa3e8a23",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 12628,
        "sha256": "f5e12a8b91479e63409f2f3829aed313cb6f56da0c6b0afe499cabc5ee26a0ab",
        "public": true
      },
      "inverse": [
        [
          0,
          10314
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 41490,
        "sha256": "0fa82aea88d299d77b29c0b5534a7711185443d15cacd5ee1cd3d6f86a57b5b0",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 52577,
        "sha256": "cddf6ce788a59ab204d4b58c2ed5676cd6d009df4218c7e2deaf3eab4d0780b4",
        "public": true
      },
      "inverse": [
        [
          0,
          6519
        ],
        [
          6845,
          8260
        ],
        "  const reports = [\n    ['silas', 'Nigel Silas', 'Archéologie', 'Les recherches sur les vestiges précèdent l’expédition. Voir le dossier de Silas.', s => s.archives.includes('dossier-silas')],\n    ['muller', 'Muller', 'Équipe de la remontée', 'Mercenaire associé à la remontée. Le récit de son parcours reste incomplet.', s => s.flags.hosts_secured],\n    ['dave', 'Dave', 'Équipe de la remontée', 'Mercenaire associé à la remontée. Son dernier emplacement reste inconnu.', s => s.flags.hosts_secured],\n    ['pritchett', 'Pritchett', 'Pilotage de la navette', 'Le dossier mentionne la mort du pilote. Les circonstances restent à établir.', s => s.flags.live_capture],\n  ];\n",
        [
          15736,
          15991
        ],
        "    for (const [id, name, role, note, unlocked] of reports) {\n      if (!unlocked(game.state)) continue;\n",
        [
          16059,
          16131
        ],
        "      illustrate(item, 'characters', id);\n      item.append(element('small', '', 'Archives · ' + role), element('h4', '', name), element('p', '', note));\n",
        [
          16330,
          16402
        ],
        [
          16683,
          16710
        ],
        "      for (const item of grid.children) item.hidden = !item.textContent.toLocaleLowerCase('fr').includes(search.value.trim().toLocaleLowerCase('fr'));\n",
        [
          17194,
          17314
        ],
        "      if (empty) empty.hidden = !!grid.querySelector('article:not([hidden])');\n",
        [
          17351,
          17358
        ],
        "    doc.getElementById('dossierList').before(grid);\n",
        [
          17358,
          17418
        ],
        [
          20809,
          34436
        ],
        [
          34469,
          48761
        ],
        [
          48786,
          52577
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/dave-archive-1.png",
      "public": true,
      "sizeBytes": 1735570,
      "sha256": "40594ae48a1eb0bb1e6789efe759166beb737131c07c9eb4104e327d73a40512"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/dave-archive-2.png",
      "public": true,
      "sizeBytes": 1724272,
      "sha256": "f1de0e03db3ba35fae0fe698ec30cb32d70360fb69ea80f8783ac7c940600693"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/manning-archive-1.png",
      "public": true,
      "sizeBytes": 1831102,
      "sha256": "5f15224be35d9b777e06d31a95dff454fab70037c8ee288aaccb0b09c5308a8b"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/manning-archive-2.png",
      "public": true,
      "sizeBytes": 1789928,
      "sha256": "9934b0e82776dcacc999dcc320e651aedcc560fc4db299fb4d703522091a953a"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/muller-archive-1.png",
      "public": true,
      "sizeBytes": 1665353,
      "sha256": "3333317d5aa9556e81b38750cf28336501aaed8796ae2cda24f0393889246049"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/muller-archive-2.png",
      "public": true,
      "sizeBytes": 1731058,
      "sha256": "6ac34b45ca8c4539711d8fa33ff5516a998ae44c01c0d9f2268de6158c4fda06"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/pritchett-archive-1.png",
      "public": true,
      "sizeBytes": 1708142,
      "sha256": "ff8ba8e1003704e00be8f3fdca694c3bb24856e28c2f624be38d17900287c139"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/pritchett-archive-2.png",
      "public": true,
      "sizeBytes": 1659091,
      "sha256": "3a41e6d5a720de8bd88e4f665cf615684c007eaa09a487942c166e062fe3e960"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/silas-archive-1.png",
      "public": true,
      "sizeBytes": 1690423,
      "sha256": "5a67930a203c981ac5effc10a2c578d4db65d2506d7c6ca1c64ae9c64cc4a158"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/silas-archive-2.png",
      "public": true,
      "sizeBytes": 1635964,
      "sha256": "a43632f105800111a2b8f2a1e907b17f56dc8e628e2fb243538a7c6ee821edff"
    }
  ]
});

const merVisualRuntimePass21 = Object.freeze({
  "baseline": "25b81eaf4da00b0fff03393de9a89b6f087933e2",
  "previousRuntimeSha256": "951c7c4bb406ae355d6359390303fbd045a70aa6e0de90c73c8077c4dd946c8e",
  "currentRuntimeSha256": "d69f32eb9f008c2f0055da4e2288e8715904bcc792e78d145cb7d1a3d6ea07e7",
  "previousRevision": "0.10.18",
  "currentRevision": "0.10.19",
  "previousFiles": 273,
  "currentFiles": 283,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 604154,
        "sha256": "6a87f2107f1e5eecbd6745db7090471e933070bb928e293cd7b3040cd8876945",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 633155,
        "sha256": "ee6a51b29f33a890e41214745a5e3c653297efdf67d72e9f581d5a1ba4ed1e88",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.18, chronologie de l’expédition et archives animées\",\n",
        [
          121,
          246
        ],
        "    \"pngFiles\": 253,\n",
        [
          267,
          326
        ],
        "    \"bytes\": 506000188,\n",
        [
          350,
          394
        ],
        "      \"corpses\": 1,\n      \"creatures\": 2,\n",
        [
          436,
          493
        ],
        "      \"effects\": 6,\n",
        [
          514,
          736
        ],
        "    \"newContinuationPng\": 134,\n    \"newThisPassPng\": 10\n",
        [
          850,
          2166
        ],
        "    \"runtimeWorldMappings\": 226,\n",
        [
          2199,
          2230
        ],
        "    \"galleryAssets\": 253,\n",
        [
          2256,
          2685
        ],
        "    \"version\": \"0.10.18\",\n    \"stage\": \"scoped-incident-log-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_18.json\",\n",
        [
          2853,
          2951
        ],
        "    \"Prior refused adult, plasma and compact-flamethrower generation requests were not retried in this edition; native adult/plasma presentation and existing flame PNG remain.\",\n",
        [
          3167,
          4760
        ],
        "    \"253 PNGs (226 world mappings, 27 interface illustrations). Archive poses are interpretations. The full novel, continuous browser campaign and complete action cycles remain open.\"\n",
        [
          4934,
          588972
        ],
        [
          617410,
          632665
        ],
        [
          633149,
          633155
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "612ca6665c582767b0de91f32cc8fbcb743a05a2906209a81760c9af8b4c4b92",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "4bda41a09d7b9486b2375a201c109492354265cb788d14db2441fac58de07027",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.18</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "74a29de37e4d2239040cd2eb17c1d5d111ef4ff58171cd0dbc0695b17cae2079",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "513b7ca7425d20d2eba67e2994e7346ccfcd0cd56a42ee2855bc9fbd8452e1de",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.18 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 118444,
        "sha256": "f3c29413db6d9e5561218daaffaf0cc0c4f027c9ced5501abe53059a68846b2f",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 125642,
        "sha256": "66d2e8a9164b56fbb11c4c47592bb75739c4001d8138078d1b9054c4531093cb",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 253,\n",
        [
          315,
          34241
        ],
        [
          35642,
          36356
        ],
        [
          39222,
          77954
        ],
        [
          80885,
          125642
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 70598,
        "sha256": "3c3205d2ef1f1b4b42c2654df349a516e0e5cdf841b98eeb8cddf4c59d03cd1c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 76202,
        "sha256": "10ec8666333fe5f30e1ed2fbce5ea62e5de3c98a2c0bede6690ca833aa72e1cb",
        "public": true
      },
      "inverse": [
        [
          0,
          35708
        ],
        [
          37468,
          37498
        ],
        "    // captureAdult is a simulation role for the same adult morphology, not a\n    // separate species. Never mutate the kind or reuse a living pose for death.\n    const png = asset('creatures', e.kind === 'captureAdult' ? 'adult' : e.kind, e.facing || 1);\n",
        [
          37918,
          40855
        ],
        [
          43304,
          43651
        ],
        "      const { phase } = g.hazardStatus(hazard);\n",
        [
          43798,
          44260
        ],
        "    for (const a of this.game.rs.acid) if (a.time > 0) {\n      const png = asset('effects', 'acid'), ground = png && localPoint(png, 'groundAnchor');\n      if (!ground) continue;\n      const q = this.pos(a.x, this.game.zFor(a));\n      atWorld(this, png, { x: q.x - ground.x * this.unit, y: q.y - ground.y * this.unit });\n    }\n",
        [
          44329,
          61459
        ],
        "    const png = asset('corpses', e.kind, e.facing || 1);\n    if (!png || !atWorld(this, png, this.pos(e.x, this.game.zFor(e)), this.unit)) return fallback('corpse', this, arguments);\n",
        [
          63032,
          76202
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/corpses/adult.png",
      "public": true,
      "sizeBytes": 1809146,
      "sha256": "c2b3788b2015d88a4d69a337f9bec0c0631a3722e328244903cc49ba658112e2"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/corpses/queen.png",
      "public": true,
      "sizeBytes": 1429172,
      "sha256": "0fcfc762b71a2df004f80612fd0fd0bd4958978e2f1361ff4f60df7c5b983a79"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/adult-step-1.png",
      "public": true,
      "sizeBytes": 1976017,
      "sha256": "1445f5efa94179ad816faa928f3a579c010f7a607704d14477071945e16cfc46"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/adult.png",
      "public": true,
      "sizeBytes": 1801730,
      "sha256": "c791a14045116531425d270c3edd61384b063d82a0bddf4e23195e9397ecb65f"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/queen-step-1.png",
      "public": true,
      "sizeBytes": 2243014,
      "sha256": "ede2ee8373c54c2436b2287daf0ca3d9bc411796996c874ace90b26e7d643844"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/queen-step-2.png",
      "public": true,
      "sizeBytes": 2171398,
      "sha256": "f2b2cf725e9a6152dad6d40fa0bf84b785761585e532d7675ad1c8a2f4df02bf"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/acid-fade.png",
      "public": true,
      "sizeBytes": 1998031,
      "sha256": "9f0d9954ecca78ef7a754c9fd36f587702fcf17bf2ec14f58a3704b9fb4837a5"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/acid-rise.png",
      "public": true,
      "sizeBytes": 641654,
      "sha256": "835b1baedaa8c740105aee74eaded4e445d067e06bd6015cb8d4782625c375f1"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/spark-fade.png",
      "public": true,
      "sizeBytes": 157389,
      "sha256": "12bc124800e7284abdd8770dc2ca663bcbbca345d1b31b94fd2af56e9b083ede"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/spark-rise.png",
      "public": true,
      "sizeBytes": 1057160,
      "sha256": "5609bb4c48e32618de4238d671839514b9735789292eff74809933882b22ab97"
    }
  ]
});

const merVisualRuntimePass22 = Object.freeze({
  "baseline": "780e8df9415522a14d7917710eb7aa5dcf9be6f0",
  "previousRuntimeSha256": "d69f32eb9f008c2f0055da4e2288e8715904bcc792e78d145cb7d1a3d6ea07e7",
  "currentRuntimeSha256": "ef18367fccfc5c8e1c6eaa1194cbfae8bd3542b0d5b37ddb47d206ecb59a8d32",
  "previousRevision": "0.10.19",
  "currentRevision": "0.10.19",
  "previousFiles": 283,
  "currentFiles": 283,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 76202,
        "sha256": "10ec8666333fe5f30e1ed2fbce5ea62e5de3c98a2c0bede6690ca833aa72e1cb",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 78844,
        "sha256": "b1daa16b0fbeb12bfdbaf30dcb67a4e2f0eafc276fe1cfafecd99f1d18ad5acf",
        "public": true
      },
      "inverse": [
        [
          0,
          31235
        ],
        [
          33851,
          33881
        ],
        [
          33907,
          78844
        ]
      ]
    }
  ],
  "added": []
});

const merVisualRuntimePass23 = Object.freeze({
  "baseline": "41a1f07184c3d79f42addbb9c81969a4e33b39ed",
  "previousRuntimeSha256": "ef18367fccfc5c8e1c6eaa1194cbfae8bd3542b0d5b37ddb47d206ecb59a8d32",
  "currentRuntimeSha256": "d7bed2311cf8a27fd0041b5a8fbafb7015ec560e846be078369c1cc4541ba5b2",
  "previousRevision": "0.10.19",
  "currentRevision": "0.10.20",
  "previousFiles": 283,
  "currentFiles": 292,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 633155,
        "sha256": "ee6a51b29f33a890e41214745a5e3c653297efdf67d72e9f581d5a1ba4ed1e88",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 656829,
        "sha256": "a7b75453a03cb0256d92cd6a8e09ef58997f927e366c58e0e601819e887acd07",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.19, créatures et effets de terrain\",\n",
        [
          109,
          234
        ],
        "    \"pngFiles\": 263,\n",
        [
          255,
          314
        ],
        "    \"bytes\": 521284899,\n",
        [
          338,
          358
        ],
        "      \"characters\": 62,\n",
        [
          382,
          481
        ],
        "      \"effects\": 10,\n",
        [
          502,
          724
        ],
        "    \"newContinuationPng\": 144,\n    \"newThisPassPng\": 10,\n    \"reusedProjectPng\": 1,\n",
        [
          807,
          1999
        ],
        "    \"additionalCharacterPoses\": 45,\n",
        [
          2035,
          2153
        ],
        "    \"runtimeWorldMappings\": 236,\n",
        [
          2186,
          2217
        ],
        "    \"galleryAssets\": 263,\n",
        [
          2243,
          2480
        ],
        "    \"roomsWithPngFloor\": 50\n",
        [
          2572,
          2736
        ],
        "    \"version\": \"0.10.19\",\n    \"stage\": \"scoped-creature-and-environment-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_19.json\",\n",
        [
          2897,
          2995
        ],
        "    \"Historical refusals are retained in the original receipts. This edition uses a byte-for-byte adult reference from Fleuve de la douleur, with its provenance recorded separately. Refused images are not counted.\",\n",
        [
          3152,
          4745
        ],
        "    \"263 PNGs (236 world mappings, 27 interface illustrations). Complete creature animation, a continuous browser campaign and a full comparison with the novel remain open.\"\n",
        [
          4919,
          617395
        ],
        [
          640588,
          656327
        ],
        [
          656823,
          656829
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "4bda41a09d7b9486b2375a201c109492354265cb788d14db2441fac58de07027",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "7e94048190db4e7c878279fdc1f39bbcb2463d1d7deec127a933894e1dd2f0a4",
        "public": true
      },
      "inverse": [
        [
          0,
          5264
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.19</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          6018,
          7923
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "513b7ca7425d20d2eba67e2994e7346ccfcd0cd56a42ee2855bc9fbd8452e1de",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "604564beb0af9fd73b8fa05c179fbe9133bd2c0437d308f08ef3f1e28c32be86",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.19 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 125642,
        "sha256": "66d2e8a9164b56fbb11c4c47592bb75739c4001d8138078d1b9054c4531093cb",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 130168,
        "sha256": "d40c133954edca49d0afa97ad0992fe796f8259f03375c9e4d681ed585ec4d6f",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 263,\n",
        [
          315,
          33891
        ],
        [
          34401,
          81405
        ],
        [
          85421,
          130168
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 12628,
        "sha256": "f5e12a8b91479e63409f2f3829aed313cb6f56da0c6b0afe499cabc5ee26a0ab",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 13575,
        "sha256": "38bd9b782f1fa58138a36180ae5a38846adb10719427f5e2fcce39d1ad604a79",
        "public": true
      },
      "inverse": [
        [
          0,
          12628
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 78844,
        "sha256": "b1daa16b0fbeb12bfdbaf30dcb67a4e2f0eafc276fe1cfafecd99f1d18ad5acf",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 83436,
        "sha256": "adae5bb60b42bba228322e826e54609fff625bf39555e99345801bce1ad7be78",
        "public": true
      },
      "inverse": [
        [
          0,
          15015
        ],
        [
          15160,
          23730
        ],
        [
          24628,
          24758
        ],
        [
          25111,
          26079
        ],
        "        const png = id && asset('effects', id);\n",
        [
          26079,
          26294
        ],
        "        if (!(id === 'flame' && png && emission(this, png, { x, y }, target, true))) {\n",
        [
          26463,
          26576
        ],
        "          if (!(id === 'muzzle' && png && emission(this, png, { x, y }, target))) {\n",
        [
          26746,
          27009
        ],
        "        const png = id && asset('effects', id), impact = png && localPoint(png, 'impactAnchor');\n        if (!impact || !atWorld(this, png, { x: a.x - impact.x * this.unit, y: a.y - (60 + impact.y) * this.unit })) {\n",
        [
          27220,
          35362
        ],
        [
          37725,
          40049
        ],
        [
          40100,
          44035
        ],
        [
          44759,
          45649
        ],
        "      const foam = asset('effects', 'foam'), ground = foam && localPoint(foam, 'groundAnchor');\n      const drawn = ground && atWorld(this, foam, { x: q.x - ground.x * s, y: q.y - ground.y * s }, s);\n",
        [
          45741,
          45994
        ],
        "    }\n",
        [
          46025,
          48063
        ],
        [
          48356,
          48566
        ],
        "    const draw = png => {\n      const point = png && localPoint(png, anchor);\n      if (!point) return false;\n      const u = renderer.unit;\n      return atWorld(renderer, png, { x: q.x - point.x * u, y: q.y - point.y * u });\n    };\n",
        [
          48566,
          48648
        ],
        "      if (!draw(asset('effects', frame)) && frame !== base) draw(asset('effects', base));\n",
        [
          48704,
          83436
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/worker.png",
      "public": true,
      "sizeBytes": 1702369,
      "sha256": "6ede7ce167833e57b0567fd17b6724c6e01c966a74f533aa106e82f19d76cc2e"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/flame-fade.png",
      "public": true,
      "sizeBytes": 222719,
      "sha256": "a82ba41e9009e83d2378d73ed7ea41fd0d5738572689bf611129794f81dfecfa"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/flame-rise.png",
      "public": true,
      "sizeBytes": 171219,
      "sha256": "ba39e1541334738ff0eb5d1152178d40fd08dabf1c495f4bffd0350ae26cea77"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/foam-fade.png",
      "public": true,
      "sizeBytes": 813405,
      "sha256": "27bf14c5c94049e3864b1377ba10cd5c113b565a81ffd7672cd93d32da69df3c"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/foam-rise.png",
      "public": true,
      "sizeBytes": 391512,
      "sha256": "0b3fd0331d6e806a218a0385499ac25c5398f2909290750477b36eb629481f10"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/impact-fade.png",
      "public": true,
      "sizeBytes": 782587,
      "sha256": "05b31eb15c00f3e036e8d10cf92c51c24830458f83ec3901d570422b3b114d68"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/impact-rise.png",
      "public": true,
      "sizeBytes": 714191,
      "sha256": "faaadcac9ba1654bae2803eff6ed40e71a7d4b1027f2ee4d875ad3dfcb8d48d3"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/muzzle-fade.png",
      "public": true,
      "sizeBytes": 188718,
      "sha256": "26b43f59480b0b37da777e1b7ba003ab142a15aec2298eb3f86a6182bc61851d"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/effects/muzzle-rise.png",
      "public": true,
      "sizeBytes": 92245,
      "sha256": "a1ac91f6158dc75865783ee18b794a62e738f8297d710a9e920ecbc04ba3abc0"
    }
  ]
});

const merVisualRuntimePass24 = Object.freeze({
  "baseline": "305503edb82039d5a943f4e13918205e30092c62",
  "previousRuntimeSha256": "d7bed2311cf8a27fd0041b5a8fbafb7015ec560e846be078369c1cc4541ba5b2",
  "currentRuntimeSha256": "4503a4b92ce883bc2782cde1588296394604eb754c58e45885f3b937207b6046",
  "previousRevision": "0.10.20",
  "currentRevision": "0.10.21",
  "previousFiles": 292,
  "currentFiles": 294,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 656829,
        "sha256": "a7b75453a03cb0256d92cd6a8e09ef58997f927e366c58e0e601819e887acd07",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 662633,
        "sha256": "4b3639b74cedfeef7dbd16419865023e54fb510443bfd0fee19cfff34f648d55",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.20, effets transitoires\",\n",
        [
          117,
          242
        ],
        "    \"pngFiles\": 272,\n",
        [
          263,
          322
        ],
        "    \"bytes\": 526363864,\n",
        [
          346,
          432
        ],
        "      \"decor\": 73,\n",
        [
          451,
          510
        ],
        "      \"equipment\": 26,\n",
        [
          533,
          732
        ],
        "    \"newContinuationPng\": 153,\n    \"newThisPassPng\": 9,\n",
        [
          788,
          815
        ],
        "    \"generatedThisPassPng\": 9\n",
        [
          845,
          2161
        ],
        "    \"runtimeWorldMappings\": 245,\n    \"interfaceOnlyAssets\": 27,\n    \"galleryAssets\": 272,\n    \"decorSprites\": 73,\n",
        [
          2275,
          2744
        ],
        "    \"version\": \"0.10.20\",\n    \"stage\": \"scoped-transient-effects-browser-verification\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_20.json\",\n",
        [
          2894,
          4742
        ],
        "    \"272 PNGs (245 world mappings, 27 interface illustrations). Complete creature animation, a continuous browser campaign and a full comparison with the novel remain open.\"\n",
        [
          4904,
          640573
        ],
        [
          645903,
          662138
        ],
        [
          662627,
          662633
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 7923,
        "sha256": "7e94048190db4e7c878279fdc1f39bbcb2463d1d7deec127a933894e1dd2f0a4",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 9069,
        "sha256": "c582ae340332aeeb19718c1e64870358735e4f49d538d16b366e7322b62ed8cb",
        "public": true
      },
      "inverse": [
        [
          0,
          5132
        ],
        [
          6163,
          6295
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.20</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. La collection réunit les dessins disponibles pour cette campagne.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          7097,
          7982
        ],
        "<footer><p>Adaptation non officielle du roman de James A. Moore. Illustrations générées pour ce projet ; fidélité 1:1 non certifiée. Les poses présentées sont des dessins individuels, pas des cycles complets d’animation.</p><p>Les dimensions indiquées sont celles du PNG original. Certains états conservent le dessin natif du jeu. Les variantes médicales sont propres au Carlyle ; la reine et le lance-flammes complètent les dessins disponibles. Les détails non décrits dans les sources restent des adaptations.</p></footer>\n<dialog id=\"detail\" aria-labelledby=\"detail-title\"><div class=\"modal-head\"><h2 id=\"detail-title\"></h2><button class=\"close\" type=\"button\" id=\"close\" aria-label=\"Fermer l’aperçu\">Fermer ×</button></div><div class=\"stage\"><img id=\"detail-image\" alt=\"\"></div><div class=\"modal-foot\"><span id=\"detail-meta\"></span><a id=\"detail-download\" download>Télécharger le PNG</a></div></dialog>\n",
        [
          8977,
          9069
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "604564beb0af9fd73b8fa05c179fbe9133bd2c0437d308f08ef3f1e28c32be86",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "b6a68b04edc974185fbcb36d37c063d04b58a52638f7b35696af996103eb1529",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.20 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7218
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 130168,
        "sha256": "d40c133954edca49d0afa97ad0992fe796f8259f03375c9e4d681ed585ec4d6f",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 131224,
        "sha256": "d25b2027ce1008ca977bb1755ca0ba731a23aa0534c94caafc9bd4bb533d600f",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 272,\n",
        [
          315,
          68440
        ],
        [
          68970,
          96796
        ],
        [
          97322,
          131224
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 13575,
        "sha256": "38bd9b782f1fa58138a36180ae5a38846adb10719427f5e2fcce39d1ad604a79",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 15213,
        "sha256": "4f21f46d62fb23138ef10925d238fba02926e7638e97e607f7da4aebe45cc12e",
        "public": true
      },
      "inverse": [
        [
          0,
          8623
        ],
        [
          8700,
          13652
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 52577,
        "sha256": "cddf6ce788a59ab204d4b58c2ed5676cd6d009df4218c7e2deaf3eab4d0780b4",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 53075,
        "sha256": "1d4d4b2382f7a0f0897fe970abf0a0b27fbbec7db5b155faf015fe69e00a35d5",
        "public": true
      },
      "inverse": [
        [
          0,
          28947
        ],
        [
          29183,
          29576
        ],
        "      if (!entry?.mapNoteOnly || !entry.sceneScope.includes(game.room.id)) continue;\n",
        [
          29873,
          30213
        ],
        "        illustrate(body, 'decor', id);\n",
        [
          30302,
          53075
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 6142,
        "sha256": "5b65df7ada44a07400d8576ed758fc46b1bfe45e9256289ab45b74ed71bad5e6",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 8347,
        "sha256": "9675af2de3dd8e4062ec2aedca5f239544dff110584b136adff587e895dc4fcb",
        "public": true
      },
      "inverse": [
        [
          0,
          1092
        ],
        [
          1144,
          2364
        ],
        [
          4891,
          5646
        ],
        "      $('detail-title').textContent = item.title;\n      $('detail-image').src = item.entry.src;\n      $('detail-image').alt = item.title;\n      $('detail-meta').textContent = (labels[item.group] || item.group) + ' · ' + item.entry.width + ' × ' + item.entry.height + ' px';\n      $('detail-download').href = item.entry.src;\n      $('detail-download').download = item.group + '-' + item.id + '.png';\n",
        [
          5673,
          8347
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 83436,
        "sha256": "adae5bb60b42bba228322e826e54609fff625bf39555e99345801bce1ad7be78",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 85367,
        "sha256": "62bdf3814a985cd27980e7c23eb88e0da5c8d997960b3b06ed73584940179d51",
        "public": true
      },
      "inverse": [
        [
          0,
          24405
        ],
        [
          24445,
          24576
        ],
        "    return remaining > .65 ? base + '-rise' : remaining > .36 ? base : base + '-fade';\n",
        [
          25545,
          26228
        ],
        "      e.ttl -= dt;\n",
        [
          26421,
          27057
        ],
        "        const id = e.weapon === 'flame' ? 'flame' : ['pistol', 'pulse', 'ally'].includes(e.weapon) ? 'muzzle' : null;\n",
        [
          27057,
          72850
        ],
        "    // This source depicts an empty support. Until the real allocation is\n    // claimed, keep the native rack with both available weapon silhouettes.\n    if (!this.game.state.armory.claimed) return fallback('armoryRack', this, arguments);\n    const png = asset('equipment', 'armory-rack');\n",
        [
          73432,
          73494
        ],
        "    const q = this.pos(a.x, a.bodyZ), at = this.pos(a.x, this.game.zFor(a));\n",
        [
          73895,
          73975
        ],
        "    this.text(this.game.state.armory.claimed ? 'ALLOCATION RETIRÉE' : 'DOTATION · IMPULSIONS / PLASMA', q.x, q.y - 159 * this.unit, 10 * this.unit, '#d9c295', 'center');\n",
        [
          74485,
          85367
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/audio-tranquillizer.png",
      "public": true,
      "sizeBytes": 2222796,
      "sha256": "73a36f7cbc823685cac8084a7f6ac71e524aeb7ec2764b051801f3292ec137c5"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/equipment/armory-rack-stocked.png",
      "public": true,
      "sizeBytes": 2063401,
      "sha256": "4deee77c26a313bfacad7222d968b3c5eccd9733f7718261fe5bbfa85e6a98f4"
    }
  ]
});

const merVisualRuntimePass26 = Object.freeze({
  "baseline": "0d37f37fe72997dc2fb9bad21cce218146956715",
  "previousRuntimeSha256": "4503a4b92ce883bc2782cde1588296394604eb754c58e45885f3b937207b6046",
  "currentRuntimeSha256": "a18db469a934300980d5e71f3b26baa8c37ae3dec5364f49b72472b78e5a9792",
  "previousRevision": "0.10.21",
  "currentRevision": "0.10.22",
  "previousFiles": 294,
  "currentFiles": 297,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 662633,
        "sha256": "4b3639b74cedfeef7dbd16419865023e54fb510443bfd0fee19cfff34f648d55",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 669384,
        "sha256": "99bae3ff0746ee83b367d6722e39d0d2d93637501585fd2e93531968f14801db",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.21, réserves et variante audio\",\n  \"date\": \"2026-12-14\",\n",
        [
          141,
          242
        ],
        "    \"pngFiles\": 274,\n",
        [
          263,
          322
        ],
        "    \"bytes\": 530650061,\n",
        [
          346,
          432
        ],
        "      \"decor\": 74,\n",
        [
          451,
          732
        ],
        "    \"newContinuationPng\": 155,\n",
        [
          763,
          2161
        ],
        "    \"runtimeWorldMappings\": 246,\n",
        [
          2194,
          2225
        ],
        "    \"galleryAssets\": 274,\n    \"decorSprites\": 74,\n",
        [
          2275,
          2744
        ],
        "    \"version\": \"0.10.21\",\n    \"stage\": \"scoped-stock-map-and-effect-review\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_21.json\",\n",
        [
          2897,
          4745
        ],
        "    \"274 PNGs (246 world mappings, 28 interface illustrations). Complete creature animation, a manual campaign and a full comparison with the novel remain open.\"\n",
        [
          5078,
          646077
        ],
        [
          652176,
          668900
        ],
        [
          669378,
          669384
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 9069,
        "sha256": "c582ae340332aeeb19718c1e64870358735e4f49d538d16b366e7322b62ed8cb",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 11291,
        "sha256": "847e8bd81d377979b12159591d9220fff99f0480d5ffa72f99b53e07715560b8",
        "public": true
      },
      "inverse": [
        [
          0,
          6163
        ],
        [
          7787,
          7919
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.21</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. Ouvrez un effet ou une étagère de réserve pour comparer ses états avec les boutons ou les flèches du clavier.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          8872,
          10258
        ],
        "<dialog id=\"detail\" aria-labelledby=\"detail-title\"><div class=\"modal-head\"><h2 id=\"detail-title\" aria-live=\"polite\"></h2><button class=\"close\" type=\"button\" id=\"close\" aria-label=\"Fermer l’aperçu\">Fermer ×</button></div><div class=\"stage\"><img id=\"detail-image\" alt=\"\"></div><div class=\"states\" id=\"states\" role=\"group\" aria-label=\"États du dessin\" hidden></div><div class=\"modal-foot\"><span id=\"detail-meta\"></span><a id=\"detail-download\" download>Télécharger le PNG</a></div></dialog>\n",
        [
          11199,
          11291
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7218,
        "sha256": "b6a68b04edc974185fbcb36d37c063d04b58a52638f7b35696af996103eb1529",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7262,
        "sha256": "da803a6020dc98ea44d26a783087fbded7ee0aad72c8fb21676ffafb0a6bd431",
        "public": true
      },
      "inverse": [
        [
          0,
          6574
        ],
        "<script src=\"../sea-of-sorrows/src/data.js\"></script><script src=\"../sea-of-sorrows/src/core.js\"></script><script src=\"../sea-of-sorrows/src/render.js\"></script><script src=\"../sea-of-sorrows/src/world-art.js\"></script><script src=\"../sea-of-sorrows/src/tactics-art.js\"></script><script src=\"../sea-of-sorrows/src/controls.js\"></script><script src=\"../sea-of-sorrows/src/support.js\"></script><script src=\"../sea-of-sorrows/src/soundscape.js\"></script><script src=\"src/art-pack.js\"></script><script src=\"src/png-renderer.js\"></script><script src=\"src/equipment-ui.js\"></script><script src=\"../sea-of-sorrows/src/main.js\"></script></body></html>\n"
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 131224,
        "sha256": "d25b2027ce1008ca977bb1755ca0ba731a23aa0534c94caafc9bd4bb533d600f",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 132530,
        "sha256": "abf3e76247c3550b0f011a1da95277b2a97337b7a473ffe9aa20f921f6449a2a",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 274,\n",
        [
          315,
          68970
        ],
        [
          70276,
          132530
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 53075,
        "sha256": "1d4d4b2382f7a0f0897fe970abf0a0b27fbbec7db5b155faf015fe69e00a35d5",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 53364,
        "sha256": "62602f5240b3809889fef7a5aeebbd7df96abda9e9e51121d90c0659fc2a41d6",
        "public": true
      },
      "inverse": [
        [
          0,
          42960
        ],
        "        element('p', '', description + ' Vue interprétée, hors échelle.'), bar);\n",
        [
          43333,
          53364
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 8347,
        "sha256": "9675af2de3dd8e4062ec2aedca5f239544dff110584b136adff587e895dc4fcb",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 12696,
        "sha256": "d7783977367646d0b7938e376b6d7f0bcfd2e689e89e706a7be4b7dbbea2959b",
        "public": true
      },
      "inverse": [
        [
          0,
          54
        ],
        "    characters: 'Personnages', decor: 'Décors', obstacles: 'Obstacles',\n",
        [
          155,
          1313
        ],
        "    filter: 'Masque respiratoire', medkit: 'Trousse de terrain', radio: 'Radio de liaison',\n",
        [
          1430,
          2417
        ],
        "  // Compare only complete families present in the filtered public pack. Cards,\n  // search results and downloads continue to refer to individual source PNGs.\n",
        [
          2565,
          2595
        ],
        [
          2724,
          2806
        ],
        [
          4243,
          4665
        ],
        [
          6913,
          6946
        ],
        [
          6959,
          6980
        ],
        "    if (!states) return;\n    states.hidden = true;\n    states.replaceChildren();\n    let ids, captions;\n    if (item.group === 'effects') {\n      const base = item.id.replace(/-(rise|fade)$/, '');\n      ids = [base + '-rise', base, base + '-fade'];\n      captions = ['Début', 'Maximum', 'Fin'];\n    } else if (item.group === 'equipment' && ['armory-rack-stocked', 'armory-rack'].includes(item.id)) {\n      ids = ['armory-rack-stocked', 'armory-rack'];\n      captions = ['Mallettes', 'Vide'];\n    } else return;\n    const series = ids.map(id => byKey.get(item.group + '/' + id));\n    if (!series.every(Boolean)) return;\n    let selected = series.indexOf(item);\n    const buttons = series.map((member, index) => {\n",
        [
          7191,
          7276
        ],
        "      button.textContent = captions[index];\n      button.setAttribute('aria-pressed', String(index === selected));\n      button.addEventListener('click', () => {\n        buttons[selected].setAttribute('aria-pressed', 'false');\n        selected = index;\n        button.setAttribute('aria-pressed', 'true');\n        showState(member);\n      });\n",
        [
          7425,
          7454
        ],
        "    states.append(...buttons);\n",
        [
          7493,
          7520
        ],
        [
          8102,
          8154
        ],
        "    if (!states || states.hidden || event.altKey || event.ctrlKey || event.metaKey) return;\n    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;\n    if (!direction) return;\n",
        [
          8592,
          8620
        ],
        "    const buttons = Array.from(states.children);\n    const index = buttons.findIndex(btn => btn.getAttribute('aria-pressed') === 'true');\n    const next = buttons[(index + direction + buttons.length) % buttons.length];\n    next.click();\n    next.focus();\n",
        [
          8698,
          9389
        ],
        [
          9742,
          10510
        ],
        "    return { ...item, card, search: normalize(item.title + ' ' + item.id + ' ' + item.group + ' ' + labels[item.group]) };\n",
        [
          10643,
          10810
        ],
        "      const visible = (category === 'all' || category === item.group) && (!query || item.search.includes(query));\n",
        [
          10968,
          11255
        ],
        "  for (const group of ['all', ...new Set(entries.map(item => item.group))]) {\n",
        [
          11391,
          12486
        ],
        "  dialog.addEventListener('close', () => { $('detail-image').removeAttribute('src'); opener?.focus(); });\n",
        [
          12663,
          12696
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 85367,
        "sha256": "62bdf3814a985cd27980e7c23eb88e0da5c8d997960b3b06ed73584940179d51",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 87727,
        "sha256": "3bdc80d5ce47341765d6dd03f1e2b14cabde7702da558ffe7ddcb8a9582d2593",
        "public": true
      },
      "inverse": [
        [
          0,
          31052
        ],
        [
          33004,
          33037
        ],
        [
          33429,
          86844
        ],
        "    version: 1, chassisState, machineFor,\n",
        [
          86902,
          87727
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/excavator-curl.png",
      "public": true,
      "sizeBytes": 2294535,
      "sha256": "01c117fe808b1be91f0d64bc532c19bbad2f89f50cfe5cd12259f2866144b6ad"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/decor/excavator-lower.png",
      "public": true,
      "sizeBytes": 2203495,
      "sha256": "166ef3a5297c370efdbc2a953685551842ac9632edafcdff8a8aeed013a27765"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/site-feedback.js",
      "public": true,
      "sizeBytes": 3806,
      "sha256": "39d0888365bbc782c4aeed1a24deb41e0b19751ba6104668b1c0fc78dd2f89aa"
    }
  ]
});

const merVisualRuntimePass27 = Object.freeze({
  "baseline": "f00403fbb2a1fa42fbca68bd60bc02da033062d9",
  "previousRuntimeSha256": "a18db469a934300980d5e71f3b26baa8c37ae3dec5364f49b72472b78e5a9792",
  "currentRuntimeSha256": "ad1013e2a39c0443c4e5bfdddc6b66a058d17e37dbaf7231273f82373ebb8ee4",
  "previousRevision": "0.10.22",
  "currentRevision": "0.10.23",
  "previousFiles": 297,
  "currentFiles": 308,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 669384,
        "sha256": "99bae3ff0746ee83b367d6722e39d0d2d93637501585fd2e93531968f14801db",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 702332,
        "sha256": "60a54b9cc4de34195207a1f56d8a90f435cfae3fcab4ac2a2f79c07f68c475ee",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.22, fouilles et galerie animée\",\n",
        [
          115,
          240
        ],
        "    \"pngFiles\": 276,\n",
        [
          261,
          320
        ],
        "    \"bytes\": 535148091,\n",
        [
          344,
          408
        ],
        "      \"creatures\": 6,\n",
        [
          431,
          731
        ],
        "    \"newContinuationPng\": 157,\n    \"newThisPassPng\": 2,\n",
        [
          788,
          815
        ],
        "    \"generatedThisPassPng\": 2\n",
        [
          846,
          2162
        ],
        "    \"runtimeWorldMappings\": 248,\n",
        [
          2195,
          2226
        ],
        "    \"galleryAssets\": 276,\n",
        [
          2252,
          2745
        ],
        "    \"version\": \"0.10.22\",\n    \"stage\": \"scoped-excavator-gallery-and-feedback\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_22.json\",\n",
        [
          2899,
          4747
        ],
        "    \"276 PNGs (248 world mappings, 28 interface illustrations). Complete creature animation, a manual campaign and a full comparison with the novel remain open.\",\n",
        [
          4954,
          652222
        ],
        [
          684643,
          701845
        ],
        [
          702326,
          702332
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 11291,
        "sha256": "847e8bd81d377979b12159591d9220fff99f0480d5ffa72f99b53e07715560b8",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 13207,
        "sha256": "6caa0db981c62a007483fd7041dc9ff118c18cb89c2f8bd5fbce812f88444b6b",
        "public": true
      },
      "inverse": [
        [
          0,
          7787
        ],
        [
          9325,
          9457
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.22</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. Filtrez les séries animées pour explorer les gestes, les effets et l’excavateur. Dans l’aperçu, utilisez les flèches pour avancer image par image ou la touche K pour lancer et suspendre la lecture. Avec les animations réduites, le défilement reste manuel.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          10530,
          12144
        ],
        "  <div class=\"stage\"><img id=\"detail-image\" alt=\"\"></div>\n",
        [
          12460,
          13207
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7262,
        "sha256": "da803a6020dc98ea44d26a783087fbded7ee0aad72c8fb21676ffafb0a6bd431",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7262,
        "sha256": "448589c5d8b297d47ca204c20145738794ed2ddaebea483f6e1a4819d5ca9b4c",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.21 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7262
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 132530,
        "sha256": "abf3e76247c3550b0f011a1da95277b2a97337b7a473ffe9aa20f921f6449a2a",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 140670,
        "sha256": "9caa0d633244e5f12cad411973a5b7acb753e940aaa242eb62920a78f5a4c35d",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 276,\n",
        [
          315,
          39732
        ],
        [
          47872,
          140670
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 15213,
        "sha256": "4f21f46d62fb23138ef10925d238fba02926e7638e97e607f7da4aebe45cc12e",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 15400,
        "sha256": "476991af2b853c9a617c08d51c47a26f9e81cac287b684b5fd364f33b690b980",
        "public": true
      },
      "inverse": [
        [
          0,
          12706
        ],
        [
          12966,
          13637
        ],
        " #hud #pauseBtn{flex-grow:0;font-size:0}\n #hud #pauseBtn::before{content:\"\";display:inline-block;width:4px;height:12px;border-inline:3px solid currentColor}\n",
        [
          13666,
          13785
        ],
        "/* Short landscape windows: reserve the two control strips and the save\n   status first. The canvas takes the space actually left by the objective. */\n@media(orientation:landscape) and (max-height:460px){\n #viewport{min-height:0}\n #hud{height:54px;padding:3px 8px;gap:5px}\n",
        [
          13981,
          14362
        ],
        " #hud #pauseBtn{min-width:30px;font-size:0}\n #hud #pauseBtn::before{content:\"\";display:inline-block;width:4px;height:12px;border-inline:3px solid currentColor}\n",
        [
          14614,
          14875
        ],
        "@media(orientation:landscape) and (max-height:460px) and (max-width:800px){\n",
        [
          14991,
          15400
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 12696,
        "sha256": "d7783977367646d0b7938e376b6d7f0bcfd2e689e89e706a7be4b7dbbea2959b",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 18249,
        "sha256": "e27250f5edcb1c18a51936b0245da71b892b3b3204b42862e0e99cc091f11852",
        "public": true
      },
      "inverse": [
        [
          0,
          4201
        ],
        [
          7722,
          7841
        ],
        [
          7908,
          8460
        ],
        "      !current.ready ? 'Chargement…' : timer === null ? 'Lire' : 'Pause';\n",
        [
          8616,
          9114
        ],
        "    current.index = (index + current.frames.length) % current.frames.length;\n",
        [
          9270,
          9496
        ],
        [
          9609,
          9771
        ],
        [
          9851,
          10673
        ],
        [
          10799,
          10975
        ],
        "  }\n  function compareStates(item) {\n    reset();\n    showState(item);\n    const sequence = series.get(item);\n    if (!states || !sequence) return;\n    current = { ...sequence, index: sequence.frames.indexOf(item) };\n    current.buttons = current.captions.map((caption, index) => {\n",
        [
          11391,
          11512
        ],
        [
          11666,
          11718
        ],
        "      button.addEventListener('click', () => select(index));\n",
        [
          11775,
          11804
        ],
        "    states.append(...current.buttons);\n",
        [
          11852,
          11879
        ],
        "    select(current.index);\n",
        [
          11898,
          11985
        ],
        [
          13021,
          13541
        ],
        "    if (!current || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;\n",
        [
          13690,
          14989
        ],
        "      badge.textContent = '▶ ' + series.get(item).frames.length + ' images';\n",
        [
          15179,
          18249
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 87727,
        "sha256": "3bdc80d5ce47341765d6dd03f1e2b14cabde7702da558ffe7ddcb8a9582d2593",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 90464,
        "sha256": "21b19caa1db1296eb0354b042a437c5289e1fcc1533796b73c4088d1dfa7c46f",
        "public": true
      },
      "inverse": [
        [
          0,
          36099
        ],
        [
          36124,
          36395
        ],
        "      const key = group + '/' + id.replace(/-step-\\d+$/, '');\n",
        [
          36575,
          36644
        ],
        "    }\n  }\n  // The largest crop at the front of the room determines a common scale\n  // for the whole portrait stage, including the fallback vector bodies.\n",
        [
          37109,
          37180
        ],
        [
          37386,
          37475
        ],
        [
          37507,
          37643
        ],
        "    if (widest) this.unit = Math.min(this.unit, (this.W - 24) / widest);\n",
        [
          37795,
          38115
        ],
        [
          38135,
          38547
        ],
        "      // Ease the constraint out as a body moves beyond half a screen.\n",
        [
          38696,
          38794
        ],
        "      const span = radius * r.unit * depth + 10 - Math.max(0, distance - width / 2) * 5;\n",
        [
          38930,
          46767
        ],
        [
          47427,
          47477
        ],
        "    const game = renderer.game;\n    if (renderer.reduced || actor.mode === 'stunned' || actor.foam >= .95 ||\n        game.state.failed || !['adult', 'queen'].includes(kind)) {\n",
        [
          47640,
          47690
        ],
        "    if (kind === 'queen') {\n      // The queen is stationary. She braces and raises her head as she\n      // notices the group. The original timer determines her return to rest.\n      const action = actor.attack;\n      if (action?.duration > 0) {\n        const fraction = 1 - action.remaining / action.duration;\n        return fraction < .18 || fraction > .76 ? 1 : 2;\n      }\n      return actor.cooldown <= 0 && actor.alert > .05 && actor.mode === 'hunt' ? 1 : 0;\n    }\n    if (!actor.moving || actor.attack || !finite(actor.x) || !finite(actor.z)) {\n      tracks.delete(actor);\n      return 0;\n    }\n    // Distance drives the contacts. Repainting a paused room, a save import\n    // or a transfer to another room cannot advance an actor's previous stride.\n    const last = tracks.get(actor), room = game.room.id, time = game.state.stats.time;\n    const current = { room, time, x: actor.x, z: actor.z, stride: 0 };\n    if (last && room === last.room && time >= last.time && time - last.time < .45) {\n",
        [
          49587,
          49661
        ],
        "      if (travel < 76) current.stride = (last.stride + travel) % 52;\n    }\n    tracks.set(actor, current);\n    return current.stride >= 26 ? 1 : 0;\n",
        [
          49796,
          50787
        ],
        "    const pose = base && phase && asset('creatures', kind + '-step-' + phase, facing);\n    const png = pose && pose.entry.phase === phase && pose.entry.morphology === kind ? pose : base;\n",
        [
          50847,
          50966
        ],
        "    if (png) {\n",
        [
          50982,
          51079
        ],
        "      body = atWorld(this, png, q, s);\n",
        [
          51158,
          74559
        ],
        "    const original = !e.facing && (kind === 'adult' || kind === 'queen') &&\n      this.game.rs.enemies.find(a => a.kind === e.kind && a.mode === 'dead' && a.hp === 0 &&\n        a.x === e.x && a.z === e.z);\n    const png = asset('corpses', kind, e.facing || original?.facing || 1);\n    if (!png) return fallback('corpse', this, arguments);\n    const z = this.game.zFor(e);\n    const scale = this.unit * (kind === 'adult' || kind === 'queen' ? .85 + z * .33 : 1);\n    // A grounded queen can cover the whole party even a fraction of a depth\n    // lane behind her. Fade only when her projected body crosses a party member.\n    if (kind === 'queen') {\n      const g = this.game, [left, , width] = png.entry.crop;\n      const half = width * png.scale * scale / 2;\n      const centre = e.x + (left + width / 2 - png.entry.pivot[0]) * png.flip * png.scale * scale;\n      const covered = actor => actor && g.zFor(actor) < z && Math.abs(actor.x - centre) < half + 18 * this.unit;\n      if (covered(g.p) || covered(g.state.companion)) {\n        const c = this.ctx;\n        c.save();\n        try {\n          c.globalAlpha *= .42;\n          if (atWorld(this, png, this.pos(e.x, z), scale)) return;\n        } finally { c.restore(); }\n        return fallback('corpse', this, arguments);\n      }\n    }\n    if (!atWorld(this, png, this.pos(e.x, z), scale)) return fallback('corpse', this, arguments);\n",
        [
          76325,
          90464
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/adult-fold.png",
      "public": true,
      "sizeBytes": 1664755,
      "sha256": "259aa603f50c69b76d2cb76cbda6ee9d4026689c84ff7bb9a45e18ea8249bf07"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/adult-reach.png",
      "public": true,
      "sizeBytes": 1573349,
      "sha256": "88d6b8c469bbbd6fcc08083d5ee42e7dd0864af3d66726957abbddf2d33cb6e8"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/adult-ready.png",
      "public": true,
      "sizeBytes": 1870600,
      "sha256": "62d8f2a15830b762a3871fbc1e9b442c578e9d4bfa1ce1bad931d09c2641af88"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/adult-step-2.png",
      "public": true,
      "sizeBytes": 1877062,
      "sha256": "1a20ac405a670299902673c29947b0ae4a6e23e80d275d919c32d969b670b278"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-fold.png",
      "public": true,
      "sizeBytes": 1505297,
      "sha256": "76e1f80b9150e2288ca6fb535dafa76c098b48a58675ab811ff928758fc7b40e"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-reach.png",
      "public": true,
      "sizeBytes": 1581753,
      "sha256": "5f044e0f6ede6c6393c81ddfd26aa786b663eb28108373eeda79f31e7390ee19"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-ready.png",
      "public": true,
      "sizeBytes": 1909705,
      "sha256": "4da61d77ea32e7e39de11f794d81ce065ee817d2e343c220411bec8bb6323dc5"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-step-1.png",
      "public": true,
      "sizeBytes": 1821909,
      "sha256": "7f0329545b46a6b45be2b0c64e3f29ab58093c3e98e2c70a7c0c8de8eea95cba"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/facehugger-step-2.png",
      "public": true,
      "sizeBytes": 1664483,
      "sha256": "1d1723773eb80e496bebc0f642a883d9ae3b1b336bd9c53570d2e6fb35b194c6"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/queen-fold.png",
      "public": true,
      "sizeBytes": 1774222,
      "sha256": "7ed0990002e42d72172cd41618de16fa58c38929ddc205ae85e18da5e7968900"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/creatures/queen-reach.png",
      "public": true,
      "sizeBytes": 2005793,
      "sha256": "63a6be37bc28004e531ec7768ce9fd252b9356609214a27d6343ac59f5df321e"
    }
  ]
});

const merVisualRuntimePass28 = Object.freeze({
  "baseline": "e276bc6abd28a598b2f005a534ed986200bf7e91",
  "previousRuntimeSha256": "ad1013e2a39c0443c4e5bfdddc6b66a058d17e37dbaf7231273f82373ebb8ee4",
  "currentRuntimeSha256": "440e4c0bc61c7a0fc6e06c8203f311225c318a67b4dcee9d0f6f226a777c0074",
  "previousRevision": "0.10.23",
  "currentRevision": "0.10.24",
  "previousFiles": 308,
  "currentFiles": 318,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 702332,
        "sha256": "60a54b9cc4de34195207a1f56d8a90f435cfae3fcab4ac2a2f79c07f68c475ee",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 729811,
        "sha256": "bc3d582246617c0e919c16b7141b67c9e74af75b34428db7d748dbdf5d552a9b",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.23, mouvements des créatures\",\n",
        [
          133,
          258
        ],
        "    \"pngFiles\": 287,\n",
        [
          279,
          338
        ],
        "    \"bytes\": 554397019,\n",
        [
          362,
          382
        ],
        "      \"characters\": 63,\n",
        [
          406,
          595
        ],
        "      \"organic\": 1,\n",
        [
          615,
          749
        ],
        "    \"newContinuationPng\": 168,\n    \"newThisPassPng\": 11,\n",
        [
          805,
          832
        ],
        "    \"generatedThisPassPng\": 11\n",
        [
          862,
          2024
        ],
        "    \"additionalCharacterPoses\": 46,\n",
        [
          2060,
          2178
        ],
        "    \"runtimeWorldMappings\": 259,\n",
        [
          2211,
          2242
        ],
        "    \"galleryAssets\": 287,\n",
        [
          2268,
          2761
        ],
        "    \"version\": \"0.10.23\",\n    \"stage\": \"scoped-creature-movement-and-reactions\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_23.json\",\n",
        [
          2907,
          3162
        ],
        "    \"Four unarmed Decker poses, two armed Decker contacts and four armed Manning poses are coarse presentation states, not complete anatomical walk, firing, reload or interaction cycles.\",\n",
        [
          3327,
          4731
        ],
        "    \"287 PNGs (259 world mappings, 28 interface illustrations). The creature poses cover discrete game states. Anatomical interpolation, a manual campaign and a full comparison with the novel remain open.\",\n",
        [
          4983,
          684672
        ],
        [
          711640,
          729323
        ],
        [
          729805,
          729811
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 13207,
        "sha256": "6caa0db981c62a007483fd7041dc9ff118c18cb89c2f8bd5fbce812f88444b6b",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 13584,
        "sha256": "187fbd95bc8a833fc3c34f76cafda55259dd088579b0ae530c0738028f6f6ecf",
        "public": true
      },
      "inverse": [
        [
          0,
          9325
        ],
        [
          9569,
          9701
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.23</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. Filtrez les séries animées pour explorer les créatures, les gestes, les effets et l’excavateur. Pour les créatures, choisissez une séquence et superposez la pose de veille pour comparer les appuis. Dans l’aperçu, utilisez les flèches pour avancer image par image ou la touche K pour lancer et suspendre la lecture. Avec les animations réduites, le défilement reste manuel.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          10746,
          12388
        ],
        "    <select id=\"sequence\" aria-label=\"Séquence de la créature\"></select>\n",
        [
          12550,
          13288
        ],
        "  <div class=\"modal-foot\"><span id=\"detail-meta\"></span><a id=\"detail-download\" download>Télécharger le PNG</a></div>\n",
        [
          13437,
          13447
        ],
        "<script src=\"src/art-pack.js\"></script><script src=\"src/gallery.js\"></script></body></html>\n"
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7262,
        "sha256": "448589c5d8b297d47ca204c20145738794ed2ddaebea483f6e1a4819d5ca9b4c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7307,
        "sha256": "5a0908e2bc78850f48412e0ac782f9bb527b10a912cef806f5bd0ae79fb90a55",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.23 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          6574
        ],
        "<script src=\"../sea-of-sorrows/src/data.js\"></script><script src=\"../sea-of-sorrows/src/core.js\"></script><script src=\"../sea-of-sorrows/src/render.js\"></script><script src=\"../sea-of-sorrows/src/world-art.js\"></script><script src=\"../sea-of-sorrows/src/tactics-art.js\"></script><script src=\"../sea-of-sorrows/src/controls.js\"></script><script src=\"../sea-of-sorrows/src/support.js\"></script><script src=\"../sea-of-sorrows/src/soundscape.js\"></script><script src=\"src/art-pack.js\"></script><script src=\"src/png-renderer.js\"></script><script src=\"src/equipment-ui.js\"></script><script src=\"src/site-feedback.js\"></script><script src=\"../sea-of-sorrows/src/main.js\"></script></body></html>\n"
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 140670,
        "sha256": "9caa0d633244e5f12cad411973a5b7acb753e940aaa242eb62920a78f5a4c35d",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 146944,
        "sha256": "085eaade7794d88acf3b58ca79a379d6ce4a6eb8064dbf4f429de8c23c9dc7ea",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 287,\n",
        [
          315,
          34391
        ],
        [
          39059,
          115455
        ],
        [
          117061,
          146944
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 18249,
        "sha256": "e27250f5edcb1c18a51936b0245da71b892b3b3204b42862e0e99cc091f11852",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 22246,
        "sha256": "3e94a68fb0e9de399b36113a58b3f54abde6ee391b1df9e0854217b46112f70c",
        "public": true
      },
      "inverse": [
        [
          0,
          514
        ],
        "    foam: 'Mousse', cryo: 'Capsule de stase', valve: 'Vanne', crate: 'Caisse',\n",
        [
          616,
          1775
        ],
        "  const normalize = value => String(value).normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();\n",
        [
          1905,
          6056
        ],
        "  function registerCreature(kind) {\n",
        [
          7075,
          7280
        ],
        "    const choices = [];\n    function add(action, label, keys, captions, interval) {\n      const frames = keys.map(key => byKey.get(key));\n      if (!frames.every(item => item && aligned(item.entry))) return;\n      choices.push({id:kind + '/' + action, label, frames, captions, interval, once:action !== 'move'});\n    }\n    if (!queen) add('move', 'Déplacement', [base, base + '-step-1', base, base + '-step-2'],\n      ['Veille', 'Appui 1', 'Passage', 'Appui 2'], 280);\n    add('reach', 'Préparation', [...prep, base + '-reach', ...prep.reverse()],\n      queen ? ['Veille', 'Tension', 'Levée', 'Élan', 'Retour', 'Détente', 'Veille'] :\n        ['Veille', 'Tension', 'Élan', 'Retour', 'Veille'], 360);\n    add('fold', 'Repli', [base, ready, base + '-fold', base],\n      ['Veille', 'Tension', 'Repli', 'Repos'], 400);\n    add('fall', 'Chute', [base, base + '-fold', 'corpses/' + kind],\n      ['Veille', 'Repli', 'Au sol'], 600);\n    if (!choices.length) return;\n    const box = registration([...new Set(choices.flatMap(choice => choice.frames))]);\n    for (const choice of choices) {\n      choice.box = box;\n      choice.choices = choices;\n      // Shared poses open in the first matching sequence. The picker keeps\n      // related sequences reachable from any drawing, including remains.\n      for (const item of choice.frames) if (!series.has(item)) series.set(item, choice);\n    }\n  }\n  for (const kind of ['adult', 'facehugger', 'queen']) registerCreature(kind);\n",
        [
          10527,
          10798
        ],
        [
          10941,
          11772
        ],
        "    if (timer !== null) root.clearInterval(timer);\n",
        [
          11837,
          12572
        ],
        [
          12851,
          13093
        ],
        [
          13113,
          13169
        ],
        "    timer = root.setInterval(() => select(current.index + 1, false), current.interval);\n",
        [
          13185,
          13408
        ],
        "      sequence.images = await Promise.all(sequence.frames.map(async ({entry}) => {\n",
        [
          13592,
          14366
        ],
        [
          14476,
          15862
        ],
        "      const { box, frames } = sequence;\n",
        [
          16325,
          16399
        ],
        "      reference.src = frames[0].entry.src;\n      place(reference, frames[0], box);\n",
        [
          16472,
          18844
        ],
        "      badge.textContent = sequence.choices ? '▶ ' + sequence.choices.length + ' séquences' :\n",
        [
          19007,
          19944
        ],
        "    return { ...item, card, animated, search: normalize(item.title + ' ' + item.id + ' ' + item.group + ' ' + labels[item.group]) };\n",
        [
          20193,
          22246
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 90464,
        "sha256": "21b19caa1db1296eb0354b042a437c5289e1fcc1533796b73c4088d1dfa7c46f",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 94931,
        "sha256": "90c843340bb550c2845be0082b572fa2b915e4d911b6087296ceaa40c2ee9224",
        "public": true
      },
      "inverse": [
        [
          0,
          9640
        ],
        [
          11604,
          14712
        ],
        [
          14901,
          15386
        ],
        [
          15419,
          58439
        ],
        [
          58905,
          78982
        ],
        [
          80562,
          80598
        ],
        "    const png = asset('organic', 'egg');\n    if (!png || !atWorld(this, png, this.pos(a.x, a.z), this.unit * scale)) return fallback('egg', this, arguments);\n",
        [
          80979,
          94036
        ],
        "    version: 1, chassisState, machineFor, excavatorPhase,\n",
        [
          94106,
          94931
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-interact-lift.png",
      "public": true,
      "sizeBytes": 1620197,
      "sha256": "40ff7b208499e8226b98af8cdf55817f363fc57e99d9cd718d003b61967a1ebd"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-interact-reach.png",
      "public": true,
      "sizeBytes": 1630456,
      "sha256": "933b304e5cddcd4b0edddec2c2deafd19083aea76361a6d98b5a15486989a5fd"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-run-a.png",
      "public": true,
      "sizeBytes": 1880196,
      "sha256": "518ee12fbdc68ae36a5b23b2ca164b6e8a2f4d7622b185fbdc351ee82eae0285"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-run-b.png",
      "public": true,
      "sizeBytes": 1738110,
      "sha256": "47728715db2a5f7904b45458ce6522c21a4748ae4c3e82087141d6b00caafb87"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-run-pass-a.png",
      "public": true,
      "sizeBytes": 1818428,
      "sha256": "4b8ac0cd84cd836216591a1974f4b97492205c4fb983b9e2c56ce46add55447d"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-run-pass-b.png",
      "public": true,
      "sizeBytes": 1878143,
      "sha256": "6971405f0309cd7fb62a66733ed4f500667126b4ea79c5a3fdd479f08939c637"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/organic/egg-open.png",
      "public": true,
      "sizeBytes": 1721399,
      "sha256": "2a073b4b76f5a63ba1a77c532defacdc7de46dcbd61e4d21c3d2d883f526ba96"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/organic/egg-opening.png",
      "public": true,
      "sizeBytes": 1589908,
      "sha256": "d735cd03c6f25c803d835c3b415b8b9bc5e9525e7b364c0e1afd18fb0206bcee"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/organic/egg-tense.png",
      "public": true,
      "sizeBytes": 1456277,
      "sha256": "731d64cb7e11eebc479380989239a6b5dde4647e85dd9b2bb9feecbc972a083d"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/brood-feedback.js",
      "public": true,
      "sizeBytes": 7018,
      "sha256": "010498167fe6c7ab43cd1b69e7a19d8b512e19a498ee6949c6a6b6c93c88e302"
    }
  ]
});

const merVisualRuntimePass29 = Object.freeze({
  "baseline": "6a34213d720a29b429d72488dee18e5fabbe63d1",
  "previousRuntimeSha256": "440e4c0bc61c7a0fc6e06c8203f311225c318a67b4dcee9d0f6f226a777c0074",
  "currentRuntimeSha256": "7789843cb7b56a2e5833eef936a703d51e8f31c1fa46f5d59049e4bd62303e88",
  "previousRevision": "0.10.24",
  "currentRevision": "0.10.25",
  "previousFiles": 318,
  "currentFiles": 321,
  "changed": [
    {
      "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 729811,
        "sha256": "bc3d582246617c0e919c16b7141b67c9e74af75b34428db7d748dbdf5d552a9b",
        "public": false
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/SPRITE_MANIFEST.json",
        "sizeBytes": 739982,
        "sha256": "e90035f6c1bdd1251b1c613efa35f02442f049fa641d63f2dc05ea3e5e823c83",
        "public": false
      },
      "inverse": [
        [
          0,
          24
        ],
        "  \"title\": \"La Mer des Chagrins — édition visuelle 0.10.24, découverte du couvain et gestes de terrain\",\n",
        [
          126,
          251
        ],
        "    \"pngFiles\": 296,\n",
        [
          272,
          331
        ],
        "    \"bytes\": 569730133,\n",
        [
          355,
          375
        ],
        "      \"characters\": 69,\n",
        [
          399,
          742
        ],
        "    \"newContinuationPng\": 177,\n    \"newThisPassPng\": 9,\n",
        [
          798,
          825
        ],
        "    \"generatedThisPassPng\": 9\n",
        [
          855,
          2017
        ],
        "    \"additionalCharacterPoses\": 52,\n",
        [
          2053,
          2171
        ],
        "    \"runtimeWorldMappings\": 268,\n",
        [
          2204,
          2235
        ],
        "    \"galleryAssets\": 296,\n",
        [
          2261,
          2754
        ],
        "    \"version\": \"0.10.24\",\n    \"stage\": \"scoped-brood-and-field-actions\",\n    \"receipt\": \"docs/mer-des-chagrins-20261126/VALIDATION_0_10_24.json\",\n",
        [
          2909,
          3164
        ],
        "    \"The six new exploration poses complement earlier presentation states for Decker. Further actions, transitions and continuity across the campaign remain open.\",\n",
        [
          3310,
          4714
        ],
        "    \"296 PNGs (268 world mappings, 28 interface illustrations). The egg opening is local to s32. The running and interaction poses cover early exploration. Anatomical interpolation, a manual campaign and a full comparison with the novel remain open.\",\n",
        [
          4950,
          711607
        ],
        [
          721337,
          739502
        ],
        [
          739976,
          739982
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/galerie.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 13584,
        "sha256": "187fbd95bc8a833fc3c34f76cafda55259dd088579b0ae530c0738028f6f6ecf",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/galerie.html",
        "sizeBytes": 14493,
        "sha256": "19d3797de0788ffbe430adce87702ab975245c03e68ec0d9446846d15933e942",
        "public": true
      },
      "inverse": [
        [
          0,
          9569
        ],
        [
          10247,
          10379
        ],
        "<main><section class=\"hero\"><p class=\"eyebrow\">La Mer des Chagrins · Collection visuelle 0.10.24</p><h1>Visages, machines<br>& organismes.</h1><p>Les sprites de l’expédition, à examiner et à télécharger individuellement. Les silhouettes sont détourées et les panoramas montrent les parois et plafonds des salles. Filtrez les séries animées pour comparer les appuis de Decker ou des créatures. Ouvrez une fiche de l’œuf pour suivre son ouverture et écouter les sons de chaque étape. Dans l’aperçu, utilisez les flèches pour avancer image par image ou la touche K pour lancer et suspendre la lecture. Avec les animations réduites, le défilement reste manuel.</p><p>Les détails attestés guident les dessins. Les visages, les costumes et le matériel non décrits précisément dans les références restent des interprétations du projet.</p><div class=\"actions\"><a class=\"action primary\" href=\"./\">Entrer dans l’expédition</a><a class=\"action\" href=\"../sea-of-sorrows/\">Ouvrir la version originale</a></div></section>\n",
        [
          11502,
          13306
        ],
        "    <button type=\"button\" id=\"compare\" aria-pressed=\"false\">Superposer la veille</button>\n",
        [
          13418,
          13934
        ],
        [
          14065,
          14493
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/index.html",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7307,
        "sha256": "5a0908e2bc78850f48412e0ac782f9bb527b10a912cef806f5bd0ae79fb90a55",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/index.html",
        "sizeBytes": 7307,
        "sha256": "d4a74d5cec45a32fcdc0b1e2c3914a5d4a0387427d6ab4bbeeadfa72418b0509",
        "public": true
      },
      "inverse": [
        [
          0,
          3217
        ],
        "<div id=\"menu\" class=\"screen open\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"menuTitle\"><div class=\"menuPane\"><div class=\"eyebrow\">UNE EXPÉDITION SOUS LES SABLES DE NEW GALVESTON</div><div class=\"alienLogo\">ALIEN</div><h1 id=\"menuTitle\">LA MER<br>DES CHAGRINS</h1><p class=\"tagline\">Vous percevez leur présence.<br>Elles reconnaissent la vôtre.</p><div class=\"menuActions\"><button id=\"continueBtn\" class=\"primary\">Reprendre</button><button id=\"recoveryBtn\">Points de repli</button><button id=\"newBtn\">Nouvelle traversée</button><button id=\"optionsBtn\">Réglages de terrain</button><button id=\"fidelityBtn\">Fidélité et sources</button><button id=\"helpBtn\">Commandes et mission</button></div><div class=\"settings\"><label>Expérience<select id=\"difficulty\"><option value=\"exploration\">Exploration</option><option value=\"survival\" selected>Survie</option><option value=\"oppression\">Oppression</option></select></label><label>Présentation<select id=\"presentation\"><option value=\"HYBRID\">Hybride</option><option value=\"CLASSIC\">Latérale</option></select></label><label class=\"check\"><input type=\"checkbox\" id=\"sound\">Ambiance sonore</label><label class=\"check\"><input type=\"checkbox\" id=\"reduceMotion\">Mouvements réduits</label><label class=\"check\"><input type=\"checkbox\" id=\"contrast\">Contraste renforcé</label><label>Éclairage<input type=\"range\" min=\"0.8\" max=\"1.5\" step=\"0.1\" value=\"1\" id=\"brightness\"></label></div><div class=\"inputInfo\"><span id=\"inputStatus\">CLAVIER / SOURIS</span><button id=\"controllerHelpBtn\">Manette</button></div><small class=\"legal\">Adaptation non officielle du roman de James A. Moore.<br>Édition visuelle 0.10.24 · Campagne 0.10.0.<br>Sauvegarde indépendante · <a href=\"../\" style=\"color:inherit\">Expéditions</a>.</small><p id=\"saveWarning\" role=\"status\"></p></div><aside class=\"menuQuote\"><span>RAPPORT D’INSPECTION / LV–178</span><p>Le sous-sol n’est pas vide.</p><div class=\"line\"></div><small>LES SEUILS DE LA MÉMOIRE</small></aside></div>\n",
        [
          5216,
          7307
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 146944,
        "sha256": "085eaade7794d88acf3b58ca79a379d6ce4a6eb8064dbf4f429de8c23c9dc7ea",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/art-pack.js",
        "sizeBytes": 149727,
        "sha256": "6bd0d7e66f8f92031e4feda524380e43062cf6934455fb4bb47322234669db81",
        "public": true
      },
      "inverse": [
        [
          0,
          293
        ],
        "  \"spriteCount\": 296,\n",
        [
          315,
          39059
        ],
        [
          41842,
          149727
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 15400,
        "sha256": "476991af2b853c9a617c08d51c47a26f9e81cac287b684b5fd364f33b690b980",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.css",
        "sizeBytes": 16361,
        "sha256": "e3ff2b75a94ad140dc7a15483030520bf7607338cefab825c9f6873b371ab8b3",
        "public": true
      },
      "inverse": [
        [
          0,
          15400
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 53364,
        "sha256": "62602f5240b3809889fef7a5aeebbd7df96abda9e9e51121d90c0659fc2a41d6",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/equipment-ui.js",
        "sizeBytes": 59369,
        "sha256": "0f24fb642b07edbf10778890d95d513924d7d2e2b5a6eb33332a84c77fed0ea4",
        "public": true
      },
      "inverse": [
        [
          0,
          46742
        ],
        [
          52692,
          53500
        ],
        [
          53555,
          59369
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 22246,
        "sha256": "3e94a68fb0e9de399b36113a58b3f54abde6ee391b1df9e0854217b46112f70c",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/gallery.js",
        "sizeBytes": 24545,
        "sha256": "86e165147c759bd8a2330225c057d3d2aad253b1d97127b04689061796cdc418",
        "public": true
      },
      "inverse": [
        [
          0,
          2697
        ],
        [
          2723,
          8482
        ],
        [
          8732,
          10846
        ],
        [
          11794,
          12488
        ],
        "    play.disabled = !current.ready || reduced.matches;\n",
        [
          12559,
          13831
        ],
        "  function schedule() {\n    const delay = current.index === 0 && current.firstInterval ? current.firstInterval : current.interval;\n",
        [
          14066,
          14180
        ],
        "    }, delay);\n",
        [
          14220,
          15493
        ],
        "    current = null;\n",
        [
          15548,
          16097
        ],
        [
          16115,
          18329
        ],
        [
          19026,
          19623
        ],
        "    if (current.interval && event.key.toLowerCase() === 'k') {\n",
        [
          19756,
          19786
        ],
        "      if (!event.repeat) togglePlayback();\n",
        [
          19939,
          24545
        ]
      ]
    },
    {
      "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
      "previous": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 94931,
        "sha256": "90c843340bb550c2845be0082b572fa2b915e4d911b6087296ceaa40c2ee9224",
        "public": true
      },
      "current": {
        "path": "dlc/sea-of-sorrows-visual/src/png-renderer.js",
        "sizeBytes": 97480,
        "sha256": "98342ba49834ea6c3625deba473d23b4fe9f5822abf5e31695fb4dbdbc12c1db",
        "public": true
      },
      "inverse": [
        [
          0,
          8952
        ],
        [
          11268,
          17087
        ],
        "      if (!armed && !posture && !medicalPose) civil = civilianPose(renderer, walking);\n",
        [
          17381,
          30365
        ],
        [
          30391,
          97480
        ]
      ]
    }
  ],
  "added": [
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-cross-land.png",
      "public": true,
      "sizeBytes": 1913343,
      "sha256": "680de59e2041299469a0ed117b36747762d7ee5f401a1ab52be987d1a55990bf"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-cross-lift.png",
      "public": true,
      "sizeBytes": 1848828,
      "sha256": "d32a74a8afa1ab8133551739f74869530a93563bd821fb35bf7c7f366f29431e"
    },
    {
      "path": "dlc/sea-of-sorrows-visual/sprites/characters/decker-cross-stride.png",
      "public": true,
      "sizeBytes": 1692747,
      "sha256": "8e208f2fb7da74bcf8a8a50de4c30c89c61f2c19dd4f5d0f6e1759a991d097c1"
    }
  ]
});

async function previousVisualEdition(runtimeBytes, receipt, kinds, restoredText, folder = 'terrain', modules = []) {
  assert.equal(sha(runtimeBytes), receipt.currentRuntimeSha256);
  const runtime = JSON.parse(runtimeBytes);
  const rows = new Map(runtime.files.map(entry => [entry.path, entry]));
  assert.equal(runtime.revision, receipt.currentRevision);
  assert.equal(runtime.files.length, receipt.currentFiles);
  assert.equal(rows.size, receipt.currentFiles);
  const previousRows = new Map();
  for (const change of receipt.changed) {
    assert.deepEqual(rows.get(change.path), change.current, change.path);
    const bytes = restoredText.get(change.path) ?? await readFile(new URL('../' + change.path, import.meta.url));
    assert.equal(bytes.length, change.current.sizeBytes);
    assert.equal(sha(bytes), change.current.sha256);
    const previous = Buffer.concat(change.inverse.map(op =>
      typeof op === 'string' ? Buffer.from(op) : bytes.subarray(op[0], op[1])));
    assert.equal(previous.length, change.previous.sizeBytes);
    assert.equal(sha(previous), change.previous.sha256, 'Exact preceding text for ' + change.path);
    restoredText.set(change.path, previous);
    previousRows.set(change.path, change.previous);
  }
  const addedPaths = new Set(receipt.added.map(entry => entry.path));
  const pictures = kinds.map(kind => runtime.root + '/sprites/' + (folder ? folder + '/' : '') + kind + '.png');
  assert.deepEqual([...addedPaths], [...pictures, ...modules.map(name => runtime.root + '/src/' + name + '.js')]);
  for (const entry of receipt.added) {
    assert.deepEqual(rows.get(entry.path), entry);
    const bytes = await readFile(new URL('../' + entry.path, import.meta.url));
    assert.equal(bytes.length, entry.sizeBytes);
    assert.equal(sha(bytes), entry.sha256);
  }
  const files = runtime.files.filter(entry => !addedPaths.has(entry.path)).map(entry => previousRows.get(entry.path) ?? entry);
  assert.equal(files.length, receipt.previousFiles);
  const previous = encode({ ...runtime, revision: receipt.previousRevision, files });
  assert.equal(sha(previous), receipt.previousRuntimeSha256, 'Complete predecessor including order and all metadata');
  return previous;
}

test('the independent recovery pin preserves every source path and excludes all of them from builds', async () => {
  const inventory = reviewedMerRecovery20261126();
  assert.equal(inventory.files.size, 184);
  assert.equal(inventory.manifest.totalBytes, 305804963);
  assert.equal(inventory.manifest.sourceCommit, 'e716f75318f243a981fdf6e64728cd6f039ad6dd');
  // Preserve the complete original archive inventory, including record order and metadata.
  const additionRoot = recoveryRoot + '/local-recovery-20261126/';
  const previousFiles = inventory.manifest.files.filter(entry => !entry.path.startsWith(additionRoot));
  assert.equal(previousFiles.length, 151);
  const previousManifest = { ...inventory.manifest, fileCount: 151, totalBytes: 274780120, files: previousFiles };
  assert.equal(sha(encode(previousManifest)), '6f583a70d181783abacfc4e661eb39624309b7d8e71b2ca1b54e3d84111d9622');
  assert.equal(inventory.manifest.files.filter(entry => entry.path.startsWith(additionRoot)).length, 33);
  // The immutable recovery archive and the successive visual editions have independent receipts.
  const runtime = await readFile(new URL('../dlc/sea-of-sorrows-visual/RUNTIME_MANIFEST.json', import.meta.url));
  const restoredText = new Map();
  const pass28 = await previousVisualEdition(runtime, merVisualRuntimePass29,
    ['characters/decker-cross-land', 'characters/decker-cross-lift', 'characters/decker-cross-stride'], restoredText, '');
  const pass27 = await previousVisualEdition(pass28, merVisualRuntimePass28,
    ['characters/decker-interact-lift', 'characters/decker-interact-reach', 'characters/decker-run-a', 'characters/decker-run-b', 'characters/decker-run-pass-a', 'characters/decker-run-pass-b', 'organic/egg-open', 'organic/egg-opening', 'organic/egg-tense'], restoredText, '', ['brood-feedback']);
  const pass26 = await previousVisualEdition(pass27, merVisualRuntimePass27,
    ['adult-fold', 'adult-reach', 'adult-ready', 'adult-step-2', 'facehugger-fold', 'facehugger-reach', 'facehugger-ready', 'facehugger-step-1', 'facehugger-step-2', 'queen-fold', 'queen-reach'], restoredText, 'creatures');
  const pass24 = await previousVisualEdition(pass26, merVisualRuntimePass26,
    ['decor/excavator-curl', 'decor/excavator-lower'], restoredText, '', ['site-feedback']);
  const pass23 = await previousVisualEdition(pass24, merVisualRuntimePass24,
    ['decor/audio-tranquillizer', 'equipment/armory-rack-stocked'], restoredText, '');
  const pass22 = await previousVisualEdition(pass23, merVisualRuntimePass23,
    ['characters/worker', 'effects/flame-fade', 'effects/flame-rise', 'effects/foam-fade', 'effects/foam-rise', 'effects/impact-fade', 'effects/impact-rise', 'effects/muzzle-fade', 'effects/muzzle-rise'], restoredText, '');
  const pass21 = await previousVisualEdition(pass22, merVisualRuntimePass22, [], restoredText);
  const pass20 = await previousVisualEdition(pass21, merVisualRuntimePass21,
    ['corpses/adult', 'corpses/queen', 'creatures/adult-step-1', 'creatures/adult', 'creatures/queen-step-1', 'creatures/queen-step-2', 'effects/acid-fade', 'effects/acid-rise', 'effects/spark-fade', 'effects/spark-rise'], restoredText, '');
  const pass19 = await previousVisualEdition(pass20, merVisualRuntimePass20,
    ['characters/dave-archive-1', 'characters/dave-archive-2', 'characters/manning-archive-1', 'characters/manning-archive-2', 'characters/muller-archive-1', 'characters/muller-archive-2', 'characters/pritchett-archive-1', 'characters/pritchett-archive-2', 'characters/silas-archive-1', 'characters/silas-archive-2'], restoredText, '');
  const pass18 = await previousVisualEdition(pass19, merVisualRuntimePass19,
    ['decor/audio-kiangya', 'decor/carlyle-section', 'decor/contractual-section', 'decor/hull-section', 'decor/shuttle-descent', 'decor/shuttle-flight', 'decor/shuttle-section'], restoredText, '');
  const pass17 = await previousVisualEdition(pass18, merVisualRuntimePass18,
    ['characters/decker-filter', 'characters/decker-medical-rising', 'characters/decker-medical-seated', 'characters/decker-medkit', 'characters/decker-tracker', 'decor/audio-chair', 'decor/audio-crawler', 'decor/audio-hood', 'parasites/normal-inhale', 'parasites/royal-inhale'], restoredText, '');
  const pass16 = await previousVisualEdition(pass17, merVisualRuntimePass17,
    ['decor/drill-rotor', 'decor/generator-rotor', 'decor/hoist-drive-rotor', 'decor/pump-rotor', 'decor/reel-rotor', 'decor/survey-flag', 'decor/valve-rotor', 'decor/winch-rotor'], restoredText, '');
  const pass15 = await previousVisualEdition(pass16, merVisualRuntimePass16,
    ['equipment/hazard-active', 'equipment/hazard-safe', 'equipment/hazard-stopped', 'equipment/hazard-warning', 'stretchers/brake', 'stretchers/dock', 'stretchers/hub', 'stretchers/service'], restoredText, '');
  const pass14 = await previousVisualEdition(pass15, merVisualRuntimePass15,
    ['adams-dialogue', 'badejo-dialogue', 'bronson-dialogue', 'carlyle-physician-dialogue', 'cherbourg-dialogue', 'cho-dialogue', 'elway-dialogue', 'harriman-dialogue', 'medic-dialogue', 'rand-dialogue', 'rollins-dialogue'], restoredText, 'characters');
  const pass13 = await previousVisualEdition(pass14, merVisualRuntimePass14,
    ['decor/carlyle', 'decor/contractual', 'decor/tram', 'equipment/shutter-broken', 'equipment/shutter-closed', 'planets/earth-orbital'], restoredText, '');
  const pass12 = await previousVisualEdition(pass13, merVisualRuntimePass13,
    ['alien', 'armory', 'bridge', 'camp', 'derelict', 'hangar', 'home', 'lift', 'ossuary', 'queen', 'ruins', 'ship', 'stairs'], restoredText, 'terrain');
  const pass11 = await previousVisualEdition(pass12, merVisualRuntimePass12,
    ['alien', 'armory', 'derelict', 'hive', 'home', 'ossuary', 'queen', 'ship', 'silica', 'stairs'], restoredText, 'backdrop');
  const pass10 = await previousVisualEdition(pass11, merVisualRuntimePass11,
    ['bridge', 'camp', 'hangar', 'lift', 'ruins', 'sand'], restoredText, 'backdrop');
  const pass9 = await previousVisualEdition(pass10, merVisualRuntimePass10,
    ['decon', 'medical', 'office', 'power', 'relay', 'workshop'], restoredText, 'backdrop');
  const pass8 = await previousVisualEdition(pass9, merVisualRuntimePass9,
    ['decon', 'power', 'relay', 'workshop'], restoredText);
  const pass7 = await previousVisualEdition(pass8, merVisualRuntimePass8, ['medical', 'office'], restoredText);
  for (const [bytes, version, count] of [[runtime, '0.10.25', 321], [pass28, '0.10.24', 318], [pass27, '0.10.23', 308], [pass26, '0.10.22', 297], [pass24, '0.10.21', 294], [pass23, '0.10.20', 292], [pass22, '0.10.19', 283], [pass21, '0.10.19', 283], [pass20, '0.10.18', 273], [pass19, '0.10.17', 263], [pass18, '0.10.16', 256], [pass17, '0.10.15', 246], [pass16, '0.10.14', 238], [pass15, '0.10.13', 230], [pass14, '0.10.12', 219], [pass13, '0.10.11', 213], [pass12, '0.10.10', 200], [pass11, '0.10.9', 190], [pass10, '0.10.8', 184], [pass9, '0.10.7', 178], [pass8, '0.10.6', 174], [pass7, '0.10.5', 172]]) {
    const { revision, files } = JSON.parse(bytes);
    assert.equal(revision, version);
    assert.equal(files.length, count);
    assert.equal(files.filter(entry => !entry.path.startsWith('dlc/sea-of-sorrows-visual/recovered-sprites-20261126/')).length, count - 12);
  }
  const filter = createBuildAssetFilter(process.cwd());
  for (const path of [...inventory.files.keys(), manifestPath, ...sourceFiles]) {
    assert.equal(merRecoveryPathAdmission20261126(path), true, path);
    assert.equal(isPublicDistributionPathV86(path), true, path);
    assert.equal(merRecoveryPathAdmission20261126(path, { directory: true }), false, path);
    assert.equal(isPublicDistributionPathV86(path, { built: true }), false, path);
    assert.equal(filter(join(process.cwd(), path)), false, path);
  }
  for (const path of inventory.directories) {
    assert.equal(merRecoveryPathAdmission20261126(path, { directory: true }), true, path);
    assert.equal(merRecoveryPathAdmission20261126(path), false, path);
    assert.equal(merRecoveryPathAdmission20261126(path, { built: true, directory: true }), false, path);
  }
  for (const path of [recoveryRoot + '/unlisted.js', recoveryRoot + '/sprites-complete/unknown.png',
    recoveryRoot + '/../escape', recoveryRoot + '//bad', '/' + recoveryRoot, recoveryRoot + '\\escape'])
    assert.equal(merRecoveryPathAdmission20261126(path), false, path);
  assert.equal(merRecoveryPathAdmission20261126('src/app.js'), null);
});
test('a recovery manifest cannot authorize itself or unsafe inventory changes', async t => {
  const f = await fixture(t); const altered = structuredClone(f.manifest); altered.files[0].gitBlobSha = '0'.repeat(40);
  assert.throws(() => compileMerRecoveryManifest20261126(encode(altered), sha(encode(f.manifest))), /Unreviewed/);
  for (const path of [recoveryRoot + '/../escape', 'src/app.js', manifestPath, recoveryRoot + '/source']) {
    const m = structuredClone(f.manifest); m.files[0].path = path;
    if (path.endsWith('/source')) m.files[1].path = path + '/child';
    assert.throws(() => compile(m), /Unsafe|collision/);
  }
  const duplicate = structuredClone(f.manifest); duplicate.files.push({ ...duplicate.files[0] });
  assert.throws(() => compile(duplicate), /Duplicate/);
});
test('recovery verification checks every exact Git blob and the reviewed manifest bytes', async t => {
  const f = await fixture(t);
  const result = await verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory });
  assert.equal(result.files, 2); assert.equal(result.bytes, f.manifest.totalBytes);
  await writeFile(join(f.root, manifestPath), encode({ ...f.manifest, sourceCommit: '0'.repeat(40) }));
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory }), /manifest differs/);
});
test('same-size changes, truncation and missing recovered files fail verification', async t => {
  const f = await fixture(t); const [path, original] = [...f.contents][0];
  await writeFile(join(f.root, path), Buffer.alloc(original.length, 65));
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory }), /Changed Mer recovery Git bytes/);
  await writeFile(join(f.root, path), original.subarray(1));
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory }), /Changed Mer recovery size/);
  await rm(join(f.root, path));
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory }), /Missing Mer recovery file/);
});
test('unknown source entries and symlinks cannot hide inside the recovery archive', async t => {
  const f = await fixture(t); const extra = join(f.root, recoveryRoot, 'unknown');
  await mkdir(extra);
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory }), /Unlisted Mer recovery directory/);
  await rm(extra, { recursive: true }); await writeFile(extra, 'unlisted');
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory }), /Unlisted Mer recovery file/);
  await rm(extra); const [path] = [...f.contents.keys()]; await rm(join(f.root, path)); await symlink(manifestPath, join(f.root, path));
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { inventory: f.inventory }), /symlink/);
});
test('built verification refuses the recovery root even when it is empty', async t => {
  const f = await fixture(t);
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { built: true }), /must not enter/);
  await rm(join(f.root, recoveryRoot), { recursive: true });
  assert.deepEqual(await verifyMerRecoveryArchive20261126(f.root, { built: true }), { built: true, files: 0, bytes: 0 });
  await mkdir(join(f.root, recoveryRoot));
  await assert.rejects(verifyMerRecoveryArchive20261126(f.root, { built: true }), /must not enter/);
});

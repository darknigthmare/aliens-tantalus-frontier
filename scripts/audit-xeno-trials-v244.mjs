import { reviewedXenoTrialsDigestV245, xenoTrialsRuntimeSourcesV245, verifyXenoTrialsV245 } from './audit-xeno-trials-v245.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V244 = '963cf7e65fd1dca9f15263ee39559e3d80498e51';
export const XENO_TRIALS_DECLARATIONS_V244 = freeze({
  "scripts/audit-xeno-trials-v243.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V243",
    "end": "\nexport function reviewedXenoTrialsDigestV243",
    "sha256": "df3472721f7a6cca8a755777158ef08aa080d2ffbf55b79783c7094847ff16ef"
  }
});
export const XENO_TRIALS_SUCCESSORS_V244 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "64f9736e631cb096778f57c0f6ffc46951bc28e912581e54a0ede3d2fdf237ae",
    "previousSha256": "c26f6d43803ed6e749c5a29d3ed6bb48c721fbe5499ede7cfe2c0e3e3a74d998"
  },
  "scripts/audit-xeno-trials-v243.mjs": {
    "kind": "tooling",
    "sha256": "eb19694cc6fee1f2a74f705a602539697c5ae350dc03bdd14230e4f4c8a138f5",
    "previousSha256": "9acda564e984944c82570ec3b8d6b0afacf3ec4337e5978b216a3a0df5e7cafc"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "30b76848e54c31a6bdd6d37101537d5aec555412c0a1b013c2b65616f13b1745",
    "previousSha256": "d2a930c5bf1d1a91ce826e4f5cd9b6b8e5c3f3d9aa12346ca9907470b3efc9c2"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "c9dbe5389b94a0f96f076a5b9cfe9e1c933bb426aba2b3bec4da9264c813af53",
    "previousSha256": "4b44647b3f9ca78cbe4a2084a4bb924b0c1d70ef0b7f5d5136a652f430d3572c"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "3d1f1c78af1722a2f498653c4ca3781554317df1127684489d49fafa5dfab14b",
    "previousSha256": "0ce9cd2a6064d4fa56fafff148fc2d67ab6fc99a63c218a10dbbea2f0f689288"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "7e1318801e38e60910e82fd3dbbc93363ba2c22f656529e57c8ff07d1cc7a74c",
    "previousSha256": "f9ce0f9c74f008a4407124b0dd1fb3e730e9344c6f8ae106c0510bf7e61ad5cf"
  },
  "src/xeno-trials-character-route-ui-v231.js": {
    "kind": "runtime",
    "sha256": "723f4080aeab504f28651a3092c5cfec79856646fb9cbd9af2fcdf2ddc0a0322",
    "previousSha256": "dd803eb146a4136084e087b4911d2c227742213653c276fdd3c9ffc5882352ec"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "4f1220ee00dfd478e0b58496cf84b2ac9465fcaee1d96b7dc29485ca93b7e32e",
    "previousSha256": "f2fc2d563b79761bc4a11c8184c8f62c531c0dfeee73c5b416a1be1c853e56b4"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "7292345bae8a4dcbb96279785e0d0dd4f0bce652743520480661ac8ae49e8bd3",
    "previousSha256": "c946456d8ca493f1a1103a35b124e07384e0f7dd305e214850088b54dd10bf5a"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "a71bb2e024a12b381da5793ffa07fb412d768b903c4622ca1541aa12cbab872f",
    "previousSha256": "8bafc7ef0cbec783bf5a7a76b78600fe370028213a4d79f640b985f610a646d1"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "9afd044d245cbbb7dccb4099781f278634bcde028966ce3143febbc35a3dec13",
    "previousSha256": "35e00fb6e13d3d3e874d36609a0887579d3856e740d0e53895de0df7e0c17781"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "c4d1f4241b40f630d9de1e620b2be62e99514040a993f2040af566968280e6bc",
    "previousSha256": "ec3e0d99f8e9bf7af442e5b8486dcc5ae243ccf7e0009bbe19b6a5a2437bd178"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "ce8b884ae84d871657e0042f803ec3be4443324eb69eff97e71e4f4d1f1c1360",
    "previousSha256": "123ef14e0e724907489e636916fa548b89831e8e38ccd246596a11dd3511d429"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V244 = freeze({
  "assets/openai/xeno-trials-v244/humanoid/engineer-biosuit-heavy-low-windup-atlas-v244.png": {
    "kind": "asset",
    "sha256": "0f25f011388ee6f6a9bc880b1ef06b711132a234b332404d7fa5761b676d0cfe"
  },
  "assets/openai/xeno-trials-v244/retries/grid-presentations-guard-v244.png": {
    "kind": "asset",
    "sha256": "cae356468729099262e171dbd508ad5036c2e02504d1864955c9001f3125d638"
  },
  "assets/openai/xeno-trials-v244/synth/synth-containment-anti-air-low-windup.png": {
    "kind": "asset",
    "sha256": "eab5a7b1aeab2ac410fc5e960226be36a696fc41de4ec400d579e5366e6996d1"
  },
  "assets/openai/xeno-trials-v244/synth/synth-incinerator-heavy-low-recovery.png": {
    "kind": "asset",
    "sha256": "31f661622e55269d70b833e3cf93a421ca41f6509e27d62b5be7211f7223bdd9"
  },
  "assets/openai/xeno-trials-v244/synth/working-joe-standard-heavy-low-recovery.png": {
    "kind": "asset",
    "sha256": "5969081e375c8082ff65ac8fe03627abad9225e1d9833537eee083953c80e717"
  },
  "assets/openai/xeno-trials-v244/xeno/boiler-anti-air-low-atlas-v244.png": {
    "kind": "asset",
    "sha256": "e3d4eda5c211f96bea42250e826752adad5304481ee4cb5a638149f069e396c8"
  },
  "assets/openai/xeno-trials-v244/xeno/rhino-anti-air-passive-atlas-v244.png": {
    "kind": "asset",
    "sha256": "329668c215acd85c8149cdcc0fd615acd0af20fed122712afbc219634690a709"
  },
  "assets/openai/xeno-trials-v244/xeno/six-lineage-anti-air-low-atlas-v244.png": {
    "kind": "asset",
    "sha256": "20497428c563b50c5dfb4d59575fa81031e24bb015bc7ddd20c270f7b155ab18"
  },
  "assets/openai/xeno-trials-v244/xeno/stalker-heavy-intro-atlas-v244.png": {
    "kind": "asset",
    "sha256": "5f541f5d26bebe03d535030099d55817abbf750d8dc099b7a59a85236decb882"
  },
  "docs/forge/xeno-trials/V244-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "794983230d30cebac0979487d3cc50afd699ae5639d4e964c59c0ce076fde8c1"
  },
  "docs/forge/xeno-trials/V244-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "3a25065e46c3f15628aec3503e5cd883e4066f5f5bc9ab2c4443afab4cbbfcbd"
  },
  "docs/forge/xeno-trials/backlog-v244.json": {
    "kind": "documentation",
    "sha256": "ccbcc0462232a66924eb440fc5e172cce562ad16ff50ceb7b87f81e9ff70f4bf"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v244.json": {
    "kind": "documentation",
    "sha256": "1cd142f6eae85611e1734cce7358d5d5600bd320f9dab2f2c41ab5ade7a65219"
  },
  "scripts/public-xeno-painted-admissions-v244.mjs": {
    "kind": "tooling",
    "sha256": "1f1b441abfc2ea35aca2d0314197119c2aed90307c6632063e0416a390d285cc"
  },
  "scripts/verify-xeno-trials-character-routes-v244.mjs": {
    "kind": "tooling",
    "sha256": "40a8b3832a28510bd90669b205bbcd715a211fb01dae14b545642161bf0b7e02"
  },
  "scripts/verify-xeno-trials-painted-atlas-v244.mjs": {
    "kind": "tooling",
    "sha256": "ec084ac63e532edbd89ea94196b22832e178b4299b1f8824a0ca4085f5312850"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v244.mjs": {
    "kind": "tooling",
    "sha256": "a87f32f8ae60f425b853fafe25f9de51583defbfdaf826067810b2363eb3344e"
  },
  "scripts/verify-xeno-trials-painted-retries-v244.mjs": {
    "kind": "tooling",
    "sha256": "7d4f4eb1047e4aa667df8407d1dd9d3f8cbf90de167500d2f077d7f71d681c72"
  },
  "scripts/verify-xeno-trials-painted-synth-v244.mjs": {
    "kind": "tooling",
    "sha256": "d632ff593428a6634d8dca67f16bba581a8ce4a6f8667325c083cd229bc59e4f"
  },
  "scripts/verify-xeno-trials-painted-xeno-v244.mjs": {
    "kind": "tooling",
    "sha256": "91fce5c6d21e5d8b3a6f916410c7e337dd72922b782243f9c49b1962a85bd5a8"
  },
  "scripts/verify-xeno-trials-runtime-v244.mjs": {
    "kind": "tooling",
    "sha256": "2900b9f075e442cf8bc9918cd240e5366b5c6b4beaaa32803eaaa7cd64192157"
  },
  "src/xeno-trials-character-route-modes-v244.js": {
    "kind": "runtime",
    "sha256": "c7bb13ac099a2e5d1e5039f4960686e425fdf86b5395a1269caf8b9cbaa32714"
  },
  "src/xeno-trials-character-routes-v244.js": {
    "kind": "runtime",
    "sha256": "c07cdecfe8fb12124c7270126f1ba2029f35128bb87df5518fdb2156412a4984"
  },
  "src/xeno-trials-painted-atlas-v244.js": {
    "kind": "runtime",
    "sha256": "7bcbc6b3e6b0c51e0fe37ec412e6d846ae6eaae5ef41833756dbb66b6f7115e0"
  },
  "src/xeno-trials-painted-humanoid-v244.js": {
    "kind": "runtime",
    "sha256": "d1e6c126801753a8999d6fc9a21991d6e96556086c2c644e6529adeff5edc5b7"
  },
  "src/xeno-trials-painted-retries-v244.js": {
    "kind": "runtime",
    "sha256": "0989cf7e6a9d60fcef4cb0a65a3c3a21198f3f4f2418f480f3085151d5b21a4b"
  },
  "src/xeno-trials-painted-synth-v244.js": {
    "kind": "runtime",
    "sha256": "6998b0c34280c5e437a437d89bac1ec18f6757ff03bf6a9b3f6792e3dfc5520d"
  },
  "src/xeno-trials-painted-xeno-v244.js": {
    "kind": "runtime",
    "sha256": "cb3641aceebfc252659e8f2df64abaf57befe5840817577e3b6b51fd39f8f1b7"
  }
});

export function reviewedXenoTrialsDigestV244(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V244, path)) return reviewedXenoTrialsDigestV245(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V244[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V243 endpoint for V244: ' + path);
  return reviewedXenoTrialsDigestV245(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV244(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V244)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV245(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV244(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V244)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV245(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V244 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV245(result);
}

export function verifyXenoTrialsV244(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V244);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V244);
  assert.ok(successors.length > 0, 'Incomplete V244 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v244.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V244 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V244 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V244 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV245(path, receipt.sha256), 'Unreviewed V244 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V244 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V244 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V244)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V243 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V243 declarations changed: ' + path);
  }
  verifyXenoTrialsV245(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V244, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

import { reviewedXenoTrialsDigestV240, xenoTrialsRuntimeSourcesV240, verifyXenoTrialsV240 } from './audit-xeno-trials-v240.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V239 = 'd4fbb4c74767aa7b7b4b7f49f66ca21e1acfc2e8';
export const XENO_TRIALS_DECLARATIONS_V239 = freeze({
  "scripts/audit-xeno-trials-v238.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V238",
    "end": "\nexport function reviewedXenoTrialsDigestV238",
    "sha256": "a6732e83d88ccf30291d601bf2bc57fa4c1bc04b1f00e6da21e0bce181a21452"
  }
});
export const XENO_TRIALS_SUCCESSORS_V239 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "9bad3bb5d139b97a10c6a5da82e43b00e72772309445a5e4e15980be7370d5b7",
    "previousSha256": "569580c8ebe9ffc8afb987fe34df0d95a23f920f801942d4b716b7e4b8c9ff51"
  },
  "scripts/audit-xeno-trials-v238.mjs": {
    "kind": "tooling",
    "sha256": "74679cad5e2a6b69981281400ec8a4ec704dde85ac64d7c0f30e2cc29a5164f8",
    "previousSha256": "ffd1531353036ad16a48a591f7309c928b8d82c5c952101c93f122a9652a8de2"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "bb50cf9c53a490d0e6dfe653927c43c268fe644f6170fcea2b71c29f78f9ad9a",
    "previousSha256": "d382a5069fc512d05030e11c0b99624c0e50ebb3deac3d2c191a12f3074e3723"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "02e7c2075afed053f90df9356b2fadf4402556de619b804fc96491d103c8851d",
    "previousSha256": "f63e15a58523f95d577cf0f6265b71cf7e29360b333a0395684aa0dc84786ff0"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "10433d3e70afb3546f02d851a8a6de6d7be96666b2a19619471cd75d5538b2f5",
    "previousSha256": "993f2b7774a84931d78b70cd8d25af25f215a8e21791b4887ce3897e600c85d1"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "99c10075fe2448edd1a359bd9a8a51cd7b4199d2b192931948e3847e5020169a",
    "previousSha256": "4c70525667030d99bf620e072e4a5832ca2cbec0c681b411889c7d570240bb93"
  },
  "src/xeno-trials-assists-v232.js": {
    "kind": "runtime",
    "sha256": "02a9c8dd3696d829d8b78993fc93cc4570fcd051d132c97c3343858450668c69",
    "previousSha256": "6450206acdab1d9b0db47de001013ac5d0b70489b8b8ceb3be90b13d34424b44"
  },
  "src/xeno-trials-defense-v208.js": {
    "kind": "runtime",
    "sha256": "bfb0f3be6b87ea8526219c426dc8dd019d4fdd5d1cee48a5fae015eb79640de6",
    "previousSha256": "590318ff3272d270ea7e5498c978351a04f70b37f780d00025a37e4d12d42ad8"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "362378aeed004831619980b1557aae6d1e4adf26428aafd8acb54e44f83ac8e8",
    "previousSha256": "8ae70de61dd784d17447dec5e8bb75540f1187d7723c03c1e1c7f127939d114d"
  },
  "src/xeno-trials-finishers-v207.js": {
    "kind": "runtime",
    "sha256": "ef52f4da3892ea7b3fa410fc2b8fd8d0a525185843cecf546b8ce335c1ea1cad",
    "previousSha256": "a01a6d3a65e3b102a9bc360688128ec89d0cef5b29d0fb67132e5f327b847a09"
  },
  "src/xeno-trials-finishers-v208.js": {
    "kind": "runtime",
    "sha256": "f01b56132098a7f725d050c61a6225886827519d167ce3146f109b7e757cf794",
    "previousSha256": "d94dd0a1ec0f44a66379efbe9f92f64341f7427f2c505b9077dc084df6ac0c3e"
  },
  "src/xeno-trials-finishers-v209.js": {
    "kind": "runtime",
    "sha256": "1f3b1492dd434cbaff6799efb7ab33d85c8a2578fa231c3ab81cafbba5df8d65",
    "previousSha256": "2140f4c04415674385e3a114ca7919ba6e6928e11efb8764e37f565bb50efd31"
  },
  "src/xeno-trials-finishers-v210.js": {
    "kind": "runtime",
    "sha256": "7fb35928e9d49f0f1c11d4ce3c18965b29f14c8354b0d5d3f16579529d0b3a42",
    "previousSha256": "525c3a33e5509dd9cee64e2162c7ccf1fcb75b93e80ff89c9f912e4681b8bf90"
  },
  "src/xeno-trials-finishers-v211.js": {
    "kind": "runtime",
    "sha256": "15785ac6c30d23da1ede472cb79f525f5b7db51aea5fb37b9aeeabed9fdaace9",
    "previousSha256": "4ef7373fe8140669de661f5e3fc070410fab5717d347d5dabeb0ac82b7ffddad"
  },
  "src/xeno-trials-finishers-v212.js": {
    "kind": "runtime",
    "sha256": "f75d8aaac34f32e310304f89ed63e26ab79d9fb841d559e43166372272792d74",
    "previousSha256": "5b3f00dbc0882170d8355d774c1816ae64f0be7ad63a6c3da7c007b5c8e112b0"
  },
  "src/xeno-trials-finishers-v221.js": {
    "kind": "runtime",
    "sha256": "eabf42dff621871ecab3d97a4ddbdcd0af20f2b249e79eff1b42ea419523cf90",
    "previousSha256": "5ca9116fddc0259cdaa51483d5bb259601c2b8399215acf210b32461b20788aa"
  },
  "src/xeno-trials-finishers-v222.js": {
    "kind": "runtime",
    "sha256": "16c8ac62340d86a2199c7b429698430392c0273886351c8df39053bde9be87ed",
    "previousSha256": "146e1dd28049356d000c30b746fa3b30c057d0ee7e49d0bd9b97a2c05172b69d"
  },
  "src/xeno-trials-local-input-v232.js": {
    "kind": "runtime",
    "sha256": "999c3502c806ee1a1faf3d380d17809e9f3d6ef47fce3d91054a52231b5fb604",
    "previousSha256": "c9a14dc4d6e1d2808c86edfe3d92770c6ed0fa8f9685de3aa3ed703f19b30333"
  },
  "src/xeno-trials-replay-takeover-v237.js": {
    "kind": "runtime",
    "sha256": "35ad3ea83c1c4855fac3d28ef0610dc416c742c6477a2582e9cc88a1af4a0608",
    "previousSha256": "69e1e32d4d010b8f12b97e2b20e2470592041efc85ba7855c2d5b928f3764089"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "a93ee590083a947b5984b2f039b3b8770fa2bde00b53d5ceb296bc501e20e99a",
    "previousSha256": "665ccdd32b15d90470661691feceb4ed7be5352cb85e516459cc9e9f4fd00897"
  },
  "src/xeno-trials-ripostes-v208.js": {
    "kind": "runtime",
    "sha256": "cfbc37a8213ac672cd642eb2dd2cd8b63b006036a974de59bea3efefd9a7a140",
    "previousSha256": "19218dae16474e0ce9796ecf3304505aa7592b4b1a0d6b6f8bd97564335b4790"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "9ff0ee561ded647b2d8d79649afebb883ee380925182a0e3727bd81a3a889591",
    "previousSha256": "e5f600525698ba3f9923ef35e8345c54439d1f802d6791c2d3d92a4fd38706a7"
  },
  "src/xeno-trials-scale-v110.js": {
    "kind": "runtime",
    "sha256": "8785d36880dd22778f0f7f4ac463ce35b4fe2c049d0f0bd2f03e45b6ba1aaca9",
    "previousSha256": "de01e4cf4c1e63693b3d7599c97e9d5af45a85ce9cc8a2a071582e37deed794c"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "cded94072a878c7e9481391438d312d8ce45893d1889ad3c4daa9bad801c54aa",
    "previousSha256": "b35f564645e370773944a2fa0c742553e933fec0967690dbd81b0b4fa3561d97"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "29efc427d7f9345b944dd7a67eadbfcac7536b55c7f07a0f867465a2e2e40694",
    "previousSha256": "7cea78c3eccee5351f0db20477da39c2295de5e364a4b99d7982e5ddefed8391"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "b369435e0a335b427a7b57a3d0d47d8d5e13bc666941efe0a5f582b196e3271d",
    "previousSha256": "3d13fe00ffc417eb25c3b119f9d06a339386ed63d02dbb4ac53240729dd61364"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V239 = freeze({
  "assets/openai/xeno-trials-v239/architecture/mire-transit-frame.png": {
    "kind": "asset",
    "sha256": "8873f24856d1011fda262286cb1dc0f585fa38e8e341c73036c6f5b75f0aa8bf"
  },
  "docs/forge/xeno-trials/V239-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "eaa643c38a5b9318ebaaaf2554310d16c47f3a3f2f9a002cdedd99d6d3e20ae1"
  },
  "docs/forge/xeno-trials/V239-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "4e2b1b82c10f9aa15b30bed7592b7a68d42a3af6f9e0ed0b3daf8d97e80dfa9b"
  },
  "docs/forge/xeno-trials/backlog-v239.json": {
    "kind": "documentation",
    "sha256": "0ad184b3b57cf1902237926525c99fa6c4d7c586b22149f8adc7a6d6eacc2994"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v239.json": {
    "kind": "documentation",
    "sha256": "12e6a9b14fdea08ba16392bfb2ee496a69838e6d16323b253da77cb7661a2f39"
  },
  "scripts/verify-xeno-trials-assist-counterplay-v239.mjs": {
    "kind": "tooling",
    "sha256": "c6a8e26f4e2dd957e50608b57281701d7cfbb9c46371d2a763cacd57359f3e26"
  },
  "scripts/verify-xeno-trials-input-v239.mjs": {
    "kind": "tooling",
    "sha256": "966954a1e9806fa355f54c6bf577daa2444da5c76cbd1978757e071e9a24ea41"
  },
  "scripts/verify-xeno-trials-runtime-v239.mjs": {
    "kind": "tooling",
    "sha256": "7043d530336197f25a9f340d0d5f28f6b6910e12adb1272019e0b118d91f6cfe"
  },
  "scripts/verify-xeno-trials-stage-links-v239.mjs": {
    "kind": "tooling",
    "sha256": "ae3660d513b0e1a44c70a2ee840f67c7bcec13c5eacb2dafdc8781b33b6e3ef4"
  },
  "scripts/verify-xeno-trials-transit-art-v239.mjs": {
    "kind": "tooling",
    "sha256": "f3b914f5f2e70f33910918eddefc107d1c70bd250f1de505f4317a5261e3c0ba"
  },
  "scripts/verify-xeno-trials-ui-v239.mjs": {
    "kind": "tooling",
    "sha256": "cbafd2c38cbe0b47ce9ce2c5c45c81ca8a11ac25701a16ea5d1ad4d59a416e63"
  },
  "src/xeno-trials-assist-counterplay-v239.js": {
    "kind": "runtime",
    "sha256": "d2bf8f2eceedfc2b957f37bb59d1f7c5a8092e218779b9ad874c68e6f8359778"
  },
  "src/xeno-trials-exhibition-ui-v239.js": {
    "kind": "runtime",
    "sha256": "246ae6fa5a74bab3b15b563ba19c4d19b74777310a528eb6683b4daf8764d223"
  },
  "src/xeno-trials-input-buffer-v239.js": {
    "kind": "runtime",
    "sha256": "db07009686ffc033af20e9085b7aa7434ed7d70476a1fdb2dc19b746292ebf2e"
  },
  "src/xeno-trials-stage-links-v239.js": {
    "kind": "runtime",
    "sha256": "eb0434d9fc9134d271158f5ad57227adec4b6dd805bfc30255afe89757416b6f"
  },
  "src/xeno-trials-transit-art-v239.js": {
    "kind": "runtime",
    "sha256": "42334ec3291d52a4b67ce34d39440ed8eacecad8cefe7d94ef3c94dd6ea6a07b"
  }
});

export function reviewedXenoTrialsDigestV239(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V239, path)) return reviewedXenoTrialsDigestV240(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V239[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V238 endpoint for V239: ' + path);
  return reviewedXenoTrialsDigestV240(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV239(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V239)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV240(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV239(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V239)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV240(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V239 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV240(result);
}

export function verifyXenoTrialsV239(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V239);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V239);
  assert.ok(successors.length > 0, 'Incomplete V239 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v239.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V239 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V239 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V239 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV240(path, receipt.sha256), 'Unreviewed V239 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V239 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V239 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V239)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V238 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V238 declarations changed: ' + path);
  }
  verifyXenoTrialsV240(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V239, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

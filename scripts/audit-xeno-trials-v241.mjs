import { reviewedXenoTrialsDigestV242, xenoTrialsRuntimeSourcesV242, verifyXenoTrialsV242 } from './audit-xeno-trials-v242.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V241 = 'b046c318df0173c312e071d8c6ebcd4d3c53eea2';
export const XENO_TRIALS_DECLARATIONS_V241 = freeze({
  "scripts/audit-xeno-trials-v240.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V240",
    "end": "\nexport function reviewedXenoTrialsDigestV240",
    "sha256": "7e86dcebf28795f159df4f4b57b02d7ece564368d5cec408e9114b8b78c06f52"
  }
});
export const XENO_TRIALS_SUCCESSORS_V241 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "080a199fa9cd11fb429b5d3b4a3876d4e5ca58a2a030f711cb2379686a4e5cd4",
    "previousSha256": "38a446e0a1a6f00426191c50f3a1166e06b751419b1ed5def2465fa1a0ec40c9"
  },
  "scripts/audit-xeno-trials-v240.mjs": {
    "kind": "tooling",
    "sha256": "9a9545b8616935befaa660cbb9cc77d78d1cba8c8e4dd5cc457a80f73b2e1f37",
    "previousSha256": "ce6c6e48a6dcc6a9ab3e3808d08d51dfca9b64c7384d058d7161a5b37b2f8a62"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "4b772183b7ce4d67f63b35518725b451349bb547d2a0f6be8523a0d2ab43ab49",
    "previousSha256": "610e58649d0794021a3541b64305d56f25feb329ee1797bc945f95cdd9b684a8"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "0a6b8cffbe6a96789750c8e00947be370f0dbe59c26dcb00b4be416542e403a0",
    "previousSha256": "fdafabd9bfca29abf8281044a507155eb6f9a664975997f23ade670efde5ac98"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "ad56e5caaa78dda753529322d4339b1e7bd6b7f4d8ab21c92b930ce76ca91218",
    "previousSha256": "0619b0cb7557bc091afa20633d8536a696f0a7d839df1cf00b552bc232d9e392"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "1d44c40c1fc5ea37b8b9a5aecb14a4cdf91ad92f3937743e8368b2cfaea060c6",
    "previousSha256": "66614e8292e1c9eda59cd2a1cbe54433f00208fba9c0a20447f211c2b514b3dc"
  },
  "src/xeno-trials-painted-atlas-v240.js": {
    "kind": "runtime",
    "sha256": "a3acb662885bc4dfcded6c144cbb29a1f368155652a4614478ced3214cf200b7",
    "previousSha256": "21cb2c76e4140c8ec8a1da2fa91e75247f49d75b852e6a211f8dbd20cb403a3e"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "a347b8ec41ff34d9599e44f385b4c74442618fe65baaa53d9d773fc3936b3826",
    "previousSha256": "7ffd7c0ee91bc4183988d02b29d93c9eeb94959c6f06c45ed339d79ec0524459"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "327d730561964db9cf98fd005e54d8cb732d367afcb70098746f9a46cbb238be",
    "previousSha256": "d5d0d37afbf6d110dea773ef432cc25a1e8eb112b63a275b47ca35b320fc6a1f"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "be4f5fc8c66f4ca378e85a714476c09788eb3c19c9ea764422ebbd2875c5e616",
    "previousSha256": "25fc25b855ae5c77219c90f5eba88b6c842064ffd0c2bba938980d329b2b054f"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V241 = freeze({
  "assets/openai/xeno-trials-v241/research/blight-combat-atlas-v241.png": {
    "kind": "asset",
    "sha256": "a2d240ffe21fbc19d971babbedc3f1ac4847170d1d651d5ee1f24fe5c8bee0f3"
  },
  "assets/openai/xeno-trials-v241/research/neomorph-combat-atlas-v241.png": {
    "kind": "asset",
    "sha256": "0a9b59bdd9f8fc2e0f575757491755c20e96c9085e50c9919b58e5f7b62477e7"
  },
  "assets/openai/xeno-trials-v241/research/prowler-combat-atlas-v241.png": {
    "kind": "asset",
    "sha256": "34bff067a52256bd2212010beb79c477c41b981c4f52c1a082af02e238f8d1d8"
  },
  "assets/openai/xeno-trials-v241/research/spitter-combat-atlas-v241.png": {
    "kind": "asset",
    "sha256": "d2e93aed89a9457d5351ac0fadf7c5b6c60ddcd94a613f826173f8301d504923"
  },
  "assets/openai/xeno-trials-v241/synth/combat-synth-presentation-guard.png": {
    "kind": "asset",
    "sha256": "8f3866d7090f596b37eecbbb00cb7a85ec947229cf38cb291d745e781ad92597"
  },
  "assets/openai/xeno-trials-v241/synth/synth-guard-presentation-low.png": {
    "kind": "asset",
    "sha256": "1096b3ca5ead748ce5361212938da5e0620301c5da2b51a7a2c9cd809c47179b"
  },
  "assets/openai/xeno-trials-v241/synth/synth-heavy-presentation-guard.png": {
    "kind": "asset",
    "sha256": "93d126ff77387f53e482c01d48ff02fcf6056be15a3e4b7081fe0c0c1a2487d6"
  },
  "assets/openai/xeno-trials-v241/synth/synth-trooper-presentation-low.png": {
    "kind": "asset",
    "sha256": "74d54d29cf506fcca2ec751049d9d692be141f29745d522df4519deef86cbb2d"
  },
  "assets/openai/xeno-trials-v241/xeno/ravager-presentations-low-atlas-v241.png": {
    "kind": "asset",
    "sha256": "b5432e9869e7b4bae418cda460a5f4edbf4cf7747e87d008019a2b6849cf9818"
  },
  "assets/openai/xeno-trials-v241/xeno/razor-claws-presentations-guard-atlas-v241.png": {
    "kind": "asset",
    "sha256": "4ffef64636530c066b90bb85b990982858c8bfcc178a5d4000b01cf62e40a5e1"
  },
  "assets/openai/xeno-trials-v241/xeno/royal-guard-presentations-guard-atlas-v241.png": {
    "kind": "asset",
    "sha256": "e26d51df6d43b2cd082481f39be58608aa9f56867f15ba1686a4cbbf7b3ae1a5"
  },
  "assets/openai/xeno-trials-v241/xeno/runner-low-anti-air-atlas-v241.png": {
    "kind": "asset",
    "sha256": "bba3c1eb4dce8e429845518b596e30ee7352e5c4e20176f9c22eb0c9c16b9c50"
  },
  "docs/forge/xeno-trials/V241-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "519dbee05f27d9abe929ffd2db916d457fab9f9c6855f74be07c18bb47169239"
  },
  "docs/forge/xeno-trials/V241-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "9dc3381131367f980418788e54eeafd942a6317acc1610e0c21b2d1c8031cb5b"
  },
  "docs/forge/xeno-trials/backlog-v241.json": {
    "kind": "documentation",
    "sha256": "b45204d516a5803043b47ec61ea003853675f887723f0a8e04fc87489cdc3795"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v241.json": {
    "kind": "documentation",
    "sha256": "13b8fb7668007970abbc81fecf9bd79941efdec1b7604043540ec1491e493f59"
  },
  "scripts/public-xeno-painted-admissions-v241.mjs": {
    "kind": "tooling",
    "sha256": "11ff3f7bfd2f1a5ed3e665db9b7fc72b91eac46cde4038da93a5705fd84eb697"
  },
  "scripts/verify-xeno-trials-painted-atlas-v241.mjs": {
    "kind": "tooling",
    "sha256": "1d3b4327fd7923cd971e1b6582f4b081e5bde49e6d657d730530dba2cbba7b4b"
  },
  "scripts/verify-xeno-trials-painted-research-v241.mjs": {
    "kind": "tooling",
    "sha256": "e549e8d5531814c3d0100d3eff3a5c24085bbf1eee7e7894e4029f8b7429c6c5"
  },
  "scripts/verify-xeno-trials-painted-synth-v241.mjs": {
    "kind": "tooling",
    "sha256": "52658e36d79df64a151ca11a830e86892b861a80534922c85f5731a7887a2a8e"
  },
  "scripts/verify-xeno-trials-painted-xeno-v241.mjs": {
    "kind": "tooling",
    "sha256": "d2b17b5f9c7565d0d7a6850f90ef282a83352e441c3fb06d631c5377e103f6df"
  },
  "scripts/verify-xeno-trials-runtime-v241.mjs": {
    "kind": "tooling",
    "sha256": "25fd18b8fb4d5cd6fe6a5a394753363f178b04bc46490381959098a2020295b0"
  },
  "src/xeno-trials-painted-atlas-v241.js": {
    "kind": "runtime",
    "sha256": "8b4aaffdfc7d02dc9b12dc161a5ee5ccc6df80cbddd31d16ec3cd5da9f9b42c2"
  },
  "src/xeno-trials-painted-research-v241.js": {
    "kind": "runtime",
    "sha256": "15e9e4931d52cbe1b3cdd86c375c1b8c1ad1d33192ff552b72ad2c7f826aee22"
  },
  "src/xeno-trials-painted-synth-v241.js": {
    "kind": "runtime",
    "sha256": "8a2a166083b272ca4b2a26a8a57a263a82efb521fc35f3b08f47f5bb425583a6"
  },
  "src/xeno-trials-painted-xeno-v241.js": {
    "kind": "runtime",
    "sha256": "fb72d832d1db8ef7e404cea5b4fdd6385e898114bbe298b761ba427c820220f8"
  }
});

export function reviewedXenoTrialsDigestV241(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V241, path)) return reviewedXenoTrialsDigestV242(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V241[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V240 endpoint for V241: ' + path);
  return reviewedXenoTrialsDigestV242(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV241(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V241)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV242(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV241(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V241)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV242(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V241 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV242(result);
}

export function verifyXenoTrialsV241(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V241);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V241);
  assert.ok(successors.length > 0, 'Incomplete V241 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v241.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V241 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V241 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V241 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV242(path, receipt.sha256), 'Unreviewed V241 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V241 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V241 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V241)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V240 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V240 declarations changed: ' + path);
  }
  verifyXenoTrialsV242(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V241, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

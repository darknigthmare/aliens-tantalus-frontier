import { reviewedXenoTrialsDigestV241, xenoTrialsRuntimeSourcesV241, verifyXenoTrialsV241 } from './audit-xeno-trials-v241.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V240 = 'e67eef228675d03ea89413cf39ad32c5ae5e78d8';
export const XENO_TRIALS_DECLARATIONS_V240 = freeze({
  "scripts/audit-xeno-trials-v239.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V239",
    "end": "\nexport function reviewedXenoTrialsDigestV239",
    "sha256": "4b1f07762b9c10eaa2243cc6b91716ac3b6d15c95c709a0cb4192c38ab7bedb3"
  }
});
export const XENO_TRIALS_SUCCESSORS_V240 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "38a446e0a1a6f00426191c50f3a1166e06b751419b1ed5def2465fa1a0ec40c9",
    "previousSha256": "9bad3bb5d139b97a10c6a5da82e43b00e72772309445a5e4e15980be7370d5b7"
  },
  "scripts/audit-xeno-trials-v239.mjs": {
    "kind": "tooling",
    "sha256": "682b226bef4b424b752f7e6fc1686cde3468624701d02901b0b5c958a46168ce",
    "previousSha256": "140e1da566120917dd2a1924a7cc951915c65f17fee4e5ffa59d8e498e525abb"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "610e58649d0794021a3541b64305d56f25feb329ee1797bc945f95cdd9b684a8",
    "previousSha256": "bb50cf9c53a490d0e6dfe653927c43c268fe644f6170fcea2b71c29f78f9ad9a"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "fdafabd9bfca29abf8281044a507155eb6f9a664975997f23ade670efde5ac98",
    "previousSha256": "02e7c2075afed053f90df9356b2fadf4402556de619b804fc96491d103c8851d"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "0619b0cb7557bc091afa20633d8536a696f0a7d839df1cf00b552bc232d9e392",
    "previousSha256": "10433d3e70afb3546f02d851a8a6de6d7be96666b2a19619471cd75d5538b2f5"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "66614e8292e1c9eda59cd2a1cbe54433f00208fba9c0a20447f211c2b514b3dc",
    "previousSha256": "99c10075fe2448edd1a359bd9a8a51cd7b4199d2b192931948e3847e5020169a"
  },
  "scripts/verify-xeno-trials-presentation-art-v230.mjs": {
    "kind": "tooling",
    "sha256": "9d5c9aaa5ddf4758d0b3706cc8e4d67b21c6078fa36b7300cf0baf106a023249",
    "previousSha256": "9775ff0f428b5b8a4f7b2321c21af0c47ba282ec1231bff5149ca2f94952e672"
  },
  "scripts/verify-xeno-trials-presentation-v230.mjs": {
    "kind": "tooling",
    "sha256": "9889a0cba0a818cf924b6df0f3985b2e3f3c981a35035c17b02cca03f7915fa9",
    "previousSha256": "fe1648d735e357fc50adeec2926243af7d12a9d31dde243e9aa1fc1c135f10aa"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "7ffd7c0ee91bc4183988d02b29d93c9eeb94959c6f06c45ed339d79ec0524459",
    "previousSha256": "2ddb6e3b4b9e9959f3f6051a993ef8c0d865451d545e3cb9d798a6f5e22ddc80"
  },
  "src/xeno-trials-presentation-v230.js": {
    "kind": "runtime",
    "sha256": "a093233c61efb65b7de0a736a0e8beeba24439a04e2027751a7a2d1823ba0962",
    "previousSha256": "24c296a96b23631b699b563edbc902e44f4ec84551f16610a6fab9e8ef7e5ca0"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "706ac6e5fe9a44a8a1980a92c3dee9dd7e6b51cc2142cd48650463b83441e83e",
    "previousSha256": "a208f4230665bb4c8bf47d9067b37d145d0ad11120eb07810d357bc5dfa405d4"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "d5d0d37afbf6d110dea773ef432cc25a1e8eb112b63a275b47ca35b320fc6a1f",
    "previousSha256": "9ff0ee561ded647b2d8d79649afebb883ee380925182a0e3727bd81a3a889591"
  },
  "src/xeno-trials-selection-motion-v230.js": {
    "kind": "runtime",
    "sha256": "5f64b318cc1ea46fd5b82f044f7938850ec9db4283b37d7511e36f0bc1377fb3",
    "previousSha256": "626dc580ed2fecfaa6d044001bcd4c240158237293756f86ac9cb3d87ab29866"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "ac7a98dbce2418c116f3eebbb3d2ca6eecca13b84411f3436a9d8fb02e6edc40",
    "previousSha256": "cded94072a878c7e9481391438d312d8ce45893d1889ad3c4daa9bad801c54aa"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "25fc25b855ae5c77219c90f5eba88b6c842064ffd0c2bba938980d329b2b054f",
    "previousSha256": "29efc427d7f9345b944dd7a67eadbfcac7536b55c7f07a0f867465a2e2e40694"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "c891fde527fee1bef8b08a55b1b562fe7a29253a2331d32cf95315ba67513103",
    "previousSha256": "b369435e0a335b427a7b57a3d0d47d8d5e13bc666941efe0a5f582b196e3271d"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V240 = freeze({
  "assets/openai/xeno-trials-v240/research/neomorph-presentation-atlas-v240.png": {
    "kind": "asset",
    "sha256": "ac040a692c81182c55b7cdbc3b0f9903b6c3ce088e4c17c2ee961a1d69a6b280"
  },
  "assets/openai/xeno-trials-v240/research/prowler-presentation-atlas-v240.png": {
    "kind": "asset",
    "sha256": "74602166e619f55233e7d641b8cf7f7bfa938fb1b4cb68c7f47ad79aa9df4258"
  },
  "assets/openai/xeno-trials-v240/research/spitter-presentation-atlas-v240.png": {
    "kind": "asset",
    "sha256": "f635c6de54e353174dd6c946a4529a6c146984ae6fe417d162421231d8566592"
  },
  "assets/openai/xeno-trials-v240/synth/combat-synth-actions.png": {
    "kind": "asset",
    "sha256": "527eaae7aef8c1dbe0d4dd86077855a867dcc196777c40504eb74c2af2aaa0f7"
  },
  "assets/openai/xeno-trials-v240/synth/synth-guard-actions.png": {
    "kind": "asset",
    "sha256": "d0d620cc7a9af5c8d3419638b492ae6cfaf818bccc831c0d62f0c9f1c9d4b45e"
  },
  "assets/openai/xeno-trials-v240/synth/synth-trooper-actions.png": {
    "kind": "asset",
    "sha256": "2927f5f057fd68505e64d61e783a4b00860c549133e48369b03e3a7711d83058"
  },
  "assets/openai/xeno-trials-v240/xeno/praetorian-avp-light-intro-atlas.png": {
    "kind": "asset",
    "sha256": "f7e69b5a8d35106e1c0530d82c162645ea2234814a4970d25cdd1b753af1f7bb"
  },
  "assets/openai/xeno-trials-v240/xeno/runner-light-select-atlas.png": {
    "kind": "asset",
    "sha256": "20e7c03332f33a1d2c823bd3bcb72906dddbbb06fc84d1fb6f109cc11ac85c6c"
  },
  "assets/openai/xeno-trials-v240/xeno/warrior-light-victory-atlas.png": {
    "kind": "asset",
    "sha256": "6338e38aa43b7b729b7072cf7839710adf50661fdaa019bab9b97190e5f0e176"
  },
  "docs/forge/xeno-trials/V240-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "6f7f0a5e86a9664317b21bc5d028288780d6d654fb837146fd1470d8fb00928b"
  },
  "docs/forge/xeno-trials/V240-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "bca8f0a7aa023a55ec9c2be60fa0e4747442e5be8316d35be2d271058734c625"
  },
  "docs/forge/xeno-trials/backlog-v240.json": {
    "kind": "documentation",
    "sha256": "e9559c0c5b53928124ce8c8305286b8f0d538e4a99088bf176a77fb6d7ee770c"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v240.json": {
    "kind": "documentation",
    "sha256": "3939586ccef0b6c668c9ceb9b1dcc2bf53b54db26babb65c2f97677f27c790c8"
  },
  "scripts/public-xeno-painted-admissions-v240.mjs": {
    "kind": "tooling",
    "sha256": "63008e27ff3b623a7d69692d96a35da90374fd9ee3ab7a9e1e426c603b3773c7"
  },
  "scripts/verify-xeno-trials-model-training-v240.mjs": {
    "kind": "tooling",
    "sha256": "d451fdc65a88d8775640aba174b30745fd2edfd837c992b7116fe681716ad241"
  },
  "scripts/verify-xeno-trials-painted-atlas-v240.mjs": {
    "kind": "tooling",
    "sha256": "9eba2d075f5aa318b9cab6d02802e8b58221c351b073cb5f4e2c2a0ef2af8b13"
  },
  "scripts/verify-xeno-trials-painted-research-v240.mjs": {
    "kind": "tooling",
    "sha256": "a815f4216734ed76b831697e808267430481cffe9956d3938ffaa662065b48b1"
  },
  "scripts/verify-xeno-trials-painted-synth-v240.mjs": {
    "kind": "tooling",
    "sha256": "481a05776a9a76f9f89e603b14f577e0dbf3f10b4c9f6a64e5c6512462176ccb"
  },
  "scripts/verify-xeno-trials-painted-xeno-v240.mjs": {
    "kind": "tooling",
    "sha256": "26a6426b184705d3fd4e0ebc8fd1a5dd002097b32b293fdd6336b29fbbea3957"
  },
  "scripts/verify-xeno-trials-runtime-v240.mjs": {
    "kind": "tooling",
    "sha256": "d24459eeccef2aae5d9b97f3560c46a6eb9633bc0335c385156ade5dc23876d9"
  },
  "scripts/verify-xeno-trials-ui-v240.mjs": {
    "kind": "tooling",
    "sha256": "85ec9c390f949b1986cd4c6a5cd45ce229e868c4398e0717dcc4ea810db1c292"
  },
  "src/xeno-trials-model-training-ui-v240.js": {
    "kind": "runtime",
    "sha256": "e497aed4bbfb7ec85bcd8bfb5199cd511cd22dc39962e0f45270febcf7d4fd64"
  },
  "src/xeno-trials-model-training-v240.js": {
    "kind": "runtime",
    "sha256": "d6053c71cc82229d7a0ad8cfe547187b423c2b6a5b6d9483a4bfab8006c6b8cc"
  },
  "src/xeno-trials-painted-atlas-v240.js": {
    "kind": "runtime",
    "sha256": "21cb2c76e4140c8ec8a1da2fa91e75247f49d75b852e6a211f8dbd20cb403a3e"
  },
  "src/xeno-trials-painted-research-v240.js": {
    "kind": "runtime",
    "sha256": "1b289b3686dec9b576a28d5d9b552ba0fa0228bc816aa9d17ac9833183ddc3d1"
  },
  "src/xeno-trials-painted-synth-v240.js": {
    "kind": "runtime",
    "sha256": "ff17d1eab49060b767e7ed352a64f9df124bbbeb830623957bb5f928aa06ca4f"
  },
  "src/xeno-trials-painted-xeno-v240.js": {
    "kind": "runtime",
    "sha256": "47c8fccf9f476c87145f5d2a0aae283bd9aedcafa1f48e49850a83ea9e4566a4"
  }
});

export function reviewedXenoTrialsDigestV240(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V240, path)) return reviewedXenoTrialsDigestV241(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V240[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V239 endpoint for V240: ' + path);
  return reviewedXenoTrialsDigestV241(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV240(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V240)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV241(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV240(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V240)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV241(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V240 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV241(result);
}

export function verifyXenoTrialsV240(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V240);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V240);
  assert.ok(successors.length > 0, 'Incomplete V240 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v240.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V240 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V240 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V240 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV241(path, receipt.sha256), 'Unreviewed V240 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V240 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V240 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V240)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V239 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V239 declarations changed: ' + path);
  }
  verifyXenoTrialsV241(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V240, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

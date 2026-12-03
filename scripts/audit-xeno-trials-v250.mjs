import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V250 = '409126f5ce4b4ca5e63a17f3448a94a139b26409';
export const XENO_TRIALS_DECLARATIONS_V250 = freeze({
  "scripts/audit-xeno-trials-v249.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V249",
    "end": "\nexport function reviewedXenoTrialsDigestV249",
    "sha256": "11ab176d6d6904fa7efd07968d1ec3326243c0e47faf296db075014ab3c3aad3"
  }
});
export const XENO_TRIALS_SUCCESSORS_V250 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "72fed5d9478f8a993a4831813a4d29412e6412c5314ccb84f7d4d56cdf816507",
    "previousSha256": "fc65122bb3d123a524876f0b4a1bb299ef23ea6b971b9ce97293bd89b00d6b4b"
  },
  "scripts/audit-xeno-trials-v249.mjs": {
    "kind": "tooling",
    "sha256": "5e476d3fea593d027ba3bcbac589d3373f27802b88d0c57e86b13260776eeb55",
    "previousSha256": "9b777e5bdce19cfd102fe754d0587b7a271352bcb6ab623705325086bbb4cb1b"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "864892b27878753d7fce960357579cffa28b15d8c248ec02a1af47f4b1c66140",
    "previousSha256": "0ee87ea3025339620d236e611dfcb6c48e4ba11df3c256d853bad04f90864ed6"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "ac904556719fe6bb62f4b4d78c1f5d80834f3d0e5934acc2e70e2b896f7ad682",
    "previousSha256": "95d7ef82773ecf9c072e4b9c261ed88df07113bc6da63477cdfd16c4b5d7e49e"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "cb6574a16dd65e91b98d4cf3dd62e005d43073cf5494e96ae5b11c16e8aa0812",
    "previousSha256": "509d1ced9c49e095110415ca403c29c486ec5cf52c7b6c569d7a8ebdd7e20f7e"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "227800e7e7a0236aef2ee03d40188486c73772dda7775699f53e43541824dcd7",
    "previousSha256": "23bcef1f5fffe64ecfcbd80b922d24582ac6f95a20ec2286781e8d4044e6dae5"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "ae8d92221849c3e3e43aeb5dd9506a0344da1bb7e145407ca6e7cdcab65a83ff",
    "previousSha256": "4bc90b7781ddd85f3359c79f957f98a776d93265e2bbc135372563d62f89191f"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "9d7b8ea655d6165bbeb0078cbd422d376c920ce0fc6a09c2e81a46c048058319",
    "previousSha256": "aec1a2913d2d3dfc503bbaa22d0eb0c21f487597f45f24a71b6a514610bfbe3f"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "bc0da3c5b10d3d664213e24e39107ba8de9e50c1eedc6a9974a488271f50bf3b",
    "previousSha256": "3f5d10672bfd1cc66598056714ccf0e7e9e5dfba6433db2b7eb5238ad391c5f3"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "1eb161a16877c22414cd391811998ee6b3f5021a4df49cda9b214744d2a904a1",
    "previousSha256": "175180b9ecce95c9aad4f173a601dc7d2609989fd22b4310470b6edb65cea982"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "05ac7947e7672d470cf7101eaa4e8669ea69000ff8c3bb1c7d02cd25f91f9caa",
    "previousSha256": "80e8bee095a23369944ddb56f3dde1b0a7d754d786e06c908b100b575508579e"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V250 = freeze({
  "assets/openai/xeno-trials-v250/humanoid/drive-engineer-chair-suit-low-evade-atlas-v250.png": {
    "kind": "asset",
    "sha256": "99eb7707a2d566318d64a2a090a77d269385d97b066e73037cff806de16dd8a6"
  },
  "assets/openai/xeno-trials-v250/humanoid/engineer-armorsuit-heavy-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "a337991bc74adbafa07d62eb20fc44692bec883174c706c8fa8989656f8fc74d"
  },
  "assets/openai/xeno-trials-v250/humanoid/engineer-battlesuit-heavy-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "6545cc01ea7ffa0375a1042fa675c2046ff5dde9324628a0692becc1f6b278d4"
  },
  "assets/openai/xeno-trials-v250/humanoid/engineer-respirator-low-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "e9c3a77d29af8978a3caaee2a9ad329bb35afc43eaa28663ccd3cb9587efd605"
  },
  "assets/openai/xeno-trials-v250/retries/big-chap-anti-air-low-atlas-v250.png": {
    "kind": "asset",
    "sha256": "4203c7c59bfc0e31da41ee58b2d933628e43859b068726175ec5485a0fe0c74d"
  },
  "assets/openai/xeno-trials-v250/retries/deacon-low-evade-atlas-v250.png": {
    "kind": "asset",
    "sha256": "c356a5ff5f13ffe99bb4c97ebe17976643d884f855d785451bd157657fdba4e2"
  },
  "assets/openai/xeno-trials-v250/synth/combat-synthetic-avp2-heavy-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "ac2fb7548e0e173a9dbefe23ff384e749d23fb7b7b5bfba53d25b19777ff7ca2"
  },
  "assets/openai/xeno-trials-v250/synth/david-pack270926-light-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "1d9ef6cd7a2eda3004c4a52e700387d8bc91b3edfa5518c3f47ad67428f49ee8"
  },
  "assets/openai/xeno-trials-v250/synth/hazard-joe-low-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "0f84f0f9fb01912441496276600f8750f1c6cac4513c3abd40946c0502d213ef"
  },
  "assets/openai/xeno-trials-v250/synth/synth-warden-anti-air-low-atlas-v250.png": {
    "kind": "asset",
    "sha256": "98d8dbf7e002bdc9a78b5f5fe6002ab46db54c180eae2f9b0c887b18dad19ced"
  },
  "assets/openai/xeno-trials-v250/xeno/drive-acm-crusher-low-evade-atlas-v250.png": {
    "kind": "asset",
    "sha256": "5efe74a74600e0f4cc6e671ff9e6de1f381d7292b8894fa13d460899b9578234"
  },
  "assets/openai/xeno-trials-v250/xeno/mantis-low-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "049e5997e87f53cee591bf798338edd3dcdfc902f20be117722b9c69827d3d38"
  },
  "assets/openai/xeno-trials-v250/xeno/panther-low-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "3dad04445f4283ae9d62879391287279ba048ff6f32fda44db55cd0970474276"
  },
  "assets/openai/xeno-trials-v250/xeno/xenoborg-anti-air-guard-atlas-v250.png": {
    "kind": "asset",
    "sha256": "db517e5019a9108900c8104a597c2b876b1b81e3feb581646ee1b8a0abe449b8"
  },
  "docs/forge/xeno-trials/V250-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "ddf2e6428bb7751476d2a8499698edcee27b46e938dea9edbb41fc07d71c19f5"
  },
  "docs/forge/xeno-trials/V250-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "0c6b9d9d12031ad72bf27de9fa16d8c352998bed1c546b37615e4f3a3d4c1526"
  },
  "docs/forge/xeno-trials/backlog-v250.json": {
    "kind": "documentation",
    "sha256": "913c858e02d71df4feddebb0c4b4d8ef45c904bcae95b4c3cfa11fbd4bad4f2c"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v250.json": {
    "kind": "documentation",
    "sha256": "1c8c3fea7feb77858c67dd3fd1d60cecdada13fe0d3d319c7a7136b55cdbedc2"
  },
  "scripts/public-xeno-painted-admissions-v250.mjs": {
    "kind": "tooling",
    "sha256": "981b20985b95333e06b850845f01e20381e54d3a7ef686003acecf1a93c0f4a1"
  },
  "scripts/verify-xeno-trials-ai-v250.mjs": {
    "kind": "tooling",
    "sha256": "7f03412cfdb6da6bf8f18d975db2fafae2852ae1e8eb9783ca195ccf527de978"
  },
  "scripts/verify-xeno-trials-painted-atlas-v250.mjs": {
    "kind": "tooling",
    "sha256": "f035fc7854ea0ae34f34ad917e87002b8a88b88be9267896e86f2a0f180a1f94"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v250.mjs": {
    "kind": "tooling",
    "sha256": "b70af095b26de4ad0c8a5f8f67bd2985a279929ed616318bc4a8a0bf10009648"
  },
  "scripts/verify-xeno-trials-painted-retries-v250.mjs": {
    "kind": "tooling",
    "sha256": "2d0237a2a19b604f58a157c4b6eaaee137b329fa6518cbd5c037248d5bd7d809"
  },
  "scripts/verify-xeno-trials-painted-synth-v250.mjs": {
    "kind": "tooling",
    "sha256": "e3e356c7895ffee3861980e519e9a2aff025b18911647bf06cda2602e16efa12"
  },
  "scripts/verify-xeno-trials-painted-xeno-v250.mjs": {
    "kind": "tooling",
    "sha256": "28d2406ec53128e3df00662c0796fcf935f17173286c00716814a5b3424666e0"
  },
  "scripts/verify-xeno-trials-runtime-v250.mjs": {
    "kind": "tooling",
    "sha256": "29ab099961a80f1809c3fb519dcadd0f73b3d030b5da64178e00249314ee2358"
  },
  "src/xeno-trials-ai-v250.js": {
    "kind": "runtime",
    "sha256": "cdfaea651837d2da14935c2dec5307bab13140d5b209acb0cd59959d11da5a3f"
  },
  "src/xeno-trials-painted-atlas-v250.js": {
    "kind": "runtime",
    "sha256": "eaf548359c5e1b520b65d6b953ec682948cfa31af001233cfb1f124b3aad48f8"
  },
  "src/xeno-trials-painted-humanoid-v250.js": {
    "kind": "runtime",
    "sha256": "d7af295e54e1be5a3a28338967cecfbbf059cd37a7bfe9b1b9cc362b0fea42e4"
  },
  "src/xeno-trials-painted-retries-v250.js": {
    "kind": "runtime",
    "sha256": "1888ea1d54ebf7020da1d711f967db0a31c7f008c1cd2b61fdca1d851b5d72de"
  },
  "src/xeno-trials-painted-synth-v250.js": {
    "kind": "runtime",
    "sha256": "e01cac1c5657ea81e37e177551e5869573a57ebfcb17eea99bc362f1c31b100a"
  },
  "src/xeno-trials-painted-xeno-v250.js": {
    "kind": "runtime",
    "sha256": "94ec1c66d970a710f7c1efbf2c723750aaaf9a55d1e67829dd9bd592474604c5"
  }
});

export function reviewedXenoTrialsDigestV250(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V250, path)) return endpoint;
  const receipt = XENO_TRIALS_SUCCESSORS_V250[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V249 endpoint for V250: ' + path);
  return receipt.sha256;
}

export function xenoTrialsRuntimeSourcesV250(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V250)) {
    if (receipt.kind !== 'runtime') continue;
    const current = receipt.sha256;
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV250(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V250)) {
    if (receipt.kind !== 'runtime') continue;
    const current = receipt.sha256;
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V250 runtime input: ' + path);
    result[path] = current;
  }
  return Object.freeze(result);
}

export function verifyXenoTrialsV250(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V250);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V250);
  assert.ok(successors.length > 0, 'Incomplete V250 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v250.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V250 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V250 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V250 receipt: ' + path);
    assert.equal(sha(readSource(path)), receipt.sha256, 'Unreviewed V250 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V250 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V250 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V250)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V249 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V249 declarations changed: ' + path);
  }
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V250, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

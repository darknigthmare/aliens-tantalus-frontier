import { reviewedXenoTrialsDigestV237, xenoTrialsRuntimeSourcesV237, verifyXenoTrialsV237 } from './audit-xeno-trials-v237.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V236 = '9370c0f68fb35c31f6d98d7d840e530e3f04e5dd';
export const XENO_TRIALS_DECLARATIONS_V236 = freeze({
  "scripts/audit-xeno-trials-v235.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V235",
    "end": "\nexport function reviewedXenoTrialsDigestV235",
    "sha256": "f19008073abcb686ff99b149f2a47d09841e25520308f1c1f27afd70a9cb7cfb"
  }
});
export const XENO_TRIALS_SUCCESSORS_V236 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "de8232a42dbea8f51da5c24920fc2929b82bb6f963ff3d3c0aba5d539cb2b844",
    "previousSha256": "e01fe772c70d63f3b20ef632ccc7726e893d90557ab8aace216440809f7b9f31"
  },
  "scripts/audit-xeno-trials-v235.mjs": {
    "kind": "tooling",
    "sha256": "a81a49fd594405f8c93a1a05e9935fcdb5b29757ddf8a241750524cdb919a9ab",
    "previousSha256": "e264169378bb437bc177b761d83fd1eae2bac040303c0b9e27b7fe0485ddff3f"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "a8d086c411c08a5c319320f1d6023ca7adbc502f19cd8352e91ca50de6ed4db3",
    "previousSha256": "a95161a834ef6f59267a1301c1f7167bcbcc434d9e86b043a2a1b554b7e9470e"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "94430ea0787dd06da836f0ae1ccd71d766c5b87daec8ea4eb77db3c556d44bae",
    "previousSha256": "6f0f70f0ecf9138aee9bb84f2ab1e2589c100a64835a376768f112d33ad381fe"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "a4aba9c7a78c0d8ec80586b05e17ad18b2f84e3206b04f444389cd2315e09bd3",
    "previousSha256": "7b34743267e6db1193b67cbb0c11e794c283aeff9896a2e3b17ce366b8fa8805"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "b23df00906f596a45e8a9ff827780da595b95601dacfb1196833ff6da59a3e5f",
    "previousSha256": "9c2a3cd9656bf8b35c24d4e27f447fe3ce34066bd9463fed9a1634110aa65d61"
  },
  "src/xeno-trials-assists-v232.js": {
    "kind": "runtime",
    "sha256": "6450206acdab1d9b0db47de001013ac5d0b70489b8b8ceb3be90b13d34424b44",
    "previousSha256": "e36fb44a1993224ead8d7aa3e0bd273f76a93a48e604cddf9dbf292f3021fa8a"
  },
  "src/xeno-trials-character-route-ui-v231.js": {
    "kind": "runtime",
    "sha256": "18c0d7c70dfe7246750956ff16a6dea36162fe74afaf2dbd316c4d2faf6e6355",
    "previousSha256": "ac826ba333700f291bdf15fb3c3b62a0f1827706a862e2409c97a26b559be57c"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "31ba5602f5ce28bc2e418836049c13ed59d5ec62d3dfd2a1ed1d9da663beee2d",
    "previousSha256": "366225129f61f96878e46487ea7c3cd3e6cc32ee3576bdd2a5115e95c8e88af3"
  },
  "src/xeno-trials-modes-v119.js": {
    "kind": "runtime",
    "sha256": "d178997767fb62d7219723d7b70803ce65255712b5cdc0bae921ebee9f7233e4",
    "previousSha256": "f02864cc04f987047d95ed43326beaf84f84f2cc06a33d24d929f4aa63089f78"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "a208f4230665bb4c8bf47d9067b37d145d0ad11120eb07810d357bc5dfa405d4",
    "previousSha256": "3d629278d3fe881e3c1c4fb784e50177f5dd484ca4142fab811eacc477d735af"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "9c88eae2f1ebb450679aab1ab827a70eaf852b56be4946d20a7ee8e433f621d3",
    "previousSha256": "08b13b575927ffe77c1e3c6c535c5731e75bbd6471b1bec6477d52f18e5df32e"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "a02e566f56d14ee35bdbd6613a36b0550ea92943bb32ae8fbdb255095010943c",
    "previousSha256": "e6f8128110e427e397232afd4014725c2acfbf9f398a70cbb482989ec7287cbf"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "bb04132cea19e594a22b7bc53fc428cee1a9c1dc93048de9f3017f07621ce2a2",
    "previousSha256": "4c986de611d0699ba7d4e0b8e587ac878ffad2a91f4429944737449889289683"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "3518f53ee5e1fba35c130e26cc120b49b8950f1f33bc812bc3d3452fb2831456",
    "previousSha256": "622b7680dba9134b98a773ee7570a5c72f39383d8039b5dbe98daf3cea35d01b"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V236 = freeze({
  "docs/forge/xeno-trials/V236-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "54425a5f9e3bea5333441477b1139ea3f5d4c838b83c6e6c1ba7c20cb755dbe9"
  },
  "docs/forge/xeno-trials/V236-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "5d813aa65a600f21c806c7d596dae9d0b578d9111c2b3b6c148335a2240c9532"
  },
  "docs/forge/xeno-trials/backlog-v236.json": {
    "kind": "documentation",
    "sha256": "39489803bfc1908ae29e2596109d9672c93e8b5473aacd6f4f72f5ebda358a0f"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v236.json": {
    "kind": "documentation",
    "sha256": "e3c640c8c3c24270652ea39a7008085394ef25ff644df084066eed3b1768c274"
  },
  "scripts/verify-xeno-trials-character-routes-v236.mjs": {
    "kind": "tooling",
    "sha256": "54821afccfde1b87a9944b7f7a6aa4bfdcb13b6d88e3f0f8ff78aa4121200aa6"
  },
  "scripts/verify-xeno-trials-coop-checkpoint-v236.mjs": {
    "kind": "tooling",
    "sha256": "b878d56bede2122386eca7cfb55575bb787e5dd4d4c3fda1fd82cf5afce83b29"
  },
  "scripts/verify-xeno-trials-duo-v236.mjs": {
    "kind": "tooling",
    "sha256": "7387aea62f9895f57f2a95296aacb1fd03443be3fb11c02d4542d77eae405c05"
  },
  "scripts/verify-xeno-trials-investigations-v236.mjs": {
    "kind": "tooling",
    "sha256": "0a4ed77053a48dc4f323428e31b2262243cef47838fe42a98a1bc40a43f724dd"
  },
  "scripts/verify-xeno-trials-replay-v236.mjs": {
    "kind": "tooling",
    "sha256": "0f7a228205c88f4dc8b7f83f99e576f78c783f3839350ccb21ceaf2b5fc8292c"
  },
  "scripts/verify-xeno-trials-runtime-v236.mjs": {
    "kind": "tooling",
    "sha256": "e71ccecc9239c4f951b170a7fedf204fae419c556b24f2abe44345f6eb1f4d46"
  },
  "scripts/verify-xeno-trials-ui-v236.mjs": {
    "kind": "tooling",
    "sha256": "d732377d05d7b87561dcb9a1efc0c0f0bd2d6e0d64df860b3c52c8dcfc91642d"
  },
  "src/xeno-trials-character-routes-v236.js": {
    "kind": "runtime",
    "sha256": "dd2fb3c0abfa4df39372767bca94fb09bdf750411ddf17779ec9944c0b4b6b13"
  },
  "src/xeno-trials-coop-checkpoint-v236.js": {
    "kind": "runtime",
    "sha256": "d8870d7d21fe1fea8a00c968241597a0b0fe136389afde22517a5555010d8f8d"
  },
  "src/xeno-trials-coop-ui-v236.js": {
    "kind": "runtime",
    "sha256": "11a72493271a988ae975124f8fcb8a4b3132ed4642d3f727d660fbbe3ec666c3"
  },
  "src/xeno-trials-duo-v236.js": {
    "kind": "runtime",
    "sha256": "97fa82dacc54d614b8e0ee3f7ad0c3d5da2ad656ffc4cb4351a4da39c66a088d"
  },
  "src/xeno-trials-exhibition-ui-v236.js": {
    "kind": "runtime",
    "sha256": "0d8fba54cbeb302048765d8eac3aabe8542f8a12881221af0ceb6446729cb3bc"
  },
  "src/xeno-trials-investigations-ui-v236.js": {
    "kind": "runtime",
    "sha256": "30f15c913d3a5f23e24e333b45bcf12777898570d7cc504650e4e6653cb603f0"
  },
  "src/xeno-trials-investigations-v236.js": {
    "kind": "runtime",
    "sha256": "18f6548042588fbbd2f68e1064070595aaff1d02bd5502a430baed400559b968"
  }
});

export function reviewedXenoTrialsDigestV236(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V236, path)) return reviewedXenoTrialsDigestV237(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V236[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V235 endpoint for V236: ' + path);
  return reviewedXenoTrialsDigestV237(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV236(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V236)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV237(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV236(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V236)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV237(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V236 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV237(result);
}

export function verifyXenoTrialsV236(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V236);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V236);
  assert.ok(successors.length > 0, 'Incomplete V236 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v236.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V236 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V236 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V236 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV237(path, receipt.sha256), 'Unreviewed V236 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V236 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V236 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V236)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V235 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V235 declarations changed: ' + path);
  }
  verifyXenoTrialsV237(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V236, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

import { reviewedXenoTrialsDigestV235, xenoTrialsRuntimeSourcesV235, verifyXenoTrialsV235 } from './audit-xeno-trials-v235.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V234 = 'cb2bbc7f8c5bb4cf5a55d580d4c6e2afe4d7b196';
export const XENO_TRIALS_DECLARATIONS_V234 = freeze({
  "scripts/audit-xeno-trials-v233.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V233",
    "end": "\nexport function reviewedXenoTrialsDigestV233",
    "sha256": "3842e4411fbd7ad2c0ff3f872891e548191860f6ea1a0783c73a31925e6793be"
  }
});
export const XENO_TRIALS_SUCCESSORS_V234 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "2a4daaa9cebac60800638ad0fcde00a709dfd1a04a9e401ea0e3f15a5b324aa6",
    "previousSha256": "b1ae25a90520f4fd4d801fd1216b78f791a4135a02add359b1863bf6e916bf18"
  },
  "scripts/audit-xeno-trials-v233.mjs": {
    "kind": "tooling",
    "sha256": "a0c4f169c7289f2be5f5b2dcbee07b9e614ec3babb5794c738deb436ca40d29b",
    "previousSha256": "7ee047e803ebed5775c5058acaecfcd7c7213aef4de9d373d308d3d26b3a500a"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "46421c5efced3e1728aae73406bbdeebd999771066ef1b3e4f02f7c618945d1c",
    "previousSha256": "d6603c555e726dd79f3a599edf14c0bcc528a55ee6805c4a6bf691a20e63de79"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "57a74d1f68a5aeb2e1e4aef4f5a573142e5b407e40dc3a7ab1a5ad3990a9793a",
    "previousSha256": "48763a5ed8f10fb61a54fe2f9b8d1613b90b8a1a0308cbe53182e798af905d77"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "ebd4f9f82e8899eb31f4a692cd76cb3c1bb3711a18865acb64b4448f4dda4a65",
    "previousSha256": "395cc2b5e11347fa846bf02ce7fed5b408da0f9802527ed23aeb4fe29049960b"
  },
  "scripts/verify-trials-navigation-v163.mjs": {
    "kind": "tooling",
    "sha256": "8b9bcea55a7bc85b6a394017963f9dbb1b994b3bf67fb286769e14a79f763e37",
    "previousSha256": "ec2084f970fb886d0a3297a33a8f2a4d3b7152d9f576cdb59713577671626a5e"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "6618c4b6255bebc7c715431c5745398b00b3d9a47f877c6f24465be1e475ba7c",
    "previousSha256": "9acaaf2ce3a8c495cccd20ec757b5bc228fbf8d85db497619626ef0d734504ba"
  },
  "src/xeno-trials-character-route-ui-v231.js": {
    "kind": "runtime",
    "sha256": "fd7c6840610c9e9cac6e11136670e0e044b4634416467877dab8af2b309f2842",
    "previousSha256": "7e0d9de9ed9e8dc49ce6cd9e1e28ddc8c62640cd65dcbc5c464ddaf7c68007ab"
  },
  "src/xeno-trials-defense-v208.js": {
    "kind": "runtime",
    "sha256": "590318ff3272d270ea7e5498c978351a04f70b37f780d00025a37e4d12d42ad8",
    "previousSha256": "242ced17b2fb6e1e90b64c3f99eab740361829eb900f3f7406a9ac5a0370b719"
  },
  "src/xeno-trials-duel-checkpoint-v197.js": {
    "kind": "runtime",
    "sha256": "c8863d269e03dd16144962cdee70b2e9d0ed0a0ae49ebe094c3e9ba418129e75",
    "previousSha256": "30eb2512e881d7ba4e90bdf846bbe6d59b0d39dae95ae79926cb19cef5947503"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "7cd5f65cb4b39b2a9d574b45ea6bb215a7293ad66c921b8b2d6fe8fa08ed84c8",
    "previousSha256": "cd5910d964265ee7a77fdc5d7e6c76a51050773a216f4a83145d27cd8498ee60"
  },
  "src/xeno-trials-exhibition-ui-v232.js": {
    "kind": "runtime",
    "sha256": "424775ff2fb48042aaccb2417fe97ac126c0647a6cf7184b91291afecd28bc57",
    "previousSha256": "7732d652417fb73f8e8fa410ab006228b4fd75cd030568225255b92d00e47db6"
  },
  "src/xeno-trials-horde-checkpoint-v186.js": {
    "kind": "runtime",
    "sha256": "e0801c903c011bc405bb25f0bcb5444d48ea4d295d9350f381ede4a43e7f15b1",
    "previousSha256": "18c1858b90c41af2c625756a2f3f8bae3451f9bc7dbb6b7ba88d3cdd38e02c53"
  },
  "src/xeno-trials-local-input-v232.js": {
    "kind": "runtime",
    "sha256": "4d49ea3b8acbb3d9a866f376c2272136b67357641af7739c5dd9afd95dfbf299",
    "previousSha256": "9493bb5d87f029f7bd7ab7fd94b9e7dc99ea93f4440be96278e91c5b9a98341b"
  },
  "src/xeno-trials-modes-v119.js": {
    "kind": "runtime",
    "sha256": "396905c21831d46594a7871a5234fd0bcbea5bcd3410dcbf90529d46f0f32ed1",
    "previousSha256": "54d0fb69cf09678303b6b1b38e90074af715037152493b875f4e29d9352ed787"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "398929fd99e739545abf6133e14902d2a9ff39c2853704ef020b9ecb2a240695",
    "previousSha256": "25ac139cf268c2ff13811ecfb7fba9a38d8bec8e9e281138ea43fbd08b1f4ea3"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "e9a18feb3b125c429b9c9eeab57039a1d6bc85d3b0c73fe850fdac8cc9243158",
    "previousSha256": "4813ce55b25582acd9777940b8bcb43dbb849ec11ed1be1545beda16cc15da67"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "7f042b8abc3b329da863205d3f81cb8bca1a69dbc54e87ca3ff654a9d1a6b37d",
    "previousSha256": "9a654b8306d6c400543b81d08966b47343493f1babc1e25cbcfc14119b661a96"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "88fd04d9e04e956dc26f96189400770f4d57da310afce24da3ffbb4872000490",
    "previousSha256": "1e0a92a371b3973735476e5074541b5ca613a7866db2f7aa41e7c24bb70c2648"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "2785e209722031c6a334ed31dda80a978fa30e60edafafa398376afeb97ee075",
    "previousSha256": "b340e6e0102c0c216ce1f9d3f82f5783aadf328a3b6e9ddc0f5c7140992c3a6f"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "2df01f5bb3bfde88bb35306a2557c2edb718f6ed5245a2c03c6194392262ae93",
    "previousSha256": "d2dd2fea10ead8d96f923f97e5cd48bef6d3c8566ffd23cf259ee819d5cb8157"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V234 = freeze({
  "docs/forge/xeno-trials/V234-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "aa58f46f1b4e4bbf2b5494ca0ed85ff8f063df5294cb838674509fd8f94b6097"
  },
  "docs/forge/xeno-trials/V234-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "23d46b3a8c9b8d6d9b5c5a47548ab82c352559aca00830f8155fc2b8ed1f19a5"
  },
  "docs/forge/xeno-trials/backlog-v234.json": {
    "kind": "documentation",
    "sha256": "227b48d47bfef34da4aa21e89760721b95fd7539821d36783d358ff0a7c895c2"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v234.json": {
    "kind": "documentation",
    "sha256": "9c5a86d4949831bf0248bc98cf6f00045d90bd1e17846b6c69542c87955a7208"
  },
  "scripts/verify-xeno-trials-advanced-training-v234.mjs": {
    "kind": "tooling",
    "sha256": "959ee622038770b21f5e23219fdcf8d98c3545c5410e874ae085816a3e65ce11"
  },
  "scripts/verify-xeno-trials-archive-map-v234.mjs": {
    "kind": "tooling",
    "sha256": "5cb19bf0a986269915606dac85f86bb8157b7c99f1618b9b5e9cbe3bc1419ff6"
  },
  "scripts/verify-xeno-trials-bindings-v234.mjs": {
    "kind": "tooling",
    "sha256": "f4b9bd25f3a2c4e0954b280ed955ca72f28cf4768e1a530e922889c72472b5bb"
  },
  "scripts/verify-xeno-trials-character-routes-v234.mjs": {
    "kind": "tooling",
    "sha256": "b159a0581b55e72a5f54ccf1f0a5df0fae30ccbd93fcbbd14e41cae3ce7670eb"
  },
  "scripts/verify-xeno-trials-coop-integration-v234.mjs": {
    "kind": "tooling",
    "sha256": "0c0e05a580989b9cced178d281172f2f86db28af8abed292087f8de8dd357237"
  },
  "scripts/verify-xeno-trials-coop-v234.mjs": {
    "kind": "tooling",
    "sha256": "adf766ed713ae72290ff2737d023be3f5321c24b554b038805c4e5c575804980"
  },
  "scripts/verify-xeno-trials-replay-coop-v234.mjs": {
    "kind": "tooling",
    "sha256": "977ca97ebe6a2e9c50f72aaee8f2875e42adb1400249034e37180a2d10bc92ea"
  },
  "scripts/verify-xeno-trials-runtime-v234.mjs": {
    "kind": "tooling",
    "sha256": "3aa0cfe0046fe22a66601fd080ca28db29ac95f475b4dd15f701bec3078d4e4d"
  },
  "scripts/verify-xeno-trials-ui-v234.mjs": {
    "kind": "tooling",
    "sha256": "447653e9a8344a7607d1c1989ff919336a233ceb0092947e1313060bb9112004"
  },
  "src/xeno-trials-advanced-training-ui-v234.js": {
    "kind": "runtime",
    "sha256": "6ce68a1e46e0c765455aff357b740040e0460d610c75c943edc45e0217850611"
  },
  "src/xeno-trials-advanced-training-v234.js": {
    "kind": "runtime",
    "sha256": "21cacd096be547bc85a253461f5acb6c9bcffb4709a9764f5b4bce29cf3db33c"
  },
  "src/xeno-trials-archive-map-v234.js": {
    "kind": "runtime",
    "sha256": "c62c0d4798d9aeb82679bac5e3a6cf622a7fc02179d0004ea04272f09d3c20c6"
  },
  "src/xeno-trials-bindings-ui-v234.js": {
    "kind": "runtime",
    "sha256": "050d58a480fb64347fb3fb258baa8fbf9c9dc3cdbe7b400ed259a24edbeeb1df"
  },
  "src/xeno-trials-bindings-v234.js": {
    "kind": "runtime",
    "sha256": "b7746d1a580cca59c47c9fbeaef5b64adfb61207f58bcb40959631d87a2a0044"
  },
  "src/xeno-trials-character-routes-v234.js": {
    "kind": "runtime",
    "sha256": "876721ddb20aecb92e0d56ffed9956f398e3c410ce40064623dd00402e4dcc03"
  },
  "src/xeno-trials-coop-ui-v234.js": {
    "kind": "runtime",
    "sha256": "c8ea7b39c610245268df3c6a39514d0379380b7bb5983b6b4b64a610c82268f8"
  },
  "src/xeno-trials-coop-v234.js": {
    "kind": "runtime",
    "sha256": "d171bbc06f82e152bd82e0f733cabb5295cc03bf6ff1347c8c430229bff342d2"
  }
});

export function reviewedXenoTrialsDigestV234(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V234, path)) return reviewedXenoTrialsDigestV235(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V234[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V233 endpoint for V234: ' + path);
  return reviewedXenoTrialsDigestV235(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV234(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V234)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV235(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV234(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V234)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV235(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V234 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV235(result);
}

export function verifyXenoTrialsV234(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V234);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V234);
  assert.ok(successors.length > 0, 'Incomplete V234 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v234.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V234 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V234 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V234 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV235(path, receipt.sha256), 'Unreviewed V234 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V234 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V234 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V234)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V233 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V233 declarations changed: ' + path);
  }
  verifyXenoTrialsV235(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V234, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

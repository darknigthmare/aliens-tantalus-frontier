import { reviewedXenoTrialsDigestV236, xenoTrialsRuntimeSourcesV236, verifyXenoTrialsV236 } from './audit-xeno-trials-v236.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V235 = 'efac6ded7bbf50a5dac2ea4be8eb9de9e0402d82';
export const XENO_TRIALS_DECLARATIONS_V235 = freeze({
  "scripts/audit-xeno-trials-v234.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V234",
    "end": "\nexport function reviewedXenoTrialsDigestV234",
    "sha256": "9693dfeb4cff4962f4bd2e3d775d1de8a31d7c61e35dcd2fce3d7a36990612ba"
  }
});
export const XENO_TRIALS_SUCCESSORS_V235 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "e01fe772c70d63f3b20ef632ccc7726e893d90557ab8aace216440809f7b9f31",
    "previousSha256": "2a4daaa9cebac60800638ad0fcde00a709dfd1a04a9e401ea0e3f15a5b324aa6"
  },
  "scripts/audit-xeno-trials-v234.mjs": {
    "kind": "tooling",
    "sha256": "0349a4d2b86b57cd571db850eea3a1c039709f4be971ac730f3f819c85cde70c",
    "previousSha256": "817126768e3e1800ecd64e497b4e8ca65b20e223cd4ba9bc76515c5e264889a1"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "a95161a834ef6f59267a1301c1f7167bcbcc434d9e86b043a2a1b554b7e9470e",
    "previousSha256": "46421c5efced3e1728aae73406bbdeebd999771066ef1b3e4f02f7c618945d1c"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "6f0f70f0ecf9138aee9bb84f2ab1e2589c100a64835a376768f112d33ad381fe",
    "previousSha256": "57a74d1f68a5aeb2e1e4aef4f5a573142e5b407e40dc3a7ab1a5ad3990a9793a"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "7b34743267e6db1193b67cbb0c11e794c283aeff9896a2e3b17ce366b8fa8805",
    "previousSha256": "ebd4f9f82e8899eb31f4a692cd76cb3c1bb3711a18865acb64b4448f4dda4a65"
  },
  "scripts/verify-trials-navigation-v163.mjs": {
    "kind": "tooling",
    "sha256": "ebaed5115ef62ff1156bf85e057bd46ad47e0eee6a1c02bf45cfcfd8dc02c917",
    "previousSha256": "8b9bcea55a7bc85b6a394017963f9dbb1b994b3bf67fb286769e14a79f763e37"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "9c2a3cd9656bf8b35c24d4e27f447fe3ce34066bd9463fed9a1634110aa65d61",
    "previousSha256": "6618c4b6255bebc7c715431c5745398b00b3d9a47f877c6f24465be1e475ba7c"
  },
  "src/xeno-trials-character-route-ui-v231.js": {
    "kind": "runtime",
    "sha256": "ac826ba333700f291bdf15fb3c3b62a0f1827706a862e2409c97a26b559be57c",
    "previousSha256": "fd7c6840610c9e9cac6e11136670e0e044b4634416467877dab8af2b309f2842"
  },
  "src/xeno-trials-coop-v234.js": {
    "kind": "runtime",
    "sha256": "6dd74be100364f4dc36a5f915df6472eb5bbf6a954366a3a8e2f609209cd0924",
    "previousSha256": "d171bbc06f82e152bd82e0f733cabb5295cc03bf6ff1347c8c430229bff342d2"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "366225129f61f96878e46487ea7c3cd3e6cc32ee3576bdd2a5115e95c8e88af3",
    "previousSha256": "7cd5f65cb4b39b2a9d574b45ea6bb215a7293ad66c921b8b2d6fe8fa08ed84c8"
  },
  "src/xeno-trials-gamepad-v186.js": {
    "kind": "runtime",
    "sha256": "926fd32a8642bf024441c508771ef7b2f51e40c1bdabc8fb05ed59cb1085d007",
    "previousSha256": "6885b444b15911b1f2234ccfd61f3af95dcdea96c778e9b3a1c880f2b3446d67"
  },
  "src/xeno-trials-local-input-v232.js": {
    "kind": "runtime",
    "sha256": "c9a14dc4d6e1d2808c86edfe3d92770c6ed0fa8f9685de3aa3ed703f19b30333",
    "previousSha256": "4d49ea3b8acbb3d9a866f376c2272136b67357641af7739c5dd9afd95dfbf299"
  },
  "src/xeno-trials-modes-v119.js": {
    "kind": "runtime",
    "sha256": "f02864cc04f987047d95ed43326beaf84f84f2cc06a33d24d929f4aa63089f78",
    "previousSha256": "396905c21831d46594a7871a5234fd0bcbea5bcd3410dcbf90529d46f0f32ed1"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "3d629278d3fe881e3c1c4fb784e50177f5dd484ca4142fab811eacc477d735af",
    "previousSha256": "398929fd99e739545abf6133e14902d2a9ff39c2853704ef020b9ecb2a240695"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "08b13b575927ffe77c1e3c6c535c5731e75bbd6471b1bec6477d52f18e5df32e",
    "previousSha256": "e9a18feb3b125c429b9c9eeab57039a1d6bc85d3b0c73fe850fdac8cc9243158"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "e6f8128110e427e397232afd4014725c2acfbf9f398a70cbb482989ec7287cbf",
    "previousSha256": "7f042b8abc3b329da863205d3f81cb8bca1a69dbc54e87ca3ff654a9d1a6b37d"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "4c986de611d0699ba7d4e0b8e587ac878ffad2a91f4429944737449889289683",
    "previousSha256": "88fd04d9e04e956dc26f96189400770f4d57da310afce24da3ffbb4872000490"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "622b7680dba9134b98a773ee7570a5c72f39383d8039b5dbe98daf3cea35d01b",
    "previousSha256": "2785e209722031c6a334ed31dda80a978fa30e60edafafa398376afeb97ee075"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "b93f13735e26dbd623046bfafc04b8d539941a5f6dda6d5196686318c51ffcef",
    "previousSha256": "2df01f5bb3bfde88bb35306a2557c2edb718f6ed5245a2c03c6194392262ae93"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V235 = freeze({
  "docs/forge/xeno-trials/V235-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "d579b39ff3e4293aa9c6c9f4cbf7cfc5e09148fdb827a9f2e2533453ba0c7906"
  },
  "docs/forge/xeno-trials/V235-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "ffff8f77ab4d035793e605b7d8e2337886956dddf1a549af5057dd54ccf0967a"
  },
  "docs/forge/xeno-trials/backlog-v235.json": {
    "kind": "documentation",
    "sha256": "1e9260082748227a988db755232b1e3f65962445590b3674aaaca79e45c46a45"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v235.json": {
    "kind": "documentation",
    "sha256": "cd30e21db4a9acd8ba38c5b355ba73f451d1420f27cda0c8bc8e99bf4f618a30"
  },
  "scripts/verify-xeno-trials-advanced-training-v235.mjs": {
    "kind": "tooling",
    "sha256": "e523cb48b09de9a78498627c5380f00dbc51feada4e8c4d84b51a8406e5ffc01"
  },
  "scripts/verify-xeno-trials-character-routes-v235.mjs": {
    "kind": "tooling",
    "sha256": "fb5d8195a9c7c2cdb7b84cf4995035d31372e78b3667f1d961fe33e0b8b7ba56"
  },
  "scripts/verify-xeno-trials-coop-bosses-v235.mjs": {
    "kind": "tooling",
    "sha256": "7f5c4f093cd4fe26cac980a5763caf2e2fe38bf47a07df0c5f73479829d076bb"
  },
  "scripts/verify-xeno-trials-investigations-v235.mjs": {
    "kind": "tooling",
    "sha256": "6a46cd02ac84d4c1e9d4f569785b9beb6bd95b08956ca6a63c9c96857b3c0ce7"
  },
  "scripts/verify-xeno-trials-pad-bindings-v235.mjs": {
    "kind": "tooling",
    "sha256": "55df250e0ab56a51908dfc1854343c499111839ff0b7c9b2f49d5bf24cf0691c"
  },
  "scripts/verify-xeno-trials-replay-coop-v235.mjs": {
    "kind": "tooling",
    "sha256": "1bcab8a6a3e90ce01ce663e579e514cd3e3069cf2f42c71d6b0e5594cecf564a"
  },
  "scripts/verify-xeno-trials-runtime-v235.mjs": {
    "kind": "tooling",
    "sha256": "dd7a1987bccef35189e21e2b8c5a1abaaef886e68b7f9d34375242975df30ec8"
  },
  "scripts/verify-xeno-trials-ui-v235.mjs": {
    "kind": "tooling",
    "sha256": "881d543172cdd4dd7bf12d626a64d5842585d98a3a32f92f02a94234886fa556"
  },
  "src/xeno-trials-advanced-training-ui-v235.js": {
    "kind": "runtime",
    "sha256": "ed3735332f33792e053e0970a0a254eff485afe5a5fa4b2f20c971e44ea92464"
  },
  "src/xeno-trials-advanced-training-v235.js": {
    "kind": "runtime",
    "sha256": "e3594687ab1ab34ad1f564c87e45eb957a2d13357ea1f0f608637022397c9e47"
  },
  "src/xeno-trials-character-routes-v235.js": {
    "kind": "runtime",
    "sha256": "8eb94dcbae3274c04a864fd4cb2e1f715d5ec5edeb62c39ec8d459ba25b800e3"
  },
  "src/xeno-trials-coop-ui-v235.js": {
    "kind": "runtime",
    "sha256": "f979fa134d9ab53879d6375f2487e849bbb70b1d7d5ed068a7e7392137320ab6"
  },
  "src/xeno-trials-coop-v235.js": {
    "kind": "runtime",
    "sha256": "855214636328d7bb9166600ae4edbf70aed0cee617f8eebc526af76140bd646a"
  },
  "src/xeno-trials-investigations-ui-v235.js": {
    "kind": "runtime",
    "sha256": "3520925fc00a84ebe1c075a16c195a0ba0ebab18aca52047284f6c9e4ad04753"
  },
  "src/xeno-trials-investigations-v235.js": {
    "kind": "runtime",
    "sha256": "da761077f71ce5d8e9c5d502cee77108cd05ae0a9e52a54c0bdc3bdae534c6d3"
  },
  "src/xeno-trials-pad-bindings-ui-v235.js": {
    "kind": "runtime",
    "sha256": "fc973706f04f6cb06eaf78117bc1f366665e894d5f464bb20a5bb64cdc072ab2"
  },
  "src/xeno-trials-pad-bindings-v235.js": {
    "kind": "runtime",
    "sha256": "1da6448038bcc849b6e3ffcbc5ccc852028e4964622ffe326f0529fa462c3787"
  }
});

export function reviewedXenoTrialsDigestV235(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V235, path)) return reviewedXenoTrialsDigestV236(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V235[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V234 endpoint for V235: ' + path);
  return reviewedXenoTrialsDigestV236(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV235(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V235)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV236(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV235(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V235)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV236(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V235 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV236(result);
}

export function verifyXenoTrialsV235(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V235);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V235);
  assert.ok(successors.length > 0, 'Incomplete V235 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v235.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V235 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V235 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V235 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV236(path, receipt.sha256), 'Unreviewed V235 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V235 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V235 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V235)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V234 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V234 declarations changed: ' + path);
  }
  verifyXenoTrialsV236(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V235, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

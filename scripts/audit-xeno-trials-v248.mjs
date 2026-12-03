import { reviewedXenoTrialsDigestV249, xenoTrialsRuntimeSourcesV249, verifyXenoTrialsV249 } from './audit-xeno-trials-v249.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V248 = '4ae815e1d3e23ee8f5f57b489cc06b40bfdb3696';
export const XENO_TRIALS_DECLARATIONS_V248 = freeze({
  "scripts/audit-xeno-trials-v247.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V247",
    "end": "\nexport function reviewedXenoTrialsDigestV247",
    "sha256": "aefd738986b42ea82c4b64fa38ddf16587c5cf999dd9055ead65e683a2675d0f"
  }
});
export const XENO_TRIALS_SUCCESSORS_V248 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "26db5bf20e16e75d8bf3a96597f47dbc89219344d8fa94967aa19818fb91a38f",
    "previousSha256": "33947eaaccc010818aed1887588bcae18c1b16857698e1aa77c2ed89ecb3e343"
  },
  "scripts/audit-xeno-trials-v247.mjs": {
    "kind": "tooling",
    "sha256": "f1ac399694a60d95297cf595b8c7e5c7930aa153063009501db73de1928a2d77",
    "previousSha256": "dbffe1f3ecfc67177f74fb9b104d9eacbafafcfc33c3cb255c1c58f00a347ebd"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "1d90d78c59d958cd5d2aeee96e45728285e3098cbdaf3b6ffd13932fb84a34f2",
    "previousSha256": "930edaeec9ae7cacd8f60edac859829effbd6b06f652b5da5333b58eea6bbb03"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "b3884098bdd487113cb14883b5bf598c9c8a11270f6c47511b7723fef21499b3",
    "previousSha256": "5bc08d16f5e7a91b0a3cf180087763db89b10e6440d1f3ad339a74b71b78f018"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "08a6b69b56bb90043d94e92e00055a3f8efe5088c14a105b24cfd6446d32d47b",
    "previousSha256": "b6db22d762c4134bb02ec0fe819fc80415479f04e88fb63d2474106623d4a8c0"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "d5b980e8cb3abce212f62aa25b1b04412fa6153d12d7b5d2f19f200df8b2c0f8",
    "previousSha256": "57ddc9d500fb4537891cc683e41ee617e11745ca2e696eb620be1ee9f544b48e"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "667c5d9ff39eb4802b6c332b3da69f7cf1fb4462cefe7e6f7090fe349bb9e306",
    "previousSha256": "362378aeed004831619980b1557aae6d1e4adf26428aafd8acb54e44f83ac8e8"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "e8a55971be7f9404ee370d38487bbe4a81751623daeff010299f0f54187ad5c0",
    "previousSha256": "29facc1c88ea85bb99de6574b90967c456669b0d4d9000039fbb4b8e7b8ad351"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "dad54d55eed60cd1c3036ade85b9496cfd9e6baaa79d6b3a1ef7bc25e80b4c04",
    "previousSha256": "beae9f15b77d1a3e1354c3f3eeae31c4706ed3475daf9338f6fdc2403ad9be88"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "85538fb5cd3fd3181f235992efa2e9fc4976962a7a0bcb2668b717a3b80db169",
    "previousSha256": "80693376caa50343c058ef769aa07796ef3eb820f9aee513b0ffe58d4c02cfa6"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "a343a1160a3547b817b84dbdb931bad71f4a80c30a1cf7714e702e2db03b736e",
    "previousSha256": "c014e4549b2ca9227c5ff7fad53ac730761cd25e29aa57a0da1c0b4ecb1e27f7"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V248 = freeze({
  "assets/openai/xeno-trials-v248/humanoid/darwin-era-cultist-light-low-contact-atlas-v248.png": {
    "kind": "asset",
    "sha256": "fab09fbc3fec7873cff57890fdeefc94535b2c83ac28f22fcc33f4a192fffe89"
  },
  "assets/openai/xeno-trials-v248/humanoid/wy-commando-heavy-aa-contact-atlas-v248.png": {
    "kind": "asset",
    "sha256": "6b34480b4f86df4f53a6be7ad4c1285a3fc8cf709fe6ec8b11df568240ada6e3"
  },
  "assets/openai/xeno-trials-v248/retries/crusher-acm-low-triplet-v248.png": {
    "kind": "asset",
    "sha256": "0ebd55ae18aaa3dd876bc8269536609df2b503701380828151e15be8556cb647"
  },
  "assets/openai/xeno-trials-v248/retries/warrior-low-aa-passive-atlas-v248.png": {
    "kind": "asset",
    "sha256": "8304753d9168706ab6e1eb8672bda4bd43f2bae3c937b2c444e94e496d6b5bde"
  },
  "assets/openai/xeno-trials-v248/synth/synth-detonator-low-aa-contact-atlas-v248.png": {
    "kind": "asset",
    "sha256": "3531b7444022e948721ce2c5245bae1f9f41313724ca3db305bea2e6017a4011"
  },
  "assets/openai/xeno-trials-v248/synth/synth-enforcer-light-evade-atlas-v248.png": {
    "kind": "asset",
    "sha256": "12591e8dd2f0ae186a4b7a5c95005c23bc3aca57f9b56e9e6b48f98119df51e6"
  },
  "assets/openai/xeno-trials-v248/synth/synth-heavy-aa-passive-atlas-v248.png": {
    "kind": "asset",
    "sha256": "af762b64d6521f27bc71dc04dcb06820d5bd913d2ad417469e7009b130ea3427"
  },
  "assets/openai/xeno-trials-v248/xeno/big-chap-low-evade-atlas-v248.png": {
    "kind": "asset",
    "sha256": "2e54a302f31ab0d317d7009a6c42430f9150749914b847c938272c6864584508"
  },
  "assets/openai/xeno-trials-v248/xeno/blight-heavy-low-contact-atlas-v248.png": {
    "kind": "asset",
    "sha256": "86cc05dbc07d60bd533cfdef0de5bd83674243be3dfd7c134437dc4beb98dc54"
  },
  "assets/openai/xeno-trials-v248/xeno/drive-acm-boiler-heavy-evade-atlas-v248.png": {
    "kind": "asset",
    "sha256": "99a2f267c5f6532b40a42d52b3b52e37f385fd548308b54f174e9a518805c692"
  },
  "assets/openai/xeno-trials-v248/xeno/drive-afe-prowler-heavy-evade-atlas-v248.png": {
    "kind": "asset",
    "sha256": "93f6b907ddb6a4f2a57c38504010e7b9ce3c51018c39578e020e199d3c368f20"
  },
  "assets/openai/xeno-trials-v248/xeno/gorilla-anti-air-passive-atlas-v248.png": {
    "kind": "asset",
    "sha256": "549a0c9fe9571b21b5c0a8a1b1fab484abef0870df304c21bdb22fbbb5f505bf"
  },
  "docs/forge/xeno-trials/V248-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "7941ee3664736d1e7f30142d20ae57f5688d0e136083d142916aa32334f8fda0"
  },
  "docs/forge/xeno-trials/V248-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "57f1c3b0ac7e71143bc35c4ef391ed55f615708c7cf5b1f067da4b929625e7ec"
  },
  "docs/forge/xeno-trials/backlog-v248.json": {
    "kind": "documentation",
    "sha256": "c7eb7dad5343076041fffc1a555dae450a831fa13c24d72e3db219d142e42a4c"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v248.json": {
    "kind": "documentation",
    "sha256": "56cbf9b730a4349a6da966932b2db9f5559481776c75bea46d1e77d72ca54f1a"
  },
  "scripts/public-xeno-painted-admissions-v248.mjs": {
    "kind": "tooling",
    "sha256": "fe3e416020e3458d06399473dfcf254681ee985e41b474bb4f0ee0325eacfc31"
  },
  "scripts/verify-xeno-trials-ai-v248.mjs": {
    "kind": "tooling",
    "sha256": "104da6c525d4cb8366c09ae7d48ae633d47812b7a78e6e94c471d9f22dd09f1a"
  },
  "scripts/verify-xeno-trials-painted-atlas-v248.mjs": {
    "kind": "tooling",
    "sha256": "e1d2183eeec5c0e98592331d24fa9d74051b1c7467b1eb2712a9b5980f220f87"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v248.mjs": {
    "kind": "tooling",
    "sha256": "5457cf60667c82e1384c7599656d7bb88de8dddafe285bad3e743bbc0f89777a"
  },
  "scripts/verify-xeno-trials-painted-retries-v248.mjs": {
    "kind": "tooling",
    "sha256": "fcaf9f937fd6211917b96873cd9e812bae8646dd5b843b90687f21fbbcde92ce"
  },
  "scripts/verify-xeno-trials-painted-synth-v248.mjs": {
    "kind": "tooling",
    "sha256": "c0d88c06e8656ddbabb9263d499caccc46d58b732ab81687118fa7e47ced2c2d"
  },
  "scripts/verify-xeno-trials-painted-xeno-v248.mjs": {
    "kind": "tooling",
    "sha256": "0638aab609f5d13f3a2e7a63cbd08e683de10ca82129f0608c67365723519856"
  },
  "scripts/verify-xeno-trials-runtime-v248.mjs": {
    "kind": "tooling",
    "sha256": "4133a3b87cc3b53796dd65cb9a9df8ec3ffa075920c831fcc00cc03fc9c27278"
  },
  "src/xeno-trials-ai-v248.js": {
    "kind": "runtime",
    "sha256": "8f4e608a69f4ef57682f8d7a762ba30a8ebfaa0144b92d2da489888df1a154b2"
  },
  "src/xeno-trials-painted-atlas-v248.js": {
    "kind": "runtime",
    "sha256": "70d42af0d4136f7c9e435cfeb863ddf07cda929346ecf28e5b5f83517061b308"
  },
  "src/xeno-trials-painted-humanoid-v248.js": {
    "kind": "runtime",
    "sha256": "d148bf0bd99fdcbae3d29e01d685eb335a6e8c43a95226921d799ca4b1ad82ea"
  },
  "src/xeno-trials-painted-retries-v248.js": {
    "kind": "runtime",
    "sha256": "1c00516cb7d547851e8ee64bd73b162a4bc6759dd7e5e15a10a72e63fcd0a9f8"
  },
  "src/xeno-trials-painted-synth-v248.js": {
    "kind": "runtime",
    "sha256": "451a17ae538e4cf87783c2d0c3346319bbbf244ec4bfcb5fadec866f3794635e"
  },
  "src/xeno-trials-painted-xeno-v248.js": {
    "kind": "runtime",
    "sha256": "072682b6e8850a253ad847467be48f9d11d3594ff3ba180f5a24ea54cd3729b1"
  }
});

export function reviewedXenoTrialsDigestV248(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V248, path)) return reviewedXenoTrialsDigestV249(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V248[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V247 endpoint for V248: ' + path);
  return reviewedXenoTrialsDigestV249(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV248(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V248)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV249(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV248(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V248)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV249(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V248 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV249(result);
}

export function verifyXenoTrialsV248(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V248);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V248);
  assert.ok(successors.length > 0, 'Incomplete V248 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v248.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V248 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V248 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V248 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV249(path, receipt.sha256), 'Unreviewed V248 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V248 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V248 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V248)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V247 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V247 declarations changed: ' + path);
  }
  verifyXenoTrialsV249(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V248, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

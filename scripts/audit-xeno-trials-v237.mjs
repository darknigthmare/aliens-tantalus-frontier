import { reviewedXenoTrialsDigestV238, xenoTrialsRuntimeSourcesV238, verifyXenoTrialsV238 } from './audit-xeno-trials-v238.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V237 = '4558843915631b55a9524df93dc9e7dfba639c15';
export const XENO_TRIALS_DECLARATIONS_V237 = freeze({
  "scripts/audit-xeno-trials-v236.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V236",
    "end": "\nexport function reviewedXenoTrialsDigestV236",
    "sha256": "dc6719f0bc4dcd3e63087b6f9f9055077281bd338f69c1886e35b475a8075716"
  }
});
export const XENO_TRIALS_SUCCESSORS_V237 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "b55865ae2e35950e5af9694794edd7368f17f24fad65e454207b6f0cbf7da430",
    "previousSha256": "de8232a42dbea8f51da5c24920fc2929b82bb6f963ff3d3c0aba5d539cb2b844"
  },
  "scripts/audit-xeno-trials-v236.mjs": {
    "kind": "tooling",
    "sha256": "4ef760bee5483f295fa6a997f20cdb2bc8384ed349aa54c1c5db0ed56f964c73",
    "previousSha256": "bcee6d3013f4cdf9b76f166693f96e5bc3412da5aeb46a016e76608237848c11"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "57d02757013022cf0572a02fe4a3f529abcf65fedf3735e3e1d1e7f9b021b27b",
    "previousSha256": "a8d086c411c08a5c319320f1d6023ca7adbc502f19cd8352e91ca50de6ed4db3"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "df2652592cd7ec1c25aa745ba861845dea2f803dfe99a16ca6e71304a4976b12",
    "previousSha256": "94430ea0787dd06da836f0ae1ccd71d766c5b87daec8ea4eb77db3c556d44bae"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "54c8e76062e583e8073ad20b2aefe822bc7781e25af62cc508ccb887b1a51519",
    "previousSha256": "a4aba9c7a78c0d8ec80586b05e17ad18b2f84e3206b04f444389cd2315e09bd3"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "ff9b2b25d16905dc6f3fa7e343aeee40ced13b1a41400118b00c7a7db56c05a4",
    "previousSha256": "b23df00906f596a45e8a9ff827780da595b95601dacfb1196833ff6da59a3e5f"
  },
  "scripts/verify-xeno-trials-runtime-v232.mjs": {
    "kind": "tooling",
    "sha256": "1812b2e5fe8dbf21efde40e60226551bc0e02a3c1f36c85d7f6fbbb302525aa5",
    "previousSha256": "4276efb186bc235f9a936e2319af5a00810b6597a40060c2f36af8245f9c0c04"
  },
  "src/app.js": {
    "kind": "runtime",
    "sha256": "abada04a3658bc99176c6478ff46f3fd5b9b5542a4346da21fe89fcf84689f45",
    "previousSha256": "a85a169b7b503e7a012fc3805d12e0ada43925ae33a1f123690d8a25e2f105e8"
  },
  "src/xeno-trials-clash-v233.js": {
    "kind": "runtime",
    "sha256": "6b8f98ab9fde2f55033f1f9b88dbc3fbde2eb5e8e133cbf2a9c7dfded70a3810",
    "previousSha256": "4d6a6ee2d759e52318ab11ba416ecb0ba3682bfa127b8c30be27104455ec756e"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "8ae70de61dd784d17447dec5e8bb75540f1187d7723c03c1e1c7f127939d114d",
    "previousSha256": "31ba5602f5ce28bc2e418836049c13ed59d5ec62d3dfd2a1ed1d9da663beee2d"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "7ff2d7548666504ea6991c35b54035ca78eb1a1e7c6c3fb5ab0060289969c59c",
    "previousSha256": "9c88eae2f1ebb450679aab1ab827a70eaf852b56be4946d20a7ee8e433f621d3"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "3146449058fb52222fcba0ec6b6962226825f74b0eca3c070bffa7bf0d794988",
    "previousSha256": "a02e566f56d14ee35bdbd6613a36b0550ea92943bb32ae8fbdb255095010943c"
  },
  "src/xeno-trials-standalone.js": {
    "kind": "runtime",
    "sha256": "aaddce3ccfee5877d41dbdd1ac7586732be66b89ec68e20b24976ce8d6d8a9ef",
    "previousSha256": "0c88b0223d65cdac13c5fa0f8180d4e681b9871e1e64b163e3cddcadde34f5db"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "f94960796fe626e1f849cbfb2b6e1b806e5d640c470dbbc4b2fe27c061f5cc64",
    "previousSha256": "bb04132cea19e594a22b7bc53fc428cee1a9c1dc93048de9f3017f07621ce2a2"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "c2dfcf185b2a7d88da6a990e4caff6b18bb1ed288e6338ee208989f5902ae356",
    "previousSha256": "3518f53ee5e1fba35c130e26cc120b49b8950f1f33bc812bc3d3452fb2831456"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "d5469f0e665047f5406d3db95440e10ed62ee52d52d54307a1ffadfd985376a7",
    "previousSha256": "b93f13735e26dbd623046bfafc04b8d539941a5f6dda6d5196686318c51ffcef"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V237 = freeze({
  "docs/forge/xeno-trials/V237-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "37522203639abbbfcd0c2ea27c92675a5ffc9e0d6ee603f3ecb0fd1791e93097"
  },
  "docs/forge/xeno-trials/V237-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "ca7b38e1eb0e96b7e6a3d28f007f8809a7dc3262e45bcd8c1dfc49715efb58a4"
  },
  "docs/forge/xeno-trials/backlog-v237.json": {
    "kind": "documentation",
    "sha256": "1f3eb88ec8dc22c0664b28eb49d7f834467845c12a277ac62873db6b7513caab"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v237.json": {
    "kind": "documentation",
    "sha256": "407912b485c133dc6de333555e01c54568ba43ce81fa3e3ebc5826dcc445a4a6"
  },
  "scripts/verify-xeno-trials-archive-walk-v237.mjs": {
    "kind": "tooling",
    "sha256": "e1d76e2bd8392c2c0993a839d8cba89dbce5fe3332482dd42f8b92880f7cef18"
  },
  "scripts/verify-xeno-trials-clash-v237.mjs": {
    "kind": "tooling",
    "sha256": "04ee521722240a03ab71066762b553a32767ff16f74f8c63b0ce0f62cee803b9"
  },
  "scripts/verify-xeno-trials-lab-diagnostics-v237.mjs": {
    "kind": "tooling",
    "sha256": "33717e1dd94f025d9710a2e04eeba0be63f5f22683ac929ad482d85c87c1c4cb"
  },
  "scripts/verify-xeno-trials-relations-v237.mjs": {
    "kind": "tooling",
    "sha256": "d4d1d3ad57a97131b9140fdfc8118b6b2d749b6841ef1052e91e339626e2aab1"
  },
  "scripts/verify-xeno-trials-replay-takeover-v237.mjs": {
    "kind": "tooling",
    "sha256": "f455d46c5d10d83821bdaeddd7a6b3330cebf654b241b65b64ce26770c6fc66d"
  },
  "scripts/verify-xeno-trials-runtime-v237.mjs": {
    "kind": "tooling",
    "sha256": "a4d9dcaa274e71fb3a9d44490c354fbd0d3abc7509ce0193c330c3bfd478864a"
  },
  "scripts/verify-xeno-trials-ui-v237.mjs": {
    "kind": "tooling",
    "sha256": "cc2b3a59c1fb3a19c8c2a37852fa6026613681dc8a874c103860e71a423d9468"
  },
  "src/xeno-trials-archive-walk-ui-v237.js": {
    "kind": "runtime",
    "sha256": "3855bc3319471e4d48ad8060c663ddba4c5eb4836ec730eea349ce1cfb1457f3"
  },
  "src/xeno-trials-archive-walk-v237.js": {
    "kind": "runtime",
    "sha256": "309d78a8455fc8a6911fc24116dba6c2af27ecca03a484d36e9881d711a3f202"
  },
  "src/xeno-trials-clash-v237.js": {
    "kind": "runtime",
    "sha256": "f391c673a39dc6a5da20b775733d808804c94629246c3877788b800ff728ad80"
  },
  "src/xeno-trials-exhibition-ui-v237.js": {
    "kind": "runtime",
    "sha256": "0c8eb534b9c44c065ce7da97046377022317036be6a9406e85f6c332574dd5da"
  },
  "src/xeno-trials-lab-diagnostics-v237.js": {
    "kind": "runtime",
    "sha256": "47feee223d01238daaa5bce76304112acd6a4f1a0ce2c339d7fe515ba5484fd0"
  },
  "src/xeno-trials-relations-ui-v237.js": {
    "kind": "runtime",
    "sha256": "cab5de76071f4fedb97d675332fd0e1bb9c7b1abd9e7f61726a7252169468577"
  },
  "src/xeno-trials-relations-v237.js": {
    "kind": "runtime",
    "sha256": "e2d19654cc6dd4c3c02d92755485754f84432347b222972a7a35b4596e8f9ef0"
  },
  "src/xeno-trials-replay-takeover-v237.js": {
    "kind": "runtime",
    "sha256": "69e1e32d4d010b8f12b97e2b20e2470592041efc85ba7855c2d5b928f3764089"
  }
});

export function reviewedXenoTrialsDigestV237(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V237, path)) return reviewedXenoTrialsDigestV238(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V237[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V236 endpoint for V237: ' + path);
  return reviewedXenoTrialsDigestV238(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV237(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V237)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV238(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV237(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V237)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV238(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V237 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV238(result);
}

export function verifyXenoTrialsV237(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V237);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V237);
  assert.ok(successors.length > 0, 'Incomplete V237 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v237.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V237 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V237 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V237 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV238(path, receipt.sha256), 'Unreviewed V237 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V237 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V237 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V237)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V236 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V236 declarations changed: ' + path);
  }
  verifyXenoTrialsV238(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V237, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

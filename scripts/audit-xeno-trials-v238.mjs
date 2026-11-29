import { reviewedXenoTrialsDigestV239, xenoTrialsRuntimeSourcesV239, verifyXenoTrialsV239 } from './audit-xeno-trials-v239.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V238 = '1a3e0d3d7d268c0b0065d861030557e0035012b5';
export const XENO_TRIALS_DECLARATIONS_V238 = freeze({
  "scripts/audit-xeno-trials-v237.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V237",
    "end": "\nexport function reviewedXenoTrialsDigestV237",
    "sha256": "2bebc0d3d307cb3cf266d41cd1e596068ac2e21bed5af335c7e9cf04fbdb666c"
  }
});
export const XENO_TRIALS_SUCCESSORS_V238 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "569580c8ebe9ffc8afb987fe34df0d95a23f920f801942d4b716b7e4b8c9ff51",
    "previousSha256": "b55865ae2e35950e5af9694794edd7368f17f24fad65e454207b6f0cbf7da430"
  },
  "scripts/audit-xeno-trials-v237.mjs": {
    "kind": "tooling",
    "sha256": "3a2acdbc897da17bf439a7e2ee2abcc138f266c6a28863cac8dd701ac90b6ae6",
    "previousSha256": "5f33d1d1b1c5d1520c6b72f9a65b725db6ad4e54c5eae09259cdbd3b142ed2f9"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "d382a5069fc512d05030e11c0b99624c0e50ebb3deac3d2c191a12f3074e3723",
    "previousSha256": "57d02757013022cf0572a02fe4a3f529abcf65fedf3735e3e1d1e7f9b021b27b"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "f63e15a58523f95d577cf0f6265b71cf7e29360b333a0395684aa0dc84786ff0",
    "previousSha256": "df2652592cd7ec1c25aa745ba861845dea2f803dfe99a16ca6e71304a4976b12"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "993f2b7774a84931d78b70cd8d25af25f215a8e21791b4887ce3897e600c85d1",
    "previousSha256": "54c8e76062e583e8073ad20b2aefe822bc7781e25af62cc508ccb887b1a51519"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "4c70525667030d99bf620e072e4a5832ca2cbec0c681b411889c7d570240bb93",
    "previousSha256": "ff9b2b25d16905dc6f3fa7e343aeee40ced13b1a41400118b00c7a7db56c05a4"
  },
  "src/xeno-trials-archive-walk-ui-v237.js": {
    "kind": "runtime",
    "sha256": "d825dc1bd45621a5c577ac150aa5adf10daa0a46ff3f72ab1a189592af8e438c",
    "previousSha256": "3855bc3319471e4d48ad8060c663ddba4c5eb4836ec730eea349ce1cfb1457f3"
  },
  "src/xeno-trials-character-route-ui-v231.js": {
    "kind": "runtime",
    "sha256": "dd803eb146a4136084e087b4911d2c227742213653c276fdd3c9ffc5882352ec",
    "previousSha256": "18c0d7c70dfe7246750956ff16a6dea36162fe74afaf2dbd316c4d2faf6e6355"
  },
  "src/xeno-trials-modes-v119.js": {
    "kind": "runtime",
    "sha256": "3dadb07630b15bfc81dd28dcb6458969d8617a14d887b39387394f847fc168e2",
    "previousSha256": "d178997767fb62d7219723d7b70803ce65255712b5cdc0bae921ebee9f7233e4"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "665ccdd32b15d90470661691feceb4ed7be5352cb85e516459cc9e9f4fd00897",
    "previousSha256": "7ff2d7548666504ea6991c35b54035ca78eb1a1e7c6c3fb5ab0060289969c59c"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "e5f600525698ba3f9923ef35e8345c54439d1f802d6791c2d3d92a4fd38706a7",
    "previousSha256": "3146449058fb52222fcba0ec6b6962226825f74b0eca3c070bffa7bf0d794988"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "b35f564645e370773944a2fa0c742553e933fec0967690dbd81b0b4fa3561d97",
    "previousSha256": "f94960796fe626e1f849cbfb2b6e1b806e5d640c470dbbc4b2fe27c061f5cc64"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "7cea78c3eccee5351f0db20477da39c2295de5e364a4b99d7982e5ddefed8391",
    "previousSha256": "c2dfcf185b2a7d88da6a990e4caff6b18bb1ed288e6338ee208989f5902ae356"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "3d13fe00ffc417eb25c3b119f9d06a339386ed63d02dbb4ac53240729dd61364",
    "previousSha256": "d5469f0e665047f5406d3db95440e10ed62ee52d52d54307a1ffadfd985376a7"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V238 = freeze({
  "docs/forge/xeno-trials/V238-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "52f74689bfb36299ae30008caa9661e2927579b6ecc6474dcb98d913c704f620"
  },
  "docs/forge/xeno-trials/V238-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "ac6cfdf275ff244bbf7147b31ef286c30efcd789e0d9d76a0b22ef1cfea4f620"
  },
  "docs/forge/xeno-trials/backlog-v238.json": {
    "kind": "documentation",
    "sha256": "b657550fabe8cd1cc818cf7afe84be1ee9d9ad6c66b67da3a99d7e28cd3dab75"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v238.json": {
    "kind": "documentation",
    "sha256": "da68235d96bb3c174ad37759dba77bc00fd84484bc6648b29a14c4dc73528045"
  },
  "scripts/verify-xeno-trials-archive-v238.mjs": {
    "kind": "tooling",
    "sha256": "8a531d3e94659089b178a21b4c842b0a6fa54caf80c90caebf0f14ce07362188"
  },
  "scripts/verify-xeno-trials-character-routes-v238.mjs": {
    "kind": "tooling",
    "sha256": "b9826c0326f52a035061e24f63196f45de273c58afa3f65bcd8e4be62085f5c7"
  },
  "scripts/verify-xeno-trials-lab-v238.mjs": {
    "kind": "tooling",
    "sha256": "6d7638584351466aa1537837925e35477cff474b148da1dc9c152e59e7c9441c"
  },
  "scripts/verify-xeno-trials-runtime-v238.mjs": {
    "kind": "tooling",
    "sha256": "a2c39381b7391d1641c12d749ec710d004431df64e5ebd774c0bb7639327f3c3"
  },
  "scripts/verify-xeno-trials-team-finisher-v238.mjs": {
    "kind": "tooling",
    "sha256": "d52377eba830ac3aed3373acd6f7a5e25a9be3272628e7dc7ff96ccecd690ab3"
  },
  "scripts/verify-xeno-trials-ui-v238.mjs": {
    "kind": "tooling",
    "sha256": "879c2924f8255daf138367b45dd6314e76c445f96c68b93daf5a90d1b9ccade2"
  },
  "src/xeno-trials-archive-survey-ui-v238.js": {
    "kind": "runtime",
    "sha256": "6eabcceea38bc4641432579df71e72cf0e4f8173d5476cb2feb324f0c4d13b3a"
  },
  "src/xeno-trials-archive-survey-v238.js": {
    "kind": "runtime",
    "sha256": "99935e2d4a8335b6682d8c444d7db8856301fe79a9050d3e369ae3176b7bbbf0"
  },
  "src/xeno-trials-character-routes-v238.js": {
    "kind": "runtime",
    "sha256": "e0c9d9356149c0a476005a15c46c93adb7671ac0bf4ff7461c500ab9f3a797be"
  },
  "src/xeno-trials-lab-sequences-v238.js": {
    "kind": "runtime",
    "sha256": "7f3ea45aa0d9de591c221180ee9581b4066153a593cd7df9a9999246b3262aff"
  },
  "src/xeno-trials-team-finisher-v238.js": {
    "kind": "runtime",
    "sha256": "742e73c7afdd15edf9a4ab29ef7998485e820c61918397b37c253ee4ce3de261"
  }
});

export function reviewedXenoTrialsDigestV238(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V238, path)) return reviewedXenoTrialsDigestV239(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V238[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V237 endpoint for V238: ' + path);
  return reviewedXenoTrialsDigestV239(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV238(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V238)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV239(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV238(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V238)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV239(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V238 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV239(result);
}

export function verifyXenoTrialsV238(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V238);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V238);
  assert.ok(successors.length > 0, 'Incomplete V238 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v238.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V238 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V238 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V238 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV239(path, receipt.sha256), 'Unreviewed V238 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V238 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V238 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V238)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V237 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V237 declarations changed: ' + path);
  }
  verifyXenoTrialsV239(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V238, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

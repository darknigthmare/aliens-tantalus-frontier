import { reviewedXenoTrialsDigestV247, xenoTrialsRuntimeSourcesV247, verifyXenoTrialsV247 } from './audit-xeno-trials-v247.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V246 = '97ca1a3b65283da4f5bc24766e3bdeae029f3f76';
export const XENO_TRIALS_DECLARATIONS_V246 = freeze({
  "scripts/audit-xeno-trials-v245.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V245",
    "end": "\nexport function reviewedXenoTrialsDigestV245",
    "sha256": "888b4b4ea72d9673bf7e46b1a2bb7e40c187961124cd5ab4b349469afc62d5c5"
  }
});
export const XENO_TRIALS_SUCCESSORS_V246 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "0d1a2ff16cab5f0731bbe781064570cd21599ea893d30e45f70d04cad14e1535",
    "previousSha256": "8df4bfee708a6b722ac97a8d56de1e73a1b44c682366227adb17d7b58ffecbac"
  },
  "scripts/audit-xeno-trials-v245.mjs": {
    "kind": "tooling",
    "sha256": "a53bd0947c8761b4e48d2e712e40b5a14fdfaba43431d6186a7fa285582f3db2",
    "previousSha256": "75b605d1d23d1a4ff865fd55ddae27249bf3f9b49e8056a5ea8ab7eca2412700"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "547805a7c9b293e61aa997a603d32607de37002f31492702ea36942d746edae9",
    "previousSha256": "97c5cb70b23aaf7b35748590149f9402d90e29c30c0d99753e06c8a6c67ce6e9"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "8f0f733236cdd7805eb0ac360f5b80a9e8da3222ec28e5c57bd96a574b2a89d8",
    "previousSha256": "885778f0ff87a6c7acd6425fcc9ee686216cf2e7ce06b4644abce436a7f1f0cf"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "71a06f6970aecc036a880140b726c4498868bd0fd82383a949905d37c300063a",
    "previousSha256": "2ffae42c2e4c8019d66c6eaa3384bfb485bcab10bd50926e41b8c7a060a801b1"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "3911f2e39d85bcd3405ff9864ad66816695673bdaa9350f6c05ba1ec945048cf",
    "previousSha256": "f6eb75812da315bf4ab73c04d4dc5f7c26e2c38c1a2206dccd7db50c79871720"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "1cbf0b01a410ee5c5e41fe871b2f672a700719e0fdcb3875469b4b6a1b6c7af1",
    "previousSha256": "89af6abb6ede6edd94439d9baf2c3a3d3bfc95a5e0a9fa348e488ecf73a8ff4c"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "980f52f5e0deee552726acd488b86fe0a995c35d83d83df13b4a4d41ae3e43fe",
    "previousSha256": "1943f2311a8b904f25eefa516b0587e1338faf571fa013f9df32be0db7701b65"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "0f11a824e4e8c4198bf8b8083f03a18bbb1a8b808fd008a73ef6809893c10488",
    "previousSha256": "bf2d854572de1a4b4d73e2e818c1e27c2a72952aa75343a4908afb302a575c3d"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "e43bb88be7a5f82ef0af3561be7fab0dd4f19864e29166dffed7ea468a4f8619",
    "previousSha256": "a9e57d9235022a3cd0ec8ce63c3527870929fcae607377de97bbb53ca1d3df1a"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "936c8959af034d613c99b623015d885d2c159862567f8dad8457af0f71bf67ec",
    "previousSha256": "414fc25c7ca6dbc26918d29a7013648747ac3ad2e4dde263e8e547377d7495a2"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "80615c0004fcd5ba29d44179a85d16e0713a7546bf606bc45ebf3f4f4593310c",
    "previousSha256": "fc81657b7904d7009c9731090b367bcad96c603364a9dc7d174b1fb282f6cd05"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V246 = freeze({
  "assets/openai/xeno-trials-v246/humanoid/guardian-heavy-low-windup-atlas-v246.png": {
    "kind": "asset",
    "sha256": "5cbdc0d31900a7ca63573505dc8380b8c1a9ddbf2507cd9b6b6f016d44693329"
  },
  "assets/openai/xeno-trials-v246/humanoid/wy-commando-light-low-contact-atlas-v246.png": {
    "kind": "asset",
    "sha256": "28541522f5bc85d2db1ffe7f28c90166b4e1acfec5d1378591e3cf299fe30a65"
  },
  "assets/openai/xeno-trials-v246/retries/grid-anti-air-light-recovery-atlas-v246.png": {
    "kind": "asset",
    "sha256": "7be7421c53f1aac0fe9996253e5cc9810bfc52a043230c9c8eb6da902af47fc0"
  },
  "assets/openai/xeno-trials-v246/retries/queen-presentations-low-atlas-v246.png": {
    "kind": "asset",
    "sha256": "ca2dd2a552c269c327ed54c777833b45aae6ed223a0e657b274d006b4f154fdb"
  },
  "assets/openai/xeno-trials-v246/synth/combat-synth-low-aa-bookends.png": {
    "kind": "asset",
    "sha256": "a09a3f32d1e3ec7d7ef78295916e8f2eec3cc9cd55425896e033ac870a711930"
  },
  "assets/openai/xeno-trials-v246/synth/synth-enforcer-low-aa-contact.png": {
    "kind": "asset",
    "sha256": "8d1f34571d34afb179feb82bcc5445d2f8fd2045f2a6580816c4778373d28a5c"
  },
  "assets/openai/xeno-trials-v246/synth/synth-heavy-low-aa-contact.png": {
    "kind": "asset",
    "sha256": "b1ff257b22a18020b0d3951c9527dbd54fecf7ff10aea61e30cfc6b482f1b3a2"
  },
  "assets/openai/xeno-trials-v246/xeno/neomorph-anti-air-passive-atlas-v246.png": {
    "kind": "asset",
    "sha256": "0a46d0bfbfd4553dccf0c62eedc3f9b9b91d22fd26a654114359876430b6b3bf"
  },
  "assets/openai/xeno-trials-v246/xeno/razor-claws-low-passive-atlas-v246.png": {
    "kind": "asset",
    "sha256": "79072c0851e5322d80acf540ef78fa279bcb0126d612dc36b8793bfbb2f5e27e"
  },
  "assets/openai/xeno-trials-v246/xeno/royal-guard-low-passive-atlas-v246.png": {
    "kind": "asset",
    "sha256": "32acfc2197b5013797264c9eed886208682af666cabe3548199c014fc9f586ec"
  },
  "assets/openai/xeno-trials-v246/xeno/six-light-low-recovery-atlas-v246.png": {
    "kind": "asset",
    "sha256": "664e569a6999fa46898970804e65832fbc91be7bfdb0b21ed7ddf95b6d071005"
  },
  "assets/openai/xeno-trials-v246/xeno/stalker-low-guard-atlas-v246.png": {
    "kind": "asset",
    "sha256": "d1d5222a276b16710e74b3ba80d8766475759ed530d5f6066272d7798e5d8fae"
  },
  "docs/forge/xeno-trials/V246-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "020e691080d8be1dc4336ce2e35f235d7a9651e33b3ddc3668a7017a229e287b"
  },
  "docs/forge/xeno-trials/V246-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "61c272ccd357ab4eeab383b202808b53e14bc728dd1ab380fe0b953f4bb2b5c1"
  },
  "docs/forge/xeno-trials/backlog-v246.json": {
    "kind": "documentation",
    "sha256": "ce78e349b267f2a63aebdb596a8920a5e313637a41efdef4870cc9f780d9ea60"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v246.json": {
    "kind": "documentation",
    "sha256": "6a0f292c712c0f46d2ae9943db22a925547d56165b4478b4b6c5047b4c0d8df8"
  },
  "scripts/public-xeno-painted-admissions-v246.mjs": {
    "kind": "tooling",
    "sha256": "4fef09fdf023cf54e70fe182dde2d21cca3ecb7016cc9cfdd1ef3ffe93f37c55"
  },
  "scripts/verify-xeno-trials-assist-punish-runtime-v246.mjs": {
    "kind": "tooling",
    "sha256": "cbfe5e14c06caa241e84533b99d46df52b6aa68cafa095b93f2813c33abb2936"
  },
  "scripts/verify-xeno-trials-assist-punish-training-v246.mjs": {
    "kind": "tooling",
    "sha256": "fb83dd7a037f3352d2c12121ee182e2504844dd98d2c8c091af93f78849a7abc"
  },
  "scripts/verify-xeno-trials-painted-atlas-v246.mjs": {
    "kind": "tooling",
    "sha256": "fc9a081043ae351429cb3b4d2c11bbca523b8a842c9cfaee8897eaa7773934b6"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v246.mjs": {
    "kind": "tooling",
    "sha256": "d95e1a85886842f6b7da753deb1a1cd30a1647ccae3518e95e4161339c2fff63"
  },
  "scripts/verify-xeno-trials-painted-retries-v246.mjs": {
    "kind": "tooling",
    "sha256": "3dd52b18cff8e6a5f055892bd3870a3788c8eec4550d8f108413e0408548fb95"
  },
  "scripts/verify-xeno-trials-painted-synth-v246.mjs": {
    "kind": "tooling",
    "sha256": "c6f5e904c697e189dadf457fd56a22ae13efdb00a0986740f796c23b5c9c182b"
  },
  "scripts/verify-xeno-trials-painted-xeno-v246.mjs": {
    "kind": "tooling",
    "sha256": "7c302fe1074799b02a8c3aa8bb906d3c26131dd189120c0b7b47fe4070a999ec"
  },
  "scripts/verify-xeno-trials-runtime-v246.mjs": {
    "kind": "tooling",
    "sha256": "b5caee6e35781ad5eaf0798556421470a302246fc5418f87b2df4ed5c83e7fad"
  },
  "src/xeno-trials-assist-punish-training-ui-v246.js": {
    "kind": "runtime",
    "sha256": "b7d1b2e4e861e572fd141c6c79fbee4a1d3599a22840857f500dd0aff3dc5bf6"
  },
  "src/xeno-trials-assist-punish-training-v246.js": {
    "kind": "runtime",
    "sha256": "9820de4f7e91148e6d356ac8d5edec9666f989bb3d9e319b00ebd3c27dcd8dc4"
  },
  "src/xeno-trials-painted-atlas-v246.js": {
    "kind": "runtime",
    "sha256": "454a8f4f309145698e24bb341311d15ffe469ece8a1e8f3ef0d2b276d53b5de9"
  },
  "src/xeno-trials-painted-humanoid-v246.js": {
    "kind": "runtime",
    "sha256": "89db70287f22d97c3ec1b3a808139fa7444d22e19f0bf06897772e9e547e1bca"
  },
  "src/xeno-trials-painted-retries-v246.js": {
    "kind": "runtime",
    "sha256": "41ccd982432fcf43f7759c2a7276bf680491e5985669fe4f38973c668350b63d"
  },
  "src/xeno-trials-painted-synth-v246.js": {
    "kind": "runtime",
    "sha256": "b21e4e5f313f5d691f33456c4b9561fd8b10a6535a7571f3a5b9bc9ff79b053f"
  },
  "src/xeno-trials-painted-xeno-v246.js": {
    "kind": "runtime",
    "sha256": "25de32e6ee2239c2f940c82f5c7b26398865cbae1ac0e90bdded0f62d813169c"
  }
});

export function reviewedXenoTrialsDigestV246(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V246, path)) return reviewedXenoTrialsDigestV247(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V246[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V245 endpoint for V246: ' + path);
  return reviewedXenoTrialsDigestV247(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV246(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V246)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV247(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV246(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V246)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV247(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V246 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV247(result);
}

export function verifyXenoTrialsV246(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V246);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V246);
  assert.ok(successors.length > 0, 'Incomplete V246 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v246.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V246 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V246 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V246 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV247(path, receipt.sha256), 'Unreviewed V246 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V246 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V246 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V246)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V245 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V245 declarations changed: ' + path);
  }
  verifyXenoTrialsV247(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V246, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

import { reviewedXenoTrialsDigestV243, xenoTrialsRuntimeSourcesV243, verifyXenoTrialsV243 } from './audit-xeno-trials-v243.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V242 = '2807d436fab5daf3eb256d8ca799ad36b9be933c';
export const XENO_TRIALS_DECLARATIONS_V242 = freeze({
  "scripts/audit-xeno-trials-v241.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V241",
    "end": "\nexport function reviewedXenoTrialsDigestV241",
    "sha256": "176133392918bd429147a3aedb9a938bbb52e75a465fdb62ca5009fdfeeb3c8c"
  }
});
export const XENO_TRIALS_SUCCESSORS_V242 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "f347e06f298866a677c11023b770bcd773b7bb16f7007d6b55004a2798eb44c4",
    "previousSha256": "080a199fa9cd11fb429b5d3b4a3876d4e5ca58a2a030f711cb2379686a4e5cd4"
  },
  "scripts/audit-xeno-trials-v241.mjs": {
    "kind": "tooling",
    "sha256": "54d41a8a2b7fc7da991dd8bf61e36e1f5333e66e081201dc8a07f7a1ce057cd0",
    "previousSha256": "d9d4b78b786ae5fd74d9d0cf4a9979a3bd590e48fd3b28c90f3a8695c4a2f629"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "1eb0e129181fc0695b6d51c8d0b3db34fb4487a46928d6043fa71d37ecb9937a",
    "previousSha256": "4b772183b7ce4d67f63b35518725b451349bb547d2a0f6be8523a0d2ab43ab49"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "1e989d8f5c851f4bdd4211e0d6ec40855d371c5b138c875f6924236332ef4587",
    "previousSha256": "0a6b8cffbe6a96789750c8e00947be370f0dbe59c26dcb00b4be416542e403a0"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "23aa17a0f93de09441a73a60367c87f0c4743184308b78980a38885f456d4a0a",
    "previousSha256": "ad56e5caaa78dda753529322d4339b1e7bd6b7f4d8ab21c92b930ce76ca91218"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "2c6b04221ae7eeb17eb7987855ca32fb5b27502a2bc77335374e746a7c684aaa",
    "previousSha256": "1d44c40c1fc5ea37b8b9a5aecb14a4cdf91ad92f3937743e8368b2cfaea060c6"
  },
  "src/xeno-trials-painted-atlas-v241.js": {
    "kind": "runtime",
    "sha256": "23c660f519fc8efe658956003ecf5f673a96ede3281bd4a2a6a4ec45ab744f0b",
    "previousSha256": "8b4aaffdfc7d02dc9b12dc161a5ee5ccc6df80cbddd31d16ec3cd5da9f9b42c2"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "65fbf01520d259c9bae784fdd665279186838bab1606d0a3865fe5cf308cb6e2",
    "previousSha256": "a347b8ec41ff34d9599e44f385b4c74442618fe65baaa53d9d773fc3936b3826"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "a4f72609239edc62d5b5d97ad20949532eb9ce05efae52b109391b8e33dac545",
    "previousSha256": "327d730561964db9cf98fd005e54d8cb732d367afcb70098746f9a46cbb238be"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "6478a2c42ee6599cdde09a455fef939b385dffb42564f23b6c7f2b2bdde7ec13",
    "previousSha256": "be4f5fc8c66f4ca378e85a714476c09788eb3c19c9ea764422ebbd2875c5e616"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V242 = freeze({
  "assets/openai/xeno-trials-v242/humanoid/darwin-cultist-presentations-guard-atlas-v242.png": {
    "kind": "asset",
    "sha256": "60db66c2360f43b10a5881c7f0d289915103f99628ff078b3d27d9a7c6381b7b"
  },
  "assets/openai/xeno-trials-v242/humanoid/engineer-biosuit-light-select-atlas-v242.png": {
    "kind": "asset",
    "sha256": "89b79aa0a7880d4b1eac52ab3f997ddccbe31692629f4cbb53c9d8baa90a774d"
  },
  "assets/openai/xeno-trials-v242/humanoid/guardian-presentations-guard-atlas-v242.png": {
    "kind": "asset",
    "sha256": "7ea583c8ad2087520024e20e3e9852de5fc7650801bacb5732bf54cf4af83043"
  },
  "assets/openai/xeno-trials-v242/humanoid/wy-commando-presentations-guard-atlas-v242.png": {
    "kind": "asset",
    "sha256": "b4b224b35b52d9b80c7e0c20011ca8c196dacd68af9bed4e31a2f15862fc6904"
  },
  "assets/openai/xeno-trials-v242/research/blight-light-atlas-v242.png": {
    "kind": "asset",
    "sha256": "4a085ad7682c6de0697e297fb1f5031a0756ea6a26b0a5ad3f820a153792b8c8"
  },
  "assets/openai/xeno-trials-v242/research/gorilla-low-atlas-v242.png": {
    "kind": "asset",
    "sha256": "f3ee6b0234cbb74cd0ecb52ac46c076b9d7efa48388f75d0bfd35b702416ace8"
  },
  "assets/openai/xeno-trials-v242/research/rhino-low-atlas-v242.png": {
    "kind": "asset",
    "sha256": "1d0ba6ae1ff1013786b59d0190cb3a8aca9fb7387f84c1ccf4f6242632fe55d6"
  },
  "assets/openai/xeno-trials-v242/research/stalker-light-atlas-v242.png": {
    "kind": "asset",
    "sha256": "ecc10d854b1a8df31ea0078326f76864cb2d58743d17400e2c4ef88e30517c89"
  },
  "assets/openai/xeno-trials-v242/synth/synth-containment-presentation-guard.png": {
    "kind": "asset",
    "sha256": "82d5d0a93d8cd6a842d36a2eba092d29104cc7502de64a25b30586f19d15c1d8"
  },
  "assets/openai/xeno-trials-v242/synth/synth-detonator-presentation-guard.png": {
    "kind": "asset",
    "sha256": "9f677d6853356c833d758737a7cce62e86c75e55be1f52ded7af0c74edd06c85"
  },
  "assets/openai/xeno-trials-v242/synth/synth-incinerator-presentation-guard.png": {
    "kind": "asset",
    "sha256": "dae26b60106af11b61b26381a4f297b6ac349d37ec6d20b66e9eca2918e96b38"
  },
  "assets/openai/xeno-trials-v242/synth/working-joe-standard-presentation-guard.png": {
    "kind": "asset",
    "sha256": "a2d86a82451207d44e7879b22817ffec8d521e2c98a7d31f52bd2c8cfeaa7402"
  },
  "assets/openai/xeno-trials-v242/xeno/boiler-presentations-guard-atlas-v242.png": {
    "kind": "asset",
    "sha256": "0508cb1f33f8540dec4caeff4aa0be01a92b285584afa8e11d3e27cd5559cd29"
  },
  "assets/openai/xeno-trials-v242/xeno/burster-low-select-atlas-v242.png": {
    "kind": "asset",
    "sha256": "266bff7acfa1377bf9ac1ebcae63581dccde8e00a3c2829248dbe590714c06d3"
  },
  "assets/openai/xeno-trials-v242/xeno/chrysalis-low-select-atlas-v242.png": {
    "kind": "asset",
    "sha256": "7d26fe49d9bff710a9610f6bb7373a3b7880f49b98655226dcf58faa597d9990"
  },
  "assets/openai/xeno-trials-v242/xeno/smasher-low-select-atlas-v242.png": {
    "kind": "asset",
    "sha256": "0f8f437afa6f118d31f96c2c2ef2001cdfea38fd8b223ba0167365f14453e546"
  },
  "docs/forge/xeno-trials/V242-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "869d529a3272b64db3523db6304929fe438f94d5e643abd28edd83086fdbc0fd"
  },
  "docs/forge/xeno-trials/V242-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "1c7b55459b7c8fecd7759efddc00c9a20ac563ad46db4b3876734254c63b70be"
  },
  "docs/forge/xeno-trials/backlog-v242.json": {
    "kind": "documentation",
    "sha256": "296af1cdf3de371d10474c57e796b769005c2dbb88189fdca9c0d44b9637a9d2"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v242.json": {
    "kind": "documentation",
    "sha256": "b3c4a5e9d8974230aefacc790d9bbd4ecaabc678944332b4744fcaf003ed7256"
  },
  "scripts/public-xeno-painted-admissions-v242.mjs": {
    "kind": "tooling",
    "sha256": "2c3bc55c29696b5236c2a4c834f19bba382fb4ee0fbb24226adc3c1ec3b494c0"
  },
  "scripts/verify-xeno-trials-painted-atlas-v242.mjs": {
    "kind": "tooling",
    "sha256": "4acade2c593ec16e6db35413a72c69d26270974b0e8c0bbfc5e7c7385e9bfb17"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v242.mjs": {
    "kind": "tooling",
    "sha256": "bf775a58914c46aea070918df85b4e17c73fed4a94453e4310aff98bdada12c9"
  },
  "scripts/verify-xeno-trials-painted-research-v242.mjs": {
    "kind": "tooling",
    "sha256": "b07718090129325098f41c7e8a4b11b629df421d654410e9d0999ab4e55c0cbc"
  },
  "scripts/verify-xeno-trials-painted-synth-v242.mjs": {
    "kind": "tooling",
    "sha256": "ec6d37d6f9aa1f95cda361921822f5605e7881539f9ae4db19882d1075117f1c"
  },
  "scripts/verify-xeno-trials-painted-xeno-v242.mjs": {
    "kind": "tooling",
    "sha256": "8328e332756bf84462ab6e780f792ceebdc9ce211c9e4125a9f0441285569c3c"
  },
  "scripts/verify-xeno-trials-runtime-v242.mjs": {
    "kind": "tooling",
    "sha256": "b5aa394b26dd38809a582a42a823993eee326ff867c8f582fb465936b5551900"
  },
  "src/xeno-trials-painted-atlas-v242.js": {
    "kind": "runtime",
    "sha256": "70281850399294f89b638b0baab30e2760b1136d582d6bea09b05ff49daccacf"
  },
  "src/xeno-trials-painted-humanoid-v242.js": {
    "kind": "runtime",
    "sha256": "c56a46ee5d47912c871056d7d1a7ec5c475dbcbce57d82cf20f453f70622aa62"
  },
  "src/xeno-trials-painted-research-v242.js": {
    "kind": "runtime",
    "sha256": "4811ce810cd85759bea9d8751fc26a2e4909b5c10eeef56d3c75176a908660d5"
  },
  "src/xeno-trials-painted-synth-v242.js": {
    "kind": "runtime",
    "sha256": "df86360f24847347c4b870674322f7fb26aadf807fbfdda40e64453e3e9c550a"
  },
  "src/xeno-trials-painted-xeno-v242.js": {
    "kind": "runtime",
    "sha256": "6e06fee2b2a05e07818eca110ed244e1e58838f3d0dd3075a547abc03cdf2d5c"
  }
});

export function reviewedXenoTrialsDigestV242(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V242, path)) return reviewedXenoTrialsDigestV243(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V242[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V241 endpoint for V242: ' + path);
  return reviewedXenoTrialsDigestV243(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV242(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V242)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV243(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV242(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V242)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV243(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V242 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV243(result);
}

export function verifyXenoTrialsV242(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V242);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V242);
  assert.ok(successors.length > 0, 'Incomplete V242 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v242.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V242 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V242 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V242 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV243(path, receipt.sha256), 'Unreviewed V242 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V242 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V242 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V242)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V241 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V241 declarations changed: ' + path);
  }
  verifyXenoTrialsV243(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V242, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

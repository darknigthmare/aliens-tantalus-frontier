import { reviewedXenoTrialsDigestV244, xenoTrialsRuntimeSourcesV244, verifyXenoTrialsV244 } from './audit-xeno-trials-v244.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V243 = '148418635a0819fda2c73327c2e7d4c71caf83df';
export const XENO_TRIALS_DECLARATIONS_V243 = freeze({
  "scripts/audit-xeno-trials-v242.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V242",
    "end": "\nexport function reviewedXenoTrialsDigestV242",
    "sha256": "76cfe48d47470c35449e0da8a47df1364cf9b72de6743250f54ed52815696e98"
  }
});
export const XENO_TRIALS_SUCCESSORS_V243 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "c26f6d43803ed6e749c5a29d3ed6bb48c721fbe5499ede7cfe2c0e3e3a74d998",
    "previousSha256": "f347e06f298866a677c11023b770bcd773b7bb16f7007d6b55004a2798eb44c4"
  },
  "scripts/audit-xeno-trials-v242.mjs": {
    "kind": "tooling",
    "sha256": "4185a7533a0509eb8d8569d1ffaa4b7a62f274e50d1716998f1477485d5784a6",
    "previousSha256": "a6d9428c30a59a4d23b29aa28ef741c53fba6ebfc8ca9779947f62d4057c5581"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "d2a930c5bf1d1a91ce826e4f5cd9b6b8e5c3f3d9aa12346ca9907470b3efc9c2",
    "previousSha256": "1eb0e129181fc0695b6d51c8d0b3db34fb4487a46928d6043fa71d37ecb9937a"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "4b44647b3f9ca78cbe4a2084a4bb924b0c1d70ef0b7f5d5136a652f430d3572c",
    "previousSha256": "1e989d8f5c851f4bdd4211e0d6ec40855d371c5b138c875f6924236332ef4587"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "0ce9cd2a6064d4fa56fafff148fc2d67ab6fc99a63c218a10dbbea2f0f689288",
    "previousSha256": "23aa17a0f93de09441a73a60367c87f0c4743184308b78980a38885f456d4a0a"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "f9ce0f9c74f008a4407124b0dd1fb3e730e9344c6f8ae106c0510bf7e61ad5cf",
    "previousSha256": "2c6b04221ae7eeb17eb7987855ca32fb5b27502a2bc77335374e746a7c684aaa"
  },
  "scripts/verify-xeno-trials-presentation-v230.mjs": {
    "kind": "tooling",
    "sha256": "aec3161d790dd112b22d0aafcc45a6713bf3058410e9558c996dbec7301e99ff",
    "previousSha256": "9889a0cba0a818cf924b6df0f3985b2e3f3c981a35035c17b02cca03f7915fa9"
  },
  "scripts/verify-xeno-trials-research-art-v231.mjs": {
    "kind": "tooling",
    "sha256": "cc798249d85c58585871a81a97a2a023d072242c31a7223937189fafe8f490e3",
    "previousSha256": "d037e690d6ceb9b6cd703923d4363e39c694225a74b9b85db287f8512980972a"
  },
  "scripts/verify-xeno-trials-research-v210.mjs": {
    "kind": "tooling",
    "sha256": "f4715afcce31d66f9617983dc66825fa05185bf5d569542541684271f9319478",
    "previousSha256": "04cd1775e7fdfb0e347527a789ef47f0cfbdaed89ecc3a1531c27580edbca174"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "f2fc2d563b79761bc4a11c8184c8f62c531c0dfeee73c5b416a1be1c853e56b4",
    "previousSha256": "65fbf01520d259c9bae784fdd665279186838bab1606d0a3865fe5cf308cb6e2"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "c946456d8ca493f1a1103a35b124e07384e0f7dd305e214850088b54dd10bf5a",
    "previousSha256": "706ac6e5fe9a44a8a1980a92c3dee9dd7e6b51cc2142cd48650463b83441e83e"
  },
  "src/xeno-trials-recruits-v230.js": {
    "kind": "runtime",
    "sha256": "063211dcc80405792bd64daeb0bce6b64315113d039c0d4e5a30b2fbe088eea7",
    "previousSha256": "949f1aa772249fbc5f5db8d48ebf9dae3cc6f13c1534ccb7c348655a82ebb2ce"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "beae9f15b77d1a3e1354c3f3eeae31c4706ed3475daf9338f6fdc2403ad9be88",
    "previousSha256": "a93ee590083a947b5984b2f039b3b8770fa2bde00b53d5ceb296bc501e20e99a"
  },
  "src/xeno-trials-research-v210.js": {
    "kind": "runtime",
    "sha256": "0090af0fd43c7bd1d30b89c2555b95de0b8a5b9acfb62953da88731e87a34f9e",
    "previousSha256": "8f4d3128f3638d7a15a8ec98f735d4cc294fd89dc6a4ae47ec697ed0f068cd3a"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "8bafc7ef0cbec783bf5a7a76b78600fe370028213a4d79f640b985f610a646d1",
    "previousSha256": "a4f72609239edc62d5b5d97ad20949532eb9ce05efae52b109391b8e33dac545"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "35e00fb6e13d3d3e874d36609a0887579d3856e740d0e53895de0df7e0c17781",
    "previousSha256": "ac7a98dbce2418c116f3eebbb3d2ca6eecca13b84411f3436a9d8fb02e6edc40"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "ec3e0d99f8e9bf7af442e5b8486dcc5ae243ccf7e0009bbe19b6a5a2437bd178",
    "previousSha256": "6478a2c42ee6599cdde09a455fef939b385dffb42564f23b6c7f2b2bdde7ec13"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "123ef14e0e724907489e636916fa548b89831e8e38ccd246596a11dd3511d429",
    "previousSha256": "c891fde527fee1bef8b08a55b1b562fe7a29253a2331d32cf95315ba67513103"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V243 = freeze({
  "assets/openai/xeno-trials-v243/humanoid/engineer-biosuit-presentations-guard-low-atlas-v243.png": {
    "kind": "asset",
    "sha256": "d055a40d990a4000b3ae4d6026b3248a473a440abec643fe65c9314437a633f6"
  },
  "assets/openai/xeno-trials-v243/retries/big-chap-presentations-guard-v243.png": {
    "kind": "asset",
    "sha256": "ee885015fe7c2aa54fe3aa6ef3cf50b10d155bf0b87fb9e3fd08db444846da18"
  },
  "assets/openai/xeno-trials-v243/retries/crusher-acm-presentations-low-v243.png": {
    "kind": "asset",
    "sha256": "b0e17bc9380721ec3a48e647e156dcd316d33cfd83c1a184a197e95f8a4ad451"
  },
  "assets/openai/xeno-trials-v243/retries/predalien-avpr-passive-v243.png": {
    "kind": "asset",
    "sha256": "cc985431d466d13d0f03eeac12cc19f6db957e182160fa3357cb29c4e6013fd8"
  },
  "assets/openai/xeno-trials-v243/retries/scorched-presentations-guard-v243.png": {
    "kind": "asset",
    "sha256": "cbe56984ea1f42b12c7093676627b46a7314ec769e9ee37100515b126a887cab"
  },
  "assets/openai/xeno-trials-v243/retries/specimen-six-line-presentations-guard-v243.png": {
    "kind": "asset",
    "sha256": "e0760bab3b30469f7fcae8c0d02edaace0f486850bcd0c5ff32ef615dcdd071d"
  },
  "assets/openai/xeno-trials-v243/synth/synth-containment-light-low.png": {
    "kind": "asset",
    "sha256": "4e04e4e2dfd76ce7c70231e94b21d9516eafc13638524eb863537fd530cec3a8"
  },
  "assets/openai/xeno-trials-v243/synth/synth-incinerator-light-low.png": {
    "kind": "asset",
    "sha256": "893edc0984baf6dd8f72eb3d0750a1a1926565a2c56d521fff6e89c3d8ed47ed"
  },
  "assets/openai/xeno-trials-v243/synth/working-joe-standard-light-low.png": {
    "kind": "asset",
    "sha256": "a854915d56e61ca0099ea569965271b2bb0bc17cfaa57815a0e9e21c61a2132b"
  },
  "assets/openai/xeno-trials-v243/xeno/burster-anti-air-intro-atlas-v243.png": {
    "kind": "asset",
    "sha256": "20c6246dd1792fcdcc8a04e97896ce1b5fceffdd80400efffb06094f369bdf06"
  },
  "assets/openai/xeno-trials-v243/xeno/chrysalis-anti-air-intro-atlas-v243.png": {
    "kind": "asset",
    "sha256": "4be35c3dce8fd8e936a9373700d51efea348fcee80663f2ca235d8913dfd3540"
  },
  "assets/openai/xeno-trials-v243/xeno/rhino-presentations-guard-anti-air-atlas-v243.png": {
    "kind": "asset",
    "sha256": "c7f6d6ff0adba1635c188025f7a8aebca3e7e2ba7e931f405794eb91a2f0159f"
  },
  "assets/openai/xeno-trials-v243/xeno/smasher-anti-air-intro-atlas-v243.png": {
    "kind": "asset",
    "sha256": "d60b128b9f6c66a56ce59bedae06d51f41bdd1b9afb1e90d7e01c8326b8f7785"
  },
  "docs/forge/xeno-trials/V243-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "c95183976c72800d5b9230c3f1eca9d6930d653e2b1cce991ea32f3ddf38cbc5"
  },
  "docs/forge/xeno-trials/V243-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "139784a5123e487e62783899662ac02d9c7c6676fff8f220a9d85ef07597aad4"
  },
  "docs/forge/xeno-trials/backlog-v243.json": {
    "kind": "documentation",
    "sha256": "115ba7e21f21e1dc650d16427780d4a82543f863e6f625858e7410a8c651312e"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v243.json": {
    "kind": "documentation",
    "sha256": "2ecb70c590b5b88fb30ad1a47ec8f6f143d0c6dcc5887c70275531335104f801"
  },
  "scripts/public-xeno-painted-admissions-v243.mjs": {
    "kind": "tooling",
    "sha256": "0e9a44e17d13dbfac266d0b1214a0979aaf1f69e78ad7f7eb831c994ff8b8d6d"
  },
  "scripts/verify-xeno-trials-low-defense-training-v243.mjs": {
    "kind": "tooling",
    "sha256": "a293e04c7ed4070b434dc572630895eb757f8790f7c9940e74af32d62a7ae30c"
  },
  "scripts/verify-xeno-trials-painted-atlas-v243.mjs": {
    "kind": "tooling",
    "sha256": "7297ad151c6869907830cc7f22c5f9fd19e746c0cd0d9bd88bee656b3601dfee"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v243.mjs": {
    "kind": "tooling",
    "sha256": "338877a993a87e28107e578e4867b681cbd326fc3cee017d434fd1d45cacd7da"
  },
  "scripts/verify-xeno-trials-painted-retries-v243.mjs": {
    "kind": "tooling",
    "sha256": "389757f13cb5325be8fb445d2b9d473b4d768c574588425693f3c9e4452289c9"
  },
  "scripts/verify-xeno-trials-painted-synth-v243.mjs": {
    "kind": "tooling",
    "sha256": "c48946a06d036b237c3487aa238d7c875043aaf7b71d687a2cb264a021155e0c"
  },
  "scripts/verify-xeno-trials-painted-xeno-v243.mjs": {
    "kind": "tooling",
    "sha256": "793d0a4ce54da93106132980d7bdcff048ea62da9f6f8d6bbef5f3cef4235efc"
  },
  "scripts/verify-xeno-trials-runtime-v243.mjs": {
    "kind": "tooling",
    "sha256": "5cfb0f35a8da21f675d169322a366b04d9f6985c3be174fdf5cea46df03b3eec"
  },
  "src/xeno-trials-low-defense-training-ui-v243.js": {
    "kind": "runtime",
    "sha256": "73f81c43a10834495003f48a20f301f88b1c4b1a1e7d689c8a33c403c54d2e9d"
  },
  "src/xeno-trials-low-defense-training-v243.js": {
    "kind": "runtime",
    "sha256": "d77b310bf95cc9adf607ff52386530bc55c61fd661401e7d3ef02155218592a9"
  },
  "src/xeno-trials-painted-atlas-v243.js": {
    "kind": "runtime",
    "sha256": "d213fa7ceeab77067096585219a0034ed60370fdd55ee55193190a42c374f54a"
  },
  "src/xeno-trials-painted-humanoid-v243.js": {
    "kind": "runtime",
    "sha256": "82cd30095ce0787b17bccf6cede031d4f2d0fc9173cf0d2bad96d320f53b35e7"
  },
  "src/xeno-trials-painted-retries-v243.js": {
    "kind": "runtime",
    "sha256": "19024331a61b097030bb8292ce79ae0fd3339e7a6cfa989a3e9dc45726c7814f"
  },
  "src/xeno-trials-painted-synth-v243.js": {
    "kind": "runtime",
    "sha256": "b7c8aae0a8515e495535dffd22e2a587c2717de0bf89a0f6d17b9e1415a1ff4a"
  },
  "src/xeno-trials-painted-xeno-v243.js": {
    "kind": "runtime",
    "sha256": "dbf7e904e6d872218416a5678d3f1a545fd38c26fdd135ba15d0e4b2f4c592b6"
  },
  "src/xeno-trials-referenced-research-v243.js": {
    "kind": "runtime",
    "sha256": "6db5be5bbe4bbdb65899480862f42f9bc71bc76dac92ffbbb351e3140c782081"
  }
});

export function reviewedXenoTrialsDigestV243(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V243, path)) return reviewedXenoTrialsDigestV244(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V243[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V242 endpoint for V243: ' + path);
  return reviewedXenoTrialsDigestV244(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV243(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V243)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV244(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV243(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V243)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV244(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V243 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV244(result);
}

export function verifyXenoTrialsV243(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V243);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V243);
  assert.ok(successors.length > 0, 'Incomplete V243 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v243.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V243 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V243 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V243 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV244(path, receipt.sha256), 'Unreviewed V243 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V243 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V243 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V243)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V242 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V242 declarations changed: ' + path);
  }
  verifyXenoTrialsV244(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V243, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

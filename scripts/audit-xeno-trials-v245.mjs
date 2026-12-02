import { reviewedXenoTrialsDigestV246, xenoTrialsRuntimeSourcesV246, verifyXenoTrialsV246 } from './audit-xeno-trials-v246.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V245 = '65fceeca6cde8407cf94c1e479a9d32629586efc';
export const XENO_TRIALS_DECLARATIONS_V245 = freeze({
  "scripts/audit-xeno-trials-v244.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V244",
    "end": "\nexport function reviewedXenoTrialsDigestV244",
    "sha256": "e0636121b229ab6f93943e5496fb6a08fe367e62671e8961b15a74b85c999512"
  }
});
export const XENO_TRIALS_SUCCESSORS_V245 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "8df4bfee708a6b722ac97a8d56de1e73a1b44c682366227adb17d7b58ffecbac",
    "previousSha256": "64f9736e631cb096778f57c0f6ffc46951bc28e912581e54a0ede3d2fdf237ae"
  },
  "scripts/audit-xeno-trials-v244.mjs": {
    "kind": "tooling",
    "sha256": "b9ee2e1c3b2ee6244a74b469e15b64358e7cf8769bc304ab6f3c5633bb646ca2",
    "previousSha256": "3e37cdd620de8d8d35cc76c0bd0115817935a0cd4b13e00b58467c7ddb48f299"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "97c5cb70b23aaf7b35748590149f9402d90e29c30c0d99753e06c8a6c67ce6e9",
    "previousSha256": "30b76848e54c31a6bdd6d37101537d5aec555412c0a1b013c2b65616f13b1745"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "885778f0ff87a6c7acd6425fcc9ee686216cf2e7ce06b4644abce436a7f1f0cf",
    "previousSha256": "c9dbe5389b94a0f96f076a5b9cfe9e1c933bb426aba2b3bec4da9264c813af53"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "2ffae42c2e4c8019d66c6eaa3384bfb485bcab10bd50926e41b8c7a060a801b1",
    "previousSha256": "3d1f1c78af1722a2f498653c4ca3781554317df1127684489d49fafa5dfab14b"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "f6eb75812da315bf4ab73c04d4dc5f7c26e2c38c1a2206dccd7db50c79871720",
    "previousSha256": "7e1318801e38e60910e82fd3dbbc93363ba2c22f656529e57c8ff07d1cc7a74c"
  },
  "src/xeno-trials-character-route-ui-v231.js": {
    "kind": "runtime",
    "sha256": "4158978d4e1842469522da8ae0bde0ceee04508caf07710f29bb12371df776c8",
    "previousSha256": "723f4080aeab504f28651a3092c5cfec79856646fb9cbd9af2fcdf2ddc0a0322"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "89af6abb6ede6edd94439d9baf2c3a3d3bfc95a5e0a9fa348e488ecf73a8ff4c",
    "previousSha256": "4f1220ee00dfd478e0b58496cf84b2ac9465fcaee1d96b7dc29485ca93b7e32e"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "1943f2311a8b904f25eefa516b0587e1338faf571fa013f9df32be0db7701b65",
    "previousSha256": "7292345bae8a4dcbb96279785e0d0dd4f0bce652743520480661ac8ae49e8bd3"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "bf2d854572de1a4b4d73e2e818c1e27c2a72952aa75343a4908afb302a575c3d",
    "previousSha256": "a71bb2e024a12b381da5793ffa07fb412d768b903c4622ca1541aa12cbab872f"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "a9e57d9235022a3cd0ec8ce63c3527870929fcae607377de97bbb53ca1d3df1a",
    "previousSha256": "9afd044d245cbbb7dccb4099781f278634bcde028966ce3143febbc35a3dec13"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "414fc25c7ca6dbc26918d29a7013648747ac3ad2e4dde263e8e547377d7495a2",
    "previousSha256": "c4d1f4241b40f630d9de1e620b2be62e99514040a993f2040af566968280e6bc"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "fc81657b7904d7009c9731090b367bcad96c603364a9dc7d174b1fb282f6cd05",
    "previousSha256": "ce8b884ae84d871657e0042f803ec3be4443324eb69eff97e71e4f4d1f1c1360"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V245 = freeze({
  "assets/openai/xeno-trials-v245/humanoid/engineer-biosuit-anti-air-low-recovery-atlas-v245.png": {
    "kind": "asset",
    "sha256": "84665858e5a1a7eeafe8dadb0e09cd2b8cfbf03e191503295e31c70c19aed538"
  },
  "assets/openai/xeno-trials-v245/humanoid/guardian-light-low-contact-atlas-v245.png": {
    "kind": "asset",
    "sha256": "0d89f3885846014fa2bf9d6f67d21e922faeff081148d9c4d77401ad23d9770d"
  },
  "assets/openai/xeno-trials-v245/retries/gorilla-presentations-guard-v245.png": {
    "kind": "asset",
    "sha256": "76673948b3f069b13a49c28aae80caa502d20a5a06e2a766e4db0dd88dbfda37"
  },
  "assets/openai/xeno-trials-v245/retries/predalien-avpr-heavy-low-atlas-v245.png": {
    "kind": "asset",
    "sha256": "3a581ebba712eb476b435a4e4a312aadf66e4ad4fdb0a6748e6080376f469ee8"
  },
  "assets/openai/xeno-trials-v245/retries/scorched-anti-air-low-atlas-v245.png": {
    "kind": "asset",
    "sha256": "f2cb59dafdfd7701257e24311887fb202082a78d5436afb7fc33aef509ec29ae"
  },
  "assets/openai/xeno-trials-v245/synth/synth-containment-heavy-low-recovery.png": {
    "kind": "asset",
    "sha256": "ae912c848b089360464ba300e92c7af1da5778c9c2a4321a8a24b03033ff1689"
  },
  "assets/openai/xeno-trials-v245/synth/synth-incinerator-anti-air-low-windup.png": {
    "kind": "asset",
    "sha256": "a292102cd9a86e6fb19ca2e25a642d1de5a36139880942a38ab477c4cd305d0d"
  },
  "assets/openai/xeno-trials-v245/synth/working-joe-standard-anti-air-low-windup.png": {
    "kind": "asset",
    "sha256": "655cd42b1c1774c02b45f2cb9321619185ab2c240bacd8e4c5d446942deb590e"
  },
  "assets/openai/xeno-trials-v245/xeno/boiler-low-passive-atlas-v245.png": {
    "kind": "asset",
    "sha256": "c91a192b5443a63b7227bee8da9f70b2dc86c4edf99fcf28b0af6a7e3e2f079e"
  },
  "assets/openai/xeno-trials-v245/xeno/razor-claws-anti-air-low-atlas-v245.png": {
    "kind": "asset",
    "sha256": "b9b98e3b555f95a11b50375bfcaf99cc3bf881d400c2ac21a1156d842aa00a86"
  },
  "assets/openai/xeno-trials-v245/xeno/royal-guard-anti-air-low-atlas-v245.png": {
    "kind": "asset",
    "sha256": "71814d2d187a1571d74719a63819e5af37c3c440dda1d49e3a92e94d9bacf3c6"
  },
  "assets/openai/xeno-trials-v245/xeno/six-heavy-low-windup-atlas-v245.png": {
    "kind": "asset",
    "sha256": "71275f3ff1af20929984bd8526b956dcac6318fc921e53033e814c76572314ff"
  },
  "assets/openai/xeno-trials-v245/xeno/stalker-anti-air-victory-atlas-v245.png": {
    "kind": "asset",
    "sha256": "97d83dfb48575b51fd0795b0a95ee9579213ade1a0df06e4fc5b5ff0ff27892b"
  },
  "docs/forge/xeno-trials/V245-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "486a0766a405f4e991289898d492336dd69c721919f9f77b3d1e37510e561637"
  },
  "docs/forge/xeno-trials/V245-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "816f67c89386e4642b1e3b958024c7263ff5b4a85d9c4b4c2b3556c8e912b92f"
  },
  "docs/forge/xeno-trials/backlog-v245.json": {
    "kind": "documentation",
    "sha256": "56d3a78ca76b4c15a27319af1a9df63b5165b7ead4c9f72d0cf738af4c50a87d"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v245.json": {
    "kind": "documentation",
    "sha256": "dae3c657afef1843b808be5b39949da98d2cdc78715a3361dac46adaab5ff58b"
  },
  "scripts/public-xeno-painted-admissions-v245.mjs": {
    "kind": "tooling",
    "sha256": "3de9af1c91ce1e9842a06f2ab43e2d9d97c27fb6e2cb383bac7576f4ba38879a"
  },
  "scripts/verify-xeno-trials-character-routes-v245.mjs": {
    "kind": "tooling",
    "sha256": "40e4e1885d7123188f2c5e4b64d47192acf24b55ae26be43d939ef66569b20fc"
  },
  "scripts/verify-xeno-trials-painted-atlas-v245.mjs": {
    "kind": "tooling",
    "sha256": "e0345be654b3e17c4c74b40b5903665e270da323cf6c107c79ca5d31520a057a"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v245.mjs": {
    "kind": "tooling",
    "sha256": "9501cbecfe341794708882a52bbe5639cd3cf46dbc2cf3266982dc1aecab7b1d"
  },
  "scripts/verify-xeno-trials-painted-retries-v245.mjs": {
    "kind": "tooling",
    "sha256": "8d1f26ea4b9e46691b7de96f0653526246121134be0abd73895e3260b599edcc"
  },
  "scripts/verify-xeno-trials-painted-synth-v245.mjs": {
    "kind": "tooling",
    "sha256": "9bc73f28287906aa21688a460af32b44029ea8b6dd87c874be4194e7ab2bfbcb"
  },
  "scripts/verify-xeno-trials-painted-xeno-v245.mjs": {
    "kind": "tooling",
    "sha256": "6f66a420f0e0ca950944bef5f9319de6646775ae981d910e6adcdc87e0ac593a"
  },
  "scripts/verify-xeno-trials-runtime-v245.mjs": {
    "kind": "tooling",
    "sha256": "c84cae96cdce727e177b89cad5ef3a0f09e3446e39df3de4dd303c7d7e38b507"
  },
  "src/xeno-trials-character-route-modes-v245.js": {
    "kind": "runtime",
    "sha256": "e816503fab1bc30c43ee90ff6e030da6b69d7a59383f42c6d24039253fe8dc65"
  },
  "src/xeno-trials-character-routes-v245.js": {
    "kind": "runtime",
    "sha256": "c489b2e843183fae7ab00f9e2ff9d21f47b03a626fea52b50c1aa301921d2c6d"
  },
  "src/xeno-trials-painted-atlas-v245.js": {
    "kind": "runtime",
    "sha256": "c81063ffbf8cf8339ea7c54c235b9b590c487f2a0564865a819e3874f4ead315"
  },
  "src/xeno-trials-painted-humanoid-v245.js": {
    "kind": "runtime",
    "sha256": "3f7568c942c9796101994037d5897ca420ab98cff85fc5bc587000c81a09a0c3"
  },
  "src/xeno-trials-painted-retries-v245.js": {
    "kind": "runtime",
    "sha256": "bffcd94730ac1b95b601b1da7a36f6d4e7c032eaaa16582d3453a0996e04bfa2"
  },
  "src/xeno-trials-painted-synth-v245.js": {
    "kind": "runtime",
    "sha256": "c81b9d48e2e9f9b467c463ab22a54a57b70e25c00e034c48bd39da135c72c585"
  },
  "src/xeno-trials-painted-xeno-v245.js": {
    "kind": "runtime",
    "sha256": "11ee96a4ce2a6049c3e608266eb83b8bf8c1cd5ead3a94a806dac998a0dbcbea"
  }
});

export function reviewedXenoTrialsDigestV245(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V245, path)) return reviewedXenoTrialsDigestV246(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V245[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V244 endpoint for V245: ' + path);
  return reviewedXenoTrialsDigestV246(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV245(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V245)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV246(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV245(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V245)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV246(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V245 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV246(result);
}

export function verifyXenoTrialsV245(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V245);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V245);
  assert.ok(successors.length > 0, 'Incomplete V245 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v245.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V245 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V245 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V245 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV246(path, receipt.sha256), 'Unreviewed V245 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V245 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V245 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V245)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V244 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V244 declarations changed: ' + path);
  }
  verifyXenoTrialsV246(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V245, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

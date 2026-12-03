import { reviewedXenoTrialsDigestV250, xenoTrialsRuntimeSourcesV250, verifyXenoTrialsV250 } from './audit-xeno-trials-v250.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V249 = '28e9827b452b658fc13060fd87561d5d898e0d96';
export const XENO_TRIALS_DECLARATIONS_V249 = freeze({
  "scripts/audit-xeno-trials-v248.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V248",
    "end": "\nexport function reviewedXenoTrialsDigestV248",
    "sha256": "a387522a67226254b0ee9c87be0e74a69d3225a53ab692688431b50fafcab092"
  }
});
export const XENO_TRIALS_SUCCESSORS_V249 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "fc65122bb3d123a524876f0b4a1bb299ef23ea6b971b9ce97293bd89b00d6b4b",
    "previousSha256": "26db5bf20e16e75d8bf3a96597f47dbc89219344d8fa94967aa19818fb91a38f"
  },
  "scripts/audit-xeno-trials-v248.mjs": {
    "kind": "tooling",
    "sha256": "d77edf78660ed961c43497eccd630244bd1eac0c5a2d2b378d62bb6152db9d97",
    "previousSha256": "0f32980daf64f8679735162d28d1541d8aabc84b48b51bee0cc7088890b5c2b8"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "0ee87ea3025339620d236e611dfcb6c48e4ba11df3c256d853bad04f90864ed6",
    "previousSha256": "1d90d78c59d958cd5d2aeee96e45728285e3098cbdaf3b6ffd13932fb84a34f2"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "95d7ef82773ecf9c072e4b9c261ed88df07113bc6da63477cdfd16c4b5d7e49e",
    "previousSha256": "b3884098bdd487113cb14883b5bf598c9c8a11270f6c47511b7723fef21499b3"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "509d1ced9c49e095110415ca403c29c486ec5cf52c7b6c569d7a8ebdd7e20f7e",
    "previousSha256": "08a6b69b56bb90043d94e92e00055a3f8efe5088c14a105b24cfd6446d32d47b"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "23bcef1f5fffe64ecfcbd80b922d24582ac6f95a20ec2286781e8d4044e6dae5",
    "previousSha256": "d5b980e8cb3abce212f62aa25b1b04412fa6153d12d7b5d2f19f200df8b2c0f8"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "4bc90b7781ddd85f3359c79f957f98a776d93265e2bbc135372563d62f89191f",
    "previousSha256": "667c5d9ff39eb4802b6c332b3da69f7cf1fb4462cefe7e6f7090fe349bb9e306"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "aec1a2913d2d3dfc503bbaa22d0eb0c21f487597f45f24a71b6a514610bfbe3f",
    "previousSha256": "e8a55971be7f9404ee370d38487bbe4a81751623daeff010299f0f54187ad5c0"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "3f5d10672bfd1cc66598056714ccf0e7e9e5dfba6433db2b7eb5238ad391c5f3",
    "previousSha256": "dad54d55eed60cd1c3036ade85b9496cfd9e6baaa79d6b3a1ef7bc25e80b4c04"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "175180b9ecce95c9aad4f173a601dc7d2609989fd22b4310470b6edb65cea982",
    "previousSha256": "85538fb5cd3fd3181f235992efa2e9fc4976962a7a0bcb2668b717a3b80db169"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "e942089d1b30c462e85ce4364719f5710c9226ea5acce24f06197d6b13037d87",
    "previousSha256": "05e21dec8c1ce3414c08d0a5d4812e1990316c86ef8dab245a437ad5650296f9"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "80e8bee095a23369944ddb56f3dde1b0a7d754d786e06c908b100b575508579e",
    "previousSha256": "a343a1160a3547b817b84dbdb931bad71f4a80c30a1cf7714e702e2db03b736e"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V249 = freeze({
  "assets/openai/xeno-trials-v249/humanoid/darwin-cultist-low-passive-atlas-v249.png": {
    "kind": "asset",
    "sha256": "f5d2b382cc6c824473455a3e225866207cad0fbae3048e540b75e7d4d9103b14"
  },
  "assets/openai/xeno-trials-v249/humanoid/wy-ape-suit-light-guard-atlas-v249.png": {
    "kind": "asset",
    "sha256": "fc9aab08974272a2841723d3a9ee9ca77935edd0f2eeb835bf96fdcd361a1457"
  },
  "assets/openai/xeno-trials-v249/retries/grid-low-evade-atlas-v249.png": {
    "kind": "asset",
    "sha256": "0a33b1e1d8a3ff023b6520c7ba8cd3469583fa9234dc7606f73bec91c93b1990"
  },
  "assets/openai/xeno-trials-v249/retries/predalien-avpr-low-light-aa-atlas-v249.png": {
    "kind": "asset",
    "sha256": "e40bfafffc8c0cde864be5d779ea0850d2fd14d4479efadea5ebc22b9a98c257"
  },
  "assets/openai/xeno-trials-v249/retries/scorched-low-heavy-evade-atlas-v249.png": {
    "kind": "asset",
    "sha256": "dfb0f523f78055091e3baea20c1921773d74707d45a0ee475b055f21c11bf10b"
  },
  "assets/openai/xeno-trials-v249/synth/synth-detonator-anti-air-passive-atlas-v249.png": {
    "kind": "asset",
    "sha256": "69dc05dde1d11a7c46c75f40c91718a4dfdd8c26dad192aada87c62fa0d20c33"
  },
  "assets/openai/xeno-trials-v249/synth/synth-sniper-low-guard-atlas-v249.png": {
    "kind": "asset",
    "sha256": "79840e93011d7af980525e5848a704659787eead937b3e650cee34c5cca65cac"
  },
  "assets/openai/xeno-trials-v249/synth/working-joe-classic-heavy-guard-atlas-v249.png": {
    "kind": "asset",
    "sha256": "ef6cf15fc206e5f2c671ea01e4cea8d2a39ed0cf838c3f4d9f83bf7ff7235192"
  },
  "assets/openai/xeno-trials-v249/xeno/crusher-acm-anti-air-evade-atlas-v249.png": {
    "kind": "asset",
    "sha256": "fe061cd5356777333159f4e7e266a6d2f2dcdd9196b1a63e490cc0a3808a9612"
  },
  "assets/openai/xeno-trials-v249/xeno/drive-acm-boiler-low-guard-atlas-v249.png": {
    "kind": "asset",
    "sha256": "beab77621b3bb5eed890e0b919979647d71d56ee15a522db42c42473f85514eb"
  },
  "assets/openai/xeno-trials-v249/xeno/drive-afe-prowler-low-guard-atlas-v249.png": {
    "kind": "asset",
    "sha256": "8e9ef79c326ca87df038128d33f3854bc55f3ac79c390ca2792815057fdf8aef"
  },
  "assets/openai/xeno-trials-v249/xeno/queen-low-evade-atlas-v249.png": {
    "kind": "asset",
    "sha256": "aff3300ffc00c0ac6578f5e3be4b7efff6b01b829272179883749bbfa4abcd02"
  },
  "docs/forge/xeno-trials/V249-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "7e73acd32309268b9f473ee472d1ace2f99f7f5f975d0e9ef61015c4e64efea8"
  },
  "docs/forge/xeno-trials/V249-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "fe9ae15d5deb9327f5078bde7c823820525c6d3a0ab3e495ecd3ba0b8323557b"
  },
  "docs/forge/xeno-trials/backlog-v249.json": {
    "kind": "documentation",
    "sha256": "01a5f5194f3da67769138741905219dd1bd390719a6182d9026efb46b394cd1b"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v249.json": {
    "kind": "documentation",
    "sha256": "6e988e10eacb5cae3f8ac22e71a1548ff09de7c5957dc21f378cd304ed0b0e48"
  },
  "scripts/public-xeno-painted-admissions-v249.mjs": {
    "kind": "tooling",
    "sha256": "404d5fb6f37a66e363ddb7fe45d1fd3f1d1de74e7074d2210355e36948710013"
  },
  "scripts/verify-xeno-trials-ai-v249.mjs": {
    "kind": "tooling",
    "sha256": "c199e8d681222ff681f69e293f73758de93edac10e060c4c2220c61e965ecc7e"
  },
  "scripts/verify-xeno-trials-inactive-menu-v249.mjs": {
    "kind": "tooling",
    "sha256": "3ff2c446fc70b335a4a2bc7d7787279ee9d902d93b6c3dfee8d2674d9f902d46"
  },
  "scripts/verify-xeno-trials-painted-atlas-v249.mjs": {
    "kind": "tooling",
    "sha256": "c9f8955611009ebc099fb3429fa66f975e0c695f58af8ae0395f2bf6e54cebcb"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v249.mjs": {
    "kind": "tooling",
    "sha256": "f7e848f6132d4a7ae084d74e31f365c750cf5a282d67089b93ae290024924efa"
  },
  "scripts/verify-xeno-trials-painted-retries-v249.mjs": {
    "kind": "tooling",
    "sha256": "4a73b41a27f4312cd9d328bf12c7080e59fcbd39df1546756ec74b42f1937fac"
  },
  "scripts/verify-xeno-trials-painted-synth-v249.mjs": {
    "kind": "tooling",
    "sha256": "21481a98434dd2f344fb11bb06e0efa0e1f3ad9587eb4660fbbef75475a72251"
  },
  "scripts/verify-xeno-trials-painted-xeno-v249.mjs": {
    "kind": "tooling",
    "sha256": "7bff6e235d84c36b67e96e1793587c4f548cd691561082f3dd50aa935f2cbf80"
  },
  "scripts/verify-xeno-trials-runtime-v249.mjs": {
    "kind": "tooling",
    "sha256": "2990db677956725662edfdf2f04d54419bb41ad4b428878e384c32841160b66b"
  },
  "src/xeno-trials-ai-v249.js": {
    "kind": "runtime",
    "sha256": "759576c7b27058e519b0de4e9876e569ab3a3163a3c7cc633fb2608a99434b45"
  },
  "src/xeno-trials-painted-atlas-v249.js": {
    "kind": "runtime",
    "sha256": "d0f98d5fc27532e3c9cb44fcc788ac0e44f26a8b509fdc0721a7c6c037269ee3"
  },
  "src/xeno-trials-painted-humanoid-v249.js": {
    "kind": "runtime",
    "sha256": "5ca6c9671042fa63e8a9b9ef79f43c0bb4212e19cf42609d98ccee7fd632fe48"
  },
  "src/xeno-trials-painted-retries-v249.js": {
    "kind": "runtime",
    "sha256": "4cb04dd314ac44912a988a0cc450d39d0b7f8eecc6cb8bfa04e5bf9ac8516157"
  },
  "src/xeno-trials-painted-synth-v249.js": {
    "kind": "runtime",
    "sha256": "853d3a08b865cda9b2adfaf1106ba99501d1f2a2a5994241f9662f47dd922898"
  },
  "src/xeno-trials-painted-xeno-v249.js": {
    "kind": "runtime",
    "sha256": "23d492660dde9ad4358d0d911c01e04f0e080cbfcf98e3e3d748c0421eb6da46"
  }
});

export function reviewedXenoTrialsDigestV249(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V249, path)) return reviewedXenoTrialsDigestV250(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V249[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V248 endpoint for V249: ' + path);
  return reviewedXenoTrialsDigestV250(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV249(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V249)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV250(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV249(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V249)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV250(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V249 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV250(result);
}

export function verifyXenoTrialsV249(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V249);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V249);
  assert.ok(successors.length > 0, 'Incomplete V249 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v249.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V249 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V249 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V249 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV250(path, receipt.sha256), 'Unreviewed V249 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V249 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V249 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V249)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V248 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V248 declarations changed: ' + path);
  }
  verifyXenoTrialsV250(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V249, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

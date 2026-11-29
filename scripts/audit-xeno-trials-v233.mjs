import { reviewedXenoTrialsDigestV234, xenoTrialsRuntimeSourcesV234, verifyXenoTrialsV234 } from './audit-xeno-trials-v234.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V233 = '9ce0c411f459b325e38d781f35febb9603e4ee83';
export const XENO_TRIALS_DECLARATIONS_V233 = freeze({
  "scripts/audit-xeno-trials-v232.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V232",
    "end": "\nexport function reviewedXenoTrialsDigestV232",
    "sha256": "88eb9eba6a859aadb0492fb43289553197927604169739b769ecf9cf6c52b741"
  }
});
export const XENO_TRIALS_SUCCESSORS_V233 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "b1ae25a90520f4fd4d801fd1216b78f791a4135a02add359b1863bf6e916bf18",
    "previousSha256": "c7640e07c6eca2767378264c007822065dfa42ab62b88d65bc41a03a5d7fd340"
  },
  "scripts/audit-xeno-trials-v232.mjs": {
    "kind": "tooling",
    "sha256": "f89e70876b214d77b574b06fcd5d706404cecc9aa3481faedc0f4afbbf3be736",
    "previousSha256": "cb108d5fb41a7f49af1123ad06c07b2fbba6380de68646ff64628ce7aaaac9ba"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "d6603c555e726dd79f3a599edf14c0bcc528a55ee6805c4a6bf691a20e63de79",
    "previousSha256": "9b94847659c15319214cb3afd826bf032fcfeaffd6490876c26ffe440ae57113"
  },
  "scripts/public-xeno-pose-admissions-v209.mjs": {
    "kind": "tooling",
    "sha256": "7e30e374a91a357158d87946ecff942abb3cd9b37bfa77808833630dd4d9fab1",
    "previousSha256": "f9507066a8e704aefb68295ff835dd56daffeb310bbd407eacc42f868d53c2b8"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "48763a5ed8f10fb61a54fe2f9b8d1613b90b8a1a0308cbe53182e798af905d77",
    "previousSha256": "276f0aab769857a9116a7e80eedade27d6dbe2d2ff7c6ee283ae0e704813ec29"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "395cc2b5e11347fa846bf02ce7fed5b408da0f9802527ed23aeb4fe29049960b",
    "previousSha256": "350bd785c974bac99344c94edfb0b8492a4e7229a7ec9be73a21d8afbb033cd1"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "9acaaf2ce3a8c495cccd20ec757b5bc228fbf8d85db497619626ef0d734504ba",
    "previousSha256": "741d0471d05192a038816ee0bdbeceed88a86dcb342dee335e05183cede02686"
  },
  "scripts/verify-xeno-trials-combat-art-v232.mjs": {
    "kind": "tooling",
    "sha256": "afc2ffe340b36308dceb5536e214ae4fd77079a0909a926f7e31f419baa9d253",
    "previousSha256": "7f9cbb7930006496288f13899ec3e058ae5710a925d71c1890448dfe0f33c274"
  },
  "src/app.js": {
    "kind": "runtime",
    "sha256": "a85a169b7b503e7a012fc3805d12e0ada43925ae33a1f123690d8a25e2f105e8",
    "previousSha256": "7f6841a1e9c98430ef9191ec2d43b35c11262e5ca762efd1498f15c98b05a221"
  },
  "src/xeno-trials-assists-v232.js": {
    "kind": "runtime",
    "sha256": "e36fb44a1993224ead8d7aa3e0bd273f76a93a48e604cddf9dbf292f3021fa8a",
    "previousSha256": "e9ba85869235c0a54b649b820015776a69631c8d13028d4a9eba164244aa1001"
  },
  "src/xeno-trials-character-route-ui-v231.js": {
    "kind": "runtime",
    "sha256": "7e0d9de9ed9e8dc49ce6cd9e1e28ddc8c62640cd65dcbc5c464ddaf7c68007ab",
    "previousSha256": "d4540bbda8decce8b5987cdc981fff827dadf8b595580d70a1cbeaa0ab4a4dfa"
  },
  "src/xeno-trials-engine-v96.js": {
    "kind": "runtime",
    "sha256": "cd5910d964265ee7a77fdc5d7e6c76a51050773a216f4a83145d27cd8498ee60",
    "previousSha256": "2b51964212aa7b390c5dc31894106b0ac2d52d353dfde3f9a2a29dc47669fcf0"
  },
  "src/xeno-trials-modes-v119.js": {
    "kind": "runtime",
    "sha256": "54d0fb69cf09678303b6b1b38e90074af715037152493b875f4e29d9352ed787",
    "previousSha256": "0b4d89fa02902cb7f2cd70452a3729b6c25d71039dd1dbaed18bc4b6cdb988c1"
  },
  "src/xeno-trials-poses-v209.js": {
    "kind": "runtime",
    "sha256": "d6a237c672cf971fd90ed9baed76c4ecf0195be7f36ec983c5796f6c088566f3",
    "previousSha256": "f6d18b97f2f0d2e2582fb24d6ac2f506027f85ae2a9a46d7e7bbe44734bc2711"
  },
  "src/xeno-trials-replay-v232.js": {
    "kind": "runtime",
    "sha256": "4813ce55b25582acd9777940b8bcb43dbb849ec11ed1be1545beda16cc15da67",
    "previousSha256": "3ad260909baa6efdfb8c5bdd07e5880983fd597354a3844dc0d9d9cb77040c18"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "9a654b8306d6c400543b81d08966b47343493f1babc1e25cbcfc14119b661a96",
    "previousSha256": "20d1d092a8ab16a30ab68450e5c010b1bb8dad633f405637745cab47afe4ade1"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "1e0a92a371b3973735476e5074541b5ca613a7866db2f7aa41e7c24bb70c2648",
    "previousSha256": "1c050060d17a60732c62f64eaf69db183b047df29febf93aec26722785403c3c"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "b340e6e0102c0c216ce1f9d3f82f5783aadf328a3b6e9ddc0f5c7140992c3a6f",
    "previousSha256": "89ed78027d0b0a2056eb28ca67ff19057c58ca6179a87c01eefc41dc388c7181"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "d2dd2fea10ead8d96f923f97e5cd48bef6d3c8566ffd23cf259ee819d5cb8157",
    "previousSha256": "d16ad6003d36b537c347df87914d8382f002a9a98a3fe98a798d7a77dc6dd136"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V233 = freeze({
  "assets/openai/xeno-trials-v233/characters/neomorph-heavy-atlas-v233.png": {
    "kind": "asset",
    "sha256": "946137da9735d2eb778b578a13007c2d23971e4efdd7d7129a7bcd15c90fcc8d"
  },
  "assets/openai/xeno-trials-v233/characters/neomorph-light-atlas-v233.png": {
    "kind": "asset",
    "sha256": "67df3649e09ed8d7cdda1ccc3111b9cbb9a83007d675b6a0380ebb5bf5a0081f"
  },
  "docs/forge/xeno-trials/V233-GAMEPLAY-CONTINUATION.md": {
    "kind": "documentation",
    "sha256": "4f39a31726179291a07955404241650ffceea4a1aaf60d762a6bf6fa5aa8f063"
  },
  "docs/forge/xeno-trials/combat-art-v233.json": {
    "kind": "documentation",
    "sha256": "5898947dd3dca0447cb160013c8e0ebcadacd27fcc5712a4a74fefb861791734"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v233.json": {
    "kind": "documentation",
    "sha256": "d04f2fc1bc7083e5d928fa6b6224b1d892e7c13179fa73ab2f0e5379ded27614"
  },
  "scripts/verify-xeno-trials-assist-profiles-v233.mjs": {
    "kind": "tooling",
    "sha256": "0d4d28c101d9f22461df2e052eb59afdbd4e000d9be9175dcf6ae5c68f330e5f"
  },
  "scripts/verify-xeno-trials-character-routes-v233.mjs": {
    "kind": "tooling",
    "sha256": "0efe773ad883e7ec74e23b79943610e3d7db7ec7b659de8e92a86da0da70bca0"
  },
  "scripts/verify-xeno-trials-clash-v233.mjs": {
    "kind": "tooling",
    "sha256": "a8e9feb749aeacedb63bac3113e77fc10dd0d050aeb4c7aad7009c63510dace4"
  },
  "scripts/verify-xeno-trials-combat-art-v233.mjs": {
    "kind": "tooling",
    "sha256": "35f15446e463ff26e0ff030ec42cc153af45ad9b0532943ce6fdfe08c1b70fdc"
  },
  "scripts/verify-xeno-trials-exhibition-ui-v233.mjs": {
    "kind": "tooling",
    "sha256": "20b8bdb8cb9caf1e37d0edba16373f6007a0eaebceaf3fe3fdfd66af3792f149"
  },
  "scripts/verify-xeno-trials-runtime-v233.mjs": {
    "kind": "tooling",
    "sha256": "5c7a4a0d83a88555286bc5b97037155c7d943babbcb211e7bf3783404455e479"
  },
  "scripts/verify-xeno-trials-tournament-v233.mjs": {
    "kind": "tooling",
    "sha256": "b30f7fa97100b9febee9f09bbd1b91ecaa32479688d7ac7894b20325e61a1b1a"
  },
  "src/xeno-trials-assist-profiles-v233.js": {
    "kind": "runtime",
    "sha256": "d27046948599dc63536ae49ec0e6fccb2733a6f2c12ba4d95cdb91916b596410"
  },
  "src/xeno-trials-character-routes-v233.js": {
    "kind": "runtime",
    "sha256": "6079acefed5538bf84367a33bd8d2382f06fbd68f7840d7b2c285d09a80ad0fb"
  },
  "src/xeno-trials-clash-v233.js": {
    "kind": "runtime",
    "sha256": "4d6a6ee2d759e52318ab11ba416ecb0ba3682bfa127b8c30be27104455ec756e"
  },
  "src/xeno-trials-exhibition-presentation-v233.js": {
    "kind": "runtime",
    "sha256": "3eefebd318f0b565a9dd996a838b58e7c43169a19524640834fb1e811280437a"
  },
  "src/xeno-trials-exhibition-ui-v233.js": {
    "kind": "runtime",
    "sha256": "674157c30b4c4d6c1500641091c0a07e4be4d6ab81954305d1fa8ded25ebb845"
  },
  "src/xeno-trials-tournament-v233.js": {
    "kind": "runtime",
    "sha256": "69cb1656a5318a8a339eef3c4dd82e9a2003999528fa0df80aac605597e80ecd"
  }
});

export function reviewedXenoTrialsDigestV233(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V233, path)) return reviewedXenoTrialsDigestV234(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V233[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V232 endpoint for V233: ' + path);
  return reviewedXenoTrialsDigestV234(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV233(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V233)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV234(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV233(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V233)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV234(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V233 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV234(result);
}

export function verifyXenoTrialsV233(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V233);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V233);
  assert.ok(successors.length > 0, 'Incomplete V233 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v233.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V233 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V233 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V233 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV234(path, receipt.sha256), 'Unreviewed V233 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V233 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V233 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V233)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V232 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V232 declarations changed: ' + path);
  }
  verifyXenoTrialsV234(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V233, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

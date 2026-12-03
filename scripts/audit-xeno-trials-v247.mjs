import { reviewedXenoTrialsDigestV248, xenoTrialsRuntimeSourcesV248, verifyXenoTrialsV248 } from './audit-xeno-trials-v248.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const readRepository = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const freeze = rows => Object.freeze(Object.fromEntries(Object.entries(rows).map(([path, row]) => [path, Object.freeze(row)])));

export const XENO_TRIALS_BASELINE_V247 = '51d22a6d11c2cc4dd0daa45e60f89325d175e2a8';
export const XENO_TRIALS_DECLARATIONS_V247 = freeze({
  "scripts/audit-xeno-trials-v246.mjs": {
    "start": "export const XENO_TRIALS_BASELINE_V246",
    "end": "\nexport function reviewedXenoTrialsDigestV246",
    "sha256": "78564ea4c7c116d0d11037279bcca0de76a95f40049b0fe4cf938e01ae16ac9e"
  }
});
export const XENO_TRIALS_SUCCESSORS_V247 = freeze({
  "package.json": {
    "kind": "tooling",
    "sha256": "33947eaaccc010818aed1887588bcae18c1b16857698e1aa77c2ed89ecb3e343",
    "previousSha256": "0d1a2ff16cab5f0731bbe781064570cd21599ea893d30e45f70d04cad14e1535"
  },
  "scripts/audit-xeno-trials-v246.mjs": {
    "kind": "tooling",
    "sha256": "3a800336819c78e69b2e8e6985067f7251d31601526a9ced3b0a1a3809d7168b",
    "previousSha256": "7f99c7930f65b512213ce0aafbfe21716b0f6de569a63c9d88630e79182fcbd9"
  },
  "scripts/build-xeno-trials-v207.mjs": {
    "kind": "tooling",
    "sha256": "930edaeec9ae7cacd8f60edac859829effbd6b06f652b5da5333b58eea6bbb03",
    "previousSha256": "547805a7c9b293e61aa997a603d32607de37002f31492702ea36942d746edae9"
  },
  "scripts/verify-audit-continuation-v163.mjs": {
    "kind": "tooling",
    "sha256": "5bc08d16f5e7a91b0a3cf180087763db89b10e6440d1f3ad339a74b71b78f018",
    "previousSha256": "8f0f733236cdd7805eb0ac360f5b80a9e8da3222ec28e5c57bd96a574b2a89d8"
  },
  "scripts/verify-public-release-v86.mjs": {
    "kind": "tooling",
    "sha256": "b6db22d762c4134bb02ec0fe819fc80415479f04e88fb63d2474106623d4a8c0",
    "previousSha256": "71a06f6970aecc036a880140b726c4498868bd0fd82383a949905d37c300063a"
  },
  "scripts/verify-xeno-gameplay-audit-v213.mjs": {
    "kind": "tooling",
    "sha256": "57ddc9d500fb4537891cc683e41ee617e11745ca2e696eb620be1ee9f544b48e",
    "previousSha256": "3911f2e39d85bcd3405ff9864ad66816695673bdaa9350f6c05ba1ec945048cf"
  },
  "scripts/verify-xeno-trials-runtime-v240.mjs": {
    "kind": "tooling",
    "sha256": "a6ef2028a1ac7a0e2d64ce98f39a65838522c39da168331e10aebfc95f053182",
    "previousSha256": "d24459eeccef2aae5d9b97f3560c46a6eb9633bc0335c385156ade5dc23876d9"
  },
  "src/xeno-trials-presentation-art-v230.js": {
    "kind": "runtime",
    "sha256": "29facc1c88ea85bb99de6574b90967c456669b0d4d9000039fbb4b8e7b8ad351",
    "previousSha256": "1cbf0b01a410ee5c5e41fe871b2f672a700719e0fdcb3875469b4b6a1b6c7af1"
  },
  "src/xeno-trials-progress-v96.js": {
    "kind": "runtime",
    "sha256": "0551472ecb9e156c2950f5591ca6738688e7fc78d32dc382e4c9856b3ab910d6",
    "previousSha256": "980f52f5e0deee552726acd488b86fe0a995c35d83d83df13b4a4d41ae3e43fe"
  },
  "src/xeno-trials-runtime-v96.js": {
    "kind": "runtime",
    "sha256": "80693376caa50343c058ef769aa07796ef3eb820f9aee513b0ffe58d4c02cfa6",
    "previousSha256": "0f11a824e4e8c4198bf8b8083f03a18bbb1a8b808fd008a73ef6809893c10488"
  },
  "src/xeno-trials-ui-v96.js": {
    "kind": "runtime",
    "sha256": "05e21dec8c1ce3414c08d0a5d4812e1990316c86ef8dab245a437ad5650296f9",
    "previousSha256": "e43bb88be7a5f82ef0af3561be7fab0dd4f19864e29166dffed7ea468a4f8619"
  },
  "sw.js": {
    "kind": "runtime",
    "sha256": "c014e4549b2ca9227c5ff7fad53ac730761cd25e29aa57a0da1c0b4ecb1e27f7",
    "previousSha256": "936c8959af034d613c99b623015d885d2c159862567f8dad8457af0f71bf67ec"
  },
  "xeno-trials-v96.css": {
    "kind": "runtime",
    "sha256": "5f36a238aa7aa3f5a2935f8f7bb81d0e3f0c62e3f646b37c660a9401c00c7bf6",
    "previousSha256": "80615c0004fcd5ba29d44179a85d16e0713a7546bf606bc45ebf3f4f4593310c"
  }
});
export const XENO_TRIALS_NEW_INPUTS_V247 = freeze({
  "assets/openai/xeno-trials-v247/humanoid/guardian-low-recovery-anti-air-atlas-v247.png": {
    "kind": "asset",
    "sha256": "3e70fb04a2940c3aecd050f69f96c53bd7ebe6c7047b5e81751444090644c57f"
  },
  "assets/openai/xeno-trials-v247/humanoid/wy-commando-low-passive-atlas-v247.png": {
    "kind": "asset",
    "sha256": "4bf2130b15dc43afef2418124aca05bf095d4c38eea13d00b179991f342bc4a4"
  },
  "assets/openai/xeno-trials-v247/retries/deacon-presentations-guard-atlas-v247.png": {
    "kind": "asset",
    "sha256": "d090c74fac63165ebcf8d3891d0dfa3d9509b3ae2e6a2ecb1a1e28cdeb007eb0"
  },
  "assets/openai/xeno-trials-v247/retries/gorilla-anti-air-contact-v247.png": {
    "kind": "asset",
    "sha256": "7d1d38fe0f64c05d6ac222825a82b77168281534f8f5a29890a3556a8c21fe88"
  },
  "assets/openai/xeno-trials-v247/synth/synth-enforcer-aa-guard-low-v247.png": {
    "kind": "asset",
    "sha256": "9f5605231c5d5667a95cf7c4544988abe738678e5f81cac98d3b449814e4f9d9"
  },
  "assets/openai/xeno-trials-v247/synth/synth-guard-low-aa-bookends-v247.png": {
    "kind": "asset",
    "sha256": "15a596c9548bdf39dc0f06449691af0caf46a6567c2699ed045b9f554e254ba2"
  },
  "assets/openai/xeno-trials-v247/synth/synth-trooper-low-aa-bookends-v247.png": {
    "kind": "asset",
    "sha256": "ee5725d5541c1adb7e7ccd2ef23ef7df7672315ae5f63e1688fd10d6ad8a84d5"
  },
  "assets/openai/xeno-trials-v247/xeno/blight-anti-air-passive-atlas-v247.png": {
    "kind": "asset",
    "sha256": "79461ee26bfc1bea63506df866ba4288a64ea203950496ddd1fa642786271469"
  },
  "assets/openai/xeno-trials-v247/xeno/drive-acm-crusher-heavy-guard-atlas-v247.png": {
    "kind": "asset",
    "sha256": "c22c54ee1300c5453ec670ea83768b49ed7ef388c2369f26811fccf0312d8f32"
  },
  "assets/openai/xeno-trials-v247/xeno/ravager-low-passive-atlas-v247.png": {
    "kind": "asset",
    "sha256": "400f96e8d2b20496733a652384e341b2aabd7d0837ac3de3392a1c10bbaa6b2a"
  },
  "assets/openai/xeno-trials-v247/xeno/runner-anti-air-passive-atlas-v247.png": {
    "kind": "asset",
    "sha256": "19222d3f6d7900f2d757a7954b7505583cc0944f0bc67dfac065e909177a6ad4"
  },
  "assets/openai/xeno-trials-v247/xeno/scorched-light-low-atlas-v247.png": {
    "kind": "asset",
    "sha256": "371be78759bc3541a3437e8d9b49dff3de309ef01c1fb7b6ec0c94aefdf18be9"
  },
  "docs/forge/xeno-trials/V247-GAMEPLAY.md": {
    "kind": "documentation",
    "sha256": "419c982c1a44f06c37378e672e6c6ce6a93b6cc2373119b7913cf0c1a582f201"
  },
  "docs/forge/xeno-trials/V247-PRIORITIES.md": {
    "kind": "documentation",
    "sha256": "a28dcc2eb0574618bc93076ab123ca1c5cc389eb4b054e67cb71b6e4f5ea6971"
  },
  "docs/forge/xeno-trials/backlog-v247.json": {
    "kind": "documentation",
    "sha256": "478b48883927611ca9922187b8ab6f64cbdaac27eab74a457fba4e94f0713792"
  },
  "docs/forge/xeno-trials/combat-guide-coverage-v247.json": {
    "kind": "documentation",
    "sha256": "f79a19857322cc1ad9da9403ab8ff83c0cb22a2d328af2f8dc886b32004d1f0e"
  },
  "scripts/public-xeno-painted-admissions-v247.mjs": {
    "kind": "tooling",
    "sha256": "3bd59d6949235a4669ee92b4e6737bc9d4dd029824bf9b229a06ba4506b081c1"
  },
  "scripts/verify-xeno-trials-painted-atlas-v247.mjs": {
    "kind": "tooling",
    "sha256": "e6c1182957e339c70034eba5db15a389a9c3005eff4212e89df3f18c576acc1f"
  },
  "scripts/verify-xeno-trials-painted-humanoid-v247.mjs": {
    "kind": "tooling",
    "sha256": "4172260d597dac0ba035875f728741b523553d645e9b6ea1e30551ff2e43fab1"
  },
  "scripts/verify-xeno-trials-painted-retries-v247.mjs": {
    "kind": "tooling",
    "sha256": "7b1c8ea92c67aed27bfd1a6cf9e04d12b2f3480943221d47888dda5587fe53cc"
  },
  "scripts/verify-xeno-trials-painted-synth-v247.mjs": {
    "kind": "tooling",
    "sha256": "3466a0ad0eb7055d32a09aa53cba3ab1e8eae59ef9ed46abcc5db475b611b49e"
  },
  "scripts/verify-xeno-trials-painted-xeno-v247.mjs": {
    "kind": "tooling",
    "sha256": "e38ae5cc2a08dad3346ddae45adb52747a9e5da86cbccbf9e5bf9085786a4bed"
  },
  "scripts/verify-xeno-trials-projectile-defense-runtime-v247.mjs": {
    "kind": "tooling",
    "sha256": "ca38e01ca9cbd8812f6fc69e3a7835ad698b2075a2768493ffb08f18b57a504b"
  },
  "scripts/verify-xeno-trials-projectile-defense-training-v247.mjs": {
    "kind": "tooling",
    "sha256": "3520463b061213e4bc0fe1152ef3d0628cfe3b6410fa60de9dfc5f1c58198c9d"
  },
  "scripts/verify-xeno-trials-runtime-v247.mjs": {
    "kind": "tooling",
    "sha256": "cc3f6e8a9b1c0eda5c346f53bb8aa873ad9b01bafdb1a84c175d5533d5153083"
  },
  "src/xeno-trials-painted-atlas-v247.js": {
    "kind": "runtime",
    "sha256": "be3f41e5bfaa60bcbca8bdf40cb58799543c314cd9c36e0ef5163da0429c9b5d"
  },
  "src/xeno-trials-painted-humanoid-v247.js": {
    "kind": "runtime",
    "sha256": "ee94aede0d876b3d2aa81c699de60c3a0ef17a7245b46acff159f4f27513c7bb"
  },
  "src/xeno-trials-painted-retries-v247.js": {
    "kind": "runtime",
    "sha256": "8ae55096ce10c50a4924d8866d2ec422c9f985a672da6c3f3e88f50f4beb424e"
  },
  "src/xeno-trials-painted-synth-v247.js": {
    "kind": "runtime",
    "sha256": "e1e504f680b58f571021428bc5c84c95cef030cc00067a61ae58da2427f4abda"
  },
  "src/xeno-trials-painted-xeno-v247.js": {
    "kind": "runtime",
    "sha256": "1a9998017a73c07394f0a83e0aaeb58e92fe0ab1cbca6306f1d16782d33da334"
  },
  "src/xeno-trials-projectile-defense-training-ui-v247.js": {
    "kind": "runtime",
    "sha256": "7077150148997774020cdedf713809a3b0d5aaa1386a9227f9503634a04be455"
  },
  "src/xeno-trials-projectile-defense-training-v247.js": {
    "kind": "runtime",
    "sha256": "8ce86fd8e5ea11d90e9a184513106fa963b3e06bfe8fef77840bf304be3c51ce"
  }
});

export function reviewedXenoTrialsDigestV247(path, endpoint) {
  if (!Object.hasOwn(XENO_TRIALS_SUCCESSORS_V247, path)) return reviewedXenoTrialsDigestV248(path, endpoint);
  const receipt = XENO_TRIALS_SUCCESSORS_V247[path];
  assert.equal(endpoint, receipt.previousSha256, 'Incorrect V246 endpoint for V247: ' + path);
  return reviewedXenoTrialsDigestV248(path, receipt.sha256);
}

export function xenoTrialsRuntimeSourcesV247(historical) {
  const result = { ...historical };
  for (const [path, receipt] of Object.entries(XENO_TRIALS_SUCCESSORS_V247)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV248(path, receipt.sha256);
    if (result[path] !== undefined && result[path] !== current) reviewedXenoTrialsDigestV247(path, result[path]);
    result[path] = current;
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_NEW_INPUTS_V247)) {
    if (receipt.kind !== 'runtime') continue;
    const current = reviewedXenoTrialsDigestV248(path, receipt.sha256);
    if (result[path] !== undefined) assert.equal(result[path], current, 'Incorrect V247 runtime input: ' + path);
    result[path] = current;
  }
  return xenoTrialsRuntimeSourcesV248(result);
}

export function verifyXenoTrialsV247(readSource = readRepository) {
  const successors = Object.entries(XENO_TRIALS_SUCCESSORS_V247);
  const inputs = Object.entries(XENO_TRIALS_NEW_INPUTS_V247);
  assert.ok(successors.length > 0, 'Incomplete V247 source freeze');
  const paths = new Set(['scripts/audit-xeno-trials-v247.mjs']);
  for (const [path, receipt] of [...successors, ...inputs]) {
    assert.ok(/^[a-zA-Z0-9._/-]+$/.test(path) && !path.split('/').some(part => !part || part === '.' || part === '..'),
      'Invalid V247 receipt path: ' + path);
    assert.ok(!paths.has(path), 'Duplicate or self-referencing V247 receipt: ' + path);
    paths.add(path);
    assert.ok(['runtime', 'asset', 'tooling', 'documentation'].includes(receipt.kind) && isHash(receipt.sha256),
      'Invalid V247 receipt: ' + path);
    assert.equal(sha(readSource(path)), reviewedXenoTrialsDigestV248(path, receipt.sha256), 'Unreviewed V247 source bytes: ' + path);
  }
  for (const [path, receipt] of successors) {
    assert.ok(isHash(receipt.previousSha256) && receipt.previousSha256 !== receipt.sha256, 'Invalid V247 predecessor: ' + path);
  }
  for (const [path, receipt] of inputs) {
    assert.ok(!Object.hasOwn(receipt, 'previousSha256'), 'V247 input has a predecessor: ' + path);
  }
  for (const [path, receipt] of Object.entries(XENO_TRIALS_DECLARATIONS_V247)) {
    const source = readSource(path).toString();
    const start = source.indexOf(receipt.start);
    const end = source.indexOf(receipt.end, start + receipt.start.length);
    assert.ok(start >= 0 && end > start, 'Missing V246 declaration boundaries: ' + path);
    assert.equal(sha(source.slice(start, end)), receipt.sha256, 'Historical V246 declarations changed: ' + path);
  }
  verifyXenoTrialsV248(readSource);
  return Object.freeze({ baseline: XENO_TRIALS_BASELINE_V247, successors: successors.length,
    addedInputs: inputs.length, historicalResultsTransferred: false });
}

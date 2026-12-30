/** Historical V252 evidence, recovered only through reviewed successors. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import * as hostAudit from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';

export const XENO_REFERENCE_PRODUCTION_BASELINE_V252 = 'a2b3e25541a5a9af57d04689c4d8eede71288b43';
export const XENO_REFERENCE_PRODUCTION_NEW_INPUTS_V252 = Object.freeze({
  "assets/openai/sprites/reference-motion-v252/dinho-variant.png": "e5b4fa02c140fe7331e97b975a6a0e0d271e8e319fa7e2626d5cb3f717eb0142",
  "assets/openai/sprites/reference-motion-v252/hatsune-born-xeno.png": "8f75ef330dd06fb686f991ec1a0433d8d5b20b11a69ebe88d7f7f4c09d5dd89d",
  "assets/openai/sprites/reference-motion-v252/king-red-xeno.png": "17c14cdff7bc133ebf69a3b93808a31b40e2674684260f8d9fda0e7aec2ef64c",
  "assets/openai/sprites/reference-motion-v252/mother-xeno.png": "39ac4a45d209c57f0206d88768cd22ff431477ce8cecaa7491426d88202ad168",
  "assets/openai/sprites/reference-motion-v252/queen-four-wings-flying.png": "060041b4fde2e3a0f2508d9f3de4ece95c88b273a8725dd7aa846ee7c3d7ed3b",
  "assets/openai/sprites/reference-motion-v252/queen-xeno-serpentine.png": "b9861070e172f9759cc88e11f26024946fd8a7835e6ee31a6e1ed5c1ceb01083",
  "assets/openai/sprites/reference-motion-v252/red-devil-xeno.png": "84df5157ec6fd71c09e1ab741904c176c69e6cf79df02b0a84b7567971948c78",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-amethyst.png": "8080dd4592c36342ac2235983cb908d642d93a3278c7cf4e0d71db53e611e2f7",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-crimson.png": "fb3dc186713413d4b1354a8a07c33eedb00e30b8da683e8f0e7f07050b4b4afb",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-crown.png": "63a6d222f0dc8d27633a5689cb1c97d96ccfc998c650ec640d084add4186b2b0",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-ivory.png": "eca1a94c13ff8ba243a836696a347fe8eaf0dc441bfea5c8afc87169260fc4e8",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-obsidian.png": "7163f9d961d1a7410d2fd0418de10db316d902864418ebacb9ccf019b059788f",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-revenant.png": "0aa5245780fdaffc6473fcac0eef08a0d9130a4eefd7a89dd6565e1ba2b57db8",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-sakura.png": "9aca54793981a21393614792ae58409765110cb8819a17ce4ec2665e29622910",
  "assets/openai/sprites/reference-motion-v252/robot-xeno-tactical.png": "2ddab62827280be925c2c81d46baf467283068558a7992d9c200e56a17093589",
  "assets/openai/sprites/reference-motion-v252/xeno-albino-serpentine.png": "e432b8260a58810e951f677b892700a7c12f55808fbe9a4b561103421be754fc",
  "assets/openai/sprites/reference-motion-v252/xeno-elephant.png": "f25106aef902502fc866a6c705b7733d855dc5d62a86692c06c9abf65f0dbb34",
  "assets/openai/sprites/reference-motion-v252/xeno-flying-azure.png": "1a23e62a5925149f5c2aafabd02ce30625bd6e8237c32d35834a5fe2741764a2",
  "assets/openai/sprites/reference-motion-v252/xeno-flying-crown.png": "04abf9dbc57c7f4e1d87b165b2b85bc766b13a399ed4357cac0519f48852c30b",
  "assets/openai/sprites/reference-motion-v252/xeno-hri.png": "c9c4475cd6f6a62a1e9f2df74ecaabbd6fee45b2eddf2748e85bdb8face5b312",
  "assets/openai/sprites/reference-motion-v252/xeno-praetorian-serpentine.png": "c6c5b4393c92bc845f3001df36dd065eef577f8ecda19f7cfecb795de76734d9",
  "assets/openai/sprites/reference-motion-v252/xeno-serpentine.png": "533a0f1ae41b7f700102e8051a2dd49562f944a89dc892be2ee0c273f0c56b1f",
  "docs/forge/xeno-trials/reference-balance-v252.json": "854b5aab0a2fd8a5701a89d39ce6ec0db16ab8d8c0285cd61c832d9c493c808f",
  "docs/forge/xeno-trials/reference-escape-v252.json": "8ae419f525f7312c66d3d063acdcb0b3d19f31802d00d7234208ce3617806b2d",
  "docs/forge/xeno-trials/reference-production-v252.json": "ee38c5ff8067834fd73b2d12a6b70b0df1be9312469c4d026389bd56d20ebc75",
  "scripts/fixtures/xeno-reference-legacy-v251.json": "c51acba8b7c1462b9c3ac452f484773919c4ee4d0a66870f61df996d20073c6f",
  "scripts/measure-reference-balance-v252.mjs": "c477d4b1bb2f4a1917595e3d8af0cd9ad14310105f1b9067d516207a740b2c7a",
  "scripts/public-xeno-reference-production-v252.mjs": "7423de07c27bdcd52f3b62fd8b9330d7c85aab7ab42b41200e3d7211b68c4293",
  "scripts/qa-xeno-operation-camera-v252.mjs": "1ec98bc07564c80189132b018478b27854f49d451ec2385efa357c274e563607",
  "scripts/qa-xeno-reference-animation-v252.mjs": "dfd4f573a3eecf9e569e8de343c82abc058a039d64d5c3a437c08d54626eebc7",
  "scripts/qa-xeno-reference-escape-v252.mjs": "40de2f0b0194a7e9d6ac424a7022b039990719252c149fea113d1cbb6f95241a",
  "scripts/verify-xeno-air-combat-v252.mjs": "8fc12eedcf4d05989a1cf7219e3572b86318009e25147cb8e4e95108dbba0eda",
  "scripts/verify-xeno-operation-camera-v252.mjs": "cdd63a71b97c691e0e85363bfc4024ac529f48133decb666b44592fc444e376c",
  "scripts/verify-xeno-reference-animation-runtime-v252.mjs": "034ce02d8e9fb956c195cde70cdbad062205c2ccb3adced518e7a4f3baff926a",
  "scripts/verify-xeno-reference-animation-v252.mjs": "b312b67c3d53c820594e719b7131e3a2d274418350c03da2b97a6ecf47f4d9e3",
  "scripts/verify-xeno-reference-escape-v252.mjs": "7e16f13820524b35c6344f2928937ee96dacb1060e692c902987c90d8c5c4e90",
  "scripts/verify-xeno-reference-motion-bounds-v252.mjs": "b5977ee179d37acd6d1716e97e421369ffbd2a8c6911b74bade271808d21312e",
  "scripts/verify-xeno-reference-production-provenance-v252.mjs": "f365186fa79a683ca14744d4a7a94658bac7c886182325641a753cb75faed5f8",
  "scripts/verify-xeno-reference-production-v252.mjs": "6c04a4838b8f60207f35d073927ca57c0ddb4203780e5343b5a96d44a46b9734",
  "src/xeno-reference-animation-data-v252.js": "21e4e3aef4763f4d4eb72b626b9afa0872268aecf1ab574e39696c6191dde6ac",
  "src/xeno-reference-animation-v252.js": "b00e4cd8b4b31f57d04f637a4936d7eeadac479293288f3744d93f94b0f82624",
  "src/xeno-trials-air-combat-v252.js": "229f5ffd23c86f5234c986d1fb5f4e5375217494974569d5faa3b64cccfe978e",
  "src/xeno-trials-reference-escape-v252.js": "0783ef36f5e8cc48f68c03a62f7a4ffd1799d0dec1b48eb39175bbdc23df12a1"
});
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function reviewedBytes(path, bytes, digest, label) {
  if (sha(bytes) === digest) return bytes;
  let reviewed;
  try { reviewed = stripPostPasse12Links20261205(path, bytes, digest); }
  catch { assert.fail(label + path); }
  assert.equal(sha(reviewed), digest, label + path);
  return reviewed;
}

export function verifyXenoReferenceProductionV252(readSource = read) {
  const receipts = hostAudit.XENO_REFERENCE_PRODUCTION_V252_SUCCESSORS_20261227;
  assert.ok(receipts && Object.keys(receipts).length > 0, 'V252 production awaits its final source freeze.');
  assert.equal(hostAudit.XENO_REFERENCE_PRODUCTION_V252_BASELINE_20261227, XENO_REFERENCE_PRODUCTION_BASELINE_V252);
  for (const [path, receipt] of Object.entries(receipts)) {
    const bytes = readSource(path);
    reviewedBytes(path, bytes, receipt.currentSha256, 'Unreviewed V252 source: ');
    assert.equal(sha(stripPostPasse12Links20261205(path, bytes, receipt.previousSha256)), receipt.previousSha256, path);
  }
  assert.ok(Object.keys(XENO_REFERENCE_PRODUCTION_NEW_INPUTS_V252).length > 0, 'V252 new production inputs await freeze.');
  for (const [path, digest] of Object.entries(XENO_REFERENCE_PRODUCTION_NEW_INPUTS_V252))
    reviewedBytes(path, readSource(path), digest, 'Unreviewed V252 new input: ');
  return { baseline:XENO_REFERENCE_PRODUCTION_BASELINE_V252, successors:Object.keys(receipts).length,
    newInputs:Object.keys(XENO_REFERENCE_PRODUCTION_NEW_INPUTS_V252).length, historicalApprovalsTransferred:false };
}

/** V253 live evidence is independent of historical V251 and V252 approvals. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import * as hostAudit from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205, reviewedCurrentPostPasse12Bytes20270102 } from './post-passe12-recovery-20261205.mjs';

export const XENO_REFERENCE_ACTIONS_BASELINE_V253 = '51ee6c4abed480ec572b3682ee4b3423e3a36ef5';
export const XENO_REFERENCE_ACTIONS_NEW_INPUTS_V253 = Object.freeze({
  "assets/audio/sfx/xeno-charge-v253.wav": "6824aa4950834be474e4d3a70eede3cac8a99db172b94628cb0649895e7a70f6",
  "assets/audio/sfx/xeno-coil-v253.wav": "23c1a47336c7e6a620aa0b9dd5d1f20d75bd5b6b87b274c466253ffda677e4e4",
  "assets/audio/sfx/xeno-dive-v253.wav": "1b0cc53afccdc23e24231314c46b4d5fdf6c061b32e80612080deb9e5ec798c7",
  "assets/audio/sfx/xeno-royal-v253.wav": "6a4f9180d0e181d053517e7ad964124cb5d0e85609e8f4ca59314b60a0b46d5d",
  "assets/audio/sfx/xeno-servo-v253.wav": "49897ee888024d6394853a4d702c828ea63d391a0da2336851b7d11fe12c95ca",
  "assets/audio/sfx/xeno-wing-v253.wav": "f2c75e9ae41ad8668de471b63f731431db061192a0c24697a555e7de941a4490",
  "assets/openai/sprites/reference-actions-v253/dinho-variant.webp": "e2ea4e3f318091805f751f9f9eced913973afb0113899aafc8b276513fdff162",
  "assets/openai/sprites/reference-actions-v253/hatsune-born-xeno.webp": "86c119f5ea21f3d0164f96e2be2fd3902a53a097436253e4728ca4d69278eb52",
  "assets/openai/sprites/reference-actions-v253/king-red-xeno.webp": "dca3ddfc5503ae2b3e117c19023e9fa0e558c78e6606d4167b0c29cdcde2b21e",
  "assets/openai/sprites/reference-actions-v253/mother-xeno.webp": "1e8b4f155d89ab8950786ffec166390f8bd501860cd285a79b7ea00da4bfbb74",
  "assets/openai/sprites/reference-actions-v253/queen-four-wings-flying-folded.webp": "b8bb44661489d192bb32eedbdeb796d0f7b601d6980bf9b2c776d70282b74058",
  "assets/openai/sprites/reference-actions-v253/queen-four-wings-flying.webp": "88760b1c688bda5be19a3963333312c671b263011fa536ef6970e6d4c97a4afb",
  "assets/openai/sprites/reference-actions-v253/queen-xeno-serpentine.webp": "dc29bbe12a523bea0206c714feb54c8a9c181fd5772038a9fb7fa73b9c740f8b",
  "assets/openai/sprites/reference-actions-v253/red-devil-xeno.webp": "2c61b503e7a417df1df17702a67b207f7dee3666c4d81805b0e4c5eb8601117b",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-amethyst.webp": "918ad9d793ad3c22d85cc0a571dfb19fcca1e0badb25ad1565af209f51b02a6b",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-crimson.webp": "402ee9c241dee0f4463ed8abddce671bdad1a6efd448a9f47822c6780b3728f9",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-crown.webp": "90fe38d23458f043d2be51e5850e599dab5fd3876207df7930380026707397ed",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-ivory.webp": "3889710c01d5ee2130ca1d3bdab8fa120754e51aa836405161e242a6c9d4fea7",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-obsidian.webp": "06729a09a49558f75febed4cf815633bb14925a967f8c4b37e6893f85195da10",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-revenant.webp": "48ea57912bb689574bbbd8ee699f34b5dd4a1731948b1da706daa8c645f5a0d0",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-sakura.webp": "1295925b90e1660a60e6d325e95caba97c2bf19f1c54056af84c98715489ee86",
  "assets/openai/sprites/reference-actions-v253/robot-xeno-tactical.webp": "76d654a823f2784b677b74a4be881e7e15d4fbd7a29ed76bc9eb1d229f571700",
  "assets/openai/sprites/reference-actions-v253/xeno-albino-serpentine.webp": "4e44f8b10b4f787054a0698b5f4809ea94281ca35612e5487a6d78807208cf79",
  "assets/openai/sprites/reference-actions-v253/xeno-elephant.webp": "33d5c3ae9a1f927996260b2f5c3527c8f2bd32e6cd58489d7aad5b98e4d7fdef",
  "assets/openai/sprites/reference-actions-v253/xeno-flying-azure-folded.webp": "3c2c0038cb6b620491597b7e9264ebfd05cbf36c2f2cecd4101bbaf28b4899d3",
  "assets/openai/sprites/reference-actions-v253/xeno-flying-azure.webp": "fd274ae27749691c3a9850eb57e6d7b07b339a8300060866ca21435d3b0cee33",
  "assets/openai/sprites/reference-actions-v253/xeno-flying-crown-folded.webp": "2c048f8146c89d62549a2e8b090c8d7710bae6fe1bf9eaf7bc02ac16cb15618a",
  "assets/openai/sprites/reference-actions-v253/xeno-flying-crown.webp": "cc481de137181c654425ade7936efbee50448acfebb32430537ce08a2e98b2bf",
  "assets/openai/sprites/reference-actions-v253/xeno-hri.webp": "8bdd76ceff06d400b48c9d6ec5d08ee898514f1fa0b5dc19e8d5fbc83b8136d4",
  "assets/openai/sprites/reference-actions-v253/xeno-praetorian-serpentine.webp": "61f1adb9eed59446c40529dcf584f7809a89cdc41f98d41a2afa1cbae9717f27",
  "assets/openai/sprites/reference-actions-v253/xeno-serpentine.webp": "75630568c8fe0890a8f492c13a028742e4ed5daecec946261bd25fe28c435871",
  "docs/forge/xeno-trials/reference-actions-v253.json": "fda40be411c61eb2d9d68039ddbd693c6ccea4c065b074c2a2a20cb9cbd092c1",
  "docs/forge/xeno-trials/reference-field-tests-v253.json": "cd06c992ab5c6dba022191654027268c648bdb6a0b533b8a629398870854a1bf",
  "scripts/fixtures/xeno-reference-legacy-v252.json": "b6572a52275caeb9d3e9b6cec1984d0bc48bee7b290f40af0f6d71026942d5e1",
  "scripts/measure-xeno-reference-loading-v253.mjs": "93520d618ef3bd92982f0a6a381c9f727aa9b76433a950d6d97aae9dd72e9fcd",
  "scripts/public-xeno-reference-actions-v253.mjs": "f3cb9041fb84ede6b5502e2c1079ec7bf565ba402a3128d9db83afff1d283161",
  "scripts/qa-xeno-reference-actions-v253.mjs": "306bc9204f5fa00e1b1fb57e05d0ea8f447196687e99019ee191f98f91b90326",
  "scripts/qa-xeno-reference-controls-v253.mjs": "54aa7cbc06d42bafdd6de51f4eba3d6ae2f89614fa848dd36b1471f097217f8f",
  "scripts/qa-xeno-reference-lab-v253.mjs": "b756fb9ba0a0643071178e3d96bdfd485ab4463b0d4c7cf78e91ae4650a6a4da",
  "scripts/verify-xeno-reference-access-v253.mjs": "e95cc760c9ea864b60cb7f6d5a14a441acf46cc40f61ba707e304e84378da7a8",
  "scripts/verify-xeno-reference-actions-v253.mjs": "3b3ac4ec1e3a041b56cc9254a7b193b327a5f4acc2da315489abe091f7779a28",
  "scripts/verify-xeno-reference-production-v253.mjs": "6ef48064b5b97cd2034890a96a361ab62e378331d641bba11c179cac2e22099a",
  "scripts/verify-xeno-reference-replays-v253.mjs": "3a431e78dc0b0c1123adf07218ef89f28ca9c2f12099a94c290c4b3f7e72c8bf",
  "scripts/verify-xeno-reference-routes-v253.mjs": "6b9a02537620139fa877369c4c1365b3222211c612402196cc2b0c6e5d0a3856",
  "scripts/verify-xeno-reference-stream-v253.mjs": "9d74fac8b40474922aefb8379f0e81f3f78fc3838c81750becfe45e8617d9a27",
  "scripts/verify-xeno-reference-tactics-v253.mjs": "42471e14dfe2c9d3075a10aad1d15beb76067c24b24415f28a8891e475e69444",
  "scripts/xeno-reference-play-v253.mjs": "2c644955d79f53288de88acb0d22e758ef8badf62eec73d92523dba0a598f0c0",
  "scripts/xeno-reference-runtime-host-v253.mjs": "2861de65a3508889d36f3a61ea33ac9ba5f5b7c8d3d4016728db197cb0f0256a",
  "src/xeno-reference-action-data-v253.js": "1b778028ad676f6923e804dcefcd7eae89d4800b1fdb6e148afdcab17dc9c5e2",
  "src/xeno-reference-actions-v253.js": "e9fc7eb49292b0937d62cb395d5aa7f44e975fd8dfce1b5e984b7224a20db370",
  "src/xeno-trials-access-v253.js": "be361dd0bdbe32b2844e055c3cf8da4fc3539aaaf49b186faf99c1892a867529",
  "src/xeno-trials-inspection-v253.js": "a1946c86b80a21cce3f8ee93bd4b519bb746ff6891f7f23802b8f69a57d38d17",
  "src/xeno-trials-reference-routes-v253.js": "3c436a9e615c3a7a7af895686c00204edf73f10e592100f8624f219e8de3d594",
  "src/xeno-trials-reference-signatures-v253.js": "eadc7b4f8e25744c0c7053cd0bcbfc29619f61b08bdadb55603756b222d1dc9a",
  "src/xeno-trials-reference-sound-v253.js": "49531dc79789d66a9fe376fdb1f2512d8c0bfc9afb87bd5293d2820f2916f78c",
  "src/xeno-trials-reference-tactics-v253.js": "0d1fac1391aa6841fcf14af5da65d9449bf17bc89ca5bfd69e89307fbf476176",
  "src/xeno-trials-stream-v253.js": "aa3d7c7cac0541037b64483edacd124d3e2eff6aacfb448571d6767c5ba19deb"
});
const read = path => readFileSync(new URL('../' + path, import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

// Integration witnesses remove only exact reviewed host-entry edits; frozen V253 pins stay unchanged.
function reviewedBytes(path, bytes, digest, label) {
  if (sha(bytes) !== digest) {
    try { bytes = reviewedCurrentPostPasse12Bytes20270102(path, bytes, digest); }
    catch { assert.fail(label + path); }
  }
  assert.equal(sha(bytes), digest, label + path);
  return bytes;
}


export function verifyXenoReferenceActionsV253(readSource = read) {
  const receipts = hostAudit.XENO_REFERENCE_ACTIONS_V253_SUCCESSORS_20261228;
  assert.ok(receipts && Object.keys(receipts).length > 0, 'V253 production awaits its final source freeze.');
  assert.equal(hostAudit.XENO_REFERENCE_ACTIONS_V253_BASELINE_20261228, XENO_REFERENCE_ACTIONS_BASELINE_V253);
  for (const [path, receipt] of Object.entries(receipts)) {
    const bytes = reviewedBytes(path, readSource(path), receipt.currentSha256, 'Unreviewed V253 source: ');
    assert.equal(sha(stripPostPasse12Links20261205(path, bytes, receipt.previousSha256)), receipt.previousSha256, path);
  }
  assert.ok(Object.keys(XENO_REFERENCE_ACTIONS_NEW_INPUTS_V253).length > 0, 'V253 new production inputs await freeze.');
  for (const [path, digest] of Object.entries(XENO_REFERENCE_ACTIONS_NEW_INPUTS_V253))
    reviewedBytes(path, readSource(path), digest, 'Unreviewed V253 new input: ');
  return { baseline:XENO_REFERENCE_ACTIONS_BASELINE_V253, successors:Object.keys(receipts).length,
    newInputs:Object.keys(XENO_REFERENCE_ACTIONS_NEW_INPUTS_V253).length, historicalApprovalsTransferred:false };
}

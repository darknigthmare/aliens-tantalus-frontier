/** Source-only receipt for the additive port onto the current remote main. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import * as hostAudit from './audit-dlc-avp-2004-20261125.mjs';
import { stripPostPasse12Links20261205 } from './post-passe12-recovery-20261205.mjs';
export const XENO_REFERENCE_BASELINE_V251 = '09d046c0d7945585b6e6646158ee34ee342624b1';
export const XENO_REFERENCE_NEW_INPUTS_V251 = Object.freeze({
  "assets/openai/sprites/reference-variants-v251/dinho-variant.png": "6a3bfbd999faf351ffd73cf24455064f6a49b0ca007079494e3261d8d285d3e6",
  "assets/openai/sprites/reference-variants-v251/hatsune-born-xeno.png": "929538ced528f099c4078b67e1fd8c543d5c0187b43a898810c61548130badb9",
  "assets/openai/sprites/reference-variants-v251/king-red-xeno.png": "a0976fc7908099b4bb7e9d2f662502f12c96ad1e84ee0976460d5f7dc35a56bb",
  "assets/openai/sprites/reference-variants-v251/mother-xeno.png": "84dd29659abce885f660584ed9005b61360585233dbfd89b6c75356d67dd9b34",
  "assets/openai/sprites/reference-variants-v251/queen-four-wings-flying.png": "73739920131a8e1022112c09fb4778589f24595aa73e30627afbefeb052c3efe",
  "assets/openai/sprites/reference-variants-v251/queen-xeno-serpentine.png": "4abdd219ce0f9b923121d51be1c9b52ca81480915d76aa4564a08cafd6bed056",
  "assets/openai/sprites/reference-variants-v251/red-devil-xeno.png": "3177fbed8507af1577f0bab0a21298dc7197a0b119e257785b6e395c073273e7",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-amethyst.png": "1fb7725c12bb7b74fbce1d660741ac56f20d0705d34e935625b932c8b41517ad",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-crimson.png": "c4b2cc27e01d6ba6a4d8ee6048b2f488a6057be8862a7f14740509186bad2691",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-crown.png": "aa1c11fffbbb752541da5a10e82f7e7ade7f1844d60466cdb0d053a8ecf6d5a4",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-ivory.png": "1ada469af524b72ed6aead8142265714b09bb13eaf004b6e8d11eb0f9cbf556b",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-obsidian.png": "b03398e9e512732af565cffb53bf3d35d548993f53ad5dc2c1fd3e03f714f5a4",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-revenant.png": "e76295ef7808b643c1962e008504159420c801ac3e2362098218ecfa4808bd03",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-sakura.png": "d0bac50ed3834c47e884fa16831e5ebd5be5bcf05752f4c4b4f93ef94a5cf8b9",
  "assets/openai/sprites/reference-variants-v251/robot-xeno-tactical.png": "1f822c2754896cab517f45dbd2bd635b3dd77aff44dab4411fca8f60bea6bb45",
  "assets/openai/sprites/reference-variants-v251/xeno-albino-serpentine.png": "a1272a480d427edd0bddc634d5c194530185fab1aacbf1ddde829531516478aa",
  "assets/openai/sprites/reference-variants-v251/xeno-elephant.png": "683895d2d29e0b27453dee6b94c07ea3f135b86bee0f1ccd692366fb13cd36c0",
  "assets/openai/sprites/reference-variants-v251/xeno-flying-azure.png": "26fd52856827b4ce02f26967267be2d3534416ef08ad2fa1ad642c008117f062",
  "assets/openai/sprites/reference-variants-v251/xeno-flying-crown.png": "f4e86a271af27fa50fdccb04af22972d065d5440ce1167699c3b446f99817ed4",
  "assets/openai/sprites/reference-variants-v251/xeno-hri.png": "64ccfcfe36db125c8ece7e63112d3658a768939cbd28b3a8eb420ee6503247cb",
  "assets/openai/sprites/reference-variants-v251/xeno-praetorian-serpentine.png": "561e95ba401cc7a50595975618e1675e0a6483b197d124123eaa6abd9903fa52",
  "assets/openai/sprites/reference-variants-v251/xeno-serpentine.png": "84929d28947a03d2af0bb0b8eb90a6d314e0f99623e258469e4589ab9f9a75a9",
  "docs/forge/xeno-trials/reference-variants-v251.json": "3ff7399555fafdeb9c3e0d944fadc714977ec1bcc2f697bca20b3f25b526f975",
  "scripts/public-xeno-reference-admissions-v251.mjs": "060c161cd81686b56eaa1ac20595df94658b96eaf73d0edc2630222788b0f1f9",
  "scripts/qa-bioforge-mobile-view-v251.mjs": "81c6c430a31194313ccc19689c26611ab1f1a10a86b61f1fe20085739cc12268",
  "scripts/qa-xeno-reference-port-v251.mjs": "fd4bae14a3ad5aa8981eae987001883508823f4dd4e71753f72c9b55bb2a09f9",
  "scripts/verify-bioforge-mobile-view-v251.mjs": "60394fa59b1916eb5c2dd0adc2d0eaa01afa4a37a870187009f1b117816e19be",
  "scripts/verify-xeno-flight-assists-v251.mjs": "6aa9a5cd06d773b148ec59b68ead10a5fa637fc9842712a725448766e5d2077e",
  "scripts/verify-xeno-flight-stage-links-v251.mjs": "184221198dd8d304faa4a94d2418542d5eacb41f808ef78e9e8614d04e6826a8",
  "scripts/verify-xeno-flight-v251.mjs": "a6bd0b977eb15dbe53b9bb5959e172d968fcd9b8b46dc8913f09842d597d48c7",
  "scripts/verify-xeno-reference-compatibility-v251.mjs": "efb5e0e2b8fd798cdf9f86e5b46ced47c00c8a1358cd20dedb4de34a6c937140",
  "scripts/verify-xeno-reference-port-provenance-v251.mjs": "fd9512aa1c2551163eb5eba938d13a4cd1e6cd02806d0b0aa712655743817e1f",
  "scripts/verify-xeno-reference-variants-v251.mjs": "e2c94ef3a1dfde1a8611ab75eebbacf0713b4fe7f138526e50157b69081d6596",
  "src/bioforge-mobile-view-v251.js": "c256db0d5a9eb738c6af1f7d96b4507bbddfedfc42668b6fb08122b203cbb805",
  "src/enemy-reference-variants-v251.js": "fd44e274ae3e0c9ac0818e2474bc52966bf95f25dfce8ecf9fadd170c28100ce",
  "src/xeno-reference-assets-v251.js": "e884d297e01a9744e4d6985acf9c77625697cf74e0c1e5ddb3d37d612b80c4ba",
  "src/xeno-trials-flight-v251.js": "89490b39382285e2683ee578ee19d47da516c5985613b7efbc70200e7b2014f9"
});
const read = path => readFileSync(new URL('../'+path,import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
// Later reviewed tails recover the exact V251 evidence; its frozen hashes stay unchanged.
function reviewedBytes(path, bytes, digest, label) {
  if (sha(bytes) === digest) return bytes;
  let reviewed;
  try { reviewed = stripPostPasse12Links20261205(path, bytes, digest); }
  catch { assert.fail(label + path); }
  assert.equal(sha(reviewed), digest, label + path);
  return reviewed;
}
export function verifyXenoReferencePortV251(readSource=read){
  const receipts=hostAudit.XENO_REFERENCE_BIOFORGE_V251_SUCCESSORS_20261227;
  assert.ok(receipts&&Object.keys(receipts).length>0,'V251 runtime awaits its own final source freeze.');
  assert.equal(hostAudit.XENO_REFERENCE_BIOFORGE_V251_BASELINE_20261227,XENO_REFERENCE_BASELINE_V251);
  for(const [path,r]of Object.entries(receipts)){
    const bytes=readSource(path);
    reviewedBytes(path,bytes,r.currentSha256,'Unreviewed V251 source: ');
    assert.equal(sha(stripPostPasse12Links20261205(path,bytes,r.previousSha256)),r.previousSha256,path);
  }
  assert.ok(Object.keys(XENO_REFERENCE_NEW_INPUTS_V251).length>=30,'V251 new source inputs await freeze.');
  for(const[path,digest]of Object.entries(XENO_REFERENCE_NEW_INPUTS_V251))
    reviewedBytes(path,readSource(path),digest,'Unreviewed V251 new input: ');
  return {baseline:XENO_REFERENCE_BASELINE_V251,successors:Object.keys(receipts).length,
    newInputs:Object.keys(XENO_REFERENCE_NEW_INPUTS_V251).length,artisticApprovalTransferred:false};
}

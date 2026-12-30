import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XENO_REFERENCE_ACTIONS_V253 as sheets, XENO_LAB_FLIGHT_V253 as folded, XENO_REFERENCE_ACTION_ROOT_V253 } from '../src/xeno-reference-actions-v253.js';
import { XENO_REFERENCE_SOUNDS_V253 as sounds } from '../src/xeno-trials-reference-sound-v253.js';

export const ACTION_ROOT_V253 = XENO_REFERENCE_ACTION_ROOT_V253.slice(1,-1);
export const SOUND_HASHES_V253 = Object.freeze({
  servo:'49897ee888024d6394853a4d702c828ea63d391a0da2336851b7d11fe12c95ca',
  coil:'23c1a47336c7e6a620aa0b9dd5d1f20d75bd5b6b87b274c466253ffda677e4e4',
  charge:'6824aa4950834be474e4d3a70eede3cac8a99db172b94628cb0649895e7a70f6',
  royal:'6a4f9180d0e181d053517e7ad964124cb5d0e85609e8f4ca59314b60a0b46d5d',
  wing:'f2c75e9ae41ad8668de471b63f731431db061192a0c24697a555e7de941a4490',
  dive:'1b0cc53afccdc23e24231314c46b4d5fdf6c061b32e80612080deb9e5ec798c7'
});
export const ACTION_MEDIA_V253 = Object.freeze([...sheets,
  ...Object.entries(sounds).map(([id,path])=>({path,sha256:SOUND_HASHES_V253[id]}))]);
export const ACTION_SOURCE_ONLY_V253 = new Set([
  'scripts/public-xeno-reference-actions-v253.mjs',
  'scripts/audit-xeno-reference-actions-v253.mjs',
  'scripts/verify-xeno-reference-actions-v253.mjs',
  'scripts/verify-xeno-reference-tactics-v253.mjs',
  'scripts/verify-xeno-reference-access-v253.mjs',
  'scripts/verify-xeno-reference-stream-v253.mjs',
  'scripts/verify-xeno-reference-routes-v253.mjs',
  'scripts/verify-xeno-reference-replays-v253.mjs',
  'scripts/verify-xeno-reference-production-v253.mjs',
  'scripts/xeno-reference-runtime-host-v253.mjs',
  'scripts/xeno-reference-play-v253.mjs',
  'scripts/measure-xeno-reference-loading-v253.mjs',
  'scripts/qa-xeno-reference-lab-v253.mjs',
  'scripts/qa-xeno-reference-actions-v253.mjs',
  'scripts/qa-xeno-reference-controls-v253.mjs',
  'scripts/fixtures/xeno-reference-legacy-v252.json',
  'docs/forge/xeno-trials/reference-actions-v253.json',
  'docs/forge/xeno-trials/reference-field-tests-v253.json'
]);
const labMedia = [...ACTION_MEDIA_V253,...folded];
const admitted = new Set(labMedia.map(media=>media.path.slice(1)));
export function publicReferenceActionAdmissionV253(path,{directory=false,built=false}={}) {
  if(typeof path!=='string')return null;
  if(ACTION_SOURCE_ONLY_V253.has(path))return !directory && !built;
  if(path===ACTION_ROOT_V253)return directory;
  if(!path.startsWith(ACTION_ROOT_V253+'/') && !/^assets\/audio\/sfx\/xeno-[^/]+-v253\./i.test(path))return null;
  return !directory && admitted.has(path);
}
export async function verifyReferenceActionAdmissionsV253(root) {
  assert.equal(sheets.length,22);
  assert.equal(folded.length,3);
  assert.equal(admitted.size,31);
  assert.deepEqual(Object.keys(sounds).sort(),Object.keys(SOUND_HASHES_V253).sort());
  for(const {path,sha256,sourceWidth,sourceHeight,frames} of labMedia){
    const bytes=await readFile(join(root,path.slice(1)));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256,path);
    assert.equal(bytes.toString('ascii',0,4),'RIFF',path);
    assert.equal(bytes.readUInt32LE(4),bytes.length-8,path);
    if(frames) {
      assert.equal(bytes.toString('ascii',8,16),'WEBPVP8L');
      const bits=bytes.readUInt32LE(21);
      assert.deepEqual([(bits&16383)+1,((bits>>>14)&16383)+1],[sourceWidth,sourceHeight],path);
      assert.equal(frames.length,folded.some(row => row.path === path) ? 16 : 12);
    }else{
      assert.equal(bytes.toString('ascii',8,16),'WAVEfmt ');
      assert.deepEqual([20,22,34].map(i=>bytes.readUInt16LE(i)),[1,1,16]);
      assert.equal(bytes.readUInt32LE(24),24000);
      assert.ok(bytes.length>1000&&bytes.length<=65536);
    }
  }
  return {sheets:22,frames:264,foldedFrames:48,sounds:6};
}

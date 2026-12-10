import assert from 'node:assert/strict';
import{createHash}from'node:crypto';import{lstat,readFile}from'node:fs/promises';import{join}from'node:path';
export const AVP_REFERENCE_SPEC_V003='scripts/dlc/avp-2004/REFERENCE_RASTERS_V003.json';
export const AVP_REFERENCE_SPEC_SHA256_V003='abfc64cf6ec407c7a378e46fa64354ddf272a942c4fa1c0f352147dc347abe72';
export const AVP_REFERENCE_SOURCE_ONLY_V003=new Set([AVP_REFERENCE_SPEC_V003,'scripts/public-avp-reference-v003.mjs','scripts/verify-avp-reference-v003.mjs','scripts/qa-avp-reference-v003.mjs','docs/narrative/dlc/avp-2004-reference-v003/README.md','docs/narrative/dlc/avp-2004-reference-v003/manifest.json']);
const expectedIds=['AVP2004-062','AVP2004-186','AVP2004-190'];
const hash=b=>createHash('sha256').update(b).digest('hex');
export function publicAvpReferencePathAdmissionV003(path,{directory=false,built=false}={}){return AVP_REFERENCE_SOURCE_ONLY_V003.has(path)?!directory&&!built:null;}
export async function compileAvpReferenceIllustrationsV003(root){
 const bytes=await readFile(join(root,AVP_REFERENCE_SPEC_V003));assert.equal(hash(bytes),AVP_REFERENCE_SPEC_SHA256_V003,'Unreviewed reference mapping');const spec=JSON.parse(bytes);
 assert.equal(spec.schema,'avp2004-reference-illustrations-v003');assert.equal(spec.exactCertified,false);assert.equal(spec.newOriginals,0);assert.deepEqual(spec.entries.map(row=>row.catalogId).sort(),expectedIds);
 const payload={};for(const row of spec.entries){
  assert.match(row.path,/^assets\/openai\/sprites\/avp2004-reference-v002\/(?:weyland-satellite-avp2004-v002|celtic-damaged-avp2004-v001|queen-machine-avp2004-v001)\.png$/);
  assert.equal((await lstat(join(root,row.path))).isSymbolicLink(),false,'Reference file cannot be symlinked');const png=await readFile(join(root,row.path));assert.equal(png.length,row.bytes);assert.equal(hash(png),row.sha256);assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),row.width);assert.equal(png.readUInt32BE(20),row.height);assert.equal(png[25],6);
  assert.equal(typeof row.caption,'string');assert.equal(typeof row.alt,'string');assert.ok(row.caption.length<180&&row.alt.length<100);
  payload[row.catalogId]={src:'data:image/png;base64,'+png.toString('base64'),caption:row.caption,alt:row.alt};
 }
 return payload;
}
export async function verifyAvpReferenceIllustrationsV003(root){const payload=await compileAvpReferenceIllustrationsV003(root);return{ok:true,referenceIllustrations:Object.keys(payload).length,newOriginals:0,stageActorsChanged:0};}

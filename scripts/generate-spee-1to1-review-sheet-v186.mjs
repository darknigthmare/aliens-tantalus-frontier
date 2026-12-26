// Deterministic 4-Angle Metric Review Sheet Generator for all 30 Canonical GLB 2.0 Assets (V85/V186).
// Prepares human VERIFIED_1TO1 review without ever self-certifying (verified1To1Count strictly remains 0).
import {CANONICAL_ASSET_SPECS_V184,buildCanonicalGlbAsset,validateGlbBinary} from '../src/spee/core/glb-builder.mjs';

export const REVIEW_CAMERA_ANGLES=Object.freeze([
 {id:'front',azimuthDeg:0,elevationDeg:8},
 {id:'side',azimuthDeg:90,elevationDeg:8},
 {id:'top',azimuthDeg:0,elevationDeg:85},
 {id:'iso34',azimuthDeg:45,elevationDeg:28}
].map(Object.freeze));

const ANIMATION_BY_ASSET=Object.freeze({
 'uscm-airlock-door':'airlock_hydraulic',
 'sevastopol-airlock':'airlock_hydraulic',
 'ua571c-sentry-gun':'turret_sweep',
 'queen-xx121':'xeno_climb',
 'facehugger-xx121':'xeno_climb',
 'working-joe-frame':'marine_walk'
});

export function build1To1ReviewManifest(){
 const entries=[];
 let maxMetricErrorM=0;
 for(const [id,spec] of Object.entries(CANONICAL_ASSET_SPECS_V184)){
  const anim=ANIMATION_BY_ASSET[id]??null;
  const lod0=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:0,animation:anim}).bytes);
  const lod1=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:1}).bytes);
  const lod2=validateGlbBinary(buildCanonicalGlbAsset(id,{lod:2}).bytes);
  const actualSize=[0,1,2].map(a=>Math.round((lod0.bounds.max[a]-lod0.bounds.min[a])*1000)/1000);
  const metricErrorM=Math.round(Math.max(...[0,1,2].map(a=>Math.abs(actualSize[a]-spec.sizeM[a])))*1000)/1000;
  maxMetricErrorM=Math.max(maxMetricErrorM,metricErrorM);
  const lodMonotonic=lod0.triangles>=lod1.triangles&&lod1.triangles>=lod2.triangles&&lod2.triangles>=12;
  entries.push({
   assetId:id,
   name:spec.name,
   fidelityTier:spec.fidelity,
   expectedSizeM:[...spec.sizeM],
   actualSizeM:actualSize,
   metricErrorM,
   hasUv:lod0.hasUv,
   textureProfile:lod0.textureProfile,
   trianglesByLod:{lod0:lod0.triangles,lod1:lod1.triangles,lod2:lod2.triangles},
   lodMonotonic,
   hasAnimation:lod0.hasAnimation,
   animationName:lod0.animationName,
   reviewAngles:REVIEW_CAMERA_ANGLES.map(a=>a.id),
   humanReviewStatus:'PENDING_HUMAN_REVIEW'
  });
 }
 return {
  ok:entries.length===30&&entries.every(e=>e.hasUv&&e.lodMonotonic&&e.metricErrorM<=0.01),
  totalAssets:entries.length,
  animatedAssetCount:entries.filter(e=>e.hasAnimation).length,
  maxMetricErrorM,
  verified1To1Count:0,
  humanReviewRequired:true,
  entries
 };
}

if(import.meta.url===`file://${process.argv[1]}`){
 const manifest=build1To1ReviewManifest();
 console.log(JSON.stringify({...manifest,entries:manifest.entries.slice(0,5),omittedEntries:manifest.entries.length-5},null,2));
 if(!manifest.ok)process.exit(1);
}

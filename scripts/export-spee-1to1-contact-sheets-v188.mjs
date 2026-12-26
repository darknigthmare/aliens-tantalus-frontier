// Automated 4-Angle Metric 1:1 Contact Sheet Planner & Review Studio Math for all 30 Canonical GLB 2.0 Assets (V85/V188).
// Computes exact bounding-sphere camera framing for front/side/top/iso34 views and emits deterministic SVG/JSON review sheets.
// Never self-certifies VERIFIED_1TO1 (verified1To1Count strictly remains 0 until human visual review against primary references).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CANONICAL_ASSET_SPECS_V184} from '../src/spee/core/glb-builder.mjs';
import {REVIEW_CAMERA_ANGLES,build1To1ReviewManifest} from './generate-spee-1to1-review-sheet-v186.mjs';

export function computeReviewCameraPose(sizeM,angleId,{fovDeg=45}={}){
 if(!Array.isArray(sizeM)||sizeM.length!==3||!sizeM.every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid asset sizeM');
 const angle=REVIEW_CAMERA_ANGLES.find(a=>a.id===angleId);
 if(!angle)throw Error('Unknown review camera angle: '+angleId);
 const [w,h,d]=sizeM;
 const radius=Math.max(0.15,Math.hypot(w,h,d)*0.5);
 const fovRad=(fovDeg*Math.PI)/180;
 const distance=Math.round((radius/Math.sin(fovRad/2))*1.35*1000)/1000;
 const az=(angle.azimuthDeg*Math.PI)/180;
 const el=(angle.elevationDeg*Math.PI)/180;
 const target=[0,Math.round((h*0.5)*1000)/1000,0];
 const position=[
  Math.round((Math.sin(az)*Math.cos(el)*distance)*1000)/1000,
  Math.round((target[1]+Math.sin(el)*distance)*1000)/1000,
  Math.round((Math.cos(az)*Math.cos(el)*distance)*1000)/1000
 ];
 const gridStepM=radius>=25?20:radius>=5?2:radius>=1?0.5:0.1;
 return {angleId:angle.id,position,target,distanceM:distance,fovDeg,gridStepM};
}

export function buildReviewStudioPlan(){
 const manifest=build1To1ReviewManifest();
 const assets=manifest.entries.map(entry=>({
  ...entry,
  cameraPoses:REVIEW_CAMERA_ANGLES.map(a=>computeReviewCameraPose(entry.expectedSizeM,a.id))
 }));
 return {
  ok:manifest.ok&&assets.length===30&&assets.every(a=>a.cameraPoses.length===4&&a.humanReviewStatus==='PENDING_HUMAN_REVIEW'),
  schemaVersion:1,
  totalAssets:assets.length,
  totalViews:assets.length*REVIEW_CAMERA_ANGLES.length,
  maxMetricErrorM:manifest.maxMetricErrorM,
  verified1To1Count:0,
  humanReviewRequired:true,
  angles:REVIEW_CAMERA_ANGLES.map(a=>a.id),
  assets
 };
}

export function renderOrthographicContactSheetSvg(entry){
 const [w,h,d]=entry.expectedSizeM;
 const maxDim=Math.max(w,h,d,0.01);
 const scale=120/maxDim;
 const drawBox=(x0,y0,bw,bh,label)=>{
  const rw=Math.max(8,Math.round(bw*scale));
  const rh=Math.max(8,Math.round(bh*scale));
  const rx=Math.round(x0+(160-rw)/2);
  const ry=Math.round(y0+(150-rh));
  return `<rect x="${x0}" y="${y0}" width="160" height="165" fill="#0b1319" stroke="#2d5a47"/>`+
   `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#2b4b3f" stroke="#7dffb3" stroke-width="1.5"/>`+
   `<text x="${x0+8}" y="${y0+16}" fill="#a8e8c8" font-size="11" font-family="monospace">${label}</text>`;
 };
 return [
  `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="240" viewBox="0 0 700 240">`,
  `<rect width="700" height="240" fill="#070d12"/>`,
  `<text x="16" y="24" fill="#d4ffe8" font-size="13" font-family="monospace">${entry.assetId} | ${entry.expectedSizeM.join('x')} m | err=${entry.metricErrorM}m | ${entry.humanReviewStatus}</text>`,
  drawBox(16,40,w,h,`FRONT (${w}x${h}m)`),
  drawBox(186,40,d,h,`SIDE (${d}x${h}m)`),
  drawBox(356,40,w,d,`TOP (${w}x${d}m)`),
  drawBox(526,40,(w+d)*0.7,h*0.9,`ISO34 (LOD0:${entry.trianglesByLod.lod0}t)`),
  `<text x="16" y="228" fill="#89b8a4" font-size="11" font-family="monospace">VERIFIED_1TO1=FALSE (human visual review required) | UV=${entry.hasUv} | profile=${entry.textureProfile}</text>`,
  `</svg>`
 ].join('');
}

export function exportReviewContactSheets(outDir){
 if(typeof outDir!=='string'||!outDir.trim())throw Error('Missing --out directory for review sheet export');
 fs.mkdirSync(outDir,{recursive:true});
 const plan=buildReviewStudioPlan();
 const written=[];
 for(const asset of plan.assets){
  const svgPath=path.join(outDir,`${asset.assetId}-4angles.svg`);
  fs.writeFileSync(svgPath,renderOrthographicContactSheetSvg(asset),'utf8');
  written.push(path.basename(svgPath));
 }
 const indexPath=path.join(outDir,'review-sheets-index.json');
 fs.writeFileSync(indexPath,JSON.stringify({
  ok:plan.ok,
  totalAssets:plan.totalAssets,
  totalViews:plan.totalViews,
  maxMetricErrorM:plan.maxMetricErrorM,
  verified1To1Count:0,
  humanReviewRequired:true,
  files:written
 },null,2),'utf8');
 return {ok:plan.ok,outDir,writtenCount:written.length,indexPath,verified1To1Count:0};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const outIdx=process.argv.indexOf('--out');
 if(outIdx!==-1&&process.argv[outIdx+1]){
  const res=exportReviewContactSheets(process.argv[outIdx+1]);
  console.log(JSON.stringify(res,null,2));
  if(!res.ok)process.exit(1);
 }else{
  const plan=buildReviewStudioPlan();
  console.log(JSON.stringify({
   ok:plan.ok,
   totalAssets:plan.totalAssets,
   totalViews:plan.totalViews,
   maxMetricErrorM:plan.maxMetricErrorM,
   verified1To1Count:plan.verified1To1Count,
   humanReviewRequired:plan.humanReviewRequired,
   sampleAsset:plan.assets[0]
  },null,2));
  if(!plan.ok)process.exit(1);
 }
}

#!/usr/bin/env node
import {readFile,writeFile,mkdir,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {validateSpriteEntriesV116} from '../modules/aliens-1986/v116/sprite-loader-v116.mjs';
export const SOURCE_FILES_V116=Object.freeze([
  'modules/aliens-1986/v116/sprite-loader-v116.mjs',
  'modules/aliens-1986/v116/raster-renderer-v116.mjs'
]);
export const SOURCE_FILES_V118=Object.freeze(['modules/aliens-1986/v118/raster-props-v118.mjs']);
export const SOURCE_FILES_V119=Object.freeze(['modules/aliens-1986/v119/raster-furniture-v119.mjs']);
export const SOURCE_FILES_V120=Object.freeze(['modules/aliens-1986/v120/raster-furniture-v120.mjs']);
export const SOURCE_FILES_V121=Object.freeze(['modules/aliens-1986/v121/raster-furniture-v121.mjs']);
export const SOURCE_FILES_V122=Object.freeze(['modules/aliens-1986/v122/raster-atlas-v122.mjs']);
export const MANIFEST_PATH_V116='docs/development/aliens-1986-sprites-v116/manifest.json';
export const MANIFEST_SHA256_V116='b9213752445a01e293f44bccface374d3d3882e8ae071baefaa75bf04d589af6';
export const SUPPLEMENT_PATH_V117='docs/development/aliens-1986-sprites-v117/manifest.json';
export const SUPPLEMENT_SHA256_V117='09df948f5ee55c2b9b2494924475b7113468edddfa4d803caaf1323ee4804a62';
export const SUPPLEMENT_IDS_V117=Object.freeze([
  'door-leaf-damaged','door-leaf-reinforced','door-leaf-breached','meal-tray-food',
  'supply-case-medical-empty','supply-case-ammo-closed','supply-case-ammo-empty'
]);
export const SUPPLEMENT_PATH_V118='docs/development/aliens-1986-sprites-v118/manifest.json';
export const SUPPLEMENT_PATHS_V118=Object.freeze(Object.fromEntries([
  ['engineering-case-stocked','props'],['gateway-inquiry-display','props'],
  ['service-control-pedestal','props'],['medical-counter-terminal','props'],
  ['optics-calibration-terminal','props'],['valve-indicator-panel','props'],
  ['sulaco-briefing-terminal','props'],['operations-table-terminal','props'],
  ['sentry-aim-front-right','equipment'],['sentry-aim-rear-right','equipment'],
  ['sentry-aim-rear','equipment'],
].map(([id,category])=>[id,'assets/dlc/aliens-1986/v118/'+category+'/'+id+'.png'])));
export const SUPPLEMENT_IDS_V118=Object.freeze(Object.keys(SUPPLEMENT_PATHS_V118));
export const SUPPLEMENT_SHA256_V118='ba671cbbd67b8d16fe7b1173fb0f61240e05d0379431589b35a7a81dec963d9e';
export const SUPPLEMENT_PATH_V119='docs/development/aliens-1986-sprites-v119/manifest.json';
export const SUPPLEMENT_IDS_V119=Object.freeze([
  'medlab-bed','medlab-storage-cabinet','reserve-service-locker',
  'operations-storage-rack','sulaco-mess-table','operations-command-table',
]);
export const SUPPLEMENT_PATHS_V119=Object.freeze(Object.fromEntries(SUPPLEMENT_IDS_V119.map(id=>
  [id,'assets/dlc/aliens-1986/v119/furniture/'+id+'.png'])));
export const SUPPLEMENT_SHA256_V119='ea0eac131e69262aafb1a08398013b941d0cb028c831892752dd6a9ca3c19fb0';
export const SUPPLEMENT_PATH_V120='docs/development/aliens-1986-sprites-v120/manifest.json';
export const SUPPLEMENT_IDS_V120=Object.freeze([
  'reserve-medical-counter','utility-storage-cabinet','optics-workbench','operations-display-bank',
]);
export const SUPPLEMENT_PATHS_V120=Object.freeze(Object.fromEntries(SUPPLEMENT_IDS_V120.map(id=>
  [id,'assets/dlc/aliens-1986/v120/furniture/'+id+'.png'])));
export const SUPPLEMENT_SHA256_V120='a9e47d98744b2ffe18199ef0e00bc9879379d66b442736d46031c6761ae89437';
export const SUPPLEMENT_PATH_V121='docs/development/aliens-1986-sprites-v121/manifest.json';
export const SUPPLEMENT_IDS_V121=Object.freeze([
  'hadley-service-generator','service-pump-unit','conduit-heat-exchanger','conduit-valve-plinth',
]);
export const SUPPLEMENT_PATHS_V121=Object.freeze(Object.fromEntries(SUPPLEMENT_IDS_V121.map(id=>
  [id,'assets/dlc/aliens-1986/v121/furniture/'+id+'.png'])));
export const SUPPLEMENT_SHA256_V121='80424f4dd7a15fc56759c428d88917e7c2a5b713260c41244184fe6f62906f90';
export const SUPPLEMENT_PATH_V122='docs/development/aliens-1986-sprites-v122/manifest.json';
export const SUPPLEMENT_PATHS_V122=Object.freeze(Object.fromEntries([
  ['uss-sulaco','exteriors'],['jorden-survey-tractor','exteriors'],
  ['sulaco-deck-tile','environments'],['atmosphere-processor-facade','environments'],
  ['hadley-colony-building','environments'],['gateway-orbital-backdrop','environments'],
  ['narcissus-shuttle','exteriors'],['hadley-uplink-tower','environments'],['hadley-colony-wall-panel','environments'],
].map(([id,category])=>[id,'assets/dlc/aliens-1986/v122/'+category+'/'+id+'.png'])));
export const SUPPLEMENT_IDS_V122=Object.freeze(Object.keys(SUPPLEMENT_PATHS_V122));
export const SUPPLEMENT_SHA256_V122='6579c0f0bd346cb2849e7261b5edce061c495636e7119dd82352cbcfcf5ff780';
export const SUPPLEMENT_PATH_V123='docs/development/aliens-1986-sprites-v123/manifest.json';
export const SUPPLEMENT_PATHS_V123=Object.freeze({
  'sentry-aim-front':'assets/dlc/aliens-1986/v123/equipment/sentry-aim-front.png',
  'warrior-walk-right':'assets/dlc/aliens-1986/v123/creatures/warrior-walk-right.png',
});
export const SUPPLEMENT_IDS_V123=Object.freeze(Object.keys(SUPPLEMENT_PATHS_V123));
export const SUPPLEMENT_BINDINGS_V122=Object.freeze(Object.entries({
  'sulaco-hangar':['uss-sulaco','sulaco-deck-tile'],jorden:['jorden-survey-tractor'],
  'processor-entry':['atmosphere-processor-facade'],'hadley-main':['hadley-colony-building','hadley-colony-wall-panel'],
  'colony-exterior':['hadley-colony-building','hadley-uplink-tower'],'gateway-medical':['gateway-orbital-backdrop'],
  'gateway-inquiry':['gateway-orbital-backdrop'],narcissus:['narcissus-shuttle'],
}).map(([locationId,assetIds])=>Object.freeze({locationId,assetIds:Object.freeze(assetIds)})));
export const V114_HTML_PATH='modules/aliens-1986/v114/JOUER_ALIENS_V114.html';
export const V114_HTML_SHA256='9f1b902e7546dff18867d9b0d1cb638bc9d256863654be5e2e74bc5cb301548d';
const hash=value=>createHash('sha256').update(value).digest('hex');

/** The V117 prop supplement only appends reviewed keys. The published V116
 * manifest and all 123 original asset records retain their exact bytes. */
export function compileAliens1986RasterSupplementV117(baseText,supplementText) {
  if(hash(baseText)!==MANIFEST_SHA256_V116)throw new Error('The preserved V116 manifest failed its immutable hash.');
  const base=JSON.parse(baseText),supplement=JSON.parse(supplementText);
  if(supplement.schema!=='aliens1986-raster-supplement-v117' || supplement.version!==117 || supplement.presentationVersion!==116)throw new Error('Unsupported V117 raster supplement.');
  const predecessor=supplement.baseManifest;
  if(predecessor?.path!==MANIFEST_PATH_V116 || predecessor.sha256!==MANIFEST_SHA256_V116 || predecessor.assetCount!==123 || base.assets.length!==123)throw new Error('Broken V117 raster manifest predecessor.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==SUPPLEMENT_IDS_V117.length)throw new Error('V117 must contain the seven reviewed prop variants.');
  if(supplement.counts?.base!==123 || supplement.counts.added!==7 || supplement.counts.total!==130)throw new Error('V117 raster supplement counts disagree.');
  for(const asset of supplement.assets) {
    if(!asset || !SUPPLEMENT_IDS_V117.includes(asset.id))throw new Error('Unreviewed V117 sprite id.');
    if(typeof asset.path!=='string' || !/^assets\/dlc\/aliens-1986\/v117\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.png$/.test(asset.path))throw new Error('Invalid V117 sprite path: '+asset.id);
    if(asset.runtimeEligible!==true)throw new Error('V117 prop variant must remain eligible: '+asset.id);
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V117 sprite integrity record: '+asset.id);
  }
  const assets=[...base.assets,...supplement.assets],ids=new Set(),paths=new Set();
  for(const asset of assets) {
    if(ids.has(asset.id))throw new Error('Duplicate raster id across V116 and V117: '+asset.id);
    if(paths.has(asset.path))throw new Error('Duplicate raster path across V116 and V117: '+asset.path);
    ids.add(asset.id);paths.add(asset.path);
  }
  const entries=validateSpriteEntriesV116(assets);
  return {assets,entries,baseAssetCount:base.assets.length,supplementAssetCount:supplement.assets.length};
}

/** V118 preserves both published manifests and appends only the eleven reviewed
 * presentation assets. A changed predecessor cannot authorize a replacement. */
export function compileAliens1986RasterSupplementV118(baseText,previousText,supplementText) {
  if(hash(previousText)!==SUPPLEMENT_SHA256_V117)throw new Error('The preserved V117 manifest failed its immutable hash.');
  const previous=compileAliens1986RasterSupplementV117(baseText,previousText),supplement=JSON.parse(supplementText);
  if(supplement.schema!=='aliens1986-raster-supplement-v118' || supplement.version!==118 || supplement.presentationVersion!==118)throw new Error('Unsupported V118 raster supplement.');
  const expected=[
    {path:MANIFEST_PATH_V116,sha256:MANIFEST_SHA256_V116,assetCount:123},
    {path:SUPPLEMENT_PATH_V117,sha256:SUPPLEMENT_SHA256_V117,assetCount:7},
  ];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==2 || expected.some((base,index)=>
    Object.entries(base).some(([key,value])=>supplement.baseManifests[index]?.[key]!==value)))throw new Error('Broken V118 raster manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==11)throw new Error('V118 must contain the eleven reviewed prop and sentry images.');
  if(supplement.counts?.base!==130 || supplement.counts.added!==11 || supplement.counts.total!==141)throw new Error('V118 raster supplement counts disagree.');
  for(const asset of supplement.assets) {
    if(!asset || !SUPPLEMENT_IDS_V118.includes(asset.id))throw new Error('Unreviewed V118 sprite id.');
    if(asset.path!==SUPPLEMENT_PATHS_V118[asset.id])throw new Error('Invalid V118 sprite path: '+asset.id);
    if(asset.runtimeEligible!==true)throw new Error('V118 presentation image must remain eligible: '+asset.id);
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V118 sprite integrity record: '+asset.id);
  }
  const assets=[...previous.assets,...supplement.assets],ids=new Set(),paths=new Set();
  for(const asset of assets) {
    if(ids.has(asset.id))throw new Error('Duplicate raster id across V116, V117 and V118: '+asset.id);
    if(paths.has(asset.path))throw new Error('Duplicate raster path across V116, V117 and V118: '+asset.path);
    ids.add(asset.id);paths.add(asset.path);
  }
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:130,supplementAssetCount:11};
}

export function parseAliens1986RegistryV116(html) {
  const start=html.indexOf('const registry=')+'const registry='.length,end=html.indexOf(', urls=new Map();',start);
  if(start<'const registry='.length || end<start)throw new Error('V114 embedded module registry was not found.');
  return {registry:JSON.parse(html.slice(start,end)),start,end};
}

/** V119 adds only the six furniture records. The three predecessor manifests
 * remain immutable, and the physical V114 scene definitions remain untouched. */
export function compileAliens1986RasterSupplementV119(baseText,v117Text,v118Text,supplementText) {
  if(hash(v118Text)!==SUPPLEMENT_SHA256_V118)throw new Error('The preserved V118 manifest failed its immutable hash.');
  const previous=compileAliens1986RasterSupplementV118(baseText,v117Text,v118Text),supplement=JSON.parse(supplementText);
  if(supplement.schema!=='aliens1986-raster-supplement-v119' || supplement.version!==119 || supplement.presentationVersion!==119)throw new Error('Unsupported V119 raster supplement.');
  const expected=[
    {path:MANIFEST_PATH_V116,sha256:MANIFEST_SHA256_V116,assetCount:123},
    {path:SUPPLEMENT_PATH_V117,sha256:SUPPLEMENT_SHA256_V117,assetCount:7},
    {path:SUPPLEMENT_PATH_V118,sha256:SUPPLEMENT_SHA256_V118,assetCount:11},
  ];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==3 || expected.some((base,index)=>
    Object.entries(base).some(([key,value])=>supplement.baseManifests[index]?.[key]!==value)))throw new Error('Broken V119 raster manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==6)throw new Error('V119 must contain the six reviewed furniture images.');
  if(supplement.counts?.base!==141 || supplement.counts.added!==6 || supplement.counts.total!==147)throw new Error('V119 raster supplement counts disagree.');
  for(const asset of supplement.assets) {
    if(!asset || !SUPPLEMENT_IDS_V119.includes(asset.id))throw new Error('Unreviewed V119 sprite id.');
    if(asset.path!==SUPPLEMENT_PATHS_V119[asset.id])throw new Error('Invalid V119 sprite path: '+asset.id);
    if(asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.filmFidelityValidated!==false)throw new Error('Unsupported V119 presentation claim: '+asset.id);
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V119 sprite integrity record: '+asset.id);
  }
  const assets=[...previous.assets,...supplement.assets],ids=new Set(),paths=new Set();
  for(const asset of assets) {
    if(ids.has(asset.id))throw new Error('Duplicate raster id across V116–V119: '+asset.id);
    if(paths.has(asset.path))throw new Error('Duplicate raster path across V116–V119: '+asset.path);
    ids.add(asset.id);paths.add(asset.path);
  }
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:141,supplementAssetCount:6};
}

/** V120 appends four furniture images. Six new placements also reuse a V119
 * rack and share one cabinet; reuse does not duplicate catalog records. */
export function compileAliens1986RasterSupplementV120(baseText,v117Text,v118Text,v119Text,supplementText) {
  if(hash(v119Text)!==SUPPLEMENT_SHA256_V119)throw new Error('The preserved V119 manifest failed its immutable hash.');
  const previous=compileAliens1986RasterSupplementV119(baseText,v117Text,v118Text,v119Text),supplement=JSON.parse(supplementText);
  if(supplement.schema!=='aliens1986-raster-supplement-v120' || supplement.version!==120 || supplement.presentationVersion!==120)throw new Error('Unsupported V120 raster supplement.');
  const expected=[
    {path:MANIFEST_PATH_V116,sha256:MANIFEST_SHA256_V116,assetCount:123},
    {path:SUPPLEMENT_PATH_V117,sha256:SUPPLEMENT_SHA256_V117,assetCount:7},
    {path:SUPPLEMENT_PATH_V118,sha256:SUPPLEMENT_SHA256_V118,assetCount:11},
    {path:SUPPLEMENT_PATH_V119,sha256:SUPPLEMENT_SHA256_V119,assetCount:6},
  ];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==4 || expected.some((base,index)=>
    Object.entries(base).some(([key,value])=>supplement.baseManifests[index]?.[key]!==value)))throw new Error('Broken V120 raster manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==4)throw new Error('V120 must contain the four reviewed furniture images.');
  if(supplement.counts?.base!==147 || supplement.counts.added!==4 || supplement.counts.total!==151)throw new Error('V120 raster supplement counts disagree.');
  for(const asset of supplement.assets) {
    if(!asset || !SUPPLEMENT_IDS_V120.includes(asset.id))throw new Error('Unreviewed V120 sprite id.');
    if(asset.path!==SUPPLEMENT_PATHS_V120[asset.id])throw new Error('Invalid V120 sprite path: '+asset.id);
    if(asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.filmFidelityValidated!==false)throw new Error('Unsupported V120 presentation claim: '+asset.id);
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V120 sprite integrity record: '+asset.id);
  }
  const assets=[...previous.assets,...supplement.assets],ids=new Set(),paths=new Set();
  for(const asset of assets) {
    if(ids.has(asset.id))throw new Error('Duplicate raster id across V116–V120: '+asset.id);
    if(paths.has(asset.path))throw new Error('Duplicate raster path across V116–V120: '+asset.path);
    ids.add(asset.id);paths.add(asset.path);
  }
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:147,supplementAssetCount:4};
}
/** V121 appends four industrial images for five native bodies while preserving
 * all five published manifests and the shared V116 image cache. */
export function compileAliens1986RasterSupplementV121(baseText,v117Text,v118Text,v119Text,v120Text,supplementText) {
  if(hash(v120Text)!==SUPPLEMENT_SHA256_V120)throw new Error('The preserved V120 manifest failed its immutable hash.');
  const previous=compileAliens1986RasterSupplementV120(baseText,v117Text,v118Text,v119Text,v120Text),supplement=JSON.parse(supplementText);
  if(supplement.schema!=='aliens1986-raster-supplement-v121' || supplement.version!==121 || supplement.presentationVersion!==121)throw new Error('Unsupported V121 raster supplement.');
  const expected=[
    {path:MANIFEST_PATH_V116,sha256:MANIFEST_SHA256_V116,assetCount:123},
    {path:SUPPLEMENT_PATH_V117,sha256:SUPPLEMENT_SHA256_V117,assetCount:7},
    {path:SUPPLEMENT_PATH_V118,sha256:SUPPLEMENT_SHA256_V118,assetCount:11},
    {path:SUPPLEMENT_PATH_V119,sha256:SUPPLEMENT_SHA256_V119,assetCount:6},
    {path:SUPPLEMENT_PATH_V120,sha256:SUPPLEMENT_SHA256_V120,assetCount:4},
  ];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==5 || expected.some((base,index)=>
    Object.entries(base).some(([key,value])=>supplement.baseManifests[index]?.[key]!==value)))throw new Error('Broken V121 raster manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==4)throw new Error('V121 must contain the four reviewed industrial images.');
  if(supplement.counts?.base!==151 || supplement.counts.added!==4 || supplement.counts.total!==155)throw new Error('V121 raster supplement counts disagree.');
  for(const asset of supplement.assets) {
    if(!asset || !SUPPLEMENT_IDS_V121.includes(asset.id))throw new Error('Unreviewed V121 sprite id.');
    if(asset.path!==SUPPLEMENT_PATHS_V121[asset.id])throw new Error('Invalid V121 sprite path: '+asset.id);
    if(asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.filmFidelityValidated!==false)throw new Error('Unsupported V121 presentation claim: '+asset.id);
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V121 sprite integrity record: '+asset.id);
  }
  const assets=[...previous.assets,...supplement.assets],ids=new Set(),paths=new Set();
  for(const asset of assets) {
    if(ids.has(asset.id))throw new Error('Duplicate raster id across V116–V121: '+asset.id);
    if(paths.has(asset.path))throw new Error('Duplicate raster path across V116–V121: '+asset.path);
    ids.add(asset.id);paths.add(asset.path);
  }
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:151,supplementAssetCount:4};
}
/** V122 illustrates existing reference cards. It does not add playable rooms,
 * transports, terrain physics or claims of exact production-prop identity. */
export function compileAliens1986RasterSupplementV122(baseText,v117Text,v118Text,v119Text,v120Text,v121Text,supplementText) {
  if(hash(v121Text)!==SUPPLEMENT_SHA256_V121)throw new Error('The preserved V121 manifest failed its immutable hash.');
  const previous=compileAliens1986RasterSupplementV121(baseText,v117Text,v118Text,v119Text,v120Text,v121Text),supplement=JSON.parse(supplementText);
  if(supplement.schema!=='aliens1986-raster-supplement-v122' || supplement.version!==122 || supplement.presentationVersion!==122)throw new Error('Unsupported V122 raster supplement.');
  const expected=[
    {path:MANIFEST_PATH_V116,sha256:MANIFEST_SHA256_V116,assetCount:123},
    {path:SUPPLEMENT_PATH_V117,sha256:SUPPLEMENT_SHA256_V117,assetCount:7},
    {path:SUPPLEMENT_PATH_V118,sha256:SUPPLEMENT_SHA256_V118,assetCount:11},
    {path:SUPPLEMENT_PATH_V119,sha256:SUPPLEMENT_SHA256_V119,assetCount:6},
    {path:SUPPLEMENT_PATH_V120,sha256:SUPPLEMENT_SHA256_V120,assetCount:4},
    {path:SUPPLEMENT_PATH_V121,sha256:SUPPLEMENT_SHA256_V121,assetCount:4},
  ];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==6 || expected.some((base,index)=>
    Object.entries(base).some(([key,value])=>supplement.baseManifests[index]?.[key]!==value)))throw new Error('Broken V122 raster manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==SUPPLEMENT_IDS_V122.length)throw new Error('V122 must contain the reviewed atlas illustrations.');
  if(supplement.counts?.base!==155 || supplement.counts.added!==SUPPLEMENT_IDS_V122.length || supplement.counts.total!==155+SUPPLEMENT_IDS_V122.length)throw new Error('V122 raster supplement counts disagree.');
  if(!Array.isArray(supplement.atlasBindings) || supplement.atlasBindings.length!==SUPPLEMENT_BINDINGS_V122.length || SUPPLEMENT_BINDINGS_V122.some(expected=>{
    const found=supplement.atlasBindings.filter(binding=>binding?.locationId===expected.locationId);
    return found.length!==1 || JSON.stringify(found[0].assetIds)!==JSON.stringify(expected.assetIds);
  }))throw new Error('V122 atlas bindings disagree with the existing reference-card contract.');
  if(supplement.filmFidelityValidated!==false)throw new Error('V122 cannot claim validated exact film fidelity.');
  for(const asset of supplement.assets) {
    if(!asset || !SUPPLEMENT_IDS_V122.includes(asset.id))throw new Error('Unreviewed V122 sprite id.');
    if(asset.path!==SUPPLEMENT_PATHS_V122[asset.id])throw new Error('Invalid V122 sprite path: '+asset.id);
    if(asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.filmFidelityValidated!==false)throw new Error('Unsupported V122 presentation claim: '+asset.id);
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V122 sprite integrity record: '+asset.id);
  }
  const assets=[...previous.assets,...supplement.assets],ids=new Set(),paths=new Set();
  for(const asset of assets) {
    if(ids.has(asset.id))throw new Error('Duplicate raster id across V116–V122: '+asset.id);
    if(paths.has(asset.path))throw new Error('Duplicate raster path across V116–V122: '+asset.path);
    ids.add(asset.id);paths.add(asset.path);
  }
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:155,supplementAssetCount:SUPPLEMENT_IDS_V122.length};
}
/** V123 fills two keys already selected by V116/V118. The seven published
 * manifests and the runtime renderer modules retain their original bytes. */
export function compileAliens1986RasterSupplementV123(baseText,v117Text,v118Text,v119Text,v120Text,v121Text,v122Text,supplementText) {
  if(hash(v122Text)!==SUPPLEMENT_SHA256_V122)throw new Error('The preserved V122 manifest failed its immutable hash.');
  const previous=compileAliens1986RasterSupplementV122(baseText,v117Text,v118Text,v119Text,v120Text,v121Text,v122Text),supplement=JSON.parse(supplementText);
  if(supplement.schema!=='aliens1986-raster-supplement-v123' || supplement.version!==123 || supplement.presentationVersion!==123)throw new Error('Unsupported V123 raster supplement.');
  const expected=[
    {path:MANIFEST_PATH_V116,sha256:MANIFEST_SHA256_V116,assetCount:123},
    {path:SUPPLEMENT_PATH_V117,sha256:SUPPLEMENT_SHA256_V117,assetCount:7},
    {path:SUPPLEMENT_PATH_V118,sha256:SUPPLEMENT_SHA256_V118,assetCount:11},
    {path:SUPPLEMENT_PATH_V119,sha256:SUPPLEMENT_SHA256_V119,assetCount:6},
    {path:SUPPLEMENT_PATH_V120,sha256:SUPPLEMENT_SHA256_V120,assetCount:4},
    {path:SUPPLEMENT_PATH_V121,sha256:SUPPLEMENT_SHA256_V121,assetCount:4},
    {path:SUPPLEMENT_PATH_V122,sha256:SUPPLEMENT_SHA256_V122,assetCount:9},
  ];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==7 || expected.some((base,index)=>
    Object.entries(base).some(([key,value])=>supplement.baseManifests[index]?.[key]!==value)))throw new Error('Broken V123 raster manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==2)throw new Error('V123 must contain the two reviewed directional poses.');
  if(supplement.counts?.base!==164 || supplement.counts.added!==2 || supplement.counts.total!==166)throw new Error('V123 raster supplement counts disagree.');
  if(supplement.filmFidelityValidated!==false)throw new Error('V123 cannot claim validated exact film fidelity.');
  for(const asset of supplement.assets) {
    if(!asset || !SUPPLEMENT_IDS_V123.includes(asset.id))throw new Error('Unreviewed V123 sprite id.');
    if(asset.path!==SUPPLEMENT_PATHS_V123[asset.id])throw new Error('Invalid V123 sprite path: '+asset.id);
    if(asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.filmFidelityValidated!==false)throw new Error('Unsupported V123 presentation claim: '+asset.id);
    if(asset.pixelMode!=='RGBA' || asset.bboxStatus!=='alpha128-measured' || asset.alphaRange?.[0]!==0 || !Number.isInteger(asset.alphaRange?.[1]) || asset.alphaRange[1]<128 || asset.alphaRange[1]>255)throw new Error('V123 requires measured transparent PNG geometry: '+asset.id);
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V123 sprite integrity record: '+asset.id);
  }
  const assets=[...previous.assets,...supplement.assets],ids=new Set(),paths=new Set();
  for(const asset of assets) {
    if(ids.has(asset.id))throw new Error('Duplicate raster id across V116–V123: '+asset.id);
    if(paths.has(asset.path))throw new Error('Duplicate raster path across V116–V123: '+asset.path);
    ids.add(asset.id);paths.add(asset.path);
  }
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:164,supplementAssetCount:2};
}
/** V124 adds missing Facehugger states and a low-health Hicks rest pose.
 * All eight predecessor manifests remain byte-identical. */
export const SUPPLEMENT_PATH_V124='docs/development/aliens-1986-sprites-v124/manifest.json';
export const SUPPLEMENT_PATHS_V124=Object.freeze({
  'facehugger-attack-right':'assets/dlc/aliens-1986/v124/creatures/facehugger-attack-right.png',
  'facehugger-death-right':'assets/dlc/aliens-1986/v124/creatures/facehugger-death-right.png',
  'hicks-wounded-right':'assets/dlc/aliens-1986/v124/characters/hicks-wounded-right.png',
});
export function compileAliens1986RasterSupplementV124(...texts) {
  const previous=compileAliens1986RasterSupplementV123(...texts.slice(0,8));
  const supplement=JSON.parse(texts[8]);
  if(supplement.schema!=='aliens1986-raster-supplement-v124' || supplement.version!==124 || supplement.presentationVersion!==124)throw new Error('Unsupported V124 raster supplement.');
  if(supplement.filmFidelityValidated!==false || supplement.counts?.base!==166 || supplement.counts.added!==3 || supplement.counts.total!==169)throw new Error('Invalid V124 count or fidelity claim.');
  const expectedPaths=[MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120,SUPPLEMENT_PATH_V121,SUPPLEMENT_PATH_V122,SUPPLEMENT_PATH_V123];
  const counts=[123,7,11,6,4,4,9,2];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==8 || supplement.baseManifests.some((base,i)=>base.path!==expectedPaths[i] || base.sha256!==hash(texts[i]) || base.assetCount!==counts[i]))throw new Error('Broken V124 manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==3)throw new Error('V124 requires exactly three reviewed state images.');
  for(const asset of supplement.assets) {
    if(!asset || asset.path!==SUPPLEMENT_PATHS_V124[asset.id])throw new Error('Unreviewed V124 sprite id or path.');
    if(asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.filmFidelityValidated!==false || asset.nativeBytesPreserved!==true)throw new Error('Unsupported V124 presentation claim.');
    if(asset.pixelMode!=='RGBA' || asset.bboxStatus!=='alpha128-measured' || asset.alphaRange?.[0]!==0 || !Number.isInteger(asset.alphaRange?.[1]) || asset.alphaRange[1]<128 || asset.alphaRange[1]>255)throw new Error('V124 requires measured transparent PNG geometry.');
    if(!/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V124 sprite integrity record.');
  }
  const assets=[...previous.assets,...supplement.assets];
  if(new Set(assets.map(a=>a.id)).size!==assets.length || new Set(assets.map(a=>a.path)).size!==assets.length)throw new Error('Duplicate V124 sprite identity or path.');
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:166,supplementAssetCount:3};
}
/** V126 adds one armed hive rest pose; V125 adds no raster bytes. */
export const SUPPLEMENT_PATH_V126='docs/development/aliens-1986-costumes-v126/manifest.json';
export function compileAliens1986RasterSupplementV126(...texts) {
  const previous=compileAliens1986RasterSupplementV124(...texts.slice(0,9)),supplement=JSON.parse(texts[9]);
  if(supplement.schema!=='aliens1986-raster-supplement-v126' || supplement.version!==126 || supplement.presentationVersion!==126 || supplement.filmFidelityValidated!==false || supplement.counts?.base!==169 || supplement.counts.added!==1 || supplement.counts.total!==170)throw new Error('Unsupported V126 raster supplement.');
  const expectedPaths=[MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120,SUPPLEMENT_PATH_V121,SUPPLEMENT_PATH_V122,SUPPLEMENT_PATH_V123,SUPPLEMENT_PATH_V124],counts=[123,7,11,6,4,4,9,2,3];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==9 || supplement.baseManifests.some((base,i)=>base.path!==expectedPaths[i] || base.sha256!==hash(texts[i]) || base.assetCount!==counts[i]))throw new Error('Broken V126 manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==1)throw new Error('V126 requires exactly one reviewed costume image.');
  const asset=supplement.assets[0];
  if(asset.id!=='ripley-hive-pulse-idle-right' || asset.path!=='assets/dlc/aliens-1986/v126/characters/ripley-hive-pulse-idle-right.png' || asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.heldWeapon!==true || asset.filmFidelityValidated!==false || asset.nativeBytesPreserved!==true)throw new Error('Unsupported V126 sprite or presentation claim.');
  if(asset.pixelMode!=='RGBA' || asset.bboxStatus!=='alpha128-measured' || asset.alphaRange?.[0]!==0 || !Number.isInteger(asset.alphaRange?.[1]) || asset.alphaRange[1]<128 || asset.alphaRange[1]>255 || !/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V126 transparent PNG integrity or geometry.');
  const assets=[...previous.assets,asset];
  if(new Set(assets.map(a=>a.id)).size!==assets.length || new Set(assets.map(a=>a.path)).size!==assets.length)throw new Error('Duplicate V126 sprite identity or path.');
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:169,supplementAssetCount:1};
}
/** V127 supplies non-canonical native operation defeat poses only. */
export const SUPPLEMENT_PATH_V127='docs/development/aliens-1986-defeats-v127/manifest.json';
export function compileAliens1986RasterSupplementV127(...texts) {
  const previous=compileAliens1986RasterSupplementV126(...texts.slice(0,10)),supplement=JSON.parse(texts[10]);
  if(supplement.schema!=='aliens1986-raster-supplement-v127' || supplement.version!==127 || supplement.presentationVersion!==127 || supplement.filmFidelityValidated!==false || supplement.counts?.base!==170 || supplement.counts.added!==2 || supplement.counts.total!==172)throw new Error('Unsupported V127 raster supplement.');
  const paths=[MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120,SUPPLEMENT_PATH_V121,SUPPLEMENT_PATH_V122,SUPPLEMENT_PATH_V123,SUPPLEMENT_PATH_V124,SUPPLEMENT_PATH_V126],counts=[123,7,11,6,4,4,9,2,3,1];
  if(!Array.isArray(supplement.baseManifests) || supplement.baseManifests.length!==10 || supplement.baseManifests.some((base,i)=>base.path!==paths[i] || base.sha256!==hash(texts[i]) || base.assetCount!==counts[i]))throw new Error('Broken V127 manifest predecessors.');
  if(!Array.isArray(supplement.assets) || supplement.assets.length!==2)throw new Error('V127 requires exactly two reviewed defeat poses.');
  for(const [index,asset] of supplement.assets.entries()) {
    const id=['hicks-defeated-right','hudson-defeated-right'][index];
    if(asset.id!==id || asset.path!=='assets/dlc/aliens-1986/v127/characters/'+id+'.png' || asset.runtimeEligible!==true || asset.frameCount!==1 || asset.animated!==false || asset.heldWeapon!==false || asset.filmFidelityValidated!==false || asset.nativeBytesPreserved!==true)throw new Error('Unsupported V127 sprite or presentation claim.');
    if(asset.pixelMode!=='RGBA' || asset.bboxStatus!=='alpha128-measured' || asset.alphaRange?.[0]!==0 || !Number.isInteger(asset.alphaRange?.[1]) || asset.alphaRange[1]<128 || asset.alphaRange[1]>255 || !/^[a-f0-9]{64}$/.test(asset.sha256||'') || !Number.isSafeInteger(asset.bytes) || asset.bytes<=0)throw new Error('Invalid V127 transparent PNG integrity or geometry.');
  }
  const assets=[...previous.assets,...supplement.assets];
  if(new Set(assets.map(a=>a.id)).size!==assets.length || new Set(assets.map(a=>a.path)).size!==assets.length)throw new Error('Duplicate V127 sprite identity or path.');
  return {assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:170,supplementAssetCount:2};
}
export const SUPPLEMENT_PATH_V130='docs/development/aliens-1986-door-states-v130/manifest.json';
export const SUPPLEMENT_SHA256_V130='4fe0af0fb24a0d076a5dfadbcd93c84a64372d1c4548c75ef471fad2c7e2be9e';
export function compileAliens1986RasterSupplementV130(...texts) {
  const previous=compileAliens1986RasterSupplementV127(...texts.slice(0,11)),supplement=JSON.parse(texts[11]);
  if(hash(texts[11])!==SUPPLEMENT_SHA256_V130)throw new Error('Unreviewed V130 manifest bytes.');
  if(supplement.schema!=='aliens1986-raster-supplement-v130'||supplement.version!==130||supplement.presentationVersion!==130||supplement.filmFidelityValidated!==false||supplement.counts?.base!==172||supplement.counts.added!==2||supplement.counts.total!==174)throw new Error('Unsupported V130 raster supplement.');
  const paths=[MANIFEST_PATH_V116,SUPPLEMENT_PATH_V117,SUPPLEMENT_PATH_V118,SUPPLEMENT_PATH_V119,SUPPLEMENT_PATH_V120,SUPPLEMENT_PATH_V121,SUPPLEMENT_PATH_V122,SUPPLEMENT_PATH_V123,SUPPLEMENT_PATH_V124,SUPPLEMENT_PATH_V126,SUPPLEMENT_PATH_V127],counts=[123,7,11,6,4,4,9,2,3,1,2];
  if(!Array.isArray(supplement.baseManifests)||supplement.baseManifests.length!==11||supplement.baseManifests.some((base,i)=>base.path!==paths[i]||base.sha256!==hash(texts[i])||base.assetCount!==counts[i]))throw new Error('Broken V130 manifest predecessors.');
  if(!Array.isArray(supplement.assets)||supplement.assets.length!==2)throw new Error('V130 requires exactly two structural frame originals.');
  for(const[index,asset]of supplement.assets.entries()){
    const id=['door-frame-damaged','door-frame-reinforced'][index];
    if(asset.id!==id||asset.path!=='assets/dlc/aliens-1986/v130/architecture/'+id+'.png'||asset.width!==1024||asset.height!==1536||asset.runtimeEligible!==true||asset.frameCount!==1||asset.animated!==false||asset.heldWeapon!==false||asset.filmFidelityValidated!==false||asset.nativeBytesPreserved!==true||asset.pixelMode!=='RGBA'||asset.bboxStatus!=='alpha128-measured'||asset.alphaRange?.[0]!==0||asset.alphaRange?.[1]!==254||!/^[a-f0-9]{64}$/.test(asset.sha256||'')||!Number.isSafeInteger(asset.bytes)||asset.bytes<=0)throw new Error('Invalid V130 frame integrity, geometry or fidelity claim.');
  }
  const assets=[...previous.assets,...supplement.assets];
  if(new Set(assets.map(a=>a.id)).size!==assets.length||new Set(assets.map(a=>a.path)).size!==assets.length)throw new Error('Duplicate V130 raster identity or path.');
  return{assets,entries:validateSpriteEntriesV116(assets),baseAssetCount:172,supplementAssetCount:2};
}
function replaceOnce(source,needle,replacement) {
  const first=source.indexOf(needle);
  if(first<0 || source.indexOf(needle,first+needle.length)>=0)throw new Error('V114 presentation anchor changed: '+needle);
  return source.slice(0,first)+replacement+source.slice(first+needle.length);
}
export async function renderAliens1986RasterV116({root=process.cwd()}={}) {
  const base=await readFile(resolve(root,V114_HTML_PATH),'utf8');
  if(hash(base)!==V114_HTML_SHA256)throw new Error('The preserved V114 HTML failed its immutable hash.');
  const manifestText=await readFile(resolve(root,MANIFEST_PATH_V116),'utf8'),supplementText=await readFile(resolve(root,SUPPLEMENT_PATH_V117),'utf8');
  const supplementV118Text=await readFile(resolve(root,SUPPLEMENT_PATH_V118),'utf8');
  const supplementV119Text=await readFile(resolve(root,SUPPLEMENT_PATH_V119),'utf8');
  const supplementV120Text=await readFile(resolve(root,SUPPLEMENT_PATH_V120),'utf8');
  const supplementV121Text=await readFile(resolve(root,SUPPLEMENT_PATH_V121),'utf8');
  const supplementV122Text=await readFile(resolve(root,SUPPLEMENT_PATH_V122),'utf8');
  const supplementV123Text=await readFile(resolve(root,SUPPLEMENT_PATH_V123),'utf8');
  const supplementV124Text=await readFile(resolve(root,SUPPLEMENT_PATH_V124),'utf8');
  const supplementV126Text=await readFile(resolve(root,SUPPLEMENT_PATH_V126),'utf8');
  const supplementV127Text=await readFile(resolve(root,SUPPLEMENT_PATH_V127),'utf8');
  const supplementV130Text=await readFile(resolve(root,SUPPLEMENT_PATH_V130),'utf8');
  const previous=compileAliens1986RasterSupplementV130(manifestText,supplementText,supplementV118Text,supplementV119Text,supplementV120Text,supplementV121Text,supplementV122Text,supplementV123Text,supplementV124Text,supplementV126Text,supplementV127Text,supplementV130Text);
  // The V130 manifest remains an exact prefix. The nine V132 images have
  // their own inventory. Older installers receive only their original set.
  const supplementPath = 'docs/development/ALIENS1986_FRAMES_PASS16.json';
  const supplement = await readFile(resolve(root,supplementPath),'utf8');
  if (hash(supplement) !== '6b46e3683562143e1e145f99b379f618f2bb1eed4829054c8780b10c2d59b2ef')
    throw new Error('Unreviewed V132 frame manifest');
  const {assets:frames} = JSON.parse(supplement);
  const entries = previous.entries;
  const frameEntries = validateSpriteEntriesV116(frames);
  const manifestAssets = [...previous.assets,...frames];
  if (entries.length !== 174 || frameEntries.length !== 9 ||
      new Set(manifestAssets.map(a=>a.id)).size !== 183)
    throw new Error('Invalid frame inventory');
  const assets=[],sourceHashes={},seenPaths=new Set();
  const canonicalRoot=await realpath(resolve(root)),assetScope=resolve(canonicalRoot,'assets')+sep;
  for(const entry of [...entries,...frameEntries]) {
    const original=manifestAssets.find(a=>a.id===entry.id);
    if(!/^[0-9a-f]{64}$/.test(original.sha256||''))throw new Error('Missing sprite hash: '+entry.id);
    if(seenPaths.has(entry.path))throw new Error('Duplicate raster path in manifest: '+entry.path);
    seenPaths.add(entry.path);
    const assetPath=resolve(canonicalRoot,entry.path),stat=await lstat(assetPath),canonicalAsset=await realpath(assetPath);
    if(!stat.isFile() || canonicalAsset!==assetPath || !canonicalAsset.startsWith(assetScope))throw new Error('Raster asset must be a regular file without aliases inside the repository assets directory: '+entry.path);
    const bytes=await readFile(assetPath),sha256=hash(bytes);
    if(sha256!==original.sha256 || original.bytes!==undefined&&original.bytes!==bytes.length)throw new Error('Raster file failed integrity validation: '+entry.path);
    assets.push({id:entry.id,path:entry.path,sha256,bytes:bytes.length});
  }
  const {registry,start,end}=parseAliens1986RegistryV116(base);
  const runtimeKeys=['v116/sprite-loader-v116.mjs','v116/raster-renderer-v116.mjs'];
  for(let index=0;index<SOURCE_FILES_V116.length;index++) {
    const path=SOURCE_FILES_V116[index],source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry[runtimeKeys[index]]={source,sha256,deps:index?{'./sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}:{}};
  }
  for(const path of SOURCE_FILES_V118) {
    const source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v118/raster-props-v118.mjs']={source,sha256,deps:{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}};
  }
  for(const path of SOURCE_FILES_V119) {
    const source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v119/raster-furniture-v119.mjs']={source,sha256,deps:{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}};
  }
  for(const path of SOURCE_FILES_V120) {
    const source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v120/raster-furniture-v120.mjs']={source,sha256,deps:{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}};
  }
  for(const path of SOURCE_FILES_V121) {
    const source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v121/raster-furniture-v121.mjs']={source,sha256,deps:{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}};
  }
  for(const path of SOURCE_FILES_V122) {
    const source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v122/raster-atlas-v122.mjs']={source,sha256,deps:{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}};
  }
  {
    const path='modules/aliens-1986/v124/raster-states-v124.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v124/raster-states-v124.mjs']={source,sha256,deps:{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}};
  }
  {
    const path='modules/aliens-1986/v125/raster-equipment-v125.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v125/raster-equipment-v125.mjs']={source,sha256,deps:{
      '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
      '../v114/src/engineering-v114.mjs':'src/engineering-v114.mjs',
      '../v114/src/beacons-v114.mjs':'src/beacons-v114.mjs'
    }};
  }
  {
    const path='modules/aliens-1986/v126/raster-costumes-v126.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v126/raster-costumes-v126.mjs']={source,sha256,deps:{}};
    const humans=registry['v116/raster-renderer-v116.mjs'];
    humans.source=replaceOnce(humans.source,
      '  const id=humanAssetIdV116(store,actor,world,renderer.session,{moving});',
      '  const id=renderer.rasterHumanAssetIdV126?.(actor,world,store,{moving})||humanAssetIdV116(store,actor,world,renderer.session,{moving});');
    humans.sha256=hash(humans.source);
  }
  {
    const path='modules/aliens-1986/v127/raster-defeats-v127.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v127/raster-defeats-v127.mjs']={source,sha256,deps:{
      '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
      '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs'
    }};
  }
  {
    const path='modules/aliens-1986/v128/raster-field-equipment-v128.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v128/raster-field-equipment-v128.mjs']={source,sha256,deps:{
      '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
      '../v114/src/logistics-v114.mjs':'src/logistics-v114.mjs',
      '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs',
      '../v114/src/spatial-core-v108.mjs':'src/spatial-core-v108.mjs'
    }};
  }
  {
    const path='modules/aliens-1986/v129/raster-door-frames-v129.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v129/raster-door-frames-v129.mjs']={source,sha256,deps:{
      '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
      '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs',
      '../v114/src/contact-v114.mjs':'src/contact-v114.mjs'
    }};
  }
  {
    const path='modules/aliens-1986/v130/raster-door-states-v130.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v130/raster-door-states-v130.mjs']={source,sha256,deps:{
      '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
      '../v129/raster-door-frames-v129.mjs':'v129/raster-door-frames-v129.mjs',
      '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs',
      '../v114/src/contact-v114.mjs':'src/contact-v114.mjs'
    }};
  }
  {
    const path='modules/aliens-1986/v131/raster-furniture-v131.mjs',source=await readFile(resolve(root,path),'utf8'),sha256=hash(source);
    sourceHashes[path]=sha256;
    registry['v131/raster-furniture-v131.mjs']={source,sha256,deps:{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'}};
  }
  const renderer=registry['preview/renderer.mjs'];
  if(!renderer)throw new Error('V114 renderer was not found.');
  renderer.source=replaceOnce(renderer.source,
    "import {human,filmProp,filmBackdrop} from './film-renderer-v114.mjs';",
    "import {human,filmProp,filmBackdrop,weapon as rasterFallbackWeaponV116} from './film-renderer-v114.mjs';\nimport {installRasterRendererV116} from '../v116/raster-renderer-v116.mjs';\nimport {installRasterPropsV118} from '../v118/raster-props-v118.mjs';\nimport {installRasterFurnitureV119} from '../v119/raster-furniture-v119.mjs';\nimport {installRasterFurnitureV120} from '../v120/raster-furniture-v120.mjs';\nimport {installRasterFurnitureV121} from '../v121/raster-furniture-v121.mjs';");
  renderer.source=replaceOnce(renderer.source,
    '      if(structural){const box=hatchBox(e)',
    '      this.rasterHatchSurfaceV116(hatchBox(e),{structural,linkOpen,opening});\n      if(structural){const box=hatchBox(e)');
  renderer.source+='\ninstallRasterRendererV116(Renderer,'+JSON.stringify(entries)+',{fallbackWeapon:rasterFallbackWeaponV116});\n';
  renderer.source+='installRasterPropsV118(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.source+='installRasterFurnitureV119(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.source+='installRasterFurnitureV120(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.source+='installRasterFurnitureV121(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.source+="\nimport {installRasterStatesV124} from '../v124/raster-states-v124.mjs';\n";
  renderer.source+='installRasterStatesV124(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.deps['../v124/raster-states-v124.mjs']='v124/raster-states-v124.mjs';
  renderer.deps['../v116/raster-renderer-v116.mjs']='v116/raster-renderer-v116.mjs';
  renderer.deps['../v118/raster-props-v118.mjs']='v118/raster-props-v118.mjs';
  renderer.deps['../v119/raster-furniture-v119.mjs']='v119/raster-furniture-v119.mjs';
  renderer.deps['../v120/raster-furniture-v120.mjs']='v120/raster-furniture-v120.mjs';
  renderer.deps['../v121/raster-furniture-v121.mjs']='v121/raster-furniture-v121.mjs';
  renderer.source+="\nimport {installRasterEquipmentV125} from '../v125/raster-equipment-v125.mjs';\n";
  renderer.source+='installRasterEquipmentV125(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.deps['../v125/raster-equipment-v125.mjs']='v125/raster-equipment-v125.mjs';
  renderer.source+="\nimport {installRasterCostumesV126} from '../v126/raster-costumes-v126.mjs';\n";
  renderer.source+='installRasterCostumesV126(Renderer);\n';
  renderer.deps['../v126/raster-costumes-v126.mjs']='v126/raster-costumes-v126.mjs';
  renderer.source+="\nimport {installRasterDefeatsV127} from '../v127/raster-defeats-v127.mjs';\n";
  renderer.source+='installRasterDefeatsV127(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.deps['../v127/raster-defeats-v127.mjs']='v127/raster-defeats-v127.mjs';
  renderer.source=replaceOnce(renderer.source,
    "line(c,a.x,a.y-49,b.x,b.y-52,'#b9a16e',3);",
    "const origin=this.rasterEngineeringOriginV125?.(player,world,session)||{x:a.x,y:a.y-49};line(c,origin.x,origin.y,b.x,b.y-52,'#b9a16e',3);");
  renderer.source=replaceOnce(renderer.source,
    "rect(c,p.x-7,p.y-9,14,9,live?'#75887b':'#34473f','#9bb09a');circle(c,p.x,p.y-8,4,live?'#f0d6a0':'#4f6256');",
    "if(!this.rasterBeaconBodyV125?.(b,world,session)){rect(c,p.x-7,p.y-9,14,9,live?'#75887b':'#34473f','#9bb09a');circle(c,p.x,p.y-8,4,live?'#f0d6a0':'#4f6256');}");
  renderer.source+="\nimport {installRasterFieldEquipmentV128} from '../v128/raster-field-equipment-v128.mjs';\n";
  renderer.source+='installRasterFieldEquipmentV128(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.deps['../v128/raster-field-equipment-v128.mjs']='v128/raster-field-equipment-v128.mjs';
  renderer.source=replaceOnce(renderer.source,
    '...world.actors.filter(a=>a.kind',
    '...(this.rasterMedicalItemsV128?.(world,session)||[]),...world.actors.filter(a=>a.kind');
  renderer.source+="\nimport {installRasterDoorFramesV129} from '../v129/raster-door-frames-v129.mjs';\n";
  renderer.source+='installRasterDoorFramesV129(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.deps['../v129/raster-door-frames-v129.mjs']='v129/raster-door-frames-v129.mjs';
  renderer.source+="\nimport {installRasterDoorStatesV130} from '../v130/raster-door-states-v130.mjs';\n";
  renderer.source+='installRasterDoorStatesV130(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.deps['../v130/raster-door-states-v130.mjs']='v130/raster-door-states-v130.mjs';
  renderer.source+="\nimport {installRasterFurnitureV131} from '../v131/raster-furniture-v131.mjs';\n";
  renderer.source+='installRasterFurnitureV131(Renderer,'+JSON.stringify(entries)+');\n';
  renderer.deps['../v131/raster-furniture-v131.mjs']='v131/raster-furniture-v131.mjs';
  {
    const path = 'modules/aliens-1986/v132/raster-frames-v132.mjs';
    const source = await readFile(resolve(root,path),'utf8'), sha256 = hash(source);
    if (sha256 !== 'd59c86577d6b954a9b7d2a60cf55f265ed999fc2d56915bb4732a9c5e1c591d2')
      throw new Error('Unreviewed V132 renderer');
    sourceHashes[path] = sha256;
    const key = 'v132/raster-frames-v132.mjs';
    registry[key] = {source,sha256,deps:{
      '../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs',
      '../v114/src/operation-scenes-v114.mjs':'src/operation-scenes-v114.mjs',
      '../v114/src/contact-v114.mjs':'src/contact-v114.mjs',
      '../v129/raster-door-frames-v129.mjs':'v129/raster-door-frames-v129.mjs'
    }};
    const frameArt = frameEntries.map((a,i)=>({...a,opening:frames[i].opening}));
    renderer.source = replaceOnce(renderer.source,
      '    const act=this.session?.action,active=act?.id===d.id',
      '    this.rasterInternalFrameV132(d,world);\n    const act=this.session?.action,active=act?.id===d.id');
    renderer.source += "\nimport {installFramesV132} from '../v132/raster-frames-v132.mjs';\n";
    renderer.source += 'installFramesV132(Renderer,'+JSON.stringify(frameArt)+');\n';
    renderer.deps['../'+key] = key;
  }
  renderer.sha256=hash(renderer.source);
  const app=registry['preview/app.mjs'];
  if(!app)throw new Error('V114 application was not found.');
  app.source=replaceOnce(app.source,"import {Renderer} from './renderer.mjs';",
    "import {Renderer} from './renderer.mjs';\nimport {installRasterAtlasV122} from '../v122/raster-atlas-v122.mjs';");
  app.source=replaceOnce(app.source,"const $=id=>document.getElementById(id),canvas=$('scene'),renderer=new Renderer(canvas),keys=new Set();",
    "const $=id=>document.getElementById(id),canvas=$('scene'),renderer=new Renderer(canvas),keys=new Set();\nconst atlasRasterV122=installRasterAtlasV122(renderer,"+JSON.stringify(entries)+");");
  app.source=replaceOnce(app.source,"LOCATIONS.map(l=>({name:l.name,status:","LOCATIONS.map(l=>({atlasLocationId:l.id,name:l.name,status:");
  app.source=replaceOnce(app.source,'<section class="atlas-card"><small>',
    '<section class="atlas-card"${e.atlasLocationId?\' data-atlas-location="\'+esc(e.atlasLocationId)+\'"\':\'\'}><small>');
  app.source=replaceOnce(app.source,"start('inspection',b.dataset.visit);};}",
    "start('inspection',b.dataset.visit);};atlasRasterV122.enhance($('atlas-content'),atlasTab);}");
  app.deps['../v122/raster-atlas-v122.mjs']='v122/raster-atlas-v122.mjs';
  app.source=replaceOnce(app.source,'Les costumes sont distincts mais restent procéduraux stylisés.',
    'Les images disponibles habillent les personnages et objets ; les poses absentes gardent le rendu de secours. Les clés de pose ne constituent pas des cycles animés complets.');
  app.source=replaceOnce(app.source,
    'if(!name)canvas.focus();}',
    'if(!name)canvas.focus();renderer.rasterDefeatPanelV127?.(name,session);}');
  app.source=replaceOnce(app.source,
    "d.fillText('PAS UNE CARTE RADAR',129,58);",
    "d.fillText('PAS UNE CARTE RADAR',129,58);renderer.rasterTrackerV128?.(cv,session);");
  app.sha256=hash(app.source);
  const fidelity=registry['src/fidelity-v114.mjs'];
  fidelity.source=replaceOnce(fidelity.source,'Œufs et ovipositeur procéduraux','Œufs et ovipositeur de décor');
  fidelity.sha256=hash(fidelity.source);
  let html=base.slice(0,start)+JSON.stringify(registry).replace(/<\//g,'<\\/')+base.slice(end);
  html=replaceOnce(html,'<title>','<meta name="aliens-raster-version" content="116"><meta name="aliens-raster-extension-version" content="132"><meta name="aliens-raster-asset-version" content="132"><title>');
  return {html,sha256:hash(html),assets,sourceHashes,manifestSha256:hash(manifestText),supplementManifestSha256:hash(supplementText),supplementManifestSha256V118:hash(supplementV118Text),supplementManifestSha256V119:hash(supplementV119Text),supplementManifestSha256V120:hash(supplementV120Text),supplementManifestSha256V121:hash(supplementV121Text),supplementManifestSha256V122:hash(supplementV122Text),supplementManifestSha256V123:hash(supplementV123Text),supplementManifestSha256V124:hash(supplementV124Text),supplementManifestSha256V126:hash(supplementV126Text),supplementManifestSha256V127:hash(supplementV127Text),supplementManifestSha256V130:hash(supplementV130Text),presentationExtensionRevision:132,assetRevision:132,baseSha256:V114_HTML_SHA256};
}
export async function writeAliens1986RasterV116({root=process.cwd(),destination=resolve(root,'dist/dlc/aliens-1986/game.html')}={}) {
  if([V114_HTML_PATH,'dlc/aliens-1986/game.html'].some(path=>resolve(destination)===resolve(root,path)))throw new Error('Cannot overwrite a preserved V114 source HTML.');
  const result=await renderAliens1986RasterV116({root});
  await mkdir(dirname(destination),{recursive:true});
  await writeFile(destination,result.html,'utf8');
  return {...result,destination};
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const result=await writeAliens1986RasterV116();
  process.stdout.write(JSON.stringify({path:result.destination,sha256:result.sha256,assets:result.assets.length,assetRevision:result.assetRevision,sourceHashes:result.sourceHashes})+'\n');
}

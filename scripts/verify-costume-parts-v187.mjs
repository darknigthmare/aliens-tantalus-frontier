import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { PLAYER_COSTUME_PARTS_V187, PLAYER_COSTUME_PART_ASSETS_V187, COSTUME_APPEARANCE_ITEMS_V187,
  COSTUME_DOCUMENTED_GARMENTS_V187, getPlayerCostumeTorsoV187, getPlayerCostumeArmsV187 } from '../src/player-costume-parts-v187.js';
import { getCostumeV119, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { buildCostumeArchivesModelV119, renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { createDefaultSave, migrateSave } from '../src/save.js';
import { equipPlayerAppearanceV126, getPlayerAppearanceSelectionV126, normalizePlayerAppearanceV126 } from '../src/player-appearance-v126.js';
import { PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from '../src/player-costume-parts-v165.js';
import { WEAPONS } from '../src/content.js';
import { PLAYER_BODY_RIG_ASSETS_V125, resolvePlayerBodyRigV125 } from '../src/player-body-rig-v125.js';
import { PLAYER_MODULAR_RIG_ASSETS_V126, drawPlayerModularRigV126, resolvePlayerModularRigV126 } from '../src/player-modular-rig-v126.js';
import { PLAYER_ACTION_PROP_ASSETS_V127, resolvePlayerActionRigV127, drawPlayerActionRigV127 } from '../src/player-action-rig-v127.js';
import { PLAYER_TRANSIT_RIG_ASSETS_V128, resolvePlayerTransitRigV128, drawPlayerTransitRigV128 } from '../src/player-transit-rig-v128.js';
import { resolvePlayerLocomotionRigV129 } from '../src/player-locomotion-rig-v129.js';
import { PLAYER_APPEARANCE_PREVIEW_MODES_V128, samplePlayerAppearancePreviewV128 } from '../src/player-appearance-preview-v126.js';
import { publicCostumePathAdmissionV187, verifyPublicCostumeAdmissionsV187 } from './public-costume-admissions-v187.mjs';
const root = new URL('../', import.meta.url);
function png(asset) {
  const bytes = readFileSync(new URL('.' + asset.path, root)), width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20), chunks = [];
  for (let at = 8; at < bytes.length;) {
    const size = bytes.readUInt32BE(at);
    if (bytes.toString('ascii', at + 4, at + 8) === 'IDAT') chunks.push(bytes.subarray(at + 8, at + 8 + size));
    at += size + 12;
  }
  const raw = inflateSync(Buffer.concat(chunks)), stride = width * 4, rgba = Buffer.alloc(width * height * 4);
  const paeth = (a,b,c) => {const p=a+b-c, da=Math.abs(p-a), db=Math.abs(p-b), dc=Math.abs(p-c);return da<=db&&da<=dc?a:db<=dc?b:c;};
  for (let y=0;y<height;y++) {
    const row=y*stride, start=y*(stride+1), filter=raw[start]; assert.ok(filter<=4);
    for(let x=0;x<stride;x++) {const a=x>=4?rgba[row+x-4]:0,b=y?rgba[row+x-stride]:0,c=y&&x>=4?rgba[row+x-stride-4]:0;
      rgba[row+x]=(raw[start+x+1]+(filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;}
  }
  return { width, height, rgba, alpha:(x,y)=>rgba[(Math.round(y)*width+Math.round(x))*4+3] };
}

const kit=PLAYER_COSTUME_PARTS_V187['walter-board-upper'];
test('V187 keeps the raw RGBA original, measured hollow garment pieces and artistic scope separate',()=>{
 assert.equal(PLAYER_COSTUME_PART_ASSETS_V187.length,3);const asset=kit.upperAsset,bytes=readFileSync(new URL('.'+asset.path,root)),image=png(asset);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);assert.deepEqual([image.width,image.height,bytes[24],bytes[25]],[1254,1254,8,6]);
 assert.equal(asset.pixelEditsAfterGeneration,false);assert.equal(asset.exact,false);assert.equal(kit.legAsset,undefined);
 for(const torso of Object.values(kit.torso))for(const point of Object.values(torso.apertures))assert.ok(image.alpha(point.x,point.y)<=16);
 for(const part of [...Object.values(kit.torso),...Object.values(kit.arms).flatMap(Object.values)]) {
  const s=part.source;assert.ok(s.x>=0&&s.y>=0&&s.x+s.width<=image.width&&s.y+s.height<=image.height);assert.ok(part.alphaBounds[2]>part.alphaBounds[0]);
 }
 assert.equal(COSTUME_DOCUMENTED_GARMENTS_V187[0].completeUniform,false);assert.deepEqual(COSTUME_APPEARANCE_ITEMS_V187.map(x=>x.slot),['torso','arms','torso','arms','legs','helmet']);
});
test('V187 documents and exposes only two upper pieces without unlocking a complete Walter uniform',()=>{
 const entry=getCostumeV119('franchise-walter'),model=buildCostumeArchivesModelV119();
 assert.equal(canEquipCostumeV119(entry.id),false);assert.equal(entry.skinId,null);assert.equal(entry.outfitId,null);assert.equal(entry.completeUniform,false);
 assert.equal(entry.referenceScope,'documented-upper-garment-only');assert.equal(model.readyCount,27);assert.equal(model.franchiseCount,31);
 const card=renderCostumeArchiveCardV119(entry);assert.match(card,/HAUT DISPONIBLE À L’ARMURERIE/);assert.match(card,/UNIFORME COMPLET INDISPONIBLE/);assert.doesNotMatch(card,/APPLIQUER LA TENUE/);
 for(const id of ['franchise-david8','franchise-fireteam-specialist','franchise-dark-descent-technician'])assert.equal(canEquipCostumeV119(id),false);
 assert.equal(getPlayerCostumeTorsoV187('torso-walter-board-upper-v187-extra'),null);assert.equal(getPlayerCostumeArmsV187('torso-walter-board-upper-v187'),null);
});
test('V187 real cosmetic transactions preserve native legs, outfit identity and equipment through migration',()=>{
 const save=createDefaultSave(),before=structuredClone(save);for(const item of COSTUME_APPEARANCE_ITEMS_V187.filter(x=>x.sourceCharacter==='Walter'))equipPlayerAppearanceV126(save,{slot:item.slot,itemId:item.id});
 const after=structuredClone(save),beforePlayer=structuredClone(before.player);delete after.player.appearanceV126;delete beforePlayer.appearanceV126;assert.deepEqual(after.player,beforePlayer);assert.deepEqual(save.galaxy,before.galaxy);
 const selected=getPlayerAppearanceSelectionV126(save);assert.equal(selected.slots.legs,getPlayerAppearanceSelectionV126(before).slots.legs);
 const restored=migrateSave(JSON.parse(JSON.stringify(save)));assert.deepEqual(getPlayerAppearanceSelectionV126(restored),selected);
 save.strategy.currentOperation={id:'locked'};const locked=structuredClone(save);assert.throws(()=>equipPlayerAppearanceV126(save,{slot:'torso',itemId:COSTUME_APPEARANCE_ITEMS_V187[0].id}),/verrouillée/);assert.deepEqual(save,locked);
});
const assets=[...PLAYER_BODY_RIG_ASSETS_V125,...PLAYER_MODULAR_RIG_ASSETS_V126,...PLAYER_TRANSIT_RIG_ASSETS_V128,...PLAYER_ACTION_PROP_ASSETS_V127,...PLAYER_COSTUME_PART_ASSETS_V187];
const images=new Map(assets.map(asset=>[asset.imageKey,{src:asset.path,complete:true,naturalWidth:asset.sourceWidth,naturalHeight:asset.sourceHeight}]));
function pose(appearance,mode,facing,weapon){
 const sample=samplePlayerAppearancePreviewV128({appearance,animation:mode.id,timeSeconds:mode.fixedTime,facing,weaponDescriptor:weapon});
 const options={actor:sample.actor,appearance,images,timeSeconds:sample.timeSeconds,surface:'mission'},legDefinitions=PLAYER_COSTUME_LEG_DEFINITIONS_V165;
 const decorate=bodyRig=>resolvePlayerLocomotionRigV129({...options,bodyRig,legDefinitions}).bodyRig;
 const transit=sample.transit?resolvePlayerTransitRigV128({...options,ladder:sample.ladder,transitState:sample.transitState,legDefinitions}):null;
 const action=sample.action?resolvePlayerActionRigV127({...options,weaponDescriptor:weapon,decorateBodyRigV129:decorate}):null;
 const body=transit?.bodyRig||action?.bodyRig||decorate(resolvePlayerBodyRigV125(options));return{sample,body,action,transit};
}
function draw(appearance,p,available=images){const stack=[],calls=[],ctx={save(){stack.push(1);},restore(){assert.ok(stack.pop());},transform(...a){assert.ok(a.every(Number.isFinite));},drawImage(...a){calls.push(a);},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){}};
 const result=p.transit?.eligible?drawPlayerTransitRigV128(ctx,{transitRig:p.transit,appearance,images:available}):p.action?.eligible?drawPlayerActionRigV127(ctx,{actionRig:p.action,appearance,images:available}):drawPlayerModularRigV126(ctx,{bodyRig:p.body,appearance,images:available});assert.equal(stack.length,0);return{result,calls};}
test('V187 each piece independently and together composes in84 prepared pose/facing/weapon combinations while native lower-body geometry is unchanged',()=>{
 const baseline=getPlayerAppearanceSelectionV126(createDefaultSave());let observations=0;
 for(const selected of [['torso'],['arms'],['torso','arms']])for(const facing of [-1,1])for(const mode of PLAYER_APPEARANCE_PREVIEW_MODES_V128)for(const id of ['weapon-001-m41a-pulse-rifle','weapon-007-m37a2-pump-shotgun','weapon-003-m4a3-service-pistol']){
  const weapon=WEAPONS.find(x=>x.id===id),appearance=normalizePlayerAppearanceV126({schema:126,slots:{...baseline.slots,...Object.fromEntries(selected.map(slot=>[slot,`${slot}-walter-board-upper-v187`]))}}),p=pose(appearance,mode,facing,weapon),before=structuredClone(p.sample.actor),{result}=draw(appearance,p);
  assert.equal(result.drawn,true,[selected,facing,mode.id,id,result.reason].join('/'));assert.deepEqual(result.effectiveSlots,appearance.slots);assert.deepEqual(p.sample.actor,before);
  for(const slot of selected)assert.ok(result.layers.some(l=>l.slot===slot&&l.itemId===appearance.slots[slot]));
  const native=draw(baseline,pose(baseline,mode,facing,weapon)).result;
  assert.deepEqual(result.layers.filter(l=>l.slot==='legs'),native.layers.filter(l=>l.slot==='legs'));
  observations++;
 }
 assert.equal(observations,252);
});
test('V187 unavailable or undecodable upper atlas retains the complete native fallback before partial drawing',()=>{
 const appearance=getPlayerAppearanceSelectionV126(createDefaultSave());appearance.slots.torso='torso-walter-board-upper-v187';appearance.slots.arms='arms-walter-board-upper-v187';
 for(const failure of ['missing','undecoded'])for(const facing of [-1,1]){
  const p=pose(appearance,PLAYER_APPEARANCE_PREVIEW_MODES_V128[0],facing,WEAPONS[0]),available=new Map(images);if(failure==='missing')available.delete(kit.upperAsset.imageKey);else available.set(kit.upperAsset.imageKey,{complete:true,naturalWidth:0,naturalHeight:0});
  const {result,calls}=draw(appearance,p,available);assert.equal(result.drawn,false);assert.equal(result.fallback,true);assert.equal(result.reason,'modular-images-unavailable');assert.equal(calls.length,0);
 }
});
test('V187 public admission is exact and source tools remain private',async()=>{
 assert.equal((await verifyPublicCostumeAdmissionsV187(new URL('../',import.meta.url).pathname,{strict:true})).completeUniformsAdded,0);
 for(const bad of ['assets/openai/sprites/player/costume-parts-v187/walter-board-upper/legs.png','assets/openai/sprites/player/costume-parts-v187/walter-board-upper/candidate.png','src/player-costume-parts-v187-copy.js','../'+kit.upperAsset.path])assert.equal(publicCostumePathAdmissionV187(bad),false);
 assert.equal(publicCostumePathAdmissionV187('scripts/verify-costume-parts-v187.mjs',{built:true}),false);
});

test('V187 documented Lancer sculpt pieces retain their exact independent sources in84 prepared native compositions without claiming Specialist identity',()=>{
 const kit=PLAYER_COSTUME_PARTS_V187['lancer-production-sculpt'],garment=COSTUME_DOCUMENTED_GARMENTS_V187[1];assert.equal(garment.sourceCharacter,'Lancer');assert.notEqual(garment.costumeId,'franchise-fireteam-specialist');assert.equal(garment.completeUniform,false);
 const appearance=getPlayerAppearanceSelectionV126(createDefaultSave());Object.assign(appearance.slots,garment.items);appearance.slots.back=null;
 for(const body of [kit.legs,kit.legsLeft])for(const side of ['near','far']){const part=body[side].boot,raw=png(kit.legAsset);assert.equal(part.sole.y,part.alphaBounds[3]-1);assert.ok(raw.alpha(part.sole.x,part.sole.y)>=128);}
 assert.notDeepEqual(kit.legs.near.boot.source,kit.legsLeft.near.boot.source);assert.notDeepEqual(kit.helmet.right.part.source,kit.helmet.left.part.source);
 let observations=0;for(const facing of [-1,1])for(const mode of PLAYER_APPEARANCE_PREVIEW_MODES_V128)for(const id of ['weapon-001-m41a-pulse-rifle','weapon-007-m37a2-pump-shotgun','weapon-003-m4a3-service-pistol']){
  const weapon=WEAPONS.find(x=>x.id===id),p=pose(appearance,mode,facing,weapon),{result}=draw(appearance,p);assert.equal(result.drawn,true,[facing,mode.id,id,result.reason].join('/'));assert.deepEqual(result.effectiveSlots,appearance.slots);assert.equal(result.layers.filter(l=>l.slot==='legs').length,7);assert.equal(result.layers.filter(l=>l.slot==='helmet').length,1);observations++;
 }
 assert.equal(observations,84);assert.equal(buildCostumeArchivesModelV119().readyCount,27);
});

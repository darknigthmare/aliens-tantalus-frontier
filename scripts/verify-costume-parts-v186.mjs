import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { PLAYER_COSTUME_PARTS_V186, PLAYER_COSTUME_PART_ASSETS_V186,
  PLAYER_COSTUME_OUTFITS_V186, COSTUME_APPEARANCE_PRESETS_V186 } from '../src/player-costume-parts-v186.js';
import { PLAYER_COSTUME_LEG_DEFINITIONS_V165 } from '../src/player-costume-parts-v165.js';
import { createDefaultSave, migrateSave, applyCostume } from '../src/save.js';
import { WEAPONS, WORLDS, CAMPAIGNS, ENEMIES } from '../src/content.js';
import { GameEngine } from '../src/game-production-runtime.js';
import { hostV136 } from './forge-native-host-v136.mjs';
import { getCostumeV119, canEquipCostumeV119 } from '../src/franchise-costumes-v119.js';
import { getPlayerAppearancePresetV129, normalizePlayerAppearanceV126 } from '../src/player-appearance-v126.js';
import { renderCostumeArchiveCardV119 } from '../src/costume-ui-v119.js';
import { PLAYER_BODY_RIG_ASSETS_V125, resolvePlayerBodyRigV125 } from '../src/player-body-rig-v125.js';
import { PLAYER_MODULAR_RIG_ASSETS_V126, drawPlayerModularRigV126, resolvePlayerModularRigV126 } from '../src/player-modular-rig-v126.js';
import { PLAYER_ACTION_PROP_ASSETS_V127, resolvePlayerActionRigV127, drawPlayerActionRigV127 } from '../src/player-action-rig-v127.js';
import { PLAYER_TRANSIT_RIG_ASSETS_V128, resolvePlayerTransitRigV128, drawPlayerTransitRigV128 } from '../src/player-transit-rig-v128.js';
import { resolvePlayerLocomotionRigV129 } from '../src/player-locomotion-rig-v129.js';
import { PLAYER_APPEARANCE_PREVIEW_MODES_V128, samplePlayerAppearancePreviewV128 } from '../src/player-appearance-preview-v126.js';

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

test('V186 contains four distinct hashed native RGBA atlases and keeps source-reference approval separate', () => {
  assert.equal(PLAYER_COSTUME_PART_ASSETS_V186.length,4);
  assert.equal(new Set(PLAYER_COSTUME_PART_ASSETS_V186.map(a=>a.path)).size,4);
  assert.equal(new Set(PLAYER_COSTUME_PART_ASSETS_V186.map(a=>a.sha256)).size,4);
  for (const asset of PLAYER_COSTUME_PART_ASSETS_V186) {
    const bytes=readFileSync(new URL('.'+asset.path,root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);
    assert.equal(bytes[24],8);assert.equal(bytes[25],6);
    const image=png(asset);assert.equal(image.width,asset.sourceWidth);assert.equal(image.height,asset.sourceHeight);let empty=0, opaque=0;
    for(let at=3;at<image.rgba.length;at+=4) {empty+=image.rgba[at]===0;opaque+=image.rgba[at]>=128;}
    assert.ok(empty>image.width*image.height*.1);assert.ok(opaque>image.width*image.height*.05);
    assert.equal(asset.pixelEditsAfterGeneration,false);assert.equal(asset.exact,false);
  }
});

test('V186 each torso has transparent neck/arm apertures and both boot facings have actual opaque sole contacts', () => {
  for (const kit of Object.values(PLAYER_COSTUME_PARTS_V186)) {
    const upper=png(kit.upperAsset), lower=png(kit.legAsset);
    for (const torso of Object.values(kit.torso)) {
      for (const point of Object.values(torso.apertures)) assert.ok(upper.alpha(point.x,point.y)<=16);
      assert.ok(torso.apertureMeasurements.neckPixels>40);assert.ok(torso.apertureMeasurements.armPixels>40);
    }
    for (const side of ['near','far']) {
      assert.notDeepEqual(kit.legs[side].boot.source,kit.legsLeft[side].boot.source);
      for (const parts of [kit.legs,kit.legsLeft]) {
        const boot=parts[side].boot;assert.equal(boot.sole.y,boot.alphaBounds[3]-1);
        assert.ok(lower.alpha(boot.sole.x,boot.sole.y)>=128);
      }
    }
  }
});

test('V186 archive application and save migration preserve the six selected cosmetic slots without issuing gear', () => {
  for (const outfit of PLAYER_COSTUME_OUTFITS_V186) {
    const entry=getCostumeV119(outfit.costumeId);assert.equal(canEquipCostumeV119(entry.id),true);
    assert.equal(entry.referenceStatus,'documented-primary-reference');assert.equal(entry.exact,false);
    assert.ok(outfit.references.every(url=>/^https:\/\/(?:ophionstudios|arnaudgrimber)\.artstation\.com\//.test(url)||url==='https://store.steampowered.com/app/1643354/'));
    assert.ok(getPlayerAppearancePresetV129(outfit.id));
    assert.match(renderCostumeArchiveCardV119(entry),/PERSONNALISER LES PIÈCES/);
    if(outfit.slug==='dark-descent-marine')assert.match(renderCostumeArchiveCardV119(entry),/Concept préliminaire 2018–2019/);
    const save=createDefaultSave(), before=structuredClone(save); applyCostume(save,outfit.costumeId);
    assert.deepEqual(save.player.appearanceV126.slots,outfit.slots);
    const {costumeId,appearanceV126,...afterPlayer}=save.player;
    const {costumeId:oldCostume,appearanceV126:oldAppearance,...beforePlayer}=before.player;
    assert.deepEqual(afterPlayer,beforePlayer);assert.deepEqual(save.galaxy.resources,before.galaxy.resources);
    const restored=migrateSave(JSON.parse(JSON.stringify(save)));
    assert.equal(restored.player.costumeId,outfit.costumeId);assert.deepEqual(restored.player.appearanceV126.slots,outfit.slots);
    assert.deepEqual(normalizePlayerAppearanceV126({schema:126,slots:outfit.slots}).slots,outfit.slots);
    save.strategy.currentOperation={id:'locked'};const locked=structuredClone(save);
    assert.throws(()=>applyCostume(save,outfit.costumeId),/verrouillee pendant une operation/);assert.deepEqual(save,locked);
  }
});

const assets=[...PLAYER_BODY_RIG_ASSETS_V125,...PLAYER_MODULAR_RIG_ASSETS_V126,
  ...PLAYER_TRANSIT_RIG_ASSETS_V128,...PLAYER_ACTION_PROP_ASSETS_V127,...PLAYER_COSTUME_PART_ASSETS_V186];
const images=new Map(assets.map(asset=>[asset.imageKey,{src:asset.path,complete:true,naturalWidth:asset.sourceWidth,naturalHeight:asset.sourceHeight}]));

test('V186 production deployment requests and retains selected native pages without an appearance UI warm-up', async () => {
  const names=['addEventListener','removeEventListener','dispatchEvent','document','Image','requestAnimationFrame','cancelAnimationFrame','window','__ATF_GAME__'];
  const previous=new Map(names.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
  const requests=[];let engine;
  try {
    for (const outfit of PLAYER_COSTUME_OUTFITS_V186) {
      const host=hostV136();
      globalThis.Image=class extends EventTarget {
        complete=false;naturalWidth=0;naturalHeight=0;width=0;height=0;
        set src(value) {
          this._src=String(value);requests.push(this._src);
          try {
            const bytes=readFileSync(new URL('.'+this._src,root));
            if(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a') {
              this.naturalWidth=this.width=bytes.readUInt32BE(16);this.naturalHeight=this.height=bytes.readUInt32BE(20);
            }
          } catch { /* Missing/unsupported real sources remain unavailable. */ }
          this.complete=true;queueMicrotask(()=>this.dispatchEvent(new Event(this.naturalWidth?'load':'error')));
        }
        get src(){return this._src;}
        async decode(){if(!this.naturalWidth)throw new Error('Unavailable real PNG: '+this.src);}
      };
      engine=new GameEngine(host.canvas,{onEvent(){}});
      const requestStart=requests.length;
      engine.start({world:WORLDS[0],campaign:CAMPAIGNS[0],weapon:WEAPONS[0],enemyCatalog:ENEMIES.slice(0,1),
        equipment:[],crew:[],seed:426,playerAppearanceV126:{schema:126,slots:outfit.slots},playerCostumeIdV119:outfit.costumeId});
      for(let step=0;step<4;step++)await Promise.resolve();
      const selected=PLAYER_COSTUME_PART_ASSETS_V186.filter(asset=>asset.path.includes('/'+outfit.slug+'/'));
      const collected=engine.collectPlayerWeaponAssetsV125();
      for(const asset of selected) {
        assert.ok(requests.slice(requestStart).includes(asset.path),'Production startup must request '+asset.path);
        assert.ok(collected.some(row=>row.imageKey===asset.imageKey&&row.sha256===asset.sha256));
        const image=engine.images.get(asset.imageKey);
        assert.ok(image?.complete);assert.equal(image.naturalWidth,1254);assert.equal(image.naturalHeight,1254);
      }
      assert.deepEqual(engine.player.appearanceV126.slots,outfit.slots);
      engine.stop();engine=null;
    }
  } finally {
    engine?.stop();
    for(const [name,descriptor] of previous) {
      if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];
    }
  }
});

test('V186 both costumes render independent arms and seven lower pieces in fourteen real pose modes and both facings', () => {
  const weapon=WEAPONS.find(row=>row.id==='weapon-003-m4a3-service-pistol');
  for(const outfit of COSTUME_APPEARANCE_PRESETS_V186) for(const facing of [-1,1]) for(const mode of PLAYER_APPEARANCE_PREVIEW_MODES_V128) {
    const appearance=normalizePlayerAppearanceV126({schema:126,slots:outfit.slots});
    const sample=samplePlayerAppearancePreviewV128({appearance,animation:mode.id,timeSeconds:mode.fixedTime,facing,weaponDescriptor:weapon});
    const options={actor:sample.actor,appearance,images,timeSeconds:sample.timeSeconds,surface:'mission'};
    const legDefinitions=PLAYER_COSTUME_LEG_DEFINITIONS_V165;
    const decorate=bodyRig=>resolvePlayerLocomotionRigV129({...options,bodyRig,legDefinitions}).bodyRig;
    const transit=sample.transit?resolvePlayerTransitRigV128({...options,ladder:sample.ladder,transitState:sample.transitState,legDefinitions}):null;
    const action=sample.action?resolvePlayerActionRigV127({...options,weaponDescriptor:weapon,decorateBodyRigV129:decorate}):null;
    const body=transit?.bodyRig||action?.bodyRig||decorate(resolvePlayerBodyRigV125(options));
    const stack=[],draws=[],ctx={save(){stack.push(1);},restore(){assert.ok(stack.pop());},transform(...args){assert.ok(args.every(Number.isFinite));},
      drawImage(...args){draws.push(args);},beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){}};
    const result=transit?.eligible?drawPlayerTransitRigV128(ctx,{transitRig:transit,appearance,images})
      :action?.eligible?drawPlayerActionRigV127(ctx,{actionRig:action,appearance,images})
      :drawPlayerModularRigV126(ctx,{bodyRig:body,appearance,images});
    assert.equal(result.drawn,true,`${outfit.id}/${facing}/${mode.id}: ${result.reason}`);
    assert.deepEqual(result.effectiveSlots,outfit.slots);assert.equal(result.layers.filter(row=>row.slot==='legs').length,7);
    assert.ok(result.layers.some(row=>row.slot==='torso'&&row.itemId===outfit.slots.torso));
    assert.ok(result.layers.filter(row=>row.slot==='arms').every(row=>row.itemId===outfit.slots.arms));
    assert.ok(draws.length>8);assert.equal(stack.length,0);
  }
});

test('V186 documented opaque APE helmet and open concept helmet remain independent cosmetic pieces', () => {
  for(const outfit of COSTUME_APPEARANCE_PRESETS_V186) {
    const slug=outfit.id.replace(/^outfit-/,'').replace(/-v186$/,''),kit=PLAYER_COSTUME_PARTS_V186[slug],upper=png(kit.upperAsset);
    assert.notDeepEqual(kit.helmet.right.part.source,kit.helmet.left.part.source);
    for(const entry of Object.values(kit.helmet)) {
      const p=entry.part;assert.equal(entry.asset.path,kit.upperAsset.path);
      if(slug==='dark-descent-marine') {
        assert.ok(upper.alpha(p.apertures.face.x,p.apertures.face.y)<=16);
        assert.match(p.apertureMeasurements.method,/transparent face-region/);
        const face=p.apertures.face;let transparent=0;
        for(let y=Math.round(face.y-15);y<=Math.round(face.y+15);y++)for(let x=Math.round(face.x-15);x<=Math.round(face.x+15);x++)transparent+=upper.alpha(x,y)<=16;
        assert.ok(transparent>500,'Open concept helmet must retain a real transparent face region.');
      } else {
        assert.equal(p.opaqueVisor,true);assert.equal(p.apertures,undefined);
        const b=p.alphaBounds;assert.ok(upper.alpha(b[0]+(b[2]-b[0])*(p.sourceFacing>0?.7:.3),b[1]+(b[3]-b[1])*.35)>=128);
      }
    }
    if(kit.back){assert.equal(kit.back.asset.path,kit.upperAsset.path);
      assert.ok(upper.alpha(kit.back.part.mount.x,kit.back.part.mount.y)>=128);
    } else {assert.equal(outfit.slots.back,null);}
    for(const facing of [-1,1]) for(const helmet of [null,outfit.slots.helmet]) for(const back of new Set([null,outfit.slots.back])) {
      const appearance=normalizePlayerAppearanceV126({schema:126,slots:{...outfit.slots,helmet,back}});
      const sample=samplePlayerAppearancePreviewV128({appearance,animation:'idle',timeSeconds:.4,facing,weaponDescriptor:WEAPONS[0]});
      const options={actor:sample.actor,appearance,images,timeSeconds:sample.timeSeconds,surface:'mission'};
      const bodyRig=resolvePlayerLocomotionRigV129({...options,bodyRig:resolvePlayerBodyRigV125(options),legDefinitions:PLAYER_COSTUME_LEG_DEFINITIONS_V165}).bodyRig;
      const before=structuredClone(bodyRig),actorBefore=structuredClone(sample.actor),result=resolvePlayerModularRigV126({bodyRig,appearance,images});
      assert.equal(result.eligible,true,result.reason);assert.equal(result.ready,true,result.reason);
      assert.deepEqual(bodyRig,before);assert.deepEqual(sample.actor,actorBefore);
      assert.equal(result.layers.filter(row=>row.slot==='helmet').length,Number(Boolean(helmet)));
      assert.equal(result.layers.filter(row=>row.slot==='back').length,Number(Boolean(back)));
      // Torso and arms still need the same page after either optional piece is removed.
      assert.equal(result.requiredAssets.filter(row=>row.imageKey===kit.upperAsset.imageKey).length,1);
      assert.deepEqual(result.effectiveSlots,appearance.slots);
      for(const row of result.layers.filter(row=>['helmet','back'].includes(row.slot))) {
        assert.equal(row.asset.path,kit.upperAsset.path);assert.ok(Object.values(row.matrix).every(Number.isFinite));
      }
    }
  }
});

test('V186 missing or undecoded selected clothing pages fall back before a partial body is drawn', () => {
  for(const outfit of COSTUME_APPEARANCE_PRESETS_V186) for(const facing of [-1,1]) {
    const appearance=normalizePlayerAppearanceV126({schema:126,slots:outfit.slots});
    const sample=samplePlayerAppearancePreviewV128({appearance,animation:'idle',timeSeconds:.4,facing,weaponDescriptor:WEAPONS[0]});
    const options={actor:sample.actor,appearance,images,timeSeconds:sample.timeSeconds,surface:'mission'};
    const bodyRig=resolvePlayerLocomotionRigV129({...options,bodyRig:resolvePlayerBodyRigV125(options),legDefinitions:PLAYER_COSTUME_LEG_DEFINITIONS_V165}).bodyRig;
    const kit=PLAYER_COSTUME_PARTS_V186[outfit.id.replace(/^outfit-/,'').replace(/-v186$/,'')];
    for(const asset of [kit.upperAsset,kit.legAsset]) for(const failure of ['missing','undecoded']) {
      const unavailable=new Map(images);if(failure==='missing')unavailable.delete(asset.imageKey);
      else unavailable.set(asset.imageKey,{src:asset.path,complete:true,naturalWidth:0,naturalHeight:0,width:1254,height:1254});
      const draws=[],ctx={save(){},restore(){},transform(){},drawImage(...args){draws.push(args);}};
      const before=structuredClone(bodyRig),actorBefore=structuredClone(sample.actor);
      const result=drawPlayerModularRigV126(ctx,{bodyRig,appearance,images:unavailable});
      assert.equal(result.drawn,false);assert.equal(result.fallback,true);assert.equal(result.reason,'modular-images-unavailable');
      assert.equal(result.effectiveSlots,null);assert.equal(draws.length,0);
      assert.deepEqual(bodyRig,before);assert.deepEqual(sample.actor,actorBefore);
    }
  }
});

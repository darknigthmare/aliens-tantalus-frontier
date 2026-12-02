import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as O from '../modules/aliens-1986/v114/src/operation-v114.mjs';
import {costumeSelectionV126,installRasterCostumesV126} from '../modules/aliens-1986/v126/raster-costumes-v126.mjs';
import {costumeFixturesV126} from '../modules/aliens-1986/v126/qa/costume-fixtures-v126.mjs';
import {createSpriteStoreV116} from '../modules/aliens-1986/v116/sprite-loader-v116.mjs';
import {renderAliens1986RasterV116,parseAliens1986RegistryV116} from './derive-aliens1986-raster-v116.mjs';
const fixtures=costumeFixturesV126(),restore=f=>O.importSession(f.state).session;
const paths=[...Array.from({length:9},(_,i)=>`docs/development/aliens-1986-sprites-v${116+i}/manifest.json`),'docs/development/aliens-1986-costumes-v126/manifest.json'];
const manifests=await Promise.all(paths.map(p=>readFile(new URL('../'+p,import.meta.url),'utf8').then(JSON.parse))),entries=manifests.flatMap(m=>m.assets),hash=b=>createHash('sha256').update(b).digest('hex');

test('native fixtures restore coherently and select only the two exact resting profiles',()=>{
 for(const f of fixtures){const s=restore(f),w=O.currentWorld(s),a=s.team.find(a=>a.id===f.focus),before=JSON.stringify(s);
  assert.equal(costumeSelectionV126(a,w,s,{moving:!!f.stimulus}),f.expected.id,f.name);assert.equal(JSON.stringify(s),before,f.name);
 }
 const arrived=restore(fixtures[0]),returned=restore(fixtures.find(f=>f.name==='newt-outside-drain'));
 assert.equal(arrived.transitions,1);assert.equal(arrived.stats.opensCompleted,1);assert.equal(returned.transitions,2);assert.equal(returned.roomId,'v106-medlab');
});

test('selection refuses aliases, foreign rooms, unrecruited actors and every movement/combat/action/injury exclusion',()=>{
 for(const name of['newt-drain-right','ripley-hive-cocoons']){const f=fixtures.find(f=>f.name===name),s=restore(f),w=O.currentWorld(s),a=s.team.find(a=>a.id===f.focus);
  assert.equal(costumeSelectionV126({...a},w,s),null);assert.equal(costumeSelectionV126(a,{...w},s),null);
  for(const patch of[{alive:false},{hp:99},{recruited:false},{phase:'recover'},{clock:.01},{hurt:.01},{invulnerable:.01},{reload:.01},{reloading:true},{aim:{x:1,z:1}},{walking:true},{route:[{x:1,z:1}]},{order:'cover'},{appearanceId:'bishop'},{roomId:'v106-medlab'}]){const original={...a};Object.assign(a,patch);assert.equal(costumeSelectionV126(a,w,s),null,JSON.stringify(patch));for(const k of Object.keys(a))if(!(k in original))delete a[k];Object.assign(a,original);}
  for(const field of['action','transition']){const prior=s[field];s[field]={id:a.id};assert.equal(costumeSelectionV126(a,w,s),null);s[field]=prior;}
  s.tactics.posts[a.id]={arrived:true};assert.equal(costumeSelectionV126(a,w,s),null);delete s.tactics.posts[a.id];
 }
});

test('Ripley costume follows the real pulse selection; other weapons, operation mode and historical rooms retain existing art',()=>{
 const s=restore(fixtures.find(f=>f.name==='ripley-hive-cocoons')),a=O.player(s),w=O.currentWorld(s);
 for(const weapon of['flame','launcher','shotgun','smartgun','pistol','grenade','knife',null]){s.arsenal.selected.ripley=weapon;assert.equal(costumeSelectionV126(a,w,s),null);}
 s.arsenal.selected.ripley='pulse';s.mode='operation';assert.equal(costumeSelectionV126(a,w,s),null);
});

function storeFor(mode='ready'){
 return createSpriteStoreV116(entries,{baseURI:'http://fixture.invalid/dlc/aliens-1986/game.html',imageFactory:()=>({set src(src){const e=entries.find(e=>new URL(src).pathname==='/'+e.path);this.naturalWidth=mode==='wrong-dimensions'?1:e.width;this.naturalHeight=mode==='wrong-dimensions'?1:e.height;if(mode==='failed')this.onerror();else if(mode!=='pending')this.onload();}})});
}
test('shared cache pending, failed and dimension-invalid PNGs preserve original selection without changing session',()=>{
 for(const mode of['ready','pending','failed','wrong-dimensions'])for(const name of['newt-drain-right','ripley-hive-cocoons']){const f=fixtures.find(f=>f.name===name),s=restore(f),a=s.team.find(a=>a.id===f.focus),w=O.currentWorld(s),store=storeFor(mode);
  class Renderer{}installRasterCostumesV126(Renderer);const r=new Renderer();r.session=s;const before=JSON.stringify(s);
  assert.equal(r.rasterHumanAssetIdV126(a,w,store,{moving:false}),mode==='ready'?f.expected.id:null);assert.equal(JSON.stringify(s),before);
  if(mode==='failed'||mode==='wrong-dimensions')assert.equal(store.status().failed,1);
 }
});

test('unchanged Newt/source references and new native PNG have exact bytes, dimensions and declared weapon semantics',async()=>{
 for(const id of['newt-drain','ripley-hive-rescue','m41a-pulse-rifle','ripley-hive-pulse-idle-right']){const e=entries.find(e=>e.id===id),b=await readFile(new URL('../'+e.path,import.meta.url));assert.equal(hash(b),e.sha256);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[e.width,e.height]);}
 const e=entries.find(e=>e.id==='ripley-hive-pulse-idle-right');assert.equal(e.heldWeapon,true);assert.equal(e.animated,false);assert.equal(e.filmFidelityValidated,false);assert.deepEqual(e.pivot,[455,1526]);
 for(const predecessor of manifests.at(-1).baseManifests)assert.equal(hash(await readFile(new URL('../'+predecessor.path,import.meta.url))),predecessor.sha256);
});

test('canonical derivative wires the optional selection hook after V124/V125 while preserving historical V116 source hash',async()=>{
 const r=await renderAliens1986RasterV116({root:new URL('..',import.meta.url).pathname}),registry=parseAliens1986RegistryV116(r.html).registry;
 assert.ok(r.presentationExtensionRevision>=126);assert.ok(r.assets.some(a=>a.id==='ripley-hive-pulse-idle-right'));assert.ok(registry['preview/renderer.mjs'].source.indexOf('installRasterCostumesV126(Renderer)')>registry['preview/renderer.mjs'].source.indexOf('installRasterEquipmentV125(Renderer,'));
 assert.ok(registry['v116/raster-renderer-v116.mjs'].source.includes('renderer.rasterHumanAssetIdV126?.'));assert.equal(r.sourceHashes['modules/aliens-1986/v116/raster-renderer-v116.mjs'],hash(await readFile(new URL('../modules/aliens-1986/v116/raster-renderer-v116.mjs',import.meta.url))));
});

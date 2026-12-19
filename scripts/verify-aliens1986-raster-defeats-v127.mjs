import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import * as O from '../modules/aliens-1986/v114/src/operation-v114.mjs';
import {defeatedMarineSelectionV127 as select,defeatedMarineGeometryV127 as geometry,installRasterDefeatsV127} from '../modules/aliens-1986/v127/raster-defeats-v127.mjs';
import {defeatFixturesV127} from '../modules/aliens-1986/v127/qa/defeat-fixtures-v127.mjs';
import {renderAliens1986RasterV116,parseAliens1986RegistryV116,compileAliens1986RasterSupplementV130,SUPPLEMENT_PATH_V130} from './derive-aliens1986-raster-v116.mjs';
const root=new URL('..',import.meta.url).pathname,paths=[...Array.from({length:9},(_,i)=>`docs/development/aliens-1986-sprites-v${116+i}/manifest.json`),'docs/development/aliens-1986-costumes-v126/manifest.json','docs/development/aliens-1986-defeats-v127/manifest.json'];
const manifests=await Promise.all(paths.map(p=>readFile(new URL('../'+p,import.meta.url),'utf8').then(JSON.parse))),entries=manifests.flatMap(m=>m.assets),fixtures=defeatFixturesV127(),hash=b=>createHash('sha256').update(b).digest('hex'),restore=f=>O.importSession(f.state).session;

test('all prepared fixtures restore natively; real enemy strikes produce only the two admitted operation failures',()=>{
 for(const f of fixtures){const s=restore(f),a=s.team.find(a=>a.id===f.actorId),w=O.currentWorld(s),before=JSON.stringify(s);assert.equal(select(a,w,s)?.id||null,f.expected,f.name);assert.equal(JSON.stringify(s),before);if(f.expected){assert.equal(s.status,'failed');assert.equal(a.hp,0);assert.equal(a.phase,'dead');assert.ok(a.invulnerable>0,'native post-hit invulnerability is not mistaken for a living hurt pose');}}
});
test('dead-body admission refuses actor aliases, foreign rooms, inspection chapters and every living or incomplete defeat state',()=>{
 for(const id of['hicks','hudson']){const f=fixtures.find(f=>f.name===id+'-defeated-right');for(const patch of[{alive:true},{hp:1},{phase:'idle'},{kind:'player'},{role:'child'},{recruited:false},{appearanceId:'ripley'},{roomId:'v106-medlab'}]){const s=restore(f),a=s.team.find(a=>a.id===id);Object.assign(a,patch);assert.equal(select(a,O.currentWorld(s),s),null,JSON.stringify(patch));}
  for(const patch of[{mode:'inspection'},{status:'active'},{paused:false}]){const s=restore(f);Object.assign(s,patch);assert.equal(select(s.team.find(a=>a.id===id),O.currentWorld(s),s),null);}
  const s=restore(f),a=s.team.find(a=>a.id===id),w=O.currentWorld(s);assert.equal(select({...a},w,s),null);assert.equal(select(a,{...w},s),null);
 }
});
test('horizontal bodies use isotropic natural source scale instead of the standing101px height',()=>{
 for(const id of['hicks','hudson']){const pose=entries.find(a=>a.id===id+'-defeated-right'),base=entries.find(a=>a.id===id+'-idle-right'),g=geometry(pose,base),width=(pose.bbox[2]-pose.bbox[0])*g.height/(pose.bbox[3]-pose.bbox[1]);assert.ok(g.height>20&&g.height<45);assert.ok(width>75&&width<130);assert.deepEqual(geometry(null,base),null);}
});
function environment(mode){const prior={Image:globalThis.Image,document:globalThis.document};
 // Unit render spies use explicitly prepared measured metadata. The browser
 // test decodes and alpha-measures the real historical base images independently.
 const prepared=entries.map(a=>({...a,bboxStatus:'alpha128-measured'})),byPath=new Map(prepared.map(a=>['/'+a.path,a]));
 globalThis.document={baseURI:'http://fixture.invalid/dlc/aliens-1986/game.html'};globalThis.Image=class{set src(src){const a=byPath.get(new URL(src).pathname);this.naturalWidth=mode==='wrong-dimensions'?1:a.width;this.naturalHeight=mode==='wrong-dimensions'?1:a.height;if(mode==='error')this.onerror();else if(mode!=='pending')this.onload();}};
 class Renderer{constructor(s){this.session=s;this.draws=[];this.inherited=0;this.c={globalAlpha:1,beginPath(){},ellipse(){},fill(){},save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>this.draws.push(a)};}project(a){return{x:a.x,y:a.z};}actor(){this.inherited++;}}
 installRasterDefeatsV127(Renderer,prepared);installRasterDefeatsV127(Renderer,prepared);
 return{Renderer,cleanup(){Object.assign(globalThis,prior);}};
}
test('loaded bodies replace only dead actor drawing; pending, failed or dimension-invalid bodies and bases preserve inherited fallback',()=>{
 for(const mode of['ready','pending','error','wrong-dimensions']){const env=environment(mode);try{const s=restore(fixtures[0]),r=new env.Renderer(s),a=s.team.find(a=>a.id==='hicks'),w=O.currentWorld(s),before=JSON.stringify(s);r.actor(a,w);assert.equal(r.draws.length,mode==='ready'?1:0);assert.equal(r.inherited,mode==='ready'?0:1);assert.equal(JSON.stringify(s),before);const living=restore(fixtures.find(f=>f.name==='hicks-alive')),lr=new env.Renderer(living);lr.actor(living.team.find(a=>a.id==='hicks'),O.currentWorld(living));assert.equal(lr.inherited,1);assert.equal(lr.draws.length,0);}finally{env.cleanup();}}
});
test('new native PNG bytes, dimensions and all170 predecessor records remain exact with no complete-cycle or film fidelity claim',async()=>{
 for(const a of manifests.at(-1).assets){const b=await readFile(new URL('../'+a.path,import.meta.url));assert.equal(hash(b),a.sha256);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[a.width,a.height]);assert.equal(a.heldWeapon,false);assert.equal(a.animated,false);assert.equal(a.filmFidelityValidated,false);}
 for(const p of manifests.at(-1).baseManifests)assert.equal(hash(await readFile(new URL('../'+p.path,import.meta.url))),p.sha256);
});
test('canonical derivative installs V127 after V124–V126 and keeps native simulation registry unchanged',async()=>{
 const r=await renderAliens1986RasterV116({root}),registry=parseAliens1986RegistryV116(r.html).registry;
 const texts=await Promise.all([...paths,SUPPLEMENT_PATH_V130].map(path=>readFile(new URL('../'+path,import.meta.url),'utf8'))),compiled=compileAliens1986RasterSupplementV130(...texts),compact=({id,path,sha256,bytes})=>({id,path,sha256,bytes});
 assert.equal(r.assetRevision,132);assert.equal(r.presentationExtensionRevision,132);assert.equal(registry['v131/raster-furniture-v131.mjs'].source,await readFile(new URL('../modules/aliens-1986/v131/raster-furniture-v131.mjs',import.meta.url),'utf8'));assert.deepEqual(registry['v131/raster-furniture-v131.mjs'].deps,{'../v116/sprite-loader-v116.mjs':'v116/sprite-loader-v116.mjs'});assert.equal(registry['preview/renderer.mjs'].source.split('installRasterFurnitureV131(Renderer,').length,2);assert.ok(registry['preview/renderer.mjs'].source.lastIndexOf('installRasterFurnitureV131(Renderer,')>registry['preview/renderer.mjs'].source.lastIndexOf('installRasterDoorStatesV130(Renderer,'));assert.equal(r.assets.length,183);
 assert.equal(entries.length,172);assert.deepEqual(r.assets.slice(0,172),entries.map(compact),'Every historical V127 asset remains the exact ordered prefix.');
 assert.deepEqual(compiled.assets.slice(0,172),entries,'The successor compiler preserves every historical V127 metadata field.');
 assert.deepEqual(r.assets.slice(0,174),compiled.assets.map(compact),'The complete V130 prefix is unchanged.');
 assert.deepEqual(r.assets.slice(172,174).map(asset=>asset.id),['door-frame-damaged','door-frame-reinforced'],'Only the two reviewed V130 states extend the prefix.');
 const renderer=registry['preview/renderer.mjs'].source;
 assert.ok(renderer.indexOf('installRasterDefeatsV127(Renderer,')>renderer.indexOf('installRasterCostumesV126(Renderer)'));
 assert.ok(renderer.indexOf('installRasterDoorStatesV130(Renderer,')>renderer.indexOf('installRasterDoorFramesV129(Renderer,'));
 const base=parseAliens1986RegistryV116(await readFile(new URL('../modules/aliens-1986/v114/JOUER_ALIENS_V114.html',import.meta.url),'utf8')).registry;for(const name of Object.keys(base).filter(n=>n.startsWith('src/')&&!n.includes('fidelity')))assert.deepEqual(registry[name],base[name],name);
});
